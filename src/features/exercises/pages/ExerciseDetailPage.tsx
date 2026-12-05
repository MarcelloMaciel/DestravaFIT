import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRightLeft,
  Check,
  ChevronRight,
  Plus,
  PlusCircle,
  Star,
} from 'lucide-react';
import { SEED_EXERCISES, SEED_EXERCISES_BY_SLUG } from '@/data/seedExercises';
import {
  DIFFICULTY_META,
  EQUIPMENT_META,
  EXERCISE_CATEGORY_META,
  MUSCLE_GROUP_META,
} from '@/domain/models/exercise';
import { ExecutionGuide } from '@/features/exercises/components/ExecutionGuide';
import { ExercisePlayer } from '@/features/exercises/components/ExercisePlayer';
import { findExerciseSubstitutes } from '@/features/exercises/utils/substitutes';
import { useWorkoutStore } from '@/features/workouts/store/useWorkoutStore';
import { BottomSheet } from '@/shared/components/BottomSheet';
import { Button } from '@/shared/components/Button';
import { triggerHapticSuccess, triggerHapticTap } from '@/shared/platform/nativeBridge';
import { resolveMediaUrl } from '@/shared/platform/supabaseClient';

export function ExerciseDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  const userWorkouts = useWorkoutStore((s) => s.userWorkouts);
  const favoriteIds = useWorkoutStore((s) => s.favoriteExerciseIds);
  const toggleFavorite = useWorkoutStore((s) => s.toggleFavoriteExercise);
  const addExerciseToWorkout = useWorkoutStore((s) => s.addExerciseToWorkout);
  const createWorkout = useWorkoutStore((s) => s.createWorkout);

  const [pickerOpen, setPickerOpen] = useState(false);
  const [newWorkoutName, setNewWorkoutName] = useState('');
  const [addedFeedback, setAddedFeedback] = useState<string | null>(null);

  const exercise = slug ? SEED_EXERCISES_BY_SLUG[slug] : undefined;

  const substitutes = useMemo(
    () => (exercise ? findExerciseSubstitutes(exercise, SEED_EXERCISES, { limit: 3 }) : []),
    [exercise],
  );

  if (!exercise) {
    return (
      <div className="mx-auto w-full max-w-3xl py-12 text-center safe-top safe-x">
        <h1 className="text-xl font-bold text-[var(--text-primary)]">
          Exercício não encontrado
        </h1>
        <p className="mt-2 text-sm text-[var(--text-muted)]">
          Este exercício pode ter sido movido ou removido.
        </p>
        <Link to="/" className="mt-5 inline-block">
          <Button variant="primary">Voltar para a busca</Button>
        </Link>
      </div>
    );
  }

  const categoryMeta = EXERCISE_CATEGORY_META[exercise.category];
  const muscleMeta = MUSCLE_GROUP_META[exercise.muscleGroup];
  const equipmentMeta = EQUIPMENT_META[exercise.equipment];
  const isFavorite = favoriteIds.includes(exercise.id);

  const handleAddExisting = (workoutId: string, workoutName: string) => {
    addExerciseToWorkout(workoutId, exercise.id, {
      sets: exercise.recommendedSets,
      reps: exercise.recommendedReps,
    });
    void triggerHapticSuccess();
    setAddedFeedback(`Adicionado em "${workoutName}"`);
    setPickerOpen(false);
    setTimeout(() => setAddedFeedback(null), 2800);
  };

  const handleCreateAndAdd = () => {
    const name = newWorkoutName.trim() || 'Treino A';
    const created = createWorkout(name, 'Ficha personalizada');
    addExerciseToWorkout(created.id, exercise.id, {
      sets: exercise.recommendedSets,
      reps: exercise.recommendedReps,
    });
    void triggerHapticSuccess();
    setNewWorkoutName('');
    setAddedFeedback(`Criado "${created.name}" com este exercício`);
    setPickerOpen(false);
    setTimeout(() => setAddedFeedback(null), 2800);
  };

  return (
    <div className="mx-auto w-full max-w-6xl pt-2 pb-nav-safe safe-top safe-x lg:pt-6">
      {/* 1. CABEÇALHO COMPACTO (acima da dobra) */}
      <header className="mb-4 flex items-start gap-2.5 lg:mb-6 lg:gap-3.5">
        <Button
          variant="outline"
          size="icon"
          aria-label="Voltar"
          onClick={() => navigate(-1)}
          className="mt-0.5 shrink-0"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>

        <div className="min-w-0 flex-1">
          <h1 className="fluid-page-title font-extrabold leading-tight text-[var(--text-primary)]">
            {exercise.name}
          </h1>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-extrabold ${categoryMeta.badgeClass}`}
            >
              {categoryMeta.code}
            </span>
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold ${muscleMeta.accentClass}`}
            >
              {exercise.primaryMuscle}
            </span>
            <span className="inline-flex items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] px-2.5 py-0.5 text-xs font-semibold text-[var(--text-secondary)]">
              {equipmentMeta.label}
            </span>
            <span className="inline-flex items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] font-semibold text-[var(--text-muted)]">
              {DIFFICULTY_META[exercise.difficulty].label}
            </span>
          </div>
          {exercise.popularNames.length > 0 && (
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Nomes populares: {exercise.popularNames.slice(0, 3).join(' · ')}
            </p>
          )}
        </div>

        <Button
          variant="outline"
          size="icon"
          aria-label={isFavorite ? 'Remover dos favoritos' : 'Favoritar exercício'}
          aria-pressed={isFavorite}
          onClick={() => {
            void triggerHapticTap();
            toggleFavorite(exercise.id);
          }}
          className={`mt-0.5 shrink-0 ${isFavorite ? 'text-amber-500 border-amber-500/40' : ''}`}
        >
          <Star className={`h-5 w-5 ${isFavorite ? 'fill-current' : ''}`} />
        </Button>
      </header>

      {/* Layout principal: empilhado no Mobile/iPhone; 2 colunas com Player fixo no Desktop */}
      <div className="space-y-5 lg:grid lg:grid-cols-12 lg:items-start lg:gap-6 lg:space-y-0">
        {/* Coluna Esquerda (Desktop: 7/12 sticky): Player Visual + CTA */}
        <div className="space-y-4 lg:sticky lg:top-6 lg:col-span-7">
          <section aria-label="Demonstração visual do exercício">
            <ExercisePlayer exercise={exercise} />
          </section>

          {/* Feedback rápido ao adicionar em ficha */}
          {addedFeedback && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-2xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-3 text-sm font-bold text-emerald-800 dark:text-emerald-200"
            >
              <Check className="h-4 w-4 shrink-0" />
              <span>{addedFeedback}</span>
            </div>
          )}

          {/* Botão rápido para adicionar em uma ficha */}
          <div>
            <Button
              variant="primary"
              size="lg"
              haptic
              onClick={() => setPickerOpen(true)}
              className="w-full"
            >
              <PlusCircle className="h-5 w-5" />
              Adicionar à minha ficha de treino
            </Button>
          </div>

          {/* Músculos secundários (discreto no desktop abaixo do player) */}
          {exercise.secondaryMuscles.length > 0 && (
            <p className="text-center text-xs text-[var(--text-muted)] lg:text-left">
              Também trabalha: {exercise.secondaryMuscles.join(', ')}.
            </p>
          )}
        </div>

        {/* Coluna Direita (Desktop: 5/12): Guia Rápido + Substitutos Inteligentes */}
        <div className="space-y-5 lg:col-span-5">
          {/* 3. GUIA RÁPIDO DE EXECUÇÃO (Escaneável em 5 segundos) */}
          <ExecutionGuide exercise={exercise} />

          {/* 4. SUBSTITUTOS INTELIGENTES (Dor real na academia: aparelho ocupado!) */}
          {substitutes.length > 0 && (
            <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-[var(--accent)]">
                <ArrowRightLeft className="h-4 w-4 shrink-0" />
                <h3>Aparelho ocupado? Substitutos similares</h3>
              </div>
              <div className="mt-3 space-y-2">
                {substitutes.map((sub) => (
                  <Link
                    key={sub.id}
                    to={`/exercicio/${sub.slug}`}
                    className="flex min-h-[58px] items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-2 transition-colors hover:border-[var(--accent)]"
                  >
                    <img
                      src={resolveMediaUrl(sub.thumbnailUrl)}
                      alt={sub.name}
                      loading="lazy"
                      className="aspect-[4/3] w-14 shrink-0 rounded-lg object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-[var(--text-primary)]">
                        {sub.name}
                      </p>
                      <p className="text-xs text-[var(--text-muted)]">
                        {EQUIPMENT_META[sub.equipment].label} · {sub.primaryMuscle}
                      </p>
                    </div>
                    <ChevronRight className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>

      {/* Bottom Sheet: escolher ou criar ficha */}
      <BottomSheet
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        title="Adicionar à ficha"
        subtitle={exercise.name}
      >
        <div className="space-y-4">
          {userWorkouts.length > 0 ? (
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wide text-[var(--text-muted)]">
                Suas fichas
              </p>
              {userWorkouts.map((wk) => (
                <button
                  key={wk.id}
                  type="button"
                  onClick={() => handleAddExisting(wk.id, wk.name)}
                  className="flex min-h-[52px] w-full items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] px-4 py-3 text-left transition-colors hover:border-[var(--accent)] cursor-pointer"
                >
                  <div>
                    <p className="text-sm font-bold text-[var(--text-primary)]">{wk.name}</p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {wk.items.length} exercício(s)
                    </p>
                  </div>
                  <Plus className="h-5 w-5 text-[var(--accent)]" />
                </button>
              ))}
            </div>
          ) : (
            <p className="rounded-xl bg-[var(--bg-surface-muted)] p-3.5 text-sm text-[var(--text-secondary)]">
              Você ainda não criou uma ficha personalizada. Dê um nome abaixo para criar sua
              primeira ficha já com este exercício:
            </p>
          )}

          <div className="border-t border-[var(--border-subtle)] pt-4">
            <label
              htmlFor="quick-new-workout-name"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[var(--text-muted)]"
            >
              Ou criar nova ficha
            </label>
            <div className="flex gap-2">
              <input
                id="quick-new-workout-name"
                type="text"
                value={newWorkoutName}
                onChange={(e) => setNewWorkoutName(e.target.value)}
                placeholder="Ex.: Treino A — Peito e Costas"
                className="min-h-[46px] flex-1 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 text-[16px] text-[var(--text-primary)]"
              />
              <Button variant="primary" size="md" onClick={handleCreateAndAdd}>
                Criar
              </Button>
            </div>
          </div>
        </div>
      </BottomSheet>
    </div>
  );
}
