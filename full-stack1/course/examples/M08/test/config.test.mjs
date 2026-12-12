import assert from 'node:assert/strict';
import test from 'node:test';
import { fixtureConfig } from '../api/fixture-config.mjs';
import { Client } from 'pg';

test('fixture target cannot be overridden by connection-string parameters', () => {
  const base = 'postgresql://course_student@127.0.0.1:55437/fullstack_course';
  const config = fixtureConfig(base);
  assert.deepEqual({ ...config, password: undefined }, { host: '127.0.0.1', port: 55437,
    user: 'course_student', database: 'fullstack_course', ssl: false, options: '-c search_path=public',
    client_encoding: 'UTF8', password: undefined });
  assert.equal(config.password(), '');
  for (const raw of [undefined, '', 'invalid', base + '?host=example.invalid&port=5432&user=other',
    base + '?sslmode=require', base + '#override', base.replace('postgresql:', 'https:'),
    base.replace('course_student@', 'course_student:password@'), base.replace('55437', '5432'),
    base.replace('127.0.0.1', 'example.invalid'), base.replace('course_student@', 'other@'),
    base.replace('fullstack_course', 'postgres')]) {
    assert.throws(() => fixtureConfig(raw));
  }
});

test('pg environment cannot override fixed fixture target or search path (no network)', () => {
  const poisoned = { PGHOST: 'example.invalid', PGPORT: '5432', PGUSER: 'other', PGDATABASE: 'postgres',
    PGOPTIONS: '-c search_path=pg_catalog', PGSSLMODE: 'require', PGCLIENT_ENCODING: 'SQL_ASCII',
    PGPASSWORD: 'dummy-value-that-must-not-be-used' };
  const before = Object.fromEntries(Object.keys(poisoned).map((key) => [key, process.env[key]]));
  try {
    Object.assign(process.env, poisoned);
    const client = new Client({ ...fixtureConfig('postgresql://course_student@127.0.0.1:55437/fullstack_course') });
    const actual = client.connectionParameters;
    assert.equal(actual.host, '127.0.0.1');
    assert.equal(actual.port, 55437);
    assert.equal(actual.user, 'course_student');
    assert.equal(actual.database, 'fullstack_course');
    assert.equal(actual.options, '-c search_path=public');
    assert.equal(actual.ssl, false);
    assert.equal(actual.client_encoding, 'UTF8');
    assert.equal(typeof actual.password, 'function');
  } finally {
    for (const [key, value] of Object.entries(before)) {
      if (value === undefined) delete process.env[key]; else process.env[key] = value;
    }
  }
});
