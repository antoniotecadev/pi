'use client';

import { readActiveContest } from '@/lib/active-contest';
import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CheckCircle2, DownloadCloud, HardDrive, Loader2, Lock, RefreshCw, ShieldCheck, Trash2, Wifi, WifiOff, X } from 'lucide-react';
import { toast } from 'sonner';
import {
  downloadPack,
  listPacks,
  revalidateOffline,
  wipeOfflineData,
  type PackSummary,
} from '@/lib/offline/pack-client';

// Páginas da aplicação guardadas para abrir sem internet.
const APP_SHELL_URLS = [
  '/',
  '/entrar',
  '/student-hub',
  '/simulado',
  '/smart-reader-interface',
  '/quiz-history',
  '/favoritos',
  '/premium-access-payment-screen',
  '/onboarding-contest-selection-screen',
];

const CONTEST_LABEL: Record<string, string> = { minint: 'MININT', med: 'MED', minsa: 'MINSA' };

function readCachedUser(): { isPremium?: boolean } | null {
  try {
    return JSON.parse(localStorage.getItem('preparacao_user') || 'null');
  } catch {
    return null;
  }
}

function activeContest() {
  try {
    const value = readActiveContest();
    return CONTEST_LABEL[value] ? value : 'minint';
  } catch {
    return 'minint';
  }
}

