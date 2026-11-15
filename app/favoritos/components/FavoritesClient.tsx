'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookMarked,
  BookOpen,
  Headphones,
  Trash2,
  ChevronRight,
  Sparkles,
  Star,
  LayoutDashboard,
  Trophy,
  BarChart3,
  Map as MapIcon,
  ChevronDown,
  Crown,
  Lock,
  LogOut,
} from 'lucide-react';
import AppLogo from '@/components/ui/AppLogo';
import ThemeToggle from '@/components/ThemeToggle';
import ContestIcon from '@/components/ui/ContestIcon';
import { logoutUser } from '@/lib/offline-store';
import { getSubCareerKeyForArea, PUBLISHED_CONTEST_IDS } from '@/data/contest-meta';
import { readActiveContest } from '@/lib/active-contest';
import { fetchContestMeta } from '@/lib/content-client';
import type { ActiveContestInfo } from '@/lib/content-types';

// Só concursos publicados.
const CONTEST_IDS = PUBLISHED_CONTEST_IDS;

const ACCENT_COLOR = '#274473';

interface ChapterFavorite {
  key: string;
  contestId: string;
  sigla: string;
  color: string;
  numero: number;
  titulo: string;
  duracao?: string;
}

interface AudioFavorite {
  id: string;
  titulo: string;
  categoria: string;
  duracao: string;
  concursoRelacionado: string;
}

