'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Home } from 'lucide-react';

export default function NotFound() {
  const router = useRouter();

  return (
    <div className="min-h-dvh flex flex-col items-center justify-center bg-background text-foreground p-4">
      <div className="text-center max-w-md">
        <p className="text-8xl font-bold text-primary/20">404</p>
        <h1 className="mt-2 text-2xl font-bold">Página não encontrada</h1>
        <p className="mt-2 mb-8 text-muted-foreground">
          A página que procuras não existe ou foi movida.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            type="button"
            onClick={() => router.back()}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-primary px-6 font-medium text-primary-foreground"
          >
            <ArrowLeft size={16} /> Voltar
          </button>
          <Link
            href="/"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-border px-6 font-medium"
          >
            <Home size={16} /> Página inicial
          </Link>
        </div>
      </div>
    </div>
  );
}
