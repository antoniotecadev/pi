import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import {
  createSession,
  isAdminLogin,
  normalizeBi,
  normalizePhone,
  setSessionCookie,
} from '@/lib/session'

function publicUser(u: {
  id: string
  phone: string
  bi: string | null
  name: string | null
  status: string
  accountType: string
  isPremium: boolean
  role: string
}) {
  return {
    id: u.id,
    phone: u.phone,
    bi: u.bi,
    name: u.name,
    status: u.status,
    accountType: u.accountType,
    isPremium: u.isPremium,
    role: u.role,
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const phone = normalizePhone(String(body.phone || ''))
    const bi = normalizeBi(String(body.bi || ''))

    if (!phone) {
      return NextResponse.json({ error: 'Número de telefone inválido. Use o formato 9XXXXXXXX ou +244 9XXXXXXXX.' }, { status: 400 })
    }
    if (!bi) {
      return NextResponse.json({ error: 'Número do BI inválido. Formato: 9 dígitos + 2 letras + 3 dígitos (ex: 000123456LA040).' }, { status: 400 })
    }

    const adminLogin = isAdminLogin(phone, bi)

    const usersWithBi = await prisma.user.findMany({
      where: { bi: { not: null } },
      select: { id: true, phone: true, bi: true },
    })
    const conflict = usersWithBi.find((u) => normalizeBi(String(u.bi)) === bi && u.phone !== phone)
    if (conflict) {
      return NextResponse.json({ error: 'Este número de BI já está registado por outro utilizador.' }, { status: 400 })
    }

    const existing = await prisma.user.findFirst({
      where: {
        OR: [{ phone }, { bi }],
      },
    })

    const user = existing
      ? await prisma.user.update({
          where: { id: existing.id },
          data: {
            phone,
            bi,
            lastLogin: new Date(),
            accesses: { increment: 1 },
            role: adminLogin ? 'ADMIN' : existing.role,
            status: adminLogin ? ('ACTIVE' as any) : (existing.status as any),
            accountType: adminLogin ? 'PREMIUM' : existing.accountType,
            isPremium: adminLogin ? true : existing.isPremium,
          },
        })
      : await prisma.user.create({
          data: {
            phone,
            bi,
            lastLogin: new Date(),
            accesses: 1,
            role: adminLogin ? 'ADMIN' : 'USER',
            // Keep the initial create compatible with clients generated before
            // the PENDING enum value was added. The status is set immediately
            // below through SQL after the row exists.
            status: 'ACTIVE' as any,
            accountType: adminLogin ? 'PREMIUM' : 'FREE',
            isPremium: adminLogin,
          },
        })

    if (!existing && !adminLogin) {
      await prisma.$executeRaw`UPDATE "User" SET "status" = 'PENDING'::"UserStatus" WHERE "id" = ${user.id}`
      user.status = 'PENDING' as unknown as typeof user.status
    }

    const { token, expiresAt } = await createSession(user.id)
    await setSessionCookie(token, expiresAt)

    return NextResponse.json({ ok: true, user: publicUser(user) })
  } catch (err) {
    console.error('[login]', err)
    return NextResponse.json({ error: 'Erro interno ao autenticar.' }, { status: 500 })
  }
}
