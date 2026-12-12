import assert from 'node:assert/strict';
import { coursePool, TEST_URL, assertCourseTestTarget, transaction } from './db.mjs';
import { prepare } from './prepare.mjs';
import { taskRepository } from './repository.mjs';
import { resetSeats, twoReadersBarrier, unsafeReserve, atomicReserve, serializableReserve } from './concurrency.mjs';

const url = process.env.TEST_DATABASE_URL ?? TEST_URL;
assertCourseTestTarget(url);
const pool = coursePool(url);
const pass = (message) => console.log(`PASS ${message}`);
try {
  const identity = (await pool.query('SELECT current_database() AS db,current_user AS username,inet_server_port() AS port')).rows[0];
  assert.deepEqual(identity, { db: 'fullstack_course_test', username: 'course_student', port: 55437 });
  await pool.query('DROP SCHEMA public CASCADE; CREATE SCHEMA public');
  await prepare(pool);
  await prepare(pool);
  assert.equal((await pool.query('SELECT COUNT(*)::int AS n FROM tasks')).rows[0].n, 4);
  pass('fresh test DB migrations+seed, second apply idempotent');

  const repository = taskRepository(pool);
  const owner1 = await repository.findAll(1);
  assert.equal(owner1.length, 3);
  assert.equal(owner1[0].dueDate, '2026-10-28T10:00:00.000Z');
  assert.equal(owner1[2].dueDate, null);
  assert.equal(await repository.markDone(2, 1, true), null);
  await assert.rejects(repository.create({ ownerId: 2, projectId: 1, title: 'Wrong owner' }), (error) => error.code === '23503');
  await assert.rejects(pool.query("INSERT INTO users(email) VALUES('sainaa@example.test')"), (error) => error.code === '23505');
  await assert.rejects(repository.create({ ownerId: 1, projectId: 1, title: '  ' }), (error) => error.code === '23514');
  await assert.rejects(pool.query('INSERT INTO tasks(project_id,owner_id,title,done) VALUES(1,1,$1,NULL)', ['x']), (error) => error.code === '23502');
  pass('owner links, owner-scoped update, unique/check/not-null/FK constraints');

  const injection = "x'); DROP TABLE users; --";
  const created = await repository.create({ ownerId: 1, projectId: 1, title: injection });
  assert.equal(created.title, injection);
  assert.equal((await pool.query('SELECT COUNT(*)::int AS n FROM users')).rows[0].n, 3);
  assert.equal((await repository.markDone(1, created.id, true)).done, true);
  await pool.query('DELETE FROM tasks WHERE id=$1', [created.id]);
  pass('parameterized apostrophe/injection is data; CRUD RETURNING');

  await assert.rejects(transaction(pool, async (client) => {
    await client.query('UPDATE tasks SET done=true WHERE id=1');
    await client.query("INSERT INTO tasks(project_id,owner_id,title) VALUES(1,2,'bad owner')");
  }), (error) => error.code === '23503');
  assert.equal((await pool.query('SELECT done FROM tasks WHERE id=1')).rows[0].done, false);
  pass('failed second statement rolls back first update');

  const counts = await pool.query(`SELECT u.id,COUNT(t.id)::int AS n FROM users u
    LEFT JOIN tasks t ON t.owner_id=u.id GROUP BY u.id ORDER BY u.id`);
  assert.deepEqual(counts.rows, [{ id: 1, n: 3 }, { id: 2, n: 1 }, { id: 3, n: 0 }]);
  const overdue = await pool.query(`SELECT id FROM tasks
    WHERE NOT done AND due_at<TIMESTAMPTZ '2026-10-30T00:00:00Z' ORDER BY id`);
  assert.deepEqual(overdue.rows, [{ id: 1 }]);
  assert.equal((await pool.query('SELECT id FROM tasks WHERE due_at=NULL')).rowCount, 0);
  assert.deepEqual((await pool.query('SELECT id FROM tasks WHERE due_at IS NULL')).rows, [{ id: 3 }]);
  pass('JOIN/group counts including zero, due date, NULL semantics');

  await resetSeats(pool);
  let barrier = twoReadersBarrier();
  const unsafe = await Promise.all([unsafeReserve(pool, 1, barrier), unsafeReserve(pool, 2, barrier)]);
  assert.deepEqual(unsafe, [true, true]);
  assert.equal((await pool.query('SELECT COUNT(*)::int AS n FROM demo_bookings')).rows[0].n, 2);
  pass('unsafe read/modify/write oversells despite transactions and remaining>=0 CHECK');

  await resetSeats(pool);
  const atomic = await Promise.all([atomicReserve(pool, 1), atomicReserve(pool, 2)]);
  assert.equal(atomic.filter(Boolean).length, 1);
  assert.equal((await pool.query('SELECT remaining FROM demo_seats')).rows[0].remaining, 0);
  assert.equal((await pool.query('SELECT COUNT(*)::int AS n FROM demo_bookings')).rows[0].n, 1);
  const successfulUser = atomic[0] ? 1 : 2;
  await pool.query('UPDATE demo_seats SET remaining=1 WHERE id=1');
  await assert.rejects(atomicReserve(pool, successfulUser), (error) => error.code === '23505');
  assert.equal((await pool.query('SELECT remaining FROM demo_seats WHERE id=1')).rows[0].remaining, 1);
  pass('two concurrent atomic conditional reservations preserve last-seat invariant');

  await resetSeats(pool);
  barrier = twoReadersBarrier();
  let attempts = 0;
  const increment = () => { attempts += 1; };
  const serialized = await Promise.all([
    serializableReserve(pool, 1, barrier, increment), serializableReserve(pool, 2, barrier, increment)]);
  assert.equal(serialized.filter(Boolean).length, 1);
  assert.ok(attempts >= 3, 'one 40001 failure should retry the complete transaction');
  assert.equal((await pool.query('SELECT COUNT(*)::int AS n FROM demo_bookings')).rows[0].n, 1);
  pass(`SERIALIZABLE conflict/retry whole transaction (${attempts} attempts for 2 operations)`);
  await pool.query('INSERT INTO demo_seats VALUES(2,1)');
  const first = await pool.connect();
  const second = await pool.connect();
  try {
    await first.query('BEGIN');
    await second.query('BEGIN');
    await first.query('SELECT * FROM demo_seats WHERE id=1 FOR UPDATE');
    await second.query('SELECT * FROM demo_seats WHERE id=2 FOR UPDATE');
    const acquireOther = async (client, id) => {
      try {
        await client.query('SELECT * FROM demo_seats WHERE id=$1 FOR UPDATE', [id]);
        await client.query('COMMIT');
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      }
    };
    const outcomes = await Promise.allSettled([acquireOther(first, 2), acquireOther(second, 1)]);
    const rejected = outcomes.filter((result) => result.status === 'rejected');
    assert.equal(rejected.length, 1);
    assert.equal(rejected[0].reason.code, '40P01');
  } finally {
    first.release();
    second.release();
  }
  pass('opposite row-lock order creates 40P01 deadlock; failed transaction rolls back');
  console.log('M07 verification complete: 9 groups.');
} finally { await pool.end(); }
