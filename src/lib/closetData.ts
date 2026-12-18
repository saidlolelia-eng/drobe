import type { ClothingItem } from '../types';

export interface ClosetNode {
  id: string;
  item: ClothingItem;
  index: number;
  angle: number; // radians around Y axis
}

export const CLOSET_RING_RADIUS = 150;
export const CLOSET_NODE_SPACING_ANGLE = (Math.PI * 2) / 8;

export function mapClosetItemsToNodes(items: ClothingItem[]): ClosetNode[] {
  const list = Array.isArray(items) ? items : [];
  const count = list.length;
  if (count === 0) return [];
  const step = (Math.PI * 2) / count;
  return list.map((item, index) => ({
    id: item.id,
    item,
    index,
    angle: step * index,
  }));
}

export function nodePosition(angle: number, radius: number = CLOSET_RING_RADIUS): { x: number; z: number } {
  return {
    x: Math.round(Math.sin(angle) * radius),
    z: Math.round(Math.cos(angle) * radius),
  };
}

export type Closet3DSlot = 'hanging' | 'shelf';

export interface Closet3DPlacement {
  item: ClothingItem;
  id: string;
  slot: Closet3DSlot;
  x: number;
  y: number;
  z: number;
  row: number;
  column: number;
}

const HANGING_CATEGORIES = new Set<ClothingItem['category']>([
  'Shirts',
  'T-shirts',
  'Jackets',
  'Hoodies',
  'Sweaters',
  'Dresses',
]);

export function isHangingItem(item: ClothingItem): boolean {
  return HANGING_CATEGORIES.has(item.category);
}

const CABINET = { width: 300, height: 400, depth: 190 };

export function layoutCloset3D(items: ClothingItem[]): { placements: Closet3DPlacement[]; hanging: Closet3DPlacement[]; shelves: Closet3DPlacement[]; cabinet: typeof CABINET } {
  const list = Array.isArray(items) ? items : [];
  const hangingItems = list.filter(isHangingItem);
  const shelfItems = list.filter((item) => !isHangingItem(item));

  const interiorWidth = 230;
  const hanging: Closet3DPlacement[] = [];
  const perRow = 6;
  hangingItems.forEach((item, index) => {
    const row = Math.floor(index / perRow);
    const countInRow = Math.min(perRow, hangingItems.length - row * perRow);
    const positionInRow = index % perRow;
    const spacing = interiorWidth / (countInRow + 1);
    const x = -interiorWidth / 2 + spacing * (positionInRow + 1);
    const y = -120 + row * 34;
    const z = row % 2 === 0 ? -34 : 34;
    hanging.push({ item, id: item.id, slot: 'hanging', x, y, z, row, column: positionInRow });
  });

  const shelves: Closet3DPlacement[] = [];
  const columns = 4;
  const shelfSpacingX = interiorWidth / (columns + 1);
  const shelfRows = Math.max(1, Math.ceil(shelfItems.length / columns));
  shelfItems.forEach((item, index) => {
    const row = Math.floor(index / columns);
    const positionInRow = index % columns;
    const countInRow = Math.min(columns, shelfItems.length - row * columns);
    const spacing = interiorWidth / (countInRow + 1);
    const x = -interiorWidth / 2 + spacing * (positionInRow + 1);
    const y = 20 + row * 74;
    const z = 0;
    shelves.push({ item, id: item.id, slot: 'shelf', x, y, z, row, column: positionInRow });
  });
  // keep shelfSpacingX referenced for stable layout intent
  void shelfSpacingX;
  void shelfRows;

  const placements = [...hanging, ...shelves];
  return { placements, hanging, shelves, cabinet: CABINET };
}

export const mapItemsToCloset3D = layoutCloset3D;
export const mapClosetItemsTo3D = layoutCloset3D;
export const getCloset3DLayout = layoutCloset3D;

export function hasCloset3DSupport(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    return typeof (window as any).CSS !== 'undefined' && typeof (window as any).CSS?.supports === 'function'
      ? (window as any).CSS.supports('transform-style', 'preserve-3d')
      : true;
  } catch {
    return true;
  }
}