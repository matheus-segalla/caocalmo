import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { getApiCoreSession } from '@/lib/auth/session';

const PottyLogIdSchema = z.string().uuid('ID do registro inválido.');

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const session = await getApiCoreSession();
  if (!session.ok) {
    return NextResponse.json(
      { error: session.error },
      { status: session.status },
    );
  }

  const { id } = await context.params;
  const parsedId = PottyLogIdSchema.safeParse(id);
  if (!parsedId.success) {
    return NextResponse.json(
      { error: 'ID do registro inválido.' },
      { status: 400 },
    );
  }

  const { data: deleted, error } = await session.supabase
    .from('potty_logs')
    .delete()
    .eq('id', parsedId.data)
    .eq('user_id', session.user.id)
    .select('id')
    .maybeSingle<{ id: string }>();

  if (error) {
    return NextResponse.json(
      { error: 'Não foi possível apagar o registro.' },
      { status: 500 },
    );
  }

  if (!deleted) {
    return NextResponse.json(
      { error: 'Registro não encontrado para esta conta.' },
      { status: 404 },
    );
  }

  return NextResponse.json({ deletedId: deleted.id }, { status: 200 });
}
