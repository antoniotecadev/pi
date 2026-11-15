'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft, BookOpen, Check, CheckCircle2, ChevronDown, Headphones,
  ListChecks, Loader2, MessageSquare, Minus, Timer, TrendingUp, UserRound, WifiOff,
} from 'lucide-react';
import { toast } from 'sonner';
import ThemeToggle from '@/components/ThemeToggle';
import PaymentMethods from './PaymentMethods';
import { PREMIUM_PRICE, generatePaymentReference, openWhatsApp } from '@/lib/premium';

interface Props {
  user: { username: string; phone: string } | null;
  alreadyPremium: boolean;
  totalQuestions: number;
}

const COMPARISON: { label: string; free: string | boolean; premium: string | boolean }[] = [
  { label: 'Matérias do MININT', free: 'Início de cada matéria', premium: 'Completas' },
  { label: 'Simulado com tempo por pergunta', free: 'Diagnóstico de 10', premium: 'Ilimitado (10 a 100)' },
  { label: 'Explicação de cada resposta', free: false, premium: true },
  { label: 'Modo Treino Livre', free: false, premium: true },
  { label: 'Sub-carreiras (PN, SIC, SME, SPCB, SP)', free: '1.º capítulo', premium: 'Completas' },
  { label: 'Estudo offline (sem gastar dados)', free: false, premium: 'Até 2 aparelhos' },
  { label: 'Histórico e evolução por matéria', free: false, premium: true },
];

const FAQ = [
  {
    q: 'Quanto tempo demora a activação?',
    a: 'A activação é feita pela equipa depois de confirmar o comprovativo enviado pelo WhatsApp. Assim que for activado, esta página actualiza-se sozinha e o Premium fica disponível em todos os teus aparelhos.',
  },
  {
    q: 'O pagamento é mensal?',
    a: `Não. É um pagamento único de ${PREMIUM_PRICE}, válido durante o ciclo do concurso.`,
  },
  {
    q: 'Posso usar em mais de um aparelho?',
    a: 'Sim. Entras com a tua conta em qualquer aparelho. O estudo offline (conteúdo guardado no aparelho) está disponível em até 2 aparelhos por conta.',
  },
  {
    q: 'O estudo offline gasta dados?',
    a: 'Só no descarregamento inicial do pacote (cerca de 110 KB para o MININT) e em renovações periódicas quando tens internet. Depois estudas e fazes simulados sem ligação.',
  },
  {
    q: 'Posso partilhar a minha conta?',
    a: 'Não. A conta é pessoal e protegida por PIN, e o conteúdo offline fica ligado ao aparelho.',
  },
];

