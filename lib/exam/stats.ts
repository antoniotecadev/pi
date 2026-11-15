import 'server-only';

import prisma from '@/lib/prisma';

/** Abaixo desta amostra não se mostram números (evita estatísticas enganadoras). */
export const MIN_SAMPLE = 30;
const WINDOW_DAYS = 30;
const CACHE_MS = 10 * 60 * 1000;

export interface PublicExamStats {
  windowDays: number;
  /** Simulados e diagnósticos feitos na janela (null se amostra pequena). */
  attempts: number | null;
  /** Média dos simulados Premium (null se amostra pequena). */
  premiumAvgPct: number | null;
  premiumSample: number;
  /** Média dos diagnósticos gratuitos (null se amostra pequena). */
  diagnosticAvgPct: number | null;
}

let cache: { at: number; value: PublicExamStats } | null = null;

export async function getPublicExamStats(contestId = 'minint'): Promise<PublicExamStats> {
  if (cache && Date.now() - cache.at < CACHE_MS) return cache.value;

  const since = new Date(Date.now() - WINDOW_DAYS * 24 * 60 * 60 * 1000);
  const empty: PublicExamStats = { windowDays: WINDOW_DAYS, attempts: null, premiumAvgPct: null, premiumSample: 0, diagnosticAvgPct: null };

  try {
    const [all, premium, diagnostic] = await Promise.all([
      prisma.examAttempt.count({ where: { contestId, createdAt: { gte: since } } }),
      prisma.examAttempt.aggregate({ where: { contestId, premium: true, diagnostic: false, createdAt: { gte: since } }, _avg: { pct: true }, _count: true }),
      prisma.examAttempt.aggregate({ where: { contestId, diagnostic: true, createdAt: { gte: since } }, _avg: { pct: true }, _count: true }),
    ]);

    const value: PublicExamStats = {
      windowDays: WINDOW_DAYS,
      attempts: all >= MIN_SAMPLE ? all : null,
      premiumAvgPct: premium._count >= MIN_SAMPLE && premium._avg.pct !== null ? Math.round(premium._avg.pct) : null,
      premiumSample: premium._count,
      diagnosticAvgPct: diagnostic._count >= MIN_SAMPLE && diagnostic._avg.pct !== null ? Math.round(diagnostic._avg.pct) : null,
    };
    cache = { at: Date.now(), value };
    return value;
  } catch (err) {
    console.error('[exam/stats]', err);
    return empty;
  }
}
