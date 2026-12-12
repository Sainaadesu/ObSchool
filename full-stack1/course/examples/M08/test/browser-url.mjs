import assert from 'node:assert/strict';
import { once } from 'node:events';
import { chromium } from 'playwright';
import { expect } from 'playwright/test';
import { createServer } from 'vite';
import { createApp } from '../api/app.mjs';

// Controlled repository fixture: real browser/React/proxy/HTTP/schema, no SQL or DB.
const tasks = Object.freeze([
  Object.freeze({ id: 1, title: 'Ном А', done: false, dueDate: null }),
  Object.freeze({ id: 2, title: 'Ном Б', done: true, dueDate: null }),
  Object.freeze({ id: 3, title: 'Ном В', done: false, dueDate: null }),
  Object.freeze({ id: 4, title: 'SQL Г', done: false, dueDate: null }),
]);
const repository = { async list(_ownerId, query) {
  const matches = tasks.filter((task) => task.title.toLowerCase().includes(query.q.toLowerCase())
    && (query.done === undefined || task.done === (query.done === 'true')));
  const ordered = matches.toSorted((left, right) => query.sort === '-id' ? right.id - left.id : left.id - right.id);
  return { total: matches.length, tasks: ordered.slice(query.offset, query.offset + query.limit) };
} };
const api = createApp({ repository, logger: () => {} }).listen(0, '127.0.0.1');
let vite;
let browser;
try {
  await once(api, 'listening');
  vite = await createServer({ server: { host: '127.0.0.1', port: 0,
    proxy: { '/api': `http://127.0.0.1:${api.address().port}` } } });
  await vite.listen();
  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  const base = `http://127.0.0.1:${vite.httpServer.address().port}`;
  const params = () => Object.fromEntries(new URL(page.url()).searchParams);
  const row = (title) => expect(page.getByRole('listitem')).toHaveText([`${title} — Дуусаагүй`]);

  await page.goto(`${base}/?limit=1&offset=0`);
  await row('Ном А');
  await page.getByRole('button', { name: 'Дараах', exact: true }).click();
  await expect.poll(params).toEqual({ limit: '1', offset: '1' });
  await expect(page.getByRole('listitem')).toHaveText(['Ном Б — Дууссан']);
  await page.goBack();
  await row('Ном А');
  assert.deepEqual(params(), { limit: '1', offset: '0' });
  await page.goForward();
  await expect(page.getByRole('listitem')).toHaveText(['Ном Б — Дууссан']);
  await page.getByRole('button', { name: 'Өмнөх', exact: true }).click();
  await row('Ном А');

  const filtered = { q: 'Ном', done: 'false', sort: '-id', limit: '1', offset: '0' };
  await page.goto(`${base}/?${new URLSearchParams(filtered)}`);
  await row('Ном В');
  await page.getByRole('button', { name: 'Дараах', exact: true }).click();
  await row('Ном А');
  assert.deepEqual(params(), { ...filtered, offset: '1' });
  await page.getByLabel('Ажлын нэрээр хайх').fill(' Ном А ');
  await page.getByRole('button', { name: 'Хайх', exact: true }).click();
  await expect.poll(params).toEqual({ ...filtered, q: 'Ном А' });
  await row('Ном А');
  await expect(page.getByText('Нийт 1 ажил', { exact: true })).toBeVisible();
  await page.goBack();
  await expect.poll(params).toEqual({ ...filtered, offset: '1' });
  await expect(page.getByLabel('Ажлын нэрээр хайх')).toHaveValue('Ном');
  console.log('PASS M08 URL Chromium regression: limit1 next/previous/history and q/done/sort preservation; controlled repository, no DB.');
} finally {
  await browser?.close();
  await vite?.close();
  await new Promise((resolve) => api.close(resolve));
}
