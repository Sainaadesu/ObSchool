import assert from 'node:assert/strict';
import { once } from 'node:events';
import { chromium } from 'playwright';
import { expect } from 'playwright/test';
import { createServer } from 'vite';
import { Pool } from 'pg';
import { createApp } from '../api/app.mjs';
import { createRepository } from '../api/repository.mjs';
import { fixtureConfig } from '../api/fixture-config.mjs';

const pool = new Pool({ ...fixtureConfig(process.env.M08_DATABASE_URL) });
const realRepository = createRepository(pool);
let release;
let blocked = new Promise((resolve) => { release = resolve; });
let broken = false;
const repository = { async list(...args) {
  if (blocked) await blocked;
  if (broken) throw new Error('simulated private database failure');
  return realRepository.list(...args);
} };
const api = createApp({ repository, logger: () => {} }).listen(0, '127.0.0.1');
await once(api, 'listening');
const vite = await createServer({ server: { host: '127.0.0.1', port: 0,
  proxy: { '/api': `http://127.0.0.1:${api.address().port}` } } });
let browser;
try {
  await vite.listen();
  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  const unexpected = [];
  page.on('pageerror', (error) => unexpected.push(error.message));
  const base = `http://127.0.0.1:${vite.httpServer.address().port}`;
  await page.goto(base);
  await page.getByText('Уншиж байна…', { exact: true }).waitFor();
  release(); blocked = null;
  await page.getByText('Нийт 3 ажил', { exact: true }).waitFor();
  await expect(page.getByRole('listitem')).toHaveCount(2);
  await page.getByRole('button', { name: 'Дараах', exact: true }).click();
  await page.waitForURL(/offset=2/);
  await expect(page.getByRole('listitem')).toHaveCount(1);
  await page.reload();
  await page.getByText('Нийт 3 ажил', { exact: true }).waitFor();
  await expect(page.getByRole('listitem')).toHaveCount(1);
  await page.getByLabel('Ажлын нэрээр хайх').fill('not-in-demo-phrase');
  await page.getByRole('button', { name: 'Хайх', exact: true }).click();
  await page.getByText('Тохирох ажил алга.', { exact: true }).waitFor();
  assert.ok(page.url().includes('q=not-in-demo-phrase'));
  await page.goBack();
  await page.getByText('Нийт 3 ажил', { exact: true }).waitFor();
  assert.equal(await page.getByLabel('Ажлын нэрээр хайх').inputValue(), '');
  broken = true;
  await page.getByLabel('Ажлын нэрээр хайх').fill('force-api-error');
  await page.getByRole('button', { name: 'Хайх', exact: true }).click();
  await page.getByRole('alert').waitFor();
  assert.ok((await page.getByRole('alert').innerText()).includes('HTTP 500'));
  assert.ok(!(await page.locator('body').innerText()).includes('private database'));
  await page.route('**/api/tasks?**', (route) => route.fulfill({
    status: 200, contentType: 'application/json', body: '{"success":true,"data":"wrong"}' }));
  await page.getByLabel('Ажлын нэрээр хайх').fill('bad-shape');
  await page.getByRole('button', { name: 'Хайх', exact: true }).click();
  await page.getByText('Хариуны өгөгдөл хүлээсэн хэлбэртэй таарсангүй.', { exact: true }).waitFor();
  assert.deepEqual(unexpected, []);
  console.log('PASS M08 Chromium: actual DB/proxy/API, loading, pagination, refresh/back URL, empty, HTTP500, schema error.');
} finally {
  release();
  await browser?.close();
  await vite.close();
  await new Promise((resolve) => api.close(resolve));
  await pool.end();
}
