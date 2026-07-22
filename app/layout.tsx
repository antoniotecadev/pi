import React from 'react';
import type { Metadata, Viewport } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import { Toaster } from 'sonner';
import OfflineManager from '@/components/OfflineManager';
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-plus-jakarta-sans',
  display: 'swap',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://preparacaointeligente.ao';

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    default: 'Preparação Inteligente — Concursos Públicos em Angola',
    template: '%s | Preparação Inteligente',
  },
  description:
    'A plataforma nº 1 em Angola para preparação em concursos públicos. Estude com simulados interativos, leitor inteligente de legislação, análise de lacunas e resumos para o MININT, MINSA, MED, AGT e INSS.',
  keywords: [
    'Concursos Públicos Angola',
    'Exames de Admissão Angola',
    'Preparação Concursos MININT',
    'Simulados AGT Angola',
    'MINSA Exames e Testes',
    'Concurso Público Educação MED',
    'Legislação Angolana',
    'Estatuto dos Funcionários Públicos Angola',
    'Polícia Nacional de Angola Exames',
    'Exercícios Resolvidos Concursos',
    'Plano de Estudos Concursos Angola',
    'Preparação Inteligente Concursos'
  ],
  authors: [{ name: 'Preparação Inteligente Angola', url: baseUrl }],
  creator: 'Preparação Inteligente',
  publisher: 'Preparação Inteligente Angola',
  category: 'Education',
  manifest: '/manifest.json',
  alternates: {
    canonical: '/',
  },
  icons: {
    icon: [{ url: '/favicon.ico', type: 'image/x-icon' }],
  },
  openGraph: {
    title: 'Preparação Inteligente — Concursos Públicos em Angola',
    description:
      'Estude para o MININT, MINSA, MED, AGT e INSS com leitor inteligente de legislação, simulados práticos e análise contínua do teu rendimento.',
    url: baseUrl,
    siteName: 'Preparação Inteligente',
    locale: 'pt_AO',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Preparação Inteligente — Concursos Públicos em Angola',
    description:
      'Plataforma oficial de preparação para concursos públicos angolanos com simulados e materiais otimizados por inteligência artificial.',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

const jsonLdSchema = {
  '@context': 'https://schema.org',
  '@type': 'EducationalApplication',
  name: 'Preparação Inteligente',
  description:
    'Plataforma inteligente de preparação para exames e concursos públicos em Angola (MININT, MINSA, MED, AGT, INSS).',
  applicationCategory: 'EducationalApplication',
  operatingSystem: 'All',
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'AOA',
  },
  provider: {
    '@type': 'Organization',
    name: 'Preparação Inteligente Angola',
    url: baseUrl,
  },
  aggregateRating: {
    '@type': 'AggregateRating',
    ratingValue: '4.9',
    reviewCount: '1280',
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt" className={plusJakartaSans.variable} suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdSchema) }}
        />
      </head>
      <body className={plusJakartaSans.className}>
        <OfflineManager />
        {children}
        <Toaster position="bottom-right" richColors closeButton />

        <script type="module" async src="https://static.rocket.new/rocket-web.js?_cfg=https%3A%2F%2Fpreparacao3570back.builtwithrocket.new&_be=https%3A%2F%2Fappanalytics.rocket.new&_v=0.1.19"></script>
        <script type="module" defer src="https://static.rocket.new/rocket-shot.js?v=0.0.2"></script>
      </body>
    </html>
  );
}