function StepHeader({ n, title, done }: { n: number; title: string; done?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${done ? 'bg-emerald-600 text-white' : 'bg-primary text-primary-foreground'}`}>
        {done ? <Check size={14} /> : n}
      </span>
      <h2 className="text-base font-extrabold">{title}</h2>
    </div>
  );
}

function Cell({ value }: { value: string | boolean }) {
  if (value === true) return <Check size={16} className="mx-auto text-emerald-600" aria-label="Incluído" />;
  if (value === false) return <Minus size={16} className="mx-auto text-muted-foreground/50" aria-label="Não incluído" />;
  return <span>{value}</span>;
}

export default function PremiumPaymentClient({ user, alreadyPremium, totalQuestions }: Props) {
  const router = useRouter();
  const [isPremium, setIsPremium] = useState(alreadyPremium);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [attempts, setAttempts] = useState<number | null>(null);

  const reference = user ? generatePaymentReference(user.phone) : '';

  // Prova social apenas com números reais (o servidor devolve null se a amostra for pequena).
  useEffect(() => {
    fetch('/api/stats/exam')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => setAttempts(data?.attempts ?? null))
      .catch(() => {});
  }, []);

  // Depois de enviar o comprovativo, verifica periodicamente se já foi activado.
  useEffect(() => {
    if (!sent || isPremium) return;
    const timer = window.setInterval(async () => {
      try {
        const res = await fetch('/api/auth/me', { cache: 'no-store' });
        const data = await res.json();
        if (data?.user?.isPremium) {
          setIsPremium(true);
          toast.success('Premium activado!', { description: 'Já tens acesso a tudo.' });
        }
      } catch {
        // sem ligação: tenta na próxima volta
      }
    }, 20000);
    return () => window.clearInterval(timer);
  }, [sent, isPremium]);

  function handleCopy(value: string, fieldId: string) {
    navigator.clipboard.writeText(value).then(() => {
      setCopiedField(fieldId);
      toast.success('Copiado.');
      setTimeout(() => setCopiedField(null), 2000);
    });
  }

  function handleSendProof() {
    if (!user) return;
    openWhatsApp([
      '*PAGAMENTO PREMIUM — Preparação Inteligente*',
      '',
      `Utilizador: ${user.username}`,
      `Telefone: ${user.phone}`,
      `Referência: ${reference}`,
      `Plano: Premium (${PREMIUM_PRICE})`,
      '',
      'Segue em anexo o comprovativo de pagamento.',
    ].join('\n'));
    setSent(true);
  }

  if (isPremium) {
    return (
      <div className="min-h-dvh bg-background text-foreground flex flex-col items-center justify-center px-6 text-center">
        <CheckCircle2 size={44} className="text-emerald-600" />
        <h1 className="mt-4 text-2xl font-extrabold">O teu Premium está activo</h1>
        <p className="mt-2 text-sm text-muted-foreground max-w-sm">Já podes ler as matérias completas, fazer simulados ilimitados e descarregar o pacote offline.</p>
        <div className="mt-6 flex w-full max-w-sm flex-col gap-2">
          <button type="button" onClick={() => router.push('/simulado')} className="min-h-12 rounded-xl bg-primary text-primary-foreground text-sm font-extrabold">
            Fazer um simulado completo
          </button>
          <button type="button" onClick={() => router.push('/smart-reader-interface')} className="min-h-12 rounded-xl border border-border text-sm font-bold">
            Ler as matérias
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <header className="sticky top-0 z-30 bg-background/95 backdrop-blur border-b border-border">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
          <button type="button" onClick={() => router.back()} className="-ml-2 p-2 rounded-full text-muted-foreground hover:text-foreground" aria-label="Voltar">
            <ArrowLeft size={20} />
          </button>
          <span className="text-sm font-extrabold">Premium</span>
          <ThemeToggle />
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 pt-6 pb-16 space-y-6">
        {/* Proposta de valor */}
        <section className="text-center">
          <h1 className="text-2xl sm:text-3xl font-extrabold leading-tight">Tudo desbloqueado para o concurso do MININT</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Pagamento único de <strong className="text-foreground">{PREMIUM_PRICE}</strong>, válido durante o ciclo do concurso.
          </p>
          {attempts !== null && (
            <p className="mt-2 text-xs text-muted-foreground">{attempts} simulados e diagnósticos feitos na plataforma nos últimos 30 dias.</p>
          )}
        </section>

        <ul className="grid gap-2.5 sm:grid-cols-2">
          {[
            { icon: <BookOpen size={16} />, text: 'As 5 matérias obrigatórias completas, mais PN, SIC, SME, SPCB e SP' },
            { icon: <ListChecks size={16} />, text: `${totalQuestions} perguntas comentadas, com explicação e fonte legal` },
            { icon: <Timer size={16} />, text: 'Simulados ilimitados com tempo por pergunta e Treino Livre' },
            { icon: <TrendingUp size={16} />, text: 'Relatório por matéria: sabes exactamente onde estás a falhar' },
            { icon: <WifiOff size={16} />, text: 'Estudo offline: sem gastar dados móveis, em até 2 aparelhos' },
            { icon: <Headphones size={16} />, text: 'Leitura em voz alta, modo nocturno e marcadores' },
          ].map((item) => (
            <li key={item.text} className="flex gap-3 rounded-xl border border-border bg-card p-3 text-sm leading-snug">
              <span className="mt-0.5 shrink-0 text-primary">{item.icon}</span>
              {item.text}
            </li>
          ))}
        </ul>

        {/* Comparação Grátis vs Premium */}
        <section className="rounded-2xl border border-border bg-card overflow-hidden">
          <div className="grid grid-cols-[1.4fr_1fr_1fr] text-xs font-extrabold bg-muted/60">
            <span className="p-3">Funcionalidade</span>
            <span className="p-3 text-center">Grátis</span>
            <span className="p-3 text-center text-primary">Premium</span>
          </div>
          {COMPARISON.map((row) => (
            <div key={row.label} className="grid grid-cols-[1.4fr_1fr_1fr] border-t border-border text-xs items-center">
              <span className="p-3 font-semibold">{row.label}</span>
              <span className="p-3 text-center text-muted-foreground"><Cell value={row.free} /></span>
              <span className="p-3 text-center font-bold"><Cell value={row.premium} /></span>
            </div>
          ))}
        </section>

        {/* Passos */}
        <section className="rounded-2xl border-2 border-primary/30 bg-card p-5 space-y-6">
          <div className="space-y-3">
            <StepHeader n={1} title="A tua conta" done={Boolean(user)} />
            {user ? (
              <p className="flex items-center gap-2 rounded-lg bg-muted/60 px-3 py-2.5 text-sm">
                <UserRound size={15} className="text-primary" /> <strong>{user.username}</strong> · {user.phone}
              </p>
            ) : (
              <>
                <p className="text-sm text-muted-foreground">O Premium é activado na tua conta. Entra ou cria uma conta grátis primeiro (demora 1 minuto).</p>
                <Link href="/entrar?next=/premium-access-payment-screen" className="flex min-h-12 items-center justify-center rounded-xl bg-primary text-primary-foreground text-sm font-extrabold">
                  Entrar ou criar conta
                </Link>
              </>
            )}
          </div>

          <div className={`space-y-3 ${user ? '' : 'opacity-50 pointer-events-none'}`} aria-disabled={!user}>
            <StepHeader n={2} title={`Paga ${PREMIUM_PRICE}`} />
            {user && (
              <p className="text-sm">
                Na descrição da transferência indica a referência{' '}
                <button type="button" onClick={() => handleCopy(reference, 'ref')} className="font-mono font-bold text-primary underline underline-offset-2">
                  {reference}
                </button>
                {copiedField === 'ref' && <span className="ml-1 text-xs text-emerald-600">copiada</span>}
              </p>
            )}
            <PaymentMethods copiedField={copiedField} onCopy={handleCopy} />
          </div>

          <div className={`space-y-3 ${user ? '' : 'opacity-50 pointer-events-none'}`}>
            <StepHeader n={3} title="Envia o comprovativo" done={sent} />
            <p className="text-sm text-muted-foreground">A mensagem já vai preenchida com o teu utilizador e a referência. Só tens de anexar o comprovativo.</p>
            <button
              type="button"
              onClick={handleSendProof}
              disabled={!user}
              className="w-full min-h-12 rounded-xl bg-[#25D366] text-white text-sm font-extrabold flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <MessageSquare size={16} /> Enviar comprovativo pelo WhatsApp
            </button>
          </div>

          <div className="space-y-3">
            <StepHeader n={4} title="Activação" />
            {sent ? (
              <p className="flex items-center gap-2 rounded-lg bg-primary/5 px-3 py-2.5 text-sm">
                <Loader2 size={15} className="animate-spin text-primary" /> A aguardar confirmação. Esta página actualiza-se sozinha.
              </p>
            ) : (
              <p className="text-sm text-muted-foreground">Depois de a equipa confirmar o pagamento, o Premium fica activo na tua conta, em todos os aparelhos.</p>
            )}
          </div>
        </section>

        {/* Perguntas frequentes */}
        <section>
          <h2 className="text-base font-extrabold mb-3">Perguntas frequentes</h2>
          <div className="space-y-2">
            {FAQ.map((item, index) => (
              <div key={item.q} className="rounded-xl border border-border bg-card">
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === index ? null : index)}
                  className="w-full min-h-12 flex items-center justify-between gap-3 px-4 py-3 text-left text-sm font-bold"
                  aria-expanded={openFaq === index}
                >
                  {item.q}
                  <ChevronDown size={16} className={`shrink-0 transition-transform ${openFaq === index ? 'rotate-180' : ''}`} />
                </button>
                {openFaq === index && <p className="px-4 pb-4 text-sm text-muted-foreground leading-relaxed">{item.a}</p>}
              </div>
            ))}
          </div>
        </section>

        <p className="text-center text-xs text-muted-foreground">
          Suporte pelo WhatsApp: +244 932 359 808 ·{' '}
          <a href="/termos" className="text-primary underline underline-offset-2">Termos</a> ·{' '}
          <a href="/privacidade" className="text-primary underline underline-offset-2">Privacidade</a>
        </p>
      </main>
    </div>
  );
}
