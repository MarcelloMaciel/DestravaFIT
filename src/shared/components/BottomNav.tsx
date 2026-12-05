import { NavLink, useLocation } from 'react-router-dom';
import { ClipboardList, PlayCircle, Search, Sparkles, User } from 'lucide-react';
import { useAuthStore } from '@/features/auth/store/useAuthStore';
import { useWorkoutStore } from '@/features/workouts/store/useWorkoutStore';
import { useDeviceLayout } from '@/shared/hooks/useDeviceLayout';

const AUTH_PATHS = ['/login', '/cadastro', '/recuperar-senha', '/redefinir-senha'];

export function BottomNav() {
  const location = useLocation();
  const layout = useDeviceLayout();
  const authStatus = useAuthStore((s) => s.status);
  const activeSession = useWorkoutStore((s) => s.activeSession);
  const restTimer = useWorkoutStore((s) => s.restTimer);

  if (
    layout.isDesktop ||
    layout.keyboardOpen ||
    authStatus !== 'authenticated' ||
    AUTH_PATHS.some((p) => location.pathname.startsWith(p))
  ) {
    return null;
  }

  const compactLandscape = layout.isCompactLandscape;

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex flex-1 items-center justify-center rounded-xl transition-colors font-semibold ${
      compactLandscape
        ? 'min-h-[44px] flex-row gap-1.5 px-2 py-1 text-xs'
        : 'min-h-[50px] flex-col gap-1 px-1.5 py-1.5 text-[11px]'
    } ${
      isActive
        ? 'text-[var(--accent)] bg-[var(--accent)]/10'
        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
    }`;

  return (
    <nav
      data-testid="mobile-bottom-nav"
      aria-label="Navegação principal"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-md safe-bottom"
      style={{
        paddingLeft: 'max(0.5rem, env(safe-area-inset-left, 0px))',
        paddingRight: 'max(0.5rem, env(safe-area-inset-right, 0px))',
      }}
    >
      <div className="mx-auto flex max-w-2xl items-center justify-around gap-1 py-1.5">
        <NavLink to="/" end className={linkClass}>
          <Search className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span className="truncate">Exercícios</span>
        </NavLink>

        <NavLink to="/plano" className={linkClass}>
          <Sparkles className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span className="truncate">Meu Plano</span>
        </NavLink>

        <NavLink to="/treinos" className={linkClass}>
          <ClipboardList className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span className="truncate">Treinos</span>
        </NavLink>

        {activeSession && (
          <NavLink
            to={`/treino/${activeSession.workoutId}/ativo`}
            className={linkClass}
          >
            <span className="relative shrink-0">
              <PlayCircle className="h-5 w-5" aria-hidden="true" />
              <span
                className={`absolute -top-0.5 -right-1 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-[var(--bg-surface)] ${
                  restTimer.isRunning ? 'animate-ping' : ''
                }`}
              />
            </span>
            <span className="truncate">Ativo</span>
          </NavLink>
        )}

        <NavLink to="/perfil" className={linkClass}>
          <User className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span className="truncate">Perfil</span>
        </NavLink>
      </div>
    </nav>
  );
}
