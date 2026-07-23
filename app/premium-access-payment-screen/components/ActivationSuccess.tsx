'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, Sparkles, ArrowRight, BookOpen, Smartphone, Monitor, Shield } from 'lucide-react';
import { getPremiumData } from '@/lib/premium';

export default function ActivationSuccess() {
  const router = useRouter();
  const premium = getPremiumData();

  return (
    <div className="max-w-lg mx-auto">
      <div className="bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200 rounded-3xl p-8 text-center shadow-card-hover animate-scale-in">
        {/* Icon */}
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-5">
          <CheckCircle2 size={36} className="text-green-600" />
        </div>

        {/* Title */}
        <h2 className="text-2xl font-800 text-green-900 mb-2">
          🎉 Premium Activado!
        </h2>
        <p className="text-green-700 mb-6 leading-relaxed">
          O seu acesso Premium está activo. Aproveite todo o conteúdo da plataforma
          durante o ciclo do concurso.
        </p>

        {/* Info cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6 text-left">
          <div className="bg-white/80 rounded-xl p-3 border border-green-100">
            <div className="flex items-center gap-2 mb-1">
              <Monitor size={14} className="text-green-600" />
              <span className="text-xs font-700 text-green-800">Computador</span>
            </div>
            <p className="text-xs text-green-600">1 dispositivo</p>
          </div>
          <div className="bg-white/80 rounded-xl p-3 border border-green-100">
            <div className="flex items-center gap-2 mb-1">
              <Smartphone size={14} className="text-green-600" />
              <span className="text-xs font-700 text-green-800">Telemóvel</span>
            </div>
            <p className="text-xs text-green-600">1 dispositivo</p>
          </div>
          <div className="bg-white/80 rounded-xl p-3 border border-green-100">
            <div className="flex items-center gap-2 mb-1">
              <Shield size={14} className="text-green-600" />
              <span className="text-xs font-700 text-green-800">Segurança</span>
            </div>
            <p className="text-xs text-green-600">Vinculado ao dispositivo</p>
          </div>
          <div className="bg-white/80 rounded-xl p-3 border border-green-100">
            <div className="flex items-center gap-2 mb-1">
              <BookOpen size={14} className="text-green-600" />
              <span className="text-xs font-700 text-green-800">Conteúdo</span>
            </div>
            <p className="text-xs text-green-600">Todos os capítulos</p>
          </div>
        </div>

        {premium && (
          <div className="bg-white/80 rounded-xl p-3 border border-green-100 mb-6 text-left">
            <p className="text-xs text-green-700 font-600 mb-1">Detalhes da activação</p>
            <p className="text-xs text-green-600">
              <span className="font-600">Nome:</span> {premium.name}
            </p>
            <p className="text-xs text-green-600">
              <span className="font-600">BI:</span> {premium.bi}
            </p>
            <p className="text-xs text-green-600">
              <span className="font-600">Telefone:</span> {premium.phone}
            </p>
            <p className="text-xs text-green-600">
              <span className="font-600">Código:</span> {premium.code}
            </p>
          </div>
        )}

        {/* CTA */}
        <div className="space-y-3">
          <button
            onClick={() => router.push('/smart-reader-interface')}
            className="w-full py-3.5 rounded-xl bg-green-600 text-white text-sm font-700 hover:bg-green-700 transition-colors active:scale-95 flex items-center justify-center gap-2"
          >
            <BookOpen size={16} />
            Começar a Estudar
            <ArrowRight size={16} />
          </button>
          <button
            onClick={() => router.push('/student-hub')}
            className="w-full py-3 rounded-xl bg-white text-green-700 text-sm font-600 border border-green-200 hover:bg-green-50 transition-colors active:scale-95"
          >
            Ir para o Painel Principal
          </button>
        </div>
      </div>
    </div>
  );
}
