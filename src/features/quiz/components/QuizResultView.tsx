'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  RotateCcw,
  ShieldAlert,
  Target,
} from 'lucide-react';
import { MobileShell } from '@/components/layout/MobileShell';
import { Badge, Button, Card } from '@/components/ui';
import type { BadgeVariant } from '@/components/ui';
import { isQuizAnswersComplete } from '../questions';
import { calculateQuizDiagnosis } from '../scoring';
import { clearQuizState, loadQuizState } from '../storage';
import type { QuizDiagnosis, RiskLevel } from '../types';
import { EvolutionChart } from './EvolutionChart';

const CHECKOUT_CORE_URL = process.env.NEXT_PUBLIC_CHECKOUT_CORE_URL?.trim() ?? '';

function isValidCheckoutUrl(url: string): boolean {
  return /^https?:\/\//i.test(url);
}

function getRiskBadgeVariant(level: RiskLevel): BadgeVariant {
  if (level === 'alto') return 'danger';
  if (level === 'moderado') return 'warning';
  return 'primary';
}

function formatRiskLabel(level: RiskLevel): string {
  if (level === 'alto') return 'Alto';
  if (level === 'moderado') return 'Moderado';
  return 'Baixo';
}

export function QuizResultView() {
  const router = useRouter();
  const [hydrated, setHydrated] = useState(false);
  const [diagnosis, setDiagnosis] = useState<QuizDiagnosis | null>(null);

  useEffect(() => {
    const saved = loadQuizState();
    if (saved && isQuizAnswersComplete(saved.answers)) {
      setDiagnosis(calculateQuizDiagnosis(saved.answers));
    }
    setHydrated(true);
  }, []);

  const handleRestartQuiz = () => {
    clearQuizState();
    router.push('/quiz');
  };

  const hasValidCheckout = isValidCheckoutUrl(CHECKOUT_CORE_URL);

  if (!hydrated) {
    return (
      <MobileShell>
        <div className="space-y-4 pt-4">
          <div className="h-8 w-3/4 animate-pulse rounded-lg bg-surface-muted" />
          <div className="h-24 w-full animate-pulse rounded-2xl bg-surface-muted" />
          <div className="h-48 w-full animate-pulse rounded-2xl bg-surface-muted" />
        </div>
      </MobileShell>
    );
  }

  if (!diagnosis) {
    return (
      <MobileShell
        header={
          <div className="flex items-center justify-between border-b border-border-subtle bg-surface px-4 py-3">
            <span className="text-base font-bold tracking-tight text-primary">
              CãoCalmo
            </span>
            <Link
              href="/login"
              className="inline-flex min-h-[44px] items-center text-xs font-semibold text-text-muted hover:text-text-main"
            >
              Já comprei
            </Link>
          </div>
        }
      >
        <section className="flex min-h-[65dvh] flex-col justify-center space-y-5">
          <Card className="space-y-3 p-5">
            <Badge variant="warning">Diagnóstico incompleto</Badge>
            <h1 className="text-xl font-bold text-text-main">
              Responda o quiz rápido para gerar o plano personalizado
            </h1>
            <p className="text-sm leading-relaxed text-text-muted">
              Ainda não encontramos um diagnóstico completo salvo neste
              aparelho. Leva cerca de 2 minutos para montar o resumo do seu cão.
            </p>
          </Card>

          <Link
            href="/quiz"
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-base font-semibold text-surface transition-colors hover:bg-primary-hover"
          >
            Começar diagnóstico agora
            <ArrowRight className="h-4 w-4" aria-hidden={true} />
          </Link>
        </section>
      </MobileShell>
    );
  }

  return (
    <MobileShell
      header={
        <div className="flex items-center justify-between border-b border-border-subtle bg-surface px-4 py-3">
          <span className="text-base font-bold tracking-tight text-primary">
            CãoCalmo
          </span>
          <Badge variant="primary">Diagnóstico pronto</Badge>
        </div>
      }
    >
      <div className="space-y-5">
        {/* Cabeçalho personalizado */}
        <section className="space-y-2.5 pt-1">
          <Badge variant="primary">{diagnosis.primaryFocus.label}</Badge>
          <h1 className="text-2xl font-bold leading-tight text-text-main">
            O plano de 7 dias de {diagnosis.dogName}
          </h1>
          <p className="text-sm leading-relaxed text-text-muted">
            {diagnosis.headlineSummary}
          </p>
        </section>

        {/* Indicadores determinísticos */}
        <section
          className="grid grid-cols-3 gap-2.5"
          aria-label="Resumo do diagnóstico"
        >
          <Card className="flex flex-col justify-between space-y-2 p-3">
            <span className="text-[11px] font-semibold text-text-muted">
              Estresse
            </span>
            <div>
              <Badge variant={getRiskBadgeVariant(diagnosis.stressLevel)}>
                {formatRiskLabel(diagnosis.stressLevel)}
              </Badge>
            </div>
          </Card>

          <Card className="flex flex-col justify-between space-y-2 p-3">
            <span className="text-[11px] font-semibold text-text-muted">
              Separação
            </span>
            <div>
              <Badge variant={getRiskBadgeVariant(diagnosis.separationRisk)}>
                {formatRiskLabel(diagnosis.separationRisk)}
              </Badge>
            </div>
          </Card>

          <Card className="flex flex-col justify-between space-y-2 p-3">
            <span className="text-[11px] font-semibold text-text-muted">
              Primeiros sinais
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-text-main">
              <CalendarClock
                className="h-3.5 w-3.5 shrink-0 text-primary"
                aria-hidden={true}
              />
              {diagnosis.estimatedDaysRange}
            </span>
          </Card>
        </section>

        {/* Foco principal */}
        <Card className="space-y-2 border-primary/25">
          <div className="flex items-center gap-2 text-primary">
            <Target className="h-4 w-4 shrink-0" aria-hidden={true} />
            <span className="text-xs font-bold uppercase tracking-wide">
              Foco prioritário • {diagnosis.primaryFocus.shortTitle}
            </span>
          </div>
          <p className="text-sm leading-relaxed text-text-main">
            {diagnosis.primaryFocus.description}
          </p>
        </Card>

        {/* Gráfico SVG Dia 1 -> Dia 3 -> Dia 7 */}
        <EvolutionChart
          dogName={diagnosis.dogName}
          milestones={diagnosis.evolutionMilestones}
        />

        {/* Resumo do protocolo e oferta */}
        <Card className="space-y-4 border-primary/30 p-5">
          <div className="space-y-1">
            <Badge variant="primary">Pagamento único • Sem assinatura</Badge>
            <h2 className="text-lg font-bold text-text-main">
              O que entra no protocolo de {diagnosis.dogName}
            </h2>
            <p className="text-xs leading-relaxed text-text-muted">
              Acesso completo ao app mobile-first com ferramentas práticas para
              rotina de apartamento.
            </p>
          </div>

          <ul className="space-y-2.5">
            {diagnosis.protocolHighlights.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                  aria-hidden={true}
                />
                <span className="text-text-main">{item}</span>
              </li>
            ))}
          </ul>

          <div className="rounded-xl bg-off-white px-4 py-3">
            <div className="flex items-baseline justify-between">
              <span className="text-xs font-semibold text-text-muted">
                Acesso completo CãoCalmo
              </span>
              <span className="text-xl font-bold text-primary">R$ 57</span>
            </div>
            <p className="mt-1 text-xs text-text-muted">
              Pagamento único, sem mensalidade recorrente. Primeiro acesso por
              link mágico no seu e-mail.
            </p>
          </div>

          {hasValidCheckout ? (
            <a
              href={CHECKOUT_CORE_URL}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-center text-base font-semibold text-surface transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
            >
              Liberar o plano de 7 dias de {diagnosis.dogName}
              <ExternalLink className="h-4 w-4 shrink-0" aria-hidden={true} />
            </a>
          ) : (
            <div
              role="status"
              className="space-y-2 rounded-xl border border-warning/40 bg-warning-soft p-3.5"
            >
              <div className="flex items-center gap-2 text-warning">
                <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden={true} />
                <span className="text-xs font-bold uppercase tracking-wide">
                  Checkout indisponível no momento
                </span>
              </div>
              <p className="text-xs leading-relaxed text-text-main">
                O link de pagamento do plano de {diagnosis.dogName} está
                temporariamente indisponível. Tente novamente em instantes.
              </p>
              <Button fullWidth disabled className="min-h-[44px]">
                Liberar o plano de 7 dias de {diagnosis.dogName}
              </Button>
            </div>
          )}
        </Card>

        {/* Aviso veterinário + ações secundárias */}
        <div className="space-y-3 pt-1">
          <div className="flex items-start gap-2.5 rounded-xl border border-border-subtle bg-surface px-3.5 py-3 text-xs text-text-muted">
            <ShieldAlert
              className="mt-0.5 h-4 w-4 shrink-0 text-accent"
              aria-hidden={true}
            />
            <p className="leading-relaxed">
              O CãoCalmo oferece orientação de rotina e manejo comportamental e
              não substitui consulta ou atendimento veterinário.
            </p>
          </div>

          <div className="flex items-center justify-between px-1 text-xs">
            <button
              type="button"
              onClick={handleRestartQuiz}
              className="inline-flex min-h-[44px] items-center gap-1.5 font-semibold text-text-muted hover:text-text-main"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden={true} />
              Refazer diagnóstico
            </button>

            <Link
              href="/login"
              className="inline-flex min-h-[44px] items-center font-semibold text-primary hover:underline"
            >
              Já comprei • Entrar
            </Link>
          </div>
        </div>
      </div>
    </MobileShell>
  );
}
