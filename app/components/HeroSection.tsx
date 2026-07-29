'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  Target,
  BarChart3,
  Zap,
  ShieldCheck,
  GraduationCap,
  Sparkles,
  CheckCircle2,
  Award,
  TrendingUp,
  Users,
  Brain,
  Flame,
  ChevronRight,
  Star,
  Check,
  Lightbulb,
  Play,
  RotateCcw,
  ShieldAlert,
  HeartPulse,
  Briefcase,
  Landmark
} from 'lucide-react';

interface SectorInfo {
  id: string;
  name: string;
  badge: string;
  color: string;
  bgColor: string;
  borderColor: string;
  icon: any;
  subscribers: string;
  description: string;
}

const sectors: SectorInfo[] = [
  {
    id: 'minint',
    name: 'MININT',
    badge: 'Ministério do Interior',
    color: 'text-red-600 dark:text-red-400',
    bgColor: 'bg-red-500/10',
    borderColor: 'border-red-500/30',
    icon: <ShieldAlert />,
    subscribers: '12.4k inscritos',
    description: 'Polícia Nacional, Serviços de Migração e Bombeiros'
  },
  {
    id: 'minsa',
    name: 'MINSA',
    badge: 'Ministério da Saúde',
    color: 'text-emerald-600 dark:text-emerald-400',
    bgColor: 'bg-emerald-500/10',
    borderColor: 'border-emerald-500/30',
    icon: <HeartPulse />,
    subscribers: '18.9k inscritos',
    description: 'Médicos, Enfermeiros e Técnicos de Diagnóstico'
  },
  {
    id: 'med',
    name: 'MED',
    badge: 'Ministério da Educação',
    color: 'text-blue-600 dark:text-blue-400',
    bgColor: 'bg-blue-500/10',
    borderColor: 'border-blue-500/30',
    icon: <BookOpen />,
    subscribers: '24.1k inscritos',
    description: 'Professores do Ensino Primário e Secundário'
  },
  {
    id: 'agt',
    name: 'AGT',
    badge: 'Administração Geral Tributária',
    color: 'text-amber-600 dark:text-amber-400',
    bgColor: 'bg-amber-500/10',
    borderColor: 'border-amber-500/30',
    icon: <Briefcase />,
    subscribers: '9.8k inscritos',
    description: 'Fiscais Tributários, Aduaneiros e Auditores'
  },
  {
    id: 'bna',
    name: 'BNA & INSS',
    badge: 'Banca e Segurança Social',
    color: 'text-cyan-600 dark:text-cyan-400',
    bgColor: 'bg-cyan-500/10',
    borderColor: 'border-cyan-500/30',
    icon: <Landmark />,
    subscribers: '7.3k inscritos',
    description: 'Banco Central, INSS e Setor Financeiro'
  }
];

const sampleQuiz = {
  question: "De acordo com a CRA (Constituição da República de Angola), quem é o Titular do Poder Executivo?",
  options: [
    { id: 'A', text: "O Primeiro-Ministro" },
    { id: 'B', text: "O Presidente da República", correct: true },
    { id: 'C', text: "O Presidente da Assembleia Nacional" },
    { id: 'D', text: "O Presidente do Tribunal Constitucional" }
  ],
  explanation: "Nos termos do Artigo 108.º da CRA, o Presidente da República é o Chefe de Estado e Titular do Poder Executivo."
};

