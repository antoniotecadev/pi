import React from 'react';
import type { Metadata } from 'next';
import SmartReaderClient from './components/SmartReaderClient';

export const metadata: Metadata = {
  title: 'Smart Reader — Leitor Inteligente de Legislação & Editais',
  description:
    'Estude diplomas legais, estatutos e matérias de concursos públicos com destaques de artigos mais cobrados, áudio-leitura e explicações simplificadas.',
};

export default function SmartReaderPage() {
  return <SmartReaderClient />;
}