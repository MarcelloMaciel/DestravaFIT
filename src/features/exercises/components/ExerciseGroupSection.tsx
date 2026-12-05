import { ChevronDown } from 'lucide-react';
import type { Exercise } from '@/domain/models/exercise';
import { ExerciseCard } from '@/features/exercises/components/ExerciseCard';
import { triggerHapticTap } from '@/shared/platform/nativeBridge';

interface ExerciseGroupSectionProps {
  groupKey: string;
  title: string;
  dotClass: string;
  exercises: Exercise[];
  expanded: boolean;
  onToggle: () => void;
  selectedExerciseId: string | null;
  onOpenExercise: (exercise: Exercise) => void;
}

export function ExerciseGroupSection({
  groupKey,
  title,
  dotClass,
  exercises,
  expanded,
  onToggle,
  selectedExerciseId,
  onOpenExercise,
}: ExerciseGroupSectionProps) {
  const panelId = `exercise-group-panel-${groupKey.replace(/[^a-z0-9_-]/gi, '-')}`;

  return (
    <section
      aria-label={title}
      data-testid={`exercise-group-${groupKey}`}
      className="space-y-2.5"
    >
      {/* Cabeçalho expansível / recolhível limpo e padronizado */}
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls={panelId}
        onClick={() => {
          void triggerHapticTap();
          onToggle();
        }}
        className="flex min-h-[48px] w-full items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 text-left transition-colors hover:border-[var(--border-strong)] cursor-pointer"
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            aria-hidden="true"
            className={`h-2.5 w-2.5 shrink-0 rounded-full ${dotClass}`}
          />
          <h2 className="truncate text-sm font-extrabold tracking-tight text-[var(--text-primary)] sm:text-[15px]">
            {title}
          </h2>
          <span className="shrink-0 rounded-full bg-[var(--bg-surface-muted)] px-2.5 py-0.5 text-xs font-bold text-[var(--text-secondary)]">
            {exercises.length}
          </span>
        </div>

        <ChevronDown
          aria-hidden="true"
          className={`h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform duration-200 ${
            expanded ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* Grade de exercícios com transição suave de expansão/recolhimento */}
      <div
        id={panelId}
        className="df-collapse"
        data-open={expanded ? 'true' : 'false'}
        aria-hidden={!expanded}
      >
        <div className="df-collapse-inner">
          {expanded && (
            <div className="grid grid-cols-1 gap-2.5 pt-0.5 pb-1 md:grid-cols-2 lg:gap-3 2xl:grid-cols-3">
              {exercises.map((exercise) => (
                <ExerciseCard
                  key={exercise.id}
                  exercise={exercise}
                  selected={selectedExerciseId === exercise.id}
                  onOpen={onOpenExercise}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
