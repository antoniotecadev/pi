/**
 * Concursos publicados (conteúdo revisto). Os restantes ficam escondidos em
 * toda a plataforma e as APIs recusam-nos. Para publicar outro concurso,
 * basta acrescentá-lo aqui depois de rever o conteúdo.
 */
export const PUBLISHED_CONTEST_IDS = ['minint'];
export const DEFAULT_CONTEST_ID = 'minint';

export function isPublishedContest(contestId: string | null | undefined): contestId is string {
  return Boolean(contestId) && PUBLISHED_CONTEST_IDS.includes(contestId as string);
}

/** Concurso válido para usar: o pedido, se publicado; senão o padrão. */
export function normalizeContestId(contestId: string | null | undefined): string {
  return isPublishedContest(contestId) ? contestId : DEFAULT_CONTEST_ID;
}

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

export function getSubCareerKeyForArea(contestId: string, areaId?: string | null): string | undefined {
  if (!contestId || !areaId) return undefined;
  const key = `${contestId.toLowerCase()}:${areaId.toLowerCase()}`;
  return AREA_TO_SUB_CAREER_MAP[key];
}

export function getSubCareersForContest(contestId: string): string[] {
  return CONTEST_SUB_CAREER_MAP[contestId] || [];
}