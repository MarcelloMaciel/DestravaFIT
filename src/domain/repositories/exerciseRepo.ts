import { SEED_EXERCISES, SEED_EXERCISES_BY_SLUG } from '@/data/seedExercises';
import {
  ExerciseSchema,
  inferDefaultCategory,
  inferDefaultSpecificMuscles,
  type Exercise,
  type SpecificMuscleId,
} from '@/domain/models/exercise';
import { getSupabaseClient } from '@/shared/platform/supabaseClient';

interface SupabaseExerciseRow {
  id: string;
  slug: string;
  name: string;
  popular_names: string[] | null;
  muscle_group: Exercise['muscleGroup'];
  category?: Exercise['category'] | null;
  specific_muscles?: SpecificMuscleId[] | null;
  primary_muscle: string;
  secondary_muscles: string[] | null;
  equipment: Exercise['equipment'];
  difficulty: Exercise['difficulty'];
  function_objective?: string | null;
  recommended_sets?: number | null;
  recommended_reps?: string | null;
  media_url: string;
  media_url_fallback: string | null;
  thumbnail_url: string;
  media_type: Exercise['mediaType'];
  aspect_ratio: string | null;
  fallback_prompt: string;
  starting_position: string;
  movement_steps: string[];
  common_mistakes: string[];
  breathing_tip: string;
}

function mapRowToExercise(row: SupabaseExerciseRow): Exercise {
  const localSeed = SEED_EXERCISES_BY_SLUG[row.slug];
  const category =
    row.category ?? localSeed?.category ?? inferDefaultCategory(row.muscle_group, row.primary_muscle);
  const specificMuscles =
    row.specific_muscles && row.specific_muscles.length > 0
      ? row.specific_muscles
      : localSeed?.specificMuscles ?? inferDefaultSpecificMuscles(category, row.primary_muscle);

  return ExerciseSchema.parse({
    id: row.id,
    slug: row.slug,
    name: row.name,
    popularNames: row.popular_names ?? [],
    muscleGroup: row.muscle_group,
    category,
    specificMuscles,
    primaryMuscle: row.primary_muscle,
    secondaryMuscles: row.secondary_muscles ?? [],
    equipment: row.equipment,
    difficulty: row.difficulty,
    functionObjective:
      row.function_objective ??
      localSeed?.functionObjective ??
      `Fortalecer ${row.primary_muscle} com controle postural e execução segura.`,
    recommendedSets: row.recommended_sets ?? localSeed?.recommendedSets ?? 3,
    recommendedReps: row.recommended_reps ?? localSeed?.recommendedReps ?? '10-12',
    jointCaution: localSeed?.jointCaution ?? [],
    movementPattern: localSeed?.movementPattern ?? 'isolado',
    mediaUrl: row.media_url,
    mediaUrlFallback: row.media_url_fallback ?? undefined,
    thumbnailUrl: row.thumbnail_url,
    mediaType: row.media_type,
    aspectRatio: row.aspect_ratio ?? '4/3',
    fallbackPrompt: row.fallback_prompt,
    startingPosition: row.starting_position,
    movementSteps: row.movement_steps,
    commonMistakes: row.common_mistakes,
    breathingTip: row.breathing_tip,
  });
}

/**
 * Busca o catálogo de exercícios.
 * - Se Supabase estiver configurado e online, tenta buscar da nuvem com fallback imediato para o catálogo local.
 * - Sem Supabase configurado, retorna instantaneamente o catálogo embutido (zero latência).
 */
export async function fetchExerciseCatalog(): Promise<Exercise[]> {
  const client = getSupabaseClient();
  if (!client) {
    return SEED_EXERCISES;
  }

  try {
    const { data, error } = await client
      .from('exercises')
      .select('*')
      .eq('is_active', true)
      .order('name', { ascending: true });

    if (error || !data || data.length === 0) {
      return SEED_EXERCISES;
    }

    return (data as SupabaseExerciseRow[]).map(mapRowToExercise);
  } catch {
    return SEED_EXERCISES;
  }
}
