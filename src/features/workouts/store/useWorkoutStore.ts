import { create } from 'zustand';
import { SEED_EXERCISES, SEED_EXERCISES_BY_ID } from '@/data/seedExercises';
import { TEMPLATE_WORKOUTS } from '@/data/seedWorkouts';
import {
  WorkoutSchema,
  type ActiveWorkoutSession,
  type CardioPrescription,
  type CompletedWorkoutRecord,
  type PlanItemProgress,
  type RestTimerState,
  type Workout,
  type WorkoutExerciseItem,
} from '@/domain/models/workout';
import {
  loadLocalUserWorkouts,
  saveLocalUserWorkouts,
  syncWorkoutToCloud,
} from '@/domain/repositories/workoutRepo';
import {
  analyzeScheduleRecovery,
  estimateStrengthMinutes,
  regenerateSinglePlanDay,
  type GeneratedPlan,
} from '@/features/planner/planGenerator';

const STORAGE_KEY_SESSION = 'destravafit.active_session.v1';
const STORAGE_KEY_TIMER = 'destravafit.rest_timer.v1';
const STORAGE_KEY_PLAN = 'destravafit.saved_plan.v1';
const STORAGE_KEY_FAVORITES = 'destravafit.favorites.v1';
const STORAGE_KEY_WEIGHTS = 'destravafit.exercise_weights.v1';
const STORAGE_KEY_HISTORY = 'destravafit.workout_history.v1';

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

