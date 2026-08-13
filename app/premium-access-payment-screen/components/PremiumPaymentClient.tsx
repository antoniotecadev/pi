'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  CheckCircle2, X, ChevronDown, ChevronUp, Shield, Zap,
  BookOpen, BarChart3, MessageSquare, Unlock, Star, ArrowLeft,
  AlertCircle, Check,
} from 'lucide-react';
import AppLogo from '@/components/ui/AppLogo';
import ThemeToggle from '@/components/ThemeToggle';
import PremiumBadge from '@/components/premium/PremiumBadge';
import { toast } from 'sonner';
import PaymentMethods from './PaymentMethods';
import {
  PREMIUM_PRICE,
  openWhatsApp,
  type PaymentMethod,
} from '@/lib/premium';

interface PlanFeature {
  text: string;
  included: boolean;
}

const freePlanFeatures: PlanFeature[] = [
  { text: 'Acesso ao 1º capítulo de cada disciplina', included: true },
  { text: 'Mini-quizzes básicos (2 perguntas por quiz)', included: true },
  { text: 'Acompanhamento de progresso limitado', included: true },
  { text: 'Modo de leitura básico', included: true },
  { text: 'Capítulos avançados e especializados', included: false },
  { text: 'Simulados completos cronometrados', included: false },
  { text: 'Assistente IA para dúvidas', included: false },
  { text: 'Relatórios detalhados de desempenho', included: false },
  { text: 'Revisão inteligente adaptativa', included: false },
  { text: 'Acesso offline (PWA)', included: false },
];

const premiumPlanFeatures: PlanFeature[] = [
  { text: 'Todos os capítulos de todas as disciplinas', included: true },
  { text: 'Simulados completos e cronometrados', included: true },
  { text: 'Leitor inteligente com destaques e explicações simplificadas', included: true },
  { text: 'Relatórios detalhados de desempenho', included: true },
  { text: 'Revisão inteligente adaptativa (Spaced Repetition)', included: true },
  { text: 'Todos os modos de leitura e acessibilidade', included: true },
  { text: 'Acesso offline via PWA', included: true },
  { text: 'Actualizações de conteúdo em tempo real', included: true },
  { text: 'Suporte prioritário via WhatsApp', included: true },
  { text: 'Acesso a todos os concursos da plataforma', included: true },
];

interface FaqItem {
  id: string;
  pergunta: string;
  resposta: string;
}

const faqItems: FaqItem[] = [
  {
    id: 'faq-01',
    pergunta: 'Quanto tempo demora a activação após o pagamento?',
    resposta:
      'Depois de efectuar o pagamento, envie o comprovativo pelo WhatsApp. O administrador irá verificar manualmente a transacção e activar a sua conta após a confirmação.',
  },
  {
    id: 'faq-02',
    pergunta: 'Posso usar em vários dispositivos ao mesmo tempo?',
    resposta:
      'Sim. O seu Premium funciona em até 2 dispositivos: 1 computador e 1 telemóvel. O progresso é sincronizado automaticamente entre ambos. Se precisar trocar de dispositivo, envie uma mensagem no WhatsApp para solicitar a re-activação.',
  },
  {
    id: 'faq-03',
    pergunta: 'O acesso tem data de validade?',
    resposta:
      'O acesso Premium é válido durante todo o ciclo do concurso público. Após o término do concurso, se houver um novo ciclo, o Premium será cobrado novamente. O seu progresso e conteúdo estudado são sempre preservados.',
  },
  {
    id: 'faq-04',
    pergunta: 'E se eu mudar de concurso durante o período de acesso?',
    resposta:
      'Com o Premium, tem acesso a todos os concursos disponíveis na plataforma. Pode mudar ou adicionar concursos a qualquer momento sem custo adicional.',
  },
  {
    id: 'faq-05',
    pergunta: 'Como envio o comprovativo?',
    resposta:
      'Depois de efectuar o pagamento, clique no botão para abrir o WhatsApp, anexe o comprovativo e envie a mensagem com os seus dados. O administrador tratará da activação da sua conta.',
  },
];

type Step = 'plans' | 'form';

// ─── AlreadyPremiumView ─────────────────────────────────────────

