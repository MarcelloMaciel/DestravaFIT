import {
  DIFFICULTIES,
  DIFFICULTY_META,
  EQUIPMENTS,
  EQUIPMENT_META,
  EXERCISE_CATEGORIES,
  EXERCISE_CATEGORY_META,
  SPECIFIC_MUSCLES,
  SPECIFIC_MUSCLE_META,
  type Difficulty,
  type Equipment,
  type ExerciseCategory,
  type SpecificMuscleId,
} from '@/domain/models/exercise';
import { triggerHapticTap } from '@/shared/platform/nativeBridge';

interface FilterChipsProps {
  selectedCategory: ExerciseCategory | null;
  onSelectCategory: (category: ExerciseCategory | null) => void;
  selectedSpecificMuscle: SpecificMuscleId | null;
  onSelectSpecificMuscle: (muscle: SpecificMuscleId | null) => void;
  selectedEquipment: Equipment | null;
  onSelectEquipment: (equipment: Equipment | null) => void;
  selectedDifficulty: Difficulty | null;
  onSelectDifficulty: (difficulty: Difficulty | null) => void;
}

export function FilterChips({
  selectedCategory,
  onSelectCategory,
  selectedSpecificMuscle,
  onSelectSpecificMuscle,
  selectedEquipment,
  onSelectEquipment,
  selectedDifficulty,
  onSelectDifficulty,
}: FilterChipsProps) {
  const chipClass = (active: boolean) =>
    `min-h-[40px] shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all active:scale-[0.97] cursor-pointer ${
      active
        ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)] shadow-xs'
        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
    }`;

  const visibleMuscles: SpecificMuscleId[] = selectedCategory
    ? EXERCISE_CATEGORY_META[selectedCategory].muscles.map((m) => m.id)
    : [...SPECIFIC_MUSCLES];

  return (
    <div className="grid grid-cols-1 gap-3 lg:grid-cols-2 lg:gap-4">
      {/* 1. Filtro por Categoria Muscular (PUSH, PULL, LEGS, CORE) */}
      <div className="min-w-0">
        <p className="mb-1.5 text-[11px] font-bold tracking-wide uppercase text-[var(--text-muted)]">
          Categoria Muscular
        </p>
        <div
          role="group"
          aria-label="Filtrar por categoria muscular"
          className="no-scrollbar flex gap-1.5 overflow-x-auto pr-4 pb-0.5 sm:flex-wrap sm:pr-0"
        >
          <button
            type="button"
            aria-pressed={selectedCategory === null}
            onClick={() => {
              void triggerHapticTap();
              onSelectCategory(null);
            }}
            className={chipClass(selectedCategory === null)}
          >
            Todas
          </button>
          {EXERCISE_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  void triggerHapticTap();
                  onSelectCategory(active ? null : cat);
                }}
                className={chipClass(active)}
              >
                {EXERCISE_CATEGORY_META[cat].shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Filtro por Músculo Específico */}
      <div>
        <p className="mb-1.5 text-[11px] font-bold tracking-wide uppercase text-[var(--text-muted)]">
          Músculo Específico
        </p>
        <div
          role="group"
          aria-label="Filtrar por músculo específico"
          className="no-scrollbar flex gap-1.5 overflow-x-auto pr-4 pb-0.5 sm:flex-wrap"
        >
          <button
            type="button"
            aria-pressed={selectedSpecificMuscle === null}
            onClick={() => {
              void triggerHapticTap();
              onSelectSpecificMuscle(null);
            }}
            className={chipClass(selectedSpecificMuscle === null)}
          >
            Todos
          </button>
          {visibleMuscles.map((muscleId) => {
            const active = selectedSpecificMuscle === muscleId;
            return (
              <button
                key={muscleId}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  void triggerHapticTap();
                  onSelectSpecificMuscle(active ? null : muscleId);
                }}
                className={chipClass(active)}
              >
                {SPECIFIC_MUSCLE_META[muscleId].shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Filtro por Equipamento */}
      <div>
        <p className="mb-1.5 text-[11px] font-bold tracking-wide uppercase text-[var(--text-muted)]">
          Equipamento
        </p>
        <div
          role="group"
          aria-label="Filtrar por equipamento"
          className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap"
        >
          <button
            type="button"
            aria-pressed={selectedEquipment === null}
            onClick={() => {
              void triggerHapticTap();
              onSelectEquipment(null);
            }}
            className={chipClass(selectedEquipment === null)}
          >
            Todos
          </button>
          {EQUIPMENTS.map((eq) => {
            const active = selectedEquipment === eq;
            return (
              <button
                key={eq}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  void triggerHapticTap();
                  onSelectEquipment(active ? null : eq);
                }}
                className={chipClass(active)}
              >
                {EQUIPMENT_META[eq].label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Filtro por Nível de Dificuldade */}
      <div>
        <p className="mb-1.5 text-[11px] font-bold tracking-wide uppercase text-[var(--text-muted)]">
          Nível de Dificuldade
        </p>
        <div
          role="group"
          aria-label="Filtrar por nível de dificuldade"
          className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap"
        >
          <button
            type="button"
            aria-pressed={selectedDifficulty === null}
            onClick={() => {
              void triggerHapticTap();
              onSelectDifficulty(null);
            }}
            className={chipClass(selectedDifficulty === null)}
          >
            Todos
          </button>
          {DIFFICULTIES.map((diff) => {
            const active = selectedDifficulty === diff;
            return (
              <button
                key={diff}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  void triggerHapticTap();
                  onSelectDifficulty(active ? null : diff);
                }}
                className={chipClass(active)}
              >
                {DIFFICULTY_META[diff].label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
