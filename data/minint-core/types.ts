import type { QuestionDifficulty, QuizQuestion, ReaderChapterContent } from '@/lib/content-types';

/**
 * Módulo obrigatório do tronco comum do concurso do MININT.
 * Conteúdo servido apenas pelo servidor (API com verificação de plano).
 */
export interface MinintCoreModule {
  /** Identificador estável, usado também como chapterId dos quizzes. */
  id: string;
  /** Nome curto da matéria (relatórios de desempenho). */
  materia: string;
  chapter: ReaderChapterContent;
  questions: QuizQuestion[];
  /**
   * Pontos que dependem de legislação susceptível de alteração recente e
   * devem ser confirmados no Diário da República antes de cada edição do
   * concurso.
   */
  verificar: string[];
}

type Letter = 'a' | 'b' | 'c' | 'd';

/** Constrói uma pergunta de escolha múltipla com 4 opções (a–d). */
export function q(
  modulo: string,
  id: string,
  dificuldade: QuestionDifficulty,
  pergunta: string,
  opcoes: [string, string, string, string],
  correta: Letter,
  explicacao: string,
  referencia: string,
): QuizQuestion {
  const fullId = `${modulo}-${id}`;
  // As opções são escritas com a correcta em qualquer posição; aqui são
  // reordenadas de forma determinística (pelo id) para que a letra da
  // resposta certa fique distribuída e não revele padrões.
  const correctText = opcoes['abcd'.indexOf(correta)];
  const shuffled = seededShuffle(opcoes, fullId);
  return {
    id: fullId,
    modulo,
    dificuldade,
    pergunta,
    opcoes: shuffled.map((texto, index) => ({ id: 'abcd'[index], texto })),
    correta: 'abcd'[shuffled.indexOf(correctText)],
    explicacao,
    trecho: referencia,
    referencia,
  };
}

function seededShuffle<T>(items: readonly T[], seed: string): T[] {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const random = () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
