import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { sendSmsMock } from '@/lib/sms'

function generateCode() {
  return Math.floor(100000 + Math.random() * 900000).toString()
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const phone = String(body.phone || '').trim()
    if (!phone) return NextResponse.json({ error: 'phone required' }, { status: 400 })

    const code = generateCode()
    const expiresAt = new Date(Date.now() + 1000 * 60 * 10) // 10 min

    await prisma.phoneVerification.create({
      data: {
        phone,
        code,
        expiresAt,
      },
    })

    await sendSmsMock(phone, code)

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'internal' }, { status: 500 })
  }
}
