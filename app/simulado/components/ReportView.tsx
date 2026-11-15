'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { AlertTriangle, BookOpen, CheckCircle2, Clock, Lock, RotateCcw, Trophy, XCircle } from 'lucide-react';
import { LETTERS, type ExamReport } from './types';
import DiagnosticUpsell from './DiagnosticUpsell';

interface Props {
  report: ExamReport;
  mode: 'oficial' | 'treino';
  diagnostic: boolean;
  isLoggedIn: boolean;
  onRestart: () => void;
}

function formatDuration(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return minutes > 0 ? `${minutes} min ${seconds}s` : `${seconds}s`;
}

function ScoreRing({ pct, target }: { pct: number; target: number }) {
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const color = pct >= target ? 'stroke-emerald-600' : pct >= target - 20 ? 'stroke-amber-500' : 'stroke-red-600';
  return (
    <svg viewBox="0 0 120 120" className="h-32 w-32 -rotate-90" aria-hidden>
      <circle cx="60" cy="60" r={radius} className="stroke-muted" strokeWidth="10" fill="none" />
      <circle
        cx="60"
        cy="60"
        r={radius}
        className={`${color} transition-[stroke-dashoffset] duration-700`}
        strokeWidth="10"
        strokeLinecap="round"
        fill="none"
        strokeDasharray={circumference}
        strokeDashoffset={circumference * (1 - pct / 100)}
      />
    </svg>
  );
}

