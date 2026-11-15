import { NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import prisma from '@/lib/prisma';
import { getActiveSessionUser, getPremiumSessionUser } from '@/lib/session';
import { checkRateLimit, getRequestClientKey } from '@/lib/rate-limit';
import { attemptIdFor, getHardTeasers, getPoolQuestion, verifyExamToken, type PoolQuestion } from '@/lib/exam/engine';
import { getPublicExamStats } from '@/lib/exam/stats';
import { gradeExam, type AnswerInput } from '@/lib/exam/shared';

/**
 * Corrige um simulado oficial. Só são corrigidas as perguntas fixadas no
 * token assinado em /api/exam/start, o que impede usar este endpoint para
 * extrair respostas de outras perguntas do banco.
 */
export async function POST(req: Request) {
  const rate = checkRateLimit(getRequestClientKey(req, 'exam-submit'), 30, 15 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json({ error: 'Demasiados pedidos. Aguarda alguns minutos.' }, { status: 429, headers: { 'Retry-After': String(rate.retryAfter) } });
  }

  const body = await req.json().catch(() => ({}));
  const token = String(body.token || '');
  const payload = verifyExamToken(token);
  if (!payload) {
    return NextResponse.json({ error: 'Este simulado expirou ou é inválido. Inicia um novo.' }, { status: 400 });
  }

  const sessionUser = await getActiveSessionUser();
  if (payload.uid !== 'anon' && payload.uid !== sessionUser?.id) {
    return NextResponse.json({ error: 'Este simulado pertence a outra sessão.' }, { status: 403 });
  }

  const premiumUser = await getPremiumSessionUser();
  const answers = (body.answers && typeof body.answers === 'object' ? body.answers : {}) as Record<string, AnswerInput>;
  const questions = payload.ids.map(getPoolQuestion).filter((q): q is PoolQuestion => q !== null);

  // Plano gratuito: a resposta certa é mostrada, mas a explicação detalhada
  // fica reservada ao Premium.
  const result = gradeExam(questions, answers, {
    timing: payload.timing,
    includeExplanations: Boolean(premiumUser),
    exits: Number(body.exits) || 0,
  });

  const attemptId = attemptIdFor(token);

  // Registo agregado (sem respostas) para estatísticas reais. O id deriva do
  // token, por isso reenviar o mesmo simulado não conta duas vezes.
  await prisma.examAttempt.upsert({
    where: { id: attemptId },
    update: {},
    create: {
      id: attemptId,
      userId: sessionUser?.id ?? null,
      contestId: 'minint',
      diagnostic: !premiumUser,
      premium: Boolean(premiumUser),
      total: result.total,
      pct: result.pct,
      porMateria: result.porMateria.map(({ materiaId, certas, total }) => ({ materiaId, certas, total })) as Prisma.InputJsonValue,
    },
  }).catch((err) => console.error('[exam/submit] estatística não registada', err));

  let guardado = false;
  if (premiumUser) {
    const id = attemptId;
    try {
      await prisma.quizResult.upsert({
        where: { id },
        update: {},
        create: {
          id,
          userId: premiumUser.id,
          contestId: 'minint',
          contestSigla: 'MININT',
          areaId: null,
          chapterId: 'simulado-oficial',
          chapterTitle: `Simulado MININT (${result.total} questões)`,
          score: result.score,
          total: result.total,
          pct: result.pct,
          passed: result.atingiuMeta,
          duracaoSeg: result.duracaoSeg,
          perguntas: result.perguntas.map((q) => ({
            pergunta: q.pergunta,
            opcaoEscolhida: q.opcoes.find((o) => o.id === q.escolhida)?.texto ?? 'Sem resposta (tempo esgotado)',
            opcaoCorreta: q.opcoes.find((o) => o.id === q.correta)?.texto ?? '',
            correta: q.acertou,
            explicacao: q.explicacao ?? '',
          })) as Prisma.InputJsonValue,
        },
      });
      guardado = true;
    } catch (err) {
      console.error('[exam/submit] falha ao guardar histórico', err);
    }
  }

  // Plano gratuito: enunciados de perguntas difíceis das matérias mais fracas
  // (curiosity gap) e comparação com médias reais, se houver amostra.
  const weakMaterias = result.porMateria.filter((m) => m.pct < result.targetPct).map((m) => m.materiaId);
  const teasers = premiumUser ? [] : getHardTeasers(weakMaterias.length ? weakMaterias : result.porMateria.map((m) => m.materiaId), payload.ids);
  const stats = await getPublicExamStats('minint');

  return NextResponse.json({ ...result, guardado, teasers, stats });
}
