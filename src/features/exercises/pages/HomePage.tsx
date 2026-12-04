import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronRight,
  Dumbbell,
  Info,
  Moon,
  PlayCircle,
  RotateCcw,
  Sparkles,
  Star,
  Sun,
} from 'lucide-react';
import { useTheme } from '@/app/providers/themeContext';
import { SEED_EXERCISES } from '@/data/seedExercises';
import {
  DIFFICULTIES,
  DIFFICULTY_META,
  type Difficulty,
  type Equipment,
  type MuscleGroup,
} from '@/domain/models/exercise';
import { ExerciseCard } from '@/features/exercises/components/ExerciseCard';
import { FilterChips } from '@/features/exercises/components/FilterChips';
import { SearchBar } from '@/features/exercises/components/SearchBar';
import { useExerciseSearch } from '@/features/exercises/hooks/useExerciseSearch';
import { useWorkoutStore } from '@/features/workouts/store/useWorkoutStore';
import { Button } from '@/shared/components/Button';
import { PwaInstallPrompt } from '@/shared/components/PwaInstallPrompt';
import { triggerHapticTap } from '@/shared/platform/nativeBridge';

interface HomePageProps {
  onOpenSafetyInfo: () => void;
}

export function HomePage({ onOpenSafetyInfo }: HomePageProps) {
  const { theme, toggleTheme } = useTheme();
  const activeSession = useWorkoutStore((s) => s.activeSession);
  const savedPlan = useWorkoutStore((s) => s.savedPlan);
  const favoriteIds = useWorkoutStore((s) => s.favoriteExerciseIds);

  const [query, setQuery] = useState('');
  const [selectedMuscle, setSelectedMuscle] = useState<MuscleGroup | null>(null);
  const [selectedEquipment, setSelectedEquipment] = useState<Equipment | null>(null);
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty | null>(null);
  const [onlyFavorites, setOnlyFavorites] = useState(false);

  const filteredExercises = useExerciseSearch(SEED_EXERCISES, {
    query,
    muscleGroup: selectedMuscle,
    equipment: selectedEquipment,
    difficulty: selectedDifficulty,
    onlyFavorites,
    favoriteIds,
  });

  const hasFilters = Boolean(
    query.trim() || selectedMuscle || selectedEquipment || selectedDifficulty || onlyFavorites,
  );

  const clearAllFilters = () => {
    setQuery('');
    setSelectedMuscle(null);
    setSelectedEquipment(null);
    setSelectedDifficulty(null);
    setOnlyFavorites(false);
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
              {SEED_EXERCISES.length} exercícios visuais · Guia para iniciantes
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

      {/* Atalhos rápidos: Treino Ativo + Plano Personalizado por Foco */}
      <section className="mb-4 space-y-2.5">
        {activeSession && (
          <Link
            to={`/treino/${activeSession.workoutId}/ativo`}
            className="flex min-h-[62px] items-center justify-between gap-3 rounded-2xl bg-[var(--accent)] px-4 py-3 text-[var(--accent-contrast)] shadow-md transition-transform active:scale-[0.99]"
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
        )}

        <Link
          to="/plano"
          className="flex min-h-[62px] items-center justify-between gap-3 rounded-2xl border border-[var(--accent)]/40 bg-[var(--bg-surface)] px-4 py-3 shadow-xs transition-colors hover:border-[var(--accent)] active:scale-[0.99]"
        >
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)]/15 text-[var(--accent)]">
              <Sparkles className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-extrabold text-[var(--text-primary)]">
                {savedPlan ? savedPlan.title : 'Montar Meu Plano Personalizado'}
              </p>
              <p className="truncate text-xs text-[var(--text-muted)]">
                {savedPlan
                  ? `${savedPlan.workouts.length} treinos prontos para o seu foco · Ver agenda`
                  : 'Escolha seu foco, dias e equipamentos em 30 segundos'}
              </p>
            </div>
          </div>
          <ChevronRight className="h-5 w-5 shrink-0 text-[var(--accent)]" />
        </Link>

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

        {/* Linha rápida: Favoritos + Nível */}
        <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
          <button
            type="button"
            aria-pressed={onlyFavorites}
            onClick={() => {
              void triggerHapticTap();
              setOnlyFavorites((prev) => !prev);
            }}
            className={`inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-full border px-3 text-xs font-bold transition-colors cursor-pointer ${
              onlyFavorites
                ? 'border-amber-500 bg-amber-500 text-slate-950'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
            }`}
          >
            <Star className={`h-3.5 w-3.5 ${onlyFavorites ? 'fill-current' : ''}`} />
            Favoritos{favoriteIds.length > 0 ? ` (${favoriteIds.length})` : ''}
          </button>

          {DIFFICULTIES.map((diff) => {
            const active = selectedDifficulty === diff;
            return (
              <button
                key={diff}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  void triggerHapticTap();
                  setSelectedDifficulty(active ? null : diff);
                }}
                className={`min-h-[38px] shrink-0 rounded-full border px-3 text-xs font-bold transition-colors cursor-pointer ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                }`}
              >
                {DIFFICULTY_META[diff].label}
              </button>
            );
          })}
        </div>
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
            Ver todos os {SEED_EXERCISES.length} exercícios
          </Button>
        </div>
      )}
    </div>
  );
}
