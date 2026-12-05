import { NavLink, useLocation } from 'react-router-dom';
import { ClipboardList, PlayCircle, Search, Sparkles, User } from 'lucide-react';
import { useAuthStore } from '@/features/auth/store/useAuthStore';
import { useWorkoutStore } from '@/features/workouts/store/useWorkoutStore';

const AUTH_PATHS = ['/login', '/cadastro', '/recuperar-senha', '/redefinir-senha'];

export function BottomNav() {
  const location = useLocation();
  const authStatus = useAuthStore((s) => s.status);
  const activeSession = useWorkoutStore((s) => s.activeSession);
  const restTimer = useWorkoutStore((s) => s.restTimer);

  if (authStatus !== 'authenticated' || AUTH_PATHS.some((p) => location.pathname.startsWith(p))) {
    return null;
  }

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex min-h-[52px] flex-1 flex-col items-center justify-center gap-1 rounded-xl px-1.5 py-1.5 text-[11px] font-semibold transition-colors ${
      isActive
        ? 'text-[var(--accent)]'
        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
    }`;

  return (
    <nav
      aria-label="Navegação principal"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-md safe-bottom"
    >
      <div className="mx-auto flex max-w-xl items-center justify-around px-2 py-1.5">
        <NavLink to="/" end className={linkClass}>
          <Search className="h-5 w-5" />
          <span>Exercícios</span>
        </NavLink>

        <NavLink to="/plano" className={linkClass}>
          <Sparkles className="h-5 w-5" />
          <span>Meu Plano</span>
        </NavLink>

        <NavLink to="/treinos" className={linkClass}>
          <ClipboardList className="h-5 w-5" />
          <span>Treinos</span>
        </NavLink>

        {activeSession && (
          <NavLink
            to={`/treino/${activeSession.workoutId}/ativo`}
            className={linkClass}
          >
            <span className="relative">
              <PlayCircle className="h-5 w-5" />
              <span
                className={`absolute -top-0.5 -right-1 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-[var(--bg-surface)] ${
                  restTimer.isRunning ? 'animate-ping' : ''
                }`}
              />
            </span>
            <span>Ativo</span>
          </NavLink>
        )}

        <NavLink to="/perfil" className={linkClass}>
          <User className="h-5 w-5" />
          <span>Perfil</span>
        </NavLink>
      </div>
    </nav>
  );
}
