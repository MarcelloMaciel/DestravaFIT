import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { AppRoutes } from '@/app/App';
import { ThemeProvider } from '@/app/providers/ThemeProvider';
import { DEFAULT_USER_PREFERENCES } from '@/domain/models/user';
import { useAuthStore } from '@/features/auth/store/useAuthStore';
import { useWorkoutStore } from '@/features/workouts/store/useWorkoutStore';

function renderAt(initialRoute = '/') {
  return render(
    <ThemeProvider>
      <MemoryRouter initialEntries={[initialRoute]}>
        <AppRoutes />
      </MemoryRouter>
    </ThemeProvider>,
  );
}

describe('Fluxo ponta a ponta do aplicativo', () => {
  beforeEach(() => {
    window.localStorage.clear();
    const now = new Date().toISOString();
    useAuthStore.setState({
      status: 'authenticated',
      user: {
        id: 'test-user-flow',
        email: 'atleta@destravafit.test',
        fullName: 'Atleta Teste',
        createdAt: now,
      },
      profile: {
        userId: 'test-user-flow',
        fullName: 'Atleta Teste',
        email: 'atleta@destravafit.test',
        fitnessGoal: 'hipertrofia',
        experienceLevel: 'iniciante',
        priorityMuscles: [],
        preferences: { ...DEFAULT_USER_PREFERENCES, safetyNoticeAccepted: false },
        createdAt: now,
        updatedAt: now,
      },
      syncError: null,
      legacyDataSummary: null,
      legacyBannerDismissed: true,
    });
    useWorkoutStore.setState({
      currentUserId: null,
      userWorkouts: [],
      activeSession: null,
      savedPlan: null,
      planHistory: [],
      favoriteExerciseIds: [],
      exerciseWeights: {},
      workoutHistory: [],
      activityLog: [],
    });
  });

  it('exibe aviso educativo no 1º acesso, permite busca por nome popular e abre página de execução', () => {
    renderAt('/');

    // 1. Aviso de segurança no primeiro acesso
    expect(screen.getByText(/Aviso educativo e de segurança/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Entendi, começar a treinar/i }));
    expect(screen.queryByText(/Aviso educativo e de segurança/i)).not.toBeInTheDocument();

    // 2. Busca por nome popular na Home
    const searchInput = screen.getByRole('searchbox');
    fireEvent.change(searchInput, { target: { value: 'puxada frente' } });
    const cardLink = screen.getByRole('link', { name: /Puxada Frontal na Polia/i });
    expect(cardLink).toBeInTheDocument();

    // 3. Navegação para página de execução e guia de 5 segundos
    fireEvent.click(cardLink);
    expect(screen.getByRole('heading', { name: /Puxada Frontal na Polia/i })).toBeInTheDocument();
    expect(screen.getByText(/1\. Posição Inicial/i)).toBeInTheDocument();
    expect(screen.getByText(/2\. Movimento/i)).toBeInTheDocument();
    expect(screen.getByText(/3\. Erros Comuns/i)).toBeInTheDocument();
    expect(screen.getByText(/4\. Respiração/i)).toBeInTheDocument();
  });

  it('inicia treino pronto no Modo Treino, marca checkbox, expande execução e ativa cronômetro', () => {
    window.localStorage.setItem('destravafit.safety_accepted.v1', 'true');
    renderAt('/treinos');

    const startButtons = screen.getAllByRole('button', { name: /Treinar agora/i });
    fireEvent.click(startButtons[0]);

    // Estamos no Modo Treino (Adaptação Full Body)
    expect(screen.getByText(/0 de 6 exercícios concluídos/i)).toBeInTheDocument();

    const checkboxes = screen.getAllByRole('checkbox');
    fireEvent.click(checkboxes[0]);
    expect(screen.getByText(/1 de 6 exercícios concluídos/i)).toBeInTheDocument();

    // Expande execução completa em 1 toque
    const expandButtons = screen.getAllByRole('button', { name: /Ver execução completa/i });
    fireEvent.click(expandButtons[0]);
    expect(screen.getByText(/1\. Posição Inicial/i)).toBeInTheDocument();

    // Ativa preset 90s do cronômetro
    fireEvent.click(screen.getByRole('button', { name: '90s' }));
    expect(screen.getByTestId('rest-timer-display')).toHaveTextContent('01:30');
  });

  it('monta e aplica um Plano Personalizado por foco completo via wizard /plano', () => {
    window.localStorage.setItem('destravafit.safety_accepted.v1', 'true');
    renderAt('/plano');

    // Passo 1: Foco Glúteos & Pernas
    fireEvent.click(screen.getByRole('button', { name: /Foco Glúteos & Pernas/i }));
    fireEvent.click(screen.getByRole('button', { name: /Próximo/i }));

    // Passo 2: 4x semana
    fireEvent.click(screen.getByRole('button', { name: /4x/i }));
    fireEvent.click(screen.getByRole('button', { name: /Próximo/i }));

    // Passo 3: Equipamentos e tempo
    fireEvent.click(screen.getByRole('button', { name: /Próximo/i }));

    // Passo 4: Proteger joelhos + Gerar
    fireEvent.click(screen.getByRole('button', { name: /Proteger joelhos/i }));
    fireEvent.click(screen.getByRole('button', { name: /Gerar Meu Plano/i }));

    expect(screen.getByText(/Plano Glúteos & Pernas · 4x\/semana/i)).toBeInTheDocument();
    expect(screen.getByText(/Agenda Semanal Sugerida/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Aplicar plano em Meus Treinos/i }));
    expect(screen.getByText(/Seu plano ativo/i)).toBeInTheDocument();
  });

  it('exibe a seção Grupos Musculares com os 4 cards, funções musculares, filtros e abre detalhes de novo exercício', () => {
    window.localStorage.setItem('destravafit.safety_accepted.v1', 'true');
    renderAt('/');

    // 1. Seção Grupos Musculares com as 4 categorias
    expect(screen.getByRole('heading', { name: /Grupos Musculares/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Membros Superiores — Empurrar/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Membros Superiores — Puxar/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Membros Inferiores/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /^Core$/i })).toBeInTheDocument();

    // 2. Seleciona a categoria LEGS e verifica funções dos músculos
    fireEvent.click(screen.getByRole('button', { name: /Acessar exercícios LEGS/i }));
    expect(screen.getByText(/Funções Musculares — LEGS/i)).toBeInTheDocument();
    expect(screen.getByText(/Isquiotibiais: realizam flexão do joelho e extensão do quadril/i)).toBeInTheDocument();

    // 3. Filtra pelo músculo específico Isquiotibiais dentro do painel da categoria e equipamento Barra
    fireEvent.click(screen.getByRole('button', { name: /Isquiotibiais: realizam flexão/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Barra$/i }));

    const stiffLink = screen.getByRole('link', { name: /Stiff com Barra/i });
    expect(stiffLink).toBeInTheDocument();

    // 4. Abre Stiff com Barra e confirma campos obrigatórios
    fireEvent.click(stiffLink);
    expect(screen.getByRole('heading', { name: /Stiff com Barra/i })).toBeInTheDocument();
    expect(screen.getByText(/Função e Objetivo do Exercício/i)).toBeInTheDocument();
    expect(screen.getByText(/Séries recomendadas/i)).toBeInTheDocument();
    expect(screen.getByText(/4 séries/i)).toBeInTheDocument();
    expect(screen.getByText(/8-12/i)).toBeInTheDocument();
  });

  it('configura Meu Plano completo (5x, 75 min, pesos livres, cardio personalizado, prioridades), interage nos cards e registra histórico', () => {
    window.localStorage.setItem('destravafit.safety_accepted.v1', 'true');
    renderAt('/plano');

    // Passo 1: Hipertrofia
    fireEvent.click(screen.getByRole('button', { name: /Hipertrofia \(Ganho de Massa\)/i }));
    fireEvent.click(screen.getByRole('button', { name: /Próximo/i }));

    // Passo 2: Intermediário + 5x Divisão Completa
    fireEvent.click(screen.getByRole('button', { name: /Intermediário/i }));
    fireEvent.click(screen.getByRole('button', { name: /5x/i }));
    expect(screen.getByText(/Divisão Completa \(5 dias\)/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Próximo/i }));

    // Passo 3: 75 min, Pesos Livres e Cardio Personalizado
    fireEvent.click(screen.getByRole('button', { name: /75\s*min/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Pesos Livres \(Halteres e Barras\)/i }));
    fireEvent.click(screen.getByRole('button', { name: /Cardio personalizado/i }));
    fireEvent.click(screen.getByRole('button', { name: /Cardio de 30 min/i }));
    fireEvent.click(screen.getByRole('button', { name: /Escada/i }));
    fireEvent.click(screen.getByRole('button', { name: /Próximo/i }));

    // Passo 4: Prioridades musculares e Gerar
    fireEvent.click(screen.getByRole('button', { name: /^Peitoral$/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Glúteos$/i }));
    fireEvent.click(screen.getByRole('button', { name: /Gerar Meu Plano/i }));

    // Prévia com 5 treinos e divisão esperada
    expect(screen.getByText(/Plano Hipertrofia · 5x\/semana/i)).toBeInTheDocument();
    expect(screen.getByText(/Treino A — Peito e Tríceps/i)).toBeInTheDocument();
    expect(screen.getByText(/Treino C — Pernas Completas/i)).toBeInTheDocument();
    expect(screen.getByText(/Treino D — Ombros e Trapézio/i)).toBeInTheDocument();

    // Aplica plano
    fireEvent.click(screen.getByRole('button', { name: /Aplicar plano em Meus Treinos/i }));
    expect(screen.getByText(/Seu plano ativo/i)).toBeInTheDocument();

    // O primeiro dia já inicia expandido — altera repetições e conclui sessão no histórico
    const repsInputs = screen.getAllByLabelText(/Repetições realizadas em/i);
    expect(repsInputs.length).toBeGreaterThan(0);
    fireEvent.change(repsInputs[0], { target: { value: '12, 12, 10' } });
    expect((repsInputs[0] as HTMLInputElement).value).toBe('12, 12, 10');

    const finishButtons = screen.getAllByRole('button', { name: /Concluir sessão/i });
    fireEvent.click(finishButtons[0]);
    expect(
      screen.getByRole('heading', { name: /Histórico de Treinos Concluídos/i }),
    ).toBeInTheDocument();
    expect(screen.getAllByText(/Treino A — Peito e Tríceps/i).length).toBeGreaterThan(1);

    // Reorganizar dias na agenda semanal (troca Terça com Sábado)
    fireEvent.click(screen.getByRole('button', { name: /Dia Terça-feira/i }));
    expect(screen.getByText(/Movendo/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Dia Sábado/i }));
    expect(screen.getByRole('button', { name: /Dia Sábado: Treino B/i })).toBeInTheDocument();
  });
});
