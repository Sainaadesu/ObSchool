const where = `owner_id = $1 AND ($2 = '' OR strpos(lower(title), lower($2)) > 0)
  AND ($3::boolean IS NULL OR done = $3)`;

export function createRepository(pool) {
  return {
    async list(ownerId, query) {
      const values = [ownerId, query.q, query.done === undefined ? null : query.done === 'true'];
      const direction = query.sort === '-id' ? 'DESC' : 'ASC';
      const client = await pool.connect();
      try {
        // Two SELECTs use one snapshot; do not hold this transaction during user interaction.
        await client.query('BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY');
        const count = await client.query(`SELECT count(*) AS total FROM tasks WHERE ${where}`, values);
        const page = await client.query(
          `SELECT id, title, done, due_at FROM tasks WHERE ${where}
           ORDER BY id ${direction} OFFSET $4 LIMIT $5`, [...values, query.offset, query.limit]);
        await client.query('COMMIT');
        return { total: Number(count.rows[0].total), tasks: page.rows.map((row) => ({
          id: row.id, title: row.title, done: row.done,
          dueDate: row.due_at === null ? null : row.due_at.toISOString()
        })) };
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      } finally {
        client.release();
      }
    }
  };
}
