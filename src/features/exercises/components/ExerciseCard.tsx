import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, ImageOff, Play, Star } from 'lucide-react';
import {
  DIFFICULTY_META,
  EQUIPMENT_META,
  EXERCISE_CATEGORY_META,
  type Exercise,
} from '@/domain/models/exercise';
import { useWorkoutStore } from '@/features/workouts/store/useWorkoutStore';
import { triggerHapticTap } from '@/shared/platform/nativeBridge';
import { resolveMediaUrl } from '@/shared/platform/supabaseClient';

interface ExerciseCardProps {
  exercise: Exercise;
}

export function ExerciseCard({ exercise }: ExerciseCardProps) {
  const isFavorite = useWorkoutStore((s) => s.favoriteExerciseIds.includes(exercise.id));
  const toggleFavorite = useWorkoutStore((s) => s.toggleFavoriteExercise);
  const [thumbError, setThumbError] = useState(false);

  const categoryMeta = EXERCISE_CATEGORY_META[exercise.category];
  const equipmentMeta = EQUIPMENT_META[exercise.equipment];
  const difficultyMeta = DIFFICULTY_META[exercise.difficulty];
  const mainAlias = exercise.popularNames[0];

  return (
    <div className="group relative flex min-h-[104px] items-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-xs transition-all hover:border-[var(--accent)]">
      <Link
        to={`/exercicio/${exercise.slug}`}
        className="flex min-w-0 flex-1 items-center gap-3.5 p-2.5 pr-1 active:scale-[0.99]"
      >
        {/* Miniatura ilustrativa anatômica HD com enquadramento completo e lazy loading */}
        <div className="relative aspect-[4/3] w-24 shrink-0 overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[#EEF3F8] dark:bg-slate-800">
          {!thumbError && exercise.thumbnailUrl ? (
            <img
              src={resolveMediaUrl(exercise.thumbnailUrl)}
              alt={`Ilustração anatômica de ${exercise.name}`}
              loading="lazy"
              decoding="async"
              onError={() => setThumbError(true)}
              className="h-full w-full object-contain"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-1 p-1 text-center text-[10px] font-semibold text-[var(--text-muted)]">
              <ImageOff className="h-4 w-4" />
              <span>Sem prévia</span>
            </div>
          )}
          {!thumbError && exercise.mediaType !== 'image' && (
            <span
              aria-hidden="true"
              className="absolute right-1.5 bottom-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-slate-900/80 text-white shadow-xs"
            >
              <Play className="h-3 w-3 fill-current" />
            </span>
          )}
        </div>

        {/* Informações escaneáveis */}
        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-2 text-base font-bold leading-snug text-[var(--text-primary)]">
            {exercise.name}
          </h3>
          <p className="mt-0.5 truncate text-xs font-semibold text-[var(--text-secondary)]">
            {exercise.primaryMuscle}
            {mainAlias ? ` · "${mainAlias}"` : ''}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <span
              className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-extrabold ${categoryMeta.badgeClass}`}
            >
              {categoryMeta.code}
            </span>
            <span className="inline-flex items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] px-2 py-0.5 text-[11px] font-semibold text-[var(--text-secondary)]">
              {equipmentMeta.label}
            </span>
            <span className="inline-flex items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] font-semibold text-[var(--text-muted)]">
              {difficultyMeta.label}
            </span>
            <span className="inline-flex items-center rounded-full bg-[var(--accent)]/12 px-2 py-0.5 text-[11px] font-bold text-[var(--accent)]">
              {exercise.recommendedSets}×{exercise.recommendedReps}
            </span>
          </div>
        </div>

        <ChevronRight
          aria-hidden="true"
          className="h-5 w-5 shrink-0 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5"
        />
      </Link>

      {/* Botão discreto de favorito (>= 44x44px) */}
      <button
        type="button"
        aria-label={isFavorite ? `Remover ${exercise.name} dos favoritos` : `Favoritar ${exercise.name}`}
        aria-pressed={isFavorite}
        onClick={() => {
          void triggerHapticTap();
          toggleFavorite(exercise.id);
        }}
        className={`mr-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors cursor-pointer ${
          isFavorite
            ? 'text-amber-500'
            : 'text-[var(--text-muted)]/60 hover:bg-[var(--bg-surface-muted)] hover:text-amber-500'
        }`}
      >
        <Star className={`h-5 w-5 ${isFavorite ? 'fill-current' : ''}`} />
      </button>
    </div>
  );
}
