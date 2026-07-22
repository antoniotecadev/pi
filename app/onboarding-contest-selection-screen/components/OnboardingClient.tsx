'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, ChevronRight, ArrowLeft, CheckCircle2, Users, BookOpen, Star, Zap } from 'lucide-react';
import AppLogo from '@/components/ui/AppLogo';
import ThemeToggle from '@/components/ThemeToggle';

interface Concurso {
  id: string;
  sigla: string;
  nome: string;
  ministerio: string;
  candidatos: string;
  disciplinas: number;
  color: string;
  bgLight: string;
  borderColor: string;
  textColor: string;
  icon: string;
  areas: Area[];
  destaque?: boolean;
}

interface Area {
  id: string;
  nome: string;
  vagas?: number;
  nivel?: string;
}

const concursos: Concurso[] = [
  {
    id: 'minint',
    sigla: 'MININT',
    nome: 'Ministério do Interior',
    ministerio: 'Forças de Segurança',
    candidatos: '48.200',
    disciplinas: 12,
    color: '#B91C1C',
    bgLight: '#FEF2F2',
    borderColor: '#FECACA',
    textColor: '#7F1D1D',
    icon: '🛡️',
    destaque: true,
    areas: [
      { id: 'pna', nome: 'Polícia Nacional de Angola (PNA)', vagas: 1200 },
      { id: 'sic', nome: 'Serviço de Investigação Criminal (SIC)', vagas: 380 },
      { id: 'sme', nome: 'Serviço de Migração e Estrangeiros (SME)', vagas: 240 },
      { id: 'spcb', nome: 'Serviço de Protecção Civil e Bombeiros (SPCB)', vagas: 310 },
      { id: 'spe', nome: 'Serviço Penitenciário (SPE)', vagas: 180 },
    ],
  },
  {
    id: 'minsa',
    sigla: 'MINSA',
    nome: 'Ministério da Saúde',
    ministerio: 'Saúde Pública',
    candidatos: '31.500',
    disciplinas: 9,
    color: '#15803D',
    bgLight: '#F0FDF4',
    borderColor: '#BBF7D0',
    textColor: '#14532D',
    icon: '🏥',
    areas: [
      { id: 'medico', nome: 'Médico Geral', nivel: 'Superior' },
      { id: 'enfermeiro', nome: 'Enfermeiro', nivel: 'Médio/Superior' },
      { id: 'farmaceutico', nome: 'Farmacêutico', nivel: 'Superior' },
      { id: 'laboratorista', nome: 'Laboratorista Clínico', nivel: 'Médio' },
      { id: 'admin-saude', nome: 'Técnico de Administração Hospitalar', nivel: 'Superior' },
    ],
  },
  {
    id: 'med',
    sigla: 'MED',
    nome: 'Ministério da Educação',
    ministerio: 'Educação Nacional',
    candidatos: '62.800',
    disciplinas: 14,
    color: '#1D4ED8',
    bgLight: '#EFF6FF',
    borderColor: '#BFDBFE',
    textColor: '#1E3A8A',
    icon: '📚',
    destaque: true,
    areas: [
      { id: 'primario', nome: 'Ensino Primário (1ª a 6ª Classe)', vagas: 3200 },
      { id: 'sec-1', nome: 'Ensino Secundário I Ciclo (7ª a 9ª)', vagas: 1800 },
      { id: 'sec-2', nome: 'Ensino Secundário II Ciclo (10ª a 12ª)', vagas: 1400 },
      { id: 'matematica', nome: 'Professor de Matemática', vagas: 620 },
      { id: 'portugues', nome: 'Professor de Língua Portuguesa', vagas: 580 },
      { id: 'ciencias', nome: 'Professor de Ciências Naturais', vagas: 390 },
    ],
  },
  {
    id: 'agt',
    sigla: 'AGT',
    nome: 'Autoridade Geral Tributária',
    ministerio: 'Finanças Públicas',
    candidatos: '19.400',
    disciplinas: 8,
    color: '#B45309',
    bgLight: '#FFFBEB',
    borderColor: '#FDE68A',
    textColor: '#78350F',
    icon: '💼',
    areas: [
      { id: 'inspector', nome: 'Inspector Tributário', nivel: 'Superior' },
      { id: 'auditor', nome: 'Auditor Fiscal', nivel: 'Superior' },
      { id: 'tecnico-agt', nome: 'Técnico de Tributação', nivel: 'Médio' },
      { id: 'aduaneiro', nome: 'Técnico Aduaneiro', nivel: 'Médio/Superior' },
    ],
  },
  {
    id: 'inss',
    sigla: 'INSS',
    nome: 'Instituto Nacional de Segurança Social',
    ministerio: 'Segurança Social',
    candidatos: '14.200',
    disciplinas: 7,
    color: '#6D28D9',
    bgLight: '#F5F3FF',
    borderColor: '#DDD6FE',
    textColor: '#4C1D95',
    icon: '🏛️',
    areas: [
      { id: 'tecnico-ss', nome: 'Técnico de Segurança Social', nivel: 'Superior' },
      { id: 'inspector-ss', nome: 'Inspector de Segurança Social', nivel: 'Superior' },
      { id: 'admin-ss', nome: 'Técnico Administrativo', nivel: 'Médio' },
    ],
  },
  {
    id: 'bna',
    sigla: 'BNA',
    nome: 'Banco Nacional de Angola',
    ministerio: 'Banca e Finanças',
    candidatos: '11.800',
    disciplinas: 10,
    color: '#0E7490',
    bgLight: '#ECFEFF',
    borderColor: '#A5F3FC',
    textColor: '#164E63',
    icon: '🏦',
    areas: [
      { id: 'economista', nome: 'Economista / Analista Financeiro', nivel: 'Superior' },
      { id: 'informatico', nome: 'Técnico de Informática', nivel: 'Superior' },
      { id: 'juridico', nome: 'Técnico Jurídico', nivel: 'Superior' },
    ],
  },
  {
    id: 'tribunal',
    sigla: 'Tribunal',
    nome: 'Tribunal Supremo',
    ministerio: 'Poder Judicial',
    candidatos: '8.600',
    disciplinas: 11,
    color: '#1B3A6B',
    bgLight: '#EFF6FF',
    borderColor: '#BFDBFE',
    textColor: '#1B3A6B',
    icon: '⚖️',
    areas: [
      { id: 'magistrado', nome: 'Magistrado Judicial', nivel: 'Superior' },
      { id: 'escrivao', nome: 'Escrivão de Direito', nivel: 'Médio/Superior' },
      { id: 'oficial-just', nome: 'Oficial de Justiça', nivel: 'Médio' },
    ],
  },
  {
    id: 'inefop',
    sigla: 'INEFOP',
    nome: 'Instituto Nacional de Emprego e Formação Profissional',
    ministerio: 'Trabalho e Emprego',
    candidatos: '7.300',
    disciplinas: 6,
    color: '#065F46',
    bgLight: '#ECFDF5',
    borderColor: '#A7F3D0',
    textColor: '#064E3B',
    icon: '🎓',
    areas: [
      { id: 'formador', nome: 'Formador Profissional', nivel: 'Superior' },
      { id: 'orientador', nome: 'Orientador de Emprego', nivel: 'Superior' },
      { id: 'tecnico-fp', nome: 'Técnico de Formação Profissional', nivel: 'Médio' },
    ],
  },
];

