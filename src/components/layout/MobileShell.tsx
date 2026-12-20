import type { ReactNode } from 'react';
import { BottomNav } from './BottomNav';

export interface MobileShellProps {
  children: ReactNode;
  header?: ReactNode;
  showBottomNav?: boolean;
  className?: string;
}

export function MobileShell({
  children,
  header,
  showBottomNav = false,
  className = '',
}: MobileShellProps) {
  return (
    <div className="min-h-dvh w-full bg-surface-muted">
      <div className="relative mx-auto flex min-h-dvh w-full max-w-[480px] flex-col bg-off-white text-text-main shadow-sm">
        {header ? <header className="w-full">{header}</header> : null}
        <main
          className={[
            'flex-1 px-4 py-5',
            showBottomNav ? 'pb-24' : 'pb-8',
            className,
          ]
            .filter(Boolean)
            .join(' ')}
        >
          {children}
        </main>
        {showBottomNav ? <BottomNav /> : null}
      </div>
    </div>
  );
}
