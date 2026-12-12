// QA only: source-map real Chromium ranges onto our two maintained UI files.
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import { convert } from '../node_modules/ast-v8-to-istanbul/dist/index.mjs';
import { parseAstAsync } from '../node_modules/vite/dist/node/index.js';
import { createCoverageMap } from '../node_modules/@vitest/istanbul-lib-coverage/dist/index.mjs';

const folder = path.dirname(fileURLToPath(import.meta.url));
const entries = JSON.parse(await readFile(path.join(folder, 'output/playwright/browser-coverage.json'), 'utf8'));
const map = createCoverageMap();
for (const entry of entries) {
  const name = path.basename(new URL(entry.url).pathname);
  if (!['app.tsx', 'routes.mjs'].includes(name)) throw new Error('Unexpected coverage source');
  const encoded = entry.source.match(/sourceMappingURL=data:application\/json[^,]*;base64,([^\s]+)/);
  if (!encoded) throw new Error('No inline source map; cannot claim original-source coverage');
  const sourceMap = JSON.parse(Buffer.from(encoded[1], 'base64').toString('utf8'));
  const original = await readFile(path.join(folder, name), 'utf8');
  if (sourceMap.sources.length !== 1 || sourceMap.sourcesContent?.[0] !== original) {
    throw new Error(`Stale/transformed original source map for ${name}; rerun browser flow`);
  }
  const data = await convert({
    ast: parseAstAsync(entry.source), code: entry.source, wrapperLength: 0,
    coverage: { functions: entry.functions, url: pathToFileURL(path.join(folder, name)).href },
    sourceMap,
  });
  map.merge(data);
}
const files = map.files();
for (const name of ['app.tsx', 'routes.mjs']) {
  if (!files.some(file => path.basename(file) === name)) throw new Error(`Missing maintained source: ${name}`);
}
const report = Object.fromEntries(files.map(file => [file, map.fileCoverageFor(file).toSummary().toJSON()]));
await writeFile(path.join(folder, 'output/playwright/source-coverage.json'), JSON.stringify(report, null, 2));
await writeFile(path.join(folder, 'output/playwright/istanbul-coverage.json'), JSON.stringify(map.toJSON(), null, 2));
console.log(JSON.stringify(report, null, 2));
const passed = Object.values(report).every(summary =>
  ['lines', 'statements', 'functions', 'branches'].every(metric => summary[metric].pct >= 80));
if (!passed) process.exitCode = 1;
