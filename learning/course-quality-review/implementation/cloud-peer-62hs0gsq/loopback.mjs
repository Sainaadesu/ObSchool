import assert from 'node:assert/strict';
import http from 'node:http';
import { lookup } from 'node:dns/promises';
const addresses = await lookup('localhost', { all: true });
assert.ok(addresses.length > 0);
const server = http.createServer((req, res) => {
  res.writeHead(req.url === '/books/7' ? 200 : 404, { 'Content-Type': 'text/plain' });
  res.end(req.url === '/books/7' ? 'book-7' : 'not-found');
});
try {
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  const url = `http://127.0.0.1:${server.address().port}`;
  const ok = await fetch(`${url}/books/7`, { signal: AbortSignal.timeout(2000) });
  assert.equal(ok.status, 200);
  assert.equal(await ok.text(), 'book-7');
  const missing = await fetch(`${url}/missing`, { signal: AbortSignal.timeout(2000) });
  assert.equal(missing.status, 404);
  await missing.text();
  console.log(JSON.stringify({ addresses, result: 'PASS: local HTTP 200/404' }));
} finally {
  server.closeAllConnections();
  await new Promise(resolve => server.close(resolve));
}
