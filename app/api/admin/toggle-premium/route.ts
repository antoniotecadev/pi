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

    // Use raw SQL here because older generated Prisma Clients cannot decode
    // users whose status is the newer PENDING enum value.
    const users = await prisma.$queryRaw<{ id: string; status: string }[]>`
      SELECT "id", "status"::text AS "status"
      FROM "User"
      WHERE "id" = ${userId}
      LIMIT 1
    `
    if (users.length === 0) return NextResponse.json({ error: 'not_found' }, { status: 404 })

    await prisma.$executeRaw`
      UPDATE "User"
      SET
        "isPremium" = ${makePremium},
        "accountType" = ${makePremium ? 'PREMIUM' : 'FREE'}::"AccountType",
        "premiumActivatedAt" = ${makePremium ? new Date() : null},
        "status" = ${makePremium ? 'ACTIVE' : users[0].status}::"UserStatus"
      WHERE "id" = ${userId}
    `

    // A alteração do Premium não deve falhar apenas porque o registo de
    // auditoria está indisponível (por exemplo, durante uma migração).
    let auditLogged = true
    try {
      await prisma.auditLog.create({
        data: { adminId, targetUserId: userId, action: makePremium ? 'grant_premium' : 'revoke_premium', reason },
      })
    } catch (auditError) {
      auditLogged = false
      console.error('Falha ao registar alteração de Premium na auditoria:', auditError)
    }

    return NextResponse.json({ ok: true, auditLogged })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'internal' }, { status: 500 })
  }
}
