import { useMemo } from 'react';
import {
  EXERCISE_CATEGORY_META,
  SPECIFIC_MUSCLE_META,
  type Difficulty,
  type Equipment,
  type Exercise,
  type ExerciseCategory,
  type MuscleGroup,
  type SpecificMuscleId,
} from '@/domain/models/exercise';
import {
  exerciseMatchesMuscleFilter,
  getExerciseEquipmentFilter,
  type CatalogEquipmentFilterId,
  type CatalogMuscleFilterId,
} from '@/features/exercises/utils/catalogFacets';
import { isFuzzyTokenMatch, normalizeText } from '@/shared/utils/textNormalize';

export interface ExerciseFilterCriteria {
  query: string;
  category?: ExerciseCategory | null;
  categories?: ExerciseCategory[];
  specificMuscle?: SpecificMuscleId | null;
  muscleGroup?: MuscleGroup | null;
  muscleFilters?: CatalogMuscleFilterId[];
  equipment?: Equipment | null;
  equipmentFilters?: CatalogEquipmentFilterId[];
  difficulty?: Difficulty | null;
  difficulties?: Difficulty[];
  onlyFavorites?: boolean;
  favoriteIds?: string[];
}

export function filterAndRankExercises(
  exercises: Exercise[],
  criteria: ExerciseFilterCriteria,
): Exercise[] {
  const {
    query,
    category = null,
    categories = [],
    specificMuscle = null,
    muscleGroup = null,
    muscleFilters = [],
    equipment = null,
    equipmentFilters = [],
    difficulty = null,
    difficulties = [],
    onlyFavorites = false,
    favoriteIds = [],
  } = criteria;
  const normalizedQuery = normalizeText(query);
  const queryTokens = normalizedQuery ? normalizedQuery.split(' ') : [];
  const favSet = onlyFavorites ? new Set(favoriteIds) : null;

  const scored: Array<{ exercise: Exercise; score: number }> = [];

  for (const exercise of exercises) {
    if (category && exercise.category !== category) continue;
    if (categories.length > 0 && !categories.includes(exercise.category)) continue;

    if (specificMuscle && !exercise.specificMuscles.includes(specificMuscle)) continue;
    if (muscleGroup && exercise.muscleGroup !== muscleGroup) continue;
    if (
      muscleFilters.length > 0 &&
      !muscleFilters.some((mf) => exerciseMatchesMuscleFilter(exercise, mf))
    ) {
      continue;
    }

    if (equipment && exercise.equipment !== equipment) continue;
    if (
      equipmentFilters.length > 0 &&
      !equipmentFilters.includes(getExerciseEquipmentFilter(exercise))
    ) {
      continue;
    }

    if (difficulty && exercise.difficulty !== difficulty) continue;
    if (difficulties.length > 0 && !difficulties.includes(exercise.difficulty)) continue;

    if (favSet && !favSet.has(exercise.id)) continue;

    if (queryTokens.length === 0) {
      scored.push({ exercise, score: 0 });
      continue;
    }

    const normName = normalizeText(exercise.name);
    const normPopular = exercise.popularNames.map(normalizeText);
    const normPrimary = normalizeText(exercise.primaryMuscle);
    const normSecondary = exercise.secondaryMuscles.map(normalizeText);
    const normCategory = normalizeText(
      `${exercise.category} ${EXERCISE_CATEGORY_META[exercise.category].title}`,
    );
    const normSpecific = exercise.specificMuscles
      .map((m) => normalizeText(SPECIFIC_MUSCLE_META[m].name))
      .join(' ');
    const fullHaystack = [
      normName,
      ...normPopular,
      normPrimary,
      ...normSecondary,
      normCategory,
      normSpecific,
    ].join(' ');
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
    } else if (normSpecific.includes(normalizedQuery) || normCategory.includes(normalizedQuery)) {
      score = 25;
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
    category = null,
    categories,
    specificMuscle = null,
    muscleGroup = null,
    muscleFilters,
    equipment = null,
    equipmentFilters,
    difficulty = null,
    difficulties,
    onlyFavorites = false,
    favoriteIds,
  } = criteria;

  return useMemo(
    () =>
      filterAndRankExercises(exercises, {
        query,
        category,
        categories,
        specificMuscle,
        muscleGroup,
        muscleFilters,
        equipment,
        equipmentFilters,
        difficulty,
        difficulties,
        onlyFavorites,
        favoriteIds,
      }),
    [
      exercises,
      query,
      category,
      categories,
      specificMuscle,
      muscleGroup,
      muscleFilters,
      equipment,
      equipmentFilters,
      difficulty,
      difficulties,
      onlyFavorites,
      favoriteIds,
    ],
  );
}
