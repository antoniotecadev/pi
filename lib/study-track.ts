// Percurso de estudo escolhido pelo candidato, partilhado entre o painel,
// o leitor e o roteiro:
//  - 'core': matérias do concurso (no MININT, as 5 obrigatórias + complementares)
//  - 'area': capítulos específicos da área/carreira escolhida (PNA, SIC, …)

export type StudyTrack = 'core' | 'area';

const KEY = 'preparacao_study_track';

/** No MININT começa-se pelas matérias obrigatórias; nos outros, pela área. */
export function defaultTrack(contestId: string): StudyTrack {
  return contestId === 'minint' ? 'core' : 'area';
}

export function readStudyTrack(contestId: string): StudyTrack {
  try {
    const saved = localStorage.getItem(`${KEY}_${contestId}`);
    if (saved === 'core' || saved === 'area') return saved;
  } catch {
    // armazenamento indisponível
  }
  return defaultTrack(contestId);
}

export function writeStudyTrack(contestId: string, track: StudyTrack) {
  try {
    localStorage.setItem(`${KEY}_${contestId}`, track);
  } catch {
    // armazenamento indisponível
  }
}
