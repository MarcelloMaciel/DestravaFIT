import type {
  AuthUser,
  PlanChangeType,
  PlanHistoryEntry,
  UserAccountSnapshot,
  UserActivityEntry,
  UserPreferences,
  UserProfile,
} from '@/domain/models/user';
import { DEFAULT_USER_PREFERENCES } from '@/domain/models/user';
import type {
  ActiveWorkoutSession,
  CompletedWorkoutRecord,
  Workout,
} from '@/domain/models/workout';
import type { GeneratedPlan } from '@/features/planner/planGenerator';
import { getSupabaseClient, isSupabaseConfigured } from '@/shared/platform/supabaseClient';
import type { LegacyLocalPayload } from '@/features/auth/utils/legacyLocalData';

export type AuthBackendMode = 'supabase' | 'api';

export interface AuthSessionResult {
  user: AuthUser;
  profile: UserProfile | null;
  requiresEmailConfirmation?: boolean;
}

export interface ForgotPasswordResult {
  ok: boolean;
  message: string;
  devResetToken?: string;
}

export interface LegacyMigrationResult {
  importedWorkouts: number;
  importedHistory: number;
  importedFavorites: number;
  importedWeights: number;
  importedPlan: boolean;
  snapshot: UserAccountSnapshot;
}

const API_REFRESH_TOKEN_STORAGE_KEY = 'destravafit.session_refresh.v2';

let memoryAccessToken: string | null = null;
let runtimeApiBaseOverride: string | null = null;

export function setApiBaseUrlOverride(baseUrl: string | null): void {
  runtimeApiBaseOverride = baseUrl ? baseUrl.replace(/\/+$/, '') : null;
}

export function clearInMemoryAuthTokens(): void {
  memoryAccessToken = null;
}

export function getActiveBackendMode(): AuthBackendMode {
  return isSupabaseConfigured() ? 'supabase' : 'api';
}

function getApiBase(): string {
  if (runtimeApiBaseOverride) return runtimeApiBaseOverride;
  const envBase = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim();
  return envBase ? envBase.replace(/\/+$/, '') : '';
}

function readStoredRefreshToken(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(API_REFRESH_TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

function writeStoredRefreshToken(token: string | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (!token) {
      window.localStorage.removeItem(API_REFRESH_TOKEN_STORAGE_KEY);
    } else {
      window.localStorage.setItem(API_REFRESH_TOKEN_STORAGE_KEY, token);
    }
  } catch {
    // Ignorado em storage restrito
  }
}

async function apiRequest<T>(
  path: string,
  init: RequestInit = {},
  allowRetryRefresh = true,
): Promise<T> {
  const url = `${getApiBase()}${path}`;
  const headers = new Headers(init.headers);
  if (!headers.has('Content-Type') && init.body !== undefined) {
    headers.set('Content-Type', 'application/json');
  }
  if (memoryAccessToken && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${memoryAccessToken}`);
  }

  let response: Response;
  try {
    response = await fetch(url, {
      ...init,
      headers,
      credentials: 'include',
    });
  } catch {
    throw new Error(
      'Não foi possível conectar ao servidor de autenticação. Verifique sua conexão ou se o servidor está ativo.',
    );
  }

  // Renovação silenciosa de sessão quando o access token expirar (HTTP 401)
  if (
    response.status === 401 &&
    allowRetryRefresh &&
    !path.startsWith('/api/auth/login') &&
    !path.startsWith('/api/auth/register') &&
    !path.startsWith('/api/auth/refresh')
  ) {
    const refreshed = await tryRefreshApiSession();
    if (refreshed) {
      return apiRequest<T>(path, init, false);
    }
  }

  const data = (await response.json().catch(() => ({}))) as Record<string, unknown>;
  if (!response.ok) {
    const message =
      typeof data.error === 'string' && data.error
        ? data.error
        : `Erro na requisição (${response.status}).`;
    throw new Error(message);
  }

  return data as T;
}

async function tryRefreshApiSession(): Promise<boolean> {
  const storedRefresh = readStoredRefreshToken();
  try {
    const res = await fetch(`${getApiBase()}/api/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(storedRefresh ? { refreshToken: storedRefresh } : {}),
    });
    if (!res.ok) {
      memoryAccessToken = null;
      writeStoredRefreshToken(null);
      return false;
    }
    const data = (await res.json()) as { accessToken?: string; refreshToken?: string };
    if (data.accessToken) memoryAccessToken = data.accessToken;
    if (data.refreshToken) writeStoredRefreshToken(data.refreshToken);
    return true;
  } catch {
    return false;
  }
}

