import React from 'react';
import type { Metadata } from 'next';
import { concursos } from '@/data/concurso-data';
import { PUBLISHED_CONTEST_IDS } from '@/data/contest-meta';
import OnboardingClient from './components/OnboardingClient';

export const metadata: Metadata = {
  title: 'Escolha o seu Concurso Público',
  description:
    'Escolhe o concurso e a área em que te vais candidatar. O concurso do MININT tem as 5 matérias obrigatórias, perguntas comentadas e simulados.',
};

export default function OnboardingContestSelectionPage() {
  // Só os concursos publicados (conteúdo revisto) aparecem para escolha.
  return <OnboardingClient listaConcursos={concursos.filter((c) => PUBLISHED_CONTEST_IDS.includes(c.id))} />;
}