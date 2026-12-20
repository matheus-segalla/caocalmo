import Link from 'next/link';
import { ExternalLink, Lock, Mail } from 'lucide-react';
import { MobileShell } from '@/components/layout/MobileShell';
import { Badge, Card } from '@/components/ui';

export default function SemAcessoPage() {
  const checkoutCoreUrl = process.env.NEXT_PUBLIC_CHECKOUT_CORE_URL?.trim();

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
            Trocar e-mail
          </Link>
        </div>
      }
    >
      <section className="space-y-5 pt-4">
        <div className="space-y-2">
          <Badge variant="warning">Acesso pendente</Badge>
          <h1 className="text-2xl font-bold leading-tight text-text-main">
            Seu acesso ainda não está liberado
          </h1>
          <p className="text-sm leading-relaxed text-text-muted">
            Não encontramos uma liberação ativa do plano principal CãoCalmo para
            esta conta.
          </p>
        </div>

        <Card className="space-y-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-warning-soft text-warning">
              <Lock className="h-5 w-5" aria-hidden={true} />
            </div>
            <div className="space-y-1">
              <h2 className="text-sm font-semibold text-text-main">
                Como liberar seu acesso
              </h2>
              <p className="text-xs leading-relaxed text-text-muted">
                Se você acabou de comprar, aguarde alguns segundos e entre
                novamente com o mesmo e-mail usado no pagamento. Se ainda não
                adquiriu, libere seu acesso único abaixo.
              </p>
            </div>
          </div>

          {checkoutCoreUrl ? (
            <a
              href={checkoutCoreUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-surface transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-off-white"
            >
              Liberar acesso ao CãoCalmo
              <ExternalLink className="h-4 w-4" aria-hidden={true} />
            </a>
          ) : (
            <Link
              href="/quiz"
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-surface transition-colors hover:bg-primary-hover"
            >
              Ver diagnóstico e plano
            </Link>
          )}

          <Link
            href="/login"
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-border-subtle bg-surface px-4 py-2.5 text-sm font-semibold text-text-main transition-colors hover:bg-surface-muted"
          >
            <Mail className="h-4 w-4" aria-hidden={true} />
            Entrar com outro e-mail
          </Link>
        </Card>
      </section>
    </MobileShell>
  );
}
