import { redirect } from 'next/navigation';
import { MobileShell } from '@/components/layout/MobileShell';
import {
  DEFAULT_EXIT_TARGET_SECONDS,
  ExitTimerView,
  type ExitTimerSessionItem,
} from '@/features/timer';
import { requireCoreAccess } from '@/lib/auth/session';
import type { ExitReaction } from '@/lib/rules/exitTimer';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

interface DogRow {
  id: string;
  name: string;
}

interface ExitTimerSessionRow {
  id: string;
  dog_id: string;
  target_seconds: number;
  actual_seconds: number;
  reaction: ExitReaction;
  next_recommended_seconds: number;
  created_at: string;
}

export default async function TimerPage() {
  const { user } = await requireCoreAccess();
  const supabase = await createSupabaseServerClient();

  const { data: dogs } = await supabase
    .from('dogs')
    .select('id, name')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(1);

  const dogRow = (dogs?.[0] ?? null) as DogRow | null;
  if (!dogRow) {
    redirect('/app/onboarding');
  }

  const { data: sessionRows } = await supabase
    .from('exit_timer_sessions')
    .select(
      'id, dog_id, target_seconds, actual_seconds, reaction, next_recommended_seconds, created_at',
    )
    .eq('dog_id', dogRow.id)
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(7);

  const initialSessions: ExitTimerSessionItem[] = (
    (sessionRows ?? []) as ExitTimerSessionRow[]
  ).map((row) => ({
    id: row.id,
    dogId: row.dog_id,
    targetSeconds: row.target_seconds,
    actualSeconds: row.actual_seconds,
    reaction: row.reaction,
    nextRecommendedSeconds: row.next_recommended_seconds,
    createdAt: row.created_at,
  }));

  const initialTargetSeconds =
    initialSessions[0]?.nextRecommendedSeconds ?? DEFAULT_EXIT_TARGET_SECONDS;

  return (
    <MobileShell
      showBottomNav
      header={
        <div className="flex items-center justify-between border-b border-border-subtle bg-surface px-4 py-3">
          <span className="text-base font-bold tracking-tight text-primary">
            CãoCalmo
          </span>
          <span className="text-xs font-semibold text-text-muted">Timer</span>
        </div>
      }
    >
      <ExitTimerView
        dogId={dogRow.id}
        dogName={dogRow.name}
        initialTargetSeconds={initialTargetSeconds}
        initialSessions={initialSessions}
      />
    </MobileShell>
  );
}
