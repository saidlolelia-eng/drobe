import * as SQLite from 'expo-sqlite';
import type { PersistedState } from '../types';

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

function openDb(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = (async () => {
      const db = await SQLite.openDatabaseAsync('drobe.db');
      await db.execAsync(
        'CREATE TABLE IF NOT EXISTS drobe_state (id INTEGER PRIMARY KEY NOT NULL, data TEXT NOT NULL);',
      );
      return db;
    })().catch((error) => {
      dbPromise = null;
      throw error;
    });
  }
  return dbPromise;
}

export async function loadPersistedState(): Promise<PersistedState | null> {
  const db = await openDb();
  const row = await db.getFirstAsync<{ data: string }>('SELECT data FROM drobe_state WHERE id = 1;');
  if (!row?.data) return null;
  return JSON.parse(row.data) as PersistedState;
}

export async function savePersistedState(state: PersistedState): Promise<void> {
  const db = await openDb();
  await db.runAsync(
    'INSERT INTO drobe_state (id, data) VALUES (1, ?) ON CONFLICT(id) DO UPDATE SET data = excluded.data;',
    JSON.stringify(state),
  );
}

export async function clearPersistedState(): Promise<void> {
  const db = await openDb();
  await db.runAsync('DELETE FROM drobe_state WHERE id = 1;');
}
