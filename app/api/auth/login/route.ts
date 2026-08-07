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

    const usersWithBi = await prisma.$queryRaw<{ id: string; phone: string; bi: string | null }[]>`
      SELECT "id", "phone", "bi"
      FROM "User"
      WHERE "bi" IS NOT NULL
    `
    const conflict = usersWithBi.find((u) => normalizeBi(String(u.bi)) === bi && u.phone !== phone)
    if (conflict) {
      return NextResponse.json({ error: 'Este número de BI já está registado por outro utilizador.' }, { status: 400 })
    }

    const existingRows = await prisma.$queryRaw<{
      id: string;
      phone: string;
      bi: string | null;
      name: string | null;
      status: string;
      accountType: string;
      isPremium: boolean;
      role: string;
    }[]>`
      SELECT
        "id",
        "phone",
        "bi",
        "name",
        "status"::text AS "status",
        "accountType"::text AS "accountType",
        "isPremium",
        "role"::text AS "role"
      FROM "User"
      WHERE "phone" = ${phone} OR "bi" = ${bi}
      LIMIT 1
    `
    const existing = existingRows[0] ?? null

    const user = existing
      ? await (async () => {
          const role = adminLogin ? 'ADMIN' : existing.role
          // Login e Premium são estados independentes. Uma conta gratuita
          // continua activa e pode usar o conteúdo gratuito normalmente.
          // Normalizamos contas antigas que foram criadas como PENDING.
          const status = adminLogin || existing.isPremium || existing.status === 'PENDING'
            ? 'ACTIVE'
            : existing.status
          const accountType = adminLogin ? 'PREMIUM' : existing.accountType
          const isPremium = adminLogin || existing.isPremium

          await prisma.$executeRaw`
            UPDATE "User"
            SET
              "phone" = ${phone},
              "bi" = ${bi},
              "lastLogin" = ${new Date()},
              "accesses" = "accesses" + 1,
              "role" = ${role}::"Role",
              "status" = ${status}::"UserStatus",
              "accountType" = ${accountType}::"AccountType",
              "isPremium" = ${isPremium}
            WHERE "id" = ${existing.id}
          `

          return {
            ...existing,
            phone,
            bi,
            status,
            accountType,
            isPremium,
            role,
          }
        })()
      : await prisma.user.create({
          data: {
            phone,
            bi,
            lastLogin: new Date(),
            accesses: 1,
            role: adminLogin ? 'ADMIN' : 'USER',
            status: 'ACTIVE',
            accountType: adminLogin ? 'PREMIUM' : 'FREE',
            isPremium: adminLogin,
          },
        })

    const { token, expiresAt } = await createSession(user.id)
    await setSessionCookie(token, expiresAt)

    return NextResponse.json({ ok: true, user: publicUser(user) })
  } catch (err) {
    console.error('[login]', err)
    return NextResponse.json({ error: 'Erro interno ao autenticar.' }, { status: 500 })
  }
}
