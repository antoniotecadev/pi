import 'server-only';

import type { ChapterProgress, QuizQuestion, ReaderChapterContent } from '@/lib/content-types';
import { historiaModule } from './historia';
import { organizacaoPoliticaModule } from './organizacao-politica';
import { administracaoPublicaModule } from './administracao-publica';
import { minintOrganizacaoModule } from './minint-organizacao';
import { patriotismoModule } from './patriotismo';
import { complementaryChapters, complementaryQuizzes } from './complementares';
import type { MinintCoreModule } from './types';

export type { MinintCoreModule } from './types';

/**
 * As 5 matérias obrigatórias do concurso do MININT, por ordem do programa.
 * São os capítulos 1 a 5 do concurso; os complementares são o 6.º em diante.
 */
export const MININT_CORE_MODULES: MinintCoreModule[] = [
  historiaModule,
  organizacaoPoliticaModule,
  administracaoPublicaModule,
  minintOrganizacaoModule,
  patriotismoModule,
];

export const minintChapterContents: ReaderChapterContent[] = [
  ...MININT_CORE_MODULES.map((module) => module.chapter),
  ...complementaryChapters,
];

export const minintChapterList: ChapterProgress[] = minintChapterContents.map((chapter, index) => ({
  id: chapter.id,
  numero: chapter.numero,
  titulo: chapter.titulo,
  concluido: false,
  atual: index === 0,
}));

export const minintQuizQuestions: Record<string, QuizQuestion[]> = {
  ...Object.fromEntries(MININT_CORE_MODULES.map((module) => [module.id, module.questions])),
  ...complementaryQuizzes,
};

/** Todas as perguntas das 5 matérias obrigatórias (para simulados mistos). */
export function getMinintCoreQuestionPool(): QuizQuestion[] {
  return MININT_CORE_MODULES.flatMap((module) => module.questions);
}
