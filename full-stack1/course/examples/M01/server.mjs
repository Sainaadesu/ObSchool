import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

// Хичээлийн бэлэн хэрэгсэл. Зөвхөн эдгээр файлыг локал browser-т өгнө.
const routes = Object.freeze({
  '/': ['index.html', 'text/html; charset=utf-8'],
  '/semantic': ['semantic.html', 'text/html; charset=utf-8'],
  '/layout': ['layout.html', 'text/html; charset=utf-8'],
  '/styles.css': ['styles.css', 'text/css; charset=utf-8'],
  '/study-note.svg': ['study-note.svg', 'image/svg+xml'],
});

export function createExampleServer() {
  return createServer(async (request, response) => {
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      response.writeHead(405, { Allow: 'GET, HEAD' });
      response.end('Method not allowed');
      return;
    }
    const pathname = new URL(request.url, 'http://127.0.0.1').pathname;
    const route = Object.hasOwn(routes, pathname) ? routes[pathname] : undefined;
    if (!route) {
      response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      response.end('Хуудас олдсонгүй');
      return;
    }
    try {
      const body = await readFile(new URL(route[0], import.meta.url));
      response.writeHead(200, {
        'Content-Type': route[1],
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
      });
      response.end(request.method === 'HEAD' ? undefined : body);
    } catch (error) {
      console.error('Example file read failed:', error.code);
      response.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      response.end('Жишээний файлыг уншиж чадсангүй');
    }
  });
}

if (import.meta.main) {
  const server = createExampleServer();
  server.on('error', (error) => {
    console.error(`Сервер ассангүй: ${error.code}`);
    process.exitCode = 1;
  });
  server.listen(4171, '127.0.0.1', () => {
    console.log('M01: http://127.0.0.1:4171 — Ctrl+C зогсооно');
  });
}
