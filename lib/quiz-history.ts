import { deleteOfflineValue, readOfflineValue, writeOfflineValue } from '@/lib/offline-store';

export interface QuizHistoryQuestion {
  pergunta: string;
  opcaoEscolhida: string;
  opcaoCorreta: string;
  correta: boolean;
  explicacao: string;
}

export interface QuizHistoryEntry {
  id: string;
  contestId: string;
  contestSigla: string;
  areaId: string | null;
  chapterId: string;
  chapterTitle: string;
  score: number;
  total: number;
  pct: number;
  passed: boolean;
  duracaoSeg: number;
  dataISO: string;
  perguntas: QuizHistoryQuestion[];
}

const STORE_KEY = 'preparacao_quiz_history';
const PENDING_KEY = 'preparacao_quiz_history_pending';
const USER_KEY = 'preparacao_user';
const QUIZ_HISTORY_DB_KEY = 'quiz-history';
const QUIZ_PENDING_DB_KEY = 'quiz-history-pending';
const MAX_LOCAL = 100;

export const CONTEST_SIGLA_MAP: Record<string, string> = {
  minint: 'MININT',
  med: 'MED',
  minsa: 'MINSA',
  agt: 'AGT',
  inss: 'INSS',
  bna: 'BNA',
  tribunal: 'Tribunal',
  inefop: 'INEFOP',
};

export function contestSiglaById(contestId: string): string {
  return CONTEST_SIGLA_MAP[contestId] || contestId.toUpperCase();
}

export function isLoggedIn(): boolean {
  if (typeof window === 'undefined') return false;
  return !!localStorage.getItem(USER_KEY);
}

export function getCurrentUserId(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw)?.id as string) ?? null : null;
  } catch {
    return null;
  }
}

function readLocal(): QuizHistoryEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    console.error('Error parsing quiz history:', e);
    return [];
  }
}

function writeLocal(entries: QuizHistoryEntry[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORE_KEY, JSON.stringify(entries.slice(0, MAX_LOCAL)));
}

async function writeHistoryCache(entries: QuizHistoryEntry[]) {
  await writeOfflineValue(QUIZ_HISTORY_DB_KEY, entries.slice(0, MAX_LOCAL));
}

function readPending(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(PENDING_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writePending(ids: string[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(PENDING_KEY, JSON.stringify(ids));
}

async function writePendingCache(ids: string[]) {
  await writeOfflineValue(QUIZ_PENDING_DB_KEY, ids);
}

/**
 * 'ok': guardado; 'drop': recusado de forma definitiva (ex: 403 no plano
 * gratuito — o histórico no servidor é Premium), não vale a pena repetir;
 * 'retry': falha de rede ou do servidor, tenta-se mais tarde.
 */
async function postToServer(entry: QuizHistoryEntry): Promise<'ok' | 'drop' | 'retry'> {
  try {
    const res = await fetch('/api/quizzes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(entry),
    });
    if (res.ok) return 'ok';
    return res.status >= 400 && res.status < 500 && res.status !== 429 ? 'drop' : 'retry';
  } catch {
    return 'retry';
  }
}

export function saveQuizResult(entry: QuizHistoryEntry) {
  const local = readLocal();
  const existing = local.find((e) => e.id === entry.id);
  const next = existing ? local.map((e) => (e.id === entry.id ? entry : e)) : [entry, ...local];
  writeLocal(next);
  void writeHistoryCache(next);

  if (isLoggedIn()) {
    const pending = readPending();
    if (!pending.includes(entry.id)) pending.push(entry.id);
    writePending(pending);
    void writePendingCache(pending);
    postToServer(entry).then((outcome) => {
      if (outcome !== 'retry') {
        const nextPending = readPending().filter((id) => id !== entry.id);
        writePending(nextPending);
        void writePendingCache(nextPending);
      }
    });
  }
}

export async function syncPendingResults(): Promise<boolean> {
  const pending = readPending();
  if (pending.length === 0) return true;
  const local = readLocal();
  let anyOk = false;
  const failed: string[] = [];
  for (const id of pending) {
    const entry = local.find((e) => e.id === id);
    if (!entry) continue;
    const outcome = await postToServer(entry);
    if (outcome === 'ok') anyOk = true;
    else if (outcome === 'retry') failed.push(id);
  }
  writePending(failed);
  void writePendingCache(failed);
  return anyOk;
}

export async function loadQuizHistory(): Promise<QuizHistoryEntry[]> {
  const cached = (await readOfflineValue<QuizHistoryEntry[]>(QUIZ_HISTORY_DB_KEY)) || readLocal();
  if (!isLoggedIn()) return cached;

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return cached;
  }

  try {
    await syncPendingResults();
    const res = await fetch('/api/quizzes');
    if (!res.ok) return cached;
    const data = await res.json();
    if (!Array.isArray(data.results)) return cached;

    const pending = new Set(readPending());
    const serverEntries: QuizHistoryEntry[] = data.results as QuizHistoryEntry[];
    const serverIds = new Set(serverEntries.map((e) => e.id));
    const localOnly = cached.filter((e) => pending.has(e.id) && !serverIds.has(e.id));

    const merged = [...localOnly, ...serverEntries];
    writeLocal(merged);
    void writeHistoryCache(merged);
    return merged;
  } catch {
    return cached;
  }
}

export async function deleteQuizResult(id: string) {
  const local = readLocal();
  const nextHistory = local.filter((e) => e.id !== id);
  const nextPending = readPending().filter((p) => p !== id);
  writeLocal(nextHistory);
  writePending(nextPending);
  void writeHistoryCache(nextHistory);
  void writePendingCache(nextPending);
  if (isLoggedIn()) {
    try {
      await fetch(`/api/quizzes/${encodeURIComponent(id)}`, { method: 'DELETE' });
    } catch {
      // local deletion stands; server will be reconciled on next sync
    }
  }
}

export function newQuizEntryId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `q-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}
