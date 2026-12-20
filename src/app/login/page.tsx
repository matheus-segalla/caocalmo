import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { MobileShell } from '@/components/layout/MobileShell';
import { Badge } from '@/components/ui';
import { LoginForm } from '@/features/auth/LoginForm';

interface LoginPageProps {
  searchParams: Promise<{ error?: string }>;
}

const ERROR_MESSAGES: Record<string, string> = {
  auth_callback:
    'Este link expirou ou já foi usado. Solicite um novo link abaixo.',
  missing_code:
    'Link de acesso incompleto. Solicite um novo link informando seu e-mail.',
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const initialError = params.error ? ERROR_MESSAGES[params.error] : undefined;

  return (
    <MobileShell
      header={
        <div className="flex items-center justify-between border-b border-border-subtle bg-surface px-4 py-3">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-text-muted transition-colors hover:text-text-main"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden={true} />
            Voltar
          </Link>
          <span className="text-base font-bold tracking-tight text-primary">
            CãoCalmo
          </span>
          <span className="w-12" aria-hidden={true} />
        </div>
      }
    >
      <section className="space-y-5 pt-2">
        <div className="space-y-2">
          <Badge variant="primary">Área de membros</Badge>
          <h1 className="text-2xl font-bold leading-tight text-text-main">
            Entre com o e-mail da compra
          </h1>
          <p className="text-sm leading-relaxed text-text-muted">
            O acesso ao CãoCalmo é liberado automaticamente para compradores via
            link mágico por e-mail.
          </p>
        </div>

        <LoginForm initialError={initialError} />

        <div className="pt-2 text-center">
          <p className="text-xs text-text-muted">
            Ainda não fez o diagnóstico gratuito?{' '}
            <Link
              href="/quiz"
              className="font-semibold text-primary underline-offset-2 hover:underline"
            >
              Começar agora
            </Link>
          </p>
        </div>
      </section>
    </MobileShell>
  );
}
