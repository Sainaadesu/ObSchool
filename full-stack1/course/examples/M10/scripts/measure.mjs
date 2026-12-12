import assert from "node:assert/strict";
import { performance } from "node:perf_hooks";
import { mkdir, writeFile } from "node:fs/promises";
import { filterTitles } from "../src/logic.ts";
import { buildTitleIndex, searchTitleIndex } from "../src/search-index.ts";
import { createFixture, actor } from "../test/support/fixture.mjs";
import { ownedPool } from "../test/support/db.mjs";

const tasks = Array.from({ length: 20_000 }, (_, index) => Object.freeze({
  id: index + 1, title: `${index % 2 ? "HTML бичих" : "SQL давтах"} ${index}`, done: false,
}));
const buildStart = performance.now();
const index = buildTitleIndex(tasks);
const indexBuildMs = performance.now() - buildStart;
for (const query of ["SQL", "HTML"]) {
  assert.deepEqual(searchTitleIndex(index, query).map((task) => task.id), filterTitles(tasks, query).map((task) => task.id));
}
function sample(find) {
  let matches = 0;
  const start = performance.now();
  for (let query = 0; query < 80; query += 1) matches += find(query % 2 ? "SQL" : "HTML").length;
  return { milliseconds: performance.now() - start, matches };
}
const baseline = Array.from({ length: 3 }, () => sample((query) => filterTitles(tasks, query)));
const indexed = Array.from({ length: 3 }, () => sample((query) => searchTitleIndex(index, query)));
const fixture = await createFixture();
const pool = await ownedPool();
let httpReadMs;
let sqlPlan;
try {
  const user = actor(fixture, "measure");
  await user.signIn();
  await user.request("POST", "/api/tasks", { title: "Хэмжилтийн ажил" });
  const started = performance.now();
  const result = await user.request("GET", "/api/tasks");
  httpReadMs = performance.now() - started;
  assert.equal(result.body.data.length, 1);
  const owner = (await pool.query("SELECT id FROM m09_demo.users WHERE email=$1", [user.email])).rows[0].id;
  sqlPlan = (await pool.query("EXPLAIN (ANALYZE, BUFFERS) SELECT id,title,done FROM m09_demo.tasks WHERE owner_id=$1 ORDER BY id", [owner])).rows.map((row) => row["QUERY PLAN"]);
} finally { await pool.end(); await fixture.close(); }
const report = { measuredAt: new Date().toISOString(), runtime: process.version,
  corpus: "20,000 synthetic immutable tasks", queriesPerSample: 80, samples: 3,
  indexBuildMs, baseline, indexed, httpReadMs, sqlPlan,
  limitations: "Local warm observation; same corpus/query/results. Setup cost and index memory are extra. Not production throughput." };
await mkdir(new URL("../artifacts/", import.meta.url), { recursive: true });
await writeFile(new URL("../artifacts/measurements.json", import.meta.url), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