export default function ReportView({ report, mode, diagnostic, isLoggedIn, onRestart }: Props) {
  const wrongCount = report.perguntas.filter((q) => !q.acertou).length;
  const rightCount = report.perguntas.length - wrongCount;
  // Abre nas erradas (o que mais interessa rever); se não houver, mostra todas.
  const [filter, setFilter] = useState<'erradas' | 'certas' | 'todas'>(wrongCount > 0 ? 'erradas' : 'todas');
  const weak = report.porMateria.filter((m) => m.pct < report.targetPct);
  const answered = report.total - report.timeouts;
  const averageSeconds = answered > 0 && report.duracaoSeg > 0 ? Math.round(report.duracaoSeg / report.total) : 0;

  const reviewed = useMemo(
    () =>
      filter === 'erradas'
        ? report.perguntas.filter((q) => !q.acertou)
        : filter === 'certas'
          ? report.perguntas.filter((q) => q.acertou)
          : report.perguntas,
    [filter, report.perguntas],
  );

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <main className="max-w-2xl mx-auto px-4 pt-6 pb-32 space-y-5">
        {/* Resultado */}
        <section className="rounded-2xl border border-border bg-card p-5 text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            {mode === 'treino' ? 'Resultado do treino' : diagnostic ? 'Resultado do diagnóstico' : 'Resultado do simulado'}
          </p>
          <div className="relative mx-auto mt-3 h-32 w-32">
            <ScoreRing pct={report.pct} target={report.targetPct} />
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-extrabold tabular-nums">{report.pct}%</span>
              <span className="text-xs text-muted-foreground tabular-nums">{report.score}/{report.total} certas</span>
            </div>
          </div>
          <p className={`mt-3 text-sm font-bold ${report.atingiuMeta ? 'text-emerald-700 dark:text-emerald-400' : 'text-foreground'}`}>
            {report.atingiuMeta
              ? 'Atingiste a meta de preparação recomendada.'
              : `Faltam ${report.targetPct - report.pct} pontos percentuais para a meta de preparação recomendada (${report.targetPct}%).`}
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground">A meta é uma referência de estudo da plataforma, não uma nota oficial do concurso.</p>

          {mode === 'oficial' && (
            <div className="mt-4 grid grid-cols-3 gap-2 text-left">
              <div className="rounded-xl bg-muted/60 p-3">
                <Clock size={14} className="text-muted-foreground" />
                <p className="mt-1 text-sm font-extrabold tabular-nums">{formatDuration(report.duracaoSeg)}</p>
                <p className="text-[10px] text-muted-foreground">tempo total</p>
              </div>
              <div className="rounded-xl bg-muted/60 p-3">
                <Trophy size={14} className="text-muted-foreground" />
                <p className="mt-1 text-sm font-extrabold tabular-nums">{averageSeconds}s</p>
                <p className="text-[10px] text-muted-foreground">média/pergunta</p>
              </div>
              <div className="rounded-xl bg-muted/60 p-3">
                <AlertTriangle size={14} className="text-muted-foreground" />
                <p className="mt-1 text-sm font-extrabold tabular-nums">{report.timeouts}</p>
                <p className="text-[10px] text-muted-foreground">sem resposta</p>
              </div>
            </div>
          )}
          {report.exits > 0 && (
            <p className="mt-3 text-xs text-amber-700 dark:text-amber-400">
              Saíste da aplicação {report.exits} {report.exits === 1 ? 'vez' : 'vezes'} durante o exame. No dia da prova não há pausas.
            </p>
          )}
          {report.guardado && <p className="mt-2 text-[11px] text-muted-foreground">Resultado guardado no teu histórico.</p>}
        </section>

        {report.explicacoesBloqueadas && <DiagnosticUpsell report={report} isLoggedIn={isLoggedIn} />}

        {/* Desempenho por matéria */}
        <section className="rounded-2xl border border-border bg-card p-5">
          <h2 className="text-base font-extrabold">Desempenho por matéria</h2>
          <p className="text-xs text-muted-foreground mt-0.5">Ordenado da matéria mais fraca para a mais forte.</p>

          {weak.length > 0 && (
            <div className="mt-3 rounded-xl border border-red-600/25 bg-red-600/5 p-3 text-sm leading-relaxed">
              <strong>Onde estás a perder mais pontos:</strong>{' '}
              {weak.slice(0, 2).map((m) => m.materia).join(' e ')}.
              {' '}Começa a revisão por {weak.length > 1 ? 'estas matérias' : 'esta matéria'}.
            </div>
          )}

          <ul className="mt-4 space-y-3.5">
            {report.porMateria.map((m) => (
              <li key={m.materiaId}>
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="font-bold">{m.materia}</span>
                  <span className="tabular-nums text-muted-foreground">{m.certas}/{m.total} · <strong className="text-foreground">{m.pct}%</strong></span>
                </div>
                <div className="mt-1.5 h-2.5 rounded-full bg-muted overflow-hidden">
                  <div
                    className={`h-full rounded-full ${m.pct >= report.targetPct ? 'bg-emerald-600' : m.pct >= report.targetPct - 25 ? 'bg-amber-500' : 'bg-red-600'}`}
                    style={{ width: `${Math.max(m.pct, 3)}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* Revisão das perguntas */}
        <section className="rounded-2xl border border-border bg-card p-5">
          <h2 className="text-base font-extrabold">Revisão das perguntas</h2>
          <div role="tablist" aria-label="Filtrar perguntas" className="mt-3 grid grid-cols-3 gap-1 p-1 bg-muted rounded-xl text-xs font-bold">
            {([
              { value: 'erradas', label: 'Erradas', count: wrongCount },
              { value: 'certas', label: 'Certas', count: rightCount },
              { value: 'todas', label: 'Todas', count: report.perguntas.length },
            ] as const).map((tab) => {
              const active = filter === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(tab.value)}
                  className={`min-h-10 px-2 rounded-lg flex items-center justify-center gap-1.5 transition-colors ${
                    active ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground'
                  }`}
                >
                  {tab.label}
                  <span className={`tabular-nums rounded-full px-1.5 text-[11px] ${active ? 'bg-primary-foreground/20' : 'bg-background'}`}>
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            {filter === 'erradas'
              ? `A mostrar as ${wrongCount} perguntas que erraste ou deixaste sem resposta.`
              : filter === 'certas'
                ? `A mostrar as ${rightCount} perguntas que acertaste.`
                : `A mostrar todas as ${report.perguntas.length} perguntas.`}
          </p>

          {reviewed.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">
              {filter === 'erradas' ? 'Não erraste nenhuma pergunta. Excelente!' : 'Ainda não acertaste nenhuma pergunta — revê as explicações nas erradas.'}
            </p>
          ) : (
            <ol className="mt-4 space-y-4">
              {reviewed.map((q) => {
                const correctIndex = q.opcoes.findIndex((o) => o.id === q.correta);
                const chosenIndex = q.opcoes.findIndex((o) => o.id === q.escolhida);
                return (
                  <li key={q.id} className="rounded-xl border border-border p-4">
                    <div className="flex items-start gap-2">
                      {q.acertou ? <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-emerald-600" /> : <XCircle size={18} className="mt-0.5 shrink-0 text-red-600" />}
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold text-muted-foreground">{q.materia}</p>
                        <p className="text-sm font-bold leading-snug mt-0.5">{q.pergunta}</p>
                      </div>
                    </div>
                    <div className="mt-3 space-y-1.5 text-sm">
                      {!q.acertou && (
                        <p className="text-red-700 dark:text-red-400">
                          A tua resposta: {chosenIndex >= 0 ? `${LETTERS[chosenIndex]}) ${q.opcoes[chosenIndex].texto}` : 'sem resposta (tempo esgotado)'}
                        </p>
                      )}
                      <p className="text-emerald-700 dark:text-emerald-400 font-semibold">
                        Resposta certa: {LETTERS[correctIndex]}) {q.opcoes[correctIndex]?.texto}
                      </p>
                    </div>
                    {q.explicacao ? (
                      <div className="mt-3 rounded-lg bg-muted/50 p-3 text-sm leading-relaxed">
                        {q.explicacao}
                        {q.referencia && <p className="mt-1.5 text-xs font-semibold text-muted-foreground">Fonte: {q.referencia}</p>}
                      </div>
                    ) : report.explicacoesBloqueadas ? (
                      <Link
                        href="/premium-access-payment-screen"
                        className="mt-3 flex items-center gap-3 rounded-lg border border-dashed border-primary/40 bg-primary/5 p-3 text-sm"
                      >
                        <Lock size={16} className="shrink-0 text-primary" />
                        <span>
                          <strong className="block">Explicação detalhada e fonte legal</strong>
                          <span className="text-xs text-muted-foreground">Disponível no plano Premium.</span>
                        </span>
                      </Link>
                    ) : null}
                  </li>
                );
              })}
            </ol>
          )}
        </section>
      </main>

      <div className="fixed inset-x-0 bottom-0 z-20 bg-background/95 backdrop-blur border-t border-border pb-safe">
        <div className="max-w-2xl mx-auto px-4 pt-3 flex gap-2">
          <Link href="/smart-reader-interface" className="min-h-12 px-4 rounded-xl border border-border text-sm font-bold flex items-center gap-2">
            <BookOpen size={16} /> Estudar
          </Link>
          <button type="button" onClick={onRestart} className="flex-1 min-h-12 rounded-xl bg-primary text-primary-foreground text-sm font-extrabold flex items-center justify-center gap-2">
            <RotateCcw size={16} /> Novo simulado
          </button>
        </div>
      </div>
    </div>
  );
}
