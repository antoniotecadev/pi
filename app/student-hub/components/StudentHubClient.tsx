'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { jsPDF } from 'jspdf';
import { getContestMaterialData, CONTEST_IDS_WITH_MATERIALS } from '@/data/contest-materials';
import type { SubjectProgressData, WeeklyTrendData, QuizScore, ChapterProgress, ActiveContestInfo } from '@/data/contest-materials';
import { isPremiumActive } from '@/lib/premium';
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
  Sparkles,
  Info,
  Lightbulb,
  ShieldAlert,
  FileDown,
  Plus,
  Minus,
  Check,
  X,
  Trash2,
  Headphones,
  Settings,
  Lock,
  Crown,
  Gamepad2,
  AlertTriangle
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  Cell,
} from 'recharts';
import AppLogo from '@/components/ui/AppLogo';
import ThemeToggle from '@/components/ThemeToggle';
import ExamTimerWidget from './ExamTimerWidget';
import Leaderboard from './Leaderboard';
import StudyRoadmap from './StudyRoadmap';
import DailyStreakWidget from './DailyStreakWidget';
import KnowledgeGapAnalyzer from './KnowledgeGapAnalyzer';
import AudioLibrary from './AudioLibrary';

interface CustomTooltipProps {
  active?: boolean;
  payload?: {
    color?: string;
    fill?: string;
    name: string;
    value: number;
  }[];
  label?: string;
  suffix?: string;
}

