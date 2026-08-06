import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getAdminSessionUser } from '@/lib/session'

export async function POST(req: Request) {
  try {
    const sessionUser = await getAdminSessionUser()
    if (!sessionUser) {
      return NextResponse.json({ error: 'unauth' }, { status: 401 })
    }

    const body = await req.json()
    const userId = String(body.userId || '')
    const makePremium = Boolean(body.makePremium)
    const adminId = sessionUser.id
    const reason = String(body.reason || '')

    if (!userId) return NextResponse.json({ error: 'missing' }, { status: 400 })

    const user = await prisma.user.findUnique({ where: { id: userId } })
    if (!user) return NextResponse.json({ error: 'not_found' }, { status: 404 })

    await prisma.user.update({
      where: { id: userId },
      data: {
        isPremium: makePremium,
        accountType: makePremium ? 'PREMIUM' : 'FREE',
        premiumActivatedAt: makePremium ? new Date() : null,
        status: makePremium ? 'ACTIVE' : 'PENDING',
      },
    })

    await prisma.auditLog.create({
      data: { adminId, targetUserId: userId, action: makePremium ? 'grant_premium' : 'revoke_premium', reason },
    })

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'internal' }, { status: 500 })
  }
}
