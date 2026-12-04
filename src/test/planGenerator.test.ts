import { beforeEach, describe, expect, it } from 'vitest';
import { SEED_EXERCISES, SEED_EXERCISES_BY_ID } from '@/data/seedExercises';
import { NEW_30_EXERCISES } from '@/data/seedExercisesNew30';
import { findExerciseSubstitutes } from '@/features/exercises/utils/substitutes';
import {
  analyzeScheduleRecovery,
  generatePersonalizedPlan,
  PLAN_GOAL_META,
  regenerateSinglePlanDay,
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

  it('gera divisões exatas conforme a frequência semanal (2x Full Body, 3x Média, 4x Específica e 5x Completa) sem grupos incompatíveis', () => {
    // 2 dias: Full Body Dia 1 e Dia 2 sem repetir o mesmo exercício
    const plan2d = generatePersonalizedPlan(
      {
        goal: 'condicionamento',
        level: 'iniciante',
        daysPerWeek: 2,
        equipmentAccess: 'academia_completa',
        sessionMinutes: 60,
        jointProtection: 'nenhuma',
      },
      SEED_EXERCISES,
    );
    expect(plan2d.workouts).toHaveLength(2);
    const day1Ids = new Set(plan2d.workouts[0].items.map((i) => i.exerciseId));
    const day2Ids = new Set(plan2d.workouts[1].items.map((i) => i.exerciseId));
    const repeatedAcrossDays = [...day1Ids].filter((id) => day2Ids.has(id));
    expect(repeatedAcrossDays).toHaveLength(0);

    // 3 dias: Superiores, Inferiores e Misto + Core
    const plan3d = generatePersonalizedPlan(
      {
        goal: 'manutencao',
        level: 'intermediario',
        daysPerWeek: 3,
        equipmentAccess: 'academia_completa',
        sessionMinutes: 60,
        jointProtection: 'nenhuma',
      },
      SEED_EXERCISES,
    );
    expect(plan3d.workouts).toHaveLength(3);
    expect(plan3d.workouts[0].name).toMatch(/Superiores/i);
    expect(plan3d.workouts[1].name).toMatch(/Inferiores/i);
    expect(plan3d.workouts[2].name).toMatch(/Misto/i);
    for (const item of plan3d.workouts[0].items) {
      expect(SEED_EXERCISES_BY_ID[item.exerciseId].category).not.toBe('LEGS');
    }
    for (const item of plan3d.workouts[1].items) {
      expect(SEED_EXERCISES_BY_ID[item.exerciseId].category).toBe('LEGS');
    }

    // 4 dias: Seg Peito+Tríceps, Ter Costas+Bíceps, Qui Pernas, Sex Ombros+Core
    const plan4d = generatePersonalizedPlan(
      {
        goal: 'hipertrofia',
        level: 'intermediario',
        daysPerWeek: 4,
        equipmentAccess: 'academia_completa',
        sessionMinutes: 60,
        jointProtection: 'nenhuma',
      },
      SEED_EXERCISES,
    );
    expect(plan4d.weeklySchedule[0].workoutIndex).toBe(0); // Seg
    expect(plan4d.weeklySchedule[1].workoutIndex).toBe(1); // Ter
    expect(plan4d.weeklySchedule[2].workoutIndex).toBeNull(); // Qua descanso
    expect(plan4d.weeklySchedule[3].workoutIndex).toBe(2); // Qui
    expect(plan4d.weeklySchedule[4].workoutIndex).toBe(3); // Sex

    for (const item of plan4d.workouts[0].items) {
      expect(SEED_EXERCISES_BY_ID[item.exerciseId].category).toBe('PUSH');
    }
    for (const item of plan4d.workouts[1].items) {
      expect(SEED_EXERCISES_BY_ID[item.exerciseId].category).toBe('PULL');
    }
    for (const item of plan4d.workouts[2].items) {
      expect(SEED_EXERCISES_BY_ID[item.exerciseId].category).toBe('LEGS');
    }
    for (const item of plan4d.workouts[3].items) {
      const cat = SEED_EXERCISES_BY_ID[item.exerciseId].category;
      expect(['PUSH', 'CORE']).toContain(cat);
    }

    // 5 dias: Peito/Tríceps, Costas/Bíceps, Pernas, Ombros/Trapézio, Complementar
    const plan5d = generatePersonalizedPlan(
      {
        goal: 'forca',
        level: 'avancado',
        daysPerWeek: 5,
        equipmentAccess: 'pesos_livres',
        sessionMinutes: 75,
        jointProtection: 'nenhuma',
        priorityMuscles: ['peitoral', 'biceps'],
      },
      SEED_EXERCISES,
    );
    expect(plan5d.workouts).toHaveLength(5);
    for (let d = 0; d < 5; d++) {
      expect(plan5d.weeklySchedule[d].workoutIndex).toBe(d);
    }
    for (const wk of plan5d.workouts) {
      for (const item of wk.items) {
        const eq = SEED_EXERCISES_BY_ID[item.exerciseId].equipment;
        expect(['barra', 'halteres', 'peso_corporal']).toContain(eq);
      }
    }
  });

  it('calibra sistema inteligente de cardio, duração (30-90 min), proteção articular e regeneração isolada de dia', () => {
    const planLose = generatePersonalizedPlan(
      {
        goal: 'emagrecimento',
        level: 'intermediario',
        daysPerWeek: 3,
        equipmentAccess: 'academia_completa',
        sessionMinutes: 90,
        jointProtection: 'joelhos',
        cardioMode: 'moderado',
      },
      SEED_EXERCISES,
    );
    for (const wk of planLose.workouts) {
      expect(wk.cardio?.enabled).toBe(true);
      expect(wk.cardio?.durationMinutes).toBeGreaterThanOrEqual(15);
      // Joelhos protegidos evitam corrida/escada no cardio
      expect(['corrida', 'escada']).not.toContain(wk.cardio?.modality);
      expect((wk.estimatedTotalMinutes ?? 0)).toBeGreaterThan(0);
    }

    const planNoCardio = generatePersonalizedPlan(
      {
        goal: 'hipertrofia',
        level: 'avancado',
        daysPerWeek: 4,
        equipmentAccess: 'academia_completa',
        sessionMinutes: 30,
        jointProtection: 'nenhuma',
        cardioMode: 'nenhum',
      },
      SEED_EXERCISES,
    );
    for (const wk of planNoCardio.workouts) {
      expect(wk.cardio?.enabled).toBe(false);
      expect(wk.estimatedCardioMinutes).toBe(0);
      expect(wk.items.length).toBeLessThanOrEqual(5);
    }

    // Regenera somente o Dia 0 sem alterar Dia 1
    const secondDayItemsBefore = planNoCardio.workouts[1].items.map((i) => i.exerciseId);
    const updatedPlan = regenerateSinglePlanDay(planNoCardio, 0, SEED_EXERCISES);
    expect(updatedPlan.workouts[1].items.map((i) => i.exerciseId)).toEqual(secondDayItemsBefore);

    // Alerta de recuperação quando dois dias intensos de mesmo foco ficam seguidos
    const brokenSchedule = updatedPlan.weeklySchedule.map((s) => ({ ...s }));
    brokenSchedule[1] = { ...brokenSchedule[1], workoutIndex: 2, label: updatedPlan.workouts[2].name };
    brokenSchedule[2] = { ...brokenSchedule[2], workoutIndex: 2, label: updatedPlan.workouts[2].name };
    const warnings = analyzeScheduleRecovery(brokenSchedule, updatedPlan.workouts, SEED_EXERCISES_BY_ID);
    expect(warnings.length).toBeGreaterThan(0);
  });
});
