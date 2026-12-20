import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { getApiCoreSession } from '@/lib/auth/session';
import {
  calculatePottyStats7Days,
  type PottyPeriod,
  type PottyStatus,
} from '@/lib/rules/pottyStats';
import { PottyLogInputSchema } from '@/lib/schemas/potty';

interface PottyLogRow {
  id: string;
  dog_id: string;
  status: PottyStatus;
  period: PottyPeriod;
  note: string | null;
  occurred_at: string;
}

const DogIdQuerySchema = z.string().uuid('dogId inválido.');

function serializePottyLog(row: PottyLogRow) {
  return {
    id: row.id,
    dogId: row.dog_id,
    status: row.status,
    period: row.period,
    note: row.note,
    occurredAt: row.occurred_at,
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

  const { data: rows, error: logsError } = await session.supabase
    .from('potty_logs')
    .select('id, dog_id, status, period, note, occurred_at')
    .eq('dog_id', dogId)
    .eq('user_id', session.user.id)
    .order('occurred_at', { ascending: false })
    .limit(250);

  if (logsError) {
    return NextResponse.json(
      { error: 'Não foi possível carregar os registros de xixi.' },
      { status: 500 },
    );
  }

  const logs = ((rows ?? []) as PottyLogRow[]).map(serializePottyLog);
  const stats = calculatePottyStats7Days(logs);

  return NextResponse.json({ logs, stats }, { status: 200 });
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

  const parsed = PottyLogInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: 'Dados do registro de xixi inválidos.',
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  const { dogId, status, period, note, occurredAt } = parsed.data;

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

  const trimmedNote = note && note.length > 0 ? note : null;

  const { data: inserted, error: insertError } = await session.supabase
    .from('potty_logs')
    .insert({
      user_id: session.user.id,
      dog_id: dogId,
      status,
      period,
      note: trimmedNote,
      occurred_at: occurredAt ?? new Date().toISOString(),
    })
    .select('id, dog_id, status, period, note, occurred_at')
    .single<PottyLogRow>();

  if (insertError || !inserted) {
    return NextResponse.json(
      { error: 'Não foi possível salvar o registro de xixi.' },
      { status: 500 },
    );
  }

  return NextResponse.json(
    { log: serializePottyLog(inserted) },
    { status: 201 },
  );
}
