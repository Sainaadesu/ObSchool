import http from 'node:http';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { m11ConnectionOptions } from './fixture-db.mjs';

function respond(response, status, value) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  response.end(JSON.stringify(value));
}

export function createOpsApp({ pool, release = 'lesson-v1', versionPayload = () => ({ release }), logger = console.log, onSlowStart = () => {}, allowSlow = false }) {
  let draining = false;
  const server = http.createServer((request, response) => {
    const suppliedId = request.headers['x-request-id'];
    const requestId = typeof suppliedId === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(suppliedId)
      ? suppliedId : randomUUID();
    response.setHeader('X-Request-ID', requestId);
    const started = performance.now();
    let path;
    try { path = new URL(request.url, 'http://localhost').pathname; }
    catch { return respond(response, 400, { status: 'bad_request' }); }
    response.on('finish', () => logger(JSON.stringify({
      event: 'request_complete', release, requestId, method: request.method, path,
      status: response.statusCode, durationMs: Math.round((performance.now() - started) * 10) / 10,
    })));
    route(request, response, path).catch((error) => {
      logger(JSON.stringify({ event: 'request_failed', requestId, code: error.code ?? 'internal' }));
      if (!response.headersSent) respond(response, 500, { status: 'unavailable' });
      else response.destroy();
    });
  });
  async function route(request, response, path) {
    if (!['GET', 'HEAD'].includes(request.method)) return respond(response, 405, { status: 'method_not_allowed' });
    if (path === '/healthz') return respond(response, 200, { status: 'ok' });
    if (path === '/readyz') {
      if (draining) return respond(response, 503, { status: 'unavailable' });
      try {
        const result = await pool.query('SELECT version FROM m11_demo.schema_version');
        if (result.rows[0]?.version !== 1) throw new Error('incompatible_schema');
        return respond(response, 200, { status: 'ready' });
      } catch (error) {
        logger(JSON.stringify({ event: 'readiness_failed', code: error.code ?? 'dependency' }));
        return respond(response, 503, { status: 'unavailable' });
      }
    }
    if (draining) return respond(response, 503, { status: 'unavailable' });
    if (path === '/api/version') return respond(response, 200, { success: true, data: versionPayload() });
    if (allowSlow && path === '/slow') {
      onSlowStart();
      await new Promise((resolve) => setTimeout(resolve, 200));
      return respond(response, 200, { status: 'finished' });
    }
    respond(response, 404, { status: 'not_found' });
  }
  async function shutdown(timeoutMs = 1000) {
    draining = true;
    const forced = setTimeout(() => server.closeAllConnections(), timeoutMs);
    forced.unref();
    try {
      await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
      await pool.end();
    } finally { clearTimeout(forced); }
  }
  return { server, shutdown };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const url = process.env.DATABASE_URL;
  const port = Number(process.env.PORT ?? 4211);
  const host = process.env.HOST ?? '127.0.0.1';
  if (!url) throw new Error('DATABASE_URL required (server environment only)');
  if (!Number.isInteger(port) || port < 0 || port > 65535) throw new Error('PORT invalid');
  if (!['127.0.0.1', '0.0.0.0'].includes(host)) throw new Error('HOST invalid');
  const pool = new pg.Pool({ ...m11ConnectionOptions(url), max: 3, query_timeout: 1000 });
  pool.on('error', (error) => console.error(JSON.stringify({ event: 'idle_db_error', code: error.code ?? 'connection' })));
  const artifact = process.env.M11_ARTIFACT ?? 'v1';
  if (!['v1', 'v2'].includes(artifact)) throw new Error('M11_ARTIFACT must be v1 or v2');
  const { versionPayload } = await import(`./releases/${artifact}.mjs`);
  const app = createOpsApp({ pool, release: process.env.RELEASE_ID ?? artifact, versionPayload });
  app.server.on('error', async (error) => {
    console.error(JSON.stringify({ event: 'listen_failed', code: error.code }));
    await pool.end(); process.exitCode = 1;
  });
  app.server.listen(port, host, () => console.log(JSON.stringify({ event: 'listening', port: app.server.address().port })));
  let stopping = false;
  for (const signal of ['SIGTERM', 'SIGINT']) process.on(signal, async () => {
    if (stopping) return; stopping = true;
    try { await app.shutdown(); }
    catch (error) { console.error(JSON.stringify({ event: 'shutdown_failed', code: error.code ?? 'internal' })); process.exitCode = 1; }
  });
}
