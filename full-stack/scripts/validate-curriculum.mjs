import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, extname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { maskMarkdownCode } from "./markdown-code.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const ignoredDirectories = Object.freeze([".git", "node_modules"]);
let failures = [];

function walk(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    if (ignoredDirectories.includes(entry.name)) return [];

    const absolutePath = join(directory, entry.name);
    return entry.isDirectory() ? walk(absolutePath) : [absolutePath];
  });
}

function report(file, message, lineNumber) {
  const location = lineNumber === undefined
    ? relative(root, file)
    : `${relative(root, file)}:${lineNumber}`;
  failures = [...failures, `${location}: ${message}`];
}

function lineNumberAt(markdown, index) {
  return markdown.slice(0, index).split(/\r?\n/).length;
}

function stripCodeFences(markdown) {
  let insideFence = false;

  return markdown
    .split(/\r?\n/)
    .map((line) => {
      if (/^\s*```/.test(line)) {
        insideFence = !insideFence;
        return "";
      }
      return insideFence ? "" : line;
    })
    .join("\n");
}

function validateRelativeLinks(file, markdown) {
  const linkPattern = /\[[^\]]*\]\(([^)]+)\)/g;
  const prose = maskMarkdownCode(markdown);

  for (const match of prose.matchAll(linkPattern)) {
    const rawTarget = match[1].trim().replace(/^<|>$/g, "");
    if (!rawTarget || /^(?:https?:|mailto:|#)/i.test(rawTarget)) continue;

    const targetWithoutAnchor = rawTarget.split("#", 1)[0];
    if (!targetWithoutAnchor) continue;

    let decodedTarget;
    try {
      decodedTarget = decodeURIComponent(targetWithoutAnchor);
    } catch {
      report(
        file,
        `URL encoding буруу холбоос: ${rawTarget}`,
        lineNumberAt(markdown, match.index),
      );
      continue;
    }

    const targetPath = resolve(dirname(file), decodedTarget);
    if (!existsSync(targetPath)) {
      report(
        file,
        `эвдэрсэн холбоос: ${rawTarget}`,
        lineNumberAt(markdown, match.index),
      );
    }
  }
}

function validateLessonStructure(file, markdown) {
  if (!/^\d{2}-.+\.md$/.test(file.split(/[\\/]/).at(-1))) return;

  const prose = stripCodeFences(markdown);
  const requiredSections = Object.freeze([
    Object.freeze([/^#\s+\S/m, "H1 гарчиг"]),
    Object.freeze([/^##[^\n]*Зорилго/im, "Зорилго"]),
    Object.freeze([/^##[^\n]*Дүгнэлт/im, "Дүгнэлт"]),
    Object.freeze([/^##[^\n]*(?:Дасгал|Даалгавар|Дадлага|Өөрийгөө шалгах|Бясалгал)/im, "дадлага эсвэл өөрийгөө шалгах хэсэг"]),
    Object.freeze([/[➡️⬅️]/u, "дараагийн/өмнөх холбоос"]),
  ]);

  for (const [pattern, label] of requiredSections) {
    if (!pattern.test(prose)) report(file, `${label} дутуу`);
  }
}

function validateReadmeCoverage(file, markdown) {
  if (file.split(/[\\/]/).at(-1) !== "README.md") return;

  const directory = dirname(file);
  const lessonNames = Object.freeze(
    readdirSync(directory).filter((name) => /^\d{2}-.+\.md$/.test(name)),
  );

  for (const lessonName of lessonNames) {
    if (!markdown.includes(lessonName)) report(file, `${lessonName} хичээл README-д холбоосгүй`);
  }
}

const markdownFiles = Object.freeze(
  walk(root).filter((file) => extname(file).toLowerCase() === ".md"),
);

const forbiddenPatterns = Object.freeze([
  Object.freeze([/localStorage\.(?:getItem|setItem)\(["']token["']/i, "auth token-ийг localStorage-д хадгалсан"]),
  Object.freeze([/sessionStorage\.(?:getItem|setItem)\(["']token["']/i, "auth token-ийг sessionStorage-д хадгалсан"]),
  Object.freeze([/provider\s*=\s*["']prisma-client-js["']/i, "Prisma 7-д хуучирсан prisma-client-js generator"]),
  Object.freeze([/import\s*\{\s*PrismaClient\s*\}\s*from\s*["']@prisma\/client["']/i, "Prisma 7 client-ийг custom generated output-оос бус хуучин package entrypoint-оос import хийсэн"]),
  Object.freeze([/userSchema\.pre\(["']save["'],\s*async function\s*\(next\)/i, "Mongoose 9-д дэмжигдэхгүй pre-hook next callback"]),
  Object.freeze([/Object\.assign\(task,\s*req\.body\)/i, "capstone-д req.body-г allowlist-гүй mass assignment хийсэн"]),
  Object.freeze([/(?:\b\w+\.(?:create|insertMany|findOneAndUpdate|findByIdAndUpdate|updateOne)|notesService\.(?:create|update))\(\s*req\.body/i, "raw req.body-г persistence/service рүү allowlist-гүй дамжуулсан"]),
  Object.freeze([/const\s+userLoader\s*=\s*new\s+DataLoader/i, "DataLoader-ийг request-аас гадуур global cache болгосон"]),
  Object.freeze([/import\s*\{[^}]*\b(?:ApolloProvider|useQuery|useMutation)\b[^}]*\}\s*from\s*["']@apollo\/client["']/is, "Apollo Client 4 React API-г хуучин core entrypoint-оос import хийсэн"]),
  Object.freeze([/actions\/(?:checkout|setup-node)@v[1-5]\b/i, "хуучирсан GitHub Action major version"]),
  Object.freeze([/\buri\.includes\(["']test["']\)/i, "test DB cleanup-д URI substring ашигласан сул хамгаалалт"]),
]);

function validateForbiddenPatterns(file, markdown) {
  for (const [pattern, message] of forbiddenPatterns) {
    const flags = pattern.flags.includes("g") ? pattern.flags : `${pattern.flags}g`;
    const matcher = new RegExp(pattern.source, flags);

    for (const match of markdown.matchAll(matcher)) {
      report(file, message, lineNumberAt(markdown, match.index));
    }
  }
}

for (const file of markdownFiles) {
  const markdown = readFileSync(file, "utf8");
  if (!markdown.trim()) report(file, "хоосон файл");

  const fenceMatches = Object.freeze([...markdown.matchAll(/^\s*```.*$/gm)]);
  if (fenceMatches.length % 2 !== 0) {
    const unmatchedFence = fenceMatches.at(-1);
    report(
      file,
      "хаагдаагүй code fence",
      lineNumberAt(markdown, unmatchedFence.index),
    );
  }

  validateRelativeLinks(file, markdown);
  validateLessonStructure(file, markdown);
  validateReadmeCoverage(file, markdown);
  validateForbiddenPatterns(file, markdown);
}

const rootReadme = readFileSync(join(root, "README.md"), "utf8");
if (!rootReadme.includes("virtual-systems-services")) {
  failures = [
    ...failures,
    "README.md: virtual-systems-services сургалтын замыг үндсэн index-д оруулаагүй",
  ];
}

if (failures.length > 0) {
  console.error(`Curriculum validation failed (${failures.length}):`);
  for (const failure of failures) console.error(`- ${failure}`);
  process.exitCode = 1;
} else {
  console.log(`Curriculum validation passed: ${markdownFiles.length} Markdown files checked.`);
}
