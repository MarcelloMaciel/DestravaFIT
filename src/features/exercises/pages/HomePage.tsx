import { useCallback, useEffect, useLayoutEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronsDownUp,
  ChevronsUpDown,
  Dumbbell,
  Info,
  Moon,
  PlayCircle,
  Sun,
} from 'lucide-react';
import { useTheme } from '@/app/providers/themeContext';
import { SEED_EXERCISES } from '@/data/seedExercises';
import {
  EXERCISE_CATEGORIES,
  type Exercise,
} from '@/domain/models/exercise';
import { ExerciseGroupSection } from '@/features/exercises/components/ExerciseGroupSection';
import { FilterChips } from '@/features/exercises/components/FilterChips';
import { SearchBar } from '@/features/exercises/components/SearchBar';
import { useExerciseSearch } from '@/features/exercises/hooks/useExerciseSearch';
import { useExerciseCatalogStore } from '@/features/exercises/store/useExerciseCatalogStore';
import {
  CATALOG_CATEGORY_META,
  CATALOG_MUSCLE_FILTER_IDS,
  CATALOG_MUSCLE_FILTER_META,
  getExercisePrimaryMuscleFilter,
} from '@/features/exercises/utils/catalogFacets';
import { useAuthStore } from '@/features/auth/store/useAuthStore';
import { useWorkoutStore } from '@/features/workouts/store/useWorkoutStore';
import { Button } from '@/shared/components/Button';
import { PwaInstallPrompt } from '@/shared/components/PwaInstallPrompt';
import { useDeviceLayout } from '@/shared/hooks/useDeviceLayout';
import { triggerHapticTap } from '@/shared/platform/nativeBridge';

interface HomePageProps {
  onOpenSafetyInfo: () => void;
}

interface ExerciseGroupBucket {
  key: string;
  title: string;
  dotClass: string;
  exercises: Exercise[];
}

