import assert from 'node:assert/strict';
import test from 'node:test';
import { randomBytes } from 'node:crypto';
import { once } from 'node:events';
import { createDemoPool } from '../src/db.mjs';
import { createSecurityDemo } from '../src/app.mjs';
import { createConfig } from '../src/security.mjs';

test('production cookie flags under an explicit loopback TLS-proxy simulation', async () => {
  const pool = createDemoPool();
  const table = `sessions_test_${randomBytes(8).toString('hex')}`;
  let demo; let server;
  try {
    const config = createConfig({ NODE_ENV: 'production', APP_ORIGIN: 'https://app.example',
      SESSION_SECRET: randomBytes(48).toString('base64url'), TRUST_PROXY: 'loopback' });
    demo = await createSecurityDemo({ pool, config, sessionTable: table, log: () => {} });
    server = demo.app.listen(0, '127.0.0.1'); await once(server, 'listening');
    const url = `http://127.0.0.1:${server.address().port}/api/csrf`;
    assert.equal((await fetch(url)).status, 400);
    const response = await fetch(url, { headers: { 'X-Forwarded-Proto': 'https' } });
    assert.equal(response.status, 200);
    const cookies = response.headers.getSetCookie().join(';');
    assert.ok(cookies.startsWith('__Host-m09.sid='));
    assert.ok(cookies.includes('Secure') && cookies.includes('HttpOnly') && cookies.includes('SameSite=Lax') && cookies.includes('Path=/'));
    assert.ok(!cookies.includes('Domain='));
    assert.ok(response.headers.get('content-security-policy').includes("script-src 'self'"));
  } finally {
    if (server?.listening) await new Promise((done) => server.close(done));
    if (demo) await demo.store.close();
    if (!/^sessions_test_[a-f0-9]{16}$/.test(table)) throw new Error('Unsafe cleanup target');
    await pool.query(`DROP TABLE IF EXISTS m09_demo."${table}"`);
    await pool.end();
  }
});
