'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const core = require('../progress-core.js');

const entries = Object.freeze([
  Object.freeze({ id: 'main:C00-01', path: 'learning/lessons/C00/C00-01.md', materialStatus: 'material_ready' }),
  Object.freeze({ id: 'skills:LC-01', path: 'learning/transferable-skills/LC/lessons/LC-01.md', materialStatus: 'material_ready' }),
  Object.freeze({ id: 'legacy:03', path: 'full-stack/03/01.md', materialStatus: 'reference' }),
]);
const legacy = '\uFEFF# Сайнаагийн ахиц\r\n\r\n| C00 | not_started |\r\n\n```text\nKeep [x], examples and → exact.\n```\n';
const freeze = (value) => {
  if (value && typeof value === 'object') {
    Object.freeze(value);
    for (const child of Object.values(value)) freeze(child);
  }
  return value;
};
const start = '<!-- course-dashboard-state:start -->';
const end = '<!-- course-dashboard-state:end -->';
const documentFor = (state) => `${start}\n\`\`\`json\n${JSON.stringify(state)}\n\`\`\`\n${end}`;
const record = (patch = {}) => ({ status: 'not_started', lastStudied: null, reviewDate: null, evidence: '', help: '', notes: '', ...patch });

test('empty tracking state chooses the requested LC first without inventing learning', () => {
  assert.deepEqual(core.createState(entries), { schemaVersion: 1, activeId: 'skills:LC-01', records: {}, sessions: [] });
  assert.equal(core.createState([{ id: 'LC-01' }]).activeId, 'LC-01');
  assert.equal(core.createState([{ id: 'other', unitId: 'LC-01' }]).activeId, 'other');
  assert.equal(core.createState([{ id: 'first' }]).activeId, 'first');
  assert.equal(core.createState([]).activeId, null);
});

test('catalog rejects duplicate, dangerous and malformed IDs', () => {
  for (const bad of [null, {}, [null], [{ id: '' }], [{ id: 'constructor' }], [{ id: '__proto__' }], [{ id: 'a' }, { id: 'a' }]]) {
    assert.throws(() => core.createState(bad));
  }
  assert.throws(() => core.createState(new Array(1)));
});

test('untracked legacy document initializes read-only and round-trips without losing bytes', () => {
  const state = core.parseDocument(legacy, entries);
  const saved = core.serializeDocument(legacy, state);
  assert.ok(saved.startsWith(legacy));
  assert.equal(saved.split(start).length - 1, 1);
  assert.deepEqual(core.parseDocument(saved, entries), state);
  assert.equal(core.serializeDocument(saved, state), saved);
  assert.deepEqual(core.parseDocument('', []), core.createState([]));
});

test('replacement preserves exact prefix and suffix, including mixed line endings and Mongolian', () => {
  const initial = core.createState(entries);
  const before = `${legacy}\n${documentFor(initial)}\r\n## Өмнөх ажлын түүх\r\nХадгална.\n`;
  const updated = core.setActive(freeze(initial), 'legacy:03', entries);
  const after = core.serializeDocument(before, updated);
  assert.equal(after.slice(0, after.indexOf(start)), before.slice(0, before.indexOf(start)));
  assert.equal(after.slice(after.indexOf(end) + end.length), before.slice(before.indexOf(end) + end.length));
  assert.deepEqual(core.parseDocument(after, entries), updated);
});

test('user text containing reserved markers cannot break the next read or rewrite', () => {
  const initial = core.createState(entries);
  const notes = `${start}\n\`\`\`json\n</script>\n${end}\nLiteral \\u003c remains literal.`;
  const state = core.updateRecord(initial, 'skills:LC-01', { notes, help: end, evidence: start }, entries);
  const saved = core.serializeDocument(legacy, state, entries);
  assert.equal(saved.split(start).length - 1, 1);
  assert.equal(saved.split(end).length - 1, 1);
  assert.ok(!saved.includes('</script>'));
  assert.deepEqual(core.parseDocument(saved, entries), state);
  assert.equal(core.serializeDocument(saved, state, entries), saved);
  assert.equal(state.records['skills:LC-01'].notes, notes);
});

test('markers, malformed JSON and unknown schemas fail closed on read and write', () => {
  const state = core.createState(entries);
  const broken = [start, end, `${end}\n${start}`, `${documentFor(state)}\n${documentFor(state)}`,
    `prefix${documentFor(state)}`, `${start}\nnot-json\n${end}`, `${start}\n\`\`\`json\n{bad}\n\`\`\`\n${end}`,
    documentFor({ ...state, schemaVersion: 2 })];
  for (const text of broken) {
    assert.throws(() => core.parseDocument(text, entries));
    assert.throws(() => core.serializeDocument(text, state));
  }
  assert.throws(() => core.parseDocument(null, entries));
  assert.throws(() => core.serializeDocument([], state));
});

