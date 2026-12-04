import { z } from 'zod';
import { DIFFICULTIES } from './exercise';

export const WorkoutExerciseItemSchema = z.object({
  id: z.string().min(1),
  exerciseId: z.string().min(1),
  sets: z.number().int().min(1).max(20),
  reps: z.string().min(1).max(24),
  restSeconds: z.number().int().min(15).max(600),
  notes: z.string().max(220).default(''),
});

export type WorkoutExerciseItem = z.infer<typeof WorkoutExerciseItemSchema>;

export const WorkoutSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(2).max(96),
  description: z.string().max(280).default(''),
  isTemplate: z.boolean().default(false),
  /** Marca se esta ficha veio do Gerador de Plano Personalizado */
  fromPlanId: z.string().optional(),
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
  /** Quantidade de séries concluídas por item (opcional para rastreio granular) */
  completedSetsByItem: Record<string, number>;
  /** Substituições temporárias nesta sessão (itemId -> novo exerciseId) quando o aparelho está ocupado */
  substitutedExercises: Record<string, string>;
}

export interface CompletedWorkoutRecord {
  id: string;
  workoutId: string;
  workoutName: string;
  completedAt: string;
  durationMinutes: number;
  completedCount: number;
  totalCount: number;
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
