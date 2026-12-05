import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  Database,
  History,
  Info,
  KeyRound,
  LogOut,
  Moon,
  Save,
  ShieldCheck,
  Sun,
  User,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useTheme } from '@/app/providers/themeContext';
import {
  DIFFICULTIES,
  DIFFICULTY_META,
  SPECIFIC_MUSCLES,
  SPECIFIC_MUSCLE_META,
  type Difficulty,
} from '@/domain/models/exercise';
import { StrongPasswordSchema } from '@/domain/models/user';
import { PasswordInput } from '@/features/auth/components/PasswordInput';
import { useAuthStore } from '@/features/auth/store/useAuthStore';
import { useWorkoutStore } from '@/features/workouts/store/useWorkoutStore';
import { Button } from '@/shared/components/Button';

interface ProfilePageProps {
  onOpenSafetyInfo: () => void;
}

const GOAL_OPTIONS: Array<{ value: string; label: string }> = [
  { value: 'hipertrofia', label: 'Hipertrofia (Ganho de massa)' },
  { value: 'emagrecimento', label: 'Emagrecimento & Definição' },
  { value: 'forca', label: 'Ganho de força' },
  { value: 'condicionamento', label: 'Condicionamento físico' },
  { value: 'manutencao', label: 'Manutenção & Saúde' },
  { value: 'iniciante_adaptacao', label: 'Adaptação (Iniciante)' },
  { value: 'gluteos_pernas', label: 'Foco Glúteos & Pernas' },
  { value: 'superiores_postura', label: 'Superiores & Postura' },
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'DF';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatDatePt(iso?: string): string {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return iso;
  }
}

