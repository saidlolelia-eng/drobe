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