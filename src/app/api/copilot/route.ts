import { NextResponse, type NextRequest } from 'next/server';
import {
  buildFallbackCopilotResponse,
  buildVetEmergencyResponse,
} from '@/features/copilot/fallbackResponses';
import { COPILOT_URGENCY_LABELS } from '@/features/copilot/presets';
import {
  callAiJson,
  checkDailyAiRateLimit,
  isAiConfigured,
  logAiUsage,
} from '@/lib/ai/client';
import { getApiCoreSession } from '@/lib/auth/session';
import { checkVetSafety } from '@/lib/rules/vetSafety';
import {
  CopilotInputSchema,
  CopilotResponseSchema,
  type CopilotResponse,
} from '@/lib/schemas/copilot';
import type {
  DogAgeStage,
  DogMainIssue,
  DogSize,
} from '@/lib/schemas/dog';

const COPILOT_CORE_DAILY_LIMIT = 5;
const COPILOT_UPSELL_DAILY_LIMIT = 20;

interface DogRow {
  id: string;
  user_id: string;
  name: string;
  size: DogSize;
  age_stage: DogAgeStage;
  main_issue: DogMainIssue;
  hours_alone: number;
}

const SIZE_PT: Record<DogSize, string> = {
  small: 'pequeno',
  medium: 'médio',
  large: 'grande',
};

const AGE_PT: Record<DogAgeStage, string> = {
  puppy: 'filhote',
  adult: 'adulto',
  senior: 'sênior',
};

const ISSUE_PT: Record<DogMainIssue, string> = {
  potty: 'xixi fora do tapete higiênico',
  barking: 'latidos na porta, janela ou elevador',
  separation: 'ansiedade de separação / destruição ao ficar sozinho',
};

