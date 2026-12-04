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

  it('cria ficha, adiciona exercícios, reordena e persiste em localStorage', () => {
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

    const persistedRaw = window.localStorage.getItem('destravafit.user_workouts.v1');
    expect(persistedRaw).toContain('Treino A');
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
});