// ============================================================================
// TRADUTORES DE ERROS SUPABASE
// ============================================================================

function translateSupabaseError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes('already registered') || lower.includes('user already')) {
    return 'Este e-mail já está cadastrado. Tente fazer login ou recuperar sua senha.';
  }
  if (lower.includes('invalid login credentials') || lower.includes('invalid credentials')) {
    return 'E-mail ou senha incorretos.';
  }
  if (lower.includes('email not confirmed')) {
    return 'Confirme seu e-mail pelo link enviado antes de entrar.';
  }
  if (lower.includes('password should be at least')) {
    return 'A senha precisa atender aos requisitos mínimos de segurança.';
  }
  if (lower.includes('rate limit')) {
    return 'Muitas tentativas seguidas. Aguarde alguns instantes e tente novamente.';
  }
  return message || 'Erro ao comunicar com o servidor de autenticação.';
}

// ============================================================================
// OPERAÇÕES DE AUTENTICAÇÃO
// ============================================================================

export async function checkCurrentSession(): Promise<AuthSessionResult | null> {
  if (getActiveBackendMode() === 'supabase') {
    const client = getSupabaseClient();
    if (!client) return null;
    const { data, error } = await client.auth.getSession();
    if (error || !data.session?.user) return null;
    const u = data.session.user;
    const user: AuthUser = {
      id: u.id,
      email: u.email ?? '',
      fullName:
        (u.user_metadata?.full_name as string | undefined)?.trim() ||
        (u.email?.split('@')[0] ?? 'Atleta'),
      createdAt: u.created_at,
    };
    const profile = await fetchSupabaseProfile(user.id, user);
    return { user, profile };
  }

  // Modo API Node + SQLite
  const storedRefresh = readStoredRefreshToken();
  const data = await apiRequest<{
    authenticated: boolean;
    user: AuthUser | null;
    profile: UserProfile | null;
    accessToken?: string;
  }>('/api/auth/session', { method: 'GET' }, false);

  if (data.authenticated && data.user) {
    if (data.accessToken) memoryAccessToken = data.accessToken;
    return { user: data.user, profile: data.profile };
  }

  // Tenta renovar automaticamente via refresh token persistido (ex.: após reiniciar navegador/Capacitor)
  if (storedRefresh) {
    const refreshed = await tryRefreshApiSession();
    if (refreshed) {
      const retry = await apiRequest<{
        authenticated: boolean;
        user: AuthUser | null;
        profile: UserProfile | null;
        accessToken?: string;
      }>('/api/auth/session', { method: 'GET' }, false);
      if (retry.authenticated && retry.user) {
        if (retry.accessToken) memoryAccessToken = retry.accessToken;
        return { user: retry.user, profile: retry.profile };
      }
    }
  }

  return null;
}

export async function registerAccount(input: {
  fullName: string;
  email: string;
  password: string;
  acceptedTerms: boolean;
}): Promise<AuthSessionResult> {
  if (getActiveBackendMode() === 'supabase') {
    const client = getSupabaseClient();
    if (!client) throw new Error('Cliente Supabase não inicializado.');

    const emailRedirectTo =
      typeof window !== 'undefined' ? `${window.location.origin}/login` : undefined;
    const { data, error } = await client.auth.signUp({
      email: input.email.trim().toLowerCase(),
      password: input.password,
      options: {
        emailRedirectTo,
        data: {
          full_name: input.fullName.trim(),
          terms_accepted_at: new Date().toISOString(),
        },
      },
    });

    if (error) {
      throw new Error(translateSupabaseError(error.message));
    }
    if (!data.user) {
      throw new Error('Não foi possível criar a conta. Tente novamente.');
    }

    // Supabase retorna identities vazio quando o e-mail já está cadastrado (proteção anti-enumeração)
    if (Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      throw new Error('Este e-mail já está cadastrado. Tente fazer login ou recuperar sua senha.');
    }

    const user: AuthUser = {
      id: data.user.id,
      email: data.user.email ?? input.email.trim().toLowerCase(),
      fullName: input.fullName.trim(),
      createdAt: data.user.created_at,
    };

    if (!data.session) {
      return { user, profile: null, requiresEmailConfirmation: true };
    }

    const profile = await fetchSupabaseProfile(user.id, user);
    return { user, profile, requiresEmailConfirmation: false };
  }

  const data = await apiRequest<{
    user: AuthUser;
    profile: UserProfile;
    accessToken: string;
    refreshToken: string;
  }>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(input),
  });

  memoryAccessToken = data.accessToken;
  writeStoredRefreshToken(data.refreshToken);
  return { user: data.user, profile: data.profile };
}

