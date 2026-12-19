import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeBatchItems } from '../src/lib/batch';

test('normalizeBatchItems returns empty for non-array', () => {
  assert.deepEqual(normalizeBatchItems(null), []);
  assert.deepEqual(normalizeBatchItems('x'), []);
});

test('normalizeBatchItems normalizes and clamps boxes', () => {
  const out = normalizeBatchItems([
    { name: '  Shirt  ', category: 'Shirts', colorHex: '#AABBCC', box: { x: -1, y: 0.2, width: 2, height: 0.3 } },
    { name: '', category: 'Nope', box: null },
  ]);
  assert.equal(out.length, 2);
  assert.equal(out[0].name, 'Shirt');
  assert.equal(out[0].box.x, 0);
  assert.equal(out[0].box.width, 1);
  assert.equal(out[1].category, 'T-shirts');
  assert.equal(out[1].name, 'New piece');
});

test('normalizeBatchItems respects max', () => {
  const raw = Array.from({ length: 40 }, (_, i) => ({ name: `Item ${i}` }));
  assert.equal(normalizeBatchItems(raw, 5).length, 5);
});
