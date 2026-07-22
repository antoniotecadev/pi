import React from 'react';
import type { Metadata } from 'next';
import StudentHubClient from './components/StudentHubClient';

export const metadata: Metadata = {
  title: 'Portal do Estudante — Painel de Desempenho & Simulados',
  description:
    'Acompanhe o seu plano de estudos diário, análise de lacunas de conhecimento, estatísticas de acertos e ranking de estudantes para concursos públicos em Angola.',
};

export default function StudentHubPage() {
  return <StudentHubClient />;
}
