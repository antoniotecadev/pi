import { NextResponse } from 'next/server'
import { angolaDayKey, streakFromDayKeys } from '@/lib/local-date'

/** Mínimo de quizzes para entrar no ranking (evita que um único 100% fique em 1.º). */
const MIN_RESULTS_TO_RANK = 3
import prisma from '@/lib/prisma'
import { getActiveSessionUser } from '@/lib/session'
import { createHash } from 'node:crypto'

type RankingEntry = {
  id: string
  name: string
  location: string
  quizAverage: number
  streak: number
  xp: number
  avatarSeed: string
}

function calculateStreak(createdAtValues: Date[]) {
  // Dias na hora de Angola (UTC+1), não em UTC.
  return streakFromDayKeys(createdAtValues.map((d) => angolaDayKey(d)), angolaDayKey(new Date()))
}

function getAvatarSeed(name: string, fallbackIndex: number) {
  const firstLetter = name.replace(/[^\p{L}\p{N}]/gu, '').trim().charAt(0).toUpperCase()
  if (firstLetter) return firstLetter
  return String.fromCharCode(65 + (fallbackIndex % 26))
}

function publicRankingId(userId: string): string {
  return createHash('sha256').update(userId).digest('hex').slice(0, 12)
}

export async function GET() {
  try {
    // O ranking é uma funcionalidade comunitária e deve estar disponível
    // para contas gratuitas. Apenas é necessário estar autenticado e activo.
    const sessionUser = await getActiveSessionUser()
    if (!sessionUser) {
      return NextResponse.json({ ranking: [], error: 'Sessão necessária.' }, { status: 401 })
    }

    const quizResults = await prisma.quizResult.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        userId: true,
        pct: true,
        createdAt: true,
      },
      // Ranking anónimo: nunca se lê o nome nem o telefone dos candidatos.
      // Últimos 90 dias, com limite de leitura.
      where: { user: { isPremium: true }, createdAt: { gte: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000) } },
      take: 5000,
    })

    const grouped = new Map<string, { userId: string; name: string; results: number[]; createdAt: Date[] }>()

    for (const result of quizResults) {
      if (sessionUser && result.userId === sessionUser.id) {
        continue
      }

      const key = result.userId
      const current = grouped.get(key) || {
        userId: result.userId,
        name: `Candidato #${publicRankingId(result.userId).slice(0, 4).toUpperCase()}`,
        results: [],
        createdAt: [],
      }

      current.results.push(result.pct)
      current.createdAt.push(result.createdAt)
      grouped.set(key, current)
    }

    const ranking: RankingEntry[] = Array.from(grouped.values())
      .filter((entry) => entry.results.length >= MIN_RESULTS_TO_RANK)
      .map((entry, index) => {
        const quizAverage = Math.round(entry.results.reduce((sum, value) => sum + value, 0) / entry.results.length)
        const streak = calculateStreak(entry.createdAt)
        const xp = Math.round(entry.results.reduce((sum, value) => sum + value, 0) * 2 + streak * 25)

        return {
          id: publicRankingId(entry.userId),
          name: entry.name || '-----',
          location: '',
          quizAverage,
          streak,
          xp,
          avatarSeed: getAvatarSeed(entry.name, index),
        }
      })
      .sort((a, b) => b.quizAverage - a.quizAverage || b.xp - a.xp)
      .slice(0, 25)

    return NextResponse.json({ ranking })
  } catch (error) {
    console.error('Failed to build ranking', error)
    return NextResponse.json({ ranking: [] }, { status: 500 })
  }
}
