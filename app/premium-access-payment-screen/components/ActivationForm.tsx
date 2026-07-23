'use client';

import React, { useState } from 'react';
import { CheckCircle2, AlertCircle, ArrowRight, Loader2, MessageSquare } from 'lucide-react';
import { activatePremium, getWhatsAppUrl } from '@/lib/premium';

interface ActivationFormProps {
  onActivated: () => void;
}

export default function ActivationForm({ onActivated }: ActivationFormProps) {
  const [code, setCode] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  function handleCodeChange(value: string) {
    // Auto-format: allow only alphanumeric + dash
    const cleaned = value.toUpperCase().replace(/[^A-Z0-9-]/g, '');
    setCode(cleaned);
    if (status === 'error') {
      setStatus('idle');
      setErrorMsg('');
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    
    if (!code.trim()) {
      setStatus('error');
      setErrorMsg('Por favor, insira o código de activação.');
      return;
    }

    setStatus('loading');

    // Simula um pequeno delay para feedback visual
    setTimeout(() => {
      const result = activatePremium(code.trim());
      
      if (result.success) {
        setStatus('success');
        setTimeout(() => {
          onActivated();
        }, 1500);
      } else {
        setStatus('error');
        setErrorMsg(result.error || 'Erro ao activar Premium.');
      }
    }, 800);
  }

  if (status === 'success') {
    return (
      <div className="bg-green-50 border border-green-200 rounded-2xl p-8 text-center shadow-card animate-scale-in">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 size={28} className="text-green-600" />
        </div>
        <h3 className="text-lg font-700 text-green-800 mb-2">🎉 Premium Activado!</h3>
        <p className="text-sm text-green-700 leading-relaxed">
          O seu acesso Premium está activo. Aproveite todo o conteúdo!
        </p>
      </div>
    );
  }

  return (
    <div className="bg-card border border-border rounded-2xl p-6 shadow-card">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
          <CheckCircle2 size={20} className="text-primary" />
        </div>
        <div>
          <h3 className="font-700 text-foreground">Já pagou? Active o seu Premium</h3>
          <p className="text-xs text-muted-foreground">
            Insira o código que recebeu no WhatsApp
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-600 text-muted-foreground mb-1.5">
            Código de Activação
          </label>
          <input
            type="text"
            value={code}
            onChange={(e) => handleCodeChange(e.target.value)}
            placeholder="ACT-XXXXX"
            className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground font-mono text-lg tracking-widest text-center focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
            maxLength={10}
            autoComplete="off"
          />
          <p className="text-xs text-muted-foreground mt-1.5 text-center">
            Formato: ACT- seguido de 6 caracteres (ex: ACT-48291K)
          </p>
        </div>

        {status === 'error' && (
          <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-xl animate-slide-up">
            <AlertCircle size={15} className="text-red-600 flex-shrink-0" />
            <p className="text-sm text-red-700">{errorMsg}</p>
          </div>
        )}

        <button
          type="submit"
          disabled={status === 'loading'}
          className="w-full py-3 rounded-xl bg-primary text-primary-foreground text-sm font-700 hover:opacity-90 transition-opacity active:scale-95 disabled:opacity-70 flex items-center justify-center gap-2"
        >
          {status === 'loading' ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              A validar código...
            </>
          ) : (
            <>
              <CheckCircle2 size={16} />
              Activar Premium
              <ArrowRight size={16} />
            </>
          )}
        </button>
      </form>

      <div className="mt-4 pt-4 border-t border-border">
        <p className="text-xs text-muted-foreground text-center mb-2">
          Ainda não recebeu o código?
        </p>
        <a
          href={getWhatsAppUrl()}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-1.5 text-xs font-600 text-primary hover:underline"
        >
          <MessageSquare size={13} />
          Falar no WhatsApp
        </a>
      </div>
    </div>
  );
}