export function ProfilePage({ onOpenSafetyInfo }: ProfilePageProps) {
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();

  const user = useAuthStore((s) => s.user);
  const profile = useAuthStore((s) => s.profile);
  const backendMode = useAuthStore((s) => s.backendMode);
  const updateProfile = useAuthStore((s) => s.updateProfile);
  const changePassword = useAuthStore((s) => s.changePassword);
  const logout = useAuthStore((s) => s.logout);

  const savedPlan = useWorkoutStore((s) => s.savedPlan);
  const userWorkouts = useWorkoutStore((s) => s.userWorkouts);
  const workoutHistory = useWorkoutStore((s) => s.workoutHistory);
  const favoriteExerciseIds = useWorkoutStore((s) => s.favoriteExerciseIds);
  const planHistory = useWorkoutStore((s) => s.planHistory);
  const activityLog = useWorkoutStore((s) => s.activityLog);

  const [fullName, setFullName] = useState(profile?.fullName ?? user?.fullName ?? '');
  const [fitnessGoal, setFitnessGoal] = useState(profile?.fitnessGoal ?? 'hipertrofia');
  const [experienceLevel, setExperienceLevel] = useState<Difficulty>(
    profile?.experienceLevel ?? 'iniciante',
  );
  const [priorityMuscles, setPriorityMuscles] = useState<string[]>(
    profile?.priorityMuscles ?? [],
  );
  const [restTimerSound, setRestTimerSound] = useState<boolean>(
    profile?.preferences.restTimerSound ?? true,
  );

  const [savingProfile, setSavingProfile] = useState(false);
  const [profileFeedback, setProfileFeedback] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);

  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordFeedback, setPasswordFeedback] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setFullName(profile.fullName);
    setFitnessGoal(profile.fitnessGoal);
    setExperienceLevel(profile.experienceLevel);
    setPriorityMuscles(profile.priorityMuscles);
    setRestTimerSound(profile.preferences.restTimerSound);
  }, [profile]);

  const togglePriorityMuscle = (muscle: string) => {
    setPriorityMuscles((prev) =>
      prev.includes(muscle) ? prev.filter((m) => m !== muscle) : [...prev, muscle].slice(0, 6),
    );
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setProfileFeedback(null);
    setProfileError(null);

    if (fullName.trim().length < 2) {
      setProfileError('Informe um nome válido (mínimo 2 caracteres).');
      return;
    }

    setSavingProfile(true);
    try {
      await updateProfile({
        fullName: fullName.trim(),
        fitnessGoal,
        experienceLevel,
        priorityMuscles,
        preferences: {
          theme,
          restTimerSound,
        },
      });
      setProfileFeedback('Perfil e preferências salvos na sua conta!');
    } catch (err) {
      setProfileError(err instanceof Error ? err.message : 'Erro ao salvar perfil.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangeTheme = async (nextTheme: 'light' | 'dark') => {
    setTheme(nextTheme);
    try {
      await updateProfile({ preferences: { theme: nextTheme } });
    } catch {
      // Tema já aplicado visualmente
    }
  };

  const handleToggleSound = async () => {
    const nextSound = !restTimerSound;
    setRestTimerSound(nextSound);
    try {
      await updateProfile({ preferences: { restTimerSound: nextSound } });
    } catch {
      // Ignorado
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordFeedback(null);

    if (!currentPassword) {
      setPasswordError('Informe sua senha atual.');
      return;
    }
    const parsed = StrongPasswordSchema.safeParse(newPassword);
    if (!parsed.success) {
      setPasswordError(parsed.error.issues[0]?.message ?? 'Informe uma nova senha forte.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPasswordError('As novas senhas não coincidem.');
      return;
    }

    setSavingPassword(true);
    try {
      const msg = await changePassword(currentPassword, newPassword);
      setPasswordFeedback(msg);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setShowPasswordForm(false);
    } catch (err) {
      setPasswordError(err instanceof Error ? err.message : 'Não foi possível alterar a senha.');
    } finally {
      setSavingPassword(false);
    }
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    await logout();
    navigate('/login', { replace: true });
  };

  const displayName = profile?.fullName || user?.fullName || 'Atleta';
  const displayEmail = profile?.email || user?.email || '';

  return (
    <div className="mx-auto w-full max-w-5xl space-y-5 pt-4 pb-nav-safe safe-top safe-x lg:space-y-6 lg:pt-6">
      {/* Cabeçalho do Perfil */}
      <header className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-xs lg:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex min-w-0 items-center gap-3.5">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[var(--accent)] text-lg font-extrabold text-[var(--accent-contrast)] shadow-xs">
              {getInitials(displayName)}
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="fluid-section-title truncate font-extrabold text-[var(--text-primary)]">
                {displayName}
              </h1>
              <p className="truncate text-xs font-medium text-[var(--text-secondary)] sm:text-sm">
                {displayEmail}
              </p>
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                  <Database className="h-3 w-3" />
                  {backendMode === 'supabase' ? 'Supabase Cloud (RLS)' : 'Banco SQLite Isolado'}
                </span>
                <span className="text-[11px] text-[var(--text-muted)]">
                  Desde {formatDatePt(profile?.createdAt ?? user?.createdAt)}
                </span>
              </div>
            </div>
          </div>

          {/* Métricas individuais da conta */}
          <div className="grid grid-cols-3 gap-2 border-t border-[var(--border-subtle)] pt-3.5 text-center md:w-72 md:shrink-0 md:border-t-0 md:pt-0">
            <div className="rounded-xl bg-[var(--bg-surface-muted)] p-2.5">
              <p className="text-base font-extrabold text-[var(--text-primary)]">
                {userWorkouts.length}
              </p>
              <p className="text-[11px] font-semibold text-[var(--text-muted)]">Fichas</p>
            </div>
            <div className="rounded-xl bg-[var(--bg-surface-muted)] p-2.5">
              <p className="text-base font-extrabold text-[var(--text-primary)]">
                {workoutHistory.length}
              </p>
              <p className="text-[11px] font-semibold text-[var(--text-muted)]">Concluídos</p>
            </div>
            <div className="rounded-xl bg-[var(--bg-surface-muted)] p-2.5">
              <p className="text-base font-extrabold text-[var(--text-primary)]">
                {favoriteExerciseIds.length}
              </p>
              <p className="text-[11px] font-semibold text-[var(--text-muted)]">Favoritos</p>
            </div>
          </div>
        </div>
      </header>

      {/* Conteúdo principal: 2 colunas proporcionais no Desktop; empilhado no iPhone */}
      <div className="space-y-5 lg:grid lg:grid-cols-12 lg:items-start lg:gap-6 lg:space-y-0">
        {/* Coluna Esquerda (7/12): Editar Perfil */}
        <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-xs lg:col-span-7 lg:p-6">
          <div className="mb-4 flex items-center gap-2">
            <User className="h-5 w-5 text-[var(--accent)]" />
            <h2 className="text-base font-extrabold text-[var(--text-primary)]">Editar perfil</h2>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            {profileFeedback && (
              <div
                role="status"
                className="flex items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/12 p-3 text-xs font-semibold text-emerald-900 dark:text-emerald-200"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>{profileFeedback}</span>
              </div>
            )}
            {profileError && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-xl border border-rose-500/35 bg-rose-500/12 p-3 text-xs font-semibold text-rose-900 dark:text-rose-200"
              >
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                <span>{profileError}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="profile-name"
                className="mb-1.5 block text-xs font-extrabold uppercase tracking-wide text-[var(--text-secondary)]"
              >
                Nome completo
              </label>
              <input
                id="profile-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="h-12 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] px-3.5 text-base text-[var(--text-primary)] focus:border-[var(--accent)] focus:bg-[var(--bg-surface)] focus:outline-none"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="profile-goal"
                  className="mb-1.5 block text-xs font-extrabold uppercase tracking-wide text-[var(--text-secondary)]"
                >
                  Objetivo físico
                </label>
                <select
                  id="profile-goal"
                  value={fitnessGoal}
                  onChange={(e) => setFitnessGoal(e.target.value)}
                  className="h-12 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] px-3 text-base font-semibold text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none lg:text-sm"
                >
                  {GOAL_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="profile-level"
                  className="mb-1.5 block text-xs font-extrabold uppercase tracking-wide text-[var(--text-secondary)]"
                >
                  Nível de experiência
                </label>
                <select
                  id="profile-level"
                  value={experienceLevel}
                  onChange={(e) => setExperienceLevel(e.target.value as Difficulty)}
                  className="h-12 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] px-3 text-base font-semibold text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none lg:text-sm"
                >
                  {DIFFICULTIES.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {DIFFICULTY_META[lvl].label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <p className="mb-1.5 text-xs font-extrabold uppercase tracking-wide text-[var(--text-secondary)]">
                Grupos musculares prioritários ({priorityMuscles.length}/6)
              </p>
              <div className="flex flex-wrap gap-1.5">
                {SPECIFIC_MUSCLES.slice(0, 12).map((muscleId) => {
                  const selected = priorityMuscles.includes(muscleId);
                  return (
                    <button
                      key={muscleId}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => togglePriorityMuscle(muscleId)}
                      className={`min-h-[38px] rounded-full px-3 text-xs font-bold transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                          : 'border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] hover:border-[var(--accent)]'
                      }`}
                    >
                      {SPECIFIC_MUSCLE_META[muscleId].shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="md"
              haptic
              disabled={savingProfile}
              className="w-full"
            >
              <Save className="h-4 w-4" />
              <span>{savingProfile ? 'Salvando…' : 'Salvar alterações do perfil'}</span>
            </Button>
          </form>
        </section>

        {/* Coluna Direita (5/12): Configurações + Histórico + Sair */}
        <div className="space-y-5 lg:col-span-5">
          {/* Configurações da Conta */}
          <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-xs">
            <div className="mb-4 flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-[var(--accent)]" />
              <h2 className="text-base font-extrabold text-[var(--text-primary)]">
                Configurações da conta
              </h2>
            </div>

            <div className="space-y-3">
              {/* Tema individual */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)]/60 p-3">
                <div>
                  <p className="text-sm font-bold text-[var(--text-primary)]">Aparência</p>
                  <p className="text-xs text-[var(--text-muted)]">Salva automaticamente na sua conta</p>
                </div>
                <div className="flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1">
                  <button
                    type="button"
                    aria-pressed={theme === 'light'}
                    onClick={() => void handleChangeTheme('light')}
                    className={`inline-flex min-h-[38px] items-center gap-1 rounded-lg px-2.5 text-xs font-bold cursor-pointer ${
                      theme === 'light'
                        ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                        : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    <Sun className="h-3.5 w-3.5" />
                    Claro
                  </button>
                  <button
                    type="button"
                    aria-pressed={theme === 'dark'}
                    onClick={() => void handleChangeTheme('dark')}
                    className={`inline-flex min-h-[38px] items-center gap-1 rounded-lg px-2.5 text-xs font-bold cursor-pointer ${
                      theme === 'dark'
                        ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                        : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    <Moon className="h-3.5 w-3.5" />
                    Escuro
                  </button>
                </div>
              </div>

              {/* Som do cronômetro */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)]/60 p-3">
                <div>
                  <p className="text-sm font-bold text-[var(--text-primary)]">Som no fim do descanso</p>
                  <p className="text-xs text-[var(--text-muted)]">Alerta sonoro leve no cronômetro</p>
                </div>
                <Button variant="outline" size="md" onClick={() => void handleToggleSound()}>
                  {restTimerSound ? (
                    <>
                      <Volume2 className="h-4 w-4 text-[var(--accent)]" />
                      <span>Ativado</span>
                    </>
                  ) : (
                    <>
                      <VolumeX className="h-4 w-4 text-[var(--text-muted)]" />
                      <span>Silencioso</span>
                    </>
                  )}
                </Button>
              </div>

              {/* Alterar senha */}
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)]/60 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-[var(--text-primary)]">Segurança e senha</p>
                    <p className="text-xs text-[var(--text-muted)]">
                      Atualize sua senha quando desejar
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="md"
                    onClick={() => {
                      setShowPasswordForm((prev) => !prev);
                      setPasswordError(null);
                      setPasswordFeedback(null);
                    }}
                  >
                    <KeyRound className="h-4 w-4" />
                    <span>{showPasswordForm ? 'Cancelar' : 'Alterar senha'}</span>
                  </Button>
                </div>

                {passwordFeedback && (
                  <p
                    role="status"
                    className="mt-2.5 rounded-xl bg-emerald-500/12 p-2.5 text-xs font-semibold text-emerald-800 dark:text-emerald-200"
                  >
                    {passwordFeedback}
                  </p>
                )}

                {showPasswordForm && (
                  <form onSubmit={handleChangePassword} className="mt-3 space-y-3 border-t border-[var(--border-subtle)] pt-3">
                    {passwordError && (
                      <p
                        role="alert"
                        className="rounded-xl bg-rose-500/12 p-2.5 text-xs font-semibold text-rose-800 dark:text-rose-200"
                      >
                        {passwordError}
                      </p>
                    )}
                    <PasswordInput
                      id="profile-curr-pwd"
                      label="Senha atual"
                      value={currentPassword}
                      onChange={setCurrentPassword}
                      autoComplete="current-password"
                      disabled={savingPassword}
                    />
                    <PasswordInput
                      id="profile-new-pwd"
                      label="Nova senha"
                      value={newPassword}
                      onChange={setNewPassword}
                      autoComplete="new-password"
                      showStrength
                      disabled={savingPassword}
                    />
                    <PasswordInput
                      id="profile-confirm-pwd"
                      label="Confirmar nova senha"
                      value={confirmNewPassword}
                      onChange={setConfirmNewPassword}
                      autoComplete="new-password"
                      disabled={savingPassword}
                    />
                    <Button
                      type="submit"
                      variant="primary"
                      size="md"
                      disabled={savingPassword}
                      className="w-full"
                    >
                      {savingPassword ? 'Atualizando senha…' : 'Confirmar nova senha'}
                    </Button>
                  </form>
                )}
              </div>

              <button
                type="button"
                onClick={onOpenSafetyInfo}
                className="flex min-h-[44px] w-full items-center justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-xs font-bold text-[var(--text-secondary)] hover:border-[var(--accent)] cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Info className="h-4 w-4 text-[var(--accent)]" />
                  Rever aviso educativo e de segurança
                </span>
              </button>
            </div>
          </section>

          {/* Histórico de alterações do plano e atividades da conta */}
          {(savedPlan || planHistory.length > 0 || activityLog.length > 0) && (
            <section className="space-y-4 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-xs">
              {planHistory.length > 0 && (
                <div>
                  <div className="mb-2 flex items-center gap-2">
                    <History className="h-4 w-4 text-[var(--accent)]" />
                    <h2 className="text-sm font-extrabold text-[var(--text-primary)]">
                      Histórico de alterações do Meu Plano
                    </h2>
                  </div>
                  <ul className="space-y-1.5 text-xs">
                    {planHistory.slice(0, 5).map((entry) => (
                      <li
                        key={entry.id}
                        className="flex items-center justify-between gap-2 rounded-xl bg-[var(--bg-surface-muted)] px-3 py-2"
                      >
                        <span className="font-semibold text-[var(--text-primary)]">{entry.summary}</span>
                        <span className="shrink-0 text-[11px] text-[var(--text-muted)]">
                          {formatDatePt(entry.createdAt)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {activityLog.length > 0 && (
                <div>
                  <div className="mb-2 flex items-center gap-2">
                    <Activity className="h-4 w-4 text-[var(--accent)]" />
                    <h2 className="text-sm font-extrabold text-[var(--text-primary)]">
                      Atividades recentes da conta
                    </h2>
                  </div>
                  <ul className="space-y-1.5 text-xs">
                    {activityLog.slice(0, 5).map((act) => (
                      <li
                        key={act.id}
                        className="flex items-center justify-between gap-2 rounded-xl bg-[var(--bg-surface-muted)] px-3 py-2"
                      >
                        <span className="text-[var(--text-secondary)]">{act.summary}</span>
                        <span className="shrink-0 text-[11px] text-[var(--text-muted)]">
                          {formatDatePt(act.createdAt)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          )}

          {/* Botão de Sair */}
          <section className="pb-2">
            <Button
              type="button"
              variant="outline"
              size="lg"
              haptic
              disabled={loggingOut}
              onClick={() => void handleLogout()}
              className="w-full border-rose-500/40 text-rose-700 hover:bg-rose-500/10 dark:text-rose-300"
            >
              <LogOut className="h-5 w-5" />
              <span>{loggingOut ? 'Encerrando sessão…' : 'Sair da conta'}</span>
            </Button>
          </section>
        </div>
      </div>
    </div>
  );
}
