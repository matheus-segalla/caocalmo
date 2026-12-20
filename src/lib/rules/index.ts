export {
  MIN_EXIT_TARGET_SECONDS,
  calculateNextExitTarget,
  type ExitReaction,
} from './exitTimer';

export {
  NUTRITION_STAGE_FACTORS,
  calculateDailyNutrition,
  calculateRER,
  type NutritionCalculation,
  type NutritionStage,
  type NutritionStageConfig,
} from './nutrition';

export {
  POTTY_PERIODS,
  calculatePottyStats7Days,
  getPottyPeriodFromHour,
  type PeriodStat,
  type PottyLogEntry,
  type PottyPeriod,
  type PottyStats7Days,
  type PottyStatus,
} from './pottyStats';

export {
  TOXIC_FOODS_BLACKLIST,
  findToxicFoods,
  hasToxicFood,
  validateSafeIngredients,
  type SafeIngredientsResult,
  type ToxicFoodMatch,
  type ToxicFoodRule,
} from './toxicFoods';

export {
  VET_EMERGENCY_MESSAGE,
  checkVetSafety,
  type VetEmergencyFlag,
  type VetSafetyResult,
} from './vetSafety';
