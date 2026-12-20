'use client';

import { useMemo, useState } from 'react';
import { Calculator, Stethoscope } from 'lucide-react';
import { Badge, Card } from '@/components/ui';
import {
  NUTRITION_STAGE_FACTORS,
  calculateDailyNutrition,
  type NutritionStage,
} from '@/lib/rules/nutrition';

const STAGE_OPTIONS = Object.entries(NUTRITION_STAGE_FACTORS) as Array<
  [NutritionStage, { factor: number; label: string }]
>;

export interface NutritionCalculatorCardProps {
  dogName?: string;
}

export function NutritionCalculatorCard({
  dogName,
}: NutritionCalculatorCardProps) {
  const [weightInput, setWeightInput] = useState('8');
  const [stage, setStage] = useState<NutritionStage>('adult_neutered');

  const calculation = useMemo(() => {
    const normalized = weightInput.replace(',', '.').trim();
    const numeric = Number(normalized);
    if (!Number.isFinite(numeric) || numeric <= 0 || numeric > 120) {
      return null;
    }
    try {
      return calculateDailyNutrition(numeric, stage);
    } catch {
      return null;
    }
  }, [weightInput, stage]);

  return (
    <Card className="space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <Calculator className="h-4 w-4 text-primary" aria-hidden={true} />
            <h2 className="text-sm font-bold text-text-main">
              Calculadora Nutricional{dogName ? ` de ${dogName}` : ''}
            </h2>
          </div>
          <p className="text-xs text-text-muted">
            Cálculo determinístico baseado na fórmula RER (70 × peso^0,75).
          </p>
        </div>
        <Badge variant="primary">Sem IA</Badge>
      </div>

      <div className="space-y-3">
        <div className="space-y-1.5">
          <label
            htmlFor="chef-pet-weight"
            className="text-xs font-semibold text-text-main"
          >
            Peso atual do cão (kg)
          </label>
          <input
            id="chef-pet-weight"
            type="text"
            inputMode="decimal"
            value={weightInput}
            onChange={(e) => setWeightInput(e.target.value)}
            placeholder="Ex.: 8,5"
            className="min-h-[44px] w-full rounded-xl border border-border-subtle bg-off-white px-3 py-2 text-sm text-text-main placeholder:text-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
          {!calculation ? (
            <p className="text-xs text-danger">
              Informe um peso válido entre 0,1 kg e 120 kg.
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="chef-pet-stage"
            className="text-xs font-semibold text-text-main"
          >
            Estágio e nível de atividade
          </label>
          <select
            id="chef-pet-stage"
            value={stage}
            onChange={(e) => setStage(e.target.value as NutritionStage)}
            className="min-h-[44px] w-full rounded-xl border border-border-subtle bg-off-white px-3 py-2 text-sm text-text-main focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          >
            {STAGE_OPTIONS.map(([key, config]) => (
              <option key={key} value={key}>
                {config.label} (fator {config.factor.toFixed(1)}×)
              </option>
            ))}
          </select>
        </div>
      </div>

      {calculation ? (
        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-xl bg-off-white p-3 text-center">
            <p className="text-[11px] font-medium text-text-muted">RER</p>
            <p className="mt-0.5 text-base font-bold text-text-main">
              {calculation.rerKcal}
            </p>
            <p className="text-[11px] text-text-muted">kcal repouso</p>
          </div>
          <div className="rounded-xl bg-primary-soft p-3 text-center">
            <p className="text-[11px] font-semibold text-primary">Meta/dia</p>
            <p className="mt-0.5 text-base font-bold text-primary">
              {calculation.dailyKcal}
            </p>
            <p className="text-[11px] text-primary">kcal estimadas</p>
          </div>
          <div className="rounded-xl bg-off-white p-3 text-center">
            <p className="text-[11px] font-medium text-text-muted">
              Petiscos (10%)
            </p>
            <p className="mt-0.5 text-base font-bold text-text-main">
              {calculation.treatBudgetKcal}
            </p>
            <p className="text-[11px] text-text-muted">kcal máx/dia</p>
          </div>
        </div>
      ) : null}

      <div className="flex items-start gap-2 rounded-xl border border-warning/30 bg-warning-soft px-3 py-2.5 text-xs leading-relaxed text-text-main">
        <Stethoscope
          className="mt-0.5 h-4 w-4 shrink-0 text-warning"
          aria-hidden={true}
        />
        <span>
          Estimativa educacional. Valide sempre a dieta, porções e necessidades
          individuais com um médico-veterinário ou nutrólogo veterinário.
        </span>
      </div>
    </Card>
  );
}
