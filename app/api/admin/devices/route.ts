import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getAdminSessionUser } from '@/lib/session'
import { OFFLINE_MAX_DEVICES } from '@/lib/offline/server'

const isId = (value: string) => /^[a-z0-9]{10,40}$/i.test(value)

/** Lista os aparelhos com estudo offline de um utilizador. */
export async function GET(req: Request) {
  const admin = await getAdminSessionUser()
  if (!admin) return NextResponse.json({ error: 'unauth' }, { status: 401 })

  const userId = new URL(req.url).searchParams.get('userId') || ''
  if (!isId(userId)) return NextResponse.json({ error: 'missing' }, { status: 400 })

  const devices = await prisma.offlineDevice.findMany({
    where: { userId },
    orderBy: [{ revokedAt: 'asc' }, { lastSeen: 'desc' }],
    take: 20,
  })

  return NextResponse.json({
    maxDevices: OFFLINE_MAX_DEVICES,
    devices: devices.map((d) => ({
      id: d.id,
      label: d.label,
      createdAt: d.createdAt.toISOString(),
      lastSeen: d.lastSeen.toISOString(),
      revokedAt: d.revokedAt?.toISOString() ?? null,
    })),
  })
}

/**
 * Revoga um aparelho (ex: telemóvel perdido ou roubado). O lugar fica livre
 * e o pacote cifrado nesse aparelho é apagado na próxima ligação à internet.
 */
export async function POST(req: Request) {
  const admin = await getAdminSessionUser()
  if (!admin) return NextResponse.json({ error: 'unauth' }, { status: 401 })

  const body = await req.json().catch(() => ({}))
  const userId = String(body.userId || '')
  const deviceId = String(body.deviceId || '')
  if (!isId(userId) || !isId(deviceId)) return NextResponse.json({ error: 'missing' }, { status: 400 })

  const result = await prisma.offlineDevice.updateMany({
    where: { id: deviceId, userId, revokedAt: null },
    data: { revokedAt: new Date() },
  })
  if (result.count === 0) return NextResponse.json({ error: 'not_found' }, { status: 404 })

  await prisma.auditLog.create({
    data: { adminId: admin.id, targetUserId: userId, action: 'revoke_offline_device', reason: String(body.reason || '').slice(0, 200) || null },
  }).catch((err) => console.error('Falha ao registar revogação de aparelho:', err))

  return NextResponse.json({ ok: true })
}
