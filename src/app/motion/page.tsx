import { Suspense } from 'react';
import type { Metadata } from 'next';
import { LivingCardShowcase } from '@/features/motion/LivingCardShowcase';

export const metadata: Metadata = {
  title: 'CãoCalmo · Card Vivo',
  description:
    'Demonstração interativa em 5 etapas do fluxo de treino calmo do CãoCalmo com pet animado.',
};

function ShowcaseFallback() {
  return (
    <main className="flex min-h-dvh w-full items-center justify-center bg-off-white px-4 py-8">
      <div className="h-[360px] w-full max-w-[390px] rounded-[32px] border border-border-subtle bg-surface p-6" />
    </main>
  );
}

export default function MotionShowcasePage() {
  return (
    <Suspense fallback={<ShowcaseFallback />}>
      <LivingCardShowcase />
    </Suspense>
  );
}
