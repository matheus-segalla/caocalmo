'use client';

import { useState } from 'react';
import {
  AlertTriangle,
  Ban,
  CheckCircle2,
  Loader2,
  ShieldAlert,
  Sparkles,
  Stethoscope,
} from 'lucide-react';
import { Badge, Button, Card } from '@/components/ui';
import type { CopilotResponse, CopilotUrgency } from '@/lib/schemas/copilot';
import { COPILOT_URGENCY_PRESETS } from './presets';

export interface CopilotQuota {
  usedToday: number;
  limit: number;
  remaining: number;
}

export interface CopilotViewProps {
  dogId: string;
  dogName: string;
  hasUpsellChef: boolean;
  initialQuota: CopilotQuota;
}

interface CopilotApiPayload {
  vetEmergency?: boolean;
  matchedFlags?: string[];
  source?: 'ai' | 'fallback' | 'vet_safety';
  response?: CopilotResponse;
  quota?: CopilotQuota;
  error?: string;
}

const MAX_NOTE_LENGTH = 200;

export function CopilotView({
  dogId,
  dogName,
  hasUpsellChef,
  initialQuota,
}: CopilotViewProps) {
  const [selectedUrgency, setSelectedUrgency] =
    useState<CopilotUrgency | null>(null);
  const [note, setNote] = useState('');
  const [quota, setQuota] = useState<CopilotQuota>(initialQuota);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<{
    vetEmergency: boolean;
    response: CopilotResponse;
    source: 'ai' | 'fallback' | 'vet_safety';
  } | null>(null);

  async function handleSubmit() {
    if (!selectedUrgency || isLoading) {
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    try {
      const res = await fetch('/api/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dogId,
          urgency: selectedUrgency,
          note: note.trim() ? note.trim() : undefined,
        }),
      });

      const data = (await res.json()) as CopilotApiPayload;

      if (data.quota) {
        setQuota(data.quota);
      }

      if (!res.ok) {
        setErrorMessage(
          data.error ?? 'Não foi possível gerar a orientação agora.',
        );
        return;
      }

      if (data.response) {
        setResult({
          vetEmergency: Boolean(data.vetEmergency),
          response: data.response,
          source: data.source ?? 'fallback',
        });
      }
    } catch {
      setErrorMessage(
        'Erro de conexão. Verifique sua internet e tente novamente.',
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      <Card className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" aria-hidden={true} />
              <h1 className="text-base font-bold text-text-main">
                Copiloto Pet para {dogName}
              </h1>
            </div>
            <p className="text-xs leading-relaxed text-text-muted">
              Escolha a situação que está acontecendo agora para receber passos
              curtos e práticos.
            </p>
          </div>
          <Badge variant={quota.remaining > 0 ? 'primary' : 'warning'}>
            {quota.remaining}/{quota.limit} hoje
          </Badge>
        </div>

        <div className="rounded-xl bg-surface-muted px-3 py-2 text-xs text-text-muted">
          {quota.remaining > 0 ? (
            <span>
              Você tem <strong className="text-text-main">{quota.remaining}</strong>{' '}
              {quota.remaining === 1
                ? 'consulta restante'
                : 'consultas restantes'}{' '}
              hoje ({hasUpsellChef ? 'plano Chef Pet expandido' : 'plano principal'}).
            </span>
          ) : (
            <span>
              Limite diário de {quota.limit} consultas atingido hoje. O contador
              renova amanhã.
            </span>
          )}
        </div>
      </Card>

      <Card className="space-y-4">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">
            1. O que está acontecendo agora?
          </p>
          <div className="grid grid-cols-1 gap-2">
            {COPILOT_URGENCY_PRESETS.map((preset) => {
              const isSelected = selectedUrgency === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setSelectedUrgency(preset.id)}
                  aria-pressed={isSelected}
                  className={[
                    'flex min-h-[52px] w-full flex-col items-start justify-center rounded-xl border px-3.5 py-2.5 text-left transition-colors',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
                    isSelected
                      ? 'border-primary bg-primary-soft text-text-main'
                      : 'border-border-subtle bg-surface text-text-main hover:bg-surface-muted',
                  ].join(' ')}
                >
                  <span className="text-sm font-semibold">{preset.label}</span>
                  <span className="text-xs text-text-muted">
                    {preset.shortDescription}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="copilot-note"
              className="text-xs font-semibold uppercase tracking-wide text-text-muted"
            >
              2. Detalhe rápido (opcional)
            </label>
            <span className="text-xs text-text-muted">
              {note.length}/{MAX_NOTE_LENGTH}
            </span>
          </div>
          <textarea
            id="copilot-note"
            value={note}
            onChange={(e) => setNote(e.target.value.slice(0, MAX_NOTE_LENGTH))}
            maxLength={MAX_NOTE_LENGTH}
            rows={2}
            placeholder="Ex.: Ele acabou de comer e foi direto para o sofá..."
            className="w-full resize-none rounded-xl border border-border-subtle bg-off-white px-3 py-2.5 text-sm text-text-main placeholder:text-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>

        {errorMessage ? (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-danger/30 bg-danger-soft px-3 py-2.5 text-xs text-danger"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden={true} />
            <span>{errorMessage}</span>
          </div>
        ) : null}

        <Button
          fullWidth
          disabled={!selectedUrgency || isLoading}
          onClick={handleSubmit}
        >
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden={true} />
              Analisando situação...
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" aria-hidden={true} />
              Receber orientação imediata
            </>
          )}
        </Button>
      </Card>

      {result ? (
        <Card
          className={
            result.vetEmergency
              ? 'space-y-4 border-danger bg-danger-soft/40'
              : 'space-y-4 border-primary/30'
          }
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-2.5">
              {result.vetEmergency ? (
                <ShieldAlert
                  className="mt-0.5 h-5 w-5 shrink-0 text-danger"
                  aria-hidden={true}
                />
              ) : (
                <CheckCircle2
                  className="mt-0.5 h-5 w-5 shrink-0 text-primary"
                  aria-hidden={true}
                />
              )}
              <h2 className="text-sm font-bold leading-snug text-text-main">
                {result.response.summary}
              </h2>
            </div>
            {result.vetEmergency ? (
              <Badge variant="danger">Urgência vet</Badge>
            ) : null}
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">
              O que fazer agora
            </p>
            <ol className="space-y-2">
              {result.response.immediateSteps.map((step, index) => (
                <li
                  key={`${index}-${step.slice(0, 16)}`}
                  className="flex items-start gap-2.5 rounded-xl bg-off-white px-3 py-2.5 text-sm text-text-main"
                >
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary-soft text-xs font-bold text-primary">
                    {index + 1}
                  </span>
                  <span className="leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>
          </div>

          {result.response.avoidDoing.length > 0 ? (
            <div className="space-y-2">
              <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-text-muted">
                <Ban className="h-3.5 w-3.5 text-danger" aria-hidden={true} />
                O que evitar
              </p>
              <ul className="space-y-1.5">
                {result.response.avoidDoing.map((item, index) => (
                  <li
                    key={`${index}-${item.slice(0, 16)}`}
                    className="rounded-xl bg-danger-soft/60 px-3 py-2 text-xs leading-relaxed text-text-main"
                  >
                    • {item}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {result.response.vetWarning ? (
            <div className="flex items-start gap-2.5 rounded-xl border border-warning/30 bg-warning-soft px-3 py-2.5 text-xs leading-relaxed text-text-main">
              <Stethoscope
                className="mt-0.5 h-4 w-4 shrink-0 text-warning"
                aria-hidden={true}
              />
              <div>
                <p className="font-semibold text-warning">
                  Quando procurar um veterinário
                </p>
                <p className="mt-0.5 text-text-main">
                  {result.response.vetWarning}
                </p>
              </div>
            </div>
          ) : null}
        </Card>
      ) : null}
    </div>
  );
}
