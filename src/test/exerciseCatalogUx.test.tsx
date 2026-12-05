import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '@/app/App';
import { ThemeProvider } from '@/app/providers/ThemeProvider';
import { SEED_EXERCISES } from '@/data/seedExercises';
import { DIFFICULTIES, EXERCISE_CATEGORIES } from '@/domain/models/exercise';
import { DEFAULT_USER_PREFERENCES } from '@/domain/models/user';
import { useAuthStore } from '@/features/auth/store/useAuthStore';
import { filterAndRankExercises } from '@/features/exercises/hooks/useExerciseSearch';
import { useExerciseCatalogStore } from '@/features/exercises/store/useExerciseCatalogStore';
import {
  CATALOG_EQUIPMENT_FILTER_IDS,
  CATALOG_MUSCLE_FILTER_IDS,
  getExerciseEquipmentFilter,
  getExercisePrimaryMuscleFilter,
} from '@/features/exercises/utils/catalogFacets';
import { useWorkoutStore } from '@/features/workouts/store/useWorkoutStore';

function seedUser() {
  const now = new Date().toISOString();
  window.localStorage.setItem('destravafit.safety_accepted.v1', 'true');
  useAuthStore.setState({
    status: 'authenticated',
    user: {
      id: 'ux-user-1',
      email: 'ux@destravafit.test',
      fullName: 'Lucas Andrade',
      createdAt: now,
    },
    profile: {
      userId: 'ux-user-1',
      fullName: 'Lucas Andrade',
      email: 'ux@destravafit.test',
      fitnessGoal: 'hipertrofia',
      experienceLevel: 'iniciante',
      priorityMuscles: [],
      preferences: { ...DEFAULT_USER_PREFERENCES, safetyNoticeAccepted: true },
      createdAt: now,
      updatedAt: now,
    },
    syncError: null,
    legacyDataSummary: null,
    legacyBannerDismissed: true,
  });
  useWorkoutStore.setState({
    currentUserId: 'ux-user-1',
    userWorkouts: [],
    activeSession: null,
    savedPlan: null,
    planHistory: [],
    favoriteExerciseIds: [],
    exerciseWeights: {},
    workoutHistory: [],
    activityLog: [],
  });
}

function renderCatalog(initialRoute = '/') {
  return render(
    <ThemeProvider>
      <MemoryRouter initialEntries={[initialRoute]}>
        <AppRoutes />
      </MemoryRouter>
    </ThemeProvider>,
  );
}

