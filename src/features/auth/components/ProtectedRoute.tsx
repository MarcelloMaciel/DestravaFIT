import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Dumbbell } from 'lucide-react';
import { useAuthStore } from '@/features/auth/store/useAuthStore';

export function SessionLoadingScreen() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[100dvh] flex-col items-center justify-center gap-3 bg-[var(--bg-app)] px-6 text-center"
    >
      <div className="flex h-14 w-14 animate-pulse items-center justify-center rounded-2xl bg-slate-900 text-emerald-400 shadow-md">
        <Dumbbell className="h-7 w-7" />
      </div>
      <p className="text-sm font-bold text-[var(--text-primary)]">Carregando sua conta…</p>
      <p className="text-xs text-[var(--text-muted)]">Verificando sessão e sincronizando treinos</p>
    </div>
  );
}

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const status = useAuthStore((s) => s.status);
  const location = useLocation();

  if (status === 'loading') {
    return <SessionLoadingScreen />;
  }

  if (status !== 'authenticated') {
    const from = `${location.pathname}${location.search}`;
    return <Navigate to="/login" replace state={{ from }} />;
  }

  return <>{children}</>;
}

export function PublicOnlyRoute({ children }: { children: ReactNode }) {
  const status = useAuthStore((s) => s.status);
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from;

  if (status === 'loading') {
    return <SessionLoadingScreen />;
  }

  if (status === 'authenticated') {
    const target = from && from.startsWith('/') && !from.startsWith('/login') ? from : '/';
    return <Navigate to={target} replace />;
  }

  return <>{children}</>;
}
