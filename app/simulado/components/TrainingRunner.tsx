'use client';

import React, { useState } from 'react';
import { CheckCircle2, ChevronLeft, ChevronRight, LayoutGrid, X, XCircle } from 'lucide-react';
import { DIFFICULTY_LABEL, LETTERS, type ExamReport, type TrainingQuestion } from './types';

interface Props {
  questions: TrainingQuestion[];
  targetPct: number;
  onFinish: (report: ExamReport) => void;
  onAbort: () => void;
}

/** Treino livre: sem cronómetro, correcção e explicação imediatas, navegação livre. */
export default function TrainingRunner({ questions, targetPct, onFinish, onAbort }: Props) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showGrid, setShowGrid] = useState(false);

  const question = questions[index];
  const chosen = answers[question.id];
  const answeredCount = Object.keys(answers).length;

  const finish = () => {
    const perMateria = new Map<string, { materiaId: string; materia: string; certas: number; total: number }>();
    let score = 0;
    const perguntas = questions.map((q) => {
      const escolhida = answers[q.id] ?? null;
      const acertou = escolhida === q.correta;
      if (acertou) score += 1;
      const bucket = perMateria.get(q.materia) ?? { materiaId: q.materia, materia: q.materia, certas: 0, total: 0 };
      bucket.total += 1;
      if (acertou) bucket.certas += 1;
      perMateria.set(q.materia, bucket);
      return {
        id: q.id,
        pergunta: q.pergunta,
        materia: q.materia,
        dificuldade: q.dificuldade,
        opcoes: q.opcoes,
        escolhida,
        correta: q.correta,
        acertou,
        tempo: 0,
        limite: 0,
        explicacao: q.explicacao,
        referencia: q.referencia,
      };
    });
    const pct = Math.round((score / questions.length) * 100);
    onFinish({
      score,
      total: questions.length,
      pct,
      targetPct,
      atingiuMeta: pct >= targetPct,
      duracaoSeg: 0,
      timeouts: questions.length - answeredCount,
      exits: 0,
      porMateria: [...perMateria.values()]
        .map((m) => ({ ...m, pct: Math.round((m.certas / m.total) * 100) }))
        .sort((a, b) => a.pct - b.pct),
      perguntas,
      explicacoesBloqueadas: false,
      guardado: false,
    });
  };

  return (
    <div className="min-h-dvh bg-background text-foreground flex flex-col">
      <header className="sticky top-0 z-20 bg-background/95 backdrop-blur border-b border-border">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <button type="button" onClick={onAbort} className="-ml-2 p-2 rounded-full text-muted-foreground hover:text-foreground" aria-label="Sair do treino">
            <X size={20} />
          </button>
          <p className="text-xs font-bold text-muted-foreground tabular-nums">
            Treino livre · {index + 1}/{questions.length}
          </p>
          <button
            type="button"
            onClick={() => setShowGrid((value) => !value)}
            className="p-2 -mr-2 rounded-full text-muted-foreground hover:text-foreground"
            aria-label="Ver todas as perguntas"
            aria-expanded={showGrid}
          >
            <LayoutGrid size={20} />
          </button>
        </div>
        {showGrid && (
          <div className="max-w-2xl mx-auto px-4 pb-3 grid grid-cols-8 sm:grid-cols-10 gap-1.5">
            {questions.map((q, i) => {
              const a = answers[q.id];
              const state = !a ? 'bg-muted text-muted-foreground' : a === q.correta ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white';
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => { setIndex(i); setShowGrid(false); }}
                  className={`h-9 rounded-md text-xs font-bold ${state} ${i === index ? 'ring-2 ring-primary ring-offset-1 ring-offset-background' : ''}`}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>
        )}
      </header>

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 pt-5 pb-36">
        <div className="flex flex-wrap items-center gap-2 mb-3 text-[11px] font-bold">
          <span className="rounded-full bg-primary/10 text-primary px-2.5 py-1">{question.materia}</span>
          <span className="rounded-full bg-muted text-muted-foreground px-2.5 py-1">{DIFFICULTY_LABEL[question.dificuldade]}</span>
        </div>

        <h1 className="text-lg sm:text-xl font-bold leading-snug mb-5">{question.pergunta}</h1>

        <div className="space-y-3">
          {question.opcoes.map((option, optionIndex) => {
            const isCorrect = option.id === question.correta;
            const isChosen = option.id === chosen;
            let style = 'border-border bg-card hover:border-primary/50';
            if (chosen) {
              if (isCorrect) style = 'border-emerald-600 bg-emerald-600/10';
              else if (isChosen) style = 'border-red-600 bg-red-600/10';
              else style = 'border-border bg-card opacity-70';
            }
            return (
              <button
                key={option.id}
                type="button"
                disabled={Boolean(chosen)}
                onClick={() => setAnswers((prev) => ({ ...prev, [question.id]: option.id }))}
                className={`w-full min-h-14 flex items-start gap-3 rounded-xl border-2 px-4 py-3 text-left text-[15px] leading-snug transition-colors ${style}`}
              >
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-extrabold text-muted-foreground">
                  {LETTERS[optionIndex]}
                </span>
                <span className="pt-0.5 flex-1">{option.texto}</span>
                {chosen && isCorrect && <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-emerald-600" />}
                {chosen && isChosen && !isCorrect && <XCircle size={20} className="mt-0.5 shrink-0 text-red-600" />}
              </button>
            );
          })}
        </div>

        {chosen && (
          <div className={`mt-5 rounded-xl border p-4 ${chosen === question.correta ? 'border-emerald-600/30 bg-emerald-600/5' : 'border-red-600/30 bg-red-600/5'}`}>
            <p className="text-sm font-extrabold mb-1.5">{chosen === question.correta ? 'Resposta certa' : 'Resposta errada'}</p>
            <p className="text-sm leading-relaxed text-foreground/90">{question.explicacao}</p>
            <p className="mt-2 text-xs font-semibold text-muted-foreground">Fonte: {question.referencia}</p>
          </div>
        )}
      </main>

      <div className="fixed inset-x-0 bottom-0 z-20 bg-background/95 backdrop-blur border-t border-border pb-safe">
        <div className="max-w-2xl mx-auto px-4 pt-3 flex gap-2">
          <button
            type="button"
            onClick={() => setIndex((value) => Math.max(0, value - 1))}
            disabled={index === 0}
            className="min-h-12 px-4 rounded-xl border border-border text-sm font-bold disabled:opacity-40"
            aria-label="Pergunta anterior"
          >
            <ChevronLeft size={18} />
          </button>
          {index < questions.length - 1 ? (
            <button
              type="button"
              onClick={() => setIndex((value) => value + 1)}
              className="flex-1 min-h-12 rounded-xl bg-primary text-primary-foreground text-sm font-extrabold flex items-center justify-center gap-1"
            >
              Seguinte <ChevronRight size={18} />
            </button>
          ) : (
            <button type="button" onClick={finish} className="flex-1 min-h-12 rounded-xl bg-primary text-primary-foreground text-sm font-extrabold">
              Terminar treino ({answeredCount}/{questions.length})
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
