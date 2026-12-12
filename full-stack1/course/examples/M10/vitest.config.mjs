import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
export default defineConfig({
  plugins: [react()],
  test: {
    include: ["test/unit/**/*.test.ts", "test/component/**/*.test.tsx"],
    environment: "jsdom",
    setupFiles: ["test/setup.ts"],
    coverage: {
      provider: "v8", include: ["src/**/*.{ts,tsx}"],
      thresholds: { statements: 80, branches: 80, functions: 80, lines: 80 },
      reporter: ["text", "json-summary", "html"],
    },
  },
});
