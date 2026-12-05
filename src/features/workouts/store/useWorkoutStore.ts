import { create } from 'zustand';
import { SEED_EXERCISES, SEED_EXERCISES_BY_ID } from '@/data/seedExercises';
import { TEMPLATE_WORKOUTS } from '@/data/seedWorkouts';
import type {
  PlanChangeType,
  PlanHistoryEntry,
  UserAccountSnapshot,
  UserActivityEntry,
} from '@/domain/models/user';
import {
  CompletedWorkoutRecordSchema,
  WorkoutSchema,
  type ActiveWorkoutSession,
  type CardioPrescription,
  type CompletedWorkoutRecord,
  type PerformedExerciseLog,
  type PlanItemProgress,
  type RestTimerState,
  type Workout,
  type WorkoutExerciseItem,
} from '@/domain/models/workout';
import {
  persistActiveSession,
  persistAllWorkouts,
  persistClearPlan,
  persistDeleteWorkout,
  persistExerciseWeight,
  persistFavoriteExercise,
  persistPlan,
  persistWorkout,
  persistWorkoutHistoryRecord,
} from '@/features/auth/services/authService';
import { getUserCacheKey } from '@/features/auth/utils/legacyLocalData';
import {
  analyzeScheduleRecovery,
  estimateStrengthMinutes,
  regenerateSinglePlanDay,
  type GeneratedPlan,
} from '@/features/planner/planGenerator';
import { stripPrototypeKeys } from '@/shared/utils/sanitize';

const STORAGE_KEY_TIMER = 'destravafit.rest_timer.v1';

function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  if (typeof window === 'undefined') return;
  try {
    if (value === null || value === undefined) {
      window.localStorage.removeItem(key);
    } else {
      window.localStorage.setItem(key, JSON.stringify(value));
    }
  } catch {
    // Quota excedida ou modo privado restrito
  }
}

const DEFAULT_TIMER: RestTimerState = {
  durationSeconds: 60,
  endsAt: null,
  pausedRemainingSeconds: null,
  isRunning: false,
  lastFinishedAt: null,
};

function loadTimer(): RestTimerState {
  const parsed = readJson<RestTimerState | null>(STORAGE_KEY_TIMER, null);
  if (!parsed || typeof parsed.durationSeconds !== 'number') return DEFAULT_TIMER;
  return parsed;
}

export function computeRemainingSeconds(timer: RestTimerState, nowMs = Date.now()): number {
  if (timer.isRunning && timer.endsAt !== null) {
    return Math.max(0, Math.ceil((timer.endsAt - nowMs) / 1000));
  }
  if (timer.pausedRemainingSeconds !== null) {
    return Math.max(0, timer.pausedRemainingSeconds);
  }
  return timer.durationSeconds;
}

export interface BackupPayload {
  version: 1;
  exportedAt: string;
  userWorkouts: Workout[];
  savedPlan: GeneratedPlan | null;
  favoriteExerciseIds: string[];
  exerciseWeights: Record<string, string>;
  workoutHistory: CompletedWorkoutRecord[];
}

interface WorkoutStore {
  /** ID do usuário autenticado dono dos dados atualmente carregados em memória */
  currentUserId: string | null;
  userWorkouts: Workout[];
  activeSession: ActiveWorkoutSession | null;
  restTimer: RestTimerState;
  savedPlan: GeneratedPlan | null;
  planHistory: PlanHistoryEntry[];
  favoriteExerciseIds: string[];
  exerciseWeights: Record<string, string>;
  workoutHistory: CompletedWorkoutRecord[];
  activityLog: UserActivityEntry[];

  /** Hidrata a store com os dados reais vindos do banco para esta conta */
  hydrateForUser: (userId: string, snapshot: UserAccountSnapshot) => void;
  /** Limpa integralmente o estado da conta anterior ao encerrar a sessão */
  resetForLogout: () => void;

  getWorkoutById: (id: string) => Workout | undefined;

  createWorkout: (name: string, description?: string, items?: WorkoutExerciseItem[]) => Workout;
  updateWorkout: (id: string, patch: { name?: string; description?: string }) => void;
  deleteWorkout: (id: string) => void;
  cloneTemplate: (templateId: string) => Workout | null;

  applyGeneratedPlan: (plan: GeneratedPlan, replacePreviousPlan?: boolean) => void;
  clearSavedPlan: () => void;
  replacePlanExercise: (workoutId: string, itemId: string, newExerciseId: string) => void;
  regeneratePlanDay: (workoutIndex: number) => void;
  movePlanWeekdaySlot: (fromWeekdayIdx: number, toWeekdayIdx: number) => void;
  updatePlanDayCardio: (workoutId: string, patch: Partial<CardioPrescription>) => void;
  togglePlanItemCompleted: (
    workoutId: string,
    itemId: string,
    defaultSets: number,
    defaultReps: string,
  ) => void;
  togglePlanSetCompleted: (
    workoutId: string,
    itemId: string,
    setIndex: number,
    totalSets: number,
    defaultReps: string,
  ) => void;
  updatePlanItemActualReps: (
    workoutId: string,
    itemId: string,
    actualReps: string,
    defaultSets: number,
  ) => void;
  completePlanDayToHistory: (workoutId: string) => void;

  toggleFavoriteExercise: (exerciseId: string) => void;
  setExerciseWeight: (exerciseId: string, weightLabel: string) => void;

