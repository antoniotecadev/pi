import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import {
  createSession,
  isAdminLogin,
  setSessionCookie,
  normalizeBi,
  normalizePhone,
  MAX_OTP_ATTEMPTS,
} from '@/lib/session'

function publicUser(u: { id: string; phone: string; bi: string | null; name: string | null; isPremium: boolean; role: string }) {
  return {
    id: u.id,
    phone: u.phone,
    bi: u.bi,
    name: u.name,
    isPremium: u.isPremium,
    role: u.role,
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const phone = normalizePhone(String(body.phone || ''))
    const bi = body.bi ? normalizeBi(String(body.bi)) : null
    const code = String(body.code || '').trim()

    if (!phone || !code) {
      return NextResponse.json({ error: 'Telefone e código são obrigatórios.' }, { status: 400 })
    }

    const ver = await prisma.phoneVerification.findFirst({
      where: { phone, consumed: false },
      orderBy: { createdAt: 'desc' },
    })

    if (!ver) return NextResponse.json({ error: 'Não existe código pendente para este telefone. Peça um novo código.' }, { status: 400 })
    if (ver.expiresAt < new Date()) return NextResponse.json({ error: 'Código expirado. Peça um novo código.' }, { status: 400 })
    if (ver.attempts >= MAX_OTP_ATTEMPTS) {
      return NextResponse.json({ error: 'Muitas tentativas. Peça um novo código.' }, { status: 429 })
    }

    if (ver.code !== code) {
      await prisma.phoneVerification.update({
        where: { id: ver.id },
        data: { attempts: { increment: 1 } },
      })
      return NextResponse.json({ error: 'Código incorrecto.' }, { status: 400 })
    }

    await prisma.phoneVerification.update({ where: { id: ver.id }, data: { consumed: true } })

    const linkedBi = bi ?? ver.bi ?? null
    const adminLogin = isAdminLogin(phone)
    // Prevenção: não permitir criar um novo utilizador se o BI já estiver
    // registado por outro utilizador (mesmo que esteja em formato diferente).
    if (linkedBi) {
      const usersWithBi = await prisma.user.findMany({ where: { bi: { not: null } }, select: { id: true, phone: true, bi: true } })
      const conflict = usersWithBi.find((u) => normalizeBi(String(u.bi)) === linkedBi && u.phone !== phone)
      if (conflict) {
        return NextResponse.json({ error: 'Este número de BI já está registado por outro utilizador.' }, { status: 400 })
      }
    }

    const existing = await prisma.user.findFirst({
      where: {
        OR: [{ phone }, ...(linkedBi ? [{ bi: linkedBi }] : [])],
      },
    })

    const user = existing
      ? await prisma.user.update({
          where: { id: existing.id },
          data: {
            phone,
            bi: linkedBi ?? existing.bi,
            lastLogin: new Date(),
            accesses: { increment: 1 },
            role: adminLogin ? 'ADMIN' : existing.role,
          },
        })
      : await prisma.user.create({
          data: {
            phone,
            bi: linkedBi,
            lastLogin: new Date(),
            accesses: 1,
            role: adminLogin ? 'ADMIN' : 'USER',
            status: 'ACTIVE',
          },
        })

    const { token, expiresAt } = await createSession(user.id)
    await setSessionCookie(token, expiresAt)

    return NextResponse.json({ ok: true, user: publicUser(user) })
  } catch (err) {
    console.error('[verify-otp]', err)
    return NextResponse.json({ error: 'Erro interno ao verificar o código.' }, { status: 500 })
  }
}
