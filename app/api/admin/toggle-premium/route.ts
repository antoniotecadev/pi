import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getAdminSessionUser } from '@/lib/session'
import { PAYMENT_METHOD_IDS, PREMIUM_PRICE_KZ } from '@/lib/payments'

/**
 * Concede ou revoga o Premium. Ao conceder, regista sempre um Payment
 * (pagamento ou oferta); ao revogar, pode marcar o último pagamento como
 * reembolsado. Tudo numa transacção, com registo de auditoria.
 */
export async function POST(req: Request) {
  try {
    const admin = await getAdminSessionUser()
    if (!admin) return NextResponse.json({ error: 'unauth' }, { status: 401 })

    const body = await req.json().catch(() => ({}))
    const userId = String(body.userId || '')
    const makePremium = Boolean(body.makePremium)
    if (!/^[a-z0-9]{10,40}$/i.test(userId)) return NextResponse.json({ error: 'missing' }, { status: 400 })

    const users = await prisma.$queryRaw<{ id: string; status: string; username: string; phone: string }[]>`
      SELECT "id", "status"::text AS "status", "username", "phone"
      FROM "User"
      WHERE "id" = ${userId}
      LIMIT 1
    `
    const target = users[0]
    if (!target) return NextResponse.json({ error: 'not_found' }, { status: 404 })

    // ── Validação dos dados do pagamento ─────────────────────────
    let payment: { kind: 'PAID' | 'COMPLIMENTARY'; method: string; amountKz: number; reference: string | null; notes: string | null } | null = null
    if (makePremium) {
      const p = (body.payment ?? {}) as Record<string, unknown>
      const kind = p.kind === 'COMPLIMENTARY' ? 'COMPLIMENTARY' : 'PAID'
      const method = kind === 'COMPLIMENTARY' ? 'oferta' : String(p.method || '')
      const amountKz = kind === 'COMPLIMENTARY' ? 0 : Math.round(Number(p.amountKz ?? PREMIUM_PRICE_KZ))
      if (kind === 'PAID' && !PAYMENT_METHOD_IDS.includes(method)) {
        return NextResponse.json({ error: 'Escolhe o método de pagamento.' }, { status: 400 })
      }
      if (kind === 'PAID' && (!Number.isFinite(amountKz) || amountKz <= 0 || amountKz > 1_000_000)) {
        return NextResponse.json({ error: 'Valor inválido.' }, { status: 400 })
      }
      const notes = String(p.notes || '').trim().slice(0, 300) || null
      if (kind === 'COMPLIMENTARY' && !notes) {
        return NextResponse.json({ error: 'Indica o motivo da oferta.' }, { status: 400 })
      }
      payment = { kind, method, amountKz, reference: String(p.reference || '').trim().slice(0, 80) || null, notes }
    }
    const markRefunded = !makePremium && Boolean(body.markRefunded)

    await prisma.$transaction(async (tx) => {
      await tx.$executeRaw`
        UPDATE "User"
        SET
          "isPremium" = ${makePremium},
          "accountType" = ${makePremium ? 'PREMIUM' : 'FREE'}::"AccountType",
          "premiumActivatedAt" = ${makePremium ? new Date() : null},
          "status" = ${makePremium ? 'ACTIVE' : target.status}::"UserStatus"
        WHERE "id" = ${userId}
      `

      if (payment) {
        await tx.payment.create({
          data: {
            userId,
            usernameSnapshot: target.username,
            phoneSnapshot: target.phone,
            adminId: admin.id,
            ...payment,
          },
        })
      }

      if (markRefunded) {
        const last = await tx.payment.findFirst({
          where: { userId, kind: 'PAID', refundedAt: null },
          orderBy: { createdAt: 'desc' },
        })
        if (last) await tx.payment.update({ where: { id: last.id }, data: { refundedAt: new Date() } })
      }

      await tx.auditLog.create({
        data: {
          adminId: admin.id,
          targetUserId: userId,
          action: makePremium ? 'grant_premium' : 'revoke_premium',
          reason: makePremium
            ? payment?.kind === 'COMPLIMENTARY'
              ? `Oferta: ${payment.notes}`
              : `Pagamento ${payment?.amountKz} Kz via ${payment?.method}${payment?.reference ? ` (ref. ${payment.reference})` : ''}`
            : markRefunded ? 'Revogado com reembolso' : String(body.reason || 'Revogado pelo administrador').slice(0, 200),
        },
      })
    })

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('[toggle-premium]', err)
    return NextResponse.json({ error: 'internal' }, { status: 500 })
  }
}
