import React from 'react';
import type { Metadata } from 'next';
import PremiumPaymentClient from './components/PremiumPaymentClient';
import { getPremiumSessionUser } from '@/lib/session';

export const metadata: Metadata = {
  title: 'Acesso Premium VIP — Preparação Completa para Concursos',
  description:
    'Garanta acesso ilimitado aos cadernos de questões resolvidas, simulados sem restrições, leitor inteligente com áudio e mapas mentais exclusivos.',
};

export default async function PremiumAccessPaymentPage() {
  const user = await getPremiumSessionUser();
  return <PremiumPaymentClient initialAlreadyPremium={Boolean(user)} />;
}