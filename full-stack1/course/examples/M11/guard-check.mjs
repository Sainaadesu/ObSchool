import assert from 'node:assert/strict';
import pg from 'pg';
import { M11_SOURCE_URL, m11ConnectionOptions, cleanPgEnvironment } from './fixture-db.mjs';
for (const url of [
  `${M11_SOURCE_URL}?host=example.invalid&port=5432&user=other`, `${M11_SOURCE_URL}?hostaddr=192.0.2.1`,
  `${M11_SOURCE_URL}#fragment`, M11_SOURCE_URL.replace('postgresql:', 'https:'),
  M11_SOURCE_URL.replace('course_student@', 'course_student:secret@'),
  M11_SOURCE_URL.replace('fullstack_m11_source', 'fullstack_course'),
]) assert.throws(() => m11ConnectionOptions(url));
const options = m11ConnectionOptions(M11_SOURCE_URL);
assert.equal(Object.hasOwn(options, 'connectionString'), false);
const final = new pg.Client(options).connectionParameters;
assert.equal(final.host, '127.0.0.1'); assert.equal(final.port, 55437);
assert.equal(final.database, 'fullstack_m11_source'); assert.equal(final.user, 'course_student');
const cli = cleanPgEnvironment({ PATH: 'keep', PGSERVICE: 'evil', PGHOSTADDR: '192.0.2.1', PGOPTIONS: 'evil', PGPASSWORD: 'secret' });
assert.equal(cli.PATH, 'keep'); assert.equal(cli.PGSERVICE, undefined); assert.equal(cli.PGHOSTADDR, undefined);
assert.equal(cli.PGPASSWORD, undefined); assert.equal(cli.PGOPTIONS, '-csearch_path=public -cstatement_timeout=5000');
console.log('PASS M11 guards: URL rejection and rebuilt pg/libpq environment, no network performed');