test('record editing is immutable, preserves other records and has lazy defaults', () => {
  const initial = freeze(core.createState(entries));
  assert.deepEqual(core.getRecord(initial, 'legacy:03', entries), record());
  const next = core.updateRecord(initial, 'skills:LC-01', { status: 'assisted', notes: 'Hint 1 авсан.', help: 'hint' }, entries);
  assert.deepEqual(initial.records, {});
  assert.deepEqual(next.records['skills:LC-01'], record({ status: 'assisted', notes: 'Hint 1 авсан.', help: 'hint' }));
  const third = core.updateRecord(freeze(next), 'legacy:03', { reviewDate: '2026-11-12' }, entries);
  assert.deepEqual(third.records['skills:LC-01'], next.records['skills:LC-01']);
  assert.equal(third.records['legacy:03'].reviewDate, '2026-11-12');
  const returned = core.getRecord(third, 'legacy:03', entries);
  returned.notes = 'outside';
  assert.equal(third.records['legacy:03'].notes, '');
});

test('independent and retained require an evidence reference, while reading is not mastery', () => {
  const state = core.createState(entries);
  for (const status of ['independent', 'retained']) {
    assert.throws(() => core.updateRecord(state, 'skills:LC-01', { status }, entries));
    assert.throws(() => core.updateRecord(state, 'skills:LC-01', { status, evidence: '  ' }, entries));
    const next = core.updateRecord(state, 'skills:LC-01', { status, evidence: 'practice/LC-01/my-work.md' }, entries);
    assert.equal(core.summarize(next, entries, '2026-11-10').masteredCount, 1);
  }
  const introduced = core.updateRecord(state, 'skills:LC-01', { status: 'introduced' }, entries);
  assert.equal(core.summarize(introduced, entries, '2026-11-10').masteredCount, 0);
});

test('patch boundaries reject unknown keys, prototype payloads, wrong types and invalid calendar dates', () => {
  const state = core.createState(entries);
  const badPatches = [null, [], { status: 'completed' }, { secret: 'oops' }, { notes: null }, { evidence: 'x'.repeat(4001) },
    { lastStudied: '2026-02-29' }, { reviewDate: '2026-04-31' }, { reviewDate: '2026-13-01' },
    { reviewDate: '0000-01-01' }, { reviewDate: '2026-1-01' }, JSON.parse('{"__proto__":{"polluted":true}}'),
    Object.assign(Object.create({ surprise: true }), { status: 'introduced' })];
  for (const patch of badPatches) assert.throws(() => core.updateRecord(state, 'skills:LC-01', patch, entries));
  assert.throws(() => core.updateRecord(state, 'missing', { status: 'introduced' }, entries));
  assert.throws(() => core.setActive(state, 'missing', entries));
  assert.throws(() => core.getRecord(state, 'missing', entries));
  const next = core.updateRecord(state, 'skills:LC-01', { reviewDate: '2028-02-29', lastStudied: '2026-11-10', notes: '' }, entries);
  assert.equal(next.records['skills:LC-01'].reviewDate, '2028-02-29');
  assert.equal({}.polluted, undefined);
});

test('hidden unknown keys and symbols cannot be silently lost during persistence', () => {
  const state = core.createState(entries);
  const symbolPatch = { [Symbol('unrecognized')]: 'hidden' };
  const nonEnumerablePatch = Object.defineProperty({}, 'unexpected', { value: 1 });
  assert.throws(() => core.updateRecord(state, 'skills:LC-01', symbolPatch, entries));
  assert.throws(() => core.updateRecord(state, 'skills:LC-01', nonEnumerablePatch, entries));
  const hiddenRecords = Object.defineProperty({}, 'skills:LC-01', { value: record({ status: 'introduced' }) });
  assert.throws(() => core.serializeDocument('', { ...state, records: hiddenRecords }));
});

