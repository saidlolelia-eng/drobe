export interface PointerPoint {
  x: number;
  y: number;
  t: number;
}

export const TAP_MOVE_THRESHOLD_PX = 8;
export const TAP_MAX_DURATION_MS = 320;

export function pointerDistance(a: PointerPoint, b: PointerPoint): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  return Math.hypot(dx, dy);
}

export function isTap(start: PointerPoint, end: PointerPoint, opts?: { moveThreshold?: number; maxDurationMs?: number }): boolean {
  const moveThreshold = opts?.moveThreshold ?? TAP_MOVE_THRESHOLD_PX;
  const maxDuration = opts?.maxDurationMs ?? TAP_MAX_DURATION_MS;
  if (pointerDistance(start, end) > moveThreshold) return false;
  if (end.t - start.t > maxDuration) return false;
  if (end.t - start.t < 0) return false;
  return true;
}

export function isDrag(start: PointerPoint, end: PointerPoint, opts?: { moveThreshold?: number }): boolean {
  const moveThreshold = opts?.moveThreshold ?? TAP_MOVE_THRESHOLD_PX;
  return pointerDistance(start, end) > moveThreshold;
}