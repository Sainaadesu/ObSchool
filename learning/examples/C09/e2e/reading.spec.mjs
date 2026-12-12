import { test, expect } from '@playwright/test';
test('keyboard entry and route survive browser navigation', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Номын нэр').fill('Шинэ ном');
  await page.getByLabel('Номын нэр').press('Enter');
  await expect(page.getByText('Шинэ ном')).toBeVisible();
  await page.getByRole('link', {name:'Хайх'}).click();
  await expect(page.getByText('Python тэмдэглэл')).toBeVisible();
  await page.reload();
  await expect(page.getByText('Python тэмдэглэл')).toBeVisible();
});
test('server failure is visible in a real browser', async ({ page }) => {
  await page.route('**/books.json*', route => route.fulfill({status:503,body:'unavailable'}));
  await page.goto('/#search');
  await expect(page.getByRole('alert')).toHaveText('Татаж чадсангүй');
});
