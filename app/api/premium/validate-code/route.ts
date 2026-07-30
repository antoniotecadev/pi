// ──────────────────────────────────────────────────────────────
// app/api/premium/validate-code/route.ts
// API para validar código de activação Premium (server-side)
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
    const { code, phone, fingerprint } = body;

    // Validar formato do código (server-side também)
    if (!code || !/^ACT-[A-Z0-9]{6}$/i.test(code)) {
      return NextResponse.json({
        valid: false,
        error: 'Código de activação inválido. Use o formato ACT-XXXXX.',
      });
    }

    if (!phone) {
      return NextResponse.json({
        valid: false,
        error: 'Telefone é obrigatório.',
      });
    }

    const codes = readCodes();
    const normalizedCode = code.toUpperCase();

    // Procurar o código no armazenamento
    const storedCode = codes.find(c => c.code === normalizedCode);

    if (!storedCode) {
      return NextResponse.json({
        valid: false,
        error: 'Código de activação não encontrado. Verifique se o código está correcto.',
      });
    }

    // Verificar se já foi usado
    if (storedCode.usedAt !== null) {
      return NextResponse.json({
        valid: false,
        error: 'Este código de activação já foi utilizado. Cada código só pode ser usado uma vez.',
      });
    }

    // Verificar se expirou (24h)
    const now = new Date();
    const expiresAt = new Date(storedCode.expiresAt);
    if (now > expiresAt) {
      return NextResponse.json({
        valid: false,
        error: 'Este código de activação expirou. Solicite um novo código via WhatsApp.',
      });
    }

    // Verificar se o telefone corresponde ao código gerado
    // NOTA: O telefone vem do pendingActivation, que foi preenchido pelo utilizador
    // O código foi gerado com o telefone que o admin viu no WhatsApp
    // Se não bater, pode ser fraude ou erro
    const cleanPhone = phone.replace(/\D/g, '');
    const cleanStoredPhone = storedCode.phone.replace(/\D/g, '');
    
    if (cleanPhone !== cleanStoredPhone) {
      return NextResponse.json({
        valid: false,
        error: 'Este código não corresponde ao seu número de telefone. Verifique o código ou contacte o suporte.',
      });
    }

    // Marcar código como usado
    storedCode.usedAt = now.toISOString();
    storedCode.usedByDevice = fingerprint || 'unknown';
    writeCodes(codes);

    return NextResponse.json({
      valid: true,
      phone: storedCode.phone,
    });
  } catch (err) {
    console.error('Erro ao validar código:', err);
    return NextResponse.json(
      { valid: false, error: 'Erro interno do servidor. Tente novamente.' },
      { status: 500 }
    );
  }
}
