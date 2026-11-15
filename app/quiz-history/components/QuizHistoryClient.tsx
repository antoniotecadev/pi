'use client';

import { reviewHrefFor } from '@/lib/minint-chapters';
import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Trophy, CheckCircle2, XCircle, ChevronDown, Filter, BarChart3, Star, RotateCcw, Calendar, BookOpen, TrendingUp, TrendingDown, Minus, Trash2, Sparkles } from 'lucide-react';
import AppLogo from '@/components/ui/AppLogo';
import ThemeToggle from '@/components/ThemeToggle';
import { loadQuizHistory, deleteQuizResult } from '@/lib/quiz-history';
import type { QuizHistoryEntry } from '@/lib/quiz-history';

interface DisplayResult extends QuizHistoryEntry {
  capitulo: string;
  data: string;
  duracao: string;
  concursoColor: string;
}

const SIGLA_COLORS: Record<string, string> = {
  MININT: '#B91C1C',
  MINSA: '#15803D',
  MED: '#1D4ED8',
  AGT: '#B45309',
  INSS: '#6D28D9',
  BNA: '#0F766E',
  TRIBUNAL: '#475569',
  INEFOP: '#A16207',
};

function formatDate(dataISO: string): string {
  const d = new Date(dataISO);
  if (Number.isNaN(d.getTime())) return '';
  const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

function formatDuration(seg: number): string {
  const min = Math.floor(seg / 60);
  const s = seg % 60;
  return `${min}min ${String(s).padStart(2, '0')}s`;
}

function toDisplay(r: QuizHistoryEntry): DisplayResult {
  return {
    ...r,
    capitulo: r.chapterTitle,
    data: formatDate(r.dataISO),
    duracao: formatDuration(r.duracaoSeg),
    concursoColor: SIGLA_COLORS[r.contestSigla] || '#334155',
  };
}

export default function QuizHistoryClient() {
  const router = useRouter();
  const [filterConcurso, setFilterConcurso] = useState('Todos');
  const [filterDisciplina, setFilterDisciplina] = useState('Todas');
  const [filterStatus, setFilterStatus] = useState<'todos' | 'aprovado' | 'reprovado'>('todos');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  const quizHistoryQuery = useQuery({
    queryKey: ['quiz-history'],
    queryFn: loadQuizHistory,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  const results = useMemo(
    () => (quizHistoryQuery.data ?? []).map(toDisplay),
    [quizHistoryQuery.data],
  );

  useEffect(() => {
    if (typeof window !== 'undefined' && results.length > 0) {
      const saved = localStorage.getItem('preparacao_active_contest');
      if (saved) {
        const siglaMap: Record<string, string> = {
          minint: 'MININT', med: 'MED', minsa: 'MINSA', agt: 'AGT',
          inss: 'INSS', bna: 'BNA', tribunal: 'Tribunal', inefop: 'INEFOP',
        };
        const sigla = siglaMap[saved];
        if (sigla && results.some((e) => e.contestSigla === sigla)) {
          setFilterConcurso(sigla);
        }
      }
    }
  }, [results]);

  const concursos = useMemo(
    () => ['Todos', ...Array.from(new Set(results.map((r) => r.contestSigla)))],
    [results],
  );
  const disciplinas = useMemo(
    () => ['Todas', ...Array.from(new Set(results.map((r) => r.chapterTitle)))],
    [results],
  );

  const filtered = useMemo(() => {
    return results.filter((r) => {
      const matchConcurso = filterConcurso === 'Todos' || r.contestSigla === filterConcurso;
      const matchDisciplina = filterDisciplina === 'Todas' || r.chapterTitle === filterDisciplina;
      const matchStatus =
        filterStatus === 'todos' ||
        (filterStatus === 'aprovado' && r.passed) ||
        (filterStatus === 'reprovado' && !r.passed);
      return matchConcurso && matchDisciplina && matchStatus;
    });
  }, [results, filterConcurso, filterDisciplina, filterStatus]);

  const totalScore = filtered.reduce((acc, r) => acc + r.score, 0);
  const totalQuestions = filtered.reduce((acc, r) => acc + r.total, 0);
  const overallPct = totalQuestions > 0 ? Math.round((totalScore / totalQuestions) * 100) : 0;
  const passedCount = filtered.filter((r) => r.passed).length;

  const hasFilters = filterConcurso !== 'Todos' || filterDisciplina !== 'Todas' || filterStatus !== 'todos';
  const loading = quizHistoryQuery.isLoading || quizHistoryQuery.isFetching;
  const empty = !loading && results.length === 0 && !hasFilters;

  function toggleExpand(id: string) {
    setExpandedId((prev) => (prev === id ? null : id));
  }

  async function handleDelete(id: string) {
    await deleteQuizResult(id);
    if (expandedId === id) setExpandedId(null);
    quizHistoryQuery.refetch();
  }

  const activeFiltersCount = [
    filterConcurso !== 'Todos',
    filterDisciplina !== 'Todas',
    filterStatus !== 'todos',
  ].filter(Boolean).length;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-card border-b border-border shadow-card">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-8 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push('/student-hub')}
              className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-muted transition-colors"
              aria-label="Voltar ao painel"
            >
              <ArrowLeft size={18} className="text-foreground" />
            </button>
            <AppLogo size={28} onClick={() => router.push('/')} />
            <div className="hidden sm:block">
              <h1 className="font-display text-sm font-700 text-foreground leading-none">Histórico de Quizzes</h1>
              <p className="text-xs text-muted-foreground mt-0.5">Resultados reais dos teus simulados</p>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            <button
              onClick={() => setShowFilters((v) => !v)}
              className={`flex items-center gap-2 text-sm font-600 px-3 py-1.5 rounded-lg border transition-colors ${
                showFilters || activeFiltersCount > 0
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'border-border text-foreground hover:bg-muted'
              }`}
            >
              <Filter size={14} />
              <span className="hidden sm:inline">Filtros</span>
              {activeFiltersCount > 0 && (
                <span className="w-4 h-4 rounded-full bg-white text-primary text-xs font-800 flex items-center justify-center">
                  {activeFiltersCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-screen-xl mx-auto px-4 sm:px-8 xl:px-12 py-6 space-y-6">

        {/* Filter Panel */}
        {showFilters && (
          <div className="bg-card border border-border rounded-2xl p-5 shadow-card animate-slide-up">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-600 text-muted-foreground uppercase tracking-wider block mb-2">
                  Concurso
                </label>
                <div className="flex flex-wrap gap-2">
                  {concursos.map((c) => (
                    <button
                      key={c}
                      onClick={() => setFilterConcurso(c)}
                      className={`text-xs font-600 px-3 py-1.5 rounded-lg border transition-colors ${
                        filterConcurso === c
                          ? 'bg-primary text-primary-foreground border-primary'
                          : 'border-border text-foreground hover:bg-muted'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-600 text-muted-foreground uppercase tracking-wider block mb-2">
                  Capítulo
                </label>
                <div className="flex flex-wrap gap-2">
                  {disciplinas.map((d) => (
                    <button
                      key={d}
                      onClick={() => setFilterDisciplina(d)}
                      className={`text-xs font-600 px-3 py-1.5 rounded-lg border transition-colors ${
                        filterDisciplina === d
                          ? 'bg-primary text-primary-foreground border-primary'
                          : 'border-border text-foreground hover:bg-muted'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-600 text-muted-foreground uppercase tracking-wider block mb-2">
                  Resultado
                </label>
                <div className="flex flex-wrap gap-2">
                  {(['todos', 'aprovado', 'reprovado'] as const).map((s) => (
                    <button
                      key={s}
                      onClick={() => setFilterStatus(s)}
                      className={`text-xs font-600 px-3 py-1.5 rounded-lg border transition-colors capitalize ${
                        filterStatus === s
                          ? 'bg-primary text-primary-foreground border-primary'
                          : 'border-border text-foreground hover:bg-muted'
                      }`}
                    >
                      {s === 'todos' ? 'Todos' : s === 'aprovado' ? 'Aprovado' : 'Reprovado'}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {activeFiltersCount > 0 && (
              <button
                onClick={() => { setFilterConcurso('Todos'); setFilterDisciplina('Todas'); setFilterStatus('todos'); }}
                className="mt-4 text-xs font-600 text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1"
              >
                <XCircle size={12} />
                Limpar filtros
              </button>
            )}
          </div>
        )}

        {/* Summary Stats */}
        {!empty && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-card border border-border rounded-2xl p-4 shadow-card">
              <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center mb-2">
                <BarChart3 size={15} className="text-blue-600" />
              </div>
              <p className="text-2xl font-800 text-foreground">{filtered.length}</p>
              <p className="text-xs text-muted-foreground font-500 mt-0.5">Quizzes realizados</p>
            </div>

            <div className="bg-card border border-border rounded-2xl p-4 shadow-card">
              <div className="w-8 h-8 rounded-lg bg-green-100 flex items-center justify-center mb-2">
                <Trophy size={15} className="text-green-600" />
              </div>
              <p className="text-2xl font-800 text-foreground">{passedCount}</p>
              <p className="text-xs text-muted-foreground font-500 mt-0.5">Aprovações</p>
            </div>

            <div className="bg-card border border-border rounded-2xl p-4 shadow-card">
              <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center mb-2">
                <Star size={15} className="text-amber-600" />
              </div>
              <p className="text-2xl font-800 text-foreground">{overallPct}%</p>
              <p className="text-xs text-muted-foreground font-500 mt-0.5">Média geral</p>
            </div>

            <div className="bg-card border border-border rounded-2xl p-4 shadow-card">
              <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center mb-2">
                <BookOpen size={15} className="text-purple-600" />
              </div>
              <p className="text-2xl font-800 text-foreground">{totalScore}/{totalQuestions}</p>
              <p className="text-xs text-muted-foreground font-500 mt-0.5">Respostas certas</p>
            </div>
          </div>
        )}

        {/* Results List */}
        <div className="space-y-3">
          {loading ? (
            <div className="bg-card border border-border rounded-2xl p-12 text-center shadow-card">
              <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin mx-auto mb-4" />
              <p className="text-sm text-muted-foreground">A carregar o teu histórico...</p>
            </div>
          ) : empty ? (
            <div className="bg-card border border-border rounded-2xl p-12 text-center shadow-card">
              <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Sparkles size={24} className="text-primary" />
              </div>
              <p className="font-700 text-foreground mb-1">Ainda não fizeste nenhum quiz</p>
              <p className="text-sm text-muted-foreground max-w-sm mx-auto mb-5">
                Conclui um quiz num capítulo do Leitor Inteligente e o resultado vai aparecer aqui — junto com a média no teu painel.
              </p>
              <button
                onClick={() => router.push('/smart-reader-interface')}
                className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-bold px-5 py-2.5 rounded-xl text-sm shadow-md hover:opacity-90 transition-opacity"
              >
                <BookOpen size={15} />
                Fazer Primeiro Quiz
              </button>
            </div>
          ) : filtered.length === 0 ? (
            <div className="bg-card border border-border rounded-2xl p-12 text-center shadow-card">
              <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
                <BarChart3 size={24} className="text-muted-foreground" />
              </div>
              <p className="font-700 text-foreground mb-1">Nenhum resultado encontrado</p>
              <p className="text-sm text-muted-foreground">Tente ajustar os filtros aplicados.</p>
            </div>
          ) : (
            filtered.map((result) => {
              const pct = Math.round((result.score / result.total) * 100);
              const isExpanded = expandedId === result.id;

              return (
                <div
                  key={result.id}
                  className="bg-card border border-border rounded-2xl shadow-card overflow-hidden transition-all duration-200"
                >
                  <button
                    onClick={() => toggleExpand(result.id)}
                    className="w-full text-left px-5 py-4 hover:bg-muted/30 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div
                        className={`w-14 h-14 rounded-xl flex flex-col items-center justify-center flex-shrink-0 border ${
                          result.passed
                            ? 'bg-green-50 border-green-200' :'bg-red-50 border-red-200'
                        }`}
                      >
                        <span
                          className={`text-base font-800 leading-none ${
                            result.passed ? 'text-green-700' : 'text-red-600'
                          }`}
                        >
                          {result.score}/{result.total}
                        </span>
                        <span
                          className={`text-xs font-700 mt-0.5 ${
                            result.passed ? 'text-green-500' : 'text-red-400'
                          }`}
                        >
                          {pct}%
                        </span>
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <span
                            className="text-xs font-700 px-2 py-0.5 rounded-full"
                            style={{
                              backgroundColor: result.concursoColor + '18',
                              color: result.concursoColor,
                            }}
                          >
                            {result.contestSigla}
                          </span>
                          {result.chapterId && (
                            <span className="text-xs text-muted-foreground font-500">{result.chapterId}</span>
                          )}
                        </div>
                        <p className="text-sm font-700 text-foreground truncate">{result.capitulo}</p>

                        <div className="mt-2 flex items-center gap-2">
                          <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden max-w-[140px]">
                            <div
                              className={`h-full rounded-full transition-all duration-500 ${
                                result.passed ? 'bg-green-500' : 'bg-red-400'
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <div className="flex items-center gap-1">
                            {result.passed ? (
                              <>
                                <TrendingUp size={11} className="text-green-500" />
                                <span className="text-xs font-600 text-green-600">Aprovado</span>
                              </>
                            ) : (
                              <>
                                <TrendingDown size={11} className="text-red-400" />
                                <span className="text-xs font-600 text-red-500">Reprovado</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex-shrink-0 text-right flex flex-col items-end gap-2">
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Calendar size={11} />
                          <span>{result.data}</span>
                        </div>
                        <div className="text-xs text-muted-foreground">{result.duracao}</div>
                        <div className={`transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}>
                          <ChevronDown size={16} className="text-muted-foreground" />
                        </div>
                      </div>
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="border-t border-border animate-slide-up">
                      <div className="px-5 py-3 bg-muted/30 flex items-center justify-between">
                        <span className="text-xs font-700 text-foreground uppercase tracking-wider">
                          Detalhes por Pergunta
                        </span>
                        <div className="flex items-center gap-3">
                          <span className="text-xs text-muted-foreground">
                            {result.perguntas.filter((p) => p.correta).length} certas ·{' '}
                            {result.perguntas.filter((p) => !p.correta).length} erradas
                          </span>
                        </div>
                      </div>

                      <div className="divide-y divide-border">
                        {result.perguntas.map((pergunta, idx) => (
                          <div key={`${result.id}-q-${idx}`} className="px-5 py-4">
                            <div className="flex items-start gap-3">
                              <div className="flex-shrink-0 mt-0.5">
                                {pergunta.correta ? (
                                  <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center">
                                    <CheckCircle2 size={13} className="text-green-600" />
                                  </div>
                                ) : (
                                  <div className="w-6 h-6 rounded-full bg-red-100 flex items-center justify-center">
                                    <XCircle size={13} className="text-red-500" />
                                  </div>
                                )}
                              </div>

                              <div className="flex-1 min-w-0">
                                <p className="text-xs font-600 text-muted-foreground mb-1">
                                  Pergunta {idx + 1}
                                </p>
                                <p className="text-sm font-600 text-foreground leading-snug mb-3">
                                  {pergunta.pergunta}
                                </p>

                                <div className="space-y-2">
                                  <div
                                    className={`flex items-start gap-2 rounded-lg px-3 py-2 text-xs font-500 ${
                                      pergunta.correta
                                        ? 'bg-green-50 text-green-800' :'bg-red-50 text-red-700'
                                    }`}
                                  >
                                    <span className="font-700 flex-shrink-0 mt-0.5">
                                      {pergunta.correta ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
                                    </span>
                                    <div>
                                      <span className="font-700">
                                        {pergunta.correta ? 'Resposta correcta: ' : 'Respondeu: '}
                                      </span>
                                      {pergunta.opcaoEscolhida}
                                    </div>
                                  </div>

                                  {!pergunta.correta && (
                                    <div className="flex items-start gap-2 rounded-lg px-3 py-2 text-xs font-500 bg-green-50 text-green-800">
                                      <span className="font-700 flex-shrink-0 mt-0.5"><CheckCircle2 size={14} /></span>
                                      <div>
                                        <span className="font-700">Resposta correcta: </span>
                                        {pergunta.opcaoCorreta}
                                      </div>
                                    </div>
                                  )}
                                </div>

                                {!pergunta.correta && (
                                  <div className="mt-2 flex items-start gap-2 rounded-lg px-3 py-2 bg-amber-50 border border-amber-100">
                                    <Minus size={12} className="text-amber-500 flex-shrink-0 mt-0.5" />
                                    <p className="text-xs text-amber-800 font-500 leading-relaxed">
                                      {pergunta.explicacao}
                                    </p>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="px-5 py-3 border-t border-border bg-muted/20 flex items-center justify-between">
                        <button
                          onClick={() => router.push(reviewHrefFor(result.chapterId))}
                          className="flex items-center gap-1.5 text-xs font-600 text-primary hover:opacity-80 transition-opacity"
                        >
                          <BookOpen size={13} />
                          Reler capítulo
                        </button>
                        <div className="flex items-center gap-3">
                          {!result.passed && (
                            <button
                              onClick={() => router.push(reviewHrefFor(result.chapterId))}
                              className="flex items-center gap-1.5 text-xs font-700 text-white bg-primary px-3 py-1.5 rounded-lg hover:opacity-90 transition-opacity"
                            >
                              <RotateCcw size={12} />
                              Refazer quiz
                            </button>
                          )}
                          <button
                            onClick={() => handleDelete(result.id)}
                            className="flex items-center gap-1.5 text-xs font-600 text-muted-foreground hover:text-red-500 transition-colors"
                          >
                            <Trash2 size={12} />
                            Eliminar
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </main>
    </div>
  );
}
