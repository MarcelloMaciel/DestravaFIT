import { Link } from 'react-router-dom';
import { ChevronRight, Play } from 'lucide-react';
import {
  EQUIPMENT_META,
  MUSCLE_GROUP_META,
  type Exercise,
} from '@/domain/models/exercise';
import { resolveMediaUrl } from '@/shared/platform/supabaseClient';

interface ExerciseCardProps {
  exercise: Exercise;
}

export function ExerciseCard({ exercise }: ExerciseCardProps) {
  const muscleMeta = MUSCLE_GROUP_META[exercise.muscleGroup];
  const equipmentMeta = EQUIPMENT_META[exercise.equipment];
  const mainAlias = exercise.popularNames[0];

  return (
    <Link
      to={`/exercicio/${exercise.slug}`}
      className="group flex min-h-[96px] items-center gap-3.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 shadow-xs transition-all hover:border-[var(--accent)] active:scale-[0.99]"
    >
      {/* Miniatura leve com lazy loading para proteger redes 4G e celulares antigos */}
      <div className="relative aspect-[4/3] w-24 shrink-0 overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-slate-200 dark:bg-slate-800">
        <img
          src={resolveMediaUrl(exercise.thumbnailUrl)}
          alt={`Demonstração de ${exercise.name}`}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover"
        />
        {exercise.mediaType !== 'image' && (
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
        {mainAlias && (
          <p className="mt-0.5 truncate text-xs font-medium text-[var(--text-muted)]">
            Também chamado de &ldquo;{mainAlias}&rdquo;
          </p>
        )}
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${muscleMeta.accentClass}`}
          >
            {muscleMeta.label}
          </span>
          <span className="inline-flex items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--text-secondary)]">
            {equipmentMeta.label}
          </span>
        </div>
      </div>

      <ChevronRight
        aria-hidden="true"
        className="h-5 w-5 shrink-0 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5"
      />
    </Link>
  );
}
