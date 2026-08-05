import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const phone = String(body.phone || '').trim()
    const code = String(body.code || '').trim()
    if (!phone || !code) return NextResponse.json({ error: 'phone+code required' }, { status: 400 })

    const ver = await prisma.phoneVerification.findFirst({
      where: { phone, code, consumed: false },
      orderBy: { createdAt: 'desc' },
    })
    if (!ver) return NextResponse.json({ error: 'invalid' }, { status: 400 })
    if (ver.expiresAt < new Date()) return NextResponse.json({ error: 'expired' }, { status: 400 })

    await prisma.phoneVerification.update({ where: { id: ver.id }, data: { consumed: true } })

    // create or update user
    let user = await prisma.user.findUnique({ where: { phone } })
    if (!user) {
      user = await prisma.user.create({ data: { phone } })
    }

    await prisma.user.update({ where: { id: user.id }, data: { lastLogin: new Date(), accesses: { increment: 1 } } })

    // For now return user object; session integration will be added with NextAuth later.
    const refreshed = await prisma.user.findUnique({ where: { id: user.id } })
    return NextResponse.json({ ok: true, user: refreshed })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'internal' }, { status: 500 })
  }
}
