import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { sendSms } from '@/lib/sms'
import {
  createSession,
  isAdminLogin,
  normalizeBi,
  normalizePhone,
  setSessionCookie,
  OTP_TTL_MS,
  OTP_RESEND_COOLDOWN_MS,
} from '@/lib/session'

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const phone = normalizePhone(String(body.phone || ''))
    const bi = body.bi ? normalizeBi(String(body.bi)) : null

    if (!phone) return NextResponse.json({ error: 'Número de telefone inválido. Use o formato 9XXXXXXXX ou +244 9XXXXXXXX.' }, { status: 400 })
    if (body.bi && !bi) return NextResponse.json({ error: 'Número do BI inválido. Formato: 9 dígitos + 2 letras + 3 dígitos (ex: 000123456LA040).' }, { status: 400 })

    if (isAdminLogin(phone, bi)) {
      const user = await prisma.user.upsert({
        where: { phone },
        create: {
          phone,
          bi,
          name: 'Administrador',
          lastLogin: new Date(),
          accesses: 1,
          role: 'ADMIN',
        },
        update: {
          bi: bi ?? undefined,
          lastLogin: new Date(),
          accesses: { increment: 1 },
          role: 'ADMIN',
        },
      })

      const { token, expiresAt } = await createSession(user.id)
      await setSessionCookie(token, expiresAt)

      return NextResponse.json({
        ok: true,
        adminLogin: true,
        user: {
          id: user.id,
          phone: user.phone,
          bi: user.bi,
          name: user.name,
          isPremium: user.isPremium,
          role: user.role,
        },
      })
    }

    const recent = await prisma.phoneVerification.findFirst({
      where: { phone },
      orderBy: { createdAt: 'desc' },
    })
    if (recent && recent.createdAt.getTime() > Date.now() - OTP_RESEND_COOLDOWN_MS) {
      return NextResponse.json({ error: 'Aguarde 1 minuto antes de pedir um novo código.' }, { status: 429 })
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString()
    const expiresAt = new Date(Date.now() + OTP_TTL_MS)

    await prisma.phoneVerification.create({
      data: {
        phone,
        code,
        bi: bi ?? undefined,
        expiresAt,
      },
    })

    await sendSms(phone, code)

    return NextResponse.json({
      ok: true,
      expiresInSec: OTP_TTL_MS / 1000,
      ...(process.env.NODE_ENV !== 'production' ? { devCode: code } : {}),
    })
  } catch (err) {
    console.error('[send-otp]', err)
    return NextResponse.json({ error: 'Erro interno ao enviar o código.' }, { status: 500 })
  }
}
