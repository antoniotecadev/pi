'use client';

import { openReader } from '@/lib/open-reader';
import InstallAppPrompt from '@/components/InstallAppPrompt';
import { localDayKey, streakFromDayKeys } from '@/lib/local-date';
import { readActiveContest } from '@/lib/active-contest';
import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { getSubCareerKeyForArea } from '@/data/contest-meta';
import { readStudyTrack, writeStudyTrack, type StudyTrack } from '@/lib/study-track';
import { fetchContestMeta } from '@/lib/content-client';
import type { ContestMeta } from '@/lib/content-client';
import type { SubjectProgressData, WeeklyTrendData, QuizScore, ChapterProgress, ActiveContestInfo } from '@/lib/content-types';
import { concursos } from '@/data/concurso-data';
import { loadQuizHistory } from '@/lib/quiz-history';
import { MININT_CHAPTERS } from '@/lib/minint-chapters';
import { toast } from 'sonner';
import { readOfflineValue, writeOfflineValue, logoutUser } from '@/lib/offline-store';
import ContestIcon from '@/components/ui/ContestIcon';
import {
  LayoutDashboard,
  BookOpen,
  Trophy,
  Target,
  Flame,
  ChevronRight,
  ChevronDown,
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
  AlertTriangle,
  Search,
  Filter,
  Menu,
  Map as MapIcon,
  LogOut,
  Timer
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
      <div className="bg-card border border-border p-3 rounded-[8px] shadow-md">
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

function calculateQuizStreak(entries: { dataISO: string }[]): number {
  // Dias na hora local do candidato (um quiz às 00:30 conta para esse dia).
  return streakFromDayKeys(entries.map((entry) => localDayKey(entry.dataISO)), localDayKey(new Date()));
}

interface StudyGoal {
  id: string;
  type: 'chapters' | 'hours' | 'xp';
  title: string;
  target: number;
  period: 'daily' | 'weekly';
}

type TabType = 'overview' | 'chapters' | 'roadmap' | 'gap' | 'audio' | 'ranking';

interface StudentHubClientProps {
  initialIsPremium?: boolean;
  initialUser?: { username?: string | null; phone?: string; name?: string | null; isPremium: boolean; role: string } | null;
}

export default function StudentHubClient({ initialIsPremium = false, initialUser = null }: StudentHubClientProps) {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [isPremium, setIsPremium] = useState(initialIsPremium);

  // Active Contest Selection from LocalStorage
  const [selectedContestId, setSelectedContestId] = useState<string>('minint');
  const [selectedAreaId, setSelectedAreaId] = useState<string | null>(null);
  const [subCareerKey, setSubCareerKey] = useState<string | null>(null);
  // Percurso: matérias do concurso ('core') ou capítulos da área ('area').
  const [studyTrack, setStudyTrack] = useState<StudyTrack>('core');
  const activeSubKey = studyTrack === 'area' ? subCareerKey : null;

  // Cada concurso tem o seu percurso guardado (MININT começa pelas matérias).
  useEffect(() => {
    setStudyTrack(readStudyTrack(selectedContestId));
  }, [selectedContestId]);
  const [user, setUser] = useState<{ username?: string | null; phone?: string; name?: string | null } | null>(initialUser);

  // Navigation Tabs State
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [examLaunchToken, setExamLaunchToken] = useState(0);

  // Chapters Filters and Search Query
  const [chapterSearch, setChapterSearch] = useState<string>('');
  const [chapterFilter, setChapterFilter] = useState<'all' | 'completed' | 'in-progress' | 'locked'>('all');

  type SessionUser = { id: string; phone: string; username?: string | null; name?: string | null; isPremium: boolean; role: string } | null;

  const authQuery = useQuery<SessionUser>({
    queryKey: ['auth-me'],
    queryFn: async () => {
      const fallback = initialUser
        ? {
          id: 'initial-user',
          phone: initialUser.phone || '',
          username: initialUser.username ?? null,
          name: initialUser.name ?? null,
          isPremium: initialUser.isPremium,
          role: initialUser.role,
        }
        : null;

      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        const cached = await readOfflineValue<SessionUser>('auth-user');
        return cached ?? fallback;
      }

      try {
        const response = await fetch('/api/auth/me');
        if (!response.ok) {
          return fallback;
        }

        const data = await response.json() as { ok?: boolean; user?: SessionUser };
        if (data.user) {
          if (typeof window !== 'undefined') {
            localStorage.setItem('preparacao_user', JSON.stringify(data.user));
          }
          await writeOfflineValue('auth-user', data.user);
          return data.user;
        }
      } catch {
        const cached = await readOfflineValue<SessionUser>('auth-user');
        return cached ?? fallback;
      }

      return fallback;
    },
    initialData: initialUser
      ? {
        id: 'initial-user',
        phone: initialUser.phone || '',
        username: initialUser.username ?? null,
        name: initialUser.name ?? null,
        isPremium: initialUser.isPremium,
        role: initialUser.role,
      }
      : null,
    // O administrador pode activar o Premium enquanto o utilizador mantém
    // esta página aberta. A sessão no servidor é a fonte de verdade.
    staleTime: 0,
    refetchOnWindowFocus: true,
    refetchInterval: 30 * 1000,
  });

  const quizHistoryQuery = useQuery({
    queryKey: ['quiz-history'],
    queryFn: loadQuizHistory,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  const studyTipQuery = useQuery({
    queryKey: ['study-tip', selectedContestId],
    queryFn: async () => {
      const cacheKey = `preparacao_study_tip_${selectedContestId}`;

      const readCache = async () => {
        const indexed = await readOfflineValue<string>(cacheKey);
        if (indexed) return indexed;
        if (typeof window === 'undefined') return null;
        return localStorage.getItem(cacheKey);
      };

      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        return readCache() ?? getStudyTipFallback();
      }

      try {
        // A chave da IA é sempre a do servidor; não se envia nenhuma chave do aparelho.
        const response = await fetch('/api/study-tip', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contestId: selectedContestId }),
        });
        if (!response.ok) {
          return readCache() ?? getStudyTipFallback();
        }
        const data = await response.json();
        const nextTip = data.tip || getStudyTipFallback();
        await writeOfflineValue(cacheKey, nextTip);
        if (typeof window !== 'undefined') {
          localStorage.setItem(cacheKey, nextTip);
        }
        return nextTip;
      } catch {
        return readCache() ?? getStudyTipFallback();
      }
    },
    initialData: getStudyTipFallback(),
    staleTime: 10 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  // Load contest & premium state from localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const aba = params.get('aba');
      if (aba && ['chapters', 'roadmap', 'gap', 'audio', 'ranking'].includes(aba)) {
        setActiveTab(aba as TabType);
      }

      // Só concursos publicados; um concurso escondido passa para o MININT.
      const savedContest = readActiveContest();
      setSelectedContestId(savedContest);

      const savedArea = localStorage.getItem('preparacao_active_area');
      if (savedArea) {
        setSelectedAreaId(savedArea);
      }

      const savedSubCareer = localStorage.getItem('preparacao_active_sub_career') || getSubCareerKeyForArea(savedContest ?? 'minint', savedArea);
      setSubCareerKey(savedSubCareer || null);
      setStudyTrack(readStudyTrack(savedContest ?? 'minint'));

      const savedUser = localStorage.getItem('preparacao_user');
      if (savedUser) {
        try {
          setUser(JSON.parse(savedUser));
        } catch (e) {
          console.error('Error parsing user:', e);
        }
      } else if (initialUser) {
        setUser(initialUser);
      }

      setIsPremium(initialIsPremium);
    }
  }, [initialIsPremium, initialUser]);

  // Material data for current contest (metadata servida pelo servidor)
  const [contestMeta, setContestMeta] = useState<ContestMeta | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchContestMeta(selectedContestId).then((meta) => {
      if (!cancelled) setContestMeta(meta);
    });
    return () => { cancelled = true; };
  }, [selectedContestId]);

  // Capítulos abertos no plano gratuito (definido pelo servidor em /api/content/meta).
  const freeChapterNumbers = useMemo(
    () => (activeSubKey ? [1] : contestMeta?.freePreview ?? [1]),
    [contestMeta, activeSubKey],
  );

  const contestData = useMemo(() => ({
    chapters: contestMeta?.chapters ?? [],
    activeContest: contestMeta?.activeContest ?? {
      id: selectedContestId,
      sigla: selectedContestId.toUpperCase(),
      nome: '',
      area: 'Função Pública',
      color: '#274473',
      bgLight: '#27447314',
      borderColor: '#27447330',
      textColor: '#274473',
      icon: 'book',
      dataExame: '',
      diasRestantes: 0,
    },
    subjectProgress: [] as SubjectProgressData[],
  }), [contestMeta, selectedContestId]);

  // Chapters específicos da sub-carreira (área escolhida no onboarding)
  const subCareerChapters = useMemo(() => {
    if (!activeSubKey) return [] as ChapterProgress[];
    const chapters = contestMeta?.subCareers.find((s) => s.key === activeSubKey)?.chapters ?? [];
    return chapters.map((ch, index) => ({
      id: ch.id,
      numero: ch.numero,
      titulo: ch.titulo,
      concluido: false,
      atual: index === 0,
      progresso: index === 0 ? 0 : undefined,
    }));
  }, [contestMeta, activeSubKey]);

  const baseChapters = subCareerChapters.length > 0 ? subCareerChapters : contestData.chapters;

  // Key do progresso no localStorage: inclui a sub-carreira para que cada
  // área tenha o seu próprio progresso.
  const chaptersStorageKey = activeSubKey
    ? `preparacao_chapters_${selectedContestId}_${activeSubKey}`
    : `preparacao_chapters_${selectedContestId}`;
  // Override active contest color to a neutral blue accent site-wide
  const activeConcurso = { ...contestData.activeContest, color: '#274473' };
  const subjectProgressList = contestData.subjectProgress;
  const weeklyTrendList = useMemo<WeeklyTrendData[]>(() => {
    const entries = (quizHistoryQuery.data ?? []).filter(entry => entry.contestId === selectedContestId);
    const now = Date.now();
    const buckets = Array.from({ length: 5 }, () => ({ score: 0, total: 0 }));

    entries.forEach(entry => {
      const ageInWeeks = Math.floor((now - new Date(entry.dataISO).getTime()) / (7 * 86400000));
      if (ageInWeeks < 0 || ageInWeeks >= 5) return;
      const bucket = buckets[4 - ageInWeeks];
      bucket.score += entry.score;
      bucket.total += entry.total;
    });

    return buckets.map((bucket, index) => ({
      semana: `Semana ${index + 1}`,
      rendimento: bucket.total > 0 ? Math.round((bucket.score / bucket.total) * 100) : 0,
      meta: 0,
    }));
  }, [quizHistoryQuery.data, selectedContestId]);

  function getStudyTipFallback() {
    return `Foque no edital do ${selectedContestId.toUpperCase()} e resolva os exercícios dos primeiros capítulos.`;
  }

  const fallbackStudyTip = useMemo(() => `Foque no edital do ${activeConcurso.sigla} e resolva os exercícios dos primeiros capítulos.`, [activeConcurso.sigla]);

  // Selected Area name
  const areaName = useMemo(() => {
    const contest = concursos.find((c) => c.id === selectedContestId);
    const area = contest?.areas.find((a) => a.id === selectedAreaId);
    return area?.nome || activeConcurso.area;
  }, [activeConcurso, selectedAreaId, selectedContestId]);

  const [metricTab, setMetricTab] = useState<'completion' | 'averageScore'>('completion');
  const [theme, setTheme] = useState<'day' | 'night' | 'sepia'>('day');

  // Real Game Statistics from localStorage
  const [gameStats, setGameStats] = useState<{ played: number; victories: number; totalXp: number }>({
    played: 0,
    victories: 0,
    totalXp: 0,
  });

  // Load Quiz History and Game Stats
  useEffect(() => {
    if (typeof window === 'undefined') return;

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

    const onStorage = (e: StorageEvent) => {
      if (e.key === 'preparacao_quiz_history') {
        quizHistoryQuery.refetch();
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [quizHistoryQuery]);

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
    return initialIsPremium
      ? baseChapters
      : baseChapters.map((chapter, index) => ({
        ...chapter,
        concluido: false,
        atual: index === 0,
        progresso: index === 0 ? 0 : undefined,
      }));
  });

  // Update chapters when selectedContestId or subCareerKey changes
  useEffect(() => {
    // Aguarda os capítulos do servidor antes de tocar no progresso local,
    // senão um registo completo poderia ser substituído por uma lista vazia.
    if (typeof window !== 'undefined' && baseChapters.length > 0) {
      let parsed: ChapterProgress[] | null = null;
      const saved = localStorage.getItem(chaptersStorageKey);
      if (saved) {
        try {
          parsed = JSON.parse(saved);
        } catch (e) {
          console.error(e);
        }
      }

      if (Array.isArray(parsed) && parsed.length > 0) {
        // Merge: preserva o progresso guardado e completa com todos os
        // capítulos actuais (evita listas truncadas gravadas pelo leitor).
        const byNumero = new Map(parsed.map((c) => [c.numero, c]));
        const merged = baseChapters.map((c) => byNumero.get(c.numero) ?? c);
        setChapters(merged);
        localStorage.setItem(chaptersStorageKey, JSON.stringify(merged));
        return;
      }

      const initialChapters = baseChapters.map((chapter, index) => ({
        ...chapter,
        concluido: false,
        atual: index === 0,
        progresso: index === 0 ? 0 : undefined,
      }));
      setChapters(initialChapters);

      // Persist the initial record so progress made directly in the reader
      // can always update the same chapter list.
      localStorage.setItem(chaptersStorageKey, JSON.stringify(initialChapters));
    }
  }, [selectedContestId, contestData, initialIsPremium, baseChapters, chaptersStorageKey, activeSubKey]);

  // Study Goals State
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

  // User Logged Stats State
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

  const realQuizScoresMemo = useMemo(() => {
    const entries = quizHistoryQuery.data ?? [];
    return entries.map((e) => ({
      id: e.id,
      capitulo: e.chapterTitle,
      score: e.score,
      total: e.total,
      data: formatQuizDate(e.dataISO),
      passed: e.passed,
    }));
  }, [quizHistoryQuery.data]);

  const realQuizStreak = useMemo(
    () => calculateQuizStreak(quizHistoryQuery.data ?? []),
    [quizHistoryQuery.data],
  );

  const realQuizXp = useMemo(() => {
    const entries = quizHistoryQuery.data ?? [];
    return entries.reduce((sum, entry) => sum + entry.pct * 2, 0) + realQuizStreak * 25;
  }, [quizHistoryQuery.data, realQuizStreak]);

  const realWeeklyProgress = useMemo(() => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const mondayOffset = (now.getDay() + 6) % 7;
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - mondayOffset);
    const entries = (quizHistoryQuery.data ?? []).filter(entry => {
      const date = new Date(entry.dataISO);
      return entry.contestId === selectedContestId && date >= weekStart;
    });

    return {
      chapters: new Set(entries.map(entry => entry.chapterId)).size,
      hours: entries.reduce((sum, entry) => sum + entry.duracaoSeg, 0) / 3600,
      xp: entries.reduce((sum, entry) => sum + entry.pct * 2, 0),
    };
  }, [quizHistoryQuery.data, selectedContestId]);

  useEffect(() => {
    if (authQuery.data) {
      setUser(authQuery.data);
      setIsPremium(Boolean(authQuery.data.isPremium));
    }
  }, [authQuery.data]);

  const loadingTip = studyTipQuery.isLoading || studyTipQuery.isFetching;
  const studyTip = studyTipQuery.data ?? getStudyTipFallback();

  const handleChangeContest = () => {
    router.push('/onboarding-contest-selection-screen');
  };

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
        localStorage.setItem(chaptersStorageKey, JSON.stringify(next));
      }
      return next;
    });
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      setMounted(true);
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  function formatQuizDate(dataISO: string): string {
    const d = new Date(dataISO);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleDateString('pt-PT', { day: '2-digit', month: 'short' });
  }

  // Real Calculated Metrics
  const completedCount = chapters.filter((c) => c.concluido).length;
  const totalCount = chapters.length || 8;
  const overallProgress = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const currentChapter = chapters.find((c) => c.atual) || chapters[0];

  // Real Average Quiz Score
  const averageQuizScore = useMemo(() => {
    if (realQuizScoresMemo.length === 0) return 0;
    const sum = realQuizScoresMemo.reduce((acc, q) => acc + Math.round((q.score / q.total) * 100), 0);
    return Math.round(sum / realQuizScoresMemo.length);
  }, [realQuizScoresMemo]);

  // Handle Chapter Access Click (Free vs Premium Check)
  const handleChapterClick = (chapterNum: number) => {
    if (!isPremium && !freeChapterNumbers.includes(chapterNum)) {
      setPremiumModalReason(`O Cap. ${chapterNum} requer uma subscrição Premium ativa.`);
      setShowPremiumUpgradeModal(true);
      return;
    }
    openReader(chapterNum);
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

  // Metas diárias contam só a actividade de hoje (hora local); semanais, a da semana.
  const realDailyProgress = useMemo(() => {
    const todayKey = localDayKey(new Date());
    const entries = (quizHistoryQuery.data ?? []).filter(
      (entry) => entry.contestId === selectedContestId && localDayKey(entry.dataISO) === todayKey,
    );
    return {
      chapters: new Set(entries.map((entry) => entry.chapterId)).size,
      hours: entries.reduce((sum, entry) => sum + entry.duracaoSeg, 0) / 3600,
      xp: entries.reduce((sum, entry) => sum + entry.pct * 2, 0),
    };
  }, [quizHistoryQuery.data, selectedContestId]);

  const getGoalProgress = (type: 'chapters' | 'hours' | 'xp', period: string = 'weekly') => {
    const progress = period === 'daily' ? realDailyProgress : realWeeklyProgress;
    if (type === 'chapters') return progress.chapters;
    if (type === 'hours') return Number(progress.hours.toFixed(1));
    if (type === 'xp') return progress.xp;
    return 0;
  };

  const confidenceData = useMemo(() => {
    const chapterScores = new Map<string, { score: number; total: number }>();
    (quizHistoryQuery.data ?? [])
      .filter(entry => entry.contestId === selectedContestId)
      .forEach(entry => {
        const current = chapterScores.get(entry.chapterId) || { score: 0, total: 0 };
        current.score += entry.score;
        current.total += entry.total;
        chapterScores.set(entry.chapterId, current);
      });

    const confidence = chapters.map(chapter => {
      const score = chapterScores.get(chapter.id);
      if (!score || score.total === 0) return null;
      const pct = (score.score / score.total) * 100;
      return pct >= 70 ? 'Alto' : pct >= 50 ? 'Médio' : 'Baixo';
    });

    return [
      { name: 'Alta Confiança', valor: confidence.filter(value => value === 'Alto').length, cor: '#16A34A' },
      { name: 'Média Confiança', valor: confidence.filter(value => value === 'Médio').length, cor: '#F59E0B' },
      { name: 'Baixa Confiança', valor: confidence.filter(value => value === 'Baixo').length, cor: '#EF4444' },
      { name: 'Não Definida', valor: confidence.filter(value => value === null).length, cor: '#64748B' },
    ];
  }, [chapters, quizHistoryQuery.data, selectedContestId]);

  const exportToPDF = async () => {
    try {
      const { createStudyPdf, pdfFilename } = await import('@/lib/pdf/study-pdf');
      const dateFmt = (iso: string) => new Date(iso).toLocaleDateString('pt-PT', { day: '2-digit', month: '2-digit', year: 'numeric' });
      const entries = (quizHistoryQuery.data ?? [])
        .filter((e) => e.contestId === selectedContestId)
        .sort((a, b) => b.dataISO.localeCompare(a.dataISO));
      const name = user?.name || user?.username || 'Candidato';
      const today = new Date().toLocaleDateString('pt-PT', { day: '2-digit', month: 'long', year: 'numeric' });

      const pdf = await createStudyPdf({
        title: 'Relatório de progresso',
        subtitle: `${name} · ${activeConcurso.sigla} — ${areaName} · ${today}`,
        footerNote: 'Preparação Inteligente · Relatório pessoal de estudo',
      });

      // 1. Resumo
      pdf.heading('Resumo');
      const totalQuestions = entries.reduce((sum, e) => sum + e.total, 0);
      const totalCorrect = entries.reduce((sum, e) => sum + e.score, 0);
      pdf.keyValues([
        ['Capítulos concluídos', `${completedCount} de ${totalCount} (${overallProgress}%)`],
        ['Testes e simulados feitos', String(entries.length)],
        ['Perguntas respondidas', totalQuestions > 0 ? `${totalQuestions} (${Math.round((totalCorrect / totalQuestions) * 100)}% certas)` : '0'],
        ['Média nos testes', entries.length > 0 ? `${averageQuizScore}%` : '—'],
        ['Dias seguidos a estudar', String(realQuizStreak)],
      ]);

      // 2. Desempenho por matéria/capítulo (a partir do histórico real)
      const groups = new Map<string, { title: string; count: number; score: number; total: number; best: number; last: string }>();
      entries.forEach((e) => {
        const key = e.chapterId;
        const g = groups.get(key) ?? {
          title: e.chapterId === 'simulado-oficial' ? 'Simulado completo' : MININT_CHAPTERS[e.chapterId]?.materia ?? e.chapterTitle,
          count: 0, score: 0, total: 0, best: 0, last: e.dataISO,
        };
        g.count += 1; g.score += e.score; g.total += e.total;
        g.best = Math.max(g.best, e.pct);
        if (e.dataISO > g.last) g.last = e.dataISO;
        groups.set(key, g);
      });
      const subjectRows = [...groups.values()]
        .map((g) => ({ ...g, pct: g.total > 0 ? Math.round((g.score / g.total) * 100) : 0 }))
        .sort((a, b) => a.pct - b.pct);

      pdf.heading('Desempenho por matéria');
      if (subjectRows.length === 0) {
        pdf.paragraph('Ainda não há testes registados. Faz o teste no fim de cada capítulo ou um simulado para veres aqui o teu desempenho.', { muted: true });
      } else {
        pdf.table(
          ['Matéria', 'Testes', 'Média', 'Melhor', 'Último'],
          subjectRows.map((g) => [g.title, String(g.count), `${g.pct}%`, `${g.best}%`, dateFmt(g.last)]),
          [46, 12, 12, 12, 18],
        );
        const weak = subjectRows.filter((g) => g.pct < 70);
        pdf.subheading('Onde focar a seguir');
        if (weak.length === 0) {
          pdf.paragraph('Todas as matérias testadas estão acima de 70%. Mantém o ritmo com simulados completos.');
        } else {
          weak.slice(0, 3).forEach((g) => pdf.bullet(`${g.title}: ${g.pct}% de média — rever o capítulo e repetir o teste.`));
        }
      }

      // 3. Últimos resultados
      if (entries.length > 0) {
        pdf.heading('Últimos resultados');
        pdf.table(
          ['Data', 'Teste', 'Certas', 'Nota'],
          entries.slice(0, 15).map((e) => [dateFmt(e.dataISO), e.chapterTitle, `${e.score}/${e.total}`, `${e.pct}%`]),
          [16, 52, 14, 12],
        );
      }

      // 4. Estado dos capítulos
      pdf.heading('Capítulos');
      pdf.table(
        ['Nº', 'Capítulo', 'Estado', 'Confiança'],
        chapters.map((c) => [
          String(c.numero),
          c.titulo,
          c.concluido ? 'Concluído' : (c.progresso ?? 0) > 0 ? 'Em curso' : 'Por começar',
          c.confidence ?? '—',
        ]),
        [7, 55, 17, 15],
      );

      pdf.save(pdfFilename(`Relatorio ${activeConcurso.sigla} ${name}`));
      toast.success('Relatório criado', { description: 'O PDF foi guardado no teu aparelho.' });
    } catch (error) {
      console.error('Erro ao gerar PDF:', error);
      toast.error('Não foi possível criar o relatório.');
    }
  };

  // Filter Chapters logic
  const filteredChapters = useMemo(() => {
    return chapters.filter(c => {
      const matchesSearch = c.titulo.toLowerCase().includes(chapterSearch.toLowerCase()) ||
        c.numero.toString().includes(chapterSearch);

      if (chapterFilter === 'all') return matchesSearch;
      if (chapterFilter === 'completed') return matchesSearch && c.concluido;
      if (chapterFilter === 'in-progress') return matchesSearch && !c.concluido && (c.progresso ?? 0) > 0;
      if (chapterFilter === 'locked') return matchesSearch && !isPremium && !freeChapterNumbers.includes(c.numero);
      return matchesSearch;
    });
  }, [chapters, chapterSearch, chapterFilter, isPremium]);

  const themeClasses = {
    day: 'bg-background text-foreground',
    night: 'dark bg-background text-foreground',
    sepia: 'theme-sepia bg-background text-foreground',
  };

  const primaryChartColor = theme === 'night' ? '#4FC3F7' : theme === 'sepia' ? '#7A6248' : activeConcurso.color;
  const gridStrokeColor = theme === 'night' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0,0,0,0.06)';
  const tickFillColor = theme === 'night' ? '#94A3B8' : '#64748B';

  const navItems: { id: TabType; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Visão Geral', icon: <LayoutDashboard size={18} /> },
    { id: 'chapters', label: 'Capítulos', icon: <BookOpen size={18} /> },
    { id: 'roadmap', label: 'Roteiro', icon: <MapIcon size={18} /> },
    { id: 'gap', label: 'Desempenho', icon: <BarChart3 size={18} /> },
    { id: 'audio', label: 'Biblioteca Áudio', icon: <Headphones size={18} /> },
    { id: 'ranking', label: 'Ranking & Streak', icon: <Trophy size={18} /> },
  ];

  if (!mounted) return null;

  // View Render Functions
  const renderOverview = () => (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
        <InstallAppPrompt variant="banner" />
        {selectedContestId === 'minint' && (
          <Link
            href="/simulado"
            className="flex items-center gap-4 rounded-2xl border border-primary/25 bg-primary/5 p-4 sm:p-5 transition-colors hover:bg-primary/10"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Timer size={22} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm sm:text-base font-extrabold text-foreground">Simulado MININT com tempo por pergunta</span>
              <span className="block text-xs text-muted-foreground mt-0.5">
                {isPremium ? 'Modo exame ou treino livre, nas 5 matérias do concurso.' : 'Faz o diagnóstico grátis de 10 perguntas e descobre onde estás mais fraco.'}
              </span>
            </span>
            <ChevronRight size={18} className="shrink-0 text-primary" />
          </Link>
        )}
        {/* Active Concurso Premium Card */}
        <div
          className="relative p-6 overflow-hidden border transition-all duration-300"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              <div
                className="w-14 h-14 rounded-[8px] flex items-center justify-center text-3xl shadow-sm bg-card"
                style={{ border: `1px solid ${activeConcurso.color}20` }}
              >
                <ContestIcon name={activeConcurso.icon} size={28} />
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
              {activeConcurso.diasRestantes > 0 && activeConcurso.dataExame ? (
                <>
                  <p className="text-sm font-bold text-foreground">{activeConcurso.dataExame}</p>
                  <span
                    className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold mt-1"
                    style={{ backgroundColor: activeConcurso.color + '20', color: activeConcurso.color }}
                  >
                    <Clock size={11} />
                    {activeConcurso.diasRestantes} dias restantes
                  </span>
                </>
              ) : (
                <p className="text-sm font-bold text-foreground">Ainda não anunciado</p>
              )}
            </div>
          </div>

          {/* Overall Progress Bar */}
          <div className="mt-6 pt-4 border-t border-border/40">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-foreground">
                Progresso Geral no Concurso
              </span>
              <span className="text-xs font-extrabold" style={{ color: activeConcurso.color }}>
                {overallProgress}%
              </span>
            </div>
            <div className="h-2.5 rounded-full overflow-hidden bg-muted/40">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{ width: `${overallProgress}%`, backgroundColor: activeConcurso.color }}
              />
            </div>
            <div className="flex justify-between items-center mt-2">
              <p className="text-[11px] text-muted-foreground">
                {completedCount} de {totalCount} capítulos concluídos nesta disciplina.
              </p>
              <button
                onClick={handleOpenPdfExport}
                className="text-[11px] font-bold text-primary hover:underline flex items-center gap-1"
              >
                <FileDown size={12} />
                <span>Exportar Relatório PDF</span>
                {!isPremium && <Lock size={10} className="opacity-80" />}
              </button>
            </div>
          </div>
        </div>

        {/* Continue Reading Card */}
        <div className="bg-card border border-border rounded-[8px] p-6 transition-all duration-300 flex flex-col justify-between">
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
            className="mt-6 w-full flex items-center justify-center gap-2 bg-primary text-primary-foreground font-bold py-3.5 rounded-[8px] hover:opacity-95 transition-all shadow-md active:scale-98 cursor-pointer"
          >
            <Play size={16} fill="currentColor" />
            <span>Abrir no Leitor Inteligente</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </div>

      <div className="space-y-6">
        {/* Daily Study Tip Card */}
        <div className="bg-linear-to-r from-primary/5 to-primary/10 border border-primary/20  p-5 relative overflow-hidden">
          <div className="flex flex-col gap-4 relative z-10">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shrink-0 shadow-sm">
                <Lightbulb size={20} className="text-muted-400" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-foreground text-sm">Dica de Estudo</h3>
                </div>
                {loadingTip ? (
                  <p className="text-xs text-muted-foreground animate-pulse">A carregar a dica de estudo...</p>
                ) : (
                  <p className="text-xs text-foreground/90 font-medium leading-relaxed">
                    {studyTip}
                  </p>
                )}
              </div>
            </div>
            <button
              onClick={() => studyTipQuery.refetch()}
              disabled={loadingTip}
              className="w-full flex items-center justify-center gap-1.5 bg-card hover:bg-muted border border-border text-foreground text-xs font-bold px-3 py-2 rounded-[8px] transition-all shadow-sm shrink-0 cursor-pointer"
            >
              <RotateCcw size={12} className={loadingTip ? "animate-spin" : ""} />
              <span>Outra Dica</span>
            </button>
          </div>
        </div>

        {/* Real Metrics Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-card border border-border rounded-[8px] p-4 flex flex-col justify-between transition-all duration-200">
            <div className="w-9 h-9 rounded-xl bg-orange-500/10 text-orange-600 flex items-center justify-center">
              <Flame size={18} />
            </div>
            <div>
              <p className="text-2xl font-extrabold text-foreground mt-2">{realQuizStreak}</p>
              <p className="text-xs text-muted-foreground font-medium">Dias Consecutivos</p>
            </div>
          </div>

          <div className="bg-card border border-border rounded-[8px] p-4 flex flex-col justify-between transition-all duration-200">
            <div className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center">
              <Clock size={18} />
            </div>
            <div>
              <p className="text-2xl font-extrabold text-foreground mt-2">{loggedHours.toFixed(1)}h</p>
              <p className="text-xs text-muted-foreground font-medium">Horas de Estudo</p>
            </div>
          </div>

          <div className="bg-card border border-border rounded-[8px] p-4 flex flex-col justify-between transition-all duration-200">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
              <Target size={18} />
            </div>
            <div>
              <p className="text-2xl font-extrabold text-foreground mt-2">{averageQuizScore}%</p>
              <p className="text-xs text-muted-foreground font-medium">Média Real Quiz</p>
            </div>
          </div>

          <div className="bg-card border border-border rounded-[8px] p-4 flex flex-col justify-between transition-all duration-200">
            <div className="w-9 h-9 rounded-xl bg-purple-500/10 text-purple-600 flex items-center justify-center">
              <Gamepad2 size={18} />
            </div>
            <div>
              <p className="text-2xl font-extrabold text-foreground mt-2">{(quizHistoryQuery.data ?? []).filter((entry) => entry.contestId === selectedContestId).length}</p>
              <p className="text-xs text-muted-foreground font-medium">Quizzes realizados</p>
            </div>
          </div>
        </div>

        {/* Quick Log Action */}
        <button
          onClick={() => setShowLogSessionModal(true)}
          className="w-full flex items-center justify-center gap-2 bg-secondary text-secondary-foreground font-bold py-3 rounded-[8px] border border-border hover:bg-muted transition-all text-xs"
        >
          <Plus size={14} />
          <span>Registrar Sessão de Estudo</span>
        </button>
      </div>

      {/* Recent Quiz Scores */}
      <div className="col-span-1 lg:col-span-3 bg-card border border-border rounded-[8px] p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-border">
          <div className="flex items-center gap-2">
            <History className="text-primary size-5" />
            <h3 className="font-extrabold text-foreground text-sm uppercase">
              Histórico Recente de Quizzes
            </h3>
          </div>
          <button
            onClick={() => setActiveTab('ranking')}
            className="text-xs font-bold text-primary hover:underline inline-flex items-center gap-1"
          >
            <span>Ver Tudo no Ranking</span>
            <ChevronRight size={14} />
          </button>
        </div>

        {realQuizScoresMemo.length === 0 ? (
          <div className="text-center py-6 border border-dashed border-border/80 p-4">
            <h4 className="font-bold text-foreground text-xs">Nenhum Quiz Realizado</h4>
            <p className="text-[11px] text-muted-foreground max-w-sm mx-auto mt-1 mb-3">
              Abra um capítulo no leitor inteligente e responda ao simulado para medir a sua nota!
            </p>
            <button
              onClick={() => setActiveTab('chapters')}
              className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-bold px-3 py-1.5 rounded-[8px] text-[10px] shadow-sm"
            >
              <Play size={10} fill="currentColor" />
              <span>Estudar Capítulos</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {realQuizScoresMemo.slice(0, 3).map((score) => {
              const pct = Math.round((score.score / score.total) * 100);
              return (
                <div key={score.id} className="flex items-center justify-between p-3.5 rounded-[8px] bg-muted/40 border border-border/60">
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold ${score.passed ? 'bg-emerald-500/10 text-emerald-600' : 'bg-red-500/10 text-red-600'
                      }`}>
                      {score.score}/{score.total}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-foreground truncate max-w-[140px]">{score.capitulo}</p>
                      <p className="text-[10px] text-muted-foreground">{score.data}</p>
                    </div>
                  </div>
                  <span className={`text-xs font-extrabold ${score.passed ? 'text-emerald-600' : 'text-red-500'}`}>
                    {pct}%
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );

  const renderChapters = () => (
    <div className="space-y-6">
      {subCareerKey && (
        <div role="tablist" aria-label="Percurso de estudo" className="grid grid-cols-2 gap-1 p-1 bg-muted/60 rounded-xl">
          {([
            { value: 'core' as const, label: `Matérias do ${activeConcurso.sigla}` },
            { value: 'area' as const, label: `A minha área: ${areaName.replace(/\s*\(.*\)$/, '')}` },
          ]).map((option) => (
            <button
              key={option.value}
              type="button"
              role="tab"
              aria-selected={studyTrack === option.value}
              onClick={() => {
                setStudyTrack(option.value);
                writeStudyTrack(selectedContestId, option.value);
              }}
              className={`min-h-11 rounded-lg px-2 text-xs sm:text-sm font-bold truncate ${studyTrack === option.value ? 'bg-card shadow-sm text-foreground' : 'text-muted-foreground'}`}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
      {/* Search and Filters Bar */}
      <div className="bg-card border border-border rounded-[8px] p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Pesquisar capítulo pelo título ou número..."
            value={chapterSearch}
            onChange={(e) => setChapterSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-xs bg-muted/30 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-foreground"
          />
          {chapterSearch && (
            <button
              onClick={() => setChapterSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[11px] font-bold text-muted-foreground mr-1 flex items-center gap-1">
            <Filter size={12} /> Filtrar:
          </span>
          {(['all', 'completed', 'in-progress', 'locked'] as const).map((filter) => {
            const labels = {
              all: 'Todos',
              completed: 'Concluídos',
              'in-progress': 'Em Estudo',
              locked: 'Premium'
            };
            const active = chapterFilter === filter;
            return (
              <button
                key={filter}
                onClick={() => setChapterFilter(filter)}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${active
                  ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                  : 'bg-card border-border hover:bg-muted text-muted-foreground hover:text-foreground'
                  }`}
              >
                {labels[filter]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Chapters Table List */}
      <div className="bg-card border border-border rounded-[8px] overflow-hidden">
        <div className="px-6 py-4 border-b border-border bg-muted/10 flex items-center justify-between">
          <div>
            <h3 className="font-extrabold text-foreground text-sm uppercase">Capítulos ({activeConcurso.sigla})</h3>
            <p className="text-[11px] text-muted-foreground">Mostrando {filteredChapters.length} de {chapters.length} capítulos</p>
          </div>
          {!isPremium && (
            <span className="text-[10px] font-bold text-muted-600 dark:text-muted-400 bg-muted-500/10 px-2.5 py-1 rounded-lg border border-muted-500/20">
              {freeChapterNumbers.length > 1 ? `Grátis: início dos capítulos ${freeChapterNumbers[0]} a ${freeChapterNumbers[freeChapterNumbers.length - 1]}. Completos no Premium` : 'Capítulos 2+ requerem Premium'}
            </span>
          )}
        </div>

        {filteredChapters.length === 0 ? (
          <div className="text-center py-12 px-4">
            <BookOpen size={36} className="mx-auto mb-2 text-muted-foreground opacity-40" />
            <h4 className="font-bold text-foreground text-sm">Nenhum capítulo correspondente</h4>
            <p className="text-xs text-muted-foreground max-w-xs mx-auto mt-1">
              Tente alterar os termos de busca ou remover os filtros aplicados.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {filteredChapters.map((chapter) => {
              const isLocked = !isPremium && !freeChapterNumbers.includes(chapter.numero);
              return (
                <div
                  key={chapter.id}
                  className={`p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors hover:bg-muted/20 ${chapter.atual ? 'bg-primary/5' : ''
                    }`}
                >
                  <div className="flex items-start gap-4 min-w-0 flex-1">
                    {/* Chapter status badge */}
                    <div
                      onClick={() => handleChapterClick(chapter.numero)}
                      className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 cursor-pointer transition-transform hover:scale-105 ${chapter.concluido
                        ? 'bg-emerald-500 text-white shadow-sm shadow-emerald-500/20'
                        : isLocked
                          ? 'bg-muted text-muted-foreground'
                          : 'bg-primary/10 text-primary border border-primary/15'
                        }`}
                    >
                      {chapter.concluido ? <Check size={16} /> : isLocked ? <Lock size={14} /> : chapter.numero}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          onClick={() => handleChapterClick(chapter.numero)}
                          className={`text-xs font-extrabold cursor-pointer hover:underline ${isLocked ? 'text-muted-foreground' : 'text-foreground'
                            }`}
                        >
                          Capítulo {chapter.numero}
                        </span>
                        {chapter.atual && (
                          <span className="bg-primary/10 text-primary border border-primary/20 text-[8px] font-extrabold px-1.5 py-0.5 rounded-full uppercase tracking-wider">
                            Foco Atual
                          </span>
                        )}
                        {chapter.progresso && chapter.progresso > 0 && !chapter.concluido && (
                          <span className="bg-muted-500/10 text-muted-600 border border-muted-500/20 text-[8px] font-extrabold px-1.5 py-0.5 rounded-full uppercase tracking-wider">
                            Estudando ({chapter.progresso}%)
                          </span>
                        )}
                      </div>
                      <h4
                        onClick={() => handleChapterClick(chapter.numero)}
                        className={`text-sm font-bold mt-0.5 leading-snug cursor-pointer hover:text-primary transition-colors ${isLocked ? 'text-muted-foreground/80 line-through decoration-muted-foreground/30' : 'text-foreground'
                          }`}
                      >
                        {chapter.titulo}
                      </h4>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 shrink-0 justify-end self-end sm:self-center">
                    {/* Navigation trigger button */}
                    <button
                      onClick={() => handleChapterClick(chapter.numero)}
                      className={`flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-xl transition-all cursor-pointer border ${isLocked
                        ? 'bg-muted-500/10 hover:bg-muted-500/15 border-muted-500/20 text-muted-600 dark:text-muted-400'
                        : 'bg-primary hover:bg-primary/95 text-primary-foreground border-primary shadow-sm hover:scale-102'
                        }`}
                    >
                      {isLocked ? (
                        <>
                          <Lock size={12} />
                          <span>Desbloquear</span>
                        </>
                      ) : (
                        <>
                          <span>Estudar</span>
                          <ChevronRight size={14} />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );

  const renderRoadmap = () => (
    <div className="bg-card border border-border rounded-[8px] p-6">
      <StudyRoadmap
        activeContestId={selectedContestId}
        onContestSelect={setSelectedContestId}
        onSimuladoSelect={() => {
          // O MININT usa o motor de exame com tempo por pergunta.
          if (selectedContestId === 'minint') router.push('/simulado');
          else setExamLaunchToken((token) => token + 1);
        }}
      />
    </div>
  );

  const renderGapAnalysis = () => (
    <div className="space-y-6">
      {/* Performance Analytics Header Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Confidence Stats Recharts Bar Chart */}
        <div className="bg-card border border-border rounded-[8px] p-5 space-y-4">
          <div>
            <h3 className="font-extrabold text-foreground text-sm uppercase flex items-center gap-1.5">
              <Target size={16} className="text-primary" /> Distribuição de Confiança
            </h3>
            <p className="text-[11px] text-muted-foreground">Número de capítulos do edital categorizados pelo seu feedback de confiança</p>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={confidenceData.filter(d => d.valor > 0)} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStrokeColor} />
                <XAxis dataKey="name" tick={{ fill: tickFillColor, fontSize: 10 }} />
                <YAxis tick={{ fill: tickFillColor, fontSize: 10 }} />
                <Tooltip content={<CustomTooltip suffix=" cap." />} />
                <Bar dataKey="valor" radius={[8, 8, 0, 0]}>
                  {confidenceData.filter(d => d.valor > 0).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.cor} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Weekly Progress Trend Area Chart */}
        <div className="bg-card border border-border rounded-[8px] p-5 space-y-4">
          <div>
            <h3 className="font-extrabold text-foreground text-sm uppercase flex items-center gap-1.5">
              <TrendingUp size={16} className="text-primary" /> Rendimento Semanal (%)
            </h3>
            <p className="text-[11px] text-muted-foreground">Evolução do rendimento calculada a partir dos seus simulados</p>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklyTrendList} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRendimento" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={primaryChartColor} stopOpacity={0.2} />
                    <stop offset="95%" stopColor={primaryChartColor} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStrokeColor} />
                <XAxis dataKey="semana" tick={{ fill: tickFillColor, fontSize: 10 }} />
                <YAxis tick={{ fill: tickFillColor, fontSize: 10 }} />
                <Tooltip content={<CustomTooltip suffix="%" />} />
                <Area type="monotone" name="Seu Rendimento" dataKey="rendimento" stroke={primaryChartColor} strokeWidth={2.5} fillOpacity={1} fill="url(#colorRendimento)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Main Knowledge Gap Analyzer */}
      <div className="bg-card border border-border rounded-[8px] p-6">
        <KnowledgeGapAnalyzer activeContestId={selectedContestId} subCareerKey={activeSubKey ?? undefined} />
      </div>
    </div>
  );

  const renderAudioLibrary = () => (
    <div className="bg-card border border-border rounded-[8px] p-6">
      <AudioLibrary isPremium={isPremium} />
    </div>
  );

  const renderRanking = () => (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
      {/* Daily Streak and achievements widget */}
      <div className="lg:col-span-2 space-y-6">
        <DailyStreakWidget history={quizHistoryQuery.data ?? []} />

        {/* Study Goals Widget Panel */}
        <div className="bg-card border border-border rounded-[8px] p-5 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-border">
            <div className="flex items-center gap-2">
              <Target className="text-primary size-5" />
              <h4 className="font-extrabold text-foreground text-xs uppercase">Metas de Estudo Semanais</h4>
            </div>
            <button
              onClick={() => setShowAddGoalModal(true)}
              className="w-7 h-7 rounded-lg bg-primary/10 text-primary flex items-center justify-center hover:bg-primary/15 transition-colors cursor-pointer"
            >
              <Plus size={14} />
            </button>
          </div>

          <div className="space-y-4.5">
            {goals.map((goal) => {
              const current = getGoalProgress(goal.type, goal.period);
              const pct = Math.min(100, Math.round((current / goal.target) * 100));
              return (
                <div key={goal.id} className="space-y-1.5 p-3 rounded-xl bg-muted/30 border border-border/60">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-foreground">{goal.title}</p>
                      <p className="text-[9px] text-muted-foreground uppercase">{goal.period === 'daily' ? 'Diário' : 'Semanal'}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-extrabold text-foreground">{current} / {goal.target}</span>
                      <button
                        onClick={() => handleDeleteGoal(goal.id)}
                        className="text-muted-foreground hover:text-red-500 p-1 rounded-md"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                  <div className="h-1.5 rounded-full overflow-hidden bg-muted">
                    <div
                      className="h-full bg-primary rounded-full transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Community Leaderboard */}
      <div className="lg:col-span-3">
        <Leaderboard
          userStreak={realQuizStreak}
          userQuizAverage={averageQuizScore}
          userXp={realQuizXp}
          userName={user?.name ?? undefined}
          showCurrentUser={isPremium}
        />
      </div>
    </div>
  );

  return (
    <div className={`min-h-screen ${themeClasses[theme]} flex flex-col md:flex-row transition-colors duration-300`}>
      {/* Sidebar Navigation - Desktop */}
      <aside className="hidden md:flex md:flex-col md:w-62 bg-card border-r border-border shrink-0 sticky top-0 h-screen overflow-y-auto z-20">
        {/* Sidebar Header: Logo & Member Tier */}
        <div className="px-6 py-5 border-b border-border flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <AppLogo size={34} onClick={() => router.push('/student-hub')} />
            <span className="font-display text-base font-extrabold text-primary">
              Prep. Inteligente
            </span>
          </div>

          {/* Account Tier Status */}
          {isPremium ? (
            <div className="flex items-center justify-between bg-muted py-3 border border-bg-muted-500/20 px-3 py-1.5 rounded-[8px]">
              <span className="inline-flex items-center gap-1 text-bg-muted-600 dark:text-bg-muted-400 text-[10px] font-extrabold">
                <Crown size={12} className="fill-bg-muted-500" />
                Membro Premium
              </span>
            </div>
          ) : (
            <div
              onClick={() => router.push('/premium-access-payment-screen')}
              className="flex items-center justify-between bg-muted border border-border px-3 py-1.5 rounded-xl cursor-pointer hover:bg-muted/80 transition-colors"
            >
              <span className="inline-flex items-center gap-1 text-muted-foreground text-[10px] font-bold">
                <Lock size={11} />
                Plano Gratuito
              </span>
              <span className="text-[9px] font-bold text-primary hover:underline">Upgrade</span>
            </div>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-4 py-6 space-y-1.5">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-[8px] text-xs font-bold transition-all cursor-pointer ${active
                  ? ''
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/30'
                  }`}
                style={{
                  backgroundColor: active ? `${activeConcurso.color}33` : '',
                  color: active ? activeConcurso.color : '',
                  borderColor: active ? `${activeConcurso.color}66` : ''
                }}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
          <button
            onClick={() => router.push('/favoritos')}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-[8px] text-xs font-bold transition-all cursor-pointer text-muted-foreground hover:text-foreground hover:bg-muted/30"
            aria-label="Os Meus Favoritos"
          >
            <BookMarked size={18} />
            <span>Favoritos</span>
          </button>
        </nav>

        {/* Active Contest Card (Compact) */}
        <div className="p-4 mx-4 mb-4 border border-border bg-muted/20 rounded-[8px] space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-lg"><ContestIcon name={activeConcurso.icon} size={18} /></span>
            <div>
              <p className="text-[10px] font-extrabold text-muted-foreground uppercase leading-none">Concurso Ativo</p>
              <p className="text-xs font-bold text-foreground truncate max-w-[130px] mt-0.5">{activeConcurso.sigla}</p>
            </div>
          </div>
          <button
            onClick={() => router.push('/onboarding-contest-selection-screen')}
            className="w-full py-1.5 bg-card hover:bg-muted border border-border rounded-lg text-[9px] font-bold text-foreground transition-all cursor-pointer"
          >
            Trocar Concurso
          </button>
        </div>
      </aside>

      {/* Mobile Top Header Navigation */}
      <div className="md:hidden flex flex-col w-full bg-card border-b border-border sticky top-0 z-30 px-4 py-3 shadow-xs">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 shrink-0">
            <AppLogo size={28} onClick={() => router.push('/')} />
            <span className="hidden min-[400px]:inline font-display text-sm font-extrabold text-primary">
              Prep. Inteligente
            </span>
          </div>
          {/* Acções: deslizam na horizontal em ecrãs estreitos (nada sobreposto). */}
          <div className="relative flex-1 min-w-0">
          <div className="overflow-x-auto scrollbar-none overscroll-x-contain">
          <div className="flex items-center gap-2.5 w-max ml-auto pr-4 [&>*]:shrink-0">
            <button
              onClick={() => router.push('/favoritos')}
              aria-label="Os Meus Favoritos"
              title="Os Meus Favoritos"
              className="w-8 h-8 rounded-xl border border-border bg-card text-muted-foreground hover:text-primary flex items-center justify-center transition-colors cursor-pointer"
            >
              <BookMarked size={14} />
            </button>
            <ExamTimerWidget autoStartToken={examLaunchToken} activeContestId={selectedContestId} initialIsPremium={isPremium} />
            <div className="flex items-center gap-1 bg-muted-500/10 border border-muted-500/20 rounded-full px-2.5 py-0.5 text-muted-600 dark:text-muted-400 text-xs">
              <Zap size={11} className="text-muted-500 fill-muted-500/20" />
              <span className="font-bold">{realQuizXp} XP</span>
            </div>
            {user ? (
              <button
                onClick={async () => {
                  await logoutUser();
                  setUser(null);
                  router.push('/entrar');
                }}
                title="Sair da conta"
                aria-label="Sair da conta"
                className="w-8 h-8 rounded-xl border border-border bg-card text-muted-foreground hover:text-red-500 flex items-center justify-center transition-colors cursor-pointer"
              >
                <LogOut size={14} />
              </button>
            ) : (
              <button
                onClick={() => router.push('/entrar')}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl font-bold text-xs border border-border bg-card text-foreground hover:bg-primary/10 hover:text-primary transition-colors cursor-pointer"
              >
                Entrar
              </button>
            )}
          </div>
          </div>
          <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 w-4 bg-gradient-to-l from-card to-transparent" />
          </div>
        </div>
        <button
          type="button"
          onClick={handleChangeContest}
          aria-label={`Trocar trilha atual: ${activeConcurso.sigla}`}
          className="mt-3 flex w-full items-center justify-between gap-3 rounded-xl border border-primary/20 bg-primary/5 px-3 py-2 text-left text-primary transition-colors hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        >
          <span className="flex min-w-0 items-center gap-2">
            <MapIcon size={15} aria-hidden="true" />
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">Trilha</span>
            <span className="truncate text-xs font-extrabold">{activeConcurso.sigla}</span>
          </span>
          <ChevronDown size={15} aria-hidden="true" />
        </button>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header - Desktop only */}
        <header className="hidden md:flex items-center justify-between px-8 py-4 bg-card border-b border-border sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <div className="w-1.5 h-6 rounded-full" style={{ backgroundColor: activeConcurso.color }} />
            <h2 className="text-sm font-extrabold text-foreground uppercase tracking-wider">
              {activeTab === 'overview' && 'Visão Geral'}
              {activeTab === 'chapters' && 'Capítulos & Edital'}
              {activeTab === 'roadmap' && 'Roteiro de Estudos'}
              {activeTab === 'gap' && 'Desempenho & Análise'}
              {activeTab === 'audio' && 'Biblioteca de Áudio'}
              {activeTab === 'ranking' && 'Ranking & Desafios'}
            </h2>
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={handleChangeContest}
              aria-label={`Trocar trilha atual: ${activeConcurso.sigla}`}
              title="Trocar trilha"
              className="inline-flex max-w-44 items-center gap-2 rounded-xl border border-primary/20 bg-primary/5 px-3 py-2 text-primary transition-colors hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            >
              <MapIcon size={15} aria-hidden="true" />
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">Trilha</span>
              <span className="truncate text-xs font-extrabold">{activeConcurso.sigla}</span>
              <ChevronDown size={14} aria-hidden="true" />
            </button>
            <ExamTimerWidget autoStartToken={examLaunchToken} activeContestId={selectedContestId} initialIsPremium={isPremium} />
            <ThemeToggle onChange={(t) => setTheme(t)} className="flex mr-1" />
            <div className="flex items-center gap-1.5 bg-muted-500/10 border border-muted-500/20 rounded-full px-3 py-1 text-muted-600 dark:text-muted-400">
              <Zap size={13} className="text-muted-500 fill-muted-500/20" />
              <span className="text-xs font-bold">{realQuizXp} XP</span>
            </div>

            {!isPremium && (
              <button
                onClick={() => router.push('/premium-access-payment-screen')}
                className="inline-flex  items-center gap-1.5 bg-linear-to-r from-muted-500 to-muted-600 hover:to-muted-700 text-slate-700 text-xs font-extrabold px-3.5 py-1.5 rounded-xl transition-all shadow-md cursor-pointer"
              >
                <Crown size={13} />
                <span>Seja Premium</span>
              </button>
            )}
            {user ? (
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-border bg-card">
                  <div className="w-6 h-6 rounded-[8px] bg-primary/10 text-primary flex items-center justify-center text-[10px] font-extrabold">
                    {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                  </div>
                  <div className="leading-tight">
                    <p className="text-xs font-extrabold text-foreground">
                      {user.name || user.username}
                    </p>
                    <p className="text-[10px] text-muted-foreground">Conta verificada</p>
                  </div>
                </div>
                <button
                  onClick={async () => {
                    await logoutUser();
                    setUser(null);
                    router.push('/entrar');
                  }}
                  title="Sair da conta"
                  className="w-8 h-8 rounded-xl border border-border bg-card text-muted-foreground hover:text-red-500 hover:border-red-300 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <LogOut size={14} />
                </button>
              </div>
            ) : (
              <button
                onClick={() => router.push('/entrar')}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-semibold text-sm transition-all border border-border bg-card text-foreground hover:bg-primary/10 hover:text-primary"
              >
                Entrar
              </button>
            )}
          </div>
        </header>

        {/* Content Body */}
        <main className="flex-1 p-4 sm:p-8 space-y-6 overflow-y-auto pb-24 md:pb-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.15 }}
              className="space-y-6"
            >
              {activeTab === 'overview' && renderOverview()}
              {activeTab === 'chapters' && renderChapters()}
              {activeTab === 'roadmap' && renderRoadmap()}
              {activeTab === 'gap' && renderGapAnalysis()}
              {activeTab === 'audio' && renderAudioLibrary()}
              {activeTab === 'ranking' && renderRanking()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Bottom Nav Bar - Mobile only */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-card/95 backdrop-blur-md border-t border-border flex items-center justify-around py-2 px-1 pb-safe shadow-lg">
        {navItems.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-xl transition-all cursor-pointer ${active ? 'text-primary font-extrabold' : 'text-muted-foreground'
                }`}
              style={{ color: active ? activeConcurso.color : '' }}
            >
              <div className="p-1 rounded-lg" style={{ backgroundColor: active ? `${activeConcurso.color}15` : 'transparent' }}>
                {item.icon}
              </div>
              <span className="text-[9px] tracking-tight">{item.label.split(' ')[0]}</span>
            </button>
          );
        })}
      </nav>

      {/* Premium Upgrade Modal */}
      <AnimatePresence>
        {showPremiumUpgradeModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="bg-card border border-border rounded-[8px] p-6 sm:p-8 max-w-md w-full max-h-[90dvh] overflow-y-auto shadow-2xl relative text-center">
              <button
                onClick={() => setShowPremiumUpgradeModal(false)}
                className="absolute top-4 right-4 text-muted-foreground hover:text-foreground p-1 rounded-full cursor-pointer"
              >
                <X size={18} />
              </button>

              <div className="w-16 h-16 bg-muted-500/10 text-muted-500 flex items-center justify-center mx-auto mb-4 border border-muted-500/20">
                <Crown size={32} />
              </div>

              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-muted-500/10 text-muted-600 dark:text-muted-400 text-xs font-extrabold mb-2 border border-muted-500/20">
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
                  className="w-full py-3.5 rounded-[8px] bg-slate-600 from-muted-500 to-orange-600 hover:from-muted-600 hover:to-orange-700 text-white font-extrabold text-sm shadow-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Crown size={16} />
                  <span>Obter Acesso Premium Agora</span>
                </button>

                <button
                  onClick={() => setShowPremiumUpgradeModal(false)}
                  className="w-full py-2.5 text-xs font-bold text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  Continuar no Plano Gratuito
                </button>
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* Log Study Session Modal */}
      <AnimatePresence>
        {showLogSessionModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="bg-card border border-border rounded-[8px] p-6 max-w-sm w-full max-h-[90dvh] overflow-y-auto shadow-2xl relative">
              <button
                onClick={() => setShowLogSessionModal(false)}
                className="absolute top-4 right-4 text-muted-foreground hover:text-foreground p-1 rounded-full cursor-pointer"
              >
                <X size={18} />
              </button>

              <h3 className="text-base font-extrabold text-foreground mb-3 flex items-center gap-2">
                <Clock size={18} className="text-primary" />
                <span>Registrar Sessão de Estudo</span>
              </h3>

              <p className="text-xs text-muted-foreground mb-4">
                Adicione as suas horas de leitura e estudo manual para acompanhar suas metas semanais.
              </p>

              <div className="space-y-4">
                <div>
                  <label className="text-[10px] font-bold text-muted-foreground uppercase block mb-1">Tipo de Registro</label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['hours', 'chapters', 'xp'] as const).map((type) => {
                      const labels = { hours: 'Horas', chapters: 'Capítulos', xp: 'XP' };
                      return (
                        <button
                          key={type}
                          onClick={() => { setLogType(type); setLogValue(type === 'xp' ? 100 : 1); }}
                          className={`py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${logType === type
                            ? 'bg-primary text-primary-foreground border-primary shadow-xs'
                            : 'bg-card border-border hover:bg-muted text-muted-foreground'
                            }`}
                        >
                          {labels[type]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-muted-foreground uppercase block mb-1">Quantidade</label>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setLogValue(v => Math.max(1, v - (logType === 'xp' ? 50 : 1)))}
                      className="w-10 h-10 rounded-xl border border-border flex items-center justify-center hover:bg-muted text-foreground font-bold cursor-pointer"
                    >
                      <Minus size={16} />
                    </button>
                    <span className="flex-1 text-center font-extrabold text-lg text-foreground">
                      {logValue} {logType === 'hours' ? 'h' : logType === 'chapters' ? 'cap.' : 'XP'}
                    </span>
                    <button
                      onClick={() => setLogValue(v => v + (logType === 'xp' ? 50 : 1))}
                      className="w-10 h-10 rounded-xl border border-border flex items-center justify-center hover:bg-muted text-foreground font-bold cursor-pointer"
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                </div>

                <div className="pt-2 flex gap-3">
                  <button
                    onClick={() => {
                      handleLogSession(logType, logValue);
                      setShowLogSessionModal(false);
                    }}
                    className="flex-1 py-3 bg-primary text-primary-foreground font-bold rounded-xl text-xs shadow-md cursor-pointer"
                  >
                    Salvar Sessão
                  </button>
                  <button
                    onClick={handleResetLogs}
                    className="py-3 px-4 bg-muted hover:bg-red-500/10 hover:text-red-500 text-muted-foreground font-bold rounded-xl text-xs border border-border transition-colors cursor-pointer"
                  >
                    Limpar Tudo
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* Add Study Goal Modal */}
      <AnimatePresence>
        {showAddGoalModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="bg-card border border-border rounded-[8px] p-6 max-w-sm w-full max-h-[90dvh] overflow-y-auto shadow-2xl relative">
              <button
                onClick={() => setShowAddGoalModal(false)}
                className="absolute top-4 right-4 text-muted-foreground hover:text-foreground p-1 rounded-full cursor-pointer"
              >
                <X size={18} />
              </button>

              <h3 className="text-base font-extrabold text-foreground mb-3 flex items-center gap-2">
                <Target size={18} className="text-primary" />
                <span>Nova Meta de Estudos</span>
              </h3>

              <div className="space-y-4">
                <div>
                  <label className="text-[10px] font-bold text-muted-foreground uppercase block mb-1">Título da Meta</label>
                  <input
                    type="text"
                    placeholder="Ex: Leitura focada de Direito"
                    value={newGoalTitle}
                    onChange={(e) => setNewGoalTitle(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-muted/30 border border-border rounded-xl focus:outline-none focus:ring-1 focus:ring-primary text-foreground"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-bold text-muted-foreground uppercase block mb-1">Métrica</label>
                    <select
                      value={newGoalType}
                      onChange={(e) => {
                        const t = e.target.value as 'chapters' | 'hours' | 'xp';
                        setNewGoalType(t);
                        setNewGoalTarget(t === 'hours' ? 5 : t === 'xp' ? 500 : 3);
                      }}
                      className="w-full px-3 py-2 text-xs bg-muted/30 border border-border rounded-xl text-foreground"
                    >
                      <option value="chapters">Capítulos</option>
                      <option value="hours">Horas</option>
                      <option value="xp">Pontos (XP)</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-muted-foreground uppercase block mb-1">Período</label>
                    <select
                      value={newGoalPeriod}
                      onChange={(e) => setNewGoalPeriod(e.target.value as 'daily' | 'weekly')}
                      className="w-full px-3 py-2 text-xs bg-muted/30 border border-border rounded-xl text-foreground"
                    >
                      <option value="daily">Diário</option>
                      <option value="weekly">Semanal</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-muted-foreground uppercase block mb-1">Meta Alvo (Valor)</label>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setNewGoalTarget(v => Math.max(1, v - (newGoalType === 'xp' ? 100 : 1)))}
                      className="w-10 h-10 rounded-xl border border-border flex items-center justify-center hover:bg-muted text-foreground font-bold cursor-pointer"
                    >
                      <Minus size={16} />
                    </button>
                    <span className="flex-1 text-center font-extrabold text-lg text-foreground">
                      {newGoalTarget}
                    </span>
                    <button
                      onClick={() => setNewGoalTarget(v => v + (newGoalType === 'xp' ? 100 : 1))}
                      className="w-10 h-10 rounded-xl border border-border flex items-center justify-center hover:bg-muted text-foreground font-bold cursor-pointer"
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                </div>

                <button
                  onClick={() => {
                    handleAddGoal(newGoalTitle, newGoalType, newGoalTarget, newGoalPeriod);
                    setNewGoalTitle('');
                    setShowAddGoalModal(false);
                  }}
                  className="w-full py-3 bg-primary text-primary-foreground font-bold rounded-xl text-xs shadow-md cursor-pointer mt-2"
                >
                  Criar Meta de Estudo
                </button>
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
