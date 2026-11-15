'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { CreditCard, Fingerprint, KeyRound, ShieldCheck, Smartphone } from 'lucide-react';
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
  const [pin, setPin] = useState('');
  const [pinConfirm, setPinConfirm] = useState('');
  const [mode, setMode] = useState<'login' | 'register'>('login');
  // Conta antiga sem PIN: o servidor pede para o criar no próximo login.
  const [pinSetup, setPinSetup] = useState(false);
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);

  const creatingPin = mode === 'register' || pinSetup;

  function switchMode(next: 'login' | 'register') {
    setMode(next);
    setPinSetup(false);
    setPin('');
    setPinConfirm('');
  }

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

    if (!/^\d{4,6}$/.test(pin)) {
      toast.error('O PIN deve ter entre 4 e 6 dígitos.');
      return;
    }

    if (creatingPin && pin !== pinConfirm) {
      toast.error('Os dois PINs não coincidem.');
      return;
    }

    if (mode === 'register' && !consent) {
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
        body: JSON.stringify({ mode, username, phone, pin, consent, setupPin: pinSetup }),
      });
      const data = await res.json();

      if (!res.ok) {
        if (data.needsPinSetup) {
          setPinSetup(true);
          setPinConfirm('');
          toast.info('A tua conta ainda não tem PIN. Confirma o PIN para o criar.');
          return;
        }
        if (data.needsRegister) {
          switchMode('register');
        } else if (data.needsLogin) {
          switchMode('login');
        }
        toast.error(data.error || 'Não foi possível entrar.');
        return;
      }

      if (data.pinCreated) {
        toast.success('PIN criado. Usa-o sempre que entrares.');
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

          <div role="tablist" className="grid grid-cols-2 gap-1 p-1 mb-5 bg-muted/60 rounded-[10px]">
            {(['login', 'register'] as const).map((value) => (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={mode === value}
                onClick={() => switchMode(value)}
                className={`min-h-11 rounded-[8px] text-sm font-bold transition-colors ${mode === value ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground'}`}
              >
                {value === 'login' ? 'Entrar' : 'Criar conta'}
              </button>
            ))}
          </div>

          <h1 className="text-xl font-extrabold text-foreground mb-1">
            {mode === 'register' ? 'Criar conta gratuita' : pinSetup ? 'Criar o teu PIN' : 'Entrar na tua conta'}
          </h1>
          <p className="text-xs text-muted-foreground mb-6 leading-relaxed">
            {mode === 'register'
              ? 'Escolhe um nome de utilizador e um PIN de 4 a 6 dígitos. A conta gratuita fica disponível imediatamente.'
              : pinSetup
                ? 'Por segurança, todas as contas passam a ter PIN. Escolhe um PIN de 4 a 6 dígitos e confirma-o.'
                : 'Usa o teu nome de utilizador, o telefone e o teu PIN.'}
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
                  className="w-full pl-10 pr-3 py-3 bg-muted/40 border border-border rounded-[8px] text-base text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all"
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
                  className="w-full pl-10 pr-3 py-3 bg-muted/40 border border-border rounded-[8px] text-base text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                />
              </div>
            </div>

            <div>
              <label htmlFor="pin" className="block text-xs font-bold text-foreground mb-1.5">
                PIN (4 a 6 dígitos)
              </label>
              <div className="relative">
                <KeyRound size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="pin"
                  type="password"
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="••••"
                  inputMode="numeric"
                  autoComplete={creatingPin ? 'new-password' : 'current-password'}
                  className="w-full pl-10 pr-3 py-3 bg-muted/40 border border-border rounded-[8px] text-base tracking-[0.3em] text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                />
              </div>
            </div>

            {creatingPin && (
              <div>
                <label htmlFor="pin-confirm" className="block text-xs font-bold text-foreground mb-1.5">
                  Confirmar PIN
                </label>
                <div className="relative">
                  <KeyRound size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input
                    id="pin-confirm"
                    type="password"
                    value={pinConfirm}
                    onChange={(e) => setPinConfirm(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="••••"
                    inputMode="numeric"
                    autoComplete="new-password"
                    className="w-full pl-10 pr-3 py-3 bg-muted/40 border border-border rounded-[8px] text-base tracking-[0.3em] text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                  />
                </div>
                <p className="mt-1.5 text-[11px] text-muted-foreground">Evita PINs óbvios como 1234 ou 0000. Não partilhes o teu PIN.</p>
              </div>
            )}

            {mode === 'register' && (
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
            )}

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
              <span>{loading ? 'A processar...' : mode === 'register' ? 'Criar conta' : pinSetup ? 'Criar PIN e entrar' : 'Entrar'}</span>
            </button>
          </form>

          {mode === 'login' && (
            <p className="text-[11px] text-muted-foreground mt-4 text-center leading-relaxed">
              Esqueceste o PIN? Contacta o suporte pelo WhatsApp para o repor.
            </p>
          )}

          <p className="text-[11px] text-muted-foreground mt-2 text-center leading-relaxed">
            Protecção de dados: o teu número de telefone é tratado nos termos da{' '}
            <a href="/privacidade" className="text-primary underline underline-offset-2 hover:opacity-80">Política de Privacidade</a>.
          </p>
        </motion.div>
      </div>
    </div>
  );
}
