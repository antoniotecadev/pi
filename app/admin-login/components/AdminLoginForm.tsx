'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Fingerprint, Lock, ShieldCheck, Smartphone } from 'lucide-react';

export default function AdminLoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();

    if (!username.trim() || !phone.trim() || !password) {
      toast.error('Preenche o nome de utilizador, o telefone e a senha.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username,
          phone,
          password,
          consent: true,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || 'Não foi possível entrar.');
        return;
      }

      if (data.user?.role !== 'ADMIN') {
        toast.error('Este acesso não é de administrador.');
        return;
      }

      toast.success('Acesso de administrador confirmado.');
      router.push('/admin');
    } catch {
      toast.error('Erro de ligação. Tenta novamente.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleLogin} className="space-y-4">
      <div>
        <label className="block text-xs font-bold text-foreground mb-1.5">
          Nome de Utilizador
        </label>
        <div className="relative">
          <Fingerprint size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 20))}
            placeholder="admin"
            autoCapitalize="none"
            autoComplete="username"
            className="w-full pl-10 pr-3 py-3 bg-muted/40 border border-border rounded-[8px] text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold text-foreground mb-1.5">
          Número de Telefone
        </label>
        <div className="relative">
          <Smartphone size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/[^\d+]/g, ''))}
            placeholder="999999999"
            inputMode="tel"
            autoComplete="tel"
            className="w-full pl-10 pr-3 py-3 bg-muted/40 border border-border rounded-[8px] text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold text-foreground mb-1.5">
          Senha de Administrador
        </label>
        <div className="relative">
          <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••••••"
            autoComplete="current-password"
            className="w-full pl-10 pr-3 py-3 bg-muted/40 border border-border rounded-[8px] text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full flex items-center justify-center gap-2 bg-primary text-primary-foreground font-extrabold text-sm py-3 rounded-[8px] hover:opacity-90 transition-all shadow-md active:scale-[0.98] disabled:opacity-70"
      >
        {loading ? (
          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
        ) : (
          <ShieldCheck size={15} />
        )}
        <span>{loading ? 'A verificar...' : 'Entrar como administrador'}</span>
      </button>
    </form>
  );
}