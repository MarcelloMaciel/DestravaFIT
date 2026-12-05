import { useState } from 'react';
import { Check, Eye, EyeOff, Lock } from 'lucide-react';
import { evaluatePasswordStrength } from '@/domain/models/user';

interface PasswordInputProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  autoComplete?: string;
  error?: string | null;
  showStrength?: boolean;
  disabled?: boolean;
}

export function PasswordInput({
  id,
  label,
  value,
  onChange,
  placeholder = 'Digite sua senha',
  autoComplete = 'current-password',
  error,
  showStrength = false,
  disabled = false,
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);
  const strength = showStrength ? evaluatePasswordStrength(value) : null;

  const strengthColors = [
    'bg-slate-300 dark:bg-slate-700',
    'bg-rose-500',
    'bg-amber-500',
    'bg-emerald-500',
    'bg-emerald-600',
  ];

  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-xs font-extrabold uppercase tracking-wide text-[var(--text-secondary)]"
      >
        {label}
      </label>

      <div className="relative flex items-center">
        <Lock
          aria-hidden="true"
          className="pointer-events-none absolute left-3.5 h-4 w-4 text-[var(--text-muted)]"
        />
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`h-12 w-full rounded-xl border bg-[var(--bg-surface-muted)] pr-12 pl-10 text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:bg-[var(--bg-surface)] focus:outline-none disabled:opacity-60 ${
            error ? 'border-rose-500' : 'border-[var(--border-subtle)]'
          }`}
        />
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? `Ocultar ${label.toLowerCase()}` : `Mostrar ${label.toLowerCase()}`}
          title={visible ? 'Ocultar senha' : 'Mostrar senha'}
          className="absolute right-0.5 flex h-11 w-11 items-center justify-center rounded-xl text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] active:scale-95 cursor-pointer"
        >
          {visible ? <EyeOff className="h-[18px] w-[18px]" /> : <Eye className="h-[18px] w-[18px]" />}
        </button>
      </div>

      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400">
          {error}
        </p>
      )}

      {showStrength && strength && value.length > 0 && (
        <div className="mt-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)]/60 p-2.5">
          <div className="flex items-center justify-between text-[11px] font-bold">
            <span className="text-[var(--text-muted)]">Força da senha</span>
            <span className="text-[var(--text-primary)]">{strength.label}</span>
          </div>
          <div className="mt-1.5 grid grid-cols-4 gap-1">
            {[1, 2, 3, 4].map((step) => (
              <span
                key={step}
                className={`h-1.5 rounded-full transition-colors ${
                  strength.score >= step ? strengthColors[strength.score] : 'bg-slate-300/70 dark:bg-slate-700'
                }`}
              />
            ))}
          </div>
          <ul className="mt-2 grid grid-cols-2 gap-1 text-[11px]">
            {[
              { ok: strength.checks.minLength, text: '8+ caracteres' },
              { ok: strength.checks.hasUpper, text: 'Letra maiúscula' },
              { ok: strength.checks.hasLower, text: 'Letra minúscula' },
              { ok: strength.checks.hasDigit, text: 'Número (0–9)' },
            ].map((item) => (
              <li
                key={item.text}
                className={`flex items-center gap-1 font-semibold ${
                  item.ok ? 'text-emerald-700 dark:text-emerald-400' : 'text-[var(--text-muted)]'
                }`}
              >
                <Check className={`h-3 w-3 ${item.ok ? 'opacity-100' : 'opacity-30'}`} />
                <span>{item.text}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
