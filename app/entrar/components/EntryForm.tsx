'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { toast } from 'sonner';
import { CreditCard, Fingerprint, ShieldCheck, Smartphone, X } from 'lucide-react';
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
  const [pendingUser, setPendingUser] = useState<SessionUser | null>(null);
  const [showModal, setShowModal] = useState(false);

  function persistUser(user: SessionUser) {
    if (typeof window === 'undefined') return;
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }

  function routeForUser(user: SessionUser) {
    if (user.role === 'ADMIN') {
      router.push('/admin');
      return;
    }

    if (user.status === 'PENDING') {
      router.push('/aguardando-ativacao');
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

      if (data.user?.status === 'PENDING') {
        setPendingUser(data.user);
        setShowModal(true);
        return;
      }

      toast.success('Acesso confirmado.');
      routeForUser(data.user);
    } catch {
      toast.error('Erro de ligação. Tenta novamente.');
    } finally {
      setLoading(false);
    }
  }

  function closeModal() {
    setShowModal(false);
    if (pendingUser) router.push('/premium-access-payment-screen');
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
            Usa apenas o teu número de telefone e o BI. Na primeira entrada, a conta fica pendente até o administrador confirmar o pagamento externo.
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
            Pagamento fora da aplicação. O administrador confirma manualmente a activação.
          </p>
        </motion.div>
      </div>

      <AnimatePresence>
        {showModal && pendingUser && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4"
          >
            <motion.div
              initial={{ scale: 0.96, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.96, y: 12 }}
              className="w-full max-w-lg rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.24em] text-primary mb-2">Conta pendente</p>
                  <h2 className="text-2xl font-extrabold text-foreground">Ativação Premium necessária</h2>
                </div>
                <button
                  onClick={closeModal}
                  className="rounded-full p-2 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                  aria-label="Fechar modal"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="mt-5 space-y-4 text-sm leading-relaxed text-muted-foreground">
                <p>
                  Para utilizar a plataforma é necessário adquirir o acesso Premium. O pagamento não é feito dentro da aplicação.
                </p>
                <p>
                  Faça o pagamento directamente ao administrador por um meio externo, como transferência bancária, Multicaixa Express, dinheiro ou outro combinado.
                </p>
                <p>
                  Depois de confirmar o pagamento, o administrador altera a conta para Premium/Activa. Até lá, a conta fica com o estado Pendente e o acesso às funcionalidades permanece bloqueado.
                </p>
              </div>

              <div className="mt-6 rounded-2xl border border-amber-500/20 bg-amber-500/8 p-4 text-sm text-amber-800 dark:text-amber-200">
                <p className="font-bold">Estado actual: Pendente</p>
                <p className="mt-1">
                  Utilizador: {pendingUser.phone}{pendingUser.bi ? ` · BI ${pendingUser.bi}` : ''}
                </p>
              </div>

              <button
                onClick={closeModal}
                className="mt-6 inline-flex w-full items-center justify-center rounded-[8px] bg-primary px-4 py-3 text-sm font-extrabold text-primary-foreground hover:opacity-90 transition-opacity"
              >
                Entendi
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
