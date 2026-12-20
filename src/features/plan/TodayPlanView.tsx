'use client';

import { useState } from 'react';
import { Check, Clock, Flame } from 'lucide-react';
import { Badge, Button, Card } from '@/components/ui';
import {
  calculateDayProgress,
  calculatePlanStreak,
  getInitialSelectedDay,
  isDayCompleted,
  MAIN_ISSUE_LABELS,
  type DogSummary,
  type StoredPlanDay,
} from './types';

interface TodayPlanViewProps {
  dog: DogSummary;
  initialDays: StoredPlanDay[];
}

export function TodayPlanView({ dog, initialDays }: TodayPlanViewProps) {
  const [days, setDays] = useState<StoredPlanDay[]>(initialDays);
  const [selectedDayNumber, setSelectedDayNumber] = useState<number>(() =>
    getInitialSelectedDay(initialDays),
  );
  const [pendingTaskKey, setPendingTaskKey] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const selectedDay =
    days.find((day) => day.dayNumber === selectedDayNumber) ?? days[0] ?? null;

  const streak = calculatePlanStreak(days);
  const progress = selectedDay
    ? calculateDayProgress(selectedDay)
    : { completed: 0, total: 0, percent: 0 };

  async function handleGeneratePlan() {
    setErrorMessage(null);
    setIsGenerating(true);

    try {
      const response = await fetch('/api/plan/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dogId: dog.id }),
      });

      const payload = (await response.json()) as {
        days?: StoredPlanDay[];
        error?: string;
      };

      if (!response.ok || !payload.days) {
        setErrorMessage(
          payload.error ?? 'Não foi possível gerar o plano agora.',
        );
        return;
      }

      setDays(payload.days);
      setSelectedDayNumber(getInitialSelectedDay(payload.days));
    } catch {
      setErrorMessage('Erro de conexão ao gerar o plano.');
    } finally {
      setIsGenerating(false);
    }
  }

  async function handleToggleTask(planDayId: string, taskId: string) {
    const key = `${planDayId}:${taskId}`;
    if (pendingTaskKey === key) {
      return;
    }

    setErrorMessage(null);
    setPendingTaskKey(key);

    const previousDays = days;

    // Atualização otimista
    setDays((currentDays) =>
      currentDays.map((day) => {
        if (day.id !== planDayId) {
          return day;
        }
        const exists = day.completedTaskIds.includes(taskId);
        const nextCompleted = exists
          ? day.completedTaskIds.filter((id) => id !== taskId)
          : [...day.completedTaskIds, taskId];
        return {
          ...day,
          completedTaskIds: nextCompleted,
        };
      }),
    );

    try {
      const response = await fetch('/api/plan/toggle-task', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planDayId, taskId }),
      });

      const payload = (await response.json()) as {
        completedTaskIds?: string[];
        error?: string;
      };

      if (!response.ok || !payload.completedTaskIds) {
        setDays(previousDays);
        setErrorMessage(
          payload.error ?? 'Não foi possível salvar a alteração.',
        );
        return;
      }

      const confirmedIds = payload.completedTaskIds;
      setDays((currentDays) =>
        currentDays.map((day) =>
          day.id === planDayId
            ? { ...day, completedTaskIds: confirmedIds }
            : day,
        ),
      );
    } catch {
      setDays(previousDays);
      setErrorMessage('Erro de conexão ao salvar o progresso.');
    } finally {
      setPendingTaskKey(null);
    }
  }

  return (
    <div className="space-y-5">
      {/* Cabeçalho do cão + Streak */}
      <Card className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <Badge variant="primary">{MAIN_ISSUE_LABELS[dog.mainIssue]}</Badge>
            <h1 className="text-xl font-bold leading-tight text-text-main">
              Plano de {dog.name}
            </h1>
            <p className="text-xs text-text-muted">
              Rotina de 7 dias • tarefas curtas de reforço positivo
            </p>
          </div>

          <div
            className="flex shrink-0 flex-col items-center justify-center rounded-xl bg-warning-soft px-3 py-2 text-center"
            aria-label={`Sequência de ${streak} ${streak === 1 ? 'dia' : 'dias'}`}
          >
            <div className="flex items-center gap-1 text-warning">
              <Flame className="h-4 w-4" aria-hidden={true} />
              <span className="text-base font-bold leading-none">{streak}</span>
            </div>
            <span className="mt-0.5 text-[11px] font-semibold text-warning">
              {streak === 1 ? 'dia seguido' : 'dias seguidos'}
            </span>
          </div>
        </div>

        {/* Seletor de dias (1 a 7) */}
        {days.length > 0 ? (
          <div className="space-y-3">
            <div
              className="grid grid-cols-7 gap-1.5"
              role="tablist"
              aria-label="Dias do plano de 7 dias"
            >
              {days.map((day) => {
                const active = day.dayNumber === selectedDay?.dayNumber;
                const completed = isDayCompleted(day);

                return (
                  <button
                    key={day.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedDayNumber(day.dayNumber)}
                    className={[
                      'flex min-h-[48px] flex-col items-center justify-center rounded-xl border text-xs font-semibold transition-colors',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
                      active
                        ? 'border-primary bg-primary text-surface'
                        : completed
                          ? 'border-primary/30 bg-primary-soft text-primary'
                          : 'border-border-subtle bg-off-white text-text-muted hover:text-text-main',
                    ].join(' ')}
                  >
                    <span className="text-[10px] font-medium opacity-80">
                      Dia
                    </span>
                    <span className="text-sm font-bold">{day.dayNumber}</span>
                  </button>
                );
              })}
            </div>

            {/* Barra de progresso diário */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-text-main">
                  Progresso do Dia {selectedDay?.dayNumber}
                </span>
                <span className="font-semibold text-primary">
                  {progress.completed} de {progress.total} concluídas
                </span>
              </div>
              <div
                className="h-2.5 w-full overflow-hidden rounded-full bg-surface-muted"
                role="progressbar"
                aria-valuenow={progress.percent}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className="h-full rounded-full bg-primary transition-all duration-300"
                  style={{ width: `${progress.percent}%` }}
                />
              </div>
            </div>
          </div>
        ) : null}
      </Card>

      {errorMessage ? (
        <div
          role="alert"
          className="rounded-xl border border-danger/30 bg-danger-soft px-3.5 py-2.5 text-xs font-medium text-danger"
        >
          {errorMessage}
        </div>
      ) : null}

      {/* Lista de tarefas do dia selecionado */}
      {selectedDay ? (
        <section className="space-y-3" aria-label="Tarefas do dia">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-text-main">
              Tarefas do Dia {selectedDay.dayNumber}
            </h2>
            {isDayCompleted(selectedDay) ? (
              <Badge variant="primary">Dia concluído</Badge>
            ) : null}
          </div>

          <div className="space-y-2.5">
            {selectedDay.tasks.map((task) => {
              const checked = selectedDay.completedTaskIds.includes(task.id);
              const isSaving =
                pendingTaskKey === `${selectedDay.id}:${task.id}`;

              return (
                <button
                  key={task.id}
                  type="button"
                  role="checkbox"
                  aria-checked={checked}
                  disabled={isSaving}
                  onClick={() => handleToggleTask(selectedDay.id, task.id)}
                  className={[
                    'flex min-h-[68px] w-full items-start gap-3 rounded-2xl border p-3.5 text-left transition-colors',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
                    checked
                      ? 'border-primary/30 bg-primary-soft/50'
                      : 'border-border-subtle bg-surface hover:bg-off-white',
                  ].join(' ')}
                >
                  <span
                    className={[
                      'mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-colors',
                      checked
                        ? 'border-primary bg-primary text-surface'
                        : 'border-border-subtle bg-off-white text-transparent',
                    ].join(' ')}
                    aria-hidden={true}
                  >
                    <Check className="h-5 w-5" />
                  </span>

                  <span className="flex-1 space-y-1">
                    <span className="flex items-center justify-between gap-2">
                      <span
                        className={[
                          'text-sm font-semibold leading-snug',
                          checked
                            ? 'text-text-muted line-through'
                            : 'text-text-main',
                        ].join(' ')}
                      >
                        {task.title}
                      </span>
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-surface-muted px-2 py-0.5 text-[11px] font-medium text-text-muted">
                        <Clock className="h-3 w-3" aria-hidden={true} />
                        {task.durationMinutes} min
                      </span>
                    </span>
                    <span className="block text-xs leading-relaxed text-text-muted">
                      {task.description}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      ) : (
        <Card className="space-y-3 text-center">
          <h2 className="text-base font-bold text-text-main">
            Seu plano de 7 dias ainda não foi gerado
          </h2>
          <p className="text-xs text-text-muted">
            Toque abaixo para criar agora as tarefas personalizadas de{' '}
            {dog.name}.
          </p>
          <Button
            fullWidth
            onClick={handleGeneratePlan}
            disabled={isGenerating}
          >
            {isGenerating ? 'Gerando plano...' : 'Gerar plano de 7 dias'}
          </Button>
        </Card>
      )}
    </div>
  );
}
