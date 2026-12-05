import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CheckCircle2, KeyRound, Mail } from 'lucide-react';
import { EmailSchema } from '@/domain/models/user';
import { AuthLayout } from '@/features/auth/components/AuthLayout';
import { useAuthStore } from '@/features/auth/store/useAuthStore';
import { Button } from '@/shared/components/Button';

export function ForgotPasswordPage() {
  const requestPasswordReset = useAuthStore((s) => s.requestPasswordReset);

  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [devResetToken, setDevResetToken] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setDevResetToken(null);

    const parsed = EmailSchema.safeParse(email);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Informe um e-mail válido.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await requestPasswordReset(parsed.data);
      setSuccessMsg(res.message);
      if (res.devResetToken) {
        setDevResetToken(res.devResetToken);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao solicitar recuperação de senha.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Recuperar senha"
      subtitle="Informe o e-mail da sua conta para receber as instruções de redefinição."
      footer={
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 font-extrabold text-[var(--accent)] underline-offset-4 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Voltar para o login</span>
        </Link>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {successMsg && (
          <div
            role="status"
            className="space-y-2.5 rounded-xl border border-emerald-500/35 bg-emerald-500/12 p-3.5 text-xs font-semibold text-emerald-900 dark:text-emerald-200"
          >
            <div className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <span>{successMsg}</span>
            </div>

            {devResetToken && (
              <div className="rounded-lg border border-emerald-500/30 bg-[var(--bg-surface)] p-2.5 text-[var(--text-secondary)]">
                <p className="text-[11px] font-bold text-[var(--text-primary)]">
                  Ambiente local (sem SMTP externo configurado):
                </p>
                <p className="mt-0.5 text-[11px]">
                  O servidor gerou um token criptográfico de uso único válido por 30 minutos.
                </p>
                <Link
                  to={`/redefinir-senha?token=${encodeURIComponent(devResetToken)}`}
                  className="mt-2 inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3.5 text-xs font-extrabold text-[var(--accent-contrast)]"
                >
                  <KeyRound className="h-3.5 w-3.5" />
                  <span>Redefinir senha agora</span>
                </Link>
              </div>
            )}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-rose-500/35 bg-rose-500/12 p-3 text-xs font-semibold text-rose-900 dark:text-rose-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        <div>
          <label
            htmlFor="forgot-email"
            className="mb-1.5 block text-xs font-extrabold uppercase tracking-wide text-[var(--text-secondary)]"
          >
            E-mail cadastrado
          </label>
          <div className="relative flex items-center">
            <Mail
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 h-4 w-4 text-[var(--text-muted)]"
            />
            <input
              id="forgot-email"
              type="email"
              inputMode="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="voce@exemplo.com"
              disabled={submitting}
              className="h-12 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] pr-4 pl-10 text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:bg-[var(--bg-surface)] focus:outline-none disabled:opacity-60"
            />
          </div>
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          haptic
          disabled={submitting}
          className="w-full"
        >
          <KeyRound className="h-5 w-5" />
          <span>{submitting ? 'Enviando…' : 'Enviar instruções de recuperação'}</span>
        </Button>

        <div className="pt-1 text-center">
          <Link
            to="/redefinir-senha"
            className="inline-flex min-h-[44px] items-center px-2 text-xs font-bold text-[var(--text-muted)] underline-offset-4 hover:text-[var(--text-primary)] hover:underline"
          >
            Já tenho um código de recuperação
          </Link>
        </div>
      </form>
    </AuthLayout>
  );
}
