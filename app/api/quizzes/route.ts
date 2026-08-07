import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getActiveSessionUser, getPremiumSessionUser } from '@/lib/session'
import type { Prisma } from '@prisma/client'

const MAX_PER_USER = 200

function validateEntry(body: Record<string, unknown>) {
  const required: (keyof typeof body)[] = [
    'id',
    'contestId',
    'contestSigla',
    'chapterId',
    'chapterTitle',
    'score',
    'total',
    'pct',
    'passed',
    'duracaoSeg',
    'dataISO',
  ]
  if (!required.every((k) => body[k] !== undefined && body[k] !== null)) {
    return null
  }
  if (typeof body.id !== 'string' || !/^[\w-]{8,64}$/.test(body.id)) return null
  if (typeof body.score !== 'number' || typeof body.total !== 'number') return null
  if (!Array.isArray(body.perguntas)) return null
  return {
    id: body.id as string,
    contestId: String(body.contestId).slice(0, 64),
    contestSigla: String(body.contestSigla).slice(0, 16),
    areaId: body.areaId ? String(body.areaId).slice(0, 64) : null,
    chapterId: String(body.chapterId).slice(0, 64),
    chapterTitle: String(body.chapterTitle).slice(0, 200),
    score: Math.max(0, Math.min(1000, Math.round(body.score as number))),
    total: Math.max(1, Math.min(1000, Math.round(body.total as number))),
    pct: Math.max(0, Math.min(100, Math.round((body.pct as number) || 0))),
    passed: Boolean(body.passed),
    duracaoSeg: Math.max(0, Math.min(86400, Math.round((body.duracaoSeg as number) || 0))),
    dataISO: String(body.dataISO),
    perguntas: (body.perguntas as unknown[]).slice(0, 200),
  }
}

export async function GET() {
  const user = await getActiveSessionUser()
  if (!user) return NextResponse.json({ ok: false, error: 'Sessão necessária.' }, { status: 401 })

  const results = await prisma.quizResult.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
    take: MAX_PER_USER,
  })

  return NextResponse.json({
    ok: true,
    results: results.map((r) => ({
      id: r.id,
      contestId: r.contestId,
      contestSigla: r.contestSigla,
      areaId: r.areaId,
      chapterId: r.chapterId,
      chapterTitle: r.chapterTitle,
      score: r.score,
      total: r.total,
      pct: r.pct,
      passed: r.passed,
      duracaoSeg: r.duracaoSeg,
      dataISO: r.createdAt.toISOString(),
      perguntas: r.perguntas,
    })),
  })
}

export async function POST(req: Request) {
  try {
    const user = await getPremiumSessionUser()
    if (!user) return NextResponse.json({ ok: false, error: 'Acesso Premium necessário.' }, { status: 403 })

    const body = await req.json().catch(() => null)
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ ok: false, error: 'Corpo inválido.' }, { status: 400 })
    }

    const entry = validateEntry(body as Record<string, unknown>)
    if (!entry) {
      return NextResponse.json({ ok: false, error: 'Dados do quiz inválidos.' }, { status: 400 })
    }

    const createdAt = new Date(entry.dataISO)
    const storeData = {
      contestId: entry.contestId,
      contestSigla: entry.contestSigla,
      areaId: entry.areaId,
      chapterId: entry.chapterId,
      chapterTitle: entry.chapterTitle,
      score: entry.score,
      total: entry.total,
      pct: entry.pct,
      passed: entry.passed,
      duracaoSeg: entry.duracaoSeg,
      perguntas: entry.perguntas as Prisma.InputJsonValue,
    }
    const stored = await prisma.quizResult.upsert({
      where: { id: entry.id },
      update: { ...storeData, createdAt: Number.isNaN(createdAt.getTime()) ? new Date() : createdAt },
      create: {
        id: entry.id,
        userId: user.id,
        ...storeData,
        createdAt: Number.isNaN(createdAt.getTime()) ? new Date() : createdAt,
      },
    })

    return NextResponse.json({ ok: true, result: stored.id })
  } catch (err) {
    console.error('[POST /api/quizzes]', err)
    return NextResponse.json({ ok: false, error: 'Erro interno ao guardar o quiz.' }, { status: 500 })
  }
}
