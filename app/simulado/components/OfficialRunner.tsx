'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Clock, X } from 'lucide-react';
import { beep, vibrate } from './alerts';
import { DIFFICULTY_LABEL, LETTERS, type AnswerRecord, type OfficialQuestion } from './types';

const WARNING_SECONDS = 5;

interface Props {
  questions: OfficialQuestion[];
  soundEnabled: boolean;
  onFinish: (answers: Record<string, AnswerRecord>, exits: number) => void;
  onAbort: () => void;
}

/**
 * Exame oficial: cada pergunta tem o seu cronómetro; quando expira, a
 * resposta seleccionada (ou nenhuma) é registada e avança-se sem retorno.
 * O tempo é calculado a partir de um prazo absoluto (Date.now), por isso
 * continua correcto mesmo que o telemóvel bloqueie ou a app vá para segundo
 * plano.
 */
export default function OfficialRunner({ questions, soundEnabled, onFinish, onAbort }: Props) {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [remaining, setRemaining] = useState(questions[0]?.segundos ?? 0);

  const answersRef = useRef<Record<string, AnswerRecord>>({});
  const selectedRef = useRef<string | null>(null);
  const deadlineRef = useRef(0);
  const startedRef = useRef(0);
  const lastBeepRef = useRef<number | null>(null);
  const exitsRef = useRef(0);
  const finishedRef = useRef(false);
  // Impede registar a mesma pergunta duas vezes (tick do relógio + toque
  // duplo antes do novo render), o que saltaria uma pergunta.
  const committedIndexRef = useRef(-1);

  const question = questions[index];

  const commit = useCallback(() => {
    if (finishedRef.current || !question || committedIndexRef.current === index) return;
    committedIndexRef.current = index;
    const elapsed = Math.round((Date.now() - startedRef.current) / 1000);
    answersRef.current[question.id] = {
      opcao: selectedRef.current,
      tempo: Math.min(question.segundos, Math.max(0, elapsed)),
    };
    if (index >= questions.length - 1) {
      finishedRef.current = true;
      onFinish({ ...answersRef.current }, exitsRef.current);
      return;
    }
    selectedRef.current = null;
    setSelected(null);
    setIndex((value) => value + 1);
  }, [index, onFinish, question, questions.length]);

  // Novo prazo sempre que muda de pergunta.
  useEffect(() => {
    if (!question) return;
    startedRef.current = Date.now();
    deadlineRef.current = startedRef.current + question.segundos * 1000;
    lastBeepRef.current = null;
    setRemaining(question.segundos);
    window.scrollTo({ top: 0 });
  }, [question]);

  // Relógio.
  useEffect(() => {
    if (!question) return;
    const tick = () => {
      const left = Math.max(0, Math.ceil((deadlineRef.current - Date.now()) / 1000));
      setRemaining(left);
      if (left > 0 && left <= WARNING_SECONDS && lastBeepRef.current !== left) {
        lastBeepRef.current = left;
        if (soundEnabled) beep(left === 1 ? 660 : 880);
        vibrate(40);
      }
      if (left <= 0) {
        if (soundEnabled) beep(440, 220);
        vibrate([80, 40, 80]);
        commit();
      }
    };
    const timer = window.setInterval(tick, 200);
    return () => window.clearInterval(timer);
  }, [commit, question, soundEnabled]);

  // Contar saídas da app (troca de separador / minimizar) e avisar ao sair.
  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') exitsRef.current += 1;
    };
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('beforeunload', onBeforeUnload);
    };
  }, []);

  if (!question) return null;

  const choose = (optionId: string) => {
    selectedRef.current = optionId;
    setSelected(optionId);
  };

  const fraction = question.segundos > 0 ? remaining / question.segundos : 0;
  const warning = remaining <= WARNING_SECONDS;
  const caution = !warning && remaining <= 10;

  return (
    <div className="min-h-dvh bg-background text-foreground flex flex-col">
      {/* Cabeçalho fixo: progresso discreto + cronómetro */}
      <header className="sticky top-0 z-20 bg-background/95 backdrop-blur border-b border-border">
        <div className="max-w-2xl mx-auto px-4 pt-3 pb-2">
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                if (window.confirm('Sair do simulado? As respostas desta tentativa não serão guardadas.')) onAbort();
              }}
              className="-ml-2 p-2 rounded-full text-muted-foreground hover:text-foreground"
              aria-label="Sair do simulado"
            >
              <X size={20} />
            </button>
            <p className="text-xs font-bold text-muted-foreground tabular-nums">
              Pergunta {index + 1} de {questions.length}
            </p>
            <div
              role="timer"
              aria-live={warning ? 'assertive' : 'off'}
              className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-extrabold tabular-nums transition-colors ${
                warning
                  ? 'bg-red-600 text-white animate-pulse'
                  : caution
                    ? 'bg-amber-500/15 text-amber-700 dark:text-amber-400'
                    : 'bg-muted text-foreground'
              }`}
            >
              <Clock size={14} />
              {remaining}s
            </div>
          </div>
          {/* Progresso do exame (discreto) */}
          <div className="mt-2 h-1 w-full rounded-full bg-muted overflow-hidden" aria-hidden>
            <div className="h-full bg-primary/40 transition-[width] duration-300" style={{ width: `${(index / questions.length) * 100}%` }} />
          </div>
        </div>
        {/* Tempo da pergunta */}
        <div className="h-1.5 w-full bg-muted" aria-hidden>
          <div
            className={`h-full transition-[width] duration-200 ease-linear ${warning ? 'bg-red-600' : caution ? 'bg-amber-500' : 'bg-primary'}`}
            style={{ width: `${fraction * 100}%` }}
          />
        </div>
      </header>

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 pt-5 pb-32">
        <div className="flex flex-wrap items-center gap-2 mb-3 text-[11px] font-bold">
          <span className="rounded-full bg-primary/10 text-primary px-2.5 py-1">{question.materia}</span>
          <span className="rounded-full bg-muted text-muted-foreground px-2.5 py-1">
            {DIFFICULTY_LABEL[question.dificuldade]} · {question.segundos}s
          </span>
        </div>

        <h1 className="text-lg sm:text-xl font-bold leading-snug mb-5">{question.pergunta}</h1>

        <div className="space-y-3" role="radiogroup" aria-label="Opções de resposta">
          {question.opcoes.map((option, optionIndex) => {
            const active = selected === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => choose(option.id)}
                className={`w-full min-h-14 flex items-start gap-3 rounded-xl border-2 px-4 py-3 text-left text-[15px] leading-snug transition-colors active:scale-[0.99] ${
                  active ? 'border-primary bg-primary/10 text-foreground' : 'border-border bg-card hover:border-primary/50'
                }`}
              >
                <span
                  className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                    active ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                  }`}
                >
                  {LETTERS[optionIndex]}
                </span>
                <span className="pt-0.5">{option.texto}</span>
              </button>
            );
          })}
        </div>

        <p className="mt-5 text-xs text-muted-foreground leading-relaxed">
          Quando o tempo terminar, a opção seleccionada é registada automaticamente e passa à pergunta seguinte. Não é possível voltar atrás.
        </p>
      </main>

      {/* Acção principal ao alcance do polegar */}
      <div className="fixed inset-x-0 bottom-0 z-20 bg-background/95 backdrop-blur border-t border-border pb-safe">
        <div className="max-w-2xl mx-auto px-4 pt-3">
          <button
            type="button"
            onClick={commit}
            className={`w-full min-h-13 rounded-xl py-3.5 text-sm font-extrabold transition-colors ${
              selected ? 'bg-primary text-primary-foreground' : 'bg-muted text-foreground'
            }`}
          >
            {selected
              ? index === questions.length - 1 ? 'Confirmar e terminar' : 'Confirmar e avançar'
              : 'Avançar sem responder'}
          </button>
        </div>
      </div>
    </div>
  );
}
