import pg from 'pg';
export const COURSE_URL = 'postgresql://course_student@127.0.0.1:55437/fullstack_course';
export const TEST_URL = 'postgresql://course_student@127.0.0.1:55437/fullstack_course_test';

export function courseConnectionOptions(url, { testOnly = false } = {}) {
  const target = new URL(url);
  const names = testOnly ? ['/fullstack_course_test'] : ['/fullstack_course', '/fullstack_course_test'];
  if (target.protocol !== 'postgresql:' || target.hostname !== '127.0.0.1' || target.port !== '55437'
    || target.username !== 'course_student' || target.password || target.search || target.hash
    || !names.includes(target.pathname)) {
    throw new Error('Only the fixed local course fixture URL without password/query/hash is allowed');
  }
  return {
    host: '127.0.0.1', port: 55437, user: 'course_student', database: target.pathname.slice(1),
    password: () => '', ssl: false, client_encoding: 'UTF8', replication: 'false',
    options: '-csearch_path=public -cstatement_timeout=5000',
    application_name: 'sainaa_m07_fixture', connectionTimeoutMillis: 3000,
  };
}

export function coursePool(url = process.env.DATABASE_URL ?? COURSE_URL) {
  const pool = new pg.Pool({ ...courseConnectionOptions(url), max: 4 });
  pool.on('error', (error) => { console.error('Idle database connection:', error); });
  return pool;
}

export function assertCourseTestTarget(url) {
  courseConnectionOptions(url, { testOnly: true });
}

export async function transaction(pool, work, { serializable = false, attempts = 1 } = {}) {
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    const client = await pool.connect();
    let brokenConnection;
    try {
      await client.query(serializable ? 'BEGIN ISOLATION LEVEL SERIALIZABLE' : 'BEGIN');
      const result = await work(client);
      await client.query('COMMIT');
      return result;
    } catch (error) {
      try { await client.query('ROLLBACK'); }
      catch (rollbackError) {
        brokenConnection = rollbackError;
        console.error('Rollback failed:', rollbackError);
      }
      if (brokenConnection || !['40001', '40P01'].includes(error.code) || attempt === attempts) throw error;
    } finally {
      client.release(brokenConnection);
    }
  }
}
