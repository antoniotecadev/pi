'use client';

import React, { useState, useEffect } from 'react';
import {
  Flame,
  Trophy,
  CheckCircle2,
  Zap,
  Sparkles,
  Lock,
  Check,
  CalendarDays,
  ChevronRight
} from 'lucide-react';

export interface StreakBadge {
  id: string;
  name: string;
  daysRequired: number;
  description: string;
  icon: string;
  rarity: 'Comum' | 'Raro' | 'Épico' | 'Lendário';
  unlocked: boolean;
  unlockedAt?: string;
  bonusXp: number;
}

export interface DayActivity {
  dayName: string; // e.g. 'Seg', 'Ter'
  dateStr: string; // e.g. '2026-07-21'
  completed: boolean;
  isToday: boolean;
  xpEarned: number;
}

const DEFAULT_BADGES: StreakBadge[] = [
  {
    id: 'badge-1',
    name: 'Primeira Chama',
    daysRequired: 1,
    description: 'Iniciou a jornada de estudos diários para o concurso.',
    icon: '🌱',
    rarity: 'Comum',
    unlocked: true,
    unlockedAt: '2026-07-17',
    bonusXp: 50,
  },
  {
    id: 'badge-3',
    name: 'Chama Constante',
    daysRequired: 3,
    description: 'Manteve 3 dias seguidos de foco e dedicação.',
    icon: '🔥',
    rarity: 'Comum',
    unlocked: true,
    unlockedAt: '2026-07-19',
    bonusXp: 100,
  },
  {
    id: 'badge-5',
    name: 'Ritmo Implacável',
    daysRequired: 5,
    description: '5 dias consecutivos sem interromper a rotina de estudo.',
    icon: '⚡',
    rarity: 'Raro',
    unlocked: true,
    unlockedAt: '2026-07-21',
    bonusXp: 200,
  },
  {
    id: 'badge-7',
    name: 'Mestre Semanal',
    daysRequired: 7,
    description: 'Completou uma semana inteira de estudo sem falhar.',
    icon: '🛡️',
    rarity: 'Raro',
    unlocked: false,
    bonusXp: 350,
  },
  {
    id: 'badge-14',
    name: 'Guerreiro de Elite',
    daysRequired: 14,
    description: 'Duas semanas seguidas de preparação intensa.',
    icon: '⚔️',
    rarity: 'Épico',
    unlocked: false,
    bonusXp: 700,
  },
  {
    id: 'badge-30',
    name: 'Inabalável',
    daysRequired: 30,
    description: 'Um mês inteiro focado na aprovação pública.',
    icon: '👑',
    rarity: 'Lendário',
    unlocked: false,
    bonusXp: 1500,
  },
];

function generateLast7Days(todayDone: boolean): DayActivity[] {
  const dayNames = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  const monthNames = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  const today = new Date();
  const days: DayActivity[] = [];

  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const dayName = dayNames[d.getDay()];
    const dateStr = `${d.getDate()} ${monthNames[d.getMonth()]}`;
    const isToday = i === 0;

    days.push({
      dayName,
      dateStr,
      completed: isToday ? todayDone : true,
      isToday,
      xpEarned: isToday ? (todayDone ? 150 : 0) : 150 + ((6 - i) * 10),
    });
  }

  return days;
}

