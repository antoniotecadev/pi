'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { Download, MoreVertical, PlusSquare, Share, X } from 'lucide-react';

/** Evento "beforeinstallprompt" (Chrome/Edge/Samsung Internet no Android). */
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

type Platform = 'installed' | 'android-prompt' | 'android-manual' | 'ios' | 'desktop' | 'unknown';

const DISMISS_KEY = 'preparacao_install_dismissed_at';
const DISMISS_DAYS = 7;

function detectPlatform(): Platform {
  if (typeof window === 'undefined') return 'unknown';
  const standalone =
    window.matchMedia?.('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
  if (standalone) return 'installed';
  const ua = navigator.userAgent;
  // iPadOS 13+ apresenta-se como Mac; distingue-se pelo ecrã táctil.
  const isIos = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (isIos) return 'ios';
  if (/Android/i.test(ua)) return 'android-manual';
  return 'desktop';
}

const isIpad = () =>
  typeof navigator !== 'undefined' &&
  (/iPad/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));

interface Props {
  /** 'card': cartão na página inicial; 'banner': faixa que se pode fechar. */
  variant?: 'card' | 'banner';
}

/**
 * Convite para instalar a plataforma como aplicação (PWA).
 * Android: botão de instalação nativo. iPhone/iPad: passos "Partilhar →
 * Adicionar ao ecrã principal" (a Apple não permite instalar por botão).
 */
export default function InstallAppPrompt({ variant = 'card' }: Props) {
  const [platform, setPlatform] = useState<Platform>('unknown');
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [showSteps, setShowSteps] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    setPlatform(detectPlatform());

    if (variant === 'banner') {
      try {
        const at = Number(localStorage.getItem(DISMISS_KEY)) || 0;
        if (Date.now() - at < DISMISS_DAYS * 24 * 60 * 60 * 1000) setDismissed(true);
      } catch {
        // armazenamento indisponível
      }
    }

    const onPrompt = (event: Event) => {
      event.preventDefault();
      setDeferred(event as BeforeInstallPromptEvent);
      setPlatform('android-prompt');
    };
    const onInstalled = () => setPlatform('installed');
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, [variant]);

  if (platform === 'installed' || platform === 'unknown' || dismissed) return null;
  // No computador só aparece se o navegador oferecer a instalação.
  if (platform === 'desktop' && !deferred) return null;

  const install = async () => {
    if (deferred) {
      await deferred.prompt();
      const choice = await deferred.userChoice.catch(() => null);
      if (choice?.outcome === 'accepted') setPlatform('installed');
      setDeferred(null);
      return;
    }
    setShowSteps(true);
  };

  const dismiss = () => {
    setDismissed(true);
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      // ignorar
    }
  };

  const primaryLabel = deferred ? 'Instalar' : 'Ver como instalar';

  return (
    <>
      {variant === 'card' ? (
        <div className="flex flex-col gap-3 rounded-2xl border border-primary/25 bg-primary/5 p-4 sm:flex-row sm:items-center sm:gap-4">
          <div className="flex items-center gap-3 sm:contents">
          <Image src="/favicon/android-chrome-192x192.png" alt="" width={48} height={48} className="h-12 w-12 shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-extrabold text-foreground">Instala a app no teu telemóvel</p>
            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
              Fica no ecrã principal como uma aplicação, abre mais rápido e ocupa pouco espaço.
            </p>
          </div>
          </div>
          <button
            type="button"
            onClick={install}
            className="min-h-11 w-full sm:w-auto shrink-0 rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground flex items-center justify-center gap-1.5"
          >
            <Download size={16} /> {primaryLabel}
          </button>
        </div>
      ) : (
        <div className="flex items-center gap-3 rounded-xl border border-primary/25 bg-primary/5 px-3 py-2.5">
          <Image src="/favicon/android-chrome-192x192.png" alt="" width={32} height={32} className="h-8 w-8 shrink-0" />
          <p className="min-w-0 flex-1 text-xs font-semibold text-foreground">Instala a app no ecrã principal para abrires mais rápido.</p>
          <button type="button" onClick={install} className="min-h-10 shrink-0 rounded-lg bg-primary px-3 text-xs font-bold text-primary-foreground">
            {primaryLabel}
          </button>
          <button type="button" onClick={dismiss} className="shrink-0 p-2 -mr-1 text-muted-foreground" aria-label="Fechar">
            <X size={16} />
          </button>
        </div>
      )}

      {showSteps && (
        <div className="fixed inset-0 z-[60] bg-black/50 flex items-end sm:items-center justify-center" onClick={() => setShowSteps(false)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="install-title"
            className="w-full sm:max-w-md bg-card border border-border rounded-t-2xl sm:rounded-2xl p-5 pb-safe max-h-[90dvh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <h2 id="install-title" className="text-base font-extrabold">
                {platform === 'ios' ? (isIpad() ? 'Instalar no iPad' : 'Instalar no iPhone') : 'Instalar no Android'}
              </h2>
              <button type="button" onClick={() => setShowSteps(false)} className="p-2 -mr-2 -mt-1 text-muted-foreground" aria-label="Fechar">
                <X size={18} />
              </button>
            </div>

            {platform === 'ios' ? (
              <ol className="mt-4 space-y-4 text-sm">
                <li className="flex gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 font-bold text-primary">1</span>
                  <span>
                    Toca no botão <strong>Partilhar</strong>{' '}
                    <Share size={16} className="inline -mt-1 text-primary" aria-label="ícone Partilhar" />{' '}
                    {isIpad() ? 'no topo do ecrã, junto ao endereço.' : 'na barra de baixo do Safari.'}
                    <span className="block mt-1 text-xs text-muted-foreground">No Chrome, o botão Partilhar está junto à barra de endereço.</span>
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 font-bold text-primary">2</span>
                  <span>
                    Desliza a lista e toca em <strong>Adicionar ao ecrã principal</strong>{' '}
                    <PlusSquare size={16} className="inline -mt-1 text-primary" aria-label="ícone Adicionar" />.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 font-bold text-primary">3</span>
                  <span>Toca em <strong>Adicionar</strong>. A app aparece no ecrã principal com o logótipo da Preparação Inteligente.</span>
                </li>
              </ol>
            ) : (
              <ol className="mt-4 space-y-4 text-sm">
                <li className="flex gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 font-bold text-primary">1</span>
                  <span>
                    Abre o menu do navegador <MoreVertical size={16} className="inline -mt-1 text-primary" aria-label="ícone de menu" /> (os
                    três pontos no canto superior direito do Chrome).
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 font-bold text-primary">2</span>
                  <span>Toca em <strong>Instalar aplicação</strong> ou <strong>Adicionar ao ecrã inicial</strong>.</span>
                </li>
                <li className="flex gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 font-bold text-primary">3</span>
                  <span>Confirma em <strong>Instalar</strong>. A app fica na lista de aplicações do telemóvel.</span>
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowSteps(false)}
              className="mt-5 w-full min-h-12 rounded-xl bg-primary text-sm font-bold text-primary-foreground"
            >
              Entendi
            </button>
          </div>
        </div>
      )}
    </>
  );
}