function buildCopilotPrompts(params: {
  dog: DogRow;
  urgencyLabel: string;
  note?: string;
}) {
  const { dog, urgencyLabel, note } = params;

  const systemPrompt = [
    'Você é o Copiloto Pet do CãoCalmo, um assistente prático de comportamento canino positivo para tutores de cães em apartamento no Brasil.',
    'Responda de forma objetiva, acolhedora e imediata para ajudar o tutor nos próximos 5 minutos.',
    'Regras obrigatórias:',
    '- Use apenas reforço positivo e manejo ambiental; nunca recomende punição física, gritos, coleira de choque ou medicamentos.',
    '- Não dê diagnóstico veterinário.',
    '- Responda EXCLUSIVAMENTE com um objeto JSON válido no formato exato:',
    '{"summary":"Título curto da orientação (máx 140 chars)","immediateSteps":["Passo 1","Passo 2","Passo 3"],"avoidDoing":["O que evitar 1","O que evitar 2"],"vetWarning":"Quando procurar um veterinário"}',
    '- immediateSteps: de 2 a 4 passos curtos e acionáveis (máximo 220 caracteres cada).',
    '- avoidDoing: de 1 a 3 itens curtos (máximo 220 caracteres cada).',
    '- vetWarning: frase curta indicando sinais de alerta para procurar um veterinário.',
    '- Português do Brasil claro e sem markdown fora do JSON.',
  ].join('\n');

  const userPrompt = [
    `Cão: ${dog.name} (porte ${SIZE_PT[dog.size]}, fase ${AGE_PT[dog.age_stage]}, foco principal: ${ISSUE_PT[dog.main_issue]}, fica ${dog.hours_alone}h sozinho).`,
    `Situação de urgência selecionada: ${urgencyLabel}.`,
    note ? `Detalhe adicional do tutor: ${note}` : 'Sem detalhe adicional.',
  ].join('\n');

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

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'Corpo da requisição inválido.' },
      { status: 400 },
    );
  }

  const parsed = CopilotInputSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? 'Dados inválidos.';
    return NextResponse.json({ error: firstIssue }, { status: 400 });
  }

  const { dogId, urgency, note } = parsed.data;
  const dailyLimit = session.entitlements.hasUpsellChef
    ? COPILOT_UPSELL_DAILY_LIMIT
    : COPILOT_CORE_DAILY_LIMIT;

  // 1. Validate dog ownership
  const { data: dog, error: dogError } = await session.supabase
    .from('dogs')
    .select('id, user_id, name, size, age_stage, main_issue, hours_alone')
    .eq('id', dogId)
    .eq('user_id', session.user.id)
    .maybeSingle<DogRow>();

  if (dogError || !dog) {
    return NextResponse.json(
      { error: 'Cão não encontrado para esta conta.' },
      { status: 404 },
    );
  }

  const urgencyLabel = COPILOT_URGENCY_LABELS[urgency];

  // 2. Deterministic vet safety gate BEFORE quota check and BEFORE LLM
  const safetyCheck = checkVetSafety(`${urgencyLabel} ${note ?? ''}`);
  if (safetyCheck.isEmergency) {
    const currentQuota = await checkDailyAiRateLimit({
      userId: session.user.id,
      feature: 'copilot',
      maxPerDay: dailyLimit,
    });

    return NextResponse.json(
      {
        vetEmergency: true,
        matchedFlags: safetyCheck.matchedFlags,
        source: 'vet_safety',
        response: buildVetEmergencyResponse(),
        quota: {
          usedToday: currentQuota.usedToday,
          limit: currentQuota.limit,
          remaining: currentQuota.remaining,
        },
      },
      { status: 200 },
    );
  }

  // 3. Apply daily rate limit via ai_usage_logs
  const rateLimit = await checkDailyAiRateLimit({
    userId: session.user.id,
    feature: 'copilot',
    maxPerDay: dailyLimit,
  });

  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error: `Você atingiu o limite diário de ${dailyLimit} consultas do Copiloto hoje. O limite renova amanhã.`,
        quota: {
          usedToday: rateLimit.usedToday,
          limit: rateLimit.limit,
          remaining: 0,
        },
      },
      { status: 429 },
    );
  }

  // 4. Call LLM with Zod validation + 1 automatic retry + safe code fallback
  let finalResponse: CopilotResponse | null = null;
  let source: 'ai' | 'fallback' = 'fallback';
  let totalTokensIn = 0;
  let totalTokensOut = 0;

  if (isAiConfigured()) {
    const { systemPrompt, userPrompt } = buildCopilotPrompts({
      dog,
      urgencyLabel,
      note,
    });
    let lastValidationError = '';

    for (let attempt = 1; attempt <= 2; attempt += 1) {
      try {
        const promptForAttempt =
          attempt === 1
            ? userPrompt
            : `${userPrompt}\n\nAtenção: a resposta anterior falhou na validação (${lastValidationError}). Corrija e retorne APENAS JSON válido com summary, immediateSteps (1 a 4 itens), avoidDoing (1 a 3 itens) e vetWarning.`;

        const aiResult = await callAiJson({
          systemPrompt,
          userPrompt: promptForAttempt,
          temperature: attempt === 1 ? 0.35 : 0.2,
          maxTokens: 700,
        });

        totalTokensIn += aiResult.tokensIn;
        totalTokensOut += aiResult.tokensOut;

        const validated = CopilotResponseSchema.safeParse(aiResult.parsedJson);
        if (validated.success) {
          finalResponse = validated.data;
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

  if (!finalResponse) {
    finalResponse = buildFallbackCopilotResponse({
      dogName: dog.name,
      urgency,
    });
    source = 'fallback';
  }

  // 5. Log usage in ai_usage_logs
  await logAiUsage({
    userId: session.user.id,
    feature: 'copilot',
    tokensIn: totalTokensIn,
    tokensOut: totalTokensOut,
  });

  const usedToday = rateLimit.usedToday + 1;
  const remaining = Math.max(0, dailyLimit - usedToday);

  return NextResponse.json(
    {
      vetEmergency: false,
      matchedFlags: [],
      source,
      response: finalResponse,
      quota: {
        usedToday,
        limit: dailyLimit,
        remaining,
      },
    },
    { status: 200 },
  );
}
