import { Client } from "pg";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { OWNERSHIP, TEST_URL, testDbConfig, assertOwnedDatabase } from "../test/support/db.mjs";

const ciService = process.argv.includes("--ci-service");
if (ciService && process.env.CI !== "true") throw new Error("--ci-service зөвхөн CI=true ephemeral service-д.");
const admin = new Client({ host: "127.0.0.1", port: 55437, user: "course_admin", database: "postgres",
  ssl: false, password: () => "", options: "-c search_path=pg_catalog", client_encoding: "UTF8", connectionTimeoutMillis: 5000 });
await admin.connect();
try {
  const identity = (await admin.query("SELECT current_user AS role,current_database() AS name,current_setting('data_directory') AS directory")).rows[0];
  if (identity.role !== "course_admin" || identity.name !== "postgres") throw new Error("Bootstrap server identity буруу.");
  if (!ciService) {
    const markerUrl = new URL("../../M07/.pgdata/.course-cluster.json", import.meta.url);
    const marker = JSON.parse((await readFile(markerUrl, "utf8")).replace(/^\uFEFF/, ""));
    const expected = resolve(fileURLToPath(new URL("../../M07/.pgdata", import.meta.url)));
    if (resolve(marker.root) !== expected || marker.port !== 55437 || resolve(identity.directory) !== expected) {
      throw new Error("M07 course cluster marker/server directory таарахгүй.");
    }
  }
  const role = await admin.query("SELECT rolsuper,rolcreatedb,rolcreaterole FROM pg_roles WHERE rolname='course_student'");
  if (role.rowCount === 0) await admin.query("CREATE ROLE course_student LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE");
  else if (Object.values(role.rows[0]).some(Boolean)) throw new Error("course_student privileged role байна.");
  const existing = await admin.query("SELECT pg_get_userbyid(datdba) AS owner,shobj_description(oid,'pg_database') AS purpose FROM pg_database WHERE datname='fullstack_m10_test'");
  if (existing.rowCount === 0) {
    await admin.query("CREATE DATABASE fullstack_m10_test OWNER course_student");
    await admin.query(`COMMENT ON DATABASE fullstack_m10_test IS '${OWNERSHIP}'`);
  } else if (existing.rows[0].owner !== "course_student" || existing.rows[0].purpose !== OWNERSHIP) {
    throw new Error("Unknown existing fullstack_m10_test; adopt/reset хийхгүй.");
  }
} finally { await admin.end(); }

const client = new Client({ ...testDbConfig(TEST_URL) });
await client.connect();
try {
  await client.query("CREATE SCHEMA IF NOT EXISTS m10_guard");
  await client.query("CREATE TABLE IF NOT EXISTS m10_guard.ownership(id integer PRIMARY KEY CHECK(id=1),purpose text NOT NULL)");
  await client.query("INSERT INTO m10_guard.ownership(id,purpose) VALUES(1,$1) ON CONFLICT(id) DO NOTHING", [OWNERSHIP]);
  await assertOwnedDatabase(client);
  console.log("PASS dedicated fullstack_m10_test ownership; other databases/schemas unchanged.");
} finally { await client.end(); }
