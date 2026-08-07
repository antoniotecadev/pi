'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { CreditCard, Fingerprint, ShieldCheck, Smartphone } from 'lucide-react';
import ThemeToggle from '@/components/ThemeToggle';

const USER_KEY = 'preparacao_user';

type SessionUser = {
  id: string;
  phone: string;
  bi: string | null;
  name: string | null;
  status: string;
  accountType: string;
  isPremium: boolean;
  role: string;
};

function formatBi(raw: string): string {
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 14);
}

export default function EntryForm() {
  const router = useRouter();
  const [bi, setBi] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);

  function persistUser(user: SessionUser) {
    if (typeof window === 'undefined') return;
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }

  function routeForUser(user: SessionUser) {
    if (user.role === 'ADMIN') {
      router.push('/admin');
      return;
    }

    router.push('/student-hub');
  }

  useEffect(() => {
    (async () => {
      try {
        const cachedUser = typeof window !== 'undefined' ? localStorage.getItem(USER_KEY) : null;
        if (typeof navigator !== 'undefined' && !navigator.onLine) {
          if (cachedUser) {
            const parsed = JSON.parse(cachedUser) as SessionUser;
            routeForUser(parsed);
          }
          return;
        }

        const res = await fetch('/api/auth/me');
        if (!res.ok) return;
        const data = await res.json();
        if (data?.user) {
          persistUser(data.user);
          routeForUser(data.user);
        }
      } catch {
        // stay on login screen
      }
    })();
  }, [router]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();

    if (!bi.trim() || !phone.trim()) {
      toast.error('Preenche o número do BI e o telefone.');
      return;
    }

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      const cachedUser = typeof window !== 'undefined' ? localStorage.getItem(USER_KEY) : null;
      if (cachedUser) {
        try {
          const parsed = JSON.parse(cachedUser) as SessionUser;
          toast.info('Sem internet: a sessão local foi usada.');
          routeForUser(parsed);
          return;
        } catch {
          // ignore and fall through
        }
      }

      toast.error('Sem internet: o login requer ligação à internet.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bi: bi.replace(/\s/g, ''), phone }),
      });
      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || 'Não foi possível entrar.');
        return;
      }

      if (data.user) {
        persistUser(data.user);
      }

      toast.success('Acesso confirmado.');
      routeForUser(data.user);
    } catch {
      toast.error('Erro de ligação. Tenta novamente.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative z-10 max-w-md mx-auto px-4">
      <div className="bg-card border border-border rounded-3xl shadow-card overflow-hidden">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="p-6 sm:p-8"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="w-12 h-12 rounded-[8px] bg-primary/10 text-primary flex items-center justify-center">
              <Fingerprint size={22} />
            </div>
            <ThemeToggle className="flex" />
          </div>

          <h1 className="text-xl font-extrabold text-foreground mb-1">Entrar na tua conta</h1>
          <p className="text-xs text-muted-foreground mb-6 leading-relaxed">
            Usa o teu número de telefone e o BI para entrar. A conta gratuita fica disponível imediatamente; o Premium é activado depois da confirmação do pagamento.
          </p>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-foreground mb-1.5">
                Número do Bilhete de Identidade
              </label>
              <div className="relative">
                <CreditCard size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  value={bi}
                  onChange={(e) => setBi(formatBi(e.target.value))}
                  placeholder="000123456LA040"
                  inputMode="text"
                  autoCapitalize="characters"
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
                  placeholder="912345678"
                  inputMode="tel"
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
              <span>{loading ? 'A entrar...' : 'Entrar'}</span>
            </button>
          </form>

          <p className="text-[11px] text-muted-foreground mt-4 text-center leading-relaxed flex items-center justify-center gap-1">
            <Fingerprint size={11} />
            Pagamento fora da aplicação. O administrador confirma manualmente o acesso Premium.
          </p>
        </motion.div>
      </div>
    </div>
  );
}
