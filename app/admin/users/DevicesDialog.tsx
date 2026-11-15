"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Loader2, Smartphone, X } from "lucide-react";
import { toast } from "sonner";

type Device = {
  id: string;
  label: string | null;
  createdAt: string;
  lastSeen: string;
  revokedAt: string | null;
};

const fmt = (iso: string) =>
  new Date(iso).toLocaleDateString("pt-AO", { day: "2-digit", month: "short", year: "numeric" });

/** Aparelhos com estudo offline de um utilizador, com opção de revogar. */
export default function DevicesDialog({ user, onClose }: { user: { id: string; name: string }; onClose: () => void }) {
  const [devices, setDevices] = useState<Device[] | null>(null);
  const [maxDevices, setMaxDevices] = useState(2);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/admin/devices?userId=${encodeURIComponent(user.id)}`, { credentials: "include" });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setDevices(data.devices);
      setMaxDevices(data.maxDevices);
    } catch {
      toast.error("Não foi possível carregar os aparelhos.");
      setDevices([]);
    }
  }, [user.id]);

  useEffect(() => {
    void load();
  }, [load]);

  const revoke = async (device: Device) => {
    if (!window.confirm(`Revogar "${device.label || "aparelho"}"? O conteúdo offline nesse aparelho é apagado na próxima ligação à internet.`)) return;
    setBusy(device.id);
    try {
      const res = await fetch("/api/admin/devices", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id, deviceId: device.id, reason: "Revogado pelo administrador (pedido de suporte)" }),
      });
      if (!res.ok) throw new Error();
      toast.success("Aparelho revogado. O lugar ficou livre.");
      await load();
    } catch {
      toast.error("Não foi possível revogar o aparelho.");
    } finally {
      setBusy(null);
    }
  };

  const active = devices?.filter((d) => !d.revokedAt) ?? [];

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        className="w-full sm:max-w-md bg-card border border-border rounded-t-2xl sm:rounded-2xl p-5 max-h-[85dvh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-extrabold">Aparelhos offline</h2>
            <p className="text-xs text-muted-foreground">
              {user.name} · {active.length} de {maxDevices} lugares em uso
            </p>
          </div>
          <button onClick={onClose} className="p-2 -mr-2 rounded-full text-muted-foreground hover:text-foreground" aria-label="Fechar">
            <X size={18} />
          </button>
        </div>

        {devices === null ? (
          <div className="py-10 flex justify-center"><Loader2 className="animate-spin text-muted-foreground" size={20} /></div>
        ) : devices.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">Este utilizador ainda não descarregou conteúdo offline.</p>
        ) : (
          <ul className="mt-4 space-y-2">
            {devices.map((d) => (
              <li key={d.id} className={`flex items-center gap-3 rounded-xl border border-border p-3 ${d.revokedAt ? "opacity-60" : ""}`}>
                <Smartphone size={18} className="shrink-0 text-muted-foreground" />
                <div className="min-w-0 flex-1 text-sm">
                  <p className="font-bold truncate">{d.label || "Aparelho"}</p>
                  <p className="text-xs text-muted-foreground">
                    {d.revokedAt ? `Revogado a ${fmt(d.revokedAt)}` : `Último acesso: ${fmt(d.lastSeen)}`}
                  </p>
                </div>
                {!d.revokedAt && (
                  <button
                    onClick={() => revoke(d)}
                    disabled={busy !== null}
                    className="text-xs font-bold px-2.5 py-1.5 rounded-lg border border-border text-red-700 hover:border-red-300 disabled:opacity-50"
                  >
                    {busy === d.id ? <Loader2 size={13} className="animate-spin" /> : "Revogar"}
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}

        <p className="mt-4 text-[11px] text-muted-foreground leading-relaxed">
          Usa quando o candidato perde ou troca de telemóvel. Confirma primeiro a identidade (mensagem do número da conta).
        </p>
      </div>
    </div>
  );
}
