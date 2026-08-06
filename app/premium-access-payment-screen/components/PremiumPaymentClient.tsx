'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  CheckCircle2, X, Clock, ChevronDown, ChevronUp, Shield, Zap,
  BookOpen, BarChart3, MessageSquare, Unlock, Star, ArrowLeft,
  ArrowRight, AlertCircle, Copy, Check, User, CreditCard, Smartphone, Send,
  Sparkles, Info
} from 'lucide-react';
import AppLogo from '@/components/ui/AppLogo';
import ThemeToggle from '@/components/ThemeToggle';
import PremiumBadge from '@/components/premium/PremiumBadge';
import { toast } from 'sonner';
import PaymentMethods from './PaymentMethods';
import ActivationForm from './ActivationForm';
import ActivationSuccess from './ActivationSuccess';
import {
  PREMIUM_PRICE,
  isPremiumActive,
  generatePaymentReference,
  generateWhatsAppMessage,
  openWhatsApp,
  savePendingActivation,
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
  { text: 'Assistente IA para dúvidas sobre o conteúdo', included: true },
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
      'Se fizer pagamento por Multicaixa Express, Unitel Money ou PayPal África, o valor cai na hora e enviamos o código de activação em minutos. Se for transferência bancária entre bancos diferentes (ex: BAI → BCI), pode demorar até 24h para o dinheiro reflectir na conta. Transferências no mesmo banco são instantâneas.',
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
    pergunta: 'Como funciona o código de activação?',
    resposta:
      'Após confirmarmos o pagamento, enviamos um código único (formato ACT-XXXXX) para o seu WhatsApp. Você insere esse código no site para activar o Premium. O código é válido por 24 horas e só pode ser usado num dispositivo de cada vez.',
  },
];

type Step = 'plans' | 'form' | 'payment' | 'activation';

// ─── AlreadyPremiumView ─────────────────────────────────────────

function AlreadyPremiumView({ onGoToReader }: { onGoToReader: () => void }) {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <div className="max-w-md text-center">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-5">
          <CheckCircle2 size={36} className="text-green-600" />
        </div>
        <h2 className="text-2xl font-800 text-foreground mb-2">
          Já és Premium! 🎉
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
      <header className="sticky top-0 z-30 bg-card border-b border-border shadow-card">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-8 h-14 flex items-center justify-between">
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
      <main className="max-w-screen-xl mx-auto px-4 sm:px-8 xl:px-12 py-8 sm:py-12">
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

      <div className="bg-primary rounded-[8px] p-6 shadow-card-hover relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />
        <div className="relative">
          <div className="flex items-center justify-between mb-5">
            <div>
              <div className="flex items-center gap-1.5 mb-1">
                <p className="text-xs font-700 text-white/80 uppercase tracking-widest">Plano Premium</p>
              </div>
              <div className="flex items-end gap-1">
                <span className="text-3xl font-800 text-white">{PREMIUM_PRICE}</span>
              </div>
              <p className="text-xs text-white/70 mt-1">Acesso completo durante o concurso</p>
            </div>
            <div className="bg-yellow-400 text-yellow-900 text-xs font-700 px-2.5 py-1 rounded-full">RECOMENDADO</div>
          </div>
          <ul className="space-y-2.5 mb-6">
            {premiumPlanFeatures.map((f, i) => (
              <li key={`prem-feat-${i}`} className="flex items-start gap-2.5">
                <CheckCircle2 size={15} className="text-white flex-shrink-0 mt-0.5" />
                <span className="text-sm text-white/90">{f.text}</span>
              </li>
            ))}
          </ul>
          <button
            onClick={onGetPremium}
            className="w-full py-3 rounded-xl bg-white text-primary text-sm font-700 hover:bg-white/95 transition-colors active:scale-95 flex items-center justify-center gap-2"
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
  initialAlreadyPremium?: boolean;
}

