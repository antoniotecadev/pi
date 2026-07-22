'use client';

import React, { useState, useMemo } from 'react';
import { Trophy, Flame, Target, Sparkles, TrendingUp, TrendingDown, Minus, Info, Award, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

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
}

const otherCompetitors: Competitor[] = [
  { id: 'comp-1', name: 'Kilandu_Luanda', location: 'Luanda', quizAverage: 92, streak: 15, xp: 1850, avatarSeed: 'A' },
  { id: 'comp-2', name: 'Nzaji_Huambo', location: 'Huambo', quizAverage: 88, streak: 12, xp: 1620, avatarSeed: 'B' },
  { id: 'comp-3', name: 'Chitaka_Benguela', location: 'Benguela', quizAverage: 84, streak: 8, xp: 1450, avatarSeed: 'C' },
  { id: 'comp-4', name: 'Mona_Cabinda', location: 'Cabinda', quizAverage: 82, streak: 7, xp: 1390, avatarSeed: 'D' },
  { id: 'comp-5', name: 'Mwene_Lubango', location: 'Huíla', quizAverage: 78, streak: 6, xp: 1290, avatarSeed: 'E' },
  { id: 'comp-6', name: 'Soba_Uige', location: 'Uíge', quizAverage: 72, streak: 4, xp: 1150, avatarSeed: 'F' },
  { id: 'comp-7', name: 'Kassanji_Malanje', location: 'Malanje', quizAverage: 68, streak: 3, xp: 980, avatarSeed: 'G' },
  { id: 'comp-8', name: 'Muxima_Namibe', location: 'Namibe', quizAverage: 64, streak: 2, xp: 820, avatarSeed: 'H' },
  { id: 'comp-9', name: 'Admin_PNA_Futuro', location: 'Luanda', quizAverage: 60, streak: 1, xp: 710, avatarSeed: 'I' },
];

