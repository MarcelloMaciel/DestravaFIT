import { useRef, useState } from 'react';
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
  EXERCISE_CATEGORY_META,
  SPECIFIC_MUSCLE_META,
  type Difficulty,
  type Equipment,
  type ExerciseCategory,
  type SpecificMuscleId,
} from '@/domain/models/exercise';
import { ExerciseCard } from '@/features/exercises/components/ExerciseCard';
import { FilterChips } from '@/features/exercises/components/FilterChips';
import { MuscleGroupsSection } from '@/features/exercises/components/MuscleGroupsSection';
import { SearchBar } from '@/features/exercises/components/SearchBar';
import { useExerciseSearch } from '@/features/exercises/hooks/useExerciseSearch';
import { useAuthStore } from '@/features/auth/store/useAuthStore';
import { useWorkoutStore } from '@/features/workouts/store/useWorkoutStore';
import { Button } from '@/shared/components/Button';
import { PwaInstallPrompt } from '@/shared/components/PwaInstallPrompt';
import { useDeviceLayout } from '@/shared/hooks/useDeviceLayout';
import { triggerHapticTap } from '@/shared/platform/nativeBridge';

interface HomePageProps {
  onOpenSafetyInfo: () => void;
}

export function HomePage({ onOpenSafetyInfo }: HomePageProps) {
  const { theme, toggleTheme } = useTheme();
  const layout = useDeviceLayout();
  const user = useAuthStore((s) => s.user);
  const activeSession = useWorkoutStore((s) => s.activeSession);
  const savedPlan = useWorkoutStore((s) => s.savedPlan);
  const favoriteIds = useWorkoutStore((s) => s.favoriteExerciseIds);

  const firstName = user?.fullName.trim().split(/\s+/)[0] || '';

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ExerciseCategory | null>(null);
  const [selectedSpecificMuscle, setSelectedSpecificMuscle] =
    useState<SpecificMuscleId | null>(null);
  const [selectedEquipment, setSelectedEquipment] = useState<Equipment | null>(null);
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty | null>(null);
  const [onlyFavorites, setOnlyFavorites] = useState(false);

  const catalogListRef = useRef<HTMLDivElement | null>(null);

  const handleSelectCategory = (
    category: ExerciseCategory | null,
    scrollToList = false,
  ) => {
    setSelectedCategory(category);
    if (
      category &&
      selectedSpecificMuscle &&
      SPECIFIC_MUSCLE_META[selectedSpecificMuscle].category !== category
    ) {
      setSelectedSpecificMuscle(null);
    }
    if (scrollToList && catalogListRef.current?.scrollIntoView) {
      catalogListRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectSpecificMuscle = (muscle: SpecificMuscleId | null) => {
    setSelectedSpecificMuscle(muscle);
    if (muscle) {
      setSelectedCategory(SPECIFIC_MUSCLE_META[muscle].category);
    }
  };

  const filteredExercises = useExerciseSearch(SEED_EXERCISES, {
    query,
    category: selectedCategory,
    specificMuscle: selectedSpecificMuscle,
    equipment: selectedEquipment,
    difficulty: selectedDifficulty,
    onlyFavorites,
    favoriteIds,
  });

  const hasFilters = Boolean(
    query.trim() ||
      selectedCategory ||
      selectedSpecificMuscle ||
      selectedEquipment ||
      selectedDifficulty ||
      onlyFavorites,
  );

  const clearAllFilters = () => {
    setQuery('');
    setSelectedCategory(null);
    setSelectedSpecificMuscle(null);
    setSelectedEquipment(null);
    setSelectedDifficulty(null);
    setOnlyFavorites(false);
  };

  return (
    <div className="mx-auto w-full max-w-6xl pt-3 pb-nav-safe safe-top safe-x lg:pt-6">
      {/* Cabeçalho adaptado: compacto com controles rápidos no Mobile; limpo e editorial no Desktop */}
      <header className="mb-4 flex items-center justify-between gap-3 lg:mb-6">
        <div className="flex min-w-0 items-center gap-2.5 lg:gap-3">
          {!layout.isDesktop && (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-emerald-400 shadow-xs dark:bg-emerald-500/15 dark:ring-1 dark:ring-emerald-400/30">
              <Dumbbell className="h-5 w-5" aria-hidden="true" />
            </div>
          )}
          <div className="min-w-0">
            <h1 className="fluid-page-title truncate font-extrabold tracking-tight text-[var(--text-primary)]">
              {layout.isDesktop
                ? firstName
                  ? `Olá, ${firstName} — Biblioteca de Exercícios`
                  : 'Biblioteca de Exercícios'
                : `DestravaFIT${firstName ? ` · Olá, ${firstName}` : ''}`}
            </h1>
            <p className="truncate text-xs font-medium text-[var(--text-muted)] lg:mt-0.5 lg:text-sm">
              {SEED_EXERCISES.length} exercícios com demonstração anatômica HD · Guia para iniciantes
            </p>
          </div>
        </div>

        {!layout.isDesktop && (
          <div className="flex shrink-0 items-center gap-1.5">
            <Link
              to="/perfil"
              aria-label="Abrir perfil da conta"
              title="Meu perfil"
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent)]/15 text-xs font-extrabold text-[var(--accent)] transition-colors hover:bg-[var(--accent)]/25"
            >
              {(firstName || 'DF').slice(0, 2).toUpperCase()}
            </Link>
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
        )}
      </header>

      {/* Atalhos rápidos: Treino Ativo + Plano Personalizado por Foco */}
      <section className="mb-5 space-y-2.5 lg:mb-6">
        <div
          className={`grid grid-cols-1 gap-2.5 lg:gap-3.5 ${
            activeSession ? 'md:grid-cols-2' : ''
          }`}
        >
          {activeSession && (
            <Link
              to={`/treino/${activeSession.workoutId}/ativo`}
              className="flex min-h-[62px] items-center justify-between gap-3 rounded-2xl bg-[var(--accent)] px-4 py-3 text-[var(--accent-contrast)] shadow-md transition-transform active:scale-[0.99]"
            >
              <div className="flex min-w-0 items-center gap-3">
                <PlayCircle className="h-7 w-7 shrink-0" aria-hidden="true" />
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
                <Sparkles className="h-5 w-5" aria-hidden="true" />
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
            <ChevronRight className="h-5 w-5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
          </Link>
        </div>

        <PwaInstallPrompt />
      </section>

      {/* Seção dedicada: Grupos Musculares (4 categorias + funções + quantidade) */}
      <MuscleGroupsSection
        exercises={SEED_EXERCISES}
        selectedCategory={selectedCategory}
        selectedSpecificMuscle={selectedSpecificMuscle}
        onSelectCategory={handleSelectCategory}
        onSelectSpecificMuscle={handleSelectSpecificMuscle}
      />

      {/* Busca instantânea (fixa no topo ao rolar no mobile; alinhada no desktop) */}
      <div className="sticky top-0 z-20 -mx-4 mb-3 border-b border-[var(--border-subtle)]/70 bg-[var(--bg-app)]/95 px-4 pt-1 pb-3 backdrop-blur-md sm:-mx-6 sm:px-6 lg:static lg:mx-0 lg:mb-4 lg:border-b-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
        <SearchBar value={query} onChange={setQuery} />
      </div>

      {/* Filtros completos: Categoria Muscular, Músculo Específico, Equipamento, Nível e Favoritos */}
      <section className="mb-5 space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 shadow-xs sm:p-4 lg:mb-6">
        <FilterChips
          selectedCategory={selectedCategory}
          onSelectCategory={(cat) => handleSelectCategory(cat, false)}
          selectedSpecificMuscle={selectedSpecificMuscle}
          onSelectSpecificMuscle={handleSelectSpecificMuscle}
          selectedEquipment={selectedEquipment}
          onSelectEquipment={setSelectedEquipment}
          selectedDifficulty={selectedDifficulty}
          onSelectDifficulty={setSelectedDifficulty}
        />

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)]/70 pt-2.5">
          <button
            type="button"
            aria-pressed={onlyFavorites}
            onClick={() => {
              void triggerHapticTap();
              setOnlyFavorites((prev) => !prev);
            }}
            className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-xs font-bold transition-colors cursor-pointer ${
              onlyFavorites
                ? 'border-amber-500 bg-amber-500 text-slate-950'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] text-[var(--text-secondary)]'
            }`}
          >
            <Star className={`h-3.5 w-3.5 ${onlyFavorites ? 'fill-current' : ''}`} />
            Favoritos{favoriteIds.length > 0 ? ` (${favoriteIds.length})` : ''}
          </button>

          {hasFilters && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3 text-xs font-bold text-[var(--accent)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Limpar filtros
            </button>
          )}
        </div>
      </section>

      {/* Contador de resultados + indicador da categoria/músculo selecionado */}
      <div
        ref={catalogListRef}
        className="mb-3 flex flex-wrap items-center justify-between gap-2 scroll-mt-20"
      >
        <p className="text-xs font-bold uppercase tracking-wide text-[var(--text-muted)]">
          {filteredExercises.length}{' '}
          {filteredExercises.length === 1 ? 'exercício encontrado' : 'exercícios encontrados'}
          {selectedCategory ? ` · ${EXERCISE_CATEGORY_META[selectedCategory].code}` : ''}
          {selectedSpecificMuscle
            ? ` · ${SPECIFIC_MUSCLE_META[selectedSpecificMuscle].shortLabel}`
            : ''}
        </p>
      </div>

      {/* Grade responsiva de exercícios: 1 col no iPhone, 2 cols em tablet/notebook, 3 cols em desktop amplo */}
      {filteredExercises.length > 0 ? (
        <div
          data-testid="exercise-catalog-grid"
          className="grid grid-cols-1 gap-2.5 md:grid-cols-2 lg:gap-3.5 2xl:grid-cols-3"
        >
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
