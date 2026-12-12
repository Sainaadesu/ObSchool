import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { coursePool, COURSE_URL, transaction } from './db.mjs';

export async function prepare(pool) {
  await transaction(pool, async (client) => {
    // Course runner: нэг process зэрэг migration хийнэ. Том deployment runner биш.
    await client.query('SELECT pg_advisory_xact_lock(707001)');
    await client.query('CREATE TABLE IF NOT EXISTS course_migrations (name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())');
    for (const name of ['001-initial.sql', '002-due-date.sql', 'seed.sql']) {
      const applied = await client.query('SELECT 1 FROM course_migrations WHERE name=$1', [name]);
      if (applied.rowCount > 0) continue;
      const relative = name === 'seed.sql' ? name : `migrations/${name}`;
      await client.query(await readFile(new URL(relative, import.meta.url), 'utf8'));
      await client.query('INSERT INTO course_migrations(name) VALUES($1)', [name]);
    }
  });
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const pool = coursePool(process.env.DATABASE_URL ?? COURSE_URL);
  try { await prepare(pool); console.log('Course migrations 001, 002 and seed applied (or already applied).'); }
  finally { await pool.end(); }
}
