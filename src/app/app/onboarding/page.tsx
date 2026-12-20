import { redirect } from 'next/navigation';
import { MobileShell } from '@/components/layout/MobileShell';
import { OnboardingFlow } from '@/features/onboarding';
import { requireCoreAccess } from '@/lib/auth/session';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function OnboardingPage() {
  const { user } = await requireCoreAccess();
  const supabase = await createSupabaseServerClient();

  const { data: existingDogs } = await supabase
    .from('dogs')
    .select('id')
    .eq('user_id', user.id)
    .limit(1);

  if (existingDogs && existingDogs.length > 0) {
    redirect('/app/hoje');
  }

  return (
    <MobileShell
      header={
        <div className="flex items-center justify-between border-b border-border-subtle bg-surface px-4 py-3">
          <span className="text-base font-bold tracking-tight text-primary">
            CãoCalmo
          </span>
          <span className="text-xs font-medium text-text-muted">
            Configuração rápida
          </span>
        </div>
      }
    >
      <OnboardingFlow />
    </MobileShell>
  );
}
