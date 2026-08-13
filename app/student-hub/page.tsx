import React from 'react';
import type { Metadata } from 'next';
import StudentHubClient from './components/StudentHubClient';
import { getPremiumSessionUser } from '@/lib/session';

export const metadata: Metadata = {
  title: 'Portal do Estudante — Painel de Desempenho & Simulados',
  description:
    'Acompanhe o seu plano de estudos diário, análise de lacunas de conhecimento, estatísticas de acertos e ranking de estudantes para concursos públicos em Angola.',
};

export default async function StudentHubPage() {
  const premiumUser = await getPremiumSessionUser();
  return <StudentHubClient initialIsPremium={Boolean(premiumUser)} initialUser={premiumUser ? {
    username: premiumUser.username,
    phone: premiumUser.phone,
    name: premiumUser.name,
    isPremium: premiumUser.isPremium,
    role: premiumUser.role,
  } : null} />;
}
