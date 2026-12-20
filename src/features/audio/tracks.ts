export type AudioTrackCategory = 'relaxamento' | 'dessensibilizacao';

export interface AudioTrack {
  slug: string;
  title: string;
  subtitle: string;
  category: AudioTrackCategory;
  src: `/audio/${string}.mp3`;
}

export const AUDIO_CATEGORY_LABELS: Record<AudioTrackCategory, string> = {
  relaxamento: 'Ambiente calmante',
  dessensibilizacao: 'Dessensibilização',
};

export const SLEEP_TIMER_OPTIONS = [15, 30, 60] as const;
export type SleepTimerMinutes = (typeof SLEEP_TIMER_OPTIONS)[number];

export const AUDIO_TRACKS: readonly AudioTrack[] = [
  {
    slug: 'chuva-suave',
    title: 'Chuva suave',
    subtitle: 'Mascara ruídos externos do corredor e da rua.',
    category: 'relaxamento',
    src: '/audio/chuva-suave.mp3',
  },
  {
    slug: 'ruido-branco',
    title: 'Ruído branco',
    subtitle: 'Fundo contínuo para descansar sem sobressaltos.',
    category: 'relaxamento',
    src: '/audio/ruido-branco.mp3',
  },
  {
    slug: 'trilha-relaxante',
    title: 'Trilha relaxante',
    subtitle: 'Frequências calmas para momentos sozinho.',
    category: 'relaxamento',
    src: '/audio/trilha-relaxante.mp3',
  },
  {
    slug: 'campainha',
    title: 'Campainha',
    subtitle: 'Treino em volume baixo para reduzir latidos na porta.',
    category: 'dessensibilizacao',
    src: '/audio/campainha.mp3',
  },
  {
    slug: 'passos-no-corredor',
    title: 'Passos no corredor',
    subtitle: 'Habituação gradual a movimentação no prédio.',
    category: 'dessensibilizacao',
    src: '/audio/passos-no-corredor.mp3',
  },
  {
    slug: 'fogos-de-artificio',
    title: 'Fogos de artifício',
    subtitle: 'Exposição controlada sempre começando bem baixo.',
    category: 'dessensibilizacao',
    src: '/audio/fogos-de-artificio.mp3',
  },
] as const;
