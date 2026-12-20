import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { MobileShell } from '@/components/layout/MobileShell';
import { ToysGuideView } from '@/features/toys';
import { requireCoreAccess } from '@/lib/auth/session';

export const dynamic = 'force-dynamic';

export default async function BrinquedosPage() {
  const { entitlements } = await requireCoreAccess();
  const checkoutBumpUrl =
    process.env.NEXT_PUBLIC_CHECKOUT_BUMP_URL?.trim() || null;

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
            Brinquedos
          </span>
        </div>
      }
    >
      <ToysGuideView
        hasBumpToys={entitlements.hasBumpToys}
        checkoutBumpUrl={checkoutBumpUrl}
      />
    </MobileShell>
  );
}
