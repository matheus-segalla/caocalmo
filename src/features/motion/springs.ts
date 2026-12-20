export const SPRING_SNAPPY = {
  type: 'spring',
  stiffness: 320,
  damping: 28,
  mass: 0.9,
} as const;

export const SPRING_SMOOTH = {
  type: 'spring',
  stiffness: 220,
  damping: 26,
  mass: 1,
} as const;

export type MotionAct = 1 | 2 | 3;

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

export const INITIAL_TARGET_SECONDS = 30;
