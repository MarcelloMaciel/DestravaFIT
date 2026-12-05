import { useEffect, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  ClipboardList,
  Dumbbell,
  Info,
  LogOut,
  Menu,
  Moon,
  PlayCircle,
  Search,
  Sparkles,
  Sun,
  User,
  X,
} from 'lucide-react';
import { useTheme } from '@/app/providers/themeContext';
import { useAuthStore } from '@/features/auth/store/useAuthStore';
import { useWorkoutStore } from '@/features/workouts/store/useWorkoutStore';
import { Button } from '@/shared/components/Button';
import { useDeviceLayout } from '@/shared/hooks/useDeviceLayout';
import { triggerHapticTap } from '@/shared/platform/nativeBridge';

interface MobileNavShellProps {
  onOpenSafetyInfo: () => void;
}

function getInitials(name?: string): string {
  const parts = (name ?? '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'DF';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function resolvePageLabel(pathname: string): string {
  if (pathname === '/') return 'Exercícios';
  if (pathname.startsWith('/exercicio/')) return 'Demonstração';
  if (pathname.startsWith('/plano')) return 'Meu Plano';
  if (pathname.startsWith('/treino/') && pathname.includes('/ativo')) return 'Modo Treino';
  if (pathname.startsWith('/treinos')) return 'Meus Treinos';
  if (pathname.startsWith('/perfil')) return 'Perfil';
  return 'DestravaFIT';
}

/**
 * Cabeçalho mobile compacto + Drawer Navigation lateral exclusivo para iPhone/iOS.
 * Não interfere na versão Desktop (que utiliza DesktopSidebar).
 */
export function MobileNavDrawer({ onOpenSafetyInfo }: MobileNavShellProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const layout = useDeviceLayout();
  const { theme, toggleTheme } = useTheme();

  const user = useAuthStore((s) => s.user);
  const profile = useAuthStore((s) => s.profile);
  const logout = useAuthStore((s) => s.logout);

  const activeSession = useWorkoutStore((s) => s.activeSession);
  const restTimer = useWorkoutStore((s) => s.restTimer);
  const savedPlan = useWorkoutStore((s) => s.savedPlan);
  const userWorkoutsCount = useWorkoutStore((s) => s.userWorkouts.length);

  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  // Fecha automaticamente ao trocar de rota
  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  // Trava scroll do body e permite fechar com Escape
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  if (layout.isDesktop) {
    return null;
  }

  const displayName = profile?.fullName || user?.fullName || 'Atleta';
  const currentSection = resolvePageLabel(location.pathname);

  const drawerLinkClass = ({ isActive }: { isActive: boolean }) =>
    `df-chip flex min-h-[48px] items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-bold ${
      isActive
        ? 'bg-[var(--accent)] text-[var(--accent-contrast)] shadow-xs'
        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]'
    }`;

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    setOpen(false);
    await logout();
    navigate('/login', { replace: true });
    setLoggingOut(false);
  };

  return (
    <>
      {/* Barra superior compacta exclusiva da versão Mobile/iPhone */}
      <header
        data-testid="mobile-top-bar"
        className="sticky top-0 z-30 border-b border-[var(--border-subtle)]/80 bg-[var(--bg-surface)]/95 backdrop-blur-md safe-top"
        style={{
          paddingLeft: 'max(0.75rem, env(safe-area-inset-left, 0px))',
          paddingRight: 'max(0.75rem, env(safe-area-inset-right, 0px))',
        }}
      >
        <div
          className={`mx-auto flex max-w-3xl items-center justify-between gap-2 ${
            layout.isCompactLandscape ? 'min-h-[46px] py-1' : 'min-h-[54px] py-1.5'
          }`}
        >
          <div className="flex min-w-0 items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              haptic
              data-testid="mobile-menu-button"
              aria-label="Abrir menu de navegação"
              aria-expanded={open}
              aria-controls="mobile-nav-drawer"
              onClick={() => setOpen(true)}
              className="shrink-0"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </Button>

            <div className="flex min-w-0 items-center gap-2">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-emerald-400 shadow-xs dark:bg-emerald-500/15 dark:ring-1 dark:ring-emerald-400/30">
                <Dumbbell className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-extrabold leading-tight tracking-tight text-[var(--text-primary)]">
                  DestravaFIT
                </p>
                <p className="truncate text-[11px] font-semibold leading-tight text-[var(--text-muted)]">
                  {currentSection}
                </p>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              haptic
              aria-label="Aviso educativo e segurança"
              onClick={onOpenSafetyInfo}
            >
              <Info className="h-5 w-5" aria-hidden="true" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              haptic
              aria-label={theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'}
              onClick={toggleTheme}
            >
              {theme === 'dark' ? (
                <Sun className="h-5 w-5 text-amber-400" aria-hidden="true" />
              ) : (
                <Moon className="h-5 w-5 text-slate-700" aria-hidden="true" />
              )}
            </Button>
          </div>
        </div>
      </header>

      {/* Drawer Navigation Lateral (entra suavemente pela esquerda com fundo sobreposto) */}
      {open && (
        <div
          id="mobile-nav-drawer"
          data-testid="mobile-nav-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Menu de navegação"
          className="fixed inset-0 z-50 flex"
        >
          {/* Backdrop escuro clicável para fechar */}
          <div
            data-testid="mobile-drawer-backdrop"
            aria-hidden="true"
            onClick={() => setOpen(false)}
            className="df-backdrop-enter fixed inset-0 bg-slate-950/60 backdrop-blur-[2px]"
          />

          {/* Painel lateral respeitando todas as áreas seguras do iPhone */}
          <aside
            className="df-drawer-enter relative z-10 flex h-[100dvh] w-[min(84vw,320px)] flex-col justify-between border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl safe-top safe-bottom"
            style={{
              paddingLeft: 'max(1rem, env(safe-area-inset-left, 0px))',
              paddingRight: '1rem',
            }}
          >
            {/* Cabeçalho do Drawer */}
            <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] py-3.5">
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-emerald-400 shadow-xs dark:bg-emerald-500/15 dark:ring-1 dark:ring-emerald-400/30">
                  <Dumbbell className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-base font-extrabold tracking-tight text-[var(--text-primary)]">
                    DestravaFIT
                  </p>
                  <p className="truncate text-xs font-medium text-[var(--text-muted)]">
                    Menu principal
                  </p>
                </div>
              </div>

              <Button
                variant="ghost"
                size="icon"
                haptic
                aria-label="Fechar menu de navegação"
                onClick={() => setOpen(false)}
                className="shrink-0"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </Button>
            </div>

            {/* Links de todas as abas existentes */}
            <nav
              aria-label="Menu lateral mobile"
              className="flex-1 space-y-1.5 overflow-y-auto overscroll-contain py-4"
            >
              <NavLink
                to="/"
                end
                className={drawerLinkClass}
                onClick={() => {
                  void triggerHapticTap();
                  setOpen(false);
                }}
              >
                <Search className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span className="flex-1 truncate">Exercícios</span>
              </NavLink>

              <NavLink
                to="/plano"
                className={drawerLinkClass}
                onClick={() => {
                  void triggerHapticTap();
                  setOpen(false);
                }}
              >
                <Sparkles className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span className="flex-1 truncate">Meu Plano</span>
                {savedPlan && (
                  <span className="rounded-full bg-black/10 px-2 py-0.5 text-[11px] font-extrabold dark:bg-white/15">
                    {savedPlan.workouts.length}d
                  </span>
                )}
              </NavLink>

              <NavLink
                to="/treinos"
                className={drawerLinkClass}
                onClick={() => {
                  void triggerHapticTap();
                  setOpen(false);
                }}
              >
                <ClipboardList className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span className="flex-1 truncate">Treinos</span>
                {userWorkoutsCount > 0 && (
                  <span className="rounded-full bg-black/10 px-2 py-0.5 text-[11px] font-extrabold dark:bg-white/15">
                    {userWorkoutsCount}
                  </span>
                )}
              </NavLink>

              {activeSession && (
                <NavLink
                  to={`/treino/${activeSession.workoutId}/ativo`}
                  className={drawerLinkClass}
                  onClick={() => {
                    void triggerHapticTap();
                    setOpen(false);
                  }}
                >
                  <span className="relative shrink-0">
                    <PlayCircle className="h-5 w-5" aria-hidden="true" />
                    <span
                      className={`absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-[var(--bg-surface)] ${
                        restTimer.isRunning ? 'animate-ping' : ''
                      }`}
                    />
                  </span>
                  <span className="flex-1 truncate">Treino Ativo</span>
                </NavLink>
              )}

              <NavLink
                to="/perfil"
                className={drawerLinkClass}
                onClick={() => {
                  void triggerHapticTap();
                  setOpen(false);
                }}
              >
                <User className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span className="flex-1 truncate">Perfil</span>
              </NavLink>
            </nav>

            {/* Rodapé do Drawer: Conta + Tema + Segurança + Sair */}
            <div className="space-y-2.5 border-t border-[var(--border-subtle)] py-4">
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

              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="outline"
                  size="md"
                  haptic
                  onClick={toggleTheme}
                  className="w-full text-xs"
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
                  variant="outline"
                  size="md"
                  haptic
                  onClick={() => {
                    setOpen(false);
                    onOpenSafetyInfo();
                  }}
                  className="w-full text-xs"
                >
                  <Info className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                  <span>Segurança</span>
                </Button>
              </div>

              <Button
                variant="outline"
                size="md"
                haptic
                disabled={loggingOut}
                onClick={() => void handleLogout()}
                className="w-full border-rose-500/40 text-xs text-rose-700 hover:bg-rose-500/10 dark:text-rose-300"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>{loggingOut ? 'Saindo…' : 'Sair da conta'}</span>
              </Button>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
