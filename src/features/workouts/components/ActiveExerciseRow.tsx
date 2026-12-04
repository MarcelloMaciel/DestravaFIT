import { Check, Eye, Timer } from 'lucide-react';
import type { Exercise } from '@/domain/models/exercise';
import type { WorkoutExerciseItem } from '@/domain/models/workout';
import { resolveMediaUrl } from '@/shared/platform/supabaseClient';
import { triggerHapticSuccess, triggerHapticTap } from '@/shared/platform/nativeBridge';

interface ActiveExerciseRowProps {
  item: WorkoutExerciseItem;
  exercise: Exercise;
  index: number;
  completed: boolean;
  onToggleComplete: () => void;
  onExpandExecution: () => void;
  onStartRest: (seconds: number) => void;
}

export function ActiveExerciseRow({
  item,
  exercise,
  index,
  completed,
  onToggleComplete,
  onExpandExecution,
  onStartRest,
}: ActiveExerciseRowProps) {
  return (
    <article
      className={`rounded-2xl border p-3 transition-all ${
        completed
          ? 'border-emerald-500/40 bg-emerald-500/8 dark:bg-emerald-500/12'
          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-xs'
      }`}
    >
      <div className="flex items-center gap-3">
        {/* Miniatura visual leve com toque para expandir */}
        <button
          type="button"
          onClick={() => {
            void triggerHapticTap();
            onExpandExecution();
          }}
          aria-label={`Ver demonstração de ${exercise.name}`}
          className="relative aspect-[4/3] w-20 shrink-0 overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-slate-200 dark:bg-slate-800 cursor-pointer"
        >
          <img
            src={resolveMediaUrl(exercise.thumbnailUrl)}
            alt={exercise.name}
            loading="lazy"
            className={`h-full w-full object-cover ${completed ? 'opacity-65' : ''}`}
          />
          <span className="absolute top-1 left-1 flex h-5 w-5 items-center justify-center rounded-md bg-slate-900/80 text-[10px] font-bold text-white">
            {index + 1}
          </span>
        </button>

        {/* Dados do exercício e séries */}
        <div className="min-w-0 flex-1">
          <h3
            className={`text-sm font-extrabold leading-snug ${
              completed
                ? 'text-[var(--text-muted)] line-through'
                : 'text-[var(--text-primary)]'
            }`}
          >
            {exercise.name}
          </h3>
          <p className="mt-0.5 text-xs font-bold text-[var(--accent)]">
            {item.sets} séries × {item.reps} · Descanso {item.restSeconds}s
          </p>
          {item.notes && (
            <p className="mt-1 line-clamp-2 text-xs text-[var(--text-muted)]">{item.notes}</p>
          )}
        </div>

        {/* Checkbox grande (>= 48x48px) para marcar concluído com 1 mão */}
        <button
          type="button"
          role="checkbox"
          aria-checked={completed}
          aria-label={
            completed
              ? `Desmarcar ${exercise.name} como concluído`
              : `Marcar ${exercise.name} como concluído`
          }
          onClick={() => {
            if (!completed) {
              void triggerHapticSuccess();
            } else {
              void triggerHapticTap();
            }
            onToggleComplete();
          }}
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 transition-all active:scale-95 cursor-pointer ${
            completed
              ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)] shadow-sm'
              : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-transparent hover:border-[var(--accent)]'
          }`}
        >
          <Check className="h-6 w-6 stroke-[3]" />
        </button>
      </div>

      {/* Ações rápidas em 1 toque: Ver execução completa + Iniciar descanso */}
      <div className="mt-2.5 flex items-center gap-2 border-t border-[var(--border-subtle)]/70 pt-2.5">
        <button
          type="button"
          onClick={() => {
            void triggerHapticTap();
            onExpandExecution();
          }}
          className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[var(--bg-surface-muted)] px-3 text-xs font-bold text-[var(--text-primary)] transition-colors hover:opacity-90 cursor-pointer"
        >
          <Eye className="h-4 w-4 text-[var(--accent)]" />
          Ver execução completa
        </button>

        <button
          type="button"
          onClick={() => {
            void triggerHapticTap();
            onStartRest(item.restSeconds);
          }}
          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-bold text-[var(--text-secondary)] hover:border-[var(--accent)] cursor-pointer"
        >
          <Timer className="h-4 w-4 text-[var(--accent)]" />
          Descansar {item.restSeconds}s
        </button>
      </div>
    </article>
  );
}