export default function PremiumPaymentClient({ initialAlreadyPremium = false }: PremiumPaymentClientProps) {
  const router = useRouter();
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<string | null>(null);
  const [step, setStep] = useState<Step>('plans');
  const [alreadyPremium, setAlreadyPremium] = useState(initialAlreadyPremium);

  const [name, setName] = useState('');
  const [bi, setBi] = useState('');
  const [phone, setPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | null>(null);
  const [reference, setReference] = useState('');
  const [sendingWhatsApp, setSendingWhatsApp] = useState(false);
  const [activated, setActivated] = useState(false);

  useEffect(() => {
    if (initialAlreadyPremium || isPremiumActive()) {
      setAlreadyPremium(true);
    }
  }, [initialAlreadyPremium]);

  function handleCopy(value: string, fieldId: string) {
    navigator.clipboard.writeText(value).then(() => {
      setCopiedField(fieldId);
      toast.success('Copiado para a área de transferência!');
      setTimeout(() => setCopiedField(null), 2000);
    });
  }

  function handleStartPayment() {
    if (!name.trim() || !bi.trim() || !phone.trim()) {
      toast.error('Preencha todos os campos do formulário.');
      return;
    }
    if (!paymentMethod) {
      toast.error('Seleccione um método de pagamento.');
      return;
    }
    const ref = generatePaymentReference(phone);
    setReference(ref);
    savePendingActivation({
      name: name.trim(),
      bi: bi.trim().toUpperCase(),
      phone: phone.trim(),
      method: paymentMethod,
    });
    setStep('payment');
  }

  function handleSendWhatsApp() {
    if (!paymentMethod) return;
    const methodNames: Record<PaymentMethod, string> = {
      express: 'Multicaixa Express',
      bci: 'BCI — Transferência Bancária',
      bai: 'BAI — Transferência Bancária',
      unitel: 'Unitel Money',
      paypal: 'PayPal África',
    };
    setSendingWhatsApp(true);
    const message = generateWhatsAppMessage({
      reference,
      name: name.trim(),
      bi: bi.trim().toUpperCase(),
      phone: phone.trim(),
      method: paymentMethod,
      methodName: methodNames[paymentMethod],
    });
    openWhatsApp(message);
    setSendingWhatsApp(false);
    setStep('activation');
  }

  function handleActivated() {
    setActivated(true);
    toast.success('Premium activado com sucesso!');
  }

  if (alreadyPremium) {
    return <AlreadyPremiumView onGoToReader={() => router.push('/smart-reader-interface')} />;
  }

  if (activated) {
    return (
      <PageLayout>
        <ActivationSuccess />
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-2 bg-primary/10 text-primary text-xs font-600 px-3 py-1.5 rounded-full mb-4 border border-primary/20">
          <Zap size={12} />
          Acesso completo durante o concurso
        </div>
        <h1 className="text-hero-xl font-800 text-foreground mb-3">Invista na sua aprovação</h1>
        <p className="text-muted-foreground text-base max-w-xl mx-auto leading-relaxed">
          Desbloqueie todos os capítulos, simulados, assistente IA e ferramentas avançadas
          de aprendizagem para o concurso que escolheu.
        </p>
      </div>

      <div className="flex items-center justify-center gap-2 mb-8">
        {(['plans', 'form', 'payment', 'activation'] as Step[]).map((s, i) => {
          const stepIndex = ['plans', 'form', 'payment', 'activation'].indexOf(step);
          const isCompleted = i < stepIndex;
          const isCurrent = i === stepIndex;
          const labels = ['Planos', 'Dados', 'Pagamento', 'Activação'];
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
          <PlanComparison onGetPremium={() => setStep('form')} />
          <StatsBanner />
          <FAQSection openFaq={openFaq} setOpenFaq={setOpenFaq} faqItems={faqItems} />
        </>
      )}

      {step === 'form' && (
        <div className="max-w-2xl mx-auto">
          <div className="bg-card border border-border rounded-[8px] p-6 sm:p-8 shadow-card">
            <h2 className="text-xl font-700 text-foreground mb-1">Os seus dados</h2>
            <p className="text-sm text-muted-foreground mb-6">
              Preencha os seus dados para gerar a referência de pagamento.
            </p>

            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-xs font-600 text-muted-foreground mb-1.5">Nome completo</label>
                <div className="relative">
                  <User size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ex: António Teca"
                    className="w-full pl-9 pr-4 py-3 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-600 text-muted-foreground mb-1.5">Número do BI</label>
                <div className="relative">
                  <CreditCard size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="text"
                    value={bi}
                    onChange={(e) => setBi(e.target.value.toUpperCase())}
                    placeholder="Ex: 000123456LA040"
                    className="w-full pl-9 pr-4 py-3 rounded-xl border border-border bg-background text-foreground text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-600 text-muted-foreground mb-1.5">Número de telefone</label>
                <div className="relative">
                  <Smartphone size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                    placeholder="Ex: 932359808"
                    className="w-full pl-9 pr-4 py-3 rounded-xl border border-border bg-background text-foreground text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-1">O código de activação será enviado para este número via WhatsApp</p>
              </div>
            </div>

            <h3 className="font-700 text-foreground mb-3">Seleccione o método de pagamento</h3>
            <PaymentMethods
              selected={paymentMethod}
              onSelect={setPaymentMethod}
              copiedField={copiedField}
              onCopy={handleCopy}
            />

            <div className="mt-6 flex items-start gap-2 p-3 bg-amber-50 border border-amber-200 rounded-xl">
              <AlertCircle size={15} className="text-amber-600 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-amber-700 leading-relaxed">
                Após o pagamento, guarde o comprovativo. Vai precisar dele para enviar no WhatsApp.
                Pagamentos por Multicaixa Express, Unitel Money ou PayPal são instantâneos.
                Transferências entre bancos diferentes podem demorar até 24h.
              </p>
            </div>

            <button
              onClick={handleStartPayment}
              className="mt-6 w-full py-3.5 rounded-xl bg-primary text-primary-foreground text-sm font-700 hover:opacity-90 transition-opacity active:scale-95 flex items-center justify-center gap-2"
            >
              <ArrowRight size={16} />
              Continuar para o Pagamento
            </button>
          </div>
        </div>
      )}

      {step === 'payment' && (
        <div className="max-w-lg mx-auto">
          <div className="bg-card border border-border rounded-[8px] p-6 sm:p-8 shadow-card">
            <h2 className="text-xl font-700 text-foreground mb-1">Efectue o pagamento</h2>
            <p className="text-sm text-muted-foreground mb-6">
              Transfira <strong className="text-foreground">{PREMIUM_PRICE}</strong> usando a referência abaixo.
            </p>

            <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 mb-6">
              <p className="text-xs text-muted-foreground mb-1">Sua referência de pagamento</p>
              <div className="flex items-center justify-between">
                <p className="text-xl font-800 text-primary font-mono tracking-wider">{reference}</p>
                <button
                  onClick={() => handleCopy(reference, 'ref')}
                  className={`p-2 rounded-lg transition-all ${copiedField === 'ref' ? 'bg-green-100 text-green-600' : 'hover:bg-border text-muted-foreground'}`}
                >
                  {copiedField === 'ref' ? <Check size={16} /> : <Copy size={16} />}
                </button>
              </div>
              <p className="text-xs text-muted-foreground mt-1">Use esta referência na descrição do pagamento</p>
            </div>

            <div className="space-y-3 mb-6">
              <p className="text-xs font-600 text-muted-foreground uppercase tracking-wider">Dados bancários</p>
              <PaymentMethods
                selected={paymentMethod}
                onSelect={() => { }}
                copiedField={copiedField}
                onCopy={handleCopy}
              />
            </div>

            <div className="flex items-start gap-2 p-3 bg-blue-50 border border-blue-200 rounded-xl mb-6">
              <Info size={15} className="text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="text-xs text-blue-700 leading-relaxed">
                <p className="font-600 mb-1">⏱ Tempo de confirmação:</p>
                <ul className="list-disc list-inside space-y-0.5">
                  <li><strong>Multicaixa Express / Unitel / PayPal:</strong> instantâneo — código em minutos</li>
                  <li><strong>Mesmo banco (BCI→BCI ou BAI→BAI):</strong> instantâneo</li>
                  <li><strong>Entre bancos diferentes (ex: BAI→BCI):</strong> até 24h</li>
                </ul>
              </div>
            </div>

            <button
              onClick={handleSendWhatsApp}
              disabled={sendingWhatsApp}
              className="w-full py-3.5 rounded-xl bg-green-600 text-white text-sm font-700 hover:bg-green-700 transition-colors active:scale-95 disabled:opacity-70 flex items-center justify-center gap-2"
            >
              {sendingWhatsApp ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  A preparar...
                </>
              ) : (
                <>
                  <Send size={16} />
                  Já paguei — Enviar comprovativo via WhatsApp
                </>
              )}
            </button>

            <p className="text-xs text-muted-foreground text-center mt-3">
              Ao clicar, o WhatsApp abre com a mensagem pré-preenchida. Anexe o comprovativo e envie.
            </p>
          </div>
        </div>
      )}

      {step === 'activation' && (
        <div className="max-w-lg mx-auto space-y-6">
          <div className="bg-card border border-border rounded-[8px] p-6 sm:p-8 shadow-card">
            <h2 className="text-xl font-700 text-foreground mb-1">Aguardando confirmação</h2>
            <p className="text-sm text-muted-foreground mb-6">
              O seu comprovativo foi enviado. Após confirmarmos o pagamento, enviaremos o código de activação para o seu WhatsApp.
            </p>

            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6">
              <div className="flex items-start gap-2">
                <Clock size={16} className="text-amber-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-600 text-amber-800 mb-1">O que esperar:</p>
                  <ul className="text-xs text-amber-700 space-y-1">
                    <li>✅ Pagamento confirmado → código enviado no WhatsApp</li>
                    <li>⚡ Pagamentos instantâneos: código em minutos</li>
                    <li>⏳ Entre bancos: até 24h</li>
                    <li>📱 O código tem formato ACT-XXXXX e é válido por 24h</li>
                  </ul>
                </div>
              </div>
            </div>

            <p className="text-sm font-600 text-foreground mb-3 text-center">
              Já recebeu o código? Active aqui:
            </p>
            <ActivationForm onActivated={handleActivated} />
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
          © 2026 Preparação Inteligente · Luanda, Angola
        </p>
      </div>
    </PageLayout>
  );
}
