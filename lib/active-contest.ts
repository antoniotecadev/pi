import { DEFAULT_CONTEST_ID, isPublishedContest } from '@/data/contest-meta';

const CONTEST_KEY = 'preparacao_active_contest';
const AREA_KEYS = ['preparacao_active_area', 'preparacao_active_sub_career'];

/**
 * Concurso activo guardado no aparelho. Se for um concurso não publicado
 * (ex: escolhido antes de ser escondido), passa para o concurso padrão e
 * limpa a área antiga, que pertencia ao outro concurso.
 */
export function readActiveContest(): string {
  if (typeof window === 'undefined') return DEFAULT_CONTEST_ID;
  try {
    const saved = localStorage.getItem(CONTEST_KEY);
    if (isPublishedContest(saved)) return saved;
    localStorage.setItem(CONTEST_KEY, DEFAULT_CONTEST_ID);
    if (saved) AREA_KEYS.forEach((key) => localStorage.removeItem(key));
  } catch {
    // armazenamento indisponível
  }
  return DEFAULT_CONTEST_ID;
}
