'use client';

import { useState, type FormEvent } from 'react';
import { CheckCircle2, Mail } from 'lucide-react';
import { z } from 'zod';
import { Button, Card } from '@/components/ui';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';

const EmailSchema = z
  .string()
  .trim()
  .min(1, 'Informe o e-mail usado na compra.')
  .email('Digite um e-mail válido.');

interface LoginFormProps {
  initialError?: string;
}

export function LoginForm({ initialError }: LoginFormProps) {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(
    initialError ?? null,
  );
  const [sentToEmail, setSentToEmail] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    const parsed = EmailSchema.safeParse(email);
    if (!parsed.success) {
      setErrorMessage(parsed.error.issues[0]?.message ?? 'E-mail inválido.');
      return;
    }

    const normalizedEmail = parsed.data.toLowerCase();
    setIsSubmitting(true);

    try {
      const supabase = createSupabaseBrowserClient();
      const configuredAppUrl = process.env.NEXT_PUBLIC_APP_URL?.trim().replace(
        /\/+$/,
        '',
      );
      const baseUrl =
        configuredAppUrl && configuredAppUrl.length > 0
          ? configuredAppUrl
          : window.location.origin;

      const { error } = await supabase.auth.signInWithOtp({
        email: normalizedEmail,
        options: {
          shouldCreateUser: false,
          emailRedirectTo: `${baseUrl}/auth/callback`,
        },
      });

      if (error) {
        if (
          error.message.toLowerCase().includes('signups not allowed') ||
          error.message.toLowerCase().includes('user not found')
        ) {
          setErrorMessage(
            'Não encontramos uma compra ativa para este e-mail. Confira se digitou o mesmo e-mail usado no checkout.',
          );
        } else {
          setErrorMessage(
            'Não foi possível enviar o link agora. Tente novamente em instantes.',
          );
        }
        return;
      }

      setSentToEmail(normalizedEmail);
    } catch {
      setErrorMessage(
        'Erro ao conectar com o serviço de acesso. Tente novamente.',
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (sentToEmail) {
    return (
      <Card className="space-y-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
            <CheckCircle2 className="h-5 w-5" aria-hidden={true} />
          </div>
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-text-main">
              Link de acesso enviado
            </h2>
            <p className="text-sm leading-relaxed text-text-muted">
              Enviamos um link mágico para{' '}
              <span className="font-semibold text-text-main">{sentToEmail}</span>
              . Abra seu e-mail no celular e toque no botão para entrar sem
              senha.
            </p>
          </div>
        </div>

        <p className="text-xs leading-relaxed text-text-muted">
          Não encontrou? Verifique a caixa de spam ou promoções.
        </p>

        <Button
          variant="secondary"
          fullWidth
          onClick={() => {
            setSentToEmail(null);
            setErrorMessage(null);
          }}
        >
          Usar outro e-mail
        </Button>
      </Card>
    );
  }

  return (
    <Card>
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="space-y-1.5">
          <label
            htmlFor="login-email"
            className="block text-sm font-semibold text-text-main"
          >
            E-mail da compra
          </label>
          <div className="relative">
            <Mail
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted"
              aria-hidden={true}
            />
            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              inputMode="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="voce@exemplo.com"
              className="min-h-[46px] w-full rounded-xl border border-border-subtle bg-off-white pl-10 pr-3.5 text-sm text-text-main placeholder:text-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <p className="text-xs text-text-muted">
            Sem senha: você receberá um link seguro de acesso direto no seu
            e-mail.
          </p>
        </div>

        {errorMessage ? (
          <div
            role="alert"
            className="rounded-xl border border-danger/30 bg-danger-soft px-3.5 py-2.5 text-xs font-medium text-danger"
          >
            {errorMessage}
          </div>
        ) : null}

        <Button type="submit" fullWidth disabled={isSubmitting}>
          {isSubmitting ? 'Enviando link...' : 'Receber link de acesso'}
        </Button>
      </form>
    </Card>
  );
}
