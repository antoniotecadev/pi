import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getActiveSessionUser } from '@/lib/session';

/**
 * Revalidação online da licença offline. O cliente chama-a sempre que há
 * ligação; se a resposta for inválida, apaga os pacotes do aparelho.
 */
export async function GET(req: Request) {
  const deviceId = new URL(req.url).searchParams.get('deviceId') || '';
  if (!/^[a-f0-9]{40}$/.test(deviceId)) {
    return NextResponse.json({ valid: false, reason: 'device' }, { status: 400 });
  }

  const user = await getActiveSessionUser();
  if (!user) return NextResponse.json({ valid: false, reason: 'session' }, { status: 401 });
  if (!user.isPremium) return NextResponse.json({ valid: false, reason: 'premium' });

  const device = await prisma.offlineDevice.findUnique({ where: { keyHash: deviceId } });
  if (!device || device.userId !== user.id || device.revokedAt) {
    return NextResponse.json({ valid: false, reason: 'device' });
  }

  await prisma.offlineDevice.update({ where: { id: device.id }, data: { lastSeen: new Date() } });
  return NextResponse.json({ valid: true, userId: user.id });
}

/** Liberta o lugar do aparelho (ex: ao terminar sessão). */
export async function DELETE(req: Request) {
  const user = await getActiveSessionUser();
  if (!user) return NextResponse.json({ ok: false }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const deviceId = String(body.deviceId || '');
  if (!/^[a-f0-9]{40}$/.test(deviceId)) return NextResponse.json({ ok: false }, { status: 400 });

  await prisma.offlineDevice.updateMany({
    where: { keyHash: deviceId, userId: user.id, revokedAt: null },
    data: { revokedAt: new Date() },
  });
  return NextResponse.json({ ok: true });
}