const featureList = [
  {
    id: '1',
    category: 'ia',
    icon: <Zap className="w-6 h-6" />,
    title: "Leitor Inteligente com IA",
    description: "Interface otimizada com síntese por IA que destaca legislações essenciais dos concursos angolanos.",
    badge: "IA Integrada",
    highlightColor: "from-amber-500/20 to-orange-500/20"
  },
  {
    id: '2',
    category: 'simulados',
    icon: <GraduationCap className="w-6 h-6" />,
    title: "Simulados Realistas",
    description: "Provas idênticas aos exames oficiais da AGT, MININT, MINSA e MED com cronómetro oficial.",
    badge: "Tempo Real",
    highlightColor: "from-blue-500/20 to-indigo-500/20"
  },
  {
    id: '3',
    category: 'desempenho',
    icon: <BarChart3 className="w-6 h-6" />,
    title: "Análise de Progresso",
    description: "Métricas detalhadas, mapa de calor de acertos e previsão da sua pontuação no exame final.",
    badge: "Analytics",
    highlightColor: "from-emerald-500/20 to-teal-500/20"
  },
  {
    id: '4',
    category: 'desempenho',
    icon: <Target className="w-6 h-6" />,
    title: "Metas Personalizadas",
    description: "Defina objetivos diários adaptados à sua rotina e acompanhe seu plano de estudo diário.",
    badge: "Metas 2026",
    highlightColor: "from-purple-500/20 to-pink-500/20"
  },
  {
    id: '5',
    category: 'recursos',
    icon: <ShieldCheck className="w-6 h-6" />,
    title: "Modo Offline Integral",
    description: "Estude mesmo sem dados de internet móvel. Baixe resumos, edita e pratica onde estiver.",
    badge: "Economiza Dados",
    highlightColor: "from-sky-500/20 to-cyan-500/20"
  },
  {
    id: '6',
    category: 'ia',
    icon: <Brain className="w-6 h-6" />,
    title: "Assistente Virtual de Dúvidas",
    description: "Respostas instantâneas para qualquer dúvida jurídica ou de legislação de concursos 24h/7.",
    badge: "IA Ativa",
    highlightColor: "from-rose-500/20 to-red-500/20"
  }
];

const stats = [
  { value: '15.000+', label: 'Candidatos Ativos em Angola', icon: Users },
  { value: '94.8%', label: 'Taxa de Aprovados', icon: Award },
  { value: '50.000+', label: 'Questões Respondidas', icon: CheckCircle2 },
  { value: '100%', label: 'Actualizado com Editais 2026', icon: Sparkles }
];

const testimonials = [
  {
    name: 'Dr. Manuel Domingos',
    role: 'Aprovado em 1.º Lugar no Concurso MINSA 2022',
    location: 'Luanda',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150',
    comment: 'A funcionalidade de simulados com IA me ajudou a dominar as pegadinhas da prova do Ministério da Saúde. Recomendo a todos em Angola!'
  },
  {
    name: 'Ana Paula Kiala',
    role: 'Aprovada no Concurso AGT (Fiscal Tributária) 2023',
    location: 'Benguela',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=150',
    comment: 'O Leitor Inteligente facilitou ler todo o Código Geral Tributário no meu telemóvel. Foi decisivo para a minha aprovação!'
  },
  {
    name: 'Inspector Hélder Santos',
    role: 'Admitido no Concurso MININT 2022',
    location: 'Huambo',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150',
    comment: 'Treinar questões com o cronómetro idêntico ao dia do exame tirou todo o meu nervosismo. Excelente plataforma!'
  }
];

