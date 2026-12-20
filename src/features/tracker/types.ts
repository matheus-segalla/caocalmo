import type { PottyPeriod, PottyStatus } from '@/lib/rules/pottyStats';

export interface PottyLogItem {
  id: string;
  dogId: string;
  status: PottyStatus;
  period: PottyPeriod;
  note: string | null;
  occurredAt: string;
}

export const POTTY_PERIOD_LABELS: Record<PottyPeriod, string> = {
  manha: 'Manhã',
  tarde: 'Tarde',
  noite: 'Noite',
  madrugada: 'Madrugada',
};

export const POTTY_STATUS_LABELS: Record<PottyStatus, string> = {
  hit: 'Acertou o tapete',
  miss: 'Fez fora',
};
