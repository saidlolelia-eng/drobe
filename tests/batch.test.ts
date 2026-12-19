import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeBatchItems, isGenericItemLabel, mergeBatchItems, mapBoxFromCrop, iou } from '../src/lib/batch';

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

test('normalizeBatchItems drops generic stack and pile labels', () => {
  const out = normalizeBatchItems([
    { name: 'Stack', type: 'Jeans', category: 'Jeans' },
    { name: 'Pile of shirts', type: 'Shirt', category: 'Shirts' },
    { name: 'Blue folded jeans', type: 'Jeans', category: 'Jeans' },
  ]);
  assert.equal(out.length, 1);
  assert.equal(out[0].name, 'Blue folded jeans');
});

test('isGenericItemLabel catches generic labels', () => {
  assert.equal(isGenericItemLabel('Stack'), true);
  assert.equal(isGenericItemLabel('pile of clothes'), true);
  assert.equal(isGenericItemLabel('Blue jeans'), false);
});

test('mergeBatchItems adds new items and keeps tighter duplicate', () => {
  const existing = [
    { name: 'Jacket', category: 'Jackets' as any, type: 'Jacket', color: 'Black', colorHex: '#000000', secondaryColors: [], pattern: 'Solid', seasons: ['All seasons'], styles: ['Classic'], notes: '', box: { x: 0.1, y: 0.1, width: 0.5, height: 0.5 } },
  ];
  const incoming = [
    { name: 'Jacket', category: 'Jackets' as any, type: 'Jacket', color: 'Black', colorHex: '#000000', secondaryColors: [], pattern: 'Solid', seasons: ['All seasons'], styles: ['Classic'], notes: '', box: { x: 0.12, y: 0.12, width: 0.4, height: 0.4 } },
    { name: 'Jeans', category: 'Jeans' as any, type: 'Jeans', color: 'Blue', colorHex: '#0000ff', secondaryColors: [], pattern: 'Solid', seasons: ['All seasons'], styles: ['Classic'], notes: '', box: { x: 0.2, y: 0.6, width: 0.2, height: 0.2 } },
  ];
  const merged = mergeBatchItems(existing as any, incoming as any);
  assert.equal(merged.length, 2);
  assert.ok(merged[0].box.width <= 0.4);
});

test('mapBoxFromCrop maps crop coordinates back to original photo', () => {
  const region = { x: 0.25, y: 0.25, width: 0.5, height: 0.5 };
  const mapped = mapBoxFromCrop(region, { x: 0, y: 0, width: 1, height: 1 });
  assert.deepEqual(mapped, region);
});

test('iou returns 1 for identical boxes', () => {
  const b = { x: 0.1, y: 0.1, width: 0.2, height: 0.2 };
  assert.ok(Math.abs(iou(b, b) - 1) < 1e-9);
});