export function HomePage({ onOpenSafetyInfo }: HomePageProps) {
  const { theme, toggleTheme } = useTheme();
  const layout = useDeviceLayout();
  const user = useAuthStore((s) => s.user);
  const activeSession = useWorkoutStore((s) => s.activeSession);
  const favoriteIds = useWorkoutStore((s) => s.favoriteExerciseIds);

  const query = useExerciseCatalogStore((s) => s.query);
  const categories = useExerciseCatalogStore((s) => s.categories);
  const muscleFilters = useExerciseCatalogStore((s) => s.muscleFilters);
  const equipmentFilters = useExerciseCatalogStore((s) => s.equipmentFilters);
  const difficulties = useExerciseCatalogStore((s) => s.difficulties);
  const onlyFavorites = useExerciseCatalogStore((s) => s.onlyFavorites);
  const groupBy = useExerciseCatalogStore((s) => s.groupBy);
  const expandedGroups = useExerciseCatalogStore((s) => s.expandedGroups);
  const filtersPanelOpen = useExerciseCatalogStore((s) => s.filtersPanelOpen);
  const selectedExerciseId = useExerciseCatalogStore((s) => s.selectedExerciseId);

  const setQuery = useExerciseCatalogStore((s) => s.setQuery);
  const toggleCategory = useExerciseCatalogStore((s) => s.toggleCategory);
  const toggleMuscleFilter = useExerciseCatalogStore((s) => s.toggleMuscleFilter);
  const toggleEquipmentFilter = useExerciseCatalogStore((s) => s.toggleEquipmentFilter);
  const toggleDifficulty = useExerciseCatalogStore((s) => s.toggleDifficulty);
  const toggleOnlyFavorites = useExerciseCatalogStore((s) => s.toggleOnlyFavorites);
  const setGroupBy = useExerciseCatalogStore((s) => s.setGroupBy);
  const toggleGroupExpanded = useExerciseCatalogStore((s) => s.toggleGroupExpanded);
  const setAllGroupsExpanded = useExerciseCatalogStore((s) => s.setAllGroupsExpanded);
  const toggleFiltersPanel = useExerciseCatalogStore((s) => s.toggleFiltersPanel);
  const setSelectedExerciseId = useExerciseCatalogStore((s) => s.setSelectedExerciseId);
  const setScrollY = useExerciseCatalogStore((s) => s.setScrollY);
  const clearAllFilters = useExerciseCatalogStore((s) => s.clearAllFilters);

  const firstName = user?.fullName.trim().split(/\s+/)[0] || '';

  // Restaura exatamente a posição vertical anterior ao retornar de uma demonstração ou outra aba
  useLayoutEffect(() => {
    const savedY = useExerciseCatalogStore.getState().scrollY;
    if (savedY <= 0) return;

    window.scrollTo(0, savedY);
    const rafId = window.requestAnimationFrame(() => {
      window.scrollTo(0, savedY);
    });
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  // Persiste a posição vertical enquanto o usuário navega pela lista
  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        setScrollY(window.scrollY);
        ticking = false;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
    };
  }, [setScrollY]);

  const filteredExercises = useExerciseSearch(SEED_EXERCISES, {
    query,
    categories,
    muscleFilters,
    equipmentFilters,
    difficulties,
    onlyFavorites,
    favoriteIds,
  });

  const hasFilters = Boolean(
    query.trim() ||
      categories.length > 0 ||
      muscleFilters.length > 0 ||
      equipmentFilters.length > 0 ||
      difficulties.length > 0 ||
      onlyFavorites,
  );

  const groupedExercises = useMemo<ExerciseGroupBucket[]>(() => {
    if (groupBy === 'category') {
      const buckets: ExerciseGroupBucket[] = [];
      for (const cat of EXERCISE_CATEGORIES) {
        const items = filteredExercises.filter((ex) => ex.category === cat);
        if (items.length === 0) continue;
        const meta = CATALOG_CATEGORY_META[cat];
        buckets.push({
          key: `category:${cat}`,
          title: meta.label,
          dotClass: meta.dotClass,
          exercises: items,
        });
      }
      return buckets;
    }

    const buckets: ExerciseGroupBucket[] = [];
    for (const muscleId of CATALOG_MUSCLE_FILTER_IDS) {
      const items = filteredExercises.filter(
        (ex) => getExercisePrimaryMuscleFilter(ex) === muscleId,
      );
      if (items.length === 0) continue;
      const meta = CATALOG_MUSCLE_FILTER_META[muscleId];
      buckets.push({
        key: `muscle:${muscleId}`,
        title: meta.label,
        dotClass: meta.dotClass,
        exercises: items,
      });
    }
    return buckets;
  }, [filteredExercises, groupBy]);

  const groupKeys = useMemo(() => groupedExercises.map((g) => g.key), [groupedExercises]);
  const allExpanded =
    groupKeys.length > 0 && groupKeys.every((key) => expandedGroups[key] ?? true);

  const handleOpenExercise = useCallback(
    (exercise: Exercise) => {
      setScrollY(window.scrollY);
      setSelectedExerciseId(exercise.id);
    },
    [setScrollY, setSelectedExerciseId],
  );

  return (
    <div className="df-view-enter mx-auto w-full max-w-6xl pt-3 pb-nav-safe safe-top safe-x lg:pt-6">
      {/* Cabeçalho limpo e focado */}
      <header className="mb-4 flex items-center justify-between gap-3 lg:mb-5">
        <div className="flex min-w-0 items-center gap-2.5">
          {!layout.isDesktop && (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-emerald-400 shadow-xs dark:bg-emerald-500/15 dark:ring-1 dark:ring-emerald-400/30">
              <Dumbbell className="h-5 w-5" aria-hidden="true" />
            </div>
          )}
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
            <h1 className="fluid-page-title truncate font-extrabold tracking-tight text-[var(--text-primary)]">
              Exercícios
            </h1>
            {firstName && (
              <span className="truncate text-xs font-semibold text-[var(--text-muted)] sm:text-sm">
                Olá, {firstName}
              </span>
            )}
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

      {/* Atalho discreto exibido apenas quando há treino ativo em andamento */}
      {activeSession && (
        <div className="mb-4">
          <Link
            to={`/treino/${activeSession.workoutId}/ativo`}
            className="flex min-h-[54px] items-center justify-between gap-3 rounded-2xl bg-[var(--accent)] px-4 py-2.5 text-[var(--accent-contrast)] shadow-sm transition-transform active:scale-[0.99]"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <PlayCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wide opacity-90">
                  Treino em andamento
                </p>
                <p className="truncate text-sm font-extrabold">{activeSession.workoutName}</p>
              </div>
            </div>
            <span className="shrink-0 rounded-full bg-black/15 px-3 py-1 text-xs font-bold">
              Continuar
            </span>
          </Link>
        </div>
      )}

      <div className="mb-4">
        <PwaInstallPrompt />
      </div>

      {/* Área de Pesquisa e Filtros combináveis */}
      <section aria-label="Pesquisa e filtros de exercícios" className="mb-5 space-y-3">
        <div className="sticky top-0 z-20 -mx-4 border-b border-[var(--border-subtle)]/60 bg-[var(--bg-app)]/95 px-4 pt-1 pb-2.5 backdrop-blur-md sm:-mx-6 sm:px-6 lg:static lg:mx-0 lg:border-b-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
          <SearchBar value={query} onChange={setQuery} />
        </div>

        <FilterChips
          selectedCategories={categories}
          onToggleCategory={toggleCategory}
          selectedMuscleFilters={muscleFilters}
          onToggleMuscleFilter={toggleMuscleFilter}
          selectedEquipmentFilters={equipmentFilters}
          onToggleEquipmentFilter={toggleEquipmentFilter}
          selectedDifficulties={difficulties}
          onToggleDifficulty={toggleDifficulty}
          onlyFavorites={onlyFavorites}
          favoriteCount={favoriteIds.length}
          onToggleOnlyFavorites={toggleOnlyFavorites}
          filtersOpen={filtersPanelOpen}
          onToggleFiltersOpen={toggleFiltersPanel}
          hasAnyFilter={hasFilters}
          onClearAll={clearAllFilters}
        />
      </section>

      {/* Barra de resumo: quantidade encontrada + modo de agrupamento + expandir/recolher */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5 border-b border-[var(--border-subtle)]/70 pb-3">
        <p
          data-testid="exercise-results-count"
          className="text-xs font-bold text-[var(--text-secondary)] sm:text-sm"
        >
          {filteredExercises.length}{' '}
          {filteredExercises.length === 1 ? 'exercício encontrado' : 'exercícios encontrados'}
        </p>

        <div className="flex flex-wrap items-center gap-2">
          {/* Alternador de agrupamento: Categorias vs Grupos Musculares */}
          <div
            role="group"
            aria-label="Agrupar exercícios por"
            className="inline-flex items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5"
          >
            <button
              type="button"
              aria-pressed={groupBy === 'category'}
              onClick={() => {
                void triggerHapticTap();
                setGroupBy('category');
              }}
              className={`df-chip min-h-[34px] rounded-lg px-2.5 text-xs font-semibold cursor-pointer ${
                groupBy === 'category'
                  ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              Categorias
            </button>
            <button
              type="button"
              aria-pressed={groupBy === 'muscle'}
              onClick={() => {
                void triggerHapticTap();
                setGroupBy('muscle');
              }}
              className={`df-chip min-h-[34px] rounded-lg px-2.5 text-xs font-semibold cursor-pointer ${
                groupBy === 'muscle'
                  ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              Músculos
            </button>
          </div>

          {groupedExercises.length > 1 && (
            <button
              type="button"
              onClick={() => {
                void triggerHapticTap();
                setAllGroupsExpanded(groupKeys, !allExpanded);
              }}
              className="df-chip inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              {allExpanded ? (
                <>
                  <ChevronsDownUp className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Recolher</span>
                </>
              ) : (
                <>
                  <ChevronsUpDown className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Expandir</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Grupos expansíveis de exercícios */}
      {groupedExercises.length > 0 ? (
        <div data-testid="exercise-catalog-grid" className="space-y-4">
          {groupedExercises.map((group) => (
            <ExerciseGroupSection
              key={group.key}
              groupKey={group.key}
              title={group.title}
              dotClass={group.dotClass}
              exercises={group.exercises}
              expanded={expandedGroups[group.key] ?? true}
              onToggle={() => toggleGroupExpanded(group.key)}
              selectedExerciseId={selectedExerciseId}
              onOpenExercise={handleOpenExercise}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 py-12 text-center">
          <p className="text-base font-bold text-[var(--text-primary)]">
            Nenhum exercício encontrado
          </p>
          <p className="mt-1.5 text-sm text-[var(--text-muted)]">
            Ajuste os filtros aplicados ou busque por outro nome de exercício.
          </p>
          <Button variant="primary" size="md" onClick={clearAllFilters} className="mt-4">
            Limpar filtros
          </Button>
        </div>
      )}
    </div>
  );
}
