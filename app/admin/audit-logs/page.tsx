"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ScrollText, RefreshCw, Loader2, AlertCircle } from "lucide-react";

type AuditLogEntry = {
  id: string;
  adminId: string | null;
  targetUserId: string | null;
  action: string;
  reason: string | null;
  ip: string | null;
  createdAt: string;
};

const ACTION_LABELS: Record<string, { label: string; cls: string }> = {
  grant_premium: { label: "Premium concedido", cls: "text-emerald-700 bg-emerald-500/10" },
  revoke_premium: { label: "Premium revogado", cls: "text-red-700 bg-red-500/10" },
  reset_pin: { label: "PIN reposto", cls: "text-sky-700 bg-sky-500/10" },
  revoke_offline_device: { label: "Aparelho offline revogado", cls: "text-amber-700 bg-amber-500/10" },
  admin_login_failed: { label: "Login admin falhado", cls: "text-red-700 bg-red-500/10" },
  view_users: { label: "Consultou utilizadores", cls: "text-blue-700 bg-blue-500/10" },
};

function actionMeta(action: string) {
  return ACTION_LABELS[action] ?? { label: action, cls: "text-muted-foreground bg-muted" };
}

const fmtDateTime = (iso: string) =>
  new Date(iso).toLocaleString("pt-AO", { dateStyle: "short", timeStyle: "medium" });

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (isInitial = false) => {
    if (isInitial) setLoading(true);
    else setRefreshing(true);
    setError(null);

    try {
      const res = await fetch("/api/admin/audit-logs", { credentials: "include" });
      if (!res.ok) throw new Error(`Falha ao carregar registos (${res.status})`);
      const data = await res.json();
      setLogs(Array.isArray(data.logs) ? data.logs : []);
    } catch (err) {
      setError((err as Error).message || "Não foi possível carregar os registos de auditoria.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load(true);
  }, [load]);

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight flex items-center gap-2">
            <ScrollText size={22} className="text-primary" /> Registos de Auditoria
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Quem acedeu ou alterou dados de utilizadores (Lei n.º 22/11, Angola).
          </p>
        </div>
        <button
          onClick={() => load(false)}
          disabled={refreshing}
          className="inline-flex items-center gap-2 text-sm font-bold text-muted-foreground hover:text-foreground bg-card border border-border px-3 py-2 rounded-lg transition-colors disabled:opacity-50"
        >
          <RefreshCw size={14} className={refreshing ? "animate-spin" : ""} /> Atualizar
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 text-sm font-semibold text-red-700 bg-red-500/10 border border-red-200 rounded-[8px] px-3 py-2">
          <AlertCircle size={16} />
          {error}
        </div>
      )}

      <div className="bg-card border border-border rounded-[8px] overflow-auto">
        {loading ? (
          <div className="divide-y divide-border">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3 p-3 animate-pulse">
                <div className="w-8 h-8 rounded-full bg-muted" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-1/3 bg-muted rounded" />
                  <div className="h-3 w-1/4 bg-muted rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : logs.length === 0 ? (
          <div className="py-16 text-center text-sm text-muted-foreground font-semibold">
            Sem registos de auditoria.
          </div>
        ) : (
          <table className="w-full min-w-[720px]">
            <thead className="text-sm text-muted-foreground">
              <tr className="border-b border-border">
                <th className="p-3 text-left">Data/Hora</th>
                <th className="p-3 text-left">Acção</th>
                <th className="p-3 text-left">Alvo</th>
                <th className="p-3 text-left">Motivo</th>
                <th className="p-3 text-left">IP</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((l) => {
                const meta = actionMeta(l.action);
                return (
                  <tr key={l.id} className="border-b border-border last:border-0 hover:bg-muted/40 transition-colors">
                    <td className="p-3 text-sm whitespace-nowrap">{fmtDateTime(l.createdAt)}</td>
                    <td className="p-3">
                      <span className={`inline-flex items-center text-[11px] font-bold px-2 py-0.5 rounded-full ${meta.cls}`}>
                        {meta.label}
                      </span>
                    </td>
                    <td className="p-3 text-sm font-mono text-muted-foreground">{l.targetUserId ?? l.adminId ?? "—"}</td>
                    <td className="p-3 text-sm text-muted-foreground">{l.reason ?? "—"}</td>
                    <td className="p-3 text-sm font-mono text-muted-foreground">{l.ip ?? "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}