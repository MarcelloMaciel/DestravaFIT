import { beforeEach, describe, expect, it } from 'vitest';
import { SEED_EXERCISES } from '@/data/seedExercises';
import { TEMPLATE_WORKOUTS } from '@/data/seedWorkouts';
import {
  computeRemainingSeconds,
  useWorkoutStore,
} from '@/features/workouts/store/useWorkoutStore';

describe('Gestão de fichas, Modo Treino e Cronômetro Resiliente', () => {
  beforeEach(() => {
    window.localStorage.clear();
    useWorkoutStore.setState({
      userWorkouts: [],
      activeSession: null,
      restTimer: {
        durationSeconds: 60,
        endsAt: null,
        pausedRemainingSeconds: null,
        isRunning: false,
        lastFinishedAt: null,
      },
    });
  });

  it('cria ficha, adiciona exercícios, reordena e persiste em cache isolado do usuário', () => {
    useWorkoutStore.setState({ currentUserId: 'unit-user-1' });
    const store = useWorkoutStore.getState();
    const wk = store.createWorkout('Treino A', 'Peito e Costas');
    store.addExerciseToWorkout(wk.id, SEED_EXERCISES[0].id, { sets: 4, reps: '10', restSeconds: 90 });
    store.addExerciseToWorkout(wk.id, SEED_EXERCISES[1].id, { sets: 3, reps: '12', restSeconds: 60 });

    let saved = useWorkoutStore.getState().userWorkouts.find((w) => w.id === wk.id)!;
    expect(saved.items).toHaveLength(2);
    const secondId = saved.items[1].id;

    useWorkoutStore.getState().moveExerciseInWorkout(wk.id, secondId, 'up');
    saved = useWorkoutStore.getState().userWorkouts.find((w) => w.id === wk.id)!;
    expect(saved.items[0].id).toBe(secondId);

    const persistedRaw = window.localStorage.getItem('destravafit.user_cache.unit-user-1.v2');
    expect(persistedRaw).toContain('Treino A');
    // Garante que nenhuma chave global sem proprietário seja criada
    expect(window.localStorage.getItem('destravafit.user_workouts.v1')).toBeNull();
  });

  it('clona ficha pronta para iniciantes e permite personalizar', () => {
    const cloned = useWorkoutStore.getState().cloneTemplate(TEMPLATE_WORKOUTS[0].id);
    expect(cloned).not.toBeNull();
    expect(cloned!.isTemplate).toBe(false);
    expect(cloned!.items.length).toBe(TEMPLATE_WORKOUTS[0].items.length);
  });

  it('mantém checklist do Modo Treino e calcula cronômetro corretamente mesmo após bloqueio de tela', () => {
    const template = TEMPLATE_WORKOUTS[0];
    const store = useWorkoutStore.getState();

    store.startSession(template);
    const firstItemId = template.items[0].id;
    const marked = store.toggleCompletedItem(firstItemId);
    expect(marked).toBe(true);
    expect(useWorkoutStore.getState().activeSession?.completedItemIds).toContain(firstItemId);

    // Simula cronômetro de 90s iniciado em t=10000ms e tela bloqueada por 35s
    const startMs = 10_000;
    useWorkoutStore.getState().startRestTimer(90, startMs);
    const timerAfterStart = useWorkoutStore.getState().restTimer;
    expect(computeRemainingSeconds(timerAfterStart, startMs + 35_000)).toBe(55);

    // Pausa aos 55s restantes e ajusta +15s -> 70s
    useWorkoutStore.getState().pauseRestTimer(startMs + 35_000);
    useWorkoutStore.getState().adjustRestTimer(15, startMs + 35_000);
    expect(computeRemainingSeconds(useWorkoutStore.getState().restTimer, startMs + 50_000)).toBe(70);
  });

  it('gerencia plano ativo: substitui exercício, regenera dia isolado, reorganiza semana, acompanha séries/reps e registra histórico', async () => {
    const { generatePersonalizedPlan } = await import('@/features/planner/planGenerator');
    const plan = generatePersonalizedPlan(
      {
        goal: 'hipertrofia',
        level: 'intermediario',
        daysPerWeek: 4,
        equipmentAccess: 'academia_completa',
        sessionMinutes: 60,
        jointProtection: 'nenhuma',
        cardioMode: 'moderado',
        priorityMuscles: ['peitoral', 'gluteos'],
      },
      SEED_EXERCISES,
    );

    useWorkoutStore.getState().applyGeneratedPlan(plan, true);
    let saved = useWorkoutStore.getState().savedPlan!;
    expect(saved).not.toBeNull();
    expect(saved.workouts).toHaveLength(4);

    // 1. Substituir exercício no Dia 1 e validar que persistiu em savedPlan e userWorkouts
    const day0 = saved.workouts[0];
    const targetItem = day0.items[0];
    const altExercise = SEED_EXERCISES.find(
      (ex) => ex.id !== targetItem.exerciseId && ex.muscleGroup === 'peito',
    )!;
    useWorkoutStore.getState().replacePlanExercise(day0.id, targetItem.id, altExercise.id);
    saved = useWorkoutStore.getState().savedPlan!;
    expect(saved.workouts[0].items[0].exerciseId).toBe(altExercise.id);

    // 2. Regenerar apenas o Dia 1 (índice 0) sem alterar o Dia 2 (índice 1)
    const day1SignatureBefore = saved.workouts[1].items.map((i) => i.exerciseId);
    useWorkoutStore.getState().regeneratePlanDay(0);
    saved = useWorkoutStore.getState().savedPlan!;
    expect(saved.workouts[1].items.map((i) => i.exerciseId)).toEqual(day1SignatureBefore);

    // 3. Reorganizar dias da semana: mover Terça (Treino B, slot 1) para Domingo (slot 6) e checar recuperação
    useWorkoutStore.getState().movePlanWeekdaySlot(1, 6);
    saved = useWorkoutStore.getState().savedPlan!;
    expect(saved.weeklySchedule[1].workoutIndex).toBeNull();
    expect(saved.weeklySchedule[6].workoutIndex).toBe(1);

    // 4. Ajustar cardio do dia
    useWorkoutStore.getState().updatePlanDayCardio(day0.id, {
      enabled: true,
      modality: 'bicicleta',
      durationMinutes: 25,
      intensity: 'moderada',
    });
    saved = useWorkoutStore.getState().savedPlan!;
    expect(saved.workouts[0].cardio?.modality).toBe('bicicleta');
    expect(saved.workouts[0].estimatedCardioMinutes).toBe(25);

    // 5. Marcar séries, reps realizadas, item concluído e concluir dia no histórico
    const currentItem = saved.workouts[0].items[0];
    useWorkoutStore
      .getState()
      .togglePlanSetCompleted(day0.id, currentItem.id, 0, currentItem.sets, currentItem.reps);
    useWorkoutStore
      .getState()
      .updatePlanItemActualReps(day0.id, currentItem.id, '12, 11, 10', currentItem.sets);
    useWorkoutStore
      .getState()
      .togglePlanItemCompleted(day0.id, currentItem.id, currentItem.sets, currentItem.reps);

    saved = useWorkoutStore.getState().savedPlan!;
    const itemProg = saved.planProgress?.[day0.id]?.[currentItem.id];
    expect(itemProg?.completed).toBe(true);
    expect(itemProg?.actualReps).toBe('12, 11, 10');

    useWorkoutStore.getState().completePlanDayToHistory(day0.id);
    const history = useWorkoutStore.getState().workoutHistory;
    expect(history).toHaveLength(1);
    expect(history[0].workoutId).toBe(day0.id);
  });
});
