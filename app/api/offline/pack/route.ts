import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getPremiumSessionUser } from '@/lib/session';
import { checkRateLimit } from '@/lib/rate-limit';
import {
  buildPackContent,
  deviceIdFor,
  encryptForDevice,
  OFFLINE_CONTESTS,
  OFFLINE_MAX_DEVICES,
  OFFLINE_PACK_TTL_DAYS,
  OFFLINE_PACK_VERSION,
  packAad,
  parseDevicePublicKey,
} from '@/lib/offline/server';

/**
 * Entrega o pacote de estudo offline, cifrado para o aparelho que o pede.
 * Só é entregue depois de confirmar no servidor que a conta é Premium.
 */
export async function POST(req: Request) {
  const user = await getPremiumSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'O estudo offline é exclusivo do plano Premium.', needsPremium: true }, { status: 403 });
  }

  const rate = checkRateLimit(`offline-pack:${user.id}`, 20, 60 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json({ error: 'Demasiados descarregamentos. Tenta mais tarde.' }, { status: 429, headers: { 'Retry-After': String(rate.retryAfter) } });
  }

  const body = await req.json().catch(() => ({}));
  const contestId = String(body.contestId || 'minint');
  if (!OFFLINE_CONTESTS.includes(contestId)) {
    return NextResponse.json({ error: 'Concurso inválido.' }, { status: 400 });
  }
  const publicKey = parseDevicePublicKey(body.publicKey);
  if (!publicKey) {
    return NextResponse.json({ error: 'Chave do aparelho inválida.' }, { status: 400 });
  }
  const deviceId = deviceIdFor(publicKey);
  const label = String(body.label || '').slice(0, 80) || null;

  // ── Registo e limite de aparelhos ───────────────────────────
  const existing = await prisma.offlineDevice.findUnique({ where: { keyHash: deviceId } });
  if (existing && (existing.userId !== user.id || existing.revokedAt)) {
    // Chave de outra conta ou revogada: o cliente deve gerar uma nova.
    return NextResponse.json({ error: 'Este aparelho precisa de ser registado novamente.', resetDeviceKey: true }, { status: 409 });
  }

  if (!existing) {
    const active = await prisma.offlineDevice.findMany({
      where: { userId: user.id, revokedAt: null },
      orderBy: { lastSeen: 'asc' },
    });
    if (active.length >= OFFLINE_MAX_DEVICES) {
      if (!body.replaceOldest) {
        return NextResponse.json({
          error: `A tua conta já tem ${OFFLINE_MAX_DEVICES} aparelhos com estudo offline.`,
          needsDeviceReplace: true,
          devices: active.map((d) => ({ label: d.label, lastSeen: d.lastSeen.toISOString() })),
        }, { status: 409 });
      }
      const toRevoke = active.slice(0, active.length - OFFLINE_MAX_DEVICES + 1);
      await prisma.offlineDevice.updateMany({
        where: { id: { in: toRevoke.map((d) => d.id) } },
        data: { revokedAt: new Date() },
      });
    }
    await prisma.offlineDevice.create({ data: { userId: user.id, keyHash: deviceId, label } });
  } else {
    await prisma.offlineDevice.update({ where: { id: existing.id }, data: { lastSeen: new Date(), ...(label ? { label } : {}) } });
  }

  // ── Pacote cifrado ──────────────────────────────────────────
  const issuedAt = Date.now();
  const expiresAt = issuedAt + OFFLINE_PACK_TTL_DAYS * 24 * 60 * 60 * 1000;
  // A licença (utilizador, aparelho, validade) vai DENTRO do texto cifrado e
  // autenticado: alterá-la invalida a decifragem.
  const plaintext = JSON.stringify({
    v: OFFLINE_PACK_VERSION,
    license: { userId: user.id, deviceId, contestId, issuedAt, expiresAt },
    content: buildPackContent(contestId),
  });

  try {
    const sealed = encryptForDevice(publicKey, packAad(deviceId, contestId), plaintext, { gzip: body.gzip === true });
    return NextResponse.json({
      v: OFFLINE_PACK_VERSION,
      deviceId,
      contestId,
      issuedAt,
      expiresAt,
      sizeBytes: plaintext.length,
      ...sealed,
    });
  } catch (err) {
    console.error('[offline/pack]', err);
    return NextResponse.json({ error: 'Chave do aparelho inválida.', resetDeviceKey: true }, { status: 400 });
  }
}
