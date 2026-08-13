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
  Loader2
} from 'lucide-react';
import { toast } from 'sonner';

export interface ExamTimerWidgetProps {
  className?: string;
  onTimerComplete?: () => void;
  autoStartToken?: number;
  activeContestId?: string;
}

interface PsychQuestion {
  id: string;
  pergunta: string;
  opcoes: { id: string; texto: string }[];
  correta: string;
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

function getSavedTimerState() {
  if (typeof window === 'undefined') return null;
  try {
    const saved = localStorage.getItem('preparacao_exam_timer');
    if (!saved) return null;
    return JSON.parse(saved);
  } catch {
    return null;
  }
}

export default function ExamTimerWidget({ className = '', onTimerComplete, autoStartToken = 0, activeContestId = 'minint' }: ExamTimerWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  
  const [durationMinutes, setDurationMinutes] = useState<number>(() => {
    const saved = getSavedTimerState();
    return saved?.durationMinutes || 30;
  });

  const [targetQuestions, setTargetQuestions] = useState<number>(() => {
    const saved = getSavedTimerState();
    return saved?.targetQuestions || 20;
  });

  const [timeLeft, setTimeLeft] = useState<number>(() => {
    const saved = getSavedTimerState();
    if (saved?.endTime && saved?.isRunning) {
      const remaining = saved.endTime - Math.floor(Date.now() / 1000);
      return remaining > 0 ? remaining : 0;
    }
    if (saved?.timeLeft !== undefined) {
      return saved.timeLeft;
    }
    return 30 * 60;
  });

  const [isRunning, setIsRunning] = useState<boolean>(() => {
    const saved = getSavedTimerState();
    if (saved?.endTime && saved?.isRunning) {
      const remaining = saved.endTime - Math.floor(Date.now() / 1000);
      return remaining > 0;
    }
    return false;
  });

  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [showCompletionModal, setShowCompletionModal] = useState<boolean>(() => {
    const saved = getSavedTimerState();
    if (saved?.endTime && saved?.isRunning) {
      const remaining = saved.endTime - Math.floor(Date.now() / 1000);
      return remaining <= 0;
    }
    return false;
  });
  const [isMinimizedBar, setIsMinimizedBar] = useState<boolean>(false);
  const [showPsychTest, setShowPsychTest] = useState(false);
  const [testType, setTestType] = useState<'psicotecnico' | 'trilha'>('psicotecnico');
  const [psychQuestions, setPsychQuestions] = useState<PsychQuestion[]>([]);
  const [psychAnswers, setPsychAnswers] = useState<Record<string, string>>({});
  const [psychIndex, setPsychIndex] = useState(0);
  const [psychTimeLeft, setPsychTimeLeft] = useState(20 * 60);
  const [psychLoading, setPsychLoading] = useState(false);
  const [psychFinished, setPsychFinished] = useState(false);
  const [psychScore, setPsychScore] = useState(0);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const formatPsychTime = (seconds: number) => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;

  const finishPsychTest = useCallback(() => {
    setPsychFinished(true);
    setPsychTimeLeft(0);
    const score = psychQuestions.reduce((total, question) => total + (psychAnswers[question.id] === question.correta ? 1 : 0), 0);
    setPsychScore(score);
    if (typeof window !== 'undefined') {
      localStorage.setItem(`preparacao_psychotecnico_${activeContestId}_${testType}`, JSON.stringify({ score, total: psychQuestions.length, completedAt: new Date().toISOString() }));
    }
  }, [activeContestId, psychAnswers, psychQuestions, testType]);

  useEffect(() => {
    if (!showPsychTest || psychFinished || psychTimeLeft <= 0) return;
    const interval = window.setInterval(() => {
      setPsychTimeLeft((current) => {
        if (current <= 1) {
          window.clearInterval(interval);
          finishPsychTest();
          return 0;
        }
        return current - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [finishPsychTest, psychFinished, psychTimeLeft, showPsychTest]);

  const startPsychTest = async () => {
    setPsychLoading(true);
    setPsychFinished(false);
    setPsychAnswers({});
    setPsychIndex(0);
    setPsychTimeLeft(durationMinutes * 60);
    setShowPsychTest(true);
    try {
      const categories = testType === 'psicotecnico'
        ? ['matematica-raciocinio']
        : (psychCategoriesByTrack[activeContestId] || psychCategoriesByTrack.minint);
      const results = await Promise.all(categories.map(async (category) => {
        const response = await fetch(`/api/question-bank?category=${encodeURIComponent(category)}&limit=${targetQuestions}&seed=${encodeURIComponent(`${activeContestId}-${Date.now()}-${category}`)}`);
        if (!response.ok) return [] as PsychQuestion[];
        const data = await response.json() as { questions?: PsychQuestion[] };
        return data.questions || [];
      }));
      const questions = results.flat().sort(() => Math.random() - 0.5).slice(0, targetQuestions);
      setPsychQuestions(questions);
      if (questions.length === 0) {
        toast.error('Não foi possível carregar o teste.');
        setShowPsychTest(false);
      }
    } catch {
      toast.error('Não foi possível carregar o teste.');
      setShowPsychTest(false);
    } finally {
      setPsychLoading(false);
    }
  };

  useEffect(() => {
    if (!autoStartToken) return;

    const timer = window.setTimeout(() => {
      const examMinutes = 90;
      const examQuestions = 60;
      setDurationMinutes(examMinutes);
      setTargetQuestions(examQuestions);
      setTimeLeft(examMinutes * 60);
      setIsOpen(true);
      setIsRunning(true);
      toast.success('Sessão de exame iniciada!', {
        description: `Tens ${examMinutes} minutos para resolver ${examQuestions} questões.`,
      });
    }, 0);

    return () => window.clearTimeout(timer);
  }, [autoStartToken]);

  // Web Audio API Synthesizer for soft alert ticks & completion chime
  const playAlarmSound = useCallback(() => {
    if (!soundEnabled || typeof window === 'undefined') return;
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
  }, [soundEnabled]);

  // Sync timer countdown
  useEffect(() => {
    if (isRunning) {
      const endTime = Math.floor(Date.now() / 1000) + timeLeft;
      
      // Save state
      if (typeof window !== 'undefined') {
        localStorage.setItem(
          'preparacao_exam_timer',
          JSON.stringify({
            endTime,
            durationMinutes,
            targetQuestions,
            isRunning: true,
            soundEnabled
          })
        );
      }

      timerRef.current = setInterval(() => {
        const now = Math.floor(Date.now() / 1000);
        const remaining = endTime - now;

        if (remaining <= 0) {
          setTimeLeft(0);
          setIsRunning(false);
          if (timerRef.current) clearInterval(timerRef.current);
          
          if (typeof window !== 'undefined') {
            localStorage.removeItem('preparacao_exam_timer');
          }

          playAlarmSound();
          setShowCompletionModal(true);
          toast.error('⏰ Tempo Esgotado para o Simulado!', {
            description: 'Conclua a marcação do seu cartão de respostas no portal.'
          });

          if (onTimerComplete) {
            onTimerComplete();
          }
        } else {
          setTimeLeft(remaining);
        }
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
      if (typeof window !== 'undefined' && timeLeft > 0) {
        localStorage.setItem(
          'preparacao_exam_timer',
          JSON.stringify({
            timeLeft,
            durationMinutes,
            targetQuestions,
            isRunning: false,
            soundEnabled
          })
        );
      }
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning, timeLeft, durationMinutes, targetQuestions, soundEnabled, onTimerComplete, playAlarmSound]);

  const handleStart = () => {
    if (timeLeft <= 0) {
      const newSeconds = durationMinutes * 60;
      setTimeLeft(newSeconds);
    }
    setIsRunning(true);
    toast.success('Cronómetro de Exame Iniciado!', {
      description: `Tens ${durationMinutes} minutos para resolver ${targetQuestions} questões.`
    });
  };

  const handlePause = () => {
    setIsRunning(false);
    toast.info('Cronómetro Pausado');
  };

  const handleReset = () => {
    setIsRunning(false);
    const newSeconds = durationMinutes * 60;
    setTimeLeft(newSeconds);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('preparacao_exam_timer');
    }
    toast.info('Cronómetro Reiniciado');
  };

  const selectDuration = (mins: number, defaultQuestions: number) => {
    setIsRunning(false);
    setDurationMinutes(mins);
    setTimeLeft(mins * 60);
    setTargetQuestions(defaultQuestions);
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

  const totalSeconds = durationMinutes * 60;
  const progressPercent = totalSeconds > 0 ? Math.max(0, Math.min(100, (timeLeft / totalSeconds) * 100)) : 0;
  const isUrgent = timeLeft > 0 && timeLeft <= 300; // Last 5 minutes
  const isCritical = timeLeft > 0 && timeLeft <= 60; // Last 60 seconds

  // Average pace per question
  const paceSecondsPerQuestion = targetQuestions > 0 ? Math.round(totalSeconds / targetQuestions) : 0;

  return (
    <div className={`relative ${className}`}>
      {/* Header Button Trigger */}
      <button
        id="toggle-exam-timer-btn"
        onClick={() => setIsOpen((v) => !v)}
        className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-700 transition-all cursor-pointer ${
          isRunning
            ? isUrgent
              ? 'bg-red-500/15 border-red-500/40 text-red-600 dark:text-red-400 animate-pulse shadow-sm'
              : 'bg-amber-500/15 border-amber-500/40 text-amber-600 dark:text-amber-400 shadow-sm'
            : isOpen
            ? 'bg-primary text-primary-foreground border-primary'
            : 'bg-card text-foreground border-border hover:bg-muted'
        }`}
        title="Simulador de Pressão de Tempo em Exames"
      >
        <Timer size={14} className={isRunning ? 'animate-spin-slow' : ''} />
        <span className="font-mono font-800 tracking-tight">
          {isRunning || timeLeft < totalSeconds ? formatTime(timeLeft) : 'Tempo de Exame'}
        </span>
        {isRunning && (
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
        )}
      </button>

      {/* Floating / Sticky Bar when Timer is Running and Minimized */}
      {isRunning && isMinimizedBar && (
        <div className="fixed bottom-4 right-4 z-40 bg-card/95 backdrop-blur-md border border-border shadow-2xl rounded-[8px] p-3 flex items-center gap-3 animate-slide-up">
          <div className="flex items-center gap-2">
            <Timer size={16} className={`text-primary ${isUrgent ? 'text-red-500 animate-pulse' : ''}`} />
            <span className={`font-mono font-900 text-sm ${isUrgent ? 'text-red-500' : 'text-foreground'}`}>
              {formatTime(timeLeft)}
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
              setIsMinimizedBar(false);
              setIsOpen(true);
            }}
            className="p-1.5 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 cursor-pointer"
            title="Expandir Painel"
          >
            <Maximize2 size={14} />
          </button>
        </div>
      )}

      {/* Main Timer Dropdown / Panel */}
      {isOpen && (
        <div className="absolute right-0 top-12 z-40 w-80 sm:w-96 bg-card border border-border rounded-3xl shadow-2xl p-5 space-y-5 animate-scale-up">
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
              onClick={() => setIsOpen(false)}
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
              {isRunning ? 'Tempo Restante' : 'Duração Configurada'}
            </span>

            <div className="text-4xl sm:text-5xl font-mono font-900 tracking-tight my-1">
              {formatTime(timeLeft)}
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

            {/* Test Type Tabs */}
            <div className="flex rounded-xl bg-muted/60 p-1 text-[11px]">
              <button
                type="button"
                onClick={() => setTestType('psicotecnico')}
                className={`flex-1 py-1.5 rounded-lg font-800 transition-all cursor-pointer text-center ${
                  testType === 'psicotecnico'
                    ? 'bg-card text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Psicotécnico
              </button>
              <button
                type="button"
                onClick={() => setTestType('trilha')}
                className={`flex-1 py-1.5 rounded-lg font-800 transition-all cursor-pointer text-center ${
                  testType === 'trilha'
                    ? 'bg-card text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Baseado na Trilha
              </button>
            </div>

            {/* Dynamic Description and Param Info */}
            <div className="space-y-2 pt-1">
              <p className="text-[11px] text-muted-foreground leading-normal">
                {testType === 'psicotecnico'
                  ? 'Perguntas de lógica, matemática e raciocínio para avaliar a tua atenção e rapidez de raciocínio.'
                  : `Simulado completo baseado nos conteúdos da trilha do concurso do ${activeContestId.toUpperCase()}.`}
              </p>
              
              <div className="flex items-center gap-2 text-[10px] text-primary/80 font-700 bg-primary/10 border border-primary/20 rounded-lg px-2.5 py-1.5">
                <Clock size={12} />
                <span>Configurado: {durationMinutes} min ({targetQuestions} questões)</span>
              </div>
            </div>

            <button
              onClick={startPsychTest}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-primary px-3 py-2.5 text-xs font-800 text-primary-foreground transition-opacity hover:opacity-90 cursor-pointer shadow-sm"
            >
              <Brain size={14} />
              Começar {testType === 'psicotecnico' ? 'teste psicotécnico' : 'teste da trilha'}
            </button>
          </div>

          {/* Presets Grid */}
          {!isRunning && (
            <div className="space-y-2">
              <span className="text-xs font-700 text-foreground block">Duração e Metas Pré-definidas:</span>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { mins: 15, questions: 10, label: '15 min (10 Questões)' },
                  { mins: 30, questions: 20, label: '30 min (20 Questões)' },
                  { mins: 60, questions: 40, label: '60 min (40 Questões)' },
                  { mins: 90, questions: 60, label: '90 min (Exame Oficial)' },
                ].map((p) => (
                  <button
                    key={p.mins}
                    onClick={() => selectDuration(p.mins, p.questions)}
                    className={`p-2.5 rounded-xl border text-left text-xs transition-all cursor-pointer ${
                      durationMinutes === p.mins
                        ? 'bg-primary/10 border-primary text-primary font-800'
                        : 'bg-card border-border text-foreground hover:bg-muted'
                    }`}
                  >
                    <div className="font-800">{p.label}</div>
                    <div className="text-[10px] text-muted-foreground font-500">
                      Simulado para {p.questions} questões
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Control Buttons */}
          <div className="flex items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-2">
              {!isRunning ? (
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
                onClick={() => setSoundEnabled(!soundEnabled)}
                className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                  soundEnabled
                    ? 'bg-primary/10 border-primary/30 text-primary'
                    : 'bg-muted border-border text-muted-foreground'
                }`}
                title={soundEnabled ? 'Avisos de Áudio Ativos' : 'Áudio Desativado'}
              >
                {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
              </button>

              {isRunning && (
                <button
                  onClick={() => {
                    setIsMinimizedBar(true);
                    setIsOpen(false);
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

      {showPsychTest && (
        <div className="fixed inset-0 z-50 bg-foreground/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-5 sm:p-7 shadow-2xl animate-scale-up">
            {psychLoading ? (
              <div className="min-h-64 flex flex-col items-center justify-center gap-3 text-center">
                <Loader2 size={28} className="text-primary animate-spin" />
                <p className="text-sm font-800 text-foreground">
                  {testType === 'psicotecnico'
                    ? 'A preparar o teste psicotécnico...'
                    : `A preparar o teste da trilha ${activeContestId.toUpperCase()}...`}
                </p>
              </div>
            ) : psychFinished ? (
              <div className="text-center py-6 space-y-4">
                <div className="w-16 h-16 rounded-3xl bg-emerald-500/15 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 size={34} />
                </div>
                <div>
                  <h3 className="text-xl font-900 text-foreground">Teste concluído</h3>
                  <p className="text-sm text-muted-foreground mt-1">Resultado: <strong className="text-foreground">{psychScore} de {psychQuestions.length}</strong> ({psychQuestions.length ? Math.round((psychScore / psychQuestions.length) * 100) : 0}%).</p>
                </div>
                <p className="text-xs text-muted-foreground">O resultado foi guardado no teu histórico local de preparação.</p>
                <button onClick={() => setShowPsychTest(false)} className="px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-800 cursor-pointer">Fechar</button>
              </div>
            ) : psychQuestions.length > 0 ? (
              <div className="space-y-5">
                <div className="flex items-center justify-between gap-3 border-b border-border pb-4">
                  <div>
                    <p className="text-[10px] uppercase tracking-widest text-primary font-900">
                      {testType === 'psicotecnico'
                        ? 'Teste Psicotécnico'
                        : `Teste da Trilha · ${activeContestId.toUpperCase()}`}
                    </p>
                    <h3 className="text-lg font-900 text-foreground">Questão {psychIndex + 1} de {psychQuestions.length}</h3>
                  </div>
                  <span className="font-mono text-sm font-900 text-amber-600">{formatPsychTime(psychTimeLeft)}</span>
                </div>

                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-primary transition-all" style={{ width: `${((psychIndex + 1) / psychQuestions.length) * 100}%` }} />
                </div>

                <div className="space-y-4">
                  <p className="text-base font-700 leading-relaxed text-foreground">{psychQuestions[psychIndex].pergunta}</p>
                  <div className="grid gap-2">
                    {psychQuestions[psychIndex].opcoes.map((option) => {
                      const selected = psychAnswers[psychQuestions[psychIndex].id] === option.id;
                      return (
                        <button
                          key={option.id}
                          onClick={() => setPsychAnswers((current) => ({ ...current, [psychQuestions[psychIndex].id]: option.id }))}
                          className={`text-left rounded-xl border px-4 py-3 text-sm transition-colors cursor-pointer ${selected ? 'border-primary bg-primary/10 text-primary font-700' : 'border-border bg-card hover:bg-muted text-foreground'}`}
                        >
                          <span className="font-900 mr-2">{option.id.toUpperCase()})</span>{option.texto}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 pt-2">
                  <button disabled={psychIndex === 0} onClick={() => setPsychIndex((current) => current - 1)} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-border text-xs font-800 text-muted-foreground disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"><ChevronLeft size={14} />Anterior</button>
                  {psychIndex === psychQuestions.length - 1 ? (
                    <button onClick={finishPsychTest} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-800 cursor-pointer">Concluir teste</button>
                  ) : (
                    <button onClick={() => setPsychIndex((current) => current + 1)} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-800 cursor-pointer">Próxima <ChevronRight size={14} /></button>
                  )}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* Completion Modal Overlay */}
      {showCompletionModal && (
        <div className="fixed inset-0 z-50 bg-foreground/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-3xl max-w-md w-full p-6 text-center shadow-2xl space-y-5 animate-scale-up">
            <div className="w-16 h-16 rounded-3xl bg-red-500/15 text-red-500 flex items-center justify-center mx-auto text-2xl font-800">
              <Bell size={32} className="animate-bounce" />
            </div>

            <div className="space-y-2">
              <h3 className="text-xl font-900 text-foreground">Tempo Esgotado! ⏰</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                O tempo configurado de <strong className="text-foreground">{durationMinutes} minutos</strong> para a resolução de exames terminou. Reveja as tuas respostas!
              </p>
            </div>

            <div className="bg-muted/50 border border-border rounded-[8px] p-4 text-left space-y-2 text-xs">
              <div className="flex items-center justify-between text-muted-foreground">
                <span>Duração Total:</span>
                <span className="font-800 text-foreground">{durationMinutes} minutos</span>
              </div>
              <div className="flex items-center justify-between text-muted-foreground">
                <span>Meta de Questões:</span>
                <span className="font-800 text-foreground">{targetQuestions} questões</span>
              </div>
              <div className="flex items-center justify-between text-muted-foreground">
                <span>Ritmo Calculado:</span>
                <span className="font-800 text-foreground">~{paceSecondsPerQuestion}s por questão</span>
              </div>
            </div>

            <button
              onClick={() => setShowCompletionModal(false)}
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
