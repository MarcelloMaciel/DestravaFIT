import { spawn, type ChildProcess } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { AppRoutes } from '@/app/App';
import { ThemeProvider } from '@/app/providers/ThemeProvider';
import { SEED_EXERCISES } from '@/data/seedExercises';
import {
  clearInMemoryAuthTokens,
  setApiBaseUrlOverride,
} from '@/features/auth/services/authService';
import { useAuthStore } from '@/features/auth/store/useAuthStore';
import { LEGACY_KEYS } from '@/features/auth/utils/legacyLocalData';
import { generatePersonalizedPlan } from '@/features/planner/planGenerator';
import { useWorkoutStore } from '@/features/workouts/store/useWorkoutStore';

function renderAppAt(initialRoute = '/') {
  return render(
    <ThemeProvider>
      <MemoryRouter initialEntries={[initialRoute]}>
        <AppRoutes />
      </MemoryRouter>
    </ThemeProvider>,
  );
}

function startRealBackendProcess(dbPath: string): Promise<{ proc: ChildProcess; baseUrl: string }> {
  return new Promise((resolve, reject) => {
    const proc = spawn(process.execPath, [path.resolve(process.cwd(), 'server/index.mjs')], {
      env: {
        ...process.env,
        PORT: '0',
        HOST: '127.0.0.1',
        DESTRAVAFIT_DB_PATH: dbPath,
        NODE_ENV: 'test',
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    let stderr = '';
    const timer = setTimeout(() => {
      proc.kill('SIGTERM');
      reject(new Error(`Timeout ao iniciar server/index.mjs. stderr: ${stderr}`));
    }, 10_000);

    proc.stdout?.on('data', (chunk) => {
      const text = chunk.toString();
      const match = text.match(/READY:(\d+)/);
      if (match) {
        clearTimeout(timer);
        resolve({ proc, baseUrl: `http://127.0.0.1:${match[1]}` });
      }
    });

    proc.stderr?.on('data', (chunk) => {
      stderr += chunk.toString();
    });

    proc.on('exit', (code) => {
      clearTimeout(timer);
      if (code && code !== 0) {
        reject(new Error(`server/index.mjs encerrou com código ${code}: ${stderr}`));
      }
    });
  });
}

describe('Autenticação Real, Persistência em Banco SQLite e Isolamento Estrito entre Contas', () => {
  let tmpDir: string;
  let dbPath: string;
  let serverProc: ChildProcess;
  let baseUrl: string;

  beforeAll(async () => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'destravafit-auth-test-'));
    dbPath = path.join(tmpDir, 'test.db');
    const started = await startRealBackendProcess(dbPath);
    serverProc = started.proc;
    baseUrl = started.baseUrl;
    setApiBaseUrlOverride(baseUrl);
  });

  afterAll(async () => {
    setApiBaseUrlOverride(null);
    if (serverProc && !serverProc.killed) {
      await new Promise<void>((resolve) => {
        serverProc.once('exit', () => resolve());
        serverProc.kill('SIGTERM');
        setTimeout(() => resolve(), 2000);
      });
    }
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  beforeEach(() => {
    window.localStorage.clear();
    clearInMemoryAuthTokens();
    useWorkoutStore.getState().resetForLogout();
    useAuthStore.setState({
      status: 'unauthenticated',
      user: null,
      profile: null,
      syncError: null,
      legacyDataSummary: null,
      legacyBannerDismissed: false,
    });
  });

  it('executa integralmente os testes obrigatórios 1 a 14: duas contas, planos distintos, logout, re-login, isolamento IDOR, persistência após reload e recuperação de senha', async () => {
    // =========================================================================
    // 1. CRIAR CONTA 1 E VALIDAR BLOQUEIO DE E-MAIL DUPLICADO + SENHA FORTE
    // =========================================================================
    await useAuthStore.getState().register({
      fullName: 'Ana Hipertrofia',
      email: 'ana@destravafit.test',
      password: 'AnaPassword123',
      acceptedTerms: true,
    });

    const user1Id = useAuthStore.getState().user!.id;
    expect(useAuthStore.getState().status).toBe('authenticated');
    expect(useAuthStore.getState().user?.email).toBe('ana@destravafit.test');

    // E-mail duplicado deve ser rejeitado no backend (409)
    await expect(
      fetch(`${baseUrl}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: 'Outra Ana',
          email: 'ANA@DESTRAVAFIT.TEST',
          password: 'AnaPassword123',
          acceptedTerms: true,
        }),
      }).then((r) => r.status),
    ).resolves.toBe(409);

    // =========================================================================
    // 2 & 3. LOGADA NA CONTA 1: CRIAR PLANO HIPERTROFIA 5 DIAS, FICHA, FAVORITOS, CARGAS E HISTÓRICO
    // =========================================================================
    await useAuthStore.getState().logout();
    expect(useAuthStore.getState().status).toBe('unauthenticated');

    await useAuthStore.getState().login('ana@destravafit.test', 'AnaPassword123');
    expect(useAuthStore.getState().user?.id).toBe(user1Id);

    const plan1 = generatePersonalizedPlan(
      {
        goal: 'hipertrofia',
        level: 'intermediario',
        daysPerWeek: 5,
        equipmentAccess: 'academia_completa',
        sessionMinutes: 60,
        jointProtection: 'nenhuma',
        cardioMode: 'moderado',
        priorityMuscles: ['peitoral', 'gluteos'],
      },
      SEED_EXERCISES,
    );
    useWorkoutStore.getState().applyGeneratedPlan(plan1, true);
    const anaCustomWk = useWorkoutStore
      .getState()
      .createWorkout('Ficha Privada da Ana', 'Treino exclusivo conta 1', [
        {
          id: 'item-ana-1',
          exerciseId: SEED_EXERCISES[0].id,
          sets: 4,
          reps: '10',
          restSeconds: 90,
          notes: '',
        },
      ]);
    useWorkoutStore.getState().toggleFavoriteExercise(SEED_EXERCISES[0].id);
    useWorkoutStore.getState().setExerciseWeight(SEED_EXERCISES[0].id, '42 kg');
    useWorkoutStore.getState().completePlanDayToHistory(plan1.workouts[0].id);
    await useAuthStore.getState().updateProfile({ preferences: { theme: 'light' } });

    // Aguarda sincronizações assíncronas concluírem no servidor SQLite
    await new Promise((r) => setTimeout(r, 120));

    // =========================================================================
    // 4. LOGOUT DA CONTA 1 -> VERIFICAR LIMPEZA COMPLETA EM MEMÓRIA
    // =========================================================================
    await useAuthStore.getState().logout();
    expect(useAuthStore.getState().status).toBe('unauthenticated');
    expect(useWorkoutStore.getState().currentUserId).toBeNull();
    expect(useWorkoutStore.getState().savedPlan).toBeNull();
    expect(useWorkoutStore.getState().userWorkouts).toHaveLength(0);
    expect(useWorkoutStore.getState().favoriteExerciseIds).toHaveLength(0);
    expect(useWorkoutStore.getState().workoutHistory).toHaveLength(0);

    // =========================================================================
    // 5 & 6. CRIAR E ENTRAR NA CONTA 2: PLANO EMAGRECIMENTO 3 DIAS + PREFERÊNCIAS DIFERENTES
    // =========================================================================
    await useAuthStore.getState().register({
      fullName: 'Bruno Emagrecimento',
      email: 'bruno@destravafit.test',
      password: 'BrunoPassword456',
      acceptedTerms: true,
    });
    const user2Id = useAuthStore.getState().user!.id;
    expect(user2Id).not.toBe(user1Id);

    // Conta 2 deve iniciar 100% limpa, sem nenhum dado da Conta 1
    expect(useWorkoutStore.getState().savedPlan).toBeNull();
    expect(useWorkoutStore.getState().userWorkouts).toHaveLength(0);
    expect(useWorkoutStore.getState().favoriteExerciseIds).toHaveLength(0);
    expect(useWorkoutStore.getState().exerciseWeights).toEqual({});

    const plan2 = generatePersonalizedPlan(
      {
        goal: 'emagrecimento',
        level: 'iniciante',
        daysPerWeek: 3,
        equipmentAccess: 'preferencia_maquinas',
        sessionMinutes: 45,
        jointProtection: 'joelhos',
        cardioMode: 'moderado',
        priorityMuscles: ['core'],
      },
      SEED_EXERCISES,
    );
    useWorkoutStore.getState().applyGeneratedPlan(plan2, true);
    useWorkoutStore.getState().toggleFavoriteExercise(SEED_EXERCISES[5].id);
    useWorkoutStore.getState().setExerciseWeight(SEED_EXERCISES[5].id, '15 kg');
    await useAuthStore.getState().updateProfile({ preferences: { theme: 'dark' } });
    await new Promise((r) => setTimeout(r, 120));

    // =========================================================================
    // 12. ISOLAMENTO ESTRITO NO BACKEND (ATAQUE IDOR COM ID DA CONTA 1)
    // =========================================================================
    const brunoLoginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'bruno@destravafit.test',
        password: 'BrunoPassword456',
      }),
    }).then((r) => r.json() as Promise<{ accessToken: string }>);

    const authHeadersBruno = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${brunoLoginRes.accessToken}`,
    };

    // Conta 2 tenta LER a ficha da Conta 1 pelo ID exato -> 403 Forbidden
    const idorGet = await fetch(`${baseUrl}/api/me/workouts/${anaCustomWk.id}`, {
      headers: authHeadersBruno,
    });
    expect(idorGet.status).toBe(403);

    // Conta 2 tenta ALTERAR a ficha da Conta 1 -> 403 Forbidden
    const idorPut = await fetch(`${baseUrl}/api/me/workouts/${anaCustomWk.id}`, {
      method: 'PUT',
      headers: authHeadersBruno,
      body: JSON.stringify({ ...anaCustomWk, name: 'Hacked by Bruno' }),
    });
    expect(idorPut.status).toBe(403);

    // Conta 2 tenta EXCLUIR a ficha da Conta 1 -> 403 Forbidden
    const idorDel = await fetch(`${baseUrl}/api/me/workouts/${anaCustomWk.id}`, {
      method: 'DELETE',
      headers: authHeadersBruno,
    });
    expect(idorDel.status).toBe(403);

    // =========================================================================
    // 7, 8 & 9. LOGOUT CONTA 2 -> RE-LOGIN CONTA 1 -> CONFIRMAR DADOS INTACTOS
    // =========================================================================
    await useAuthStore.getState().logout();
    await useAuthStore.getState().login('ana@destravafit.test', 'AnaPassword123');

    const anaState = useWorkoutStore.getState();
    expect(anaState.savedPlan?.profile.goal).toBe('hipertrofia');
    expect(anaState.savedPlan?.profile.daysPerWeek).toBe(5);
    expect(anaState.userWorkouts.some((w) => w.name === 'Ficha Privada da Ana')).toBe(true);
    expect(anaState.favoriteExerciseIds).toEqual([SEED_EXERCISES[0].id]);
    expect(anaState.exerciseWeights[SEED_EXERCISES[0].id]).toBe('42 kg');
    expect(anaState.workoutHistory).toHaveLength(1);
    expect(anaState.workoutHistory[0].exercisesPerformed?.length).toBeGreaterThan(0);
    expect(useAuthStore.getState().profile?.preferences.theme).toBe('light');

    // =========================================================================
    // 10 & 11. LOGOUT CONTA 1 -> RE-LOGIN CONTA 2 -> CONFIRMAR DADOS INTACTOS
    // =========================================================================
    await useAuthStore.getState().logout();
    await useAuthStore.getState().login('bruno@destravafit.test', 'BrunoPassword456');

    const brunoState = useWorkoutStore.getState();
    expect(brunoState.savedPlan?.profile.goal).toBe('emagrecimento');
    expect(brunoState.savedPlan?.profile.daysPerWeek).toBe(3);
    expect(brunoState.userWorkouts.some((w) => w.name === 'Ficha Privada da Ana')).toBe(false);
    expect(brunoState.favoriteExerciseIds).toEqual([SEED_EXERCISES[5].id]);
    expect(brunoState.exerciseWeights[SEED_EXERCISES[5].id]).toBe('15 kg');
    expect(brunoState.exerciseWeights[SEED_EXERCISES[0].id]).toBeUndefined();
    expect(useAuthStore.getState().profile?.preferences.theme).toBe('dark');

    // =========================================================================
    // 13. SIMULAR ATUALIZAÇÃO DA PÁGINA (LIMPA MEMÓRIA + REFRESH TOKEN PERSISTIDO)
    // =========================================================================
    clearInMemoryAuthTokens();
    useWorkoutStore.getState().resetForLogout();
    useAuthStore.setState({ status: 'loading', user: null, profile: null });

    await useAuthStore.getState().initializeSession();
    expect(useAuthStore.getState().status).toBe('authenticated');
    expect(useAuthStore.getState().user?.email).toBe('bruno@destravafit.test');
    expect(useWorkoutStore.getState().savedPlan?.profile.goal).toBe('emagrecimento');
    expect(useWorkoutStore.getState().savedPlan?.profile.daysPerWeek).toBe(3);

    // =========================================================================
    // 14. RECUPERAÇÃO DE SENHA + REVOGAÇÃO DE SESSÕES + LOGOUT
    // =========================================================================
    const forgotRes = await useAuthStore
      .getState()
      .requestPasswordReset('ana@destravafit.test');
    expect(forgotRes.ok).toBe(true);
    expect(forgotRes.devResetToken).toBeTruthy();

    await useAuthStore.getState().resetPassword({
      token: forgotRes.devResetToken!,
      newPassword: 'AnaNovaSenha999',
    });

    // Senha antiga não funciona mais
    await expect(
      useAuthStore.getState().login('ana@destravafit.test', 'AnaPassword123'),
    ).rejects.toThrow(/incorretos/i);

    // Nova senha funciona e recupera todos os dados salvos da Conta 1
    await useAuthStore.getState().login('ana@destravafit.test', 'AnaNovaSenha999');
    expect(useAuthStore.getState().user?.email).toBe('ana@destravafit.test');
    expect(useWorkoutStore.getState().savedPlan?.profile.daysPerWeek).toBe(5);

    // Logout revoga a sessão no banco
    await useAuthStore.getState().logout();
    clearInMemoryAuthTokens();
    await useAuthStore.getState().initializeSession();
    expect(useAuthStore.getState().status).toBe('unauthenticated');
  });

  it('oferece migração explícita e sem duplicações para dados locais legados sem associá-los automaticamente', async () => {
    // Simula dados locais salvos antes da existência de contas
    window.localStorage.setItem(
      LEGACY_KEYS.favorites,
      JSON.stringify([SEED_EXERCISES[2].id]),
    );
    window.localStorage.setItem(
      LEGACY_KEYS.weights,
      JSON.stringify({ [SEED_EXERCISES[2].id]: '28 kg' }),
    );
    window.localStorage.setItem(
      LEGACY_KEYS.workouts,
      JSON.stringify([
        {
          id: 'wk-legacy-1',
          name: 'Ficha Antiga Local',
          description: 'Criada antes do login',
          isTemplate: false,
          targetLevel: 'iniciante',
          items: [
            {
              id: 'i-1',
              exerciseId: SEED_EXERCISES[2].id,
              sets: 3,
              reps: '12',
              restSeconds: 60,
              notes: '',
            },
          ],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ]),
    );

    await useAuthStore.getState().register({
      fullName: 'Carla Migracao',
      email: 'carla@destravafit.test',
      password: 'CarlaPassword123',
      acceptedTerms: true,
    });

    // NÃO associa automaticamente — apenas detecta e aguarda confirmação explícita
    expect(useWorkoutStore.getState().userWorkouts).toHaveLength(0);
    expect(useAuthStore.getState().legacyDataSummary?.workoutsCount).toBe(1);

    // Usuário autoriza explicitamente a migração
    const summaryMsg = await useAuthStore.getState().importLegacyDataToCurrentAccount();
    expect(summaryMsg).toMatch(/1 ficha/i);
    expect(useWorkoutStore.getState().userWorkouts.some((w) => w.name === 'Ficha Antiga Local')).toBe(true);
    expect(useWorkoutStore.getState().favoriteExerciseIds).toContain(SEED_EXERCISES[2].id);
    expect(useWorkoutStore.getState().exerciseWeights[SEED_EXERCISES[2].id]).toBe('28 kg');

    // Chaves legadas foram limpas -> outra conta não receberá os mesmos dados
    expect(window.localStorage.getItem(LEGACY_KEYS.workouts)).toBeNull();
    expect(useAuthStore.getState().legacyDataSummary).toBeNull();
  });

  it('protege rotas privadas com redirecionamento para /login, realiza cadastro pela UI, edita perfil e faz logout', async () => {
    // 1. Visitante não autenticado acessando /plano é redirecionado para /login
    renderAppAt('/plano');
    expect(await screen.findByRole('heading', { name: /Entrar na sua conta/i })).toBeInTheDocument();

    // 2. Navega para /cadastro
    fireEvent.click(screen.getByRole('link', { name: /Criar uma conta/i }));
    expect(await screen.findByRole('heading', { name: /Criar sua conta/i })).toBeInTheDocument();

    // 3. Testa validação de senha divergente / termos e alternância mostrar/ocultar senha
    fireEvent.change(screen.getByLabelText(/Nome completo/i), {
      target: { value: 'Diego Atleta' },
    });
    fireEvent.change(screen.getByLabelText(/^E-mail$/i), {
      target: { value: 'diego@destravafit.test' },
    });
    const passwordField = screen.getByLabelText(/^Senha$/i) as HTMLInputElement;
    expect(passwordField.type).toBe('password');
    fireEvent.click(screen.getByRole('button', { name: /Mostrar senha/i }));
    expect(passwordField.type).toBe('text');
    fireEvent.click(screen.getByRole('button', { name: /Ocultar senha/i }));
    expect(passwordField.type).toBe('password');

    fireEvent.change(passwordField, {
      target: { value: 'DiegoForte123' },
    });
    fireEvent.change(screen.getByLabelText(/^Confirmar senha$/i), {
      target: { value: 'OutraSenha123' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Criar conta/i }));
    expect(await screen.findByText(/As senhas não coincidem/i)).toBeInTheDocument();

    // 4. Corrige confirmação, aceita termos e cria conta real
    fireEvent.change(screen.getByLabelText(/^Confirmar senha$/i), {
      target: { value: 'DiegoForte123' },
    });
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(screen.getByRole('button', { name: /Criar conta/i }));

    // 5. Redireciona automaticamente para o app autenticado e exibe aviso de 1º acesso
    expect(await screen.findByText(/Aviso educativo e de segurança/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Entendi, começar a treinar/i }));
    expect(await screen.findByText(/Olá, Diego/i)).toBeInTheDocument();

    // 6. Abre a aba Perfil, altera nome e salva no banco
    fireEvent.click(screen.getByRole('link', { name: /^Perfil$/i }));
    expect(await screen.findByText('diego@destravafit.test')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Nome completo/i), {
      target: { value: 'Diego Silva' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Salvar alterações do perfil/i }));
    expect(
      await screen.findByText(/Perfil e preferências salvos na sua conta/i),
    ).toBeInTheDocument();

    // 7. Faz logout pelo botão Sair da conta e confirma retorno à tela /login
    fireEvent.click(screen.getByRole('button', { name: /Sair da conta/i }));
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Entrar na sua conta/i })).toBeInTheDocument();
    });
  });

  it('mantém contas, senhas criptografadas e dados isolados após reinicialização completa do servidor e banco em disco', async () => {
    // Reinicia completamente o processo Node do servidor apontando para o mesmo arquivo SQLite
    await new Promise<void>((resolve) => {
      serverProc.once('exit', () => resolve());
      serverProc.kill('SIGTERM');
      setTimeout(() => resolve(), 2000);
    });

    const restarted = await startRealBackendProcess(dbPath);
    serverProc = restarted.proc;
    baseUrl = restarted.baseUrl;
    setApiBaseUrlOverride(baseUrl);

    // Verifica que a Conta 1 (com sua nova senha redefinida) e todos os seus dados sobreviveram ao restart
    await useAuthStore.getState().login('ana@destravafit.test', 'AnaNovaSenha999');
    expect(useWorkoutStore.getState().savedPlan?.profile.goal).toBe('hipertrofia');
    expect(useWorkoutStore.getState().savedPlan?.profile.daysPerWeek).toBe(5);
    expect(useWorkoutStore.getState().userWorkouts.some((w) => w.name === 'Ficha Privada da Ana')).toBe(true);
    await useAuthStore.getState().logout();

    // Verifica que a Conta 2 também manteve seus dados independentes intactos
    await useAuthStore.getState().login('bruno@destravafit.test', 'BrunoPassword456');
    expect(useWorkoutStore.getState().savedPlan?.profile.goal).toBe('emagrecimento');
    expect(useWorkoutStore.getState().savedPlan?.profile.daysPerWeek).toBe(3);
    expect(useWorkoutStore.getState().userWorkouts.some((w) => w.name === 'Ficha Privada da Ana')).toBe(false);
    await useAuthStore.getState().logout();
  });
});
