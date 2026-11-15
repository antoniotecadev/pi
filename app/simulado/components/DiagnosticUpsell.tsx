'use client';

import React from 'react';
import Link from 'next/link';
import { BookOpen, Check, Lock, Sparkles, TrendingUp, WifiOff } from 'lucide-react';
import { PREMIUM_PRICE } from '@/lib/premium';
import type { ExamReport } from './types';

interface Props {
  report: ExamReport;
  isLoggedIn: boolean;
}

const BENEFITS = [
  { icon: <BookOpen size={15} />, text: 'As 5 matérias do concurso completas, com destaque dos artigos mais cobrados' },
  { icon: <Check size={15} />, text: 'Todas as perguntas comentadas, com a explicação e a fonte legal' },
  { icon: <TrendingUp size={15} />, text: 'Simulados ilimitados com tempo por pergunta e relatório de evolução' },
  { icon: <WifiOff size={15} />, text: 'Estudo offline: matérias e simulados sem gastar dados móveis' },
];

/**
 * Conversão após o diagnóstico gratuito. Princípios: só números reais, sem
 * escassez inventada; mostrar a lacuna concreta do candidato e o caminho.
 */
export default function DiagnosticUpsell({ report, isLoggedIn }: Props) {
  const weak = report.porMateria.filter((m) => m.pct < report.targetPct);
  const gap = Math.max(0, report.targetPct - report.pct);
  const wrong = report.total - report.score;
  const stats = report.stats;

  return (
    <section className="rounded-2xl border-2 border-primary/30 bg-card p-5 space-y-4">
      <div>
        <p className="text-xs font-extrabold uppercase tracking-wider text-primary flex items-center gap-1.5">
          <Sparkles size={13} /> O que este diagnóstico revela
        </p>
        <h2 className="mt-1.5 text-lg font-extrabold leading-snug">
          {gap > 0
            ? `Acertaste ${report.pct}%. Para estares preparado, a meta recomendada é ${report.targetPct}%: faltam-te ${gap} pontos.`
            : `Acertaste ${report.pct}%: estás acima da meta recomendada. Agora é manter o nível num exame completo.`}
        </h2>
        {weak.length > 0 && (
          <p className="mt-2 text-sm leading-relaxed text-foreground/90">
            Estás a perder mais pontos em <strong>{weak.slice(0, 2).map((m) => m.materia).join(' e ')}</strong>.
            {wrong > 0 && ` Erraste ${wrong} de ${report.total} perguntas, e cada pergunta conta no dia da prova.`}
          </p>
        )}
      </div>

      {/* Comparação com dados reais (só com amostra suficiente) */}
      {(stats?.diagnosticAvgPct != null || stats?.premiumAvgPct != null) && (
        <div className="grid grid-cols-2 gap-2 text-center">
          {stats?.diagnosticAvgPct != null && (
            <div className="rounded-xl bg-muted/60 p-3">
              <p className="text-xl font-extrabold tabular-nums">{stats.diagnosticAvgPct}%</p>
              <p className="text-[11px] text-muted-foreground leading-tight">média de quem fez este diagnóstico ({stats.windowDays} dias)</p>
            </div>
          )}
          {stats?.premiumAvgPct != null && (
            <div className="rounded-xl bg-primary/10 p-3">
              <p className="text-xl font-extrabold tabular-nums text-primary">{stats.premiumAvgPct}%</p>
              <p className="text-[11px] text-muted-foreground leading-tight">média nos simulados de quem treina com Premium</p>
            </div>
          )}
        </div>
      )}

      {/* Curiosity gap: perguntas difíceis das matérias fracas */}
      {report.teasers && report.teasers.length > 0 && (
        <div>
          <p className="text-sm font-extrabold">Perguntas difíceis que ainda não treinaste</p>
          <ul className="mt-2 space-y-2">
            {report.teasers.map((teaser) => (
              <li key={teaser.pergunta} className="rounded-xl border border-border p-3">
                <p className="text-[11px] font-bold text-muted-foreground">{teaser.materia} · Difícil</p>
                <p className="mt-0.5 text-sm font-semibold leading-snug">{teaser.pergunta}</p>
                <p className="mt-1.5 flex items-center gap-1.5 text-xs text-primary font-bold">
                  <Lock size={12} /> Opções, resposta e explicação no Premium
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}

      <ul className="space-y-2">
        {BENEFITS.map((benefit) => (
          <li key={benefit.text} className="flex gap-2.5 text-sm leading-snug">
            <span className="mt-0.5 shrink-0 text-primary">{benefit.icon}</span>
            {benefit.text}
          </li>
        ))}
      </ul>

      <div>
        <Link
          href="/premium-access-payment-screen"
          className="w-full min-h-13 rounded-xl bg-primary text-primary-foreground py-3.5 text-sm font-extrabold flex items-center justify-center gap-2"
        >
          Desbloquear tudo por {PREMIUM_PRICE}
        </Link>
        <p className="mt-2 text-center text-[11px] text-muted-foreground">
          Pagamento único por Multicaixa Express, Unitel Money ou transferência. Activação manual confirmada pela equipa.
        </p>
        {!isLoggedIn && (
          <Link href="/entrar?next=/simulado" className="mt-3 block text-center text-sm font-bold text-primary underline underline-offset-2">
            Ou cria uma conta grátis para guardar o teu progresso
          </Link>
        )}
      </div>
    </section>
  );
}
