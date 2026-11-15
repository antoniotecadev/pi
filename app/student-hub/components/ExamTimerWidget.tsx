'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Timer,
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
  Maximize2,
  Clock,
  Bell,
  Brain,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Lock
} from 'lucide-react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { examTimerStore, useExamTimer, useExamTimerOwner, claimEffectsOwner, type PsychQuestion } from '@/lib/exam-timer-store';

export interface ExamTimerWidgetProps {
  className?: string;
  onTimerComplete?: () => void;
  autoStartToken?: number;
  activeContestId?: string;
  initialIsPremium?: boolean;
}

const psychCategoriesByTrack: Record<string, string[]> = {
  minint: ['matematica-raciocinio', 'portugues', 'minint-seguranca', 'direito-administracao'],
  minsa: ['matematica-raciocinio', 'portugues', 'minsa-saude', 'ciencias-naturais'],
  med: ['matematica-raciocinio', 'portugues', 'med-educacao', 'ciencias-naturais'],
  mintrans: ['matematica-raciocinio', 'portugues', 'mintrans-transportes', 'direito-administracao'],
  agt: ['matematica-raciocinio', 'portugues', 'economia-financas', 'direito-administracao'],
  bna: ['matematica-raciocinio', 'portugues', 'economia-financas', 'direito-administracao'],
  inss: ['matematica-raciocinio', 'portugues', 'economia-financas', 'direito-administracao'],
  tribunal: ['matematica-raciocinio', 'portugues', 'direito-administracao', 'cultura-geral'],
  inefop: ['matematica-raciocinio', 'portugues', 'med-educacao', 'gestao-marketing'],
};

