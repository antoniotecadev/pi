import type { Metadata } from 'next';
import { getActiveSessionUser } from '@/lib/session';
import { EXAM_SIZES, EXAM_SUBJECTS, EXAM_TARGET_PCT, FREE_DIAGNOSTIC_SIZE } from '@/lib/exam/engine';
import ExamClient from './components/ExamClient';

export const metadata: Metadata = {
  title: 'Simulado MININT',
  description:
    'Simulado cronometrado do concurso do MININT: tempo por pergunta, avanço automático e relatório de desempenho por matéria.',
};

export default async function SimuladoPage() {
  const user = await getActiveSessionUser();
  return (
    <ExamClient
      isLoggedIn={Boolean(user)}
      isPremium={Boolean(user?.isPremium)}
      subjects={EXAM_SUBJECTS}
      sizes={EXAM_SIZES}
      freeSize={FREE_DIAGNOSTIC_SIZE}
      targetPct={EXAM_TARGET_PCT}
    />
  );
}
