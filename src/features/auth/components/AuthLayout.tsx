import type { ReactNode } from 'react';
import { Dumbbell, Moon, ShieldCheck, Sun } from 'lucide-react';
import { useTheme } from '@/app/providers/themeContext';
import { Button } from '@/shared/components/Button';

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
}

export function AuthLayout({ title, subtitle, children, footer }: AuthLayoutProps) {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="flex min-h-[100dvh] flex-col justify-between bg-[var(--bg-app)] px-4 py-6 safe-top safe-bottom">
      <div className="mx-auto flex w-full max-w-md justify-end">
        <Button
          variant="ghost"
          size="icon"
          haptic
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro'}
          title={theme === 'dark' ? 'Tema claro' : 'Tema escuro'}
        >
          {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </Button>
      </div>

      <div className="mx-auto my-4 w-full max-w-md">
        {/* Identidade visual DestravaFIT */}
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-900 text-emerald-400 shadow-md ring-2 ring-emerald-500/30 dark:bg-emerald-500/15">
            <Dumbbell className="h-7 w-7" />
          </div>
          <span className="text-xl font-extrabold tracking-tight text-[var(--text-primary)]">
            DestravaFIT
          </span>
          <p className="mt-0.5 text-xs font-medium text-[var(--text-muted)]">
            Treinos personalizados, execução visual HD e progresso salvo na sua conta
          </p>
        </div>

        {/* Cartão principal */}
        <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-sm">
          <header className="mb-5">
            <h1 className="text-xl font-extrabold tracking-tight text-[var(--text-primary)]">
              {title}
            </h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">{subtitle}</p>
          </header>

          {children}
        </section>

        {footer && <div className="mt-5 text-center text-sm text-[var(--text-secondary)]">{footer}</div>}
      </div>

      <footer className="mx-auto flex w-full max-w-md items-center justify-center gap-1.5 pb-2 text-center text-xs text-[var(--text-muted)]">
        <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--accent)]" />
        <span>Seus dados, treinos e histórico ficam protegidos e isolados na sua conta.</span>
      </footer>
    </div>
  );
}