export async function loginAccount(email: string, password: string): Promise<AuthSessionResult> {
  if (getActiveBackendMode() === 'supabase') {
    const client = getSupabaseClient();
    if (!client) throw new Error('Cliente Supabase não inicializado.');

    const { data, error } = await client.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    if (error || !data.user) {
      throw new Error(translateSupabaseError(error?.message ?? 'E-mail ou senha incorretos.'));
    }
    const user: AuthUser = {
      id: data.user.id,
      email: data.user.email ?? email.trim().toLowerCase(),
      fullName:
        (data.user.user_metadata?.full_name as string | undefined)?.trim() ||
        (data.user.email?.split('@')[0] ?? 'Atleta'),
      createdAt: data.user.created_at,
    };
    const profile = await fetchSupabaseProfile(user.id, user);
    return { user, profile };
  }

  const data = await apiRequest<{
    user: AuthUser;
    profile: UserProfile;
    accessToken: string;
    refreshToken: string;
  }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
  });

  memoryAccessToken = data.accessToken;
  writeStoredRefreshToken(data.refreshToken);
  return { user: data.user, profile: data.profile };
}

export async function logoutAccount(): Promise<void> {
  if (getActiveBackendMode() === 'supabase') {
    const client = getSupabaseClient();
    if (client) {
      await client.auth.signOut();
    }
    return;
  }

  const refreshToken = readStoredRefreshToken();
  try {
    await apiRequest(
      '/api/auth/logout',
      {
        method: 'POST',
        body: JSON.stringify(refreshToken ? { refreshToken } : {}),
      },
      false,
    );
  } finally {
    memoryAccessToken = null;
    writeStoredRefreshToken(null);
  }
}

export async function requestPasswordResetEmail(email: string): Promise<ForgotPasswordResult> {
  const cleanEmail = email.trim().toLowerCase();
  if (getActiveBackendMode() === 'supabase') {
    const client = getSupabaseClient();
    if (!client) throw new Error('Cliente Supabase não inicializado.');
    const redirectTo =
      typeof window !== 'undefined' ? `${window.location.origin}/redefinir-senha` : undefined;
    const { error } = await client.auth.resetPasswordForEmail(cleanEmail, { redirectTo });
    if (error) {
      throw new Error(translateSupabaseError(error.message));
    }
    return {
      ok: true,
      message:
        'Se o e-mail estiver cadastrado, enviamos um link seguro para redefinir sua senha.',
    };
  }

  return apiRequest<ForgotPasswordResult>('/api/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email: cleanEmail }),
  });
}

export async function confirmPasswordReset(input: {
  token?: string;
  newPassword: string;
}): Promise<{ ok: boolean; message: string }> {
  if (getActiveBackendMode() === 'supabase') {
    const client = getSupabaseClient();
    if (!client) throw new Error('Cliente Supabase não inicializado.');
    const { error } = await client.auth.updateUser({ password: input.newPassword });
    if (error) {
      throw new Error(translateSupabaseError(error.message));
    }
    return { ok: true, message: 'Senha redefinida com sucesso!' };
  }

  return apiRequest<{ ok: boolean; message: string }>('/api/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify({
      token: input.token ?? '',
      newPassword: input.newPassword,
    }),
  });
}

export async function changeAccountPassword(
  currentPassword: string,
  newPassword: string,
): Promise<{ ok: boolean; message: string }> {
  if (getActiveBackendMode() === 'supabase') {
    const client = getSupabaseClient();
    if (!client) throw new Error('Cliente Supabase não inicializado.');
    const { data: userData } = await client.auth.getUser();
    const email = userData.user?.email;
    if (!email) throw new Error('Sessão expirada.');
    // Revalida senha atual antes de alterar
    const { error: checkErr } = await client.auth.signInWithPassword({
      email,
      password: currentPassword,
    });
    if (checkErr) {
      throw new Error('A senha atual informada está incorreta.');
    }
    const { error } = await client.auth.updateUser({ password: newPassword });
    if (error) throw new Error(translateSupabaseError(error.message));
    return { ok: true, message: 'Senha alterada com sucesso.' };
  }

  return apiRequest<{ ok: boolean; message: string }>('/api/auth/change-password', {
    method: 'POST',
    body: JSON.stringify({ currentPassword, newPassword }),
  });
}

