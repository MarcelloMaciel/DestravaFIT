import { z } from 'zod';
import { DIFFICULTIES } from './exercise';

export const WorkoutExerciseItemSchema = z.object({
  id: z.string().min(1),
  exerciseId: z.string().min(1),
  sets: z.number().int().min(1).max(20),
  reps: z.string().min(1).max(24),
  restSeconds: z.number().int().min(15).max(600),
  notes: z.string().max(180).default(''),
});

export type WorkoutExerciseItem = z.infer<typeof WorkoutExerciseItemSchema>;

export const WorkoutSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(2).max(80),
  description: z.string().max(240).default(''),
  isTemplate: z.boolean().default(false),
  targetLevel: z.enum(DIFFICULTIES).default('iniciante'),
  items: z.array(WorkoutExerciseItemSchema),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type Workout = z.infer<typeof WorkoutSchema>;

export interface ActiveWorkoutSession {
  workoutId: string;
  workoutName: string;
  startedAt: number;
  completedItemIds: string[];
}

export interface RestTimerState {
  durationSeconds: number;
  /** Timestamp absoluto (Date.now()) de término; null quando pausado/parado */
  endsAt: number | null;
  /** Segundos restantes quando pausado */
  pausedRemainingSeconds: number | null;
  isRunning: boolean;
  /** Identificador de qual ciclo terminou para disparar alerta uma única vez */
  lastFinishedAt: number | null;
}
