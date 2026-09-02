import { NextResponse } from 'next/server'
import { getContestChapterContent, getContestMaterialData, getContestSubCareerChapters } from '@/data/contest-materials'
import { getSubCareersForContest } from '@/data/contest-meta'
import type { SubCareerChapterMeta } from '@/lib/content-types'

const VALID_CONTEST_IDS = ['minint', 'med', 'minsa', 'agt', 'inss', 'bna', 'tribunal', 'inefop']

function isCleanId(value: string): boolean {
  return /^[a-z0-9-]{1,32}$/.test(value)
}

export async function GET(req: Request) {
  try {
    const url = new URL(req.url)
    const contestId = url.searchParams.get('contestId') || 'minint'

    if (!isCleanId(contestId) || !VALID_CONTEST_IDS.includes(contestId)) {
      return NextResponse.json({ error: 'Concurso inválido.' }, { status: 400 })
    }

    const data = getContestMaterialData(contestId)

    const subCareers = getSubCareersForContest(contestId).map((key) => ({
      key,
      chapters: getContestSubCareerChapters(contestId, key).map(({ id, numero, titulo, duracao }) => ({
        id,
        numero,
        titulo,
        duracao,
      })),
    }))

    // Inclui títulos de capítulos que existem no conteúdo mas ainda não foram
    // adicionados à lista principal do concurso (ex: capítulos extra).
    const chapters = [...data.chapters]
    const knownNumbers = new Set(chapters.map((c) => c.numero))
    const extraTitles: SubCareerChapterMeta[] = []
    for (let numero = 1; numero <= 60; numero += 1) {
      if (knownNumbers.has(numero)) continue
      const content = getContestChapterContent(contestId, numero)
      if (content) {
        extraTitles.push({ id: content.id, numero: content.numero, titulo: content.titulo, duracao: content.duracao })
      }
    }

    return NextResponse.json({
      contestId,
      activeContest: data.activeContest,
      chapters,
      extraTitles,
      subCareers,
    })
  } catch (err) {
    console.error('[GET /api/content/meta]', err)
    return NextResponse.json({ error: 'Erro interno.' }, { status: 500 })
  }
}
