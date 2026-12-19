export const MAX_CHAT_MESSAGE = 500;
export const MAX_ITEM_NAME = 60;

export function sanitizeText(value: string, max: number): string {
  return String(value ?? '').replace(/[<>]/g, '').trim().slice(0, max);
}

export function isAllowedOrigin(origin: string | undefined, allowed: string[]): boolean {
  if (!origin) return true;
  return allowed.some((a) => origin === a || origin.startsWith(a));
}

export function clampNumber(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}
