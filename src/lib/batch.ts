import type { Category } from '../types';

export const CATEGORIES_LIST = [
  'Shirts', 'T-shirts', 'Pants', 'Jeans', 'Shorts', 'Jackets', 'Hoodies',
  'Sweaters', 'Shoes', 'Accessories', 'Dresses', 'Skirts',
] as const;

export const GENERIC_ITEM_LABELS = new Set([
  'stack', 'pile', 'clothes', 'items', 'bundle', 'garment', 'wardrobe', 'closet',
  'rack', 'shelf', 'basket', 'laundry', 'outfit', 'clothing', 'folded clothes',
  'stack of clothes', 'pile of clothes', 'clothing pile', 'stack of garments',
]);

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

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
  box: Box;
}

function clamp(v: number, min: number, max: number): number {
  if (!Number.isFinite(v)) return min;
  return Math.min(max, Math.max(min, v));
}

export function isGenericItemLabel(value: unknown): boolean {
  if (typeof value !== 'string') return false;
  const normalized = value.trim().toLowerCase().replace(/\s+/g, ' ');
  if (!normalized) return false;
  if (GENERIC_ITEM_LABELS.has(normalized)) return true;
  // Catch labels such as "Stack of jeans" or "Pile of shirts".
  return Array.from(GENERIC_ITEM_LABELS).some((label) => normalized === label || normalized.startsWith(`${label} `) || normalized.startsWith(`${label} of `));
}

export function normalizeBatchItems(raw: unknown, max = 30): NormalizedBatchItem[] {
  if (!Array.isArray(raw)) return [];
  const result: NormalizedBatchItem[] = [];
  for (const p of raw) {
    if (result.length >= max) break;
    const rawName = typeof p?.name === 'string' ? p.name.trim() : '';
    const rawType = typeof p?.type === 'string' ? p.type.trim() : '';
    // A generic label such as "Stack" means the whole pile was treated as one item; skip it.
    if (isGenericItemLabel(rawName) || isGenericItemLabel(rawType)) continue;
    let name = rawName ? rawName.slice(0, 60) : '';
    let type = rawType ? rawType.slice(0, 50) : '';
    if (!name) name = type || 'New piece';
    if (!type) type = name;

    const category = CATEGORIES_LIST.includes(p?.category) ? (p.category as Category) : 'T-shirts';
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
    result.push({
      name,
      category,
      type,
      color: typeof p?.color === 'string' && p.color.trim() ? p.color.trim().slice(0, 30) : 'Grey',
      colorHex,
      secondaryColors,
      pattern: typeof p?.pattern === 'string' && p.pattern.trim() ? p.pattern.trim().slice(0, 30) : 'Solid',
      seasons: seasons.length ? Array.from(new Set(seasons)) : ['All seasons'],
      styles: styles.length ? Array.from(new Set(styles)) : ['Classic'],
      notes: typeof p?.notes === 'string' ? p.notes.trim().slice(0, 180) : '',
      box,
    });
  }
  return result;
}

export function boxArea(box: Box): number {
  return Math.max(0, box.width) * Math.max(0, box.height);
}

export function iou(a: Box, b: Box): number {
  const left = Math.max(a.x, b.x);
  const top = Math.max(a.y, b.y);
  const right = Math.min(a.x + a.width, b.x + b.width);
  const bottom = Math.min(a.y + a.height, b.y + b.height);
  const interW = Math.max(0, right - left);
  const interH = Math.max(0, bottom - top);
  const inter = interW * interH;
  const union = boxArea(a) + boxArea(b) - inter;
  return union > 0 ? inter / union : 0;
}

export function expandBox(box: Box, padding = 0.08, minSize = 0.2): Box {
  const x = clamp(box.x - padding, 0, 1);
  const y = clamp(box.y - padding, 0, 1);
  const right = clamp(box.x + box.width + padding, 0, 1);
  const bottom = clamp(box.y + box.height + padding, 0, 1);
  let width = right - x;
  let height = bottom - y;
  if (width < minSize) {
    const grow = (minSize - width) / 2;
    width = minSize;
    // keep center
  }
  if (height < minSize) {
    const grow = (minSize - height) / 2;
    height = minSize;
  }
  // Re-clamp after min size adjustments.
  const finalX = clamp(x, 0, 1 - width);
  const finalY = clamp(y, 0, 1 - height);
  return { x: finalX, y: finalY, width: clamp(width, 0.01, 1), height: clamp(height, 0.01, 1) };
}

export function mapBoxFromCrop(region: Box, itemBox: Box): Box {
  return {
    x: clamp(region.x + itemBox.x * region.width, 0, 1),
    y: clamp(region.y + itemBox.y * region.height, 0, 1),
    width: clamp(itemBox.width * region.width, 0.01, 1),
    height: clamp(itemBox.height * region.height, 0.01, 1),
  };
}

export function shouldRescanRegion(item: NormalizedBatchItem): boolean {
  // Large boxes often hide a stack, pile, shelf or rack behind one label.
  if (boxArea(item.box) >= 0.12) return true;
  const haystack = `${item.name} ${item.type}`.toLowerCase();
  return /stack|pile|shelf|rack|basket|laundry|clothes|garment/.test(haystack);
}

export function dedupeRegions(regions: Box[]): Box[] {
  const result: Box[] = [];
  for (const region of regions) {
    if (result.some((r) => iou(r, region) > 0.6)) continue;
    result.push(region);
  }
  return result;
}

export function mergeBatchItems(existing: NormalizedBatchItem[], incoming: NormalizedBatchItem[], iouThreshold = 0.35): NormalizedBatchItem[] {
  const merged = [...existing];
  for (const item of incoming) {
    const duplicateIndex = merged.findIndex((e) => iou(e.box, item.box) >= iouThreshold && (e.category === item.category || e.name.toLowerCase() === item.name.toLowerCase()));
    if (duplicateIndex === -1) {
      merged.push(item);
      continue;
    }
    const current = merged[duplicateIndex];
    // Keep the tighter box from the closer crop when it is clearly smaller.
    if (boxArea(item.box) < boxArea(current.box) * 0.85) {
      merged[duplicateIndex] = item;
    }
  }
  return merged;
}
