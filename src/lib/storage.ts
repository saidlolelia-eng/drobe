import type { PersistedState } from '../types';

/**
 * Fallback module. Metro picks storage.native.ts on iOS/Android and
 * storage.web.ts on web. This file keeps TypeScript and non-standard
 * runtimes happy.
 */
export async function loadPersistedState(): Promise<PersistedState | null> {
  throw new Error('Storage is not available on this platform.');
}

export async function savePersistedState(_state: PersistedState): Promise<void> {
  throw new Error('Storage is not available on this platform.');
}

export async function clearPersistedState(): Promise<void> {
  throw new Error('Storage is not available on this platform.');
}
