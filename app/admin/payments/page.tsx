"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Download, Gift, Loader2, RefreshCw, RotateCcw, Wallet } from "lucide-react";
import { toast } from "sonner";
import { paymentMethodLabel } from "@/lib/payments";

type Payment = {
  id: string;
  createdAt: string;
  username: string;
  phone: string;
  kind: "PAID" | "COMPLIMENTARY";
  method: string;
  amountKz: number;
  reference: string | null;
  notes: string | null;
  refundedAt: string | null;
};

type Data = {
  period: string;
  totals: { revenueKz: number; paid: number; complimentary: number; refunded: number; refundedKz: number };
  byMethod: { method: string; count: number; totalKz: number }[];
  payments: Payment[];
};

const PERIODS = [
  { id: "7", label: "7 dias" },
  { id: "30", label: "30 dias" },
  { id: "90", label: "90 dias" },
  { id: "all", label: "Tudo" },
];

const fmtKz = (n: number) => `${new Intl.NumberFormat("pt-AO").format(n)} Kz`;
const fmtDate = (iso: string) =>
  new Date(iso).toLocaleString("pt-AO", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });

function toCsv(rows: Payment[]) {
  const header = ["Data", "Utilizador", "Telefone", "Tipo", "Método", "Valor (Kz)", "Referência", "Notas", "Reembolsado em"];
  const escape = (value: string) => `"${value.replace(/"/g, '""')}"`;
  const lines = rows.map((p) =>
    [
      fmtDate(p.createdAt),
      p.username,
      p.phone,
      p.kind === "PAID" ? "Pagamento" : "Oferta",
      paymentMethodLabel(p.method),
      String(p.amountKz),
      p.reference ?? "",
      p.notes ?? "",
      p.refundedAt ? fmtDate(p.refundedAt) : "",
    ].map(escape).join(";"),
  );
  // BOM + ";" para o Excel em português abrir correctamente.
  return "﻿" + [header.map(escape).join(";"), ...lines].join("\r\n");
}

export default function AdminPaymentsPage() {
  const [period, setPeriod] = useState("30");
  const [data, setData] = useState<Data | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async (value: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/payments?period=${value}`, { credentials: "include" });
      if (!res.ok) throw new Error();
      setData(await res.json());
    } catch {
      toast.error("Não foi possível carregar os pagamentos.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load(period);
  }, [load, period]);

  const exportCsv = () => {
    if (!data?.payments.length) return;
    const blob = new Blob([toCsv(data.payments)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `pagamentos-${period}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Pagamentos</h1>
          <p className="text-sm text-muted-foreground mt-1">Registados ao conceder Premium em Utilizadores.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => load(period)} className="min-h-10 px-3 rounded-lg border border-border bg-card text-sm font-bold flex items-center gap-2" aria-label="Actualizar">
            <RefreshCw size={15} />
          </button>
          <button onClick={exportCsv} disabled={!data?.payments.length} className="min-h-10 px-3 rounded-lg border border-border bg-card text-sm font-bold flex items-center gap-2 disabled:opacity-50">
            <Download size={15} /> Exportar CSV
          </button>
        </div>
      </div>

      <div className="flex gap-1 p-1 bg-muted/60 rounded-lg w-fit">
        {PERIODS.map((p) => (
          <button
            key={p.id}
            onClick={() => setPeriod(p.id)}
            className={`min-h-9 px-3 rounded-md text-sm font-bold ${period === p.id ? "bg-card shadow-sm" : "text-muted-foreground"}`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {loading && !data ? (
        <div className="py-16 flex justify-center"><Loader2 className="animate-spin text-muted-foreground" /></div>
      ) : data ? (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="rounded-xl border border-border bg-card p-4">
              <Wallet size={16} className="text-emerald-600" />
              <p className="mt-2 text-xl font-extrabold tabular-nums">{fmtKz(data.totals.revenueKz)}</p>
              <p className="text-xs text-muted-foreground">Receita ({data.totals.paid} pagamentos)</p>
            </div>
            <div className="rounded-xl border border-border bg-card p-4">
              <Gift size={16} className="text-violet-600" />
              <p className="mt-2 text-xl font-extrabold tabular-nums">{data.totals.complimentary}</p>
              <p className="text-xs text-muted-foreground">Ofertas (não contam como receita)</p>
            </div>
            <div className="rounded-xl border border-border bg-card p-4">
              <RotateCcw size={16} className="text-red-600" />
              <p className="mt-2 text-xl font-extrabold tabular-nums">{data.totals.refunded}</p>
              <p className="text-xs text-muted-foreground">Reembolsos ({fmtKz(data.totals.refundedKz)})</p>
            </div>
            <div className="rounded-xl border border-border bg-card p-4">
              <p className="text-xs font-bold text-muted-foreground mb-1.5">Por método</p>
              {data.byMethod.length === 0 ? (
                <p className="text-xs text-muted-foreground">—</p>
              ) : (
                <ul className="space-y-1 text-xs">
                  {data.byMethod.map((m) => (
                    <li key={m.method} className="flex justify-between gap-2">
                      <span>{paymentMethodLabel(m.method)} ({m.count})</span>
                      <strong className="tabular-nums">{fmtKz(m.totalKz)}</strong>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {data.payments.length === 0 ? (
            <p className="py-12 text-center text-sm text-muted-foreground">Sem pagamentos neste período.</p>
          ) : (
            <ul className="space-y-2">
              {data.payments.map((p) => (
                <li key={p.id} className={`rounded-xl border border-border bg-card p-4 ${p.refundedAt ? "opacity-60" : ""}`}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-bold truncate">{p.username} <span className="font-normal text-muted-foreground">· {p.phone}</span></p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {fmtDate(p.createdAt)} · {paymentMethodLabel(p.method)}
                        {p.reference && <> · <span className="font-mono">{p.reference}</span></>}
                      </p>
                      {p.notes && <p className="text-xs mt-1">{p.notes}</p>}
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-extrabold tabular-nums">{p.kind === "PAID" ? fmtKz(p.amountKz) : "Oferta"}</p>
                      {p.refundedAt && <p className="text-[11px] font-bold text-red-600">Reembolsado</p>}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      ) : null}
    </div>
  );
}
