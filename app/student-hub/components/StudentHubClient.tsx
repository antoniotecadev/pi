'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { jsPDF } from 'jspdf';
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

interface SubjectProgressData {
  materia: string;
  concluido: number;
  notaMedia: number;
  cor: string;
}

interface WeeklyTrendData {
  semana: string;
  rendimento: number;
  meta: number;
}

const subjectProgressList: SubjectProgressData[] = [
  { materia: 'Língua Portuguesa', concluido: 90, notaMedia: 88, cor: '#1B3A6B' },
  { materia: 'Legislação Orgânica', concluido: 75, notaMedia: 82, cor: '#B91C1C' },
  { materia: 'Const. da República', concluido: 60, notaMedia: 72, cor: '#6D28D9' },
  { materia: 'Dir. Administrativo', concluido: 50, notaMedia: 68, cor: '#15803D' },
  { materia: 'Cultura Geral', concluido: 40, notaMedia: 80, cor: '#B45309' },
  { materia: 'Raciocínio Lógico', concluido: 30, notaMedia: 55, cor: '#0E7490' },
];

const weeklyTrendList: WeeklyTrendData[] = [
  { semana: 'Semana 1', rendimento: 58, meta: 70 },
  { semana: 'Semana 2', rendimento: 64, meta: 70 },
  { semana: 'Semana 3', rendimento: 72, meta: 70 },
  { semana: 'Semana 4', rendimento: 69, meta: 70 },
  { semana: 'Semana 5', rendimento: 75, meta: 70 },
];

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
        <p className="text-xs font-700 text-foreground mb-1">{label}</p>
        {payload.map((entry, index) => (
          <div key={index} className="flex items-center gap-1.5 mt-0.5">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color || entry.fill }} />
            <p className="text-xs font-600 text-muted-foreground">
              {entry.name}: <span className="font-750 text-foreground">{entry.value}{suffix}</span>
            </p>
          </div>
        ))}
      </div>
    );
  }
  return null;
};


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
  confidence?: 'Baixo' | 'Médio' | 'Alto';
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

