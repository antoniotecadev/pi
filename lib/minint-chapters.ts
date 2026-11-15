// Capítulos do MININT no leitor: id (gravado no histórico) → número e matéria.
// Mantém-se em sincronia com data/minint-core (os ids não mudam).
export const MININT_CHAPTERS: Record<string, { numero: number; materia: string }> = {
  'minint-historia': { numero: 1, materia: 'História de Angola' },
  'minint-org-politica': { numero: 2, materia: 'Organização Política e Administrativa' },
  'minint-adm-publica': { numero: 3, materia: 'Administração Pública' },
  'minint-organizacao': { numero: 4, materia: 'Organização do MININT' },
  'minint-patriotismo': { numero: 5, materia: 'Patriotismo e Cidadania' },
  'minint-cap-02': { numero: 6, materia: 'Polícia Nacional e Direitos Humanos' },
  'minint-cap-03': { numero: 7, materia: 'Disciplina' },
  'minint-cap-04': { numero: 8, materia: 'Probidade Pública' },
};

/** Endereço para rever um resultado: o capítulo no leitor ou o simulado. */
export function reviewHrefFor(chapterId: string): string {
  if (chapterId === 'simulado-oficial') return '/simulado';
  const chapter = MININT_CHAPTERS[chapterId];
  return chapter ? `/smart-reader-interface?capitulo=${chapter.numero}` : '/smart-reader-interface';
}