  addExerciseToWorkout: (
    workoutId: string,
    exerciseId: string,
    opts?: Partial<Pick<WorkoutExerciseItem, 'sets' | 'reps' | 'restSeconds' | 'notes'>>,
  ) => void;
  removeExerciseFromWorkout: (workoutId: string, itemId: string) => void;
  moveExerciseInWorkout: (workoutId: string, itemId: string, direction: 'up' | 'down') => void;
  updateExerciseItem: (
    workoutId: string,
    itemId: string,
    patch: Partial<Pick<WorkoutExerciseItem, 'sets' | 'reps' | 'restSeconds' | 'notes'>>,
  ) => void;

  startSession: (workout: Workout) => void;
  toggleCompletedItem: (itemId: string, totalSets?: number) => boolean;
  toggleSetForItem: (itemId: string, setIndex: number, totalSets: number) => boolean;
  substituteSessionExercise: (itemId: string, newExerciseId: string) => void;
  resetSessionChecklist: () => void;
  finishSession: (totalItemsCount?: number) => void;

  startRestTimer: (seconds: number, nowMs?: number) => void;
  pauseRestTimer: (nowMs?: number) => void;
  resumeRestTimer: (nowMs?: number) => void;
  adjustRestTimer: (deltaSeconds: number, nowMs?: number) => void;
  stopRestTimer: () => void;
  markTimerFinished: (finishedAt: number) => void;

  exportBackupJson: () => string;
  importBackupJson: (rawJson: string) => { ok: boolean; message: string };
}

function writeUserCache(state: WorkoutStore): void {
  if (!state.currentUserId) return;
  writeJson(getUserCacheKey(state.currentUserId), {
    cachedAt: new Date().toISOString(),
    userWorkouts: state.userWorkouts,
    savedPlan: state.savedPlan,
    planHistory: state.planHistory,
    activeSession: state.activeSession,
    favoriteExerciseIds: state.favoriteExerciseIds,
    exerciseWeights: state.exerciseWeights,
    workoutHistory: state.workoutHistory,
    activityLog: state.activityLog,
  });
}

function appendPlanHistoryLocal(
  curr: PlanHistoryEntry[],
  planId: string,
  changeType: PlanChangeType,
  summary: string,
): PlanHistoryEntry[] {
  if (changeType === 'progress_only') return curr;
  const entry: PlanHistoryEntry = {
    id: createId('ph'),
    planId,
    changeType,
    summary,
    createdAt: new Date().toISOString(),
  };
  return [entry, ...curr].slice(0, 30);
}

