import { create } from 'zustand';
import { EXERCISE_CATEGORIES, type Difficulty, type ExerciseCategory } from '@/domain/models/exercise';
import {
  CATALOG_MUSCLE_FILTER_IDS,
  type CatalogEquipmentFilterId,
  type CatalogMuscleFilterId,
} from '@/features/exercises/utils/catalogFacets';

export type ExerciseGroupByMode = 'category' | 'muscle';

function buildDefaultExpandedGroups(): Record<string, boolean> {
  const map: Record<string, boolean> = {};
  for (const cat of EXERCISE_CATEGORIES) {
    map[`category:${cat}`] = true;
  }
  for (const muscle of CATALOG_MUSCLE_FILTER_IDS) {
    map[`muscle:${muscle}`] = true;
  }
  return map;
}

function toggleItem<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
}

interface ExerciseCatalogState {
  query: string;
  categories: ExerciseCategory[];
  muscleFilters: CatalogMuscleFilterId[];
  equipmentFilters: CatalogEquipmentFilterId[];
  difficulties: Difficulty[];
  onlyFavorites: boolean;
  groupBy: ExerciseGroupByMode;
  expandedGroups: Record<string, boolean>;
  filtersPanelOpen: boolean;
  selectedExerciseId: string | null;
  scrollY: number;

  setQuery: (query: string) => void;
  toggleCategory: (category: ExerciseCategory) => void;
  toggleMuscleFilter: (muscle: CatalogMuscleFilterId) => void;
  toggleEquipmentFilter: (equipment: CatalogEquipmentFilterId) => void;
  toggleDifficulty: (difficulty: Difficulty) => void;
  toggleOnlyFavorites: () => void;
  setGroupBy: (mode: ExerciseGroupByMode) => void;
  toggleGroupExpanded: (groupKey: string) => void;
  setGroupExpanded: (groupKey: string, expanded: boolean) => void;
  setAllGroupsExpanded: (groupKeys: string[], expanded: boolean) => void;
  setFiltersPanelOpen: (open: boolean) => void;
  toggleFiltersPanel: () => void;
  setSelectedExerciseId: (id: string | null) => void;
  setScrollY: (scrollY: number) => void;
  clearAllFilters: () => void;
  resetCatalogState: () => void;
}

const INITIAL_STATE = {
  query: '',
  categories: [] as ExerciseCategory[],
  muscleFilters: [] as CatalogMuscleFilterId[],
  equipmentFilters: [] as CatalogEquipmentFilterId[],
  difficulties: [] as Difficulty[],
  onlyFavorites: false,
  groupBy: 'category' as ExerciseGroupByMode,
  expandedGroups: buildDefaultExpandedGroups(),
  filtersPanelOpen: false,
  selectedExerciseId: null as string | null,
  scrollY: 0,
};

/**
 * Store persistente em memória da aba "Exercícios".
 * Preserva filtros, busca, agrupamento, categorias expandidas/recolhidas,
 * exercício selecionado e posição exata de rolagem ao abrir/fechar demonstrações
 * ou navegar para outras abas e retornar.
 */
export const useExerciseCatalogStore = create<ExerciseCatalogState>((set) => ({
  ...INITIAL_STATE,

  setQuery: (query) => set({ query }),

  toggleCategory: (category) =>
    set((state) => ({ categories: toggleItem(state.categories, category) })),

  toggleMuscleFilter: (muscle) =>
    set((state) => ({ muscleFilters: toggleItem(state.muscleFilters, muscle) })),

  toggleEquipmentFilter: (equipment) =>
    set((state) => ({ equipmentFilters: toggleItem(state.equipmentFilters, equipment) })),

  toggleDifficulty: (difficulty) =>
    set((state) => ({ difficulties: toggleItem(state.difficulties, difficulty) })),

  toggleOnlyFavorites: () =>
    set((state) => ({ onlyFavorites: !state.onlyFavorites })),

  setGroupBy: (groupBy) => set({ groupBy }),

  toggleGroupExpanded: (groupKey) =>
    set((state) => ({
      expandedGroups: {
        ...state.expandedGroups,
        [groupKey]: !(state.expandedGroups[groupKey] ?? true),
      },
    })),

  setGroupExpanded: (groupKey, expanded) =>
    set((state) => ({
      expandedGroups: {
        ...state.expandedGroups,
        [groupKey]: expanded,
      },
    })),

  setAllGroupsExpanded: (groupKeys, expanded) =>
    set((state) => {
      const next = { ...state.expandedGroups };
      for (const key of groupKeys) {
        next[key] = expanded;
      }
      return { expandedGroups: next };
    }),

  setFiltersPanelOpen: (filtersPanelOpen) => set({ filtersPanelOpen }),

  toggleFiltersPanel: () =>
    set((state) => ({ filtersPanelOpen: !state.filtersPanelOpen })),

  setSelectedExerciseId: (selectedExerciseId) => set({ selectedExerciseId }),

  setScrollY: (scrollY) => set({ scrollY: Math.max(0, Math.round(scrollY)) }),

  clearAllFilters: () =>
    set({
      query: '',
      categories: [],
      muscleFilters: [],
      equipmentFilters: [],
      difficulties: [],
      onlyFavorites: false,
    }),

  resetCatalogState: () =>
    set({
      ...INITIAL_STATE,
      expandedGroups: buildDefaultExpandedGroups(),
    }),
}));
