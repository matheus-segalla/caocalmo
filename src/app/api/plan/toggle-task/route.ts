import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { getApiCoreSession } from '@/lib/auth/session';
import { DailyPlanTaskSchema } from '@/lib/schemas/plan';

const ToggleTaskBodySchema = z.object({
  planDayId: z.string().uuid('planDayId inválido.'),
  taskId: z.string().trim().min(1, 'taskId obrigatório.').max(64),
});

interface DailyPlanToggleRow {
  id: string;
  user_id: string;
  tasks: unknown;
  completed_task_ids: unknown;
}

export async function PATCH(request: NextRequest) {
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

  const parsedBody = ToggleTaskBodySchema.safeParse(body);
  if (!parsedBody.success) {
    return NextResponse.json(
      { error: 'Parâmetros inválidos para atualizar a tarefa.' },
      { status: 400 },
    );
  }

  const { planDayId, taskId } = parsedBody.data;

  const { data: planRow, error: fetchError } = await session.supabase
    .from('daily_plans')
    .select('id, user_id, tasks, completed_task_ids')
    .eq('id', planDayId)
    .eq('user_id', session.user.id)
    .maybeSingle<DailyPlanToggleRow>();

  if (fetchError || !planRow) {
    return NextResponse.json(
      { error: 'Dia do plano não encontrado para esta conta.' },
      { status: 404 },
    );
  }

  const parsedTasks = z.array(DailyPlanTaskSchema).safeParse(planRow.tasks);
  if (
    !parsedTasks.success ||
    !parsedTasks.data.some((task) => task.id === taskId)
  ) {
    return NextResponse.json(
      { error: 'Tarefa não encontrada neste dia do plano.' },
      { status: 400 },
    );
  }

  const parsedCompleted = z
    .array(z.string())
    .safeParse(planRow.completed_task_ids);
  const currentCompleted = new Set(
    parsedCompleted.success ? parsedCompleted.data : [],
  );

  if (currentCompleted.has(taskId)) {
    currentCompleted.delete(taskId);
  } else {
    currentCompleted.add(taskId);
  }

  const nextCompletedTaskIds = Array.from(currentCompleted);

  const { error: updateError } = await session.supabase
    .from('daily_plans')
    .update({ completed_task_ids: nextCompletedTaskIds })
    .eq('id', planRow.id)
    .eq('user_id', session.user.id);

  if (updateError) {
    return NextResponse.json(
      { error: 'Não foi possível salvar o progresso da tarefa.' },
      { status: 500 },
    );
  }

  return NextResponse.json(
    {
      planDayId: planRow.id,
      completedTaskIds: nextCompletedTaskIds,
    },
    { status: 200 },
  );
}
