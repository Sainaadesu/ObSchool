import assert from 'node:assert/strict';
import test from 'node:test';
import express from 'express';
import { once } from 'node:events';
import { randomBytes } from 'node:crypto';
import { createConfig, createLimits } from '../src/security.mjs';

test('production fails closed without HTTPS origin and a supplied strong-length secret', () => {
  assert.throws(() => createConfig({ NODE_ENV: 'production', APP_ORIGIN: 'http://localhost' }));
  assert.throws(() => createConfig({ NODE_ENV: 'production', APP_ORIGIN: 'https://app.example' }));
  assert.throws(() => createConfig({ APP_ORIGIN: 'http://127.0.0.1:5179/path' }));
  assert.throws(() => createConfig({ SESSION_SECRET: 'short' }));
  const config = createConfig({ NODE_ENV: 'production', APP_ORIGIN: 'https://app.example', SESSION_SECRET: randomBytes(48).toString('base64url') });
  assert.equal(config.cookieName, '__Host-m09.sid');
  assert.equal(config.trustProxy, false);
});

test('auth IP and account throttles return 429 without hashing or real accounts', async () => {
  for (const [key, limits] of [
    ['ip', createLimits({ authLimit: 2, accountLimit: 100 })],
    ['account', createLimits({ authLimit: 100, accountLimit: 2 })],
  ]) {
    const app = express(); app.use(express.json());
    app.post('/auth', limits.authIp, limits.account, (_req, res) => res.json({ accepted: true }));
    const server = app.listen(0, '127.0.0.1'); await once(server, 'listening');
    try {
      const url = `http://127.0.0.1:${server.address().port}/auth`;
      const options = { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'demo@example.invalid' }) };
      assert.equal((await fetch(url, options)).status, 200, key);
      assert.equal((await fetch(url, options)).status, 200, key);
      const limited = await fetch(url, options);
      assert.equal(limited.status, 429, key);
      assert.ok(limited.headers.has('retry-after'));
    } finally { await new Promise((done) => server.close(done)); }
  }
});