// ============================================================================
// OPERAÇÕES DE DADOS INDIVIDUAIS NO BANCO (ISOLADOS POR user_id / auth.uid())
// ============================================================================

async function fetchSupabaseProfile(userId: string, fallbackUser?: AuthUser): Promise<UserProfile | null> {
  const client = getSupabaseClient();
  if (!client) return null;

  const { data } = await client
    .from('user_profiles')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();

  if (data) {
    return {
      userId: data.user_id,
      fullName: data.full_name,
      email: data.email,
      fitnessGoal: data.fitness_goal ?? 'hipertrofia',
      experienceLevel: data.experience_level ?? 'iniciante',
      priorityMuscles: Array.isArray(data.priority_muscles) ? data.priority_muscles : [],
      preferences: {
        ...DEFAULT_USER_PREFERENCES,
        ...(data.preferences ?? {}),
      },
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };
  }

  if (fallbackUser) {
    const now = new Date().toISOString();
    await client.from('user_profiles').upsert({
      user_id: userId,
      full_name: fallbackUser.fullName,
      email: fallbackUser.email,
      preferences: DEFAULT_USER_PREFERENCES,
    });
    return {
      userId,
      fullName: fallbackUser.fullName,
      email: fallbackUser.email,
      fitnessGoal: 'hipertrofia',
      experienceLevel: 'iniciante',
      priorityMuscles: [],
      preferences: { ...DEFAULT_USER_PREFERENCES },
      createdAt: fallbackUser.createdAt || now,
      updatedAt: now,
    };
  }

  return null;
}

export async function fetchUserAccountSnapshot(user: AuthUser): Promise<UserAccountSnapshot> {
  if (getActiveBackendMode() === 'supabase') {
    const client = getSupabaseClient();
    if (!client) {
      throw new Error('Cliente Supabase não configurado.');
    }

    const [profile, workoutsRes, planRes, planHistRes, favRes, weightsRes, histRes, actRes] =
      await Promise.all([
        fetchSupabaseProfile(user.id, user),
        client
          .from('user_workouts')
          .select('*')
          .eq('user_id', user.id)
          .order('updated_at', { ascending: false }),
        client.from('user_plans').select('plan_data').eq('user_id', user.id).maybeSingle(),
        client
          .from('user_plan_history')
          .select('id, plan_id, change_type, summary, created_at')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(30),
        client.from('user_favorites').select('exercise_id').eq('user_id', user.id),
        client
          .from('user_exercise_weights')
          .select('exercise_id, weight_label')
          .eq('user_id', user.id),
        client
          .from('workout_history')
          .select('*')
          .eq('user_id', user.id)
          .order('completed_at', { ascending: false })
          .limit(60),
        client
          .from('user_activity_log')
          .select('id, action, summary, created_at')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(30),
      ]);

    const userWorkouts: Workout[] = (workoutsRes.data ?? [])
      .map((row) => row.workout_payload as Workout | null)
      .filter((w): w is Workout => Boolean(w && typeof w.id === 'string'));

    const savedPlan = (planRes.data?.plan_data as GeneratedPlan | null) ?? null;

    const planHistory: PlanHistoryEntry[] = (planHistRes.data ?? []).map((r) => ({
      id: r.id,
      planId: r.plan_id,
      changeType: r.change_type,
      summary: r.summary,
      createdAt: r.created_at,
    }));

    const favoriteExerciseIds = (favRes.data ?? []).map((r) => String(r.exercise_id));

    const exerciseWeights: Record<string, string> = {};
    for (const r of weightsRes.data ?? []) {
      exerciseWeights[String(r.exercise_id)] = String(r.weight_label);
    }

    const workoutHistory: CompletedWorkoutRecord[] = (histRes.data ?? []).map((r) => ({
      id: r.id,
      workoutId: r.workout_id,
      workoutName: r.workout_name,
      completedAt: r.completed_at,
      durationMinutes: r.duration_minutes,
      completedCount: r.completed_count,
      totalCount: r.total_count,
      exercisesPerformed: Array.isArray(r.exercises_performed) ? r.exercises_performed : [],
    }));

    const activityLog: UserActivityEntry[] = (actRes.data ?? []).map((r) => ({
      id: r.id,
      action: r.action,
      summary: r.summary,
      createdAt: r.created_at,
    }));

    return {
      profile,
      userWorkouts,
      savedPlan,
      planHistory,
      activeSession: null,
      favoriteExerciseIds,
      exerciseWeights,
      workoutHistory,
      activityLog,
    };
  }

  return apiRequest<UserAccountSnapshot>('/api/me/bootstrap', { method: 'GET' });
}

