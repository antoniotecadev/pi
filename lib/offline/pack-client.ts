import { openDB, type IDBPDatabase } from 'idb';

// ──────────────────────────────────────────────────────────────
// Pacotes de estudo offline cifrados e ligados ao aparelho.
//
// - O aparelho gera um par ECDH P-256 com a chave privada NÃO exportável
//   (o JavaScript não consegue ler os seus bytes). Fica guardada como
//   CryptoKey no IndexedDB deste browser.
// - O servidor cifra o pacote com AES-256-GCM usando o segredo ECDH entre a
//   sua chave efémera e a chave pública do aparelho.
// - Copiar o IndexedDB para outro aparelho/browser não serve: falta a chave
//   privada. A validade e o titular vão dentro do texto cifrado.
// ──────────────────────────────────────────────────────────────

const DB_NAME = 'preparacao-secure';
const DB_VERSION = 1;
const PACK_VERSION = 1;
/** Renova o pacote em segundo plano quando tiver mais de 3 dias. */
const REFRESH_AFTER_MS = 3 * 24 * 60 * 60 * 1000;
/** Tolerância para relógios ligeiramente desacertados. */
const CLOCK_SKEW_MS = 10 * 60 * 1000;

type DeviceKeyRecord = {
  id: 'device';
  privateKey: CryptoKey;
  publicKey: string; // raw, base64url
  deviceId?: string;
  userId?: string;
  lastSeenAt: number;
};

export type PackRecord = {
  contestId: string;
  deviceId: string;
  userId: string;
  issuedAt: number;
  expiresAt: number;
  sizeBytes: number;
  savedAt: number;
  serverPublicKey: string;
  iv: string;
  data: string;
  compressed?: boolean;
};

export type PackSummary = Pick<PackRecord, 'contestId' | 'issuedAt' | 'expiresAt' | 'sizeBytes' | 'savedAt'>;

export interface OfflineContent {
  meta: {
    contestId: string;
    activeContest: unknown;
    chapters: { id: string; numero: number; titulo: string; concluido: boolean; atual?: boolean }[];
    extraTitles: unknown[];
    subCareers: { key: string; chapters: { id: string; numero: number; titulo: string; duracao: string }[] }[];
  };
  chapterContents: { id: string; numero: number; titulo: string; conteudo: string; duracao: string }[];
  quizzes: Record<string, unknown[]>;
  subCareers: { key: string; chapters: { id: string; numero: number; titulo: string; conteudo: string; duracao: string }[]; quizzes: unknown[] }[];
  exam: import('@/lib/exam/shared').PoolQuestion[];
}

type DecryptedPack = {
  v: number;
  license: { userId: string; deviceId: string; contestId: string; issuedAt: number; expiresAt: number };
  content: OfflineContent;
};

export type LoadFailure = 'missing' | 'expired' | 'clock' | 'user' | 'corrupt' | 'unsupported';

const memoryCache = new Map<string, OfflineContent>();

function isSupported() {
  return typeof window !== 'undefined' && 'indexedDB' in window && Boolean(window.crypto?.subtle);
}

let dbPromise: Promise<IDBPDatabase> | null = null;
function getDb() {
  dbPromise ??= openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains('keys')) db.createObjectStore('keys', { keyPath: 'id' });
      if (!db.objectStoreNames.contains('packs')) db.createObjectStore('packs', { keyPath: 'contestId' });
    },
  });
  return dbPromise;
}

const toB64Url = (bytes: ArrayBuffer) =>
  btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromB64 = (value: string) => {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
  return Uint8Array.from(atob(padded), (c) => c.charCodeAt(0));
};

function cachedUserId(): string | null {
  try {
    const raw = localStorage.getItem('preparacao_user');
    return raw ? (JSON.parse(raw) as { id?: string }).id ?? null : null;
  } catch {
    return null;
  }
}

async function getDeviceKey(): Promise<DeviceKeyRecord | null> {
  const db = await getDb();
  return ((await db.get('keys', 'device')) as DeviceKeyRecord | undefined) ?? null;
}

async function ensureDeviceKey(): Promise<DeviceKeyRecord> {
  const existing = await getDeviceKey();
  if (existing) return existing;
  const pair = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveKey']);
  const record: DeviceKeyRecord = {
    id: 'device',
    privateKey: pair.privateKey,
    publicKey: toB64Url(await crypto.subtle.exportKey('raw', pair.publicKey)),
    lastSeenAt: Date.now(),
  };
  const db = await getDb();
  await db.put('keys', record);
  return record;
}

