'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, X, Copy, Check, Clock, ChevronDown, ChevronUp, Shield, Zap, BookOpen, BarChart3, MessageSquare, Unlock, Star, ArrowLeft, AlertCircle,  } from 'lucide-react';
import AppLogo from '@/components/ui/AppLogo';
import ThemeToggle from '@/components/ThemeToggle';
import { toast } from 'sonner';
import PaymentUploadZone from './PaymentUploadZone';

interface PlanFeature {
  text: string;
  included: boolean;
}

const freePlanFeatures: PlanFeature[] = [
  { text: 'Acesso aos 3 primeiros capítulos de cada disciplina', included: true },
  { text: 'Mini-quizzes básicos', included: true },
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
  { text: 'Suporte prioritário via chat', included: true },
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
      'Após o envio do comprovativo, a nossa equipa valida o pagamento em até 2 horas úteis (segunda a sexta, 08h–18h). Após validação, receberá uma confirmação por e-mail e o acesso é activado automaticamente.',
  },
  {
    id: 'faq-02',
    pergunta: 'Posso usar em vários dispositivos ao mesmo tempo?',
    resposta:
      'Sim. A sua conta Premium pode ser utilizada em até 3 dispositivos simultaneamente: smartphone, tablet e computador. O progresso é sincronizado automaticamente entre todos os dispositivos.',
  },
  {
    id: 'faq-03',
    pergunta: 'O acesso tem data de validade?',
    resposta:
      'O acesso Premium é válido por 12 meses a partir da data de activação. Pode renovar a qualquer momento. O conteúdo estudado e o seu progresso são sempre mantidos, mesmo após o fim da subscrição.',
  },
  {
    id: 'faq-04',
    pergunta: 'E se eu mudar de concurso durante o período de acesso?',
    resposta:
      'Com a conta Premium, tem acesso a todos os concursos disponíveis na plataforma durante o período de subscrição. Pode mudar ou adicionar concursos a qualquer momento sem custo adicional.',
  },
  {
    id: 'faq-05',
    pergunta: 'O que acontece se o meu concurso for cancelado ou adiado?',
    resposta:
      'Em caso de cancelamento oficial do concurso, entramos em contacto para oferecer a transferência do acesso para outro concurso de sua escolha ou o reembolso proporcional ao tempo não utilizado.',
  },
];

