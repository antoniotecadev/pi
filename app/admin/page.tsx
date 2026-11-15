"use client";

import React, { useEffect, useState } from "react";
import {
  Users,
  UserCheck,
  Wallet,
  TrendingUp,
  TrendingDown,
  Minus,
  Sparkles,
  Activity,
  CalendarDays,
  Ban,
  RefreshCw,
  Loader2,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from "recharts";

type OverviewData = {
  totalUsers: number;
  activeUsers: number;
  premiumUsers: number;
  bannedUsers: number;
  totalAccesses: number;
  newUsersToday: number;
  newUsers7d: number;
  newUsers30d: number;
  growthPct7d: number;
  growthPct30d: number;
  revenuePerPremiumUser: number;
  estimatedRevenue: number;
  revenue7d: number;
  revenue30d: number;
  activations7d: number;
  activations30d: number;
  conversionPct: number;
  dailyRegistrations: { dia: string; registos: number; activacoes: number; receita: number }[];
};

const fmtKz = (n: number) => `${new Intl.NumberFormat("pt-AO").format(n)} Kz`;
const fmtNum = (n: number) => new Intl.NumberFormat("pt-AO").format(n);

function GrowthBadge({ pct, label }: { pct: number; label?: string }) {
  const up = pct > 0;
  const flat = pct === 0;
  const Icon = up ? TrendingUp : flat ? Minus : TrendingDown;
  const cls = up
    ? "text-emerald-600 bg-emerald-500/10"
    : flat
      ? "text-muted-foreground bg-muted"
      : "text-red-600 bg-red-500/10";
  return (
    <span className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full ${cls}`}>
      <Icon size={12} />
      {up ? "+" : ""}{pct}%
      {label ? <span className="font-semibold opacity-80">{label}</span> : null}
    </span>
  );
}

function StatCard({
  icon,
  label,
  value,
  sub,
  badge,
  accent,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub?: string;
  badge?: React.ReactNode;
  accent?: string;
}) {
  return (
    <div className="bg-card border border-border rounded-[8px] p-5 shadow-card space-y-3">
      <div className="flex items-center justify-between">
        <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${accent || "#1B3A6B"}14`, color: accent || "#1B3A6B" }}>
          {icon}
        </div>
        {badge}
      </div>
      <div>
        <div className="text-2xl font-extrabold tracking-tight">{value}</div>
        <div className="text-xs font-semibold text-muted-foreground mt-0.5">{label}</div>
      </div>
      {sub ? <div className="text-[11px] text-muted-foreground border-t border-border pt-2">{sub}</div> : null}
    </div>
  );
}

