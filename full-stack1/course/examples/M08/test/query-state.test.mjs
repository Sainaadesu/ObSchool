import test from 'node:test';
import assert from 'node:assert/strict';
import { pageQuery, searchQuery } from '../src/query-state.ts';

const values = (params) => Object.fromEntries(params);

test('search resets only offset and q, preserving the active filter, sort and page size', () => {
  const current = new URLSearchParams('q=SQL&done=false&sort=-id&limit=1&offset=7');
  const before = values(current);
  const next = searchQuery(current, ' DOM ');
  assert.deepEqual(values(next), { q: 'DOM', done: 'false', sort: '-id', limit: '1', offset: '0' });
  assert.deepEqual(values(current), before);
  assert.notEqual(next, current);
});

test('limit1 next/back visits adjacent offsets without changing q, done or sort', () => {
  const current = new URLSearchParams('q=давтах&done=true&sort=-id&limit=1&offset=0');
  const before = values(current);
  const next = pageQuery(current, { offset: 0, limit: 1 }, 1);
  assert.deepEqual(values(next), { ...before, offset: '1' });
  const previous = pageQuery(next, { offset: 1, limit: 1 }, -1);
  assert.deepEqual(values(previous), before);
  assert.deepEqual(values(current), before);
});

test('previous page stays at zero and uses the response page size for other limits', () => {
  assert.equal(pageQuery(new URLSearchParams('limit=20'), { offset: 0, limit: 20 }, -1).get('offset'), '0');
  assert.equal(pageQuery(new URLSearchParams('limit=20'), { offset: 20, limit: 20 }, 1).get('offset'), '40');
  const omittedLimit = pageQuery(new URLSearchParams('q=Ном'), { offset: 0, limit: 20 }, 1);
  assert.deepEqual(values(omittedLimit), { q: 'Ном', offset: '20', limit: '20' });
});
