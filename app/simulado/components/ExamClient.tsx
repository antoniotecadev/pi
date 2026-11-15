'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { ArrowLeft, Check, Clock, GraduationCap, Loader2, Lock, Timer, Volume2, VolumeX } from 'lucide-react';
import OfficialRunner from './OfficialRunner';
import TrainingRunner from './TrainingRunner';
import ReportView from './ReportView';
import { unlockAudio } from './alerts';
import { getOfflineContent } from '@/lib/offline/pack-client';
import { gradeExam, pickBalanced, secondsFor, shuffleWith, type ExamTiming, type PoolQuestion } from '@/lib/exam/shared';
import type { AnswerRecord, ExamReport, ExamSubject, ExamTimingOption, OfficialQuestion, TrainingQuestion } from './types';

interface Props {
  isLoggedIn: boolean;
  isPremium: boolean;
  subjects: ExamSubject[];
  sizes: number[];
  freeSize: number;
  targetPct: number;
}

type Phase =
  | { name: 'setup' }
  | { name: 'loading' }
  | { name: 'official'; questions: OfficialQuestion[]; token: string | null; diagnostic: boolean; local?: { pool: PoolQuestion[]; timing: ExamTiming } }
  | { name: 'training'; questions: TrainingQuestion[] }
  | { name: 'grading'; token: string; answers: Record<string, AnswerRecord>; exits: number; diagnostic: boolean; failed?: boolean }
  | { name: 'report'; report: ExamReport; mode: 'oficial' | 'treino'; diagnostic: boolean };

// Aleatoriedade criptográfica para seleccionar perguntas no aparelho.
function secureRandom(max: number) {
  const buffer = new Uint32Array(1);
  crypto.getRandomValues(buffer);
  return buffer[0] % max;
}

const TIMINGS: { value: ExamTimingOption; label: string }[] = [
  { value: 'auto', label: 'Automático' },
  { value: 30, label: '30s' },
  { value: 45, label: '45s' },
  { value: 60, label: '60s' },
  { value: 90, label: '90s' },
];

