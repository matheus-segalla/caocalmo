import { NextResponse, type NextRequest } from 'next/server';
import { getApiCoreSession } from '@/lib/auth/session';
import { DogProfileSchema } from '@/lib/schemas/dog';

interface DogRow {
  id: string;
  user_id: string;
  name: string;
  size: 'small' | 'medium' | 'large';
  age_stage: 'puppy' | 'adult' | 'senior';
  main_issue: 'potty' | 'barking' | 'separation';
  hours_alone: number;
  created_at: string;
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

  const parsed = DogProfileSchema.omit({ id: true, userId: true }).safeParse(
    body,
  );

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: 'Dados do cão inválidos.',
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  const { name, size, ageStage, mainIssue, hoursAlone } = parsed.data;

  const { data: dog, error } = await session.supabase
    .from('dogs')
    .insert({
      user_id: session.user.id,
      name,
      size,
      age_stage: ageStage,
      main_issue: mainIssue,
      hours_alone: hoursAlone,
    })
    .select('id, user_id, name, size, age_stage, main_issue, hours_alone, created_at')
    .single<DogRow>();

  if (error || !dog) {
    return NextResponse.json(
      { error: 'Não foi possível salvar o perfil do cão.' },
      { status: 500 },
    );
  }

  return NextResponse.json(
    {
      dog: {
        id: dog.id,
        userId: dog.user_id,
        name: dog.name,
        size: dog.size,
        ageStage: dog.age_stage,
        mainIssue: dog.main_issue,
        hoursAlone: dog.hours_alone,
        createdAt: dog.created_at,
      },
    },
    { status: 201 },
  );
}