export default function PremiumPaymentClient() {
  const router = useRouter();
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<string | null>(null);
  const [uploadState, setUploadState] = useState<'idle' | 'uploading' | 'done'>('idle');
  const [selectedPlan, setSelectedPlan] = useState<'mensal' | 'anual'>('anual');

  function handleCopy(value: string, fieldId: string) {
    // Backend integration point: track copy events for analytics
    navigator.clipboard.writeText(value).then(() => {
      setCopiedField(fieldId);
      toast.success('Copiado para a área de transferência!');
      setTimeout(() => setCopiedField(null), 2000);
    });
  }

  function handleUploadComplete() {
    setUploadState('done');
    toast.success('Comprovativo enviado com sucesso! A equipa irá validar em breve.');
  }

  const price = selectedPlan === 'anual' ? '12.000 Kz' : '1.500 Kz';
  const priceNote = selectedPlan === 'anual' ? '= 1.000 Kz/mês — Poupa 33%' : 'por mês';

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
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
        {/* Hero */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary text-xs font-600 px-3 py-1.5 rounded-full mb-4 border border-primary/20">
            <Zap size={12} />
            Acesso ilimitado a todo o conteúdo
          </div>
          <h1 className="text-hero-xl font-800 text-foreground mb-3">
            Invista na sua aprovação
          </h1>
          <p className="text-muted-foreground text-base max-w-xl mx-auto leading-relaxed">
            Desbloqueie todos os capítulos, simulados, assistente IA e ferramentas avançadas
            de aprendizagem para o concurso que escolheu.
          </p>
        </div>

        {/* Plan toggle */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <button
            onClick={() => setSelectedPlan('mensal')}
            className={`px-5 py-2 rounded-full text-sm font-600 transition-all border ${
              selectedPlan === 'mensal' ?'bg-primary text-primary-foreground border-primary' :'bg-card text-muted-foreground border-border hover:border-primary'
            }`}
          >
            Mensal
          </button>
          <button
            onClick={() => setSelectedPlan('anual')}
            className={`px-5 py-2 rounded-full text-sm font-600 transition-all border flex items-center gap-1.5 ${
              selectedPlan === 'anual' ?'bg-primary text-primary-foreground border-primary' :'bg-card text-muted-foreground border-border hover:border-primary'
            }`}
          >
            Anual
            <span
              className={`text-xs px-1.5 py-0.5 rounded-full font-700 ${
                selectedPlan === 'anual' ?'bg-white/20 text-white' :'bg-green-100 text-green-700'
              }`}
            >
              -33%
            </span>
          </button>
        </div>

        {/* Plan comparison */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          {/* Free plan */}
          <div className="bg-card border border-border rounded-2xl p-6 shadow-card">
            <div className="mb-5">
              <p className="text-xs font-700 text-muted-foreground uppercase tracking-widest mb-1">
                Plano Gratuito
              </p>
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
                  <span
                    className={`text-sm ${
                      f.included ? 'text-foreground' : 'text-muted-foreground/60 line-through'
                    }`}
                  >
                    {f.text}
                  </span>
                </li>
              ))}
            </ul>

            <button
              disabled
              className="w-full py-3 rounded-xl border border-border text-sm font-600 text-muted-foreground cursor-not-allowed"
            >
              Plano actual
            </button>
          </div>

          {/* Premium plan */}
          <div className="bg-primary rounded-2xl p-6 shadow-card-hover relative overflow-hidden">
            {/* Background decoration */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />

            <div className="relative">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <div className="flex items-center gap-1.5 mb-1">
                    <Star size={13} className="text-yellow-300" />
                    <p className="text-xs font-700 text-white/80 uppercase tracking-widest">
                      Plano Premium
                    </p>
                  </div>
                  <div className="flex items-end gap-1">
                    <span className="text-3xl font-800 text-white">{price}</span>
                  </div>
                  <p className="text-xs text-white/70 mt-1">{priceNote}</p>
                </div>
                <div className="bg-yellow-400 text-yellow-900 text-xs font-700 px-2.5 py-1 rounded-full">
                  RECOMENDADO
                </div>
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
                onClick={() => {
                  document.getElementById('payment-section')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="w-full py-3 rounded-xl bg-white text-primary text-sm font-700 hover:bg-white/95 transition-colors active:scale-95 flex items-center justify-center gap-2"
              >
                <Unlock size={15} />
                Obter Acesso Premium
              </button>
            </div>
          </div>
        </div>

        {/* Stats banner */}
        <div className="bg-card border border-border rounded-2xl p-6 mb-12 shadow-card">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
            {[
              { value: '145.000+', label: 'Candidatos activos', icon: <BookOpen size={18} className="text-primary" /> },
              { value: '98,2%', label: 'Taxa de satisfação', icon: <Star size={18} className="text-yellow-500" /> },
              { value: '8 concursos', label: 'Disponíveis agora', icon: <BarChart3 size={18} className="text-green-500" /> },
              { value: '24/7', label: 'Suporte disponível', icon: <MessageSquare size={18} className="text-blue-500" /> },
            ].map((stat, i) => (
              <div key={`stat-${i}`} className="text-center">
                <div className="flex items-center justify-center mb-1">{stat.icon}</div>
                <p className="text-xl font-800 text-foreground tabular-nums">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Payment section */}
        <div id="payment-section" className="mb-12">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-700 text-foreground mb-2">Como efectuar o pagamento</h2>
            <p className="text-muted-foreground text-sm">
              Transfira o valor correspondente ao plano escolhido e envie o comprovativo abaixo.
            </p>
          </div>

          {uploadState === 'done' ? (
            <div className="max-w-lg mx-auto bg-green-50 border border-green-200 rounded-2xl p-8 text-center shadow-card animate-scale-in">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 size={28} className="text-green-600" />
              </div>
              <h3 className="text-lg font-700 text-green-800 mb-2">Comprovativo enviado!</h3>
              <p className="text-sm text-green-700 leading-relaxed mb-4">
                A nossa equipa está a validar o seu pagamento. Receberá uma confirmação por e-mail
                em até 2 horas úteis.
              </p>
              <div className="bg-white rounded-xl p-4 border border-green-200 text-left space-y-2 mb-6">
                <div className="flex items-center gap-2 text-sm text-green-700">
                  <Clock size={14} />
                  <span>Validação em até 2 horas úteis</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-green-700">
                  <Shield size={14} />
                  <span>Confirmação enviada por e-mail</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-green-700">
                  <Zap size={14} />
                  <span>Acesso activado automaticamente</span>
                </div>
              </div>
              <button
                onClick={() => router.push('/smart-reader-interface')}
                className="w-full py-3 rounded-xl bg-green-600 text-white text-sm font-600 hover:bg-green-700 transition-colors"
              >
                Continuar a estudar enquanto aguarda
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-4xl mx-auto">
              {/* Payment methods */}
              <div className="space-y-4">
                <h3 className="font-700 text-foreground">1. Efectue o pagamento</h3>

                {/* Amount */}
                <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">Valor a pagar</p>
                    <p className="text-2xl font-800 text-primary tabular-nums">{price}</p>
                    <p className="text-xs text-muted-foreground">{priceNote}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground">Plano</p>
                    <p className="font-700 text-foreground capitalize">{selectedPlan}</p>
                    <p className="text-xs text-primary font-600">Premium</p>
                  </div>
                </div>

                {/* Bank transfer */}
                <PaymentMethodCard
                  icon="🏦"
                  title="Transferência Bancária"
                  subtitle="BFA — Banco de Fomento Angola"
                  fields={[
                    { label: 'IBAN', value: 'AO06 0040 0000 0123 4567 1014 5', fieldId: 'iban' },
                    { label: 'Nome do Beneficiário', value: 'Preparação Inteligente, Lda.', fieldId: 'beneficiario' },
                  ]}
                  copiedField={copiedField}
                  onCopy={handleCopy}
                />

                {/* Multicaixa Express */}
                <PaymentMethodCard
                  icon="📱"
                  title="Multicaixa Express"
                  subtitle="Pagamento instantâneo via app"
                  fields={[
                    { label: 'Número de Telefone', value: '944 123 456', fieldId: 'multicaixa' },
                    { label: 'Nome do Titular', value: 'PreparaçãoInteligente', fieldId: 'titular-mx' },
                  ]}
                  copiedField={copiedField}
                  onCopy={handleCopy}
                />

                {/* Kwik */}
                <PaymentMethodCard
                  icon="⚡"
                  title="Kwik"
                  subtitle="Pagamento via Kwik Pay"
                  fields={[
                    { label: 'Chave Kwik', value: 'PREPINT-2024-PAY', fieldId: 'kwik' },
                    { label: 'Número de Conta Kwik', value: '923 456 789', fieldId: 'kwik-num' },
                  ]}
                  copiedField={copiedField}
                  onCopy={handleCopy}
                />

                <div className="flex items-start gap-2 p-3 bg-amber-50 border border-amber-200 rounded-xl">
                  <AlertCircle size={15} className="text-amber-600 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-amber-700 leading-relaxed">
                    Após o pagamento, guarde o comprovativo e envie-o no formulário ao lado.
                    Não envie pagamentos sem comprovativo — não será possível validar o seu acesso.
                  </p>
                </div>
              </div>

              {/* Upload section */}
              <div>
                <h3 className="font-700 text-foreground mb-4">2. Envie o comprovativo</h3>
                <PaymentUploadZone onUploadComplete={handleUploadComplete} />

                <div className="mt-4 space-y-2">
                  <p className="text-xs font-600 text-muted-foreground">Formatos aceites:</p>
                  <div className="flex flex-wrap gap-2">
                    {['JPG / JPEG', 'PNG', 'PDF', 'WebP'].map((fmt) => (
                      <span
                        key={`fmt-${fmt}`}
                        className="text-xs px-2 py-1 bg-muted rounded-lg text-muted-foreground border border-border"
                      >
                        {fmt}
                      </span>
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground">Tamanho máximo: 10 MB</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* FAQ */}
        <div className="max-w-2xl mx-auto mb-12">
          <h2 className="text-xl font-700 text-foreground mb-6 text-center">
            Perguntas Frequentes
          </h2>
          <div className="space-y-3">
            {faqItems.map((item) => (
              <div
                key={item.id}
                className="bg-card border border-border rounded-xl overflow-hidden shadow-card"
              >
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

        {/* Footer trust signals */}
        <div className="text-center border-t border-border pt-8">
          <div className="flex items-center justify-center gap-6 flex-wrap text-xs text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <Shield size={13} className="text-green-500" />
              <span>Pagamento seguro</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock size={13} className="text-blue-500" />
              <span>Activação em 2h úteis</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 size={13} className="text-primary" />
              <span>145.000+ candidatos activos</span>
            </div>
            <div className="flex items-center gap-1.5">
              <MessageSquare size={13} className="text-purple-500" />
              <span>Suporte via WhatsApp: 944 123 456</span>
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-4">
            © 2026 Preparação Inteligente, Lda. · Luanda, Angola ·{' '}
            <span className="underline cursor-pointer">Termos de Uso</span> ·{' '}
            <span className="underline cursor-pointer">Política de Privacidade</span>
          </p>
        </div>
      </main>
    </div>
  );
}

// ─── Payment Method Card ───────────────────────────────────────────────────

interface PaymentField {
  label: string;
  value: string;
  fieldId: string;
}

interface PaymentMethodCardProps {
  icon: string;
  title: string;
  subtitle: string;
  fields: PaymentField[];
  copiedField: string | null;
  onCopy: (value: string, fieldId: string) => void;
}

function PaymentMethodCard({
  icon,
  title,
  subtitle,
  fields,
  copiedField,
  onCopy,
}: PaymentMethodCardProps) {
  return (
    <div className="bg-card border border-border rounded-xl p-4 shadow-card">
      <div className="flex items-center gap-3 mb-3">
        <span className="text-2xl">{icon}</span>
        <div>
          <p className="font-700 text-foreground text-sm">{title}</p>
          <p className="text-xs text-muted-foreground">{subtitle}</p>
        </div>
      </div>
      <div className="space-y-2">
        {fields.map((field) => (
          <div key={field.fieldId} className="flex items-center justify-between bg-muted rounded-lg px-3 py-2.5">
            <div className="min-w-0">
              <p className="text-[10px] font-600 text-muted-foreground uppercase tracking-wider">
                {field.label}
              </p>
              <p className="text-sm font-600 text-foreground font-mono truncate">{field.value}</p>
            </div>
            <button
              onClick={() => onCopy(field.value, field.fieldId)}
              className={`ml-3 p-1.5 rounded-lg transition-all flex-shrink-0 ${
                copiedField === field.fieldId
                  ? 'bg-green-100 text-green-600 copy-btn-flash' :'hover:bg-border text-muted-foreground hover:text-foreground'
              }`}
              aria-label={`Copiar ${field.label}`}
            >
              {copiedField === field.fieldId ? <Check size={13} /> : <Copy size={13} />}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}