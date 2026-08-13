import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getAdminSessionUser } from '@/lib/session'

export async function GET(request: Request) {
  try {
    const sessionUser = await getAdminSessionUser()
    if (!sessionUser) {
      return NextResponse.json({ logs: [] }, { status: 401 })
    }

    const logs = await prisma.auditLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 200,
    })

    return NextResponse.json({
      logs: logs.map((l) => ({
        id: l.id,
        adminId: l.adminId,
        targetUserId: l.targetUserId,
        action: l.action,
        reason: l.reason,
        ip: l.ip,
        createdAt: l.createdAt.toISOString(),
      })),
    })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ logs: [] })
  }
}