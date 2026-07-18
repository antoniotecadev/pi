'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  BookOpen,
  Trophy,
  Target,
  Flame,
  ChevronRight,
  CheckCircle2,
  Clock,
  BarChart3,
  Play,
  ArrowRight,
  Star,
  TrendingUp,
  BookMarked,
  Zap,
  Award,
  RotateCcw,
  History,
} from 'lucide-react';
import AppLogo from '@/components/ui/AppLogo';

interface QuizScore {
  id: string;
  capitulo: string;
  score: number;
  total: number;
  data: string;
  passed: boolean;
}

interface ChapterProgress {
  id: string;
  numero: number;
  titulo: string;
  concluido: boolean;
  atual?: boolean;
  progresso?: number;
}

const activeConcurso = {
  id: 'minint',
  sigla: 'MININT',
  nome: 'Ministério do Interior',
  area: 'Polícia Nacional de Angola (PNA)',
  color: '#B91C1C',
  bgLight: '#FEF2F2',
  borderColor: '#FECACA',
  textColor: '#7F1D1D',
  icon: '🛡️',
  dataExame: '15 de Setembro de 2025',
  diasRestantes: 63,
};

const chapterProgress: ChapterProgress[] = [
  { id: 'cap-01', numero: 1, titulo: 'Introdução à Administração Pública', concluido: true },
  { id: 'cap-02', numero: 2, titulo: 'Estrutura Orgânica do Estado Angolano', concluido: true },
  { id: 'cap-03', numero: 3, titulo: 'Princípios da Função Pública', concluido: true },
  { id: 'cap-04', numero: 4, titulo: 'Direitos e Deveres do Funcionário Público', concluido: false, atual: true, progresso: 42 },
  { id: 'cap-05', numero: 5, titulo: 'Regime Disciplinar e Sanções', concluido: false },
  { id: 'cap-06', numero: 6, titulo: 'Recrutamento e Selecção de Pessoal', concluido: false },
  { id: 'cap-07', numero: 7, titulo: 'Avaliação de Desempenho', concluido: false },
  { id: 'cap-08', numero: 8, titulo: 'Progressão na Carreira', concluido: false },
  { id: 'cap-09', numero: 9, titulo: 'Segurança Social dos Funcionários', concluido: false },
  { id: 'cap-10', numero: 10, titulo: 'Legislação Complementar', concluido: false },
];

const recentQuizScores: QuizScore[] = [
  { id: 'q-01', capitulo: 'Cap. 3 — Princípios da Função Pública', score: 4, total: 4, data: 'Hoje', passed: true },
  { id: 'q-02', capitulo: 'Cap. 2 — Estrutura Orgânica do Estado', score: 3, total: 4, data: 'Ontem', passed: true },
  { id: 'q-03', capitulo: 'Cap. 1 — Introdução à Administração', score: 2, total: 4, data: 'Há 2 dias', passed: false },
];

const stats = {
  diasConsecutivos: 5,
  tempoEstudado: '4h 32min',
  capitulosconcluidos: 3,
  totalCapitulos: 10,
  mediaQuiz: 75,
  xpTotal: 1240,
};

