import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getAdminSessionUser } from '@/lib/session'

const PERIODS: Record<string, number | null> = { '7': 7, '30': 30, '90': 90, all: null }

/** Lista de pagamentos/ofertas e totais do período (só administrador). */
export async function GET(req: Request) {
  const admin = await getAdminSessionUser()
  if (!admin) return NextResponse.json({ error: 'unauth' }, { status: 401 })

  const periodParam = new URL(req.url).searchParams.get('period') || '30'
  const days = periodParam in PERIODS ? PERIODS[periodParam] : 30
  const where = days ? { createdAt: { gte: new Date(Date.now() - days * 24 * 60 * 60 * 1000) } } : {}

  const payments = await prisma.payment.findMany({ where, orderBy: { createdAt: 'desc' }, take: 1000 })

  const valid = payments.filter((p) => p.kind === 'PAID' && !p.refundedAt)
  const byMethod = new Map<string, { method: string; count: number; totalKz: number }>()
  for (const p of valid) {
    const entry = byMethod.get(p.method) ?? { method: p.method, count: 0, totalKz: 0 }
    entry.count += 1
    entry.totalKz += p.amountKz
    byMethod.set(p.method, entry)
  }

  return NextResponse.json({
    period: periodParam in PERIODS ? periodParam : '30',
    totals: {
      revenueKz: valid.reduce((sum, p) => sum + p.amountKz, 0),
      paid: valid.length,
      complimentary: payments.filter((p) => p.kind === 'COMPLIMENTARY').length,
      refunded: payments.filter((p) => p.refundedAt).length,
      refundedKz: payments.filter((p) => p.refundedAt).reduce((sum, p) => sum + p.amountKz, 0),
    },
    byMethod: [...byMethod.values()].sort((a, b) => b.totalKz - a.totalKz),
    payments: payments.map((p) => ({
      id: p.id,
      createdAt: p.createdAt.toISOString(),
      username: p.usernameSnapshot,
      phone: p.phoneSnapshot,
      kind: p.kind,
      method: p.method,
      amountKz: p.amountKz,
      reference: p.reference,
      notes: p.notes,
      refundedAt: p.refundedAt?.toISOString() ?? null,
    })),
  })
}
