'use client';

import { useEffect, useState } from 'react';
import {
  CheckSquare,
  ChevronDown,
  ChevronUp,
  Clock,
  ExternalLink,
  Lock,
  Puzzle,
  RotateCcw,
  ShieldCheck,
  Square,
} from 'lucide-react';
import { Badge, Button, Card } from '@/components/ui';
import {
  COGNITIVE_TOY_GUIDES,
  SILENT_ROUTINE_CHECKLIST,
} from './content';

export interface ToysGuideViewProps {
  hasBumpToys: boolean;
  checkoutBumpUrl: string | null;
}

const CHECKLIST_STORAGE_KEY = 'caocalmo_silent_routine_checklist_v1';

export function ToysGuideView({
  hasBumpToys,
  checkoutBumpUrl,
}: ToysGuideViewProps) {
  const [expandedToyId, setExpandedToyId] = useState<string>(
    COGNITIVE_TOY_GUIDES[0]?.id ?? 'garrafa-pet',
  );
  const [checkedIds, setCheckedIds] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CHECKLIST_STORAGE_KEY);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (
          Array.isArray(parsed) &&
          parsed.every((item) => typeof item === 'string')
        ) {
          setCheckedIds(parsed);
        }
      }
    } catch {
      // Ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) {
      return;
    }
    try {
      window.localStorage.setItem(
        CHECKLIST_STORAGE_KEY,
        JSON.stringify(checkedIds),
      );
    } catch {
      // Ignore storage errors
    }
  }, [checkedIds, hydrated]);

  function toggleItem(id: string) {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  function resetChecklist() {
    setCheckedIds([]);
  }

  if (!hasBumpToys) {
    return (
      <div className="space-y-4">
        <Card className="space-y-3 border-primary/30">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <Puzzle className="h-5 w-5 text-primary" aria-hidden={true} />
              <h1 className="text-base font-bold text-text-main">
                Brinquedos Cognitivos Caseiros
              </h1>
            </div>
            <Badge variant="warning">Bloqueado</Badge>
          </div>
          <p className="text-sm leading-relaxed text-text-muted">
            Desbloqueie o guia passo a passo de brinquedos feitos com itens que
            você já tem em casa + o Checklist de Chegada e Saída Silenciosa para
            reduzir a ansiedade ao ficar sozinho.
          </p>

          {checkoutBumpUrl ? (
            <a
              href={checkoutBumpUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-surface transition-colors hover:bg-primary-hover"
            >
              Desbloquear Guia de Brinquedos
              <ExternalLink className="h-4 w-4" aria-hidden={true} />
            </a>
          ) : (
            <Button fullWidth disabled>
              Link de desbloqueio indisponível no momento
            </Button>
          )}
        </Card>

        <Card className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">
            Prévia do conteúdo incluído
          </p>
          <ul className="space-y-2">
            {COGNITIVE_TOY_GUIDES.map((toy) => (
              <li
                key={toy.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-border-subtle bg-off-white px-3 py-2.5"
              >
                <div>
                  <p className="text-sm font-semibold text-text-main">
                    {toy.title}
                  </p>
                  <p className="text-xs text-text-muted">{toy.subtitle}</p>
                </div>
                <Lock
                  className="h-4 w-4 shrink-0 text-text-muted"
                  aria-hidden={true}
                />
              </li>
            ))}
            <li className="flex items-center justify-between gap-3 rounded-xl border border-border-subtle bg-off-white px-3 py-2.5">
              <div>
                <p className="text-sm font-semibold text-text-main">
                  Checklist de Chegada e Saída Silenciosa
                </p>
                <p className="text-xs text-text-muted">
                  9 passos interativos para sair e voltar sem disparar pânico
                </p>
              </div>
              <Lock
                className="h-4 w-4 shrink-0 text-text-muted"
                aria-hidden={true}
              />
            </li>
          </ul>
        </Card>
      </div>
    );
  }

  const departureItems = SILENT_ROUTINE_CHECKLIST.filter(
    (item) => item.phase === 'saida',
  );
  const arrivalItems = SILENT_ROUTINE_CHECKLIST.filter(
    (item) => item.phase === 'chegada',
  );

  return (
    <div className="space-y-4">
      <Card className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Puzzle className="h-5 w-5 text-primary" aria-hidden={true} />
            <h1 className="text-base font-bold text-text-main">
              Guia de Brinquedos Cognitivos
            </h1>
          </div>
          <Badge variant="primary">Liberado</Badge>
        </div>
        <p className="text-xs leading-relaxed text-text-muted">
          Atividades simples com materiais caseiros para gastar energia mental e
          acalmar seu cão antes de ficar sozinho.
        </p>
      </Card>

      <div className="space-y-2.5">
        {COGNITIVE_TOY_GUIDES.map((toy) => {
          const isOpen = expandedToyId === toy.id;
          return (
            <Card key={toy.id} className="p-0 overflow-hidden">
              <button
                type="button"
                onClick={() => setExpandedToyId(isOpen ? '' : toy.id)}
                aria-expanded={isOpen}
                className="flex min-h-[56px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-surface-muted/50"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-text-main">
                      {toy.title}
                    </span>
                    <Badge>{toy.difficulty}</Badge>
                  </div>
                  <p className="text-xs text-text-muted">{toy.subtitle}</p>
                </div>
                {isOpen ? (
                  <ChevronUp
                    className="h-4 w-4 shrink-0 text-text-muted"
                    aria-hidden={true}
                  />
                ) : (
                  <ChevronDown
                    className="h-4 w-4 shrink-0 text-text-muted"
                    aria-hidden={true}
                  />
                )}
              </button>

              {isOpen ? (
                <div className="space-y-3 border-t border-border-subtle px-4 py-3.5">
                  <div className="flex items-center gap-1.5 text-xs text-text-muted">
                    <Clock className="h-3.5 w-3.5 text-primary" aria-hidden={true} />
                    <span>Preparo em cerca de {toy.prepMinutes} minutos</span>
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">
                      Materiais
                    </p>
                    <ul className="space-y-1 text-xs text-text-main">
                      {toy.materials.map((mat) => (
                        <li key={mat}>• {mat}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">
                      Como montar
                    </p>
                    <ol className="space-y-1.5">
                      {toy.steps.map((step, idx) => (
                        <li
                          key={step}
                          className="flex items-start gap-2 rounded-xl bg-off-white px-3 py-2 text-xs leading-relaxed text-text-main"
                        >
                          <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-primary-soft text-[11px] font-bold text-primary">
                            {idx + 1}
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div className="flex items-start gap-2 rounded-xl bg-warning-soft px-3 py-2 text-xs text-text-main">
                    <ShieldCheck
                      className="mt-0.5 h-4 w-4 shrink-0 text-warning"
                      aria-hidden={true}
                    />
                    <span>{toy.safetyTip}</span>
                  </div>
                </div>
              ) : null}
            </Card>
          );
        })}
      </div>

      <Card className="space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-text-main">
              Checklist de Chegada e Saída Silenciosa
            </h2>
            <p className="text-xs text-text-muted">
              {checkedIds.length} de {SILENT_ROUTINE_CHECKLIST.length} itens
              marcados (salvo neste dispositivo)
            </p>
          </div>
          {checkedIds.length > 0 ? (
            <button
              type="button"
              onClick={resetChecklist}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2.5 text-xs font-semibold text-text-muted hover:bg-surface-muted hover:text-text-main"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden={true} />
              Limpar
            </button>
          ) : null}
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-primary">
            Antes de sair
          </p>
          <div className="space-y-1.5">
            {departureItems.map((item) => {
              const checked = checkedIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleItem(item.id)}
                  aria-pressed={checked}
                  className={[
                    'flex min-h-[48px] w-full items-start gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-colors',
                    checked
                      ? 'border-primary/40 bg-primary-soft/50'
                      : 'border-border-subtle bg-off-white hover:bg-surface-muted/60',
                  ].join(' ')}
                >
                  {checked ? (
                    <CheckSquare
                      className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                      aria-hidden={true}
                    />
                  ) : (
                    <Square
                      className="mt-0.5 h-4 w-4 shrink-0 text-text-muted"
                      aria-hidden={true}
                    />
                  )}
                  <div className="space-y-0.5">
                    <p
                      className={[
                        'text-xs font-semibold',
                        checked
                          ? 'text-text-muted line-through'
                          : 'text-text-main',
                      ].join(' ')}
                    >
                      {item.label}
                    </p>
                    <p className="text-xs text-text-muted">{item.detail}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-accent">
            Ao chegar em casa
          </p>
          <div className="space-y-1.5">
            {arrivalItems.map((item) => {
              const checked = checkedIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleItem(item.id)}
                  aria-pressed={checked}
                  className={[
                    'flex min-h-[48px] w-full items-start gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-colors',
                    checked
                      ? 'border-primary/40 bg-primary-soft/50'
                      : 'border-border-subtle bg-off-white hover:bg-surface-muted/60',
                  ].join(' ')}
                >
                  {checked ? (
                    <CheckSquare
                      className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                      aria-hidden={true}
                    />
                  ) : (
                    <Square
                      className="mt-0.5 h-4 w-4 shrink-0 text-text-muted"
                      aria-hidden={true}
                    />
                  )}
                  <div className="space-y-0.5">
                    <p
                      className={[
                        'text-xs font-semibold',
                        checked
                          ? 'text-text-muted line-through'
                          : 'text-text-main',
                      ].join(' ')}
                    >
                      {item.label}
                    </p>
                    <p className="text-xs text-text-muted">{item.detail}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </Card>
    </div>
  );
}
