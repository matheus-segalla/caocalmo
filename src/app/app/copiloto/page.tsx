import { redirect } from 'next/navigation';
import { MobileShell } from '@/components/layout/MobileShell';
import { CopilotView } from '@/features/copilot';
import { checkDailyAiRateLimit } from '@/lib/ai/client';
import { requireCoreAccess } from '@/lib/auth/session';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

interface DogRow {
  id: string;
  name: string;
}

export default async function CopilotoPage() {
  const { user, entitlements } = await requireCoreAccess();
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

  const dailyLimit = entitlements.hasUpsellChef ? 20 : 5;
  const rateLimit = await checkDailyAiRateLimit({
    userId: user.id,
    feature: 'copilot',
    maxPerDay: dailyLimit,
  });

  return (
    <MobileShell
      showBottomNav
      header={
        <div className="flex items-center justify-between border-b border-border-subtle bg-surface px-4 py-3">
          <span className="text-base font-bold tracking-tight text-primary">
            CãoCalmo
          </span>
          <span className="text-xs font-semibold text-text-muted">
            Copiloto
          </span>
        </div>
      }
    >
      <CopilotView
        dogId={dogRow.id}
        dogName={dogRow.name}
        hasUpsellChef={entitlements.hasUpsellChef}
        initialQuota={{
          usedToday: rateLimit.usedToday,
          limit: rateLimit.limit,
          remaining: rateLimit.remaining,
        }}
      />
    </MobileShell>
  );
}
