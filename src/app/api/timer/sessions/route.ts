import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { getApiCoreSession } from '@/lib/auth/session';
import {
  calculateNextExitTarget,
  type ExitReaction,
} from '@/lib/rules/exitTimer';
import { ExitTimerInputSchema } from '@/lib/schemas/timer';

const DEFAULT_INITIAL_TARGET_SECONDS = 30;
const DogIdQuerySchema = z.string().uuid('dogId inválido.');

interface ExitTimerSessionRow {
  id: string;
  dog_id: string;
  target_seconds: number;
  actual_seconds: number;
  reaction: ExitReaction;
  next_recommended_seconds: number;
  created_at: string;
}

function serializeSession(row: ExitTimerSessionRow) {
  return {
    id: row.id,
    dogId: row.dog_id,
    targetSeconds: row.target_seconds,
    actualSeconds: row.actual_seconds,
    reaction: row.reaction,
    nextRecommendedSeconds: row.next_recommended_seconds,
    createdAt: row.created_at,
  };
}

export async function GET(request: NextRequest) {
  const session = await getApiCoreSession();
  if (!session.ok) {
    return NextResponse.json(
      { error: session.error },
      { status: session.status },
    );
  }

  const rawDogId = request.nextUrl.searchParams.get('dogId');
  const parsedDogId = DogIdQuerySchema.safeParse(rawDogId);
  if (!parsedDogId.success) {
    return NextResponse.json(
      { error: 'Parâmetro dogId inválido.' },
      { status: 400 },
    );
  }

  const dogId = parsedDogId.data;

  const { data: dogRow, error: dogError } = await session.supabase
    .from('dogs')
    .select('id')
    .eq('id', dogId)
    .eq('user_id', session.user.id)
    .maybeSingle<{ id: string }>();

  if (dogError || !dogRow) {
    return NextResponse.json(
      { error: 'Cão não encontrado para esta conta.' },
      { status: 404 },
    );
  }

  const { data: rows, error: sessionsError } = await session.supabase
    .from('exit_timer_sessions')
    .select(
      'id, dog_id, target_seconds, actual_seconds, reaction, next_recommended_seconds, created_at',
    )
    .eq('dog_id', dogId)
    .eq('user_id', session.user.id)
    .order('created_at', { ascending: false })
    .limit(7);

  if (sessionsError) {
    return NextResponse.json(
      { error: 'Não foi possível carregar o histórico de sessões.' },
      { status: 500 },
    );
  }

  const sessions = ((rows ?? []) as ExitTimerSessionRow[]).map(
    serializeSession,
  );
  const nextRecommendedSeconds =
    sessions[0]?.nextRecommendedSeconds ?? DEFAULT_INITIAL_TARGET_SECONDS;

  return NextResponse.json(
    { sessions, nextRecommendedSeconds },
    { status: 200 },
  );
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

  const parsed = ExitTimerInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: 'Dados da sessão do timer inválidos.',
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  const { dogId, targetSeconds, actualSeconds, reaction } = parsed.data;

  const { data: dogRow, error: dogError } = await session.supabase
    .from('dogs')
    .select('id')
    .eq('id', dogId)
    .eq('user_id', session.user.id)
    .maybeSingle<{ id: string }>();

  if (dogError || !dogRow) {
    return NextResponse.json(
      { error: 'Cão não encontrado para esta conta.' },
      { status: 404 },
    );
  }

  const nextRecommendedSeconds = calculateNextExitTarget(
    targetSeconds,
    reaction,
  );

  const { data: inserted, error: insertError } = await session.supabase
    .from('exit_timer_sessions')
    .insert({
      user_id: session.user.id,
      dog_id: dogId,
      target_seconds: targetSeconds,
      actual_seconds: actualSeconds,
      reaction,
      next_recommended_seconds: nextRecommendedSeconds,
    })
    .select(
      'id, dog_id, target_seconds, actual_seconds, reaction, next_recommended_seconds, created_at',
    )
    .single<ExitTimerSessionRow>();

  if (insertError || !inserted) {
    return NextResponse.json(
      { error: 'Não foi possível salvar a sessão de treino.' },
      { status: 500 },
    );
  }

  return NextResponse.json(
    {
      session: serializeSession(inserted),
      nextRecommendedSeconds: inserted.next_recommended_seconds,
    },
    { status: 201 },
  );
}
