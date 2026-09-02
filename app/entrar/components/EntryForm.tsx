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
  username: string;
  phone: string;
  name: string | null;
  status: string;
  accountType: string;
  isPremium: boolean;
  role: string;
};

function formatUsername(raw: string): string {
    return raw.toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 20);
  }

  function getNextPath(): string {
    if (typeof window === 'undefined') return '/student-hub';
    const next = new URLSearchParams(window.location.search).get('next');
    if (next && next.startsWith('/') && !next.startsWith('//') && !next.startsWith('/\\')) {
      return next;
    }
    return '/student-hub';
  }

export default function EntryForm() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [phone, setPhone] = useState('');
  const [consent, setConsent] = useState(false);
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

    router.push(getNextPath());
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

    if (!username.trim() || !phone.trim()) {
      toast.error('Preenche o nome de utilizador e o telefone.');
      return;
    }

    if (!consent) {
      toast.error('É necessário aceitares os Termos e a Política de Privacidade.');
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
        body: JSON.stringify({ username, phone, consent }),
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
            Usa o teu nome de utilizador e o número de telefone para entrar. A conta gratuita fica disponível imediatamente; o Premium é activado depois da confirmação do pagamento.
          </p>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-foreground mb-1.5">
                Nome de Utilizador
              </label>
              <div className="relative">
                <CreditCard size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  value={username}
                  onChange={(e) => setUsername(formatUsername(e.target.value))}
                  placeholder="ex: estudante_2026"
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
                  placeholder="912345678"
                  inputMode="tel"
                  className="w-full pl-10 pr-3 py-3 bg-muted/40 border border-border rounded-[8px] text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                />
              </div>
            </div>

            <label className="flex items-start gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-0.5 w-4 h-4 accent-primary shrink-0"
              />
              <span className="text-[11px] text-muted-foreground leading-relaxed">
                Li e aceito os{' '}
                <a href="/termos" target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-2 hover:opacity-80">Termos de Utilização</a>{' '}
                e a{' '}
                <a href="/privacidade" target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-2 hover:opacity-80">Política de Privacidade</a>,
                incluindo o tratamento do meu número de telefone nos termos da Lei n.º 22/11 (Lei de Protecção de Dados Pessoais de Angola).
              </span>
            </label>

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

          <p className="text-[11px] text-muted-foreground mt-2 text-center leading-relaxed">
            Protecção de dados: o teu número de telefone é tratado nos termos da{' '}
            <a href="/privacidade" className="text-primary underline underline-offset-2 hover:opacity-80">Política de Privacidade</a>.
          </p>
        </motion.div>
      </div>
    </div>
  );
}