export default function StudentHubClient() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const completedCount = chapterProgress.filter((c) => c.concluido).length;
  const totalCount = chapterProgress.length;
  const overallProgress = Math.round((completedCount / totalCount) * 100);
  const currentChapter = chapterProgress.find((c) => c.atual);

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-card border-b border-border shadow-card">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-8 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AppLogo size={32} onClick={() => router.push('/')} />
            <span className="font-display text-base font-700 text-primary hidden sm:block">
              Preparação Inteligente
            </span>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 bg-amber-50 border border-amber-200 rounded-full px-3 py-1">
              <Zap size={13} className="text-amber-500" />
              <span className="text-xs font-700 text-amber-700">{stats.xpTotal} XP</span>
            </div>
            <button
              onClick={() => router.push('/premium-access-payment-screen')}
              className="hidden sm:flex items-center gap-1.5 bg-primary text-primary-foreground text-xs font-600 px-3 py-1.5 rounded-lg hover:opacity-90 transition-opacity"
            >
              Premium
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-screen-xl mx-auto px-4 sm:px-8 xl:px-12 py-8 space-y-8">
        {/* Welcome + Concurso Banner */}
        <section>
          <div className="mb-2">
            <h1 className="text-2xl sm:text-3xl font-800 text-foreground">Bem-vindo de volta 👋</h1>
            <p className="text-muted-foreground text-sm mt-1">Continue de onde parou. O seu progresso está guardado.</p>
          </div>

          {/* Active Concurso Card */}
          <div
            className="mt-5 rounded-2xl border p-5 sm:p-6 relative overflow-hidden"
            style={{ backgroundColor: activeConcurso.bgLight, borderColor: activeConcurso.borderColor }}
          >
            {/* Background decoration */}
            <div
              className="absolute right-0 top-0 w-32 h-32 rounded-full opacity-10 -translate-y-8 translate-x-8"
              style={{ backgroundColor: activeConcurso.color }}
            />
            <div
              className="absolute right-8 bottom-0 w-20 h-20 rounded-full opacity-10 translate-y-6"
              style={{ backgroundColor: activeConcurso.color }}
            />

            <div className="relative">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shadow-sm"
                    style={{ backgroundColor: activeConcurso.color + '20' }}
                  >
                    {activeConcurso.icon}
                  </div>
                  <div>
                    <p className="text-xs font-600 uppercase tracking-wider" style={{ color: activeConcurso.color }}>
                      Concurso Activo
                    </p>
                    <h2 className="text-lg font-800" style={{ color: activeConcurso.textColor }}>
                      {activeConcurso.sigla}
                    </h2>
                    <p className="text-sm" style={{ color: activeConcurso.textColor + 'CC' }}>
                      {activeConcurso.area}
                    </p>
                  </div>
                </div>

                <div className="text-right hidden sm:block">
                  <p className="text-xs font-500" style={{ color: activeConcurso.textColor + 'AA' }}>
                    Data do Exame
                  </p>
                  <p className="text-sm font-700" style={{ color: activeConcurso.textColor }}>
                    {activeConcurso.dataExame}
                  </p>
                  <div
                    className="mt-1 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-700"
                    style={{ backgroundColor: activeConcurso.color + '20', color: activeConcurso.color }}
                  >
                    <Clock size={10} />
                    {activeConcurso.diasRestantes} dias restantes
                  </div>
                </div>
              </div>

              {/* Progress bar */}
              <div className="mt-5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-600" style={{ color: activeConcurso.textColor }}>
                    Progresso Geral
                  </span>
                  <span className="text-xs font-700" style={{ color: activeConcurso.color }}>
                    {overallProgress}%
                  </span>
                </div>
                <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: activeConcurso.color + '20' }}>
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${overallProgress}%`, backgroundColor: activeConcurso.color }}
                  />
                </div>
                <p className="text-xs mt-1.5" style={{ color: activeConcurso.textColor + 'AA' }}>
                  {completedCount} de {totalCount} capítulos concluídos
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Continue Reading + Quick Stats */}
        <section className="grid grid-cols-1 lg:grid-cols-5 gap-5">
          {/* Continue Reading — main CTA */}
          <div className="lg:col-span-3 bg-card border border-border rounded-2xl p-6 shadow-card flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <BookMarked size={16} className="text-primary" />
                <span className="text-xs font-600 text-muted-foreground uppercase tracking-wider">Continuar Leitura</span>
              </div>
              <h3 className="text-xl font-800 text-foreground mt-2 leading-snug">
                Cap. {currentChapter?.numero} — {currentChapter?.titulo}
              </h3>
              <p className="text-sm text-muted-foreground mt-1">
                {activeConcurso.sigla} · {activeConcurso.area}
              </p>

              {/* Reading progress */}
              <div className="mt-5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-600 text-muted-foreground">Progresso do capítulo</span>
                  <span className="text-xs font-700 text-primary">{currentChapter?.progresso ?? 0}%</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary rounded-full transition-all duration-500"
                    style={{ width: `${currentChapter?.progresso ?? 0}%` }}
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-1.5">
                  Retomar da posição guardada — página 3 de 7
                </p>
              </div>
            </div>

            <button
              onClick={() => router.push('/smart-reader-interface')}
              className="mt-6 w-full flex items-center justify-center gap-2 bg-primary text-primary-foreground font-700 py-3.5 rounded-xl hover:opacity-90 transition-all active:scale-[0.98] shadow-sm"
            >
              <Play size={16} fill="currentColor" />
              Continuar a Ler
              <ArrowRight size={15} />
            </button>
          </div>

          {/* Quick Stats */}
          <div className="lg:col-span-2 grid grid-cols-2 gap-3">
            <div className="bg-card border border-border rounded-2xl p-4 shadow-card flex flex-col gap-2">
              <div className="w-9 h-9 rounded-xl bg-orange-100 flex items-center justify-center">
                <Flame size={18} className="text-orange-500" />
              </div>
              <p className="text-2xl font-800 text-foreground">{stats.diasConsecutivos}</p>
              <p className="text-xs text-muted-foreground font-500 leading-tight">Dias consecutivos de estudo</p>
            </div>

            <div className="bg-card border border-border rounded-2xl p-4 shadow-card flex flex-col gap-2">
              <div className="w-9 h-9 rounded-xl bg-blue-100 flex items-center justify-center">
                <Clock size={18} className="text-blue-500" />
              </div>
              <p className="text-2xl font-800 text-foreground">{stats.tempoEstudado}</p>
              <p className="text-xs text-muted-foreground font-500 leading-tight">Tempo total estudado</p>
            </div>

            <div className="bg-card border border-border rounded-2xl p-4 shadow-card flex flex-col gap-2">
              <div className="w-9 h-9 rounded-xl bg-green-100 flex items-center justify-center">
                <Target size={18} className="text-green-600" />
              </div>
              <p className="text-2xl font-800 text-foreground">{stats.mediaQuiz}%</p>
              <p className="text-xs text-muted-foreground font-500 leading-tight">Média nos quizzes</p>
            </div>

            <div className="bg-card border border-border rounded-2xl p-4 shadow-card flex flex-col gap-2">
              <div className="w-9 h-9 rounded-xl bg-purple-100 flex items-center justify-center">
                <Award size={18} className="text-purple-600" />
              </div>
              <p className="text-2xl font-800 text-foreground">{stats.xpTotal}</p>
              <p className="text-xs text-muted-foreground font-500 leading-tight">Pontos de experiência (XP)</p>
            </div>
          </div>
        </section>

        {/* Chapter Progress + Recent Quiz Scores */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Chapter Progress */}
          <div className="bg-card border border-border rounded-2xl shadow-card overflow-hidden">
            <div className="px-5 py-4 border-b border-border flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BookOpen size={16} className="text-primary" />
                <h3 className="font-700 text-foreground text-sm">Progresso dos Capítulos</h3>
              </div>
              <span className="text-xs text-muted-foreground font-500">
                {completedCount}/{totalCount} concluídos
              </span>
            </div>

            <div className="divide-y divide-border">
              {chapterProgress.map((chapter) => (
                <div
                  key={chapter.id}
                  className={`flex items-center gap-3 px-5 py-3.5 transition-colors ${
                    chapter.atual ? 'bg-primary/5' : 'hover:bg-muted/50'
                  }`}
                >
                  {/* Status icon */}
                  <div className="flex-shrink-0">
                    {chapter.concluido ? (
                      <div className="w-7 h-7 rounded-full bg-green-100 flex items-center justify-center">
                        <CheckCircle2 size={14} className="text-green-600" />
                      </div>
                    ) : chapter.atual ? (
                      <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center">
                        <Play size={12} className="text-primary" fill="currentColor" />
                      </div>
                    ) : (
                      <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center">
                        <span className="text-xs font-700 text-muted-foreground">{chapter.numero}</span>
                      </div>
                    )}
                  </div>

                  {/* Chapter info */}
                  <div className="flex-1 min-w-0">
                    <p
                      className={`text-sm font-600 truncate ${
                        chapter.concluido
                          ? 'text-muted-foreground line-through'
                          : chapter.atual
                          ? 'text-primary' :'text-foreground'
                      }`}
                    >
                      {chapter.titulo}
                    </p>
                    {chapter.atual && chapter.progresso !== undefined && (
                      <div className="mt-1 flex items-center gap-2">
                        <div className="flex-1 h-1 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary rounded-full"
                            style={{ width: `${chapter.progresso}%` }}
                          />
                        </div>
                        <span className="text-xs text-primary font-600">{chapter.progresso}%</span>
                      </div>
                    )}
                  </div>

                  {/* Badge */}
                  {chapter.atual && (
                    <span className="flex-shrink-0 text-xs font-700 text-primary bg-primary/10 rounded-full px-2 py-0.5">
                      A ler
                    </span>
                  )}
                  {chapter.concluido && (
                    <span className="flex-shrink-0 text-xs font-600 text-green-600">✓</span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Recent Quiz Scores */}
          <div className="bg-card border border-border rounded-2xl shadow-card overflow-hidden">
            <div className="px-5 py-4 border-b border-border flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BarChart3 size={16} className="text-primary" />
                <h3 className="font-700 text-foreground text-sm">Resultados Recentes dos Quizzes</h3>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <TrendingUp size={12} className="text-green-500" />
                  <span>Em melhoria</span>
                </div>
                <button
                  onClick={() => router.push('/quiz-history')}
                  className="flex items-center gap-1 text-xs font-700 text-primary hover:opacity-80 transition-opacity"
                >
                  <History size={12} />
                  Ver todos
                </button>
              </div>
            </div>

            <div className="p-5 space-y-4">
              {recentQuizScores.map((score, idx) => {
                const pct = Math.round((score.score / score.total) * 100);
                return (
                  <div key={score.id} className="flex items-center gap-4">
                    {/* Score circle */}
                    <div
                      className={`w-12 h-12 rounded-xl flex flex-col items-center justify-center flex-shrink-0 ${
                        score.passed ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
                      }`}
                    >
                      <span
                        className={`text-base font-800 leading-none ${
                          score.passed ? 'text-green-700' : 'text-red-600'
                        }`}
                      >
                        {score.score}/{score.total}
                      </span>
                      <span
                        className={`text-xs font-600 ${score.passed ? 'text-green-500' : 'text-red-400'}`}
                      >
                        {pct}%
                      </span>
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-600 text-foreground truncate">{score.capitulo}</p>
                      <div className="mt-1.5 flex items-center gap-2">
                        <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              score.passed ? 'bg-green-500' : 'bg-red-400'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Date + status */}
                    <div className="text-right flex-shrink-0">
                      <p className="text-xs text-muted-foreground">{score.data}</p>
                      {score.passed ? (
                        <div className="mt-1 flex items-center gap-1 justify-end">
                          <Star size={11} className="text-amber-400" fill="currentColor" />
                          <span className="text-xs font-600 text-amber-600">Aprovado</span>
                        </div>
                      ) : (
                        <div className="mt-1 flex items-center gap-1 justify-end">
                          <RotateCcw size={11} className="text-red-400" />
                          <span className="text-xs font-600 text-red-500">Rever</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Summary row */}
            <div className="px-5 py-4 border-t border-border bg-muted/30 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Trophy size={14} className="text-amber-500" />
                <span className="text-xs font-600 text-foreground">Média geral dos quizzes</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-20 h-1.5 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-amber-400 rounded-full"
                    style={{ width: `${stats.mediaQuiz}%` }}
                  />
                </div>
                <span className="text-sm font-800 text-amber-600">{stats.mediaQuiz}%</span>
              </div>
            </div>

            {/* Retry suggestion */}
            <div className="px-5 py-3 bg-red-50 border-t border-red-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <RotateCcw size={13} className="text-red-500" />
                <p className="text-xs text-red-700 font-500">
                  Recomendamos rever o Cap. 1 antes de avançar
                </p>
              </div>
              <button
                onClick={() => router.push('/smart-reader-interface')}
                className="text-xs font-700 text-red-600 hover:text-red-700 flex items-center gap-1"
              >
                Rever <ChevronRight size={12} />
              </button>
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => router.push('/smart-reader-interface')}
            className="flex-1 flex items-center justify-center gap-2 bg-primary text-primary-foreground font-700 py-4 rounded-xl hover:opacity-90 transition-all active:scale-[0.98] shadow-sm"
          >
            <Play size={16} fill="currentColor" />
            Continuar a Ler — Cap. {currentChapter?.numero}
          </button>
          <button
            onClick={() => router.push('/quiz-history')}
            className="flex items-center justify-center gap-2 border border-border text-foreground font-600 py-4 px-6 rounded-xl hover:bg-muted transition-colors"
          >
            <History size={16} />
            Histórico de Quizzes
          </button>
          <button
            onClick={() => router.push('/')}
            className="flex items-center justify-center gap-2 border border-border text-foreground font-600 py-4 px-6 rounded-xl hover:bg-muted transition-colors"
          >
            <BookOpen size={16} />
            Mudar de Concurso
          </button>
        </section>
      </main>
    </div>
  );
}
