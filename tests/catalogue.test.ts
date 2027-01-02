import test from 'node:test';
import assert from 'node:assert/strict';
import { catalogueIndex, type Search } from '../app/catalog/search.ts';

const search = catalogueIndex([
  { group: 0, title: 'Sé Velha', info: ['Coimbra'], objects: [], copy: true, extracts: 1, citations: 0 },
  {
    group: 1,
    title: 'Sé Velha',
    info: ['1934'],
    objects: ['Коимбра'],
    copy: false,
    extracts: 0,
    citations: 2,
  },
  { group: 1, title: 'Pátio', info: [], objects: [], copy: false, extracts: 0, citations: 0 },
]);
const all: Search = { limit: 50, group: -1, usage: 'all', query: '', copy: false };

test('catalogue normalizes accents, punctuation and case across title, dates and topics', () => {
  const results = search({ ...all, query: 'КОИМБРА, 1934 – se' });
  assert.equal(results.total, 3);
  assert.equal(results.matches, 1);
  assert.equal(results.rows[0].id, 1);
  assert.equal(search({ ...all, query: '  !!!' }).matches, 3);
});

test('paging preserves row identity and result totals, filters invalidate previous matches', () => {
  const query = { ...all, query: 'se velha' };
  const page = search({ ...query, limit: 1 });
  assert.equal(page.matches, 2);
  assert.deepEqual(search({ ...query, offset: 1, limit: 1 }).rows.map(r => r.id), [1]);
  assert.deepEqual(search({ ...query, offset: 2, limit: 1 }).rows, []);
  assert.deepEqual(
    page.rows.map((r) => r.id),
    [0],
  );
  assert.deepEqual(
    search(query).rows.map((r) => r.id),
    [0, 1],
  );
  assert.equal(search({ ...query, group: 1, copy: true }).matches, 0);
  assert.equal(search({ ...all, usage: 'used' }).matches, 2);
  assert.equal(search({ ...all, usage: 'citations' }).rows[0].id, 1);
  assert.equal(search({ ...all, usage: 'extracts' }).rows[0].id, 0);
});
