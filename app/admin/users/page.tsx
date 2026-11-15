"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Search, Users, Loader2, RefreshCw, AlertCircle, ShieldCheck, ShieldOff, KeyRound, Smartphone } from "lucide-react";
import DevicesDialog from "./DevicesDialog";
import PremiumDialog from "./PremiumDialog";
import { toast } from "sonner";

type UserStatus = "active" | "inactive" | "banned" | "pending";

type User = {
  id: string;
  username: string;
  phone: string;
  name: string;
  avatar?: string;
  createdAt: string;
  lastLogin?: string;
  accountStatus: UserStatus;
  accountType: "premium" | "free";
  accesses: number;
  isPremium: boolean;
  premiumActivatedAt?: string;
};

const STATUS_META: Record<UserStatus, { label: string; cls: string }> = {
  active: { label: "Ativo", cls: "text-emerald-700 bg-emerald-500/10" },
  inactive: { label: "Inativo", cls: "text-muted-foreground bg-muted" },
  banned: { label: "Banido", cls: "text-red-700 bg-red-500/10" },
  pending: { label: "Pendente", cls: "text-amber-700 bg-amber-500/10" },
};

const PER_PAGE = 10;
const SEARCH_DEBOUNCE_MS = 300;

const fmtNum = (n: number) => new Intl.NumberFormat("pt-AO").format(n);

const fmtDate = (iso: string) => new Date(iso).toLocaleDateString("pt-AO");

function formatDuration(since: string): string {
  const diff = Date.now() - new Date(since).getTime();
  if (diff < 0) return "agora";
  const days = Math.floor(diff / 86_400_000);
  if (days >= 1) return days === 1 ? "há 1 dia" : `há ${days} dias`;
  const hours = Math.floor(diff / 3_600_000);
  if (hours >= 1) return hours === 1 ? "há 1 hora" : `há ${hours} horas`;
  const mins = Math.max(1, Math.floor(diff / 60_000));
  return `há ${mins} min`;
}

