import type {
  DogAgeStage,
  DogMainIssue,
  DogSize,
} from '@/lib/schemas/dog';

export type IssueFrequency = 'daily_multiple' | 'daily_once' | 'weekly';

export type HomeRoutine = 'home_office' | 'predictable' | 'irregular';

export type ApartmentTrigger =
  | 'door_elevator'
  | 'leaving_prep'
  | 'after_meals_sleep'
  | 'unsupervised';

export type PreviousAttempt =
  | 'scolding'
  | 'videos'
  | 'pads_sprays'
  | 'nothing_yet';

export type DailyCommitment = '5_10_min' | '10_15_min' | '15_plus_min';

export type HoursAloneBucket = 1 | 3 | 6 | 9;

export interface QuizAnswers {
  dogName: string;
  ageStage: DogAgeStage;
  size: DogSize;
  mainIssue: DogMainIssue;
  issueFrequency: IssueFrequency;
  hoursAlone: HoursAloneBucket;
  homeRoutine: HomeRoutine;
  apartmentTrigger: ApartmentTrigger;
  previousAttempts: PreviousAttempt;
  dailyCommitment: DailyCommitment;
}

export type PartialQuizAnswers = Partial<QuizAnswers>;

export interface QuizOption<T extends string | number = string> {
  value: T;
  label: string;
  hint?: string;
}

export interface QuizTextQuestionStep {
  id: 'dogName';
  kind: 'text';
  question: string;
  subtitle: string;
  placeholder: string;
  helperText: string;
}

export interface QuizSingleChoiceStep<
  K extends Exclude<keyof QuizAnswers, 'dogName'> = Exclude<
    keyof QuizAnswers,
    'dogName'
  >,
> {
  id: K;
  kind: 'single';
  question: (dogName: string) => string;
  subtitle?: (dogName: string) => string;
  options: readonly QuizOption<QuizAnswers[K]>[];
}

export interface QuizEduCardStep {
  id: string;
  kind: 'edu_card';
  badge: string;
  title: (dogName: string) => string;
  body: (dogName: string) => string;
  takeaway: (dogName: string) => string;
  icon: 'building' | 'clock';
}

export type QuizStep =
  | QuizTextQuestionStep
  | QuizSingleChoiceStep<'ageStage'>
  | QuizSingleChoiceStep<'size'>
  | QuizSingleChoiceStep<'mainIssue'>
  | QuizSingleChoiceStep<'issueFrequency'>
  | QuizSingleChoiceStep<'hoursAlone'>
  | QuizSingleChoiceStep<'homeRoutine'>
  | QuizSingleChoiceStep<'apartmentTrigger'>
  | QuizSingleChoiceStep<'previousAttempts'>
  | QuizSingleChoiceStep<'dailyCommitment'>
  | QuizEduCardStep;

export interface QuizStorageState {
  version: 1;
  currentStepIndex: number;
  answers: PartialQuizAnswers;
  completedAt: string | null;
  updatedAt: string;
}

export type RiskLevel = 'baixo' | 'moderado' | 'alto';

export interface EvolutionMilestone {
  day: 'Dia 1' | 'Dia 3' | 'Dia 7';
  score: number;
  title: string;
  description: string;
}

export interface QuizDiagnosis {
  dogName: string;
  stressLevel: RiskLevel;
  separationRisk: RiskLevel;
  estimatedDaysRange: string;
  primaryFocus: {
    issue: DogMainIssue;
    label: string;
    shortTitle: string;
    description: string;
  };
  headlineSummary: string;
  protocolHighlights: readonly string[];
  evolutionMilestones: readonly EvolutionMilestone[];
}
