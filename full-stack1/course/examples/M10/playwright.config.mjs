import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "test/e2e", workers: 1, fullyParallel: false,
  forbidOnly: Boolean(process.env.CI), retries: 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: { baseURL: "http://127.0.0.1:4196", trace: "retain-on-failure",
    screenshot: "only-on-failure", video: "off" },
});
