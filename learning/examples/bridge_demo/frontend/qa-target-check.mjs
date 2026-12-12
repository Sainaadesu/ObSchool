import test from 'node:test';
import assert from 'node:assert/strict';

let serial = 0;
async function withTarget(value, inspect) {
  const before = process.env.BRIDGE_BASE_URL;
  process.env.BRIDGE_BASE_URL = value;
  try { await inspect(import(`./playwright.config.mjs?case=${serial++}`)); }
  finally {
    if (before === undefined) delete process.env.BRIDGE_BASE_URL;
    else process.env.BRIDGE_BASE_URL = before;
  }
}

test('QA accepts only the local teaching service origins', async () => {
  for (const value of ['http://127.0.0.1:8290', 'http://127.0.0.1:8291/']) {
    await withTarget(value, async result => {
      assert.match((await result).default.use.baseURL, /^http:\/\/127\.0\.0\.1:829[01]\/?$/);
    });
  }
});

test('QA refuses remote, credential-bearing, redirected-path and malformed targets', async () => {
  for (const value of ['https://example.invalid', 'http://203.0.113.9:8290',
    'http://name:dummy@127.0.0.1:8290', 'http://127.0.0.1:8290/other',
    'http://127.0.0.1:8290/?redirect=external', 'not a URL']) {
    await withTarget(value, async result => { await assert.rejects(result); });
  }
});