test('sessions validate input, append immutably and do not promote a status', () => {
  const state = freeze(core.createState(entries));
  const next = core.addSession(state, { id: 'session-1', entryId: 'skills:LC-01', date: '2026-11-10', minutes: 35 }, entries);
  assert.deepEqual(state.sessions, []);
  assert.deepEqual(next.sessions[0], { id: 'session-1', entryId: 'skills:LC-01', date: '2026-11-10', minutes: 35, notes: '', help: '', evidence: '' });
  assert.equal(next.records['skills:LC-01'].lastStudied, '2026-11-10');
  assert.equal(next.records['skills:LC-01'].status, 'not_started');
  const backfill = core.addSession(freeze(next), { id: 'session-2', entryId: 'skills:LC-01', date: '2026-11-01', minutes: 600, notes: 'older', help: 'hint', evidence: 'practice/a.md' }, entries);
  assert.equal(backfill.records['skills:LC-01'].lastStudied, '2026-11-10');
  assert.throws(() => core.addSession(next, next.sessions[0], entries));
  for (const patch of [{ minutes: 0 }, { minutes: 601 }, { minutes: 1.2 }, { minutes: '15' }, { date: 'bad' }, { id: 'constructor' }, { entryId: 'missing' }, { extra: 1 }]) {
    assert.throws(() => core.addSession(state, { id: 's', entryId: 'skills:LC-01', date: '2026-11-10', minutes: 5, ...patch }, entries));
  }
});

test('summaries separate material readiness, learning and actual time; weeks use local ISO days', () => {
  let state = core.createState(entries);
  state = core.updateRecord(state, 'skills:LC-01', { status: 'independent', evidence: 'practice/a.md', reviewDate: '2026-11-10' }, entries);
  state = core.updateRecord(state, 'legacy:03', { status: 'needs_review', reviewDate: '2026-11-09' }, entries);
  for (const [id, date, minutes] of [['sun', '2026-11-08', 10], ['mon', '2026-11-09', 20], ['end', '2026-11-15', 30], ['next', '2026-11-16', 40]]) {
    state = core.addSession(state, { id, date, minutes, entryId: 'skills:LC-01' }, entries);
  }
  const stats = core.summarize(state, entries, '2026-11-10');
  assert.deepEqual(stats, { totalCount: 3, statusCounts: { not_started: 1, introduced: 0, assisted: 0, independent: 1, retained: 0, needs_review: 1 }, masteredCount: 1, materialReadyCount: 2, totalMinutes: 100, weekMinutes: 50, dueCount: 2 });
  const due = core.dueRecords(state, entries, '2026-11-10');
  assert.deepEqual(due.map((x) => x.entry.id), ['legacy:03', 'skills:LC-01']);
  assert.equal(due[0].record.status, 'needs_review');
  assert.equal(core.summarize(core.createState([]), [], '2026-11-10').totalMinutes, 0);
  assert.throws(() => core.summarize(state, entries, '2026-02-30'));
});

test('persisted state validates all references, full shapes and collisions before rendering', () => {
  const state = core.createState(entries);
  const badStates = [null, [], {}, { ...state, unknown: true }, { ...state, activeId: 'missing' }, { ...state, records: [] },
    { ...state, records: { missing: record() } }, { ...state, records: { 'skills:LC-01': { status: 'introduced' } } },
    { ...state, records: JSON.parse('{"constructor":{}}') }, { ...state, records: { 'skills:LC-01': record({ status: 'independent' }) } },
    { ...state, sessions: {} }, { ...state, sessions: [{ id: 's' }] }];
  for (const bad of badStates) assert.throws(() => core.parseDocument(documentFor(bad), entries));
  const withOne = core.addSession(state, { id: 's', date: '2026-11-10', entryId: 'skills:LC-01', minutes: 1 }, entries);
  assert.throws(() => core.validateState({ ...withOne, sessions: [withOne.sessions[0], withOne.sessions[0]] }, entries));
  assert.throws(() => core.serializeDocument('', { ...state, schemaVersion: 99 }));
});

test('Monday calendar boundary works over a year change and due ties stay in catalog order', () => {
  let state = core.createState(entries);
  for (const id of ['legacy:03', 'main:C00-01']) state = core.updateRecord(state, id, { reviewDate: '2026-01-01' }, entries);
  state = core.addSession(state, { id: 'prior-year', entryId: 'legacy:03', date: '2025-12-29', minutes: 25 }, entries);
  assert.equal(core.summarize(state, entries, '2026-01-01').weekMinutes, 25);
  assert.deepEqual(core.dueRecords(state, entries, '2026-01-01').map((x) => x.entry.id), ['main:C00-01', 'legacy:03']);
  const later = core.updateRecord(state, 'legacy:03', { reviewDate: null, lastStudied: null }, entries);
  assert.equal(core.dueRecords(later, entries, '2026-01-01').length, 1);
});
