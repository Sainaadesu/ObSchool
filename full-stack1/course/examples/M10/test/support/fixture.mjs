import { randomBytes } from "node:crypto";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { createSecurityDemo } from "../../../M09/src/app.mjs";
import { createConfig } from "../../../M09/src/security.mjs";
import { ownedPool, assertOwnedDatabase } from "./db.mjs";

const uiFiles = new Map([
  ["/", ["index.html", "text/html"]],
  ["/app.js", ["app.js", "text/javascript"]],
  ["/style.css", ["style.css", "text/css"]],
]);

async function serveUi(req, res, prefix) {
  const path = new URL(req.url, "http://127.0.0.1").pathname;
  if (path === "/__fixture") {
    res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
    return res.end(JSON.stringify({ prefix }));
  }
  const file = uiFiles.get(path);
  if (req.method !== "GET" || !file) { res.writeHead(404); return res.end("Олдсонгүй"); }
  const body = await readFile(new URL(`../fixtures/session-ui/${file[0]}`, import.meta.url));
  res.writeHead(200, {
    "Content-Type": `${file[1]}; charset=utf-8`, "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "Content-Security-Policy": "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
  });
  res.end(body);
}

export async function createFixture({ port = 0, ui = false } = {}) {
  const pool = await ownedPool();
  const suffix = randomBytes(8).toString("hex");
  const prefix = `m10-${suffix}`;
  const sessionTable = `sessions_test_${suffix}`;
  const config = createConfig({ NODE_ENV: "test", APP_ORIGIN: "http://127.0.0.1:4196" });
  const { app, store } = await createSecurityDemo({ pool, config, sessionTable, log: () => {},
    limitOptions: { globalLimit: 1000, authLimit: 1000, accountLimit: 1000 } });
  const server = createServer((req, res) => {
    if (!ui || req.url.startsWith("/api/")) return app(req, res);
    serveUi(req, res, prefix).catch(() => { res.writeHead(500); res.end("Fixture уншсангүй."); });
  });
  await new Promise((resolve, reject) => { server.once("error", reject); server.listen(port, "127.0.0.1", resolve); });
  return {
    base: `http://127.0.0.1:${server.address().port}`, prefix, origin: config.origin,
    async close() {
      await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
      await store.close();
      try {
        await assertOwnedDatabase(pool);
        await pool.query("DELETE FROM m09_demo.users WHERE email LIKE $1", [`${prefix}-%@example.test`]);
        if (!/^sessions_test_[a-f0-9]{16}$/.test(sessionTable)) throw new Error("Unsafe cleanup table");
        await pool.query(`DROP TABLE IF EXISTS m09_demo.${sessionTable}`);
      } finally { await pool.end(); }
    },
  };
}

export function actor(fixture, label) {
  const email = `${fixture.prefix}-${label}@example.test`;
  const password = randomBytes(24).toString("base64url");
  let cookie = "";
  let csrfToken;
  return {
    email, password,
    async request(method, path, body, { csrf = true, origin = fixture.origin } = {}) {
      const headers = { Cookie: cookie };
      if (method !== "GET") {
        headers.Origin = origin;
        headers["Content-Type"] = "application/json";
        if (csrf && csrfToken) headers["X-CSRF-Token"] = csrfToken;
      }
      const response = await fetch(fixture.base + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
      const cookies = response.headers.getSetCookie();
      if (cookies.length) cookie = cookies.at(-1).split(";")[0];
      const payload = response.status === 204 ? null : await response.json();
      if (payload?.data?.csrfToken) csrfToken = payload.data.csrfToken;
      return { status: response.status, body: payload };
    },
    async signIn() {
      await this.request("GET", "/api/csrf");
      const registered = await this.request("POST", "/api/auth/register", { email, password });
      if (registered.status !== 202) throw new Error("Fixture registration failed");
      const loggedIn = await this.request("POST", "/api/auth/login", { email, password });
      if (loggedIn.status !== 200) throw new Error("Fixture login failed");
    },
  };
}
