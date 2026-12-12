import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "test/e2e-red", workers: 1, retries: 0,
  outputDir: "test-results-red",
  reporter: [["list"]],
  use: { trace: "on", screenshot: "only-on-failure" },
});
