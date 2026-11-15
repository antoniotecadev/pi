export type ExamSubject = { id: string; materia: string; total: number };
export type ExamTimingOption = 'auto' | 30 | 45 | 60 | 90;
export type Option = { id: string; texto: string };

export type OfficialQuestion = {
  id: string;
  pergunta: string;
  opcoes: Option[];
  materia: string;
  dificuldade: 'facil' | 'media' | 'dificil';
  segundos: number;
};

export type TrainingQuestion = {
  id: string;
  pergunta: string;
  opcoes: Option[];
  materia: string;
  dificuldade: 'facil' | 'media' | 'dificil';
  correta: string;
  explicacao: string;
  referencia: string;
};

export type AnswerRecord = { opcao: string | null; tempo: number };

export type ExamReport = {
  score: number;
  total: number;
  pct: number;
  targetPct: number;
  atingiuMeta: boolean;
  duracaoSeg: number;
  timeouts: number;
  exits: number;
  porMateria: { materiaId: string; materia: string; certas: number; total: number; pct: number }[];
  perguntas: {
    id: string;
    pergunta: string;
    materia: string;
    dificuldade: string;
    opcoes: Option[];
    escolhida: string | null;
    correta: string;
    acertou: boolean;
    tempo: number;
    limite: number;
    explicacao: string | null;
    referencia: string | null;
  }[];
  explicacoesBloqueadas: boolean;
  guardado: boolean;
  /** Plano gratuito: enunciados de perguntas difíceis por desbloquear. */
  teasers?: { pergunta: string; materia: string }[];
  /** Estatísticas reais (null = amostra insuficiente; nada é mostrado). */
  stats?: { windowDays: number; attempts: number | null; premiumAvgPct: number | null; premiumSample: number; diagnosticAvgPct: number | null };
};

export const DIFFICULTY_LABEL: Record<string, string> = {
  facil: 'Fácil',
  media: 'Média',
  dificil: 'Difícil',
};

export const LETTERS = ['A', 'B', 'C', 'D', 'E'];
