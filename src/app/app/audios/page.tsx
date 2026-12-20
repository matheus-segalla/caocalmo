import { MobileShell } from '@/components/layout/MobileShell';
import { AudioPlayerCard, VirtualClickerCard } from '@/features/audio';
import { requireCoreAccess } from '@/lib/auth/session';

export const dynamic = 'force-dynamic';

export default async function AudiosPage() {
  await requireCoreAccess();

  return (
    <MobileShell
      showBottomNav
      header={
        <div className="flex items-center justify-between border-b border-border-subtle bg-surface px-4 py-3">
          <span className="text-base font-bold tracking-tight text-primary">
            CãoCalmo
          </span>
          <span className="text-xs font-semibold text-text-muted">Áudios</span>
        </div>
      }
    >
      <div className="space-y-4">
        <AudioPlayerCard />
        <VirtualClickerCard />
      </div>
    </MobileShell>
  );
}
