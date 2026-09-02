import { NextResponse } from 'next/server'
import { getContestChapterContent, getContestSubCareerChapterByNumber } from '@/data/contest-materials'
import { getPremiumSessionUser } from '@/lib/session'

const VALID_CONTEST_IDS = ['minint', 'med', 'minsa']

function isCleanId(value: string): boolean {
  return /^[a-z0-9-]{1,64}$/.test(value)
}

export async function GET(req: Request) {
  try {
    const user = await getPremiumSessionUser()
    const isPremium = Boolean(user)

    const url = new URL(req.url)
    const contestId = url.searchParams.get('contestId') || ''
    const numero = Number(url.searchParams.get('numero'))
    const subCareerKey = url.searchParams.get('subCareerKey') || null

    if (!isCleanId(contestId) || !VALID_CONTEST_IDS.includes(contestId)) {
      return NextResponse.json({ content: null, error: 'Concurso inválido.' }, { status: 400 })
    }
    if (!Number.isInteger(numero) || numero < 1 || numero > 100) {
      return NextResponse.json({ content: null, error: 'Capítulo inválido.' }, { status: 400 })
    }
    if (subCareerKey && !isCleanId(subCareerKey)) {
      return NextResponse.json({ content: null, error: 'Sub-carreira inválida.' }, { status: 400 })
    }

    // O plano gratuito dá acesso apenas ao 1.º capítulo de cada disciplina;
    // o resto é exclusivo Premium e é decidido aqui no servidor.
    if (!isPremium && numero !== 1) {
      return NextResponse.json({ content: null }, { status: 403 })
    }

    if (subCareerKey) {
      const subChapter = getContestSubCareerChapterByNumber(contestId, subCareerKey, numero)
      return NextResponse.json({ content: subChapter ?? null })
    }

    const chapterData = getContestChapterContent(contestId, numero)
    return NextResponse.json({ content: chapterData ?? null })
  } catch (err) {
    console.error('[GET /api/content/chapter]', err)
    return NextResponse.json({ content: null, error: 'Erro interno.' }, { status: 500 })
  }
}
