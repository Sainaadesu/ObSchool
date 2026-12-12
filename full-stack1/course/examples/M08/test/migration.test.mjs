import assert from 'node:assert/strict';
import test from 'node:test';
import { Client } from 'pg';
import { fixtureConfig } from '../api/fixture-config.mjs';

test('temporary migration adds a default without breaking old inserts', async () => {
  const client = new Client({ ...fixtureConfig(process.env.M08_DATABASE_URL) });
  await client.connect();
  try {
    await client.query('BEGIN');
    await client.query('CREATE TEMP TABLE m08_priority_lab (id integer PRIMARY KEY, title text NOT NULL)');
    await client.query("INSERT INTO m08_priority_lab VALUES (1,'Before migration')");
    await client.query('ALTER TABLE m08_priority_lab ADD COLUMN priority smallint NOT NULL DEFAULT 2 CHECK (priority BETWEEN 1 AND 3)');
    await client.query("INSERT INTO m08_priority_lab(id,title) VALUES (2,'Old client after migration')");
    const result = await client.query('SELECT priority FROM m08_priority_lab ORDER BY id');
    assert.deepEqual(result.rows.map((row) => row.priority), [2, 2]);
    await client.query('SAVEPOINT invalid_case');
    await assert.rejects(client.query('UPDATE m08_priority_lab SET priority = 9 WHERE id = 1'), { code: '23514' });
    await client.query('ROLLBACK TO SAVEPOINT invalid_case');
    assert.equal((await client.query('SELECT count(*)::int AS count FROM m08_priority_lab')).rows[0].count, 2);
  } finally {
    await client.query('ROLLBACK');
    await client.end();
  }
});
