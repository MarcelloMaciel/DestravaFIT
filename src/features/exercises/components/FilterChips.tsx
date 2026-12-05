import { SlidersHorizontal, Star, X } from 'lucide-react';
import {
  DIFFICULTIES,
  EXERCISE_CATEGORIES,
  type Difficulty,
  type ExerciseCategory,
} from '@/domain/models/exercise';
import {
  CATALOG_CATEGORY_META,
  CATALOG_EQUIPMENT_FILTER_IDS,
  CATALOG_EQUIPMENT_FILTER_META,
  CATALOG_LEVEL_META,
  CATALOG_MUSCLE_FILTER_IDS,
  CATALOG_MUSCLE_FILTER_META,
  type CatalogEquipmentFilterId,
  type CatalogMuscleFilterId,
} from '@/features/exercises/utils/catalogFacets';
import { triggerHapticTap } from '@/shared/platform/nativeBridge';

interface FilterChipsProps {
  selectedCategories: ExerciseCategory[];
  onToggleCategory: (category: ExerciseCategory) => void;
  selectedMuscleFilters: CatalogMuscleFilterId[];
  onToggleMuscleFilter: (muscle: CatalogMuscleFilterId) => void;
  selectedEquipmentFilters: CatalogEquipmentFilterId[];
  onToggleEquipmentFilter: (equipment: CatalogEquipmentFilterId) => void;
  selectedDifficulties: Difficulty[];
  onToggleDifficulty: (difficulty: Difficulty) => void;
  onlyFavorites: boolean;
  favoriteCount: number;
  onToggleOnlyFavorites: () => void;
  filtersOpen: boolean;
  onToggleFiltersOpen: () => void;
  hasAnyFilter: boolean;
  onClearAll: () => void;
}

