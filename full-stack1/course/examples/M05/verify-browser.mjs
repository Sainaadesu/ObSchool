import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { createServer, preview } from 'vite';

if (!process.argv[2]) throw new Error('Pass an existing playwright/index.mjs path.');
const { chromium } = await import(pathToFileURL(resolve(process.argv[2])).href);
const dev = await createServer({ server: { port: 0, strictPort: false } });
await dev.listen();
const base = `http://127.0.0.1:${dev.httpServer.address().port}`;
const browser = await chromium.launch({ headless: true });
let built;
try {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(base);
  assert.equal(await page.getByRole('listitem').count(), 2);
  await page.goto(`${base}/snapshot`);
  await page.getByRole('button', { name: '+3', exact: true }).click();
  assert.match(await page.getByRole('status').textContent(), /3/);
  await page.goto(`${base}/form`);
  await page.getByRole('textbox').fill('   ');
  await page.getByRole('textbox').press('Enter');
  await page.getByRole('alert').waitFor();
  assert.equal(await page.getByRole('textbox').evaluate((el) => el === document.activeElement), true);
  await page.getByRole('textbox').fill('  CSS шинэ ажил  ');
  await page.getByRole('button', { name: 'Нэмэх', exact: true }).click();
  await page.getByRole('checkbox', { name: 'CSS шинэ ажил', exact: true }).check();
  assert.match(await page.getByRole('status').textContent(), /Дуусаагүй: 1/);
  await page.goto(`${base}/shared`);
  await page.getByRole('checkbox', { name: 'HTML давтах', exact: true }).check();
  assert.match(await page.getByRole('status').textContent(), /2 \/ 2/);
  await mkdir(new URL('./output/playwright/', import.meta.url), { recursive: true });
  for (const width of [320, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), true);
    await page.screenshot({ path: fileURLToPath(new URL(`./output/playwright/shared-${width}.png`, import.meta.url)), fullPage: true });
  }
  await page.goto(`${base}/fetch`);
  await page.getByText('HTML давтах', { exact: true }).waitFor();
  await page.getByLabel('Жишээ хариу').selectOption('empty');
  await page.getByText('Одоогоор ажил алга.', { exact: true }).waitFor();
  await page.getByLabel('Жишээ хариу').selectOption('error');
  await page.getByRole('alert').filter({ hasText: 'HTTP 500' }).waitFor();
  await page.getByLabel('Жишээ хариу').selectOption('invalid');
  await page.getByRole('alert').filter({ hasText: 'хэлбэр' }).waitFor();
  await page.getByLabel('Жишээ хариу').selectOption('slow');
  await page.getByLabel('Жишээ хариу').selectOption('a');
  await page.getByText('HTML давтах', { exact: true }).waitFor();
  await page.waitForTimeout(800); // Delayed fixture is 700ms; assert it cannot replace the new choice.
  assert.equal(await page.getByText('Хуучин удаан хариу', { exact: true }).count(), 0);
  await page.goto(`${base}/tasks?show=open`);
  assert.equal(await page.getByRole('link', { name: 'Git тэмдэглэл унших', exact: true }).count(), 0);
  await page.getByRole('link', { name: 'HTML давтах', exact: true }).click();
  await page.waitForURL('**/tasks/1');
  assert.equal(await page.getByRole('heading', { level: 1 }).evaluate((el) => el === document.activeElement), true);
  await page.goBack();
  assert.equal(new URL(page.url()).searchParams.get('show'), 'open');
  await page.goto(`${base}/tasks/999`);
  await page.getByRole('heading', { name: 'Ажил олдсонгүй', exact: true }).waitFor();
  await page.goto(`${base}/not-a-route`);
  await page.getByRole('heading', { name: 'Хуудас олдсонгүй', exact: true }).waitFor();
  built = await preview({ preview: { port: 0, strictPort: false } });
  const builtBase = `http://127.0.0.1:${built.httpServer.address().port}`;
  await page.goto(`${builtBase}/tasks/1`);
  await page.getByRole('heading', { name: 'HTML давтах', exact: true }).waitFor();
  await page.reload();
  await page.getByRole('heading', { name: 'HTML давтах', exact: true }).waitFor();
  assert.deepEqual(errors, []);
  console.log('PASS: dev props/state/form/shared/fetch states and race, responsive 320/768/1280, route focus/back/not-found; built direct URL/refresh; no page errors.');
} finally {
  await browser.close();
  await dev.close();
  if (built) await new Promise((done) => built.httpServer.close(done));
}
