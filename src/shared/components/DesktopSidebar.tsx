import { NavLink } from 'react-router-dom';
import {
  ClipboardList,
  Dumbbell,
  Info,
  Moon,
  PlayCircle,
  Search,
  Sparkles,
  Sun,
  User,
} from 'lucide-react';
import { useTheme } from '@/app/providers/themeContext';
import { useAuthStore } from '@/features/auth/store/useAuthStore';
import { useWorkoutStore } from '@/features/workouts/store/useWorkoutStore';
import { Button } from '@/shared/components/Button';

interface DesktopSidebarProps {
  onOpenSafetyInfo: () => void;
}

function getInitials(name?: string): string {
  const parts = (name ?? '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'DF';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function DesktopSidebar({ onOpenSafetyInfo }: DesktopSidebarProps) {
  const { theme, toggleTheme } = useTheme();
  const user = useAuthStore((s) => s.user);
  const profile = useAuthStore((s) => s.profile);
  const activeSession = useWorkoutStore((s) => s.activeSession);
  const restTimer = useWorkoutStore((s) => s.restTimer);
  const savedPlan = useWorkoutStore((s) => s.savedPlan);
  const userWorkoutsCount = useWorkoutStore((s) => s.userWorkouts.length);

  const displayName = profile?.fullName || user?.fullName || 'Atleta';

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `group flex min-h-[44px] items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-bold transition-all ${
      isActive
        ? 'bg-[var(--accent)] text-[var(--accent-contrast)] shadow-xs'
        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]'
    }`;

  return (
    <aside
      data-testid="desktop-sidebar"
      aria-label="Menu lateral do aplicativo"
      className="sticky top-0 flex h-[100dvh] w-[var(--desktop-sidebar-width)] shrink-0 flex-col justify-between border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-5"
    >
      <div className="space-y-6 overflow-y-auto pr-0.5">
        {/* Identidade visual DestravaFIT */}
        <div className="flex items-center gap-3 px-1">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-emerald-400 shadow-xs dark:bg-emerald-500/15 dark:ring-1 dark:ring-emerald-400/30">
            <Dumbbell className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-base font-extrabold tracking-tight text-[var(--text-primary)]">
              DestravaFIT
            </p>
            <p className="truncate text-[11px] font-medium text-[var(--text-muted)]">
              Guia Visual de Treinos
            </p>
          </div>
        </div>

        {/* Navegação principal Desktop */}
        <nav aria-label="Navegação principal" className="space-y-1.5">
          <p className="px-3 pb-1 text-[11px] font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
            Navegação
          </p>

          <NavLink to="/" end className={navLinkClass}>
            <Search className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
            <span>Exercícios</span>
          </NavLink>

          <NavLink to="/plano" className={navLinkClass}>
            <Sparkles className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
            <span className="flex-1 truncate">Meu Plano</span>
            {savedPlan && (
              <span className="rounded-full bg-black/10 px-2 py-0.5 text-[10px] font-extrabold dark:bg-white/15">
                {savedPlan.workouts.length}d
              </span>
            )}
          </NavLink>

          <NavLink to="/treinos" className={navLinkClass}>
            <ClipboardList className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
            <span className="flex-1 truncate">Treinos</span>
            {userWorkoutsCount > 0 && (
              <span className="rounded-full bg-black/10 px-2 py-0.5 text-[10px] font-extrabold dark:bg-white/15">
                {userWorkoutsCount}
              </span>
            )}
          </NavLink>

          {activeSession && (
            <NavLink
              to={`/treino/${activeSession.workoutId}/ativo`}
              className={navLinkClass}
            >
              <span className="relative shrink-0">
                <PlayCircle className="h-[18px] w-[18px]" aria-hidden="true" />
                <span
                  className={`absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-emerald-400 ring-2 ring-[var(--bg-surface)] ${
                    restTimer.isRunning ? 'animate-ping' : ''
                  }`}
                />
              </span>
              <span className="flex-1 truncate">Treino Ativo</span>
            </NavLink>
          )}

          <NavLink to="/perfil" className={navLinkClass}>
            <User className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
            <span>Perfil</span>
          </NavLink>
        </nav>
      </div>

      {/* Rodapé da Sidebar: Conta + Aparência + Segurança */}
      <div className="space-y-2.5 border-t border-[var(--border-subtle)] pt-4">
        <div className="flex items-center gap-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)]/70 px-3 py-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)]/15 text-xs font-extrabold text-[var(--accent)]">
            {getInitials(displayName)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-extrabold text-[var(--text-primary)]">
              {displayName}
            </p>
            <p className="truncate text-[11px] text-[var(--text-muted)]">Conta conectada</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <Button
            variant="outline"
            size="md"
            haptic
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'}
            className="flex-1 text-xs"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />
                <span>Claro</span>
              </>
            ) : (
              <>
                <Moon className="h-4 w-4 text-slate-700" aria-hidden="true" />
                <span>Escuro</span>
              </>
            )}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Aviso educativo e segurança"
            title="Aviso educativo e segurança"
            onClick={onOpenSafetyInfo}
          >
            <Info className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </aside>
  );
}
