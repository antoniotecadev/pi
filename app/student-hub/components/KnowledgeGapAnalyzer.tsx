'use client';

import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { writeStudyTrack } from '@/lib/study-track';
import { MININT_CHAPTERS } from '@/lib/minint-chapters';
import type { KnowledgeGap as TopicGap } from '@/lib/content-types';
import { loadQuizHistory } from '@/lib/quiz-history';
import type { QuizHistoryEntry } from '@/lib/quiz-history';
import {
  AlertTriangle,
  Target,
  Brain,
  CheckCircle2,
  XCircle,
  TrendingDown,
  TrendingUp,
  Sparkles,
  Zap,
  Filter,
  ShieldAlert,
  ChevronDown,
  ChevronUp,
  BarChart2,
  RefreshCw
} from 'lucide-react';


interface KnowledgeGapAnalyzerProps {
  activeContestId?: string;
  subCareerKey?: string;
}

function subjectForChapter(title: string, chapterId?: string): string {
  if (chapterId && MININT_CHAPTERS[chapterId]) return MININT_CHAPTERS[chapterId].materia;
  if (chapterId === 'simulado-oficial') return 'Simulado (5 matérias)';
  const normalized = title.toLowerCase();
  if (normalized.includes('constituição') || normalized.includes('direitos')) return 'Direito Constitucional';
  if (normalized.includes('polícia') || normalized.includes('pna')) return 'Legislação Orgânica PNA';
  if (normalized.includes('disciplin')) return 'Direito Disciplinar';
  if (normalized.includes('lógica') || normalized.includes('raciocínio')) return 'Raciocínio Lógico';
  if (normalized.includes('saúde') || normalized.includes('malária') || normalized.includes('hiv')) return 'Saúde Pública';
  if (normalized.includes('educação') || normalized.includes('didática')) return 'Educação';
  return 'Conhecimentos Gerais';
}

function relativeDate(dataISO: string): string {
  const elapsedDays = Math.floor((Date.now() - new Date(dataISO).getTime()) / 86400000);
  if (elapsedDays <= 0) return 'Hoje';
  if (elapsedDays === 1) return 'Ontem';
  return `Há ${elapsedDays} dias`;
}

function gapsFromHistory(history: QuizHistoryEntry[], contestId: string, subCareerKey?: string): TopicGap[] {
  const entries = history.filter(entry => entry.contestId === contestId && (!subCareerKey || entry.areaId === subCareerKey));
  const grouped = new Map<string, { title: string; total: number; correct: number; lastTested: string }>();

  entries.forEach(entry => {
    const current = grouped.get(entry.chapterId) || { title: entry.chapterTitle, total: 0, correct: 0, lastTested: entry.dataISO };
    current.title = entry.chapterTitle || current.title;
    current.total += entry.total;
    current.correct += entry.score;
    if (new Date(entry.dataISO).getTime() > new Date(current.lastTested).getTime()) current.lastTested = entry.dataISO;
    grouped.set(entry.chapterId, current);
  });

  return Array.from(grouped.entries()).map(([chapterId, item]) => {
    const accuracy = item.total > 0 ? Math.round((item.correct / item.total) * 100) : 0;
    const riskLevel: TopicGap['riskLevel'] = accuracy < 50 ? 'critical' : accuracy < 70 ? 'warning' : 'mastered';
    return {
      id: `history-${contestId}-${chapterId}`,
      subject: subjectForChapter(item.title, chapterId),
      topicName: item.title,
      accuracy,
      totalQuestions: item.total,
      correctAnswers: item.correct,
      errorReason: 'Calculado a partir das respostas registadas nos seus quizzes.',
      recommendedAction: accuracy < 70 ? 'Rever este capítulo e repetir um quiz direcionado.' : 'Continuar a praticar para manter o rendimento.',
      riskLevel,
      trend: 'stable' as TopicGap['trend'],
      lastTested: relativeDate(item.lastTested),
      priority: accuracy < 50,
      drillQuestions: [],
    };
  }).sort((a, b) => a.accuracy - b.accuracy);
}

