import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { buildFallbackPlan } from '@/features/plan/fallbackPlan';
import type { StoredPlanDay } from '@/features/plan/types';
import {
  callAiJson,
  checkDailyAiRateLimit,
  isAiConfigured,
  logAiUsage,
} from '@/lib/ai/client';
import { getApiCoreSession } from '@/lib/auth/session';
import type {
  DogAgeStage,
  DogMainIssue,
  DogSize,
} from '@/lib/schemas/dog';
import {
  DailyPlanSchema,
  DailyPlanTaskSchema,
  type DailyPlan,
  type DailyPlanTask,
} from '@/lib/schemas/plan';

const GeneratePlanBodySchema = z.object({
  dogId: z.string().uuid('dogId inválido.'),
});

const PLAN_GENERATE_DAILY_LIMIT = 5;

interface DogRow {
  id: string;
  user_id: string;
  name: string;
  size: DogSize;
  age_stage: DogAgeStage;
  main_issue: DogMainIssue;
  hours_alone: number;
}

interface DailyPlanRow {
  id: string;
  dog_id: string;
  day_number: number;
  tasks: unknown;
  completed_task_ids: unknown;
  created_at: string;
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

function normalizeStoredRow(row: DailyPlanRow): StoredPlanDay {
  const parsedTasks = z.array(DailyPlanTaskSchema).safeParse(row.tasks);
  const parsedCompleted = z.array(z.string()).safeParse(row.completed_task_ids);

  return {
    id: row.id,
    dogId: row.dog_id,
    dayNumber: row.day_number,
    tasks: parsedTasks.success ? parsedTasks.data : [],
    completedTaskIds: parsedCompleted.success ? parsedCompleted.data : [],
    createdAt: row.created_at,
  };
}

function buildPrompts(dog: DogRow) {
  const systemPrompt = [
    'Você é um especialista em comportamento canino positivo para cães de apartamento no Brasil.',
    'Crie um plano prático de 7 dias com exatamente 3 tarefas curtas por dia.',
    'Regras obrigatórias:',
    '- Use reforço positivo e rotina previsível; nunca recomende punição física, bronca agressiva ou medicamentos.',
    '- Não dê diagnóstico veterinário.',
    '- Responda EXCLUSIVAMENTE com um objeto JSON válido seguindo exatamente o formato:',
    '{"days":[{"dayNumber":1,"focus":"...","tasks":[{"id":"d1-t1","title":"...","description":"...","durationMinutes":5}]}]}',
    '- dayNumber deve ir de 1 a 7 (todos os 7 dias, sem repetir).',
    '- Cada dia deve ter exatamente 3 tarefas com ids únicos no formato "d{dia}-t{1..3}".',
    '- title: 2 a 120 caracteres. description: 2 a 280 caracteres. durationMinutes: inteiro entre 1 e 30.',
    '- Português do Brasil claro, acolhedor e objetivo.',
  ].join('\n');

  const userPrompt = [
    `Crie o plano de 7 dias personalizado para ${dog.name}:`,
    `- Porte: ${SIZE_PT[dog.size]}`,
    `- Fase de vida: ${AGE_PT[dog.age_stage]}`,
    `- Problema principal: ${ISSUE_PT[dog.main_issue]}`,
    `- Horas sozinho por dia: ${dog.hours_alone}h`,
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

  const parsedBody = GeneratePlanBodySchema.safeParse(body);
  if (!parsedBody.success) {
    return NextResponse.json(
      { error: 'Informe um dogId válido.' },
      { status: 400 },
    );
  }

  const { dogId } = parsedBody.data;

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

  // 2. Check existing plan to avoid duplicate AI spend
  const { data: existingRows } = await session.supabase
    .from('daily_plans')
    .select('id, dog_id, day_number, tasks, completed_task_ids, created_at')
    .eq('dog_id', dog.id)
    .eq('user_id', session.user.id)
    .order('day_number', { ascending: true });

  if (existingRows && existingRows.length > 0) {
    return NextResponse.json(
      {
        reused: true,
        source: 'existing',
        days: (existingRows as DailyPlanRow[]).map(normalizeStoredRow),
      },
      { status: 200 },
    );
  }

  // 3. Check daily AI rate limit before invoking LLM
  const rateLimit = await checkDailyAiRateLimit({
    userId: session.user.id,
    feature: 'plan_generate',
    maxPerDay: PLAN_GENERATE_DAILY_LIMIT,
  });

  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error:
          'Limite diário de geração de planos atingido. Tente novamente amanhã.',
      },
      { status: 429 },
    );
  }

  // 4. Call LLM with Zod validation + 1 automatic retry + deterministic fallback
  let finalPlan: DailyPlan | null = null;
  let source: 'ai' | 'fallback' = 'fallback';
  let totalTokensIn = 0;
  let totalTokensOut = 0;

  if (isAiConfigured()) {
    const { systemPrompt, userPrompt } = buildPrompts(dog);
    let lastValidationError = '';

    for (let attempt = 1; attempt <= 2; attempt += 1) {
      try {
        const promptForAttempt =
          attempt === 1
            ? userPrompt
            : `${userPrompt}\n\nAtenção: a resposta anterior falhou na validação (${lastValidationError}). Corrija estritamente para retornar exatamente 7 dias (1 a 7) e 3 tarefas válidas por dia em JSON puro.`;

        const aiResult = await callAiJson({
          systemPrompt,
          userPrompt: promptForAttempt,
          temperature: attempt === 1 ? 0.4 : 0.2,
          maxTokens: 2400,
        });

        totalTokensIn += aiResult.tokensIn;
        totalTokensOut += aiResult.tokensOut;

        const validated = DailyPlanSchema.safeParse(aiResult.parsedJson);
        if (validated.success) {
          finalPlan = {
            dogId: dog.id,
            days: [...validated.data.days]
              .sort((a, b) => a.dayNumber - b.dayNumber)
              .map((day) => ({
                ...day,
                tasks: day.tasks.slice(0, 3),
              })),
          };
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

  if (!finalPlan) {
    finalPlan = buildFallbackPlan({
      dogId: dog.id,
      dogName: dog.name,
      mainIssue: dog.main_issue,
    });
    source = 'fallback';
  }

  // 5. Log AI usage (tokens_in / tokens_out)
  await logAiUsage({
    userId: session.user.id,
    feature: 'plan_generate',
    tokensIn: totalTokensIn,
    tokensOut: totalTokensOut,
  });

  // 6. Persist 7 days in daily_plans respecting RLS
  const rowsToInsert = finalPlan.days.map((day) => ({
    user_id: session.user.id,
    dog_id: dog.id,
    day_number: day.dayNumber,
    tasks: day.tasks as DailyPlanTask[],
    completed_task_ids: [] as string[],
  }));

  const { data: insertedRows, error: insertError } = await session.supabase
    .from('daily_plans')
    .insert(rowsToInsert)
    .select('id, dog_id, day_number, tasks, completed_task_ids, created_at')
    .order('day_number', { ascending: true });

  if (insertError || !insertedRows) {
    return NextResponse.json(
      { error: 'Não foi possível salvar o plano de 7 dias.' },
      { status: 500 },
    );
  }

  return NextResponse.json(
    {
      reused: false,
      source,
      days: (insertedRows as DailyPlanRow[]).map(normalizeStoredRow),
    },
    { status: 201 },
  );
}
