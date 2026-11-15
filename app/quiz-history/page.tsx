import React from 'react';
import type { Metadata } from 'next';
import QuizHistoryClient from './components/QuizHistoryClient';

export const metadata: Metadata = {
  title: 'Histórico de Exercícios — Análise de Questões e Simulados',
  description:
    'Revê as perguntas respondidas nos quizzes e simulados, com a explicação de cada resposta, e acompanha a tua percentagem de acertos.',
};

export default function QuizHistoryPage() {
  return <QuizHistoryClient />;
}
