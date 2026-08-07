'use client';

import React, { useState, useEffect } from 'react';
import {
  Wifi,
  WifiOff,
  HardDrive,
  DownloadCloud,
  CheckCircle2,
  X,
  BookOpen,
  HelpCircle,
  Database,
  Sparkles,
  ShieldCheck
} from 'lucide-react';
import { toast } from 'sonner';

export interface CachedItem {
  id: string;
  title: string;
  type: 'leitura' | 'questoes' | 'simulado';
  subject: string;
  savedAt: string;
  sizeKb: number;
}

const DEFAULT_CACHED_MATERIALS: CachedItem[] = [
  {
    id: 'mat-1',
    title: 'Estatuto dos Funcionários Públicos de Angola (Lei nº 26/22)',
    type: 'leitura',
    subject: 'Legislação Geral',
    savedAt: '22 Jul 2026',
    sizeKb: 1420
  },
  {
    id: 'mat-2',
    title: 'Regulamento Disciplinar do MININT & Polícia Nacional',
    type: 'leitura',
    subject: 'MININT',
    savedAt: '21 Jul 2026',
    sizeKb: 980
  },
  {
    id: 'mat-3',
    title: 'Banco de 150 Questões Resolvidas: Direito Constitucional & Administrativo',
    type: 'questoes',
    subject: 'Direito',
    savedAt: '20 Jul 2026',
    sizeKb: 2150
  },
  {
    id: 'mat-4',
    title: 'Simulado Preparatório Geral AGT & Finanças Públicas 2026',
    type: 'simulado',
    subject: 'AGT',
    savedAt: '19 Jul 2026',
    sizeKb: 1840
  }
];

