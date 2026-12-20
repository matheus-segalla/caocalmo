export const SPRING_SNAPPY = {
  type: 'spring',
  stiffness: 190,
  damping: 26,
  mass: 1.05,
} as const;

export const SPRING_SMOOTH = {
  type: 'spring',
  stiffness: 135,
  damping: 24,
  mass: 1.15,
} as const;

export const SPRING_HERO = {
  type: 'spring',
  stiffness: 150,
  damping: 24,
  mass: 1.15,
} as const;

export const SPRING_BOUNCY = {
  type: 'spring',
  stiffness: 210,
  damping: 22,
  mass: 1.0,
} as const;

export type MotionAct = 1 | 2 | 3;

export type MotionStep = 'select' | 'name' | 'quiz' | 'chart' | 'timer';

export const MOTION_STEPS: readonly MotionStep[] = [
  'select',
  'name',
  'quiz',
  'chart',
  'timer',
] as const;

export type DogVariant = 'filhote' | 'pequeno' | 'caramelo' | 'grande';

export type DogMood = 'idle' | 'excited' | 'typing' | 'calm' | 'encourage';

export interface DogProfileOption {
  id: DogVariant;
  label: string;
  caption: string;
}

export const DOG_PROFILES: readonly DogProfileOption[] = [
  {
    id: 'filhote',
    label: 'Filhote',
    caption: 'Até 1 ano',
  },
  {
    id: 'pequeno',
    label: 'Pequeno',
    caption: 'Spitz, Lulu, Pinscher',
  },
  {
    id: 'caramelo',
    label: 'Caramelo',
    caption: 'Porte médio SRD',
  },
  {
    id: 'grande',
    label: 'Grande',
    caption: 'Golden, Labrador',
  },
] as const;

export const QUICK_NAME_CHIPS = ['Thor', 'Mel', 'Amora', 'Pipoca'] as const;

export type PainId = 'potty' | 'barking' | 'alone';

export interface PainOption {
  id: PainId;
  label: string;
  shortTag: string;
  subtitle: string;
}

export const PAIN_OPTIONS: readonly PainOption[] = [
  {
    id: 'potty',
    label: 'Xixi fora do tapete',
    shortTag: 'Rotina de tapete',
    subtitle: 'Reforço de previsibilidade e pausas curtas',
  },
  {
    id: 'barking',
    label: 'Latidos na porta',
    shortTag: 'Dessensibilização',
    subtitle: 'Redução gradual de reatividade a ruídos',
  },
  {
    id: 'alone',
    label: 'Ficar sozinho',
    shortTag: 'Saída gradual',
    subtitle: 'Treino calmo de separação em micro-passos',
  },
] as const;

export type AloneTimeId = 'under2' | '2to5' | 'over5';

export interface AloneTimeOption {
  id: AloneTimeId;
  label: string;
}

export const ALONE_TIME_OPTIONS: readonly AloneTimeOption[] = [
  { id: 'under2', label: 'Menos de 2h' },
  { id: '2to5', label: '2h a 5h' },
  { id: 'over5', label: 'Mais de 5h' },
] as const;

export const INITIAL_TARGET_SECONDS = 30;