export async function persistProfilePatch(
  userId: string,
  patch: Partial<{
    fullName: string;
    fitnessGoal: string;
    experienceLevel: UserProfile['experienceLevel'];
    priorityMuscles: UserProfile['priorityMuscles'];
    preferences: Partial<UserPreferences>;
  }>,
): Promise<UserProfile | null> {
  if (getActiveBackendMode() === 'supabase') {
    const client = getSupabaseClient();
    if (!client) return null;
    const current = await fetchSupabaseProfile(userId);
    const nextPrefs = {
      ...(current?.preferences ?? DEFAULT_USER_PREFERENCES),
      ...(patch.preferences ?? {}),
    };
    const updatePayload: Record<string, unknown> = {
      preferences: nextPrefs,
    };
    if (patch.fullName !== undefined) updatePayload.full_name = patch.fullName.trim();
    if (patch.fitnessGoal !== undefined) updatePayload.fitness_goal = patch.fitnessGoal;
    if (patch.experienceLevel !== undefined)
      updatePayload.experience_level = patch.experienceLevel;
    if (patch.priorityMuscles !== undefined)
      updatePayload.priority_muscles = patch.priorityMuscles;

    const { error: updateErr } = await client
      .from('user_profiles')
      .update(updatePayload)
      .eq('user_id', userId);
    if (updateErr) {
      throw new Error(translateSupabaseError(updateErr.message));
    }
    if (patch.fullName) {
      const { error: authErr } = await client.auth.updateUser({
        data: { full_name: patch.fullName.trim() },
      });
      if (authErr) {
        throw new Error(translateSupabaseError(authErr.message));
      }
    }
    return fetchSupabaseProfile(userId);
  }

  const res = await apiRequest<{ profile: UserProfile }>('/api/me/profile', {
    method: 'PATCH',
    body: JSON.stringify(patch),
  });
  return res.profile;
}

export async function persistPlan(
  userId: string,
  plan: GeneratedPlan,
  changeType: PlanChangeType = 'created',
  summary = '',
): Promise<PlanHistoryEntry | null> {
  if (getActiveBackendMode() === 'supabase') {
    const client = getSupabaseClient();
    if (!client) return null;
    const { error: planErr } = await client.from('user_plans').upsert({
      user_id: userId,
      plan_id: plan.id,
      plan_name: plan.title,
      goal: plan.profile.goal,
      experience_level: plan.profile.level,
      days_per_week: plan.profile.daysPerWeek,
      minutes_per_session: plan.profile.sessionMinutes,
      split_label: plan.summary,
      plan_data: plan,
    });
    if (planErr) {
      throw new Error(translateSupabaseError(planErr.message));
    }

    if (changeType !== 'progress_only') {
      const entrySummary = summary || `${plan.title} (${plan.profile.daysPerWeek}x/semana)`;
      const { data, error: histErr } = await client
        .from('user_plan_history')
        .insert({
          user_id: userId,
          plan_id: plan.id,
          change_type: changeType,
          summary: entrySummary,
          snapshot: {
            title: plan.title,
            summary: plan.summary,
            daysPerWeek: plan.profile.daysPerWeek,
            goal: plan.profile.goal,
          },
        })
        .select('id, plan_id, change_type, summary, created_at')
        .single();
      if (histErr) {
        throw new Error(translateSupabaseError(histErr.message));
      }

      if (changeType === 'created') {
        await persistProfilePatch(userId, {
          fitnessGoal: plan.profile.goal,
          experienceLevel: plan.profile.level,
          priorityMuscles: plan.profile.priorityMuscles ?? [],
        });
      }

      if (data) {
        return {
          id: data.id,
          planId: data.plan_id,
          changeType: data.change_type,
          summary: data.summary,
          createdAt: data.created_at,
        };
      }
    }
    return null;
  }

  const res = await apiRequest<{ ok: boolean; historyEntry?: PlanHistoryEntry }>('/api/me/plan', {
    method: 'PUT',
    body: JSON.stringify({ plan, changeType, summary }),
  });
  return res.historyEntry ?? null;
}