async function resetDeviceKey() {
  const db = await getDb();
  await db.clear('packs');
  await db.delete('keys', 'device');
  memoryCache.clear();
}

async function decryptRecord(record: PackRecord, key: DeviceKeyRecord): Promise<DecryptedPack> {
  const serverKey = await crypto.subtle.importKey('raw', fromB64(record.serverPublicKey), { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const aesKey = await crypto.subtle.deriveKey(
    { name: 'ECDH', public: serverKey },
    key.privateKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['decrypt'],
  );
  const plain = await crypto.subtle.decrypt(
    {
      name: 'AES-GCM',
      iv: fromB64(record.iv),
      additionalData: new TextEncoder().encode(`prep-offline|v${PACK_VERSION}|${record.deviceId}|${record.contestId}`),
    },
    aesKey,
    fromB64(record.data),
  );
  const bytes = record.compressed ? await gunzip(plain) : plain;
  return JSON.parse(new TextDecoder().decode(bytes)) as DecryptedPack;
}

const canGunzip = () => typeof DecompressionStream !== 'undefined';

async function gunzip(data: ArrayBuffer): Promise<ArrayBuffer> {
  const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Response(stream).arrayBuffer();
}

/** Actualiza e verifica o relógio: detecta recuos para prolongar a licença. */
async function checkClock(key: DeviceKeyRecord): Promise<boolean> {
  const now = Date.now();
  if (now + CLOCK_SKEW_MS < key.lastSeenAt) return false;
  if (now > key.lastSeenAt) {
    const db = await getDb();
    await db.put('keys', { ...key, lastSeenAt: now });
  }
  return true;
}

// ──────────────────────────────────────────────────────────────
// API pública
// ──────────────────────────────────────────────────────────────

export type DownloadResult =
  | { status: 'ok'; summary: PackSummary }
  | { status: 'needs-replace'; devices: { label: string | null; lastSeen: string }[]; message: string }
  | { status: 'premium-required'; message: string }
  | { status: 'error'; message: string };

function deviceLabel() {
  const ua = navigator.userAgent;
  const kind = /Android/i.test(ua) ? 'Android' : /iPhone|iPad/i.test(ua) ? 'iPhone/iPad' : /Windows/i.test(ua) ? 'Windows' : /Mac/i.test(ua) ? 'Mac' : 'Aparelho';
  return `${kind} · ${new Date().toLocaleDateString('pt-PT')}`;
}

export async function downloadPack(contestId: string, options: { replaceOldest?: boolean } = {}, attempt = 0): Promise<DownloadResult> {
  if (!isSupported()) return { status: 'error', message: 'Este navegador não suporta armazenamento seguro offline.' };
  const key = await ensureDeviceKey();

  let res: Response;
  try {
    res = await fetch('/api/offline/pack', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contestId, publicKey: key.publicKey, label: deviceLabel(), replaceOldest: options.replaceOldest, gzip: canGunzip() }),
    });
  } catch {
    return { status: 'error', message: 'Sem ligação à internet.' };
  }
  const body = await res.json().catch(() => ({}));

  if (res.status === 409 && body.resetDeviceKey && attempt === 0) {
    await resetDeviceKey();
    return downloadPack(contestId, options, attempt + 1);
  }
  if (res.status === 409 && body.needsDeviceReplace) {
    return { status: 'needs-replace', devices: body.devices ?? [], message: body.error };
  }
  if (res.status === 403) return { status: 'premium-required', message: body.error || 'Exclusivo Premium.' };
  if (!res.ok) return { status: 'error', message: body.error || 'Não foi possível descarregar o pacote.' };

  const record: PackRecord = {
    contestId: body.contestId,
    deviceId: body.deviceId,
    userId: '',
    issuedAt: body.issuedAt,
    expiresAt: body.expiresAt,
    sizeBytes: body.sizeBytes,
    savedAt: Date.now(),
    serverPublicKey: body.serverPublicKey,
    iv: body.iv,
    data: body.data,
    compressed: Boolean(body.compressed),
  };

  // Verifica já a decifragem (e obtém o titular autenticado) antes de guardar.
  let decrypted: DecryptedPack;
  try {
    decrypted = await decryptRecord(record, key);
  } catch {
    return { status: 'error', message: 'O pacote recebido não pôde ser validado. Tenta novamente.' };
  }
  record.userId = decrypted.license.userId;

  const db = await getDb();
  await db.put('packs', record);
  await db.put('keys', { ...key, deviceId: record.deviceId, userId: record.userId, lastSeenAt: Math.max(key.lastSeenAt, Date.now()) });
  memoryCache.set(contestId, decrypted.content);

  return { status: 'ok', summary: summarize(record) };
}

