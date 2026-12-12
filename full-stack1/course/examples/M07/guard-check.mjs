import assert from 'node:assert/strict';
import pg from 'pg';
import { TEST_URL, assertCourseTestTarget, courseConnectionOptions } from './db.mjs';
const attacks = [
  `${TEST_URL}?host=example.invalid&port=5432&user=other`,
  `${TEST_URL}?hostaddr=192.0.2.1`, `${TEST_URL}?options=-csearch_path%3Dother`,
  `${TEST_URL}#ignored`, TEST_URL.replace('postgresql:', 'https:'),
  TEST_URL.replace('course_student@', 'course_student:secret@'),
  TEST_URL.replace('fullstack_course_test', 'other_database'),
];
for (const url of attacks) assert.throws(() => assertCourseTestTarget(url));
const original = { ...process.env };
try {
  Object.assign(process.env, {
    PGHOST: 'example.invalid', PGPORT: '5432', PGUSER: 'other', PGDATABASE: 'other_database',
    PGOPTIONS: '-csearch_path=other', PGPASSWORD: 'MUST_NOT_BE_USED', PGSSLMODE: 'require',
    PGCLIENT_ENCODING: 'LATIN1', PGREPLICATION: 'database',
  });
  const options = courseConnectionOptions(TEST_URL, { testOnly: true });
  assert.equal(Object.hasOwn(options, 'connectionString'), false);
  const parameters = new pg.Client(options).connectionParameters;
  assert.equal(parameters.host, '127.0.0.1'); assert.equal(parameters.port, 55437);
  assert.equal(parameters.user, 'course_student'); assert.equal(parameters.database, 'fullstack_course_test');
  assert.equal(parameters.options, '-csearch_path=public -cstatement_timeout=5000');
  assert.equal(parameters.ssl, false); assert.equal(parameters.client_encoding, 'UTF8');
  assert.equal(await parameters.password(), '');
} finally {
  for (const key of Object.keys(process.env)) if (!(key in original)) delete process.env[key];
  Object.assign(process.env, original);
}
console.log('PASS M07 URL/PG env guard regression: rejected before network; fixed pg final parameters');