export async function persistClearPlan(userId: string): Promise<void> {
  if (getActiveBackendMode() === 'supabase') {
    const client = getSupabaseClient();
    if (!client) return;
    const { error } = await client.from('user_plans').delete().eq('user_id', userId);
    if (error) throw new Error(translateSupabaseError(error.message));
    return;
  }
  await apiRequest('/api/me/plan', { method: 'DELETE' });
}

export async function persistWorkout(userId: string, workout: Workout): Promise<void> {
  if (workout.isTemplate) return;
  if (getActiveBackendMode() === 'supabase') {
    const client = getSupabaseClient();
    if (!client) return;
    const { error } = await client.from('user_workouts').upsert(
      {
        id: workout.id,
        user_id: userId,
        name: workout.name,
        description: workout.description,
        target_level: workout.targetLevel,
        from_plan_id: workout.fromPlanId ?? null,
        workout_payload: workout,
      },
      { onConflict: 'user_id,id' },
    );
    if (error) throw new Error(translateSupabaseError(error.message));
    return;
  }
  await apiRequest(`/api/me/workouts/${encodeURIComponent(workout.id)}`, {
    method: 'PUT',
    body: JSON.stringify(workout),
  });
}

export async function persistAllWorkouts(userId: string, workouts: Workout[]): Promise<void> {
  const customOnly = workouts.filter((w) => !w.isTemplate);
  if (getActiveBackendMode() === 'supabase') {
    const client = getSupabaseClient();
    if (!client) return;
    const { error: delErr } = await client.from('user_workouts').delete().eq('user_id', userId);
    if (delErr) throw new Error(translateSupabaseError(delErr.message));
    if (customOnly.length > 0) {
      const { error: insErr } = await client.from('user_workouts').insert(
        customOnly.map((w) => ({
          id: w.id,
          user_id: userId,
          name: w.name,
          description: w.description,
          target_level: w.targetLevel,
          from_plan_id: w.fromPlanId ?? null,
          workout_payload: w,
        })),
      );
      if (insErr) throw new Error(translateSupabaseError(insErr.message));
    }
    return;
  }
  await apiRequest('/api/me/workouts', {
    method: 'PUT',
    body: JSON.stringify({ workouts: customOnly }),
  });
}

export async function persistDeleteWorkout(userId: string, workoutId: string): Promise<void> {
  if (getActiveBackendMode() === 'supabase') {
    const client = getSupabaseClient();
    if (!client) return;
    const { error } = await client
      .from('user_workouts')
      .delete()
      .eq('id', workoutId)
      .eq('user_id', userId);
    if (error) throw new Error(translateSupabaseError(error.message));
    return;
  }
  await apiRequest(`/api/me/workouts/${encodeURIComponent(workoutId)}`, { method: 'DELETE' });
}

export async function persistActiveSession(session: ActiveWorkoutSession | null): Promise<void> {
  if (getActiveBackendMode() === 'supabase') {
    // Sessão ativa é gravada em histórico quando finalizada; sem bloqueio extra
    return;
  }
  if (!session) {
    await apiRequest('/api/me/active-session', { method: 'DELETE' });
    return;
  }
  await apiRequest('/api/me/active-session', {
    method: 'PUT',
    body: JSON.stringify({ session }),
  });
}

export async function persistWorkoutHistoryRecord(
  userId: string,
  record: CompletedWorkoutRecord,
): Promise<void> {
  if (getActiveBackendMode() === 'supabase') {
    const client = getSupabaseClient();
    if (!client) return;
    const { error } = await client.from('workout_history').upsert({
      id: record.id,
      user_id: userId,
      workout_id: record.workoutId,
      workout_name: record.workoutName,
      completed_at: record.completedAt,
      duration_minutes: record.durationMinutes,
      completed_count: record.completedCount,
      total_count: record.totalCount,
      exercises_performed: record.exercisesPerformed ?? [],
    });
    if (error) throw new Error(translateSupabaseError(error.message));
    return;
  }
  await apiRequest('/api/me/history', {
    method: 'POST',
    body: JSON.stringify(record),
  });
}

