import { WorkoutSchema, type Workout } from '@/domain/models/workout';
import { getSupabaseClient } from '@/shared/platform/supabaseClient';

const STORAGE_KEY_WORKOUTS = 'destravafit.user_workouts.v1';

export function loadLocalUserWorkouts(): Workout[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_WORKOUTS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((entry) => WorkoutSchema.safeParse(entry))
      .filter((res) => res.success)
      .map((res) => res.data);
  } catch {
    return [];
  }
}

export function saveLocalUserWorkouts(workouts: Workout[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY_WORKOUTS, JSON.stringify(workouts));
  } catch {
    // Quota excedida ou modo privado restrito
  }
}

/**
 * Sincronização opcional com Supabase quando o usuário estiver autenticado.
 * Não bloqueia a operação local-first.
 */
export async function syncWorkoutToCloud(workout: Workout): Promise<void> {
  const client = getSupabaseClient();
  if (!client || workout.isTemplate) return;

  try {
    const { data: authData } = await client.auth.getUser();
    const userId = authData.user?.id;
    if (!userId) return;

    await client.from('workouts').upsert({
      id: workout.id,
      user_id: userId,
      is_template: false,
      name: workout.name,
      description: workout.description,
      target_level: workout.targetLevel,
    });

    await client.from('workout_exercises').delete().eq('workout_id', workout.id);

    if (workout.items.length > 0) {
      await client.from('workout_exercises').insert(
        workout.items.map((item, index) => ({
          id: item.id,
          workout_id: workout.id,
          exercise_id: item.exerciseId,
          position: index,
          sets: item.sets,
          reps: item.reps,
          rest_seconds: item.restSeconds,
          notes: item.notes,
        })),
      );
    }
  } catch {
    // Mantém dados salvos localmente para sincronizar depois
  }
}
