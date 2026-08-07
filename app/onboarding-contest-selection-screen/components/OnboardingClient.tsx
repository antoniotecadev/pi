'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  ChevronRight,
  ArrowLeft,
  CheckCircle2,
  Users,
  BookOpen,
  Star,
  Zap,
  Award,
  X,
  HelpCircle,
  Briefcase,
  Check,
  Building2,
  GraduationCap,
  AlertTriangle,
  ExternalLink
} from 'lucide-react';
import AppLogo from '@/components/ui/AppLogo';
import ThemeToggle from '@/components/ThemeToggle';
import { Concurso } from '@/interface/Concurso';
import { Area } from '@/interface/Area';

const STEPS = [
  { title: 'Escolher Concurso', desc: 'Selecione o órgão ou ministério' },
  { title: 'Escolher Área', desc: 'Selecione o cargo desejado' },
  { title: 'Confirmar', desc: 'Inicie sua preparação' }
];

export default function OnboardingClient({ listaConcursos }: { listaConcursos: Concurso[] }) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('decorrer');
  const [selected, setSelected] = useState<Concurso | null>(null);
  const [selectedArea, setSelectedArea] = useState<Area | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  
  // Modal for Unavailable Concursos
  const [unavailableConcurso, setUnavailableConcurso] = useState<Concurso | null>(null);
  
  // Request Modal state
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [requestSubmitted, setRequestSubmitted] = useState(false);
  const [requestedConcursoName, setRequestedConcursoName] = useState('');

  const activeContests = useMemo(
    () => (listaConcursos || []).filter((concurso) => concurso.emDecorrer === true),
    [listaConcursos]
  );
  const activeContestNames = activeContests.map((concurso) => concurso.sigla).join(', ');
  const activeContestCount = activeContests.length;
  const activeContestCopy = activeContestNames || 'nenhum concurso';

  // Categories list
  const categories = [
    { id: 'decorrer', label: `🟢 Em Decorrer (${activeContestCopy})` },
    { id: 'todos', label: 'Todos os Órgãos' },
    { id: 'indisponivel', label: '⏳ Indisponíveis (Sem Edital)' }
  ];

  // Filtering concursos based on search and category
  const filtered = useMemo(() => {
    return (listaConcursos || []).filter((c) => {
      const matchesSearch =
        c.sigla?.toLowerCase().includes(search.toLowerCase()) ||
        c.nome?.toLowerCase().includes(search.toLowerCase()) ||
        c.ministerio?.toLowerCase().includes(search.toLowerCase());

      if (!matchesSearch) return false;

      if (activeCategory === 'decorrer') return c.emDecorrer === true;
      if (activeCategory === 'indisponivel') return c.emDecorrer === false;

      return true;
    });
  }, [listaConcursos, search, activeCategory]);

  function handleSelectConcurso(c: Concurso) {
    if (!c.emDecorrer) {
      // Show warning modal for non-active contests
      setUnavailableConcurso(c);
      return;
    }

    setSelected(c);
    setSelectedArea(null);
    setStep(1);
  }

  function handleProceedWithUnavailable(c: Concurso, allowAreaSelection = false) {
    setSelected(c);
    setUnavailableConcurso(null);
    if (allowAreaSelection) {
      setSelectedArea(null);
      setStep(1);
    } else {
      // Directly navigate to student-hub in demo mode for this organ
      setIsLoading(true);
      if (typeof window !== 'undefined') {
        localStorage.setItem('preparacao_active_contest', c.id);
        if (c.areas && c.areas.length > 0) {
          localStorage.setItem('preparacao_active_area', c.areas[0].id);
        }
      }
      setTimeout(() => {
        router.push('/student-hub');
      }, 600);
    }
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
    if (selected && typeof window !== 'undefined') {
      localStorage.setItem('preparacao_active_contest', selected.id);
      if (selectedArea) {
        localStorage.setItem('preparacao_active_area', selectedArea.id);
      }
    }
    setTimeout(() => {
      router.push('/student-hub');
    }, 1000);
  }

  function handleSendRequest(e: React.FormEvent) {
    e.preventDefault();
    if (!requestedConcursoName.trim()) return;
    setRequestSubmitted(true);
    setTimeout(() => {
      setShowRequestModal(false);
      setRequestSubmitted(false);
      setRequestedConcursoName('');
    }, 2000);
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Top bar */}
      <header className="sticky top-0 z-30 bg-card border-b border-border px-4 sm:px-8 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div 
            onClick={() => router.push('/')}
            className="flex items-center gap-2 cursor-pointer group"
          >
            <AppLogo size={32} />
            <span className="font-display text-sm sm:text-base font-bold text-primary group-hover:opacity-90 transition-opacity">
              Preparação Inteligente
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          <button
            onClick={() => router.push('/student-hub')}
            className="flex items-center gap-2 text-xs font-semibold text-primary border border-primary/20 bg-primary/5 hover:bg-primary/10 px-3 py-2 rounded-[8px] transition-all cursor-pointer"
          >
            <BookOpen size={15} />
            <span className="hidden sm:inline">Meu Painel</span>
          </button>

          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-[8px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-[11px] font-semibold">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <Zap size={13} className="text-amber-500" />
            <span>{activeContestCount} {activeContestCount === 1 ? 'Concurso' : 'Concursos'} em Decorrer</span>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-8 xl:px-12 py-6 sm:py-8">
        
        {/* Step Header Title */}
        {step === 0 && (
          <motion.div 
            initial={{ opacity: 0, y: -15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-6"
          >
            <div className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.16em] text-primary mb-2">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              <span>Onboarding · Concursos públicos 2026</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight mb-2 max-w-3xl">
              Para qual Concurso Público deseja se preparar?
            </h1>

            <p className="text-muted-foreground text-sm max-w-2xl leading-relaxed">
              Actualmente, estão em decorrer em Angola os concursos de <strong className="text-foreground">{activeContestCopy}</strong>.
              Selecione seu concurso para aceder ao material específico.
            </p>
          </motion.div>
        )}

        {/* Step Progress Tracker */}
        <div className="bg-card border border-border rounded-[8px] p-3 sm:p-4 mb-6 shadow-sm">
          <div className="flex items-center justify-between relative max-w-3xl mx-auto">
            {/* Step Line connector */}
            <div className="absolute top-4 left-8 right-8 h-px bg-border z-0" />
            <div
              className="absolute top-4 left-8 right-8 h-px bg-primary origin-left transition-transform duration-500"
              style={{ transform: `scaleX(${step / (STEPS.length - 1)})` }}
            />

            {STEPS.map((s, i) => {
              const isCompleted = i < step;
              const isCurrent = i === step;

              return (
                <div key={`step-${i}`} className="relative z-10 flex flex-col items-center min-w-20">
                  <motion.div
                    animate={{ scale: isCurrent ? 1.15 : 1 }}
                    transition={{ duration: 0.2 }}
                    className={`w-8 h-8 rounded-[8px] flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                      isCompleted
                        ? 'bg-primary text-primary-foreground shadow-primary/20'
                        : isCurrent
                          ? 'bg-primary text-primary-foreground ring-4 ring-primary/20 shadow-primary/30'
                          : 'bg-card border border-border text-muted-foreground'
                    }`}
                  >
                    {isCompleted ? <Check size={16} className="font-bold" /> : i + 1}
                  </motion.div>

                  <div className="mt-2 text-center hidden sm:block">
                    <p className={`text-[10px] uppercase tracking-wide font-bold ${isCurrent ? 'text-primary' : 'text-muted-foreground'}`}>
                      {s.title}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* STEP 0: Select Concurso */}
        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div
              key="step-0"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4 }}
              className="space-y-5"
            >
              {/* Search Bar & Category Filters */}
              <div className="bg-card border border-border rounded-[8px] p-3 sm:p-4 shadow-sm">
                <div className="relative">
                  <Search
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
                  />
                  <input
                    type="text"
                    placeholder="Pesquisar concurso por sigla ou nome (ex: MININT, MINSA, MED, AGT...)"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full pl-10 pr-10 py-3 bg-background border border-border rounded-[8px] text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                  />
                  {search && (
                    <button
                      onClick={() => setSearch('')}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-1 rounded-full hover:bg-muted"
                    >
                      <X size={16} />
                    </button>
                  )}
                </div>

                {/* Category Pills */}
                <div className="flex flex-wrap items-center gap-2 mt-3 pt-3 border-t border-border/70">
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => setActiveCategory(cat.id)}
                        className={`px-3 py-1.5 rounded-[8px] text-[11px] font-semibold transition-all duration-200 border ${
                        activeCategory === cat.id
                          ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                          : 'bg-card border-border/80 text-muted-foreground hover:bg-muted hover:text-foreground'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Concurso grid */}
              {filtered.length === 0 ? (
                <div className="text-center py-16 bg-card/60 border border-border rounded-[8px] max-w-lg mx-auto p-8 shadow-sm">
                  <BookOpen size={48} className="mx-auto mb-3 text-muted-foreground opacity-60" />
                  <h3 className="text-foreground font-bold text-base mb-1">Nenhum Concurso Encontrado</h3>
                  <p className="text-muted-foreground text-xs mb-4">
                    Não encontramos resultados para a sua pesquisa. Deseja nos sugerir a inclusão?
                  </p>
                  <button
                    onClick={() => setShowRequestModal(true)}
                    className="inline-flex items-center gap-2 bg-primary/10 text-primary text-xs font-bold px-4 py-2 rounded-[8px] hover:bg-primary/20 transition-colors"
                  >
                    <HelpCircle size={14} />
                    Solicitar Adição de Concurso
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filtered.map((c, idx) => {
                    const isActive = c.emDecorrer === true;

                    return (
                      <motion.button
                        type="button"
                        key={`concurso-${c.id}`}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, delay: idx * 0.05 }}
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleSelectConcurso(c)}
                        aria-label={`${isActive ? 'Selecionar' : 'Ver informação sobre'} ${c.nome}`}
                        className={`w-full text-left bg-card border rounded-[8px] p-4 shadow-sm hover:shadow-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-all duration-200 group cursor-pointer flex flex-col justify-between relative overflow-hidden ${
                          !isActive ? 'opacity-85 hover:opacity-100' : ''
                        }`}
                        style={{ borderColor: c.borderColor || 'var(--border)' }}
                      >
                        {/* Status Badge */}
                        <div className="flex items-center justify-between mb-3">
                          {isActive ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 text-[10px] font-extrabold uppercase tracking-wider">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                              Em Decorrer
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/30 text-[10px] font-bold uppercase tracking-wider">
                              <AlertTriangle size={11} />
                              Sem Edital
                            </span>
                          )}

                          {c.destaque && (
                            <span className="text-amber-500" title="Mais procurado">
                              <Star size={14} className="fill-amber-500" />
                            </span>
                          )}
                        </div>

                        <div>
                          {/* Icon Container */}
                          <div
                            className="w-12 h-12 rounded-[8px] flex items-center justify-center text-2xl mb-4 group-hover:scale-105 transition-transform duration-200"
                            style={{ backgroundColor: c.bgLight }}
                          >
                            {c.icon}
                          </div>

                          {/* Sigla & Name */}
                          <div
                            className="text-xs font-bold tracking-wider uppercase mb-1"
                            style={{ color: c.color }}
                          >
                            {c.sigla}
                          </div>
                          <h3 className="text-sm font-bold text-foreground leading-snug mb-1 group-hover:text-primary transition-colors">
                            {c.nome}
                          </h3>
                          <p className="text-xs text-muted-foreground mb-4 line-clamp-1">{c.ministerio}</p>
                        </div>

                        <div>
                          {/* Stats Row */}
                          <div className="grid grid-cols-2 gap-2 pt-3 border-t border-border/60 text-xs text-muted-foreground mb-4">
                            <div className="flex items-center gap-1.5">
                              <Users size={13} className="text-primary shrink-0" />
                              <span className="font-semibold text-foreground">{c.candidatos}</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <BookOpen size={13} className="text-accent shrink-0" />
                              <span>{c.disciplinas} disciplinas</span>
                            </div>
                          </div>

                          {/* Action Select Button */}
                            <div
                            className={`w-full py-2.5 rounded-[8px] text-xs font-bold text-center transition-all flex items-center justify-center gap-1 ${
                              isActive
                                ? 'shadow-sm'
                                : 'opacity-80 border border-dashed border-border'
                            }`}
                            style={{
                              backgroundColor: isActive ? c.bgLight : 'var(--muted)',
                              color: isActive ? c.color : 'var(--muted-foreground)'
                            }}
                          >
                            <span>{isActive ? 'Selecionar Edital' : 'Indisponível (Ver Informação)'}</span>
                            <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
                          </div>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              )}

              {/* Bottom Request Link */}
              <div className="text-center pt-4">
                <p className="text-xs text-muted-foreground">
                  Não encontrou o seu concurso desejado?{' '}
                  <button
                    onClick={() => setShowRequestModal(true)}
                    className="text-primary font-bold hover:underline inline-flex items-center gap-1"
                  >
                    Solicitar Adição de Concurso
                    <ChevronRight size={13} />
                  </button>
                </p>
              </div>
            </motion.div>
          )}

          {/* STEP 1: Select Area */}
          {step === 1 && selected && (
            <motion.div
              key="step-1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.4 }}
              className="max-w-3xl mx-auto space-y-5"
            >
              <button
                onClick={handleBack}
                className="inline-flex items-center gap-2 text-xs font-bold text-muted-foreground hover:text-foreground transition-colors bg-card border border-border px-3.5 py-2 rounded-[8px]"
              >
                <ArrowLeft size={14} />
                Voltar aos Concursos
              </button>

              {/* Selected Concurso Header Summary Card */}
              <div
                className="bg-card rounded-[8px] p-4 sm:p-5 border shadow-sm flex flex-col sm:flex-row sm:items-center gap-4 sm:justify-between min-w-0"
                style={{ /* backgroundColor: selected.bgLight, */ borderColor: selected.borderColor }}
              >
                <div className="flex items-center gap-3 sm:gap-4 min-w-0 w-full sm:w-auto">
                  <div className="w-14 h-14 rounded-[8px] bg-white/80 dark:bg-slate-900/80 flex items-center justify-center text-3xl shadow-sm">
                    {selected.icon}
                  </div>
                  <div className="min-w-0">
                    <span
                      className="text-xs font-extrabold uppercase tracking-widest block mb-0.5"
                      style={{ color: selected.color }}
                    >
                      {selected.sigla}
                    </span>
                    <h2 className="text-base font-bold text-foreground break-words line-clamp-2">{selected.nome}</h2>
                    <p className="text-xs text-muted-foreground line-clamp-2">{selected.ministerio}</p>
                  </div>
                </div>

                <div className="hidden sm:block text-right">
                  <span className="text-xs text-muted-foreground font-medium">Disciplinas</span>
                  <p className="text-lg font-bold text-foreground">{selected.disciplinas}</p>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-bold text-foreground mb-1">
                  Qual a sua área ou cargo de candidatura?
                </h3>
                <p className="text-xs text-muted-foreground mb-4">
                  Selecione a área para personalizar suas matérias, leis específicas e questões simuladas.
                </p>

                <div className="space-y-3">
                  {selected.areas.map((area, idx) => (
                    <motion.button
                      key={`area-${area.id}`}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      onClick={() => handleSelectArea(area)}
                      className="w-full text-left bg-card border border-border/80 hover:border-primary/60 rounded-[8px] p-4 shadow-sm hover:shadow-md transition-all duration-200 group flex items-center justify-between gap-4 cursor-pointer"
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="w-10 h-10 rounded-[8px] bg-primary/10 text-primary flex items-center justify-center font-bold text-sm shrink-0 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                          <Briefcase size={18} />
                        </div>
                        <div>
                          <p className="font-bold text-foreground text-sm sm:text-base group-hover:text-primary transition-colors">
                            {area.nome}
                          </p>
                          <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                            {area.nivel && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-muted font-medium">
                                <GraduationCap size={12} />
                                {area.nivel}
                              </span>
                            )}
                            {area.vagas && (
                              <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold">
                                <Award size={12} />
                                {area.vagas} vagas
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="w-8 h-8 rounded-full bg-muted group-hover:bg-primary group-hover:text-primary-foreground flex items-center justify-center text-muted-foreground transition-colors shrink-0">
                        <ChevronRight size={16} />
                      </div>
                    </motion.button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 2: Confirm */}
          {step === 2 && selected && selectedArea && (
            <motion.div
              key="step-2"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.4 }}
              className="max-w-2xl mx-auto"
            >
              <button
                onClick={handleBack}
                className="inline-flex items-center gap-2 text-xs font-bold text-muted-foreground hover:text-foreground transition-colors bg-card border border-border px-3.5 py-2 rounded-[8px] mb-6"
              >
                <ArrowLeft size={14} />
                Alterar Área
              </button>

              <div className="bg-card border border-border rounded-[8px] p-5 sm:p-7 shadow-card text-center relative overflow-hidden">
                <div 
                  className="absolute top-0 inset-x-0 h-2"
                  style={{ backgroundColor: selected.color }}
                />

                <div
                  className="w-16 h-16 rounded-[8px] flex items-center justify-center text-3xl mx-auto mb-4 shadow-sm"
                  style={{ backgroundColor: selected.bgLight }}
                >
                  {selected.icon}
                </div>

                <span
                  className="text-xs font-extrabold uppercase tracking-widest block mb-1"
                  style={{ color: selected.color }}
                >
                  {selected.sigla}
                </span>

                <h2 className="text-2xl font-extrabold text-foreground mb-1">{selected.nome}</h2>
                <p className="text-sm font-semibold text-primary mb-6">{selectedArea.nome}</p>

                {/* Key Metrics Banner */}
                <div className="grid grid-cols-3 gap-2 bg-muted/50 rounded-[8px] p-4 mb-6 border border-border/60">
                  <div>
                    <p className="text-xl sm:text-2xl font-extrabold text-foreground">
                      {selected.disciplinas}
                    </p>
                    <p className="text-[11px] text-muted-foreground font-medium">Disciplinas</p>
                  </div>
                  <div className="border-x border-border/80">
                    <p className="text-xl sm:text-2xl font-extrabold text-foreground">
                      {selected.candidatos}
                    </p>
                    <p className="text-[11px] text-muted-foreground font-medium">Candidatos</p>
                  </div>
                  <div>
                    <p className="text-xl sm:text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
                      Grátis
                    </p>
                    <p className="text-[11px] text-muted-foreground font-medium">Acesso inicial</p>
                  </div>
                </div>

                {/* Included Features Checklist */}
                <div className="space-y-3 text-left mb-8 bg-card/80 p-4 rounded-[8px] border border-border/60">
                  <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
                    Recursos inclusos no seu plano:
                  </p>
                  {[
                    'Primeiro capítulo do edital para começar sem pagar',
                    'Mini-quiz relacionado com o capítulo estudado',
                    'Acompanhamento inicial do seu progresso',
                    'Leitor inteligente para o conteúdo gratuito',
                    'Pode desbloquear os restantes capítulos com Premium'
                  ].map((feature, i) => (
                    <div key={`feature-confirm-${i}`} className="flex items-center gap-2.5">
                      <CheckCircle2 size={16} className="text-emerald-500 shrink-0" />
                      <span className="text-xs sm:text-sm font-medium text-foreground">{feature}</span>
                    </div>
                  ))}
                </div>

                {/* Start Button */}
                <button
                  onClick={handleStart}
                  disabled={isLoading}
                  className="w-full py-4 rounded-[8px] font-extrabold text-white text-base shadow-xl transition-all duration-300 hover:opacity-95 transform active:scale-95 disabled:opacity-70 flex items-center justify-center gap-3 cursor-pointer"
                  style={{ backgroundColor: selected.color }}
                >
                  {isLoading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>A preparar o seu plano de estudo...</span>
                    </>
                  ) : (
                    <>
                      <span>Começar a Estudar Agora</span>
                      <ChevronRight size={18} />
                    </>
                  )}
                </button>

                <p className="text-[11px] text-muted-foreground mt-3">
                  Pode alterar seu concurso alvo a qualquer momento no seu painel.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </main>

      {/* Modal for Unavailable Concurso Selection */}
      <AnimatePresence>
        {unavailableConcurso && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-card border border-border rounded-[8px] p-5 sm:p-6 max-w-lg w-full shadow-modal relative"
            >
              <button
                onClick={() => setUnavailableConcurso(null)}
                className="absolute top-4 right-4 text-muted-foreground hover:text-foreground p-1 rounded-full"
              >
                <X size={18} />
              </button>

              <div className="w-14 h-14 rounded-[8px] bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-4">
                <AlertTriangle size={28} />
              </div>

              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-400 text-xs font-bold mb-2">
                <span>Edital Não Aberto no Momento</span>
              </div>

              <h3 className="text-xl font-bold text-foreground mb-2">
                Concurso para {unavailableConcurso.nome} ({unavailableConcurso.sigla}) Indisponível
              </h3>

              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed mb-6">
                Este órgão não possui edital com candidaturas ativas no momento em Angola. 
                Os concursos com inscrições e fases abertas actualmente são: <strong className="text-foreground">{activeContestCopy}</strong>.
              </p>

              <div className="space-y-3">
                <button
                  onClick={() => handleProceedWithUnavailable(unavailableConcurso, false)}
                  className="w-full py-3.5 px-4 rounded-[8px] bg-primary text-primary-foreground font-bold text-sm shadow-md hover:opacity-90 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ExternalLink size={16} />
                  <span>Aceder ao Painel do Estudante para {unavailableConcurso.sigla}</span>
                </button>

                <button
                  onClick={() => handleProceedWithUnavailable(unavailableConcurso, true)}
                  className="w-full py-3 px-4 rounded-[8px] bg-secondary text-secondary-foreground hover:bg-border font-semibold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Briefcase size={14} />
                  <span>Escolher Área de Candidatura e Continuar</span>
                </button>

                <button
                  onClick={() => {
                    setUnavailableConcurso(null);
                    setActiveCategory('decorrer');
                  }}
                  className="w-full py-2.5 px-4 text-xs font-bold text-muted-foreground hover:text-foreground text-center cursor-pointer"
                >
                  ← Ver Concursos em Decorrer ({activeContestCopy})
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Request Concurso Modal */}
      <AnimatePresence>
        {showRequestModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-card border border-border rounded-[8px] p-5 sm:p-6 max-w-md w-full shadow-modal relative"
            >
              <button
                onClick={() => setShowRequestModal(false)}
                className="absolute top-4 right-4 text-muted-foreground hover:text-foreground p-1 rounded-full"
              >
                <X size={18} />
              </button>

              <div className="w-12 h-12 rounded-[8px] bg-primary/10 text-primary flex items-center justify-center mb-4">
                <Building2 size={24} />
              </div>

              <h3 className="text-xl font-bold text-foreground mb-2">
                Solicitar Novo Concurso
              </h3>
              <p className="text-xs text-muted-foreground mb-6">
                Informe qual concurso público de Angola gostaria de ver adicionado à nossa plataforma.
              </p>

              {requestSubmitted ? (
                <div className="p-4 rounded-[8px] bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-center font-bold text-sm">
                  ✓ Solicitação enviada com sucesso! Nossa equipe analisará em breve.
                </div>
              ) : (
                <form onSubmit={handleSendRequest} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-foreground mb-1">
                      Nome do Concurso ou Ministério
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Ex: Ministério dos Transportes, Sonangol, etc."
                      value={requestedConcursoName}
                      onChange={(e) => setRequestedConcursoName(e.target.value)}
                      className="w-full px-4 py-3 bg-background border border-border rounded-[8px] text-sm focus:ring-2 focus:ring-primary focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-[8px] bg-primary text-primary-foreground font-bold text-sm shadow-md hover:opacity-90 transition-opacity"
                  >
                    Enviar Sugestão
                  </button>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
