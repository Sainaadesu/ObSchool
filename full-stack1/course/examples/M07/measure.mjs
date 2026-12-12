import assert from 'node:assert/strict';
import { coursePool, TEST_URL, assertCourseTestTarget } from './db.mjs';
const url = process.env.TEST_DATABASE_URL ?? TEST_URL;
assertCourseTestTarget(url);
const pool = coursePool(url);
const query = `SELECT id,created_at FROM m07_measure.items
  WHERE owner_id=42 ORDER BY created_at DESC,id DESC LIMIT 20`;
const nodeNames = (plan) => [plan['Node Type'], ...(plan.Plans ?? []).flatMap(nodeNames)];
try {
  await pool.query(`DROP SCHEMA IF EXISTS m07_measure CASCADE; CREATE SCHEMA m07_measure;
    CREATE TABLE m07_measure.items(id integer PRIMARY KEY,owner_id integer NOT NULL,created_at timestamptz NOT NULL);
    INSERT INTO m07_measure.items SELECT g,g%1000,TIMESTAMPTZ '2026-01-01T00:00:00Z'+g*INTERVAL '1 minute'
      FROM generate_series(1,50000) g;
    ANALYZE m07_measure.items;`);
  const beforeRows = (await pool.query(query)).rows;
  const before = (await pool.query(`EXPLAIN(ANALYZE,BUFFERS,FORMAT JSON) ${query}`)).rows[0]['QUERY PLAN'][0];
  await pool.query('CREATE INDEX items_owner_created_id ON m07_measure.items(owner_id,created_at DESC,id DESC)');
  await pool.query('ANALYZE m07_measure.items');
  const afterRows = (await pool.query(query)).rows;
  const after = (await pool.query(`EXPLAIN(ANALYZE,BUFFERS,FORMAT JSON) ${query}`)).rows[0]['QUERY PLAN'][0];
  assert.deepEqual(afterRows, beforeRows);
  const last = afterRows.at(-1);
  const next = await pool.query(`SELECT id,created_at FROM m07_measure.items
    WHERE owner_id=$1 AND (created_at,id)<($2,$3)
    ORDER BY created_at DESC,id DESC LIMIT 20`, [42, last.created_at, last.id]);
  assert.equal(new Set([...afterRows, ...next.rows].map((row) => row.id)).size, 40);
  console.log(JSON.stringify({
    server: (await pool.query('SHOW server_version')).rows[0].server_version,
    rows: 50000, selectedOwner: 42, returned: afterRows.length,
    before: { nodes: nodeNames(before.Plan), executionMs: before['Execution Time'], cost: before.Plan['Total Cost'] },
    after: { nodes: nodeNames(after.Plan), executionMs: after['Execution Time'], cost: after.Plan['Total Cost'] },
    nextPageRows: next.rowCount,
    note: 'Local one-run observation; cache/load affect timing. Cost is an estimate, not milliseconds.'
  }, null, 2));
} finally { await pool.end(); }
