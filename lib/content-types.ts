export interface SubjectProgressData {
  materia: string;
  concluido: number;
  notaMedia: number;
  cor: string;
}

export interface ReaderChapterContent {
  id: string;
  numero: number;
  titulo: string;
  conteudo: string;
  duracao: string;
  /** Presente quando o plano gratuito recebe só o início do capítulo. */
  preview?: { lockedSections: string[]; totalSections: number };
}

export type QuestionDifficulty = 'facil' | 'media' | 'dificil';

export interface QuizQuestion {
  id: string;
  pergunta: string;
  opcoes: { id: string; texto: string }[];
  correta: string;
  explicacao: string;
  trecho: string;
  /** Fonte legal/histórica da resposta (ex: "CRA, art. 105.º"). */
  referencia?: string;
  /** Usada pelo motor de exame para o tempo por pergunta. */
  dificuldade?: QuestionDifficulty;
  /** Módulo/matéria de origem, para o relatório de desempenho por matéria. */
  modulo?: string;
}

export interface WeeklyTrendData {
  semana: string;
  rendimento: number;
  meta: number;
}

export interface QuizScore {
  id: string;
  capitulo: string;
  score: number;
  total: number;
  data: string;
  passed: boolean;
}

export interface ChapterProgress {
  id: string;
  numero: number;
  titulo: string;
  concluido: boolean;
  atual?: boolean;
  progresso?: number;
  confidence?: 'Baixo' | 'Médio' | 'Alto';
}

export interface KnowledgeGap {
  id: string;
  subject: string;
  topicName: string;
  accuracy: number;
  totalQuestions: number;
  correctAnswers: number;
  errorReason: string;
  recommendedAction: string;
  riskLevel: 'critical' | 'warning' | 'mastered';
  trend: 'improving' | 'declining' | 'stable';
  lastTested: string;
  priority: boolean;
  drillQuestions?: {
    id: string;
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }[];
}

export interface ContestStats {
  diasConsecutivos: number;
  tempoEstudado: string;
  capitulosconcluidos: number;
  totalCapitulos: number;
  mediaQuiz: number;
  xpTotal: number;
}

export interface ActiveContestInfo {
  id: string;
  sigla: string;
  nome: string;
  area: string;
  color: string;
  bgLight: string;
  borderColor: string;
  textColor: string;
  icon: string;
  dataExame: string;
  diasRestantes: number;
}

export interface ContestMaterialData {
  activeContest: ActiveContestInfo;
  chapters: ChapterProgress[];
  subjectProgress: SubjectProgressData[];
  recentQuizzes: QuizScore[];
  weeklyTrend: WeeklyTrendData[];
  stats: ContestStats;
}

export interface SubCareerChapter {
  id: string;
  numero: number;
  titulo: string;
  conteudo: string;
  duracao: string;
}

export interface SubCareerQuizQuestion {
  id: string;
  pergunta: string;
  opcoes: { id: string; texto: string }[];
  correta: string;
  explicacao: string;
}

export interface SubCareerKnowledgeGap {
  id: string;
  subject: string;
  topicName: string;
  accuracy: number;
  totalQuestions: number;
  correctAnswers: number;
  errorReason: string;
  recommendedAction: string;
  riskLevel: 'critical' | 'warning' | 'mastered';
  trend: 'improving' | 'declining' | 'stable';
  lastTested: string;
  priority: boolean;
  drillQuestions: {
    id: string;
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }[];
}

export interface SubCareerData {
  chapters: SubCareerChapter[];
  quizzes: SubCareerQuizQuestion[];
  knowledgeGaps: SubCareerKnowledgeGap[];
}

export interface SubCareerChapterMeta {
  id: string;
  numero: number;
  titulo: string;
  duracao: string;
}

export interface SubCareerMeta {
  key: string;
  chapters: SubCareerChapterMeta[];
}

export interface ContestMeta {
  contestId: string;
  activeContest: ActiveContestInfo;
  chapters: ChapterProgress[];
  subCareers: SubCareerMeta[];
}