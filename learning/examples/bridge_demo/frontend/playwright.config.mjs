import { defineConfig } from '@playwright/test';

function localTarget(value) {
  let target;
  try { target = new URL(value); }
  catch { throw new Error('Use the loopback teaching server on 8290 or 8291'); }
  if (target.protocol !== 'http:' || target.hostname !== '127.0.0.1'
      || !['8290', '8291'].includes(target.port) || target.username || target.password
      || target.pathname !== '/' || target.search || target.hash) {
    throw new Error('Use the loopback teaching server on 8290 or 8291');
  }
  return target.origin;
}

export default defineConfig({
  testDir:'./e2e', workers:1, retries:0, reporter:'line',
  use:{baseURL:localTarget(process.env.BRIDGE_BASE_URL ?? 'http://127.0.0.1:8290'),
    trace:'off',screenshot:'off',video:'off'},
});
