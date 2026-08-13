import { NextResponse } from 'next/server'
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

function formatDay(date: Date) {
  return date.toISOString().slice(0, 10)
}

function calculateStreak(createdAtValues: Date[]) {
  const uniqueDays = Array.from(new Set(createdAtValues.map(formatDay))).sort().reverse()
  if (uniqueDays.length === 0) return 0

  const today = new Date()
  const latest = new Date(`${uniqueDays[0]}T00:00:00.000Z`)
  const todayUTC = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate())
  if (Math.floor((todayUTC - latest.getTime()) / 86400000) > 1) return 0

  let streak = 1
  let previous = new Date(`${uniqueDays[0]}T00:00:00.000Z`)

  for (let index = 1; index < uniqueDays.length; index += 1) {
    const current = new Date(`${uniqueDays[index]}T00:00:00.000Z`)
    const expected = new Date(previous)
    expected.setUTCDate(expected.getUTCDate() - 1)

    if (current.toISOString().slice(0, 10) !== expected.toISOString().slice(0, 10)) {
      break
    }

    streak += 1
    previous = current
  }

  return streak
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
        user: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      where: { user: { isPremium: true } },
    })

    const grouped = new Map<string, { userId: string; name: string; results: number[]; createdAt: Date[] }>()

    for (const result of quizResults) {
      if (sessionUser && result.userId === sessionUser.id) {
        continue
      }

      const key = result.userId
      const current = grouped.get(key) || {
        userId: result.userId,
        name: result.user?.name?.trim() || '-----',
        results: [],
        createdAt: [],
      }

      current.results.push(result.pct)
      current.createdAt.push(result.createdAt)
      grouped.set(key, current)
    }

    const ranking: RankingEntry[] = Array.from(grouped.values())
      .map((entry, index) => {
        const quizAverage = Math.round(entry.results.reduce((sum, value) => sum + value, 0) / entry.results.length)
        const streak = calculateStreak(entry.createdAt)
        const xp = Math.round(entry.results.reduce((sum, value) => sum + value, 0) * 2 + streak * 25)

        return {
          id: publicRankingId(entry.userId),
          name: entry.name || '-----',
          location: '-----',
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
