import test from 'node:test';
import assert from 'node:assert/strict';
import type { ClothingItem } from '../src/types';
import {
  isDirty,
  dirtyItems,
  cleanClosetItems,
  markDirty,
  markClean,
  markAllClean,
  laundryCount,
} from '../src/lib/laundry';

function item(id: string, dirty = false): ClothingItem {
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
    dirty,
  };
}

test('laundry marks and clears dirty items', () => {
  const items = [item('a'), item('b')];
  const dirty = markDirty(items, 'a');
  assert.equal(isDirty(dirty[0]), true);
  assert.equal(laundryCount(dirty), 1);
  assert.equal(dirtyItems(dirty).length, 1);
  assert.equal(cleanClosetItems(dirty).length, 1);

  const clean = markClean(dirty, 'a');
  assert.equal(isDirty(clean[0]), false);
  assert.equal(laundryCount(clean), 0);
});

test('mark all clean clears every dirty item', () => {
  const items = markDirty(markDirty([item('a'), item('b')], 'a'), 'b');
  const cleaned = markAllClean(items);
  assert.equal(laundryCount(cleaned), 0);
  assert.equal(cleaned.every((i) => !i.dirty), true);
});