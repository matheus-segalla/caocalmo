import type { CopilotUrgency } from '@/lib/schemas/copilot';

export interface CopilotUrgencyPreset {
  id: CopilotUrgency;
  label: string;
  shortDescription: string;
}

export const COPILOT_URGENCY_PRESETS: readonly CopilotUrgencyPreset[] = [
  {
    id: 'potty_accident',
    label: 'Fez xixi no sofá agora',
    shortDescription: 'Acidente fora do tapete higiênico',
  },
  {
    id: 'separation_anxiety',
    label: 'Preciso sair por 4h',
    shortDescription: 'Preparar saída sem pânico ou destruição',
  },
  {
    id: 'barking_door',
    label: 'Alguém tocou a campainha',
    shortDescription: 'Alarme e correria até a porta',
  },
  {
    id: 'visitor_arriving',
    label: 'Visita chegando hoje',
    shortDescription: 'Receber pessoas sem excitação excessiva',
  },
  {
    id: 'nonstop_barking',
    label: 'Não parou de latir',
    shortDescription: 'Interromper ciclo de latidos sem gritar',
  },
] as const;

export const COPILOT_URGENCY_LABELS: Record<CopilotUrgency, string> = {
  potty_accident: 'Fez xixi no sofá agora',
  separation_anxiety: 'Preciso sair por 4h',
  barking_door: 'Alguém tocou a campainha',
  visitor_arriving: 'Visita chegando hoje',
  nonstop_barking: 'Não parou de latir',
  barking_elevator: 'Latidos no corredor ou elevador',
  destructive_chewing: 'Destruindo móveis ou objetos',
  other: 'Outra situação de urgência',
};
