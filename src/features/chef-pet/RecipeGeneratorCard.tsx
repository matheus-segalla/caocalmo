'use client';

import { useState } from 'react';
import {
  AlertTriangle,
  Clock,
  Loader2,
  ShieldCheck,
  Sparkles,
  UtensilsCrossed,
} from 'lucide-react';
import { Badge, Button, Card } from '@/components/ui';
import type { ChefPetRecipeResponse } from '@/lib/schemas/chefPet';

export interface RecipeGeneratorCardProps {
  dogName?: string;
}

interface RecipeApiPayload {
  recipe?: ChefPetRecipeResponse;
  source?: 'ai' | 'fallback';
  safetyBlockedOutput?: boolean;
  blockedFoods?: string[];
  error?: string;
}

const SAFE_INGREDIENT_SUGGESTIONS: readonly string[] = [
  'banana, aveia',
  'abóbora cozida, cenoura',
  'maçã sem semente, iogurte natural sem açúcar',
  'batata-doce cozida, peito de frango desfiado sem sal',
];

const MAX_INGREDIENTS_LENGTH = 200;

export function RecipeGeneratorCard({ dogName }: RecipeGeneratorCardProps) {
  const [ingredients, setIngredients] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [blockedFoods, setBlockedFoods] = useState<string[]>([]);
  const [recipe, setRecipe] = useState<ChefPetRecipeResponse | null>(null);

  async function handleGenerate() {
    if (ingredients.trim().length < 2 || isLoading) {
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    setBlockedFoods([]);

    try {
      const res = await fetch('/api/chef-pet/recipe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ingredients: ingredients.trim(),
          dogName,
        }),
      });

      const data = (await res.json()) as RecipeApiPayload;

      if (!res.ok) {
        setErrorMessage(
          data.error ?? 'Não foi possível gerar a receita agora.',
        );
        if (Array.isArray(data.blockedFoods)) {
          setBlockedFoods(data.blockedFoods);
        }
        return;
      }

      if (data.recipe) {
        setRecipe(data.recipe);
      }
    } catch {
      setErrorMessage(
        'Erro de conexão. Verifique sua internet e tente novamente.',
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Card className="space-y-4">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <UtensilsCrossed className="h-4 w-4 text-primary" aria-hidden={true} />
          <h2 className="text-sm font-bold text-text-main">
            Gerador de Petiscos Calmantes Seguros
          </h2>
        </div>
        <p className="text-xs leading-relaxed text-text-muted">
          Informe ingredientes simples que você tem em casa. Aplicamos trava
          automática contra alimentos tóxicos antes e depois da receita.
        </p>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label
            htmlFor="chef-pet-ingredients"
            className="text-xs font-semibold text-text-main"
          >
            Ingredientes disponíveis
          </label>
          <span className="text-xs text-text-muted">
            {ingredients.length}/{MAX_INGREDIENTS_LENGTH}
          </span>
        </div>

        <textarea
          id="chef-pet-ingredients"
          value={ingredients}
          onChange={(e) =>
            setIngredients(e.target.value.slice(0, MAX_INGREDIENTS_LENGTH))
          }
          maxLength={MAX_INGREDIENTS_LENGTH}
          rows={2}
          placeholder="Ex.: banana madura, aveia em flocos, abóbora cozida..."
          className="w-full resize-none rounded-xl border border-border-subtle bg-off-white px-3 py-2.5 text-sm text-text-main placeholder:text-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        />

        <div className="flex flex-wrap gap-1.5">
          {SAFE_INGREDIENT_SUGGESTIONS.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => setIngredients(suggestion)}
              className="min-h-[32px] rounded-full border border-border-subtle bg-off-white px-2.5 py-1 text-xs font-medium text-text-muted transition-colors hover:border-primary/40 hover:text-primary"
            >
              {suggestion}
            </button>
          ))}
        </div>
      </div>

      {errorMessage ? (
        <div
          role="alert"
          className="space-y-1.5 rounded-xl border border-danger/30 bg-danger-soft px-3 py-2.5 text-xs text-danger"
        >
          <div className="flex items-start gap-2">
            <AlertTriangle
              className="mt-0.5 h-4 w-4 shrink-0"
              aria-hidden={true}
            />
            <span>{errorMessage}</span>
          </div>
          {blockedFoods.length > 0 ? (
            <div className="flex flex-wrap gap-1 pt-1">
              {blockedFoods.map((food) => (
                <Badge key={food} variant="danger">
                  Bloqueado: {food}
                </Badge>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}

      <Button
        fullWidth
        disabled={ingredients.trim().length < 2 || isLoading}
        onClick={handleGenerate}
      >
        {isLoading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden={true} />
            Criando receita segura...
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4" aria-hidden={true} />
            Gerar petisco calmante
          </>
        )}
      </Button>

      {recipe ? (
        <div className="space-y-3 rounded-2xl border border-primary/30 bg-off-white p-3.5">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-sm font-bold text-text-main">{recipe.title}</h3>
            <Badge variant="primary">
              <Clock className="mr-1 h-3 w-3" aria-hidden={true} />
              {recipe.prepTimeMinutes} min
            </Badge>
          </div>

          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">
              Ingredientes (medidas caseiras)
            </p>
            <ul className="space-y-1 text-xs text-text-main">
              {recipe.ingredients.map((item, idx) => (
                <li key={`${idx}-${item.slice(0, 12)}`}>• {item}</li>
              ))}
            </ul>
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">
              Modo de preparo
            </p>
            <ol className="space-y-1.5">
              {recipe.steps.map((step, idx) => (
                <li
                  key={`${idx}-${step.slice(0, 12)}`}
                  className="flex items-start gap-2 rounded-xl bg-surface px-2.5 py-2 text-xs leading-relaxed text-text-main"
                >
                  <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-primary-soft text-[11px] font-bold text-primary">
                    {idx + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="space-y-1 rounded-xl bg-surface px-3 py-2 text-xs text-text-main">
            <p>
              <strong className="text-primary">Como oferecer:</strong>{' '}
              {recipe.servingTip}
            </p>
            <p className="text-text-muted">
              <strong>Conservação:</strong> {recipe.storageTip}
            </p>
          </div>

          <div className="flex items-start gap-2 rounded-xl bg-warning-soft px-3 py-2 text-xs text-text-main">
            <ShieldCheck
              className="mt-0.5 h-4 w-4 shrink-0 text-warning"
              aria-hidden={true}
            />
            <span>{recipe.vetDisclaimer}</span>
          </div>
        </div>
      ) : null}
    </Card>
  );
}
