export interface ToxicFoodRule {
  id: string;
  label: string;
  pattern: RegExp;
}

export interface ToxicFoodMatch {
  id: string;
  label: string;
}

export interface SafeIngredientsResult {
  safe: boolean;
  blockedFoods: string[];
}

function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

/**
 * Blacklist fixa de alimentos tóxicos para cães (docs/SPEC.md Seção 4.4).
 * Aplicada na entrada e na saída de receitas.
 */
export const TOXIC_FOODS_BLACKLIST: readonly ToxicFoodRule[] = [
  { id: 'uva', label: 'uva', pattern: /\buvas?\b/ },
  {
    id: 'uva-passa',
    label: 'uva-passa',
    pattern: /\buvas?[-\s]?passas?\b|\bpassas?\b/,
  },
  {
    id: 'chocolate',
    label: 'chocolate',
    pattern: /\bchocolates?\b|\bachocolatados?\b/,
  },
  { id: 'cacau', label: 'cacau', pattern: /\bcacau\b/ },
  {
    id: 'cebola',
    label: 'cebola',
    pattern: /\bcebolas?\b|\bcebolinhas?\b/,
  },
  { id: 'alho', label: 'alho', pattern: /\balhos?\b/ },
  { id: 'alho-poro', label: 'alho-poró', pattern: /\balho[-\s]?poro\b/ },
  {
    id: 'xilitol',
    label: 'xilitol',
    pattern: /\bxilitol\b|\bxylitol\b/,
  },
  { id: 'macadamia', label: 'macadâmia', pattern: /\bmacadamias?\b/ },
  {
    id: 'abacate',
    label: 'abacate',
    pattern: /\babacates?\b|\bguacamole\b/,
  },
  { id: 'cafe', label: 'café', pattern: /\bcafes?\b|\bcafeina\b/ },
  {
    id: 'alcool',
    label: 'álcool',
    pattern:
      /\balcool\b|\bcervejas?\b|\bvinhos?\b|\bcachacas?\b|\bbebidas?\s+alcoolicas?\b/,
  },
  {
    id: 'massa-crua-fermento',
    label: 'massa crua com fermento',
    pattern:
      /\bmassa\s+crua\b|\bmassa\s+com\s+fermento\b|\bfermento\s+biologico\b/,
  },
  {
    id: 'ossos-cozidos',
    label: 'ossos cozidos',
    pattern: /\bossos?\s+cozidos?\b|\bossos?\s+assados?\b/,
  },
] as const;

export function findToxicFoods(text: string): ToxicFoodMatch[] {
  const normalized = normalizeText(text);
  const matches: ToxicFoodMatch[] = [];

  for (const rule of TOXIC_FOODS_BLACKLIST) {
    if (rule.pattern.test(normalized)) {
      matches.push({ id: rule.id, label: rule.label });
    }
  }

  return matches;
}

export function hasToxicFood(text: string): boolean {
  return findToxicFoods(text).length > 0;
}

export function validateSafeIngredients(
  texts: readonly string[],
): SafeIngredientsResult {
  const blockedSet = new Set<string>();

  for (const text of texts) {
    for (const match of findToxicFoods(text)) {
      blockedSet.add(match.label);
    }
  }

  const blockedFoods = Array.from(blockedSet);
  return {
    safe: blockedFoods.length === 0,
    blockedFoods,
  };
}
