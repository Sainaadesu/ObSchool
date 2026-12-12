import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
export default defineConfig({
  cacheDir: '.vite-cache',
  plugins: [react()],
  test: {
    environment: 'jsdom', include: ['test/*.test.tsx'], setupFiles: ['test/setup.ts'],
    coverage: { provider: 'v8', include: ['src/**/*.{ts,tsx}'],
      thresholds: { lines:80, statements:80, functions:80, branches:80 }, reporter:['text','json-summary'] },
  },
});
