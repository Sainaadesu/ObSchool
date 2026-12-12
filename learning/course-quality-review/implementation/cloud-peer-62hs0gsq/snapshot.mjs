import assert from 'node:assert/strict';

const before = {
  power: 'off', settings: { ramMiB: 1024, network: 'none' },
  disk: { 'notes.txt': 'draft' }, memory: null,
};
const snapshot = structuredClone(before);
const changed = {
  ...before, settings: { ...before.settings, ramMiB: 1536 },
  disk: { ...before.disk, 'notes.txt': 'published', 'later.txt': 'new' },
};
const hostReport = { text: 'snapshot experiment completed' };
const restored = structuredClone(snapshot);
assert.equal(changed.disk['notes.txt'], 'published');
assert.equal(restored.disk['notes.txt'], 'draft');
assert.equal(restored.disk['later.txt'], undefined);
assert.equal(restored.settings.ramMiB, 1024);
assert.equal(restored.memory, null);
assert.equal(hostReport.text, 'snapshot experiment completed');

const linkedClone = { parentSnapshot: 'S1', ownChanges: { 'notes.txt': 'linked' } };
const fullClone = { parentSnapshot: null, disk: structuredClone(snapshot.disk) };
const canResolve = (clone, availableParents) =>
  clone.parentSnapshot === null || availableParents.includes(clone.parentSnapshot);
assert.equal(canResolve(linkedClone, []), false);
assert.equal(canResolve(fullClone, []), true);
console.log('PASS: disk/settings restored; external report unchanged; clone dependency checked');
