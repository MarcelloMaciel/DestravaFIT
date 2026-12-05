import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, LogIn, Mail } from 'lucide-react';
import { LoginSchema } from '@/domain/models/user';
import { AuthLayout } from '@/features/auth/components/AuthLayout';
import { PasswordInput } from '@/features/auth/components/PasswordInput';
import { useAuthStore } from '@/features/auth/store/useAuthStore';
import { Button } from '@/shared/components/Button';

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const login = useAuthStore((s) => s.login);

  const locationState = location.state as {
    from?: string;
    notice?: string;
    email?: string;
  } | null;

  const [email, setEmail] = useState(locationState?.email ?? '');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(
    locationState?.notice ?? null,
  );
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setSuccessNotice(null);

    const parsed = LoginSchema.safeParse({ email, password });
    if (!parsed.success) {
      const errs: { email?: string; password?: string } = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (field === 'email' && !errs.email) errs.email = issue.message;
        if (field === 'password' && !errs.password) errs.password = issue.message;
      }
      setFieldErrors(errs);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    try {
      await login(parsed.data.email, parsed.data.password);
      const target =
        locationState?.from &&
        locationState.from.startsWith('/') &&
        !locationState.from.startsWith('/login')
          ? locationState.from
          : '/';
      navigate(target, { replace: true });
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Não foi possível entrar na conta.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Entrar na sua conta"
      subtitle="Acesse seus treinos personalizados, histórico e preferências salvas."
      footer={
        <p>
          Ainda não tem conta?{' '}
          <Link
            to="/cadastro"
            className="font-extrabold text-[var(--accent)] underline-offset-4 hover:underline"
          >
            Criar uma conta
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {successNotice && (
          <div
            role="status"
            className="flex items-start gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/12 p-3 text-xs font-semibold text-emerald-900 dark:text-emerald-200"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span>{successNotice}</span>
          </div>
        )}

        {submitError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-rose-500/35 bg-rose-500/12 p-3 text-xs font-semibold text-rose-900 dark:text-rose-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
            <span>{submitError}</span>
          </div>
        )}

        <div>
          <label
            htmlFor="login-email"
            className="mb-1.5 block text-xs font-extrabold uppercase tracking-wide text-[var(--text-secondary)]"
          >
            E-mail
          </label>
          <div className="relative flex items-center">
            <Mail
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 h-4 w-4 text-[var(--text-muted)]"
            />
            <input
              id="login-email"
              type="email"
              inputMode="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="voce@exemplo.com"
              disabled={submitting}
              aria-invalid={Boolean(fieldErrors.email)}
              className={`h-12 w-full rounded-xl border bg-[var(--bg-surface-muted)] pr-4 pl-10 text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:bg-[var(--bg-surface)] focus:outline-none disabled:opacity-60 ${
                fieldErrors.email ? 'border-rose-500' : 'border-[var(--border-subtle)]'
              }`}
            />
          </div>
          {fieldErrors.email && (
            <p role="alert" className="mt-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400">
              {fieldErrors.email}
            </p>
          )}
        </div>

        <PasswordInput
          id="login-password"
          label="Senha"
          value={password}
          onChange={setPassword}
          autoComplete="current-password"
          error={fieldErrors.password}
          disabled={submitting}
        />

        <div className="flex justify-end">
          <Link
            to="/recuperar-senha"
            className="inline-flex min-h-[44px] items-center px-1 text-xs font-bold text-[var(--accent)] underline-offset-4 hover:underline"
          >
            Esqueci minha senha
          </Link>
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          haptic
          disabled={submitting}
          className="w-full"
        >
          <LogIn className="h-5 w-5" />
          <span>{submitting ? 'Entrando…' : 'Entrar'}</span>
        </Button>
      </form>
    </AuthLayout>
  );
}
