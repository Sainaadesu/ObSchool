import { afterEach, expect, test } from "vitest";
import { createFixture, actor } from "../support/fixture.mjs";
import { testDbConfig, TEST_URL } from "../support/db.mjs";
import { Client } from "pg";
let fixture;
afterEach(async () => { await fixture?.close(); fixture = undefined; });

test("DB guard rejects wrong targets and query overrides without connecting", () => {
  for (const url of [null, "", TEST_URL.replace("fullstack_m10_test", "fullstack_course_test"),
    TEST_URL + "?host=example.invalid", TEST_URL + "#x", TEST_URL.replace("postgresql:", "https:"),
    TEST_URL.replace("course_student@", "course_student:fake@")]) {
    expect(() => testDbConfig(url)).toThrow();
  }
  const client = new Client({ ...testDbConfig(TEST_URL) });
  expect(client.connectionParameters.database).toBe("fullstack_m10_test");
  expect(client.connectionParameters.host).toBe("127.0.0.1");
});

test("real DB auth CRUD persists and invalid requests do not write", async () => {
  fixture = await createFixture();
  const user = actor(fixture, "crud");
  expect((await user.request("GET", "/api/tasks")).status).toBe(401);
  await user.signIn();
  expect((await user.request("POST", "/api/tasks", { title: " " })).status).toBe(400);
  expect((await user.request("GET", "/api/tasks")).body.data).toEqual([]);
  const created = await user.request("POST", "/api/tasks", { title: " Ном унших " });
  expect(created.status).toBe(201);
  const id = created.body.data.id;
  expect((await user.request("GET", `/api/tasks/${id}`)).body.data.title).toBe("Ном унших");
  expect((await user.request("PATCH", `/api/tasks/${id}`, { done: "false" })).status).toBe(400);
  expect((await user.request("GET", `/api/tasks/${id}`)).body.data).toMatchObject({ title: "Ном унших", done: false });
  const changed = await user.request("PATCH", `/api/tasks/${id}`, { title: "Ном давтах", done: true });
  expect(changed.body.data).toMatchObject({ id, title: "Ном давтах", done: true });
  expect((await user.request("DELETE", `/api/tasks/${id}`)).status).toBe(204);
  expect((await user.request("GET", `/api/tasks/${id}`)).status).toBe(404);
  expect((await user.request("POST", "/api/auth/logout", {})).status).toBe(200);
  expect((await user.request("GET", "/api/tasks")).status).toBe(401);
});

test("owner isolation and CSRF are checked at HTTP+SQL boundary", async () => {
  fixture = await createFixture();
  const alice = actor(fixture, "alice");
  const bob = actor(fixture, "bob");
  await alice.signIn(); await bob.signIn();
  const created = await alice.request("POST", "/api/tasks", { title: "Зөвхөн A" });
  const id = created.body.data.id;
  expect((await bob.request("GET", "/api/tasks")).body.data).toEqual([]);
  expect((await bob.request("GET", `/api/tasks/${id}`)).status).toBe(404);
  expect((await bob.request("PATCH", `/api/tasks/${id}`, { done: true })).status).toBe(404);
  expect((await bob.request("DELETE", `/api/tasks/${id}`)).status).toBe(404);
  expect((await alice.request("POST", "/api/tasks", { title: "CSRF" }, { csrf: false })).status).toBe(403);
  expect((await alice.request("POST", "/api/tasks", { title: "Origin" }, { origin: "http://example.invalid" })).status).toBe(403);
  expect((await alice.request("GET", `/api/tasks/${id}`)).body.data.done).toBe(false);
});
