import React from 'react';
import type { Metadata } from 'next';
import QuizHistoryClient from './components/QuizHistoryClient';

export const metadata: Metadata = {
  title: 'Histórico de Exercícios — Análise de Questões e Simulados',
  description:
    'Reveja todas as questões respondidas em simulados anteriores, analise os comentários detalhados dos professores e acompanhe a tua percentagem de acertos.',
};

export default function QuizHistoryPage() {
  return <QuizHistoryClient />;
}
