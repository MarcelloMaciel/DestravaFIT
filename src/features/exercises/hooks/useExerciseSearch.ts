import { useMemo } from 'react';
import type {
  Difficulty,
  Equipment,
  Exercise,
  MuscleGroup,
} from '@/domain/models/exercise';
import { isFuzzyTokenMatch, normalizeText } from '@/shared/utils/textNormalize';

export interface ExerciseFilterCriteria {
  query: string;
  muscleGroup: MuscleGroup | null;
  equipment: Equipment | null;
  difficulty?: Difficulty | null;
  onlyFavorites?: boolean;
  favoriteIds?: string[];
}

export function filterAndRankExercises(
  exercises: Exercise[],
  criteria: ExerciseFilterCriteria,
): Exercise[] {
  const {
    query,
    muscleGroup,
    equipment,
    difficulty = null,
    onlyFavorites = false,
    favoriteIds = [],
  } = criteria;
  const normalizedQuery = normalizeText(query);
  const queryTokens = normalizedQuery ? normalizedQuery.split(' ') : [];
  const favSet = onlyFavorites ? new Set(favoriteIds) : null;

  const scored: Array<{ exercise: Exercise; score: number }> = [];

  for (const exercise of exercises) {
    if (muscleGroup && exercise.muscleGroup !== muscleGroup) continue;
    if (equipment && exercise.equipment !== equipment) continue;
    if (difficulty && exercise.difficulty !== difficulty) continue;
    if (favSet && !favSet.has(exercise.id)) continue;

    if (queryTokens.length === 0) {
      scored.push({ exercise, score: 0 });
      continue;
    }

    const normName = normalizeText(exercise.name);
    const normPopular = exercise.popularNames.map(normalizeText);
    const normPrimary = normalizeText(exercise.primaryMuscle);
    const fullHaystack = [normName, ...normPopular, normPrimary].join(' ');
    const haystackWords = fullHaystack.split(' ').filter(Boolean);

    const allMatch = queryTokens.every((token) =>
      haystackWords.some((word) => isFuzzyTokenMatch(token, word)),
    );

    if (!allMatch) continue;

    let score = 10;
    if (normName === normalizedQuery) {
      score = 100;
    } else if (normName.startsWith(normalizedQuery)) {
      score = 85;
    } else if (normPopular.some((alias) => alias === normalizedQuery)) {
      score = 80;
    } else if (normPopular.some((alias) => alias.includes(normalizedQuery))) {
      score = 65;
    } else if (normName.includes(normalizedQuery)) {
      score = 55;
    } else if (normPrimary.includes(normalizedQuery)) {
      score = 35;
    }

    scored.push({ exercise, score });
  }

  return scored
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.exercise.name.localeCompare(b.exercise.name, 'pt-BR');
    })
    .map((entry) => entry.exercise);
}

export function useExerciseSearch(
  exercises: Exercise[],
  criteria: ExerciseFilterCriteria,
): Exercise[] {
  const {
    query,
    muscleGroup,
    equipment,
    difficulty = null,
    onlyFavorites = false,
    favoriteIds = [],
  } = criteria;

  return useMemo(
    () =>
      filterAndRankExercises(exercises, {
        query,
        muscleGroup,
        equipment,
        difficulty,
        onlyFavorites,
        favoriteIds,
      }),
    [exercises, query, muscleGroup, equipment, difficulty, onlyFavorites, favoriteIds],
  );
}
