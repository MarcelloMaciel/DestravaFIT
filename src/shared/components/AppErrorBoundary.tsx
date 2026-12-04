import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw, Trash2 } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class AppErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('AppErrorBoundary capturou erro inesperado:', error, info);
  }

  private handleReload = () => {
    window.location.reload();
  };

  private handleSafeReset = () => {
    try {
      window.localStorage.removeItem('destravafit.active_session.v1');
      window.localStorage.removeItem('destravafit.rest_timer.v1');
    } catch {
      // Ignorado
    }
    window.location.href = '/';
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-[var(--bg-app)] px-5 py-10 text-[var(--text-primary)]">
        <div className="w-full max-w-md rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-center shadow-lg">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
            <AlertTriangle className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-xl font-extrabold">Ops! Algo inesperado aconteceu</h1>
          <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
            Suas fichas salvas estão seguras. Recarregue o aplicativo ou limpe apenas a
            sessão temporária para continuar treinando.
          </p>
          <div className="mt-5 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-4 font-bold text-[var(--accent-contrast)] cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              Recarregar aplicativo
            </button>
            <button
              type="button"
              onClick={this.handleSafeReset}
              className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 text-sm font-semibold text-[var(--text-primary)] cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
              Limpar apenas sessão temporária
            </button>
          </div>
        </div>
      </div>
    );
  }
}