export const useWorkoutStore = create<WorkoutStore>((set, get) => {
  const persistCacheAnd = (syncFn?: (uid: string) => Promise<unknown>) => {
    const state = get();
    writeUserCache(state);
    if (state.currentUserId && syncFn) {
      void syncFn(state.currentUserId).catch(() => {
        // Mantém estado responsivo na UI; nova sincronização ocorrerá na próxima gravação/recarga
      });
    }
  };

  return {
    currentUserId: null,
    userWorkouts: [],
    activeSession: null,
    restTimer: loadTimer(),
    savedPlan: null,
    planHistory: [],
    favoriteExerciseIds: [],
    exerciseWeights: {},
    workoutHistory: [],
    activityLog: [],

    hydrateForUser: (userId, snapshot) => {
      set({
        currentUserId: userId,
        userWorkouts: snapshot.userWorkouts ?? [],
        savedPlan: snapshot.savedPlan ?? null,
        planHistory: snapshot.planHistory ?? [],
        activeSession: snapshot.activeSession ?? null,
        favoriteExerciseIds: snapshot.favoriteExerciseIds ?? [],
        exerciseWeights: snapshot.exerciseWeights ?? {},
        workoutHistory: snapshot.workoutHistory ?? [],
        activityLog: snapshot.activityLog ?? [],
      });
      writeUserCache(get());
    },

    resetForLogout: () => {
      writeJson(STORAGE_KEY_TIMER, DEFAULT_TIMER);
      set({
        currentUserId: null,
        userWorkouts: [],
        activeSession: null,
        restTimer: DEFAULT_TIMER,
        savedPlan: null,
        planHistory: [],
        favoriteExerciseIds: [],
        exerciseWeights: {},
        workoutHistory: [],
        activityLog: [],
      });
    },

    getWorkoutById: (id) => {
      const custom = get().userWorkouts.find((w) => w.id === id);
      if (custom) return custom;
      const planWk = get().savedPlan?.workouts.find((w) => w.id === id);
      if (planWk) return planWk;
      return TEMPLATE_WORKOUTS.find((w) => w.id === id);
    },

    createWorkout: (name, description = '', items = []) => {
      const now = new Date().toISOString();
      const workout: Workout = {
        id: createId('wk'),
        name: name.trim() || 'Meu Treino',
        description: description.trim(),
        isTemplate: false,
        targetLevel: 'iniciante',
        items,
        createdAt: now,
        updatedAt: now,
      };

      const next = [workout, ...get().userWorkouts];
      set({ userWorkouts: next });
      persistCacheAnd((uid) => persistWorkout(uid, workout));
      return workout;
    },

    updateWorkout: (id, patch) => {
      let updatedTarget: Workout | null = null;
      const next = get().userWorkouts.map((w) => {
        if (w.id !== id) return w;
        const updated: Workout = {
          ...w,
          name: patch.name !== undefined ? patch.name.trim() || w.name : w.name,
          description:
            patch.description !== undefined ? patch.description.trim() : w.description,
          updatedAt: new Date().toISOString(),
        };
        updatedTarget = updated;
        return updated;
      });
      set({ userWorkouts: next });
      if (updatedTarget) {
        const toSync = updatedTarget;
        persistCacheAnd((uid) => persistWorkout(uid, toSync));
      }
    },

    deleteWorkout: (id) => {
      const next = get().userWorkouts.filter((w) => w.id !== id);
      const active = get().activeSession;
      if (active?.workoutId === id) {
        set({ userWorkouts: next, activeSession: null });
        persistCacheAnd(async (uid) => {
          await persistDeleteWorkout(uid, id);
          await persistActiveSession(null);
        });
      } else {
        set({ userWorkouts: next });
        persistCacheAnd((uid) => persistDeleteWorkout(uid, id));
      }
    },

    cloneTemplate: (templateId) => {
      const tpl = TEMPLATE_WORKOUTS.find((t) => t.id === templateId);
      if (!tpl) return null;
      const clonedItems: WorkoutExerciseItem[] = tpl.items.map((item) => ({
        ...item,
        id: createId('item'),
      }));
      return get().createWorkout(`${tpl.name} (Minha cópia)`, tpl.description, clonedItems);
    },

    applyGeneratedPlan: (plan, replacePreviousPlan = true) => {
      const stampedWorkouts: Workout[] = plan.workouts.map((wk) => ({
        ...wk,
        isTemplate: false,
        fromPlanId: plan.id,
      }));

      const existingWithoutOldPlan = replacePreviousPlan
        ? get().userWorkouts.filter((w) => !w.fromPlanId)
        : get().userWorkouts;

      const nextWorkouts = [...stampedWorkouts, ...existingWithoutOldPlan];
      const stampedPlan: GeneratedPlan = { ...plan, workouts: stampedWorkouts };
      const summary = `${stampedPlan.title} (${stampedPlan.profile.daysPerWeek}x/semana)`;
      const nextPlanHistory = appendPlanHistoryLocal(
        get().planHistory,
        stampedPlan.id,
        'created',
        summary,
      );

      set({
        userWorkouts: nextWorkouts,
        savedPlan: stampedPlan,
        planHistory: nextPlanHistory,
      });

      persistCacheAnd(async (uid) => {
        await persistAllWorkouts(uid, nextWorkouts);
        await persistPlan(uid, stampedPlan, 'created', summary);
      });
    },

    clearSavedPlan: () => {
      const prev = get().savedPlan;
      const nextPlanHistory = prev
        ? appendPlanHistoryLocal(
            get().planHistory,
            prev.id,
            'cleared',
            'Plano personalizado removido',
          )
        : get().planHistory;
      set({ savedPlan: null, planHistory: nextPlanHistory });
      persistCacheAnd((uid) => persistClearPlan(uid));
    },

    replacePlanExercise: (workoutId, itemId, newExerciseId) => {
      let changedWk: Workout | null = null;
      const syncPatch = (wk: Workout): Workout => {
        if (wk.id !== workoutId) return wk;
        const items = wk.items.map((item) =>
          item.id === itemId ? { ...item, exerciseId: newExerciseId } : item,
        );
        const strength = estimateStrengthMinutes(items);
        const cardio =
          wk.estimatedCardioMinutes ?? (wk.cardio?.enabled ? wk.cardio.durationMinutes : 0);
        const updated: Workout = {
          ...wk,
          items,
          estimatedStrengthMinutes: strength,
          estimatedTotalMinutes: strength + cardio,
          updatedAt: new Date().toISOString(),
        };
        changedWk = updated;
        return updated;
      };

      const nextWorkouts = get().userWorkouts.map(syncPatch);
      const currPlan = get().savedPlan;
      if (currPlan) {
        const nextPlanWorkouts = currPlan.workouts.map(syncPatch);
        const nextPlan: GeneratedPlan = {
          ...currPlan,
          workouts: nextPlanWorkouts,
          recoveryWarnings: analyzeScheduleRecovery(
            currPlan.weeklySchedule,
            nextPlanWorkouts,
            SEED_EXERCISES_BY_ID,
          ),
        };
        const newExName = SEED_EXERCISES_BY_ID[newExerciseId]?.name ?? 'exercício';
        const summary = `Exercício substituído por ${newExName}`;
        const nextPlanHistory = appendPlanHistoryLocal(
          get().planHistory,
          nextPlan.id,
          'exercise_replaced',
          summary,
        );
        set({
          userWorkouts: nextWorkouts,
          savedPlan: nextPlan,
          planHistory: nextPlanHistory,
        });
        persistCacheAnd(async (uid) => {
          if (changedWk) await persistWorkout(uid, changedWk);
          await persistPlan(uid, nextPlan, 'exercise_replaced', summary);
        });
        return;
      }

      set({ userWorkouts: nextWorkouts });
      if (changedWk) {
        const toSync = changedWk;
        persistCacheAnd((uid) => persistWorkout(uid, toSync));
      }
    },

    regeneratePlanDay: (workoutIndex) => {
      const currPlan = get().savedPlan;
      if (!currPlan) return;
      const regeneratedPlan = regenerateSinglePlanDay(currPlan, workoutIndex, SEED_EXERCISES);
      const updatedWk = regeneratedPlan.workouts[workoutIndex];
      if (!updatedWk) return;

      const nextProgress = { ...(currPlan.planProgress ?? {}) };
      delete nextProgress[updatedWk.id];

      const finalPlan: GeneratedPlan = {
        ...regeneratedPlan,
        planProgress: nextProgress,
        recoveryWarnings: analyzeScheduleRecovery(
          regeneratedPlan.weeklySchedule,
          regeneratedPlan.workouts,
          SEED_EXERCISES_BY_ID,
        ),
      };

      const nextUserWorkouts = get().userWorkouts.map((wk) =>
        wk.id === updatedWk.id ? updatedWk : wk,
      );
      const summary = `Dia regenerado: ${updatedWk.name}`;
      const nextPlanHistory = appendPlanHistoryLocal(
        get().planHistory,
        finalPlan.id,
        'day_regenerated',
        summary,
      );

      set({
        savedPlan: finalPlan,
        userWorkouts: nextUserWorkouts,
        planHistory: nextPlanHistory,
      });

      persistCacheAnd(async (uid) => {
        await persistWorkout(uid, updatedWk);
        await persistPlan(uid, finalPlan, 'day_regenerated', summary);
      });
    },

    movePlanWeekdaySlot: (fromWeekdayIdx, toWeekdayIdx) => {
      const currPlan = get().savedPlan;
      if (!currPlan || fromWeekdayIdx === toWeekdayIdx) return;
      if (
        fromWeekdayIdx < 0 ||
        toWeekdayIdx < 0 ||
        fromWeekdayIdx >= currPlan.weeklySchedule.length ||
        toWeekdayIdx >= currPlan.weeklySchedule.length
      ) {
        return;
      }

      const nextSchedule = currPlan.weeklySchedule.map((slot) => ({ ...slot }));
      const fromSlot = nextSchedule[fromWeekdayIdx];
      const toSlot = nextSchedule[toWeekdayIdx];

      const tempWkIdx = fromSlot.workoutIndex;
      const tempLabel = fromSlot.label;

      fromSlot.workoutIndex = toSlot.workoutIndex;
      fromSlot.label =
        toSlot.workoutIndex !== null
          ? toSlot.label
          : fromWeekdayIdx === 6
            ? 'Descanso'
            : 'Descanso ativo';

      toSlot.workoutIndex = tempWkIdx;
      toSlot.label =
        tempWkIdx !== null
          ? tempLabel
          : toWeekdayIdx === 6
            ? 'Descanso'
            : 'Descanso ativo';

      const nextPlan: GeneratedPlan = {
        ...currPlan,
        weeklySchedule: nextSchedule,
        recoveryWarnings: analyzeScheduleRecovery(
          nextSchedule,
          currPlan.workouts,
          SEED_EXERCISES_BY_ID,
        ),
      };

      const summary = `Agenda reorganizada (${fromSlot.fullDayLabel ?? fromSlot.dayLabel} ↔ ${toSlot.fullDayLabel ?? toSlot.dayLabel})`;
      const nextPlanHistory = appendPlanHistoryLocal(
        get().planHistory,
        nextPlan.id,
        'schedule_reordered',
        summary,
      );

      set({ savedPlan: nextPlan, planHistory: nextPlanHistory });
      persistCacheAnd((uid) => persistPlan(uid, nextPlan, 'schedule_reordered', summary));
    },

    updatePlanDayCardio: (workoutId, patch) => {
      const currPlan = get().savedPlan;
      if (!currPlan) return;

      let updatedWk: Workout | null = null;
      const patchWorkout = (wk: Workout): Workout => {
        if (wk.id !== workoutId) return wk;
        const baseCardio: CardioPrescription = wk.cardio ?? {
          enabled: true,
          modality: 'caminhada',
          intensity: 'moderada',
          durationMinutes: 15,
          timing: 'apos_musculacao',
          rationale: 'Cardio ajustado manualmente pelo usuário.',
        };
        const nextCardio: CardioPrescription = { ...baseCardio, ...patch };
        const cardioMins = nextCardio.enabled ? nextCardio.durationMinutes : 0;
        const strengthMins = wk.estimatedStrengthMinutes ?? estimateStrengthMinutes(wk.items);
        const updated: Workout = {
          ...wk,
          cardio: nextCardio,
          estimatedCardioMinutes: cardioMins,
          estimatedStrengthMinutes: strengthMins,
          estimatedTotalMinutes: strengthMins + cardioMins,
          updatedAt: new Date().toISOString(),
        };
        updatedWk = updated;
        return updated;
      };

      const nextPlanWorkouts = currPlan.workouts.map(patchWorkout);
      const nextPlan: GeneratedPlan = { ...currPlan, workouts: nextPlanWorkouts };
      const nextUserWorkouts = get().userWorkouts.map(patchWorkout);
      const summary = `Cardio atualizado em ${(updatedWk as Workout | null)?.name ?? 'dia do plano'}`;
      const nextPlanHistory = appendPlanHistoryLocal(
        get().planHistory,
        nextPlan.id,
        'cardio_updated',
        summary,
      );

      set({
        savedPlan: nextPlan,
        userWorkouts: nextUserWorkouts,
        planHistory: nextPlanHistory,
      });

      persistCacheAnd(async (uid) => {
        if (updatedWk) await persistWorkout(uid, updatedWk);
        await persistPlan(uid, nextPlan, 'cardio_updated', summary);
      });
    },

    togglePlanItemCompleted: (workoutId, itemId, defaultSets, defaultReps) => {
      const currPlan = get().savedPlan;
      if (!currPlan) return;

      const wkProg = { ...(currPlan.planProgress?.[workoutId] ?? {}) };
      const existing: PlanItemProgress = wkProg[itemId] ?? {
        completed: false,
        completedSets: 0,
        actualReps: defaultReps,
      };

      const nextDone = !existing.completed;
      wkProg[itemId] = {
        ...existing,
        completed: nextDone,
        completedSets: nextDone ? defaultSets : 0,
      };

      const nextPlan: GeneratedPlan = {
        ...currPlan,
        planProgress: {
          ...(currPlan.planProgress ?? {}),
          [workoutId]: wkProg,
        },
      };
      set({ savedPlan: nextPlan });
      persistCacheAnd((uid) => persistPlan(uid, nextPlan, 'progress_only'));
    },

    togglePlanSetCompleted: (workoutId, itemId, setIndex, totalSets, defaultReps) => {
      const currPlan = get().savedPlan;
      if (!currPlan) return;

      const wkProg = { ...(currPlan.planProgress?.[workoutId] ?? {}) };
      const existing: PlanItemProgress = wkProg[itemId] ?? {
        completed: false,
        completedSets: 0,
        actualReps: defaultReps,
      };

      const nextCount = setIndex + 1 === existing.completedSets ? setIndex : setIndex + 1;
      wkProg[itemId] = {
        ...existing,
        completedSets: nextCount,
        completed: nextCount >= totalSets,
      };

      const nextPlan: GeneratedPlan = {
        ...currPlan,
        planProgress: {
          ...(currPlan.planProgress ?? {}),
          [workoutId]: wkProg,
        },
      };
      set({ savedPlan: nextPlan });
      persistCacheAnd((uid) => persistPlan(uid, nextPlan, 'progress_only'));
    },

    updatePlanItemActualReps: (workoutId, itemId, actualReps, defaultSets) => {
      const currPlan = get().savedPlan;
      if (!currPlan) return;

      const wkProg = { ...(currPlan.planProgress?.[workoutId] ?? {}) };
      const existing: PlanItemProgress = wkProg[itemId] ?? {
        completed: false,
        completedSets: defaultSets,
        actualReps,
      };

      wkProg[itemId] = {
        ...existing,
        actualReps: actualReps.slice(0, 24),
      };

      const nextPlan: GeneratedPlan = {
        ...currPlan,
        planProgress: {
          ...(currPlan.planProgress ?? {}),
          [workoutId]: wkProg,
        },
      };
      set({ savedPlan: nextPlan });
      persistCacheAnd((uid) => persistPlan(uid, nextPlan, 'progress_only'));
    },

    completePlanDayToHistory: (workoutId) => {
      const currPlan = get().savedPlan;
      if (!currPlan) return;
      const wk = currPlan.workouts.find((w) => w.id === workoutId);
      if (!wk) return;

      const wkProg = currPlan.planProgress?.[workoutId] ?? {};
      const weights = get().exerciseWeights;
      const doneCount = wk.items.filter((i) => wkProg[i.id]?.completed).length;

      const exercisesPerformed: PerformedExerciseLog[] = wk.items.map((item) => {
        const prog = wkProg[item.id];
        return {
          exerciseId: item.exerciseId,
          exerciseName: SEED_EXERCISES_BY_ID[item.exerciseId]?.name ?? item.exerciseId,
          targetSets: item.sets,
          completedSets: prog ? prog.completedSets : item.sets,
          actualReps: prog?.actualReps || item.reps,
          weightUsed: weights[item.exerciseId] || undefined,
        };
      });

      const record: CompletedWorkoutRecord = {
        id: createId('hist'),
        workoutId: wk.id,
        workoutName: wk.name,
        completedAt: new Date().toISOString(),
        durationMinutes: wk.estimatedTotalMinutes ?? currPlan.estimatedMinutesPerSession ?? 40,
        completedCount: doneCount > 0 ? doneCount : wk.items.length,
        totalCount: wk.items.length,
        exercisesPerformed,
      };

      const nextHistory = [record, ...get().workoutHistory].slice(0, 60);
      const nextPlanProgress = { ...(currPlan.planProgress ?? {}) };
      delete nextPlanProgress[workoutId];

      const nextPlan: GeneratedPlan = {
        ...currPlan,
        planProgress: nextPlanProgress,
      };

      set({ workoutHistory: nextHistory, savedPlan: nextPlan });
      persistCacheAnd(async (uid) => {
        await persistWorkoutHistoryRecord(uid, record);
        await persistPlan(uid, nextPlan, 'progress_only');
      });
    },

    toggleFavoriteExercise: (exerciseId) => {
      const curr = get().favoriteExerciseIds;
      const exists = curr.includes(exerciseId);
      const next = exists ? curr.filter((id) => id !== exerciseId) : [...curr, exerciseId];
      set({ favoriteExerciseIds: next });
      persistCacheAnd((uid) => persistFavoriteExercise(uid, exerciseId, !exists));
    },

    setExerciseWeight: (exerciseId, weightLabel) => {
      const next = { ...get().exerciseWeights };
      const clean = weightLabel.trim().slice(0, 24);
      if (!clean) {
        delete next[exerciseId];
      } else {
        next[exerciseId] = clean;
      }
      set({ exerciseWeights: next });
      persistCacheAnd((uid) => persistExerciseWeight(uid, exerciseId, clean));
    },

    addExerciseToWorkout: (workoutId, exerciseId, opts = {}) => {
      const newItem: WorkoutExerciseItem = {
        id: createId('item'),
        exerciseId,
        sets: opts.sets ?? 3,
        reps: opts.reps ?? '12',
        restSeconds: opts.restSeconds ?? 60,
        notes: opts.notes ?? '',
      };

      let updatedWk: Workout | null = null;
      const addPatch = (w: Workout): Workout => {
        if (w.id !== workoutId) return w;
        const items = [...w.items, newItem];
        const strength = estimateStrengthMinutes(items);
        const cardio = w.estimatedCardioMinutes ?? 0;
        const updated: Workout = {
          ...w,
          items,
          estimatedStrengthMinutes: strength,
          estimatedTotalMinutes: strength + cardio,
          updatedAt: new Date().toISOString(),
        };
        updatedWk = updated;
        return updated;
      };

      const next = get().userWorkouts.map(addPatch);
      const currPlan = get().savedPlan;
      if (currPlan && currPlan.workouts.some((w) => w.id === workoutId)) {
        const nextPlan: GeneratedPlan = {
          ...currPlan,
          workouts: currPlan.workouts.map(addPatch),
        };
        set({ userWorkouts: next, savedPlan: nextPlan });
        persistCacheAnd(async (uid) => {
          if (updatedWk) await persistWorkout(uid, updatedWk);
          await persistPlan(uid, nextPlan, 'exercise_replaced', 'Exercício adicionado ao plano');
        });
      } else {
        set({ userWorkouts: next });
        if (updatedWk) {
          const toSync = updatedWk;
          persistCacheAnd((uid) => persistWorkout(uid, toSync));
        }
      }
    },

    removeExerciseFromWorkout: (workoutId, itemId) => {
      let updatedWk: Workout | null = null;
      const rmPatch = (w: Workout): Workout => {
        if (w.id !== workoutId) return w;
        const items = w.items.filter((i) => i.id !== itemId);
        const strength = estimateStrengthMinutes(items);
        const cardio = w.estimatedCardioMinutes ?? 0;
        const updated: Workout = {
          ...w,
          items,
          estimatedStrengthMinutes: strength,
          estimatedTotalMinutes: strength + cardio,
          updatedAt: new Date().toISOString(),
        };
        updatedWk = updated;
        return updated;
      };

      const next = get().userWorkouts.map(rmPatch);
      const currPlan = get().savedPlan;
      if (currPlan && currPlan.workouts.some((w) => w.id === workoutId)) {
        const nextPlan: GeneratedPlan = {
          ...currPlan,
          workouts: currPlan.workouts.map(rmPatch),
        };
        set({ userWorkouts: next, savedPlan: nextPlan });
        persistCacheAnd(async (uid) => {
          if (updatedWk) await persistWorkout(uid, updatedWk);
          await persistPlan(uid, nextPlan, 'exercise_replaced', 'Exercício removido do plano');
        });
      } else {
        set({ userWorkouts: next });
        if (updatedWk) {
          const toSync = updatedWk;
          persistCacheAnd((uid) => persistWorkout(uid, toSync));
        }
      }
    },

    moveExerciseInWorkout: (workoutId, itemId, direction) => {
      let updatedWk: Workout | null = null;
      const mvPatch = (w: Workout): Workout => {
        if (w.id !== workoutId) return w;
        const idx = w.items.findIndex((i) => i.id === itemId);
        if (idx === -1) return w;
        const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
        if (targetIdx < 0 || targetIdx >= w.items.length) return w;

        const copy = [...w.items];
        const [moved] = copy.splice(idx, 1);
        copy.splice(targetIdx, 0, moved);

        const updated: Workout = {
          ...w,
          items: copy,
          updatedAt: new Date().toISOString(),
        };
        updatedWk = updated;
        return updated;
      };

      const next = get().userWorkouts.map(mvPatch);
      const currPlan = get().savedPlan;
      if (currPlan && currPlan.workouts.some((w) => w.id === workoutId)) {
        const nextPlan: GeneratedPlan = {
          ...currPlan,
          workouts: currPlan.workouts.map(mvPatch),
        };
        set({ userWorkouts: next, savedPlan: nextPlan });
        persistCacheAnd(async (uid) => {
          if (updatedWk) await persistWorkout(uid, updatedWk);
          await persistPlan(uid, nextPlan, 'progress_only');
        });
      } else {
        set({ userWorkouts: next });
        if (updatedWk) {
          const toSync = updatedWk;
          persistCacheAnd((uid) => persistWorkout(uid, toSync));
        }
      }
    },

    updateExerciseItem: (workoutId, itemId, patch) => {
      let updatedWk: Workout | null = null;
      const updPatch = (w: Workout): Workout => {
        if (w.id !== workoutId) return w;
        const items = w.items.map((item) => (item.id === itemId ? { ...item, ...patch } : item));
        const strength = estimateStrengthMinutes(items);
        const cardio = w.estimatedCardioMinutes ?? 0;
        const updated: Workout = {
          ...w,
          items,
          estimatedStrengthMinutes: strength,
          estimatedTotalMinutes: strength + cardio,
          updatedAt: new Date().toISOString(),
        };
        updatedWk = updated;
        return updated;
      };

      const next = get().userWorkouts.map(updPatch);
      const currPlan = get().savedPlan;
      if (currPlan && currPlan.workouts.some((w) => w.id === workoutId)) {
        const nextPlan: GeneratedPlan = {
          ...currPlan,
          workouts: currPlan.workouts.map(updPatch),
        };
        set({ userWorkouts: next, savedPlan: nextPlan });
        persistCacheAnd(async (uid) => {
          if (updatedWk) await persistWorkout(uid, updatedWk);
          await persistPlan(uid, nextPlan, 'progress_only');
        });
      } else {
        set({ userWorkouts: next });
        if (updatedWk) {
          const toSync = updatedWk;
          persistCacheAnd((uid) => persistWorkout(uid, toSync));
        }
      }
    },

    startSession: (workout) => {
      const current = get().activeSession;
      if (current && current.workoutId === workout.id) {
        return;
      }
      const nextSession: ActiveWorkoutSession = {
        workoutId: workout.id,
        workoutName: workout.name,
        startedAt: Date.now(),
        completedItemIds: [],
        completedSetsByItem: {},
        substitutedExercises: {},
      };
      set({ activeSession: nextSession });
      persistCacheAnd(() => persistActiveSession(nextSession));
    },

    toggleCompletedItem: (itemId, totalSets) => {
      const current = get().activeSession;
      if (!current) return false;

      const alreadyDone = current.completedItemIds.includes(itemId);
      const completedItemIds = alreadyDone
        ? current.completedItemIds.filter((id) => id !== itemId)
        : [...current.completedItemIds, itemId];

      const completedSetsByItem = { ...current.completedSetsByItem };
      if (alreadyDone) {
        completedSetsByItem[itemId] = 0;
      } else if (totalSets) {
        completedSetsByItem[itemId] = totalSets;
      }

      const nextSession: ActiveWorkoutSession = {
        ...current,
        completedItemIds,
        completedSetsByItem,
      };
      set({ activeSession: nextSession });
      persistCacheAnd(() => persistActiveSession(nextSession));
      return !alreadyDone;
    },

    toggleSetForItem: (itemId, setIndex, totalSets) => {
      const current = get().activeSession;
      if (!current) return false;

      const prevCount = current.completedSetsByItem[itemId] ?? 0;
      const nextCount = setIndex + 1 === prevCount ? setIndex : setIndex + 1;
      const completedSetsByItem = {
        ...current.completedSetsByItem,
        [itemId]: nextCount,
      };

      const isNowComplete = nextCount >= totalSets;
      const completedItemIds = isNowComplete
        ? Array.from(new Set([...current.completedItemIds, itemId]))
        : current.completedItemIds.filter((id) => id !== itemId);

      const nextSession: ActiveWorkoutSession = {
        ...current,
        completedSetsByItem,
        completedItemIds,
      };
      set({ activeSession: nextSession });
      persistCacheAnd(() => persistActiveSession(nextSession));
      return nextCount > prevCount;
    },

    substituteSessionExercise: (itemId, newExerciseId) => {
      const current = get().activeSession;
      if (!current) return;
      const nextSession: ActiveWorkoutSession = {
        ...current,
        substitutedExercises: {
          ...current.substitutedExercises,
          [itemId]: newExerciseId,
        },
      };
      set({ activeSession: nextSession });
      persistCacheAnd(() => persistActiveSession(nextSession));
    },

    resetSessionChecklist: () => {
      const current = get().activeSession;
      if (!current) return;
      const nextSession: ActiveWorkoutSession = {
        ...current,
        startedAt: Date.now(),
        completedItemIds: [],
        completedSetsByItem: {},
      };
      set({ activeSession: nextSession });
      persistCacheAnd(() => persistActiveSession(nextSession));
    },

    finishSession: (totalItemsCount) => {
      const current = get().activeSession;
      let nextHistory = get().workoutHistory;
      let newRecord: CompletedWorkoutRecord | null = null;

      if (current && current.completedItemIds.length > 0) {
        const durationMinutes = Math.max(
          1,
          Math.round((Date.now() - current.startedAt) / 60_000),
        );
        const workout = get().getWorkoutById(current.workoutId);
        const weights = get().exerciseWeights;
        const exercisesPerformed: PerformedExerciseLog[] = (workout?.items ?? []).map((item) => {
          const effectiveExId = current.substitutedExercises[item.id] ?? item.exerciseId;
          return {
            exerciseId: effectiveExId,
            exerciseName: SEED_EXERCISES_BY_ID[effectiveExId]?.name ?? effectiveExId,
            targetSets: item.sets,
            completedSets:
              current.completedSetsByItem[item.id] ??
              (current.completedItemIds.includes(item.id) ? item.sets : 0),
            actualReps: item.reps,
            weightUsed: weights[effectiveExId] || undefined,
          };
        });

        newRecord = {
          id: createId('hist'),
          workoutId: current.workoutId,
          workoutName: current.workoutName,
          completedAt: new Date().toISOString(),
          durationMinutes,
          completedCount: current.completedItemIds.length,
          totalCount: totalItemsCount ?? current.completedItemIds.length,
          exercisesPerformed,
        };
        nextHistory = [newRecord, ...nextHistory].slice(0, 60);
      }

      writeJson(STORAGE_KEY_TIMER, DEFAULT_TIMER);
      set({
        activeSession: null,
        restTimer: DEFAULT_TIMER,
        workoutHistory: nextHistory,
      });
      const recToSync = newRecord;
      persistCacheAnd(async (uid) => {
        if (recToSync) await persistWorkoutHistoryRecord(uid, recToSync);
        await persistActiveSession(null);
      });
    },

    startRestTimer: (seconds, nowMs = Date.now()) => {
      const safeSec = Math.max(5, Math.min(600, Math.round(seconds)));
      const next: RestTimerState = {
        durationSeconds: safeSec,
        endsAt: nowMs + safeSec * 1000,
        pausedRemainingSeconds: null,
        isRunning: true,
        lastFinishedAt: null,
      };
      writeJson(STORAGE_KEY_TIMER, next);
      set({ restTimer: next });
    },

    pauseRestTimer: (nowMs = Date.now()) => {
      const timer = get().restTimer;
      if (!timer.isRunning) return;
      const remaining = computeRemainingSeconds(timer, nowMs);
      const next: RestTimerState = {
        ...timer,
        endsAt: null,
        pausedRemainingSeconds: remaining,
        isRunning: false,
      };
      writeJson(STORAGE_KEY_TIMER, next);
      set({ restTimer: next });
    },

    resumeRestTimer: (nowMs = Date.now()) => {
      const timer = get().restTimer;
      if (timer.isRunning) return;
      const remaining = timer.pausedRemainingSeconds ?? timer.durationSeconds;
      if (remaining <= 0) {
        get().startRestTimer(timer.durationSeconds, nowMs);
        return;
      }
      const next: RestTimerState = {
        ...timer,
        endsAt: nowMs + remaining * 1000,
        pausedRemainingSeconds: null,
        isRunning: true,
        lastFinishedAt: null,
      };
      writeJson(STORAGE_KEY_TIMER, next);
      set({ restTimer: next });
    },

    adjustRestTimer: (deltaSeconds, nowMs = Date.now()) => {
      const timer = get().restTimer;
      const currentRem = computeRemainingSeconds(timer, nowMs);
      const nextRem = Math.max(5, Math.min(600, currentRem + deltaSeconds));

      if (timer.isRunning) {
        const next: RestTimerState = {
          ...timer,
          durationSeconds: Math.max(timer.durationSeconds, nextRem),
          endsAt: nowMs + nextRem * 1000,
          lastFinishedAt: null,
        };
        writeJson(STORAGE_KEY_TIMER, next);
        set({ restTimer: next });
        return;
      }

      const next: RestTimerState = {
        ...timer,
        durationSeconds: nextRem,
        pausedRemainingSeconds: timer.pausedRemainingSeconds !== null ? nextRem : null,
        endsAt: null,
      };
      writeJson(STORAGE_KEY_TIMER, next);
      set({ restTimer: next });
    },

    stopRestTimer: () => {
      const next: RestTimerState = {
        ...DEFAULT_TIMER,
        durationSeconds: get().restTimer.durationSeconds,
      };
      writeJson(STORAGE_KEY_TIMER, next);
      set({ restTimer: next });
    },

    markTimerFinished: (finishedAt) => {
      const timer = get().restTimer;
      if (timer.lastFinishedAt === finishedAt) return;
      const next: RestTimerState = {
        ...timer,
        isRunning: false,
        endsAt: null,
        pausedRemainingSeconds: 0,
        lastFinishedAt: finishedAt,
      };
      writeJson(STORAGE_KEY_TIMER, next);
      set({ restTimer: next });
    },

    exportBackupJson: () => {
      const state = get();
      const payload: BackupPayload = {
        version: 1,
        exportedAt: new Date().toISOString(),
        userWorkouts: state.userWorkouts,
        savedPlan: state.savedPlan,
        favoriteExerciseIds: state.favoriteExerciseIds,
        exerciseWeights: state.exerciseWeights,
        workoutHistory: state.workoutHistory,
      };
      return JSON.stringify(payload, null, 2);
    },

    importBackupJson: (rawJson) => {
      try {
        if (typeof rawJson !== 'string' || rawJson.length > 2_000_000) {
          return { ok: false, message: 'Arquivo de backup excede o limite seguro (2 MB).' };
        }
        const parsedRaw = JSON.parse(rawJson);
        if (!parsedRaw || typeof parsedRaw !== 'object' || Array.isArray(parsedRaw)) {
          return { ok: false, message: 'Arquivo JSON inválido.' };
        }
        const parsed = stripPrototypeKeys(parsedRaw) as Partial<BackupPayload>;

        const validWorkouts: Workout[] = Array.isArray(parsed.userWorkouts)
          ? parsed.userWorkouts
              .slice(0, 60)
              .map((w) => WorkoutSchema.safeParse(w))
              .filter((r) => r.success)
              .map((r) => ({ ...r.data, id: createId('wk'), isTemplate: false }))
          : get().userWorkouts;

        const validFavorites = Array.isArray(parsed.favoriteExerciseIds)
          ? Array.from(
              new Set(
                parsed.favoriteExerciseIds
                  .filter(
                    (id): id is string =>
                      typeof id === 'string' && id.trim().length > 0 && id.length <= 120,
                  )
                  .slice(0, 200),
              ),
            )
          : get().favoriteExerciseIds;

        let validWeights: Record<string, string> = get().exerciseWeights;
        if (
          parsed.exerciseWeights &&
          typeof parsed.exerciseWeights === 'object' &&
          !Array.isArray(parsed.exerciseWeights)
        ) {
          const safeWeights: Record<string, string> = {};
          for (const [k, v] of Object.entries(parsed.exerciseWeights).slice(0, 200)) {
            if (
              k.length > 0 &&
              k.length <= 80 &&
              typeof v === 'string' &&
              v.trim().length > 0
            ) {
              safeWeights[k] = v.trim().slice(0, 24);
            }
          }
          validWeights = safeWeights;
        }

        const validHistory: CompletedWorkoutRecord[] = Array.isArray(parsed.workoutHistory)
          ? parsed.workoutHistory
              .slice(0, 200)
              .map((h) => CompletedWorkoutRecordSchema.safeParse(h))
              .filter((r) => r.success)
              .map((r) => ({ ...r.data, id: createId('hist') }))
          : get().workoutHistory;

        const rawPlan = parsed.savedPlan;
        const validPlan =
          rawPlan &&
          typeof rawPlan === 'object' &&
          typeof rawPlan.id === 'string' &&
          typeof rawPlan.title === 'string' &&
          Array.isArray(rawPlan.workouts) &&
          Array.isArray(rawPlan.weeklySchedule)
            ? rawPlan
            : get().savedPlan;

        set({
          userWorkouts: validWorkouts,
          favoriteExerciseIds: validFavorites,
          exerciseWeights: validWeights,
          workoutHistory: validHistory,
          savedPlan: validPlan,
        });

        persistCacheAnd(async (uid) => {
          await persistAllWorkouts(uid, validWorkouts);
          if (validPlan) {
            await persistPlan(uid, validPlan, 'imported', 'Plano restaurado de backup JSON');
          }
          for (const exId of validFavorites) {
            await persistFavoriteExercise(uid, exId, true);
          }
          for (const [exId, weight] of Object.entries(validWeights)) {
            await persistExerciseWeight(uid, exId, weight);
          }
          for (const rec of validHistory) {
            await persistWorkoutHistoryRecord(uid, rec);
          }
        });

        return {
          ok: true,
          message: `Backup restaurado na sua conta: ${validWorkouts.length} ficha(s) e ${validHistory.length} treino(s) no histórico.`,
        };
      } catch {
        return { ok: false, message: 'Não foi possível ler o arquivo de backup.' };
      }
    },
  };
});