function AlreadyPremiumView({ onGoToReader }: { onGoToReader: () => void }) {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <div className="max-w-md text-center">
        <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-5">
          <CheckCircle2 size={36} className="text-emerald-600" />
        </div>
        <h2 className="text-2xl font-800 text-foreground mb-2">
          Já és Premium!
        </h2>
        <p className="text-muted-foreground mb-6">
          O seu acesso Premium já está activo. Aproveite todo o conteúdo exclusivo!
        </p>
        <button
          onClick={onGoToReader}
          className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 rounded-xl text-sm font-700 hover:opacity-90 transition-opacity"
        >
          <BookOpen size={16} />
          Ir para o Smart Reader
        </button>
      </div>
    </div>
  );
}

// ─── PageLayout ─────────────────────────────────────────────────

function PageLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 bg-card/95 backdrop-blur-md border-b border-border shadow-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft size={15} />
            <span className="hidden sm:inline">Voltar</span>
          </button>
          <div className="flex items-center gap-2">
            <AppLogo size={30} onClick={() => router.push('/')} />
            <span className="font-display text-base font-700 text-primary hidden sm:block">
              Preparação Inteligente
            </span>
            <PremiumBadge />
          </div>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Shield size={13} className="text-green-500" />
              <span className="hidden sm:inline">Pagamento seguro</span>
            </div>
          </div>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-4 sm:px-8 xl:px-12 py-6 sm:py-8">
        {children}
      </main>
    </div>
  );
}

// ─── PlanComparison ─────────────────────────────────────────────

