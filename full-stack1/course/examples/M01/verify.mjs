import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createExampleServer } from './server.mjs';

const server = createExampleServer();
server.listen(0, '127.0.0.1');
await once(server, 'listening');
const base = `http://127.0.0.1:${server.address().port}`;
try {
  for (const path of ['/', '/semantic', '/layout', '/styles.css', '/study-note.svg']) {
    const response = await fetch(`${base}${path}`);
    assert.equal(response.status, 200, path);
    assert.ok((await response.text()).length > 0, path);
  }
  const semantic = await fetch(`${base}/semantic?title=CSS`);
  assert.equal(semantic.status, 200);
  assert.match(await semantic.text(), /Жагсаалтад ажил нэмэгдэхгүй/);
  assert.equal((await fetch(`${base}/missing`)).status, 404);
  assert.equal((await fetch(`${base}/package.json`)).status, 404);
  assert.equal((await fetch(`${base}/layout`, { method: 'POST' })).status, 405);
  const head = await fetch(`${base}/layout`, { method: 'HEAD' });
  assert.equal(head.status, 200);
  assert.equal(await head.text(), '');
  console.log('PASS: 5 resources; query, 404, private file, 405, HEAD');
} finally {
  server.closeAllConnections();
  await new Promise((resolve) => server.close(resolve));
}