function initialFor(name: string | null | undefined): string {
  const trimmed = (name || "").trim();
  return trimmed ? trimmed[0].toUpperCase() : "U";
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [q, setQ] = useState("");
  const [debouncedQ, setDebouncedQ] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);

  // Debounce search input so we don't re-filter/re-render on every keystroke.
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedQ(q);
      setPage(1);
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [q]);

  const load = useCallback(async (isInitial = false) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    if (isInitial) setLoading(true);
    else setRefreshing(true);
    setError(null);

    try {
      // Session cookie (httpOnly) authenticates this request server-side.
      // Never send admin credentials from client-readable env vars or headers.
      const res = await fetch("/api/admin/users", {
        credentials: "include",
        signal: controller.signal,
      });
      if (!res.ok) throw new Error(`Falha ao carregar usuários (${res.status})`);
      const data = await res.json();
      setUsers(Array.isArray(data.users) ? data.users.map((item: User & { status?: string; accountStatus?: string }) => {
        const rawStatus = String(item.accountStatus || item.status || "inactive").toLowerCase();
        const accountStatus: UserStatus = rawStatus === "active" || rawStatus === "banned" || rawStatus === "pending"
          ? rawStatus
          : "inactive";
        return {
          ...item,
          name: item.name || item.phone || "Utilizador",
          accountStatus,
        };
      }) : []);
    } catch (err) {
      if ((err as Error).name === "AbortError") return;
      setError("Não foi possível carregar a lista de usuários.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load(true);
    return () => abortRef.current?.abort();
  }, [load]);

  const resetPin = async (u: User) => {
    setBusyId(u.id);
    try {
      const res = await fetch("/api/admin/reset-pin", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: u.id, reason: "Reposição pedida ao suporte" }),
      });
      if (!res.ok) throw new Error("Não foi possível repor o PIN.");
      toast.success(`PIN de ${u.name} reposto. O utilizador cria um novo no próximo login.`);
    } catch (err) {
      toast.error((err as Error).message || "Falha de ligação ao servidor.");
    } finally {
      setBusyId(null);
    }
  };

  const [devicesFor, setDevicesFor] = useState<User | null>(null);

  const confirmResetPin = (u: User) => {
    toast(`Repor o PIN de ${u.name}?`, {
      description: "Confirma primeiro a identidade (ex: pelo número de telefone no WhatsApp). As sessões abertas serão terminadas.",
      action: { label: "Repor PIN", onClick: () => resetPin(u) },
      cancel: { label: "Cancelar", onClick: () => { } },
    });
  };

  const [premiumFor, setPremiumFor] = useState<User | null>(null);


  const filtered = useMemo(() => {
    const s = debouncedQ.trim().toLowerCase();
    if (!s) return users;
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(s) ||
        u.phone.toLowerCase().includes(s) ||
        u.id.toLowerCase().includes(s)
    );
  }, [users, debouncedQ]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const paged = filtered.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE);
  const premiumCount = users.filter((u) => u.isPremium).length;
  console.log(paged);
  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight flex items-center gap-2">
            <Users size={22} className="text-primary" /> Usuários
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {fmtNum(filtered.length)} registados na plataforma ·{" "}
            <span className="font-semibold text-foreground">{fmtNum(premiumCount)} com premium</span>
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

      <div className="flex items-center gap-2 bg-card border border-border rounded-[8px] px-3 py-2 max-w-md">
        <Search size={16} className="text-muted-foreground shrink-0" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Pesquisar por nome, telefone ou ID"
          className="bg-transparent outline-none w-full text-sm"
        />
      </div>

      {error && (
        <div className="flex items-center gap-2 text-sm font-semibold text-red-700 bg-red-500/10 border border-red-200 rounded-[8px] px-3 py-2">
          <AlertCircle size={16} />
          {error}
          <button onClick={() => load(true)} className="ml-auto underline underline-offset-2">
            Tentar novamente
          </button>
        </div>
      )}

      <div className="bg-card border border-border rounded-[8px] overflow-auto">
        {loading ? (
          <div className="divide-y divide-border">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3 p-3 animate-pulse">
                <div className="w-10 h-10 rounded-full bg-muted" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-1/3 bg-muted rounded" />
                  <div className="h-3 w-1/4 bg-muted rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : paged.length === 0 ? (
          <div className="py-16 text-center text-sm text-muted-foreground font-semibold">
            Nenhum usuário encontrado{filtered.length > 0 ? " para esta pesquisa" : ""}.
          </div>
        ) : (
          <table className="w-full min-w-[760px]">
            <thead className="text-sm text-muted-foreground">
              <tr className="border-b border-border">
                <th className="p-3 text-left">Usuário</th>
                <th className="p-3 text-left">Cadastro</th>
                <th className="p-3 text-left">Status</th>
                <th className="p-3 text-left">Premium</th>
                <th className="p-3 text-left">Acessos</th>
                <th className="p-3 text-left">Ações</th>
              </tr>
            </thead>
            <tbody>
              {paged.map((u) => (
                <tr key={u.id} className="border-b border-border last:border-0 hover:bg-muted/40 transition-colors">
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      {u.avatar ? (
                        <img src={u.avatar} alt={u.name} className="w-10 h-10 rounded-full object-cover" />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center">
                          {initialFor(u.name)}
                        </div>
                      )}
                      <div>
                        <div className="font-medium">{u.name}</div>
                        <div className="text-sm text-muted-foreground">@{u.username || '—'} · {u.phone}</div>
                      </div>
                    </div>
                  </td>
                  <td className="p-3 text-sm whitespace-nowrap">{fmtDate(u.createdAt)}</td>
                  <td className="p-3">
                      <span className={`inline-flex items-center text-[11px] font-bold px-2 py-0.5 rounded-full ${STATUS_META[u.accountStatus].cls}`}>
                      {STATUS_META[u.accountStatus].label}
                    </span>
                  </td>
                  <td className="p-3">
                    {u.isPremium ? (
                      <div className="space-y-0.5">
                        <span className="inline-flex items-center text-[11px] font-bold px-2 py-0.5 rounded-full text-amber-700 bg-amber-500/10">
                          Premium
                        </span>
                        {u.premiumActivatedAt && (
                          <>
                            <div className="text-[11px] font-semibold text-emerald-700">
                              {formatDuration(u.premiumActivatedAt)}
                            </div>
                            <div className="text-[10px] text-muted-foreground">
                              desde {fmtDate(u.premiumActivatedAt)}
                            </div>
                          </>
                        )}
                      </div>
                    ) : (
                      <span className="inline-flex items-center text-[11px] font-bold px-2 py-0.5 rounded-full text-muted-foreground bg-muted">
                        Sem acesso
                      </span>
                    )}
                  </td>
                  <td className="p-3 text-sm font-semibold">{fmtNum(u.accesses)}</td>
                  <td className="p-3">
                    <button
                      onClick={() => setPremiumFor(u)}
                      disabled={busyId === u.id}
                      className={`inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1.5 rounded-[8px] transition-colors disabled:opacity-50 ${u.isPremium
                          ? "border border-border text-muted-foreground hover:text-red-700 hover:border-red-300"
                          : "bg-primary text-primary-foreground hover:bg-primary/90"
                        }`}
                    >
                      {busyId === u.id ? (
                        <Loader2 size={13} className="animate-spin" />
                      ) : u.isPremium ? (
                        <ShieldOff size={13} />
                      ) : (
                        <ShieldCheck size={13} />
                      )}
                      {u.isPremium ? "Revogar" : "Conceder"}
                    </button>
                    <button
                      onClick={() => confirmResetPin(u)}
                      disabled={busyId === u.id}
                      className="ml-2 inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1.5 rounded-[8px] border border-border text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
                    >
                      <KeyRound size={13} />
                      Repor PIN
                    </button>
                    <button
                      onClick={() => setDevicesFor(u)}
                      className="ml-2 inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1.5 rounded-[8px] border border-border text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <Smartphone size={13} />
                      Aparelhos
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <div className="text-sm text-muted-foreground">
          {fmtNum(filtered.length)} resultado{filtered.length === 1 ? "" : "s"} · página {currentPage} de {totalPages}
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={currentPage <= 1}
            className="px-3 py-1.5 border border-border rounded-lg text-sm font-semibold disabled:opacity-40 hover:bg-muted transition-colors"
          >
            Anterior
          </button>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage >= totalPages}
            className="px-3 py-1.5 border border-border rounded-lg text-sm font-semibold disabled:opacity-40 hover:bg-muted transition-colors"
          >
            Próxima
          </button>
        </div>
      </div>
      {premiumFor && (
        <PremiumDialog
          user={{ id: premiumFor.id, name: premiumFor.name || premiumFor.username, phone: premiumFor.phone, isPremium: premiumFor.isPremium }}
          onClose={() => setPremiumFor(null)}
          onDone={() => { setPremiumFor(null); load(); }}
        />
      )}
      {devicesFor && (
        <DevicesDialog user={{ id: devicesFor.id, name: devicesFor.name || devicesFor.username }} onClose={() => setDevicesFor(null)} />
      )}
    </div>
  );
}
