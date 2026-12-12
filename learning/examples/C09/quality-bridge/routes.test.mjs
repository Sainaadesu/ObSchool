import test from 'node:test';
import assert from 'node:assert/strict';
import { parseRoute, routeUrl, newSession, beginLoad, finishLoad } from './routes.mjs';

test('URL contract keeps IDs separate from query filter and rejects ambiguous input', () => {
  assert.deepEqual(parseRoute('http://127.0.0.1/?item=2&q=Ө'), { kind: 'detail', id: 2, q: 'Ө' });
  assert.deepEqual(parseRoute('http://127.0.0.1/?q=Ө'), { kind: 'list', q: 'Ө' });
  for (const query of ['?item=0', '?item=1x', '?item=1&item=2', '?q=a&q=b', '?admin=1']) {
    assert.equal(parseRoute(`http://127.0.0.1/${query}`).kind, 'invalid');
  }
  assert.equal(routeUrl({ kind: 'detail', id: 2, q: 'Ө' }), '?item=2&q=%D3%A8');
  assert.equal(parseRoute('not a URL').kind, 'invalid');
  assert.equal(parseRoute('http://127.0.0.1/?q=' + 'x'.repeat(41)).kind, 'invalid');
});

test('identity change clears old data and late previous response cannot reappear', () => {
  const a = beginLoad(newSession({ epoch: 0 }, 'alice'));
  const b = beginLoad(newSession({ ...a, data: { title: 'Alice private' } }, 'bob'));
  assert.equal(b.data, null);
  assert.equal(finishLoad(b, a.epoch, a.request, { title: 'late Alice' }), b);
  assert.equal(finishLoad(b, b.epoch, b.request, { title: 'Bob' }).data.title, 'Bob');
});

test('same-user route change also rejects the older request', () => {
  const first = beginLoad(newSession({ epoch: 0 }, 'alice'));
  const second = beginLoad(first);
  assert.equal(finishLoad(second, first.epoch, first.request, ['old']), second);
  assert.deepEqual(finishLoad(second, second.epoch, second.request, ['new']).data, ['new']);
});
