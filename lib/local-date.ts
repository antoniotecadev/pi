// Datas "do dia" no fuso do candidato (e não em UTC), para sequências e metas.

/** Chave AAAA-MM-DD na hora local do aparelho. */
export function localDayKey(value: string | number | Date): string {
  const d = new Date(value);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Chave AAAA-MM-DD na hora de Angola (UTC+1, sem horário de verão) — para o servidor. */
export function angolaDayKey(value: string | number | Date): string {
  return new Date(new Date(value).getTime() + 60 * 60 * 1000).toISOString().slice(0, 10);
}

/** Número do dia (para diferenças entre chaves AAAA-MM-DD). */
export function dayNumber(key: string): number {
  return Date.UTC(Number(key.slice(0, 4)), Number(key.slice(5, 7)) - 1, Number(key.slice(8, 10))) / 86400000;
}

/** Sequência de dias consecutivos com actividade, a terminar hoje ou ontem. */
export function streakFromDayKeys(keys: string[], todayKey: string): number {
  const days = Array.from(new Set(keys)).sort().reverse();
  if (days.length === 0 || dayNumber(todayKey) - dayNumber(days[0]) > 1) return 0;
  let streak = 1;
  for (let i = 1; i < days.length; i += 1) {
    if (dayNumber(days[i - 1]) - dayNumber(days[i]) !== 1) break;
    streak += 1;
  }
  return streak;
}
