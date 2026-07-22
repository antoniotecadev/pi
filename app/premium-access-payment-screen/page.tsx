import React from 'react';
import type { Metadata } from 'next';
import PremiumPaymentClient from './components/PremiumPaymentClient';

export const metadata: Metadata = {
  title: 'Acesso Premium VIP — Preparação Completa para Concursos',
  description:
    'Garanta acesso ilimitado aos cadernos de questões resolvidas, simulados sem restrições, leitor inteligente com áudio e mapas mentais exclusivos.',
};

export default function PremiumAccessPaymentPage() {
  return <PremiumPaymentClient />;
}