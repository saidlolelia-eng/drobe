import test from 'node:test';
import assert from 'node:assert/strict';
import type { ClothingItem } from '../src/types';
import { mapClosetItemsToNodes, nodePosition, layoutCloset3D, isHangingItem } from '../src/lib/closetData';
import { isTap, isDrag, pointerDistance } from '../src/lib/dragTap';
import { APP_VERSION } from '../src/lib/constants';

function item(id: string): ClothingItem {
  return {
    id,
    name: id,
    category: 'Shirts',
    type: 'Shirt',
    color: 'White',
    colorHex: '#fff',
    secondaryColors: [],
    pattern: 'Solid',
    seasons: ['All seasons'],
    styles: ['Classic'],
    imageUri: '',
    favorite: false,
    notes: '',
    createdAt: '2026-01-01T00:00:00.000Z',
    wearCount: 0,
  };
}

test('closet 3d maps items to nodes with angles', () => {
  const nodes = mapClosetItemsToNodes([item('a'), item('b'), item('c'), item('d')]);
  assert.equal(nodes.length, 4);
  assert.equal(nodes[0].id, 'a');
  assert.equal(nodes[0].angle, 0);
  assert.ok(nodes[1].angle > 0);
  assert.equal(new Set(nodes.map((n) => n.id)).size, 4);
});

test('closet 3d handles empty closet', () => {
  assert.deepEqual(mapClosetItemsToNodes([]), []);
});

test('closet 3d node positions form a ring', () => {
  const p0 = nodePosition(0, 100);
  const p1 = nodePosition(Math.PI / 2, 100);
  assert.equal(p0.x, 0);
  assert.equal(p0.z, 100);
  assert.equal(p1.x, 100);
  assert.equal(p1.z, 0);
});

test('drag vs tap: small movement is a tap', () => {
  const start = { x: 10, y: 10, t: 1000 };
  const end = { x: 12, y: 11, t: 1100 };
  assert.equal(isTap(start, end), true);
  assert.equal(isDrag(start, end), false);
});

test('drag vs tap: large movement is a drag', () => {
  const start = { x: 10, y: 10, t: 1000 };
  const end = { x: 40, y: 10, t: 1100 };
  assert.equal(isTap(start, end), false);
  assert.equal(isDrag(start, end), true);
});

test('drag vs tap: slow press is not a tap', () => {
  const start = { x: 10, y: 10, t: 1000 };
  const end = { x: 10, y: 10, t: 1500 };
  assert.equal(isTap(start, end), false);
});

test('version is 1.2.1', () => {
  assert.equal(APP_VERSION, '1.2.1');
});

test('3d closet places every item', () => {
  const items = [item('a'), item('b')];
  items[1].category = 'Shoes';
  const layout = layoutCloset3D(items);
  assert.equal(layout.placements.length, 2);
  assert.equal(layout.hanging.length, 1);
  assert.equal(layout.shelves.length, 1);
  assert.equal(isHangingItem(items[0]), true);
  assert.equal(isHangingItem(items[1]), false);
});

test('pointer distance', () => {
  assert.equal(pointerDistance({ x: 0, y: 0, t: 0 }, { x: 3, y: 4, t: 0 }), 5);
});