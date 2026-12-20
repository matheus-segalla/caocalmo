/**
 * SERVER-ONLY MODULE
 * Thin native-fetch AI adapter + daily rate limit & usage logging.
 * NEVER import this file in Client Components or expose AI_API_KEY.
 */
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export interface AiJsonRequest {
  systemPrompt: string;
  userPrompt: string;
  temperature?: number;
  maxTokens?: number;
  timeoutMs?: number;
}

export interface AiJsonResponse {
  rawText: string;
  parsedJson: unknown;
  tokensIn: number;
  tokensOut: number;
}

export interface RateLimitResult {
  allowed: boolean;
  usedToday: number;
  limit: number;
  remaining: number;
}

interface ChatCompletionPayload {
  choices?: Array<{
    message?: {
      content?: string | null;
    };
  }>;
  usage?: {
    prompt_tokens?: number;
    completion_tokens?: number;
  };
}

function assertServerOnly(): void {
  if (typeof window !== 'undefined') {
    throw new Error('src/lib/ai/client.ts must only be used on the server.');
  }
}

export function isAiConfigured(): boolean {
  assertServerOnly();
  const baseUrl = process.env.AI_BASE_URL?.trim();
  const apiKey = process.env.AI_API_KEY?.trim();
  const model = process.env.AI_MODEL?.trim();
  return Boolean(baseUrl && apiKey && model);
}

function extractJsonText(content: string): string {
  const trimmed = content.trim();
  if (trimmed.startsWith('```')) {
    const withoutOpening = trimmed.replace(/^```(?:json)?\s*/i, '');
    return withoutOpening.replace(/\s*```$/, '').trim();
  }
  return trimmed;
}

export async function callAiJson(
  request: AiJsonRequest,
): Promise<AiJsonResponse> {
  assertServerOnly();

  const baseUrl = process.env.AI_BASE_URL?.trim().replace(/\/+$/, '');
  const apiKey = process.env.AI_API_KEY?.trim();
  const model = process.env.AI_MODEL?.trim();

  if (!baseUrl || !apiKey || !model) {
    throw new Error(
      'AI provider not configured (missing AI_BASE_URL, AI_API_KEY, or AI_MODEL).',
    );
  }

  const endpoint = baseUrl.endsWith('/chat/completions')
    ? baseUrl
    : `${baseUrl}/chat/completions`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: request.temperature ?? 0.4,
      max_tokens: request.maxTokens ?? 2200,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: request.systemPrompt },
        { role: 'user', content: request.userPrompt },
      ],
    }),
    signal: AbortSignal.timeout(request.timeoutMs ?? 25_000),
  });

  if (!response.ok) {
    throw new Error(`AI provider request failed with HTTP ${response.status}.`);
  }

  const data = (await response.json()) as ChatCompletionPayload;
  const rawContent = data.choices?.[0]?.message?.content;

  if (!rawContent || typeof rawContent !== 'string') {
    throw new Error('AI provider returned an empty response.');
  }

  const tokensIn = Math.max(0, Math.floor(data.usage?.prompt_tokens ?? 0));
  const tokensOut = Math.max(0, Math.floor(data.usage?.completion_tokens ?? 0));

  const cleaned = extractJsonText(rawContent);
  let parsedJson: unknown;

  try {
    parsedJson = JSON.parse(cleaned);
  } catch {
    throw new Error('AI provider returned invalid JSON.');
  }

  return {
    rawText: cleaned,
    parsedJson,
    tokensIn,
    tokensOut,
  };
}

function getStartOfUtcDayIso(): string {
  const now = new Date();
  const start = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 0, 0, 0),
  );
  return start.toISOString();
}

export async function checkDailyAiRateLimit(params: {
  userId: string;
  feature: string;
  maxPerDay: number;
}): Promise<RateLimitResult> {
  assertServerOnly();
  const startOfDay = getStartOfUtcDayIso();

  let count = 0;

  try {
    const admin = createSupabaseAdminClient();
    const { count: adminCount, error } = await admin
      .from('ai_usage_logs')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', params.userId)
      .eq('feature', params.feature)
      .gte('created_at', startOfDay);

    if (!error && typeof adminCount === 'number') {
      count = adminCount;
    }
  } catch {
    const supabase = await createSupabaseServerClient();
    const { count: userCount } = await supabase
      .from('ai_usage_logs')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', params.userId)
      .eq('feature', params.feature)
      .gte('created_at', startOfDay);

    if (typeof userCount === 'number') {
      count = userCount;
    }
  }

  const remaining = Math.max(0, params.maxPerDay - count);
  return {
    allowed: count < params.maxPerDay,
    usedToday: count,
    limit: params.maxPerDay,
    remaining,
  };
}

export async function logAiUsage(params: {
  userId: string;
  feature: string;
  tokensIn: number;
  tokensOut: number;
}): Promise<void> {
  assertServerOnly();

  try {
    const admin = createSupabaseAdminClient();
    const { error } = await admin.from('ai_usage_logs').insert({
      user_id: params.userId,
      feature: params.feature,
      tokens_in: Math.max(0, Math.floor(params.tokensIn)),
      tokens_out: Math.max(0, Math.floor(params.tokensOut)),
    });

    if (error) {
      console.error('[ai_usage_logs] Failed to log usage:', error.message);
    }
  } catch (err) {
    console.error(
      '[ai_usage_logs] Admin client unavailable for logging:',
      err instanceof Error ? err.message : 'unknown error',
    );
  }
}
