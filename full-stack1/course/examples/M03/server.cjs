// Хичээлийн localhost fixture. Production API биш; M06-д HTTP-г задлан сурна.
const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const tasks = [
  { id: 1, title: 'DOM давтах', done: false },
  { id: 2, title: 'HTTP тайлбарлах', done: true },
];
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css' };

function send(response, status, body, type = 'application/json') {
  response.writeHead(status, {
    'Content-Type': `${type}; charset=utf-8`,
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  response.end(body);
}

async function api(url, response) {
  const mode = url.searchParams.get('mode') ?? 'success';
  const query = url.searchParams.get('q') ?? '';
  await new Promise((resolve) => setTimeout(resolve, query === 'old' ? 600 : 30));
  if (mode === '404' || mode === '500') {
    return send(response, Number(mode), JSON.stringify({ error: 'Зориудын fixture алдаа' }));
  }
  if (mode === 'invalid-json') return send(response, 200, '{broken');
  if (mode === 'invalid-shape') return send(response, 200, JSON.stringify({ tasks: 'wrong' }));
  const results = mode === 'empty' ? [] : query === 'old' || query === 'new'
    ? [{ id: query === 'old' ? 11 : 12, title: query === 'old' ? 'Хуучин хайлт' : 'Шинэ хайлт', done: false }]
    : tasks.filter((task) => task.title.toLowerCase().includes(query.toLowerCase()));
  send(response, 200, JSON.stringify(results));
}

async function handle(request, response, root) {
  if (!['GET', 'HEAD'].includes(request.method)) {
    response.setHeader('Allow', 'GET, HEAD');
    return send(response, 405, JSON.stringify({ error: 'Read-only fixture' }));
  }
  const url = new URL(request.url, 'http://localhost');
  if (url.pathname === '/api/disconnect') return request.socket.destroy();
  if (url.pathname === '/api/tasks') return api(url, response);
  let pathname;
  try { pathname = decodeURIComponent(url.pathname); }
  catch { return send(response, 400, JSON.stringify({ error: 'Буруу URL' })); }
  if (pathname.endsWith('/')) pathname += 'index.html';
  const target = path.resolve(root, `.${pathname}`);
  const type = types[path.extname(target)];
  if (!target.startsWith(`${root}${path.sep}`) || !type) {
    return send(response, 404, JSON.stringify({ error: 'Олдсонгүй' }));
  }
  try { send(response, 200, await fs.readFile(target), type); }
  catch (error) {
    if (!['ENOENT', 'EISDIR'].includes(error.code)) console.error('Fixture read:', error.code);
    send(response, 404, JSON.stringify({ error: 'Олдсонгүй' }));
  }
}

function createLessonServer({ staticRoot = __dirname } = {}) {
  const root = path.resolve(staticRoot);
  return http.createServer((request, response) => {
    handle(request, response, root).catch((error) => {
      console.error('Fixture request:', error);
      if (!response.headersSent) send(response, 500, JSON.stringify({ error: 'Fixture алдаа' }));
      else response.destroy();
    });
  });
}

module.exports = { createLessonServer };
if (require.main === module) {
  const port = Number(process.env.PORT ?? 4173);
  if (!Number.isInteger(port) || port < 0 || port > 65535) throw new Error('PORT буруу');
  const server = createLessonServer({ staticRoot: process.argv[2] ?? __dirname });
  server.on('error', (error) => { console.error(error.message); process.exitCode = 1; });
  server.listen(port, '127.0.0.1', () => {
    console.log(`M03 fixtures: http://127.0.0.1:${server.address().port}/01-dom/`);
  });
}