const HeroSection: React.FC = () => {
  const router = useRouter();
  const [selectedSector, setSelectedSector] = useState<SectorInfo>(sectors[0]);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [activeTab, setActiveTab] = useState<string>('todos');
  const [pulseCount, setPulseCount] = useState(1420);

  // Counter simulation effect
  useEffect(() => {
    const interval = setInterval(() => {
      setPulseCount(prev => prev + Math.floor(Math.random() * 3) - 1);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const filteredFeatures = activeTab === 'todos' 
    ? featureList 
    : featureList.filter(f => f.category === activeTab);

  const handleSelectAnswer = (optionId: string) => {
    setSelectedAnswer(optionId);
    setShowExplanation(true);
  };

  const handleResetQuiz = () => {
    setSelectedAnswer(null);
    setShowExplanation(false);
  };

  return (
    <div className="relative min-h-screen bg-background text-foreground overflow-hidden">
      {/* Background Decorative Gradients & Mesh Effect */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-150 pointer-events-none z-0">
        <div className="absolute top-10 left-1/4 w-96 h-96 bg-primary/15 rounded-full blur-3xl animate-pulse" />
        <div className="absolute top-20 right-1/4 w-96 h-96 bg-accent/20 rounded-full blur-3xl" />
        <div className="absolute top-60 left-1/3 w-80 h-80 bg-secondary/30 rounded-full blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(#1B3A6B_1px,transparent_1px)] bg-size-[24px_24px] opacity-10" />
      </div>

      {/* Hero Section Container */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16 md:pt-12 md:pb-24">
        
        {/* Top Live Badge */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex flex-wrap items-center justify-center gap-3 mb-8 text-center"
        >
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs sm:text-sm font-semibold shadow-sm backdrop-blur-md">
            <Sparkles className="w-4 h-4 text-amber-500 animate-spin" style={{ animationDuration: '6s' }} />
            Plataforma Nº 1 de Concursos em Angola
          </span>
          
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs sm:text-sm font-medium">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <Flame className="w-3.5 h-3.5 text-amber-500" />
            {pulseCount} estudantes estudando agora
          </span>
        </motion.div>

        {/* Main Hero Header */}
        <div className="text-center max-w-4xl mx-auto space-y-6">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.15]"
          >
            Prepare-se para Concursos Públicos com{' '}
            <span className="bg-linear-to-r from-primary via-accent to-blue-600 bg-clip-text text-transparent drop-shadow-sm">
              Inteligência Artificial
            </span>
          </motion.h1>

          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg sm:text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto"
          >
            Acelere sua aprovação com simulados realistas, legislação angolana comentada 
            e leitor inteligente adaptado aos editais oficiais de Angola.
          </motion.p>

          {/* Interactive Concurso Sector Picker Tabs */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="pt-2 pb-4"
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
              Escolha seu Concurso Alvo:
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 max-w-3xl mx-auto">
              {sectors.map((sector) => {
                const isSelected = selectedSector.id === sector.id;
                return (
                  <button
                    key={sector.id}
                    onClick={() => setSelectedSector(sector)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 border ${
                      isSelected
                        ? `${sector.bgColor} ${sector.borderColor} ${sector.color} ring-2 ring-primary/40 shadow-md scale-105`
                        : 'bg-card/60 border-border/60 hover:bg-muted text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <span className="text-base">{sector.icon}</span>
                    <span>{sector.name}</span>
                  </button>
                );
              })}
            </div>
          </motion.div>

          {/* Call to Action Buttons */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2"
          >
            <button
              onClick={() => router.push('/onboarding-contest-selection-screen')}
              className="w-full sm:w-auto group relative inline-flex items-center justify-center gap-3 bg-linear-to-r from-primary to-blue-700 hover:from-primary/90 hover:to-blue-800 text-primary-foreground text-base font-bold px-8 py-4 rounded-xl shadow-xl hover:shadow-primary/25 transition-all duration-300 transform hover:-translate-y-0.5"
            >
              <span>Começar Preparação Grátis</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              <div className="absolute inset-0 rounded-xl bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>

            <button
              onClick={() => router.push('/student-hub')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-card/80 hover:bg-card border border-border text-foreground font-semibold px-7 py-4 rounded-xl shadow-sm hover:border-primary/40 transition-all duration-200"
            >
              <Play className="w-4 h-4 text-primary fill-primary/20" />
              <span>Ver Painel do Estudante</span>
            </button>
          </motion.div>

          {/* Value props micro list */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs sm:text-sm text-muted-foreground pt-3"
          >
            <span className="flex items-center gap-1.5">
              <Check className="w-4 h-4 text-emerald-500 font-bold" />
              Sem Cartão de Crédito
            </span>
            <span className="flex items-center gap-1.5">
              <Check className="w-4 h-4 text-emerald-500 font-bold" />
              Editais de Angola 2026
            </span>
            <span className="flex items-center gap-1.5">
              <Check className="w-4 h-4 text-emerald-500 font-bold" />
              Acesso Imediato
            </span>
          </motion.div>
        </div>

        {/* Dynamic Hero Showcase Area */}
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="mt-12 lg:mt-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
        >
          {/* Main Visual Image & Active Sector Preview (Left 7 Cols) */}
          <div className="lg:col-span-7 relative">
            <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-border bg-card">
              
              {/* Window Bar header */}
              <div className="bg-muted/80 backdrop-blur-md px-4 py-3 border-b border-border flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500/80" />
                  <div className="w-3 h-3 rounded-full bg-amber-500/80" />
                  <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
                  <span className="ml-2 text-xs font-mono text-muted-foreground hidden sm:inline">
                    plataforma-estudos.ao/{selectedSector.id}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold px-2.5 py-1 rounded-md bg-background/80 border border-border">
                  <span>{selectedSector.icon}</span>
                  <span className={selectedSector.color}>{selectedSector.badge}</span>
                </div>
              </div>

              {/* Image with Dynamic Glow Overlay */}
              <div className="relative aspect-16/10 bg-slate-900 group overflow-hidden">
                <img
                  src="/assets/images/herobanner.png"
                  alt={`Preparação para ${selectedSector.badge}`}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                
                {/* Sector Specific Info Overlay Banner */}
                <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-slate-950 via-slate-950/80 to-transparent p-6 text-white">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 text-amber-400 font-semibold text-xs tracking-wider uppercase mb-1">
                        <TrendingUp className="w-4 h-4" />
                        Mais Procurado em 2026
                      </div>
                      <h3 className="text-xl font-bold text-white">
                        {selectedSector.badge}
                      </h3>
                      <p className="text-sm text-slate-300 mt-1">
                        {selectedSector.description}
                      </p>
                    </div>

                    <button 
                      onClick={() => router.push('/onboarding-contest-selection-screen')}
                      className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 text-white font-medium px-4 py-2.5 rounded-lg text-sm transition-colors shrink-0 shadow-lg"
                    >
                      Estudar Este Edital
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Floating Glass Widget 1: Daily Target Ring */}
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.8 }}
              className="absolute -top-6 -left-4 sm:-left-6 bg-card/90 backdrop-blur-xl border border-border/80 p-4 rounded-2xl shadow-2xl hidden sm:flex items-center gap-3.5 z-20 max-w-52.5"
            >
              <div className="relative w-12 h-12 flex items-center justify-center shrink-0">
                <svg className="w-12 h-12 -rotate-90">
                  <circle cx="24" cy="24" r="18" className="stroke-muted fill-none stroke-4" />
                  <circle cx="24" cy="24" r="18" className="stroke-primary fill-none stroke-4" strokeDasharray="113" strokeDashoffset="18" strokeLinecap="round" />
                </svg>
                <span className="absolute text-xs font-bold text-foreground">85%</span>
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground">Meta Diária</p>
                <p className="text-sm font-bold text-foreground">42 / 50 Questões</p>
                <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">🔥 7 Dias Seguidos</span>
              </div>
            </motion.div>

            {/* Floating Glass Widget 2: IA Hint Bubble */}
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.9 }}
              className="absolute -bottom-6 -right-4 sm:-right-6 bg-card/95 backdrop-blur-xl border border-border/80 p-4 rounded-2xl shadow-2xl z-20 max-w-xs hidden sm:block"
            >
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 shrink-0">
                  <Lightbulb className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-foreground">Dica IA de Estudo</span>
                    <span className="text-[10px] text-muted-foreground font-mono">Agora</span>
                  </div>
                  <p className="text-xs text-muted-foreground leading-snug">
                    Foque no <strong className="text-foreground">Decreto Presidencial n.º 102/20</strong> para exames da Administração Pública.
                  </p>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Interactive Question Practice Card Widget (Right 5 Cols) */}
          <div className="lg:col-span-5">
            <div className="bg-card border border-border/80 rounded-2xl p-6 shadow-xl relative overflow-hidden backdrop-blur-md">
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-2xl pointer-events-none" />

              <div className="flex items-center justify-between mb-4">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold">
                  <Brain className="w-3.5 h-3.5" />
                  Teste Interativo Rápido
                </span>
                <span className="text-xs font-mono text-muted-foreground">Questão #104</span>
              </div>

              <h4 className="text-base font-bold text-foreground leading-snug mb-4">
                {sampleQuiz.question}
              </h4>

              <div className="space-y-2.5 mb-5">
                {sampleQuiz.options.map((option) => {
                  const isSelected = selectedAnswer === option.id;
                  const isCorrect = option.correct;
                  
                  let btnStyle = "bg-muted/50 border-border/80 hover:bg-muted text-foreground";
                  if (selectedAnswer) {
                    if (isCorrect) {
                      btnStyle = "bg-emerald-500/15 border-emerald-500/50 text-emerald-700 dark:text-emerald-300 font-semibold ring-1 ring-emerald-500";
                    } else if (isSelected) {
                      btnStyle = "bg-red-500/15 border-red-500/50 text-red-700 dark:text-red-300 font-semibold ring-1 ring-red-500";
                    }
                  }

                  return (
                    <button
                      key={option.id}
                      onClick={() => handleSelectAnswer(option.id)}
                      disabled={selectedAnswer !== null}
                      className={`w-full text-left p-3 rounded-xl border text-sm transition-all duration-200 flex items-center justify-between gap-3 ${btnStyle}`}
                    >
                      <div className="flex items-center gap-3">
                        <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${
                          isSelected || (selectedAnswer && isCorrect)
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-card border border-border text-muted-foreground'
                        }`}>
                          {option.id}
                        </span>
                        <span className="line-clamp-2">{option.text}</span>
                      </div>
                      {selectedAnswer && isCorrect && (
                        <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Explanation section when answered */}
              <AnimatePresence>
                {showExplanation && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="p-3.5 rounded-xl bg-muted/70 border border-border/80 space-y-2 mb-4"
                  >
                    <div className="flex items-center justify-between text-xs font-bold text-foreground">
                      <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="w-4 h-4" />
                        Resposta Correta: Opção B (+10 XP)
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {sampleQuiz.explanation}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex items-center justify-between pt-2 border-t border-border/60">
                {selectedAnswer ? (
                  <button
                    onClick={handleResetQuiz}
                    className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground font-medium transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Tentar Novamente
                  </button>
                ) : (
                  <span className="text-xs text-muted-foreground">
                    Selecione uma opção para testar seus conhecimentos
                  </span>
                )}

                <button
                  onClick={() => router.push('/onboarding-contest-selection-screen')}
                  className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
                >
                  Ver +10.000 Questões
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Live Metrics Grid */}
        <div className="mt-16 md:mt-24 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {stats.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className="bg-card/70 backdrop-blur-md border border-border/80 rounded-2xl p-5 text-center hover:border-primary/40 transition-all duration-300 group shadow-sm hover:shadow-md"
              >
                <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                  <Icon className="w-5 h-5" />
                </div>
                <h4 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">
                  {stat.value}
                </h4>
                <p className="text-xs sm:text-sm text-muted-foreground font-medium mt-1">
                  {stat.label}
                </p>
              </motion.div>
            );
          })}
        </div>

      </div>

      {/* Feature Showcase Section */}
      <div className="py-20 bg-muted/40 border-y border-border/60 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-3xl mx-auto mb-12 space-y-4">
            <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider">
              Recursos de Alta Performance
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">
              Tudo o que Você Precisa para Garantir a Sua Aprovação
            </h2>
            <p className="text-base sm:text-lg text-muted-foreground">
              Ferramentas construídas com base na estrutura real das provas de concursos públicos angolanos.
            </p>

            {/* Feature Category Filter Pills */}
            <div className="flex flex-wrap items-center justify-center gap-2 pt-4">
              {[
                { id: 'todos', label: 'Todas as Ferramentas' },
                { id: 'ia', label: 'Inteligência Artificial' },
                { id: 'simulados', label: 'Simulados & Provas' },
                { id: 'desempenho', label: 'Desempenho & Metas' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 ${
                    activeTab === tab.id
                      ? 'bg-primary text-primary-foreground shadow-md'
                      : 'bg-card border border-border text-muted-foreground hover:bg-muted hover:text-foreground'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            <AnimatePresence mode="popLayout">
              {filteredFeatures.map((feature) => (
                <motion.div
                  layout
                  key={feature.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3 }}
                  className="bg-card border border-border/80 hover:border-primary/50 rounded-2xl p-6 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between group relative overflow-hidden"
                >
                  <div className={`absolute top-0 right-0 w-32 h-32 bg-linear-to-bl ${feature.highlightColor} rounded-bl-full pointer-events-none opacity-50 group-hover:opacity-100 transition-opacity`} />
                  
                  <div>
                    <div className="flex items-center justify-between mb-5">
                      <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center group-hover:scale-110 group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-300">
                        {feature.icon}
                      </div>
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-muted border border-border text-muted-foreground">
                        {feature.badge}
                      </span>
                    </div>

                    <h3 className="text-xl font-bold text-foreground mb-2 group-hover:text-primary transition-colors">
                      {feature.title}
                    </h3>
                    
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {feature.description}
                    </p>
                  </div>

                  <div className="pt-6 mt-4 border-t border-border/40 flex items-center justify-between text-xs font-semibold text-primary">
                    <span className="group-hover:translate-x-1 transition-transform flex items-center gap-1">
                      Explorar Recurso <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

        </div>
      </div>

      {/* Testimonials / Social Proof Section */}
      <div className="py-20 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
            <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-bold uppercase tracking-wider">
              Casos de Sucesso
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">
              Quem Estuda Conosco É Aprovado
            </h2>
            <p className="text-base text-muted-foreground">
              Estudantes de todas as províncias de Angola a alcançarem a carreira pública.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((t, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.15 }}
                className="bg-card border border-border/80 rounded-2xl p-6 shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="flex items-center gap-1 text-amber-500">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-500" />
                    ))}
                  </div>
                  <p className="text-sm text-foreground/90 italic leading-relaxed">
                    "{t.comment}"
                  </p>
                </div>

                <div className="flex items-center gap-3.5 pt-6 mt-6 border-t border-border/50">
                  <img
                    src={t.avatar}
                    alt={t.name}
                    className="w-11 h-11 rounded-full object-cover border-2 border-primary/20"
                  />
                  <div>
                    <h4 className="text-sm font-bold text-foreground">{t.name}</h4>
                    <p className="text-xs text-primary font-medium">{t.role}</p>
                    <span className="text-[10px] text-muted-foreground">📍 {t.location}, Angola</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom CTA Banner */}
      <div className="py-16 relative">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative rounded-3xl bg-linear-to-r from-primary via-blue-900 to-indigo-950 text-white p-8 sm:p-12 overflow-hidden shadow-2xl border border-primary/30 text-center">
            
            {/* Ambient Lighting */}
            <div className="absolute top-0 right-0 w-80 h-80 bg-accent/20 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-80 h-80 bg-primary-foreground/10 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 max-w-3xl mx-auto space-y-6">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-white text-xs font-semibold backdrop-blur-md">
                <Sparkles className="w-4 h-4 text-amber-400" />
                Início Imediato Sem Custo
              </span>

              <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight leading-tight">
                Pronto para Garantir a Sua Vaga no Concurso Público?
              </h2>

              <p className="text-base sm:text-lg text-slate-200 max-w-2xl mx-auto">
                Cadastre-se gratuitamente agora e tenha acesso imediato a resumos, simulados e assistente de IA.
              </p>

              <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
                <button
                  onClick={() => router.push('/onboarding-contest-selection-screen')}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white text-slate-900 font-extrabold px-8 py-4 rounded-xl shadow-xl hover:bg-slate-100 transition-all duration-200 text-base"
                >
                  Começar Minha Preparação
                  <ArrowRight className="w-5 h-5 text-primary" />
                </button>
              </div>

              <p className="text-xs text-slate-400 pt-2">
                Mais de 15.000 estudantes em Angola confiam na nossa plataforma para aprovação.
              </p>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
};

export default HeroSection;