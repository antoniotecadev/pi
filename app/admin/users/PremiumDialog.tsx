"use client";

import React, { useState } from "react";
import { Gift, Loader2, Wallet, X } from "lucide-react";
import { toast } from "sonner";
import { PAYMENT_METHOD_OPTIONS, PREMIUM_PRICE_KZ } from "@/lib/payments";

type Target = { id: string; name: string; phone: string; isPremium: boolean };

/**
 * Conceder Premium regista sempre o pagamento (ou a oferta). Revogar pode
 * marcar o último pagamento como reembolsado.
 */
export default function PremiumDialog({ user, onClose, onDone }: { user: Target; onClose: () => void; onDone: () => void }) {
  const granting = !user.isPremium;
  const [kind, setKind] = useState<"PAID" | "COMPLIMENTARY">("PAID");
  const [method, setMethod] = useState("");
  const [amount, setAmount] = useState(String(PREMIUM_PRICE_KZ));
  const [reference, setReference] = useState("");
  const [notes, setNotes] = useState("");
  const [markRefunded, setMarkRefunded] = useState(false);
  const [saving, setSaving] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (granting && kind === "PAID" && !method) return toast.error("Escolhe o método de pagamento.");
    if (granting && kind === "COMPLIMENTARY" && !notes.trim()) return toast.error("Indica o motivo da oferta.");
    setSaving(true);
    try {
      const res = await fetch("/api/admin/toggle-premium", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          granting
            ? { userId: user.id, makePremium: true, payment: { kind, method, amountKz: Number(amount), reference, notes } }
            : { userId: user.id, makePremium: false, markRefunded, reason: notes || undefined },
        ),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error && data.error !== "internal" ? data.error : "Não foi possível guardar.");
      toast.success(granting ? `Premium concedido a ${user.name}.` : `Premium revogado de ${user.name}.`);
      onDone();
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const input = "w-full min-h-11 rounded-lg border border-border bg-background px-3 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-primary/30";

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center" onClick={onClose}>
      <form
        onSubmit={submit}
        role="dialog"
        aria-modal="true"
        className="w-full sm:max-w-md bg-card border border-border rounded-t-2xl sm:rounded-2xl p-5 max-h-[90dvh] overflow-y-auto space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-extrabold">{granting ? "Conceder Premium" : "Revogar Premium"}</h2>
            <p className="text-xs text-muted-foreground">{user.name} · {user.phone}</p>
          </div>
          <button type="button" onClick={onClose} className="p-2 -mr-2 rounded-full text-muted-foreground hover:text-foreground" aria-label="Fechar">
            <X size={18} />
          </button>
        </div>

        {granting ? (
          <>
            <div className="grid grid-cols-2 gap-1 p-1 bg-muted/60 rounded-lg text-sm font-bold">
              {([
                { value: "PAID", label: "Pagamento", icon: <Wallet size={14} /> },
                { value: "COMPLIMENTARY", label: "Oferta", icon: <Gift size={14} /> },
              ] as const).map((o) => (
                <button
                  key={o.value}
                  type="button"
                  onClick={() => setKind(o.value)}
                  className={`min-h-10 rounded-md flex items-center justify-center gap-1.5 ${kind === o.value ? "bg-card shadow-sm" : "text-muted-foreground"}`}
                >
                  {o.icon} {o.label}
                </button>
              ))}
            </div>

            {kind === "PAID" ? (
              <>
                <div>
                  <p className="text-xs font-bold mb-1.5">Método</p>
                  <div className="flex flex-wrap gap-2">
                    {PAYMENT_METHOD_OPTIONS.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setMethod(m.id)}
                        className={`min-h-10 px-3 rounded-lg border text-sm font-semibold ${method === m.id ? "border-primary bg-primary text-primary-foreground" : "border-border"}`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>
                <label className="block">
                  <span className="text-xs font-bold">Valor recebido (Kz)</span>
                  <input className={`${input} mt-1.5`} inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))} />
                </label>
                <label className="block">
                  <span className="text-xs font-bold">Referência do comprovativo</span>
                  <input className={`${input} mt-1.5 font-mono`} placeholder="PREM-9XXXXXXXX-DDMM ou n.º da transacção" value={reference} onChange={(e) => setReference(e.target.value)} />
                </label>
                <label className="block">
                  <span className="text-xs font-bold">Notas (opcional)</span>
                  <input className={`${input} mt-1.5`} value={notes} onChange={(e) => setNotes(e.target.value)} />
                </label>
              </>
            ) : (
              <label className="block">
                <span className="text-xs font-bold">Motivo da oferta (obrigatório)</span>
                <input className={`${input} mt-1.5`} placeholder="ex: parceria com escola, sorteio, teste" value={notes} onChange={(e) => setNotes(e.target.value)} />
                <span className="mt-1 block text-[11px] text-muted-foreground">As ofertas não contam como receita.</span>
              </label>
            )}
          </>
        ) : (
          <>
            <p className="text-sm text-muted-foreground">O utilizador perde o acesso Premium imediatamente e o conteúdo offline é apagado na próxima ligação.</p>
            <label className="flex items-start gap-2.5 text-sm">
              <input type="checkbox" checked={markRefunded} onChange={(e) => setMarkRefunded(e.target.checked)} className="mt-0.5 h-4 w-4 accent-primary" />
              Marcar o último pagamento como reembolsado (deixa de contar como receita)
            </label>
            <label className="block">
              <span className="text-xs font-bold">Motivo (opcional)</span>
              <input className={`${input} mt-1.5`} value={notes} onChange={(e) => setNotes(e.target.value)} />
            </label>
          </>
        )}

        <button
          type="submit"
          disabled={saving}
          className={`w-full min-h-12 rounded-xl text-sm font-extrabold flex items-center justify-center gap-2 disabled:opacity-60 ${granting ? "bg-primary text-primary-foreground" : "bg-red-600 text-white"}`}
        >
          {saving && <Loader2 size={15} className="animate-spin" />}
          {granting ? (kind === "PAID" ? "Registar pagamento e activar" : "Activar como oferta") : "Revogar Premium"}
        </button>
      </form>
    </div>
  );
}
