import { NextResponse } from 'next/server';
import bank from '@/data/cataloged-questions.json';
import { getPremiumSessionUser } from '@/lib/session';

// Plano gratuito: amostra fixa e pequena por categoria. O seed é ignorado para
// que não seja possível enumerar o banco completo variando o pedido.
const FREE_LIMIT_PER_CATEGORY = 5;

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
  const premiumUser = await getPremiumSessionUser()
  const isPremium = Boolean(premiumUser)
  const access = { tier: isPremium ? ('premium' as const) : ('free' as const), freeLimit: FREE_LIMIT_PER_CATEGORY }

  const url = new URL(req.url);
  const category = url.searchParams.get('category');
  const seed = isPremium ? (url.searchParams.get('seed') || 'default') : 'free';
  const requested = Math.max(1, Number(url.searchParams.get('limit')) || 8);
  const limit = Math.min(isPremium ? 20 : FREE_LIMIT_PER_CATEGORY, requested);

  if (!category) {
    return NextResponse.json({
      total: questionBank.total,
      categories: Object.entries(questionBank.categories).map(([id, data]) => ({ id, ...data, total: questionBank.questions[id]?.length || 0 })),
      access,
    });
  }

  const entries = Object.hasOwn(questionBank.questions, category) ? questionBank.questions[category] : undefined;
  if (!entries) return NextResponse.json({ error: 'Categoria não encontrada.' }, { status: 404 });

  const offset = isPremium ? stableOffset(seed, entries.length) : 0;
  const questions = Array.from({ length: Math.min(limit, entries.length) }, (_, index) => entries[(offset + index) % entries.length]);
  return NextResponse.json({ category, label: questionBank.categories[category]?.label || category, questions, access });
}
