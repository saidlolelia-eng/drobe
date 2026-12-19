export type HistoryEntry = { outfitId: string; date: string; kind: 'worn' | 'planned' };

export function recentOutfitIds(entries: HistoryEntry[], days = 7, now = new Date()): string[] {
  const cutoff = new Date(now);
  cutoff.setDate(cutoff.getDate() - days);
  const cutoffKey = cutoff.toISOString().slice(0, 10);
  return entries
    .filter((e) => e.date >= cutoffKey)
    .map((e) => e.outfitId);
}

export function isRecentlyWorn(entries: HistoryEntry[], outfitId: string, days = 7, now = new Date()): boolean {
  return recentOutfitIds(entries, days, now).includes(outfitId);
}
