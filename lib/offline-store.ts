import { openDB } from 'idb';

type OfflineRecord = {
  key: string;
  value: unknown;
};

const DB_NAME = 'preparacao-offline';
const DB_VERSION = 1;
const STORE_NAME = 'records';

async function getDb() {
  return openDB<{ records: OfflineRecord }>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'key' });
      }
    },
  });
}

export async function readOfflineValue<T>(key: string): Promise<T | null> {
  if (typeof window === 'undefined') return null;
  try {
    const db = await getDb();
    const record = await db.get(STORE_NAME, key) as OfflineRecord | undefined;
    return (record?.value as T) ?? null;
  } catch {
    return null;
  }
}

export async function writeOfflineValue<T>(key: string, value: T): Promise<void> {
  if (typeof window === 'undefined') return;
  try {
    const db = await getDb();
    await db.put(STORE_NAME, { key, value });
  } catch {
    // ignore storage failures; localStorage fallback remains available
  }
}

export async function deleteOfflineValue(key: string): Promise<void> {
  if (typeof window === 'undefined') return;
  try {
    const db = await getDb();
    await db.delete(STORE_NAME, key);
  } catch {
    // ignore storage failures
  }
}

const USER_LOCAL_KEYS = ['preparacao_user', 'preparacao_quiz_history', 'preparacao_quiz_history_pending'];
const USER_DB_KEYS = ['auth-user', 'quiz-history', 'quiz-history-pending'];

export async function clearUserLocalData(): Promise<void> {
  if (typeof window === 'undefined') return;
  for (const key of USER_LOCAL_KEYS) {
    try {
      localStorage.removeItem(key);
    } catch {
      // ignore storage failures
    }
  }
}

export async function logoutUser(): Promise<void> {
  // Apagar pacotes offline e libertar o lugar do aparelho ANTES de terminar
  // a sessão (o pedido de revogação precisa da sessão activa).
  try {
    const { wipeOfflineData } = await import('@/lib/offline/pack-client');
    await wipeOfflineData({ revokeOnServer: true });
  } catch {
    // ignorar
  }
  try {
    await fetch('/api/auth/logout', { method: 'POST' });
  } catch {
    // ignore network errors; local session is cleared regardless
  }
  await clearUserLocalData();
  try {
    const db = await getDb();
    for (const key of USER_DB_KEYS) {
      await db.delete(STORE_NAME, key);
    }
  } catch {
    // ignore storage failures
  }
}