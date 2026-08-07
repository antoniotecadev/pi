'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Lock, Sparkles, ArrowRight } from 'lucide-react';

interface PremiumGateProps {
  children: React.ReactNode;
  isPremium?: boolean;
  /** Se true, mostra o conteúdo mesmo sem premium (para preview) */
  showPreview?: boolean;
  /** Texto personalizado para o bloqueio */
  message?: string;
}

export default function PremiumGate({
  children,
  isPremium = false,
  showPreview = false,
  message = 'Este conteúdo está disponível apenas para assinantes Premium.',
}: PremiumGateProps) {
  const router = useRouter();
  // A autorização Premium deve ser fornecida pelo servidor; o componente
  // não confia em localStorage para desbloquear conteúdo.
  const premium = isPremium;

  if (premium) {
    return <>{children}</>;
  }

  if (showPreview) {
    return (
      <div className="relative">
        {/* Conteúdo com blur */}
        <div className="blur-sm pointer-events-none select-none">
          {children}
        </div>

        {/* Overlay de bloqueio */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="bg-card/95 backdrop-blur-sm border border-border rounded-[8px] p-6 sm:p-8 text-center max-w-sm mx-4 shadow-card-hover">
            <div className="w-14 h-14 bg-primary/10 rounded-[8px] flex items-center justify-center mx-auto mb-4">
              <Lock size={24} className="text-primary" />
            </div>
            <h3 className="text-lg font-700 text-foreground mb-2">Conteúdo Premium</h3>
            <p className="text-sm text-muted-foreground mb-5 leading-relaxed">
              {message}
            </p>
            <button
              onClick={() => router.push('/premium-access-payment-screen')}
              className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-5 py-2.5 rounded-[8px] text-sm font-600 hover:opacity-90 transition-opacity active:scale-95"
            >
              <Sparkles size={15} />
              Desbloquear Acesso Premium
              <ArrowRight size={15} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
