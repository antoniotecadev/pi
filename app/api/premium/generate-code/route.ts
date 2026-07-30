// ──────────────────────────────────────────────────────────────
// app/api/premium/generate-code/route.ts
// API para gerar código de activação Premium (admin)
// ──────────────────────────────────────────────────────────────

import { NextResponse } from 'next/server';
import { readFileSync, writeFileSync } from 'fs';
import path from 'path';

const CODES_FILE = path.join(process.cwd(), 'data', 'premium-codes.json');

interface StoredCode {
  code: string;
  phone: string;
  reference: string;
  createdAt: string;
  expiresAt: string;
  usedAt: string | null;
  usedByDevice: string | null;
}

function generateCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `ACT-${code}`;
}

function readCodes(): StoredCode[] {
  try {
    const raw = readFileSync(CODES_FILE, 'utf-8');
    const data = JSON.parse(raw);
    return data.codes || [];
  } catch {
    return [];
  }
}

function writeCodes(codes: StoredCode[]): void {
  writeFileSync(CODES_FILE, JSON.stringify({ codes }, null, 2), 'utf-8');
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { phone, reference, adminKey } = body;

    // Validação simples de admin key
    // NOTA: Em produção, usar autenticação real (JWT, session, etc.)
    if (adminKey !== process.env.ADMIN_KEY && process.env.NODE_ENV === 'production') {
      return NextResponse.json(
        { success: false, error: 'Não autorizado' },
        { status: 401 }
      );
    }

    if (!phone || !reference) {
      return NextResponse.json(
        { success: false, error: 'Telefone e referência são obrigatórios' },
        { status: 400 }
      );
    }

    const codes = readCodes();
    
    // Gerar código único (não repetir)
    let code: string;
    do {
      code = generateCode();
    } while (codes.some(c => c.code === code && c.usedAt === null));

    const now = new Date();
    const expiresAt = new Date(now.getTime() + 24 * 60 * 60 * 1000); // 24h

    const storedCode: StoredCode = {
      code,
      phone,
      reference,
      createdAt: now.toISOString(),
      expiresAt: expiresAt.toISOString(),
      usedAt: null,
      usedByDevice: null,
    };

    codes.push(storedCode);
    writeCodes(codes);

    return NextResponse.json({
      success: true,
      code,
      expiresAt: expiresAt.toISOString(),
    });
  } catch (err) {
    console.error('Erro ao gerar código:', err);
    return NextResponse.json(
      { success: false, error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

// GET - listar códigos (admin)
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const adminKey = searchParams.get('adminKey');

  if (adminKey !== process.env.ADMIN_KEY && process.env.NODE_ENV === 'production') {
    return NextResponse.json(
      { success: false, error: 'Não autorizado' },
      { status: 401 }
    );
  }

  const codes = readCodes();
  return NextResponse.json({ success: true, codes });
}
