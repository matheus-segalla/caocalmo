import { NextResponse, type NextRequest } from 'next/server';
import { buildFallbackCalmingRecipe } from '@/features/chef-pet/fallbackRecipe';
import {
  callAiJson,
  checkDailyAiRateLimit,
  isAiConfigured,
  logAiUsage,
} from '@/lib/ai/client';
import { getApiCoreSession } from '@/lib/auth/session';
import { validateSafeIngredients } from '@/lib/rules/toxicFoods';
import {
  ChefPetRecipeInputSchema,
  ChefPetRecipeResponseSchema,
  type ChefPetRecipeResponse,
} from '@/lib/schemas/chefPet';

const CHEF_PET_DAILY_LIMIT = 10;

function extractRecipeTextBlocks(recipe: ChefPetRecipeResponse): string[] {
  return [
    recipe.title,
    ...recipe.ingredients,
    ...recipe.steps,
    recipe.servingTip,
    recipe.storageTip,
    recipe.vetDisclaimer,
  ];
}

function buildRecipePrompts(params: {
  ingredients: string;
  dogName?: string;
}) {
  const systemPrompt = [
    'Você é o Chef Pet do CãoCalmo, criando receitas caseiras simples de petiscos calmantes e seguros para cães.',
    'REGRAS DE SEGURANÇA INVIOLÁVEIS:',
    '- NUNCA inclua nem mencione como ingrediente: uva, uva-passa, chocolate, cacau, cebola, alho, alho-poró, xilitol, macadâmia, abacate, café, álcool, massa crua com fermento ou ossos cozidos.',
    '- NUNCA calcule calorias, kcal nem prescreva gramas terapêuticas. Use apenas medidas caseiras simples (ex.: 1 colher de sopa, 1 banana pequena).',
    '- Receita curta, prática e sem temperos, sal, açúcar ou óleo.',
    '- Responda EXCLUSIVAMENTE com um objeto JSON válido no formato:',
    '{"title":"...","prepTimeMinutes":10,"ingredients":["..."],"steps":["..."],"servingTip":"...","storageTip":"...","vetDisclaimer":"..."}',
    '- prepTimeMinutes: inteiro entre 1 e 60.',
    '- ingredients: 1 a 8 itens. steps: 1 a 5 passos curtos.',
    '- Português do Brasil claro e acolhedor.',
  ].join('\n');

  const userPrompt = [
    `Crie uma receita de petisco calmante simples usando alguns ou todos estes ingredientes seguros informados pelo tutor: ${params.ingredients}.`,
    params.dogName ? `Nome do cão: ${params.dogName}.` : '',
    'Se algum ingrediente informado não combinar bem, use os que combinam e complemente apenas com itens básicos seguros (como água, aveia ou banana).',
  ]
    .filter(Boolean)
    .join('\n');

  return { systemPrompt, userPrompt };
}

export async function POST(request: NextRequest) {
  const session = await getApiCoreSession();
  if (!session.ok) {
    return NextResponse.json(
      { error: session.error },
      { status: session.status },
    );
  }

  if (!session.entitlements.hasUpsellChef) {
    return NextResponse.json(
      { error: 'O módulo Chef Pet não está liberado para esta conta.' },
      { status: 403 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'Corpo da requisição inválido.' },
      { status: 400 },
    );
  }

  const parsed = ChefPetRecipeInputSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? 'Dados inválidos.';
    return NextResponse.json({ error: firstIssue }, { status: 400 });
  }

  const { ingredients, dogName } = parsed.data;

  // 1. Deterministic toxic food blacklist check on INPUT BEFORE LLM
  const inputCheck = validateSafeIngredients([ingredients]);
  if (!inputCheck.safe) {
    return NextResponse.json(
      {
        error: `Ingrediente(s) tóxico(s) bloqueado(s) para cães: ${inputCheck.blockedFoods.join(', ')}. Remova esses itens antes de gerar a receita.`,
        blockedFoods: inputCheck.blockedFoods,
      },
      { status: 400 },
    );
  }

  // 2. Daily rate limit via ai_usage_logs
  const rateLimit = await checkDailyAiRateLimit({
    userId: session.user.id,
    feature: 'chef_pet_recipe',
    maxPerDay: CHEF_PET_DAILY_LIMIT,
  });

  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error: `Limite diário de ${CHEF_PET_DAILY_LIMIT} receitas do Chef Pet atingido hoje. Tente novamente amanhã.`,
        quota: {
          usedToday: rateLimit.usedToday,
          limit: rateLimit.limit,
          remaining: 0,
        },
      },
      { status: 429 },
    );
  }

  // 3. Call LLM with Zod validation + 1 retry
  let candidateRecipe: ChefPetRecipeResponse | null = null;
  let source: 'ai' | 'fallback' = 'fallback';
  let safetyBlockedOutput = false;
  let totalTokensIn = 0;
  let totalTokensOut = 0;

  if (isAiConfigured()) {
    const { systemPrompt, userPrompt } = buildRecipePrompts({
      ingredients,
      dogName,
    });
    let lastValidationError = '';

    for (let attempt = 1; attempt <= 2; attempt += 1) {
      try {
        const promptForAttempt =
          attempt === 1
            ? userPrompt
            : `${userPrompt}\n\nAtenção: a resposta anterior falhou na validação (${lastValidationError}). Retorne APENAS JSON válido seguindo exatamente o schema exigido.`;

        const aiResult = await callAiJson({
          systemPrompt,
          userPrompt: promptForAttempt,
          temperature: attempt === 1 ? 0.4 : 0.2,
          maxTokens: 900,
        });

        totalTokensIn += aiResult.tokensIn;
        totalTokensOut += aiResult.tokensOut;

        const validated = ChefPetRecipeResponseSchema.safeParse(
          aiResult.parsedJson,
        );
        if (validated.success) {
          candidateRecipe = validated.data;
          source = 'ai';
          break;
        }

        lastValidationError = validated.error.issues
          .slice(0, 3)
          .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
          .join('; ');
      } catch (err) {
        lastValidationError =
          err instanceof Error ? err.message : 'erro desconhecido';
      }
    }
  }

  // 4. Re-scan ALL returned LLM text against toxicFoods.ts BEFORE sending to client
  let finalRecipe: ChefPetRecipeResponse;
  if (candidateRecipe) {
    const outputCheck = validateSafeIngredients(
      extractRecipeTextBlocks(candidateRecipe),
    );
    if (!outputCheck.safe) {
      safetyBlockedOutput = true;
      source = 'fallback';
      finalRecipe = buildFallbackCalmingRecipe(dogName);
    } else {
      finalRecipe = candidateRecipe;
    }
  } else {
    source = 'fallback';
    finalRecipe = buildFallbackCalmingRecipe(dogName);
  }

  // 5. Log usage in ai_usage_logs
  await logAiUsage({
    userId: session.user.id,
    feature: 'chef_pet_recipe',
    tokensIn: totalTokensIn,
    tokensOut: totalTokensOut,
  });

  const usedToday = rateLimit.usedToday + 1;
  const remaining = Math.max(0, CHEF_PET_DAILY_LIMIT - usedToday);

  return NextResponse.json(
    {
      recipe: finalRecipe,
      source,
      safetyBlockedOutput,
      quota: {
        usedToday,
        limit: CHEF_PET_DAILY_LIMIT,
        remaining,
      },
    },
    { status: 200 },
  );
}
