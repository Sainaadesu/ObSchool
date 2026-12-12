import assert from 'node:assert/strict';
const baseline = { dns: true, route: true, nat: true, allow: true, listener: true, tls: true };
function trace(config) {
  const stages = ['dns', 'route', 'nat', 'allow', 'listener', 'tls'];
  const failed = stages.find(stage => !config[stage]);
  return failed ? { stop: failed, http: null } : { stop: null, http: 200 };
}
assert.deepEqual(trace(baseline), { stop: null, http: 200 });
assert.equal(trace({ ...baseline, dns: false }).stop, 'dns');
assert.equal(trace({ ...baseline, allow: false }).stop, 'allow');
assert.equal(trace({ ...baseline, listener: false }).stop, 'listener');
assert.equal(trace({ ...baseline, tls: false }).http, null);
console.log('PASS: distinct request boundaries');

const putObject = (store, key, value, canWrite) => {
  if (!canWrite) throw new Error('denied');
  return { ...store, [key]: value };
};
const bytes = [65, 66, 67, 68, 69, 70]; // ASCII ABCDEF
const patched = bytes.map((value, index) => index === 2 ? 88 : value);
assert.equal(String.fromCharCode(...patched), 'ABXDEF');
assert.equal(String.fromCharCode(...bytes), 'ABCDEF');
const files = { '/team/note.txt': 'ABCDEF' };
const updatedFiles = { ...files, '/team/note.txt': 'ABXDEF' };
const originalObjects = { 'team/note.txt': 'ABCDEF' };
const updatedObjects = putObject(originalObjects, 'team/note.txt', 'ABXDEF', true);
assert.throws(() => putObject(originalObjects, 'team/note.txt', 'bad', false), /denied/);
assert.equal(originalObjects['team/note.txt'], 'ABCDEF');
const backup = structuredClone(updatedObjects);
const deleted = Object.fromEntries(Object.entries(updatedObjects).filter(([key]) => key !== 'team/note.txt'));
assert.equal(deleted['team/note.txt'], undefined);
const newClientSameStore = { store: updatedObjects };
assert.equal(newClientSameStore.store['team/note.txt'], 'ABXDEF');
const freshRestoredStore = structuredClone(backup);
assert.equal(freshRestoredStore['team/note.txt'], 'ABXDEF');
assert.equal(updatedFiles['/team/note.txt'], freshRestoredStore['team/note.txt']);
console.log('PASS: update, denied write, delete, client recreation, fresh restore model');