interface StudyGoal {
  id: string;
  type: 'chapters' | 'hours' | 'xp';
  title: string;
  target: number;
  period: 'daily' | 'weekly';
}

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
  const [selectedContestId, setSelectedContestId] = useState<string>('minint');
  const [chartTab, setChartTab] = useState<'subject' | 'trends' | 'confidence'>('subject');
  const [metricTab, setMetricTab] = useState<'completion' | 'averageScore'>('completion');
  const [studyTip, setStudyTip] = useState<string>('');
  const [loadingTip, setLoadingTip] = useState<boolean>(true);
  const [theme, setTheme] = useState<'day' | 'night' | 'sepia'>('day');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('preparacao_theme');
      if (saved === 'day' || saved === 'night' || saved === 'sepia') {
        setTimeout(() => {
          setTheme(saved as 'day' | 'night' | 'sepia');
        }, 0);
      }
    }
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('preparacao_theme', theme);
    }
  }, [theme]);

  const [chapters, setChapters] = useState<ChapterProgress[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('preparacao_chapters');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          console.error('Erro ao parsear capítulos salvos:', e);
        }
      }
    }
    return [
      { id: 'cap-01', numero: 1, titulo: 'Introdução à Administração Pública', concluido: true, confidence: 'Alto' },
      { id: 'cap-02', numero: 2, titulo: 'Estrutura Orgânica do Estado Angolano', concluido: true, confidence: 'Alto' },
      { id: 'cap-03', numero: 3, titulo: 'Princípios da Função Pública', concluido: true, confidence: 'Médio' },
      { id: 'cap-04', numero: 4, titulo: 'Direitos e Deveres do Funcionário Público', concluido: false, atual: true, progresso: 42, confidence: 'Baixo' },
      { id: 'cap-05', numero: 5, titulo: 'Regime Disciplinar e Sanções', concluido: false, confidence: 'Baixo' },
      { id: 'cap-06', numero: 6, titulo: 'Recrutamento e Selecção de Pessoal', concluido: false },
      { id: 'cap-07', numero: 7, titulo: 'Avaliação de Desempenho', concluido: false },
      { id: 'cap-08', numero: 8, titulo: 'Progressão na Carreira', concluido: false },
      { id: 'cap-09', numero: 9, titulo: 'Segurança Social dos Funcionários', concluido: false },
      { id: 'cap-10', numero: 10, titulo: 'Legislação Complementar', concluido: false },
    ];
  });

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
      { id: 'goal-1', type: 'chapters', title: 'Capítulos Concluídos', target: 5, period: 'weekly' },
      { id: 'goal-2', type: 'hours', title: 'Tempo de Estudo', target: 8, period: 'weekly' },
      { id: 'goal-3', type: 'xp', title: 'Pontos de Experiência (XP)', target: 1500, period: 'weekly' },
    ];
  });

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

  const [showAddGoalModal, setShowAddGoalModal] = useState(false);
  const [showLogSessionModal, setShowLogSessionModal] = useState(false);

  const [newGoalTitle, setNewGoalTitle] = useState('');
  const [newGoalType, setNewGoalType] = useState<'chapters' | 'hours' | 'xp'>('chapters');
  const [newGoalTarget, setNewGoalTarget] = useState(5);
  const [newGoalPeriod, setNewGoalPeriod] = useState<'daily' | 'weekly'>('weekly');

  const [logType, setLogType] = useState<'chapters' | 'hours' | 'xp'>('hours');
  const [logValue, setLogValue] = useState(1);

  // Sync to localStorage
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
        localStorage.setItem('preparacao_chapters', JSON.stringify(next));
      }
      return next;
    });
  };

  const fetchStudyTip = async (isInitial = false) => {
    if (!isInitial) {
      setLoadingTip(true);
    }
    try {
      const res = await fetch('/api/study-tip');
      const data = await res.json();
      setStudyTip(data.tip);
    } catch (err) {
      console.error('Erro ao buscar dica de estudo:', err);
      setStudyTip('Organize as suas revisões semanais para fixar os conteúdos mais complexos das matérias específicas.');
    } finally {
      setLoadingTip(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      setMounted(true);
      fetchStudyTip(true);
      if (typeof window !== 'undefined' && !localStorage.getItem('preparacao_chapters')) {
        localStorage.setItem('preparacao_chapters', JSON.stringify(chapters));
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [chapters]);

  const completedCount = chapters.filter((c) => c.concluido).length;
  const totalCount = chapters.length || 10;
  const overallProgress = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const currentChapter = chapters.find((c) => c.atual) || chapters[0];

  const handleAdjustTarget = (id: string, amount: number) => {
    setGoals(prev => prev.map(g => {
      if (g.id === id) {
        const nextTarget = Math.max(1, g.target + amount);
        return { ...g, target: nextTarget };
      }
      return g;
    }));
  };

  const handleLogSession = (type: 'chapters' | 'hours' | 'xp', value: number) => {
    if (type === 'chapters') {
      setLoggedChapters(prev => prev + value);
    } else if (type === 'hours') {
      setLoggedHours(prev => prev + value);
    } else if (type === 'xp') {
      setLoggedXp(prev => prev + value);
    }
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
    if (type === 'hours') return 4.5 + loggedHours;
    if (type === 'xp') return 1240 + loggedXp;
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
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      // Colors
      const primaryColor = [185, 28, 28]; // #B91C1C (deep red)
      const secondaryColor = [30, 41, 59]; // #1E293B (slate)
      const grayColor = [100, 116, 139]; // #64748B (slate-gray)
      const lightBg = [248, 250, 252]; // #F8FAFC
      const borderLineColor = [226, 232, 240]; // #E2E8F0

      // Page dimensions
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();

      let pageNum = 1;

      // Header helper
      const drawHeader = () => {
        // Red Top Bar
        doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
        doc.rect(0, 0, pageWidth, 35, 'F');

        // White Title Text
        doc.setTextColor(255, 255, 255);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(16);
        doc.text('PREPARAÇÃO INTELIGENTE', 15, 14);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(10);
        doc.text('Relatório de Progresso e Desempenho Académico', 15, 20);
        doc.text('Concursos Públicos em Angola', 15, 25);

        const todayStr = new Date().toLocaleDateString('pt-AO', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        });
        doc.setFontSize(8);
        doc.text(`Gerado em: ${todayStr}`, pageWidth - 15, 14, { align: 'right' });
        doc.text('Estudante: antoniojosebuaioteca@gmail.com', pageWidth - 15, 20, { align: 'right' });
        doc.text(`Candidato: ${activeConcurso.sigla} - ${activeConcurso.area}`, pageWidth - 15, 25, { align: 'right' });
      };

      // Footer helper
      const drawFooter = () => {
        doc.setDrawColor(borderLineColor[0], borderLineColor[1], borderLineColor[2]);
        doc.line(15, pageHeight - 15, pageWidth - 15, pageHeight - 15);

        doc.setTextColor(grayColor[0], grayColor[1], grayColor[2]);
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(8);
        doc.text('"O sucesso é a soma de pequenos esforços repetidos dia após dia. Força nos estudos!"', 15, pageHeight - 10);
        
        doc.setFont('helvetica', 'normal');
        doc.text(`Página ${pageNum}`, pageWidth - 15, pageHeight - 10, { align: 'right' });
      };

      // Initialize Page 1
      drawHeader();
      drawFooter();

      let y = 48;

      // Section 1: RESUMO DO DESEMPENHO
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.text('1. Resumo do Desempenho Geral', 15, y);
      y += 6;

      // Draw a clean box with stats
      doc.setFillColor(lightBg[0], lightBg[1], lightBg[2]);
      doc.setDrawColor(borderLineColor[0], borderLineColor[1], borderLineColor[2]);
      doc.rect(15, y, pageWidth - 30, 32, 'FD');

      // Grid of stats inside the box
      doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      
      // Col 1
      doc.text('PROGRESSO GERAL', 22, y + 8);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(18);
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.text(`${overallProgress}%`, 22, y + 17);
      doc.setFontSize(8);
      doc.setTextColor(grayColor[0], grayColor[1], grayColor[2]);
      doc.text(`${completedCount} de ${totalCount} Capítulos`, 22, y + 23);

      // Vertical separator
      doc.setDrawColor(borderLineColor[0], borderLineColor[1], borderLineColor[2]);
      doc.line(pageWidth / 3 + 5, y + 4, pageWidth / 3 + 5, y + 28);

      // Col 2
      doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.text('ATIVIDADE RECENTE', pageWidth / 3 + 12, y + 8);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(11);
      doc.text(`* Streak Atual: ${stats.diasConsecutivos} dias ativos`, pageWidth / 3 + 12, y + 15);
      doc.text(`* Tempo Estudado: ${stats.tempoEstudado}`, pageWidth / 3 + 12, y + 21);
      doc.text(`* Total XP: ${stats.xpTotal} XP`, pageWidth / 3 + 12, y + 27);

      // Vertical separator
      doc.line(2 * pageWidth / 3 + 5, y + 4, 2 * pageWidth / 3 + 5, y + 28);

      // Col 3
      doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.text('DESEMPENHO QUIZ', 2 * pageWidth / 3 + 12, y + 8);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(18);
      doc.setTextColor(22, 163, 74); // Green tint
      doc.text(`${stats.mediaQuiz}%`, 2 * pageWidth / 3 + 12, y + 17);
      doc.setFontSize(8);
      doc.setTextColor(grayColor[0], grayColor[1], grayColor[2]);
      doc.text('Média das avaliações', 2 * pageWidth / 3 + 12, y + 23);

      y += 38;

      // Section 2: DISTRIBUIÇÃO DO NÍVEL DE CONFIANÇA
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.text('2. Nível de Confiança por Matéria / Tópico', 15, y);
      y += 6;

      doc.setFillColor(lightBg[0], lightBg[1], lightBg[2]);
      doc.setDrawColor(borderLineColor[0], borderLineColor[1], borderLineColor[2]);
      doc.rect(15, y, pageWidth - 30, 22, 'FD');

      const highConfCount = chapters.filter(c => c.confidence === 'Alto').length;
      const medConfCount = chapters.filter(c => c.confidence === 'Médio').length;
      const lowConfCount = chapters.filter(c => c.confidence === 'Baixo').length;
      const noConfCount = chapters.filter(c => !c.confidence).length;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);

      // High
      doc.setFillColor(22, 163, 74); // green
      doc.circle(25, y + 7, 1.5, 'F');
      doc.text(`Alta Confiança: ${highConfCount} tópicos`, 29, y + 8);
      // Med
      doc.setFillColor(245, 158, 11); // amber
      doc.circle(25, y + 15, 1.5, 'F');
      doc.text(`Média Confiança: ${medConfCount} tópicos`, 29, y + 16);

      // Low
      doc.setFillColor(239, 68, 68); // red
      doc.circle(pageWidth / 2 + 10, y + 7, 1.5, 'F');
      doc.text(`Baixa Confiança: ${lowConfCount} tópicos`, pageWidth / 2 + 14, y + 8);
      // Not defined
      doc.setFillColor(100, 116, 139); // gray
      doc.circle(pageWidth / 2 + 10, y + 15, 1.5, 'F');
      doc.text(`Não Definida: ${noConfCount} tópicos`, pageWidth / 2 + 14, y + 16);

      y += 28;

      // Section 3: LISTA COMPLETA DOS CAPÍTULOS E PROGRESSO
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.text('3. Progresso Detalhado das Matérias', 15, y);
      y += 6;

      // Table Header
      doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.rect(15, y, pageWidth - 30, 8, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.text('CAP.', 18, y + 5);
      doc.text('TÍTULO DO TÓPICO', 30, y + 5);
      doc.text('ESTADO', 125, y + 5);
      doc.text('CONFIANÇA', 155, y + 5);
      doc.text('APROVEITAMENTO', 178, y + 5);

      y += 8;

      // Table Rows
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      
      chapters.forEach((chapter, index) => {
        if (y > pageHeight - 30) {
          doc.addPage();
          pageNum++;
          drawHeader();
          drawFooter();
          y = 48;

          doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
          doc.rect(15, y, pageWidth - 30, 8, 'F');
          doc.setTextColor(255, 255, 255);
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(8);
          doc.text('CAP.', 18, y + 5);
          doc.text('TÍTULO DO TÓPICO', 30, y + 5);
          doc.text('ESTADO', 125, y + 5);
          doc.text('CONFIANÇA', 155, y + 5);
          doc.text('APROVEITAMENTO', 178, y + 5);
          y += 8;
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(8);
        }

        if (index % 2 === 0) {
          doc.setFillColor(lightBg[0], lightBg[1], lightBg[2]);
        } else {
          doc.setFillColor(255, 255, 255);
        }
        doc.rect(15, y, pageWidth - 30, 8, 'F');

        doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
        doc.text(`${chapter.numero.toString().padStart(2, '0')}`, 18, y + 5);
        
        let titleText = chapter.titulo;
        if (titleText.length > 45) {
          titleText = titleText.substring(0, 42) + '...';
        }
        doc.text(titleText, 30, y + 5);

        let stateText = 'Por iniciar';
        let stateColor = [100, 116, 139]; // gray
        if (chapter.concluido) {
          stateText = 'Concluído';
          stateColor = [22, 163, 74]; // green
        } else if (chapter.atual) {
          stateText = `A ler (${chapter.progresso || 0}%)`;
          stateColor = [185, 28, 28]; // red/primary
        }
        doc.setTextColor(stateColor[0], stateColor[1], stateColor[2]);
        doc.setFont('helvetica', 'bold');
        doc.text(stateText, 125, y + 5);

        const confText = chapter.confidence || 'Não definida';
        let confColor = [100, 116, 139]; // gray
        if (chapter.confidence === 'Alto') {
          confColor = [22, 163, 74];
        } else if (chapter.confidence === 'Médio') {
          confColor = [245, 158, 11];
        } else if (chapter.confidence === 'Baixo') {
          confColor = [239, 68, 68];
        }
        doc.setTextColor(confColor[0], confColor[1], confColor[2]);
        doc.text(confText, 155, y + 5);

        doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
        doc.setFont('helvetica', 'normal');
        doc.text(chapter.concluido ? '100%' : chapter.atual ? `${chapter.progresso}%` : '0%', 180, y + 5);

        y += 8;
      });

      y += 6;

      // Section 4: HISTÓRICO DE QUIZZES RECENTES
      if (y > pageHeight - 65) {
        doc.addPage();
        pageNum++;
        drawHeader();
        drawFooter();
        y = 48;
      }

      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.text('4. Histórico Recente de Quizzes', 15, y);
      y += 6;

      doc.setFillColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
      doc.rect(15, y, pageWidth - 30, 8, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.text('MATÉRIA / CAPÍTULO', 18, y + 5);
      doc.text('RESULTADO', 115, y + 5);
      doc.text('APROVEITAMENTO', 140, y + 5);
      doc.text('DATA', 175, y + 5);

      y += 8;
      doc.setFont('helvetica', 'normal');

      recentQuizScores.forEach((quiz, index) => {
        if (index % 2 === 0) {
          doc.setFillColor(lightBg[0], lightBg[1], lightBg[2]);
        } else {
          doc.setFillColor(255, 255, 255);
        }
        doc.rect(15, y, pageWidth - 30, 8, 'F');

        doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
        
        let capName = quiz.capitulo;
        if (capName.length > 50) {
          capName = capName.substring(0, 47) + '...';
        }
        doc.text(capName, 18, y + 5);

        doc.setFont('helvetica', 'bold');
        if (quiz.passed) {
          doc.setTextColor(22, 163, 74);
        } else {
          doc.setTextColor(239, 68, 68);
        }
        doc.text(`${quiz.score} / ${quiz.total}`, 115, y + 5);

        const scorePct = Math.round((quiz.score / quiz.total) * 100);
        doc.text(`${scorePct}%`, 140, y + 5);

        doc.setFont('helvetica', 'normal');
        doc.setTextColor(grayColor[0], grayColor[1], grayColor[2]);
        doc.text(quiz.data, 175, y + 5);

        y += 8;
      });

      doc.save(`Relatorio_Progresso_${activeConcurso.sigla}_Preparacao.pdf`);
    } catch (error) {
      console.error('Error generating PDF report:', error);
    }
  };

  const themeClasses = {
    day: 'bg-background text-foreground',
    night: 'dark bg-background text-foreground',
    sepia: 'theme-sepia bg-background text-foreground',
  };

  const primaryChartColor = theme === 'night' ? '#4FC3F7' : theme === 'sepia' ? '#7A6248' : '#1B3A6B';
  const gridStrokeColor = theme === 'night' ? 'rgba(255, 255, 255, 0.08)' : theme === 'sepia' ? 'rgba(59, 42, 26, 0.08)' : 'rgba(0,0,0,0.06)';
  const tickFillColor = theme === 'night' ? '#94A3B8' : theme === 'sepia' ? '#7A6248' : '#64748B';
  const tooltipCursorColor = theme === 'night' ? 'rgba(255, 255, 255, 0.02)' : 'rgba(0,0,0,0.02)';

  if (!mounted) return null;

  return (
    <div className={`min-h-screen ${themeClasses[theme]} transition-colors duration-300`}>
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
            {/* Global Exam Timer Switcher */}
            <ExamTimerWidget />

            {/* Theme Switcher Segment */}
            <ThemeToggle onChange={(t) => setTheme(t)} className="hidden sm:flex mr-1 sm:mr-2" />

            <div className="flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/20 rounded-full px-3 py-1 text-amber-600 dark:text-amber-400 theme-sepia:text-amber-800">
              <Zap size={13} className="text-amber-500 fill-amber-500/10" />
              <span className="text-xs font-700">{stats.xpTotal} XP</span>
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
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-2">
            <div>
              <h1 className="text-2xl sm:text-3xl font-800 text-foreground">Bem-vindo de volta 👋</h1>
              <p className="text-muted-foreground text-sm mt-1">Continue de onde parou. O seu progresso está guardado.</p>
            </div>
            <div className="flex items-center gap-2 flex-wrap self-start sm:self-auto">
              <button
                onClick={() => {
                  const el = document.getElementById('audio-library-section');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
                className="flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-700 px-4 py-2.5 rounded-xl transition-all shadow-md active:scale-[0.98] cursor-pointer"
                title="Aceder à Biblioteca de Áudio e Resumos Offline"
              >
                <Headphones size={14} />
                Biblioteca de Áudio & Offline
              </button>
              <button
                id="export-pdf-report-btn"
                onClick={exportToPDF}
                className="flex items-center justify-center gap-2 bg-primary hover:bg-primary/95 text-primary-foreground text-xs font-700 px-4 py-2.5 rounded-xl transition-all shadow-md hover:shadow-lg active:scale-[0.98] cursor-pointer"
                title="Descarregar relatório de progresso e histórico em formato PDF"
              >
                <FileDown size={14} />
                Exportar Relatório PDF
              </button>
            </div>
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

        {/* Daily Study Streak Section */}
        <section id="daily-study-streak-section">
          <DailyStreakWidget />
        </section>

        {/* Knowledge Gap Analyzer Section */}
        <section id="knowledge-gap-section">
          <KnowledgeGapAnalyzer />
        </section>

        {/* Daily Study Tip Card */}
        <section className="bg-gradient-to-r from-primary/5 to-primary/10 border border-primary/20 rounded-2xl p-5 sm:p-6 shadow-card relative overflow-hidden">
          <div className="absolute right-0 top-0 -translate-y-4 translate-x-4 opacity-5 pointer-events-none">
            <Lightbulb size={180} />
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-primary text-primary-foreground flex items-center justify-center flex-shrink-0 shadow-sm">
                <Lightbulb size={20} className="text-accent fill-accent/15" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-800 text-foreground text-sm sm:text-base">Dica de Estudo do Dia</h3>
                  <span className="inline-flex items-center gap-1 bg-primary/10 text-primary text-[10px] font-800 px-2 py-0.5 rounded-full uppercase tracking-wider">
                    <Sparkles size={8} /> IA Preparação
                  </span>
                </div>
                {loadingTip ? (
                  <div className="space-y-2 py-1 max-w-xl">
                    <div className="h-3 bg-muted-foreground/10 rounded w-full animate-pulse" />
                    <div className="h-3 bg-muted-foreground/10 rounded w-5/6 animate-pulse" />
                  </div>
                ) : (
                  <p className="text-xs sm:text-sm text-foreground/90 font-500 leading-relaxed max-w-3xl animate-fade-in">
                    {studyTip}
                  </p>
                )}
              </div>
            </div>
            <button
              onClick={() => fetchStudyTip()}
              disabled={loadingTip}
              className="flex items-center justify-center gap-1.5 self-start sm:self-auto bg-card hover:bg-muted border border-border text-foreground text-xs font-700 px-3.5 py-2.5 rounded-xl transition-all shadow-sm active:scale-95 disabled:opacity-50 flex-shrink-0 cursor-pointer"
            >
              <RotateCcw size={13} className={loadingTip ? "animate-spin" : ""} />
              Outra Dica
            </button>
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
              <p className="text-2xl font-800 text-foreground">
                {Math.floor(4.533 + loggedHours)}h {Math.round(((4.533 + loggedHours) % 1) * 60)}min
              </p>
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
              <p className="text-2xl font-800 text-foreground">{stats.xpTotal + loggedXp}</p>
              <p className="text-xs text-muted-foreground font-500 leading-tight">Pontos de experiência (XP)</p>
            </div>
          </div>
        </section>

        {/* Study Roadmap Section */}
        <section id="study-roadmap-section">
          <StudyRoadmap activeContestId={selectedContestId} onContestSelect={setSelectedContestId} />
        </section>

        {/* Audio Library Section */}
        <section id="audio-library-section">
          <AudioLibrary />
        </section>

        {/* Study Goals Section */}
        <section className="bg-card border border-border rounded-2xl p-6 shadow-card space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
            <div>
              <div className="flex items-center gap-2">
                <Target className="text-primary w-5 h-5" />
                <h3 className="font-800 text-foreground text-lg sm:text-xl">Metas de Estudo & Objetivos</h3>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                Defina objetivos diários ou semanais e acompanhe o seu progresso rumo à aprovação.
              </p>
            </div>
            
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  handleResetLogs();
                }}
                className="flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-700 bg-muted text-muted-foreground hover:text-foreground transition-all cursor-pointer"
                title="Reiniciar progresso extra simulado"
              >
                <RotateCcw size={12} />
                <span className="hidden sm:inline">Reiniciar Progresso</span>
              </button>
              
              <button
                onClick={() => {
                  setLogType('hours');
                  setLogValue(1);
                  setShowLogSessionModal(true);
                }}
                className="flex items-center gap-1.5 bg-primary/10 hover:bg-primary/15 border border-primary/20 text-primary px-3.5 py-2 rounded-xl text-xs font-700 transition-all cursor-pointer"
              >
                <Plus size={13} />
                Registrar Estudo
              </button>

              <button
                onClick={() => {
                  setNewGoalTitle('');
                  setNewGoalType('chapters');
                  setNewGoalTarget(5);
                  setNewGoalPeriod('weekly');
                  setShowAddGoalModal(true);
                }}
                className="flex items-center gap-1.5 bg-primary text-primary-foreground hover:opacity-90 px-3.5 py-2 rounded-xl text-xs font-700 transition-all cursor-pointer"
              >
                <Plus size={13} />
                Nova Meta
              </button>
            </div>
          </div>

          {goals.length === 0 ? (
            <div className="text-center py-8 border border-dashed border-border rounded-xl">
              <p className="text-sm text-muted-foreground">Não tem metas de estudo ativas no momento.</p>
              <button
                onClick={() => setShowAddGoalModal(true)}
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-700 text-primary hover:opacity-80 transition-opacity"
              >
                <Plus size={13} /> Criar a sua primeira meta
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {goals.map((goal) => {
                const current = getGoalProgress(goal.type);
                const pct = Math.min(100, Math.round((current / goal.target) * 100));
                const isCompleted = current >= goal.target;

                let iconColorClass = "text-blue-500 bg-blue-100 dark:bg-blue-950/40 dark:text-blue-400";
                let icon = <Clock size={16} />;
                let unit = "h";
                
                if (goal.type === 'chapters') {
                  iconColorClass = "text-green-600 bg-green-100 dark:bg-green-950/40 dark:text-green-400";
                  icon = <BookOpen size={16} />;
                  unit = "cap.";
                } else if (goal.type === 'xp') {
                  iconColorClass = "text-amber-500 bg-amber-100 dark:bg-amber-950/40 dark:text-amber-400";
                  icon = <Zap size={16} />;
                  unit = "XP";
                }

                return (
                  <div
                    key={goal.id}
                    className={`border rounded-2xl p-4.5 bg-card flex flex-col justify-between transition-all duration-300 relative overflow-hidden group ${
                      isCompleted 
                        ? 'border-green-500/30 shadow-green-500/5 bg-green-500/[0.01]' 
                        : 'border-border hover:shadow-md'
                    }`}
                  >
                    {/* Upper decorative check for completion */}
                    {isCompleted && (
                      <div className="absolute right-0 top-0 bg-green-500 text-white text-[10px] font-800 px-2.5 py-1 rounded-bl-xl uppercase tracking-wider animate-fade-in flex items-center gap-0.5">
                        <Check size={10} className="stroke-[3]" /> Concluído
                      </div>
                    )}

                    <div className="space-y-3.5">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-2.5">
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${iconColorClass}`}>
                            {icon}
                          </div>
                          <div>
                            <span className={`text-[10px] font-800 uppercase tracking-wider px-2 py-0.5 rounded-full ${
                              goal.period === 'daily' 
                                ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-400' 
                                : 'bg-teal-100 text-teal-700 dark:bg-teal-950/40 dark:text-teal-400'
                            }`}>
                              {goal.period === 'daily' ? 'Diário' : 'Semanal'}
                            </span>
                            <h4 className="font-700 text-foreground text-sm mt-1">{goal.title}</h4>
                          </div>
                        </div>

                        {/* Delete button (only for custom ones or all) */}
                        <button
                          onClick={() => handleDeleteGoal(goal.id)}
                          className="text-muted-foreground hover:text-red-500 p-1 rounded-lg hover:bg-muted opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
                          title="Excluir meta"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>

                      {/* Values & Progress info */}
                      <div className="space-y-1.5">
                        <div className="flex items-baseline justify-between text-xs">
                          <span className="text-muted-foreground font-500">Progresso</span>
                          <span className="font-800 text-foreground text-right">
                            {goal.type === 'hours' ? current.toFixed(1) : current} / {goal.target} {unit}
                            <span className="text-muted-foreground font-500 text-[10px] ml-1">({pct}%)</span>
                          </span>
                        </div>
                        
                        <div className="h-2 bg-muted rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              isCompleted ? 'bg-green-500' : 'bg-primary'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Inline Steppers to adjust Target Value dynamically */}
                    <div className="mt-4 pt-3 border-t border-border/60 flex items-center justify-between text-xs text-muted-foreground">
                      <span>Meta: <strong>{goal.target} {unit}</strong></span>
                      <div className="flex items-center bg-muted/60 rounded-lg p-0.5 border border-border/40 gap-0.5">
                        <button
                          onClick={() => handleAdjustTarget(goal.id, -1)}
                          className="p-1 hover:bg-card text-foreground rounded-md transition-all active:scale-90 cursor-pointer"
                          title="Diminuir Meta"
                        >
                          <Minus size={10} />
                        </button>
                        <span className="px-1.5 font-700 text-[10px] text-foreground min-w-4 text-center">{goal.target}</span>
                        <button
                          onClick={() => handleAdjustTarget(goal.id, 1)}
                          className="p-1 hover:bg-card text-foreground rounded-md transition-all active:scale-90 cursor-pointer"
                          title="Aumentar Meta"
                        >
                          <Plus size={10} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Analytics Section */}
        <section className="bg-card border border-border rounded-2xl p-6 shadow-card space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-border">
            <div>
              <div className="flex items-center gap-2">
                <BarChart3 className="text-primary w-5 h-5" />
                <h3 className="font-800 text-foreground text-lg sm:text-xl">Análise de Rendimento & Progresso</h3>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                Acompanhe o seu desempenho detalhado por disciplina e a tendência de notas ao longo do tempo.
              </p>
            </div>

            {/* Main Tabs */}
            <div className="flex items-center bg-muted p-1 rounded-xl self-start md:self-auto flex-wrap gap-1">
              <button
                onClick={() => setChartTab('subject')}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-700 transition-all cursor-pointer ${
                  chartTab === 'subject'
                    ? 'bg-card text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <BookOpen size={14} />
                Por Disciplina
              </button>
              <button
                onClick={() => setChartTab('trends')}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-700 transition-all cursor-pointer ${
                  chartTab === 'trends'
                    ? 'bg-card text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <TrendingUp size={14} />
                Evolução Semanal
              </button>
              <button
                onClick={() => setChartTab('confidence')}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-700 transition-all cursor-pointer ${
                  chartTab === 'confidence'
                    ? 'bg-card text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <ShieldAlert size={14} />
                Nível de Confiança
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Chart Area */}
            <div className="lg:col-span-2 space-y-4">
              {chartTab === 'subject' ? (
                <>
                  {/* Metric Switcher */}
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-700 uppercase tracking-wider text-muted-foreground">
                      Escolha a Métrica:
                    </span>
                    <div className="flex bg-muted p-1 rounded-lg">
                      <button
                        onClick={() => setMetricTab('completion')}
                        className={`px-3 py-1 rounded-md text-xs font-600 transition-all ${
                          metricTab === 'completion'
                            ? 'bg-primary text-primary-foreground shadow-sm'
                            : 'text-muted-foreground hover:text-foreground'
                        }`}
                      >
                        Progresso (%)
                      </button>
                      <button
                        onClick={() => setMetricTab('averageScore')}
                        className={`px-3 py-1 rounded-md text-xs font-600 transition-all ${
                          metricTab === 'averageScore'
                            ? 'bg-primary text-primary-foreground shadow-sm'
                            : 'text-muted-foreground hover:text-foreground'
                        }`}
                      >
                        Nota Média (%)
                      </button>
                    </div>
                  </div>

                  {/* Bar Chart Container */}
                  <div className="h-72 w-full pt-4">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={subjectProgressList}
                        margin={{ top: 10, right: 10, left: -25, bottom: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridStrokeColor} />
                        <XAxis
                          dataKey="materia"
                          tick={{ fontSize: 10, fontWeight: 500, fill: tickFillColor }}
                          tickLine={false}
                          axisLine={false}
                        />
                        <YAxis
                          domain={[0, 100]}
                          tick={{ fontSize: 10, fontWeight: 500, fill: tickFillColor }}
                          tickLine={false}
                          axisLine={false}
                        />
                        <Tooltip content={<CustomTooltip />} cursor={{ fill: tooltipCursorColor }} />
                        <Bar
                          dataKey={metricTab === 'completion' ? 'concluido' : 'notaMedia'}
                          name={metricTab === 'completion' ? 'Progresso de Leitura' : 'Rendimento nos Quizzes'}
                          radius={[6, 6, 0, 0]}
                          barSize={32}
                        >
                          {subjectProgressList.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.cor} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </>
              ) : chartTab === 'trends' ? (
                <>
                  {/* Trends Header */}
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-700 uppercase tracking-wider text-muted-foreground">
                      Histórico de Notas nos Simulados
                    </span>
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-500">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: primaryChartColor }} />
                        <span>Média Semanal</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-500">
                        <span className="w-2.5 h-0.5 border-t border-dashed border-amber-500" />
                        <span>Meta de Aprovação (70%)</span>
                      </div>
                    </div>
                  </div>

                  {/* Area/Line Chart Container */}
                  <div className="h-72 w-full pt-4">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart
                        data={weeklyTrendList}
                        margin={{ top: 10, right: 10, left: -25, bottom: 0 }}
                      >
                        <defs>
                          <linearGradient id="colorRendimento" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={primaryChartColor} stopOpacity={0.2}/>
                            <stop offset="95%" stopColor={primaryChartColor} stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridStrokeColor} />
                        <XAxis
                          dataKey="semana"
                          tick={{ fontSize: 10, fontWeight: 500, fill: tickFillColor }}
                          tickLine={false}
                          axisLine={false}
                        />
                        <YAxis
                          domain={[40, 100]}
                          tick={{ fontSize: 10, fontWeight: 500, fill: tickFillColor }}
                          tickLine={false}
                          axisLine={false}
                        />
                        <Tooltip content={<CustomTooltip suffix="%" />} />
                        <Area
                          type="monotone"
                          dataKey="rendimento"
                          name="Média Obtida"
                          stroke={primaryChartColor}
                          strokeWidth={2.5}
                          fillOpacity={1}
                          fill="url(#colorRendimento)"
                        />
                        <Area
                          type="monotone"
                          dataKey="meta"
                          name="Meta Mínima"
                          stroke="#F59E0B"
                          strokeWidth={1.5}
                          strokeDasharray="4 4"
                          fill="none"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </>
              ) : (
                <>
                  {/* Confidence Distribution Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <span className="text-xs font-700 uppercase tracking-wider text-muted-foreground">
                      Distribuição por Nível de Confiança
                    </span>
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-500">
                        <span className="w-2.5 h-2.5 rounded-full bg-green-600" />
                        <span>Alta ({chapters.filter(c => c.confidence === 'Alto').length})</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-500">
                        <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                        <span>Média ({chapters.filter(c => c.confidence === 'Médio').length})</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-500">
                        <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
                        <span>Baixa ({chapters.filter(c => c.confidence === 'Baixo').length})</span>
                      </div>
                    </div>
                  </div>

                  {/* Bar Chart Container for Confidence levels */}
                  <div className="h-72 w-full pt-4">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={confidenceData}
                        margin={{ top: 10, right: 10, left: -25, bottom: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridStrokeColor} />
                        <XAxis
                          dataKey="name"
                          tick={{ fontSize: 10, fontWeight: 500, fill: tickFillColor }}
                          tickLine={false}
                          axisLine={false}
                        />
                        <YAxis
                          domain={[0, 'auto']}
                          allowDecimals={false}
                          tick={{ fontSize: 10, fontWeight: 500, fill: tickFillColor }}
                          tickLine={false}
                          axisLine={false}
                        />
                        <Tooltip content={<CustomTooltip suffix=" Tópico(s)" />} cursor={{ fill: tooltipCursorColor }} />
                        <Bar
                          dataKey="valor"
                          name="Número de Tópicos"
                          radius={[6, 6, 0, 0]}
                          barSize={50}
                        >
                          {confidenceData.map((entry, index) => (
                            <Cell key={`cell-conf-${index}`} fill={entry.cor} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </>
              )}
            </div>

            {/* Insights & Actions Sidebar */}
            <div className="bg-muted/40 rounded-xl p-4 flex flex-col justify-between space-y-4">
              <div className="space-y-4">
                <div className="flex items-center gap-1.5 text-amber-600">
                  <Sparkles size={14} className="fill-amber-500/20" />
                  <span className="text-xs font-700 uppercase tracking-wider">AI Insights & Recomendações</span>
                </div>

                <div className="space-y-3">
                  {/* Insight 1 */}
                  <div className="bg-card border border-border/60 rounded-xl p-3 shadow-sm flex items-start gap-2.5">
                    <div className="w-6 h-6 rounded-lg bg-green-50 text-green-600 flex items-center justify-center flex-shrink-0 text-xs font-700">
                      🏆
                    </div>
                    <div>
                      <h4 className="text-xs font-700 text-foreground">Maior Rendimento</h4>
                      <p className="text-xs text-muted-foreground mt-0.5 font-500">
                        O seu ponto forte é <strong className="text-foreground">Língua Portuguesa</strong> com <strong className="text-green-600">90% de progresso</strong> e média excelente de <strong className="text-green-600">88%</strong> nos testes.
                      </p>
                    </div>
                  </div>

                  {/* Insight 2 */}
                  <div className="bg-card border border-border/60 rounded-xl p-3 shadow-sm flex items-start gap-2.5">
                    <div className="w-6 h-6 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center flex-shrink-0 text-xs font-700">
                      ⚠️
                    </div>
                    <div>
                      <h4 className="text-xs font-700 text-foreground">Requer Atenção</h4>
                      <p className="text-xs text-muted-foreground mt-0.5 font-500">
                        <strong className="text-foreground">Raciocínio Lógico</strong> tem apenas <strong className="text-amber-600">30% concluído</strong> e média de <strong className="text-amber-600">55%</strong>. Foque nos exercícios de lógica hoje.
                      </p>
                    </div>
                  </div>

                  {/* Insight 3 */}
                  <div className="bg-card border border-border/60 rounded-xl p-3 shadow-sm flex items-start gap-2.5">
                    <div className="w-6 h-6 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0 text-xs font-700">
                      📈
                    </div>
                    <div>
                      <h4 className="text-xs font-700 text-foreground">Evolução Positiva</h4>
                      <p className="text-xs text-muted-foreground mt-0.5 font-500">
                        O seu rendimento médio semanal evoluiu de <strong className="text-foreground">58% para 75%</strong> (+17% de ganho real) nas últimas 5 semanas.
                      </p>
                    </div>
                  </div>
                </div>

                {/* State of Confidence Panel */}
                <div className="border-t border-border/60 pt-4 mt-4">
                  <div className="flex items-center gap-1.5 text-foreground mb-2.5">
                    <ShieldAlert size={14} className="text-primary" />
                    <span className="text-xs font-700 uppercase tracking-wider">Métricas de Confiança</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="bg-card border border-green-200/50 rounded-xl p-2.5 text-center shadow-sm">
                      <span className="text-[10px] font-700 text-green-600 block uppercase tracking-wide">Alta</span>
                      <span className="text-base font-800 text-green-700 mt-0.5 block">
                        {chapters.filter(c => c.confidence === 'Alto').length}
                      </span>
                    </div>
                    <div className="bg-card border border-amber-200/50 rounded-xl p-2.5 text-center shadow-sm">
                      <span className="text-[10px] font-700 text-amber-600 block uppercase tracking-wide">Média</span>
                      <span className="text-base font-800 text-amber-700 mt-0.5 block">
                        {chapters.filter(c => c.confidence === 'Médio').length}
                      </span>
                    </div>
                    <div className="bg-card border border-red-200/50 rounded-xl p-2.5 text-center shadow-sm">
                      <span className="text-[10px] font-700 text-red-500 block uppercase tracking-wide">Baixa</span>
                      <span className="text-base font-800 text-red-600 mt-0.5 block">
                        {chapters.filter(c => c.confidence === 'Baixo').length}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-border flex items-center gap-2">
                <Info size={12} className="text-muted-foreground flex-shrink-0" />
                <p className="text-[10px] text-muted-foreground leading-snug">
                  As estatísticas são actualizadas automaticamente após concluir qualquer questionário ou leitura no leitor inteligente.
                </p>
              </div>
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
              {chapters.map((chapter) => (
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
                    <div className="flex items-center gap-2 flex-wrap">
                      <p
                        className={`text-sm font-600 truncate ${
                          chapter.concluido
                            ? 'text-muted-foreground line-through'
                            : chapter.atual
                            ? 'text-primary font-700' : 'text-foreground'
                        }`}
                      >
                        {chapter.titulo}
                      </p>
                      {chapter.confidence && (
                        <span className={`inline-flex items-center gap-1 text-[9px] font-800 px-1.5 py-0.5 rounded-md uppercase tracking-wider ${
                          chapter.confidence === 'Alto' ? 'bg-green-100 text-green-700' :
                          chapter.confidence === 'Médio' ? 'bg-amber-100 text-amber-700' :
                          'bg-red-100 text-red-700'
                        }`}>
                          <span className={`w-1 h-1 rounded-full ${
                            chapter.confidence === 'Alto' ? 'bg-green-500' :
                            chapter.confidence === 'Médio' ? 'bg-amber-500' :
                            'bg-red-500'
                          }`} />
                          {chapter.confidence}
                        </span>
                      )}
                    </div>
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

                  {/* Confidence controls */}
                  <div className="flex items-center gap-1 bg-muted/65 p-0.5 rounded-lg border border-border/50 flex-shrink-0">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleUpdateConfidence(chapter.id, 'Baixo');
                      }}
                      className={`w-6 h-6 rounded-md text-[9px] font-800 transition-all cursor-pointer ${
                        chapter.confidence === 'Baixo'
                          ? 'bg-red-500 text-white shadow-sm font-900 scale-105'
                          : 'text-muted-foreground hover:bg-muted-foreground/15 hover:text-foreground'
                      }`}
                      title="Confiança Baixa (Requer muito estudo)"
                    >
                      B
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleUpdateConfidence(chapter.id, 'Médio');
                      }}
                      className={`w-6 h-6 rounded-md text-[9px] font-800 transition-all cursor-pointer ${
                        chapter.confidence === 'Médio'
                          ? 'bg-amber-500 text-white shadow-sm font-900 scale-105'
                          : 'text-muted-foreground hover:bg-muted-foreground/15 hover:text-foreground'
                      }`}
                      title="Confiança Média"
                    >
                      M
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleUpdateConfidence(chapter.id, 'Alto');
                      }}
                      className={`w-6 h-6 rounded-md text-[9px] font-800 transition-all cursor-pointer ${
                        chapter.confidence === 'Alto'
                          ? 'bg-green-600 text-white shadow-sm font-900 scale-105'
                          : 'text-muted-foreground hover:bg-muted-foreground/15 hover:text-foreground'
                      }`}
                      title="Confiança Alta (Matéria dominada)"
                    >
                      A
                    </button>
                  </div>

                  {/* Badge */}
                  {chapter.atual && (
                    <span className="flex-shrink-0 text-xs font-700 text-primary bg-primary/10 rounded-full px-2 py-0.5 hidden sm:inline">
                      A ler
                    </span>
                  )}
                  {chapter.concluido && (
                    <span className="flex-shrink-0 text-xs font-600 text-green-600 hidden sm:inline">✓</span>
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
              {recentQuizScores.map((score) => {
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

        {/* Leaderboard Section */}
        <section id="leaderboard-section">
          <Leaderboard
            userStreak={stats.diasConsecutivos}
            userQuizAverage={stats.mediaQuiz}
            userXp={stats.xpTotal}
          />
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

        {/* Modal: Adicionar Nova Meta */}
        {showAddGoalModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowAddGoalModal(false)} />
            <div className="bg-card border border-border rounded-2xl max-w-md w-full p-6 shadow-2xl relative z-10 animate-in fade-in-50 zoom-in-95 duration-200 text-foreground">
              <button
                onClick={() => setShowAddGoalModal(false)}
                className="absolute right-4 top-4 text-muted-foreground hover:text-foreground p-1 rounded-lg hover:bg-muted transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>
              
              <h3 className="font-800 text-lg text-foreground mb-1">Criar Nova Meta de Estudo</h3>
              <p className="text-xs text-muted-foreground mb-4">Adicione uma meta personalizada para motivar a sua rotina de estudos.</p>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-700 uppercase tracking-wider text-muted-foreground mb-1.5">Título da Meta</label>
                  <input
                    type="text"
                    placeholder="Ex: Estudo da Lei Constitucional"
                    value={newGoalTitle}
                    onChange={(e) => setNewGoalTitle(e.target.value)}
                    className="w-full bg-muted/50 border border-border rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 text-foreground"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-700 uppercase tracking-wider text-muted-foreground mb-1.5">Métrica / Tipo</label>
                    <select
                      value={newGoalType}
                      onChange={(e) => {
                        const t = e.target.value as 'chapters' | 'hours' | 'xp';
                        setNewGoalType(t);
                        if (t === 'chapters') setNewGoalTarget(5);
                        if (t === 'hours') setNewGoalTarget(8);
                        if (t === 'xp') setNewGoalTarget(1000);
                      }}
                      className="w-full bg-muted/50 border border-border rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 text-foreground"
                    >
                      <option value="chapters">Capítulos lidos</option>
                      <option value="hours">Tempo (Horas)</option>
                      <option value="xp">Pontos (XP)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-700 uppercase tracking-wider text-muted-foreground mb-1.5">Período</label>
                    <select
                      value={newGoalPeriod}
                      onChange={(e) => setNewGoalPeriod(e.target.value as 'daily' | 'weekly')}
                      className="w-full bg-muted/50 border border-border rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 text-foreground"
                    >
                      <option value="daily">Diário</option>
                      <option value="weekly">Semanal</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-700 uppercase tracking-wider text-muted-foreground mb-1.5">Objetivo (Alvo)</label>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setNewGoalTarget(prev => Math.max(1, prev - 1))}
                      className="w-10 h-10 bg-muted/80 hover:bg-muted border border-border text-foreground rounded-xl flex items-center justify-center font-700 active:scale-95 transition-all cursor-pointer"
                    >
                      <Minus size={14} />
                    </button>
                    <input
                      type="number"
                      min="1"
                      value={newGoalTarget}
                      onChange={(e) => setNewGoalTarget(Math.max(1, parseInt(e.target.value, 10) || 1))}
                      className="flex-1 text-center bg-muted/50 border border-border rounded-xl h-10 text-sm font-800 text-foreground"
                    />
                    <button
                      onClick={() => setNewGoalTarget(prev => prev + 1)}
                      className="w-10 h-10 bg-muted/80 hover:bg-muted border border-border text-foreground rounded-xl flex items-center justify-center font-700 active:scale-95 transition-all cursor-pointer"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>

                <div className="pt-2 flex gap-2">
                  <button
                    onClick={() => setShowAddGoalModal(false)}
                    className="flex-1 bg-muted hover:bg-muted/80 border border-border text-foreground font-700 py-3 rounded-xl text-sm transition-colors cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={() => {
                      handleAddGoal(newGoalTitle, newGoalType, newGoalTarget, newGoalPeriod);
                      setShowAddGoalModal(false);
                    }}
                    className="flex-1 bg-primary text-primary-foreground hover:opacity-90 font-700 py-3 rounded-xl text-sm transition-opacity cursor-pointer"
                  >
                    Salvar Meta
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Modal: Registrar Estudo */}
        {showLogSessionModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowLogSessionModal(false)} />
            <div className="bg-card border border-border rounded-2xl max-w-md w-full p-6 shadow-2xl relative z-10 animate-in fade-in-50 zoom-in-95 duration-200 text-foreground">
              <button
                onClick={() => setShowLogSessionModal(false)}
                className="absolute right-4 top-4 text-muted-foreground hover:text-foreground p-1 rounded-lg hover:bg-muted transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>
              
              <h3 className="font-800 text-lg text-foreground mb-1">Registrar Sessão de Estudo</h3>
              <p className="text-xs text-muted-foreground mb-4">Adicione horas, capítulos ou XP ao seu progresso de hoje.</p>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-700 uppercase tracking-wider text-muted-foreground mb-2">O que deseja registrar?</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { key: 'hours', label: 'Horas', icon: <Clock size={14} /> },
                      { key: 'chapters', label: 'Capítulos', icon: <BookOpen size={14} /> },
                      { key: 'xp', label: 'Pontos XP', icon: <Zap size={14} /> }
                    ].map((item) => (
                      <button
                        key={item.key}
                        onClick={() => {
                          setLogType(item.key as 'hours' | 'chapters' | 'xp');
                          setLogValue(item.key === 'xp' ? 150 : 1);
                        }}
                        className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border transition-all text-xs font-700 cursor-pointer ${
                          logType === item.key
                            ? 'bg-primary/10 border-primary text-primary'
                            : 'border-border hover:bg-muted'
                        }`}
                      >
                        {item.icon}
                        <span>{item.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-700 uppercase tracking-wider text-muted-foreground mb-1.5">
                    Quantidade ({logType === 'hours' ? 'Horas' : logType === 'chapters' ? 'Capítulos' : 'XP'})
                  </label>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setLogValue(prev => Math.max(logType === 'xp' ? 50 : 0.5, prev - (logType === 'xp' ? 50 : 0.5)))}
                      className="w-10 h-10 bg-muted/80 hover:bg-muted border border-border text-foreground rounded-xl flex items-center justify-center font-700 active:scale-95 transition-all cursor-pointer"
                    >
                      <Minus size={14} />
                    </button>
                    <input
                      type="number"
                      step={logType === 'hours' ? '0.5' : '1'}
                      min={logType === 'xp' ? '10' : '0.1'}
                      value={logValue}
                      onChange={(e) => setLogValue(Math.max(logType === 'xp' ? 10 : 0.1, parseFloat(e.target.value) || 0.1))}
                      className="flex-1 text-center bg-muted/50 border border-border rounded-xl h-10 text-sm font-800 text-foreground"
                    />
                    <button
                      onClick={() => setLogValue(prev => prev + (logType === 'xp' ? 50 : 0.5))}
                      className="w-10 h-10 bg-muted/80 hover:bg-muted border border-border text-foreground rounded-xl flex items-center justify-center font-700 active:scale-95 transition-all cursor-pointer"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>

                <div className="pt-2 flex gap-2">
                  <button
                    onClick={() => setShowLogSessionModal(false)}
                    className="flex-1 bg-muted hover:bg-muted/80 border border-border text-foreground font-700 py-3 rounded-xl text-sm transition-colors cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={() => {
                      handleLogSession(logType, logValue);
                      setShowLogSessionModal(false);
                    }}
                    className="flex-1 bg-primary text-primary-foreground hover:opacity-90 font-700 py-3 rounded-xl text-sm transition-opacity cursor-pointer"
                  >
                    Confirmar Registro
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
