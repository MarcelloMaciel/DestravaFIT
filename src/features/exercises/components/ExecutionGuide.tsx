import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Compass,
  Repeat,
  Target,
  Wind,
} from 'lucide-react';
import {
  DIFFICULTY_META,
  EQUIPMENT_META,
  EXERCISE_CATEGORY_META,
  SPECIFIC_MUSCLE_META,
  type Exercise,
} from '@/domain/models/exercise';

interface ExecutionGuideProps {
  exercise: Exercise;
}

export function ExecutionGuide({ exercise }: ExecutionGuideProps) {
  const categoryMeta = EXERCISE_CATEGORY_META[exercise.category];

  return (
    <div className="space-y-3.5" aria-label="Guia rápido de execução">
      {/* Ficha Técnica: Função, Objetivo, Músculos e Prescrição Recomendada */}
      <section className="rounded-2xl border border-[var(--accent)]/35 bg-[var(--bg-surface)] p-4">
        <div className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wide text-[var(--accent)]">
          <Target className="h-4 w-4 shrink-0" />
          <h3>Função e Objetivo do Exercício</h3>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-[var(--text-primary)]">
          {exercise.functionObjective}
        </p>

        {/* Séries e Repetições Recomendadas + Equipamento + Nível */}
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-2.5">
            <p className="text-[10px] font-extrabold uppercase tracking-wide text-[var(--text-muted)]">
              Séries recomendadas
            </p>
            <p className="mt-0.5 flex items-center gap-1 text-sm font-extrabold text-[var(--text-primary)]">
              <Repeat className="h-3.5 w-3.5 text-[var(--accent)]" />
              {exercise.recommendedSets} séries
            </p>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-2.5">
            <p className="text-[10px] font-extrabold uppercase tracking-wide text-[var(--text-muted)]">
              Repetições
            </p>
            <p className="mt-0.5 text-sm font-extrabold text-[var(--text-primary)]">
              {exercise.recommendedReps}
            </p>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-2.5">
            <p className="text-[10px] font-extrabold uppercase tracking-wide text-[var(--text-muted)]">
              Equipamento
            </p>
            <p className="mt-0.5 text-xs font-bold text-[var(--text-primary)]">
              {EQUIPMENT_META[exercise.equipment].label}
            </p>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-2.5">
            <p className="text-[10px] font-extrabold uppercase tracking-wide text-[var(--text-muted)]">
              Dificuldade
            </p>
            <p className="mt-0.5 text-xs font-bold text-[var(--text-primary)]">
              {DIFFICULTY_META[exercise.difficulty].label}
            </p>
          </div>
        </div>

        {/* Músculos envolvidos + Categoria */}
        <div className="mt-3 space-y-1.5 border-t border-[var(--border-subtle)]/70 pt-3 text-xs">
          <p className="text-[var(--text-secondary)]">
            <strong className="text-[var(--text-primary)]">Categoria:</strong>{' '}
            {categoryMeta.code} ({categoryMeta.title})
          </p>
          <p className="text-[var(--text-secondary)]">
            <strong className="text-[var(--text-primary)]">Músculo principal:</strong>{' '}
            {exercise.primaryMuscle}
          </p>
          <p className="text-[var(--text-secondary)]">
            <strong className="text-[var(--text-primary)]">Músculos secundários:</strong>{' '}
            {exercise.secondaryMuscles.length > 0
              ? exercise.secondaryMuscles.join(', ')
              : 'Estabilizadores locais da articulação'}
          </p>
          {exercise.specificMuscles.length > 0 && (
            <div className="pt-1">
              <div className="flex flex-wrap gap-1.5">
                {exercise.specificMuscles.map((muscleId) => (
                  <span
                    key={muscleId}
                    className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--text-secondary)]"
                  >
                    <Activity className="h-3 w-3 text-[var(--accent)]" />
                    {SPECIFIC_MUSCLE_META[muscleId].name}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 1. Posição Inicial */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <div className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wide text-[var(--accent)]">
          <Compass className="h-4 w-4 shrink-0" />
          <h3>1. Posição Inicial</h3>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-[var(--text-primary)]">
          {exercise.startingPosition}
        </p>
      </section>

      {/* 2. Movimento (Passo a passo numerado) */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <div className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wide text-[var(--accent)]">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <h3>2. Movimento</h3>
        </div>
        <ol className="mt-2.5 space-y-2.5">
          {exercise.movementSteps.map((step, idx) => (
            <li key={idx} className="flex items-start gap-3 text-sm leading-relaxed">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-xs font-extrabold text-[var(--accent-contrast)]">
                {idx + 1}
              </span>
              <span className="pt-0.5 text-[var(--text-primary)]">{step}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* 3. Erros Comuns (O que evitar) */}
      <section className="rounded-2xl border border-[var(--danger-border)] bg-[var(--danger-bg)] p-4">
        <div className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wide text-[var(--danger-text)]">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <h3>3. Erros Comuns (Evite)</h3>
        </div>
        <ul className="mt-2 space-y-1.5 text-sm font-medium leading-relaxed text-[var(--danger-text)]">
          {exercise.commonMistakes.map((mistake, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <span aria-hidden="true" className="mt-1 font-bold">
                ✕
              </span>
              <span>{mistake}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* 4. Dica de Respiração */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <div className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wide text-sky-600 dark:text-sky-400">
          <Wind className="h-4 w-4 shrink-0" />
          <h3>4. Respiração</h3>
        </div>
        <p className="mt-1.5 text-sm font-medium leading-relaxed text-[var(--text-primary)]">
          {exercise.breathingTip}
        </p>
      </section>
    </div>
  );
}
