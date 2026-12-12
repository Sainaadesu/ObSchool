// Intentionally wrong assertion, isolated from the default passing suite.
import { test, expect } from "@playwright/test";
import { createFixture } from "../support/fixture.mjs";
let fixture;
test.beforeAll(async () => { fixture = await createFixture({ port: 4196, ui: true }); });
test.afterAll(async () => { await fixture?.close(); });
test("diagnostic specimen: the expected heading does not match the real UI", async ({ page }) => {
  await page.goto(fixture.base);
  await expect(page.getByRole("heading", { name: "Wrong expected heading", exact: true })).toBeVisible({ timeout: 1500 });
});
