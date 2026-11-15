import React from 'react';
import type { Metadata } from 'next';
import PremiumPaymentClient from './components/PremiumPaymentClient';
import { getActiveSessionUser } from '@/lib/session';
import { EXAM_SUBJECTS } from '@/lib/exam/engine';

export const metadata: Metadata = {
  title: 'Premium — Preparação completa para o concurso do MININT',
  description:
    'Matérias completas, perguntas comentadas, simulados com tempo por pergunta e estudo offline sem gastar dados móveis.',
};

export default async function PremiumAccessPaymentPage() {
  const user = await getActiveSessionUser();
  return (
    <PremiumPaymentClient
      user={user ? { username: user.username, phone: user.phone } : null}
      alreadyPremium={Boolean(user?.isPremium)}
      totalQuestions={EXAM_SUBJECTS.reduce((sum, s) => sum + s.total, 0)}
    />
  );
}
