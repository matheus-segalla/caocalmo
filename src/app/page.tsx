import Link from 'next/link';
import { ArrowRight, DoorOpen, Droplets, Volume2 } from 'lucide-react';
import { MobileShell } from '@/components/layout/MobileShell';
import { Badge, Card } from '@/components/ui';

const FOCUS_PILLARS = [
  {
    title: 'Xixi no tapete higiênico',
    description:
      'Rastreio simples por faixa do dia para corrigir os horários críticos sem bronca.',
    icon: Droplets,
  },
  {
    title: 'Latidos na porta, janela ou elevador',
    description:
      'Protocolos curtos para reduzir o estado de alerta com barulhos do corredor.',
    icon: Volume2,
  },
  {
    title: 'Ansiedade de separação',
    description:
      'Timer de saída gradual ajustado pela reação real do seu cão ao ficar sozinho.',
    icon: DoorOpen,
  },
] as const;

export default function HomePage() {
  return (
    <MobileShell
      header={
        <div className="flex items-center justify-between border-b border-border-subtle bg-surface px-4 py-3">
          <span className="text-lg font-bold tracking-tight text-primary">
            CãoCalmo
          </span>
          <Link
            href="/login"
            className="inline-flex min-h-[44px] items-center rounded-xl px-2 text-xs font-semibold text-text-muted transition-colors hover:text-text-main"
          >
            Já comprei • Entrar
          </Link>
        </div>
      }
    >
      <section className="space-y-5">
        <div className="space-y-3 pt-2">
          <Badge variant="primary">Para cães de apartamento</Badge>
          <h1 className="text-2xl font-bold leading-tight text-text-main">
            Rotina calma em apartamento com um plano de 7 dias
          </h1>
          <p className="text-sm leading-relaxed text-text-muted">
            Responda um diagnóstico rápido de 2 minutos para mapear a rotina do
            seu cão e receber um protocolo prático focado na dor principal da
            sua casa.
          </p>
        </div>

        <Link
          href="/quiz"
          className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-base font-semibold text-surface transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-off-white"
        >
          Fazer diagnóstico gratuito
          <ArrowRight className="h-4 w-4" aria-hidden={true} />
        </Link>

        <div className="space-y-3 pt-1">
          {FOCUS_PILLARS.map(({ title, description, icon: Icon }) => (
            <Card key={title} className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                <Icon className="h-5 w-5" aria-hidden={true} />
              </div>
              <div className="space-y-1">
                <h2 className="text-sm font-semibold text-text-main">{title}</h2>
                <p className="text-xs leading-relaxed text-text-muted">
                  {description}
                </p>
              </div>
            </Card>
          ))}
        </div>

        <div className="space-y-2 pt-2 text-center">
          <p className="text-xs text-text-muted">
            Pagamento único, sem assinatura recorrente.
          </p>
          <p className="text-xs text-text-muted">
            O CãoCalmo não substitui atendimento veterinário.
          </p>
        </div>
      </section>
    </MobileShell>
  );
}
