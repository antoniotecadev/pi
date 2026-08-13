// ──────────────────────────────────────────────────────────────
// app/api/premium/generate-code/route.ts
// API para gerar código de activação Premium (admin) — BD
// ──────────────────────────────────────────────────────────────

import { NextResponse } from 'next/server';
import { randomInt } from 'node:crypto';
import { Prisma } from '@prisma/client';
import prisma from '@/lib/prisma';
import { getAdminSessionUser, normalizePhone } from '@/lib/session';
import { checkRateLimit, getRequestClientKey } from '@/lib/rate-limit';

function generateCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(randomInt(chars.length));
  }
  return `ACT-${code}`;
}

export async function POST(request: Request) {
  try {
    const adminUser = await getAdminSessionUser();
    if (!adminUser) {
      return NextResponse.json({ success: false, error: 'Não autorizado' }, { status: 401 });
    }

    // Segunda camada para operações sensíveis: o script CLI envia o secret
    // no header x-admin-secret. Sem ele, a geração é recusada.
    const secret = process.env.ADMIN_SECRET;
    if (secret) {
      const headerSecret = request.headers.get('x-admin-secret') || '';
      if (headerSecret !== secret) {
        return NextResponse.json({ success: false, error: 'Não autorizado' }, { status: 401 });
      }
    }

    const rate = checkRateLimit(getRequestClientKey(request, 'premium-code-generate'), 20, 60 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json({ success: false, error: 'Limite de geração atingido. Tente mais tarde.' }, { status: 429, headers: { 'Retry-After': String(rate.retryAfter) } });
    }

    const body = await request.json();
    const phone = normalizePhone(String(body.phone || ''));
    const reference = String(body.reference || '').trim().slice(0, 200);

    if (!phone) {
      return NextResponse.json({ success: false, error: 'Telefone inválido.' }, { status: 400 });
    }
    if (!reference) {
      return NextResponse.json({ success: false, error: 'Referência é obrigatória.' }, { status: 400 });
    }

    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24h

    // Gerar código único contra a constraint UNIQUE da BD
    let stored;
    for (let attempt = 0; attempt < 5; attempt++) {
      try {
        stored = await prisma.premiumCode.create({
          data: {
            code: generateCode(),
            phone,
            reference,
            expiresAt,
          },
        });
        break;
      } catch (err) {
        if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') continue;
        throw err;
      }
    }

    if (!stored) {
      return NextResponse.json({ success: false, error: 'Não foi possível gerar um código único. Tente novamente.' }, { status: 500 });
    }

    // Registo de auditoria: quem gerou o código e para quem.
    try {
      await prisma.auditLog.create({
        data: {
          adminId: adminUser.id,
          targetUserId: null,
          action: 'generate_code',
          reason: `${stored.code} → ${phone}`,
        },
      })
    } catch (auditError) {
      console.error('Falha ao registar geração de código na auditoria:', auditError)
    }

    return NextResponse.json({
      success: true,
      code: stored.code,
      expiresAt: stored.expiresAt.toISOString(),
    });
  } catch (err) {
    console.error('Erro ao gerar código:', err);
    return NextResponse.json({ success: false, error: 'Erro interno do servidor' }, { status: 500 });
  }
}

// GET - listar códigos (admin)
export async function GET() {
  const adminUser = await getAdminSessionUser();
  if (!adminUser) {
    return NextResponse.json({ success: false, error: 'Não autorizado' }, { status: 401 });
  }

  const codes = await prisma.premiumCode.findMany({
    orderBy: { createdAt: 'desc' },
    take: 200,
  });

  return NextResponse.json({
    success: true,
    codes: codes.map((c) => ({
      code: c.code,
      phone: c.phone,
      reference: c.reference,
      createdAt: c.createdAt.toISOString(),
      expiresAt: c.expiresAt.toISOString(),
      usedAt: c.usedAt?.toISOString() ?? null,
      usedByDevice: c.usedByDevice,
    })),
  });
}
