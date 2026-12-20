'use client';

import {
  Calculator,
  ChefHat,
  ExternalLink,
  Lock,
  Sparkles,
  UtensilsCrossed,
} from 'lucide-react';
import { Badge, Button, Card } from '@/components/ui';
import { NutritionCalculatorCard } from './NutritionCalculatorCard';
import { RecipeGeneratorCard } from './RecipeGeneratorCard';

export interface ChefPetViewProps {
  hasUpsellChef: boolean;
  dogName?: string;
  checkoutUpsellUrl: string | null;
}

export function ChefPetView({
  hasUpsellChef,
  dogName,
  checkoutUpsellUrl,
}: ChefPetViewProps) {
  if (!hasUpsellChef) {
    return (
      <div className="space-y-4">
        <Card className="space-y-3 border-primary/30">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <ChefHat className="h-5 w-5 text-primary" aria-hidden={true} />
              <h1 className="text-base font-bold text-text-main">Chef Pet</h1>
            </div>
            <Badge variant="warning">Upgrade</Badge>
          </div>

          <p className="text-sm leading-relaxed text-text-muted">
            Desbloqueie a calculadora nutricional determinística, o gerador de
            petiscos calmantes com trava contra alimentos tóxicos e amplie seu
            Copiloto Pet para 20 consultas por dia.
          </p>

          {checkoutUpsellUrl ? (
            <a
              href={checkoutUpsellUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-surface transition-colors hover:bg-primary-hover"
            >
              Desbloquear módulo Chef Pet
              <ExternalLink className="h-4 w-4" aria-hidden={true} />
            </a>
          ) : (
            <Button fullWidth disabled>
              Link de upgrade indisponível no momento
            </Button>
          )}
        </Card>

        <Card className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">
            O que você libera no Chef Pet
          </p>
          <ul className="space-y-2">
            <li className="flex items-center justify-between gap-3 rounded-xl border border-border-subtle bg-off-white px-3 py-2.5">
              <div className="flex items-start gap-2.5">
                <Calculator
                  className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                  aria-hidden={true}
                />
                <div>
                  <p className="text-sm font-semibold text-text-main">
                    Calculadora Nutricional RER
                  </p>
                  <p className="text-xs text-text-muted">
                    Estimativa diária de calorias e teto de 10% para petiscos
                  </p>
                </div>
              </div>
              <Lock
                className="h-4 w-4 shrink-0 text-text-muted"
                aria-hidden={true}
              />
            </li>

            <li className="flex items-center justify-between gap-3 rounded-xl border border-border-subtle bg-off-white px-3 py-2.5">
              <div className="flex items-start gap-2.5">
                <UtensilsCrossed
                  className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                  aria-hidden={true}
                />
                <div>
                  <p className="text-sm font-semibold text-text-main">
                    Gerador de Petiscos Calmantes
                  </p>
                  <p className="text-xs text-text-muted">
                    Receitas rápidas com filtro duplo contra alimentos tóxicos
                  </p>
                </div>
              </div>
              <Lock
                className="h-4 w-4 shrink-0 text-text-muted"
                aria-hidden={true}
              />
            </li>

            <li className="flex items-center justify-between gap-3 rounded-xl border border-border-subtle bg-off-white px-3 py-2.5">
              <div className="flex items-start gap-2.5">
                <Sparkles
                  className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                  aria-hidden={true}
                />
                <div>
                  <p className="text-sm font-semibold text-text-main">
                    Copiloto Pet Expandido
                  </p>
                  <p className="text-xs text-text-muted">
                    De 5 para até 20 consultas diárias no Copiloto
                  </p>
                </div>
              </div>
              <Lock
                className="h-4 w-4 shrink-0 text-text-muted"
                aria-hidden={true}
              />
            </li>
          </ul>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Card className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ChefHat className="h-5 w-5 text-primary" aria-hidden={true} />
            <h1 className="text-base font-bold text-text-main">Chef Pet</h1>
          </div>
          <Badge variant="primary">Liberado</Badge>
        </div>
        <p className="text-xs leading-relaxed text-text-muted">
          Calcule a estimativa calórica diária e crie petiscos caseiros seguros
          para enriquecimento ambiental.
        </p>
      </Card>

      <NutritionCalculatorCard dogName={dogName} />
      <RecipeGeneratorCard dogName={dogName} />
    </div>
  );
}
