import React from 'react';
import { LEGACY_POLYFILLS } from '@/lib/legacy-polyfills';
import type { Metadata, Viewport } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import { Toaster } from 'sonner';
import OfflineManager from '@/components/OfflineManager';
import { PREMIUM_PRICE_KZ } from '@/lib/payments';
import Providers from './providers';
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
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#1B3A6B' },
    { media: '(prefers-color-scheme: dark)', color: '#0A0F1E' },
  ],
};

const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://preparacaointeligente.vercel.app';

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    default: 'Preparação Inteligente — Concursos Públicos em Angola',
    template: '%s | Preparação Inteligente',
  },
  description:
    'Preparação para o concurso público do MININT em Angola: as 5 matérias obrigatórias, perguntas comentadas com fonte legal, simulados com tempo por pergunta e estudo offline.',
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
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
    ],
    apple: [{ url: '/favicon/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  appleWebApp: {
    capable: true,
    title: 'Preparação AO',
    statusBarStyle: 'default',
  },
  formatDetection: { telephone: false },
  openGraph: {
    title: 'Preparação Inteligente — Concursos Públicos em Angola',
    description:
      'Prepara-te para o concurso do MININT: matérias obrigatórias, perguntas comentadas, simulados com tempo por pergunta e diagnóstico gratuito.',
    url: baseUrl,
    siteName: 'Preparação Inteligente',
    locale: 'pt_AO',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Preparação Inteligente — Concursos Públicos em Angola',
    description:
      'Preparação para concursos públicos angolanos com simulados, leitor de legislação e estudo offline.',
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
    'Preparação para o concurso público do MININT em Angola: matérias obrigatórias, perguntas comentadas e simulados com tempo por pergunta.',
  applicationCategory: 'EducationalApplication',
  operatingSystem: 'All',
  offers: [
    { '@type': 'Offer', name: 'Gratuito', price: '0', priceCurrency: 'AOA' },
    { '@type': 'Offer', name: 'Premium (ciclo do concurso)', price: String(PREMIUM_PRICE_KZ), priceCurrency: 'AOA' },
  ],
  provider: {
    '@type': 'Organization',
    name: 'Preparação Inteligente Angola',
    url: baseUrl,
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt" className={plusJakartaSans.variable} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        {/* Polyfills para iPads/Safari antigos — antes de qualquer outro script. */}
        <script dangerouslySetInnerHTML={{ __html: LEGACY_POLYFILLS }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdSchema) }}
        />
      </head>
      <body className={plusJakartaSans.className}>
        {/* Aviso para navegadores muito antigos (Safari < 15.4, sem suporte ao CSS da app),
            onde a app não consegue correr. Script mínimo e independente. */}
        <div
          id="old-browser-warning"
          role="alert"
          style={{ display: 'none' }}
          className="bg-amber-500 px-4 py-3 text-center text-sm font-semibold text-black"
        >
          O teu navegador é demasiado antigo e a plataforma pode não funcionar. Actualiza o iOS/iPadOS
          (Definições › Geral › Actualização de software) para a versão 15.4 ou mais recente.
        </div>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "if(!Array.prototype.at||!Object.hasOwn){var w=document.getElementById('old-browser-warning');if(w)w.style.display='block'}",
          }}
        />
        <Providers>
          <OfflineManager />
          {children}
          <Toaster position="bottom-right" richColors closeButton />
        </Providers>
      </body>
    </html>
  );
}