export default function DailyStreakWidget() {
  const [streakCount, setStreakCount] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('preparacao_streak_count');
      if (saved) return Number(saved);
    }
    return 5;
  });

  const [longestStreak, setLongestStreak] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('preparacao_streak_longest');
      if (saved) return Number(saved);
    }
    return 12;
  });

  const [todayCompleted, setTodayCompleted] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('preparacao_streak_today_completed');
      if (saved !== null) return saved === 'true';
    }
    return true;
  });

  const [totalXp, setTotalXp] = useState<number>(1250);
  const [showCelebration, setShowCelebration] = useState<boolean>(false);
  const [celebrationBadge, setCelebrationBadge] = useState<StreakBadge | null>(null);
  const [activeTab, setActiveTab] = useState<'streak' | 'badges'>('streak');

  const [badges, setBadges] = useState<StreakBadge[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('preparacao_streak_badges');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          console.error(e);
        }
      }
    }
    return DEFAULT_BADGES;
  });

  const [weeklyActivity, setWeeklyActivity] = useState<DayActivity[]>(() => {
    return generateLast7Days(todayCompleted);
  });

  // Save streak state whenever updated
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('preparacao_streak_count', streakCount.toString());
      localStorage.setItem('preparacao_streak_longest', longestStreak.toString());
      localStorage.setItem('preparacao_streak_today_completed', todayCompleted.toString());
      localStorage.setItem('preparacao_streak_badges', JSON.stringify(badges));
    }
  }, [streakCount, longestStreak, todayCompleted, badges]);

  // Check and unlock new badges based on current streak
  const checkBadgeUnlocks = (newStreak: number) => {
    let newlyUnlockedBadge: StreakBadge | null = null;

    const updatedBadges = badges.map((badge) => {
      if (!badge.unlocked && newStreak >= badge.daysRequired) {
        newlyUnlockedBadge = { ...badge, unlocked: true, unlockedAt: new Date().toISOString().split('T')[0] };
        return newlyUnlockedBadge;
      }
      return badge;
    });

    if (newlyUnlockedBadge) {
      setBadges(updatedBadges);
      setCelebrationBadge(newlyUnlockedBadge);
      setShowCelebration(true);
      setTotalXp((prev) => prev + (newlyUnlockedBadge?.bonusXp || 0));
    }
  };

  // Toggle today's check-in
  const handleToggleTodayCheckin = () => {
    if (todayCompleted) {
      // Uncheck today
      const newStreak = Math.max(0, streakCount - 1);
      setStreakCount(newStreak);
      setTodayCompleted(false);

      setWeeklyActivity((prev) =>
        prev.map((day) => (day.isToday ? { ...day, completed: false, xpEarned: 0 } : day))
      );
    } else {
      // Check today
      const newStreak = streakCount + 1;
      const newLongest = Math.max(longestStreak, newStreak);
      setStreakCount(newStreak);
      setLongestStreak(newLongest);
      setTodayCompleted(true);
      setTotalXp((prev) => prev + 150);

      setWeeklyActivity((prev) =>
        prev.map((day) => (day.isToday ? { ...day, completed: true, xpEarned: 150 } : day))
      );

      checkBadgeUnlocks(newStreak);
    }
  };

  // Simulate incrementing streak day
  const handleAddStreakDay = () => {
    const newStreak = streakCount + 1;
    const newLongest = Math.max(longestStreak, newStreak);
    setStreakCount(newStreak);
    setLongestStreak(newLongest);
    setTodayCompleted(true);
    setTotalXp((prev) => prev + 100);

    checkBadgeUnlocks(newStreak);
  };

  const unlockedBadgesCount = badges.filter((b) => b.unlocked).length;
  const nextBadge = badges.find((b) => !b.unlocked);
  const daysToNextBadge = nextBadge ? Math.max(1, nextBadge.daysRequired - streakCount) : 0;

  const getRarityBadgeStyle = (rarity: string) => {
    switch (rarity) {
      case 'Lendário':
        return 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30';
      case 'Épico':
        return 'bg-purple-500/15 text-purple-600 dark:text-purple-400 border-purple-500/30';
      case 'Raro':
        return 'bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30';
      default:
        return 'bg-muted text-muted-foreground border-border';
    }
  };

  return (
    <div id="daily-study-streak-widget" className="bg-card border border-border rounded-2xl p-5 sm:p-6 shadow-card space-y-6">
      {/* Header with Navigation Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-orange-500/15 text-orange-600 dark:text-orange-400 flex items-center justify-center font-800 text-xl shadow-xs">
            🔥
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-800 text-foreground text-lg sm:text-xl tracking-tight">Ofensiva de Estudo</h3>
              <span className="inline-flex items-center gap-1 bg-orange-500/10 text-orange-600 dark:text-orange-400 text-[10px] font-800 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                <Zap size={11} className="fill-orange-500" /> Sequência Ativa
              </span>
            </div>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
              Mantenha o hábito diário para desbloquear medalhas e acelerar a sua aprovação.
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-1 bg-muted/60 p-1 rounded-xl self-start sm:self-auto border border-border">
          <button
            onClick={() => setActiveTab('streak')}
            className={`px-3 py-1.5 rounded-lg text-xs font-700 transition-all cursor-pointer ${
              activeTab === 'streak'
                ? 'bg-card text-foreground shadow-xs'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Ofensiva ({streakCount} dias)
          </button>
          <button
            onClick={() => setActiveTab('badges')}
            className={`px-3 py-1.5 rounded-lg text-xs font-700 transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'badges'
                ? 'bg-card text-foreground shadow-xs'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <span>Conquistas</span>
            <span className="text-[10px] bg-primary/10 text-primary px-1.5 py-0.2 rounded-full">
              {unlockedBadgesCount}/{badges.length}
            </span>
          </button>
        </div>
      </div>

      {activeTab === 'streak' ? (
        <div className="space-y-6">
          {/* Main Streak Hero Card */}
          <div className="bg-gradient-to-br from-orange-500/10 via-amber-500/5 to-transparent border border-orange-500/20 rounded-2xl p-5 sm:p-6 relative overflow-hidden">
            <div className="absolute right-0 top-0 -translate-y-6 translate-x-6 opacity-10 pointer-events-none">
              <Flame size={200} className="text-orange-500 fill-orange-500" />
            </div>

            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
              {/* Counter Display */}
              <div className="flex items-center gap-4">
                <div className="relative flex items-center justify-center">
                  <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-gradient-to-tr from-orange-600 to-amber-500 text-white flex flex-col items-center justify-center shadow-lg transform hover:scale-105 transition-transform">
                    <Flame size={32} className="fill-white animate-bounce" />
                    <span className="text-2xl sm:text-3xl font-900 leading-none mt-0.5">{streakCount}</span>
                  </div>
                  {todayCompleted && (
                    <div className="absolute -bottom-1 -right-1 bg-green-500 text-white p-1 rounded-full shadow-md border-2 border-card" title="Hoje concluído!">
                      <CheckCircle2 size={16} />
                    </div>
                  )}
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] font-800 text-orange-600 dark:text-orange-400 uppercase tracking-widest bg-orange-500/15 px-2.5 py-0.5 rounded-md border border-orange-500/20">
                    {streakCount === 0 ? 'Sem Ofensiva' : `${streakCount} Dias Consecutivos`}
                  </span>
                  <h2 className="text-xl sm:text-2xl font-800 text-foreground tracking-tight">
                    {streakCount >= 7 ? 'Chama Imparável! 🔥' : streakCount >= 3 ? 'Ótimo Ritmo! ⚡' : 'Início Promissor! 🌱'}
                  </h2>
                  <p className="text-xs sm:text-sm text-muted-foreground font-500">
                    {todayCompleted
                      ? 'Parabéns! O seu treino diário de hoje foi contabilizado com sucesso.'
                      : 'Complete a leitura de 1 capítulo ou simulado hoje para não perder a sequência!'}
                  </p>
                </div>
              </div>

              {/* Action Button & Record Stats */}
              <div className="flex flex-col sm:flex-row md:flex-col items-stretch sm:items-center md:items-end justify-between gap-3 border-t md:border-t-0 border-orange-500/20 pt-4 md:pt-0">
                <div className="flex items-center gap-4 text-xs font-600 text-muted-foreground">
                  <div className="flex items-center gap-1.5">
                    <Trophy size={14} className="text-amber-500" />
                    <span>Recorde: <strong className="text-foreground font-800">{longestStreak} dias</strong></span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Sparkles size={14} className="text-primary" />
                    <span>Total XP: <strong className="text-foreground font-800">+{totalXp} XP</strong></span>
                  </div>
                </div>

                <button
                  onClick={handleToggleTodayCheckin}
                  className={`px-5 py-3 rounded-xl text-xs font-800 transition-all cursor-pointer shadow-md active:scale-95 flex items-center justify-center gap-2 ${
                    todayCompleted
                      ? 'bg-green-600 hover:bg-green-700 text-white'
                      : 'bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white'
                  }`}
                >
                  {todayCompleted ? (
                    <>
                      <CheckCircle2 size={16} />
                      <span>Estudo de Hoje Registado!</span>
                    </>
                  ) : (
                    <>
                      <Flame size={16} className="fill-white" />
                      <span>Marcar Estudo Realizado Hoje (+150 XP)</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* 7-Day Activity Grid */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-700 uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <CalendarDays size={14} className="text-primary" />
                <span>Atividade dos Últimos 7 Dias</span>
              </h4>
              <button
                onClick={handleAddStreakDay}
                className="text-[11px] font-700 text-primary hover:underline cursor-pointer flex items-center gap-1"
                title="Simular avanço de 1 dia de estudo"
              >
                <span>+Simular 1 Dia de Estudo</span>
              </button>
            </div>

            <div className="grid grid-cols-7 gap-2 sm:gap-3">
              {weeklyActivity.map((day, idx) => (
                <div
                  key={`day-slot-${idx}`}
                  className={`flex flex-col items-center justify-between p-2.5 sm:p-3 rounded-xl border transition-all ${
                    day.isToday
                      ? 'border-orange-500 bg-orange-500/10 ring-2 ring-orange-500/20'
                      : day.completed
                      ? 'border-green-500/30 bg-green-500/5'
                      : 'border-border bg-card opacity-60'
                  }`}
                >
                  <span className={`text-[10px] font-800 uppercase ${day.isToday ? 'text-orange-600 dark:text-orange-400' : 'text-muted-foreground'}`}>
                    {day.dayName}
                  </span>
                  <span className="text-[10px] text-muted-foreground font-500 mt-0.5">
                    {day.dateStr}
                  </span>

                  <div className="my-2.5">
                    {day.completed ? (
                      <div className="w-8 h-8 rounded-full bg-orange-500/20 text-orange-600 dark:text-orange-400 flex items-center justify-center font-800 animate-scale-up">
                        🔥
                      </div>
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-muted border border-dashed border-border flex items-center justify-center text-muted-foreground text-xs font-700">
                        •
                      </div>
                    )}
                  </div>

                  <span className={`text-[10px] font-700 ${day.completed ? 'text-green-600 dark:text-green-400' : 'text-muted-foreground'}`}>
                    {day.completed ? `+${day.xpEarned} XP` : '0 XP'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Next Target / Badge Preview Banner */}
          {nextBadge && (
            <div className="bg-card border border-border rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center text-xl font-800">
                  {nextBadge.icon}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-800 text-foreground">Próxima Conquista: {nextBadge.name}</span>
                    <span className={`text-[10px] font-800 px-2 py-0.2 rounded border ${getRarityBadgeStyle(nextBadge.rarity)}`}>
                      {nextBadge.rarity}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Faltam <strong className="text-foreground">{daysToNextBadge} dia(s)</strong> de estudo contínuo para desbloquear.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 min-w-[180px]">
                <div className="flex-1 space-y-1">
                  <div className="flex justify-between text-[10px] font-700 text-muted-foreground">
                    <span>Progresso</span>
                    <span>{streakCount}/{nextBadge.daysRequired} dias</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-orange-500 rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(100, (streakCount / nextBadge.daysRequired) * 100)}%` }}
                    />
                  </div>
                </div>
                <button
                  onClick={() => setActiveTab('badges')}
                  className="p-2 text-muted-foreground hover:text-foreground cursor-pointer"
                  title="Ver todas as medalhas"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Badges Tab Grid */
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-800 text-foreground">Galeria de Medalhas & Troféus</h4>
              <p className="text-xs text-muted-foreground mt-0.5">
                Desbloqueie insígnias exclusivas mantendo a regularidade nos seus estudos.
              </p>
            </div>

            <div className="text-right">
              <span className="text-xs font-700 text-foreground">
                {unlockedBadgesCount} de {badges.length} desbloqueadas
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {badges.map((badge) => (
              <div
                key={badge.id}
                className={`p-4 rounded-2xl border transition-all relative flex flex-col justify-between space-y-3 ${
                  badge.unlocked
                    ? 'bg-card border-orange-500/30 shadow-sm'
                    : 'bg-muted/30 border-border opacity-70'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2.5">
                      <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-2xl border shadow-xs ${
                        badge.unlocked ? 'bg-orange-500/10 border-orange-500/20' : 'bg-muted border-border'
                      }`}>
                        {badge.icon}
                      </div>
                      <div>
                        <h5 className="text-sm font-800 text-foreground leading-snug">{badge.name}</h5>
                        <span className={`inline-block text-[10px] font-800 px-2 py-0.2 rounded-md border mt-0.5 ${getRarityBadgeStyle(badge.rarity)}`}>
                          {badge.rarity}
                        </span>
                      </div>
                    </div>

                    {badge.unlocked ? (
                      <span className="bg-green-500/10 text-green-600 dark:text-green-400 p-1.5 rounded-full border border-green-500/20" title="Desbloqueado">
                        <Check size={14} />
                      </span>
                    ) : (
                      <span className="bg-muted text-muted-foreground p-1.5 rounded-full border border-border" title="Bloqueado">
                        <Lock size={14} />
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-muted-foreground font-500 leading-relaxed">
                    {badge.description}
                  </p>
                </div>

                <div className="pt-2 border-t border-border/50 flex items-center justify-between text-[11px]">
                  <span className="text-muted-foreground font-600">
                    Requisito: <strong className="text-foreground">{badge.daysRequired} dias</strong>
                  </span>

                  <span className="font-800 text-amber-600 dark:text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-md">
                    +{badge.bonusXp} XP
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Celebration Modal when unlocking a badge */}
      {showCelebration && celebrationBadge && (
        <div className="fixed inset-0 z-50 bg-foreground/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-card border border-orange-500/40 rounded-3xl p-6 sm:p-8 w-full max-w-sm text-center shadow-2xl space-y-5 relative overflow-hidden animate-scale-up">
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-orange-500 via-amber-500 to-yellow-500" />

            <div className="w-20 h-20 rounded-2xl bg-orange-500/15 border-2 border-orange-500/30 text-4xl flex items-center justify-center mx-auto shadow-lg animate-bounce">
              {celebrationBadge.icon}
            </div>

            <div className="space-y-1">
              <span className="text-[10px] font-800 uppercase tracking-widest text-orange-600 dark:text-orange-400 bg-orange-500/10 px-3 py-1 rounded-full">
                Nova Insígnia Desbloqueada!
              </span>
              <h3 className="text-xl font-900 text-foreground tracking-tight pt-2">
                {celebrationBadge.name}
              </h3>
              <p className="text-xs text-muted-foreground font-500">
                {celebrationBadge.description}
              </p>
            </div>

            <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-3 flex items-center justify-center gap-2 text-amber-700 dark:text-amber-400 text-xs font-800">
              <Sparkles size={16} />
              <span>Bónus de Recompensa: +{celebrationBadge.bonusXp} XP</span>
            </div>

            <button
              onClick={() => {
                setShowCelebration(false);
                setCelebrationBadge(null);
              }}
              className="w-full bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white font-800 text-xs py-3 rounded-xl transition-all cursor-pointer shadow-md active:scale-95"
            >
              Continuar os Estudos 🔥
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
