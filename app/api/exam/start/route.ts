import { NextResponse } from 'next/server';
import { getActiveSessionUser, getPremiumSessionUser } from '@/lib/session';
import { checkRateLimit, getRequestClientKey } from '@/lib/rate-limit';
import {
  createExamToken,
  EXAM_SIZES,
  FREE_DIAGNOSTIC_SIZE,
  isExamTiming,
  selectExamQuestions,
  toPublicQuestion,
  toTrainingQuestion,
  type ExamTiming,
} from '@/lib/exam/engine';

/**
 * Inicia um simulado.
 * - oficial: devolve as perguntas SEM resposta certa + token assinado; a
 *   correcção é feita em /api/exam/submit.
 * - treino: só Premium; devolve perguntas com resposta e explicação.
 * O plano gratuito (ou sem sessão) recebe sempre o diagnóstico fixo.
 */
export async function POST(req: Request) {
  const rate = checkRateLimit(getRequestClientKey(req, 'exam-start'), 30, 15 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json({ error: 'Demasiados simulados iniciados. Aguarda alguns minutos.' }, { status: 429, headers: { 'Retry-After': String(rate.retryAfter) } });
  }

  const body = await req.json().catch(() => ({}));
  const mode = body.mode === 'treino' ? 'treino' : 'oficial';
  const premiumUser = await getPremiumSessionUser();
  const isPremium = Boolean(premiumUser);

  if (mode === 'treino' && !isPremium) {
    return NextResponse.json({ error: 'O Modo Treino Livre é exclusivo do plano Premium.', needsPremium: true }, { status: 403 });
  }

  const materiaIds = Array.isArray(body.materias) ? body.materias.map(String).slice(0, 10) : [];
  const requestedCount = Number(body.count);
  const count = isPremium && EXAM_SIZES.includes(requestedCount) ? requestedCount : FREE_DIAGNOSTIC_SIZE;
  const timing: ExamTiming = isPremium && isExamTiming(body.timing)
    ? (body.timing === 'auto' ? 'auto' : (Number(body.timing) as ExamTiming))
    : 'auto';

  const questions = selectExamQuestions({ isPremium, materiaIds, count });
  if (questions.length === 0) {
    return NextResponse.json({ error: 'Não há perguntas disponíveis para as matérias escolhidas.' }, { status: 400 });
  }

  if (mode === 'treino') {
    return NextResponse.json({ mode, isPremium, questions: questions.map(toTrainingQuestion) });
  }

  const user = premiumUser ?? (await getActiveSessionUser());
  try {
    const token = createExamToken(user?.id ?? 'anon', questions, timing);
    return NextResponse.json({
      mode,
      isPremium,
      diagnostic: !isPremium,
      token,
      timing,
      questions: questions.map((q) => toPublicQuestion(q, timing)),
    });
  } catch (err) {
    console.error('[exam/start]', err);
    return NextResponse.json({ error: 'Simulado temporariamente indisponível.' }, { status: 500 });
  }
}
