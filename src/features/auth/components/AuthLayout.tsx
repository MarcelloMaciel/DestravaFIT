import type { ReactNode } from 'react';
import { CheckCircle2, Dumbbell, Moon, ShieldCheck, Sparkles, Sun } from 'lucide-react';
import { useTheme } from '@/app/providers/themeContext';
import { Button } from '@/shared/components/Button';

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
}

const DESKTOP_HIGHLIGHTS = [
  '90 exercícios com demonstrações anatômicas HD e múltiplos ângulos',
  'Plano personalizado inteligente de 2 a 5 dias com controle de cardio',
  'Histórico, cargas, favoritos e fichas isolados na sua conta pessoal',
];

export function AuthLayout({ title, subtitle, children, footer }: AuthLayoutProps) {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="flex min-h-[100dvh] flex-col justify-between bg-[var(--bg-app)] py-5 safe-top safe-bottom safe-x lg:py-8">
      {/* Barra superior discreta com alternador de tema */}
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between">
        <div className="hidden items-center gap-2.5 lg:flex">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-emerald-400 shadow-xs dark:bg-emerald-500/15 dark:ring-1 dark:ring-emerald-400/30">
            <Dumbbell className="h-5 w-5" aria-hidden="true" />
          </div>
          <span className="text-base font-extrabold tracking-tight text-[var(--text-primary)]">
            DestravaFIT
          </span>
        </div>

        <div className="ml-auto">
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
      </div>

      {/* Área central: 1 coluna compacta no iPhone/Mobile, 2 colunas proporcionais no Desktop */}
      <div className="mx-auto my-4 w-full max-w-md lg:my-8 lg:grid lg:max-w-5xl lg:grid-cols-12 lg:items-center lg:gap-10">
        {/* Painel editorial exclusivo Desktop */}
        <section
          aria-label="Sobre o DestravaFIT"
          className="hidden lg:col-span-6 lg:flex lg:flex-col lg:justify-center lg:space-y-6 lg:pr-4"
        >
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[var(--accent)]/12 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[var(--accent)]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Plataforma visual de treino
          </span>

          <div className="space-y-3">
            <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-[var(--text-primary)] xl:text-4xl">
              Treine com segurança, técnica clara e plano feito para você.
            </h2>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)] xl:text-base">
              Acesse sua conta no computador ou no iPhone com a mesma biblioteca anatômica,
              fichas personalizadas e progresso sincronizado.
            </p>
          </div>

          <ul className="space-y-3">
            {DESKTOP_HIGHLIGHTS.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 px-4 py-3 text-sm font-medium text-[var(--text-primary)] shadow-xs"
              >
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Coluna do formulário */}
        <div className="w-full lg:col-span-6 lg:mx-auto lg:max-w-md">
          {/* Identidade visual DestravaFIT (Mobile / Tablet) */}
          <div className="mb-5 flex flex-col items-center text-center lg:hidden">
            <div className="mb-2.5 flex h-13 w-13 items-center justify-center rounded-2xl bg-slate-900 text-emerald-400 shadow-md ring-2 ring-emerald-500/30 dark:bg-emerald-500/15">
              <Dumbbell className="h-6 w-6" aria-hidden="true" />
            </div>
            <span className="text-xl font-extrabold tracking-tight text-[var(--text-primary)]">
              DestravaFIT
            </span>
            <p className="mt-0.5 max-w-xs text-xs font-medium text-[var(--text-muted)]">
              Treinos personalizados, execução visual HD e progresso salvo na sua conta
            </p>
          </div>

          {/* Cartão principal */}
          <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-sm sm:p-7">
            <header className="mb-5">
              <h1 className="fluid-page-title font-extrabold tracking-tight text-[var(--text-primary)]">
                {title}
              </h1>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">{subtitle}</p>
            </header>

            {children}
          </section>

          {footer && (
            <div className="mt-5 text-center text-sm text-[var(--text-secondary)]">{footer}</div>
          )}
        </div>
      </div>

      <footer className="mx-auto flex w-full max-w-5xl items-center justify-center gap-1.5 pb-2 text-center text-xs text-[var(--text-muted)]">
        <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
        <span>Seus dados, treinos e histórico ficam protegidos e isolados na sua conta.</span>
      </footer>
    </div>
  );
}
