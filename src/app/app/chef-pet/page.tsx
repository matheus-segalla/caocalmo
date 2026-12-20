import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { MobileShell } from '@/components/layout/MobileShell';
import { ChefPetView } from '@/features/chef-pet';
import { requireCoreAccess } from '@/lib/auth/session';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

interface DogNameRow {
  name: string;
}

export default async function ChefPetPage() {
  const { user, entitlements } = await requireCoreAccess();
  const supabase = await createSupabaseServerClient();

  const { data: dogs } = await supabase
    .from('dogs')
    .select('name')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(1);

  const dogName = ((dogs?.[0] ?? null) as DogNameRow | null)?.name;
  const checkoutUpsellUrl =
    process.env.NEXT_PUBLIC_CHECKOUT_UPSELL_URL?.trim() || null;

  return (
    <MobileShell
      showBottomNav
      header={
        <div className="flex items-center justify-between border-b border-border-subtle bg-surface px-4 py-3">
          <Link
            href="/app/hoje"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden={true} />
            Hoje
          </Link>
          <span className="text-xs font-semibold text-text-muted">
            Chef Pet
          </span>
        </div>
      }
    >
      <ChefPetView
        hasUpsellChef={entitlements.hasUpsellChef}
        dogName={dogName}
        checkoutUpsellUrl={checkoutUpsellUrl}
      />
    </MobileShell>
  );
}
