import { NextResponse } from 'next/server';
import { getPublicExamStats } from '@/lib/exam/stats';

/** Estatísticas reais e agregadas para prova social (null = amostra insuficiente). */
export async function GET() {
  return NextResponse.json(await getPublicExamStats('minint'));
}
