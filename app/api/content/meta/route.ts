import { NextResponse } from 'next/server'
import { getContestChapterContent, getContestMaterialData, getContestSubCareerChapters } from '@/data/contest-materials'
import { getSubCareersForContest, PUBLISHED_CONTEST_IDS } from '@/data/contest-meta'
import type { SubCareerChapterMeta } from '@/lib/content-types'
import { FREE_PREVIEW_CHAPTERS } from '@/lib/content-preview'

// Só concursos publicados (conteúdo revisto).
const VALID_CONTEST_IDS = PUBLISHED_CONTEST_IDS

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
    // Só enviamos a estrutura dos capítulos; o progresso é sempre do próprio
    // utilizador (guardado localmente), nunca valores de demonstração.
    const chapters = data.chapters.map(({ id, numero, titulo }, index) => ({
      id,
      numero,
      titulo,
      concluido: false,
      atual: index === 0,
      progresso: index === 0 ? 0 : undefined,
    }))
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
      // Capítulos que o plano gratuito pode abrir (pré-visualização).
      freePreview: FREE_PREVIEW_CHAPTERS[contestId] ?? [1],
    })
  } catch (err) {
    console.error('[GET /api/content/meta]', err)
    return NextResponse.json({ error: 'Erro interno.' }, { status: 500 })
  }
}
