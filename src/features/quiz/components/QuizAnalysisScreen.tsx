'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, Loader2, Sparkles } from 'lucide-react';
import { Card } from '@/components/ui';

export interface QuizAnalysisScreenProps {
  dogName: string;
  onComplete: () => void;
  durationMs?: number;
}

const ANALYSIS_STEPS = [
  (name: string) => `Mapeando a rotina de apartamento de ${name}`,
  (name: string) => `Calculando nível de estresse e gatilhos de ${name}`,
  (name: string) => `Estruturando o plano de 7 dias de ${name}`,
] as const;

export function QuizAnalysisScreen({
  dogName,
  onComplete,
  durationMs = 4800,
}: QuizAnalysisScreenProps) {
  const [progress, setProgress] = useState(6);

  useEffect(() => {
    const startTime = Date.now();
    const intervalId = window.setInterval(() => {
      const elapsed = Date.now() - startTime;
      const ratio = Math.min(1, elapsed / durationMs);
      setProgress(Math.max(6, Math.round(ratio * 100)));
    }, 80);

    const timeoutId = window.setTimeout(() => {
      setProgress(100);
      onComplete();
    }, durationMs);

    return () => {
      window.clearInterval(intervalId);
      window.clearTimeout(timeoutId);
    };
  }, [durationMs, onComplete]);

  const activeStageIndex = progress < 34 ? 0 : progress < 72 ? 1 : 2;

  return (
    <section
      className="flex min-h-[72dvh] flex-col items-center justify-center space-y-6 py-4"
      aria-live="polite"
    >
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-soft text-primary">
        <Sparkles className="h-8 w-8 animate-pulse" aria-hidden={true} />
      </div>

      <div className="space-y-2 text-center">
        <h1 className="text-2xl font-bold leading-tight text-text-main">
          Analisando o perfil de {dogName}
        </h1>
        <p className="text-sm leading-relaxed text-text-muted">
          Cruzando rotina, gatilhos do apartamento e disponibilidade diária para
          montar o diagnóstico.
        </p>
      </div>

      <div className="w-full space-y-2">
        <div className="flex items-center justify-between text-xs font-semibold">
          <span className="text-text-muted">Montando protocolo</span>
          <span className="text-primary">{progress}%</span>
        </div>
        <div
          className="h-2.5 w-full overflow-hidden rounded-full bg-surface-muted"
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full rounded-full bg-primary transition-all duration-150 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <Card className="w-full space-y-3">
        {ANALYSIS_STEPS.map((getLabel, index) => {
          const isDone = index < activeStageIndex || progress >= 98;
          const isCurrent = index === activeStageIndex && !isDone;

          return (
            <div key={index} className="flex items-center gap-3">
              {isDone ? (
                <CheckCircle2
                  className="h-5 w-5 shrink-0 text-primary"
                  aria-hidden={true}
                />
              ) : isCurrent ? (
                <Loader2
                  className="h-5 w-5 shrink-0 animate-spin text-accent"
                  aria-hidden={true}
                />
              ) : (
                <span
                  className="h-5 w-5 shrink-0 rounded-full border-2 border-border-subtle"
                  aria-hidden={true}
                />
              )}
              <span
                className={
                  isDone || isCurrent
                    ? 'text-sm font-medium text-text-main'
                    : 'text-sm text-text-muted'
                }
              >
                {getLabel(dogName)}
              </span>
            </div>
          );
        })}
      </Card>
    </section>
  );
}
