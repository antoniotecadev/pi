import { Concurso } from '@/interface/Concurso';
import {
  getSubCareerData,
  getSubCareerChapters,
  getSubCareerQuizzes,
  getSubCareerKnowledgeGaps,
  listAllSubCareers,
  getSubCareersByMinistry,
  SubCareerChapter,
  SubCareerQuizQuestion,
  SubCareerKnowledgeGap,
} from './sub-career-content';

// ──────────────────────────────────────────────────────────────
// 1. INTERFACES/TYPES
// ──────────────────────────────────────────────────────────────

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
}

export interface QuizQuestion {
  id: string;
  pergunta: string;
  opcoes: { id: string; texto: string }[];
  correta: string;
  explicacao: string;
  trecho: string;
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

// ──────────────────────────────────────────────────────────────
// 2. HELPER: Data de exame → dias restantes
// ──────────────────────────────────────────────────────────────

function diasAteData(dataStr: string): number {
  const hoje = new Date();
  const dataExame = new Date(dataStr);
  const diff = dataExame.getTime() - hoje.getTime();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

// ──────────────────────────────────────────────────────────────
// 3. DADOS REAIS: MININT (Ministério do Interior)
// ──────────────────────────────────────────────────────────────

const minintChapters: ChapterProgress[] = [
  { id: 'minint-cap-01', numero: 1, titulo: 'Constituição da República — Título III (Direitos e Garantias)', concluido: true, confidence: 'Alto' },
  { id: 'minint-cap-02', numero: 2, titulo: 'Lei Orgânica da Polícia Nacional (PNA)', concluido: true, confidence: 'Alto' },
  { id: 'minint-cap-03', numero: 3, titulo: 'Regulamento Disciplinar das Forças de Segurança', concluido: true, confidence: 'Médio' },
  { id: 'minint-cap-04', numero: 4, titulo: 'Lei da Probidade Pública (Lei n.º 3/10)', concluido: false, atual: true, progresso: 42, confidence: 'Baixo' },
  { id: 'minint-cap-05', numero: 5, titulo: 'Código Penal — Crimes contra a Administração Pública', concluido: false, confidence: 'Baixo' },
  { id: 'minint-cap-06', numero: 6, titulo: 'Lei de Migração e Estrangeiros (SME)', concluido: false },
  { id: 'minint-cap-07', numero: 7, titulo: 'Protecção Civil e Bombeiros (SPCB)', concluido: false },
  { id: 'minint-cap-08', numero: 8, titulo: 'Raciocínio Lógico e Cultura Geral', concluido: false },
];

const minintSubjectProgress: SubjectProgressData[] = [
  { materia: 'Direito Constitucional', concluido: 92, notaMedia: 85, cor: '#1B3A6B' },
  { materia: 'Legislação Orgânica PNA', concluido: 78, notaMedia: 80, cor: '#B91C1C' },
  { materia: 'Direito Disciplinar', concluido: 65, notaMedia: 72, cor: '#6D28D9' },
  { materia: 'Probidade Pública', concluido: 42, notaMedia: 60, cor: '#15803D' },
  { materia: 'Raciocínio Lógico', concluido: 35, notaMedia: 55, cor: '#0E7490' },
  { materia: 'Cultura Geral', concluido: 50, notaMedia: 78, cor: '#B45309' },
];

const minintQuizzes: QuizScore[] = [
  { id: 'minint-q-01', capitulo: 'Cap. 3 — Regulamento Disciplinar das Forças de Segurança', score: 4, total: 4, data: 'Hoje', passed: true },
  { id: 'minint-q-02', capitulo: 'Cap. 2 — Lei Orgânica da Polícia Nacional (PNA)', score: 3, total: 4, data: 'Ontem', passed: true },
  { id: 'minint-q-03', capitulo: 'Cap. 1 — Constituição da República (Direitos e Garantias)', score: 2, total: 4, data: 'Há 2 dias', passed: false },
];

const minintWeeklyTrend: WeeklyTrendData[] = [
  { semana: 'Semana 1', rendimento: 55, meta: 70 },
  { semana: 'Semana 2', rendimento: 62, meta: 70 },
  { semana: 'Semana 3', rendimento: 70, meta: 70 },
  { semana: 'Semana 4', rendimento: 68, meta: 70 },
  { semana: 'Semana 5', rendimento: 74, meta: 70 },
];

const minintStats: ContestStats = {
  diasConsecutivos: 5,
  tempoEstudado: '4h 32min',
  capitulosconcluidos: 3,
  totalCapitulos: 8,
  mediaQuiz: 75,
  xpTotal: 1240,
};

// ──────────────────────────────────────────────────────────────
// 8. KNOWLEDGE GAPS POR CONCURSO
// ──────────────────────────────────────────────────────────────

export const minintKnowledgeGaps: KnowledgeGap[] = [
  {
    id: 'minint-gap-01',
    subject: 'Direito Constitucional',
    topicName: 'Direitos e Garantias Fundamentais (Título III da CRA)',
    accuracy: 38,
    totalQuestions: 26,
    correctAnswers: 10,
    errorReason: 'Confusão entre direitos de 1ª, 2ª e 3ª geração e os remédios constitucionais correspondentes (Habeas Corpus vs Habeas Data vs Mandado de Segurança).',
    recommendedAction: 'Revisar a tabela comparativa de remédios constitucionais (Art. 57 a Art. 62 da CRA) e praticar 20 questões de identificação dos direitos de cada geração.',
    riskLevel: 'critical',
    trend: 'declining',
    lastTested: 'Há 2 dias',
    priority: true,
    drillQuestions: [
      {
        id: 'minint-drill-01',
        question: 'Qual dos seguintes remédios constitucionais é utilizado para garantir o direito de acesso a informações pessoais constantes de registos públicos?',
        options: [
          'Habeas Corpus',
          'Mandado de Segurança',
          'Habeas Data',
          'Mandado de Injunção'
        ],
        correctIndex: 2,
        explanation: 'O Habeas Data (Art. 61 da CRA) garante o direito de acesso a informações pessoais constantes de registos ou bancos de dados públicos.'
      },
      {
        id: 'minint-drill-02',
        question: 'Assinale a alternativa que apresenta um direito fundamental de 2ª geração (direitos sociais):',
        options: [
          'Direito à vida e à liberdade de expressão',
          'Direito à educação, saúde e trabalho',
          'Direito ao meio ambiente equilibrado',
          'Direito à autodeterminação dos povos'
        ],
        correctIndex: 1,
        explanation: 'Os direitos de 2ª geração são os direitos sociais, económicos e culturais, como educação, saúde e trabalho (Art. 21 e seguintes da CRA).'
      }
    ]
  },
  {
    id: 'minint-gap-02',
    subject: 'Legislação Orgânica PNA',
    topicName: 'Estrutura e Órgãos de Comando da Polícia Nacional',
    accuracy: 52,
    totalQuestions: 20,
    correctAnswers: 10,
    errorReason: 'Dificuldade em distinguir as atribuições das direções centrais e dos comandos provinciais da PNA.',
    recommendedAction: 'Elaborar organograma funcional da PNA com as atribuições de cada unidade orgânica central e local.',
    riskLevel: 'critical',
    trend: 'declining',
    lastTested: 'Há 5 dias',
    priority: true,
    drillQuestions: [
      {
        id: 'minint-drill-03',
        question: 'O órgão superior de direção da Polícia Nacional de Angola é:',
        options: [
          'O Comando-Geral da PNA',
          'O Ministério do Interior',
          'A Direção Nacional de Investigação Criminal',
          'O Conselho Superior da PNA'
        ],
        correctIndex: 0,
        explanation: 'O Comando-Geral da PNA é o órgão superior de direção, comando e chefia da instituição policial.'
      }
    ]
  },
  {
    id: 'minint-gap-03',
    subject: 'Direito Disciplinar',
    topicName: 'Regime Disciplinar e Prazos Prescricionais',
    accuracy: 65,
    totalQuestions: 24,
    correctAnswers: 16,
    errorReason: 'Confusão nos prazos prescricionais de faltas leves (1 ano), graves (3 anos) e gravíssimas (5 anos).',
    recommendedAction: 'Criar mapa mental com prazos e gradiente de sanções disciplinares.',
    riskLevel: 'warning',
    trend: 'stable',
    lastTested: 'Há 3 dias',
    priority: false
  },
  {
    id: 'minint-gap-04',
    subject: 'Raciocínio Lógico',
    topicName: 'Lógica Dedutiva e Tabelas-Verdade',
    accuracy: 42,
    totalQuestions: 18,
    correctAnswers: 8,
    errorReason: 'Erros frequentes na negação de proposições condicionais e bicondicionais.',
    recommendedAction: 'Praticar 15 exercícios de equivalências lógicas, com foco na negação da condicional (P ∧ ~Q).',
    riskLevel: 'critical',
    trend: 'declining',
    lastTested: 'Ontem',
    priority: true,
    drillQuestions: [
      {
        id: 'minint-drill-04',
        question: 'A negação lógica da proposição "Se o candidato estudar, então passará no concurso" é:',
        options: [
          'Se o candidato não estudar, não passará no concurso',
          'O candidato estuda e não passa no concurso',
          'O candidato não estuda ou passa no concurso',
          'Se o candidato passar no concurso, então estudou'
        ],
        correctIndex: 1,
        explanation: 'A negação da condicional "P → Q" é sempre "P ∧ ~Q" (mantém a primeira e nega a segunda).'
      }
    ]
  }
];

export const medKnowledgeGaps: KnowledgeGap[] = [
  {
    id: 'med-gap-01',
    subject: 'Didática e Psicopedagogia',
    topicName: 'Taxonomia de Bloom e Avaliação Formativa',
    accuracy: 40,
    totalQuestions: 15,
    correctAnswers: 6,
    errorReason: 'Dificuldade em associar cada nível da Taxonomia de Bloom aos verbos operacionais corretos e aos instrumentos de avaliação adequados.',
    recommendedAction: 'Elaborar tabela com os 6 níveis da Taxonomia de Bloom e 3 verbos operacionais para cada nível, associando a tipos de avaliação.',
    riskLevel: 'critical',
    trend: 'declining',
    lastTested: 'Há 3 dias',
    priority: true,
    drillQuestions: [
      {
        id: 'med-drill-01',
        question: 'O verbo operacional "comparar" corresponde a qual nível da Taxonomia de Bloom?',
        options: [
          'Conhecimento (nível 1)',
          'Compreensão (nível 2)',
          'Análise (nível 4)',
          'Síntese (nível 5)'
        ],
        correctIndex: 2,
        explanation: 'O verbo "comparar" está associado ao nível de Análise (nível 4), que envolve a capacidade de decompor informações em partes e estabelecer relações.'
      },
      {
        id: 'med-drill-02',
        question: 'Qual instrumento avaliativo é mais adequado para avaliar o nível de "Síntese" segundo a Taxonomia de Bloom?',
        options: [
          'Teste objetivo de múltipla escolha',
          'Redação ou projeto de pesquisa',
          'Prova oral de arguição',
          'Exercício de verdadeiro ou falso'
        ],
        correctIndex: 1,
        explanation: 'O nível de Síntese exige que o aluno crie ou combine elementos para formar um todo coerente, sendo a redação ou projeto o instrumento mais adequado.'
      }
    ]
  },
  {
    id: 'med-gap-02',
    subject: 'Língua Portuguesa',
    topicName: 'Concordância Verbal e Nominal',
    accuracy: 55,
    totalQuestions: 20,
    correctAnswers: 11,
    errorReason: 'Imprecisão na concordância com sujeito composto anteposto e posposto ao verbo, e casos de silepse.',
    recommendedAction: 'Resolver 20 exercícios graduados de concordância, começando por sujeito simples, depois composto, e finalmente casos de silepse.',
    riskLevel: 'warning',
    trend: 'stable',
    lastTested: 'Ontem',
    priority: false
  },
  {
    id: 'med-gap-03',
    subject: 'Lei de Bases da Educação',
    topicName: 'Subsistemas de Ensino (Lei 17/16)',
    accuracy: 72,
    totalQuestions: 25,
    correctAnswers: 18,
    errorReason: 'Leve confusão nos anos de duração de cada subsistema e nos objetivos específicos de cada ciclo.',
    recommendedAction: 'Manter revisão quinzenal do quadro dos subsistemas de ensino com a duração de cada um.',
    riskLevel: 'mastered',
    trend: 'improving',
    lastTested: 'Há 5 dias',
    priority: false
  }
];

export const minsaKnowledgeGaps: KnowledgeGap[] = [
  {
    id: 'minsa-gap-01',
    subject: 'Epidemiologia e Saúde Pública',
    topicName: 'Malária em Angola — Protocolos de Diagnóstico e Tratamento',
    accuracy: 32,
    totalQuestions: 22,
    correctAnswers: 7,
    errorReason: 'Confusão entre os esquemas terapêuticos de 1ª e 2ª linha para malária não complicada e grave, especialmente a dosagem por faixa etária.',
    recommendedAction: 'Elaborar tabela de doseamento por peso e idade dos antimaláricos (ACT e Artesunato IV) conforme Diretrizes Nacionais de 2023.',
    riskLevel: 'critical',
    trend: 'declining',
    lastTested: 'Ontem',
    priority: true,
    drillQuestions: [
      {
        id: 'minsa-drill-01',
        question: 'Qual é o fármaco de 1ª linha para o tratamento da malária não complicada em Angola?',
        options: [
          'Cloroquina',
          'Sulfadoxina-Pirimetamina',
          'Artemeter-Lumefantrina (ACT)',
          'Quinino Endovenoso'
        ],
        correctIndex: 2,
        explanation: 'A Artemeter-Lumefantrina (ACT) é o tratamento de 1ª linha para malária não complicada em Angola, conforme as Diretrizes Nacionais de 2023.'
      },
      {
        id: 'minsa-drill-02',
        question: 'No tratamento da malária grave, o fármaco de eleição por via endovenosa é:',
        options: [
          'Artemeter-Lumefantrina oral',
          'Artesunato IV',
          'Cloroquina IM',
          'Primaquina oral'
        ],
        correctIndex: 1,
        explanation: 'O Artesunato IV é o fármaco de eleição para o tratamento da malária grave, devendo ser administrado por via endovenosa em ambiente hospitalar.'
      }
    ]
  },
  {
    id: 'minsa-gap-02',
    subject: 'Biossegurança e Controlo de Infeções',
    topicName: 'Precauções Básicas e Isolamento Hospitalar',
    accuracy: 48,
    totalQuestions: 16,
    correctAnswers: 8,
    errorReason: 'Dificuldade em diferenciar os tipos de isolamento (de contacto, de gotículas e por aerossóis) e os respetivos equipamentos de proteção individual.',
    recommendedAction: 'Criar quadro-resumo dos 3 tipos de isolamento com exemplos de doenças e EPI necessários para cada um.',
    riskLevel: 'critical',
    trend: 'declining',
    lastTested: 'Há 4 dias',
    priority: true,
    drillQuestions: [
      {
        id: 'minsa-drill-03',
        question: 'Uma máscara N95 é obrigatória para qual tipo de isolamento?',
        options: [
          'Isolamento de contacto',
          'Isolamento de gotículas',
          'Isolamento por aerossóis',
          'Isolamento protetor reverso'
        ],
        correctIndex: 2,
        explanation: 'A máscara N95 (ou respirador equivalente) é obrigatória para o isolamento por aerossóis, que previne a transmissão de partículas <5 microns.'
      }
    ]
  },
  {
    id: 'minsa-gap-03',
    subject: 'Ética e Deontologia Médica',
    topicName: 'Sigilo Médico e Consentimento Informado',
    accuracy: 70,
    totalQuestions: 18,
    correctAnswers: 13,
    errorReason: 'Insegurança sobre as exceções ao sigilo médico (dever legal de denúncia, notificação obrigatória de doenças).',
    recommendedAction: 'Revisar o Código de Ética da Ordem dos Médicos de Angola e a Lei de Exercício da Medicina.',
    riskLevel: 'mastered',
    trend: 'improving',
    lastTested: 'Há 6 dias',
    priority: false
  },
  {
    id: 'minsa-gap-04',
    subject: 'Suporte Básico de Vida',
    topicName: 'SBV no Adulto — Cadeia de Sobrevivência',
    accuracy: 40,
    totalQuestions: 12,
    correctAnswers: 5,
    errorReason: 'Sequência incorreta da cadeia de sobrevivência e confusão na relação compressão:ventilação (30:2).',
    recommendedAction: 'Praticar o algoritmo de SBV em manequim e rever o protocolo da AHA/ERC de 2024 para reanimação em contexto extra-hospitalar.',
    riskLevel: 'critical',
    trend: 'declining',
    lastTested: 'Ontem',
    priority: true
  }
];

// ──────────────────────────────────────────────────────────────

function buildMinintData(): ContestMaterialData {
  return {
    activeContest: {
      id: 'minint',
      sigla: 'MININT',
      nome: 'Ministério do Interior',
      area: 'Polícia Nacional de Angola (PNA)',
      color: '#B91C1C',
      bgLight: '#FEF2F2',
      borderColor: '#FECACA',
      textColor: '#7F1D1D',
      icon: 'ShieldCheck',
      dataExame: '15 de Setembro de 2026',
      diasRestantes: diasAteData('2026-09-15'),
    },
    chapters: minintChapters,
    subjectProgress: minintSubjectProgress,
    recentQuizzes: minintQuizzes,
    weeklyTrend: minintWeeklyTrend,
    stats: minintStats,
  };
}

// ──────────────────────────────────────────────────────────────
// 4. DADOS REAIS: MED (Ministério da Educação)
// ──────────────────────────────────────────────────────────────

const medChapters: ChapterProgress[] = [
  { id: 'med-cap-01', numero: 1, titulo: 'Lei de Bases do Sistema de Educação (Lei 17/16)', concluido: true, confidence: 'Alto' },
  { id: 'med-cap-02', numero: 2, titulo: 'Didática Geral e Planificação de Aulas', concluido: true, confidence: 'Alto' },
  { id: 'med-cap-03', numero: 3, titulo: 'Psicopedagogia e Avaliação Formativa', concluido: true, confidence: 'Médio' },
  { id: 'med-cap-04', numero: 4, titulo: 'Língua Portuguesa — Sintaxe e Gramática', concluido: false, atual: true, progresso: 35, confidence: 'Baixo' },
  { id: 'med-cap-05', numero: 5, titulo: 'Matemática — Raciocínio Lógico e Estatística', concluido: false, confidence: 'Baixo' },
  { id: 'med-cap-06', numero: 6, titulo: 'Ciências Naturais e Metodologias de Ensino', concluido: false },
  { id: 'med-cap-07', numero: 7, titulo: 'Estatuto da Carreira Docente', concluido: false },
  { id: 'med-cap-08', numero: 8, titulo: 'Legislação Complementar e Regulamentos Escolares', concluido: false },
];

const medSubjectProgress: SubjectProgressData[] = [
  { materia: 'Lei de Bases da Educação', concluido: 95, notaMedia: 90, cor: '#1D4ED8' },
  { materia: 'Didática e Psicopedagogia', concluido: 82, notaMedia: 85, cor: '#0E7490' },
  { materia: 'Língua Portuguesa', concluido: 55, notaMedia: 65, cor: '#6D28D9' },
  { materia: 'Matemática', concluido: 40, notaMedia: 58, cor: '#B45309' },
  { materia: 'Ciências Naturais', concluido: 30, notaMedia: 70, cor: '#15803D' },
  { materia: 'Estatuto da Carreira Docente', concluido: 20, notaMedia: 50, cor: '#B91C1C' },
];

const medQuizzes: QuizScore[] = [
  { id: 'med-q-01', capitulo: 'Cap. 2 — Didática Geral e Planificação de Aulas', score: 4, total: 4, data: 'Hoje', passed: true },
  { id: 'med-q-02', capitulo: 'Cap. 3 — Psicopedagogia e Avaliação Formativa', score: 3, total: 4, data: 'Ontem', passed: true },
  { id: 'med-q-03', capitulo: 'Cap. 1 — Lei de Bases do Sistema de Educação', score: 3, total: 4, data: 'Há 3 dias', passed: true },
];

const medWeeklyTrend: WeeklyTrendData[] = [
  { semana: 'Semana 1', rendimento: 60, meta: 75 },
  { semana: 'Semana 2', rendimento: 68, meta: 75 },
  { semana: 'Semana 3', rendimento: 75, meta: 75 },
  { semana: 'Semana 4', rendimento: 72, meta: 75 },
  { semana: 'Semana 5', rendimento: 80, meta: 75 },
];

const medStats: ContestStats = {
  diasConsecutivos: 7,
  tempoEstudado: '6h 15min',
  capitulosconcluidos: 3,
  totalCapitulos: 8,
  mediaQuiz: 83,
  xpTotal: 1560,
};

function buildMedData(): ContestMaterialData {
  return {
    activeContest: {
      id: 'med',
      sigla: 'MED',
      nome: 'Ministério da Educação',
      area: 'Ensino Primário e Secundário',
      color: '#1D4ED8',
      bgLight: '#EFF6FF',
      borderColor: '#BFDBFE',
      textColor: '#1E3A8A',
      icon: 'BookOpen',
      dataExame: '10 de Novembro de 2026',
      diasRestantes: diasAteData('2026-11-10'),
    },
    chapters: medChapters,
    subjectProgress: medSubjectProgress,
    recentQuizzes: medQuizzes,
    weeklyTrend: medWeeklyTrend,
    stats: medStats,
  };
}

// ──────────────────────────────────────────────────────────────
// 5. DADOS REAIS: MINSA (Ministério da Saúde)
// ──────────────────────────────────────────────────────────────

const minsaChapters: ChapterProgress[] = [
  { id: 'minsa-cap-01', numero: 1, titulo: 'Lei de Bases da Saúde (Lei n.º 21/92)', concluido: true, confidence: 'Alto' },
  { id: 'minsa-cap-02', numero: 2, titulo: 'Código de Ética e Deontologia Médica', concluido: true, confidence: 'Alto' },
  { id: 'minsa-cap-03', numero: 3, titulo: 'Epidemiologia e Saúde Pública em Angola', concluido: true, confidence: 'Médio' },
  { id: 'minsa-cap-04', numero: 4, titulo: 'Protocolos de Malária, Tuberculose e HIV', concluido: false, atual: true, progresso: 50, confidence: 'Baixo' },
  { id: 'minsa-cap-05', numero: 5, titulo: 'Suporte Básico de Vida e Emergências', concluido: false, confidence: 'Baixo' },
  { id: 'minsa-cap-06', numero: 6, titulo: 'Biossegurança e Controlo de Infeções', concluido: false },
  { id: 'minsa-cap-07', numero: 7, titulo: 'Farmacologia e Administração de Medicamentos', concluido: false },
  { id: 'minsa-cap-08', numero: 8, titulo: 'Gestão Hospitalar e Administração Sanitária', concluido: false },
];

const minsaSubjectProgress: SubjectProgressData[] = [
  { materia: 'Legislação do SNS', concluido: 90, notaMedia: 88, cor: '#15803D' },
  { materia: 'Ética e Deontologia', concluido: 85, notaMedia: 82, cor: '#1B3A6B' },
  { materia: 'Epidemiologia', concluido: 60, notaMedia: 72, cor: '#6D28D9' },
  { materia: 'Protocolos Clínicos', concluido: 50, notaMedia: 65, cor: '#B45309' },
  { materia: 'Emergência e SBV', concluido: 30, notaMedia: 55, cor: '#B91C1C' },
  { materia: 'Biossegurança', concluido: 25, notaMedia: 60, cor: '#0E7490' },
];

const minsaQuizzes: QuizScore[] = [
  { id: 'minsa-q-01', capitulo: 'Cap. 3 — Epidemiologia e Saúde Pública em Angola', score: 3, total: 4, data: 'Hoje', passed: true },
  { id: 'minsa-q-02', capitulo: 'Cap. 2 — Código de Ética e Deontologia Médica', score: 4, total: 4, data: 'Ontem', passed: true },
  { id: 'minsa-q-03', capitulo: 'Cap. 1 — Lei de Bases da Saúde (Lei n.º 21/92)', score: 3, total: 4, data: 'Há 4 dias', passed: true },
];

const minsaWeeklyTrend: WeeklyTrendData[] = [
  { semana: 'Semana 1', rendimento: 62, meta: 70 },
  { semana: 'Semana 2', rendimento: 68, meta: 70 },
  { semana: 'Semana 3', rendimento: 73, meta: 70 },
  { semana: 'Semana 4', rendimento: 70, meta: 70 },
  { semana: 'Semana 5', rendimento: 77, meta: 70 },
];

const minsaStats: ContestStats = {
  diasConsecutivos: 4,
  tempoEstudado: '3h 50min',
  capitulosconcluidos: 3,
  totalCapitulos: 8,
  mediaQuiz: 78,
  xpTotal: 1120,
};

function buildMinsaData(): ContestMaterialData {
  return {
    activeContest: {
      id: 'minsa',
      sigla: 'MINSA',
      nome: 'Ministério da Saúde',
      area: 'Serviço Nacional de Saúde',
      color: '#15803D',
      bgLight: '#F0FDF4',
      borderColor: '#BBF7D0',
      textColor: '#14532D',
      icon: 'HeartPulse',
      dataExame: '28 de Outubro de 2026',
      diasRestantes: diasAteData('2026-10-28'),
    },
    chapters: minsaChapters,
    subjectProgress: minsaSubjectProgress,
    recentQuizzes: minsaQuizzes,
    weeklyTrend: minsaWeeklyTrend,
    stats: minsaStats,
  };
}

// ──────────────────────────────────────────────────────────────
// 6. FALLBACK para concursos não ativos
// ──────────────────────────────────────────────────────────────

function buildFallbackData(concursoId: string): ContestMaterialData {
  const concursosMap: Record<string, { sigla: string; nome: string; area: string; color: string; bgLight: string; borderColor: string; textColor: string; icon: string; dataExame: string }> = {
    agt: {
      sigla: 'AGT', nome: 'Autoridade Geral Tributária', area: 'Administração Fiscal',
      color: '#B45309', bgLight: '#FFFBEB', borderColor: '#FDE68A', textColor: '#78350F',
      icon: 'Briefcase', dataExame: '20 de Outubro de 2026',
    },
    inss: {
      sigla: 'INSS', nome: 'Instituto Nacional de Segurança Social', area: 'Segurança Social',
      color: '#6D28D9', bgLight: '#F5F3FF', borderColor: '#DDD6FE', textColor: '#4C1D95',
      icon: 'Landmark', dataExame: '05 de Dezembro de 2026',
    },
    bna: {
      sigla: 'BNA', nome: 'Banco Nacional de Angola', area: 'Regulação Bancária',
      color: '#0E7490', bgLight: '#ECFEFF', borderColor: '#A5F3FC', textColor: '#164E63',
      icon: 'Building2', dataExame: '18 de Novembro de 2026',
    },
    tribunal: {
      sigla: 'Tribunal', nome: 'Tribunal Supremo', area: 'Poder Judicial',
      color: '#1B3A6B', bgLight: '#EFF6FF', borderColor: '#BFDBFE', textColor: '#1B3A6B',
      icon: 'Scale', dataExame: '25 de Janeiro de 2027',
    },
    inefop: {
      sigla: 'INEFOP', nome: 'Instituto Nacional de Emprego e Formação Profissional', area: 'Trabalho e Emprego',
      color: '#065F46', bgLight: '#ECFDF5', borderColor: '#A7F3D0', textColor: '#064E3B',
      icon: 'GraduationCap', dataExame: '15 de Fevereiro de 2027',
    },
  };

  const info = concursosMap[concursoId] || {
    sigla: 'Concurso', nome: 'Concurso Público', area: 'Função Pública',
    color: '#64748B', bgLight: '#F8FAFC', borderColor: '#E2E8F0', textColor: '#475569',
    icon: 'ClipboardList', dataExame: 'A definir',
  };

  return {
    activeContest: {
      id: concursoId,
      ...info,
      dataExame: info.dataExame,
      diasRestantes: info.dataExame !== 'A definir' ? diasAteData(info.dataExame) : 0,
    },
    chapters: [],
    subjectProgress: [],
    recentQuizzes: [],
    weeklyTrend: [],
    stats: {
      diasConsecutivos: 0,
      tempoEstudado: '0h 0min',
      capitulosconcluidos: 0,
      totalCapitulos: 0,
      mediaQuiz: 0,
      xpTotal: 0,
    },
  };
}

// ──────────────────────────────────────────────────────────────
// 8. CONTEÚDO DOS CAPÍTULOS (ReaderChapterContent)
// ──────────────────────────────────────────────────────────────

// ── MININT ──
const minintChapterContents: ReaderChapterContent[] = [
  {
    id: 'minint-cap-01', numero: 1,
    titulo: 'Constituição da República — Título III (Direitos e Garantias)',
    duracao: '20 min',
    conteudo: `
A Constituição da República de Angola (CRA), no seu Título III, consagra os direitos e deveres fundamentais dos cidadãos angolanos.

**I. PRINCÍPIOS FUNDAMENTAIS DOS DIREITOS**

A República de Angola é um Estado Democrático de Direito que tem como fundamentos a dignidade da pessoa humana, a soberania popular e o pluralismo de expressão política. Os direitos fundamentais são diretamente aplicáveis e vinculam todas as entidades públicas e privadas.

**1. Direitos de 1.ª Geração (Direitos Civis e Políticos)**
- Direito à vida e à integridade física (Art. 30.º)
- Direito à liberdade e segurança (Art. 34.º)
- Liberdade de expressão e informação (Art. 40.º)
- Liberdade de reunião e manifestação (Art. 47.º)
- Direito de sufrágio e participação política (Art. 52.º)

**2. Direitos de 2.ª Geração (Direitos Sociais, Económicos e Culturais)**
- Direito à educação, cultura e desporto (Art. 77.º-81.º)
- Direito à saúde e protecção social (Art. 77.º)
- Direito ao trabalho e à segurança no trabalho (Art. 76.º)
- Direito à habitação condigna (Art. 85.º)

**3. Direitos de 3.ª Geração (Direitos de Solidariedade)**
- Direito ao meio ambiente equilibrado (Art. 39.º)
- Direito ao desenvolvimento (Art. 90.º)
- Direito à paz e à segurança internacional

**II. GARANTIAS DOS DIREITOS FUNDAMENTAIS**

Os direitos fundamentais são protegidos através de remédios constitucionais:

**Habeas Corpus (Art. 57.º):** Protege a liberdade de locomoção contra prisão ou detenção ilegal. Pode ser impetrado por qualquer cidadão em favor de outrem.

**Habeas Data (Art. 61.º):** Garante o acesso a informações pessoais constantes de registos públicos e a rectificação de dados incorrectos.

**Mandado de Segurança (Art. 62.º):** Protege direito líquido e certo violado por acto ilegal de autoridade pública.

**Mandado de Injunção (Art. 63.º):** Utilizado quando a falta de norma regulamentadora inviabiliza o exercício de direitos constitucionais.

**III. DEVERES FUNDAMENTAIS**

Os cidadãos estão obrigados a:
- Respeitar a Constituição e as leis
- Contribuir para o bem-estar social e a solidariedade
- Pagar impostos
- Defender a pátria e prestar serviço militar
- Preservar o meio ambiente
`.trim()
  },
  {
    id: 'minint-cap-02', numero: 2,
    titulo: 'Lei Orgânica da Polícia Nacional (PNA)',
    duracao: '18 min',
    conteudo: `
A Lei Orgânica da Polícia Nacional de Angola define a estrutura, organização e funcionamento da instituição policial.

**I. MISSÃO E ATRIBUIÇÕES DA PNA**

A Polícia Nacional é uma instituição do Estado, uniformizada e armada, com natureza permanente, organizada com base na hierarquia e disciplina, subordinada ao Ministério do Interior.

**Missão:** Garantir a segurança interna, a ordem pública e a tranquilidade dos cidadãos, no respeito pela lei.

**Atribuições principais:**
- Assegurar o cumprimento das leis e regulamentos
- Prevenir e investigar a criminalidade
- Proteger pessoas e bens
- Controlar fronteiras e migração
- Garantir a segurança rodoviária

**II. ESTRUTURA ORGÂNICA**

**Órgão Superior de Direcção:** Comando-Geral da PNA, com jurisdição sobre todo o território nacional.

**Órgãos Centrais:**
- Direcção Nacional de Investigação Criminal
- Direcção Nacional de Ordem Pública
- Direcção Nacional de Trânsito e Segurança Rodoviária
- Direcção Nacional de Recursos Humanos

**Órgãos Provinciais:** Comandos Provinciais em cada uma das 18 províncias, subordinados ao Comando-Geral.

**III. PRINCÍPIOS DA ACTIVIDADE POLICIAL**

- Legalidade: actuação com base na lei
- Proporcionalidade: meios adequados ao fim
- Imparcialidade: tratamento igualitário
- Transparência: prestação de contas
- Respeito pelos direitos humanos

**IV. REGIME DISCIPLINAR**

Os membros da PNA estão sujeitos a um regime disciplinar próprio que prevê sanções que variam desde a simples repreensão até à expulsão, conforme a gravidade da infracção.
`.trim()
  },
  {
    id: 'minint-cap-03', numero: 3,
    titulo: 'Regulamento Disciplinar das Forças de Segurança',
    duracao: '15 min',
    conteudo: `
O Regulamento Disciplinar das Forças de Segurança estabelece o quadro de infracções, sanções e procedimentos aplicáveis aos membros das forças de segurança angolanas.

**I. ÂMBITO DE APLICAÇÃO**

Aplica-se a todos os membros das forças de segurança, incluindo a Polícia Nacional, o Serviço de Investigação Criminal, o Serviço de Migração e Estrangeiros e o Serviço de Protecção Civil e Bombeiros.

**II. CLASSIFICAÇÃO DAS INFRAÇÕES DISCIPLINARES**

**Faltas Leves:** Pequenas irregularidades no cumprimento dos deveres profissionais. Prescrevem em 1 ano.

**Faltas Graves:** Actos de indisciplina que perturbam o funcionamento normal dos serviços. Prescrevem em 3 anos.

**Faltas Gravíssimas:** Actos de extrema gravidade que atentam contra a honra, a dignidade e o prestígio da instituição. Prescrevem em 5 anos.

**III. SANÇÕES DISCIPLINARES**

- Repreensão (falta leve)
- Multa (falta grave)
- Suspensão (falta grave/gravíssima)
- Expulsão (falta gravíssima)

**IV. PROCEDIMENTO DISCIPLINAR**

O procedimento disciplinar deve respeitar os princípios do contraditório e da ampla defesa, garantindo ao arguido o direito de ser ouvido e de apresentar defesa.
`.trim()
  },
  {
    id: 'minint-cap-04', numero: 4,
    titulo: 'Lei da Probidade Pública (Lei n.º 3/10)',
    duracao: '22 min',
    conteudo: `
A Lei da Probidade Pública (Lei n.º 3/10, de 29 de Março) estabelece o regime jurídico dos deveres de probidade, ética e conduta dos titulares de cargos públicos.

**I. PRINCÍPIOS DA PROBIDADE PÚBLICA**

- Legalidade
- Impessoalidade
- Moralidade
- Publicidade
- Eficiência
- Transparência

**II. DEVERES DOS TITULARES DE CARGOS PÚBLICOS**

**Dever de Lealdade:** Os titulares devem agir com lealdade para com o Estado e as instituições.

**Dever de Sigilo:** Sigilo profissional sobre informações confidenciais obtidas no exercício das funções.

**Dever de Imparcialidade:** Actuar com isenção e neutralidade, sem favorecimentos.

**Dever de Transparência:** Prestar contas da sua gestão e disponibilizar informação pública.

**III. INCOMPATIBILIDADES E IMPEDIMENTOS**

Os titulares de cargos públicos não podem exercer simultaneamente:
- Funções em empresas privadas com fins lucrativos
- Actividades profissionais que conflituem com o interesse público
- Participar em decisões onde tenham interesse directo ou indirecto

**IV. DECLARAÇÃO DE BENS, RENDIMENTOS E PATRIMÓNIO**

Os titulares de cargos públicos são obrigados a entregar anualmente a declaração de bens, rendimentos e património.

**V. REGIME SANCIONATÓRIO**

As infracções à Lei da Probidade Pública podem dar lugar a:
- Advertência
- Multa
- Perda do mandato ou cargo
- Inelegibilidade
`.trim()
  },
];

// ── MED ──
const medChapterContents: ReaderChapterContent[] = [
  {
    id: 'med-cap-01', numero: 1,
    titulo: 'Lei de Bases do Sistema de Educação (Lei 17/16)',
    duracao: '20 min',
    conteudo: `
A Lei de Bases do Sistema de Educação (Lei n.º 17/16, de 7 de Outubro) estabelece o quadro jurídico do sistema educativo angolano.

**I. PRINCÍPIOS GERAIS**

O sistema de educação angolano baseia-se nos seguintes princípios:
- Democracia e respeito pelos direitos humanos
- Unidade nacional e integridade territorial
- Gratuitidade do ensino primário
- Obrigatoriedade nos limites da lei
- Laicidade do ensino público

**II. ESTRUTURA DO SISTEMA EDUCATIVO**

**Subsistema de Ensino Geral:**
- Educação Pré-Escolar (0-5 anos)
- Ensino Primário (1.ª a 6.ª Classe) — 6 anos
- Ensino Secundário I Ciclo (7.ª a 9.ª Classe) — 3 anos
- Ensino Secundário II Ciclo (10.ª a 12.ª Classe) — 3 anos

**Subsistema de Ensino Técnico-Profissional:**
- Formação Profissional Básica
- Ensino Técnico Médio
- Ensino Técnico Superior

**Subsistema de Formação de Professores:**
- Formação Inicial
- Formação em Serviço

**Subsistema de Educação de Adultos:**
- Alfabetização
- Ensino primário e secundário para adultos

**III. CICLOS DE APRENDIZAGEM**

Cada ciclo de ensino tem objectivos específicos de desenvolvimento cognitivo, social e pessoal do aluno.

**IV. AVALIAÇÃO**

A avaliação assume carácter formativo e sumativo, privilegiando a melhoria contínua da aprendizagem.
`.trim()
  },
  {
    id: 'med-cap-02', numero: 2,
    titulo: 'Didática Geral e Planificação de Aulas',
    duracao: '18 min',
    conteudo: `
A Didática Geral estuda os processos de ensino-aprendizagem, fornecendo fundamentos para a prática pedagógica.

**I. CONCEITOS FUNDAMENTAIS**

**Didática:** Ramo da Pedagogia que investiga os fundamentos, as condições e as formas de realização do ensino.

**Metodologia de Ensino:** Conjunto de métodos e técnicas utilizados para conduzir o processo de ensino-aprendizagem.

**II. ELEMENTOS DO PROCESSO DIDÁTICO**

- Objectivos de aprendizagem
- Conteúdos programáticos
- Métodos e técnicas de ensino
- Recursos didácticos
- Avaliação

**III. PLANIFICAÇÃO DE AULAS**

**Planificação Anual:** Distribuição dos conteúdos ao longo do ano lectivo.

**Planificação Trimestral/Bimestral:** Detalhamento dos conteúdos por período.

**Planificação de Aula (Plano de Aula):** Estrutura detalhada de cada aula, contendo:
- Tema e objectivos
- Conteúdos
- Metodologia
- Recursos
- Avaliação
- Bibliografia

**IV. MÉTODOS DE ENSINO**

- Método Expositivo
- Método Interrogativo
- Método Activo
- Método de Resolução de Problemas
- Método de Projectos

**V. RECURSOS DIDÁCTICOS**

Materiais e meios que auxiliam o processo de ensino: quadro, manuais, multimédia, laboratórios, etc.
`.trim()
  },
  {
    id: 'med-cap-03', numero: 3,
    titulo: 'Psicopedagogia e Avaliação Formativa',
    duracao: '16 min',
    conteudo: `
A Psicopedagogia estuda os processos de aprendizagem humana e suas dificuldades, integrando conhecimentos da Psicologia e da Pedagogia.

**I. TEORIAS DE APRENDIZAGEM**

**Comportamentalismo (Skinner):** A aprendizagem ocorre através de estímulo-resposta e reforço.

**Cognitivismo (Piaget):** A aprendizagem é um processo activo de construção do conhecimento, com estádios de desenvolvimento.

**Socio-Construtivismo (Vygotsky):** A aprendizagem ocorre na interacção social, com a Zona de Desenvolvimento Proximal (ZDP).

**II. AVALIAÇÃO FORMATIVA**

A avaliação formativa é contínua e visa:
- Diagnosticar dificuldades de aprendizagem
- Orientar o processo de ensino
- Regular as estratégias pedagógicas
- Fornecer feedback ao aluno

**III. DIFICULDADES DE APRENDIZAGEM**

Dislexia, disgrafia, discalculia, PHDA — identificação precoce e intervenção adequada.

**IV. TAXONOMIA DE BLOOM**

1. Conhecimento (recordar)
2. Compreensão (interpretar)
3. Aplicação (usar)
4. Análise (comparar, relacionar)
5. Síntese (criar, combinar)
6. Avaliação (julgar, criticar)
`.trim()
  },
];

// ── MINSA ──
const minsaChapterContents: ReaderChapterContent[] = [
  {
    id: 'minsa-cap-01', numero: 1,
    titulo: 'Lei de Bases da Saúde (Lei n.º 21/92)',
    duracao: '18 min',
    conteudo: `
A Lei de Bases da Saúde (Lei n.º 21/92) estabelece os princípios gerais do Sistema Nacional de Saúde angolano.

**I. PRINCÍPIOS DO SISTEMA NACIONAL DE SAÚDE**

- Universalidade: acesso de todos os cidadãos aos cuidados de saúde
- Equidade: tratamento justo e igualitário
- Solidariedade: partilha de responsabilidades
- Participação comunitária: envolvimento das comunidades na gestão da saúde

**II. ORGANIZAÇÃO DO SISTEMA NACIONAL DE SAÚDE**

**Nível Central:** Ministério da Saúde (MINSA) — definição de políticas e estratégias.

**Nível Provincial:** Direcções Provinciais de Saúde — coordenação regional.

**Nível Municipal:** Direcções Municipais de Saúde — gestão local.

**III. REDE DE UNIDADES SANITÁRIAS**

- Hospitais Centrais e Especializados
- Hospitais Gerais Provinciais
- Hospitais Municipais
- Centros de Saúde e Postos Médicos

**IV. DIREITOS DOS UTENTES**

- Direito à informação sobre o seu estado de saúde
- Direito ao consentimento informado
- Direito à confidencialidade dos dados clínicos
- Direito à segunda opinião médica

**V. FINANCIAMENTO DA SAÚDE**

O sistema é financiado pelo Orçamento Geral do Estado, contribuições sociais e comparticipações dos utentes.
`.trim()
  },
  {
    id: 'minsa-cap-02', numero: 2,
    titulo: 'Código de Ética e Deontologia Médica',
    duracao: '16 min',
    conteudo: `
O Código de Ética e Deontologia Médica estabelece os princípios éticos e as normas de conduta dos profissionais de saúde em Angola.

**I. PRINCÍPIOS FUNDAMENTAIS**

- Beneficência: actuar no melhor interesse do doente
- Não-maleficência: não causar dano
- Autonomia: respeitar a vontade do doente
- Justiça: distribuição equitativa dos recursos

**II. SIGILO MÉDICO**

O médico está obrigado ao sigilo profissional sobre todas as informações obtidas no exercício da sua profissão.

**III. CONSENTIMENTO INFORMADO**

O doente tem o direito de ser informado sobre o seu diagnóstico, prognóstico e opções terapêuticas, e de consentir ou recusar os tratamentos propostos.

**IV. RELAÇÃO MÉDICO-DOENTE**

A relação médico-doente baseia-se na confiança, respeito e comunicação clara.

**V. EXCEPÇÕES AO SIGILO**

- Dever legal de denúncia
- Notificação obrigatória de doenças transmissíveis
- Quando o sigilo colocar em risco terceiros ou a saúde pública
`.trim()
  },
  {
    id: 'minsa-cap-03', numero: 3,
    titulo: 'Epidemiologia e Saúde Pública em Angola',
    duracao: '20 min',
    conteudo: `
A Epidemiologia estuda a distribuição e os determinantes das doenças nas populações, sendo fundamental para a Saúde Pública.

**I. CONCEITOS FUNDAMENTAIS**

**Epidemiologia:** Ciência que estuda o processo saúde-doença em populações.

**Endemia:** Doença que ocorre habitualmente numa região.

**Epidemia:** Aumento súbito do número de casos acima do esperado.

**Pandemia:** Epidemia que se espalha por vários continentes.

**II. PRINCIPAIS DOENÇAS EM ANGOLA**

- Malária: principal causa de morbilidade e mortalidade
- Tuberculose: endémica, com resistência crescente
- HIV/SIDA: prevalência significativa
- Doenças diarreicas e respiratórias agudas

**III. VIGILÂNCIA EPIDEMIOLÓGICA**

Monitorização contínua das doenças para detectar surtos e orientar intervenções.

**IV. PROGRAMA ALARGADO DE VACINAÇÃO (PAV)**

Calendário de vacinação infantil: BCG, Poliomielite, DPT, Sarampo, Febre Amarela, Hepatite B.

**V. DETERMINANTES DA SAÚDE**

Factores sociais, económicos, ambientais e genéticos que influenciam a saúde da população.
`.trim()
  },
  {
    id: 'minsa-cap-04', numero: 4,
    titulo: 'Protocolos de Malária, Tuberculose e HIV',
    duracao: '22 min',
    conteudo: `
Os protocolos clínicos nacionais estabelecem as normas de diagnóstico e tratamento das principais doenças endémicas em Angola.

**I. MALÁRIA**

**Diagnóstico:** Teste de diagnóstico rápido (TDR) ou gota espessa.

**Tratamento de 1ª linha (não complicada):** Artemeter-Lumefantrina (ACT) por via oral.

**Tratamento de malária grave:** Artesunato IV.

**Prevenção:** Mosquiteiros impregnados, pulverização intra-domiciliária.

**II. TUBERCULOSE**

**Diagnóstico:** Baciloscopia, Cultura, GeneXpert.

**Tratamento:** Esquema DOT (Directly Observed Therapy) com Rifampicina, Isoniazida, Pirazinamida e Etambutol.

**TB Resistente:** Esquemas de 2ª linha mais prolongados.

**III. HIV/SIDA**

**Diagnóstico:** Testes rápidos, carga viral, CD4.

**TARV (Terapia Antirretroviral):** Combinação de inibidores da transcriptase reversa e protease.

**Profilaxia:** Transmissão vertical, exposição ocupacional, PrEP.

**IV. CO-INFECÇÕES**

Tratamento simultâneo de TB/HIV, malária/HIV — interacções medicamentosas e cuidados específicos.
`.trim()
  },
];

// ──────────────────────────────────────────────────────────────
// 9. PERGUNTAS DE QUIZ POR CONCURSO E CAPÍTULO
// ──────────────────────────────────────────────────────────────

// ── MININT Quiz Questions ──
const minintQuizQuestions: Record<string, QuizQuestion[]> = {
  'minint-cap-01': [
    {
      id: 'minint-q-ch1-01',
      pergunta: 'Qual direito fundamental é protegido pelo Habeas Corpus (Art. 57.º da CRA)?',
      opcoes: [
        { id: 'a', texto: 'Acesso a informações pessoais' },
        { id: 'b', texto: 'Liberdade de locomoção' },
        { id: 'c', texto: 'Direito ao meio ambiente' },
        { id: 'd', texto: 'Liberdade de expressão' },
      ],
      correta: 'b',
      explicacao: 'O Habeas Corpus protege a liberdade de locomoção contra prisão ou detenção ilegal, conforme previsto no Art. 57.º da CRA.',
      trecho: 'Habeas Corpus (Art. 57.º): Protege a liberdade de locomoção contra prisão ou detenção ilegal.',
    },
    {
      id: 'minint-q-ch1-02',
      pergunta: 'Os direitos de 2.ª geração (direitos sociais, económicos e culturais) incluem:',
      opcoes: [
        { id: 'a', texto: 'Direito à vida e à liberdade' },
        { id: 'b', texto: 'Direito à educação, saúde e trabalho' },
        { id: 'c', texto: 'Direito ao meio ambiente equilibrado' },
        { id: 'd', texto: 'Direito de sufrágio e participação política' },
      ],
      correta: 'b',
      explicacao: 'Os direitos de 2.ª geração são os direitos sociais, económicos e culturais, como educação, saúde e trabalho.',
      trecho: 'Direitos de 2.ª Geração: Direito à educação, cultura e desporto; Direito à saúde e protecção social; Direito ao trabalho.',
    },
    {
      id: 'minint-q-ch1-03',
      pergunta: 'Qual remédio constitucional é utilizado quando a falta de norma regulamentadora inviabiliza o exercício de direitos fundamentais?',
      opcoes: [
        { id: 'a', texto: 'Habeas Corpus' },
        { id: 'b', texto: 'Mandado de Segurança' },
        { id: 'c', texto: 'Habeas Data' },
        { id: 'd', texto: 'Mandado de Injunção' },
      ],
      correta: 'd',
      explicacao: 'O Mandado de Injunção (Art. 63.º) é utilizado quando a falta de norma regulamentadora inviabiliza o exercício de direitos constitucionais.',
      trecho: 'Mandado de Injunção (Art. 63.º): Utilizado quando a falta de norma regulamentadora inviabiliza o exercício de direitos constitucionais.',
    },
    {
      id: 'minint-q-ch1-04',
      pergunta: 'De acordo com a CRA, os direitos fundamentais são aplicáveis a:',
      opcoes: [
        { id: 'a', texto: 'Apenas aos cidadãos angolanos' },
        { id: 'b', texto: 'Todas as entidades públicas e privadas, directamente' },
        { id: 'c', texto: 'Somente mediante regulamentação legal' },
        { id: 'd', texto: 'Apenas às entidades públicas' },
      ],
      correta: 'b',
      explicacao: 'Os direitos fundamentais são directamente aplicáveis e vinculam todas as entidades públicas e privadas.',
      trecho: 'Os direitos fundamentais são directamente aplicáveis e vinculam todas as entidades públicas e privadas.',
    },
  ],
  'minint-cap-02': [
    {
      id: 'minint-q-ch2-01',
      pergunta: 'A Polícia Nacional de Angola está subordinada a qual ministério?',
      opcoes: [
        { id: 'a', texto: 'Ministério da Defesa Nacional' },
        { id: 'b', texto: 'Ministério do Interior' },
        { id: 'c', texto: 'Ministério da Justiça' },
        { id: 'd', texto: 'Ministério da Administração do Território' },
      ],
      correta: 'b',
      explicacao: 'A Polícia Nacional está subordinada ao Ministério do Interior, conforme a sua Lei Orgânica.',
      trecho: 'A Polícia Nacional é subordinada ao Ministério do Interior.',
    },
    {
      id: 'minint-q-ch2-02',
      pergunta: 'Qual é o órgão superior de direção da Polícia Nacional de Angola?',
      opcoes: [
        { id: 'a', texto: 'O Ministério do Interior' },
        { id: 'b', texto: 'O Comando-Geral da PNA' },
        { id: 'c', texto: 'A Direção Nacional de Investigação Criminal' },
        { id: 'd', texto: 'A Assembleia Nacional' },
      ],
      correta: 'b',
      explicacao: 'O Comando-Geral da PNA é o órgão superior de direção com jurisdição sobre todo o território nacional.',
      trecho: 'Órgão Superior de Direcção: Comando-Geral da PNA, com jurisdição sobre todo o território nacional.',
    },
  ],
  'minint-cap-03': [
    {
      id: 'minint-q-ch3-01',
      pergunta: 'As faltas graves no Regulamento Disciplinar das Forças de Segurança prescrevem em:',
      opcoes: [
        { id: 'a', texto: '6 meses' },
        { id: 'b', texto: '1 ano' },
        { id: 'c', texto: '3 anos' },
        { id: 'd', texto: '5 anos' },
      ],
      correta: 'c',
      explicacao: 'As faltas graves prescrevem em 3 anos, enquanto as leves prescrevem em 1 ano e as gravíssimas em 5 anos.',
      trecho: 'Faltas Graves: Prescrevem em 3 anos.',
    },
  ],
  'minint-cap-04': [
    {
      id: 'minint-q-ch4-01',
      pergunta: 'A Lei da Probidade Pública (Lei n.º 3/10) aplica-se a:',
      opcoes: [
        { id: 'a', texto: 'Apenas aos membros do governo' },
        { id: 'b', texto: 'Todos os titulares de cargos públicos' },
        { id: 'c', texto: 'Apenas aos funcionários públicos' },
        { id: 'd', texto: 'Apenas aos magistrados' },
      ],
      correta: 'b',
      explicacao: 'A Lei n.º 3/10 estabelece o regime de probidade para todos os titulares de cargos públicos.',
      trecho: 'A Lei da Probidade Pública estabelece o regime jurídico dos deveres de probidade dos titulares de cargos públicos.',
    },
    {
      id: 'minint-q-ch4-02',
      pergunta: 'Qual das seguintes NÃO é uma sanção prevista na Lei da Probidade Pública?',
      opcoes: [
        { id: 'a', texto: 'Advertência' },
        { id: 'b', texto: 'Multa' },
        { id: 'c', texto: 'Pena de prisão' },
        { id: 'd', texto: 'Perda do mandato ou cargo' },
      ],
      correta: 'c',
      explicacao: 'A Lei da Probidade Pública prevê sanções administrativas como advertência, multa e perda do mandato, não incluindo pena de prisão.',
      trecho: 'Regime Sancionatório: Advertência, Multa, Perda do mandato ou cargo, Inelegibilidade.',
    },
  ],
};

// ── MED Quiz Questions ──
const medQuizQuestions: Record<string, QuizQuestion[]> = {
  'med-cap-01': [
    {
      id: 'med-q-ch1-01',
      pergunta: 'A Lei de Bases do Sistema de Educação (Lei 17/16) estabelece que o ensino primário tem duração de:',
      opcoes: [
        { id: 'a', texto: '4 anos (1.ª a 4.ª Classe)' },
        { id: 'b', texto: '6 anos (1.ª a 6.ª Classe)' },
        { id: 'c', texto: '7 anos (1.ª a 7.ª Classe)' },
        { id: 'd', texto: '5 anos (1.ª a 5.ª Classe)' },
      ],
      correta: 'b',
      explicacao: 'O Ensino Primário em Angola tem a duração de 6 anos, da 1.ª à 6.ª Classe.',
      trecho: 'Ensino Primário (1.ª a 6.ª Classe) — 6 anos',
    },
    {
      id: 'med-q-ch1-02',
      pergunta: 'Qual dos seguintes NÃO é um subsistema do sistema educativo angolano?',
      opcoes: [
        { id: 'a', texto: 'Subsistema de Ensino Geral' },
        { id: 'b', texto: 'Subsistema de Ensino Técnico-Profissional' },
        { id: 'c', texto: 'Subsistema de Ensino Superior Tecnológico' },
        { id: 'd', texto: 'Subsistema de Educação de Adultos' },
      ],
      correta: 'c',
      explicacao: 'A Lei 17/16 prevê os subsistemas de Ensino Geral, Técnico-Profissional, Formação de Professores e Educação de Adultos.',
      trecho: 'Subsistemas: Ensino Geral, Ensino Técnico-Profissional, Formação de Professores, Educação de Adultos.',
    },
  ],
  'med-cap-02': [
    {
      id: 'med-q-ch2-01',
      pergunta: 'A Didática Geral é um ramo de qual ciência?',
      opcoes: [
        { id: 'a', texto: 'Da Psicologia' },
        { id: 'b', texto: 'Da Pedagogia' },
        { id: 'c', texto: 'Da Sociologia' },
        { id: 'd', texto: 'Da Filosofia' },
      ],
      correta: 'b',
      explicacao: 'A Didática é um ramo da Pedagogia que investiga os fundamentos, condições e formas de realização do ensino.',
      trecho: 'Didática: Ramo da Pedagogia que investiga os fundamentos, as condições e as formas de realização do ensino.',
    },
  ],
  'med-cap-03': [
    {
      id: 'med-q-ch3-01',
      pergunta: 'Segundo a Taxonomia de Bloom, o nível de "Análise" caracteriza-se pela capacidade de:',
      opcoes: [
        { id: 'a', texto: 'Recordar informações' },
        { id: 'b', texto: 'Interpretar significados' },
        { id: 'c', texto: 'Comparar e relacionar partes' },
        { id: 'd', texto: 'Criar novos conhecimentos' },
      ],
      correta: 'c',
      explicacao: 'O nível de Análise (nível 4) envolve a capacidade de decompor informações em partes e estabelecer relações, como comparar.',
      trecho: 'Análise: comparar, relacionar',
    },
  ],
};

// ── MINSA Quiz Questions ──
const minsaQuizQuestions: Record<string, QuizQuestion[]> = {
  'minsa-cap-01': [
    {
      id: 'minsa-q-ch1-01',
      pergunta: 'Qual dos seguintes é um princípio do Sistema Nacional de Saúde angolano?',
      opcoes: [
        { id: 'a', texto: 'Privatização dos serviços de saúde' },
        { id: 'b', texto: 'Universalidade de acesso' },
        { id: 'c', texto: 'Seleção por rendimento' },
        { id: 'd', texto: 'Centralização exclusiva' },
      ],
      correta: 'b',
      explicacao: 'A Lei de Bases da Saúde estabelece a universalidade como princípio fundamental do SNS.',
      trecho: 'Universalidade: acesso de todos os cidadãos aos cuidados de saúde',
    },
    {
      id: 'minsa-q-ch1-02',
      pergunta: 'O nível central do Sistema Nacional de Saúde é representado por:',
      opcoes: [
        { id: 'a', texto: 'As Direções Provinciais de Saúde' },
        { id: 'b', texto: 'O Ministério da Saúde (MINSA)' },
        { id: 'c', texto: 'As Direções Municipais de Saúde' },
        { id: 'd', texto: 'Os Hospitais Centrais' },
      ],
      correta: 'b',
      explicacao: 'O MINSA é o órgão central responsável pela definição de políticas e estratégias de saúde.',
      trecho: 'Nível Central: Ministério da Saúde (MINSA) — definição de políticas e estratégias.',
    },
  ],
  'minsa-cap-02': [
    {
      id: 'minsa-q-ch2-01',
      pergunta: 'O princípio ético que determina que o médico deve atuar no melhor interesse do doente é:',
      opcoes: [
        { id: 'a', texto: 'Justiça' },
        { id: 'b', texto: 'Autonomia' },
        { id: 'c', texto: 'Beneficência' },
        { id: 'd', texto: 'Não-maleficência' },
      ],
      correta: 'c',
      explicacao: 'A Beneficência significa atuar no melhor interesse do doente, promovendo o seu bem-estar.',
      trecho: 'Beneficência: actuar no melhor interesse do doente',
    },
    {
      id: 'minsa-q-ch2-02',
      pergunta: 'Em que situação o sigilo médico pode ser excecionalmente quebrado?',
      opcoes: [
        { id: 'a', texto: 'Quando solicitado pela família do doente' },
        { id: 'b', texto: 'Em caso de notificação obrigatória de doenças transmissíveis' },
        { id: 'c', texto: 'Quando o médico desejar publicar um caso clínico' },
        { id: 'd', texto: 'A pedido do empregador do doente' },
      ],
      correta: 'b',
      explicacao: 'A notificação obrigatória de doenças transmissíveis é uma exceção legal ao sigilo médico.',
      trecho: 'Excepções ao Sigilo: Notificação obrigatória de doenças transmissíveis',
    },
  ],
  'minsa-cap-03': [
    {
      id: 'minsa-q-ch3-01',
      pergunta: 'O aumento súbito do número de casos de uma doença acima do esperado numa região define:',
      opcoes: [
        { id: 'a', texto: 'Endemia' },
        { id: 'b', texto: 'Epidemia' },
        { id: 'c', texto: 'Pandemia' },
        { id: 'd', texto: 'Sporádico' },
      ],
      correta: 'b',
      explicacao: 'Epidemia é o aumento súbito do número de casos de uma doença acima do esperado numa região ou população.',
      trecho: 'Epidemia: Aumento súbito do número de casos acima do esperado.',
    },
  ],
  'minsa-cap-04': [
    {
      id: 'minsa-q-ch4-01',
      pergunta: 'O tratamento de 1ª linha para malária não complicada em Angola é:',
      opcoes: [
        { id: 'a', texto: 'Cloroquina oral' },
        { id: 'b', texto: 'Artemeter-Lumefantrina (ACT)' },
        { id: 'c', texto: 'Artesunato IV' },
        { id: 'd', texto: 'Quinino endovenoso' },
      ],
      correta: 'b',
      explicacao: 'A Artemeter-Lumefantrina (ACT) é o tratamento de 1ª linha para malária não complicada em Angola.',
      trecho: 'Tratamento de 1ª linha (não complicada): Artemeter-Lumefantrina (ACT) por via oral.',
    },
    {
      id: 'minsa-q-ch4-02',
      pergunta: 'O esquema DOT (Directly Observed Therapy) é utilizado no tratamento de:',
      opcoes: [
        { id: 'a', texto: 'Malária' },
        { id: 'b', texto: 'Tuberculose' },
        { id: 'c', texto: 'HIV/SIDA' },
        { id: 'd', texto: 'Febre amarela' },
      ],
      correta: 'b',
      explicacao: 'O DOT é o esquema de tratamento diretamente observado utilizado para a tuberculose.',
      trecho: 'Tratamento: Esquema DOT (Directly Observed Therapy) com Rifampicina, Isoniazida, Pirazinamida e Etambutol.',
    },
  ],
};

// ──────────────────────────────────────────────────────────────
// 10. FUNÇÕES DE ACESSO A CONTEÚDO E QUIZZES
// ──────────────────────────────────────────────────────────────

export function getContestChapterContent(contestId: string, chapterNumero: number): ReaderChapterContent | null {
  let contents: ReaderChapterContent[];
  switch (contestId) {
    case 'minint':
      contents = minintChapterContents;
      break;
    case 'med':
      contents = medChapterContents;
      break;
    case 'minsa':
      contents = minsaChapterContents;
      break;
    default:
      contents = [];
  }
  return contents.find(c => c.numero === chapterNumero) || null;
}

export function getContestQuizQuestions(contestId: string, chapterId: string): QuizQuestion[] {
  let questionsMap: Record<string, QuizQuestion[]>;
  switch (contestId) {
    case 'minint':
      questionsMap = minintQuizQuestions;
      break;
    case 'med':
      questionsMap = medQuizQuestions;
      break;
    case 'minsa':
      questionsMap = minsaQuizQuestions;
      break;
    default:
      questionsMap = {};
  }
  return questionsMap[chapterId] || [];
}

// ──────────────────────────────────────────────────────────────
// 10. FUNÇÃO DE ACESSO A KNOWLEDGE GAPS
// ──────────────────────────────────────────────────────────────

export function getContestKnowledgeGaps(contestId: string): KnowledgeGap[] {
  switch (contestId) {
    case 'minint':
      return minintKnowledgeGaps;
    case 'med':
      return medKnowledgeGaps;
    case 'minsa':
      return minsaKnowledgeGaps;
    default:
      return [];
  }
}

// ──────────────────────────────────────────────────────────────
// 11. EXPORTAÇÃO PRINCIPAL
// ──────────────────────────────────────────────────────────────

export const CONTEST_IDS_WITH_MATERIALS = ['minint', 'med', 'minsa'];

export function getContestMaterialData(contestId: string): ContestMaterialData {
  switch (contestId) {
    case 'minint':
      return buildMinintData();
    case 'med':
      return buildMedData();
    case 'minsa':
      return buildMinsaData();
    default:
      return buildFallbackData(contestId);
  }
}

// ──────────────────────────────────────────────────────────────
// 12. INTEGRAÇÃO COM SUB-CAREER-CONTENT.TS
// ──────────────────────────────────────────────────────────────

/**
 * Mapa de concursos para sub-carreiras disponíveis.
 * Cada concurso pode ter múltiplas sub-carreiras.
 */
export const CONTEST_SUB_CAREER_MAP: Record<string, string[]> = {
  'minsa': ['minsa-medico', 'minsa-enfermeiro', 'minsa-farmaceutico', 'minsa-laboratorista', 'minsa-administrativo'],
  'med': ['med-primario', 'med-secundario', 'med-matematica', 'med-portugues', 'med-historia', 'med-geografia', 'med-fisica-quimica'],
  'minint': ['minint-pn', 'minint-sic', 'minint-sme', 'minint-spcb', 'minint-spe'],
};

const AREA_TO_SUB_CAREER_MAP: Record<string, string> = {
  'minsa:medico': 'minsa-medico',
  'minsa:enfermeiro': 'minsa-enfermeiro',
  'minsa:farmaceutico': 'minsa-farmaceutico',
  'minsa:laboratorista': 'minsa-laboratorista',
  'minsa:admin-saude': 'minsa-administrativo',
  'med:primario': 'med-primario',
  'med:sec-1': 'med-secundario',
  'med:sec-2': 'med-secundario',
  'med:matematica': 'med-matematica',
  'med:portugues': 'med-portugues',
  'minint:pna': 'minint-pn',
  'minint:sic': 'minint-sic',
  'minint:sme': 'minint-sme',
  'minint:spcb': 'minint-spcb',
  'minint:spe': 'minint-spe',
};

/**
 * Converte o id da área selecionada no onboarding para a chave da sub-carreira
 * (ex: 'minsa' + 'medico' → 'minsa-medico'). Retorna undefined se não houver
 * conteúdo específico para a área.
 */
export function getSubCareerKeyForArea(contestId: string, areaId?: string | null): string | undefined {
  if (!contestId || !areaId) return undefined;
  const key = `${contestId.toLowerCase()}:${areaId.toLowerCase()}`;
  return AREA_TO_SUB_CAREER_MAP[key];
}

/**
 * Obtém as sub-carreiras disponíveis para um concurso.
 */
export function getSubCareersForContest(contestId: string): string[] {
  return CONTEST_SUB_CAREER_MAP[contestId] || [];
}

/**
 * Obtém os capítulos de uma sub-carreira específica dentro de um concurso.
 * @param contestId - ID do concurso (minsa, med, minint)
 * @param subCareerKey - Chave da sub-carreira (ex: minsa-medico)
 */
export function getContestSubCareerChapters(contestId: string, subCareerKey: string): SubCareerChapter[] {
  const validSubCareers = getSubCareersForContest(contestId);
  if (!validSubCareers.includes(subCareerKey)) return [];
  return getSubCareerChapters(subCareerKey);
}

/**
 * Obtém os quizzes de uma sub-carreira específica dentro de um concurso.
 */
export function getContestSubCareerQuizzes(contestId: string, subCareerKey: string): SubCareerQuizQuestion[] {
  const validSubCareers = getSubCareersForContest(contestId);
  if (!validSubCareers.includes(subCareerKey)) return [];
  return getSubCareerQuizzes(subCareerKey);
}

/**
 * Obtém os knowledge gaps de uma sub-carreira específica dentro de um concurso.
 */
export function getContestSubCareerKnowledgeGaps(contestId: string, subCareerKey: string): SubCareerKnowledgeGap[] {
  const validSubCareers = getSubCareersForContest(contestId);
  if (!validSubCareers.includes(subCareerKey)) return [];
  return getSubCareerKnowledgeGaps(subCareerKey);
}

/**
 * Obtém um capítulo específico de uma sub-carreira pelo número.
 */
export function getContestSubCareerChapterByNumber(contestId: string, subCareerKey: string, chapterNumero: number): SubCareerChapter | undefined {
  const chapters = getContestSubCareerChapters(contestId, subCareerKey);
  return chapters.find(c => c.numero === chapterNumero);
}

export { listAllSubCareers, getSubCareersByMinistry };
