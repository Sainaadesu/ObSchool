// Энэ тест зөвхөн жижиг goal жишээг шалгана. P1-ийн тестийг суралцагч өөрөө бичнэ.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext();
try {
  const page = await context.newPage();
  const origin = process.env.M03_BASE_URL ?? 'http://127.0.0.1:4173';
  await page.goto(`${origin}/06-integration/`);
  const input = page.getByLabel('Өнөөдрийн зорилго');
  await input.fill('HTTP тайлбарлах');
  await input.press('Enter');
  await page.getByRole('status').filter({ hasText: 'HTTP тайлбарлах' }).waitFor();
  await page.reload();
  await page.getByRole('status').filter({ hasText: 'HTTP тайлбарлах' }).waitFor();
  assert.equal(await page.getByRole('status').textContent(), 'HTTP тайлбарлах');
  console.log('PASS: keyboard submit → save → refresh → same goal');
} finally {
  await context.close();
  await browser.close();
}
