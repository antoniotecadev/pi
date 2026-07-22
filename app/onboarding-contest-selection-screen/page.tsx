import React from 'react';
import type { Metadata } from 'next';
import { concursos } from '@/data/concurso-data';
import OnboardingClient from './components/OnboardingClient';

export const metadata: Metadata = {
  title: 'Escolha o seu Concurso Público — MININT, AGT, MINSA, MED, INSS',
  description:
    'Selecione a sua área de concurso público em Angola e receba um plano de estudos personalizado com resumos e simulados focados.',
};

export default function OnboardingContestSelectionPage() {
  return <OnboardingClient listaConcursos={concursos} />;
}