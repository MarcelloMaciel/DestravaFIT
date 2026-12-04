import { AlertTriangle, CheckCircle2, Compass, Wind } from 'lucide-react';
import type { Exercise } from '@/domain/models/exercise';

interface ExecutionGuideProps {
  exercise: Exercise;
}

export function ExecutionGuide({ exercise }: ExecutionGuideProps) {
  return (
    <div className="space-y-3.5" aria-label="Guia rápido de execução">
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
