import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import https from 'node:https';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import pg from 'pg';
import { m11ConnectionOptions } from './fixture-db.mjs';
import { createOpsApp } from './ops-app.mjs';
import { createTLSProxy } from './tls-proxy.mjs';

const uri = 'postgresql://course_student@127.0.0.1:55437/fullstack_m11_source';
const logs = [];
const pool = () => {
  const value = new pg.Pool({ ...m11ConnectionOptions(uri), max: 2 });
  value.on('error', (error) => logs.push(JSON.stringify({ event: 'idle_error', code: error.code })));
  return value;
};
async function startApp(release, extra = {}) {
  const artifact = release === 'lesson-v2' ? 'v2' : 'v1';
  const { versionPayload } = await import(`./releases/${artifact}.mjs`);
  const app = createOpsApp({ pool: pool(), release, versionPayload, logger: (line) => logs.push(line), ...extra });
  app.server.listen(0, '127.0.0.1');
  await once(app.server, 'listening');
  return { ...app, origin: `http://127.0.0.1:${app.server.address().port}` };
}
async function getTLS(url, cert) {
  return new Promise((resolve, reject) => {
    https.get(url, { ca: cert }, (response) => {
      let body = '';
      response.setEncoding('utf8');
      response.on('data', (chunk) => { body += chunk; });
      response.on('end', () => resolve({ status: response.statusCode, body, headers: response.headers }));
    }).on('error', reject);
  });
}

let began;
const slowStarted = new Promise((resolve) => { began = resolve; });
const app = await startApp('lesson-v1', { allowSlow: true, onSlowStart: began });
let proxy;
try {
  assert.equal((await fetch(`${app.origin}/healthz`)).status, 200);
  assert.equal((await fetch(`${app.origin}/readyz`)).status, 200);
  const response = await fetch(`${app.origin}/api/version?token=SECRET_DEMO_MUST_NOT_LOG`, {
    headers: { Cookie: 'sid=COOKIE_MUST_NOT_LOG', 'X-Request-ID': 'client-123' },
  });
  assert.equal(response.headers.get('x-request-id'), 'client-123');
  assert.equal((await response.json()).data.release, 'lesson-v1');
  assert.ok(!logs.join('\n').includes('SECRET_DEMO_MUST_NOT_LOG'));
  assert.ok(!logs.join('\n').includes('COOKIE_MUST_NOT_LOG'));
  console.log('PASS health/readiness/structured request ID and redacted logs');

  const bad = createOpsApp({
    pool: { query: async () => { throw new Error('PRIVATE_SQL_PASSWORD_DETAIL'); }, end: async () => {} },
    logger: (line) => logs.push(line),
  });
  bad.server.listen(0, '127.0.0.1'); await once(bad.server, 'listening');
  const badOrigin = `http://127.0.0.1:${bad.server.address().port}`;
  try {
    assert.equal((await fetch(`${badOrigin}/healthz`)).status, 200);
    const ready = await fetch(`${badOrigin}/readyz`);
    assert.equal(ready.status, 503);
    assert.deepEqual(await ready.json(), { status: 'unavailable' });
    assert.ok(!logs.join('\n').includes('PRIVATE_SQL_PASSWORD_DETAIL'));
  } finally { await bad.shutdown(); }
  console.log('PASS simulated dependency failure: live200/ready503 and generic response');

  const root = path.dirname(fileURLToPath(import.meta.url));
  const output = path.resolve(root, 'output');
  await mkdir(output, { recursive: true });
  const keyFile = path.join(output, 'local-test.key');
  const certFile = path.join(output, 'local-test.crt');
  const configFile = path.join(output, 'local-openssl.cnf');
  await writeFile(configFile, '[req]\ndistinguished_name=dn\nprompt=no\n[dn]\nCN=localhost\n');
  const openssl = process.env.M11_OPENSSL ?? 'C:\\Users\\sotgo\\miniconda3\\Library\\bin\\openssl.exe';
  await promisify(execFile)(openssl, ['req', '-config', configFile, '-x509', '-newkey', 'rsa:2048', '-nodes',
    '-keyout', keyFile, '-out', certFile, '-days', '1', '-subj', '/CN=localhost',
    '-addext', 'subjectAltName=IP:127.0.0.1,DNS:localhost']);
  const cert = await readFile(certFile);
  proxy = createTLSProxy({ key: await readFile(keyFile), cert, target: app.origin });
  proxy.listen(0, '127.0.0.1'); await once(proxy, 'listening');
  const origin = `https://127.0.0.1:${proxy.address().port}`;
  const front = await getTLS(`${origin}/`, cert);
  const api = await getTLS(`${origin}/api/version`, cert);
  assert.equal(front.status, 200);
  assert.match(front.body, /Нэг origin/);
  assert.equal(JSON.parse(api.body).data.release, 'lesson-v1');
  assert.match(api.headers['x-request-id'], /^local-tls-[a-f0-9-]+$/);
  console.log('PASS local TLS: explicit test CA/hostname validation, static+API same origin proxy');
} finally {
  if (proxy) await new Promise((resolve) => proxy.close(resolve));
  const pending = fetch(`${app.origin}/slow`);
  await slowStarted;
  const shutdown = app.shutdown(1000);
  assert.deepEqual(await (await pending).json(), { status: 'finished' });
  await shutdown;
}
console.log('PASS graceful shutdown waits for an in-flight request before ending its pool');

for (const release of ['lesson-v2', 'lesson-v1']) {
  const next = await startApp(release);
  try {
    assert.equal((await fetch(`${next.origin}/readyz`)).status, 200);
    const payload = (await (await fetch(`${next.origin}/api/version`)).json()).data;
    assert.equal(payload.release, release);
    assert.equal(payload.message, release === 'lesson-v2' ? 'Шинэ хувилбарын код' : 'Эхний хувилбарын код');
    assert.equal('extra' in payload, release === 'lesson-v2');
  } finally { await next.shutdown(); }
}
const client = new pg.Client(m11ConnectionOptions(uri));
await client.connect();
try { assert.equal((await client.query('SELECT COUNT(*)::int AS n FROM m11_demo.goals')).rows[0].n, 1); }
finally { await client.end(); }
console.log('PASS process restart/release v2→v1 code rollback preserves the existing demo DB row');
console.log('M11 ops verification complete: 5 groups. No public DNS/TLS, Docker engine, CI or auth flow was claimed.');
