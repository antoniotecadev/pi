"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

const EntrarPage: React.FC = () => {
  const router = useRouter();
  const [bi, setBi] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bi.trim() || !phone.trim()) {
      toast.error('Por favor preencha o BI e o telefone.');
      return;
    }

    setLoading(true);
    try {
      // Placeholder: enviar ao backend ou validar aqui
      console.log('Entrar submit', { bi, phone });
      toast.success('Dados recebidos. Bem-vindo!');
      setTimeout(() => router.push('/'), 900);
    } catch (err) {
      toast.error('Ocorreu um erro. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="w-full max-w-md bg-card border border-border rounded-[8px] p-8 shadow-lg">
        <h1 className="text-2xl font-extrabold mb-3">Entrar</h1>
        <p className="text-sm text-muted-foreground mb-6">Informe o número do BI e o número de telefone para entrar.</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium block mb-1">Número do BI</label>
            <input
              value={bi}
              onChange={(e) => setBi(e.target.value)}
              placeholder="Ex: 12345678AA"
              className="w-full px-4 py-3 rounded-lg border border-border bg-input text-foreground"
            />
          </div>

          <div>
            <label className="text-sm font-medium block mb-1">Número de Telefone</label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Ex: +244 923 000 000"
              className="w-full px-4 py-3 rounded-lg border border-border bg-input text-foreground"
            />
          </div>

          <div className="pt-2">
            <button type="submit" disabled={loading} className="w-full inline-flex items-center justify-center gap-2 bg-primary text-primary-foreground font-bold px-4 py-3 rounded-xl">
              {loading ? 'Entrando...' : 'Entrar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EntrarPage;
