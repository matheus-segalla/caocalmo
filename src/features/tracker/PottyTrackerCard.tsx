'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Droplets,
  Trash2,
  XCircle,
} from 'lucide-react';
import { Badge, Card } from '@/components/ui';
import {
  calculatePottyStats7Days,
  getPottyPeriodFromHour,
  POTTY_PERIODS,
  type PottyPeriod,
  type PottyStatus,
} from '@/lib/rules/pottyStats';
import {
  POTTY_PERIOD_LABELS,
  POTTY_STATUS_LABELS,
  type PottyLogItem,
} from './types';

interface PottyTrackerCardProps {
  dogId: string;
  dogName: string;
}

function formatLogTimestamp(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';

  const now = new Date();
  const isSameDay =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();

  const time = date.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });

  if (isSameDay) {
    return `Hoje, ${time}`;
  }

  const dayMonth = date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
  });
  return `${dayMonth}, ${time}`;
}

export function PottyTrackerCard({ dogId, dogName }: PottyTrackerCardProps) {
  const [logs, setLogs] = useState<PottyLogItem[]>([]);
  const [period, setPeriod] = useState<PottyPeriod>(() =>
    getPottyPeriodFromHour(new Date().getHours()),
  );
  const [note, setNote] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [submittingStatus, setSubmittingStatus] = useState<PottyStatus | null>(
    null,
  );
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadLogs() {
      setIsLoading(true);
      setErrorMessage(null);

      try {
        const response = await fetch(
          `/api/potty?dogId=${encodeURIComponent(dogId)}`,
          { cache: 'no-store' },
        );
        const payload = (await response.json()) as {
          logs?: PottyLogItem[];
          error?: string;
        };

        if (!active) return;

        if (!response.ok) {
          setErrorMessage(
            payload.error ?? 'Não foi possível carregar o rastreador de xixi.',
          );
          return;
        }

        setLogs(payload.logs ?? []);
      } catch {
        if (active) {
          setErrorMessage('Falha de conexão ao carregar o rastreador.');
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    void loadLogs();

    return () => {
      active = false;
    };
  }, [dogId]);

  const stats = useMemo(() => calculatePottyStats7Days(logs), [logs]);
  const recentLogs = logs.slice(0, 5);

  async function handleRecord(status: PottyStatus) {
    setErrorMessage(null);
    setSubmittingStatus(status);

    try {
      const trimmedNote = note.trim();
      const response = await fetch('/api/potty', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dogId,
          status,
          period,
          note: trimmedNote.length > 0 ? trimmedNote : undefined,
        }),
      });

      const payload = (await response.json()) as {
        log?: PottyLogItem;
        error?: string;
      };

      if (!response.ok || !payload.log) {
        setErrorMessage(
          payload.error ?? 'Não foi possível registrar agora. Tente novamente.',
        );
        return;
      }

      const createdLog = payload.log;
      setLogs((prev) => [createdLog, ...prev]);
      setNote('');
      setPeriod(getPottyPeriodFromHour(new Date().getHours()));
    } catch {
      setErrorMessage('Falha de conexão ao salvar registro.');
    } finally {
      setSubmittingStatus(null);
    }
  }

  async function handleDelete(id: string) {
    setErrorMessage(null);
    setDeletingId(id);

    try {
      const response = await fetch(`/api/potty/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });

      const payload = (await response.json()) as {
        deletedId?: string;
        error?: string;
      };

      if (!response.ok) {
        setErrorMessage(
          payload.error ?? 'Não foi possível apagar o registro.',
        );
        return;
      }

      setLogs((prev) => prev.filter((item) => item.id !== id));
    } catch {
      setErrorMessage('Falha de conexão ao apagar registro.');
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <Card className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Droplets className="h-4 w-4 text-primary" aria-hidden={true} />
            <h2 className="text-base font-bold text-text-main">
              Rastreador de Xixi
            </h2>
          </div>
          <p className="text-xs text-text-muted">
            Registre em 1 toque cada acerto ou erro de {dogName}.
          </p>
        </div>

        <Badge variant={stats.totalLogs > 0 ? 'primary' : 'default'}>
          {stats.totalLogs > 0
            ? `${stats.hitRatePercent}% em 7 dias`
            : 'Sem dados'}
        </Badge>
      </div>

      {/* 2 botões grandes de registro */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => void handleRecord('hit')}
          disabled={submittingStatus !== null}
          className="flex min-h-[64px] flex-col items-center justify-center gap-1.5 rounded-xl bg-primary px-3 py-3 text-surface transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:cursor-not-allowed disabled:opacity-50"
        >
          <CheckCircle2 className="h-5 w-5" aria-hidden={true} />
          <span className="text-sm font-semibold leading-tight">
            {submittingStatus === 'hit' ? 'Salvando...' : 'Acertou o tapete'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => void handleRecord('miss')}
          disabled={submittingStatus !== null}
          className="flex min-h-[64px] flex-col items-center justify-center gap-1.5 rounded-xl border border-danger/30 bg-danger-soft px-3 py-3 text-danger transition-colors hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:cursor-not-allowed disabled:opacity-50"
        >
          <XCircle className="h-5 w-5" aria-hidden={true} />
          <span className="text-sm font-semibold leading-tight">
            {submittingStatus === 'miss' ? 'Salvando...' : 'Fez fora'}
          </span>
        </button>
      </div>

      {/* Faixa do dia (automática com edição opcional) */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-text-muted">
            Faixa do dia
          </span>
          <span className="text-[11px] text-text-muted">
            Automática • toque para ajustar
          </span>
        </div>
        <div className="grid grid-cols-4 gap-1.5">
          {POTTY_PERIODS.map((item) => {
            const isSelected = period === item;
            return (
              <button
                key={item}
                type="button"
                onClick={() => setPeriod(item)}
                aria-pressed={isSelected}
                className={[
                  'min-h-[44px] rounded-xl border px-1.5 py-2 text-xs font-semibold transition-colors',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
                  isSelected
                    ? 'border-primary bg-primary-soft text-primary'
                    : 'border-border-subtle bg-off-white text-text-muted hover:text-text-main',
                ].join(' ')}
              >
                {POTTY_PERIOD_LABELS[item]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Nota curta opcional */}
      <div>
        <label htmlFor="potty-note" className="sr-only">
          Nota curta opcional
        </label>
        <input
          id="potty-note"
          type="text"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          maxLength={200}
          placeholder="Nota opcional (ex.: logo após acordar ou comer)"
          className="min-h-[44px] w-full rounded-xl border border-border-subtle bg-off-white px-3 py-2 text-sm text-text-main placeholder:text-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
      </div>

      {errorMessage ? (
        <div
          role="alert"
          className="rounded-xl border border-danger/30 bg-danger-soft px-3 py-2 text-xs font-medium text-danger"
        >
          {errorMessage}
        </div>
      ) : null}

      {/* Resumo dos últimos 7 dias */}
      <div className="rounded-xl border border-border-subtle bg-off-white p-3 space-y-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-text-main">
            Últimos 7 dias
          </span>
          <span className="text-text-muted">
            {stats.hits} acerto{stats.hits === 1 ? '' : 's'} • {stats.misses}{' '}
            erro{stats.misses === 1 ? '' : 's'}
          </span>
        </div>

        <div className="h-2 w-full overflow-hidden rounded-full bg-surface-muted">
          <div
            className="h-full rounded-full bg-primary transition-all duration-300"
            style={{ width: `${stats.hitRatePercent}%` }}
          />
        </div>

        {stats.topMissPeriods.length > 0 ? (
          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
            <span className="inline-flex items-center gap-1 text-xs font-medium text-warning">
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden={true} />
              Mais erros:
            </span>
            {stats.topMissPeriods.map((item) => (
              <Badge key={item.period} variant="warning">
                {POTTY_PERIOD_LABELS[item.period]} ({item.misses})
              </Badge>
            ))}
          </div>
        ) : (
          <p className="text-xs text-text-muted">
            {stats.totalLogs > 0
              ? 'Nenhum erro registrado nos últimos 7 dias.'
              : 'Registre os primeiros eventos para identificar os horários críticos.'}
          </p>
        )}
      </div>

      {/* Últimos 5 registros */}
      <div className="space-y-2">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-text-muted">
          Últimos registros
        </h3>

        {isLoading ? (
          <p className="py-2 text-xs text-text-muted">Carregando registros...</p>
        ) : recentLogs.length === 0 ? (
          <p className="py-1 text-xs text-text-muted">
            Ainda não há registros salvos para {dogName}.
          </p>
        ) : (
          <ul className="space-y-2">
            {recentLogs.map((log) => (
              <li
                key={log.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-border-subtle bg-off-white px-3 py-2"
              >
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant={log.status === 'hit' ? 'primary' : 'danger'}>
                      {POTTY_STATUS_LABELS[log.status]}
                    </Badge>
                    <span className="text-xs font-medium text-text-main">
                      {POTTY_PERIOD_LABELS[log.period]}
                    </span>
                    <span className="text-[11px] text-text-muted">
                      • {formatLogTimestamp(log.occurredAt)}
                    </span>
                  </div>
                  {log.note ? (
                    <p className="truncate text-xs text-text-muted">
                      {log.note}
                    </p>
                  ) : null}
                </div>

                <button
                  type="button"
                  onClick={() => void handleDelete(log.id)}
                  disabled={deletingId === log.id}
                  aria-label="Apagar registro"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-text-muted transition-colors hover:bg-danger-soft hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger disabled:opacity-50"
                >
                  <Trash2 className="h-4 w-4" aria-hidden={true} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Card>
  );
}
