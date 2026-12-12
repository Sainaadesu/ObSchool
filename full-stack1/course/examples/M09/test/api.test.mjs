import assert from 'node:assert/strict';
import test from 'node:test';
import { randomBytes } from 'node:crypto';
import { once } from 'node:events';
import { createSecurityDemo } from '../src/app.mjs';
import { createDemoPool } from '../src/db.mjs';
import { createConfig } from '../src/security.mjs';

function makeClient(base, origin, initialCookie = '') {
  let cookie = initialCookie;
  let csrf = '';
  return {
    get cookie() { return cookie; }, get csrf() { return csrf; },
    async request(path, { method = 'GET', body, csrfToken = csrf, sendOrigin = true, originOverride, contentType = 'application/json', rawBody } = {}) {
      const headers = { ...(cookie ? { Cookie: cookie } : {}) };
      if (method !== 'GET') {
        if (sendOrigin) headers.Origin = originOverride ?? origin;
        headers['Content-Type'] = contentType;
        if (csrfToken) headers['X-CSRF-Token'] = csrfToken;
      }
      const response = await fetch(`${base}${path}`, { method, headers, body: rawBody ?? (body === undefined ? undefined : JSON.stringify(body)) });
      const setCookie = response.headers.getSetCookie().find((value) => value.startsWith('m09.sid='));
      if (setCookie) cookie = setCookie.split(';')[0];
      const payload = response.status === 204 ? undefined : await response.json();
      if (payload?.data?.csrfToken) csrf = payload.data.csrfToken;
      return { status: response.status, payload, headers: response.headers };
    },
    async bootstrap() { return this.request('/api/csrf'); },
  };
}

