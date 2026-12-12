import assert from 'node:assert/strict';
import { once } from 'node:events';
import { chromium } from 'playwright';
import { createLessonServer } from './server.cjs';
import { isTaskList, loadTasks, saveTasks, STORAGE_KEY } from './03-storage/storage.js';
import { delayedTitle } from './04-async/async-core.js';

const checks = [];
const check = (name) => { checks.push(name); console.log(`PASS ${name}`); };
assert.equal(isTaskList([{ id: 1, title: 'DOM', done: false }]), true);
for (const invalid of [null, {}, [null], [{ id: 1, title: '', done: false }],
  [{ id: 1, title: 'DOM', done: 'false' }],
  [{ id: 1, title: 'DOM', done: true }, { id: 1, title: 'HTTP', done: false }]]) {
  assert.equal(isTaskList(invalid), false);
}
const memoryStorage = (raw) => ({ getItem: () => raw, setItem: () => {} });
assert.equal(loadTasks(memoryStorage(null)).status, 'empty');
assert.equal(loadTasks(memoryStorage('{bad')).status, 'invalid');
assert.equal(loadTasks(memoryStorage('[]')).status, 'ready');
const denied = { getItem() { throw new Error('fixture denied'); }, setItem() { throw new Error('fixture quota'); } };
assert.equal(loadTasks(denied).status, 'unavailable');
assert.equal(saveTasks([{ id: 1, title: 'DOM', done: false }], denied).ok, false);
assert.equal(saveTasks({}, memoryStorage(null)).reason, 'invalid');
check('storage shape, corrupt JSON, denied read/write');
assert.equal(await delayedTitle(false), 'DOM давтах');
await assert.rejects(delayedTitle(true), /Зориудын алдаа/);
check('Promise resolve/reject');

