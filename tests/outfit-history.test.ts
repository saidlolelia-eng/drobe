import test from 'node:test';
import assert from 'node:assert/strict';
import { recentOutfitIds, isRecentlyWorn } from '../src/lib/outfitHistory';

test('recentOutfitIds returns worn ids within window', () => {
  const now = new Date('2026-12-19T12:00:00.000Z');
  const entries = [
    { outfitId: 'a', date: '2026-12-18', kind: 'worn' as const },
    { outfitId: 'b', date: '2026-11-01', kind: 'worn' as const },
  ];
  const ids = recentOutfitIds(entries, 7, now);
  assert.deepEqual(ids, ['a']);
});

test('isRecentlyWorn checks membership', () => {
  const now = new Date('2026-12-19T12:00:00.000Z');
  const entries = [{ outfitId: 'a', date: '2026-12-18', kind: 'worn' as const }];
  assert.equal(isRecentlyWorn(entries, 'a', 7, now), true);
  assert.equal(isRecentlyWorn(entries, 'z', 7, now), false);
});
