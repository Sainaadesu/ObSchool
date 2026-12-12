export function taskRepository(pool) {
  return {
    async findAll(ownerId) {
      const result = await pool.query(
        `SELECT id, title, done, project_id AS "projectId", owner_id AS "ownerId",
                due_at AS "dueDate"
         FROM tasks WHERE owner_id=$1 ORDER BY id`, [ownerId]);
      return result.rows.map((row) => ({
        ...row, dueDate: row.dueDate === null ? null : row.dueDate.toISOString(),
      }));
    },
    async create({ ownerId, projectId, title, dueDate = null }) {
      const result = await pool.query(
        `INSERT INTO tasks(owner_id,project_id,title,due_at)
         VALUES($1,$2,$3,$4) RETURNING id,title,done`, [ownerId, projectId, title, dueDate]);
      return result.rows[0];
    },
    async markDone(ownerId, id, done) {
      const result = await pool.query(
        'UPDATE tasks SET done=$1 WHERE owner_id=$2 AND id=$3 RETURNING id,title,done',
        [done, ownerId, id]);
      return result.rows[0] ?? null;
    },
  };
}
