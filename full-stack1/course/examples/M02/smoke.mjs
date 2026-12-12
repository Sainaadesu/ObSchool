import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
const cwd = fileURLToPath(new URL(".", import.meta.url));
for (const file of [
  "01-values.mjs",
  "02-functions.mjs",
  "03-references.mjs",
  "04-arrays.mjs",
  "05-errors.mjs",
  "06-collections.mjs",
]) {
  const result = spawnSync(process.execPath, [file], { cwd, encoding: "utf8" });
  assert.equal(result.status, 0, `${file}: ${result.stderr}`);
  console.log(`PASS ${file}`);
}
const buggy = spawnSync(process.execPath, ["05-debug-bug.mjs"], {
  cwd,
  encoding: "utf8",
});
assert.notEqual(buggy.status, 0);
assert.match(buggy.stderr, /TypeError: done талбар алга/);
console.log("PASS intentionally buggy fixture fails as documented");
