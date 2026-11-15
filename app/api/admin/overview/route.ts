import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getAdminSessionUser } from '@/lib/session'
import { PREMIUM_PRICE_KZ } from '@/lib/payments'

// Preço actual (os pagamentos antigos guardam o valor que foi realmente pago).
const REVENUE_PER_PREMIUM_USER = PREMIUM_PRICE_KZ

type AdminOverviewUser = {
  id: string
  createdAt: Date
  status: string
  isPremium: boolean
  accountType: string
  accesses: number
  role: string
  premiumActivatedAt: Date | null
}

function totalUsersNonAdmin(users: AdminOverviewUser[]) {
  return users.filter((u) => u.role !== 'ADMIN').length
}

function daysAgo(n: number) {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  d.setDate(d.getDate() - n)
  return d
}

export async function GET() {
  try {
    const sessionUser = await getAdminSessionUser()
    if (!sessionUser) {
      return NextResponse.json({ error: 'unauth' }, { status: 401 })
    }

    // Read enum columns as text so this endpoint also works while a local
    // Prisma client is older than the database enum (which includes PENDING).
    const users = await prisma.$queryRaw<AdminOverviewUser[]>`
      SELECT
        "id",
        "createdAt",
        "status"::text AS "status",
        "isPremium",
        "accountType"::text AS "accountType",
        "accesses",
        "role"::text AS "role",
        "premiumActivatedAt"
      FROM "User"
    `

    const totalUsers = users.length
    const activeUsers = users.filter((u) => u.status === 'ACTIVE').length
    // Receita real: soma dos pagamentos registados (tabela Payment), sem
    // ofertas nem reembolsos. Contas Premium = Premium activas sem o admin.
    const premiumUsers = users.filter((u) => u.isPremium && u.role !== 'ADMIN').length
    const payments = await prisma.payment.findMany({
      where: { kind: 'PAID', refundedAt: null },
      select: { amountKz: true, createdAt: true },
    })
    const paidBetween = (from: Date, to?: Date) =>
      payments.filter((p) => p.createdAt >= from && (!to || p.createdAt < to))
    const sumKz = (list: { amountKz: number }[]) => list.reduce((sum, p) => sum + p.amountKz, 0)
    const activations7d = paidBetween(daysAgo(7)).length
    const activations30d = paidBetween(daysAgo(30)).length
    const conversionPct = totalUsersNonAdmin(users) > 0 ? Math.round((premiumUsers / totalUsersNonAdmin(users)) * 1000) / 10 : 0
    const bannedUsers = users.filter((u) => u.status === 'BANNED').length
    const totalAccesses = users.reduce((sum, u) => sum + u.accesses, 0)

    const newUsersToday = users.filter((u) => u.createdAt >= daysAgo(0)).length
    const newUsers7d = users.filter((u) => u.createdAt >= daysAgo(7)).length
    const newUsers7dPrev = users.filter((u) => u.createdAt >= daysAgo(14) && u.createdAt < daysAgo(7)).length
    const newUsers30d = users.filter((u) => u.createdAt >= daysAgo(30)).length
    const newUsers30dPrev = users.filter((u) => u.createdAt >= daysAgo(60) && u.createdAt < daysAgo(30)).length

    const growthPct7d = newUsers7dPrev > 0 ? Math.round(((newUsers7d - newUsers7dPrev) / newUsers7dPrev) * 100) : newUsers7d > 0 ? 100 : 0
    const growthPct30d = newUsers30dPrev > 0 ? Math.round(((newUsers30d - newUsers30dPrev) / newUsers30dPrev) * 100) : newUsers30d > 0 ? 100 : 0

    const dailyRegistrations = Array.from({ length: 14 }, (_, i) => {
      const day = daysAgo(13 - i)
      const nextDay = new Date(day)
      nextDay.setDate(nextDay.getDate() + 1)
      const count = users.filter((u) => u.createdAt >= day && u.createdAt < nextDay).length
      const dayPayments = paidBetween(day, nextDay)
      return {
        dia: day.toLocaleDateString('pt-AO', { day: '2-digit', month: '2-digit' }),
        registos: count,
        activacoes: dayPayments.length,
        receita: sumKz(dayPayments),
      }
    })

    return NextResponse.json({
      totalUsers,
      activeUsers,
      premiumUsers,
      bannedUsers,
      totalAccesses,
      newUsersToday,
      newUsers7d,
      newUsers30d,
      growthPct7d,
      growthPct30d,
      revenuePerPremiumUser: REVENUE_PER_PREMIUM_USER,
      estimatedRevenue: sumKz(payments),
      activations7d,
      activations30d,
      conversionPct,
      revenue7d: sumKz(paidBetween(daysAgo(7))),
      revenue30d: sumKz(paidBetween(daysAgo(30))),
      dailyRegistrations,
    })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'internal' }, { status: 500 })
  }
}