const formatDate = (ms: number) => new Date(ms).toLocaleDateString('pt-PT', { day: '2-digit', month: 'short', year: 'numeric' });
const formatSize = (bytes: number) => (bytes > 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`);

/** Guarda as páginas da aplicação (e os seus ficheiros) através do Service Worker. */
function precacheAppShell(): Promise<{ status: string; count?: number }> {
  return new Promise((resolve) => {
    const controller = navigator.serviceWorker?.controller;
    if (!controller) return resolve({ status: 'no-sw' });
    const channel = new MessageChannel();
    const timeout = window.setTimeout(() => resolve({ status: 'timeout' }), 60000);
    channel.port1.onmessage = (event) => {
      window.clearTimeout(timeout);
      resolve(event.data || { status: 'error' });
    };
    controller.postMessage({ type: 'PRE_CACHE_MATERIAL', urls: APP_SHELL_URLS }, [channel.port2]);
  });
}

export default function OfflineManager() {
  const pathname = usePathname();
  // No simulado o botão flutuante distrai e pode tapar as opções de resposta.
  // Na página inicial tapava os botões principais (o acesso ao estudo
  // offline continua no painel e nas restantes páginas).
  const hideFloatingButton = pathname === '/' || (pathname?.startsWith('/simulado') ?? false);
  const [isOnline, setIsOnline] = useState(true);
  const [showDrawer, setShowDrawer] = useState(false);
  const [busy, setBusy] = useState<null | 'download' | 'pages' | 'remove'>(null);
  const [packs, setPacks] = useState<PackSummary[]>([]);
  const [isPremium, setIsPremium] = useState(false);
  const [contestId, setContestId] = useState('minint');
  const [usedBytes, setUsedBytes] = useState<number | null>(null);
  const [replacePrompt, setReplacePrompt] = useState<{ devices: { label: string | null; lastSeen: string }[]; message: string } | null>(null);

  const refreshPacks = useCallback(async () => setPacks(await listPacks()), []);

  // Estado de ligação, Service Worker e revalidação da licença offline.
  useEffect(() => {
    setIsOnline(navigator.onLine);

    const revalidate = async () => {
      const result = await revalidateOffline();
      if (result === 'revoked') {
        toast.warning('Acesso offline removido', { description: 'A licença deste aparelho já não está activa. Os pacotes foram apagados.' });
      }
      await refreshPacks();
    };

    const handleOnline = () => {
      setIsOnline(true);
      void revalidate();
    };
    const handleOffline = () => {
      setIsOnline(false);
      toast.warning('Estás sem internet', { description: 'Podes continuar a estudar com o que guardaste no aparelho.' });
    };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' }).catch((err) => console.error('[SW]', err));
    }
    if (navigator.onLine) void revalidate();
    else void refreshPacks();

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [refreshPacks]);

  // Ao abrir o painel: plano (só para a interface — o servidor decide) e espaço usado.
  useEffect(() => {
    if (!showDrawer) return;
    setIsPremium(Boolean(readCachedUser()?.isPremium));
    setContestId(activeContest());
    void refreshPacks();
    navigator.storage?.estimate?.().then((estimate) => setUsedBytes(estimate.usage ?? null)).catch(() => {});
  }, [showDrawer, refreshPacks]);

  const currentPack = packs.find((p) => p.contestId === contestId) ?? null;
  const expired = currentPack ? Date.now() > currentPack.expiresAt : false;

  async function handleDownload(replaceOldest = false) {
    if (!navigator.onLine) {
      toast.error('Precisas de internet para descarregar o pacote.');
      return;
    }
    setBusy('download');
    setReplacePrompt(null);
    const result = await downloadPack(contestId, { replaceOldest });
    if (result.status === 'ok') {
      await precacheAppShell();
      await refreshPacks();
      toast.success(`Pacote ${CONTEST_LABEL[contestId]} guardado`, {
        description: 'Matérias, quizzes e simulados disponíveis sem internet neste aparelho.',
      });
    } else if (result.status === 'needs-replace') {
      setReplacePrompt({ devices: result.devices, message: result.message });
    } else if (result.status === 'premium-required') {
      setIsPremium(false);
      toast.error(result.message);
    } else {
      toast.error(result.message);
    }
    setBusy(null);
  }

  async function handlePages() {
    setBusy('pages');
    const result = await precacheAppShell();
    setBusy(null);
    if (result.status === 'success' || result.status === 'partial') {
      toast.success('Páginas guardadas', { description: `${result.count ?? 0} páginas já abrem sem internet.` });
    } else if (result.status === 'no-sw') {
      toast.error('Modo offline ainda não está pronto', { description: 'Recarrega a página uma vez com internet e tenta novamente.' });
    } else {
      toast.error('Não foi possível guardar as páginas.');
    }
  }

  async function handleRemove() {
    if (!window.confirm('Apagar os conteúdos offline deste aparelho?')) return;
    setBusy('remove');
    await wipeOfflineData({ revokeOnServer: navigator.onLine });
    await refreshPacks();
    setBusy(null);
    toast.success('Conteúdos offline apagados deste aparelho.');
  }

  return (
    <>
      {!isOnline && (
        <div id="offline-mode-indicator" className="sticky top-0 z-50 bg-amber-600 text-white px-4 py-2 text-xs font-bold flex items-center justify-between gap-3">
          <span className="flex items-center gap-2">
            <WifiOff size={14} /> Sem internet — a usar o que está guardado no aparelho.
          </span>
          <button type="button" onClick={() => setShowDrawer(true)} className="shrink-0 rounded-md bg-white/20 px-2.5 py-1 text-[11px]">
            Ver
          </button>
        </div>
      )}

      {!hideFloatingButton && (
      <button
        id="offline-storage-floating-btn"
        type="button"
        onClick={() => setShowDrawer(true)}
        className={`fixed bottom-float left-4 md:left-6 z-40 min-h-10 px-3 rounded-full text-xs font-bold shadow-xl border flex items-center gap-2 transition-colors ${
          isOnline ? 'bg-card border-border text-foreground' : 'bg-amber-600 text-white border-amber-500'
        }`}
        aria-label="Estudo offline"
      >
        {isOnline ? <Wifi size={14} className="text-green-600" /> : <WifiOff size={14} />}
        <span className="hidden sm:inline">{isOnline ? 'Estudo offline' : 'Modo offline'}</span>
        {packs.length > 0 && <CheckCircle2 size={14} className={isOnline ? 'text-primary' : 'text-white'} />}
      </button>
      )}

      {showDrawer && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center" onClick={() => setShowDrawer(false)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="offline-title"
            className="w-full sm:max-w-lg bg-card border border-border rounded-t-2xl sm:rounded-2xl p-5 pb-safe max-h-[90dvh] overflow-y-auto space-y-4"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id="offline-title" className="text-base font-extrabold flex items-center gap-2">
                  <HardDrive size={18} className="text-primary" /> Estudo offline
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {isOnline ? 'Ligado à internet.' : 'Sem internet.'}
                  {usedBytes !== null && ` Espaço usado neste aparelho: ${formatSize(usedBytes)}.`}
                </p>
              </div>
              <button type="button" onClick={() => setShowDrawer(false)} className="p-2 -mr-2 -mt-1 rounded-full text-muted-foreground hover:text-foreground" aria-label="Fechar">
                <X size={18} />
              </button>
            </div>

            {/* Pacote de estudo (Premium) */}
            <section className="rounded-xl border border-border p-4">
              <p className="text-sm font-extrabold">Pacote de estudo {CONTEST_LABEL[contestId]}</p>
              <p className="text-xs text-muted-foreground mt-0.5">Matérias, quizzes e simulados com correcção, sem gastar dados móveis.</p>

              {currentPack ? (
                <div className="mt-3 rounded-lg bg-muted/50 p-3 text-xs space-y-1">
                  <p className="flex items-center gap-1.5 font-bold text-foreground">
                    {expired ? <Lock size={13} className="text-amber-600" /> : <ShieldCheck size={13} className="text-green-600" />}
                    {expired ? 'Licença offline expirada — liga-te à internet para renovar.' : 'Guardado e protegido neste aparelho'}
                  </p>
                  <p className="text-muted-foreground">Descarregado a {formatDate(currentPack.issuedAt)} · {formatSize(currentPack.sizeBytes)}</p>
                  <p className="text-muted-foreground">Válido offline até {formatDate(currentPack.expiresAt)} (renova-se sozinho quando tens internet)</p>
                </div>
              ) : !isPremium ? (
                <Link
                  href="/premium-access-payment-screen"
                  onClick={() => setShowDrawer(false)}
                  className="mt-3 flex items-center gap-3 rounded-lg border border-dashed border-primary/40 bg-primary/5 p-3 text-sm"
                >
                  <Lock size={16} className="shrink-0 text-primary" />
                  <span>
                    <strong className="block">Exclusivo do plano Premium</strong>
                    <span className="text-xs text-muted-foreground">Estuda em qualquer lado, mesmo sem saldo de dados.</span>
                  </span>
                </Link>
              ) : null}

              {replacePrompt && (
                <div className="mt-3 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs space-y-2">
                  <p className="font-bold">{replacePrompt.message}</p>
                  <ul className="text-muted-foreground">
                    {replacePrompt.devices.map((d, i) => (
                      <li key={i}>• {d.label || 'Aparelho'} — último acesso {formatDate(Date.parse(d.lastSeen))}</li>
                    ))}
                  </ul>
                  <p>Ao continuar, o aparelho usado há mais tempo perde o acesso offline.</p>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => handleDownload(true)} className="min-h-10 px-3 rounded-lg bg-primary text-primary-foreground font-bold">
                      Substituir e descarregar
                    </button>
                    <button type="button" onClick={() => setReplacePrompt(null)} className="min-h-10 px-3 rounded-lg border border-border font-bold">
                      Cancelar
                    </button>
                  </div>
                </div>
              )}

              {(isPremium || currentPack) && !replacePrompt && (
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleDownload()}
                    disabled={busy !== null || !isOnline}
                    className="flex-1 min-h-11 rounded-lg bg-primary text-primary-foreground text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {busy === 'download' ? <Loader2 size={15} className="animate-spin" /> : currentPack ? <RefreshCw size={15} /> : <DownloadCloud size={15} />}
                    {busy === 'download' ? 'A descarregar…' : currentPack ? 'Actualizar pacote' : 'Descarregar pacote'}
                  </button>
                  {currentPack && (
                    <button
                      type="button"
                      onClick={handleRemove}
                      disabled={busy !== null}
                      className="min-h-11 px-3 rounded-lg border border-border text-muted-foreground disabled:opacity-50"
                      aria-label="Apagar conteúdos offline"
                    >
                      {busy === 'remove' ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} />}
                    </button>
                  )}
                </div>
              )}
            </section>

            {/* Páginas da aplicação (todos os utilizadores) */}
            <section className="rounded-xl border border-border p-4">
              <p className="text-sm font-extrabold">Páginas da aplicação</p>
              <p className="text-xs text-muted-foreground mt-0.5">Para a app abrir sem internet. Ocupa cerca de 1–3 MB.</p>
              <button
                type="button"
                onClick={handlePages}
                disabled={busy !== null || !isOnline}
                className="mt-3 w-full min-h-11 rounded-lg border border-border text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {busy === 'pages' ? <Loader2 size={15} className="animate-spin" /> : <DownloadCloud size={15} />}
                {busy === 'pages' ? 'A guardar…' : 'Guardar páginas'}
              </button>
            </section>

            <p className="text-[11px] text-muted-foreground leading-relaxed flex gap-2">
              <ShieldCheck size={14} className="shrink-0 text-primary" />
              O conteúdo Premium fica cifrado e ligado a este aparelho e à tua conta. Não pode ser copiado para outro telemóvel e é apagado ao terminar sessão. Máximo de 2 aparelhos por conta.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
