import pg from 'pg';
import { readFile } from 'node:fs/promises';

export function createDemoPool(databaseUrl = process.env.DATABASE_URL) {
  if (typeof databaseUrl !== 'string' || !databaseUrl) throw new Error('DATABASE_URL шаардлагатай. M09 README-ийн локал fixture тохиргоог ашиглана.');
  let url;
  try { url = new URL(databaseUrl); } catch { throw new Error('M09 DATABASE_URL-ийн бичиглэл буруу.'); }
  const canonical = 'postgresql://course_student@127.0.0.1:55437/fullstack_course';
  if (url.protocol !== 'postgresql:' || url.search || url.hash || url.password || url.href !== canonical
    || url.hostname !== '127.0.0.1' || url.port !== '55437' || url.pathname !== '/fullstack_course' || url.username !== 'course_student') {
    throw new Error('M09 demo нь зөвхөн localhost:55437/fullstack_course-ийн course_student fixture-д зөвшөөрөгдөнө.');
  }
  // Never pass the original URL to pg: connection-string search parameters can override visible fields.
  return new pg.Pool({ host: '127.0.0.1', port: 55437, user: 'course_student', database: 'fullstack_course',
    ssl: false, password: () => '', options: '-c search_path=m09_demo,pg_catalog', client_encoding: 'UTF8',
    application_name: 'fullstack_m09_demo', max: 5, connectionTimeoutMillis: 5000 });
}

export async function initializeSchema(pool) {
  const sql = await readFile(new URL('../schema.sql', import.meta.url), 'utf8');
  await pool.query(sql);
}

if (import.meta.main) {
  const pool = createDemoPool();
  try { await initializeSchema(pool); console.log('m09_demo schema бэлэн. public хүснэгтүүдэд хүрээгүй.'); }
  finally { await pool.end(); }
}
