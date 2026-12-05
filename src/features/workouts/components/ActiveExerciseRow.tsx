import { useState } from 'react';
import { ArrowRightLeft, Check, Eye, ImageOff, Timer } from 'lucide-react';
import type { Exercise } from '@/domain/models/exercise';
import type { WorkoutExerciseItem } from '@/domain/models/workout';
import { triggerHapticSuccess, triggerHapticTap } from '@/shared/platform/nativeBridge';
import { resolveMediaUrl } from '@/shared/platform/supabaseClient';

interface ActiveExerciseRowProps {
  item: WorkoutExerciseItem;
  exercise: Exercise;
  isSubstituted?: boolean;
  index: number;
  completed: boolean;
  completedSets: number;
  savedWeight: string;
  onWeightChange: (weight: string) => void;
  onToggleSet: (setIndex: number) => void;
  onToggleComplete: () => void;
  onExpandExecution: () => void;
  onOpenSubstitutes: () => void;
  onStartRest: (seconds: number) => void;
}

export function ActiveExerciseRow({
  item,
  exercise,
  isSubstituted = false,
  index,
  completed,
  completedSets,
  savedWeight,
  onWeightChange,
  onToggleSet,
  onToggleComplete,
  onExpandExecution,
  onOpenSubstitutes,
  onStartRest,
}: ActiveExerciseRowProps) {
  const displaySets = Math.min(item.sets, 6);
  const [thumbError, setThumbError] = useState(false);

  return (
    <article
      className={`rounded-2xl border p-3 transition-all ${
        completed
          ? 'border-emerald-500/40 bg-emerald-500/8 dark:bg-emerald-500/12'
          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-xs'
      }`}
    >
      <div className="flex items-center gap-3">
        {/* Miniatura visual anatômica com toque para expandir */}
        <button
          type="button"
          onClick={() => {
            void triggerHapticTap();
            onExpandExecution();
          }}
          aria-label={`Ver demonstração de ${exercise.name}`}
          className="relative aspect-[4/3] w-20 shrink-0 overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[#EEF3F8] dark:bg-slate-800 cursor-pointer"
        >
          {!thumbError && exercise.thumbnailUrl ? (
            <img
              src={resolveMediaUrl(exercise.thumbnailUrl)}
              alt={exercise.name}
              loading="lazy"
              decoding="async"
              onError={() => setThumbError(true)}
              className={`h-full w-full object-contain ${completed ? 'opacity-65' : ''}`}
            />
          ) : (
            <span className="flex h-full w-full flex-col items-center justify-center gap-0.5 text-[9px] font-semibold text-[var(--text-muted)]">
              <ImageOff className="h-3.5 w-3.5" />
              <span>Sem prévia</span>
            </span>
          )}
          <span className="absolute top-1 left-1 flex h-5 w-5 items-center justify-center rounded-md bg-slate-900/80 text-[10px] font-bold text-white">
            {index + 1}
          </span>
        </button>

        {/* Dados do exercício e séries */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <h3
              className={`text-sm font-extrabold leading-snug ${
                completed
                  ? 'text-[var(--text-muted)] line-through'
                  : 'text-[var(--text-primary)]'
              }`}
            >
              {exercise.name}
            </h3>
            {isSubstituted && (
              <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-800 dark:text-amber-300">
                Substituído hoje
              </span>
            )}
          </div>
          <p className="mt-0.5 text-xs font-bold text-[var(--accent)]">
            {item.sets} séries × {item.reps} · Descanso {item.restSeconds}s
          </p>
          {!isSubstituted && item.notes && (
            <p className="mt-1 line-clamp-2 text-xs text-[var(--text-muted)]">{item.notes}</p>
          )}
          {isSubstituted && (
            <p className="mt-1 line-clamp-2 text-xs text-[var(--text-muted)]">
              {exercise.breathingTip}
            </p>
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

      {/* Séries individuais + Memória de carga (kg) */}
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)]/60 pt-2.5">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={`Séries de ${exercise.name}`}>
          {Array.from({ length: displaySets }).map((_, sIdx) => {
            const done = sIdx < completedSets;
            return (
              <button
                key={sIdx}
                type="button"
                aria-pressed={done}
                aria-label={`Série ${sIdx + 1} de ${exercise.name}`}
                onClick={() => {
                  void triggerHapticTap();
                  onToggleSet(sIdx);
                }}
                className={`df-chip flex min-h-[42px] min-w-[42px] items-center justify-center rounded-xl border px-2 text-xs font-extrabold cursor-pointer ${
                  done
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] hover:border-[var(--accent)]'
                }`}
              >
                S{sIdx + 1}
              </button>
            );
          })}
        </div>

        <label className="flex items-center gap-1.5">
          <span className="text-[11px] font-bold text-[var(--text-muted)]">Carga:</span>
          <input
            type="text"
            inputMode="decimal"
            value={savedWeight}
            onChange={(e) => onWeightChange(e.target.value)}
            placeholder="ex: 10 kg"
            aria-label={`Carga usada em ${exercise.name}`}
            className="min-h-[42px] w-24 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] px-2 text-center text-xs font-bold text-[var(--text-primary)] placeholder:font-normal placeholder:text-[var(--text-muted)]"
          />
        </label>
      </div>

      {/* Ações rápidas em 1 toque: Ver execução + Trocar aparelho + Descansar */}
      <div className="mt-2.5 flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => {
            void triggerHapticTap();
            onExpandExecution();
          }}
          className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[var(--bg-surface-muted)] px-2.5 text-xs font-bold text-[var(--text-primary)] transition-colors hover:opacity-90 cursor-pointer"
        >
          <Eye className="h-4 w-4 shrink-0 text-[var(--accent)]" />
          <span className="truncate">Ver execução completa</span>
        </button>

        <button
          type="button"
          onClick={() => {
            void triggerHapticTap();
            onOpenSubstitutes();
          }}
          aria-label={`Aparelho ocupado? Trocar ${exercise.name}`}
          title="Aparelho ocupado? Trocar"
          className="inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent)] cursor-pointer"
        >
          <ArrowRightLeft className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={() => {
            void triggerHapticTap();
            onStartRest(item.restSeconds);
          }}
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-bold text-[var(--text-secondary)] hover:border-[var(--accent)] cursor-pointer"
        >
          <Timer className="h-4 w-4 text-[var(--accent)]" />
          <span>{item.restSeconds}s</span>
        </button>
      </div>
    </article>
  );
}
