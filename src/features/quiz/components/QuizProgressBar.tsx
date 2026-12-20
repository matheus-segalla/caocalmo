'use client';

import { ArrowLeft } from 'lucide-react';

export interface QuizProgressBarProps {
  currentStepIndex: number;
  totalSteps: number;
  questionNumber: number;
  totalQuestions: number;
  isEduCard: boolean;
  canGoBack: boolean;
  onBack: () => void;
}

export function QuizProgressBar({
  currentStepIndex,
  totalSteps,
  questionNumber,
  totalQuestions,
  isEduCard,
  canGoBack,
  onBack,
}: QuizProgressBarProps) {
  const progressPercent = Math.min(
    100,
    Math.max(8, Math.round(((currentStepIndex + 1) / totalSteps) * 100)),
  );

  return (
    <div className="border-b border-border-subtle bg-surface px-4 py-3">
      <div className="flex items-center justify-between gap-2">
        {canGoBack ? (
          <button
            type="button"
            onClick={onBack}
            aria-label="Voltar para a etapa anterior"
            className="inline-flex min-h-[44px] min-w-[44px] -ml-2 items-center justify-center rounded-xl text-text-muted transition-colors hover:bg-surface-muted hover:text-text-main focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden={true} />
          </button>
        ) : (
          <span className="inline-flex min-h-[44px] items-center text-base font-bold tracking-tight text-primary">
            CãoCalmo
          </span>
        )}

        <span className="text-xs font-semibold text-text-muted">
          {isEduCard
            ? 'Nota rápida'
            : `Pergunta ${questionNumber} de ${totalQuestions}`}
        </span>

        <span className="w-11 text-right text-xs font-semibold text-primary">
          {progressPercent}%
        </span>
      </div>

      <div
        className="mt-2 h-2 w-full overflow-hidden rounded-full bg-surface-muted"
        role="progressbar"
        aria-valuenow={progressPercent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Progresso do diagnóstico"
      >
        <div
          className="h-full rounded-full bg-primary transition-all duration-300 ease-out"
          style={{ width: `${progressPercent}%` }}
        />
      </div>
    </div>
  );
}
