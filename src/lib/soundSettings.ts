export function defaultSoundEnabled(): boolean {
  return true;
}

export function normalizeSoundEnabled(raw: unknown): boolean {
  if (raw === undefined || raw === null) return true;
  return Boolean(raw);
}