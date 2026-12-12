import assert from 'node:assert/strict';
import test from 'node:test';
import { randomBytes } from 'node:crypto';
import { hashPassword, verifyPassword } from '../src/passwords.mjs';

test('standard scrypt verifies the original password and rejects a different one', async () => {
  const password = randomBytes(24).toString('base64url');
  const record = await hashPassword(password);
  assert.notEqual(record.hash, password);
  assert.equal(record.N, 131072);
  assert.equal(await verifyPassword(password, record), true);
  assert.equal(await verifyPassword(`${password}x`, record), false);
  assert.equal(await verifyPassword(password, { ...record, N: 2 }), false);
});