export default function ExamClient({ isLoggedIn, isPremium, subjects, sizes, freeSize, targetPct }: Props) {
  const [phase, setPhase] = useState<Phase>({ name: 'setup' });
  const [mode, setMode] = useState<'oficial' | 'treino'>('oficial');
  const [materias, setMaterias] = useState<string[]>(subjects.map((s) => s.id));
  const [count, setCount] = useState(20);
  const [timing, setTiming] = useState<ExamTimingOption>('auto');
  const [soundEnabled, setSoundEnabled] = useState(true);

  const toggleMateria = (id: string) =>
    setMaterias((prev) => (prev.includes(id) ? (prev.length > 1 ? prev.filter((m) => m !== id) : prev) : [...prev, id]));

  const effectiveCount = isPremium ? count : freeSize;
  const estimatedMinutes = Math.ceil((effectiveCount * (timing === 'auto' ? 45 : timing)) / 60);

  /** Simulado sem internet, a partir do pacote offline (Premium). */
  async function startOffline(): Promise<boolean> {
    const pack = await getOfflineContent('minint');
    if (!pack || pack.exam.length === 0) return false;
    const picked = pickBalanced(pack.exam, materias, count, secureRandom);
    if (mode === 'treino') {
      setPhase({
        name: 'training',
        questions: picked.map((q) => ({ ...q, opcoes: shuffleWith(q.opcoes, secureRandom) })),
      });
    } else {
      const examTiming: ExamTiming = timing;
      setPhase({
        name: 'official',
        token: null,
        diagnostic: false,
        local: { pool: picked, timing: examTiming },
        questions: picked.map((q) => ({
          id: q.id,
          pergunta: q.pergunta,
          opcoes: shuffleWith(q.opcoes, secureRandom),
          materia: q.materia,
          dificuldade: q.dificuldade,
          segundos: secondsFor(q.dificuldade, examTiming),
        })),
      });
    }
    toast.info('Modo offline', { description: 'Simulado montado e corrigido no teu aparelho.' });
    return true;
  }

  async function start() {
    unlockAudio();
    setPhase({ name: 'loading' });
    if (typeof navigator !== 'undefined' && !navigator.onLine && (await startOffline())) return;
    try {
      const res = await fetch('/api/exam/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode, materias, count, timing }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error || 'Não foi possível iniciar o simulado.');
        setPhase({ name: 'setup' });
        return;
      }
      if (data.mode === 'treino') {
        setPhase({ name: 'training', questions: data.questions });
      } else {
        setPhase({ name: 'official', questions: data.questions, token: data.token, diagnostic: Boolean(data.diagnostic) });
      }
    } catch {
      if (await startOffline()) return;
      toast.error(isPremium
        ? 'Sem ligação. Descarrega o pacote offline para fazer simulados sem internet.'
        : 'Sem ligação. O simulado precisa de internet para começar.');
      setPhase({ name: 'setup' });
    }
  }

  async function grade(token: string, answers: Record<string, AnswerRecord>, exits: number, diagnostic: boolean) {
    setPhase({ name: 'grading', token, answers, exits, diagnostic });
    try {
      const res = await fetch('/api/exam/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, answers, exits }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error || 'Não foi possível corrigir o simulado.');
        setPhase({ name: 'grading', token, answers, exits, diagnostic, failed: true });
        return;
      }
      setPhase({ name: 'report', report: data as ExamReport, mode: 'oficial', diagnostic });
    } catch {
      // Ligação instável: as respostas ficam em memória para nova tentativa.
      setPhase({ name: 'grading', token, answers, exits, diagnostic, failed: true });
    }
  }

  if (phase.name === 'official') {
    return (
      <OfficialRunner
        questions={phase.questions}
        soundEnabled={soundEnabled}
        onFinish={(answers, exits) => {
          if (phase.local || !phase.token) {
            const local = phase.local;
            if (!local) return setPhase({ name: 'setup' });
            const result = gradeExam(local.pool, answers, { timing: local.timing, includeExplanations: true, exits });
            setPhase({ name: 'report', report: { ...result, guardado: false }, mode: 'oficial', diagnostic: false });
            return;
          }
          void grade(phase.token, answers, exits, phase.diagnostic);
        }}
        onAbort={() => setPhase({ name: 'setup' })}
      />
    );
  }

  if (phase.name === 'training') {
    return (
      <TrainingRunner
        questions={phase.questions}
        targetPct={targetPct}
        onFinish={(report) => setPhase({ name: 'report', report, mode: 'treino', diagnostic: false })}
        onAbort={() => setPhase({ name: 'setup' })}
      />
    );
  }

  if (phase.name === 'report') {
    return <ReportView report={phase.report} mode={phase.mode} diagnostic={phase.diagnostic} isLoggedIn={isLoggedIn} onRestart={() => setPhase({ name: 'setup' })} />;
  }

  if (phase.name === 'grading' || phase.name === 'loading') {
    const failed = phase.name === 'grading' && phase.failed;
    return (
      <div className="min-h-dvh flex flex-col items-center justify-center gap-4 px-6 text-center bg-background text-foreground">
        {failed ? (
          <>
            <p className="text-base font-bold">Não foi possível enviar as respostas.</p>
            <p className="text-sm text-muted-foreground max-w-xs">As tuas respostas estão guardadas neste ecrã. Verifica a ligação e tenta novamente.</p>
            <button
              type="button"
              onClick={() => phase.name === 'grading' && grade(phase.token, phase.answers, phase.exits, phase.diagnostic)}
              className="min-h-12 px-6 rounded-xl bg-primary text-primary-foreground text-sm font-extrabold"
            >
              Tentar novamente
            </button>
          </>
        ) : (
          <>
            <Loader2 className="animate-spin text-primary" size={28} />
            <p className="text-sm font-bold">{phase.name === 'loading' ? 'A preparar o simulado…' : 'A corrigir as tuas respostas…'}</p>
          </>
        )}
      </div>
    );
  }

  // ── Configuração ─────────────────────────────────────────────
  return (
    <div className="min-h-dvh bg-background text-foreground">
      <header className="sticky top-0 z-20 bg-background/95 backdrop-blur border-b border-border">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center gap-3">
          <Link href="/student-hub" className="-ml-2 p-2 rounded-full text-muted-foreground hover:text-foreground" aria-label="Voltar ao painel">
            <ArrowLeft size={20} />
          </Link>
          <h1 className="text-base font-extrabold">Simulado MININT</h1>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 pt-5 pb-36 space-y-5">
        {/* Modo */}
        <div role="tablist" className="grid grid-cols-2 gap-1 p-1 bg-muted/60 rounded-xl">
          {([
            { value: 'oficial', label: 'Modo exame', icon: <Timer size={15} /> },
            { value: 'treino', label: 'Treino livre', icon: isPremium ? <GraduationCap size={15} /> : <Lock size={14} /> },
          ] as const).map((item) => (
            <button
              key={item.value}
              type="button"
              role="tab"
              aria-selected={mode === item.value}
              onClick={() => setMode(item.value)}
              className={`min-h-11 rounded-lg text-sm font-bold flex items-center justify-center gap-1.5 ${mode === item.value ? 'bg-card shadow-sm text-foreground' : 'text-muted-foreground'}`}
            >
              {item.icon} {item.label}
            </button>
          ))}
        </div>

        {mode === 'oficial' ? (
          <section className="rounded-2xl border border-border bg-card p-4 text-sm leading-relaxed">
            <p className="font-extrabold mb-2">Como funciona</p>
            <ul className="space-y-1.5 text-foreground/90">
              <li className="flex gap-2"><Clock size={15} className="mt-0.5 shrink-0 text-primary" /> Cada pergunta tem o seu próprio tempo.</li>
              <li className="flex gap-2"><Check size={15} className="mt-0.5 shrink-0 text-primary" /> Quando o tempo acaba, a opção seleccionada é registada e o exame avança sozinho.</li>
              <li className="flex gap-2"><Lock size={15} className="mt-0.5 shrink-0 text-primary" /> Não é possível voltar a perguntas anteriores.</li>
            </ul>
          </section>
        ) : (
          <section className="rounded-2xl border border-border bg-card p-4 text-sm leading-relaxed">
            <p className="font-extrabold mb-1">Treino sem pressão</p>
            <p className="text-foreground/90">Sem cronómetro. Vês a resposta certa e a explicação logo depois de responder e podes andar para trás e para a frente.</p>
            {!isPremium && (
              <Link href="/premium-access-payment-screen" className="mt-3 flex items-center gap-2 rounded-lg bg-primary/10 px-3 py-2.5 text-primary font-bold">
                <Lock size={15} /> Disponível no plano Premium
              </Link>
            )}
          </section>
        )}

        {!isPremium && mode === 'oficial' && (
          <section className="rounded-2xl border border-primary/30 bg-primary/5 p-4 text-sm leading-relaxed">
            <p className="font-extrabold">Diagnóstico gratuito: {freeSize} perguntas</p>
            <p className="mt-1 text-foreground/90">
              2 perguntas de cada uma das 5 matérias do concurso, com tempo por pergunta. No fim vês em que matérias estás mais fraco.
            </p>
            {!isLoggedIn && (
              <p className="mt-2 text-xs text-muted-foreground">
                <Link href="/entrar?next=/simulado" className="text-primary font-bold underline underline-offset-2">Cria uma conta grátis</Link> para guardar o teu progresso.
              </p>
            )}
          </section>
        )}

        {/* Matérias */}
        <section>
          <p className="text-sm font-extrabold mb-2">Matérias</p>
          <div className="space-y-2">
            {subjects.map((subject) => {
              const active = materias.includes(subject.id);
              const disabled = !isPremium;
              return (
                <button
                  key={subject.id}
                  type="button"
                  disabled={disabled}
                  onClick={() => toggleMateria(subject.id)}
                  className={`w-full min-h-12 flex items-center gap-3 rounded-xl border px-4 py-2.5 text-left text-sm transition-colors ${
                    active ? 'border-primary bg-primary/5' : 'border-border bg-card'
                  } ${disabled ? 'opacity-80' : ''}`}
                >
                  <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${active ? 'bg-primary border-primary text-primary-foreground' : 'border-border'}`}>
                    {active && <Check size={13} />}
                  </span>
                  <span className="flex-1 font-semibold">{subject.materia}</span>
                  <span className="text-xs text-muted-foreground tabular-nums">{subject.total} q.</span>
                </button>
              );
            })}
          </div>
        </section>

        {isPremium && (
          <section>
            <p className="text-sm font-extrabold mb-2">Número de perguntas</p>
            <div className="flex flex-wrap gap-2">
              {sizes.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setCount(size)}
                  className={`min-h-11 min-w-14 px-4 rounded-xl border text-sm font-bold ${count === size ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card'}`}
                >
                  {size}
                </button>
              ))}
            </div>
          </section>
        )}

        {isPremium && mode === 'oficial' && (
          <section>
            <p className="text-sm font-extrabold mb-1">Tempo por pergunta</p>
            <p className="text-xs text-muted-foreground mb-2">Automático: 30s (fácil), 45s (média) e 60s (difícil).</p>
            <div className="flex flex-wrap gap-2">
              {TIMINGS.map((item) => (
                <button
                  key={String(item.value)}
                  type="button"
                  onClick={() => setTiming(item.value)}
                  className={`min-h-11 px-4 rounded-xl border text-sm font-bold ${timing === item.value ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card'}`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </section>
        )}

        {mode === 'oficial' && (
          <button
            type="button"
            onClick={() => setSoundEnabled((value) => !value)}
            className="w-full min-h-12 flex items-center justify-between rounded-xl border border-border bg-card px-4 text-sm"
            aria-pressed={soundEnabled}
          >
            <span className="flex items-center gap-2 font-semibold">
              {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />} Alerta sonoro nos últimos 5 segundos
            </span>
            <span className={`text-xs font-bold ${soundEnabled ? 'text-primary' : 'text-muted-foreground'}`}>{soundEnabled ? 'Ligado' : 'Desligado'}</span>
          </button>
        )}
      </main>

      <div className="fixed inset-x-0 bottom-0 z-20 bg-background/95 backdrop-blur border-t border-border pb-safe">
        <div className="max-w-2xl mx-auto px-4 pt-3">
          {mode === 'treino' && !isPremium ? (
            <Link href="/premium-access-payment-screen" className="w-full min-h-13 rounded-xl bg-primary text-primary-foreground py-3.5 text-sm font-extrabold flex items-center justify-center gap-2">
              <Lock size={16} /> Activar Premium para treinar
            </Link>
          ) : (
            <button type="button" onClick={start} className="w-full min-h-13 rounded-xl bg-primary text-primary-foreground py-3.5 text-sm font-extrabold">
              {mode === 'oficial'
                ? `Começar ${isPremium ? 'simulado' : 'diagnóstico'} · ${effectiveCount} perguntas · ~${estimatedMinutes} min`
                : `Começar treino · ${effectiveCount} perguntas`}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
