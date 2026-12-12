import assert from 'node:assert/strict';
const pageBytes = 4096;
const guest = { 4: { page: 9, write: true }, 5: { page: 10, write: false } };
const nested = { 9: { page: 30, write: true }, 10: { page: 31, write: false } };
function translate(address, operation, g = guest, n = nested) {
  if (!Number.isSafeInteger(address) || address < 0) throw new Error('bad address');
  if (!['read', 'write'].includes(operation)) throw new Error('bad operation');
  const page = Math.floor(address / pageBytes);
  const offset = address % pageBytes;
  const first = g[page];
  if (!first) return { fault: 'guest-not-present', page, offset };
  if (operation === 'write' && !first.write) return { fault: 'guest-permission', page, offset };
  const second = n[first.page];
  if (!second) return { fault: 'nested-not-present', page, offset };
  if (operation === 'write' && !second.write) return { fault: 'nested-permission', page, offset };
  return { gpa: first.page * pageBytes + offset, hpa: second.page * pageBytes + offset, offset };
}
assert.deepEqual(translate(16913, 'read'), { gpa: 37393, hpa: 123409, offset: 529 });
assert.equal(translate(5 * pageBytes + 7, 'write').fault, 'guest-permission');
assert.equal(translate(6 * pageBytes, 'read').fault, 'guest-not-present');
const restricted = { ...nested, 9: { ...nested[9], write: false } };
assert.equal(translate(16913, 'write', guest, restricted).fault, 'nested-permission');
assert.equal(translate(16913, 'read', guest, {}).fault, 'nested-not-present');
console.log('PASS: address, offset and both permission boundaries');

const rounds = (ram, copy, dirty, count) => {
  if (![ram, copy, dirty, count].every(Number.isFinite) || ram <= 0 || copy <= 0 || dirty < 0 || !Number.isInteger(count) || count < 1) throw new Error('bad rates');
  return Array.from({ length: count }).reduce((rows) => {
    const mib = rows.length ? rows.at(-1).nextMiB : ram;
    const seconds = mib / copy;
    return [...rows, { mib, seconds, nextMiB: Math.min(ram, dirty * seconds) }];
  }, []);
};
assert.deepEqual(rounds(1024, 256, 64, 3).map(r => r.nextMiB), [256, 64, 16]);
assert.deepEqual(rounds(1024, 256, 320, 3).map(r => r.nextMiB), [1024, 1024, 1024]);
assert.equal(16 / 256 + 0.02, 0.0825);
console.log('PASS: converging and non-converging pre-copy fixtures');