export async function persistFavoriteExercise(
  userId: string,
  exerciseId: string,
  isFavorite: boolean,
): Promise<void> {
  if (getActiveBackendMode() === 'supabase') {
    const client = getSupabaseClient();
    if (!client) return;
    if (isFavorite) {
      const { error } = await client
        .from('user_favorites')
        .upsert({ user_id: userId, exercise_id: exerciseId });
      if (error) throw new Error(translateSupabaseError(error.message));
    } else {
      const { error } = await client
        .from('user_favorites')
        .delete()
        .eq('user_id', userId)
        .eq('exercise_id', exerciseId);
      if (error) throw new Error(translateSupabaseError(error.message));
    }
    return;
  }
  await apiRequest(`/api/me/favorites/${encodeURIComponent(exerciseId)}`, {
    method: isFavorite ? 'PUT' : 'DELETE',
  });
}

export async function persistExerciseWeight(
  userId: string,
  exerciseId: string,
  weightLabel: string,
): Promise<void> {
  if (getActiveBackendMode() === 'supabase') {
    const client = getSupabaseClient();
    if (!client) return;
    if (!weightLabel.trim()) {
      const { error } = await client
        .from('user_exercise_weights')
        .delete()
        .eq('user_id', userId)
        .eq('exercise_id', exerciseId);
      if (error) throw new Error(translateSupabaseError(error.message));
    } else {
      const { error } = await client.from('user_exercise_weights').upsert({
        user_id: userId,
        exercise_id: exerciseId,
        weight_label: weightLabel.trim().slice(0, 24),
      });
      if (error) throw new Error(translateSupabaseError(error.message));
    }
    return;
  }
  if (!weightLabel.trim()) {
    await apiRequest(`/api/me/weights/${encodeURIComponent(exerciseId)}`, {
      method: 'DELETE',
    });
    return;
  }
  await apiRequest(`/api/me/weights/${encodeURIComponent(exerciseId)}`, {
    method: 'PUT',
    body: JSON.stringify({ weightLabel }),
  });
}

export async function persistLegacyMigration(
  user: AuthUser,
  payload: LegacyLocalPayload,
): Promise<LegacyMigrationResult> {
  if (getActiveBackendMode() === 'supabase') {
    const current = await fetchUserAccountSnapshot(user);
    const existingSigs = new Set(current.userWorkouts.map((w) => `${w.name}::${w.items.length}`));
    let importedWorkouts = 0;
    for (const wk of payload.userWorkouts) {
      const sig = `${wk.name}::${wk.items.length}`;
      if (existingSigs.has(sig)) continue;
      const newId =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `wk-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      await persistWorkout(user.id, { ...wk, id: newId, isTemplate: false });
      existingSigs.add(sig);
      importedWorkouts++;
    }

    let importedPlan = false;
    if (payload.savedPlan && !current.savedPlan) {
      await persistPlan(user.id, payload.savedPlan, 'imported', 'Plano migrado dos dados locais');
      importedPlan = true;
    }

    let importedFavorites = 0;
    const favSet = new Set(current.favoriteExerciseIds);
    for (const exId of payload.favoriteExerciseIds) {
      if (!favSet.has(exId)) {
        await persistFavoriteExercise(user.id, exId, true);
        importedFavorites++;
      }
    }

    let importedWeights = 0;
    for (const [exId, w] of Object.entries(payload.exerciseWeights)) {
      if (!current.exerciseWeights[exId]) {
        await persistExerciseWeight(user.id, exId, w);
        importedWeights++;
      }
    }

    let importedHistory = 0;
    const histSigs = new Set(current.workoutHistory.map((h) => `${h.workoutName}::${h.completedAt}`));
    for (const rec of payload.workoutHistory) {
      const sig = `${rec.workoutName}::${rec.completedAt}`;
      if (histSigs.has(sig)) continue;
      await persistWorkoutHistoryRecord(user.id, {
        ...rec,
        id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      });
      importedHistory++;
    }

    const snapshot = await fetchUserAccountSnapshot(user);
    return {
      importedWorkouts,
      importedHistory,
      importedFavorites,
      importedWeights,
      importedPlan,
      snapshot,
    };
  }

  return apiRequest<LegacyMigrationResult>('/api/me/migrate-legacy', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
