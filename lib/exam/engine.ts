import 'server-only';

import { createHash, createHmac, randomBytes, randomInt, timingSafeEqual } from 'crypto';
import { MININT_CORE_MODULES } from '@/data/minint-core';
import {
  FREE_DIAGNOSTIC_SIZE,
  pickBalanced,
  secondsFor,
  shuffleWith,
  type ExamTiming,
  type PoolQuestion,
  type QuestionDifficulty,
} from './shared';

export {
  EXAM_SIZES,
  EXAM_TARGET_PCT,
  EXAM_TIMINGS,
  FREE_DIAGNOSTIC_SIZE,
  isExamTiming,
  secondsFor,
  type ExamTiming,
  type PoolQuestion,
} from './shared';

const shuffle = <T,>(items: T[]) => shuffleWith(items, randomInt);

// ──────────────────────────────────────────────────────────────
// Banco de perguntas (5 matérias obrigatórias)
// ──────────────────────────────────────────────────────────────

const POOL: PoolQuestion[] = MININT_CORE_MODULES.flatMap((mod) =>
  mod.questions.map((q) => ({
    id: q.id,
    pergunta: q.pergunta,
    opcoes: q.opcoes,
    correta: q.correta,
    explicacao: q.explicacao,
    referencia: q.referencia ?? q.trecho,
    dificuldade: (q.dificuldade ?? 'media') as QuestionDifficulty,
    materiaId: mod.id,
    materia: mod.materia,
  })),
);

const POOL_INDEX = new Map(POOL.map((q) => [q.id, q]));

export const EXAM_SUBJECTS = MININT_CORE_MODULES.map((mod) => ({
  id: mod.id,
  materia: mod.materia,
  total: mod.questions.length,
}));

/** Banco completo (com respostas): só para Premium (pacote offline). */
export function getExamPool(): PoolQuestion[] {
  return POOL;
}

export function getPoolQuestion(id: string): PoolQuestion | null {
  return POOL_INDEX.get(id) ?? null;
}

/**
 * Curiosity gap do plano gratuito: enunciados (só o texto, sem opções nem
 * respostas) de perguntas difíceis das matérias onde o candidato falhou.
 */
export function getHardTeasers(materiaIds: string[], excludeIds: string[], limit = 3) {
  const exclude = new Set(excludeIds);
  const teasers: { pergunta: string; materia: string }[] = [];
  for (const materiaId of materiaIds) {
    for (const q of POOL) {
      if (teasers.length >= limit) return teasers;
      if (q.materiaId !== materiaId || q.dificuldade !== 'dificil' || exclude.has(q.id)) continue;
      teasers.push({ pergunta: q.pergunta, materia: q.materia });
      if (teasers.filter((t) => t.materia === q.materia).length >= 2) break;
    }
  }
  return teasers;
}

/** Número de perguntas comentadas por matéria (para comunicar o valor do Premium). */
export function countPoolByMateria() {
  return EXAM_SUBJECTS.map((s) => ({ materia: s.materia, total: s.total }));
}

/**
 * Diagnóstico gratuito: sempre as mesmas 10 perguntas (2 por matéria, uma
 * fácil/média e uma de nível superior), para que o plano gratuito nunca
 * exponha mais do que este conjunto fixo.
 */
function buildDiagnostic(): PoolQuestion[] {
  const picked = EXAM_SUBJECTS.flatMap((subject) => {
    const own = POOL.filter((q) => q.materiaId === subject.id);
    const byLevel = (level: QuestionDifficulty) => own.filter((q) => q.dificuldade === level);
    const first = byLevel('facil')[0] ?? byLevel('media')[0] ?? own[0];
    const second = byLevel('dificil')[0] ?? byLevel('media').find((q) => q.id !== first.id) ?? own[1];
    return [first, second];
  });
  return picked.slice(0, FREE_DIAGNOSTIC_SIZE);
}

export function selectExamQuestions(options: { isPremium: boolean; materiaIds: string[]; count: number }): PoolQuestion[] {
  if (!options.isPremium) return shuffle(buildDiagnostic());
  const valid = options.materiaIds.filter((id) => EXAM_SUBJECTS.some((s) => s.id === id));
  return pickBalanced(POOL, valid, options.count, randomInt);
}

// ──────────────────────────────────────────────────────────────
// Token de exame (HMAC): fixa as perguntas servidas e o utilizador
// ──────────────────────────────────────────────────────────────

let devSecret: string | null = null;

function getSecret(): string {
  const configured = process.env.EXAM_SIGNING_SECRET;
  if (configured && configured.length >= 32) return configured;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('EXAM_SIGNING_SECRET em falta (mínimo 32 caracteres).');
  }
  devSecret ??= randomBytes(32).toString('hex');
  return devSecret;
}

export interface ExamTokenPayload {
  v: 1;
  uid: string;
  ids: string[];
  timing: ExamTiming;
  iat: number;
  exp: number;
  nonce: string;
}

function sign(data: string) {
  return createHmac('sha256', getSecret()).update(data).digest('base64url');
}

export function createExamToken(uid: string, questions: PoolQuestion[], timing: ExamTiming): string {
  const iat = Date.now();
  const totalSeconds = questions.reduce((sum, q) => sum + secondsFor(q.dificuldade, timing), 0);
  const payload: ExamTokenPayload = {
    v: 1,
    uid,
    ids: questions.map((q) => q.id),
    timing,
    iat,
    // Tempo total do exame + 30 min de margem (ligações lentas).
    exp: iat + (totalSeconds + 30 * 60) * 1000,
    nonce: randomBytes(8).toString('hex'),
  };
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  return `${body}.${sign(body)}`;
}

export function verifyExamToken(token: string): ExamTokenPayload | null {
  const [body, signature] = String(token || '').split('.');
  if (!body || !signature) return null;
  const expected = Buffer.from(sign(body));
  const received = Buffer.from(signature);
  if (expected.length !== received.length || !timingSafeEqual(expected, received)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as ExamTokenPayload;
    if (payload.v !== 1 || !Array.isArray(payload.ids) || Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

/** Identificador estável de uma tentativa (para não duplicar no histórico). */
export function attemptIdFor(token: string): string {
  return `sim-${createHash('sha256').update(token).digest('hex').slice(0, 24)}`;
}

// ──────────────────────────────────────────────────────────────
// Formatos enviados ao cliente
// ──────────────────────────────────────────────────────────────

/** Pergunta de exame oficial: SEM resposta certa nem explicação. */
export function toPublicQuestion(question: PoolQuestion, timing: ExamTiming) {
  return {
    id: question.id,
    pergunta: question.pergunta,
    // A ordem das opções é baralhada em cada exame; o id mantém-se.
    opcoes: shuffle(question.opcoes),
    materia: question.materia,
    dificuldade: question.dificuldade,
    segundos: secondsFor(question.dificuldade, timing),
  };
}

/** Pergunta de treino (só Premium): inclui resposta e explicação. */
export function toTrainingQuestion(question: PoolQuestion) {
  return {
    id: question.id,
    pergunta: question.pergunta,
    opcoes: shuffle(question.opcoes),
    materia: question.materia,
    dificuldade: question.dificuldade,
    correta: question.correta,
    explicacao: question.explicacao,
    referencia: question.referencia,
  };
}
