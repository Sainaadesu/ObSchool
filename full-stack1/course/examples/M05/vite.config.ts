import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import type { Plugin, PreviewServer, ViteDevServer } from 'vite';

function installFixtures(server: ViteDevServer | PreviewServer) {
  server.middlewares.use((request, response, next) => {
    const pathname = new URL(request.url ?? '/', 'http://localhost').pathname;
    if (pathname === '/fixtures/tasks-error.json') {
      response.writeHead(500, { 'Content-Type': 'application/json' });
      response.end(JSON.stringify({ error: 'demo failure' }));
      return;
    }
    if (pathname !== '/fixtures/tasks-slow.json') { next(); return; }
    setTimeout(() => {
      if (response.destroyed) return;
      response.writeHead(200, { 'Content-Type': 'application/json' });
      response.end(JSON.stringify([{ id: 9, title: 'Хуучин удаан хариу', done: false }]));
    }, 700);
  });
}

const demoFixtures: Plugin = {
  name: 'local-teaching-fixtures',
  configureServer: installFixtures,
  configurePreviewServer: installFixtures,
};

export default defineConfig({
  plugins: [react(), demoFixtures],
  server: { host: '127.0.0.1', port: 5175, strictPort: true },
  preview: { host: '127.0.0.1', port: 4175, strictPort: true },
  test: { environment: 'jsdom', setupFiles: ['./test/setup.ts'], include: ['test/**/*.test.tsx'] },
});
