import type {
  DogAgeStage,
  DogMainIssue,
  DogSize,
} from '@/lib/schemas/dog';
import type { DailyPlanTask } from '@/lib/schemas/plan';

export interface DogSummary {
  id: string;
  name: string;
  size: DogSize;
  ageStage: DogAgeStage;
  mainIssue: DogMainIssue;
  hoursAlone: number;
}

export interface StoredPlanDay {
  id: string;
  dogId: string;
  dayNumber: number;
  tasks: DailyPlanTask[];
  completedTaskIds: string[];
  createdAt: string;
}

export const MAIN_ISSUE_LABELS: Record<DogMainIssue, string> = {
  potty: 'Xixi no tapete',
  barking: 'Controle de latidos',
  separation: 'Saída calma',
};

export function isDayCompleted(day: StoredPlanDay): boolean {
  if (day.tasks.length === 0) {
    return false;
  }
  const completedSet = new Set(day.completedTaskIds);
  return day.tasks.every((task) => completedSet.has(task.id));
}

export function calculateDayProgress(day: StoredPlanDay): {
  completed: number;
  total: number;
  percent: number;
} {
  const total = day.tasks.length;
  if (total === 0) {
    return { completed: 0, total: 0, percent: 0 };
  }

  const validTaskIds = new Set(day.tasks.map((task) => task.id));
  const completed = day.completedTaskIds.filter((id) =>
    validTaskIds.has(id),
  ).length;
  const percent = Math.round((completed / total) * 100);

  return { completed, total, percent };
}

/**
 * Calcula a sequência de dias consecutivos concluídos (streak) a partir de
 * `completedTaskIds` dos 7 dias do plano.
 */
export function calculatePlanStreak(days: StoredPlanDay[]): number {
  if (days.length === 0) {
    return 0;
  }

  const sorted = [...days].sort((a, b) => a.dayNumber - b.dayNumber);
  const completedDayNumbers = sorted
    .filter((day) => isDayCompleted(day))
    .map((day) => day.dayNumber);

  if (completedDayNumbers.length === 0) {
    return 0;
  }

  // Conta a sequência contígua terminando no último dia concluído
  let streak = 1;
  for (let i = completedDayNumbers.length - 1; i > 0; i -= 1) {
    if (completedDayNumbers[i] - completedDayNumbers[i - 1] === 1) {
      streak += 1;
    } else {
      break;
    }
  }

  return streak;
}

export function getInitialSelectedDay(days: StoredPlanDay[]): number {
  if (days.length === 0) {
    return 1;
  }
  const sorted = [...days].sort((a, b) => a.dayNumber - b.dayNumber);
  const firstIncomplete = sorted.find((day) => !isDayCompleted(day));
  return firstIncomplete ? firstIncomplete.dayNumber : sorted[sorted.length - 1].dayNumber;
}