export function FilterChips({
  selectedCategories,
  onToggleCategory,
  selectedMuscleFilters,
  onToggleMuscleFilter,
  selectedEquipmentFilters,
  onToggleEquipmentFilter,
  selectedDifficulties,
  onToggleDifficulty,
  onlyFavorites,
  favoriteCount,
  onToggleOnlyFavorites,
  filtersOpen,
  onToggleFiltersOpen,
  hasAnyFilter,
  onClearAll,
}: FilterChipsProps) {
  const advancedCount =
    selectedMuscleFilters.length +
    selectedEquipmentFilters.length +
    selectedDifficulties.length;

  const chipClass = (active: boolean) =>
    `df-chip inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
      active
        ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)] shadow-xs'
        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
    }`;

  return (
    <div className="space-y-3">
      {/* Linha principal limpa: Categorias rápidas + Botão Filtros + Favoritos */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          role="group"
          aria-label="Filtrar por categoria"
          className="no-scrollbar flex flex-1 items-center gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap"
        >
          {EXERCISE_CATEGORIES.map((cat) => {
            const meta = CATALOG_CATEGORY_META[cat];
            const active = selectedCategories.includes(cat);
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  void triggerHapticTap();
                  onToggleCategory(cat);
                }}
                className={chipClass(active)}
              >
                <span
                  aria-hidden="true"
                  className={`h-2 w-2 rounded-full ${active ? 'bg-current opacity-85' : meta.dotClass}`}
                />
                <span>{meta.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            aria-pressed={onlyFavorites}
            onClick={() => {
              void triggerHapticTap();
              onToggleOnlyFavorites();
            }}
            className={`df-chip inline-flex min-h-[42px] items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold cursor-pointer ${
              onlyFavorites
                ? 'border-amber-500 bg-amber-500 text-slate-950'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
            }`}
          >
            <Star className={`h-3.5 w-3.5 ${onlyFavorites ? 'fill-current' : ''}`} />
            <span>Favoritos</span>
            {favoriteCount > 0 && <span className="opacity-80">({favoriteCount})</span>}
          </button>

          <button
            type="button"
            aria-expanded={filtersOpen}
            aria-controls="exercise-advanced-filters"
            onClick={() => {
              void triggerHapticTap();
              onToggleFiltersOpen();
            }}
            className={`df-chip inline-flex min-h-[42px] items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold cursor-pointer ${
              filtersOpen || advancedCount > 0
                ? 'border-[var(--accent)] bg-[var(--accent)]/12 text-[var(--accent)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Filtros</span>
            {advancedCount > 0 && (
              <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[var(--accent)] px-1.5 text-[11px] font-bold text-[var(--accent-contrast)]">
                {advancedCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Painel expansível suave: Grupo muscular, Equipamento e Nível */}
      <div
        id="exercise-advanced-filters"
        className="df-collapse"
        data-open={filtersOpen ? 'true' : 'false'}
        aria-hidden={!filtersOpen}
      >
        <div className="df-collapse-inner">
          <div className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-xs">
            {/* 1. Grupo Muscular (10 opções) */}
            <div>
              <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Grupo muscular
              </p>
              <div
                role="group"
                aria-label="Filtrar por grupo muscular"
                className="flex flex-wrap gap-1.5"
              >
                {CATALOG_MUSCLE_FILTER_IDS.map((muscleId) => {
                  const meta = CATALOG_MUSCLE_FILTER_META[muscleId];
                  const active = selectedMuscleFilters.includes(muscleId);
                  return (
                    <button
                      key={muscleId}
                      type="button"
                      tabIndex={filtersOpen ? 0 : -1}
                      aria-pressed={active}
                      onClick={() => {
                        void triggerHapticTap();
                        onToggleMuscleFilter(muscleId);
                      }}
                      className={chipClass(active)}
                    >
                      {meta.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 border-t border-[var(--border-subtle)]/70 pt-3.5 md:grid-cols-2">
              {/* 2. Equipamento (6 opções) */}
              <div>
                <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Equipamento
                </p>
                <div
                  role="group"
                  aria-label="Filtrar por equipamento"
                  className="flex flex-wrap gap-1.5"
                >
                  {CATALOG_EQUIPMENT_FILTER_IDS.map((eqId) => {
                    const meta = CATALOG_EQUIPMENT_FILTER_META[eqId];
                    const active = selectedEquipmentFilters.includes(eqId);
                    return (
                      <button
                        key={eqId}
                        type="button"
                        tabIndex={filtersOpen ? 0 : -1}
                        aria-pressed={active}
                        onClick={() => {
                          void triggerHapticTap();
                          onToggleEquipmentFilter(eqId);
                        }}
                        className={chipClass(active)}
                      >
                        {meta.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. Nível de dificuldade (3 opções) */}
              <div>
                <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Nível
                </p>
                <div
                  role="group"
                  aria-label="Filtrar por nível"
                  className="flex flex-wrap gap-1.5"
                >
                  {DIFFICULTIES.map((lvl) => {
                    const meta = CATALOG_LEVEL_META[lvl];
                    const active = selectedDifficulties.includes(lvl);
                    return (
                      <button
                        key={lvl}
                        type="button"
                        tabIndex={filtersOpen ? 0 : -1}
                        aria-pressed={active}
                        onClick={() => {
                          void triggerHapticTap();
                          onToggleDifficulty(lvl);
                        }}
                        className={chipClass(active)}
                      >
                        {meta.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Resumo de filtros ativos (visível mesmo com painel recolhido) + botão Limpar filtros */}
      {hasAnyFilter && (
        <div
          aria-label="Filtros ativos"
          className="flex flex-wrap items-center gap-1.5"
        >
          {selectedCategories.map((cat) => (
            <button
              key={`active-cat-${cat}`}
              type="button"
              onClick={() => onToggleCategory(cat)}
              aria-label={`Remover filtro ${CATALOG_CATEGORY_META[cat].label}`}
              className="df-chip inline-flex min-h-[32px] items-center gap-1 rounded-full border border-[var(--accent)]/35 bg-[var(--accent)]/10 px-2.5 text-xs font-semibold text-[var(--accent)] cursor-pointer hover:bg-[var(--accent)]/15"
            >
              <span>{CATALOG_CATEGORY_META[cat].label}</span>
              <X className="h-3 w-3" aria-hidden="true" />
            </button>
          ))}

          {selectedMuscleFilters.map((m) => (
            <button
              key={`active-m-${m}`}
              type="button"
              onClick={() => onToggleMuscleFilter(m)}
              aria-label={`Remover filtro ${CATALOG_MUSCLE_FILTER_META[m].label}`}
              className="df-chip inline-flex min-h-[32px] items-center gap-1 rounded-full border border-[var(--accent)]/35 bg-[var(--accent)]/10 px-2.5 text-xs font-semibold text-[var(--accent)] cursor-pointer hover:bg-[var(--accent)]/15"
            >
              <span>{CATALOG_MUSCLE_FILTER_META[m].label}</span>
              <X className="h-3 w-3" aria-hidden="true" />
            </button>
          ))}

          {selectedEquipmentFilters.map((eq) => (
            <button
              key={`active-eq-${eq}`}
              type="button"
              onClick={() => onToggleEquipmentFilter(eq)}
              aria-label={`Remover filtro ${CATALOG_EQUIPMENT_FILTER_META[eq].label}`}
              className="df-chip inline-flex min-h-[32px] items-center gap-1 rounded-full border border-[var(--accent)]/35 bg-[var(--accent)]/10 px-2.5 text-xs font-semibold text-[var(--accent)] cursor-pointer hover:bg-[var(--accent)]/15"
            >
              <span>{CATALOG_EQUIPMENT_FILTER_META[eq].label}</span>
              <X className="h-3 w-3" aria-hidden="true" />
            </button>
          ))}

          {selectedDifficulties.map((lvl) => (
            <button
              key={`active-lvl-${lvl}`}
              type="button"
              onClick={() => onToggleDifficulty(lvl)}
              aria-label={`Remover filtro ${CATALOG_LEVEL_META[lvl].label}`}
              className="df-chip inline-flex min-h-[32px] items-center gap-1 rounded-full border border-[var(--accent)]/35 bg-[var(--accent)]/10 px-2.5 text-xs font-semibold text-[var(--accent)] cursor-pointer hover:bg-[var(--accent)]/15"
            >
              <span>{CATALOG_LEVEL_META[lvl].label}</span>
              <X className="h-3 w-3" aria-hidden="true" />
            </button>
          ))}

          <button
            type="button"
            onClick={() => {
              void triggerHapticTap();
              onClearAll();
            }}
            className="df-chip inline-flex min-h-[32px] items-center gap-1 rounded-full px-2.5 text-xs font-bold text-[var(--text-muted)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            Limpar filtros
          </button>
        </div>
      )}
    </div>
  );
}