export default function AdminDashboard() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [theme, setTheme] = useState<"day" | "night" | "sepia">("day");

  useEffect(() => {
    const saved = localStorage.getItem("preparacao_theme");
    if (saved === "night" || saved === "sepia") setTheme(saved);

    const handler = (e: Event) => {
      const t = (e as CustomEvent<{ theme: string }>).detail?.theme;
      if (t === "day" || t === "night" || t === "sepia") setTheme(t);
    };
    window.addEventListener("preparacao_theme_changed", handler);
    return () => window.removeEventListener("preparacao_theme_changed", handler);
  }, []);

  const load = () => {
    setError(false);
    fetch("/api/admin/overview")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => setData(d))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const primaryColor = theme === "night" ? "#4FC3F7" : theme === "sepia" ? "#7A6248" : "#1B3A6B";
  const gridStroke = theme === "night" ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)";
  const tickFill = theme === "night" ? "#94A3B8" : "#64748B";

  if (loading && !data) {
    return (
      <div className="flex flex-col items-center justify-center py-32 gap-3 text-muted-foreground">
        <Loader2 size={28} className="animate-spin text-primary" />
        <p className="text-sm font-semibold">A carregar estatísticas…</p>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="flex flex-col items-center justify-center py-32 gap-4">
        <p className="text-sm font-semibold text-muted-foreground">Não foi possível carregar as estatísticas.</p>
        <button onClick={() => { setLoading(true); load(); }} className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg font-bold text-sm">
          <RefreshCw size={14} /> Tentar novamente
        </button>
      </div>
    );
  }

  if (!data) return null;

  const totalNonBanned = data.totalUsers - data.bannedUsers;
  const activeShare = data.totalUsers > 0 ? Math.round((data.activeUsers / data.totalUsers) * 100) : 0;
  const freeUsers = data.totalUsers - data.premiumUsers;

  const statusData = [
    { name: "Ativos", valor: data.activeUsers, cor: "#10B981" },
    { name: "Inativos", valor: Math.max(0, data.totalUsers - data.activeUsers - data.bannedUsers), cor: "#94A3B8" },
    { name: "Banidos", valor: data.bannedUsers, cor: "#EF4444" },
  ].filter((d) => d.valor > 0);

  const accountData = [
    { name: "Premium", valor: data.premiumUsers, cor: "#F59E0B" },
    { name: "Gratuitos", valor: freeUsers, cor: "#64748B" },
  ].filter((d) => d.valor > 0);

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Visão Geral</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Panorama da plataforma: utilizadores, crescimento e receita (soma dos pagamentos registados, sem ofertas nem reembolsos).
          </p>
        </div>
        <button
          onClick={() => { setLoading(true); load(); }}
          className="inline-flex items-center gap-2 text-sm font-bold text-muted-foreground hover:text-foreground bg-card border border-border px-3 py-2 rounded-lg transition-colors"
        >
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} /> Atualizar
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          icon={<Users size={20} />}
          label="Total de usuários"
          value={fmtNum(data.totalUsers)}
          sub={`${fmtNum(data.newUsers30d)} novos nos últimos 30 dias`}
          badge={<GrowthBadge pct={data.growthPct30d} />}
          accent={primaryColor}
        />
        <StatCard
          icon={<UserCheck size={20} />}
          label="Usuários ativos"
          value={fmtNum(data.activeUsers)}
          sub={`${activeShare}% da base · ${fmtNum(data.newUsers7d)} novos em 7 dias`}
          badge={<GrowthBadge pct={data.growthPct7d} />}
          accent="#10B981"
        />
        <StatCard
          icon={<Wallet size={20} />}
          label="Receita recebida"
          value={fmtKz(data.estimatedRevenue)}
          sub={`${fmtNum(data.premiumUsers)} contas Premium (${data.conversionPct}% das contas) · ${fmtNum(data.activations7d)} pagamentos / ${fmtKz(data.revenue7d)} em 7 dias · ${fmtNum(data.activations30d)} / ${fmtKz(data.revenue30d)} em 30 dias`}
          accent="#F59E0B"
        />
        <StatCard
          icon={<CalendarDays size={20} />}
          label="Novos usuários hoje"
          value={fmtNum(data.newUsersToday)}
          sub={`${fmtNum(data.totalAccesses)} acessos totais na plataforma`}
          accent="#8B5CF6"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-card border border-border rounded-[8px] p-5 space-y-4">
          <div>
            <h3 className="font-extrabold text-foreground text-sm uppercase flex items-center gap-1.5">
              <Activity size={16} className="text-primary" /> Crescimento — últimos 14 dias
            </h3>
            <p className="text-[11px] text-muted-foreground">Novos registos diários na plataforma</p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.dailyRegistrations} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="gradRegistos" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={primaryColor} stopOpacity={0.25} />
                    <stop offset="95%" stopColor={primaryColor} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                <XAxis dataKey="dia" tick={{ fill: tickFill, fontSize: 10 }} />
                <YAxis allowDecimals={false} tick={{ fill: tickFill, fontSize: 10 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: "var(--card)", border: "1px solid var(--border)", borderRadius: 8 }}
                  labelStyle={{ color: "var(--foreground)", fontWeight: 700 }}
                  formatter={(value: number) => [value, "Registos"]}
                />
                <Area type="monotone" dataKey="registos" stroke={primaryColor} strokeWidth={2.5} fill="url(#gradRegistos)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-card border border-border rounded-[8px] p-5 space-y-5">
          <div>
            <h3 className="font-extrabold text-foreground text-sm uppercase flex items-center gap-1.5">
              <Sparkles size={16} className="text-primary" /> Receita diária
            </h3>
            <p className="text-[11px] text-muted-foreground">Pagamentos registados por dia (sem ofertas nem reembolsos)</p>
          </div>
          <div className="h-40 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.dailyRegistrations} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                <XAxis dataKey="dia" tick={{ fill: tickFill, fontSize: 9 }} />
                <YAxis tick={{ fill: tickFill, fontSize: 9 }} />
                <Tooltip
                  cursor={{ fill: "rgba(0,0,0,0.04)" }}
                  contentStyle={{ backgroundColor: "var(--card)", border: "1px solid var(--border)", borderRadius: 8 }}
                  labelStyle={{ color: "var(--foreground)", fontWeight: 700 }}
                  formatter={(value: number) => [fmtKz(value), "Receita"]}
                />
                <Bar dataKey="receita" radius={[6, 6, 0, 0]}>
                  {data.dailyRegistrations.map((_, i) => (
                    <Cell key={i} fill="#F59E0B" />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="text-right text-xl font-extrabold text-amber-600">{fmtKz(data.revenue30d)}<span className="text-[11px] font-semibold text-muted-foreground ml-1">/30 dias</span></div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-card border border-border rounded-[8px] p-5 space-y-4">
          <h3 className="font-extrabold text-foreground text-sm uppercase flex items-center gap-1.5">
            <UserCheck size={16} className="text-primary" /> Distribuição por estado
          </h3>
          {statusData.length === 0 ? (
            <p className="text-sm text-muted-foreground">Sem usuários registados ainda.</p>
          ) : (
            <div className="space-y-3">
              {statusData.map((s) => (
                <div key={s.name} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: s.cor }} />
                      {s.name}
                    </span>
                    <span>{fmtNum(s.valor)}</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${Math.round((s.valor / data.totalUsers) * 100)}%`, backgroundColor: s.cor }} />
                  </div>
                </div>
              ))}
              <div className="pt-2 border-t border-border text-[11px] text-muted-foreground flex items-center gap-1.5">
                <Ban size={12} /> {totalNonBanned} usuários em estado utilizável
              </div>
            </div>
          )}
        </div>

        <div className="bg-card border border-border rounded-[8px] p-5 space-y-4">
          <h3 className="font-extrabold text-foreground text-sm uppercase flex items-center gap-1.5">
            <Sparkles size={16} className="text-primary" /> Distribuição por conta
          </h3>
          {accountData.length === 0 ? (
            <p className="text-sm text-muted-foreground">Sem usuários registados ainda.</p>
          ) : (
            <div className="space-y-3">
              {accountData.map((s) => (
                <div key={s.name} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: s.cor }} />
                      {s.name}
                    </span>
                    <span>{fmtNum(s.valor)}</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${Math.round((s.valor / data.totalUsers) * 100)}%`, backgroundColor: s.cor }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}