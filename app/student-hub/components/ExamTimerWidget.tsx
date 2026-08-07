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
  Bell
} from 'lucide-react';
import { toast } from 'sonner';

export interface ExamTimerWidgetProps {
  className?: string;
  onTimerComplete?: () => void;
  autoStartToken?: number;
}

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

export default function ExamTimerWidget({ className = '', onTimerComplete, autoStartToken = 0 }: ExamTimerWidgetProps) {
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

  const timerRef = useRef<NodeJS.Timeout | null>(null);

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
              <div className="w-8 h-8 rounded-xl bg-primary/15 text-primary flex items-center justify-center font-800">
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
