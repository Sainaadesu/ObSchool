import { test, expect } from "@playwright/test";
import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { createFixture } from "../support/fixture.mjs";
let fixture;
test.beforeAll(async () => { fixture = await createFixture({ port: 4196, ui: true }); });
test.afterAll(async () => { await fixture?.close(); });

async function signIn(page, label) {
  const email = `${fixture.prefix}-${label}@example.test`;
  const password = randomBytes(24).toString("base64url");
  await page.goto(fixture.base);
  await expect(page.getByRole("status")).toHaveText("Бэлэн.");
  await page.getByLabel("Бүртгэх email", { exact: true }).fill(email);
  await page.getByLabel("Шинэ demo нууц үг", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Бүртгэх", exact: true }).click();
  await expect(page.getByRole("status")).toHaveText("Бүртгэлийн хүсэлт боловсруулагдлаа.");
  await page.getByLabel("Нэвтрэх email", { exact: true }).fill(email);
  await page.getByLabel("Demo нууц үг", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Нэвтрэх", exact: true }).click();
  await expect(page.getByRole("status")).toHaveText("Нэвтэрлээ.");
}

test("register/login → real DB create/edit/search → isolated owner → logout", async ({ page, browser }) => {
  await signIn(page, "browser-a");
  await page.getByLabel("Ажлын нэр", { exact: true }).fill("Ном унших");
  const createdPromise = page.waitForResponse((response) => response.url().endsWith("/api/tasks") && response.request().method() === "POST");
  await page.getByRole("button", { name: "Ажил үүсгэх", exact: true }).click();
  const created = await (await createdPromise).json();
  await expect(page.getByRole("listitem")).toHaveCount(1);
  const row = page.getByRole("listitem").filter({ hasText: "Ном унших" });
  await row.getByLabel("Шинэ нэр", { exact: true }).fill("Ном давтах");
  await row.getByRole("button", { name: "Нэр солих", exact: true }).click();
  await expect(page.getByRole("status")).toHaveText("Нэр шинэчиллээ.");
  await page.getByLabel("Ажлын нэрээр хайх", { exact: true }).fill("БАЙХГҮЙ");
  await expect(page.getByRole("listitem")).toHaveCount(0);
  await page.getByLabel("Ажлын нэрээр хайх", { exact: true }).fill("ДАВТАХ");
  await expect(page.getByRole("listitem")).toHaveCount(1);
  const resources = await page.evaluate(() => performance.getEntriesByType("resource")
    .filter((entry) => entry.name.includes("/api/"))
    .map((entry) => ({ endpoint: new URL(entry.name).pathname, durationMs: entry.duration })));
  expect(resources.length).toBeGreaterThan(0);
  const timingPath = test.info().outputPath("browser-api-timings.json");
  await mkdir(dirname(timingPath), { recursive: true });
  await writeFile(timingPath, JSON.stringify(resources, null, 2));
  await test.info().attach("browser-api-timings", { path: timingPath, contentType: "application/json" });
  const other = await browser.newContext();
  try {
    const second = await other.newPage();
    await signIn(second, "browser-b");
    await expect(second.getByRole("listitem")).toHaveCount(0);
    const foreign = await second.request.get(`${fixture.base}/api/tasks/${created.data.id}`);
    expect(foreign.status()).toBe(404);
  } finally { await other.close(); }
  await page.getByRole("button", { name: "Гарах", exact: true }).click();
  await expect(page.getByRole("status")).toHaveText("Гарлаа.");
  expect((await page.request.get(`${fixture.base}/api/tasks`)).status()).toBe(401);
});

test("keyboard-only form use keeps useful focus after create and edit", async ({ page }) => {
  await signIn(page, "keyboard");
  const title = page.getByLabel("Ажлын нэр", { exact: true });
  await expect(title).toBeFocused();
  await page.keyboard.type("Keyboard ажил");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("status")).toHaveText("Ажил үүслээ.");
  await expect(title).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Ажил үүсгэх", exact: true })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByLabel("Ажлын нэрээр хайх", { exact: true })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("listitem").getByLabel("Шинэ нэр", { exact: true })).toBeFocused();
  await page.keyboard.press("ControlOrMeta+A");
  await page.keyboard.type("Шинэ keyboard нэр");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("status")).toHaveText("Нэр шинэчиллээ.");
  await expect(page.getByLabel("Ажлын нэрээр хайх", { exact: true })).toBeFocused();
});