function PlanComparison({ onGetPremium }: { onGetPremium: () => void }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
      <div className="bg-card border border-border rounded-[8px] p-6 shadow-card">
        <div className="mb-5">
          <p className="text-xs font-700 text-muted-foreground uppercase tracking-widest mb-1">Plano Gratuito</p>
          <div className="flex items-end gap-1">
            <span className="text-3xl font-800 text-foreground">0 Kz</span>
          </div>
          <p className="text-xs text-muted-foreground mt-1">Sem pagamento necessário</p>
        </div>
        <ul className="space-y-2.5 mb-6">
          {freePlanFeatures.map((f, i) => (
            <li key={`free-feat-${i}`} className="flex items-start gap-2.5">
              {f.included ? (
                <CheckCircle2 size={15} className="text-green-500 flex-shrink-0 mt-0.5" />
              ) : (
                <X size={15} className="text-muted-foreground/40 flex-shrink-0 mt-0.5" />
              )}
              <span className={`text-sm ${f.included ? 'text-foreground' : 'text-muted-foreground/60 line-through'}`}>
                {f.text}
              </span>
            </li>
          ))}
        </ul>
        <button disabled className="w-full py-3 rounded-xl border border-border text-sm font-600 text-muted-foreground cursor-not-allowed">
          Plano actual
        </button>
      </div>

      <div className="bg-card border-2 border-primary/30 rounded-[8px] p-6 shadow-card-hover relative overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-1 bg-primary" />
        <div className="relative">
          <div className="flex items-center justify-between mb-5">
            <div>
              <div className="flex items-center gap-1.5 mb-1">
                <p className="text-xs font-700 text-primary uppercase tracking-widest">Plano Premium</p>
              </div>
              <div className="flex items-end gap-1">
                <span className="text-3xl font-800 text-foreground">{PREMIUM_PRICE}</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">Acesso completo durante o concurso</p>
            </div>
            <div className="bg-primary/10 text-primary text-xs font-700 px-2.5 py-1 rounded-full">RECOMENDADO</div>
          </div>
          <ul className="space-y-2.5 mb-6">
            {premiumPlanFeatures.map((f, i) => (
              <li key={`prem-feat-${i}`} className="flex items-start gap-2.5">
                <CheckCircle2 size={15} className="text-primary flex-shrink-0 mt-0.5" />
                <span className="text-sm text-foreground">{f.text}</span>
              </li>
            ))}
          </ul>
          <button
            onClick={onGetPremium}
            className="w-full py-3 rounded-xl bg-primary text-primary-foreground text-sm font-700 hover:opacity-90 transition-colors active:scale-95 flex items-center justify-center gap-2"
          >
            <Unlock size={15} />
            Obter Acesso Premium
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── StatsBanner ────────────────────────────────────────────────

function StatsBanner() {
  return (
    <div className="bg-card border border-border rounded-[8px] p-6 mb-12 shadow-card">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
        {[
          { value: '145.000+', label: 'Candidatos activos', icon: <BookOpen size={18} className="text-primary" /> },
          { value: '98,2%', label: 'Taxa de satisfação', icon: <Star size={18} className="text-yellow-500" /> },
          { value: '8 concursos', label: 'Disponíveis agora', icon: <BarChart3 size={18} className="text-green-500" /> },
          { value: '24/7', label: 'Suporte via WhatsApp', icon: <MessageSquare size={18} className="text-blue-500" /> },
        ].map((stat, i) => (
          <div key={`stat-${i}`} className="text-center">
            <div className="flex items-center justify-center mb-1">{stat.icon}</div>
            <p className="text-xl font-800 text-foreground tabular-nums">{stat.value}</p>
            <p className="text-xs text-muted-foreground">{stat.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── FAQSection ─────────────────────────────────────────────────

function FAQSection({
  openFaq, setOpenFaq, faqItems: items,
}: {
  openFaq: string | null;
  setOpenFaq: (id: string | null) => void;
  faqItems: FaqItem[];
}) {
  return (
    <div className="max-w-2xl mx-auto mb-12">
      <h2 className="text-xl font-700 text-foreground mb-6 text-center">Perguntas Frequentes</h2>
      <div className="space-y-3">
        {items.map((item) => (
          <div key={item.id} className="bg-card border border-border rounded-xl overflow-hidden shadow-card">
            <button
              onClick={() => setOpenFaq(openFaq === item.id ? null : item.id)}
              className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-muted/50 transition-colors"
            >
              <span className="font-600 text-foreground text-sm pr-4">{item.pergunta}</span>
              {openFaq === item.id ? (
                <ChevronUp size={16} className="text-muted-foreground flex-shrink-0" />
              ) : (
                <ChevronDown size={16} className="text-muted-foreground flex-shrink-0" />
              )}
            </button>
            {openFaq === item.id && (
              <div className="px-5 pb-4 animate-fade-in">
                <p className="text-sm text-muted-foreground leading-relaxed">{item.resposta}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Main Component ─────────────────────────────────────────────

interface PremiumPaymentClientProps {
  initialAuthenticated?: boolean;
  initialAlreadyPremium?: boolean;
}

export default function PremiumPaymentClient({
  initialAuthenticated = false,
  initialAlreadyPremium = false,
}: PremiumPaymentClientProps) {
  const router = useRouter();
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<string | null>(null);
  const [step, setStep] = useState<Step>(initialAuthenticated ? 'form' : 'plans');
  const [alreadyPremium] = useState(initialAlreadyPremium);

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | null>(null);

  function handleCopy(value: string, fieldId: string) {
    navigator.clipboard.writeText(value).then(() => {
      setCopiedField(fieldId);
      toast.success('Copiado para a área de transferência!');
      setTimeout(() => setCopiedField(null), 2000);
    });
  }

  function handleStartPayment() {
    if (!paymentMethod) {
      toast.error('Seleccione um método de pagamento.');
      return;
    }
    const methodNames: Record<PaymentMethod, string> = {
      express: 'Multicaixa Express',
      bci: 'BCI — Transferência Bancária',
      bai: 'BAI — Transferência Bancária',
      unitel: 'Unitel Money',
      paypal: 'PayPal África',
    };
    const message = [
      '*PAGAMENTO PREMIUM — Preparação Inteligente*',
      '',
      `Plano: Premium (${PREMIUM_PRICE})`,
      `Método utilizado: ${methodNames[paymentMethod]}`,
      '',
      'Pagamento efectuado. Segue em anexo o comprovativo para validação manual.',
    ].join('\n');
    openWhatsApp(message);
    toast.success('WhatsApp aberto. Anexe e envie o comprovativo.');
  }

  if (alreadyPremium) {
    return <AlreadyPremiumView onGoToReader={() => router.push('/smart-reader-interface')} />;
  }

  return (
    <PageLayout>
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-2 bg-primary/10 text-primary text-xs font-700 px-3 py-1.5 rounded-full mb-4 border border-primary/20">
          <Zap size={12} />
          Acesso completo durante o concurso
        </div>
        <h1 className="text-hero-xl font-800 text-foreground mb-3">Prepare-se com acesso completo</h1>
        <p className="text-muted-foreground text-base max-w-xl mx-auto leading-relaxed">
          Tenha acesso a todos os capítulos, simulados, leitor inteligente e ferramentas de aprendizagem
          para o concurso que escolheu.
        </p>
      </div>

      <div className="flex items-center justify-center gap-2 mb-8 px-2">
        {(['plans', 'form'] as Step[]).map((s, i) => {
          const stepIndex = ['plans', 'form'].indexOf(step);
          const isCompleted = i < stepIndex;
          const isCurrent = i === stepIndex;
          const labels = ['Planos', 'Pagamento'];
          return (
            <React.Fragment key={s}>
              {i > 0 && <div className={`h-px w-8 sm:w-12 ${isCompleted ? 'bg-primary' : 'bg-border'}`} />}
              <div className={`flex items-center gap-1.5 text-xs font-600 ${isCompleted ? 'text-primary' : isCurrent ? 'text-foreground' : 'text-muted-foreground'}`}>
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-700 ${isCompleted ? 'bg-primary text-primary-foreground' : isCurrent ? 'bg-primary/10 text-primary border border-primary/30' : 'bg-muted text-muted-foreground'}`}>
                  {isCompleted ? <Check size={10} /> : i + 1}
                </div>
                <span className="hidden sm:inline">{labels[i]}</span>
              </div>
            </React.Fragment>
          );
        })}
      </div>

      {step === 'plans' && (
        <>
          <PlanComparison
            onGetPremium={() => {
              if (!initialAuthenticated) {
                router.push('/entrar?next=/premium-access-payment-screen');
                return;
              }
              setStep('form');
            }}
          />
          {!initialAuthenticated && (
            <div className="max-w-xl mx-auto text-center text-sm text-muted-foreground">
              Para efectuar a subscrição, entre primeiro na sua conta ou crie uma nova conta.
            </div>
          )}
          {initialAuthenticated && (
            <>
              <StatsBanner />
              <FAQSection openFaq={openFaq} setOpenFaq={setOpenFaq} faqItems={faqItems} />
            </>
          )}
        </>
      )}

      {step === 'form' && (
        <div className="max-w-2xl mx-auto">
          <div className="bg-card border border-border rounded-3xl p-6 sm:p-8 shadow-card">
            <div className="flex items-start justify-between gap-4 mb-6">
              <div>
                <span className="text-[10px] font-800 uppercase tracking-[0.16em] text-primary">Etapa 2 de 2</span>
                <h2 className="text-2xl font-800 text-foreground mt-1">Dados de pagamento</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Escolha um método e utilize os dados de transferência abaixo.
                </p>
              </div>
              <div className="shrink-0 rounded-2xl bg-primary/10 border border-primary/20 px-3 py-2 text-right">
                <p className="text-[10px] font-700 uppercase tracking-wider text-muted-foreground">Premium</p>
                <p className="text-lg font-800 text-primary">{PREMIUM_PRICE}</p>
              </div>
            </div>

            <div className="border-t border-border pt-6">
              <div className="mb-3">
                <h3 className="font-800 text-foreground">Como pretende pagar?</h3>
                <p className="text-xs text-muted-foreground mt-1">Escolha um método e use os dados abaixo para efectuar o pagamento.</p>
              </div>
              <PaymentMethods
                selected={paymentMethod}
                onSelect={setPaymentMethod}
                copiedField={copiedField}
                onCopy={handleCopy}
              />
            </div>

            <div className="mt-6 flex items-start gap-2.5 p-4 bg-amber-500/10 border border-amber-500/20 rounded-2xl">
              <AlertCircle size={15} className="text-amber-600 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-amber-800 leading-relaxed">
                A plataforma não processa pagamentos. Depois de pagar pelos dados acima, guarde o comprovativo e envie-o pelo WhatsApp. O administrador validará manualmente a sua subscrição em pouco tempo.
              </p>
            </div>

            <button
              onClick={handleStartPayment}
              className="mt-6 w-full py-3.5 rounded-xl bg-primary text-primary-foreground text-sm font-700 hover:opacity-90 transition-opacity active:scale-95 flex items-center justify-center gap-2"
            >
              <MessageSquare size={16} />
              Abrir WhatsApp e enviar comprovativo
            </button>
          </div>
        </div>
      )}

      <div className="text-center border-t border-border pt-8 mt-12">
        <div className="flex items-center justify-center gap-6 flex-wrap text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <Shield size={13} className="text-green-500" />
            <span>Pagamento seguro</span>
          </div>
          <div className="flex items-center gap-1.5">
            <MessageSquare size={13} className="text-purple-500" />
            <span>Suporte via WhatsApp: +244 932 359 808</span>
          </div>
        </div>
        <p className="text-xs text-muted-foreground mt-4">
          © 2026 Preparação Inteligente · Luanda, Angola ·{' '}
          <a href="/termos" target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-2">Termos</a>{' '}
          ·{' '}
          <a href="/privacidade" target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-2">Privacidade</a>
        </p>
      </div>
    </PageLayout>
  );
}
