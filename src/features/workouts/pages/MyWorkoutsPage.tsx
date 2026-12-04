import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Copy,
  Play,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { SEED_EXERCISES_BY_ID } from '@/data/seedExercises';
import { TEMPLATE_WORKOUTS } from '@/data/seedWorkouts';
import type { Workout } from '@/domain/models/workout';
import { WorkoutBuilderModal } from '@/features/workouts/components/WorkoutBuilderModal';
import { useWorkoutStore } from '@/features/workouts/store/useWorkoutStore';
import { Button } from '@/shared/components/Button';
import { triggerHapticTap } from '@/shared/platform/nativeBridge';

export function MyWorkoutsPage() {
  const navigate = useNavigate();
  const userWorkouts = useWorkoutStore((s) => s.userWorkouts);
  const startSession = useWorkoutStore((s) => s.startSession);
  const cloneTemplate = useWorkoutStore((s) => s.cloneTemplate);
  const deleteWorkout = useWorkoutStore((s) => s.deleteWorkout);

  const [builderOpen, setBuilderOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const handleStartWorkout = (workout: Workout) => {
    void triggerHapticTap();
    startSession(workout);
    navigate(`/treino/${workout.id}/ativo`);
  };

  const handleCreateNew = () => {
    setEditingId(null);
    setBuilderOpen(true);
  };

  const handleEdit = (id: string) => {
    setEditingId(id);
    setBuilderOpen(true);
  };

  const handleCloneTemplate = (templateId: string) => {
    const cloned = cloneTemplate(templateId);
    if (cloned) {
      setEditingId(cloned.id);
      setBuilderOpen(true);
    }
  };

  const renderExercisePreview = (workout: Workout) => {
    const names = workout.items
      .slice(0, 3)
      .map((i) => SEED_EXERCISES_BY_ID[i.exerciseId]?.name)
      .filter(Boolean);
    const extra = workout.items.length - names.length;
    return `${names.join(' · ')}${extra > 0 ? ` +${extra}` : ''}`;
  };

  return (
    <div className="mx-auto max-w-xl px-4 pt-4 pb-nav-safe safe-top">
      {/* Cabeçalho */}
      <header className="mb-5 flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
            Meus Treinos
          </h1>
          <p className="text-sm text-[var(--text-muted)]">
            Monte fichas A, B, C ou comece pelos treinos prontos
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          haptic
          onClick={handleCreateNew}
          className="shrink-0 whitespace-nowrap"
        >
          <Plus className="h-5 w-5 shrink-0" />
          Nova ficha
        </Button>
      </header>

      {/* Seção 1: Minhas Fichas Personalizadas */}
      <section className="mb-7">
        <h2 className="mb-3 text-xs font-extrabold uppercase tracking-wide text-[var(--text-muted)]">
          Minhas Fichas ({userWorkouts.length})
        </h2>

        {userWorkouts.length > 0 ? (
          <div className="space-y-3">
            {userWorkouts.map((wk) => (
              <article
                key={wk.id}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="text-base font-extrabold text-[var(--text-primary)]">
                      {wk.name}
                    </h3>
                    {wk.description && (
                      <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                        {wk.description}
                      </p>
                    )}
                    <p className="mt-1.5 text-xs font-medium text-[var(--text-secondary)]">
                      {wk.items.length} exercício(s)
                      {wk.items.length > 0 ? ` · ${renderExercisePreview(wk)}` : ''}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center">
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Excluir ${wk.name}`}
                      onClick={() => deleteWorkout(wk.id)}
                      className="text-rose-600 dark:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div className="mt-3.5 flex gap-2">
                  <Button
                    variant="primary"
                    size="md"
                    haptic
                    disabled={wk.items.length === 0}
                    onClick={() => handleStartWorkout(wk)}
                    className="flex-1"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    Iniciar Modo Treino
                  </Button>
                  <Button
                    variant="outline"
                    size="md"
                    onClick={() => handleEdit(wk.id)}
                  >
                    Editar
                  </Button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 text-center">
            <p className="text-sm font-bold text-[var(--text-primary)]">
              Nenhuma ficha personalizada ainda
            </p>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Crie sua ficha do zero ou clique em &ldquo;Personalizar&rdquo; em qualquer
              treino pronto abaixo.
            </p>
            <Button variant="primary" size="md" onClick={handleCreateNew} className="mt-3.5">
              <Plus className="h-4 w-4" />
              Criar minha primeira ficha
            </Button>
          </div>
        )}
      </section>

      {/* Seção 2: Treinos Prontos para Iniciantes */}
      <section>
        <div className="mb-3 flex items-center gap-1.5">
          <Sparkles className="h-4 w-4 text-[var(--accent)]" />
          <h2 className="text-xs font-extrabold uppercase tracking-wide text-[var(--text-muted)]">
            Treinos Prontos para Iniciantes
          </h2>
        </div>

        <div className="space-y-3">
          {TEMPLATE_WORKOUTS.map((tpl) => (
            <article
              key={tpl.id}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="inline-block rounded-full bg-[var(--accent)]/15 px-2.5 py-0.5 text-[11px] font-bold text-[var(--accent)]">
                    Iniciante · {tpl.items.length} exercícios
                  </span>
                  <h3 className="mt-1.5 text-base font-extrabold text-[var(--text-primary)]">
                    {tpl.name}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
                    {tpl.description}
                  </p>
                  <p className="mt-2 text-xs font-medium text-[var(--text-secondary)]">
                    {renderExercisePreview(tpl)}
                  </p>
                </div>
              </div>

              <div className="mt-3.5 flex gap-2">
                <Button
                  variant="primary"
                  size="md"
                  haptic
                  onClick={() => handleStartWorkout(tpl)}
                  className="flex-1"
                >
                  <Play className="h-4 w-4 fill-current" />
                  Treinar agora
                </Button>
                <Button
                  variant="outline"
                  size="md"
                  onClick={() => handleCloneTemplate(tpl.id)}
                >
                  <Copy className="h-4 w-4" />
                  Personalizar
                </Button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Modal de Montagem / Edição de Ficha */}
      {builderOpen && (
        <WorkoutBuilderModal
          key={editingId ?? 'new-workout'}
          open={builderOpen}
          onClose={() => setBuilderOpen(false)}
          editingWorkoutId={editingId}
        />
      )}
    </div>
  );
}
