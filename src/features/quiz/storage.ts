import { z } from 'zod';
import {
  DogAgeStageSchema,
  DogMainIssueSchema,
  DogSizeSchema,
  type DogProfile,
} from '@/lib/schemas/dog';
import { QUIZ_STEPS } from './questions';
import type { PartialQuizAnswers, QuizAnswers, QuizStorageState } from './types';

export const QUIZ_STORAGE_KEY = 'caocalmo_quiz_v1';

const PartialQuizAnswersSchema = z.object({
  dogName: z.string().trim().max(60).optional(),
  ageStage: DogAgeStageSchema.optional(),
  size: DogSizeSchema.optional(),
  mainIssue: DogMainIssueSchema.optional(),
  issueFrequency: z
    .enum(['daily_multiple', 'daily_once', 'weekly'])
    .optional(),
  hoursAlone: z
    .union([z.literal(1), z.literal(3), z.literal(6), z.literal(9)])
    .optional(),
  homeRoutine: z.enum(['home_office', 'predictable', 'irregular']).optional(),
  apartmentTrigger: z
    .enum([
      'door_elevator',
      'leaving_prep',
      'after_meals_sleep',
      'unsupervised',
    ])
    .optional(),
  previousAttempts: z
    .enum(['scolding', 'videos', 'pads_sprays', 'nothing_yet'])
    .optional(),
  dailyCommitment: z
    .enum(['5_10_min', '10_15_min', '15_plus_min'])
    .optional(),
});

const QuizStorageStateSchema = z.object({
  version: z.literal(1),
  currentStepIndex: z
    .number()
    .int()
    .min(0)
    .max(Math.max(0, QUIZ_STEPS.length - 1)),
  answers: PartialQuizAnswersSchema,
  completedAt: z.string().nullable(),
  updatedAt: z.string(),
});

function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

export function createInitialQuizState(): QuizStorageState {
  return {
    version: 1,
    currentStepIndex: 0,
    answers: {},
    completedAt: null,
    updatedAt: new Date().toISOString(),
  };
}

export function loadQuizState(): QuizStorageState | null {
  if (!isBrowser()) {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(QUIZ_STORAGE_KEY);
    if (!raw) {
      return null;
    }

    const parsedJson: unknown = JSON.parse(raw);
    const parsed = QuizStorageStateSchema.safeParse(parsedJson);

    if (!parsed.success) {
      window.localStorage.removeItem(QUIZ_STORAGE_KEY);
      return null;
    }

    return parsed.data;
  } catch {
    return null;
  }
}

export function saveQuizState(state: QuizStorageState): void {
  if (!isBrowser()) {
    return;
  }

  try {
    const payload: QuizStorageState = {
      ...state,
      version: 1,
      updatedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(QUIZ_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignora falhas de quota ou modo privado restrito
  }
}

export function clearQuizState(): void {
  if (!isBrowser()) {
    return;
  }

  try {
    window.localStorage.removeItem(QUIZ_STORAGE_KEY);
  } catch {
    // noop
  }
}

export function hasQuizProgress(state: QuizStorageState | null): boolean {
  if (!state) {
    return false;
  }
  return (
    state.currentStepIndex > 0 ||
    Object.keys(state.answers as PartialQuizAnswers).length > 0
  );
}

/**
 * Converte as respostas do quiz público em um rascunho compatível com `DogProfile`
 * para pré-preencher o onboarding após a compra.
 */
export function toOnboardingDogDraft(
  answers: QuizAnswers,
): Omit<DogProfile, 'id' | 'userId'> {
  return {
    name: answers.dogName.trim(),
    size: answers.size,
    ageStage: answers.ageStage,
    mainIssue: answers.mainIssue,
    hoursAlone: answers.hoursAlone,
  };
}