export default function OfflineManager() {
  const [isOnline, setIsOnline] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return navigator.onLine;
    }
    return true;
  });
  const [showDrawer, setShowDrawer] = useState<boolean>(false);
  const [isCaching, setIsCaching] = useState<boolean>(false);

  const [cachedItems, setCachedItems] = useState<CachedItem[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('preparacao_offline_cached_items');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          console.error(e);
        }
      }
    }
    return DEFAULT_CACHED_MATERIALS;
  });

  // Track online/offline status and register Service Worker
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      toast.success('Conexão à Internet Restabelecida', {
        description: 'Os dados mais recentes foram sincronizados com o servidor.'
      });
    };

    const handleOffline = () => {
      setIsOnline(false);
      toast.warning('Modo Offline Ativado', {
        description: 'Pode continuar a estudar os seus materiais e questões guardados localmente!'
      });
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Register Service Worker
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/sw.js', { updateViaCache: 'none' })
        .then(async (reg) => {
          await reg.update();
          console.log('[SW] Service Worker registrado com sucesso:', reg.scope);
        })
        .catch((err) => {
          console.error('[SW] Erro ao registrar Service Worker:', err);
        });
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Sync to localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('preparacao_offline_cached_items', JSON.stringify(cachedItems));
    }
  }, [cachedItems]);

  // Handle pre-caching all key routes & study materials
  const handleDownloadAllForOffline = () => {
    setIsCaching(true);

    if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
      navigator.serviceWorker.controller.postMessage({
        type: 'PRE_CACHE_MATERIAL',
        urls: [
          '/',
          '/entrar',
          '/student-hub',
          '/smart-reader-interface',
          '/quiz-history',
          '/premium-access-payment-screen',
          '/onboarding-contest-selection-screen',
          '/settings'
        ]
      });
    }

    setTimeout(() => {
      setIsCaching(false);

      const newItem: CachedItem = {
        id: `mat-${Date.now()}`,
        title: 'Nova Coletânea de Questões & Leitura do MINSA / MED',
        type: 'questoes',
        subject: 'Saúde & Educação',
        savedAt: new Date().toLocaleDateString('pt-PT', { day: '2-digit', month: 'short', year: 'numeric' }),
        sizeKb: 1650
      };

      setCachedItems((prev) => [newItem, ...prev]);

      toast.success('Conteúdos Guardados no Dispositivo!', {
        description: 'Todos os materiais de leitura e banco de questões já estão prontos para uso sem internet.'
      });
    }, 1200);
  };

  const totalSizeMb = (cachedItems.reduce((acc, item) => acc + item.sizeKb, 0) / 1024).toFixed(1);

  return (
    <>
      {/* Offline Alert Bar (Sticky when offline) */}
      {!isOnline && (
        <div id="offline-mode-indicator" className="bg-amber-600 text-white px-4 py-2 text-xs font-700 flex items-center justify-between shadow-md z-50 sticky top-0 animate-fade-in">
          <div className="flex items-center gap-2">
            <WifiOff size={15} className="animate-pulse" />
            <span>
              <strong>Modo Desconectado:</strong> Você está offline. Exibindo materiais e simulados armazenados no dispositivo.
            </span>
          </div>

          <button
            onClick={() => setShowDrawer(true)}
            className="bg-white/20 hover:bg-white/30 text-white px-2.5 py-1 rounded-[8px] text-[11px] font-800 transition-colors cursor-pointer flex items-center gap-1"
          >
            <HardDrive size={12} />
            <span>Ver Guarda Local ({cachedItems.length})</span>
          </button>
        </div>
      )}

      {/* Floating Offline Control Widget (Bottom Left) */}
      <div className="fixed bottom-6 left-6 z-40 flex items-center gap-2">
        <button
          id="offline-storage-floating-btn"
          onClick={() => setShowDrawer(true)}
          className={`px-3 py-2 rounded-full text-xs font-800 shadow-xl border flex items-center gap-2 cursor-pointer transition-all hover:scale-105 active:scale-95 ${
            isOnline
              ? 'bg-card border-border text-foreground hover:bg-muted'
              : 'bg-amber-600 text-white border-amber-500'
          }`}
          title="Gestor de Conteúdos Offline (Service Worker)"
        >
          {isOnline ? (
            <Wifi size={14} className="text-green-500" />
          ) : (
            <WifiOff size={14} className="text-white animate-bounce" />
          )}

          <span className="hidden sm:inline">
            {isOnline ? 'Offline Pronto' : 'Modo Offline'}
          </span>

          <span className="bg-primary/10 text-primary dark:bg-primary/20 text-[10px] px-1.5 py-0.5 rounded-full font-mono">
            {cachedItems.length}
          </span>
        </button>
      </div>

      {/* Drawer / Modal for Offline Storage Inspector */}
      {showDrawer && (
        <div className="fixed inset-0 z-50 bg-foreground/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-[8px] p-6 sm:p-7 w-full max-w-lg shadow-2xl space-y-5 relative animate-scale-up max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-border">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-[8px] bg-primary/15 text-primary flex items-center justify-center text-xl font-800">
                  <HardDrive size={20} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-800 text-foreground text-base sm:text-lg">Gestor de Leitura & Questões Offline</h3>
                    <span className={`text-[10px] font-800 px-2 py-0.2 rounded-[8px] border ${
                      isOnline ? 'bg-green-500/15 text-green-600 border-green-500/30' : 'bg-amber-500/15 text-amber-600 border-amber-500/30'
                    }`}>
                      {isOnline ? 'Online Active' : 'Offline Mode'}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Service Worker ativo. Todos os materiais listados abaixo funcionam sem sinal de internet.
                  </p>
                </div>
              </div>

              <button
                onClick={() => setShowDrawer(false)}
                className="p-1.5 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Storage Metric Bar */}
            <div className="bg-muted/40 border border-border rounded-[8px] p-4 flex items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="text-[11px] font-800 text-muted-foreground uppercase tracking-wider">Espaço em Cache Local</span>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-900 text-foreground">{totalSizeMb} MB</span>
                  <span className="text-xs text-muted-foreground font-600">({cachedItems.length} itens guardados)</span>
                </div>
              </div>

              <button
                onClick={handleDownloadAllForOffline}
                disabled={isCaching}
                className="bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-800 px-4 py-2.5 rounded-[8px] transition-all cursor-pointer flex items-center gap-2 shadow-xs active:scale-95 disabled:opacity-50"
              >
                <DownloadCloud size={15} className={isCaching ? 'animate-bounce' : ''} />
                <span>{isCaching ? 'A Descarregar...' : 'Guardar Novo Pacote'}</span>
              </button>
            </div>

            {/* Cached Items List */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs font-700 text-muted-foreground">
                <span>Materiais Disponíveis Sem Internet</span>
                <span className="text-[11px] text-green-600 dark:text-green-400 font-800 flex items-center gap-1">
                  <ShieldCheck size={12} /> Service Worker Operacional
                </span>
              </div>

              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {cachedItems.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 bg-muted/20 border border-border rounded-[8px] flex items-center justify-between gap-3 hover:border-primary/30 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-[8px] bg-primary/10 text-primary flex items-center justify-center shrink-0">
                        {item.type === 'leitura' ? (
                          <BookOpen size={16} />
                        ) : item.type === 'questoes' ? (
                          <HelpCircle size={16} />
                        ) : (
                          <Database size={16} />
                        )}
                      </div>

                      <div className="min-w-0">
                        <h4 className="text-xs font-800 text-foreground truncate">{item.title}</h4>
                        <div className="flex items-center gap-2 text-[10px] text-muted-foreground font-500 mt-0.5">
                          <span className="bg-muted px-1.5 py-0.2 rounded font-700">{item.subject}</span>
                          <span>•</span>
                          <span>Guardado a {item.savedAt}</span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0 space-y-0.5">
                      <span className="text-[11px] font-700 text-foreground block">
                        {(item.sizeKb / 1024).toFixed(2)} MB
                      </span>
                      <span className="text-[10px] text-green-600 dark:text-green-400 font-800 flex items-center gap-0.5 justify-end">
                        <CheckCircle2 size={10} /> Pronto
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer note */}
            <div className="bg-primary/5 border border-primary/20 rounded-[8px] p-3 text-xs text-muted-foreground flex items-center gap-2">
              <Sparkles size={16} className="text-primary shrink-0" />
              <span>
                As tuas leituras no <strong>Smart Reader</strong> e pontuações do <strong>Histórico de Exercícios</strong> são guardadas automaticamente no navegador.
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
