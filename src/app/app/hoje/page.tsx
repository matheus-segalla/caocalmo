import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ChefHat, Lock, Puzzle } from 'lucide-react';
import { z } from 'zod';
import { MobileShell } from '@/components/layout/MobileShell';
import {
  TodayPlanView,
  type DogSummary,
  type StoredPlanDay,
} from '@/features/plan';
import { PottyTrackerCard } from '@/features/tracker';
import { requireCoreAccess } from '@/lib/auth/session';
import type {
  DogAgeStage,
  DogMainIssue,
  DogSize,
} from '@/lib/schemas/dog';
import { DailyPlanTaskSchema } from '@/lib/schemas/plan';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

interface DogRow {
  id: string;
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

export default async function HojePage() {
  const { user, entitlements } = await requireCoreAccess();
  const supabase = await createSupabaseServerClient();

  const { data: dogs } = await supabase
    .from('dogs')
    .select('id, name, size, age_stage, main_issue, hours_alone')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(1);

  const dogRow = (dogs?.[0] ?? null) as DogRow | null;
  if (!dogRow) {
    redirect('/app/onboarding');
  }

  const dog: DogSummary = {
    id: dogRow.id,
    name: dogRow.name,
    size: dogRow.size,
    ageStage: dogRow.age_stage,
    mainIssue: dogRow.main_issue,
    hoursAlone: dogRow.hours_alone,
  };

  const { data: planRows } = await supabase
    .from('daily_plans')
    .select('id, dog_id, day_number, tasks, completed_task_ids, created_at')
    .eq('dog_id', dog.id)
    .eq('user_id', user.id)
    .order('day_number', { ascending: true });

  const initialDays: StoredPlanDay[] = ((planRows ?? []) as DailyPlanRow[]).map(
    (row) => {
      const parsedTasks = z.array(DailyPlanTaskSchema).safeParse(row.tasks);
      const parsedCompleted = z
        .array(z.string())
        .safeParse(row.completed_task_ids);

      return {
        id: row.id,
        dogId: row.dog_id,
        dayNumber: row.day_number,
        tasks: parsedTasks.success ? parsedTasks.data : [],
        completedTaskIds: parsedCompleted.success ? parsedCompleted.data : [],
        createdAt: row.created_at,
      };
    },
  );

  return (
    <MobileShell
      showBottomNav
      header={
        <div className="flex items-center justify-between gap-2 border-b border-border-subtle bg-surface px-4 py-2.5">
          <span className="text-base font-bold tracking-tight text-primary">
            CãoCalmo
          </span>
          <div className="flex items-center gap-1.5">
            <Link
              href="/app/brinquedos"
              className="inline-flex min-h-[44px] items-center gap-1 rounded-full border border-border-subtle bg-off-white px-3 py-1.5 text-xs font-semibold text-text-main transition-colors hover:border-primary/40 hover:text-primary"
            >
              <Puzzle className="h-3.5 w-3.5 text-primary" aria-hidden={true} />
              <span>Brinquedos</span>
              {!entitlements.hasBumpToys ? (
                <Lock className="h-3 w-3 text-text-muted" aria-hidden={true} />
              ) : null}
            </Link>
            <Link
              href="/app/chef-pet"
              className="inline-flex min-h-[44px] items-center gap-1 rounded-full border border-border-subtle bg-off-white px-3 py-1.5 text-xs font-semibold text-text-main transition-colors hover:border-primary/40 hover:text-primary"
            >
              <ChefHat className="h-3.5 w-3.5 text-primary" aria-hidden={true} />
              <span>Chef Pet</span>
              {!entitlements.hasUpsellChef ? (
                <Lock className="h-3 w-3 text-text-muted" aria-hidden={true} />
              ) : null}
            </Link>
          </div>
        </div>
      }
    >
      <div className="space-y-4">
        <TodayPlanView dog={dog} initialDays={initialDays} />
        <PottyTrackerCard dogId={dog.id} dogName={dog.name} />
      </div>
    </MobileShell>
  );
}
