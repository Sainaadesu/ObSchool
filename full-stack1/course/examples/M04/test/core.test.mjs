import assert from 'node:assert/strict';
import test from 'node:test';
import { describeLoad, firstOrNull, parseTask, renameTask } from '../dist/core.js';

test('rename returns a new object without changing its input', () => {
  const before = Object.freeze({ id: 1, title: 'HTML', done: false });
  const after = renameTask(before, 'CSS');
  assert.deepEqual(after, { id: 1, title: 'CSS', done: false });
  assert.equal(before.title, 'HTML');
  assert.notEqual(after, before);
});

test('load states expose only the appropriate data', () => {
  assert.equal(describeLoad({ status: 'loading' }), 'Уншиж байна');
  assert.equal(describeLoad({ status: 'error', message: 'Сүлжээ тасарсан' }), 'Сүлжээ тасарсан');
  assert.equal(describeLoad({ status: 'success', tasks: [] }), '0 ажил');
  assert.equal(describeLoad({ status: 'success', tasks: [{ id: 1, title: 'JS', done: true }] }), '1 ажил');
});

test('runtime parser trims valid titles and rejects invalid input', () => {
  const valid = parseTask({ id: 1, title: '  SQL  ', done: false });
  assert.equal(valid.success, true);
  assert.deepEqual(valid.data, { id: 1, title: 'SQL', done: false });
  assert.equal(parseTask({ id: 1, title: 'x'.repeat(80), done: false }).success, true);
  for (const input of [null, [], {}, { id: '1', title: 'SQL', done: false },
    { id: 0, title: 'SQL', done: false }, { id: 1, title: ' ', done: false },
    { id: 1, title: 'x'.repeat(81), done: false }, { id: 1, title: 'SQL', done: 'false' }]) {
    assert.equal(parseTask(input).success, false);
  }
});

test('generic helper preserves the element type and handles an empty list', () => {
  assert.equal(firstOrNull([2, 3]), 2);
  assert.equal(firstOrNull(['a']), 'a');
  assert.equal(firstOrNull([]), null);
});
