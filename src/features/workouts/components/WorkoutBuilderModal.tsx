import { useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Search, Trash2 } from 'lucide-react';
import { SEED_EXERCISES, SEED_EXERCISES_BY_ID } from '@/data/seedExercises';
import { MUSCLE_GROUP_META, type MuscleGroup } from '@/domain/models/exercise';
import type { Workout } from '@/domain/models/workout';
import { useExerciseSearch } from '@/features/exercises/hooks/useExerciseSearch';
import { useWorkoutStore } from '@/features/workouts/store/useWorkoutStore';
import { BottomSheet } from '@/shared/components/BottomSheet';
import { Button } from '@/shared/components/Button';

interface WorkoutBuilderModalProps {
  open: boolean;
  onClose: () => void;
  /** Se informado, edita uma ficha existente; caso contrário cria nova */
  editingWorkoutId: string | null;
}

export function WorkoutBuilderModal({
  open,
  onClose,
  editingWorkoutId,
}: WorkoutBuilderModalProps) {
  const userWorkouts = useWorkoutStore((s) => s.userWorkouts);
  const createWorkout = useWorkoutStore((s) => s.createWorkout);
  const updateWorkout = useWorkoutStore((s) => s.updateWorkout);
  const addExerciseToWorkout = useWorkoutStore((s) => s.addExerciseToWorkout);
  const removeExerciseFromWorkout = useWorkoutStore((s) => s.removeExerciseFromWorkout);
  const moveExerciseInWorkout = useWorkoutStore((s) => s.moveExerciseInWorkout);
  const updateExerciseItem = useWorkoutStore((s) => s.updateExerciseItem);

  const existing: Workout | undefined = editingWorkoutId
    ? userWorkouts.find((w) => w.id === editingWorkoutId)
    : undefined;

  const [createdId, setCreatedId] = useState<string | null>(null);
  const activeWorkout: Workout | undefined =
    existing ?? (createdId ? userWorkouts.find((w) => w.id === createdId) : undefined);

  const [name, setName] = useState(existing?.name ?? '');
  const [description, setDescription] = useState(existing?.description ?? '');
  const [showPicker, setShowPicker] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [muscleFilter, setMuscleFilter] = useState<MuscleGroup | null>(null);

  const catalogMatches = useExerciseSearch(SEED_EXERCISES, {
    query: searchQuery,
    muscleGroup: muscleFilter,
    equipment: null,
  });

  const handleClose = () => {
    setCreatedId(null);
    setShowPicker(false);
    setSearchQuery('');
    setMuscleFilter(null);
    onClose();
  };

  const ensureWorkoutCreated = (): Workout => {
    if (activeWorkout) {
      updateWorkout(activeWorkout.id, { name, description });
      return activeWorkout;
    }
    const wk = createWorkout(name.trim() || 'Treino A', description);
    setCreatedId(wk.id);
    setName(wk.name);
    return wk;
  };

  const handleSaveHeaderAndClose = () => {
    ensureWorkoutCreated();
    handleClose();
  };

  const handlePickExercise = (exerciseId: string) => {
    const wk = ensureWorkoutCreated();
    addExerciseToWorkout(wk.id, exerciseId, { sets: 3, reps: '12', restSeconds: 60 });
  };

  return (
    <BottomSheet
      open={open}
      onClose={handleClose}
      title={activeWorkout ? 'Editar ficha de treino' : 'Nova ficha de treino'}
      subtitle="Monte sua sequência (Treino A, B, C) escolhendo exercícios do catálogo"
      size="lg"
      footer={
        <div className="flex gap-2">
          <Button variant="outline" size="md" onClick={handleClose} className="flex-1">
            Fechar
          </Button>
          <Button
            variant="primary"
            size="md"
            haptic
            onClick={handleSaveHeaderAndClose}
            className="flex-1"
          >
            Salvar ficha
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        {/* Nome e descrição */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="workout-name-input"
              className="mb-1 block text-xs font-bold uppercase tracking-wide text-[var(--text-muted)]"
            >
              Nome da ficha
            </label>
            <input
              id="workout-name-input"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (activeWorkout) {
                  updateWorkout(activeWorkout.id, { name: e.target.value });
                }
              }}
              placeholder="Ex.: Treino A — Peito e Tríceps"
              className="min-h-[46px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 text-[16px] text-[var(--text-primary)]"
            />
          </div>

          <div>
            <label
              htmlFor="workout-desc-input"
              className="mb-1 block text-xs font-bold uppercase tracking-wide text-[var(--text-muted)]"
            >
              Observação (opcional)
            </label>
            <input
              id="workout-desc-input"
              type="text"
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (activeWorkout) {
                  updateWorkout(activeWorkout.id, { description: e.target.value });
                }
              }}
              placeholder="Ex.: Segunda e quinta · foco em postura"
              className="min-h-[46px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-[16px] text-[var(--text-primary)]"
            />
          </div>
        </div>

        {/* Seletor rápido de exercícios do catálogo */}
        <div className="border-t border-[var(--border-subtle)] pt-4">
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wide text-[var(--text-muted)]">
              Exercícios ({activeWorkout?.items.length ?? 0})
            </h3>
            <Button
              variant={showPicker ? 'secondary' : 'primary'}
              size="md"
              onClick={() => setShowPicker((prev) => !prev)}
            >
              <Plus className="h-4 w-4" />
              {showPicker ? 'Ocultar catálogo' : 'Adicionar exercício'}
            </Button>
          </div>

          {showPicker && (
            <div className="mb-4 space-y-2.5 rounded-2xl border border-[var(--accent)]/40 bg-[var(--bg-surface-muted)] p-3">
              <div className="relative flex items-center">
                <Search className="pointer-events-none absolute left-3 h-4 w-4 text-[var(--text-muted)]" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar no catálogo..."
                  className="min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2 pr-3 pl-9 text-[16px] text-[var(--text-primary)]"
                />
              </div>

              <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1">
                <button
                  type="button"
                  onClick={() => setMuscleFilter(null)}
                  className={`df-chip min-h-[40px] shrink-0 rounded-full px-3.5 text-xs font-bold cursor-pointer ${
                    muscleFilter === null
                      ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                      : 'bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                  }`}
                >
                  Todos
                </button>
                {(Object.keys(MUSCLE_GROUP_META) as MuscleGroup[]).map((group) => (
                  <button
                    key={group}
                    type="button"
                    onClick={() => setMuscleFilter(muscleFilter === group ? null : group)}
                    className={`df-chip min-h-[40px] shrink-0 rounded-full px-3.5 text-xs font-bold cursor-pointer ${
                      muscleFilter === group
                        ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                        : 'bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {MUSCLE_GROUP_META[group].label}
                  </button>
                ))}
              </div>

              <div className="max-h-56 space-y-1.5 overflow-y-auto pr-1">
                {catalogMatches.map((ex) => {
                  const countInWorkout =
                    activeWorkout?.items.filter((i) => i.exerciseId === ex.id).length ?? 0;
                  return (
                    <button
                      key={ex.id}
                      type="button"
                      onClick={() => handlePickExercise(ex.id)}
                      className="flex min-h-[48px] w-full items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-left hover:border-[var(--accent)] cursor-pointer"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-[var(--text-primary)]">
                          {ex.name}
                        </p>
                        <p className="text-xs text-[var(--text-muted)]">
                          {MUSCLE_GROUP_META[ex.muscleGroup].label} · {ex.primaryMuscle}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        {countInWorkout > 0 && (
                          <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                            +{countInWorkout}
                          </span>
                        )}
                        <Plus className="h-5 w-5 text-[var(--accent)]" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Lista de exercícios já na ficha */}
          {activeWorkout && activeWorkout.items.length > 0 ? (
            <div className="space-y-2.5">
              {activeWorkout.items.map((item, idx) => {
                const ex = SEED_EXERCISES_BY_ID[item.exerciseId];
                if (!ex) return null;
                return (
                  <div
                    key={item.id}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="min-w-0 flex-1 text-sm font-bold text-[var(--text-primary)]">
                        {idx + 1}. {ex.name}
                      </p>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          aria-label="Mover para cima"
                          onClick={() =>
                            moveExerciseInWorkout(activeWorkout.id, item.id, 'up')
                          }
                          className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] disabled:opacity-35 cursor-pointer"
                        >
                          <ArrowUp className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === activeWorkout.items.length - 1}
                          aria-label="Mover para baixo"
                          onClick={() =>
                            moveExerciseInWorkout(activeWorkout.id, item.id, 'down')
                          }
                          className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] disabled:opacity-35 cursor-pointer"
                        >
                          <ArrowDown className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Remover ${ex.name}`}
                          onClick={() =>
                            removeExerciseFromWorkout(activeWorkout.id, item.id)
                          }
                          className="flex h-11 w-11 items-center justify-center rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {/* Séries, Repetições e Descanso */}
                    <div className="mt-2.5 grid grid-cols-3 gap-2">
                      <label className="block">
                        <span className="text-[11px] font-bold text-[var(--text-muted)]">
                          Séries
                        </span>
                        <input
                          type="number"
                          min={1}
                          max={20}
                          value={item.sets}
                          onChange={(e) =>
                            updateExerciseItem(activeWorkout.id, item.id, {
                              sets: Math.max(1, Math.min(20, Number(e.target.value) || 1)),
                            })
                          }
                          className="mt-0.5 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-sm font-bold text-[var(--text-primary)]"
                        />
                      </label>

                      <label className="block">
                        <span className="text-[11px] font-bold text-[var(--text-muted)]">
                          Reps / Tempo
                        </span>
                        <input
                          type="text"
                          value={item.reps}
                          onChange={(e) =>
                            updateExerciseItem(activeWorkout.id, item.id, {
                              reps: e.target.value,
                            })
                          }
                          className="mt-0.5 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-sm font-bold text-[var(--text-primary)]"
                        />
                      </label>

                      <label className="block">
                        <span className="text-[11px] font-bold text-[var(--text-muted)]">
                          Descanso (s)
                        </span>
                        <select
                          value={item.restSeconds}
                          onChange={(e) =>
                            updateExerciseItem(activeWorkout.id, item.id, {
                              restSeconds: Number(e.target.value),
                            })
                          }
                          className="mt-0.5 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-sm font-bold text-[var(--text-primary)]"
                        >
                          <option value={45}>45s</option>
                          <option value={60}>60s</option>
                          <option value={90}>90s</option>
                          <option value={120}>120s</option>
                        </select>
                      </label>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="rounded-xl border border-dashed border-[var(--border-strong)] p-5 text-center text-sm text-[var(--text-muted)]">
              Toque em <strong>Adicionar exercício</strong> acima para montar sua ficha.
            </p>
          )}
        </div>
      </div>
    </BottomSheet>
  );
}
