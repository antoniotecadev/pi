import 'server-only';

import type { ReaderChapterContent } from '@/lib/content-types';

/**
 * Capítulos com pré-visualização gratuita, por concurso. No MININT são as 5
 * matérias obrigatórias: o plano gratuito lê o início de cada uma.
 * Nos restantes concursos mantém-se o 1.º capítulo completo.
 */
export const FREE_PREVIEW_CHAPTERS: Record<string, number[]> = {
  minint: [1, 2, 3, 4, 5],
};

/** Secções completas incluídas na pré-visualização (além da introdução). */
const PREVIEW_SECTIONS = 3;

const isHeading = (paragraph: string) =>
  paragraph.startsWith('**') && paragraph.endsWith('**') && !paragraph.slice(2, -2).includes('**');

/**
 * Corta o capítulo no servidor: o texto bloqueado nunca é enviado ao
 * cliente. Devolve apenas os títulos das secções restantes (curiosidade).
 */
export function buildChapterPreview(chapter: ReaderChapterContent): ReaderChapterContent {
  const paragraphs = chapter.conteudo.split('\n\n');
  const headingIndexes = paragraphs.flatMap((p, i) => (isHeading(p.trim()) ? [i] : []));

  let cut: number;
  if (headingIndexes.length > PREVIEW_SECTIONS) {
    cut = headingIndexes[PREVIEW_SECTIONS];
  } else {
    cut = Math.max(1, Math.floor(paragraphs.length * 0.4));
  }

  const lockedSections = paragraphs
    .slice(cut)
    .filter((p) => isHeading(p.trim()))
    .map((p) => p.trim().replace(/\*\*/g, ''));

  return {
    ...chapter,
    conteudo: paragraphs.slice(0, cut).join('\n\n'),
    preview: { lockedSections, totalSections: headingIndexes.length },
  };
}
