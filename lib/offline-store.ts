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