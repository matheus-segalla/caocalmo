import type { ExitReaction } from '@/lib/rules/exitTimer';

export const DEFAULT_EXIT_TARGET_SECONDS = 30;

export interface ExitTimerSessionItem {
  id: string;
  dogId: string;
  targetSeconds: number;
  actualSeconds: number;
  reaction: ExitReaction;
  nextRecommendedSeconds: number;
  createdAt: string;
}

export const EXIT_REACTION_LABELS: Record<ExitReaction, string> = {
  calm: 'Ficou calmo',
  restless: 'Inquietação leve',
  barked: 'Latiu/chorou',
};

export function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function formatDurationLabel(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  if (safe < 60) {
    return `${safe}s`;
  }
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  if (seconds === 0) {
    return `${minutes} min`;
  }
  return `${minutes}m ${seconds}s`;
}
