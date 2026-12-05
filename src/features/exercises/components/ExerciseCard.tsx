import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ImageOff, Star } from 'lucide-react';
import { DIFFICULTY_META, type Exercise } from '@/domain/models/exercise';
import { getExerciseEquipmentLabel } from '@/features/exercises/utils/catalogFacets';
import { useWorkoutStore } from '@/features/workouts/store/useWorkoutStore';
import { triggerHapticTap } from '@/shared/platform/nativeBridge';
import { resolveMediaUrl } from '@/shared/platform/supabaseClient';

interface ExerciseCardProps {
  exercise: Exercise;
  selected?: boolean;
  onOpen?: (exercise: Exercise) => void;
}

const DIFFICULTY_PILL_CLASS: Record<Exercise['difficulty'], string> = {
  iniciante:
    'bg-emerald-500/10 text-emerald-700 border-emerald-500/20 dark:text-emerald-300',
  intermediario:
    'bg-amber-500/10 text-amber-800 border-amber-500/20 dark:text-amber-300',
  avancado: 'bg-rose-500/10 text-rose-700 border-rose-500/20 dark:text-rose-300',
};

export function ExerciseCard({ exercise, selected = false, onOpen }: ExerciseCardProps) {
  const isFavorite = useWorkoutStore((s) => s.favoriteExerciseIds.includes(exercise.id));
  const toggleFavorite = useWorkoutStore((s) => s.toggleFavoriteExercise);
  const [thumbError, setThumbError] = useState(false);
  const [thumbLoaded, setThumbLoaded] = useState(false);

  const equipmentLabel = getExerciseEquipmentLabel(exercise);
  const difficultyMeta = DIFFICULTY_META[exercise.difficulty];

  return (
    <article
      data-selected={selected ? 'true' : 'false'}
      className={`df-card-hover group relative flex min-h-[96px] items-center rounded-2xl border bg-[var(--bg-surface)] ${
        selected
          ? 'border-[var(--accent)] bg-[var(--accent)]/[0.04] ring-2 ring-[var(--accent)]/25 shadow-sm'
          : 'border-[var(--border-subtle)] shadow-xs hover:border-[var(--accent)]/60'
      }`}
    >
      <Link
        to={`/exercicio/${exercise.slug}`}
        state={{ fromCatalog: true }}
        onClick={() => onOpen?.(exercise)}
        className="flex min-w-0 flex-1 items-center gap-3.5 p-3 pr-1"
      >
        {/* Miniatura anatômica HD padronizada com fade suave */}
        <div className="relative aspect-[4/3] w-22 shrink-0 overflow-hidden rounded-xl border border-[var(--border-subtle)]/80 bg-[#EEF3F8] sm:w-24 dark:bg-slate-800/80">
          {!thumbError && exercise.thumbnailUrl ? (
            <>
              {!thumbLoaded && (
                <div
                  aria-hidden="true"
                  className="absolute inset-0 animate-pulse bg-slate-200/70 dark:bg-slate-700/50"
                />
              )}
              <img
                src={resolveMediaUrl(exercise.thumbnailUrl)}
                alt={`Ilustração anatômica de ${exercise.name}`}
                loading="lazy"
                decoding="async"
                onLoad={() => setThumbLoaded(true)}
                onError={() => setThumbError(true)}
                className={`h-full w-full object-contain transition-opacity duration-200 ${
                  thumbLoaded ? 'opacity-100' : 'opacity-0'
                }`}
              />
            </>
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-1 p-1 text-center text-[10px] font-semibold text-[var(--text-muted)]">
              <ImageOff className="h-4 w-4" aria-hidden="true" />
              <span>Sem prévia</span>
            </div>
          )}
        </div>

        {/* Informações essenciais: Nome, Grupo muscular principal, Equipamento e Nível */}
        <div className="min-w-0 flex-1 space-y-1.5">
          <div>
            <h3 className="line-clamp-2 text-[15px] font-bold leading-snug text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
              {exercise.name}
            </h3>
            <p className="mt-0.5 truncate text-xs font-medium text-[var(--text-muted)]">
              {exercise.primaryMuscle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] px-2 py-0.5 text-[11px] font-semibold text-[var(--text-secondary)]">
              {equipmentLabel}
            </span>
            <span
              className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${DIFFICULTY_PILL_CLASS[exercise.difficulty]}`}
            >
              {difficultyMeta.label}
            </span>
          </div>
        </div>
      </Link>

      {/* Ação discreta de favorito (>= 44x44px para conforto no iPhone) */}
      <button
        type="button"
        aria-label={
          isFavorite ? `Remover ${exercise.name} dos favoritos` : `Favoritar ${exercise.name}`
        }
        aria-pressed={isFavorite}
        onClick={() => {
          void triggerHapticTap();
          toggleFavorite(exercise.id);
        }}
        className={`mr-1.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors cursor-pointer ${
          isFavorite
            ? 'text-amber-500'
            : 'text-[var(--text-muted)]/55 hover:bg-[var(--bg-surface-muted)] hover:text-amber-500'
        }`}
      >
        <Star className={`h-[18px] w-[18px] ${isFavorite ? 'fill-current' : ''}`} />
      </button>
    </article>
  );
}