function summarize(record: PackRecord): PackSummary {
  return {
    contestId: record.contestId,
    issuedAt: record.issuedAt,
    expiresAt: record.expiresAt,
    sizeBytes: record.sizeBytes,
    savedAt: record.savedAt,
  };
}

export async function listPacks(): Promise<PackSummary[]> {
  if (!isSupported()) return [];
  try {
    const db = await getDb();
    return ((await db.getAll('packs')) as PackRecord[]).map(summarize);
  } catch {
    return [];
  }
}

/** Decifra e valida o pacote de um concurso. Nunca lança. */
export async function loadPack(contestId: string): Promise<{ content: OfflineContent } | { error: LoadFailure }> {
  if (!isSupported()) return { error: 'unsupported' };
  const cached = memoryCache.get(contestId);
  if (cached) return { content: cached };
  try {
    const db = await getDb();
    const record = (await db.get('packs', contestId)) as PackRecord | undefined;
    const key = await getDeviceKey();
    if (!record || !key) return { error: 'missing' };
    if (!(await checkClock(key))) return { error: 'clock' };

    const decrypted = await decryptRecord(record, key);
    const { license } = decrypted;
    if (license.deviceId !== record.deviceId || license.contestId !== contestId) return { error: 'corrupt' };
    if (Date.now() > license.expiresAt) return { error: 'expired' };
    const userId = cachedUserId();
    if (userId && userId !== license.userId) return { error: 'user' };

    memoryCache.set(contestId, decrypted.content);
    return { content: decrypted.content };
  } catch {
    return { error: 'corrupt' };
  }
}

/** Conteúdo offline, ou null se indisponível. */
export async function getOfflineContent(contestId: string): Promise<OfflineContent | null> {
  const result = await loadPack(contestId);
  return 'content' in result ? result.content : null;
}

/**
 * Revalida a licença no servidor (quando há ligação). Apaga os pacotes se a
 * conta deixou de ser Premium ou o aparelho foi revogado; renova os pacotes
 * antigos em segundo plano.
 */
export async function revalidateOffline(): Promise<'valid' | 'revoked' | 'none' | 'offline' | 'login'> {
  if (!isSupported()) return 'none';
  const key = await getDeviceKey();
  const packs = await listPacks();
  if (!key?.deviceId || packs.length === 0) return 'none';

  let res: Response;
  try {
    res = await fetch(`/api/offline/license?deviceId=${key.deviceId}`, { cache: 'no-store' });
  } catch {
    return 'offline';
  }
  if (res.status === 401) return 'login';
  const body = await res.json().catch(() => ({}));
  if (!body.valid) {
    await resetDeviceKey();
    return 'revoked';
  }
  for (const pack of packs) {
    if (Date.now() - pack.issuedAt > REFRESH_AFTER_MS) {
      void downloadPack(pack.contestId);
    }
  }
  return 'valid';
}

/** Apaga tudo o que é offline neste aparelho (logout). */
export async function wipeOfflineData(options: { revokeOnServer?: boolean } = {}) {
  if (typeof window === 'undefined') return;
  try {
    const key = await getDeviceKey();
    if (options.revokeOnServer && key?.deviceId) {
      await fetch('/api/offline/license', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ deviceId: key.deviceId }),
      }).catch(() => {});
    }
    await resetDeviceKey();
  } catch {
    // ignorar
  }
  // Páginas guardadas pelo Service Worker podem conter dados da sessão.
  try {
    navigator.serviceWorker?.controller?.postMessage({ type: 'CLEAR_USER_CACHES' });
    if ('caches' in window) {
      const names = await caches.keys();
      await Promise.all(names.filter((name) => name.startsWith('preparacao-dynamic')).map((name) => caches.delete(name)));
    }
  } catch {
    // ignorar
  }
}