export default function ExamTimerWidget({ className = '', onTimerComplete, autoStartToken = 0, activeContestId = 'minint', initialIsPremium = false }: ExamTimerWidgetProps) {
  const router = useRouter();
  const [isPremium, setIsPremium] = useState(initialIsPremium);
  const s = useExamTimer();
  const isOwner = useExamTimerOwner();

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const formatPsychTime = (seconds: number) => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;

  const finishPsychTest = useCallback(() => {
    const snapshot = examTimerStore.getSnapshot();
    examTimerStore.set({ psychFinished: true, psychTimeLeft: 0 });
    const score = snapshot.psychQuestions.reduce((total, question) => total + (snapshot.psychAnswers[question.id] === question.correta ? 1 : 0), 0);
    examTimerStore.set({ psychScore: score });
    if (typeof window !== 'undefined') {
      localStorage.setItem(`preparacao_psychotecnico_${activeContestId}_${snapshot.testType}`, JSON.stringify({ score, total: snapshot.psychQuestions.length, completedAt: new Date().toISOString() }));
    }
  }, [activeContestId]);

  useEffect(() => {
    if (!isOwner) return;
    if (!s.showPsychTest || s.psychFinished || s.psychTimeLeft <= 0) return;
    const interval = window.setInterval(() => {
      const current = examTimerStore.getSnapshot().psychTimeLeft;
      if (current <= 1) {
        window.clearInterval(interval);
        finishPsychTest();
        examTimerStore.set({ psychTimeLeft: 0 });
      } else {
        examTimerStore.set({ psychTimeLeft: current - 1 });
      }
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isOwner, finishPsychTest, s.psychFinished, s.psychTimeLeft, s.showPsychTest]);

  // No MININT, o teste da trilha usa o motor de exame novo (5 matérias
  // obrigatórias, perguntas comentadas, tempo por pergunta) em /simulado.
  // A prova psicotécnica do MININT já foi realizada: no MININT só existe o
  // simulado das matérias (sem separador "Psicotécnico").
  const usesMinintSimulator = activeContestId === 'minint';
  const isTrailTest = usesMinintSimulator || s.testType === 'trilha';

  const startPsychTest = async () => {
    if (usesMinintSimulator) {
      examTimerStore.set({ isOpen: false });
      router.push('/simulado');
      return;
    }
    const snapshot = examTimerStore.getSnapshot();
    examTimerStore.set({
      psychLoading: true,
      psychFinished: false,
      psychError: null,
      psychAnswers: {},
      psychIndex: 0,
      psychTimeLeft: snapshot.durationMinutes * 60,
      showPsychTest: true,
    });
    try {
      const categories = s.testType === 'psicotecnico'
        ? ['matematica-raciocinio']
        : (psychCategoriesByTrack[activeContestId] || psychCategoriesByTrack.minint);
      const results = await Promise.all(categories.map(async (category) => {
        const response = await fetch(`/api/question-bank?category=${encodeURIComponent(category)}&limit=${s.targetQuestions}&seed=${encodeURIComponent(`${activeContestId}-${Date.now()}-${category}`)}`);
        if (response.status === 403) {
          const data = await response.json().catch(() => null) as { error?: string; needsPremium?: boolean } | null;
          if (data?.needsPremium) {
            toast.error(data.error || 'Acesso premium necessário para continuar.', {
              description: 'Redirecionando para o plano premium...',
            });
            router.push('/premium-access-payment-screen');
            return null;
          }
          return [] as PsychQuestion[];
        }
        if (!response.ok) return [] as PsychQuestion[];
        const data = await response.json() as { questions?: PsychQuestion[] };
        return data.questions || [];
      }));
      if (results.includes(null)) {
        examTimerStore.set({ psychLoading: false, showPsychTest: false });
        return;
      }
      const questions = (results as PsychQuestion[][]).flat().sort(() => Math.random() - 0.5).slice(0, s.targetQuestions);
      examTimerStore.set({ psychQuestions: questions });
      if (questions.length === 0) {
        toast.error('Não foi possível carregar o teste.');
        examTimerStore.set({
          psychLoading: false,
          psychError: 'Não foi possível carregar as questões. Verifica a tua ligação e tenta novamente.',
        });
        return;
      }
    } catch {
      toast.error('Não foi possível carregar o teste.');
      examTimerStore.set({
        psychLoading: false,
        psychError: 'Não foi possível carregar as questões. Verifica a tua ligação e tenta novamente.',
      });
      return;
    } finally {
      examTimerStore.set({ psychLoading: false });
    }
  };

  useEffect(() => {
    if (!autoStartToken || !isOwner) return;

    const timer = window.setTimeout(() => {
      const examMinutes = 90;
      const examQuestions = 60;
      examTimerStore.set({
        durationMinutes: examMinutes,
        targetQuestions: examQuestions,
        timeLeft: examMinutes * 60,
        isOpen: true,
        isRunning: true,
      });
      toast.success('Sessão de exame iniciada!', {
        description: `Tens ${examMinutes} minutos para resolver ${examQuestions} questões.`,
      });
    }, 0);

    return () => window.clearTimeout(timer);
  }, [autoStartToken, isOwner]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    let cancelled = false;
    void fetch('/api/auth/me')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data?.user) return;
        setIsPremium(Boolean(data.user.isPremium));
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [initialIsPremium]);

  // Web Audio API Synthesizer for soft alert ticks & completion chime
  const playAlarmSound = useCallback(() => {
    if (!examTimerStore.getSnapshot().soundEnabled || typeof window === 'undefined') return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();

      // Play 3 urgent chimes
      [0, 0.2, 0.4, 0.6].forEach((delay, index) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = index % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(index === 3 ? 880 : 587.33, ctx.currentTime + delay);
        
        gain.gain.setValueAtTime(0.3, ctx.currentTime + delay);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + 0.18);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + delay);
        osc.stop(ctx.currentTime + delay + 0.2);
      });
    } catch {
      // Audio fallback
    }
  }, []);

  // Sync timer countdown
  useEffect(() => {
    if (!isOwner) return;
    claimEffectsOwner();
    if (s.isRunning) {
      const endTime = Math.floor(Date.now() / 1000) + s.timeLeft;
      
      // Save state
      if (typeof window !== 'undefined') {
        localStorage.setItem(
          'preparacao_exam_timer',
          JSON.stringify({
            endTime,
            durationMinutes: s.durationMinutes,
            targetQuestions: s.targetQuestions,
            isRunning: true,
            soundEnabled: s.soundEnabled
          })
        );
      }

      timerRef.current = setInterval(() => {
        const now = Math.floor(Date.now() / 1000);
        const remaining = endTime - now;

        if (remaining <= 0) {
          examTimerStore.set({ timeLeft: 0, isRunning: false });
          if (timerRef.current) clearInterval(timerRef.current);
          
          if (typeof window !== 'undefined') {
            localStorage.removeItem('preparacao_exam_timer');
          }

          playAlarmSound();
          examTimerStore.set({ showCompletionModal: true });
          toast.error('⏰ Tempo Esgotado para o Simulado!', {
            description: 'Conclua a marcação do seu cartão de respostas no portal.'
          });

          if (onTimerComplete) {
            onTimerComplete();
          }
        } else {
          examTimerStore.set({ timeLeft: remaining });
        }
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
      if (typeof window !== 'undefined' && s.timeLeft > 0) {
        localStorage.setItem(
          'preparacao_exam_timer',
          JSON.stringify({
            timeLeft: s.timeLeft,
            durationMinutes: s.durationMinutes,
            targetQuestions: s.targetQuestions,
            isRunning: false,
            soundEnabled: s.soundEnabled
          })
        );
      }
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isOwner, s.isRunning, s.timeLeft, s.durationMinutes, s.targetQuestions, s.soundEnabled, onTimerComplete, playAlarmSound]);

  const handleStart = () => {
    const snapshot = examTimerStore.getSnapshot();
    if (snapshot.timeLeft <= 0) {
      const newSeconds = snapshot.durationMinutes * 60;
      examTimerStore.set({ timeLeft: newSeconds });
    }
    examTimerStore.set({ isRunning: true });
    toast.success('Cronómetro de Exame Iniciado!', {
      description: `Tens ${snapshot.durationMinutes} minutos para resolver ${snapshot.targetQuestions} questões.`
    });
  };

  const handlePause = () => {
    examTimerStore.set({ isRunning: false });
    toast.info('Cronómetro Pausado');
  };

  const handleReset = () => {
    const newSeconds = examTimerStore.getSnapshot().durationMinutes * 60;
    examTimerStore.set({ isRunning: false, timeLeft: newSeconds });
    if (typeof window !== 'undefined') {
      localStorage.removeItem('preparacao_exam_timer');
    }
    toast.info('Cronómetro Reiniciado');
  };

  const selectDuration = (mins: number, defaultQuestions: number) => {
    examTimerStore.set({ isRunning: false, durationMinutes: mins, timeLeft: mins * 60, targetQuestions: defaultQuestions });
  };

  const closePsychTest = () => {
    const snapshot = examTimerStore.getSnapshot();
    examTimerStore.set({
      showPsychTest: false,
      psychFinished: false,
      psychAnswers: {},
      psychIndex: 0,
      psychQuestions: [],
      psychTimeLeft: snapshot.durationMinutes * 60,
    });
  };

  // Format MM:SS or HH:MM:SS
  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hrs > 0) {
      return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const totalSeconds = s.durationMinutes * 60;
  const progressPercent = totalSeconds > 0 ? Math.max(0, Math.min(100, (s.timeLeft / totalSeconds) * 100)) : 0;
  const isUrgent = s.timeLeft > 0 && s.timeLeft <= 300; // Last 5 minutes
  const isCritical = s.timeLeft > 0 && s.timeLeft <= 60; // Last 60 seconds

  // Average pace per question
  const paceSecondsPerQuestion = s.targetQuestions > 0 ? Math.round(totalSeconds / s.targetQuestions) : 0;

  return (
    <div className={`relative ${className}`}>
      {/* Header Button Trigger */}
      <button
        id="toggle-exam-timer-btn"
        onClick={() => examTimerStore.set({ isOpen: !examTimerStore.getSnapshot().isOpen })}
        className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-700 transition-all cursor-pointer ${
          s.isRunning
            ? isUrgent
              ? 'bg-red-500/15 border-red-500/40 text-red-600 dark:text-red-400 animate-pulse shadow-sm'
              : 'bg-amber-500/15 border-amber-500/40 text-amber-600 dark:text-amber-400 shadow-sm'
            : s.isOpen
            ? 'bg-primary text-primary-foreground border-primary'
            : 'bg-card text-foreground border-border hover:bg-muted'
        }`}
        title="Simulador de Pressão de Tempo em Exames"
      >
        <Timer size={14} className={s.isRunning ? 'animate-spin-slow' : ''} />
        <span className="font-mono font-800 tracking-tight">
          {s.isRunning || s.timeLeft < totalSeconds ? formatTime(s.timeLeft) : 'Tempo de Exame'}
        </span>
        {s.isRunning && (
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
        )}
      </button>

      {/* Floating / Sticky Bar when Timer is Running and Minimized */}
      {s.isRunning && s.isMinimizedBar && (
        <div className="fixed bottom-float right-4 z-40 bg-card/95 backdrop-blur-md border border-border shadow-2xl rounded-[8px] p-3 flex items-center gap-3 animate-slide-up">
          <div className="flex items-center gap-2">
            <Timer size={16} className={`text-primary ${isUrgent ? 'text-red-500 animate-pulse' : ''}`} />
            <span className={`font-mono font-900 text-sm ${isUrgent ? 'text-red-500' : 'text-foreground'}`}>
              {formatTime(s.timeLeft)}
            </span>
          </div>

          <button
            onClick={handlePause}
            className="p-1.5 rounded-lg bg-muted hover:bg-card text-foreground cursor-pointer"
            title="Pausar"
          >
            <Pause size={14} />
          </button>

          <button
            onClick={() => {
              examTimerStore.set({ isMinimizedBar: false, isOpen: true });
            }}
            className="p-1.5 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 cursor-pointer"
            title="Expandir Painel"
          >
            <Maximize2 size={14} />
          </button>
        </div>
      )}

      {/* Main Timer Dropdown / Panel */}
      {s.isOpen && (
        <div
          aria-hidden
          className="fixed inset-0 z-40 bg-black/40 sm:hidden"
          onClick={() => examTimerStore.set({ isOpen: false })}
        />
      )}
      {s.isOpen && (
        <div
          role="dialog"
          aria-label="Simulador de Tempo de Exame"
          className="fixed inset-x-0 bottom-0 z-50 max-h-[85dvh] overflow-y-auto overscroll-contain rounded-t-3xl pb-safe sm:absolute sm:inset-x-auto sm:bottom-auto sm:right-0 sm:top-12 sm:w-96 sm:max-h-[calc(100dvh-6rem)] sm:rounded-3xl sm:pb-5 bg-card border border-border shadow-2xl p-5 space-y-5 animate-scale-up"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-border/60 pb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-[8px] bg-primary/15 text-primary flex items-center justify-center font-800">
                <Timer size={18} />
              </div>
              <div>
                <h4 className="font-800 text-sm text-foreground">Simulador de Tempo de Exame</h4>
                <p className="text-[11px] text-muted-foreground">Treino de ritmo para Concursos Públicos</p>
              </div>
            </div>

            <button
              onClick={() => examTimerStore.set({ isOpen: false })}
              className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
            >
              <X size={16} />
            </button>
          </div>

          {/* Big Timer Display */}
          <div className={`rounded-[8px] p-6 text-center border relative overflow-hidden transition-colors ${
            isCritical
              ? 'bg-red-500/10 border-red-500/30 text-red-600 dark:text-red-400'
              : isUrgent
              ? 'bg-amber-500/10 border-amber-500/30 text-amber-600 dark:text-amber-400'
              : 'bg-muted/40 border-border/80 text-foreground'
          }`}>
            <span className="text-xs font-700 uppercase tracking-widest text-muted-foreground block mb-1">
              {s.isRunning ? 'Tempo Restante' : 'Duração Configurada'}
            </span>

            <div className="text-4xl sm:text-5xl font-mono font-900 tracking-tight my-1">
              {formatTime(s.timeLeft)}
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-border/60 h-2 rounded-full overflow-hidden mt-3">
              <div
                className={`h-full transition-all duration-500 ${
                  isUrgent ? 'bg-red-500' : 'bg-primary'
                }`}
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-[11px] text-muted-foreground font-600 mt-2">
              <span>Ritmo Recomendado: ~{paceSecondsPerQuestion}s por questão</span>
              <span>{Math.round(progressPercent)}% Restante</span>
            </div>
          </div>

          <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-primary/15 text-primary flex items-center justify-center shrink-0">
                <Brain size={18} />
              </div>
              <div className="min-w-0 flex-1">
                <h5 className="text-sm font-800 text-foreground">Treino Rápido Focado</h5>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  Pratica com testes adaptados de acordo com os parâmetros configurados.
                </p>
              </div>
            </div>

            {/* Test Type Tabs (não aplicável ao MININT) */}
            {!usesMinintSimulator && (
            <div className="flex rounded-xl bg-muted/60 p-1 text-[11px]">
              <button
                type="button"
                onClick={() => examTimerStore.set({ testType: 'psicotecnico' })}
                className={`flex-1 py-1.5 rounded-lg font-800 transition-all cursor-pointer text-center ${
                  s.testType === 'psicotecnico'
                    ? 'bg-card text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Psicotécnico
              </button>
              <button
                type="button"
                onClick={() => examTimerStore.set({ testType: 'trilha' })}
                className={`flex-1 py-1.5 rounded-lg font-800 transition-all cursor-pointer text-center ${
                  s.testType === 'trilha'
                    ? 'bg-card text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Baseado na Trilha
              </button>
            </div>
            )}

            {/* Dynamic Description and Param Info */}
            <div className="space-y-2 pt-1">
              <p className="text-[11px] text-muted-foreground leading-normal">
                {!isTrailTest
                  ? 'Perguntas de lógica, matemática e raciocínio para avaliar a tua atenção e rapidez de raciocínio.'
                  : usesMinintSimulator
                    ? 'Abre o Simulado MININT: perguntas das 5 matérias obrigatórias, comentadas, com tempo por pergunta e relatório por matéria.'
                    : `Simulado completo baseado nos conteúdos da trilha do concurso do ${activeContestId.toUpperCase()}.`}
              </p>
              
              {!usesMinintSimulator && (
                <div className="flex items-center gap-2 text-[10px] text-primary/80 font-700 bg-primary/10 border border-primary/20 rounded-lg px-2.5 py-1.5">
                  <Clock size={12} />
                  <span>Configurado: {s.durationMinutes} min ({s.targetQuestions} questões)</span>
                </div>
              )}
            </div>

            <button
              onClick={startPsychTest}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-primary px-3 py-2.5 text-xs font-800 text-primary-foreground transition-opacity hover:opacity-90 cursor-pointer shadow-sm"
            >
              <Brain size={14} />
              {usesMinintSimulator
                ? 'Abrir Simulado MININT'
                : s.testType === 'psicotecnico' ? 'Começar teste psicotécnico' : 'Começar teste da trilha'}
            </button>
          </div>

          {/* Presets Grid */}
          {!s.isRunning && (
            <div className="space-y-2">
              <span className="text-xs font-700 text-foreground block">Duração e Metas Pré-definidas:</span>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { mins: 15, questions: 10, label: '15 min (10 Questões)' },
                  { mins: 30, questions: 20, label: '30 min (20 Questões)' },
                  { mins: 60, questions: 40, label: '60 min (40 Questões)' },
                  { mins: 90, questions: 60, label: '90 min (60 questões)' },
                ].map((p) => {
                  const locked = !isPremium && p.mins > 15;
                  return (
                    <button
                      key={p.mins}
                      onClick={() => {
                        if (locked) {
                          toast.error('Simulado premium', {
                            description: 'Só utilizadores premium podem selecionar esta duração.',
                          });
                          router.push('/premium-access-payment-screen');
                          return;
                        }
                        selectDuration(p.mins, p.questions);
                      }}
                      className={`p-2.5 rounded-xl border text-left text-xs transition-all ${
                        locked
                          ? 'bg-muted/40 border-dashed border-border text-muted-foreground opacity-70 cursor-not-allowed'
                          : s.durationMinutes === p.mins
                          ? 'bg-primary/10 border-primary text-primary font-800 cursor-pointer'
                          : 'bg-card border-border text-foreground hover:bg-muted cursor-pointer'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-800">{p.label}</span>
                        {locked && <Lock size={12} className="text-amber-500 shrink-0" />}
                      </div>
                      <div className="text-[10px] text-muted-foreground font-500">
                        Simulado para {p.questions} questões
                      </div>
                      {locked && (
                        <div className="mt-1 inline-flex items-center gap-1 text-[9px] font-800 uppercase tracking-wide text-amber-600 bg-amber-500/10 border border-amber-500/30 rounded-md px-1.5 py-0.5">
                          Premium
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Control Buttons */}
          <div className="flex items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-2">
              {!s.isRunning ? (
                <button
                  id="start-exam-timer-btn"
                  onClick={handleStart}
                  className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground px-5 py-2.5 rounded-xl text-xs font-800 transition-all cursor-pointer shadow-md active:scale-95"
                >
                  <Play size={15} className="fill-current" />
                  Iniciar
                </button>
              ) : (
                <button
                  onClick={handlePause}
                  className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white px-5 py-2.5 rounded-xl text-xs font-800 transition-all cursor-pointer shadow-md active:scale-95"
                >
                  <Pause size={15} className="fill-current" />
                  Pausar
                </button>
              )}

              <button
                onClick={handleReset}
                className="p-2.5 rounded-xl bg-muted hover:bg-card border border-border text-muted-foreground hover:text-foreground transition-all cursor-pointer"
                title="Reiniciar Tempo"
              >
                <RotateCcw size={15} />
              </button>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => examTimerStore.set({ soundEnabled: !examTimerStore.getSnapshot().soundEnabled })}
                className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                  s.soundEnabled
                    ? 'bg-primary/10 border-primary/30 text-primary'
                    : 'bg-muted border-border text-muted-foreground'
                }`}
                title={s.soundEnabled ? 'Avisos de Áudio Ativos' : 'Áudio Desativado'}
              >
                {s.soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
              </button>

              {s.isRunning && (
                <button
                  onClick={() => {
                    examTimerStore.set({ isMinimizedBar: true, isOpen: false });
                  }}
                  className="p-2.5 rounded-xl bg-muted hover:bg-card border border-border text-muted-foreground hover:text-foreground transition-all cursor-pointer"
                  title="Minimizar em barra flutuante"
                >
                  <Clock size={15} />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {s.showPsychTest && (
        <div className="fixed inset-0 z-50 bg-foreground/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="relative bg-card border border-border rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-5 sm:p-7 shadow-2xl animate-scale-up">
            <button
              onClick={closePsychTest}
              className="absolute top-3 right-3 z-10 p-2 rounded-lg bg-muted/80 hover:bg-muted border border-border text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              title="Fechar teste"
              aria-label="Fechar teste"
            >
              <X size={16} />
            </button>
            {s.psychLoading ? (
              <div className="min-h-64 flex flex-col items-center justify-center gap-3 text-center">
                <Loader2 size={28} className="text-primary animate-spin" />
                <p className="text-sm font-800 text-foreground">
                  {s.testType === 'psicotecnico'
                    ? 'A preparar o teste psicotécnico...'
                    : `A preparar o teste da trilha ${activeContestId.toUpperCase()}...`}
                </p>
              </div>
            ) : s.psychError ? (
              <div className="text-center py-8 space-y-4">
                <div className="w-16 h-16 rounded-3xl bg-red-500/15 text-red-500 flex items-center justify-center mx-auto">
                  <X size={34} />
                </div>
                <div>
                  <h3 className="text-xl font-900 text-foreground">Não foi possível carregar o teste</h3>
                  <p className="text-sm text-muted-foreground mt-1">{s.psychError}</p>
                </div>
                <button onClick={startPsychTest} className="px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-800 cursor-pointer">
                  Tentar novamente
                </button>
              </div>
            ) : s.psychFinished ? (
              <div className="text-center py-6 space-y-4">
                <div className="w-16 h-16 rounded-3xl bg-emerald-500/15 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 size={34} />
                </div>
                <div>
                  <h3 className="text-xl font-900 text-foreground">Teste concluído</h3>
                  <p className="text-sm text-muted-foreground mt-1">Resultado: <strong className="text-foreground">{s.psychScore} de {s.psychQuestions.length}</strong> ({s.psychQuestions.length ? Math.round((s.psychScore / s.psychQuestions.length) * 100) : 0}%).</p>
                </div>
                <p className="text-xs text-muted-foreground">O resultado foi guardado no teu histórico local de preparação.</p>
                <button onClick={() => examTimerStore.set({ showPsychTest: false })} className="px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-800 cursor-pointer">Fechar</button>
              </div>
            ) : s.psychQuestions.length > 0 ? (
              <div className="space-y-5">
                <div className="flex items-center justify-between gap-3 border-b border-border pb-4">
                  <div>
                    <p className="text-[10px] uppercase tracking-widest text-primary font-900">
                      {s.testType === 'psicotecnico'
                        ? 'Teste Psicotécnico'
                        : `Teste da Trilha · ${activeContestId.toUpperCase()}`}
                    </p>
                    <h3 className="text-lg font-900 text-foreground">Questão {s.psychIndex + 1} de {s.psychQuestions.length}</h3>
                  </div>
                  <span className="font-mono text-sm font-900 text-amber-600">{formatPsychTime(s.psychTimeLeft)}</span>
                </div>

                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-primary transition-all" style={{ width: `${((s.psychIndex + 1) / s.psychQuestions.length) * 100}%` }} />
                </div>

                <div className="space-y-4">
                  <p className="text-base font-700 leading-relaxed text-foreground">{s.psychQuestions[s.psychIndex].pergunta}</p>
                  <div className="grid gap-2">
                    {s.psychQuestions[s.psychIndex].opcoes.map((option) => {
                      const selected = s.psychAnswers[s.psychQuestions[s.psychIndex].id] === option.id;
                      return (
                        <button
                          key={option.id}
                          onClick={() => examTimerStore.set({ psychAnswers: { ...s.psychAnswers, [s.psychQuestions[s.psychIndex].id]: option.id } })}
                          className={`text-left rounded-xl border px-4 py-3 text-sm transition-colors cursor-pointer ${selected ? 'border-primary bg-primary/10 text-primary font-700' : 'border-border bg-card hover:bg-muted text-foreground'}`}
                        >
                          <span className="font-900 mr-2">{option.id.toUpperCase()})</span>{option.texto}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 pt-2">
                  <button disabled={s.psychIndex === 0} onClick={() => examTimerStore.set({ psychIndex: s.psychIndex - 1 })} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-border text-xs font-800 text-muted-foreground disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"><ChevronLeft size={14} />Anterior</button>
                  {s.psychIndex === s.psychQuestions.length - 1 ? (
                    <button onClick={finishPsychTest} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-800 cursor-pointer">Concluir teste</button>
                  ) : (
                    <button onClick={() => examTimerStore.set({ psychIndex: s.psychIndex + 1 })} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-800 cursor-pointer">Próxima <ChevronRight size={14} /></button>
                  )}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* Completion Modal Overlay */}
      {s.showCompletionModal && (
        <div className="fixed inset-0 z-50 bg-foreground/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-3xl max-w-md w-full p-6 text-center shadow-2xl space-y-5 animate-scale-up">
            <div className="w-16 h-16 rounded-3xl bg-red-500/15 text-red-500 flex items-center justify-center mx-auto text-2xl font-800">
              <Bell size={32} className="animate-bounce" />
            </div>

            <div className="space-y-2">
              <h3 className="text-xl font-900 text-foreground">Tempo Esgotado! ⏰</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                O tempo configurado de <strong className="text-foreground">{s.durationMinutes} minutos</strong> para a resolução de exames terminou. Reveja as tuas respostas!
              </p>
            </div>

            <div className="bg-muted/50 border border-border rounded-[8px] p-4 text-left space-y-2 text-xs">
              <div className="flex items-center justify-between text-muted-foreground">
                <span>Duração Total:</span>
                <span className="font-800 text-foreground">{s.durationMinutes} minutos</span>
              </div>
              <div className="flex items-center justify-between text-muted-foreground">
                <span>Meta de Questões:</span>
                <span className="font-800 text-foreground">{s.targetQuestions} questões</span>
              </div>
              <div className="flex items-center justify-between text-muted-foreground">
                <span>Ritmo Calculado:</span>
                <span className="font-800 text-foreground">~{paceSecondsPerQuestion}s por questão</span>
              </div>
            </div>

            <button
              onClick={() => examTimerStore.set({ showCompletionModal: false })}
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground py-3 rounded-xl font-800 text-xs transition-all cursor-pointer shadow-md"
            >
              Concluir & Revisar Exercícios
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
