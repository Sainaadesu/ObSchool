import { coursePool } from './db.mjs';
import { taskRepository } from './repository.mjs';
const pool = coursePool();
try {
  console.log('DB:', (await pool.query('SELECT current_database(), current_user')).rows[0]);
  console.log('Owner 1:', await taskRepository(pool).findAll(1));
  const counts = await pool.query(`
    SELECT u.id,u.email,COUNT(t.id)::int AS task_count
    FROM users u LEFT JOIN tasks t ON t.owner_id=u.id
    GROUP BY u.id,u.email ORDER BY u.id`);
  console.log('Counts:', counts.rows);
} finally { await pool.end(); }
