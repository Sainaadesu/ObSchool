import { randomUUID } from 'node:crypto';

export function createRepository(pool) {
  return {
    async register(email, passwordHash) {
      await pool.query('INSERT INTO m09_demo.users(id,email,password_hash) VALUES($1,$2,$3) ON CONFLICT(email) DO NOTHING', [randomUUID(), email, passwordHash]);
    },
    async byEmail(email) {
      const result = await pool.query('SELECT id,email,password_hash,auth_version,active FROM m09_demo.users WHERE email=$1', [email]);
      return result.rows[0];
    },
    async byId(id) {
      const result = await pool.query('SELECT id,email,password_hash,auth_version,active FROM m09_demo.users WHERE id=$1', [id]);
      return result.rows[0];
    },
    async recordSession(sidHash, userId) {
      await pool.query('INSERT INTO m09_demo.auth_sessions(sid_hash,user_id) VALUES($1,$2)', [sidHash, userId]);
    },
    async sessionActive(sidHash, userId) {
      return (await pool.query('SELECT 1 FROM m09_demo.auth_sessions WHERE sid_hash=$1 AND user_id=$2 AND revoked=false', [sidHash, userId])).rowCount === 1;
    },
    async revokeSession(sidHash) {
      await pool.query('UPDATE m09_demo.auth_sessions SET revoked=true WHERE sid_hash=$1', [sidHash]);
    },
    async listTasks(ownerId) {
      return (await pool.query('SELECT id,title,done FROM m09_demo.tasks WHERE owner_id=$1 ORDER BY id LIMIT 100', [ownerId])).rows;
    },
    async getTask(id, ownerId) {
      return (await pool.query('SELECT id,title,done FROM m09_demo.tasks WHERE id=$1 AND owner_id=$2', [id, ownerId])).rows[0];
    },
    async createTask(title, ownerId) {
      return (await pool.query('INSERT INTO m09_demo.tasks(title,owner_id) VALUES($1,$2) RETURNING id,title,done', [title, ownerId])).rows[0];
    },
    async patchTask(id, ownerId, input) {
      return (await pool.query('UPDATE m09_demo.tasks SET title=COALESCE($3,title), done=COALESCE($4,done) WHERE id=$1 AND owner_id=$2 RETURNING id,title,done', [id, ownerId, input.title ?? null, input.done ?? null])).rows[0];
    },
    async deleteTask(id, ownerId) {
      return (await pool.query('DELETE FROM m09_demo.tasks WHERE id=$1 AND owner_id=$2 RETURNING id', [id, ownerId])).rowCount === 1;
    },
    async changePassword(id, version, passwordHash) {
      return (await pool.query('UPDATE m09_demo.users SET password_hash=$3,auth_version=auth_version+1 WHERE id=$1 AND auth_version=$2 AND active=true RETURNING id', [id, version, passwordHash])).rowCount === 1;
    },
    async revokeAll(id, version) {
      return (await pool.query('UPDATE m09_demo.users SET auth_version=auth_version+1 WHERE id=$1 AND auth_version=$2 AND active=true RETURNING id', [id, version])).rowCount === 1;
    },
  };
}
