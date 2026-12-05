import {
  Activity,
  ArrowDownCircle,
  ArrowUpCircle,
  ChevronRight,
  Footprints,
  Info,
  Layers,
  Shield,
  X,
} from 'lucide-react';
import {
  EXERCISE_CATEGORIES,
  EXERCISE_CATEGORY_META,
  type Exercise,
  type ExerciseCategory,
  type SpecificMuscleId,
} from '@/domain/models/exercise';
import { triggerHapticTap } from '@/shared/platform/nativeBridge';

interface MuscleGroupsSectionProps {
  exercises: Exercise[];
  selectedCategory: ExerciseCategory | null;
  selectedSpecificMuscle: SpecificMuscleId | null;
  onSelectCategory: (category: ExerciseCategory | null, scrollToList?: boolean) => void;
  onSelectSpecificMuscle: (muscle: SpecificMuscleId | null) => void;
}

function getCategoryIcon(category: ExerciseCategory) {
  switch (category) {
    case 'PUSH':
      return <ArrowUpCircle className="h-5 w-5" />;
    case 'PULL':
      return <ArrowDownCircle className="h-5 w-5" />;
    case 'LEGS':
      return <Footprints className="h-5 w-5" />;
    case 'CORE':
    default:
      return <Shield className="h-5 w-5" />;
  }
}

export function MuscleGroupsSection({
  exercises,
  selectedCategory,
  selectedSpecificMuscle,
  onSelectCategory,
  onSelectSpecificMuscle,
}: MuscleGroupsSectionProps) {
  const countsByCategory: Record<ExerciseCategory, number> = {
    PUSH: 0,
    PULL: 0,
    LEGS: 0,
    CORE: 0,
  };

  for (const ex of exercises) {
    countsByCategory[ex.category] += 1;
  }

  const activeCategoryMeta = selectedCategory ? EXERCISE_CATEGORY_META[selectedCategory] : null;

  return (
    <section
      aria-labelledby="muscle-groups-heading"
      className="mb-5 space-y-3"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent)]/15 text-[var(--accent)]">
            <Layers className="h-4 w-4" />
          </div>
          <div>
            <h2
              id="muscle-groups-heading"
              className="text-base font-extrabold tracking-tight text-[var(--text-primary)]"
            >
              Grupos Musculares
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              4 categorias funcionais · Entenda a função e filtre os exercícios
            </p>
          </div>
        </div>

        {selectedCategory && (
          <button
            type="button"
            onClick={() => {
              void triggerHapticTap();
              onSelectCategory(null);
              onSelectSpecificMuscle(null);
            }}
            className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs font-bold text-[var(--text-secondary)] hover:border-[var(--accent)] cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
            Ver todas
          </button>
        )}
      </div>

      {/* Cards das 4 categorias musculares */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-4 lg:gap-3.5">
        {EXERCISE_CATEGORIES.map((cat) => {
          const meta = EXERCISE_CATEGORY_META[cat];
          const count = countsByCategory[cat];
          const isSelected = selectedCategory === cat;

          return (
            <article
              key={cat}
              className={`flex flex-col justify-between rounded-2xl border p-3.5 transition-all lg:p-4 ${
                isSelected
                  ? 'border-[var(--accent)] bg-[var(--accent)]/8 ring-2 ring-[var(--accent)]/25 shadow-sm'
                  : `border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-xs ${meta.surfaceAccentClass}`
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold ${meta.badgeClass}`}
                    >
                      {getCategoryIcon(cat)}
                      {meta.code}
                    </span>
                  </div>
                  <span className="shrink-0 rounded-full bg-[var(--bg-surface-muted)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--text-secondary)]">
                    {count} {count === 1 ? 'exercício' : 'exercícios'}
                  </span>
                </div>

                <h3 className="mt-2 text-sm font-extrabold leading-snug text-[var(--text-primary)]">
                  {meta.title}
                </h3>

                <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {meta.functionDescription}
                </p>

                <div className="mt-2.5">
                  <p className="mb-1 text-[10px] font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
                    Músculos do grupo
                  </p>
                  <ul className="flex flex-wrap gap-1">
                    {meta.muscles.map((muscle) => (
                      <li
                        key={muscle.id}
                        className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] px-2 py-0.5 text-[11px] font-semibold text-[var(--text-secondary)]"
                      >
                        {muscle.name}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <button
                type="button"
                aria-pressed={isSelected}
                onClick={() => {
                  void triggerHapticTap();
                  onSelectCategory(isSelected ? null : cat, !isSelected);
                }}
                className={`mt-3 flex min-h-[44px] w-full items-center justify-between rounded-xl px-3 text-xs font-extrabold transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                    : 'bg-[var(--bg-surface-muted)] text-[var(--text-primary)] hover:bg-[var(--accent)] hover:text-[var(--accent-contrast)]'
                }`}
              >
                <span className="truncate">
                  {isSelected
                    ? `Selecionado (${count})`
                    : `Acessar exercícios ${meta.code}`}
                </span>
                <ChevronRight className="h-4 w-4 shrink-0" />
              </button>
            </article>
          );
        })}
      </div>

      {/* Painel explicativo das funções musculares da categoria selecionada */}
      {activeCategoryMeta && (
        <div
          role="region"
          aria-label={`Funções dos músculos de ${activeCategoryMeta.title}`}
          className="rounded-2xl border border-[var(--accent)]/40 bg-[var(--bg-surface)] p-4 shadow-xs"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <Info className="h-4 w-4 shrink-0 text-[var(--accent)]" />
              <h3 className="text-xs font-extrabold uppercase tracking-wide text-[var(--accent)]">
                Funções Musculares — {activeCategoryMeta.code} ({activeCategoryMeta.title})
              </h3>
            </div>
            {selectedSpecificMuscle && (
              <button
                type="button"
                onClick={() => {
                  void triggerHapticTap();
                  onSelectSpecificMuscle(null);
                }}
                className="text-[11px] font-bold text-[var(--accent)] hover:underline cursor-pointer"
              >
                Mostrar todos os músculos
              </button>
            )}
          </div>

          <p className="mt-1.5 text-xs text-[var(--text-muted)]">
            Toque em um músculo específico abaixo para filtrar somente os exercícios voltados a ele:
          </p>

          <div className="mt-2.5 grid grid-cols-1 gap-2 md:grid-cols-2">
            {activeCategoryMeta.muscles.map((muscle) => {
              const activeMuscle = selectedSpecificMuscle === muscle.id;
              const muscleExerciseCount = exercises.filter(
                (ex) =>
                  ex.category === activeCategoryMeta.id &&
                  ex.specificMuscles.includes(muscle.id),
              ).length;

              return (
                <button
                  key={muscle.id}
                  type="button"
                  aria-pressed={activeMuscle}
                  onClick={() => {
                    void triggerHapticTap();
                    onSelectSpecificMuscle(activeMuscle ? null : muscle.id);
                  }}
                  className={`flex w-full items-start justify-between gap-3 rounded-xl border p-2.5 text-left transition-colors cursor-pointer ${
                    activeMuscle
                      ? 'border-[var(--accent)] bg-[var(--accent)]/12'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] hover:border-[var(--accent)]/60'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <Activity className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                      <span className="text-xs font-extrabold text-[var(--text-primary)]">
                        {muscle.name}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {muscle.functionDescription}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                      activeMuscle
                        ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                        : 'bg-[var(--bg-surface)] text-[var(--text-muted)]'
                    }`}
                  >
                    {muscleExerciseCount}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
