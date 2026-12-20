'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  Building2,
  Check,
  Clock,
  RotateCcw,
} from 'lucide-react';
import { MobileShell } from '@/components/layout/MobileShell';
import { Badge, Button, Card } from '@/components/ui';
import {
  QUIZ_STEPS,
  TOTAL_QUIZ_QUESTIONS,
  getQuestionNumberAtStep,
  isQuizAnswersComplete,
} from '../questions';
import {
  clearQuizState,
  createInitialQuizState,
  hasQuizProgress,
  loadQuizState,
  saveQuizState,
} from '../storage';
import type { PartialQuizAnswers, QuizAnswers, QuizStorageState } from '../types';
import { QuizAnalysisScreen } from './QuizAnalysisScreen';
import { QuizProgressBar } from './QuizProgressBar';

export function QuizFlow() {
  const router = useRouter();
  const [hydrated, setHydrated] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<PartialQuizAnswers>({});
  const [dogNameInput, setDogNameInput] = useState('');
  const [nameError, setNameError] = useState<string | null>(null);
  const [resumedFromStorage, setResumedFromStorage] = useState(false);
  const [hasCompletedPreviously, setHasCompletedPreviously] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const advanceTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    const saved = loadQuizState();
    if (saved && hasQuizProgress(saved)) {
      setStepIndex(saved.currentStepIndex);
      setAnswers(saved.answers);
      setDogNameInput(saved.answers.dogName ?? '');
      setResumedFromStorage(true);
      setHasCompletedPreviously(
        Boolean(saved.completedAt) && isQuizAnswersComplete(saved.answers),
      );
    }
    setHydrated(true);

    return () => {
      if (advanceTimeoutRef.current !== null) {
        window.clearTimeout(advanceTimeoutRef.current);
      }
    };
  }, []);

  const persistProgress = useCallback(
    (
      nextStepIndex: number,
      nextAnswers: PartialQuizAnswers,
      completedAt: string | null = null,
    ) => {
      const state: QuizStorageState = {
        version: 1,
        currentStepIndex: nextStepIndex,
        answers: nextAnswers,
        completedAt,
        updatedAt: new Date().toISOString(),
      };
      saveQuizState(state);
    },
    [],
  );

  const currentStep = QUIZ_STEPS[stepIndex] ?? QUIZ_STEPS[0];
  const displayName = answers.dogName?.trim() || 'seu cão';
  const questionNumber = getQuestionNumberAtStep(stepIndex);

  const handleRestart = () => {
    if (advanceTimeoutRef.current !== null) {
      window.clearTimeout(advanceTimeoutRef.current);
    }
    clearQuizState();
    const fresh = createInitialQuizState();
    saveQuizState(fresh);
    setStepIndex(0);
    setAnswers({});
    setDogNameInput('');
    setNameError(null);
    setResumedFromStorage(false);
    setHasCompletedPreviously(false);
    setIsAnalyzing(false);
  };

  const handleBack = () => {
    if (advanceTimeoutRef.current !== null) {
      window.clearTimeout(advanceTimeoutRef.current);
    }
    if (stepIndex === 0) {
      return;
    }
    const prevIndex = stepIndex - 1;
    setStepIndex(prevIndex);
    setNameError(null);
    persistProgress(prevIndex, answers, null);
  };

  const handleTextSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleaned = dogNameInput.trim();
    if (cleaned.length === 0) {
      setNameError('Digite o nome do seu cão para personalizar o diagnóstico.');
      return;
    }
    if (cleaned.length > 60) {
      setNameError('Use um nome mais curto (até 60 caracteres).');
      return;
    }

    setNameError(null);
    const nextAnswers: PartialQuizAnswers = {
      ...answers,
      dogName: cleaned,
    };
    const nextIndex = Math.min(QUIZ_STEPS.length - 1, stepIndex + 1);
    setAnswers(nextAnswers);
    setStepIndex(nextIndex);
    setResumedFromStorage(false);
    persistProgress(nextIndex, nextAnswers, null);
  };

  const handleSingleChoice = <K extends Exclude<keyof QuizAnswers, 'dogName'>>(
    key: K,
    value: QuizAnswers[K],
  ) => {
    if (advanceTimeoutRef.current !== null) {
      window.clearTimeout(advanceTimeoutRef.current);
    }

    const nextAnswers: PartialQuizAnswers = {
      ...answers,
      [key]: value,
    };
    setAnswers(nextAnswers);
    setResumedFromStorage(false);

    const isLastStep = stepIndex >= QUIZ_STEPS.length - 1;

    if (isLastStep) {
      const completedAt = new Date().toISOString();
      persistProgress(stepIndex, nextAnswers, completedAt);
      advanceTimeoutRef.current = window.setTimeout(() => {
        setIsAnalyzing(true);
      }, 180);
      return;
    }

    const nextIndex = stepIndex + 1;
    persistProgress(nextIndex, nextAnswers, null);
    advanceTimeoutRef.current = window.setTimeout(() => {
      setStepIndex(nextIndex);
    }, 180);
  };

  const handleContinueEduCard = () => {
    const nextIndex = Math.min(QUIZ_STEPS.length - 1, stepIndex + 1);
    setStepIndex(nextIndex);
    setResumedFromStorage(false);
    persistProgress(nextIndex, answers, null);
  };

  const handleAnalysisComplete = useCallback(() => {
    router.push('/quiz/resultado');
  }, [router]);

  if (!hydrated) {
    return (
      <MobileShell>
        <div className="space-y-4 pt-6">
          <div className="h-6 w-2/3 animate-pulse rounded-lg bg-surface-muted" />
          <div className="h-4 w-full animate-pulse rounded-lg bg-surface-muted" />
          <div className="h-14 w-full animate-pulse rounded-2xl bg-surface-muted" />
          <div className="h-14 w-full animate-pulse rounded-2xl bg-surface-muted" />
        </div>
      </MobileShell>
    );
  }

  if (isAnalyzing) {
    return (
      <MobileShell
        header={
          <div className="flex items-center justify-between border-b border-border-subtle bg-surface px-4 py-3">
            <span className="text-base font-bold tracking-tight text-primary">
              CãoCalmo
            </span>
            <Badge variant="primary">Diagnóstico</Badge>
          </div>
        }
      >
        <QuizAnalysisScreen
          dogName={displayName}
          onComplete={handleAnalysisComplete}
        />
      </MobileShell>
    );
  }

  return (
    <MobileShell
      header={
        <QuizProgressBar
          currentStepIndex={stepIndex}
          totalSteps={QUIZ_STEPS.length}
          questionNumber={questionNumber}
          totalQuestions={TOTAL_QUIZ_QUESTIONS}
          isEduCard={currentStep.kind === 'edu_card'}
          canGoBack={stepIndex > 0}
          onBack={handleBack}
        />
      }
    >
      <div className="space-y-5">
        {resumedFromStorage ? (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border-subtle bg-surface px-3.5 py-2.5 text-xs">
            <span className="text-text-muted">
              Retomando de onde você parou.
            </span>
            <div className="flex items-center gap-3">
              {hasCompletedPreviously ? (
                <button
                  type="button"
                  onClick={() => router.push('/quiz/resultado')}
                  className="min-h-[32px] font-semibold text-primary underline underline-offset-2"
                >
                  Ver resultado
                </button>
              ) : null}
              <button
                type="button"
                onClick={handleRestart}
                className="inline-flex min-h-[32px] items-center gap-1 font-semibold text-text-muted hover:text-text-main"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden={true} />
                Recomeçar
              </button>
            </div>
          </div>
        ) : null}

        {currentStep.kind === 'text' ? (
          <form onSubmit={handleTextSubmit} className="space-y-5 pt-2" noValidate>
            <div className="space-y-2">
              <Badge variant="primary">Diagnóstico gratuito • 2 min</Badge>
              <h1 className="text-2xl font-bold leading-tight text-text-main">
                {currentStep.question}
              </h1>
              <p className="text-sm leading-relaxed text-text-muted">
                {currentStep.subtitle}
              </p>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="dog-name-input"
                className="block text-xs font-semibold uppercase tracking-wide text-text-muted"
              >
                Nome do cão
              </label>
              <input
                id="dog-name-input"
                name="dogName"
                type="text"
                autoComplete="off"
                autoFocus
                maxLength={60}
                value={dogNameInput}
                onChange={(event) => {
                  setDogNameInput(event.target.value);
                  if (nameError) {
                    setNameError(null);
                  }
                }}
                placeholder={currentStep.placeholder}
                className="min-h-[52px] w-full rounded-xl border border-border-subtle bg-surface px-4 text-base text-text-main placeholder:text-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
              {nameError ? (
                <p role="alert" className="text-xs font-medium text-danger">
                  {nameError}
                </p>
              ) : (
                <p className="text-xs text-text-muted">
                  {currentStep.helperText}
                </p>
              )}
            </div>

            <Button type="submit" fullWidth className="min-h-[48px] text-base">
              Continuar
              <ArrowRight className="h-4 w-4" aria-hidden={true} />
            </Button>
          </form>
        ) : null}

        {currentStep.kind === 'single' ? (
          <section className="space-y-4 pt-1">
            <div className="space-y-1.5">
              <h1 className="text-xl font-bold leading-snug text-text-main">
                {currentStep.question(displayName)}
              </h1>
              {currentStep.subtitle ? (
                <p className="text-sm leading-relaxed text-text-muted">
                  {currentStep.subtitle(displayName)}
                </p>
              ) : null}
            </div>

            <div className="space-y-2.5" role="radiogroup" aria-label={currentStep.question(displayName)}>
              {currentStep.options.map((option) => {
                const selectedValue = answers[currentStep.id];
                const isSelected = selectedValue === option.value;

                return (
                  <button
                    key={String(option.value)}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() =>
                      handleSingleChoice(
                        currentStep.id,
                        option.value as never,
                      )
                    }
                    className={[
                      'flex min-h-[56px] w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-left transition-colors',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-off-white',
                      isSelected
                        ? 'border-primary bg-primary-soft'
                        : 'border-border-subtle bg-surface hover:border-primary/50 hover:bg-primary-soft/40',
                    ].join(' ')}
                  >
                    <div className="space-y-0.5">
                      <span className="block text-sm font-semibold text-text-main">
                        {option.label}
                      </span>
                      {option.hint ? (
                        <span className="block text-xs leading-relaxed text-text-muted">
                          {option.hint}
                        </span>
                      ) : null}
                    </div>

                    <span
                      className={[
                        'flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors',
                        isSelected
                          ? 'border-primary bg-primary text-surface'
                          : 'border-border-subtle bg-off-white',
                      ].join(' ')}
                      aria-hidden={true}
                    >
                      {isSelected ? <Check className="h-3.5 w-3.5" /> : null}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        ) : null}

        {currentStep.kind === 'edu_card' ? (
          <section className="space-y-5 pt-2">
            <Card className="space-y-4 border-primary/25 p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                  {currentStep.icon === 'building' ? (
                    <Building2 className="h-5 w-5" aria-hidden={true} />
                  ) : (
                    <Clock className="h-5 w-5" aria-hidden={true} />
                  )}
                </div>
                <Badge variant="primary">{currentStep.badge}</Badge>
              </div>

              <div className="space-y-2.5">
                <h1 className="text-xl font-bold leading-snug text-text-main">
                  {currentStep.title(displayName)}
                </h1>
                <p className="text-sm leading-relaxed text-text-muted">
                  {currentStep.body(displayName)}
                </p>
              </div>

              <div className="rounded-xl bg-primary-soft px-3.5 py-3 text-xs font-medium leading-relaxed text-primary">
                {currentStep.takeaway(displayName)}
              </div>
            </Card>

            <Button
              type="button"
              fullWidth
              onClick={handleContinueEduCard}
              className="min-h-[48px] text-base"
            >
              Entendi, continuar
              <ArrowRight className="h-4 w-4" aria-hidden={true} />
            </Button>
          </section>
        ) : null}
      </div>
    </MobileShell>
  );
}
