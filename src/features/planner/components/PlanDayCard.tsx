import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRightLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Dumbbell,
  Edit3,
  ExternalLink,
  HeartPulse,
  Play,
  RefreshCw,
} from 'lucide-react';
import { SEED_EXERCISES_BY_ID } from '@/data/seedExercises';
import { DIFFICULTY_META, EQUIPMENT_META } from '@/domain/models/exercise';
import {
  CARDIO_INTENSITIES,
  CARDIO_INTENSITY_META,
  CARDIO_MODALITIES,
  CARDIO_MODALITY_META,
  type CardioPrescription,
  type PlanItemProgress,
  type Workout,
} from '@/domain/models/workout';
import { formatCardioSummary } from '@/features/planner/planGenerator';
import { Button } from '@/shared/components/Button';
import { triggerHapticSuccess, triggerHapticTap } from '@/shared/platform/nativeBridge';

interface PlanDayCardProps {
  weekdayLabel: string;
  workout: Workout;
  workoutIndex: number;
  isPreview: boolean;
  defaultExpanded?: boolean;
  progressMap?: Record<string, PlanItemProgress>;
  onStartActiveWorkout?: (workout: Workout) => void;
  onEditWorkout?: (workoutId: string) => void;
  onRegenerateDay?: (workoutIndex: number) => void;
  onSubstituteItem?: (workoutId: string, itemId: string, exerciseId: string) => void;
  onToggleItemCompleted?: (
    workoutId: string,
    itemId: string,
    sets: number,
    reps: string,
  ) => void;
  onToggleSetCompleted?: (
    workoutId: string,
    itemId: string,
    setIndex: number,
    totalSets: number,
    reps: string,
  ) => void;
  onUpdateActualReps?: (
    workoutId: string,
    itemId: string,
    actualReps: string,
    sets: number,
  ) => void;
  onUpdateCardio?: (workoutId: string, patch: Partial<CardioPrescription>) => void;
  onCompleteDayToHistory?: (workoutId: string) => void;
}

