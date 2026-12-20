export type NutritionStage =
  | 'puppy_under_4m'
  | 'puppy_4m_to_12m'
  | 'adult_intact'
  | 'adult_neutered'
  | 'senior_low_activity'
  | 'weight_loss';

export interface NutritionStageConfig {
  factor: number;
  label: string;
}

export const NUTRITION_STAGE_FACTORS: Record<
  NutritionStage,
  NutritionStageConfig
> = {
  puppy_under_4m: { factor: 3.0, label: 'Filhote até 4 meses' },
  puppy_4m_to_12m: { factor: 2.0, label: 'Filhote de 4 a 12 meses' },
  adult_intact: { factor: 1.8, label: 'Adulto não castrado' },
  adult_neutered: { factor: 1.6, label: 'Adulto castrado' },
  senior_low_activity: { factor: 1.3, label: 'Sênior ou baixa atividade' },
  weight_loss: { factor: 1.0, label: 'Controle de peso' },
};

export interface NutritionCalculation {
  weightKg: number;
  stage: NutritionStage;
  rerKcal: number;
  factor: number;
  dailyKcal: number;
  treatBudgetKcal: number;
}

/**
 * Calcula a Necessidade Energética de Repouso: RER = 70 * (weightKg ^ 0.75).
 */
export function calculateRER(weightKg: number): number {
  if (!Number.isFinite(weightKg) || weightKg <= 0 || weightKg > 120) {
    throw new RangeError(
      'weightKg deve ser um número finito maior que 0 e menor ou igual a 120.',
    );
  }

  return 70 * Math.pow(weightKg, 0.75);
}

/**
 * Calcula a necessidade calórica diária estimada e o teto de 10% para petiscos.
 * Cálculo 100% determinístico — a LLM nunca calcula calorias nem gramas.
 */
export function calculateDailyNutrition(
  weightKg: number,
  stage: NutritionStage,
): NutritionCalculation {
  const rer = calculateRER(weightKg);
  const { factor } = NUTRITION_STAGE_FACTORS[stage];

  return {
    weightKg,
    stage,
    rerKcal: Math.round(rer),
    factor,
    dailyKcal: Math.round(rer * factor),
    treatBudgetKcal: Math.round(rer * factor * 0.1),
  };
}
