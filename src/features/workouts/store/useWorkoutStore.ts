import { create } from 'zustand';
import { TEMPLATE_WORKOUTS } from '@/data/seedWorkouts';
import type {
  ActiveWorkoutSession,
  RestTimerState,
  Workout,
  WorkoutExerciseItem,
} from '@/domain/models/workout';
import {
  loadLocalUserWorkouts,
  saveLocalUserWorkouts,
  syncWorkoutToCloud,
} from '@/domain/repositories/workoutRepo';

const STORAGE_KEY_SESSION = 'blindao.active_session.v1';
const STORAGE_KEY_TIMER = 'blindao.rest_timer.v1';

function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function loadSession(): ActiveWorkoutSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_SESSION);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ActiveWorkoutSession;
    if (parsed && typeof parsed.workoutId === 'string' && Array.isArray(parsed.completedItemIds)) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function saveSession(session: ActiveWorkoutSession | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (!session) {
      window.localStorage.removeItem(STORAGE_KEY_SESSION);
    } else {
      window.localStorage.setItem(STORAGE_KEY_SESSION, JSON.stringify(session));
    }
  } catch {
    // Ignorado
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
  if (typeof window === 'undefined') return DEFAULT_TIMER;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_TIMER);
    if (!raw) return DEFAULT_TIMER;
    const parsed = JSON.parse(raw) as RestTimerState;
    if (typeof parsed.durationSeconds !== 'number') return DEFAULT_TIMER;
    return parsed;
  } catch {
    return DEFAULT_TIMER;
  }
}

function saveTimer(timer: RestTimerState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY_TIMER, JSON.stringify(timer));
  } catch {
    // Ignorado
  }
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

interface WorkoutStore {
  userWorkouts: Workout[];
  activeSession: ActiveWorkoutSession | null;
  restTimer: RestTimerState;

  getWorkoutById: (id: string) => Workout | undefined;

  createWorkout: (name: string, description?: string, items?: WorkoutExerciseItem[]) => Workout;
  updateWorkout: (id: string, patch: { name?: string; description?: string }) => void;
  deleteWorkout: (id: string) => void;
  cloneTemplate: (templateId: string) => Workout | null;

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
  toggleCompletedItem: (itemId: string) => boolean;
  resetSessionChecklist: () => void;
  finishSession: () => void;

  startRestTimer: (seconds: number, nowMs?: number) => void;
  pauseRestTimer: (nowMs?: number) => void;
  resumeRestTimer: (nowMs?: number) => void;
  adjustRestTimer: (deltaSeconds: number, nowMs?: number) => void;
  stopRestTimer: () => void;
  markTimerFinished: (finishedAt: number) => void;
}

export const useWorkoutStore = create<WorkoutStore>((set, get) => ({
  userWorkouts: loadLocalUserWorkouts(),
  activeSession: loadSession(),
  restTimer: loadTimer(),

  getWorkoutById: (id) => {
    const custom = get().userWorkouts.find((w) => w.id === id);
    if (custom) return custom;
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
      saveSession(null);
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

  addExerciseToWorkout: (workoutId, exerciseId, opts = {}) => {
    const newItem: WorkoutExerciseItem = {
      id: createId('item'),
      exerciseId,
      sets: opts.sets ?? 3,
      reps: opts.reps ?? '12',
      restSeconds: opts.restSeconds ?? 60,
      notes: opts.notes ?? '',
    };

    const next = get().userWorkouts.map((w) => {
      if (w.id !== workoutId) return w;
      const updated: Workout = {
        ...w,
        items: [...w.items, newItem],
        updatedAt: new Date().toISOString(),
      };
      void syncWorkoutToCloud(updated);
      return updated;
    });
    saveLocalUserWorkouts(next);
    set({ userWorkouts: next });
  },

  removeExerciseFromWorkout: (workoutId, itemId) => {
    const next = get().userWorkouts.map((w) => {
      if (w.id !== workoutId) return w;
      const updated: Workout = {
        ...w,
        items: w.items.filter((i) => i.id !== itemId),
        updatedAt: new Date().toISOString(),
      };
      void syncWorkoutToCloud(updated);
      return updated;
    });
    saveLocalUserWorkouts(next);
    set({ userWorkouts: next });
  },

  moveExerciseInWorkout: (workoutId, itemId, direction) => {
    const next = get().userWorkouts.map((w) => {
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
      void syncWorkoutToCloud(updated);
      return updated;
    });
    saveLocalUserWorkouts(next);
    set({ userWorkouts: next });
  },

  updateExerciseItem: (workoutId, itemId, patch) => {
    const next = get().userWorkouts.map((w) => {
      if (w.id !== workoutId) return w;
      const updated: Workout = {
        ...w,
        items: w.items.map((item) => (item.id === itemId ? { ...item, ...patch } : item)),
        updatedAt: new Date().toISOString(),
      };
      void syncWorkoutToCloud(updated);
      return updated;
    });
    saveLocalUserWorkouts(next);
    set({ userWorkouts: next });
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
    };
    saveSession(nextSession);
    set({ activeSession: nextSession });
  },

  toggleCompletedItem: (itemId) => {
    const current = get().activeSession;
    if (!current) return false;

    const alreadyDone = current.completedItemIds.includes(itemId);
    const completedItemIds = alreadyDone
      ? current.completedItemIds.filter((id) => id !== itemId)
      : [...current.completedItemIds, itemId];

    const nextSession: ActiveWorkoutSession = {
      ...current,
      completedItemIds,
    };
    saveSession(nextSession);
    set({ activeSession: nextSession });
    return !alreadyDone;
  },

  resetSessionChecklist: () => {
    const current = get().activeSession;
    if (!current) return;
    const nextSession: ActiveWorkoutSession = {
      ...current,
      startedAt: Date.now(),
      completedItemIds: [],
    };
    saveSession(nextSession);
    set({ activeSession: nextSession });
  },

  finishSession: () => {
    saveSession(null);
    saveTimer(DEFAULT_TIMER);
    set({ activeSession: null, restTimer: DEFAULT_TIMER });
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
    saveTimer(next);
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
    saveTimer(next);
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
    saveTimer(next);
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
      saveTimer(next);
      set({ restTimer: next });
      return;
    }

    const next: RestTimerState = {
      ...timer,
      durationSeconds: nextRem,
      pausedRemainingSeconds: timer.pausedRemainingSeconds !== null ? nextRem : null,
      endsAt: null,
    };
    saveTimer(next);
    set({ restTimer: next });
  },

  stopRestTimer: () => {
    const next: RestTimerState = {
      ...DEFAULT_TIMER,
      durationSeconds: get().restTimer.durationSeconds,
    };
    saveTimer(next);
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
    saveTimer(next);
    set({ restTimer: next });
  },
}));
