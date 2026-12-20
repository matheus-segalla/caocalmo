export type ExitReaction = 'calm' | 'restless' | 'barked';

export const MIN_EXIT_TARGET_SECONDS = 10;

function roundToNearest5(value: number): number {
  return Math.round(value / 5) * 5;
}

/**
 * Calcula o próximo tempo alvo (em segundos) do Timer de Saída Gradual.
 * - calm: aumenta ~20% arredondado para múltiplo de 5s, incremento mínimo de +10s.
 * - restless: mantém o mesmo tempo alvo.
 * - barked: reduz ~30% arredondado para múltiplo de 5s, mínimo de 10s.
 */
export function calculateNextExitTarget(
  targetSeconds: number,
  reaction: ExitReaction,
): number {
  const base = Math.max(MIN_EXIT_TARGET_SECONDS, Math.round(targetSeconds));

  switch (reaction) {
    case 'calm': {
      const minIncreased = Math.ceil((base + 10) / 5) * 5;
      const scaled = roundToNearest5(base * 1.2);
      return Math.max(minIncreased, scaled);
    }
    case 'restless':
      return base;
    case 'barked':
      return Math.max(MIN_EXIT_TARGET_SECONDS, roundToNearest5(base * 0.7));
  }
}
