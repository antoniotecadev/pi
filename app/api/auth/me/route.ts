import { NextResponse } from 'next/server'
import { getSessionUser } from '@/lib/session'

export async function GET() {
  const user = await getSessionUser()
  if (!user) return NextResponse.json({ ok: false, user: null }, { status: 401 })

  return NextResponse.json({
    ok: true,
    user: {
      id: user.id,
      username: user.username,
      phone: user.phone,
      name: user.name,
      status: user.status,
      accountType: user.accountType,
      isPremium: user.isPremium,
      role: user.role,
    },
  })
}