// Lógica de exame isomórfica (servidor e cliente offline): tempos por
// pergunta, selecção equilibrada e correcção. Não importa dados do banco.

export type QuestionDifficulty = 'facil' | 'media' | 'dificil';
export type ExamTiming = 'auto' | 30 | 45 | 60 | 90;

export const EXAM_TIMINGS: ExamTiming[] = ['auto', 30, 45, 60, 90];
export const EXAM_SIZES = [10, 20, 40, 60, 100];
export const FREE_DIAGNOSTIC_SIZE = 10;
/** Meta de referência apresentada no relatório (não é uma nota oficial). */
export const EXAM_TARGET_PCT = 75;

const AUTO_SECONDS: Record<QuestionDifficulty, number> = { facil: 30, media: 45, dificil: 60 };

export function secondsFor(difficulty: QuestionDifficulty | undefined, timing: ExamTiming): number {
  if (timing !== 'auto') return timing;
  return AUTO_SECONDS[difficulty ?? 'media'];
}

export function isExamTiming(value: unknown): value is ExamTiming {
  return value === 'auto' || EXAM_TIMINGS.includes(Number(value) as ExamTiming);
}

/** Pergunta completa, com a matéria a que pertence. */
export interface PoolQuestion {
  id: string;
  pergunta: string;
  opcoes: { id: string; texto: string }[];
  correta: string;
  explicacao: string;
  referencia: string;
  dificuldade: QuestionDifficulty;
  materiaId: string;
  materia: string;
}

export function shuffleWith<T>(items: T[], random: (max: number) => number): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = random(i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** Selecção equilibrada entre matérias (round-robin aleatório). */
export function pickBalanced(
  pool: PoolQuestion[],
  materiaIds: string[],
  count: number,
  random: (max: number) => number,
): PoolQuestion[] {
  const byMateria = new Map<string, PoolQuestion[]>();
  for (const q of pool) {
    if (materiaIds.length > 0 && !materiaIds.includes(q.materiaId)) continue;
    const list = byMateria.get(q.materiaId) ?? [];
    list.push(q);
    byMateria.set(q.materiaId, list);
  }
  const pools = [...byMateria.values()].map((list) => shuffleWith(list, random));
  const picked: PoolQuestion[] = [];
  while (picked.length < count && pools.some((list) => list.length > 0)) {
    for (const list of shuffleWith(pools, random)) {
      const next = list.pop();
      if (next) picked.push(next);
      if (picked.length >= count) break;
    }
  }
  return shuffleWith(picked, random);
}

export type AnswerInput = { opcao?: unknown; tempo?: unknown };

export interface GradedQuestion {
  id: string;
  pergunta: string;
  materia: string;
  dificuldade: string;
  opcoes: { id: string; texto: string }[];
  escolhida: string | null;
  correta: string;
  acertou: boolean;
  tempo: number;
  limite: number;
  explicacao: string | null;
  referencia: string | null;
}

export interface GradeResult {
  score: number;
  total: number;
  pct: number;
  targetPct: number;
  atingiuMeta: boolean;
  duracaoSeg: number;
  timeouts: number;
  exits: number;
  porMateria: { materiaId: string; materia: string; certas: number; total: number; pct: number }[];
  perguntas: GradedQuestion[];
  explicacoesBloqueadas: boolean;
}

/** Corrige um exame. `timed=false` para treino (sem limite de tempo). */
export function gradeExam(
  questions: PoolQuestion[],
  answers: Record<string, AnswerInput>,
  options: { timing: ExamTiming; includeExplanations: boolean; exits?: number; timed?: boolean },
): GradeResult {
  const timed = options.timed !== false;
  const perMateria = new Map<string, { materiaId: string; materia: string; certas: number; total: number }>();
  let score = 0;
  let timeouts = 0;
  let duracaoSeg = 0;

  const perguntas = questions.map((question) => {
    const limite = timed ? secondsFor(question.dificuldade, options.timing) : 0;
    const answer = answers[question.id] ?? {};
    const escolhida = typeof answer.opcao === 'string' && question.opcoes.some((o) => o.id === answer.opcao) ? answer.opcao : null;
    const tempo = timed ? Math.max(0, Math.min(limite, Math.round(Number(answer.tempo) || limite))) : 0;
    const acertou = escolhida === question.correta;

    if (acertou) score += 1;
    if (!escolhida) timeouts += 1;
    duracaoSeg += tempo;

    const bucket = perMateria.get(question.materiaId) ?? { materiaId: question.materiaId, materia: question.materia, certas: 0, total: 0 };
    bucket.total += 1;
    if (acertou) bucket.certas += 1;
    perMateria.set(question.materiaId, bucket);

    return {
      id: question.id,
      pergunta: question.pergunta,
      materia: question.materia,
      dificuldade: question.dificuldade,
      opcoes: question.opcoes,
      escolhida,
      correta: question.correta,
      acertou,
      tempo,
      limite,
      explicacao: options.includeExplanations ? question.explicacao : null,
      referencia: options.includeExplanations ? question.referencia : null,
    };
  });

  const total = perguntas.length;
  const pct = total > 0 ? Math.round((score / total) * 100) : 0;
  return {
    score,
    total,
    pct,
    targetPct: EXAM_TARGET_PCT,
    atingiuMeta: pct >= EXAM_TARGET_PCT,
    duracaoSeg,
    timeouts,
    exits: Math.max(0, Math.min(999, Math.round(options.exits ?? 0))),
    porMateria: [...perMateria.values()]
      .map((m) => ({ ...m, pct: Math.round((m.certas / m.total) * 100) }))
      .sort((a, b) => a.pct - b.pct || b.total - a.total),
    perguntas,
    explicacoesBloqueadas: !options.includeExplanations,
  };
}
