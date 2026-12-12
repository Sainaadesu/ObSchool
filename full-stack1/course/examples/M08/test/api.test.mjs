import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { Pool } from 'pg';
import { createApp } from '../api/app.mjs';
import { createRepository } from '../api/repository.mjs';
import { fixtureConfig } from '../api/fixture-config.mjs';

const config = fixtureConfig(process.env.M08_DATABASE_URL);

test('actual HTTP → parameterized SQL → envelope path', async (t) => {
  const pool = new Pool({ ...config });
  t.after(() => pool.end());
  const app = createApp({ repository: createRepository(pool), logger: () => {} });
  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}`;
  const read = async (path) => {
    const response = await fetch(base + path);
    return { status: response.status, body: await response.json() };
  };
  const all = await read('/api/tasks?limit=1');
  assert.equal(all.status, 200);
  assert.equal(all.body.success, true);
  assert.equal(all.body.data.length, 1);
  assert.equal(all.body.pagination.total, 3);
  assert.equal(all.body.data[0].id, 1);
  assert.ok(Object.hasOwn(all.body.data[0], 'dueDate'));
  const empty = await read('/api/tasks?q=' + encodeURIComponent("' OR 1=1; --"));
  assert.equal(empty.status, 200);
  assert.deepEqual(empty.body.data, []);
  const sorted = await read('/api/tasks?sort=-id&offset=1&limit=1');
  assert.equal(sorted.body.data[0].id, 2);
  const beyond = await read('/api/tasks?offset=999');
  assert.equal(beyond.body.pagination.total, 3);
  assert.deepEqual(beyond.body.data, []);
  const done = await read('/api/tasks?done=true');
  const open = await read('/api/tasks?done=false');
  assert.ok(done.body.data.every((task) => task.done));
  assert.ok(open.body.data.every((task) => !task.done));
  assert.equal(done.body.pagination.total + open.body.pagination.total, 3);
  for (const path of ['/api/tasks?limit=0', '/api/tasks?limit=999', '/api/tasks?offset=-1',
    '/api/tasks?sort=title', '/api/tasks?done=maybe', '/api/tasks?limit=']) {
    assert.equal((await read(path)).status, 400);
  }
});

test('real SQL error rolls back and releases the pooled connection', async () => {
  const pool = new Pool({ ...config, max: 1, connectionTimeoutMillis: 1500,
    options: '-c search_path=pg_catalog' });
  try {
    await assert.rejects(createRepository(pool).list(1, { q: '', offset: 0, limit: 1, sort: 'id' }), { code: '42P01' });
    const after = await pool.query('SELECT 1 AS one');
    assert.equal(after.rows[0].one, 1);
  } finally {
    await pool.end();
  }
});

test('internal errors are logged without SQL text in client response', async (t) => {
  const logs = [];
  const repository = { list: async () => { throw new Error('private SQL connection details'); } };
  const server = createApp({ repository, logger: (entry) => logs.push(entry) }).listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const response = await fetch(`http://127.0.0.1:${server.address().port}/api/tasks`);
  const raw = await response.text();
  assert.equal(response.status, 500);
  assert.ok(!raw.includes('private SQL'));
  assert.equal(logs.length, 1);
});
