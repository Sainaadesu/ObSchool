import { Pool } from "pg";
export const TEST_URL = "postgresql://course_student@127.0.0.1:55437/fullstack_m10_test";
export const OWNERSHIP = "fullstack-course-M10-owned-fixture-v1";

export function testDbConfig(raw = process.env.M10_TEST_DATABASE_URL) {
  if (typeof raw !== "string" || raw.length === 0) throw new Error("M10_TEST_DATABASE_URL шаардлагатай.");
  let url;
  try { url = new URL(raw); } catch { throw new Error("M10 test DB URL буруу."); }
  if (url.protocol !== "postgresql:" || url.hostname !== "127.0.0.1" ||
      url.port !== "55437" || url.username !== "course_student" ||
      url.pathname !== "/fullstack_m10_test" || url.password || url.search || url.hash) {
    throw new Error("Зөвхөн canonical localhost fullstack_m10_test fixture зөвшөөрнө.");
  }
  return Object.freeze({ host: "127.0.0.1", port: 55437, user: "course_student",
    database: "fullstack_m10_test", ssl: false, password: () => "",
    options: "-c search_path=public", client_encoding: "UTF8", connectionTimeoutMillis: 5000 });
}

export async function assertOwnedDatabase(pool) {
  const result = await pool.query(`SELECT current_database() AS name, current_user AS role,
    (SELECT purpose FROM m10_guard.ownership WHERE id=1) AS purpose`);
  const actual = result.rows[0];
  if (actual.name !== "fullstack_m10_test" || actual.role !== "course_student" || actual.purpose !== OWNERSHIP) {
    throw new Error("M10 test DB identity/ownership marker таарахгүй.");
  }
}

export async function ownedPool() {
  const pool = new Pool({ ...testDbConfig(), max: 5 });
  try { await assertOwnedDatabase(pool); return pool; }
  catch (error) { await pool.end(); throw error; }
}