describe('Reorganização da aba Exercícios e Experiência de Navegação', () => {
  beforeEach(() => {
    window.localStorage.clear();
    useExerciseCatalogStore.getState().resetCatalogState();
    seedUser();
  });

  it('remove completamente o subtítulo poluído e exibe todos os 90 exercícios sem duplicação em ambos os modos de agrupamento', () => {
    renderCatalog('/');

    expect(
      screen.queryByText(/90 exercícios com demonstração anatômica HD/i),
    ).not.toBeInTheDocument();
    expect(screen.queryByText(/Guia para iniciantes/i)).not.toBeInTheDocument();
    expect(screen.getByTestId('exercise-results-count')).toHaveTextContent(
      `${SEED_EXERCISES.length} exercícios encontrados`,
    );

    // Modo Categorias: soma exata de 90 exercícios únicos
    const categoryGrid = screen.getByTestId('exercise-catalog-grid');
    const categoryLinks = within(categoryGrid).getAllByRole('link');
    expect(categoryLinks).toHaveLength(SEED_EXERCISES.length);
    const categoryHrefs = new Set(categoryLinks.map((a) => a.getAttribute('href')));
    expect(categoryHrefs.size).toBe(SEED_EXERCISES.length);

    // Alterna para agrupamento por Músculos: também mantém exatamente 90 exercícios sem duplicação
    fireEvent.click(screen.getByRole('button', { name: /^Músculos$/i }));
    const muscleLinks = within(screen.getByTestId('exercise-catalog-grid')).getAllByRole('link');
    expect(muscleLinks).toHaveLength(SEED_EXERCISES.length);
    const muscleHrefs = new Set(muscleLinks.map((a) => a.getAttribute('href')));
    expect(muscleHrefs.size).toBe(SEED_EXERCISES.length);
  });

  it('garante que todos os 10 grupos musculares, 4 categorias, 6 equipamentos e 3 níveis retornam exercícios reais', () => {
    for (const cat of EXERCISE_CATEGORIES) {
      const res = filterAndRankExercises(SEED_EXERCISES, { query: '', categories: [cat] });
      expect(res.length).toBeGreaterThan(0);
    }

    for (const muscle of CATALOG_MUSCLE_FILTER_IDS) {
      const res = filterAndRankExercises(SEED_EXERCISES, { query: '', muscleFilters: [muscle] });
      expect(res.length).toBeGreaterThan(0);
    }

    for (const eq of CATALOG_EQUIPMENT_FILTER_IDS) {
      const res = filterAndRankExercises(SEED_EXERCISES, { query: '', equipmentFilters: [eq] });
      expect(res.length).toBeGreaterThan(0);
    }

    for (const lvl of DIFFICULTIES) {
      const res = filterAndRankExercises(SEED_EXERCISES, { query: '', difficulties: [lvl] });
      expect(res.length).toBeGreaterThan(0);
    }

    // Garante classificação determinística 1-para-1 em equipamento e grupo muscular principal
    for (const ex of SEED_EXERCISES) {
      expect(CATALOG_EQUIPMENT_FILTER_IDS).toContain(getExerciseEquipmentFilter(ex));
      expect(CATALOG_MUSCLE_FILTER_IDS).toContain(getExercisePrimaryMuscleFilter(ex));
    }
  });

  it('combina múltiplos filtros funcionais (Categoria + Grupo + Equipamento + Nível) e limpa tudo em 1 clique', () => {
    renderCatalog('/');

    // Abre painel de filtros avançados
    fireEvent.click(screen.getByRole('button', { name: /^Filtros$/i }));

    // Combina Puxar + Costas + Cabos + Iniciante
    fireEvent.click(screen.getByRole('button', { name: /^Puxar$/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Costas$/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Cabos$/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Iniciante$/i }));

    const links = within(screen.getByTestId('exercise-catalog-grid')).getAllByRole('link');
    expect(links.length).toBeGreaterThan(0);
    expect(links.length).toBeLessThan(SEED_EXERCISES.length);
    expect(screen.getByRole('link', { name: /Puxada Frontal na Polia/i })).toBeInTheDocument();

    // Limpa todos os filtros
    fireEvent.click(screen.getByRole('button', { name: /^Limpar filtros$/i }));
    expect(screen.getByTestId('exercise-results-count')).toHaveTextContent(
      `${SEED_EXERCISES.length} exercícios encontrados`,
    );
  });

  it('permite expandir e recolher grupos e preserva filtros, busca, grupo recolhido, exercício selecionado e rolagem ao abrir e voltar da demonstração', () => {
    const scrollToSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    Object.defineProperty(window, 'scrollY', {
      configurable: true,
      writable: true,
      value: 480,
    });

    renderCatalog('/');

    // 1. Recolhe categoria Empurrar e aplica busca + filtro de equipamento
    const empurrarToggle = screen.getByRole('button', { name: /Empurrar\s+\d+/i });
    expect(empurrarToggle).toHaveAttribute('aria-expanded', 'true');
    fireEvent.click(empurrarToggle);
    expect(empurrarToggle).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(screen.getByRole('button', { name: /^Filtros$/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Cabos$/i }));
    const searchInput = screen.getByRole('searchbox');
    fireEvent.change(searchInput, { target: { value: 'puxada' } });

    // 2. Abre a demonstração de Puxada Frontal na Polia (salva scrollY = 480 e selectedExerciseId)
    const targetLink = screen.getByRole('link', { name: /Puxada Frontal na Polia/i });
    fireEvent.click(targetLink);
    expect(screen.getByRole('heading', { name: /Puxada Frontal na Polia/i })).toBeInTheDocument();

    // 3. Clica no botão claro "Voltar"
    scrollToSpy.mockClear();
    fireEvent.click(screen.getByRole('button', { name: /^Voltar$/i }));

    // 4. Valida preservação integral de pesquisa, filtro, rolagem e destaque do exercício selecionado
    expect((screen.getByRole('searchbox') as HTMLInputElement).value).toBe('puxada');
    expect(screen.getByRole('button', { name: /Remover filtro Cabos/i })).toBeInTheDocument();
    expect(scrollToSpy).toHaveBeenCalledWith(0, 480);

    const returnedCard = screen
      .getByRole('link', { name: /Puxada Frontal na Polia/i })
      .closest('article');
    expect(returnedCard).toHaveAttribute('data-selected', 'true');

    // Estado de recolhimento da categoria Empurrar segue preservado no store
    expect(useExerciseCatalogStore.getState().expandedGroups['category:PUSH']).toBe(false);

    scrollToSpy.mockRestore();
  });

  it('mantém o estado da aba Exercícios mesmo após navegar para outra aba e retornar', () => {
    renderCatalog('/');

    fireEvent.click(screen.getByRole('button', { name: /^Pernas$/i }));
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'agachamento' } });
    const countBefore = screen.getByTestId('exercise-results-count').textContent;

    // Navega para Meu Plano e depois volta para Exercícios
    fireEvent.click(screen.getByRole('link', { name: /Meu Plano/i }));
    expect(screen.getByRole('heading', { name: /Monte seu treino ideal/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('link', { name: /^Exercícios$/i }));
    expect((screen.getByRole('searchbox') as HTMLInputElement).value).toBe('agachamento');
    expect(screen.getByTestId('exercise-results-count').textContent).toBe(countBefore);
    expect(screen.getByRole('button', { name: /Remover filtro Pernas/i })).toBeInTheDocument();
  });
});
