import { NextResponse } from 'next/server'
import { PUBLISHED_CONTEST_IDS } from '@/data/contest-meta'
import { getContestQuizQuestions, getContestSubCareerQuizzes } from '@/data/contest-materials'
import { getPremiumSessionUser } from '@/lib/session'

const FREE_PREVIEW_COUNT = 2
// Só concursos publicados (conteúdo revisto).
const VALID_CONTEST_IDS = PUBLISHED_CONTEST_IDS

function isCleanId(value: string): boolean {
  return /^[a-z0-9-]{1,64}$/.test(value)
}

export async function GET(req: Request) {
  try {
    const user = await getPremiumSessionUser()
    const isPremium = Boolean(user)

    const url = new URL(req.url)
    const contestId = url.searchParams.get('contestId') || ''
    const chapterId = url.searchParams.get('chapterId') || ''
    const subCareerKey = url.searchParams.get('subCareerKey') || null

    if (!isCleanId(contestId) || !VALID_CONTEST_IDS.includes(contestId)) {
      return NextResponse.json({ questions: [], error: 'Concurso inválido.' }, { status: 400 })
    }
    if (!isCleanId(chapterId)) {
      return NextResponse.json({ questions: [], error: 'Capítulo inválido.' }, { status: 400 })
    }
    if (subCareerKey && !isCleanId(subCareerKey)) {
      return NextResponse.json({ questions: [], error: 'Sub-carreira inválida.' }, { status: 400 })
    }

    let questions = subCareerKey
      ? getContestSubCareerQuizzes(contestId, subCareerKey)
      : getContestQuizQuestions(contestId, chapterId)

    // Mini-quizzes básicos (2 perguntas) para o plano gratuito; o acesso
    // completo às perguntas é decidido aqui no servidor.
    if (!isPremium) {
      questions = questions.slice(0, FREE_PREVIEW_COUNT)
    }

    return NextResponse.json({ questions })
  } catch (err) {
    console.error('[GET /api/content/questions]', err)
    return NextResponse.json({ questions: [], error: 'Erro interno.' }, { status: 500 })
  }
}