function readBookmarkedChapters(contestId: string): number[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(`preparacao_bookmarks_${contestId}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((n) => typeof n === 'number') : [];
  } catch {
    return [];
  }
}

function readBookmarkedAudioIds(): string[] {
  if (typeof window === 'undefined') return ['audio-01'];
  try {
    const raw = localStorage.getItem('preparacao_bookmarked_audios');
    const parsed = raw ? JSON.parse(raw) : ['audio-01'];
    return Array.isArray(parsed) ? parsed : ['audio-01'];
  } catch {
    return ['audio-01'];
  }
}

type TabType = 'todos' | 'capitulos' | 'audios';

type HubTab = 'overview' | 'chapters' | 'roadmap' | 'gap' | 'audio' | 'ranking';

interface SessionUser {
  username?: string | null;
  phone?: string;
  name?: string | null;
  isPremium: boolean;
  role: string;
}

export default function FavoritesClient() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [selectedTab, setSelectedTab] = useState<TabType>('todos');
  const [chapterFavorites, setChapterFavorites] = useState<ChapterFavorite[]>([]);
  const [audioFavorites, setAudioFavorites] = useState<AudioFavorite[]>([]);
  const [activeContestId, setActiveContestId] = useState<string>('minint');
  const [user, setUser] = useState<SessionUser | null>(null);
  const [activeContestInfo, setActiveContestInfo] = useState<ActiveContestInfo | null>(null);

  const activeConcurso = { ...(activeContestInfo ?? { id: 'minint', sigla: 'MININT', nome: 'Ministério do Interior', area: 'Função Pública', color: ACCENT_COLOR, bgLight: '#1B3A6B14', borderColor: '#1B3A6B30', textColor: '#1B3A6B', icon: 'shield', dataExame: '', diasRestantes: 0 }), color: ACCENT_COLOR };

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (typeof window === 'undefined') return;

      setMounted(true);

      const savedContest = readActiveContest();
      setActiveContestId(savedContest);
      const metaForActive = await fetchContestMeta(savedContest);
      if (metaForActive) setActiveContestInfo(metaForActive.activeContest);

      const savedUser = localStorage.getItem('preparacao_user');
      if (savedUser) {
        try {
          setUser(JSON.parse(savedUser));
        } catch (e) {
          console.error('Error parsing user:', e);
        }
      }

      let activeSubCareer = localStorage.getItem('preparacao_active_sub_career') || undefined;
      if (!activeSubCareer) {
        const activeContestId = readActiveContest();
        const activeArea = localStorage.getItem('preparacao_active_area') || undefined;
        const derived = getSubCareerKeyForArea(activeContestId, activeArea);
        if (derived) activeSubCareer = derived;
      }

    const chapters: ChapterFavorite[] = [];
    for (const contestId of CONTEST_IDS) {
      const numbers = readBookmarkedChapters(contestId);
      if (numbers.length === 0) continue;

      const meta = await fetchContestMeta(contestId);
      if (!meta) continue;
      const sigla = meta.activeContest.sigla;
      const color = meta.activeContest.color;

      for (const numero of numbers) {
        let titulo = '';
        let duracao: string | undefined;

        if (activeSubCareer) {
          const sub = meta.subCareers.find((s) => s.key === activeSubCareer)?.chapters.find((c) => c.numero === numero);
          if (sub) {
            titulo = sub.titulo;
            duracao = sub.duracao;
          }
        }
        if (!titulo) {
          const chapter = meta.chapters.find((c) => c.numero === numero);
          if (chapter) {
            titulo = chapter.titulo;
          } else {
            const content = meta.extraTitles.find((c) => c.numero === numero);
            if (content) {
              titulo = content.titulo;
              duracao = content.duracao;
            }
          }
        }
        if (!titulo) continue;
        chapters.push({ key: `${contestId}-${numero}`, contestId, sigla, color, numero, titulo, duracao });
      }
    }
    setChapterFavorites(chapters);

    // Os áudios são as próprias matérias (id do capítulo).
    const audioIds = readBookmarkedAudioIds();
    const audios: AudioFavorite[] = [];
    if (audioIds.length > 0) {
      const audioContestId = readActiveContest();
      const audioMeta = await fetchContestMeta(audioContestId);
      for (const chapter of audioMeta?.chapters ?? []) {
        if (!audioIds.includes(chapter.id)) continue;
        audios.push({
          id: chapter.id,
          titulo: chapter.titulo,
          categoria: audioContestId === 'minint' && chapter.numero <= 5 ? 'Matéria obrigatória' : 'Complementar',
          duracao: `Capítulo ${chapter.numero}`,
          concursoRelacionado: audioMeta?.activeContest.sigla ?? audioContestId.toUpperCase(),
        });
      }
    }
    setAudioFavorites(audios);
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const removeChapter = (fav: ChapterFavorite) => {
    if (typeof window === 'undefined') return;
    const next = readBookmarkedChapters(fav.contestId).filter((n) => n !== fav.numero);
    localStorage.setItem(`preparacao_bookmarks_${fav.contestId}`, JSON.stringify(next));
    setChapterFavorites((prev) => prev.filter((f) => f.key !== fav.key));
  };

  const removeAudio = (id: string) => {
    if (typeof window === 'undefined') return;
    const next = readBookmarkedAudioIds().filter((aid) => aid !== id);
    localStorage.setItem('preparacao_bookmarked_audios', JSON.stringify(next));
    setAudioFavorites((prev) => prev.filter((f) => f.id !== id));
  };

  const openChapter = (fav: ChapterFavorite) => {
    if (typeof window === 'undefined') return;
    localStorage.setItem('preparacao_active_contest', fav.contestId);
    router.push(`/smart-reader-interface?capitulo=${fav.numero}`);
  };

  const navigateHub = (item: { id: HubTab }) => {
    router.push(item.id === 'overview' ? '/student-hub' : `/student-hub?aba=${item.id}`);
  };

  const totalCount = chapterFavorites.length + audioFavorites.length;
  const showChapters = selectedTab !== 'audios';
  const showAudios = selectedTab !== 'capitulos';

  if (!mounted) return null;

  const tabs: { id: TabType; label: string; count: number }[] = [
    { id: 'todos', label: 'Todos', count: totalCount },
    { id: 'capitulos', label: 'Capítulos', count: chapterFavorites.length },
    { id: 'audios', label: 'Áudios', count: audioFavorites.length },
  ];

  const hubNavItems: { id: HubTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Visão Geral', icon: <LayoutDashboard size={18} /> },
    { id: 'chapters', label: 'Capítulos', icon: <BookOpen size={18} /> },
    { id: 'roadmap', label: 'Roteiro', icon: <MapIcon size={18} /> },
    { id: 'gap', label: 'Desempenho', icon: <BarChart3 size={18} /> },
    { id: 'audio', label: 'Biblioteca Áudio', icon: <Headphones size={18} /> },
    { id: 'ranking', label: 'Ranking & Streak', icon: <Trophy size={18} /> },
  ];

  const renderFavoritesContent = () => (
    <>
      {/* Tabs */}
      <div className="flex items-center gap-1.5 flex-wrap">
        {tabs.map((tab) => {
          const active = selectedTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setSelectedTab(tab.id)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-700 border transition-all cursor-pointer ${active
                ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                : 'bg-card border-border text-muted-foreground hover:text-foreground hover:bg-muted/30'
                }`}
            >
              {tab.label}
              <span className={`text-[10px] font-800 px-1.5 py-0.5 rounded-full ${active ? 'bg-primary-foreground/20' : 'bg-muted text-muted-foreground'}`}>
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {totalCount === 0 ? (
        <div className="bg-card border border-border rounded-[8px] p-10 text-center shadow-card">
          <div className="w-16 h-16 mx-auto rounded-[8px] bg-primary/10 text-primary flex items-center justify-center mb-4">
            <BookMarked size={28} />
          </div>
          <h2 className="text-base font-800 text-foreground">Ainda não tens favoritos</h2>
          <p className="text-xs text-muted-foreground max-w-sm mx-auto mt-1.5 leading-relaxed">
            Guarda capítulos no Leitor Inteligente e áudios na Biblioteca de Áudio — vais encontrá-los todos aqui para reverter quando quiseres.
          </p>
          <button
            onClick={() => navigateHub({ id: 'overview' })}
            className="mt-5 inline-flex items-center gap-2 bg-primary text-primary-foreground text-xs font-800 px-4 py-2.5 rounded-lg hover:opacity-90 transition-opacity"
          >
            <Sparkles size={14} />
            Explorar o Painel do Estudante
          </button>
        </div>
      ) : (
        <>
          {/* Chapters Section */}
          {showChapters && (
            <section className="space-y-3">
              <div className="flex items-center gap-2">
                <BookOpen size={16} className="text-primary" />
                <h2 className="text-sm font-800 text-foreground uppercase tracking-wider">
                  Capítulos Guardados
                </h2>
                {chapterFavorites.length === 0 && (
                  <span className="text-[10px] font-600 text-muted-foreground">— nenhum por enquanto</span>
                )}
              </div>

              {chapterFavorites.length === 0 ? (
                <div className="bg-card border border-dashed border-border rounded-[8px] p-8 text-center">
                  <p className="text-xs text-muted-foreground max-w-xs mx-auto leading-relaxed">
                    Marca um capítulo com o ícone de marcador dentro do Leitor Inteligente para o veres aqui.
                  </p>
                  <button
                    onClick={() => router.push('/smart-reader-interface')}
                    className="mt-4 inline-flex items-center gap-1.5 bg-primary text-primary-foreground text-xs font-700 px-3.5 py-2 rounded-lg hover:opacity-90 transition-opacity"
                  >
                    <BookOpen size={13} />
                    Abrir Leitor Inteligente
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {chapterFavorites.map((fav) => (
                    <div
                      key={fav.key}
                      className="bg-card border border-border rounded-[8px] p-4 shadow-card flex items-center gap-4 hover:shadow-md transition-shadow"
                    >
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center text-[10px] font-800 shrink-0"
                        style={{ backgroundColor: `${fav.color}18`, color: fav.color, border: `1px solid ${fav.color}30` }}
                      >
                        {fav.sigla}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[10px] font-800 text-muted-foreground uppercase tracking-wider">
                            Capítulo {fav.numero}
                          </span>
                          {fav.duracao && (
                            <span className="text-[10px] font-600 text-muted-foreground bg-muted rounded-full px-2 py-0.5">
                              {fav.duracao}
                            </span>
                          )}
                        </div>
                        <h3 className="text-sm font-700 text-foreground leading-snug mt-0.5 truncate">
                          {fav.titulo}
                        </h3>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => openChapter(fav)}
                          className="inline-flex items-center gap-1.5 bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-700 px-3 py-2 rounded-lg transition-all cursor-pointer"
                        >
                          Abrir
                          <ChevronRight size={14} />
                        </button>
                        <button
                          onClick={() => removeChapter(fav)}
                          className="p-2 rounded-lg border border-border text-muted-foreground hover:text-red-500 hover:border-red-300 transition-colors cursor-pointer"
                          title="Remover dos favoritos"
                          aria-label="Remover dos favoritos"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Audio Section */}
          {showAudios && (
            <section className="space-y-3">
              <div className="flex items-center gap-2">
                <Headphones size={16} className="text-primary" />
                <h2 className="text-sm font-800 text-foreground uppercase tracking-wider">
                  Áudios Guardados
                </h2>
                {audioFavorites.length === 0 && (
                  <span className="text-[10px] font-600 text-muted-foreground">— nenhum por enquanto</span>
                )}
              </div>

              {audioFavorites.length === 0 ? (
                <div className="bg-card border border-dashed border-border rounded-[8px] p-8 text-center">
                  <p className="text-xs text-muted-foreground max-w-xs mx-auto leading-relaxed">
                    Marca um áudio como favorito dentro da Biblioteca de Áudio para o veres aqui.
                  </p>
                  <button
                    onClick={() => navigateHub({ id: 'audio' })}
                    className="mt-4 inline-flex items-center gap-1.5 bg-primary text-primary-foreground text-xs font-700 px-3.5 py-2 rounded-lg hover:opacity-90 transition-opacity"
                  >
                    <Headphones size={13} />
                    Abrir Biblioteca de Áudio
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {audioFavorites.map((audio) => (
                    <div
                      key={audio.id}
                      className="bg-card border border-border rounded-[8px] p-4 shadow-card flex items-center gap-4 hover:shadow-md transition-shadow"
                    >
                      <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                        <Headphones size={16} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="text-sm font-700 text-foreground leading-snug truncate">{audio.titulo}</h3>
                        <p className="text-[11px] text-muted-foreground mt-0.5 truncate">
                          {audio.categoria} · {audio.duracao} · {audio.concursoRelacionado}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => navigateHub({ id: 'audio' })}
                          className="inline-flex items-center gap-1.5 bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-700 px-3 py-2 rounded-lg transition-all cursor-pointer"
                        >
                          Ouvir
                          <ChevronRight size={14} />
                        </button>
                        <button
                          onClick={() => removeAudio(audio.id)}
                          className="p-2 rounded-lg border border-border text-muted-foreground hover:text-red-500 hover:border-red-300 transition-colors cursor-pointer"
                          title="Remover dos favoritos"
                          aria-label="Remover dos favoritos"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}
        </>
      )}
    </>
  );

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row transition-colors duration-300">
      {/* Sidebar Navigation - Desktop */}
      <aside className="hidden md:flex md:flex-col md:w-62 bg-card border-r border-border shrink-0 sticky top-0 h-screen overflow-y-auto z-20">
        {/* Sidebar Header: Logo & Member Tier */}
        <div className="px-6 py-5 border-b border-border flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <AppLogo size={34} onClick={() => router.push('/')} />
            <span className="font-display text-base font-extrabold text-primary">
              Prep. Inteligente
            </span>
          </div>

          {user?.isPremium ? (
            <div className="flex items-center justify-between bg-muted border border-border px-3 py-1.5 rounded-[8px]">
              <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 text-[10px] font-extrabold">
                <Crown size={12} className="fill-amber-500" />
                Membro Premium
              </span>
            </div>
          ) : (
            <div
              onClick={() => router.push('/premium-access-payment-screen')}
              className="flex items-center justify-between bg-muted border border-border px-3 py-1.5 rounded-xl cursor-pointer hover:bg-muted/80 transition-colors"
            >
              <span className="inline-flex items-center gap-1 text-muted-foreground text-[10px] font-bold">
                <Lock size={11} />
                Plano Gratuito
              </span>
              <span className="text-[9px] font-bold text-primary hover:underline">Upgrade</span>
            </div>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-4 py-6 space-y-1.5">
          {hubNavItems.map((item) => (
            <button
              key={item.id}
              onClick={() => navigateHub(item)}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-[8px] text-xs font-bold transition-all cursor-pointer text-muted-foreground hover:text-foreground hover:bg-muted/30"
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
          <button
            className="w-full flex items-center gap-3 px-4 py-3 rounded-[8px] text-xs font-bold transition-all cursor-pointer"
            style={{
              backgroundColor: `${ACCENT_COLOR}33`,
              color: ACCENT_COLOR,
              borderColor: `${ACCENT_COLOR}66`,
            }}
            aria-label="Os Meus Favoritos"
          >
            <BookMarked size={18} />
            <span>Favoritos</span>
          </button>
        </nav>

        {/* Active Contest Card (Compact) */}
        <div className="p-4 mx-4 mb-4 border border-border bg-muted/20 rounded-[8px] space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-lg">
              <ContestIcon name={activeConcurso.icon} size={18} />
            </span>
            <div>
              <p className="text-[10px] font-extrabold text-muted-foreground uppercase leading-none">Concurso Ativo</p>
              <p className="text-xs font-bold text-foreground truncate max-w-[130px] mt-0.5">{activeConcurso.sigla}</p>
            </div>
          </div>
          <button
            onClick={() => router.push('/onboarding-contest-selection-screen')}
            className="w-full py-1.5 bg-card hover:bg-muted border border-border rounded-lg text-[9px] font-bold text-foreground transition-all cursor-pointer"
          >
            Trocar Concurso
          </button>
        </div>
      </aside>

      {/* Mobile Top Header Navigation */}
      <div className="md:hidden flex flex-col w-full bg-card border-b border-border sticky top-0 z-30 px-4 py-3 shadow-xs">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <AppLogo size={28} onClick={() => router.push('/')} />
            <span className="font-display text-sm font-extrabold text-primary truncate">
              Os Meus Favoritos
            </span>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <ThemeToggle />
            {user ? (
              <button
                onClick={async () => {
                  await logoutUser();
                  setUser(null);
                  router.push('/entrar');
                }}
                title="Sair da conta"
                aria-label="Sair da conta"
                className="w-8 h-8 rounded-xl border border-border bg-card text-muted-foreground hover:text-red-500 flex items-center justify-center transition-colors cursor-pointer"
              >
                <LogOut size={14} />
              </button>
            ) : (
              <button
                onClick={() => router.push('/entrar')}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl font-bold text-xs border border-border bg-card text-foreground hover:bg-primary/10 hover:text-primary transition-colors cursor-pointer"
              >
                Entrar
              </button>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={() => router.push('/onboarding-contest-selection-screen')}
          aria-label={`Trocar trilha atual: ${activeConcurso.sigla}`}
          className="mt-3 flex w-full items-center justify-between gap-3 rounded-xl border border-primary/20 bg-primary/5 px-3 py-2 text-left text-primary transition-colors hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        >
          <span className="flex min-w-0 items-center gap-2">
            <MapIcon size={15} aria-hidden="true" />
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">Trilha</span>
            <span className="truncate text-xs font-extrabold">{activeConcurso.sigla}</span>
          </span>
          <ChevronDown size={15} aria-hidden="true" />
        </button>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header - Desktop only */}
        <header className="hidden md:flex items-center justify-between px-8 py-4 bg-card border-b border-border sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <div className="w-1.5 h-6 rounded-full" style={{ backgroundColor: ACCENT_COLOR }} />
            <h2 className="text-sm font-extrabold text-foreground uppercase tracking-wider">
              Os Meus Favoritos
            </h2>
          </div>

          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 rounded-full px-3 py-1 text-xs font-700">
              <Star size={12} className="fill-amber-500" />
              {totalCount} favoritos
            </span>
            <ThemeToggle />
            {user ? (
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-border bg-card">
                  <div className="w-6 h-6 rounded-[8px] bg-primary/10 text-primary flex items-center justify-center text-[10px] font-extrabold">
                    {user.name ? user.name.charAt(0).toUpperCase() : 'BI'}
                  </div>
                  <div className="leading-tight">
                    <p className="text-xs font-extrabold text-foreground">
                      {user.name || user.username}
                    </p>
                    <p className="text-[10px] text-muted-foreground">Conta verificada</p>
                  </div>
                </div>
                <button
                  onClick={async () => {
                    await logoutUser();
                    setUser(null);
                    router.push('/entrar');
                  }}
                  title="Sair da conta"
                  className="w-8 h-8 rounded-xl border border-border bg-card text-muted-foreground hover:text-red-500 hover:border-red-300 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <LogOut size={14} />
                </button>
              </div>
            ) : (
              <button
                onClick={() => router.push('/entrar')}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-semibold text-sm transition-all border border-border bg-card text-foreground hover:bg-primary/10 hover:text-primary"
              >
                Entrar
              </button>
            )}
          </div>
        </header>

        {/* Content Body */}
        <main className="flex-1 p-4 sm:p-8 space-y-6 overflow-y-auto pb-24 md:pb-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedTab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.15 }}
              className="space-y-6"
            >
              {renderFavoritesContent()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Bottom Nav Bar - Mobile only */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-card/95 backdrop-blur-md border-t border-border flex items-center justify-around py-2 px-1 pb-safe shadow-lg">
        {hubNavItems.map((item) => (
          <button
            key={item.id}
            onClick={() => navigateHub(item)}
            className="flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-xl transition-all cursor-pointer text-muted-foreground"
          >
            <div className="p-1 rounded-lg">
              {item.icon}
            </div>
            <span className="text-[9px] tracking-tight">{item.label.split(' ')[0]}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}