import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getAdminSessionUser } from '@/lib/session'

/**
 * Repõe o PIN de um utilizador (ex: esqueceu o PIN e confirmou a identidade
 * pelo suporte). O PIN fica vazio e o utilizador cria um novo no próximo
 * login; todas as sessões abertas dessa conta são terminadas.
 */
export async function POST(req: Request) {
  try {
    const admin = await getAdminSessionUser()
    if (!admin) return NextResponse.json({ error: 'unauth' }, { status: 401 })

    const body = await req.json().catch(() => ({}))
    const userId = String(body.userId || '')
    if (!/^[a-z0-9]{10,40}$/i.test(userId)) {
      return NextResponse.json({ error: 'missing' }, { status: 400 })
    }

    const updated = await prisma.$executeRaw`
      UPDATE "User"
      SET "pinHash" = NULL, "pinFailedAttempts" = 0, "pinLockedUntil" = NULL
      WHERE "id" = ${userId}
    `
    if (updated !== 1) return NextResponse.json({ error: 'not_found' }, { status: 404 })

    await prisma.session.deleteMany({ where: { userId } })
    await prisma.auditLog.create({
      data: { adminId: admin.id, targetUserId: userId, action: 'reset_pin', reason: String(body.reason || '').slice(0, 200) || null },
    }).catch((auditError) => console.error('Falha ao registar reposição de PIN:', auditError))

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('[reset-pin]', err)
    return NextResponse.json({ error: 'internal' }, { status: 500 })
  }
}