export function PlanDayCard({
  weekdayLabel,
  workout,
  workoutIndex,
  isPreview,
  defaultExpanded = false,
  progressMap = {},
  onStartActiveWorkout,
  onEditWorkout,
  onRegenerateDay,
  onSubstituteItem,
  onToggleItemCompleted,
  onToggleSetCompleted,
  onUpdateActualReps,
  onUpdateCardio,
  onCompleteDayToHistory,
}: PlanDayCardProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [editingCardio, setEditingCardio] = useState(false);

  const strengthMin = workout.estimatedStrengthMinutes ?? 30;
  const cardioMin =
    workout.cardio?.enabled && workout.cardio.durationMinutes > 0
      ? workout.cardio.durationMinutes
      : 0;
  const totalMin = workout.estimatedTotalMinutes ?? strengthMin + cardioMin;

  const workedMusclesText =
    workout.workedMuscles && workout.workedMuscles.length > 0
      ? workout.workedMuscles.join(' · ')
      : 'Treino estruturado';

  const completedExercisesCount = workout.items.filter(
    (item) => progressMap[item.id]?.completed,
  ).length;

  return (
    <article className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-xs transition-colors">
      {/* Cabeçalho do Dia */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center rounded-full bg-[var(--accent)] px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-[var(--accent-contrast)]">
              {weekdayLabel}
            </span>
            <span className="rounded-full bg-[var(--bg-surface-muted)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--text-secondary)]">
              {workout.items.length} exercícios
            </span>
            {!isPreview && completedExercisesCount > 0 && (
              <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                {completedExercisesCount}/{workout.items.length} feitos
              </span>
            )}
          </div>

          <h4 className="mt-2 text-base font-extrabold text-[var(--text-primary)]">
            {workout.name}
          </h4>
          <p className="mt-0.5 text-xs font-semibold text-[var(--accent)]">
            Músculos: {workedMusclesText}
          </p>
        </div>

        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => {
            void triggerHapticTap();
            setExpanded((prev) => !prev);
          }}
          className="df-chip inline-flex min-h-[42px] shrink-0 items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] px-3 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer"
        >
          <span>{expanded ? 'Recolher' : 'Detalhes'}</span>
          {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>
      </div>

      {/* Resumo de tempos (Musculação + Cardio + Total) */}
      <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px] font-bold text-[var(--text-secondary)]">
        <span className="inline-flex items-center gap-1 rounded-lg bg-[var(--bg-surface-muted)] px-2 py-1">
          <Dumbbell className="h-3.5 w-3.5 text-[var(--accent)]" />
          Musculação ~{strengthMin} min
        </span>
        <span className="inline-flex items-center gap-1 rounded-lg bg-[var(--bg-surface-muted)] px-2 py-1">
          <HeartPulse className="h-3.5 w-3.5 text-rose-500" />
          Cardio {cardioMin > 0 ? `${cardioMin} min` : '0 min'}
        </span>
        <span className="inline-flex items-center gap-1 rounded-lg border border-[var(--accent)]/30 bg-[var(--accent)]/10 px-2 py-1 text-[var(--accent)]">
          <Clock className="h-3.5 w-3.5" />
          Total ~{totalMin} min
        </span>
      </div>

      {/* Lista resumida sempre visível */}
      <ol className="mt-3 space-y-1.5 border-t border-[var(--border-subtle)]/70 pt-3">
        {workout.items.map((item, idx) => {
          const ex = SEED_EXERCISES_BY_ID[item.exerciseId];
          if (!ex) return null;
          const isDone = Boolean(progressMap[item.id]?.completed);
          return (
            <li
              key={item.id}
              className="flex items-center justify-between gap-2 text-xs"
            >
              <span
                className={`min-w-0 truncate font-semibold ${
                  isDone
                    ? 'text-[var(--text-muted)] line-through'
                    : 'text-[var(--text-primary)]'
                }`}
              >
                {idx + 1}. {ex.name}
              </span>
              <span className="shrink-0 font-bold text-[var(--accent)]">
                {item.sets}×{item.reps} · {item.restSeconds}s
              </span>
            </li>
          );
        })}
      </ol>

      {/* Linha resumo de Cardio */}
      <div className="mt-2.5 flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] px-3 py-2 text-xs">
        <div className="min-w-0">
          <p className="font-bold text-[var(--text-primary)]">
            Cardio: {formatCardioSummary(workout.cardio)}
          </p>
          {workout.cardio?.rationale && (
            <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
              {workout.cardio.rationale}
            </p>
          )}
        </div>
        {!isPreview && onUpdateCardio && (
          <button
            type="button"
            onClick={() => setEditingCardio((prev) => !prev)}
            className="inline-flex min-h-[40px] shrink-0 items-center rounded-lg px-2.5 text-xs font-bold text-[var(--accent)] hover:bg-[var(--bg-surface)] cursor-pointer"
          >
            {editingCardio ? 'Fechar' : 'Ajustar'}
          </button>
        )}
      </div>

      {/* Editor inline rápido de Cardio do dia */}
      {!isPreview && editingCardio && onUpdateCardio && (
        <div className="mt-2.5 space-y-2.5 rounded-xl border border-[var(--accent)]/40 bg-[var(--bg-app)] p-3 text-xs">
          <label className="flex min-h-[44px] cursor-pointer items-center justify-between gap-2">
            <span className="font-bold text-[var(--text-primary)]">Incluir cardio neste dia</span>
            <input
              type="checkbox"
              checked={Boolean(workout.cardio?.enabled)}
              onChange={(e) =>
                onUpdateCardio(workout.id, {
                  enabled: e.target.checked,
                  durationMinutes:
                    e.target.checked && (!workout.cardio?.durationMinutes || workout.cardio.durationMinutes === 0)
                      ? 15
                      : workout.cardio?.durationMinutes ?? 15,
                })
              }
              className="h-5 w-5 accent-[var(--accent)]"
            />
          </label>

          {workout.cardio?.enabled && (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <label className="block">
                <span className="text-[11px] font-bold text-[var(--text-muted)]">Modalidade</span>
                <select
                  value={workout.cardio.modality}
                  onChange={(e) =>
                    onUpdateCardio(workout.id, {
                      modality: e.target.value as CardioPrescription['modality'],
                    })
                  }
                  className="mt-0.5 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs font-bold"
                >
                  {CARDIO_MODALITIES.map((mod) => (
                    <option key={mod} value={mod}>
                      {CARDIO_MODALITY_META[mod].label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-[11px] font-bold text-[var(--text-muted)]">Intensidade</span>
                <select
                  value={workout.cardio.intensity}
                  onChange={(e) =>
                    onUpdateCardio(workout.id, {
                      intensity: e.target.value as CardioPrescription['intensity'],
                    })
                  }
                  className="mt-0.5 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs font-bold"
                >
                  {CARDIO_INTENSITIES.map((intKey) => (
                    <option key={intKey} value={intKey}>
                      {CARDIO_INTENSITY_META[intKey].label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-[11px] font-bold text-[var(--text-muted)]">Tempo (min)</span>
                <input
                  type="number"
                  min={5}
                  max={90}
                  value={workout.cardio.durationMinutes}
                  onChange={(e) =>
                    onUpdateCardio(workout.id, {
                      durationMinutes: Math.max(5, Math.min(90, Number(e.target.value) || 15)),
                    })
                  }
                  className="mt-0.5 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs font-bold"
                />
              </label>
            </div>
          )}
        </div>
      )}

      {/* DETALHES EXPANDIDOS DE CADA EXERCÍCIO + CONTROLE DE SÉRIES/REPS/SUBSTITUIÇÃO */}
      {expanded && (
        <div className="mt-3.5 space-y-2.5 border-t border-[var(--border-subtle)] pt-3.5">
          {workout.items.map((item, idx) => {
            const ex = SEED_EXERCISES_BY_ID[item.exerciseId];
            if (!ex) return null;

            const prog = progressMap[item.id];
            const isCompleted = Boolean(prog?.completed);
            const completedSets = prog?.completedSets ?? (isCompleted ? item.sets : 0);
            const actualReps = prog?.actualReps ?? item.reps;
            const displaySets = Math.min(item.sets, 6);

            return (
              <div
                key={item.id}
                className={`rounded-xl border p-3 transition-colors ${
                  isCompleted
                    ? 'border-emerald-500/40 bg-emerald-500/8 dark:bg-emerald-500/12'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface-muted)]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-extrabold text-[var(--accent)]">
                        #{idx + 1}
                      </span>
                      <h5
                        className={`text-sm font-extrabold ${
                          isCompleted
                            ? 'text-[var(--text-muted)] line-through'
                            : 'text-[var(--text-primary)]'
                        }`}
                      >
                        {ex.name}
                      </h5>
                    </div>

                    <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
                      <strong>Principal:</strong> {ex.primaryMuscle}
                      {ex.secondaryMuscles.length > 0
                        ? ` · Secundários: ${ex.secondaryMuscles.join(', ')}`
                        : ''}
                    </p>

                    <div className="mt-1.5 flex flex-wrap gap-1.5 text-[11px]">
                      <span className="rounded-md bg-[var(--bg-surface)] px-2 py-0.5 font-bold text-[var(--text-primary)]">
                        {item.sets} séries × {item.reps}
                      </span>
                      <span className="rounded-md bg-[var(--bg-surface)] px-2 py-0.5 font-semibold text-[var(--text-secondary)]">
                        Descanso {item.restSeconds}s
                      </span>
                      <span className="rounded-md bg-[var(--bg-surface)] px-2 py-0.5 font-semibold text-[var(--text-secondary)]">
                        {EQUIPMENT_META[ex.equipment].label}
                      </span>
                      <span className="rounded-md bg-[var(--bg-surface)] px-2 py-0.5 font-semibold text-[var(--text-muted)]">
                        {DIFFICULTY_META[ex.difficulty].label}
                      </span>
                    </div>

                    <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--text-muted)]">
                      <strong>Orientação:</strong> {ex.startingPosition}
                    </p>
                  </div>

                  {!isPreview && onToggleItemCompleted && (
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={isCompleted}
                      aria-label={`Marcar ${ex.name} como concluído`}
                      onClick={() => {
                        if (!isCompleted) void triggerHapticSuccess();
                        else void triggerHapticTap();
                        onToggleItemCompleted(workout.id, item.id, item.sets, item.reps);
                      }}
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 cursor-pointer ${
                        isCompleted
                          ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)]'
                          : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-transparent hover:border-[var(--accent)]'
                      }`}
                    >
                      <Check className="h-5 w-5 stroke-[3]" />
                    </button>
                  )}
                </div>

                {/* Controle interativo de séries/reps realizadas + Substituir + Abrir guia */}
                {!isPreview && (
                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)]/70 pt-2.5">
                    <div className="flex flex-wrap items-center gap-1">
                      {onToggleSetCompleted &&
                        Array.from({ length: displaySets }).map((_, sIdx) => {
                          const done = sIdx < completedSets;
                          return (
                            <button
                              key={sIdx}
                              type="button"
                              aria-pressed={done}
                              aria-label={`Série ${sIdx + 1} de ${ex.name}`}
                              onClick={() => {
                                void triggerHapticTap();
                                onToggleSetCompleted(
                                  workout.id,
                                  item.id,
                                  sIdx,
                                  item.sets,
                                  item.reps,
                                );
                              }}
                              className={`min-h-[38px] min-w-[38px] rounded-lg border px-2 text-xs font-extrabold cursor-pointer ${
                                done
                                  ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)]'
                                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                              }`}
                            >
                              S{sIdx + 1}
                            </button>
                          );
                        })}

                      {onUpdateActualReps && (
                        <label className="ml-1 flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                          <span>Reps:</span>
                          <input
                            type="text"
                            aria-label={`Repetições realizadas em ${ex.name}`}
                            value={actualReps}
                            onChange={(e) =>
                              onUpdateActualReps(
                                workout.id,
                                item.id,
                                e.target.value,
                                item.sets,
                              )
                            }
                            className="min-h-[38px] w-20 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-center text-xs font-bold text-[var(--text-primary)]"
                          />
                        </label>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      {onSubstituteItem && (
                        <button
                          type="button"
                          onClick={() => {
                            void triggerHapticTap();
                            onSubstituteItem(workout.id, item.id, ex.id);
                          }}
                          className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-bold text-[var(--text-secondary)] hover:border-[var(--accent)] cursor-pointer"
                        >
                          <ArrowRightLeft className="h-3.5 w-3.5 text-[var(--accent)]" />
                          Substituir
                        </button>
                      )}
                      <Link
                        to={`/exercicio/${ex.slug}`}
                        className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-bold text-[var(--accent)] hover:border-[var(--accent)]"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Vídeo
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Ações do Dia (somente no plano ativo) */}
      {!isPreview && (
        <div className="mt-3.5 space-y-2 border-t border-[var(--border-subtle)]/60 pt-3">
          <div className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap">
            {onStartActiveWorkout && (
              <Button
                variant="primary"
                size="md"
                haptic
                onClick={() => onStartActiveWorkout(workout)}
                className="sm:flex-1"
              >
                <Play className="h-4 w-4 shrink-0 fill-current" />
                <span>Iniciar este treino</span>
              </Button>
            )}
            {onEditWorkout && (
              <Button
                variant="outline"
                size="md"
                onClick={() => onEditWorkout(workout.id)}
              >
                <Edit3 className="h-4 w-4 shrink-0" />
                <span>Editar dia</span>
              </Button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            {onRegenerateDay && (
              <Button
                variant="ghost"
                size="md"
                onClick={() => {
                  void triggerHapticTap();
                  onRegenerateDay(workoutIndex);
                }}
                className="border border-[var(--border-subtle)] px-2.5 text-xs"
              >
                <RefreshCw className="h-3.5 w-3.5 shrink-0" />
                <span>Regenerar só este dia</span>
              </Button>
            )}
            {onCompleteDayToHistory && (
              <Button
                variant="secondary"
                size="md"
                haptic
                onClick={() => {
                  void triggerHapticSuccess();
                  onCompleteDayToHistory(workout.id);
                }}
                className="px-2.5 text-xs"
              >
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                <span>Concluir sessão</span>
              </Button>
            )}
          </div>
        </div>
      )}
    </article>
  );
}
