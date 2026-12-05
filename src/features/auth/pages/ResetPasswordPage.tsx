import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, KeyRound, ShieldCheck } from 'lucide-react';
import { StrongPasswordSchema } from '@/domain/models/user';
import { AuthLayout } from '@/features/auth/components/AuthLayout';
import { PasswordInput } from '@/features/auth/components/PasswordInput';
import { getActiveBackendMode } from '@/features/auth/services/authService';
import { useAuthStore } from '@/features/auth/store/useAuthStore';
import { Button } from '@/shared/components/Button';

export function ResetPasswordPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const resetPassword = useAuthStore((s) => s.resetPassword);
  const isSupabase = getActiveBackendMode() === 'supabase';

  const [token, setToken] = useState(searchParams.get('token') ?? '');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isSupabase && token.trim().length < 8) {
      setError('Informe o código/token de recuperação válido.');
      return;
    }

    const pwdParsed = StrongPasswordSchema.safeParse(newPassword);
    if (!pwdParsed.success) {
      setError(pwdParsed.error.issues[0]?.message ?? 'Informe uma senha forte.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('As senhas não coincidem.');
      return;
    }

    setSubmitting(true);
    try {
      const msg = await resetPassword({ token: token.trim(), newPassword });
      navigate('/login', {
        replace: true,
        state: { notice: msg || 'Senha redefinida com sucesso! Entre com sua nova senha.' },
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível redefinir a senha.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Definir nova senha"
      subtitle="Crie uma nova senha forte para voltar a acessar sua conta com segurança."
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
        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-rose-500/35 bg-rose-500/12 p-3 text-xs font-semibold text-rose-900 dark:text-rose-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        {!isSupabase && (
          <div>
            <label
              htmlFor="reset-token"
              className="mb-1.5 block text-xs font-extrabold uppercase tracking-wide text-[var(--text-secondary)]"
            >
              Código de recuperação
            </label>
            <div className="relative flex items-center">
              <KeyRound
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 h-4 w-4 text-[var(--text-muted)]"
              />
              <input
                id="reset-token"
                type="text"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Cole o código de recuperação"
                disabled={submitting}
                className="h-12 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] pr-4 pl-10 text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:bg-[var(--bg-surface)] focus:outline-none disabled:opacity-60"
              />
            </div>
          </div>
        )}

        <PasswordInput
          id="reset-new-password"
          label="Nova senha"
          value={newPassword}
          onChange={setNewPassword}
          placeholder="Crie uma nova senha forte"
          autoComplete="new-password"
          showStrength
          disabled={submitting}
        />

        <PasswordInput
          id="reset-confirm-password"
          label="Confirmar nova senha"
          value={confirmPassword}
          onChange={setConfirmPassword}
          placeholder="Repita a nova senha"
          autoComplete="new-password"
          disabled={submitting}
        />

        <Button
          type="submit"
          variant="primary"
          size="lg"
          haptic
          disabled={submitting}
          className="w-full"
        >
          <ShieldCheck className="h-5 w-5" />
          <span>{submitting ? 'Salvando nova senha…' : 'Salvar nova senha'}</span>
        </Button>
      </form>
    </AuthLayout>
  );
}
