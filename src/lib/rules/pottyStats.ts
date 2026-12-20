export type PottyStatus = 'hit' | 'miss';

export type PottyPeriod = 'manha' | 'tarde' | 'noite' | 'madrugada';

export const POTTY_PERIODS: readonly PottyPeriod[] = [
  'manha',
  'tarde',
  'noite',
  'madrugada',
] as const;

export interface PottyLogEntry {
  status: PottyStatus;
  period: PottyPeriod;
  occurredAt: Date | string;
}

export interface PeriodStat {
  period: PottyPeriod;
  hits: number;
  misses: number;
  total: number;
}

export interface PottyStats7Days {
  totalLogs: number;
  hits: number;
  misses: number;
  hitRatePercent: number;
  topMissPeriods: PeriodStat[];
  periodBreakdown: Record<PottyPeriod, PeriodStat>;
}

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * Converte uma hora (0..23) na faixa do dia usada pelo rastreador.
 */
export function getPottyPeriodFromHour(hour: number): PottyPeriod {
  const normalized = ((Math.floor(hour) % 24) + 24) % 24;
  if (normalized <= 5) return 'madrugada';
  if (normalized <= 11) return 'manha';
  if (normalized <= 17) return 'tarde';
  return 'noite';
}

/**
 * Calcula a taxa de acerto dos últimos 7 dias e aponta as 2 faixas com mais erros.
 */
export function calculatePottyStats7Days(
  logs: readonly PottyLogEntry[],
  referenceDate: Date = new Date(),
): PottyStats7Days {
  const refMs = referenceDate.getTime();
  const windowStartMs = refMs - SEVEN_DAYS_MS;

  const periodBreakdown: Record<PottyPeriod, PeriodStat> = {
    manha: { period: 'manha', hits: 0, misses: 0, total: 0 },
    tarde: { period: 'tarde', hits: 0, misses: 0, total: 0 },
    noite: { period: 'noite', hits: 0, misses: 0, total: 0 },
    madrugada: { period: 'madrugada', hits: 0, misses: 0, total: 0 },
  };

  let hits = 0;
  let misses = 0;

  for (const log of logs) {
    const occurredDate =
      log.occurredAt instanceof Date ? log.occurredAt : new Date(log.occurredAt);
    const occurredMs = occurredDate.getTime();

    if (Number.isNaN(occurredMs)) continue;
    if (occurredMs < windowStartMs || occurredMs > refMs) continue;

    const bucket = periodBreakdown[log.period];
    bucket.total += 1;

    if (log.status === 'hit') {
      hits += 1;
      bucket.hits += 1;
    } else {
      misses += 1;
      bucket.misses += 1;
    }
  }

  const totalLogs = hits + misses;
  const hitRatePercent =
    totalLogs === 0 ? 0 : Math.round((hits / totalLogs) * 100);

  const periodOrder = new Map<PottyPeriod, number>(
    POTTY_PERIODS.map((period, index) => [period, index]),
  );

  const topMissPeriods = POTTY_PERIODS.map((period) => periodBreakdown[period])
    .filter((stat) => stat.misses > 0)
    .sort((a, b) => {
      if (b.misses !== a.misses) return b.misses - a.misses;
      if (b.total !== a.total) return b.total - a.total;
      return (periodOrder.get(a.period) ?? 0) - (periodOrder.get(b.period) ?? 0);
    })
    .slice(0, 2);

  return {
    totalLogs,
    hits,
    misses,
    hitRatePercent,
    topMissPeriods,
    periodBreakdown,
  };
}