test('PostgreSQL session, CSRF and owner checks across real HTTP requests', async (t) => {
  const pool = createDemoPool();
  const marker = randomBytes(8).toString('hex');
  const sessionTable = `sessions_test_${marker}`;
  const origin = 'http://127.0.0.1:5179';
  const config = { ...createConfig({ APP_ORIGIN: origin }), absoluteMs: 40 * 60_000 };
  let fakeNow = Date.now();
  const logs = [];
  let demo;
  let server;
  const emails = [`a-${marker}@example.invalid`, `b-${marker}@example.invalid`];
  const passwords = [randomBytes(24).toString('base64url'), randomBytes(24).toString('base64url')];
  let a; let b; let base; let aId; let bTask;
  try {
    demo = await createSecurityDemo({ pool, config, now: () => fakeNow, sessionTable, log: (entry) => logs.push(entry),
      limitOptions: { globalLimit: 500, authLimit: 100, accountLimit: 100 } });
    server = demo.app.listen(0, '127.0.0.1');
    await once(server, 'listening');
    base = `http://127.0.0.1:${server.address().port}`;
    a = makeClient(base, origin); b = makeClient(base, origin);

    await t.test('registration hashes passwords, login rotates guest SID and CSRF', async () => {
      await a.bootstrap(); await b.bootstrap();
      const oldGuest = a.cookie; const oldCsrf = a.csrf;
      for (const [index, client] of [a, b].entries()) {
        assert.equal((await client.request('/api/auth/register', { method: 'POST', body: { email: emails[index], password: passwords[index] } })).status, 202);
        assert.equal((await client.request('/api/auth/login', { method: 'POST', body: { email: emails[index], password: passwords[index] } })).status, 200);
      }
      assert.ok(a.cookie !== oldGuest, 'login must rotate session id');
      assert.ok(a.csrf !== oldCsrf, 'login must rotate CSRF token');
      assert.equal((await a.request('/api/tasks', { method: 'POST', body: { title: 'old token must fail' }, csrfToken: oldCsrf })).status, 403);
      const replay = makeClient(base, origin, oldGuest);
      assert.equal((await replay.request('/api/auth/me')).status, 401);
      const stored = await demo.repository.byEmail(emails[0]); aId = stored.id;
      assert.equal(stored.password_hash.algorithm, 'scrypt');
      assert.ok(JSON.stringify(stored.password_hash).includes(passwords[0]) === false);
      const cookie = (await a.request('/api/auth/me')).headers.getSetCookie().join(';');
      assert.ok(cookie.includes('HttpOnly') && cookie.includes('SameSite=Lax') && cookie.includes('Path=/'));
    });

    await t.test('tampered signed cookie is unauthenticated', async () => {
      assert.equal((await makeClient(base, origin, `${a.cookie}x`).request('/api/auth/me')).status, 401);
    });

    await t.test('re-login revokes the previous authenticated SID even after a stale in-flight save', async () => {
      const captured = a.cookie;
      const sid = decodeURIComponent(captured.slice(captured.indexOf('=') + 1)).slice(2).split('.')[0];
      const snapshot = (await pool.query(`SELECT sess FROM m09_demo."${sessionTable}" WHERE sid=$1`, [sid])).rows[0].sess;
      assert.equal((await a.request('/api/auth/login', { method: 'POST', body: { email: emails[0], password: passwords[0] } })).status, 200);
      assert.ok(a.cookie !== captured, 're-login must rotate SID');
      await new Promise((resolve, reject) => demo.store.set(sid, snapshot, (error) => error ? reject(error) : resolve()));
      assert.equal((await makeClient(base, origin, captured).request('/api/auth/me')).status, 401);
      assert.equal((await a.request('/api/auth/me')).status, 200);
    });

    await t.test('A cannot GET, PATCH or DELETE B task even with valid A cookie and CSRF', async () => {
      const created = await b.request('/api/tasks', { method: 'POST', body: { title: 'B хувийн ажил' } });
      assert.equal(created.status, 201); bTask = created.payload.data;
      assert.equal((await a.request(`/api/tasks/${bTask.id}`)).status, 404);
      assert.equal((await a.request(`/api/tasks/${bTask.id}`, { method: 'PATCH', body: { title: 'stolen' } })).status, 404);
      assert.equal((await a.request(`/api/tasks/${bTask.id}`, { method: 'DELETE' })).status, 404);
      assert.equal((await b.request(`/api/tasks/${bTask.id}`)).payload.data.title, 'B хувийн ажил');
      assert.deepEqual((await a.request('/api/tasks')).payload.data, []);
      const guest = makeClient(base, origin);
      assert.equal((await guest.request('/api/tasks')).status, 401);
    });

    await t.test('missing/foreign CSRF, foreign/missing origin and owner injection fail closed', async () => {
      for (const options of [{ csrfToken: '' }, { csrfToken: b.csrf }, { originOverride: 'https://attacker.example' }, { sendOrigin: false }]) {
        assert.equal((await a.request('/api/tasks', { method: 'POST', body: { title: 'invalid' }, ...options })).status, 403);
      }
      assert.equal((await a.request('/api/tasks', { method: 'POST', body: { title: 'bad owner', ownerId: 'someone-else' } })).status, 400);
      assert.equal((await a.request('/api/auth/register', { method: 'POST', body: { email: emails[0], password: passwords[0], role: 'admin' } })).status, 400);
      assert.equal((await a.request('/api/tasks', { method: 'POST', body: { title: 'x' }, contentType: 'text/plain' })).status, 415);
      assert.equal((await a.request('/api/tasks', { method: 'POST', rawBody: '{bad' })).status, 400);
      assert.equal((await a.request('/api/tasks', { method: 'POST', body: { title: 'x'.repeat(9000) } })).status, 413);
    });

    await t.test('SQL/script text stays literal, validation rejects false strings and invalid IDs', async () => {
      const title = "<script>alert(1)</script> '; DROP TABLE tasks; --";
      const created = await a.request('/api/tasks', { method: 'POST', body: { title } });
      assert.equal(created.status, 201);
      assert.equal(created.payload.data.title, title);
      const id = created.payload.data.id;
      assert.equal((await a.request(`/api/tasks/${id}`, { method: 'PATCH', body: { done: 'false' } })).status, 400);
      assert.equal((await a.request('/api/tasks/1%20OR%201=1')).status, 400);
      assert.equal((await a.request(`/api/tasks/${id}`, { method: 'PATCH', body: { done: true } })).payload.data.done, true);
      assert.equal((await a.request(`/api/tasks/${id}`, { method: 'DELETE' })).status, 204);
      assert.equal((await a.request(`/api/tasks/${id}`)).status, 404);
      assert.equal((await a.request('/api/tasks', { method: 'POST', body: { title: 'a'.repeat(80) } })).status, 201);
      assert.equal((await a.request('/api/tasks', { method: 'POST', body: { title: 'a'.repeat(81) } })).status, 400);
      assert.equal((await a.request('/api/tasks', { method: 'POST', body: { title: '   ' } })).status, 400);
    });

    await t.test('logout destroys session and a revoked tombstone prevents saved-session resurrection', async () => {
      const captured = a.cookie;
      const encoded = captured.slice(captured.indexOf('=') + 1);
      const sid = decodeURIComponent(encoded).slice(2).split('.')[0];
      const snapshot = (await pool.query(`SELECT sess FROM m09_demo."${sessionTable}" WHERE sid=$1`, [sid])).rows[0].sess;
      assert.equal((await a.request('/api/auth/logout', { method: 'POST' })).status, 200);
      // An in-flight stale request may attempt to save its prior session object after logout.
      await new Promise((resolve, reject) => demo.store.set(sid, snapshot, (error) => error ? reject(error) : resolve()));
      const replay = makeClient(base, origin, captured);
      assert.equal((await replay.request('/api/auth/me')).status, 401);
      assert.equal((await b.request('/api/auth/me')).status, 200);
      await a.bootstrap();
      assert.equal((await a.request('/api/auth/login', { method: 'POST', body: { email: emails[0], password: passwords[0] } })).status, 200);
    });

    await t.test('wrong and unknown credentials use the same status and public message', async () => {
      const wrong = await a.request('/api/auth/login', { method: 'POST', body: { email: emails[0], password: 'wrong-but-long-enough' } });
      const unknown = await a.request('/api/auth/login', { method: 'POST', body: { email: `missing-${marker}@example.invalid`, password: passwords[0] } });
      assert.equal(wrong.status, 401); assert.equal(unknown.status, 401);
      assert.deepEqual(wrong.payload, unknown.payload);
      assert.ok(logs.length > 0);
      const logText = JSON.stringify(logs);
      assert.ok(passwords.every((password) => !logText.includes(password)) && !logText.includes(a.csrf) && !logText.includes(a.cookie));
    });

    await t.test('persistent session survives app restart with the same signing key', async () => {
      const captured = a.cookie;
      await new Promise((done) => server.close(done)); await demo.store.close();
      demo = await createSecurityDemo({ pool, config, now: () => fakeNow, sessionTable, log: (entry) => logs.push(entry), limitOptions: { globalLimit: 500, authLimit: 100, accountLimit: 100 } });
      server = demo.app.listen(0, '127.0.0.1'); await once(server, 'listening');
      base = `http://127.0.0.1:${server.address().port}`;
      a = makeClient(base, origin, captured); b = makeClient(base, origin, b.cookie);
      assert.equal((await a.request('/api/auth/me')).status, 200);
      await a.bootstrap(); await b.bootstrap();
    });

    await t.test('password change reauthenticates, revokes all old sessions and rejects old password', async () => {
      const second = makeClient(base, origin); await second.bootstrap();
      await second.request('/api/auth/login', { method: 'POST', body: { email: emails[0], password: passwords[0] } });
      const oldCookie = a.cookie;
      const nextPassword = randomBytes(24).toString('base64url');
      assert.equal((await a.request('/api/auth/password', { method: 'POST', body: { currentPassword: passwords[0], newPassword: nextPassword } })).status, 200);
      assert.equal((await second.request('/api/auth/me')).status, 401);
      assert.equal((await makeClient(base, origin, oldCookie).request('/api/auth/me')).status, 401);
      await a.bootstrap();
      assert.equal((await a.request('/api/auth/login', { method: 'POST', body: { email: emails[0], password: passwords[0] } })).status, 401);
      passwords[0] = nextPassword;
      assert.equal((await a.request('/api/auth/login', { method: 'POST', body: { email: emails[0], password: passwords[0] } })).status, 200);
      assert.equal((await a.request('/api/auth/revoke-sessions', { method: 'POST', body: { password: passwords[0] } })).status, 200);
      assert.equal((await a.request('/api/auth/me')).status, 401);
    });

    await t.test('server enforces idle and absolute expiry despite replayed cookies', async () => {
      await a.bootstrap(); await a.request('/api/auth/login', { method: 'POST', body: { email: emails[0], password: passwords[0] } });
      fakeNow += config.idleMs + 1;
      assert.equal((await a.request('/api/auth/me')).payload.error.code, 'SESSION_EXPIRED');
      await a.bootstrap(); await a.request('/api/auth/login', { method: 'POST', body: { email: emails[0], password: passwords[0] } });
      for (let attempt = 0; attempt < 3; attempt += 1) {
        fakeNow += 10 * 60_000;
        assert.equal((await a.request('/api/auth/me')).status, 200);
      }
      fakeNow += 10 * 60_000;
      assert.equal((await a.request('/api/auth/me')).payload.error.code, 'SESSION_EXPIRED');
    });

    await t.test('disabled account is rejected without trusting stale session data', async () => {
      await a.bootstrap(); await a.request('/api/auth/login', { method: 'POST', body: { email: emails[0], password: passwords[0] } });
      await pool.query('UPDATE m09_demo.users SET active=false WHERE id=$1', [aId]);
      assert.equal((await a.request('/api/auth/me')).status, 401);
    });
  } finally {
    if (server?.listening) await new Promise((done) => server.close(done));
    if (demo) await demo.store.close();
    await pool.query('DELETE FROM m09_demo.users WHERE email = ANY($1::text[])', [emails]);
    // This exact random table was created by this run in our own schema; no shared/public table is dropped.
    if (!/^sessions_test_[a-f0-9]{16}$/.test(sessionTable)) throw new Error('Unsafe cleanup target');
    await pool.query(`DROP TABLE IF EXISTS m09_demo."${sessionTable}"`);
    await pool.end();
  }
});
