import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()], cacheDir: '.vite-cache',
  server: {host:'127.0.0.1', port:8291, strictPort:true, proxy:{'/api':'http://127.0.0.1:8290'}},
  test: {environment:'jsdom', include:['test/*.test.{ts,tsx}'], setupFiles:['test/setup.ts'],
    coverage:{provider:'v8', include:['src/**/*.{ts,tsx}'],
      thresholds:{lines:80,statements:80,functions:80,branches:80}, reporter:['text','json-summary']}},
});
