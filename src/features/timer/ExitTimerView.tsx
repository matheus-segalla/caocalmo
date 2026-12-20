'use client';

import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Flag,
  History,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import { Badge, Button, Card } from '@/components/ui';
import type { ExitReaction } from '@/lib/rules/exitTimer';
import {
  EXIT_REACTION_LABELS,
  formatClock,
  formatDurationLabel,
  type ExitTimerSessionItem,
} from './types';

interface ExitTimerViewProps {
  dogId: string;
  dogName: string;
  initialTargetSeconds: number;
  initialSessions: ExitTimerSessionItem[];
}

type TimerPhase = 'idle' | 'running' | 'paused' | 'awaiting_reaction';

function formatSessionDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';

  const dayMonth = date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
  });
  const time = date.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });
  return `${dayMonth} às ${time}`;
}

function getReactionBadgeVariant(
  reaction: ExitReaction,
): 'primary' | 'warning' | 'danger' {
  switch (reaction) {
    case 'calm':
      return 'primary';
    case 'restless':
      return 'warning';
    case 'barked':
      return 'danger';
  }
}

export function ExitTimerView({
  dogId,
  dogName,
  initialTargetSeconds,
  initialSessions,
}: ExitTimerViewProps) {
  const [targetSeconds, setTargetSeconds] = useState(initialTargetSeconds);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [phase, setPhase] = useState<TimerPhase>('idle');
  const [sessions, setSessions] =
    useState<ExitTimerSessionItem[]>(initialSessions);
  const [lastSavedNextTarget, setLastSavedNextTarget] = useState<number | null>(
    null,
  );
  const [submittingReaction, setSubmittingReaction] =
    useState<ExitReaction | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const accumulatedMsRef = useRef(0);
  const startedAtMsRef = useRef<number | null>(null);

  useEffect(() => {
    if (phase !== 'running') return;

    const intervalId = window.setInterval(() => {
      if (startedAtMsRef.current === null) return;
      const totalMs =
        accumulatedMsRef.current + (Date.now() - startedAtMsRef.current);
      setElapsedSeconds(Math.floor(totalMs / 1000));
    }, 250);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [phase]);

  function syncElapsedNow(): number {
    if (startedAtMsRef.current !== null) {
      accumulatedMsRef.current += Date.now() - startedAtMsRef.current;
      startedAtMsRef.current = null;
    }
    const seconds = Math.floor(accumulatedMsRef.current / 1000);
    setElapsedSeconds(seconds);
    return seconds;
  }

  function handleStart() {
    setErrorMessage(null);
    setLastSavedNextTarget(null);
    startedAtMsRef.current = Date.now();
    setPhase('running');
  }

  function handlePause() {
    syncElapsedNow();
    setPhase('paused');
  }

  function handleFinishTraining() {
    syncElapsedNow();
    setPhase('awaiting_reaction');
  }

  function handleReset() {
    accumulatedMsRef.current = 0;
    startedAtMsRef.current = null;
    setElapsedSeconds(0);
    setPhase('idle');
    setErrorMessage(null);
  }

  async function handleSelectReaction(reaction: ExitReaction) {
    setErrorMessage(null);
    setSubmittingReaction(reaction);

    try {
      const response = await fetch('/api/timer/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dogId,
          targetSeconds,
          actualSeconds: elapsedSeconds,
          reaction,
        }),
      });

      const payload = (await response.json()) as {
        session?: ExitTimerSessionItem;
        nextRecommendedSeconds?: number;
        error?: string;
      };

      if (
        !response.ok ||
        !payload.session ||
        typeof payload.nextRecommendedSeconds !== 'number'
      ) {
        setErrorMessage(
          payload.error ?? 'Não foi possível salvar o treino agora.',
        );
        return;
      }

      const savedSession = payload.session;
      const nextTarget = payload.nextRecommendedSeconds;

      setSessions((prev) => [savedSession, ...prev].slice(0, 7));
      setTargetSeconds(nextTarget);
      setLastSavedNextTarget(nextTarget);
      accumulatedMsRef.current = 0;
      startedAtMsRef.current = null;
      setElapsedSeconds(0);
      setPhase('idle');
    } catch {
      setErrorMessage('Falha de conexão ao salvar o treino.');
    } finally {
      setSubmittingReaction(null);
    }
  }

  const progressPercent = Math.min(
    100,
    Math.round((elapsedSeconds / Math.max(1, targetSeconds)) * 100),
  );
  const reachedTarget = elapsedSeconds >= targetSeconds;

  return (
    <div className="space-y-4">
      <Card className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <h1 className="text-lg font-bold text-text-main">
              Timer de Saída Gradual
            </h1>
            <p className="text-xs text-text-muted">
              Treine saídas curtas e previsíveis com {dogName}, avançando só no
              ritmo que ele tolera.
            </p>
          </div>
          <Badge variant="primary">
            Meta: {formatDurationLabel(targetSeconds)}
          </Badge>
        </div>

        {/* Cronômetro visual grande */}
        <div className="rounded-2xl border border-border-subtle bg-off-white px-4 py-6 text-center space-y-3">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-text-muted">
            <Clock className="h-3.5 w-3.5 text-primary" aria-hidden={true} />
            <span>Tempo decorrido</span>
          </div>

          <p
            aria-live="polite"
            className="font-mono text-5xl font-bold tracking-tight text-text-main tabular-nums"
          >
            {formatClock(elapsedSeconds)}
          </p>

          <div className="space-y-1.5 pt-1">
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-muted">
              <div
                className={[
                  'h-full rounded-full transition-all duration-300',
                  reachedTarget ? 'bg-primary' : 'bg-accent',
                ].join(' ')}
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-xs text-text-muted">
              <span>Meta atual: {formatDurationLabel(targetSeconds)}</span>
              <span>
                {reachedTarget
                  ? 'Meta atingida — pode voltar tranquilo'
                  : `${progressPercent}% da meta`}
              </span>
            </div>
          </div>
        </div>

        {/* Controles do cronômetro */}
        {phase !== 'awaiting_reaction' ? (
          <div className="space-y-2.5">
            <div className="grid grid-cols-2 gap-2.5">
              {phase === 'running' ? (
                <Button
                  variant="secondary"
                  fullWidth
                  onClick={handlePause}
                  className="min-h-[52px]"
                >
                  <Pause className="h-4 w-4" aria-hidden={true} />
                  <span>Pausar</span>
                </Button>
              ) : (
                <Button
                  variant="primary"
                  fullWidth
                  onClick={handleStart}
                  className="min-h-[52px]"
                >
                  <Play className="h-4 w-4" aria-hidden={true} />
                  <span>{phase === 'paused' ? 'Retomar' : 'Iniciar'}</span>
                </Button>
              )}

              <Button
                variant={phase === 'idle' ? 'secondary' : 'primary'}
                fullWidth
                onClick={handleFinishTraining}
                disabled={phase === 'idle' && elapsedSeconds === 0}
                className="min-h-[52px]"
              >
                <Flag className="h-4 w-4" aria-hidden={true} />
                <span>Concluir treino</span>
              </Button>
            </div>

            {phase === 'paused' ? (
              <Button variant="ghost" fullWidth onClick={handleReset}>
                <RotateCcw className="h-4 w-4" aria-hidden={true} />
                <span>Zerar cronômetro</span>
              </Button>
            ) : null}
          </div>
        ) : (
          <div className="space-y-3 rounded-2xl border border-primary/30 bg-primary-soft/50 p-3.5">
            <div className="space-y-0.5">
              <h2 className="text-sm font-bold text-text-main">
                Como {dogName} reagiu durante {formatDurationLabel(elapsedSeconds)}?
              </h2>
              <p className="text-xs text-text-muted">
                Escolha a reação real para calcular a próxima meta automaticamente.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-2">
              <button
                type="button"
                disabled={submittingReaction !== null}
                onClick={() => void handleSelectReaction('calm')}
                className="flex min-h-[48px] items-center justify-between rounded-xl bg-primary px-4 py-3 text-left text-sm font-semibold text-surface transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50"
              >
                <span>{EXIT_REACTION_LABELS.calm}</span>
                <span className="text-xs font-medium opacity-90">
                  {submittingReaction === 'calm' ? 'Salvando...' : 'Avançar meta'}
                </span>
              </button>

              <button
                type="button"
                disabled={submittingReaction !== null}
                onClick={() => void handleSelectReaction('restless')}
                className="flex min-h-[48px] items-center justify-between rounded-xl border border-warning/40 bg-warning-soft px-4 py-3 text-left text-sm font-semibold text-warning transition-colors hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-warning disabled:opacity-50"
              >
                <span>{EXIT_REACTION_LABELS.restless}</span>
                <span className="text-xs font-medium">
                  {submittingReaction === 'restless'
                    ? 'Salvando...'
                    : 'Manter meta'}
                </span>
              </button>

              <button
                type="button"
                disabled={submittingReaction !== null}
                onClick={() => void handleSelectReaction('barked')}
                className="flex min-h-[48px] items-center justify-between rounded-xl border border-danger/30 bg-danger-soft px-4 py-3 text-left text-sm font-semibold text-danger transition-colors hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger disabled:opacity-50"
              >
                <span>{EXIT_REACTION_LABELS.barked}</span>
                <span className="text-xs font-medium">
                  {submittingReaction === 'barked'
                    ? 'Salvando...'
                    : 'Reduzir meta'}
                </span>
              </button>
            </div>

            <Button
              variant="ghost"
              fullWidth
              disabled={submittingReaction !== null}
              onClick={handleReset}
            >
              Cancelar sem salvar
            </Button>
          </div>
        )}

        {lastSavedNextTarget !== null ? (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-xl border border-primary/30 bg-primary-soft px-3.5 py-3 text-xs text-primary"
          >
            <CheckCircle2
              className="mt-0.5 h-4 w-4 shrink-0"
              aria-hidden={true}
            />
            <div>
              <p className="font-bold">Treino salvo com sucesso!</p>
              <p>
                Próxima meta recomendada:{' '}
                <strong>{formatDurationLabel(lastSavedNextTarget)}</strong>.
              </p>
            </div>
          </div>
        ) : null}

        {errorMessage ? (
          <div
            role="alert"
            className="rounded-xl border border-danger/30 bg-danger-soft px-3 py-2 text-xs font-medium text-danger"
          >
            {errorMessage}
          </div>
        ) : null}
      </Card>

      {/* Histórico recente das últimas 7 sessões */}
      <Card className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-primary" aria-hidden={true} />
            <h2 className="text-sm font-bold text-text-main">
              Histórico recente (últimas 7 sessões)
            </h2>
          </div>
          <span className="text-xs text-text-muted">
            {sessions.length}/7
          </span>
        </div>

        {sessions.length === 0 ? (
          <p className="text-xs text-text-muted">
            Nenhuma sessão registrada ainda. Comece com a meta inicial de{' '}
            {formatDurationLabel(targetSeconds)}.
          </p>
        ) : (
          <ul className="space-y-2">
            {sessions.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-border-subtle bg-off-white px-3 py-2.5"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant={getReactionBadgeVariant(item.reaction)}>
                      {EXIT_REACTION_LABELS[item.reaction]}
                    </Badge>
                    <span className="text-[11px] text-text-muted">
                      {formatSessionDate(item.createdAt)}
                    </span>
                  </div>
                  <p className="text-xs text-text-muted">
                    Meta {formatDurationLabel(item.targetSeconds)} • Real{' '}
                    <span className="font-semibold text-text-main">
                      {formatDurationLabel(item.actualSeconds)}
                    </span>
                  </p>
                </div>

                <div className="text-right">
                  <span className="block text-[11px] text-text-muted">
                    Próxima
                  </span>
                  <span className="text-xs font-bold text-primary">
                    {formatDurationLabel(item.nextRecommendedSeconds)}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
