import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Mail, User, UserPlus } from 'lucide-react';
import { RegisterSchema } from '@/domain/models/user';
import { AuthLayout } from '@/features/auth/components/AuthLayout';
import { PasswordInput } from '@/features/auth/components/PasswordInput';
import { useAuthStore } from '@/features/auth/store/useAuthStore';
import { Button } from '@/shared/components/Button';

interface RegisterFieldErrors {
  fullName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  acceptedTerms?: string;
}

export function RegisterPage() {
  const navigate = useNavigate();
  const register = useAuthStore((s) => s.register);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<RegisterFieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [emailConfirmationNotice, setEmailConfirmationNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setEmailConfirmationNotice(null);

    const parsed = RegisterSchema.safeParse({
      fullName,
      email,
      password,
      confirmPassword,
      acceptedTerms,
    });

    if (!parsed.success) {
      const errs: RegisterFieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as keyof RegisterFieldErrors;
        if (field && !errs[field]) {
          errs[field] = issue.message;
        }
      }
      setFieldErrors(errs);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    try {
      const result = await register({
        fullName: parsed.data.fullName,
        email: parsed.data.email,
        password: parsed.data.password,
        acceptedTerms: true,
      });

      if (result.requiresEmailConfirmation) {
        setEmailConfirmationNotice(
          `Conta criada com sucesso! Enviamos um link de confirmação para ${parsed.data.email}. Confirme seu e-mail e depois faça login.`,
        );
        return;
      }

      navigate('/', { replace: true });
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Não foi possível criar sua conta.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Criar sua conta"
      subtitle="Tenha seu plano de treinos, cargas, favoritos e histórico salvos exclusivamente para você."
      footer={
        <p>
          Já possui uma conta?{' '}
          <Link
            to="/login"
            className="font-extrabold text-[var(--accent)] underline-offset-4 hover:underline"
          >
            Entrar
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {emailConfirmationNotice && (
          <div
            role="status"
            className="space-y-2 rounded-xl border border-emerald-500/35 bg-emerald-500/12 p-3.5 text-xs font-semibold text-emerald-900 dark:text-emerald-200"
          >
            <div className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <span>{emailConfirmationNotice}</span>
            </div>
            <Link
              to="/login"
              state={{ email }}
              className="inline-block font-extrabold text-emerald-700 underline dark:text-emerald-300"
            >
              Ir para a tela de login
            </Link>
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
            htmlFor="register-name"
            className="mb-1.5 block text-xs font-extrabold uppercase tracking-wide text-[var(--text-secondary)]"
          >
            Nome completo
          </label>
          <div className="relative flex items-center">
            <User
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 h-4 w-4 text-[var(--text-muted)]"
            />
            <input
              id="register-name"
              type="text"
              autoComplete="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Seu nome completo"
              disabled={submitting}
              aria-invalid={Boolean(fieldErrors.fullName)}
              className={`h-12 w-full rounded-xl border bg-[var(--bg-surface-muted)] pr-4 pl-10 text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:bg-[var(--bg-surface)] focus:outline-none disabled:opacity-60 ${
                fieldErrors.fullName ? 'border-rose-500' : 'border-[var(--border-subtle)]'
              }`}
            />
          </div>
          {fieldErrors.fullName && (
            <p role="alert" className="mt-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400">
              {fieldErrors.fullName}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="register-email"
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
              id="register-email"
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
          id="register-password"
          label="Senha"
          value={password}
          onChange={setPassword}
          placeholder="Crie uma senha forte"
          autoComplete="new-password"
          error={fieldErrors.password}
          showStrength
          disabled={submitting}
        />

        <PasswordInput
          id="register-confirm-password"
          label="Confirmar senha"
          value={confirmPassword}
          onChange={setConfirmPassword}
          placeholder="Digite a senha novamente"
          autoComplete="new-password"
          error={fieldErrors.confirmPassword}
          disabled={submitting}
        />

        <div>
          <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)]/60 p-3 text-xs leading-relaxed text-[var(--text-secondary)]">
            <input
              id="register-terms"
              type="checkbox"
              checked={acceptedTerms}
              onChange={(e) => setAcceptedTerms(e.target.checked)}
              disabled={submitting}
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-[var(--border-strong)] accent-[var(--accent)]"
            />
            <span>
              Li e aceito os{' '}
              <button
                type="button"
                onClick={() => setShowTermsModal(true)}
                className="font-extrabold text-[var(--accent)] underline-offset-2 hover:underline cursor-pointer"
              >
                Termos de Uso e Política de Privacidade
              </button>
              .
            </span>
          </label>
          {fieldErrors.acceptedTerms && (
            <p role="alert" className="mt-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400">
              {fieldErrors.acceptedTerms}
            </p>
          )}
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          haptic
          disabled={submitting}
          className="w-full"
        >
          <UserPlus className="h-5 w-5" />
          <span>{submitting ? 'Criando conta…' : 'Criar conta'}</span>
        </Button>
      </form>

      {showTermsModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="terms-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-2xl">
            <h2
              id="terms-modal-title"
              className="text-base font-extrabold text-[var(--text-primary)]"
            >
              Termos de Uso e Política de Privacidade
            </h2>
            <div className="mt-3 max-h-64 space-y-2.5 overflow-y-auto text-xs leading-relaxed text-[var(--text-secondary)]">
              <p>
                <strong>1. Uso educativo:</strong> O DestravaFIT oferece orientações visuais e
                organização de treinos para apoio na academia e não substitui avaliação médica ou
                acompanhamento de profissional de Educação Física.
              </p>
              <p>
                <strong>2. Privacidade e isolamento de dados:</strong> Seus dados pessoais (nome,
                e-mail, fichas, plano semanal, favoritos, cargas e histórico) são armazenados de
                forma vinculada exclusivamente à sua conta e protegidos contra acesso de terceiros.
              </p>
              <p>
                <strong>3. Segurança da senha:</strong> Sua senha é protegida com criptografia
                unidirecional segura no servidor e nunca é armazenada em texto puro.
              </p>
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <Button variant="outline" size="md" onClick={() => setShowTermsModal(false)}>
                Fechar
              </Button>
              <Button
                variant="primary"
                size="md"
                onClick={() => {
                  setAcceptedTerms(true);
                  setShowTermsModal(false);
                }}
              >
                Aceitar termos
              </Button>
            </div>
          </div>
        </div>
      )}
    </AuthLayout>
  );
}