export default function KnowledgeGapAnalyzer({ activeContestId = 'minint', subCareerKey }: KnowledgeGapAnalyzerProps) {
  const router = useRouter();

  // "Treinar lacuna": abre o capítulo certo no leitor (com o quiz no fim) ou
  // o simulado. Não há perguntas de treino separadas por tópico.
  const trainGap = (gap: TopicGap) => {
    const chapterId = gap.id.replace(`history-${activeContestId}-`, '');
    if (chapterId === 'simulado-oficial') {
      router.push('/simulado');
      return;
    }
    const minint = MININT_CHAPTERS[chapterId];
    if (minint) {
      writeStudyTrack(activeContestId, 'core');
      router.push(`/smart-reader-interface?capitulo=${minint.numero}`);
      return;
    }
    router.push('/smart-reader-interface');
  };
  const quizHistoryQuery = useQuery({
    queryKey: ['quiz-history', activeContestId],
    queryFn: loadQuizHistory,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  const historyGaps = useMemo(
    () => gapsFromHistory(quizHistoryQuery.data ?? [], activeContestId, subCareerKey),
    [quizHistoryQuery.data, activeContestId, subCareerKey],
  );
  const [manualGaps, setManualGaps] = useState<TopicGap[] | null>(null);
  const gaps = manualGaps ?? historyGaps;

  const [selectedSubject, setSelectedSubject] = useState<string>('todos');
  const [riskFilter, setRiskFilter] = useState<'todos' | 'critical' | 'warning' | 'mastered'>('todos');
  const [activeDrillGap, setActiveDrillGap] = useState<TopicGap | null>(null);
  const [drillAnswers, setDrillAnswers] = useState<Record<string, number>>({});
  const [drillSubmitted, setDrillSubmitted] = useState<boolean>(false);
  const [expandedGapId, setExpandedGapId] = useState<string | null>('gap-1');
  const [scanning, setScanning] = useState<boolean>(false);

  // Subject options
  const subjectsList = ['todos', ...Array.from(new Set(gaps.map(g => g.subject)))];

  // Filtering gaps
  const filteredGaps = gaps.filter(gap => {
    const matchSubject = selectedSubject === 'todos' || gap.subject === selectedSubject;
    const matchRisk = riskFilter === 'todos' || gap.riskLevel === riskFilter;
    return matchSubject && matchRisk;
  });

  // Calculate high level metrics
  const criticalCount = gaps.filter(g => g.riskLevel === 'critical').length;
  const warningCount = gaps.filter(g => g.riskLevel === 'warning').length;
  const masteredCount = gaps.filter(g => g.riskLevel === 'mastered').length;

  const totalQuestionsAll = gaps.reduce((acc, g) => acc + g.totalQuestions, 0);
  const totalCorrectAll = gaps.reduce((acc, g) => acc + g.correctAnswers, 0);
  const overallAccuracyPct = totalQuestionsAll > 0 ? Math.round((totalCorrectAll / totalQuestionsAll) * 100) : 0;

  // Toggle Priority
  const handleTogglePriority = (id: string) => {
    setManualGaps(prev =>
      (prev ?? historyGaps).map(g => g.id === id ? { ...g, priority: !g.priority } : g)
    );
  };

  // Recalculate from the actual quiz history.
  const handleRescanQuizHistory = () => {
    setScanning(true);
    void quizHistoryQuery.refetch().finally(() => setScanning(false));
  };

  // Submit Interactive Drill
  const handleOptionSelect = (qId: string, optionIdx: number) => {
    if (drillSubmitted) return;
    setDrillAnswers(prev => ({ ...prev, [qId]: optionIdx }));
  };

  const handleSubmitDrill = () => {
    if (!activeDrillGap || !activeDrillGap.drillQuestions) return;
    setDrillSubmitted(true);

    let correctCount = 0;
    activeDrillGap.drillQuestions.forEach(q => {
      if (drillAnswers[q.id] === q.correctIndex) {
        correctCount++;
      }
    });

    // Update gap metrics in main state
    const addedQuestions = activeDrillGap.drillQuestions.length;
    const newTotal = activeDrillGap.totalQuestions + addedQuestions;
    const newCorrect = activeDrillGap.correctAnswers + correctCount;
    const newAcc = Math.round((newCorrect / newTotal) * 100);

    setManualGaps(prev =>
      (prev ?? historyGaps).map(g => {
        if (g.id === activeDrillGap.id) {
          return {
            ...g,
            totalQuestions: newTotal,
            correctAnswers: newCorrect,
            accuracy: newAcc,
            riskLevel: newAcc >= 70 ? 'mastered' : newAcc >= 50 ? 'warning' : 'critical',
            trend: 'improving',
            lastTested: 'Hoje (Após treino)'
          };
        }
        return g;
      })
    );
  };

  const getRiskBadge = (risk: TopicGap['riskLevel']) => {
    switch (risk) {
      case 'critical':
        return (
          <span className="inline-flex items-center gap-1 bg-red-500/15 text-red-600 dark:text-red-400 border border-red-500/30 px-2.5 py-0.5 rounded-full text-[10px] font-800 uppercase tracking-wider">
            <ShieldAlert size={12} /> Lacuna Crítica (&lt;50%)
          </span>
        );
      case 'warning':
        return (
          <span className="inline-flex items-center gap-1 bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30 px-2.5 py-0.5 rounded-full text-[10px] font-800 uppercase tracking-wider">
            <AlertTriangle size={12} /> Requer Atenção (50-69%)
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 bg-green-500/15 text-green-600 dark:text-green-400 border border-green-500/30 px-2.5 py-0.5 rounded-full text-[10px] font-800 uppercase tracking-wider">
            <CheckCircle2 size={12} /> Domínio Sólido (≥70%)
          </span>
        );
    }
  };

  return (
    <div id="knowledge-gap-analyzer" className="bg-card border border-border rounded-[8px] p-5 sm:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-border">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-[8px] bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0 text-xl font-800 shadow-xs">
            <Brain size={22} />
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-800 text-foreground text-lg sm:text-xl tracking-tight">Analisador de Lacunas de Conhecimento</h3>
              <span className="inline-flex items-center gap-1 bg-primary/10 text-primary text-[10px] font-800 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                <Sparkles size={11} /> Diagnóstico Inteligente
              </span>
            </div>
            <p className="text-xs sm:text-sm text-muted-foreground font-500">
              Calculado a partir dos teus quizzes e simulados: mostra os capítulos onde estás a falhar mais.
            </p>
          </div>
        </div>

        {/* Action Button */}
        <button
          onClick={handleRescanQuizHistory}
          disabled={scanning}
          className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 py-2.5 rounded-xl text-xs font-800 transition-all cursor-pointer flex items-center justify-center gap-2 shadow-xs active:scale-95 disabled:opacity-50 self-start md:self-auto"
        >
          <RefreshCw size={14} className={scanning ? 'animate-spin' : ''} />
          <span>{scanning ? 'A Escanear Simulados...' : 'Re-escanear Histórico'}</span>
        </button>
      </div>

      {/* Summary Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-red-500/5 border border-red-500/20 rounded-[8px] p-4 flex flex-col justify-between space-y-2">
          <div className="flex items-center justify-between text-xs font-700 text-red-600 dark:text-red-400">
            <span>Lacunas Críticas</span>
            <ShieldAlert size={16} />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-900 text-foreground">{criticalCount}</span>
            <span className="text-xs text-muted-foreground font-600">tópicos (&lt;50%)</span>
          </div>
          <p className="text-[11px] text-muted-foreground font-500">Prioridade máxima de estudo</p>
        </div>

        <div className="bg-amber-500/5 border border-amber-500/20 rounded-[8px] p-4 flex flex-col justify-between space-y-2">
          <div className="flex items-center justify-between text-xs font-700 text-amber-600 dark:text-amber-400">
            <span>Em Alerta</span>
            <AlertTriangle size={16} />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-900 text-foreground">{warningCount}</span>
            <span className="text-xs text-muted-foreground font-600">tópicos (50-69%)</span>
          </div>
          <p className="text-[11px] text-muted-foreground font-500">Necessita de revisão direcionada</p>
        </div>

        <div className="bg-green-500/5 border border-green-500/20 rounded-[8px] p-4 flex flex-col justify-between space-y-2">
          <div className="flex items-center justify-between text-xs font-700 text-green-600 dark:text-green-400">
            <span>Tópicos Consolidados</span>
            <CheckCircle2 size={16} />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-900 text-foreground">{masteredCount}</span>
            <span className="text-xs text-muted-foreground font-600">tópicos (≥70%)</span>
          </div>
          <p className="text-[11px] text-muted-foreground font-500">Nível competitivo mantido</p>
        </div>

        <div className="bg-primary/5 border border-primary/20 rounded-[8px] p-4 flex flex-col justify-between space-y-2">
          <div className="flex items-center justify-between text-xs font-700 text-primary">
            <span>Rendimento Geral</span>
            <BarChart2 size={16} />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-900 text-foreground">{overallAccuracyPct}%</span>
            <span className="text-xs text-muted-foreground font-600">de acerto</span>
          </div>
          <p className="text-[11px] text-muted-foreground font-500">{totalQuestionsAll} questões analisadas</p>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-muted/40 p-3 rounded-[8px] border border-border">
        {/* Subject dropdown */}
        <div className="flex items-center gap-2">
          <Filter size={14} className="text-muted-foreground" />
          <span className="text-xs font-700 text-foreground">Matéria:</span>
          <select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="px-3 py-1.5 bg-card border border-border rounded-xl text-xs font-700 text-foreground focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
          >
            {subjectsList.map((subj) => (
              <option key={subj} value={subj}>
                {subj === 'todos' ? 'Todas as Matérias' : subj}
              </option>
            ))}
          </select>
        </div>

        {/* Risk Pills */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
          <button
            onClick={() => setRiskFilter('todos')}
            className={`px-3 py-1 rounded-lg text-xs font-700 transition-colors cursor-pointer ${
              riskFilter === 'todos'
                ? 'bg-primary text-primary-foreground'
                : 'bg-card text-muted-foreground hover:text-foreground border border-border'
            }`}
          >
            Todos ({gaps.length})
          </button>
          <button
            onClick={() => setRiskFilter('critical')}
            className={`px-3 py-1 rounded-lg text-xs font-700 transition-colors cursor-pointer ${
              riskFilter === 'critical'
                ? 'bg-red-600 text-white'
                : 'bg-card text-muted-foreground hover:text-foreground border border-border'
            }`}
          >
            Críticos ({criticalCount})
          </button>
          <button
            onClick={() => setRiskFilter('warning')}
            className={`px-3 py-1 rounded-lg text-xs font-700 transition-colors cursor-pointer ${
              riskFilter === 'warning'
                ? 'bg-amber-600 text-white'
                : 'bg-card text-muted-foreground hover:text-foreground border border-border'
            }`}
          >
            Alerta ({warningCount})
          </button>
          <button
            onClick={() => setRiskFilter('mastered')}
            className={`px-3 py-1 rounded-lg text-xs font-700 transition-colors cursor-pointer ${
              riskFilter === 'mastered'
                ? 'bg-green-600 text-white'
                : 'bg-card text-muted-foreground hover:text-foreground border border-border'
            }`}
          >
            Consolidados ({masteredCount})
          </button>
        </div>
      </div>

      {/* Gaps List */}
      <div className="space-y-3">
        {filteredGaps.length === 0 ? (
          <div className="text-center py-10 bg-muted/20 border border-dashed border-border rounded-[8px] space-y-2">
            <CheckCircle2 size={32} className="text-green-500 mx-auto" />
            <p className="text-sm font-700 text-foreground">
              {quizHistoryQuery.isLoading ? 'A carregar o seu histórico...' : 'Ainda não existem quizzes suficientes para calcular lacunas.'}
            </p>
            <p className="text-xs text-muted-foreground">
              {quizHistoryQuery.isLoading ? 'Os indicadores serão atualizados quando o histórico estiver disponível.' : 'Responda a um quiz para começar o diagnóstico real.'}
            </p>
          </div>
        ) : (
          filteredGaps.map((gap) => {
            const isExpanded = expandedGapId === gap.id;

            return (
              <div
                key={gap.id}
                className={`bg-card border rounded-[8px] transition-all ${
                  gap.riskLevel === 'critical'
                    ? 'border-red-500/30 hover:border-red-500/50'
                    : gap.riskLevel === 'warning'
                    ? 'border-amber-500/30 hover:border-amber-500/50'
                    : 'border-border hover:border-primary/40'
                }`}
              >
                {/* Gap Card Header */}
                <div
                  onClick={() => setExpandedGapId(isExpanded ? null : gap.id)}
                  className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer"
                >
                  <div className="flex items-start gap-3.5 flex-1">
                    <div
                      className={`w-10 p-8 h-10 flex items-center justify-center text-lg font-800 shrink-0 ${
                        gap.riskLevel === 'critical'
                          ? 'bg-red-500/10 text-red-600 dark:text-red-400'
                          : gap.riskLevel === 'warning'
                          ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                          : 'bg-green-500/10 text-green-600 dark:text-green-400'
                      }`}
                    >
                      {gap.accuracy}%
                    </div>

                    <div className="space-y-1 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[11px] font-700 text-muted-foreground uppercase tracking-wider">
                          {gap.subject}
                        </span>
                        {getRiskBadge(gap.riskLevel)}
                        {gap.priority && (
                          <span className="bg-primary/10 text-primary text-[10px] font-800 px-2 py-0.2 rounded border border-primary/20">
                            Alta Prioridade
                          </span>
                        )}
                      </div>

                      <h4 className="text-sm sm:text-base font-800 text-foreground leading-snug">
                        {gap.topicName}
                      </h4>

                      <div className="flex items-center gap-4 text-xs text-muted-foreground font-500 pt-0.5">
                        <span>
                          {gap.correctAnswers}/{gap.totalQuestions} acertos ({gap.accuracy}%)
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          {gap.trend === 'improving' ? (
                            <span className="text-green-600 dark:text-green-400 flex items-center gap-0.5 font-700">
                              <TrendingUp size={12} /> A melhorar
                            </span>
                          ) : gap.trend === 'declining' ? (
                            <span className="text-red-600 dark:text-red-400 flex items-center gap-0.5 font-700">
                              <TrendingDown size={12} /> A cair
                            </span>
                          ) : (
                            <span>Estável</span>
                          )}
                        </span>
                        <span>•</span>
                        <span>Último teste: {gap.lastTested}</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions & Chevron */}
                  <div className="flex items-center gap-2 self-end md:self-center">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        trainGap(gap);
                      }}
                      className="bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-800 px-3.5 py-2 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-xs active:scale-95"
                    >
                      <Target size={14} />
                      <span>Rever e treinar</span>
                    </button>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleTogglePriority(gap.id);
                      }}
                      className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                        gap.priority
                          ? 'bg-amber-500/10 text-amber-600 border-amber-500/30'
                          : 'bg-card text-muted-foreground hover:text-foreground border-border'
                      }`}
                      title={gap.priority ? 'Remover prioridade' : 'Marcar como prioridade'}
                    >
                      <Zap size={14} className={gap.priority ? 'fill-amber-500' : ''} />
                    </button>

                    <div className="p-2 text-muted-foreground">
                      {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                    </div>
                  </div>
                </div>

                {/* Expanded Details Section */}
                {isExpanded && (
                  <div className="px-5 pb-5 pt-2 border-t border-border/60 bg-muted/20 space-y-4 rounded-b-2xl">
                    {/* Diagnostic Reason */}
                    <div className="bg-card border border-border rounded-xl p-3.5 space-y-1">
                      <span className="text-[11px] font-800 uppercase tracking-wider text-red-600 dark:text-red-400 flex items-center gap-1.5">
                        <AlertTriangle size={13} /> Diagnóstico da Falha Frequente
                      </span>
                      <p className="text-xs text-foreground font-500 leading-relaxed">
                        {gap.errorReason}
                      </p>
                    </div>

                    {/* Actionable Tip */}
                    <div className="bg-primary/5 border border-primary/20 rounded-xl p-3.5 space-y-1">
                      <span className="text-[11px] font-800 uppercase tracking-wider text-primary flex items-center gap-1.5">
                        <Sparkles size={13} /> Recomendação do Plano de Estudo
                      </span>
                      <p className="text-xs text-foreground font-500 leading-relaxed">
                        {gap.recommendedAction}
                      </p>
                    </div>

                    {/* Progress Bar */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs font-700 text-muted-foreground">
                        <span>Precisão de Acerto neste Tópico</span>
                        <span className="text-foreground">{gap.accuracy}%</span>
                      </div>
                      <div className="h-2.5 bg-muted rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            gap.riskLevel === 'critical'
                              ? 'bg-red-500'
                              : gap.riskLevel === 'warning'
                              ? 'bg-amber-500'
                              : 'bg-green-500'
                          }`}
                          style={{ width: `${gap.accuracy}%` }}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Drill Quiz Modal */}
      {activeDrillGap && (
        <div className="fixed inset-0 z-50 bg-foreground/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-3xl p-6 sm:p-8 w-full max-w-xl max-h-[90vh] overflow-y-auto shadow-2xl space-y-6 relative animate-scale-up">
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-border">
              <div className="space-y-1">
                <span className="text-[10px] font-800 uppercase tracking-wider bg-primary/10 text-primary px-2.5 py-0.5 rounded-full">
                  Treino de Recuperação
                </span>
                <h3 className="text-lg font-800 text-foreground">{activeDrillGap.topicName}</h3>
                <p className="text-xs text-muted-foreground">{activeDrillGap.subject}</p>
              </div>

              <button
                onClick={() => setActiveDrillGap(null)}
                className="p-1.5 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <XCircle size={20} />
              </button>
            </div>

            {/* Questions List */}
            {activeDrillGap.drillQuestions && activeDrillGap.drillQuestions.length > 0 ? (
              <div className="space-y-6">
                {activeDrillGap.drillQuestions.map((q, idx) => {
                  const selectedIdx = drillAnswers[q.id];
                  const isCorrect = selectedIdx === q.correctIndex;

                  return (
                    <div key={q.id} className="space-y-3 bg-muted/30 p-4 rounded-[8px] border border-border">
                      <p className="text-xs sm:text-sm font-700 text-foreground leading-relaxed">
                        <strong className="text-primary font-800">Q{idx + 1}.</strong> {q.question}
                      </p>

                      <div className="space-y-2">
                        {q.options.map((opt, oIdx) => {
                          const isSelected = selectedIdx === oIdx;
                          let btnStyle = 'bg-card border-border hover:border-primary/50 text-foreground';

                          if (drillSubmitted) {
                            if (oIdx === q.correctIndex) {
                              btnStyle = 'bg-green-500/15 border-green-500 text-green-700 dark:text-green-300 font-700';
                            } else if (isSelected && !isCorrect) {
                              btnStyle = 'bg-red-500/15 border-red-500 text-red-700 dark:text-red-300 font-700';
                            }
                          } else if (isSelected) {
                            btnStyle = 'bg-primary/10 border-primary text-primary font-700';
                          }

                          return (
                            <button
                              key={oIdx}
                              onClick={() => handleOptionSelect(q.id, oIdx)}
                              className={`w-full text-left p-3 rounded-xl border text-xs transition-all cursor-pointer flex items-center justify-between gap-3 ${btnStyle}`}
                            >
                              <span>{opt}</span>
                              {drillSubmitted && oIdx === q.correctIndex && (
                                <CheckCircle2 size={16} className="text-green-600 shrink-0" />
                              )}
                              {drillSubmitted && isSelected && !isCorrect && (
                                <XCircle size={16} className="text-red-600 shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {drillSubmitted && (
                        <div className="bg-card border border-border p-3 rounded-xl text-xs space-y-1">
                          <span className="font-800 text-primary">Explicação do Professor:</span>
                          <p className="text-muted-foreground font-500">{q.explanation}</p>
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* Drill Submit or Close Footer */}
                <div className="pt-2 flex items-center justify-between gap-4 border-t border-border">
                  <span className="text-xs font-600 text-muted-foreground">
                    {drillSubmitted
                      ? 'Desempenho actualizado com sucesso no gráfico de lacunas!'
                      : 'Responda para actualizar o seu índice de precisão.'}
                  </span>

                  {!drillSubmitted ? (
                    <button
                      onClick={handleSubmitDrill}
                      className="bg-primary hover:bg-primary/90 text-primary-foreground font-800 text-xs px-5 py-2.5 rounded-xl cursor-pointer shadow-xs active:scale-95"
                    >
                      Verificar Respostas
                    </button>
                  ) : (
                    <button
                      onClick={() => setActiveDrillGap(null)}
                      className="bg-green-600 hover:bg-green-700 text-white font-800 text-xs px-5 py-2.5 rounded-xl cursor-pointer shadow-xs active:scale-95"
                    >
                      Concluir Treino
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">Sem questões cadastradas para este tópico.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
