import { beforeEach, describe, expect, it } from 'vitest';
import { SEED_EXERCISES } from '@/data/seedExercises';
import { NEW_30_EXERCISES } from '@/data/seedExercisesNew30';
import { findExerciseSubstitutes } from '@/features/exercises/utils/substitutes';
import {
  generatePersonalizedPlan,
  PLAN_GOAL_META,
  type PlanGoal,
} from '@/features/planner/planGenerator';
import { useWorkoutStore } from '@/features/workouts/store/useWorkoutStore';

describe('Catálogo expandido (90 exercícios), Plano Personalizado e Substitutos', () => {
  beforeEach(() => {
    window.localStorage.clear();
    useWorkoutStore.setState({
      userWorkouts: [],
      activeSession: null,
      savedPlan: null,
      favoriteExerciseIds: [],
      exerciseWeights: {},
      workoutHistory: [],
    });
  });

  it('preserva os 60 exercícios existentes e adiciona exatamente 30 novos (total 90) sem duplicatas', () => {
    expect(SEED_EXERCISES).toHaveLength(90);
    expect(NEW_30_EXERCISES).toHaveLength(30);

    const uniqueIds = new Set(SEED_EXERCISES.map((e) => e.id));
    const uniqueSlugs = new Set(SEED_EXERCISES.map((e) => e.slug));
    const uniqueNames = new Set(SEED_EXERCISES.map((e) => e.name.toLowerCase()));
    expect(uniqueIds.size).toBe(90);
    expect(uniqueSlugs.size).toBe(90);
    expect(uniqueNames.size).toBe(90);

    // Preserva todos os 60 IDs originais (0001..0060)
    for (let i = 1; i <= 60; i++) {
      const expectedId = `11111111-1111-4111-8111-${String(i).padStart(12, '0')}`;
      expect(uniqueIds.has(expectedId)).toBe(true);
    }

    // Distribuição exata dos 30 novos exercícios (8 PUSH, 8 PULL, 8 LEGS, 6 CORE)
    expect(NEW_30_EXERCISES.filter((e) => e.category === 'PUSH')).toHaveLength(8);
    expect(NEW_30_EXERCISES.filter((e) => e.category === 'PULL')).toHaveLength(8);
    expect(NEW_30_EXERCISES.filter((e) => e.category === 'LEGS')).toHaveLength(8);
    expect(NEW_30_EXERCISES.filter((e) => e.category === 'CORE')).toHaveLength(6);

    // Todos os 90 exercícios possuem os campos obrigatórios completos
    for (const ex of SEED_EXERCISES) {
      expect(ex.name.length).toBeGreaterThan(2);
      expect(ex.primaryMuscle.length).toBeGreaterThan(2);
      expect(Array.isArray(ex.secondaryMuscles)).toBe(true);
      expect(['PUSH', 'PULL', 'LEGS', 'CORE']).toContain(ex.category);
      expect(ex.startingPosition.length).toBeGreaterThan(10);
      expect(ex.movementSteps.length).toBeGreaterThanOrEqual(2);
      expect(ex.functionObjective.length).toBeGreaterThan(12);
      expect(ex.recommendedSets).toBeGreaterThanOrEqual(1);
      expect(ex.recommendedReps.length).toBeGreaterThan(0);
      expect(ex.thumbnailUrl).toMatch(/^\/media\/thumbs\/.+\.webp$/);
      expect(ex.mediaUrl).toMatch(/^\/media\/videos\/.+\.mp4$/);
    }
  });

  it('gera plano personalizado válido sem duplicatas para todos os 6 focos e frequências', () => {
    const goals = Object.keys(PLAN_GOAL_META) as PlanGoal[];
    const freqs: Array<2 | 3 | 4 | 5> = [2, 3, 4, 5];

    for (const goal of goals) {
      for (const daysPerWeek of freqs) {
        const plan = generatePersonalizedPlan(
          {
            goal,
            level: 'iniciante',
            daysPerWeek,
            equipmentAccess: 'academia_completa',
            sessionMinutes: 45,
            jointProtection: 'nenhuma',
          },
          SEED_EXERCISES,
        );

        expect(plan.workouts).toHaveLength(daysPerWeek);
        expect(plan.weeklySchedule).toHaveLength(7);

        for (const wk of plan.workouts) {
          expect(wk.items.length).toBeGreaterThanOrEqual(4);
          const idsInDay = new Set(wk.items.map((i) => i.exerciseId));
          expect(idsInDay.size).toBe(wk.items.length);
        }
      }
    }
  });

  it('respeita estritamente equipamento "peso_corporal" e proteção articular de joelhos', () => {
    const bodyweightPlan = generatePersonalizedPlan(
      {
        goal: 'emagrecimento',
        level: 'iniciante',
        daysPerWeek: 3,
        equipmentAccess: 'peso_corporal',
        sessionMinutes: 30,
        jointProtection: 'nenhuma',
      },
      SEED_EXERCISES,
    );

    const byId = new Map(SEED_EXERCISES.map((e) => [e.id, e]));
    for (const wk of bodyweightPlan.workouts) {
      for (const item of wk.items) {
        expect(byId.get(item.exerciseId)?.equipment).toBe('peso_corporal');
      }
    }

    const kneeSafePlan = generatePersonalizedPlan(
      {
        goal: 'gluteos_pernas',
        level: 'iniciante',
        daysPerWeek: 3,
        equipmentAccess: 'academia_completa',
        sessionMinutes: 45,
        jointProtection: 'joelhos',
      },
      SEED_EXERCISES,
    );

    const kneeDay = kneeSafePlan.workouts[0];
    const hasKneeRisk = kneeDay.items.some((i) =>
      byId.get(i.exerciseId)?.jointCaution.includes('joelhos'),
    );
    expect(hasKneeRisk).toBe(false);
  });

  it('sugere substitutos inteligentes do mesmo grupo muscular quando aparelho está ocupado', () => {
    const peitoMaquina = SEED_EXERCISES.find((e) => e.slug === 'supino-maquina-articulado')!;
    const subs = findExerciseSubstitutes(peitoMaquina, SEED_EXERCISES, { limit: 3 });

    expect(subs).toHaveLength(3);
    expect(subs.every((s) => s.muscleGroup === 'peito' && s.id !== peitoMaquina.id)).toBe(true);
    // Deve priorizar empurrar em outro equipamento (halteres / barra / peso corporal)
    expect(subs[0].movementPattern).toBe('empurrar');
    expect(subs[0].equipment).not.toBe('maquinas');
  });

  it('aplica plano no store, salva carga/séries/favoritos, registra histórico e faz round-trip de backup JSON', () => {
    const plan = generatePersonalizedPlan(
      {
        goal: 'hipertrofia',
        level: 'intermediario',
        daysPerWeek: 3,
        equipmentAccess: 'academia_completa',
        sessionMinutes: 45,
        jointProtection: 'nenhuma',
      },
      SEED_EXERCISES,
    );

    const store = useWorkoutStore.getState();
    store.applyGeneratedPlan(plan, true);
    expect(useWorkoutStore.getState().userWorkouts).toHaveLength(3);
    expect(useWorkoutStore.getState().savedPlan?.id).toBe(plan.id);

    const exId = plan.workouts[0].items[0].exerciseId;
    store.toggleFavoriteExercise(exId);
    store.setExerciseWeight(exId, '16 kg');

    // Executa 1 sessão marcando séries até completar e finaliza -> gera histórico
    const wk = useWorkoutStore.getState().userWorkouts[0];
    store.startSession(wk);
    const firstItem = wk.items[0];
    for (let s = 0; s < firstItem.sets; s++) {
      useWorkoutStore.getState().toggleSetForItem(firstItem.id, s, firstItem.sets);
    }
    expect(useWorkoutStore.getState().activeSession?.completedItemIds).toContain(firstItem.id);

    useWorkoutStore.getState().finishSession(wk.items.length);
    expect(useWorkoutStore.getState().workoutHistory).toHaveLength(1);

    // Exporta JSON, limpa tudo e importa de volta
    const exported = useWorkoutStore.getState().exportBackupJson();
    useWorkoutStore.setState({
      userWorkouts: [],
      savedPlan: null,
      favoriteExerciseIds: [],
      exerciseWeights: {},
      workoutHistory: [],
    });

    const result = useWorkoutStore.getState().importBackupJson(exported);
    expect(result.ok).toBe(true);
    expect(useWorkoutStore.getState().userWorkouts).toHaveLength(3);
    expect(useWorkoutStore.getState().exerciseWeights[exId]).toBe('16 kg');
    expect(useWorkoutStore.getState().favoriteExerciseIds).toContain(exId);
    expect(useWorkoutStore.getState().workoutHistory).toHaveLength(1);
  });
});
