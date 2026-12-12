// Зохиогчийн сонголтот smoke. npm dependency суулгахгүй; байгаа Playwright module-ийн зам авна.
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createExampleServer } from './server.mjs';

if (!process.argv[2]) throw new Error('Pass an existing playwright/index.mjs path.');
const { chromium } = await import(pathToFileURL(resolve(process.argv[2])).href);
const server = createExampleServer();
server.listen(0, '127.0.0.1');
await once(server, 'listening');
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ headless: true });
try {
  const page = await browser.newPage();
  await page.goto(`${base}/semantic`);
  assert.equal(await page.getByRole('heading', { level: 1 }).count(), 1);
  await page.getByRole('button', { name: 'Хүсэлт илгээх' }).click();
  assert.equal(new URL(page.url()).search, '');
  assert.equal(await page.getByLabel('Ажлын нэр (заавал)').evaluate((el) => el.validity.valueMissing), true);
  await page.getByLabel('Ажлын нэр (заавал)').pressSequentially('CSS давтах');
  await page.getByRole('button', { name: 'Хүсэлт илгээх' }).click();
  await page.waitForURL('**/semantic?**');
  assert.equal(new URL(page.url()).searchParams.get('title'), 'CSS давтах');
  assert.equal(await page.locator('#tasks li').count(), 2);
  await page.goto(`${base}/layout`);
  await page.keyboard.press('Tab');
  assert.equal(await page.locator('.skip-link').evaluate((el) => el === document.activeElement), true);
  assert.equal(await page.locator('.skip-link').evaluate((el) => getComputedStyle(el).outlineStyle), 'solid');
  await mkdir(new URL('./output/playwright/', import.meta.url), { recursive: true });
  for (const width of [320, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.locator('.task span').first().evaluate((el) => { el.textContent = 'УртНэр'.repeat(30); });
    const dimensions = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      viewport: document.documentElement.clientWidth,
      columns: getComputedStyle(document.querySelector('.board')).gridTemplateColumns.split(' ').length,
    }));
    assert.ok(dimensions.scroll <= dimensions.viewport, `${width}: overflow`);
    assert.equal(dimensions.columns, width < 768 ? 1 : 2);
    await page.screenshot({ path: fileURLToPath(new URL(`./output/playwright/layout-${width}.png`, import.meta.url)), fullPage: true });
  }
  console.log('PASS: semantic heading, required form, GET query, static list, keyboard focus, long title at 320/768/1280');
} finally {
  await browser.close();
  server.closeAllConnections();
  await new Promise((done) => server.close(done));
}
