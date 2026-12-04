import { SEED_EXERCISES } from '@/data/seedExercises';
import { ExerciseSchema, type Exercise } from '@/domain/models/exercise';
import { getSupabaseClient } from '@/shared/platform/supabaseClient';

interface SupabaseExerciseRow {
  id: string;
  slug: string;
  name: string;
  popular_names: string[] | null;
  muscle_group: Exercise['muscleGroup'];
  primary_muscle: string;
  secondary_muscles: string[] | null;
  equipment: Exercise['equipment'];
  difficulty: Exercise['difficulty'];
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
  return ExerciseSchema.parse({
    id: row.id,
    slug: row.slug,
    name: row.name,
    popularNames: row.popular_names ?? [],
    muscleGroup: row.muscle_group,
    primaryMuscle: row.primary_muscle,
    secondaryMuscles: row.secondary_muscles ?? [],
    equipment: row.equipment,
    difficulty: row.difficulty,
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