const CustomTooltip: React.FC<CustomTooltipProps> = ({ active, payload, label, suffix = '%' }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-card border border-border p-3 rounded-xl shadow-md">
        <p className="text-xs font-bold text-foreground mb-1">{label}</p>
        {payload.map((entry, index) => (
          <div key={index} className="flex items-center gap-1.5 mt-0.5">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color || entry.fill }} />
            <p className="text-xs font-semibold text-muted-foreground">
              {entry.name}: <span className="font-extrabold text-foreground">{entry.value}{suffix}</span>
            </p>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

interface StudyGoal {
  id: string;
  type: 'chapters' | 'hours' | 'xp';
  title: string;
  target: number;
  period: 'daily' | 'weekly';
}

export default function StudentHubClient() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [isPremium, setIsPremium] = useState(false);

  // Active Contest Selection from LocalStorage
  const [selectedContestId, setSelectedContestId] = useState<string>('minint');
  const [selectedAreaId, setSelectedAreaId] = useState<string | null>(null);

  // Load contest & premium state from localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedContest = localStorage.getItem('preparacao_active_contest');
      if (savedContest && ['minint', 'med', 'minsa', 'agt', 'inss', 'bna', 'tribunal', 'inefop'].includes(savedContest)) {
        setSelectedContestId(savedContest);
      }

      const savedArea = localStorage.getItem('preparacao_active_area');
      if (savedArea) {
        setSelectedAreaId(savedArea);
      }

      setIsPremium(isPremiumActive());
    }
  }, []);

  // Material data for current contest
  const contestData = useMemo(() => getContestMaterialData(selectedContestId), [selectedContestId]);
  const activeConcurso = contestData.activeContest;
  const subjectProgressList = contestData.subjectProgress;
  const weeklyTrendList = contestData.weeklyTrend;

  // Selected Area name
  const areaName = useMemo(() => {
    if (!selectedAreaId) return activeConcurso.area;
    // Attempt matching with areas in activeConcurso if available
    return activeConcurso.area;
  }, [activeConcurso, selectedAreaId]);

  const [chartTab, setChartTab] = useState<'subject' | 'trends' | 'confidence'>('subject');
  const [metricTab, setMetricTab] = useState<'completion' | 'averageScore'>('completion');
  const [studyTip, setStudyTip] = useState<string>('');
  const [loadingTip, setLoadingTip] = useState<boolean>(true);
  const [theme, setTheme] = useState<'day' | 'night' | 'sepia'>('day');

  // Real user quiz scores from localStorage or empty array
  const [realQuizScores, setRealQuizScores] = useState<QuizScore[]>([]);

  // Real Game Statistics from localStorage
  const [gameStats, setGameStats] = useState<{ played: number; victories: number; totalXp: number }>({
    played: 0,
    victories: 0,
    totalXp: 0,
  });

  // Load Quiz History and Game Stats
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedQuizzes = localStorage.getItem('preparacao_quiz_history');
      if (savedQuizzes) {
        try {
          const parsed = JSON.parse(savedQuizzes);
          if (Array.isArray(parsed)) {
            setRealQuizScores(parsed);
          }
        } catch (e) {
          console.error('Error parsing quiz history:', e);
        }
      }

      const savedGames = localStorage.getItem('preparacao_game_stats');
      if (savedGames) {
        try {
          setGameStats(JSON.parse(savedGames));
        } catch (e) {
          console.error('Error parsing game stats:', e);
        }
      }

      const savedTheme = localStorage.getItem('preparacao_theme');
      if (savedTheme === 'day' || savedTheme === 'night' || savedTheme === 'sepia') {
        setTheme(savedTheme as 'day' | 'night' | 'sepia');
      }
    }
  }, []);

  // Chapters Progress State
  const [chapters, setChapters] = useState<ChapterProgress[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(`preparacao_chapters_${selectedContestId}`);
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          console.error('Error parsing chapters:', e);
        }
      }
    }
    return contestData.chapters;
  });

  // Update chapters when selectedContestId changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(`preparacao_chapters_${selectedContestId}`);
      if (saved) {
        try {
          setChapters(JSON.parse(saved));
          return;
        } catch (e) {
          console.error(e);
        }
      }
      setChapters(contestData.chapters);
    }
  }, [selectedContestId, contestData]);

  // Study Goals
  const [goals, setGoals] = useState<StudyGoal[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('preparacao_study_goals');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          console.error(e);
        }
      }
    }
    return [
      { id: 'goal-1', type: 'chapters', title: 'Capítulos Concluídos', target: 3, period: 'weekly' },
      { id: 'goal-2', type: 'hours', title: 'Tempo de Estudo', target: 5, period: 'weekly' },
      { id: 'goal-3', type: 'xp', title: 'Pontos de Experiência (XP)', target: 500, period: 'weekly' },
    ];
  });

  // User Logged Stats
  const [loggedHours, setLoggedHours] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('preparacao_logged_hours');
      return saved ? parseFloat(saved) : 0;
    }
    return 0;
  });

  const [loggedXp, setLoggedXp] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('preparacao_logged_xp');
      return saved ? parseInt(saved, 10) : 0;
    }
    return 0;
  });

  const [loggedChapters, setLoggedChapters] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('preparacao_logged_chapters');
      return saved ? parseInt(saved, 10) : 0;
    }
    return 0;
  });

  // Modal States
  const [showAddGoalModal, setShowAddGoalModal] = useState(false);
  const [showLogSessionModal, setShowLogSessionModal] = useState(false);
  const [showPremiumUpgradeModal, setShowPremiumUpgradeModal] = useState(false);
  const [premiumModalReason, setPremiumModalReason] = useState('');

  const [newGoalTitle, setNewGoalTitle] = useState('');
  const [newGoalType, setNewGoalType] = useState<'chapters' | 'hours' | 'xp'>('chapters');
  const [newGoalTarget, setNewGoalTarget] = useState(5);
  const [newGoalPeriod, setNewGoalPeriod] = useState<'daily' | 'weekly'>('weekly');

  const [logType, setLogType] = useState<'chapters' | 'hours' | 'xp'>('hours');
  const [logValue, setLogValue] = useState(1);

  // Sync state to localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('preparacao_theme', theme);
    }
  }, [theme]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('preparacao_study_goals', JSON.stringify(goals));
    }
  }, [goals]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('preparacao_logged_hours', loggedHours.toString());
    }
  }, [loggedHours]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('preparacao_logged_xp', loggedXp.toString());
    }
  }, [loggedXp]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('preparacao_logged_chapters', loggedChapters.toString());
    }
  }, [loggedChapters]);

  const handleUpdateConfidence = (id: string, confidence: 'Baixo' | 'Médio' | 'Alto') => {
    setChapters(prev => {
      const next = prev.map(ch => ch.id === id ? { ...ch, confidence } : ch);
      if (typeof window !== 'undefined') {
        localStorage.setItem(`preparacao_chapters_${selectedContestId}`, JSON.stringify(next));
      }
      return next;
    });
  };

  const fetchStudyTip = async (isInitial = false) => {
    if (!isInitial) setLoadingTip(true);
    try {
      const userApiKey = typeof window !== 'undefined' ? localStorage.getItem('preparacao_gemini_api_key') : null;
      const response = await fetch('/api/study-tip', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ apiKey: userApiKey, contestId: selectedContestId }),
      });
      const data = await response.json();
      setStudyTip(data.tip);
    } catch (err) {
      console.error('Erro ao buscar dica:', err);
      setStudyTip(`Foque no edital do ${activeConcurso.sigla} e resolva os exercícios dos primeiros capítulos.`);
    } finally {
      setLoadingTip(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      setMounted(true);
      fetchStudyTip(true);
    }, 0);
    return () => clearTimeout(timer);
  }, [selectedContestId]);

  // Real Calculated Metrics
  const completedCount = chapters.filter((c) => c.concluido).length;
  const totalCount = chapters.length || 8;
  const overallProgress = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const currentChapter = chapters.find((c) => c.atual) || chapters[0];

  // Real Average Quiz Score
  const averageQuizScore = useMemo(() => {
    if (realQuizScores.length === 0) return 0;
    const sum = realQuizScores.reduce((acc, q) => acc + Math.round((q.score / q.total) * 100), 0);
    return Math.round(sum / realQuizScores.length);
  }, [realQuizScores]);

  // Handle Chapter Access Click (Free vs Premium Check)
  const handleChapterClick = (chapterNum: number) => {
    if (!isPremium && chapterNum > 1) {
      setPremiumModalReason(`O Cap. ${chapterNum} requer uma subscrição Premium ativa.`);
      setShowPremiumUpgradeModal(true);
      return;
    }
    router.push(`/smart-reader-interface?capitulo=${chapterNum}`);
  };

  const handleOpenPdfExport = () => {
    if (!isPremium) {
      setPremiumModalReason('A exportação de Relatório PDF completo é um recurso exclusivo Premium.');
      setShowPremiumUpgradeModal(true);
      return;
    }
    exportToPDF();
  };

  const handleAdjustTarget = (id: string, amount: number) => {
    setGoals(prev => prev.map(g => {
      if (g.id === id) {
        return { ...g, target: Math.max(1, g.target + amount) };
      }
      return g;
    }));
  };

  const handleLogSession = (type: 'chapters' | 'hours' | 'xp', value: number) => {
    if (type === 'chapters') setLoggedChapters(prev => prev + value);
    if (type === 'hours') setLoggedHours(prev => prev + value);
    if (type === 'xp') setLoggedXp(prev => prev + value);
  };

  const handleResetLogs = () => {
    setLoggedChapters(0);
    setLoggedHours(0);
    setLoggedXp(0);
  };

  const handleAddGoal = (title: string, type: 'chapters' | 'hours' | 'xp', target: number, period: 'daily' | 'weekly') => {
    const newGoal: StudyGoal = {
      id: `custom-${Date.now()}`,
      title: title || (type === 'chapters' ? 'Meta de Capítulos' : type === 'hours' ? 'Meta de Horas' : 'Meta de XP'),
      type,
      target,
      period
    };
    setGoals(prev => [...prev, newGoal]);
  };

  const handleDeleteGoal = (id: string) => {
    setGoals(prev => prev.filter(g => g.id !== id));
  };

  const getGoalProgress = (type: 'chapters' | 'hours' | 'xp') => {
    if (type === 'chapters') return completedCount + loggedChapters;
    if (type === 'hours') return loggedHours;
    if (type === 'xp') return loggedXp;
    return 0;
  };

  const confidenceData = [
    { name: 'Alta Confiança', valor: chapters.filter(c => c.confidence === 'Alto').length, cor: '#16A34A' },
    { name: 'Média Confiança', valor: chapters.filter(c => c.confidence === 'Médio').length, cor: '#F59E0B' },
    { name: 'Baixa Confiança', valor: chapters.filter(c => c.confidence === 'Baixo').length, cor: '#EF4444' },
    { name: 'Não Definida', valor: chapters.filter(c => !c.confidence).length, cor: '#64748B' },
  ];

  const exportToPDF = () => {
    try {
      const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const primaryColor = [185, 28, 28];
      const secondaryColor = [30, 41, 59];
      const grayColor = [100, 116, 139];
      const lightBg = [248, 250, 252];
      const borderLineColor = [226, 232, 240];

      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();

      doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.rect(0, 0, pageWidth, 35, 'F');

      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(16);
      doc.text('PREPARAÇÃO INTELIGENTE', 15, 14);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.text('Relatório Oficial de Progresso e Desempenho', 15, 20);
      doc.text(`Concurso: ${activeConcurso.sigla} — ${areaName}`, 15, 25);

      const todayStr = new Date().toLocaleDateString('pt-AO');
      doc.setFontSize(8);
      doc.text(`Data: ${todayStr}`, pageWidth - 15, 14, { align: 'right' });

      let y = 48;
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.text('Resumo de Progresso', 15, y);

      doc.save(`Relatorio_Progresso_${activeConcurso.sigla}.pdf`);
    } catch (error) {
      console.error('Erro ao gerar PDF:', error);
    }
  };

  const themeClasses = {
    day: 'bg-background text-foreground',
    night: 'dark bg-background text-foreground',
    sepia: 'theme-sepia bg-background text-foreground',
  };

  const primaryChartColor = theme === 'night' ? '#4FC3F7' : theme === 'sepia' ? '#7A6248' : '#1B3A6B';
  const gridStrokeColor = theme === 'night' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0,0,0,0.06)';
  const tickFillColor = theme === 'night' ? '#94A3B8' : '#64748B';
  const tooltipCursorColor = theme === 'night' ? 'rgba(255, 255, 255, 0.02)' : 'rgba(0,0,0,0.02)';

  if (!mounted) return null;

  return (
    <div className={`min-h-screen ${themeClasses[theme]} transition-colors duration-300`}>
      {/* Header */}
      <header className="sticky top-0 z-30 bg-card border-b border-border shadow-sm">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-8 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AppLogo size={32} onClick={() => router.push('/')} />
            <span className="font-display text-base font-bold text-primary hidden sm:block">
              Preparação Inteligente
            </span>

            {/* Account Tier Status */}
            {isPremium ? (
              <span className="inline-flex items-center gap-1 bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full">
                <Crown size={12} className="fill-amber-500" />
                Membro Premium
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 bg-muted text-muted-foreground border border-border text-[11px] font-semibold px-2.5 py-0.5 rounded-full">
                Plano Gratuito
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            <ExamTimerWidget />
            <ThemeToggle onChange={(t) => setTheme(t)} className="hidden sm:flex mr-1" />

            <div className="flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/20 rounded-full px-3 py-1 text-amber-600 dark:text-amber-400">
              <Zap size={13} className="text-amber-500 fill-amber-500/20" />
              <span className="text-xs font-bold">{loggedXp} XP</span>
            </div>

            {!isPremium && (
              <button
                onClick={() => router.push('/premium-access-payment-screen')}
                className="inline-flex items-center gap-1.5 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white text-xs font-extrabold px-3.5 py-1.5 rounded-xl transition-all shadow-md active:scale-95"
              >
                <Crown size={13} />
                <span className="hidden sm:inline">Seja Premium</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-screen-xl mx-auto px-4 sm:px-8 xl:px-12 py-8 space-y-8">
        
        {/* Active Concurso Banner & Header */}
        <section>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-3">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span
                  className="inline-flex items-center gap-1 text-xs font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full"
                  style={{ backgroundColor: activeConcurso.bgLight, color: activeConcurso.textColor }}
                >
                  Concurso Alvo Selecionado
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground">
                Painel de Estudo: {activeConcurso.nome}
              </h1>
              <p className="text-muted-foreground text-xs sm:text-sm mt-0.5">
                Área de Candidatura: <strong className="text-foreground">{areaName}</strong>
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap self-start sm:self-auto">
              <button
                onClick={() => router.push('/onboarding-contest-selection-screen')}
                className="flex items-center justify-center gap-1.5 bg-card hover:bg-muted border border-border text-foreground text-xs font-bold px-3.5 py-2.5 rounded-xl transition-all shadow-sm active:scale-95"
              >
                <BookOpen size={14} />
                Trocar Concurso
              </button>

              <button
                onClick={handleOpenPdfExport}
                className="flex items-center justify-center gap-1.5 bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold px-4 py-2.5 rounded-xl transition-all shadow-md active:scale-95 cursor-pointer"
              >
                <FileDown size={14} />
                <span>Exportar Relatório PDF</span>
                {!isPremium && <Lock size={12} className="ml-0.5 opacity-80" />}
              </button>
            </div>
          </div>

          {/* Active Concurso Card */}
          <div
            className="mt-4 rounded-3xl border p-5 sm:p-6 relative overflow-hidden shadow-sm"
            style={{ backgroundColor: activeConcurso.bgLight, borderColor: activeConcurso.borderColor }}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <div
                  className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shadow-sm bg-white/80 dark:bg-slate-900/80"
                >
                  {activeConcurso.icon}
                </div>
                <div>
                  <span className="text-xs font-extrabold tracking-widest uppercase block" style={{ color: activeConcurso.color }}>
                    {activeConcurso.sigla}
                  </span>
                  <h3 className="text-lg font-bold text-foreground">{activeConcurso.nome}</h3>
                  <p className="text-xs text-muted-foreground">{areaName}</p>
                </div>
              </div>

              <div className="text-right hidden sm:block">
                <span className="text-xs text-muted-foreground font-semibold">Exame Previsto</span>
                <p className="text-sm font-bold" style={{ color: activeConcurso.textColor }}>
                  {activeConcurso.dataExame}
                </p>
                <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold mt-1" style={{ backgroundColor: activeConcurso.color + '20', color: activeConcurso.color }}>
                  <Clock size={11} />
                  {activeConcurso.diasRestantes} dias restantes
                </span>
              </div>
            </div>

            {/* Overall Progress Bar */}
            <div className="mt-5 pt-4 border-t border-border/40">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-bold" style={{ color: activeConcurso.textColor }}>
                  Progresso Geral no Concurso
                </span>
                <span className="text-xs font-extrabold" style={{ color: activeConcurso.color }}>
                  {overallProgress}%
                </span>
              </div>
              <div className="h-2.5 rounded-full overflow-hidden bg-white/60 dark:bg-slate-900/40">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{ width: `${overallProgress}%`, backgroundColor: activeConcurso.color }}
                />
              </div>
              <p className="text-[11px] mt-1.5 text-muted-foreground">
                {completedCount} de {totalCount} capítulos concluídos nesta disciplina.
              </p>
            </div>
          </div>
        </section>

        {/* Daily Study Tip Card */}
        <section className="bg-gradient-to-r from-primary/5 to-primary/10 border border-primary/20 rounded-2xl p-5 sm:p-6 shadow-sm relative overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shrink-0 shadow-sm">
                <Lightbulb size={20} className="text-amber-400" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-foreground text-sm sm:text-base">Dica de Estudo Personalizada</h3>
                  <span className="bg-primary/10 text-primary text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider">
                    IA Assistente
                  </span>
                </div>
                {loadingTip ? (
                  <p className="text-xs text-muted-foreground animate-pulse">A gerar dica com base no edital do {activeConcurso.sigla}...</p>
                ) : (
                  <p className="text-xs sm:text-sm text-foreground/90 font-medium leading-relaxed max-w-3xl">
                    {studyTip}
                  </p>
                )}
              </div>
            </div>
            <button
              onClick={() => fetchStudyTip()}
              disabled={loadingTip}
              className="flex items-center justify-center gap-1.5 bg-card hover:bg-muted border border-border text-foreground text-xs font-bold px-3.5 py-2 rounded-xl transition-all shadow-sm shrink-0 cursor-pointer"
            >
              <RotateCcw size={13} className={loadingTip ? "animate-spin" : ""} />
              Outra Dica
            </button>
          </div>
        </section>

        {/* Main Action Block & Real Stats */}
        <section className="grid grid-cols-1 lg:grid-cols-5 gap-5">
          {/* Continue Reading Card */}
          <div className="lg:col-span-3 bg-card border border-border rounded-3xl p-6 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <BookMarked size={16} className="text-primary" />
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Continuar Leitura</span>
              </div>
              <h3 className="text-lg sm:text-xl font-extrabold text-foreground leading-snug">
                Capítulo {currentChapter?.numero} — {currentChapter?.titulo}
              </h3>
              <p className="text-xs text-muted-foreground mt-1">
                {activeConcurso.sigla} · Legislação & Editais Angolanos
              </p>

              {/* Progress */}
              <div className="mt-5">
                <div className="flex items-center justify-between mb-1.5 text-xs font-semibold">
                  <span className="text-muted-foreground">Progresso do capítulo atual</span>
                  <span className="text-primary font-bold">{currentChapter?.progresso ?? 0}%</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary rounded-full transition-all duration-500"
                    style={{ width: `${currentChapter?.progresso ?? 0}%` }}
                  />
                </div>
              </div>
            </div>

            <button
              onClick={() => handleChapterClick(currentChapter?.numero || 1)}
              className="mt-6 w-full flex items-center justify-center gap-2 bg-primary text-primary-foreground font-bold py-3.5 rounded-2xl hover:opacity-90 transition-all shadow-md active:scale-98 cursor-pointer"
            >
              <Play size={16} fill="currentColor" />
              <span>Abrir no Leitor Inteligente</span>
              <ArrowRight size={16} />
            </button>
          </div>

          {/* Real Metrics Grid */}
          <div className="lg:col-span-2 grid grid-cols-2 gap-3">
            <div className="bg-card border border-border rounded-2xl p-4 shadow-sm flex flex-col justify-between">
              <div className="w-9 h-9 rounded-xl bg-orange-500/10 text-orange-600 flex items-center justify-center">
                <Flame size={18} />
              </div>
              <div>
                <p className="text-2xl font-extrabold text-foreground mt-2">{contestData.stats.diasConsecutivos}</p>
                <p className="text-xs text-muted-foreground font-medium">Dias de Estudo</p>
              </div>
            </div>

            <div className="bg-card border border-border rounded-2xl p-4 shadow-sm flex flex-col justify-between">
              <div className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center">
                <Clock size={18} />
              </div>
              <div>
                <p className="text-2xl font-extrabold text-foreground mt-2">{loggedHours.toFixed(1)}h</p>
                <p className="text-xs text-muted-foreground font-medium">Horas Registradas</p>
              </div>
            </div>

            <div className="bg-card border border-border rounded-2xl p-4 shadow-sm flex flex-col justify-between">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
                <Target size={18} />
              </div>
              <div>
                <p className="text-2xl font-extrabold text-foreground mt-2">{averageQuizScore}%</p>
                <p className="text-xs text-muted-foreground font-medium">Média Real Quizzes</p>
              </div>
            </div>

            <div className="bg-card border border-border rounded-2xl p-4 shadow-sm flex flex-col justify-between">
              <div className="w-9 h-9 rounded-xl bg-purple-500/10 text-purple-600 flex items-center justify-center">
                <Gamepad2 size={18} />
              </div>
              <div>
                <p className="text-2xl font-extrabold text-foreground mt-2">{gameStats.played}</p>
                <p className="text-xs text-muted-foreground font-medium">Partidas de Jogos</p>
              </div>
            </div>
          </div>
        </section>

        {/* Chapters List with Free vs Premium Restrictions */}
        <section className="bg-card border border-border rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-border">
            <div>
              <h3 className="font-extrabold text-foreground text-base sm:text-lg">
                Capítulos do Edital ({activeConcurso.sigla})
              </h3>
              <p className="text-xs text-muted-foreground">
                {completedCount} de {totalCount} capítulos concluídos
              </p>
            </div>

            {!isPremium && (
              <span className="text-xs font-semibold text-amber-600 dark:text-amber-400 bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/20">
                🔒 Capítulos 2+ requerem Premium
              </span>
            )}
          </div>

          <div className="divide-y divide-border/60">
            {chapters.map((chapter) => {
              const isLocked = !isPremium && chapter.numero > 1;

              return (
                <div
                  key={chapter.id}
                  onClick={() => handleChapterClick(chapter.numero)}
                  className={`py-3.5 flex items-center justify-between gap-4 cursor-pointer hover:bg-muted/40 px-3 rounded-xl transition-colors ${
                    chapter.atual ? 'bg-primary/5 font-semibold' : ''
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 ${
                      chapter.concluido
                        ? 'bg-emerald-500 text-white'
                        : isLocked
                          ? 'bg-muted text-muted-foreground'
                          : 'bg-primary/10 text-primary'
                    }`}>
                      {chapter.concluido ? <Check size={14} /> : isLocked ? <Lock size={14} /> : chapter.numero}
                    </div>

                    <div>
                      <p className={`text-sm font-bold ${isLocked ? 'text-muted-foreground' : 'text-foreground'}`}>
                        Cap. {chapter.numero} — {chapter.titulo}
                      </p>
                      {chapter.confidence && (
                        <span className="text-[10px] text-muted-foreground">
                          Confiança: <strong>{chapter.confidence}</strong>
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {isLocked ? (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600 dark:text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-lg">
                        <Lock size={12} />
                        <span>Premium</span>
                      </span>
                    ) : (
                      <span className="text-xs font-bold text-primary inline-flex items-center gap-1 hover:underline">
                        <span>Ler</span>
                        <ChevronRight size={14} />
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Real Quiz Scores & History Section */}
        <section className="bg-card border border-border rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-border">
            <div className="flex items-center gap-2">
              <History className="text-primary size-5" />
              <h3 className="font-extrabold text-foreground text-base sm:text-lg">
                Seu Histórico Real de Quizzes
              </h3>
            </div>

            <button
              onClick={() => router.push('/quiz-history')}
              className="text-xs font-bold text-primary hover:underline inline-flex items-center gap-1"
            >
              <span>Ver Histórico Completo</span>
              <ChevronRight size={14} />
            </button>
          </div>

          {realQuizScores.length === 0 ? (
            <div className="text-center py-10 border border-dashed border-border/80 rounded-2xl p-6">
              <History size={40} className="mx-auto mb-2 text-muted-foreground opacity-50" />
              <h4 className="font-bold text-foreground text-sm">Nenhum Quiz Realizado Ainda</h4>
              <p className="text-xs text-muted-foreground max-w-sm mx-auto mt-1 mb-4">
                Você ainda não concluiu nenhum simulado para este concurso. Abra um capítulo no leitor inteligente para testar seu conhecimento!
              </p>
              <button
                onClick={() => router.push('/smart-reader-interface')}
                className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-bold px-4 py-2 rounded-xl text-xs shadow-md"
              >
                <Play size={13} fill="currentColor" />
                <span>Fazer Primeiro Quiz</span>
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {realQuizScores.map((score) => {
                const pct = Math.round((score.score / score.total) * 100);
                return (
                  <div key={score.id} className="flex items-center justify-between p-3.5 rounded-2xl bg-muted/40 border border-border/60">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xs font-bold ${
                        score.passed ? 'bg-emerald-500/10 text-emerald-600' : 'bg-red-500/10 text-red-600'
                      }`}>
                        {score.score}/{score.total}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-foreground">{score.capitulo}</p>
                        <p className="text-[11px] text-muted-foreground">{score.data}</p>
                      </div>
                    </div>

                    <span className={`text-xs font-extrabold ${score.passed ? 'text-emerald-600' : 'text-red-500'}`}>
                      {pct}% ({score.passed ? 'Aprovado' : 'Rever'})
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Knowledge Gap Analyzer */}
        <section id="knowledge-gap-section">
          <KnowledgeGapAnalyzer activeContestId={selectedContestId} />
        </section>

        {/* Daily Study Streak & Badges */}
        <section id="daily-streak-section">
          <DailyStreakWidget />
        </section>

        {/* Study Roadmap */}
        <section id="study-roadmap-section">
          <StudyRoadmap activeContestId={selectedContestId} onContestSelect={setSelectedContestId} />
        </section>

        {/* Audio Library */}
        <section id="audio-library-section">
          <AudioLibrary />
        </section>

      </main>

      {/* Premium Upgrade Modal */}
      <AnimatePresence>
        {showPremiumUpgradeModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="bg-card border border-border rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl relative text-center">
              <button
                onClick={() => setShowPremiumUpgradeModal(false)}
                className="absolute top-4 right-4 text-muted-foreground hover:text-foreground p-1 rounded-full"
              >
                <X size={18} />
              </button>

              <div className="w-16 h-16 rounded-3xl bg-amber-500/10 text-amber-500 flex items-center justify-center mx-auto mb-4">
                <Crown size={32} />
              </div>

              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 text-xs font-extrabold mb-2">
                Recurso Exclusivo Premium
              </span>

              <h3 className="text-xl font-extrabold text-foreground mb-2">
                Desbloqueie Acesso Ilimitado
              </h3>

              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed mb-6">
                {premiumModalReason || 'Obtenha acesso a todos os capítulos, simulados ilimitados, relatórios em PDF e áudio-leitura.'}
              </p>

              <div className="space-y-3">
                <button
                  onClick={() => router.push('/premium-access-payment-screen')}
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-extrabold text-sm shadow-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Crown size={16} />
                  <span>Obter Acesso Premium Agora</span>
                </button>

                <button
                  onClick={() => setShowPremiumUpgradeModal(false)}
                  className="w-full py-2.5 text-xs font-bold text-muted-foreground hover:text-foreground"
                >
                  Continuar no Plano Gratuito
                </button>
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