const server = createLessonServer();
server.listen(0, '127.0.0.1');
await once(server, 'listening');
const base = `http://127.0.0.1:${server.address().port}`;
let browser;
try {
  browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(`${base}/01-dom/`);
  assert.equal(await page.locator('#tasks li').count(), 2);
  assert.equal(await page.locator('#tasks strong').count(), 0);
  await page.getByRole('button', { name: 'Дахин зурах' }).click();
  assert.equal(await page.locator('#tasks li').count(), 2);
  check('DOM literal text and repeat render');

  await page.goto(`${base}/02-events/`);
  await page.getByLabel('Тэмдэглэлийн нэр').fill('  ');
  await page.getByLabel('Тэмдэглэлийн нэр').press('Enter');
  await page.getByRole('alert').filter({ hasText: '1–80' }).waitFor();
  assert.equal(await page.locator('#name').evaluate((element) => document.activeElement === element), true);
  await page.getByLabel('Тэмдэглэлийн нэр').fill(' шинэ ');
  await page.getByLabel('Тэмдэглэлийн нэр').press('Enter');
  await page.getByRole('status').filter({ hasText: 'Шалгасан нэр: шинэ' }).waitFor();
  await page.locator('#tasks button[data-id="1"] span').click();
  assert.equal(await page.locator('#tasks button[data-id="1"]').getAttribute('aria-pressed'), 'true');
  assert.equal(await page.locator('#tasks button[data-id="1"]').evaluate((element) => document.activeElement === element), true);
  await page.keyboard.press('Space');
  assert.equal(await page.locator('#tasks button[data-id="1"]').getAttribute('aria-pressed'), 'false');
  check('submit trim, validation focus, bubbling, keyboard toggle');

  await page.goto(`${base}/03-storage/`);
  await page.getByRole('button', { name: 'Жишээ хадгалах' }).click();
  await page.reload();
  assert.match(await page.locator('#data').textContent(), /DOM давтах/);
  await page.evaluate((key) => localStorage.setItem(key, '{bad'), STORAGE_KEY);
  await page.reload();
  assert.match(await page.getByRole('status').textContent(), /эвдэрсэн/);
  assert.equal(await page.getByRole('button', { name: 'Жишээ хадгалах' }).isDisabled(), true);
  assert.equal(await page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY), '{bad');
  await page.getByRole('button', { name: 'Зөвхөн энэ жишээний өгөгдлийг цэвэрлэх' }).click();
  assert.match(await page.getByRole('status').textContent(), /алга/);
  check('storage refresh, corrupt raw preserved, explicit reset');

  await page.goto(`${base}/04-async/`);
  await page.getByRole('button', { name: 'Жишээг ажиллуулах' }).click();
  await page.getByRole('status').filter({ hasText: 'Ирлээ: DOM давтах' }).waitFor();
  assert.equal(await page.locator('#trace').textContent(), 'A: synchronous\nB: synchronous\nC: promise microtask\nD: timer task\n');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Жишээг ажиллуулах' }).click();
  await page.getByRole('status').filter({ hasText: 'Алдаа: Зориудын алдаа' }).waitFor();
  assert.equal(await page.getByRole('button', { name: 'Жишээг ажиллуулах' }).isEnabled(), true);
  check('browser event-loop order, reject, finally');

  await page.goto(`${base}/05-fetch/`);
  const submit = page.getByRole('button', { name: 'Хайх', exact: true });
  const status = page.getByRole('status');
  await submit.click();
  await status.filter({ hasText: '2 илэрц' }).waitFor();
  for (const [mode, expected] of [['empty', 'Илэрц алга'], ['404', 'HTTP 404'], ['500', 'HTTP 500'],
    ['invalid-json', 'Уншиж чадсангүй'], ['invalid-shape', 'хэлбэр буруу'], ['offline', 'Уншиж чадсангүй']]) {
    await page.getByLabel('Fixture нөхцөл').selectOption(mode);
    await submit.click();
    await status.filter({ hasText: expected }).waitFor();
    assert.equal(await page.locator('#results').getAttribute('aria-busy'), 'false');
  }
  await page.getByLabel('Fixture нөхцөл').selectOption('success');
  await page.getByLabel('Хайлт', { exact: true }).fill('old');
  await submit.click();
  await page.getByLabel('Хайлт', { exact: true }).fill('new');
  await submit.click();
  await page.getByText('Шинэ хайлт', { exact: true }).waitFor();
  // Энд 650ms нь хуучин fixture-ийн 600ms хугацаа өнгөрөхийг батлах тестийн clock boundary.
  // UI-ийн хэвийн ажиллагааг унтаж хүлээх арга биш.
  await new Promise((resolve) => setTimeout(resolve, 650));
  assert.equal(await page.locator('#results').textContent(), 'Шинэ хайлт');
  // Abort ажиллахгүй байсан ч хуучин response-ийг request ID хамгаалах ёстой.
  await page.evaluate(() => { AbortController.prototype.abort = function noAbortFixture() {}; });
  await page.getByLabel('Хайлт', { exact: true }).fill('old');
  await submit.click();
  await page.getByLabel('Хайлт', { exact: true }).fill('new');
  await submit.click();
  await page.getByText('Шинэ хайлт', { exact: true }).waitFor();
  await new Promise((resolve) => setTimeout(resolve, 650));
  assert.equal(await page.locator('#results').textContent(), 'Шинэ хайлт');
  await page.reload();
  await page.getByLabel('Хайлт', { exact: true }).fill('old');
  await submit.click();
  await page.getByRole('button', { name: 'Цуцлах' }).click();
  assert.equal(await status.textContent(), 'Цуцаллаа');
  check('fetch success/empty/404/500/bad JSON/bad shape/network/race/cancel');

  await page.goto(`${base}/06-integration/`);
  await page.getByLabel('Өнөөдрийн зорилго').fill('HTTP тайлбарлах');
  await page.getByLabel('Өнөөдрийн зорилго').press('Enter');
  await status.filter({ hasText: 'HTTP тайлбарлах' }).waitFor();
  await page.reload();
  assert.equal(await status.textContent(), 'HTTP тайлбарлах');
  assert.deepEqual(errors, []);
  check('goal save/reload and no unhandled page exceptions');
  await context.close();
} finally {
  await browser?.close();
  await new Promise((resolve) => server.close(resolve));
}
console.log(`M03 verification complete: ${checks.length} groups.`);
