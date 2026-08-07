'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Trophy, Flame, Target, Sparkles, TrendingUp, TrendingDown, Minus, Info, Award, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const RANKING_CACHE_KEY = 'preparacao_ranking_cache';

interface Competitor {
  id: string;
  name: string;
  location: string;
  quizAverage: number;
  streak: number;
  xp: number;
  avatarSeed: string;
  isCurrentUser?: boolean;
}

interface LeaderboardProps {
  userStreak: number;
  userQuizAverage: number;
  userXp: number;
  userEmail?: string;
  userName?: string | null;
  userLocation?: string | null;
  showCurrentUser?: boolean;
}

type RankingApiEntry = {
  id: string;
  name?: string | null;
  location?: string | null;
  quizAverage: number;
  streak: number;
  xp: number;
  avatarSeed?: string | null;
};

export default function Leaderboard({
  userStreak,
  userQuizAverage,
  userXp,
  userEmail = 'antoniojosebuaioteca@gmail.com',
  userName,
  userLocation,
  showCurrentUser = true,
}: LeaderboardProps) {
  type FilterType = 'performance' | 'consistency' | 'xp';
  const [activeFilter, setActiveFilter] = useState<FilterType>('performance');
  const [communityCompetitors, setCommunityCompetitors] = useState<Competitor[]>([]);
  const [previousRanking, setPreviousRanking] = useState<Competitor[]>([]);

  const readCachedRanking = () => {
    if (typeof window === 'undefined') return [] as Competitor[];
    try {
      const raw = localStorage.getItem(RANKING_CACHE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as Competitor[];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  const writeCachedRanking = (items: Competitor[]) => {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(RANKING_CACHE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage quota errors
    }
  };

  useEffect(() => {
    const controller = new AbortController();

    const loadRanking = async () => {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        setCommunityCompetitors(readCachedRanking());
        return;
      }

      try {
        const previous = readCachedRanking();
        const response = await fetch('/api/ranking', { signal: controller.signal });
        if (!response.ok) {
          setPreviousRanking(readCachedRanking());
          setCommunityCompetitors(readCachedRanking());
          return;
        }

        const payload = await response.json() as { ranking?: RankingApiEntry[] };
        const items = Array.isArray(payload.ranking) ? payload.ranking : [];

        const mapped = items.map((item, index) => ({
          id: item.id,
          name: item.name?.trim() || '-----',
          location: item.location?.trim() || '-----',
          quizAverage: Number(item.quizAverage) || 0,
          streak: Number(item.streak) || 0,
          xp: Number(item.xp) || 0,
          avatarSeed: item.avatarSeed?.trim() || String.fromCharCode(65 + (index % 26)),
        }));

        setPreviousRanking(previous);
        setCommunityCompetitors(mapped);
        writeCachedRanking(mapped);
      } catch (error) {
        if (!(error instanceof DOMException && error.name === 'AbortError')) {
          console.error('Failed to load ranking', error);
          setCommunityCompetitors(readCachedRanking());
        }
      }
    };

    loadRanking();

    return () => controller.abort();
  }, []);

  // Anonymize the active user's email or use the profile name if it exists.
  const userNickname = useMemo(() => {
    if (userName?.trim()) {
      return userName.trim();
    }

    const parts = userEmail.split('@');
    const username = parts[0];
    if (username.length > 8) {
      return `${username.substring(0, 8)}... (Você)`;
    }
    return `${username} (Você)`;
  }, [userEmail, userName]);

  const userLocationLabel = userLocation?.trim() || '-----';

  // Combine and sort dynamically
  const rankedList = useMemo(() => {
    const currentUser: Competitor = {
      id: 'current-user',
      name: userNickname,
      location: userLocationLabel,
      quizAverage: userQuizAverage,
      streak: userStreak,
      xp: userXp,
      avatarSeed: 'User',
      isCurrentUser: true,
    };

    const combined = showCurrentUser
      ? [...communityCompetitors, currentUser]
      : communityCompetitors;

    // Sort based on active filter
    if (activeFilter === 'performance') {
      combined.sort((a, b) => {
        if (b.quizAverage !== a.quizAverage) return b.quizAverage - a.quizAverage;
        return b.xp - a.xp; // Tie breaker
      });
    } else if (activeFilter === 'consistency') {
      combined.sort((a, b) => {
        if (b.streak !== a.streak) return b.streak - a.streak;
        return b.xp - a.xp; // Tie breaker
      });
    } else {
      combined.sort((a, b) => b.xp - a.xp);
    }

    return combined;
  }, [activeFilter, communityCompetitors, userQuizAverage, userStreak, userXp, userNickname, userLocationLabel, showCurrentUser]);

  const userRank = useMemo(() => {
    return rankedList.findIndex(item => item.isCurrentUser) + 1;
  }, [rankedList]);

  // Split top 3 and runner-ups (calculated on render, lightweight, no nested useMemo to prevent compiler skips)
  const top3 = rankedList.slice(0, 3);
  const podium = [];
  if (top3[1]) podium.push({ ...top3[1], displayRank: 2 });
  if (top3[0]) podium.push({ ...top3[0], displayRank: 1 });
  if (top3[2]) podium.push({ ...top3[2], displayRank: 3 });

  const runnerUps = rankedList.slice(3, 10);

  const getTrend = (id: string) => {
    const currentPosition = rankedList.findIndex(item => item.id === id);
    const previousPosition = previousRanking.findIndex(item => item.id === id);
    if (currentPosition < 0 || previousPosition < 0) return 'same';
    if (currentPosition < previousPosition) return 'up';
    if (currentPosition > previousPosition) return 'down';
    return 'same';
  };

  return (
    <div className="bg-card border border-border rounded-[8px] overflow-hidden">
      {/* Header section with theme colors */}
      <div className="px-5 py-4 border-b border-border bg-linear-to-r from-primary/5 to-transparent flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div>
            <h3 className="font-800 text-foreground text-sm tracking-tight uppercase">Leaderboard da Comunidade</h3>
            <p className="text-[10px] text-muted-foreground font-500">Ranking anónimo de preparação para o Concurso Público</p>
          </div>
        </div>

        {/* Filter buttons */}
        <div className="flex bg-muted p-1 rounded-xl self-start sm:self-auto gap-1">
          <button
            onClick={() => setActiveFilter('performance')}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-700 transition-all cursor-pointer ${activeFilter === 'performance'
              ? 'bg-card text-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground'
              }`}
          >
            <Target size={12} />
            Média Quiz
          </button>
          <button
            onClick={() => setActiveFilter('consistency')}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-700 transition-all cursor-pointer ${activeFilter === 'consistency'
              ? 'bg-card text-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground'
              }`}
          >
            <Flame size={12} />
            Streak
          </button>
          <button
            onClick={() => setActiveFilter('xp')}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-700 transition-all cursor-pointer ${activeFilter === 'xp'
              ? 'bg-card text-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground'
              }`}
          >
            <Award size={12} />
            XP
          </button>
        </div>
      </div>

      {/* Main Container: Podium + List */}
      <div className="p-5 space-y-6">

        {/* Podium Visualization */}
        <div className="grid grid-cols-3 gap-2 sm:gap-4 pt-4 max-w-lg mx-auto items-end border-b border-border/50 pb-6">
          {podium.map((competitor) => {
            const is1st = competitor.displayRank === 1;
            const is2nd = competitor.displayRank === 2;

            // Height and styling variables based on rank
            let podiumHeight = 'h-24 sm:h-28';
            let crownStyle = '';
            let medalBg = '';

            if (is1st) {
              podiumHeight = 'h-32 sm:h-38';
              crownStyle = 'text-amber-400 absolute -top-7 left-1/2 -translate-x-1/2 drop-shadow-md animate-bounce';
              medalBg = 'bg-amber-400 text-amber-950';
            } else if (is2nd) {
              podiumHeight = 'h-24 sm:h-28';
              medalBg = 'bg-slate-300 text-slate-800';
            } else {
              podiumHeight = 'h-20 sm:h-24';
              medalBg = 'bg-amber-600 text-amber-50';
            }

            return (
              <div
                key={competitor.id}
                className={`flex flex-col items-center relative ${competitor.isCurrentUser ? 'z-10' : ''}`}
              >

                {/* Avatar with dynamic outline if current user */}
                <div className="relative mb-2">
                  <div
                    className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center text-sm font-900 border-2 select-none ${competitor.isCurrentUser
                      ? 'bg-primary text-primary-foreground border-primary'
                      : is1st
                        ? 'bg-amber-100 text-amber-800 border-amber-400'
                        : is2nd
                          ? 'bg-slate-100 text-slate-800 border-slate-300'
                          : 'bg-orange-50 text-orange-800 border-orange-300'
                      }`}
                  >
                    {competitor.isCurrentUser ? 'Você' : competitor.avatarSeed}
                  </div>
                  {/* Badge position indicator */}
                  <div
                    className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-900 shadow-sm ${medalBg}`}
                  >
                    {competitor.displayRank}
                  </div>
                </div>

                {/* Nickname & Meta info */}
                <div className="text-center w-full px-1 mb-2">
                  <p
                    className={`text-[10px] sm:text-xs font-750 truncate ${competitor.isCurrentUser ? 'text-primary font-900' : 'text-foreground'
                      }`}
                  >
                    {competitor.isCurrentUser ? 'Você' : competitor.name.split('_')[0]}
                  </p>
                  <p className="text-[9px] text-muted-foreground font-600">{competitor.location}</p>

                  {/* Metric value display */}
                  <span className="inline-flex items-center gap-0.5 mt-1 px-1.5 py-0.5 rounded-full bg-muted text-[10px] font-800 text-foreground">
                    {activeFilter === 'performance' ? (
                      <>
                        <Target size={10} className="text-primary" />
                        {competitor.quizAverage}%
                      </>
                    ) : activeFilter === 'consistency' ? (
                      <>
                        <Flame size={10} className="text-amber-500 fill-amber-500/20" />
                        {competitor.streak} d
                      </>
                    ) : (
                      <>
                        <Award size={10} className="text-indigo-500" />
                        {competitor.xp} XP
                      </>
                    )}
                  </span>
                </div>

                {/* Vertical Podium Column */}
                <div
                  className={`w-full ${podiumHeight} bg-linear-to-t rounded-t-xl border border-b-0 flex flex-col justify-end p-2 transition-all duration-500 ${is1st
                    ? 'from-amber-400/20 to-amber-400/5 border-amber-400/20'
                    : is2nd
                      ? 'from-slate-400/15 to-slate-400/5 border-slate-400/20'
                      : 'from-amber-600/15 to-amber-600/5 border-amber-600/20'
                    } ${competitor.isCurrentUser ? 'bg-primary/5 border-primary/20' : ''}`}
                >
                </div>
              </div>
            );
          })}
          {podium.length === 0 && (
            <div className="col-span-3 rounded-xl border border-dashed border-border p-8 text-center">
              <Trophy size={24} className="mx-auto mb-2 text-muted-foreground" />
              <p className="text-sm font-bold text-foreground">Ranking ainda sem resultados</p>
              <p className="mt-1 text-xs text-muted-foreground">Responda a um quiz para entrar no pódio.</p>
            </div>
          )}
        </div>

        {/* List of Runners-up (Ranks 4-10) */}
        <div className="space-y-2">
          <span className="text-[10px] font-750 text-muted-foreground uppercase tracking-wider block mb-1">
            Próximos Candidatos do Ranking
          </span>

          <AnimatePresence mode="popLayout">
            {runnerUps.length > 0 ? runnerUps.map((competitor, idx) => {
              const globalRank = idx + 4;
              const trend = getTrend(competitor.id);

              return (
                <motion.div
                  layout
                  key={competitor.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className={`flex items-center justify-between p-3 rounded-xl border transition-all ${competitor.isCurrentUser
                    ? 'bg-primary/5 border-primary/25 shadow-sm'
                    : 'bg-card border-border/60 hover:bg-muted/30'
                    }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {/* Rank Number & Trend */}
                    <div className="flex items-center gap-1.5 w-8 shrink-0">
                      <span className="text-xs font-800 text-muted-foreground">
                        #{globalRank}
                      </span>
                      {trend === 'up' ? (
                        <TrendingUp size={11} className="text-green-500" />
                      ) : trend === 'down' ? (
                        <TrendingDown size={11} className="text-red-500" />
                      ) : (
                        <Minus size={10} className="text-muted-foreground/50" />
                      )}
                    </div>

                    {/* Compact Circle Avatar */}
                    <div
                      className={`w-7.5 h-7.5 rounded-lg flex items-center justify-center text-xs font-800 shrink-0 ${competitor.isCurrentUser
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-foreground'
                        }`}
                    >
                      {competitor.avatarSeed}
                    </div>

                    {/* Competitor Profile Details */}
                    <div className="min-w-0">
                      <p
                        className={`text-xs font-700 truncate ${competitor.isCurrentUser ? 'text-primary font-850' : 'text-foreground'
                          }`}
                      >
                        {competitor.name}
                      </p>
                      <p className="text-[9px] text-muted-foreground font-500">
                        {competitor.location}
                      </p>
                    </div>
                  </div>

                  {/* Competitor Score metrics */}
                  <div className="text-right shrink-0">
                    {activeFilter === 'performance' ? (
                      <div>
                        <span className="text-xs font-800 text-foreground">{competitor.quizAverage}%</span>
                        <p className="text-[9px] text-muted-foreground font-500">Média Geral</p>
                      </div>
                    ) : activeFilter === 'consistency' ? (
                      <div className="flex items-center gap-1 justify-end">
                        <Flame size={12} className="text-amber-500 fill-amber-500/10" />
                        <span className="text-xs font-800 text-foreground">{competitor.streak} dias</span>
                      </div>
                    ) : (
                      <div>
                        <span className="text-xs font-800 text-foreground">{competitor.xp} XP</span>
                        <p className="text-[9px] text-muted-foreground font-500">Total Ganho</p>
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            }) : (
              <div className="rounded-xl border border-dashed border-border p-4 text-center">
                <p className="text-xs text-muted-foreground">Ainda não existem outros candidatos no ranking.</p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