export default function Leaderboard({
  userStreak,
  userQuizAverage,
  userXp,
  userEmail = 'antoniojosebuaioteca@gmail.com',
}: LeaderboardProps) {
  type FilterType = 'performance' | 'consistency' | 'xp';
  const [activeFilter, setActiveFilter] = useState<FilterType>('performance');

  // Anonymize the active user's email
  const userNickname = useMemo(() => {
    const parts = userEmail.split('@');
    const username = parts[0];
    if (username.length > 8) {
      return `${username.substring(0, 8)}... (Você)`;
    }
    return `${username} (Você)`;
  }, [userEmail]);

  // Combine and sort dynamically
  const rankedList = useMemo(() => {
    const currentUser: Competitor = {
      id: 'current-user',
      name: userNickname,
      location: 'Sua Localização',
      quizAverage: userQuizAverage,
      streak: userStreak,
      xp: userXp,
      avatarSeed: 'User',
      isCurrentUser: true,
    };

    const combined = [...otherCompetitors, currentUser];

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
  }, [activeFilter, userQuizAverage, userStreak, userXp, userNickname]);

  // Find user rank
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

  // Mock static rank trends to make it feel alive
  const getTrend = (id: string) => {
    if (id === 'current-user') return 'up';
    const hash = id.charCodeAt(id.length - 1) || 0;
    if (hash % 3 === 0) return 'up';
    if (hash % 3 === 1) return 'down';
    return 'same';
  };

  return (
    <div className="bg-card border border-border rounded-2xl shadow-card overflow-hidden">
      {/* Header section with theme colors */}
      <div className="px-5 py-4 border-b border-border bg-gradient-to-r from-primary/5 to-transparent flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center text-primary shadow-sm">
            <Trophy size={18} className="fill-primary/10" />
          </div>
          <div>
            <h3 className="font-800 text-foreground text-sm tracking-tight uppercase">Leaderboard da Comunidade</h3>
            <p className="text-[10px] text-muted-foreground font-500">Ranking anónimo de preparação para o Concurso Público</p>
          </div>
        </div>

        {/* Filter buttons */}
        <div className="flex bg-muted p-1 rounded-xl self-start sm:self-auto gap-1">
          <button
            onClick={() => setActiveFilter('performance')}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-700 transition-all cursor-pointer ${
              activeFilter === 'performance'
                ? 'bg-card text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Target size={12} />
            Média Quiz
          </button>
          <button
            onClick={() => setActiveFilter('consistency')}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-700 transition-all cursor-pointer ${
              activeFilter === 'consistency'
                ? 'bg-card text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Flame size={12} />
            Streak
          </button>
          <button
            onClick={() => setActiveFilter('xp')}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-700 transition-all cursor-pointer ${
              activeFilter === 'xp'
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
                {/* Crown / Sparkle decoration for 1st */}
                {is1st && (
                  <div className={crownStyle}>
                    <Sparkles size={20} className="fill-amber-400" />
                  </div>
                )}

                {/* Avatar with dynamic outline if current user */}
                <div className="relative mb-2">
                  <div
                    className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center text-sm font-900 border-2 select-none ${
                      competitor.isCurrentUser
                        ? 'bg-primary text-primary-foreground border-primary animate-pulse'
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
                    className={`text-[10px] sm:text-xs font-750 truncate ${
                      competitor.isCurrentUser ? 'text-primary font-900' : 'text-foreground'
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
                  className={`w-full ${podiumHeight} bg-gradient-to-t rounded-t-xl border border-b-0 flex flex-col justify-end p-2 transition-all duration-500 ${
                    is1st
                      ? 'from-amber-400/20 to-amber-400/5 border-amber-400/20'
                      : is2nd
                      ? 'from-slate-400/15 to-slate-400/5 border-slate-400/20'
                      : 'from-amber-600/15 to-amber-600/5 border-amber-600/20'
                  } ${competitor.isCurrentUser ? 'bg-primary/5 border-primary/20' : ''}`}
                >
                  <span className="text-center font-900 text-xs sm:text-sm text-muted-foreground select-none">
                    {competitor.displayRank === 1 ? '🥇' : competitor.displayRank === 2 ? '🥈' : '🥉'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* List of Runners-up (Ranks 4-10) */}
        <div className="space-y-2">
          <span className="text-[10px] font-750 text-muted-foreground uppercase tracking-wider block mb-1">
            Próximos Candidatos do Ranking
          </span>

          <AnimatePresence mode="popLayout">
            {runnerUps.map((competitor, idx) => {
              const globalRank = idx + 4;
              const trend = getTrend(competitor.id);

              return (
                <motion.div
                  layout
                  key={competitor.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
                    competitor.isCurrentUser
                      ? 'bg-primary/5 border-primary/25 shadow-sm'
                      : 'bg-card border-border/60 hover:bg-muted/30'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {/* Rank Number & Trend */}
                    <div className="flex items-center gap-1.5 w-8 flex-shrink-0">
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
                      className={`w-7.5 h-7.5 rounded-lg flex items-center justify-center text-xs font-800 flex-shrink-0 ${
                        competitor.isCurrentUser
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted text-foreground'
                      }`}
                    >
                      {competitor.avatarSeed}
                    </div>

                    {/* Competitor Profile Details */}
                    <div className="min-w-0">
                      <p
                        className={`text-xs font-700 truncate ${
                          competitor.isCurrentUser ? 'text-primary font-850' : 'text-foreground'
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
                  <div className="text-right flex-shrink-0">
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
            })}
          </AnimatePresence>
        </div>

        {/* Motivational Banner showing your active position */}
        <div className="p-3.5 bg-primary/5 border border-primary/10 rounded-xl flex items-start gap-2.5">
          <Zap size={14} className="text-primary mt-0.5 flex-shrink-0" />
          <div className="space-y-0.5">
            <p className="text-xs font-750 text-foreground">
              Você está na <span className="text-primary font-850">{userRank}ª posição</span> geral!
            </p>
            <p className="text-[10px] text-muted-foreground font-500 leading-normal">
              {userRank <= 3 ? (
                'Excelente! Está no pódio. Continue com a sua rotina para manter a liderança frente a outros candidatos.'
              ) : (
                `Falta muito pouco para o pódio! Com apenas mais um pouco de treino diário, você poderá superar ${
                  rankedList[userRank - 2]?.name.split('_')[0] || 'o próximo competidor'
                }.`
              )}
            </p>
          </div>
        </div>

        {/* Info footer */}
        <div className="flex items-center gap-1.5 pt-1 text-[10px] text-muted-foreground justify-center">
          <Info size={11} />
          <span>Apenas utilizadores ativos aparecem na tabela. Os nomes são codificados para sua privacidade.</span>
        </div>

      </div>
    </div>
  );
}
