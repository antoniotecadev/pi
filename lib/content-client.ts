import type {
  ActiveContestInfo,
  ChapterProgress,
  ReaderChapterContent,
  QuizQuestion,
  SubCareerChapterMeta,
  SubCareerMeta,
} from '@/lib/content-types'

export interface ContestMeta {
  contestId: string
  activeContest: ActiveContestInfo
  chapters: ChapterProgress[]
  extraTitles: SubCareerChapterMeta[]
  subCareers: SubCareerMeta[]
}

const metaCache = new Map<string, Promise<ContestMeta | null>>()

export function fetchContestMeta(contestId: string): Promise<ContestMeta | null> {
  const cached = metaCache.get(contestId)
  if (cached) return cached

  const promise = fetch(`/api/content/meta?contestId=${encodeURIComponent(contestId)}`)
    .then((res) => (res.ok ? res.json() : null))
    .catch(() => null) as Promise<ContestMeta | null>

  metaCache.set(contestId, promise)
  return promise
}

export async function fetchChapterContent(
  contestId: string,
  numero: number,
  subCareerKey?: string | null,
): Promise<ReaderChapterContent | null> {
  try {
    const params = new URLSearchParams({ contestId, numero: String(numero) })
    if (subCareerKey) params.set('subCareerKey', subCareerKey)
    const res = await fetch(`/api/content/chapter?${params.toString()}`)
    if (!res.ok) return null
    const data = (await res.json()) as { content: ReaderChapterContent | null }
    return data.content
  } catch {
    return null
  }
}

export async function fetchQuizQuestions(
  contestId: string,
  chapterId: string,
  subCareerKey?: string | null,
): Promise<QuizQuestion[]> {
  try {
    const params = new URLSearchParams({ contestId, chapterId })
    if (subCareerKey) params.set('subCareerKey', subCareerKey)
    const res = await fetch(`/api/content/questions?${params.toString()}`)
    if (!res.ok) return []
    const data = (await res.json()) as { questions: QuizQuestion[] }
    return data.questions
  } catch {
    return []
  }
}