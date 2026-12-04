import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronRight,
  ClipboardList,
  Dumbbell,
  Info,
  Moon,
  PlayCircle,
  RotateCcw,
  Sun,
} from 'lucide-react';
import { useTheme } from '@/app/providers/themeContext';
import { SEED_EXERCISES } from '@/data/seedExercises';
import type { Equipment, MuscleGroup } from '@/domain/models/exercise';
import { ExerciseCard } from '@/features/exercises/components/ExerciseCard';
import { FilterChips } from '@/features/exercises/components/FilterChips';
import { SearchBar } from '@/features/exercises/components/SearchBar';
import { useExerciseSearch } from '@/features/exercises/hooks/useExerciseSearch';
import { useWorkoutStore } from '@/features/workouts/store/useWorkoutStore';
import { Button } from '@/shared/components/Button';
import { PwaInstallPrompt } from '@/shared/components/PwaInstallPrompt';

interface HomePageProps {
  onOpenSafetyInfo: () => void;
}

export function HomePage({ onOpenSafetyInfo }: HomePageProps) {
  const { theme, toggleTheme } = useTheme();
  const activeSession = useWorkoutStore((s) => s.activeSession);
  const userWorkouts = useWorkoutStore((s) => s.userWorkouts);

  const [query, setQuery] = useState('');
  const [selectedMuscle, setSelectedMuscle] = useState<MuscleGroup | null>(null);
  const [selectedEquipment, setSelectedEquipment] = useState<Equipment | null>(null);

  const filteredExercises = useExerciseSearch(SEED_EXERCISES, {
    query,
    muscleGroup: selectedMuscle,
    equipment: selectedEquipment,
  });

  const hasFilters = Boolean(query.trim() || selectedMuscle || selectedEquipment);

  const clearAllFilters = () => {
    setQuery('');
    setSelectedMuscle(null);
    setSelectedEquipment(null);
  };

  return (
    <div className="mx-auto max-w-xl px-4 pt-3 pb-nav-safe safe-top">
      {/* Cabeçalho compacto de alto contraste */}
      <header className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-emerald-400 shadow-xs dark:bg-emerald-500/15 dark:ring-1 dark:ring-emerald-400/30">
            <Dumbbell className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold tracking-tight text-[var(--text-primary)] leading-tight">
              Academia Blindão
            </h1>
            <p className="text-xs font-medium text-[var(--text-muted)]">
              Guia visual rápido para iniciantes
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Aviso educativo e segurança"
            onClick={onOpenSafetyInfo}
          >
            <Info className="h-5 w-5" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            haptic
            aria-label={theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'}
            onClick={toggleTheme}
          >
            {theme === 'dark' ? (
              <Sun className="h-5 w-5 text-amber-400" />
            ) : (
              <Moon className="h-5 w-5 text-slate-700" />
            )}
          </Button>
        </div>
      </header>

      {/* Atalho rápido para Treino Ativo ou Meus Treinos */}
      <section className="mb-4 space-y-2.5">
        {activeSession ? (
          <Link
            to={`/treino/${activeSession.workoutId}/ativo`}
            className="flex min-h-[64px] items-center justify-between gap-3 rounded-2xl bg-[var(--accent)] px-4 py-3 text-[var(--accent-contrast)] shadow-md transition-transform active:scale-[0.99]"
          >
            <div className="flex min-w-0 items-center gap-3">
              <PlayCircle className="h-7 w-7 shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-wide opacity-90">
                  Treino em andamento
                </p>
                <p className="truncate text-sm font-extrabold">
                  {activeSession.workoutName}
                </p>
              </div>
            </div>
            <span className="shrink-0 rounded-full bg-black/15 px-3 py-1 text-xs font-bold">
              Continuar
            </span>
          </Link>
        ) : (
          <Link
            to="/treinos"
            className="flex min-h-[60px] items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 shadow-xs transition-colors hover:border-[var(--accent)] active:scale-[0.99]"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)]/15 text-[var(--accent)]">
                <ClipboardList className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-[var(--text-primary)]">
                  Meus Treinos e Fichas Prontas
                </p>
                <p className="truncate text-xs text-[var(--text-muted)]">
                  {userWorkouts.length > 0
                    ? `${userWorkouts.length} ficha(s) criada(s) + 3 treinos para iniciantes`
                    : 'Comece com "Adaptação Full Body" ou monte sua ficha A/B/C'}
                </p>
              </div>
            </div>
            <ChevronRight className="h-5 w-5 shrink-0 text-[var(--text-muted)]" />
          </Link>
        )}

        <PwaInstallPrompt />
      </section>

      {/* Busca instantânea + Filtros visuais */}
      <section className="sticky top-0 z-20 -mx-4 mb-4 space-y-3 border-b border-[var(--border-subtle)]/70 bg-[var(--bg-app)]/95 px-4 pt-1 pb-3 backdrop-blur-md">
        <SearchBar value={query} onChange={setQuery} />
        <FilterChips
          selectedMuscle={selectedMuscle}
          onSelectMuscle={setSelectedMuscle}
          selectedEquipment={selectedEquipment}
          onSelectEquipment={setSelectedEquipment}
        />
      </section>

      {/* Contador de resultados + botão limpar */}
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="text-xs font-bold uppercase tracking-wide text-[var(--text-muted)]">
          {filteredExercises.length}{' '}
          {filteredExercises.length === 1 ? 'exercício encontrado' : 'exercícios encontrados'}
        </p>
        {hasFilters && (
          <button
            type="button"
            onClick={clearAllFilters}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-bold text-[var(--accent)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Limpar filtros
          </button>
        )}
      </div>

      {/* Lista de exercícios */}
      {filteredExercises.length > 0 ? (
        <div className="space-y-2.5">
          {filteredExercises.map((exercise) => (
            <ExerciseCard key={exercise.id} exercise={exercise} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 py-10 text-center">
          <p className="text-base font-bold text-[var(--text-primary)]">
            Nenhum exercício encontrado
          </p>
          <p className="mt-1.5 text-sm text-[var(--text-muted)]">
            Tente buscar por nomes simples como &ldquo;agachamento&rdquo;, &ldquo;puxada
            frente&rdquo; ou limpe os filtros selecionados.
          </p>
          <Button variant="primary" size="md" onClick={clearAllFilters} className="mt-4">
            Ver todos os exercícios
          </Button>
        </div>
      )}
    </div>
  );
}