function loadSession(): ActiveWorkoutSession | null {
  const parsed = readJson<Partial<ActiveWorkoutSession> | null>(STORAGE_KEY_SESSION, null);
  if (parsed && typeof parsed.workoutId === 'string' && Array.isArray(parsed.completedItemIds)) {
    return {
      workoutId: parsed.workoutId,
      workoutName: parsed.workoutName ?? 'Treino',
      startedAt: typeof parsed.startedAt === 'number' ? parsed.startedAt : Date.now(),
      completedItemIds: parsed.completedItemIds,
      completedSetsByItem: parsed.completedSetsByItem ?? {},
      substitutedExercises: parsed.substitutedExercises ?? {},
    };
  }
  return null;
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
  userWorkouts: Workout[];
  activeSession: ActiveWorkoutSession | null;
  restTimer: RestTimerState;
  savedPlan: GeneratedPlan | null;
  favoriteExerciseIds: string[];
  exerciseWeights: Record<string, string>;
  workoutHistory: CompletedWorkoutRecord[];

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

export const useWorkoutStore = create<WorkoutStore>((set, get) => ({
  userWorkouts: loadLocalUserWorkouts(),
  activeSession: loadSession(),
  restTimer: loadTimer(),
  savedPlan: readJson<GeneratedPlan | null>(STORAGE_KEY_PLAN, null),
  favoriteExerciseIds: readJson<string[]>(STORAGE_KEY_FAVORITES, []),
  exerciseWeights: readJson<Record<string, string>>(STORAGE_KEY_WEIGHTS, {}),
  workoutHistory: readJson<CompletedWorkoutRecord[]>(STORAGE_KEY_HISTORY, []),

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
    saveLocalUserWorkouts(next);
    set({ userWorkouts: next });
    void syncWorkoutToCloud(workout);
    return workout;
  },

  updateWorkout: (id, patch) => {
    const next = get().userWorkouts.map((w) => {
      if (w.id !== id) return w;
      const updated: Workout = {
        ...w,
        name: patch.name !== undefined ? patch.name.trim() || w.name : w.name,
        description:
          patch.description !== undefined ? patch.description.trim() : w.description,
        updatedAt: new Date().toISOString(),
      };
      void syncWorkoutToCloud(updated);
      return updated;
    });
    saveLocalUserWorkouts(next);
    set({ userWorkouts: next });
  },

  deleteWorkout: (id) => {
    const next = get().userWorkouts.filter((w) => w.id !== id);
    saveLocalUserWorkouts(next);

    const active = get().activeSession;
    if (active?.workoutId === id) {
      writeJson(STORAGE_KEY_SESSION, null);
      set({ userWorkouts: next, activeSession: null });
    } else {
      set({ userWorkouts: next });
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

    saveLocalUserWorkouts(nextWorkouts);
    writeJson(STORAGE_KEY_PLAN, stampedPlan);
    set({ userWorkouts: nextWorkouts, savedPlan: stampedPlan });

    stampedWorkouts.forEach((wk) => void syncWorkoutToCloud(wk));
  },

  clearSavedPlan: () => {
    writeJson(STORAGE_KEY_PLAN, null);
    set({ savedPlan: null });
  },

  replacePlanExercise: (workoutId, itemId, newExerciseId) => {
    const syncPatch = (wk: Workout): Workout => {
      if (wk.id !== workoutId) return wk;
      const items = wk.items.map((item) =>
        item.id === itemId ? { ...item, exerciseId: newExerciseId } : item,
      );
      const strength = estimateStrengthMinutes(items);
      const cardio = wk.estimatedCardioMinutes ?? (wk.cardio?.enabled ? wk.cardio.durationMinutes : 0);
      return {
        ...wk,
        items,
        estimatedStrengthMinutes: strength,
        estimatedTotalMinutes: strength + cardio,
        updatedAt: new Date().toISOString(),
      };
    };

    const nextWorkouts = get().userWorkouts.map(syncPatch);
    saveLocalUserWorkouts(nextWorkouts);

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
      writeJson(STORAGE_KEY_PLAN, nextPlan);
      set({ userWorkouts: nextWorkouts, savedPlan: nextPlan });
      return;
    }

    set({ userWorkouts: nextWorkouts });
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

    saveLocalUserWorkouts(nextUserWorkouts);
    writeJson(STORAGE_KEY_PLAN, finalPlan);
    set({ savedPlan: finalPlan, userWorkouts: nextUserWorkouts });
    void syncWorkoutToCloud(updatedWk);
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

    writeJson(STORAGE_KEY_PLAN, nextPlan);
    set({ savedPlan: nextPlan });
  },

  updatePlanDayCardio: (workoutId, patch) => {
    const currPlan = get().savedPlan;
    if (!currPlan) return;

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
      return {
        ...wk,
        cardio: nextCardio,
        estimatedCardioMinutes: cardioMins,
        estimatedStrengthMinutes: strengthMins,
        estimatedTotalMinutes: strengthMins + cardioMins,
        updatedAt: new Date().toISOString(),
      };
    };

    const nextPlanWorkouts = currPlan.workouts.map(patchWorkout);
    const nextPlan: GeneratedPlan = { ...currPlan, workouts: nextPlanWorkouts };
    const nextUserWorkouts = get().userWorkouts.map(patchWorkout);

    saveLocalUserWorkouts(nextUserWorkouts);
    writeJson(STORAGE_KEY_PLAN, nextPlan);
    set({ savedPlan: nextPlan, userWorkouts: nextUserWorkouts });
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
    writeJson(STORAGE_KEY_PLAN, nextPlan);
    set({ savedPlan: nextPlan });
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
    writeJson(STORAGE_KEY_PLAN, nextPlan);
    set({ savedPlan: nextPlan });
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
    writeJson(STORAGE_KEY_PLAN, nextPlan);
    set({ savedPlan: nextPlan });
  },

  completePlanDayToHistory: (workoutId) => {
    const currPlan = get().savedPlan;
    if (!currPlan) return;
    const wk = currPlan.workouts.find((w) => w.id === workoutId);
    if (!wk) return;

    const wkProg = currPlan.planProgress?.[workoutId] ?? {};
    const doneCount = wk.items.filter((i) => wkProg[i.id]?.completed).length;

    const record: CompletedWorkoutRecord = {
      id: createId('hist'),
      workoutId: wk.id,
      workoutName: wk.name,
      completedAt: new Date().toISOString(),
      durationMinutes: wk.estimatedTotalMinutes ?? currPlan.estimatedMinutesPerSession ?? 40,
      completedCount: doneCount > 0 ? doneCount : wk.items.length,
      totalCount: wk.items.length,
    };

    const nextHistory = [record, ...get().workoutHistory].slice(0, 50);
    writeJson(STORAGE_KEY_HISTORY, nextHistory);

    const nextPlanProgress = { ...(currPlan.planProgress ?? {}) };
    delete nextPlanProgress[workoutId];

    const nextPlan: GeneratedPlan = {
      ...currPlan,
      planProgress: nextPlanProgress,
    };

    writeJson(STORAGE_KEY_PLAN, nextPlan);
    set({ workoutHistory: nextHistory, savedPlan: nextPlan });
  },

  toggleFavoriteExercise: (exerciseId) => {
    const curr = get().favoriteExerciseIds;
    const exists = curr.includes(exerciseId);
    const next = exists ? curr.filter((id) => id !== exerciseId) : [...curr, exerciseId];
    writeJson(STORAGE_KEY_FAVORITES, next);
    set({ favoriteExerciseIds: next });
  },

  setExerciseWeight: (exerciseId, weightLabel) => {
    const next = { ...get().exerciseWeights };
    const clean = weightLabel.trim().slice(0, 24);
    if (!clean) {
      delete next[exerciseId];
    } else {
      next[exerciseId] = clean;
    }
    writeJson(STORAGE_KEY_WEIGHTS, next);
    set({ exerciseWeights: next });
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
      return updated;
    };

    const next = get().userWorkouts.map((w) => {
      const updated = addPatch(w);
      if (updated !== w) void syncWorkoutToCloud(updated);
      return updated;
    });
    saveLocalUserWorkouts(next);

    const currPlan = get().savedPlan;
    if (currPlan && currPlan.workouts.some((w) => w.id === workoutId)) {
      const nextPlanWorkouts = currPlan.workouts.map(addPatch);
      const nextPlan: GeneratedPlan = { ...currPlan, workouts: nextPlanWorkouts };
      writeJson(STORAGE_KEY_PLAN, nextPlan);
      set({ userWorkouts: next, savedPlan: nextPlan });
    } else {
      set({ userWorkouts: next });
    }
  },

  removeExerciseFromWorkout: (workoutId, itemId) => {
    const rmPatch = (w: Workout): Workout => {
      if (w.id !== workoutId) return w;
      const items = w.items.filter((i) => i.id !== itemId);
      const strength = estimateStrengthMinutes(items);
      const cardio = w.estimatedCardioMinutes ?? 0;
      return {
        ...w,
        items,
        estimatedStrengthMinutes: strength,
        estimatedTotalMinutes: strength + cardio,
        updatedAt: new Date().toISOString(),
      };
    };

    const next = get().userWorkouts.map((w) => {
      const updated = rmPatch(w);
      if (updated !== w) void syncWorkoutToCloud(updated);
      return updated;
    });
    saveLocalUserWorkouts(next);

    const currPlan = get().savedPlan;
    if (currPlan && currPlan.workouts.some((w) => w.id === workoutId)) {
      const nextPlanWorkouts = currPlan.workouts.map(rmPatch);
      const nextPlan: GeneratedPlan = { ...currPlan, workouts: nextPlanWorkouts };
      writeJson(STORAGE_KEY_PLAN, nextPlan);
      set({ userWorkouts: next, savedPlan: nextPlan });
    } else {
      set({ userWorkouts: next });
    }
  },

  moveExerciseInWorkout: (workoutId, itemId, direction) => {
    const mvPatch = (w: Workout): Workout => {
      if (w.id !== workoutId) return w;
      const idx = w.items.findIndex((i) => i.id === itemId);
      if (idx === -1) return w;
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= w.items.length) return w;

      const copy = [...w.items];
      const [moved] = copy.splice(idx, 1);
      copy.splice(targetIdx, 0, moved);

      return {
        ...w,
        items: copy,
        updatedAt: new Date().toISOString(),
      };
    };

    const next = get().userWorkouts.map((w) => {
      const updated = mvPatch(w);
      if (updated !== w) void syncWorkoutToCloud(updated);
      return updated;
    });
    saveLocalUserWorkouts(next);

    const currPlan = get().savedPlan;
    if (currPlan && currPlan.workouts.some((w) => w.id === workoutId)) {
      const nextPlan: GeneratedPlan = {
        ...currPlan,
        workouts: currPlan.workouts.map(mvPatch),
      };
      writeJson(STORAGE_KEY_PLAN, nextPlan);
      set({ userWorkouts: next, savedPlan: nextPlan });
    } else {
      set({ userWorkouts: next });
    }
  },

  updateExerciseItem: (workoutId, itemId, patch) => {
    const updPatch = (w: Workout): Workout => {
      if (w.id !== workoutId) return w;
      const items = w.items.map((item) => (item.id === itemId ? { ...item, ...patch } : item));
      const strength = estimateStrengthMinutes(items);
      const cardio = w.estimatedCardioMinutes ?? 0;
      return {
        ...w,
        items,
        estimatedStrengthMinutes: strength,
        estimatedTotalMinutes: strength + cardio,
        updatedAt: new Date().toISOString(),
      };
    };

    const next = get().userWorkouts.map((w) => {
      const updated = updPatch(w);
      if (updated !== w) void syncWorkoutToCloud(updated);
      return updated;
    });
    saveLocalUserWorkouts(next);

    const currPlan = get().savedPlan;
    if (currPlan && currPlan.workouts.some((w) => w.id === workoutId)) {
      const nextPlan: GeneratedPlan = {
        ...currPlan,
        workouts: currPlan.workouts.map(updPatch),
      };
      writeJson(STORAGE_KEY_PLAN, nextPlan);
      set({ userWorkouts: next, savedPlan: nextPlan });
    } else {
      set({ userWorkouts: next });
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
    writeJson(STORAGE_KEY_SESSION, nextSession);
    set({ activeSession: nextSession });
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
    writeJson(STORAGE_KEY_SESSION, nextSession);
    set({ activeSession: nextSession });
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
    writeJson(STORAGE_KEY_SESSION, nextSession);
    set({ activeSession: nextSession });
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
    writeJson(STORAGE_KEY_SESSION, nextSession);
    set({ activeSession: nextSession });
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
    writeJson(STORAGE_KEY_SESSION, nextSession);
    set({ activeSession: nextSession });
  },

  finishSession: (totalItemsCount) => {
    const current = get().activeSession;
    let nextHistory = get().workoutHistory;

    if (current && current.completedItemIds.length > 0) {
      const durationMinutes = Math.max(
        1,
        Math.round((Date.now() - current.startedAt) / 60_000),
      );
      const record: CompletedWorkoutRecord = {
        id: createId('hist'),
        workoutId: current.workoutId,
        workoutName: current.workoutName,
        completedAt: new Date().toISOString(),
        durationMinutes,
        completedCount: current.completedItemIds.length,
        totalCount: totalItemsCount ?? current.completedItemIds.length,
      };
      nextHistory = [record, ...nextHistory].slice(0, 50);
      writeJson(STORAGE_KEY_HISTORY, nextHistory);
    }

    writeJson(STORAGE_KEY_SESSION, null);
    writeJson(STORAGE_KEY_TIMER, DEFAULT_TIMER);
    set({
      activeSession: null,
      restTimer: DEFAULT_TIMER,
      workoutHistory: nextHistory,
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
      const parsed = JSON.parse(rawJson) as Partial<BackupPayload>;
      if (!parsed || typeof parsed !== 'object') {
        return { ok: false, message: 'Arquivo JSON inválido.' };
      }

      const validWorkouts: Workout[] = Array.isArray(parsed.userWorkouts)
        ? parsed.userWorkouts
            .map((w) => WorkoutSchema.safeParse(w))
            .filter((r) => r.success)
            .map((r) => r.data)
        : get().userWorkouts;

      const validFavorites = Array.isArray(parsed.favoriteExerciseIds)
        ? parsed.favoriteExerciseIds.filter((id): id is string => typeof id === 'string')
        : get().favoriteExerciseIds;

      const validWeights =
        parsed.exerciseWeights && typeof parsed.exerciseWeights === 'object'
          ? parsed.exerciseWeights
          : get().exerciseWeights;

      const validHistory = Array.isArray(parsed.workoutHistory)
        ? parsed.workoutHistory
        : get().workoutHistory;

      const validPlan = parsed.savedPlan ?? get().savedPlan;

      saveLocalUserWorkouts(validWorkouts);
      writeJson(STORAGE_KEY_FAVORITES, validFavorites);
      writeJson(STORAGE_KEY_WEIGHTS, validWeights);
      writeJson(STORAGE_KEY_HISTORY, validHistory);
      writeJson(STORAGE_KEY_PLAN, validPlan);

      set({
        userWorkouts: validWorkouts,
        favoriteExerciseIds: validFavorites,
        exerciseWeights: validWeights,
        workoutHistory: validHistory,
        savedPlan: validPlan,
      });

      return {
        ok: true,
        message: `Backup restaurado: ${validWorkouts.length} ficha(s) e ${validHistory.length} treino(s) no histórico.`,
      };
    } catch {
      return { ok: false, message: 'Não foi possível ler o arquivo de backup.' };
    }
  },
}));
