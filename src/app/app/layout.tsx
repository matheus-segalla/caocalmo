import type { ReactNode } from 'react';
import { requireCoreAccess } from '@/lib/auth/session';

export const dynamic = 'force-dynamic';

export default async function ProtectedAppLayout({
  children,
}: {
  children: ReactNode;
}) {
  await requireCoreAccess();
  return <>{children}</>;
}
