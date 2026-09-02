import { NextResponse } from 'next/server';
import bank from '@/data/cataloged-questions.json';
import { getActiveSessionUser } from '@/lib/session';

type CatalogedQuestion = {
  id: string;
  pergunta: string;
  opcoes: { id: string; texto: string }[];
  correta: string;
  explicacao: string;
  trecho: string;
  categoria: string;
};

const questionBank = bank as {
  total: number;
  categories: Record<string, { label: string; recommendedFor: string[] }>;
  questions: Record<string, CatalogedQuestion[]>;
};

function stableOffset(value: string, length: number) {
  if (length === 0) return 0;
  let hash = 0;
  for (const char of value) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return hash % length;
}

export async function GET(req: Request) {
  const user = await getActiveSessionUser()
  const access = { tier: user?.isPremium ? ('premium' as const) : ('free' as const) }

  const url = new URL(req.url);
  const category = url.searchParams.get('category');
  const seed = url.searchParams.get('seed') || 'default';
  const limit = Math.min(20, Math.max(1, Number(url.searchParams.get('limit') || 8)));

  if (!category) {
    return NextResponse.json({
      total: questionBank.total,
      categories: Object.entries(questionBank.categories).map(([id, data]) => ({ id, ...data, total: questionBank.questions[id]?.length || 0 })),
      access,
    });
  }

  const entries = questionBank.questions[category];
  if (!entries) return NextResponse.json({ error: 'Categoria não encontrada.' }, { status: 404 });

  const offset = stableOffset(seed, entries.length);
  const questions = Array.from({ length: Math.min(limit, entries.length) }, (_, index) => entries[(offset + index) % entries.length]);
  return NextResponse.json({ category, label: questionBank.categories[category]?.label || category, questions, access });
}
