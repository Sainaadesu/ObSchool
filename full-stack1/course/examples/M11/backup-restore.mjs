import assert from 'node:assert/strict';
import { readFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { fixedOptions, cleanPgEnvironment } from './fixture-db.mjs';
const run = promisify(execFile);
const root = path.dirname(fileURLToPath(import.meta.url));
const output = path.resolve(root, 'output');
const pgBin = process.env.M11_PG_BIN ?? 'C:\\Program Files\\PostgreSQL\\18\\bin';
const sourceName = 'fullstack_m11_source';
const restoreName = 'fullstack_m11_restore';
async function bootstrap() {
  const markerText = await readFile(path.resolve(root, '../M07/.pgdata/.course-cluster.json'), 'utf8');
  const marker = JSON.parse(markerText.replace(/^\uFEFF/, ''));
  const admin = new pg.Client(fixedOptions('postgres', 'course_admin'));
  await admin.connect();
  try {
    const actual = (await admin.query('SHOW data_directory')).rows[0].data_directory;
    assert.equal(path.resolve(actual).toLowerCase(), path.resolve(marker.root).toLowerCase());
    for (const name of [sourceName, restoreName]) {
      const exists = await admin.query('SELECT 1 FROM pg_database WHERE datname=$1', [name]);
      if (exists.rowCount === 0) await admin.query(`CREATE DATABASE ${name} OWNER course_student`);
    }
  } finally { await admin.end(); }
}
async function checkedClient(name) {
  assert.ok([sourceName, restoreName].includes(name));
  const client = new pg.Client(fixedOptions(name)); await client.connect();
  try {
  const identity = (await client.query('SELECT current_database() AS db,current_user AS username,inet_server_port() AS port')).rows[0];
  assert.deepEqual(identity, { db: name, username: 'course_student', port: 55437 });
  const tables = await client.query("SELECT to_regclass('public.course_m11_marker') AS marker");
  if (tables.rows[0].marker === null) {
    const objects = await client.query("SELECT count(*)::int AS n FROM information_schema.tables WHERE table_schema NOT IN ('pg_catalog','information_schema')");
    assert.equal(objects.rows[0].n, 0, 'Unknown existing M11 DB with data must not be adopted');
    await client.query("CREATE TABLE public.course_m11_marker(purpose text PRIMARY KEY); INSERT INTO public.course_m11_marker VALUES('fullstack-course-M11')");
  } else assert.deepEqual((await client.query('SELECT purpose FROM public.course_m11_marker')).rows, [{ purpose: 'fullstack-course-M11' }]);
    return client;
  } catch (error) {
    await client.end();
    throw error;
  }
}
await bootstrap(); await mkdir(output, { recursive: true });
let source;
let restored;
try {
  source = await checkedClient(sourceName);
  restored = await checkedClient(restoreName);
  await source.query(`DROP SCHEMA IF EXISTS m11_demo CASCADE; CREATE SCHEMA m11_demo;
    CREATE TABLE m11_demo.schema_version(version integer PRIMARY KEY); INSERT INTO m11_demo.schema_version VALUES(1);
    CREATE TABLE m11_demo.goals(id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      title text NOT NULL CHECK(length(btrim(title))>0),done boolean NOT NULL DEFAULT false);
    INSERT INTO m11_demo.goals(title,done) VALUES('Backup шалгах',false),('Restore батлах',true);
    CREATE TABLE m11_demo.sessions(sid text PRIMARY KEY,expires_at timestamptz NOT NULL);
    INSERT INTO m11_demo.sessions VALUES('example-session-non-secret',NOW()+INTERVAL '1 hour');`);
  const before = (await source.query('SELECT * FROM m11_demo.goals ORDER BY id')).rows;
  const sessionsBefore = (await source.query('SELECT * FROM m11_demo.sessions ORDER BY sid')).rows;
  const filename = path.resolve(output, `m11-${Date.now()}.dump`);
  assert.ok(filename.startsWith(`${output}${path.sep}`));
  const cli = { env: cleanPgEnvironment() };
  const connectionFlags = ['--host=127.0.0.1', '--port=55437', '--username=course_student', '--no-password'];
  await run(path.join(pgBin, 'pg_dump.exe'), [...connectionFlags, '--format=custom', '--no-owner', '--no-privileges', '--file', filename, '--dbname', sourceName], cli);
  const hash = createHash('sha256').update(await readFile(filename)).digest('hex');
  await source.query('DELETE FROM m11_demo.goals WHERE id=1');
  await run(path.join(pgBin, 'pg_restore.exe'), [...connectionFlags, '--clean', '--if-exists', '--exit-on-error', '--no-owner', '--no-privileges', '--dbname', restoreName, filename], cli);
  assert.equal(createHash('sha256').update(await readFile(filename)).digest('hex'), hash);
  assert.deepEqual((await restored.query('SELECT * FROM m11_demo.goals ORDER BY id')).rows, before);
  assert.deepEqual((await restored.query('SELECT * FROM m11_demo.sessions ORDER BY sid')).rows, sessionsBefore);
  const next = (await restored.query("INSERT INTO m11_demo.goals(title) VALUES('Sequence сэргэсэн') RETURNING id")).rows[0];
  assert.equal(next.id, 3);
  await assert.rejects(restored.query("INSERT INTO m11_demo.goals(title) VALUES('  ')"), (error) => error.code === '23514');
  await restored.query('ALTER TABLE m11_demo.goals ADD COLUMN description text');
  assert.equal((await restored.query('SELECT id,title,done FROM m11_demo.goals ORDER BY id')).rowCount, 3);
  console.log(JSON.stringify({
    status: 'PASS', sourceDb: sourceName, restoreDb: restoreName, restoredRowsFromBackup: before.length,
    sessionsRestored: sessionsBefore.length, nextIdentity: next.id, compatibleAdditiveMigration: true,
    archiveSha256: hash, archiveFile: filename,
    sourceNowHasOneRow: (await source.query('SELECT COUNT(*)::int AS n FROM m11_demo.goals')).rows[0].n === 1,
  }, null, 2));
} finally { await source?.end(); await restored?.end(); }
