// ──────────────────────────────────────────────────────────────
// app/api/premium/validate-code/route.ts
// Valida código de activação Premium (server-side, BD)
// ──────────────────────────────────────────────────────────────

import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSessionUser, normalizePhone } from '@/lib/session';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const code = String(body.code || '').toUpperCase().trim();
    const phone = normalizePhone(String(body.phone || ''));
    const fingerprint = String(body.fingerprint || 'unknown').slice(0, 200);

    if (!/^ACT-[A-Z0-9]{6}$/.test(code)) {
      return NextResponse.json({ valid: false, error: 'Código de activação inválido. Use o formato ACT-XXXXXX.' });
    }

    if (!phone) {
      return NextResponse.json({ valid: false, error: 'Telefone é obrigatório.' });
    }

    const storedCode = await prisma.premiumCode.findUnique({ where: { code } });

    if (!storedCode) {
      return NextResponse.json({ valid: false, error: 'Código de activação não encontrado. Verifique se o código está correcto.' });
    }

    if (storedCode.usedAt !== null) {
      return NextResponse.json({ valid: false, error: 'Este código de activação já foi utilizado. Cada código só pode ser usado uma vez.' });
    }

    if (new Date() > storedCode.expiresAt) {
      return NextResponse.json({ valid: false, error: 'Este código de activação expirou. Solicite um novo código via WhatsApp.' });
    }

    if (storedCode.phone !== phone) {
      return NextResponse.json({ valid: false, error: 'Este código não corresponde ao seu número de telefone. Verifique o código ou contacte o suporte.' });
    }

    // Marcar código como usado
    const sessionUser = await getSessionUser();
    const targetUserId = sessionUser ? sessionUser.id : undefined;

    await prisma.premiumCode.update({
      where: { id: storedCode.id },
      data: {
        usedAt: new Date(),
        usedByDevice: fingerprint,
        ...(targetUserId ? { userId: targetUserId } : {}),
      },
    });

    // Ligar premium ao utilizador (sessão atual ou criar/atualizar por telefone)
    let user = sessionUser && sessionUser.phone === phone
      ? sessionUser
      : await prisma.user.findUnique({ where: { phone } });

    if (!user) {
      user = await prisma.user.create({ data: { phone } });
    }

    await prisma.user.update({
      where: { id: user.id },
      data: {
        isPremium: true,
        premiumActivatedAt: new Date(),
        accountType: 'PREMIUM',
      },
    });

    return NextResponse.json({
      valid: true,
      phone: storedCode.phone,
      user: {
        id: user.id,
        phone: user.phone,
        bi: user.bi,
        name: user.name,
        isPremium: true,
        role: user.role,
      },
    });
  } catch (err) {
    console.error('Erro ao validar código:', err);
    return NextResponse.json({ valid: false, error: 'Erro interno do servidor. Tente novamente.' }, { status: 500 });
  }
}