import { defineConfig } from "vitest/config";
export default defineConfig({
  test: { include: ["red/**/*.red.test.mjs"] },
});
