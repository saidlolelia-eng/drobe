import test from 'node:test';
import assert from 'node:assert/strict';
import type { ClothingItem, OutfitConstraints } from '../src/types';
import { addDaysKey, buildMonthGrid, fromDateKey, isValidDateKey, relativeDayLabel, todayKey, tomorrowKey } from '../src/lib/date';
import { generateLocalOutfit, getReplacementCandidates, outfitKey, validateGeneratedOutfit } from '../src/lib/recommend';

let counter = 0;

function item(partial: Partial<ClothingItem> & Pick<ClothingItem, 'id' | 'name' | 'category'>): ClothingItem {
  counter += 1;
  return {
    type: partial.type ?? partial.category,
    color: partial.color ?? 'Black',
    colorHex: partial.colorHex ?? '#1B1B1B',
    secondaryColors: partial.secondaryColors ?? [],
    pattern: partial.pattern ?? 'Solid',
    seasons: partial.seasons ?? ['All seasons'],
    styles: partial.styles ?? ['Classic'],
    imageUri: partial.imageUri ?? 'demo:white-shirt',
    favorite: partial.favorite ?? false,
    notes: partial.notes ?? '',
    createdAt: partial.createdAt ?? new Date(2026, 0, counter, 12).toISOString(),
    wearCount: partial.wearCount ?? 0,
    lastWornAt: partial.lastWornAt,
    ...partial,
  };
}

const wardrobe: ClothingItem[] = [
  item({ id: 'shirt', name: 'White Oxford Shirt', category: 'Shirts', color: 'White', seasons: ['Spring', 'Summer', 'Autumn'], styles: ['Classic', 'Smart casual'] }),
  item({ id: 'tee', name: 'Black Crew Tee', category: 'T-shirts', color: 'Black', styles: ['Minimal', 'Streetwear'] }),
  item({ id: 'jeans', name: 'Blue Straight Jeans', category: 'Jeans', color: 'Blue', pattern: 'Denim', seasons: ['Autumn', 'Winter', 'Spring'], styles: ['Classic'] }),
  item({ id: 'sneakers', name: 'White Low-Top Sneakers', category: 'Shoes', color: 'White', styles: ['Minimal', 'Sporty'] }),
  item({ id: 'blazer', name: 'Tailored Black Blazer', category: 'Jackets', color: 'Black', styles: ['Classic'] }),
  item({ id: 'tote', name: 'Tan Structured Tote', category: 'Accessories', color: 'Tan', seasons: ['All seasons'] }),
  item({ id: 'dress', name: 'Lavender Midi Dress', category: 'Dresses', color: 'Lavender', seasons: ['Spring', 'Summer'], styles: ['Elegant'] }),
];

const workBrief: OutfitConstraints = {
  occasion: 'Work',
  weather: 'Mild',
  preferredColors: [],
  preferredStyle: 'Any',
  preferences: '',
};

test('date helpers handle month and year boundaries', () => {
  assert.equal(addDaysKey('2026-12-31', 1), '2027-01-01');
  assert.equal(addDaysKey('2026-03-01', -1), '2026-02-28');
  assert.equal(tomorrowKey(), addDaysKey(todayKey(), 1));
  assert.equal(isValidDateKey('2026-02-30'), false);
  assert.equal(isValidDateKey('2026-02-28'), true);
  assert.equal(relativeDayLabel(todayKey()), 'Today');
  assert.equal(relativeDayLabel(tomorrowKey()), 'Tomorrow');
});

test('month grid is six Monday-first weeks with correct days', () => {
  const grid = buildMonthGrid(2026, 11);
  assert.equal(grid.length, 42);
  assert.equal(fromDateKey(grid[0].key).getDay(), 1);
  assert.equal(grid[0].key, '2026-11-30');
  assert.equal(grid[1].key, '2026-12-01');
  assert.equal(grid.filter((c) => c.inMonth).length, 31);
  assert.equal(grid.filter((c) => c.inMonth && c.isToday).length, todayKey().startsWith('2026-12') ? 1 : 0);
});

test('local generator builds a valid outfit using only owned pieces', () => {
  const result = generateLocalOutfit(wardrobe, workBrief, { random: () => 0.1 });
  assert.ok(result, 'expected a local outfit');
  assert.equal(result.source, 'local');
  const owned = new Set(wardrobe.map((i) => i.id));
  assert.ok(result.itemIds.every((id) => owned.has(id)));
  assert.equal(new Set(result.itemIds).size, result.itemIds.length);
  assert.equal(validateGeneratedOutfit(result.itemIds, wardrobe).valid, true);
  assert.ok(result.itemIds.includes('shirt') || result.itemIds.includes('tee'));
  assert.ok(result.itemIds.includes('jeans'));
  assert.ok(result.itemIds.includes('sneakers'));
  assert.ok(result.title.length > 0 && result.description.length > 0 && result.tip.length > 0);
});

test('another local pick avoids the previous combination', () => {
  const first = generateLocalOutfit(wardrobe, workBrief, { random: () => 0.1 });
  assert.ok(first);
  const second = generateLocalOutfit(wardrobe, workBrief, { excludeKeys: [outfitKey(first.itemIds)], random: () => 0.1 });
  assert.ok(second);
  assert.notEqual(outfitKey(second.itemIds), outfitKey(first.itemIds));
  assert.equal(validateGeneratedOutfit(second.itemIds, wardrobe).valid, true);
});

test('local generator returns null when the closet is incomplete', () => {
  const onlyTop = [wardrobe[0]];
  assert.equal(generateLocalOutfit(onlyTop, workBrief), null);
});

test('outfit validation rejects unsafe or unowned combinations', () => {
  assert.equal(validateGeneratedOutfit(['shirt', 'jeans', 'sneakers'], wardrobe).valid, true);
  assert.equal(validateGeneratedOutfit(['dress', 'sneakers'], wardrobe).valid, true);
  assert.equal(validateGeneratedOutfit(['shirt'], wardrobe).valid, false);
  assert.equal(validateGeneratedOutfit(['shirt', 'not-owned'], wardrobe).valid, false);
  assert.equal(validateGeneratedOutfit(['dress', 'jeans'], wardrobe).valid, false);
  assert.equal(validateGeneratedOutfit(['shirt', 'jeans', 'jeans'], wardrobe).valid, false);

  const busy = [
    item({ id: 'striped', name: 'Striped Shirt', category: 'Shirts', pattern: 'Striped' }),
    item({ id: 'checked', name: 'Checked Trousers', category: 'Pants', pattern: 'Checked' }),
  ];
  assert.equal(validateGeneratedOutfit(['striped', 'checked'], busy).valid, false);
});

test('replacement candidates stay in the same slot and exclude used pieces', () => {
  const current = ['shirt', 'jeans', 'sneakers'];
  const options = getReplacementCandidates(current, 'shirt', wardrobe, workBrief);
  assert.deepEqual(options.map((o) => o.id), ['tee']);
});
