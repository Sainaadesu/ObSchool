import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseBooks } from './parse.mjs';

test('accepts valid and empty arrays without sharing objects', () => {
  const input = [{ title: 'Ном' }];
  assert.deepEqual(parseBooks(input), input);
  assert.notEqual(parseBooks(input)[0], input[0]);
  assert.deepEqual(parseBooks([]), []);
});
test('rejects invalid server data', () => {
  for (const input of [null, {}, [{ title: '' }], [{ title: 8 }], [null]]) {
    assert.throws(() => parseBooks(input), /Буруу/);
  }
});
