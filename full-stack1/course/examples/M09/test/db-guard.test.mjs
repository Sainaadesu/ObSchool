import assert from 'node:assert/strict';
import test from 'node:test';
import { createDemoPool } from '../src/db.mjs';
import pg from 'pg';

test('fixture URL guard rejects query overrides, fragments, credentials and other targets before connecting', async () => {
  const fixture = 'postgresql://course_student@127.0.0.1:55437/fullstack_course';
  for (const url of [
    `${fixture}?host=example.invalid&port=5432&user=other`, `${fixture}?sslmode=require`, `${fixture}#fragment`,
    'https://course_student@127.0.0.1:55437/fullstack_course',
    'postgres://course_student@127.0.0.1:55437/fullstack_course',
    'postgresql://course_student:placeholder@127.0.0.1:55437/fullstack_course',
    'postgresql://other@127.0.0.1:55437/fullstack_course',
    'postgresql://course_student@example.invalid:55437/fullstack_course',
    'postgresql://course_student@127.0.0.1:5432/fullstack_course',
    'postgresql://course_student@127.0.0.1:55437/fullstack_course_test',
  ]) assert.throws(() => createDemoPool(url));
  const pool = createDemoPool(fixture); // pg Pool is lazy; no query/connect is performed by this test.
  assert.equal(pool.options.host, '127.0.0.1');
  assert.equal(pool.options.port, 55437);
  assert.equal(pool.options.user, 'course_student');
  assert.equal(pool.options.database, 'fullstack_course');
  assert.equal(pool.options.connectionString, undefined);
  await pool.end();
});

test('actual pg Client parameters do not inherit poisoned ambient PG settings', async () => {
  const poison = { PGHOST: 'example.invalid', PGPORT: '5432', PGUSER: 'other', PGDATABASE: 'other',
    PGOPTIONS: '-c search_path=public', PGSSLMODE: 'require', PGPASSWORD: 'not-a-real-credential', PGCLIENTENCODING: 'LATIN1' };
  const before = Object.fromEntries(Object.keys(poison).map((key) => [key, process.env[key]]));
  let pool;
  try {
    Object.assign(process.env, poison);
    pool = createDemoPool('postgresql://course_student@127.0.0.1:55437/fullstack_course');
    const parameters = new pg.Client(pool.options).connectionParameters; // Constructor only; no network.
    assert.equal(parameters.host, '127.0.0.1'); assert.equal(parameters.port, 55437);
    assert.equal(parameters.user, 'course_student'); assert.equal(parameters.database, 'fullstack_course');
    assert.equal(parameters.options, '-c search_path=m09_demo,pg_catalog');
    assert.equal(parameters.client_encoding, 'UTF8'); assert.equal(parameters.ssl, false);
    assert.equal(typeof parameters.password, 'function'); assert.equal(await parameters.password(), '');
  } finally {
    for (const key of Object.keys(poison)) { if (before[key] === undefined) delete process.env[key]; else process.env[key] = before[key]; }
    if (pool) await pool.end();
  }
});
