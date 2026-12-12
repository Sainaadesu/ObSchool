import https from 'node:https';
import http from 'node:http';
import { randomUUID } from 'node:crypto';
const html = '<!doctype html><html lang="mn"><meta charset="utf-8"><title>M11 local proxy</title><h1>Нэг origin</h1><p>API: <a href="/api/version">/api/version</a></p></html>';
export function createTLSProxy({ key, cert, target }) {
  const upstream = new URL(target);
  if (upstream.protocol !== 'http:' || upstream.hostname !== '127.0.0.1') throw new Error('Fixture upstream must be local HTTP');
  return https.createServer({ key, cert }, (request, response) => {
    let path;
    try { path = new URL(request.url, 'https://localhost').pathname; }
    catch { response.writeHead(400).end(); return; }
    if (!['GET', 'HEAD'].includes(request.method)) { response.writeHead(405).end(); return; }
    if (path === '/') {
      response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); response.end(html); return;
    }
    if (!['/api/version', '/healthz', '/readyz'].includes(path)) { response.writeHead(404).end(); return; }
    const outgoing = http.request(new URL(request.url, upstream), {
      method: request.method, headers: { Accept: 'application/json', 'X-Request-ID': `local-tls-${randomUUID()}` },
    }, (incoming) => { response.writeHead(incoming.statusCode, incoming.headers); incoming.pipe(response); });
    outgoing.on('error', () => {
      if (!response.headersSent) response.writeHead(503, { 'Content-Type': 'application/json' });
      response.end('{"status":"unavailable"}');
    });
    request.pipe(outgoing);
  });
}
