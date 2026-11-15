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
  freePreview?: number[]
}

const metaCache = new Map<string, Promise<ContestMeta | null>>()

// Fallback offline: quando não há rede, o conteúdo vem do pacote cifrado do
// aparelho (só existe para contas Premium). Um 403 do servidor NÃO activa o
// fallback: a decisão de acesso é sempre do servidor quando há ligação.
async function offlineContent(contestId: string) {
  if (typeof window === 'undefined') return null
  const { getOfflineContent } = await import('@/lib/offline/pack-client')
  return getOfflineContent(contestId)
}

export function fetchContestMeta(contestId: string): Promise<ContestMeta | null> {
  const cached = metaCache.get(contestId)
  if (cached) return cached

  const promise = fetch(`/api/content/meta?contestId=${encodeURIComponent(contestId)}`)
    .then((res) => (res.ok ? res.json() : null))
    .catch(async () => {
      // Sem rede: não guardar em cache o resultado offline, para que a
      // próxima chamada volte a tentar o servidor.
      metaCache.delete(contestId)
      const pack = await offlineContent(contestId)
      return (pack?.meta as ContestMeta | undefined) ?? null
    }) as Promise<ContestMeta | null>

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
    const pack = await offlineContent(contestId)
    if (!pack) return null
    const list = subCareerKey
      ? pack.subCareers.find((s) => s.key === subCareerKey)?.chapters ?? []
      : pack.chapterContents
    return (list.find((c) => c.numero === numero) as ReaderChapterContent | undefined) ?? null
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
    const pack = await offlineContent(contestId)
    if (!pack) return []
    const list = subCareerKey
      ? pack.subCareers.find((s) => s.key === subCareerKey)?.quizzes ?? []
      : pack.quizzes[chapterId] ?? []
    return list as QuizQuestion[]
  }
}