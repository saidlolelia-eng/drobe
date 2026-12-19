import type { Category } from '../types';

export const CATEGORIES_LIST = [
  'Shirts', 'T-shirts', 'Pants', 'Jeans', 'Shorts', 'Jackets', 'Hoodies',
  'Sweaters', 'Shoes', 'Accessories', 'Dresses', 'Skirts',
] as const;

export interface RawBatchItem {
  name?: unknown;
  category?: unknown;
  type?: unknown;
  color?: unknown;
  colorHex?: unknown;
  secondaryColors?: unknown;
  pattern?: unknown;
  seasons?: unknown;
  styles?: unknown;
  notes?: unknown;
  box?: { x?: unknown; y?: unknown; width?: unknown; height?: unknown } | null;
}

export interface NormalizedBatchItem {
  name: string;
  category: Category;
  type: string;
  color: string;
  colorHex: string;
  secondaryColors: string[];
  pattern: string;
  seasons: string[];
  styles: string[];
  notes: string;
  box: { x: number; y: number; width: number; height: number };
}

function clamp(v: number, min: number, max: number): number {
  if (!Number.isFinite(v)) return min;
  return Math.min(max, Math.max(min, v));
}

export function normalizeBatchItems(raw: unknown, max = 30): NormalizedBatchItem[] {
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, max).map((p: any) => {
    const category = CATEGORIES_LIST.includes(p?.category) ? p.category : 'T-shirts';
    const seasons = Array.isArray(p?.seasons) ? p.seasons.filter((s: unknown) => typeof s === 'string') : [];
    const styles = Array.isArray(p?.styles) ? p.styles.filter((s: unknown) => typeof s === 'string') : [];
    const colorHex = /^#[0-9a-f]{6}$/i.test(p?.colorHex || '') ? String(p.colorHex).toLowerCase() : '#808080';
    const secondaryColors = Array.isArray(p?.secondaryColors)
      ? p.secondaryColors.filter((c: unknown) => typeof c === 'string' && c.trim()).slice(0, 3).map((c: string) => c.trim().slice(0, 24))
      : [];
    const box = p?.box && typeof p.box === 'object'
      ? {
          x: clamp(Number(p.box.x), 0, 1),
          y: clamp(Number(p.box.y), 0, 1),
          width: clamp(Number(p.box.width), 0.01, 1),
          height: clamp(Number(p.box.height), 0.01, 1),
        }
      : { x: 0, y: 0, width: 1, height: 1 };
    return {
      name: typeof p?.name === 'string' && p.name.trim() ? p.name.trim().slice(0, 60) : 'New piece',
      category: category as Category,
      type: typeof p?.type === 'string' && p.type.trim() ? p.type.trim().slice(0, 50) : category,
      color: typeof p?.color === 'string' && p.color.trim() ? p.color.trim().slice(0, 30) : 'Grey',
      colorHex,
      secondaryColors,
      pattern: typeof p?.pattern === 'string' && p.pattern.trim() ? p.pattern.trim().slice(0, 30) : 'Solid',
      seasons: seasons.length ? Array.from(new Set(seasons)) : ['All seasons'],
      styles: styles.length ? Array.from(new Set(styles)) : ['Classic'],
      notes: typeof p?.notes === 'string' ? p.notes.trim().slice(0, 180) : '',
      box,
    };
  });
}
