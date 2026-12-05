import { WorkoutSchema, type CompletedWorkoutRecord, type Workout } from '@/domain/models/workout';
import type { GeneratedPlan } from '@/features/planner/planGenerator';

export const LEGACY_KEYS = {
  workouts: 'destravafit.user_workouts.v1',
  plan: 'destravafit.saved_plan.v1',
  favorites: 'destravafit.favorites.v1',
  weights: 'destravafit.exercise_weights.v1',
  history: 'destravafit.workout_history.v1',
  session: 'destravafit.active_session.v1',
} as const;

export interface LegacyLocalPayload {
  userWorkouts: Workout[];
  savedPlan: GeneratedPlan | null;
  favoriteExerciseIds: string[];
  exerciseWeights: Record<string, string>;
  workoutHistory: CompletedWorkoutRecord[];
}

export interface LegacyDataSummary {
  workoutsCount: number;
  hasPlan: boolean;
  favoritesCount: number;
  weightsCount: number;
  historyCount: number;
  totalItems: number;
}

function safeRead<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function readLegacyLocalData(): LegacyLocalPayload {
  const rawWorkouts = safeRead<unknown[]>(LEGACY_KEYS.workouts, []);
  const userWorkouts: Workout[] = Array.isArray(rawWorkouts)
    ? rawWorkouts
        .map((w) => WorkoutSchema.safeParse(w))
        .filter((r) => r.success)
        .map((r) => r.data)
    : [];

  const rawPlan = safeRead<GeneratedPlan | null>(LEGACY_KEYS.plan, null);
  const savedPlan =
    rawPlan && typeof rawPlan === 'object' && typeof rawPlan.id === 'string' ? rawPlan : null;

  const rawFavs = safeRead<unknown[]>(LEGACY_KEYS.favorites, []);
  const favoriteExerciseIds = Array.isArray(rawFavs)
    ? rawFavs.filter((id): id is string => typeof id === 'string')
    : [];

  const rawWeights = safeRead<Record<string, unknown>>(LEGACY_KEYS.weights, {});
  const exerciseWeights: Record<string, string> = {};
  if (rawWeights && typeof rawWeights === 'object') {
    for (const [k, v] of Object.entries(rawWeights)) {
      if (typeof v === 'string' && v.trim()) {
        exerciseWeights[k] = v.trim();
      }
    }
  }

  const rawHistory = safeRead<CompletedWorkoutRecord[]>(LEGACY_KEYS.history, []);
  const workoutHistory = Array.isArray(rawHistory)
    ? rawHistory.filter(
        (h) => h && typeof h === 'object' && typeof h.workoutName === 'string',
      )
    : [];

  return {
    userWorkouts,
    savedPlan,
    favoriteExerciseIds,
    exerciseWeights,
    workoutHistory,
  };
}

export function detectLegacyLocalDataSummary(): LegacyDataSummary | null {
  const payload = readLegacyLocalData();
  const workoutsCount = payload.userWorkouts.length;
  const hasPlan = Boolean(payload.savedPlan);
  const favoritesCount = payload.favoriteExerciseIds.length;
  const weightsCount = Object.keys(payload.exerciseWeights).length;
  const historyCount = payload.workoutHistory.length;
  const totalItems =
    workoutsCount + (hasPlan ? 1 : 0) + favoritesCount + weightsCount + historyCount;

  if (totalItems === 0) return null;

  return {
    workoutsCount,
    hasPlan,
    favoritesCount,
    weightsCount,
    historyCount,
    totalItems,
  };
}

/**
 * Remove as chaves legadas sem dono após importação confirmada ou descarte explícito,
 * impedindo que outra conta no mesmo dispositivo herde ou duplique esses dados.
 */
export function clearLegacyLocalData(): void {
  if (typeof window === 'undefined') return;
  try {
    Object.values(LEGACY_KEYS).forEach((key) => {
      window.localStorage.removeItem(key);
    });
  } catch {
    // Ignorado em modo privado restrito
  }
}

/**
 * Cache estritamente particionado por `userId` (apenas otimização local;
 * o banco de dados do servidor/Supabase é sempre a fonte definitiva).
 */
export function getUserCacheKey(userId: string): string {
  return `destravafit.user_cache.${userId}.v2`;
}
