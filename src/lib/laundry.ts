import type { ClothingItem } from '../types';

export function isDirty(item: ClothingItem): boolean {
  return Boolean(item.dirty);
}

export function isClean(item: ClothingItem): boolean {
  return !isDirty(item);
}

export function dirtyItems(items: ClothingItem[]): ClothingItem[] {
  return (Array.isArray(items) ? items : []).filter(isDirty);
}

export function cleanClosetItems(items: ClothingItem[]): ClothingItem[] {
  return (Array.isArray(items) ? items : []).filter(isClean);
}

export function markDirty(items: ClothingItem[], id: string): ClothingItem[] {
  return (Array.isArray(items) ? items : []).map((item) =>
    item.id === id ? { ...item, dirty: true, laundryAt: new Date().toISOString() } : item,
  );
}

export function markClean(items: ClothingItem[], id: string): ClothingItem[] {
  return (Array.isArray(items) ? items : []).map((item) =>
    item.id === id ? { ...item, dirty: false, laundryAt: undefined } : item,
  );
}

export function markAllClean(items: ClothingItem[]): ClothingItem[] {
  return (Array.isArray(items) ? items : []).map((item) =>
    isDirty(item) ? { ...item, dirty: false, laundryAt: undefined } : item,
  );
}

export function laundryCount(items: ClothingItem[]): number {
  return dirtyItems(items).length;
}