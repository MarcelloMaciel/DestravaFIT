import type { Workout } from '@/domain/models/workout';
import { persistDeleteWorkout, persistWorkout } from '@/features/auth/services/authService';
import { useAuthStore } from '@/features/auth/store/useAuthStore';

/**
 * Repositório autenticado de fichas personalizadas.
 * Todas as operações exigem usuário autenticado e são isoladas por `user_id` no banco.
 */
export async function syncWorkoutToCloud(workout: Workout): Promise<void> {
  if (workout.isTemplate) return;
  const userId = useAuthStore.getState().user?.id;
  if (!userId) return;
  await persistWorkout(userId, workout);
}

export async function removeWorkoutFromCloud(workoutId: string): Promise<void> {
  const userId = useAuthStore.getState().user?.id;
  if (!userId) return;
  await persistDeleteWorkout(userId, workoutId);
}
