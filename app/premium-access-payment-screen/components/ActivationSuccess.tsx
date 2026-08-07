'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, ArrowRight, BookOpen, Smartphone, Monitor, Shield } from 'lucide-react';
import { getPremiumData } from '@/lib/premium';

export default function ActivationSuccess() {
  const router = useRouter();
  const premium = getPremiumData();

  return (
    <div className="max-w-lg mx-auto">
      <div className="bg-card border border-border rounded-2xl p-8 text-center shadow-card animate-scale-in">
        {/* Icon */}
        <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-5">
          <CheckCircle2 size={36} className="text-emerald-600" />
        </div>

        {/* Title */}
        <h2 className="text-2xl font-800 text-foreground mb-2">
          Premium Activado
        </h2>
        <p className="text-muted-foreground mb-6 leading-relaxed">
          O seu acesso Premium está activo. Aproveite todo o conteúdo da plataforma
          durante o ciclo do concurso.
        </p>

        {/* Info cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6 text-left">
          <div className="bg-muted/40 rounded-xl p-3 border border-border">
            <div className="flex items-center gap-2 mb-1">
              <Monitor size={14} className="text-primary" />
              <span className="text-xs font-700 text-foreground">Computador</span>
            </div>
            <p className="text-xs text-muted-foreground">1 dispositivo</p>
          </div>
          <div className="bg-muted/40 rounded-xl p-3 border border-border">
            <div className="flex items-center gap-2 mb-1">
              <Smartphone size={14} className="text-primary" />
              <span className="text-xs font-700 text-foreground">Telemóvel</span>
            </div>
            <p className="text-xs text-muted-foreground">1 dispositivo</p>
          </div>
          <div className="bg-muted/40 rounded-xl p-3 border border-border">
            <div className="flex items-center gap-2 mb-1">
              <Shield size={14} className="text-primary" />
              <span className="text-xs font-700 text-foreground">Segurança</span>
            </div>
            <p className="text-xs text-muted-foreground">Vinculado ao dispositivo</p>
          </div>
          <div className="bg-muted/40 rounded-xl p-3 border border-border">
            <div className="flex items-center gap-2 mb-1">
              <BookOpen size={14} className="text-primary" />
              <span className="text-xs font-700 text-foreground">Conteúdo</span>
            </div>
            <p className="text-xs text-muted-foreground">Todos os capítulos</p>
          </div>
        </div>

        {premium && (
          <div className="bg-muted/40 rounded-xl p-3 border border-border mb-6 text-left">
            <p className="text-xs text-foreground font-600 mb-1">Detalhes da activação</p>
            <p className="text-xs text-muted-foreground">
              <span className="font-600 text-foreground">Nome:</span> {premium.name}
            </p>
            <p className="text-xs text-muted-foreground">
              <span className="font-600 text-foreground">BI:</span> {premium.bi}
            </p>
            <p className="text-xs text-muted-foreground">
              <span className="font-600 text-foreground">Telefone:</span> {premium.phone}
            </p>
            <p className="text-xs text-muted-foreground">
              <span className="font-600 text-foreground">Código:</span> {premium.code}
            </p>
          </div>
        )}

        {/* CTA */}
        <div className="space-y-3">
          <button
            onClick={() => router.push('/smart-reader-interface')}
            className="w-full py-3.5 rounded-xl bg-primary text-primary-foreground text-sm font-700 hover:opacity-90 transition-colors active:scale-95 flex items-center justify-center gap-2"
          >
            <BookOpen size={16} />
            Começar a Estudar
            <ArrowRight size={16} />
          </button>
          <button
            onClick={() => router.push('/student-hub')}
            className="w-full py-3 rounded-xl bg-card text-foreground text-sm font-600 border border-border hover:bg-muted transition-colors active:scale-95"
          >
            Ir para o Painel Principal
          </button>
        </div>
      </div>
    </div>
  );
}