const STEPS = ['Escolher Concurso', 'Escolher Área', 'Confirmar'];

export default function OnboardingClient() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Concurso | null>(null);
  const [selectedArea, setSelectedArea] = useState<Area | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const filtered = concursos.filter(
    (c) =>
      c.sigla.toLowerCase().includes(search.toLowerCase()) ||
      c.nome.toLowerCase().includes(search.toLowerCase()) ||
      c.ministerio.toLowerCase().includes(search.toLowerCase())
  );

  function handleSelectConcurso(c: Concurso) {
    setSelected(c);
    setSelectedArea(null);
    setStep(1);
  }

  function handleSelectArea(a: Area) {
    setSelectedArea(a);
    setStep(2);
  }

  function handleBack() {
    if (step === 1) {
      setStep(0);
      setSelected(null);
    } else if (step === 2) {
      setStep(1);
      setSelectedArea(null);
    }
  }

  function handleStart() {
    setIsLoading(true);
    setTimeout(() => {
      router.push('/smart-reader-interface');
    }, 1200);
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Top bar */}
      <header className="sticky top-0 z-30 bg-card border-b border-border px-4 sm:px-8 py-3 flex items-center justify-between shadow-card">
        <div className="flex items-center gap-2">
          <AppLogo size={36} />
          <span className="font-display text-xs sm:text-lg font-700 text-primary">
            Preparação Inteligente
          </span>
        </div>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <button
            onClick={() => router.push('/student-hub')}
            className="flex items-center gap-1.5 text-sm font-600 text-primary border border-primary/30 bg-primary/5 hover:bg-primary/10 px-3 py-1.5 rounded-lg transition-colors"
          >
            <BookOpen size={14} />
            <span className="hidden sm:inline">Meu Painel</span>
          </button>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Zap size={14} className="text-accent hidden sm:inline" />
            <span className="hidden sm:inline">Mais de 145.000 candidatos preparando-se</span>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-8 xl:px-12 py-8 sm:py-12">
        {/* Hero */}
        {step === 0 && (
          <div className="text-center mb-10 animate-fade-in">
            {/* Badge Superior */}
            <div className="inline-flex items-center gap-2 bg-secondary text-primary text-xs font-600 px-3 py-1.5 rounded-full mb-4 border border-border">
              <Star size={12} />
              <span>Plataforma #1 de preparação em Angola</span>
            </div>

            {/* Título - Convertido para usar bloco max-w em vez de <br /> para evitar bugs de SSR */}
            <h1 className="text-hero-xl font-800 text-foreground mb-3 max-w-2xl mx-auto balance">
              Para qual concurso está a preparar-se?
            </h1>

            {/* Div com supressão ativa para ignorar diferenças de renderização de ícones */}
            <div
              suppressHydrationWarning
              className="flex items-center justify-center gap-2 mb-3 text-sm text-muted-foreground"
            >
              <Zap size={14} className="text-accent" />
              <span>Mais de 145.000 candidatos preparando-se</span>
            </div>

            {/* Descrição */}
            <p className="text-muted-foreground text-base sm:text-lg max-w-xl mx-auto leading-relaxed">
              Selecione o seu concurso público para aceder ao conteúdo personalizado,
              exercícios e simulados específicos para a sua área.
            </p>
          </div>
        )}

        {/* Step indicator */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {STEPS.map((label, i) => (
            <React.Fragment key={`step-${i}`}>
              <div className="flex items-center gap-1.5">
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-700 transition-all duration-300 ${i < step
                    ? 'bg-primary text-primary-foreground'
                    : i === step
                      ? 'bg-primary text-primary-foreground ring-2 ring-primary ring-offset-2'
                      : 'bg-muted text-muted-foreground'
                    }`}
                >
                  {i < step ? <CheckCircle2 size={14} /> : i + 1}
                </div>
                <span
                  className={`text-xs font-500 hidden sm:block ${i === step ? 'text-foreground' : 'text-muted-foreground'
                    }`}
                >
                  {label}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <div
                  className={`h-px w-8 sm:w-16 transition-all duration-500 ${i < step ? 'bg-primary' : 'bg-border'
                    }`}
                />
              )}
            </React.Fragment>
          ))}
        </div>

        {/* STEP 0: Select Concurso */}
        {step === 0 && (
          <div className="animate-slide-up">
            {/* Search */}
            <div className="relative max-w-md mx-auto mb-8">
              <Search
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground"
              />
              <input
                type="text"
                placeholder="Pesquisar concurso (ex: MININT, Saúde...)"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-card border border-border rounded-xl text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all"
              />
            </div>

            {/* Concurso grid */}
            {filtered.length === 0 ? (
              <div className="text-center py-16">
                <BookOpen size={40} className="mx-auto mb-3 text-muted-foreground" />
                <p className="text-foreground font-600 mb-1">Nenhum concurso encontrado</p>
                <p className="text-muted-foreground text-sm">
                  Tente pesquisar por sigla ou nome do ministério
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {filtered.map((c) => (
                  <button
                    key={`concurso-${c.id}`}
                    onClick={() => handleSelectConcurso(c)}
                    className="concurso-card-hover text-left bg-card border rounded-2xl p-5 shadow-card hover:shadow-card-hover focus:outline-none focus:ring-2 focus:ring-ring transition-all duration-200 group"
                    style={{ borderColor: c.borderColor }}
                  >
                    {c.destaque && (
                      <div
                        className="inline-flex items-center gap-1 text-xs font-600 px-2 py-0.5 rounded-full mb-3"
                        style={{ backgroundColor: c.bgLight, color: c.textColor }}
                      >
                        <Star size={10} />
                        Mais procurado
                      </div>
                    )}
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl mb-4 transition-transform group-hover:scale-110"
                      style={{ backgroundColor: c.bgLight }}
                    >
                      {c.icon}
                    </div>
                    <div
                      className="text-xs font-700 tracking-widest uppercase mb-1"
                      style={{ color: c.color }}
                    >
                      {c.sigla}
                    </div>
                    <h3 className="text-sm font-600 text-foreground leading-snug mb-2 line-clamp-2">
                      {c.nome}
                    </h3>
                    <p className="text-xs text-muted-foreground mb-4">{c.ministerio}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Users size={11} />
                        <span>{c.candidatos} candidatos</span>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <BookOpen size={11} />
                        <span>{c.disciplinas} disciplinas</span>
                      </div>
                    </div>
                    <div
                      className="mt-4 w-full py-2 rounded-lg text-xs font-600 text-center transition-all"
                      style={{ backgroundColor: c.bgLight, color: c.color }}
                    >
                      Selecionar →
                    </div>
                  </button>
                ))}
              </div>
            )}

            <p className="text-center text-xs text-muted-foreground mt-8">
              Não encontrou o seu concurso?{' '}
              <span className="text-primary underline cursor-pointer">
                Solicitar adição de concurso
              </span>
            </p>
          </div>
        )}

        {/* STEP 1: Select Area */}
        {step === 1 && selected && (
          <div className="max-w-2xl mx-auto animate-slide-up">
            <button
              onClick={handleBack}
              className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors"
            >
              <ArrowLeft size={15} />
              Voltar à lista de concursos
            </button>

            {/* Selected concurso summary */}
            <div
              className="rounded-2xl p-5 mb-6 border"
              style={{ backgroundColor: selected.bgLight, borderColor: selected.borderColor }}
            >
              <div className="flex items-center gap-3">
                <div className="text-3xl">{selected.icon}</div>
                <div>
                  <div
                    className="text-xs font-700 uppercase tracking-widest mb-0.5"
                    style={{ color: selected.color }}
                  >
                    {selected.sigla}
                  </div>
                  <div className="font-600 text-foreground">{selected.nome}</div>
                  <div className="text-xs text-muted-foreground">{selected.ministerio}</div>
                </div>
              </div>
            </div>

            <h2 className="text-xl font-700 text-foreground mb-2">
              Qual é a sua área de candidatura?
            </h2>
            <p className="text-muted-foreground text-sm mb-6">
              O conteúdo de estudo será personalizado para a área seleccionada.
            </p>

            <div className="space-y-3">
              {selected.areas.map((area) => (
                <button
                  key={`area-${area.id}`}
                  onClick={() => handleSelectArea(area)}
                  className="w-full text-left bg-card border border-border rounded-xl p-4 hover:border-primary hover:shadow-card-hover focus:outline-none focus:ring-2 focus:ring-ring transition-all duration-200 group"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-600 text-foreground text-sm group-hover:text-primary transition-colors">
                        {area.nome}
                      </p>
                      {area.nivel && (
                        <p className="text-xs text-muted-foreground mt-0.5">
                          Nível: {area.nivel}
                        </p>
                      )}
                      {area.vagas && (
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {area.vagas} vagas disponíveis
                        </p>
                      )}
                    </div>
                    <ChevronRight
                      size={18}
                      className="text-muted-foreground group-hover:text-primary transition-colors shrink-0"
                    />
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STEP 2: Confirm */}
        {step === 2 && selected && selectedArea && (
          <div className="max-w-lg mx-auto animate-slide-up">
            <button
              onClick={handleBack}
              className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors"
            >
              <ArrowLeft size={15} />
              Alterar área
            </button>

            <div className="bg-card border border-border rounded-2xl p-8 shadow-card text-center">
              <div
                className="w-20 h-20 rounded-2xl flex items-center justify-center text-4xl mx-auto mb-4"
                style={{ backgroundColor: selected.bgLight }}
              >
                {selected.icon}
              </div>
              <div
                className="text-xs font-700 uppercase tracking-widest mb-1"
                style={{ color: selected.color }}
              >
                {selected.sigla}
              </div>
              <h2 className="text-xl font-700 text-foreground mb-1">{selected.nome}</h2>
              <p className="text-sm text-muted-foreground mb-2">{selectedArea.nome}</p>

              <div className="flex items-center justify-center gap-4 my-6 py-4 border-y border-border">
                <div className="text-center">
                  <p className="text-2xl font-800 text-foreground tabular-nums">
                    {selected.disciplinas}
                  </p>
                  <p className="text-xs text-muted-foreground">Disciplinas</p>
                </div>
                <div className="w-px h-8 bg-border" />
                <div className="text-center">
                  <p className="text-2xl font-800 text-foreground tabular-nums">
                    {selected.candidatos}
                  </p>
                  <p className="text-xs text-muted-foreground">Candidatos</p>
                </div>
                <div className="w-px h-8 bg-border" />
                <div className="text-center">
                  <p className="text-2xl font-800 text-foreground tabular-nums">0%</p>
                  <p className="text-xs text-muted-foreground">Progresso</p>
                </div>
              </div>

              <div className="space-y-3 text-left mb-6">
                {[
                  'Manual completo estruturado por capítulos',
                  'Exercícios e mini-quizzes integrados',
                  'Simulados cronometrados',
                  'Acompanhamento do seu progresso',
                  'Assistente IA para dúvidas',
                ].map((feature, i) => (
                  <div key={`feature-confirm-${i}`} className="flex items-center gap-2.5">
                    <CheckCircle2 size={15} style={{ color: selected.color }} className="shrink-0" />
                    <span className="text-sm text-foreground">{feature}</span>
                  </div>
                ))}
              </div>

              <button
                onClick={handleStart}
                disabled={isLoading}
                className="w-full py-4 rounded-xl font-700 text-primary-foreground text-base transition-all active:scale-95 disabled:opacity-70 flex items-center justify-center gap-2"
                style={{ backgroundColor: selected.color }}
              >
                {isLoading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    A preparar o seu estudo...
                  </>
                ) : (
                  <>
                    Começar a Estudar
                    <ChevronRight size={18} />
                  </>
                )}
              </button>

              <p className="text-xs text-muted-foreground mt-3">
                Pode alterar o concurso a qualquer momento nas definições
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}