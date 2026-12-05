import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AppRoutes } from '@/app/App';
import { ThemeProvider } from '@/app/providers/ThemeProvider';
import { DEFAULT_USER_PREFERENCES } from '@/domain/models/user';
import { useAuthStore } from '@/features/auth/store/useAuthStore';
import { useExerciseCatalogStore } from '@/features/exercises/store/useExerciseCatalogStore';
import { useWorkoutStore } from '@/features/workouts/store/useWorkoutStore';
import {
  computeDeviceLayout,
  detectIsIos,
  detectIsSafari,
} from '@/shared/hooks/useDeviceLayout';

function setViewport(width: number, height: number) {
  Object.defineProperty(window, 'innerWidth', {
    configurable: true,
    writable: true,
    value: width,
  });
  Object.defineProperty(window, 'innerHeight', {
    configurable: true,
    writable: true,
    value: height,
  });
  window.dispatchEvent(new Event('resize'));
}

function seedAuthenticatedUser() {
  const now = new Date().toISOString();
  window.localStorage.setItem('destravafit.safety_accepted.v1', 'true');
  useAuthStore.setState({
    status: 'authenticated',
    user: {
      id: 'resp-user-1',
      email: 'responsivo@destravafit.test',
      fullName: 'Marina Silva',
      createdAt: now,
    },
    profile: {
      userId: 'resp-user-1',
      fullName: 'Marina Silva',
      email: 'responsivo@destravafit.test',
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
    currentUserId: 'resp-user-1',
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

function renderAt(initialRoute = '/') {
  return render(
    <ThemeProvider>
      <MemoryRouter initialEntries={[initialRoute]}>
        <AppRoutes />
      </MemoryRouter>
    </ThemeProvider>,
  );
}

describe('Adaptação Responsiva Desktop e iPhone (iOS)', () => {
  const originalWidth = window.innerWidth;
  const originalHeight = window.innerHeight;

  beforeEach(() => {
    window.localStorage.clear();
    useExerciseCatalogStore.getState().resetCatalogState();
  });

  afterEach(() => {
    setViewport(originalWidth, originalHeight);
  });

  it('identifica corretamente os 6 cenários de tela e características de Safari/iOS', () => {
    const iosSafariUa =
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
    const desktopChromeUa =
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';

    expect(detectIsIos(iosSafariUa, 'iPhone', 5)).toBe(true);
    expect(detectIsSafari(iosSafariUa)).toBe(true);
    expect(detectIsIos(desktopChromeUa, 'Win32', 0)).toBe(false);
    expect(detectIsSafari(desktopChromeUa)).toBe(false);

    // 1. Computador tela grande (1920x1080)
    const desktopLarge = computeDeviceLayout({
      width: 1920,
      height: 1080,
      ua: desktopChromeUa,
      isTouch: false,
    });
    expect(desktopLarge.experience).toBe('desktop');
    expect(desktopLarge.breakpoint).toBe('2xl');
    expect(desktopLarge.isDesktop).toBe(true);

    // 2. Notebook (1280x800)
    const laptop = computeDeviceLayout({
      width: 1280,
      height: 800,
      ua: desktopChromeUa,
      isTouch: false,
    });
    expect(laptop.experience).toBe('desktop');
    expect(laptop.breakpoint).toBe('xl');

    // 3. iPhone tela pequena (375x667)
    const iphoneSmall = computeDeviceLayout({
      width: 375,
      height: 667,
      ua: iosSafariUa,
      platform: 'iPhone',
      maxTouchPoints: 5,
      isTouch: true,
    });
    expect(iphoneSmall.experience).toBe('mobile');
    expect(iphoneSmall.isSmallPhone).toBe(true);
    expect(iphoneSmall.isIos).toBe(true);
    expect(iphoneSmall.isSafari).toBe(true);
    expect(iphoneSmall.orientation).toBe('portrait');

    // 4. iPhone tela grande (430x932)
    const iphoneLarge = computeDeviceLayout({
      width: 430,
      height: 932,
      ua: iosSafariUa,
      platform: 'iPhone',
      maxTouchPoints: 5,
      isTouch: true,
    });
    expect(iphoneLarge.experience).toBe('mobile');
    expect(iphoneLarge.isSmallPhone).toBe(false);
    expect(iphoneLarge.breakpoint).toBe('sm');

    // 5. iPhone em orientação horizontal (844x390) + detecção de teclado virtual
    const iphoneLandscape = computeDeviceLayout({
      width: 844,
      height: 390,
      ua: iosSafariUa,
      platform: 'iPhone',
      maxTouchPoints: 5,
      isTouch: true,
    });
    expect(iphoneLandscape.experience).toBe('mobile');
    expect(iphoneLandscape.orientation).toBe('landscape');
    expect(iphoneLandscape.isCompactLandscape).toBe(true);

    const iphoneKeyboard = computeDeviceLayout({
      width: 390,
      height: 844,
      visualHeight: 520,
      ua: iosSafariUa,
      platform: 'iPhone',
      maxTouchPoints: 5,
      isTouch: true,
    });
    expect(iphoneKeyboard.keyboardOpen).toBe(true);
  });

  it('renderiza experiência Desktop (barra lateral dedicada, sem BottomNav) em monitor grande e notebook', () => {
    setViewport(1440, 900);
    seedAuthenticatedUser();
    renderAt('/');

    expect(document.documentElement.dataset.experience).toBe('desktop');
    const sidebar = screen.getByTestId('desktop-sidebar');
    expect(sidebar).toBeInTheDocument();
    expect(screen.queryByTestId('mobile-bottom-nav')).not.toBeInTheDocument();
    expect(screen.getByTestId('exercise-catalog-grid')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /^Exercícios$/i })).toBeInTheDocument();
    expect(screen.getByText(/Olá, Marina/i)).toBeInTheDocument();

    // Navega para Meu Plano, Meus Treinos e Perfil pela barra lateral Desktop
    fireEvent.click(within(sidebar).getByRole('link', { name: /Meu Plano/i }));
    expect(screen.getByRole('heading', { name: /Monte seu treino ideal/i })).toBeInTheDocument();

    fireEvent.click(within(sidebar).getByRole('link', { name: /Treinos/i }));
    expect(screen.getByRole('heading', { name: /Meus Treinos/i })).toBeInTheDocument();

    fireEvent.click(within(sidebar).getByRole('link', { name: /^Perfil$/i }));
    expect(screen.getByText('responsivo@destravafit.test')).toBeInTheDocument();
  });

  it('renderiza experiência iPhone/Mobile (BottomNav fixa, sem sidebar) em tela pequena e grande', () => {
    setViewport(375, 667);
    seedAuthenticatedUser();
    renderAt('/');

    expect(document.documentElement.dataset.experience).toBe('mobile');
    expect(screen.getByTestId('mobile-bottom-nav')).toBeInTheDocument();
    expect(screen.queryByTestId('desktop-sidebar')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Abrir perfil da conta/i })).toBeInTheDocument();

    // Abre detalhe de exercício com Player e guia no iPhone
    const searchInput = screen.getByRole('searchbox');
    fireEvent.change(searchInput, { target: { value: 'supino reto' } });
    const link = screen.getAllByRole('link', { name: /Supino Reto/i })[0];
    fireEvent.click(link);
    expect(screen.getByLabelText(/Demonstração visual do exercício/i)).toBeInTheDocument();
  });

  it('alterna dinamicamente entre Desktop e Mobile ao redimensionar a janela preservando rota e estado', () => {
    setViewport(1440, 900);
    seedAuthenticatedUser();
    renderAt('/treinos');

    // Começa em Desktop
    expect(screen.getByTestId('desktop-sidebar')).toBeInTheDocument();
    expect(screen.queryByTestId('mobile-bottom-nav')).not.toBeInTheDocument();

    // Inicia Modo Treino e confirma cronômetro único
    fireEvent.click(screen.getAllByRole('button', { name: /Treinar agora/i })[0]);
    expect(screen.getByTestId('rest-timer-display')).toBeInTheDocument();

    // Redimensiona janela para tamanho iPhone (390x844)
    act(() => {
      setViewport(390, 844);
    });
    expect(document.documentElement.dataset.experience).toBe('mobile');
    expect(screen.getByTestId('mobile-bottom-nav')).toBeInTheDocument();
    expect(screen.queryByTestId('desktop-sidebar')).not.toBeInTheDocument();
    // Continua na mesma tela de treino ativo com 1 único cronômetro funcional
    expect(screen.getByTestId('rest-timer-display')).toBeInTheDocument();

    // Volta para Notebook (1280x800)
    act(() => {
      setViewport(1280, 800);
    });
    expect(document.documentElement.dataset.experience).toBe('desktop');
    expect(screen.getByTestId('desktop-sidebar')).toBeInTheDocument();
    expect(screen.queryByTestId('mobile-bottom-nav')).not.toBeInTheDocument();
  });

  it('adapta telas públicas de Login e Cadastro corretamente sem exibir navegação autenticada', () => {
    setViewport(390, 844);
    useAuthStore.setState({
      status: 'unauthenticated',
      user: null,
      profile: null,
    });
    renderAt('/login');

    expect(screen.getByRole('heading', { name: /Entrar na sua conta/i })).toBeInTheDocument();
    expect(screen.queryByTestId('mobile-bottom-nav')).not.toBeInTheDocument();
    expect(screen.queryByTestId('desktop-sidebar')).not.toBeInTheDocument();

    // Alterna para Desktop e valida que Login/Cadastro seguem íntegros e sem sidebar privada
    act(() => {
      setViewport(1440, 900);
    });
    expect(screen.getByRole('heading', { name: /Entrar na sua conta/i })).toBeInTheDocument();
    expect(screen.queryByTestId('desktop-sidebar')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('link', { name: /Criar uma conta/i }));
    expect(screen.getByRole('heading', { name: /Criar sua conta/i })).toBeInTheDocument();
  });
});
