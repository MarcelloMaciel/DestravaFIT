import { z } from 'zod';
import { DIFFICULTIES } from './exercise';

export const CARDIO_MODALITIES = [
  'esteira',
  'bicicleta',
  'eliptico',
  'escada',
  'caminhada',
  'corrida',
] as const;
export type CardioModality = (typeof CARDIO_MODALITIES)[number];

export const CARDIO_INTENSITIES = ['leve', 'moderada', 'intensa'] as const;
export type CardioIntensity = (typeof CARDIO_INTENSITIES)[number];

export const CARDIO_MODALITY_META: Record<CardioModality, { label: string }> = {
  esteira: { label: 'Esteira' },
  bicicleta: { label: 'Bicicleta ergométrica' },
  eliptico: { label: 'Elíptico' },
  escada: { label: 'Escada' },
  caminhada: { label: 'Caminhada' },
  corrida: { label: 'Corrida' },
};

export const CARDIO_INTENSITY_META: Record<CardioIntensity, { label: string }> = {
  leve: { label: 'Leve' },
  moderada: { label: 'Moderada' },
  intensa: { label: 'Intensa' },
};

export const CardioPrescriptionSchema = z.object({
  enabled: z.boolean().default(false),
  modality: z.enum(CARDIO_MODALITIES).default('caminhada'),
  intensity: z.enum(CARDIO_INTENSITIES).default('moderada'),
  durationMinutes: z.number().int().min(0).max(90).default(0),
  timing: z.enum(['apos_musculacao', 'aquecimento', 'dia_alternado']).default('apos_musculacao'),
  rationale: z.string().default(''),
});

export type CardioPrescription = z.infer<typeof CardioPrescriptionSchema>;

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
  /** Metadados opcionais gerados pelo Plano Inteligente */
  workedMuscles: z.array(z.string()).optional(),
  cardio: CardioPrescriptionSchema.optional(),
  estimatedStrengthMinutes: z.number().int().min(0).optional(),
  estimatedCardioMinutes: z.number().int().min(0).optional(),
  estimatedTotalMinutes: z.number().int().min(0).optional(),
  dayRoleKey: z.string().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type Workout = z.infer<typeof WorkoutSchema>;

export interface PlanItemProgress {
  completed: boolean;
  completedSets: number;
  actualReps: string;
}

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

export const PerformedExerciseLogSchema = z.object({
  exerciseId: z.string().min(1).max(120),
  exerciseName: z.string().min(1).max(160),
  targetSets: z.number().int().min(1).max(30).optional(),
  completedSets: z.number().int().min(0).max(30),
  actualReps: z.string().max(40).optional(),
  weightUsed: z.string().max(24).optional(),
});

export type PerformedExerciseLog = z.infer<typeof PerformedExerciseLogSchema>;

export const CompletedWorkoutRecordSchema = z.object({
  id: z.string().min(1).max(120),
  workoutId: z.string().min(1).max(120),
  workoutName: z.string().min(1).max(160),
  completedAt: z.string().min(1).max(64),
  durationMinutes: z.number().int().min(1).max(600),
  completedCount: z.number().int().min(0).max(200),
  totalCount: z.number().int().min(0).max(200),
  exercisesPerformed: z.array(PerformedExerciseLogSchema).max(60).optional(),
});

export type CompletedWorkoutRecord = z.infer<typeof CompletedWorkoutRecordSchema>;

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
