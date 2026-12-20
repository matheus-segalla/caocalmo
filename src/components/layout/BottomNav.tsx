'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CalendarCheck2, Sparkles, Timer, Volume2 } from 'lucide-react';
import type { ComponentType } from 'react';

interface NavItem {
  label: string;
  href: string;
  icon: ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
  matchExact?: boolean;
}

const NAV_ITEMS: readonly NavItem[] = [
  { label: 'Hoje', href: '/app/hoje', icon: CalendarCheck2 },
  { label: 'Timer', href: '/app/timer', icon: Timer },
  { label: 'Áudios', href: '/app/audios', icon: Volume2 },
  { label: 'Copiloto', href: '/app/copiloto', icon: Sparkles },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navegação principal"
      className="fixed inset-x-0 bottom-0 z-20 mx-auto w-full max-w-[480px] border-t border-border-subtle bg-surface"
    >
      <ul className="grid grid-cols-4">
        {NAV_ITEMS.map(({ label, href, icon: Icon, matchExact }) => {
          const isActive = matchExact
            ? pathname === href
            : pathname === href || pathname.startsWith(`${href}/`);

          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={isActive ? 'page' : undefined}
                className={[
                  'flex min-h-[56px] min-w-[44px] flex-col items-center justify-center gap-1 px-2 py-2 text-xs transition-colors',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary',
                  isActive
                    ? 'font-semibold text-primary'
                    : 'font-medium text-text-muted hover:text-text-main',
                ].join(' ')}
              >
                <Icon className="h-5 w-5" aria-hidden={true} />
                <span>{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
