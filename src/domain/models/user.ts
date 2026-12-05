import { z } from 'zod';
import type { Difficulty } from './exercise';
import type { ActiveWorkoutSession, CompletedWorkoutRecord, Workout } from './workout';
import type { GeneratedPlan, PlanGoal } from '@/features/planner/planGenerator';

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  createdAt: string;
}

export interface UserPreferences {
  theme: 'light' | 'dark';
  restTimerSound: boolean;
  safetyNoticeAccepted: boolean;
}

export interface UserProfile {
  userId: string;
  fullName: string;
  email: string;
  fitnessGoal: PlanGoal | string;
  experienceLevel: Difficulty;
  priorityMuscles: string[];
  preferences: UserPreferences;
  createdAt: string;
  updatedAt: string;
}

export type PlanChangeType =
  | 'created'
  | 'exercise_replaced'
  | 'day_regenerated'
  | 'schedule_reordered'
  | 'cardio_updated'
  | 'cleared'
  | 'imported'
  | 'progress_only';

export interface PlanHistoryEntry {
  id: string;
  planId: string;
  changeType: PlanChangeType | string;
  summary: string;
  createdAt: string;
}

export interface UserActivityEntry {
  id: string;
  action: string;
  summary: string;
  createdAt: string;
}

export interface UserAccountSnapshot {
  profile: UserProfile | null;
  userWorkouts: Workout[];
  savedPlan: GeneratedPlan | null;
  planHistory: PlanHistoryEntry[];
  activeSession: ActiveWorkoutSession | null;
  favoriteExerciseIds: string[];
  exerciseWeights: Record<string, string>;
  workoutHistory: CompletedWorkoutRecord[];
  activityLog: UserActivityEntry[];
}

export const DEFAULT_USER_PREFERENCES: UserPreferences = {
  theme: 'light',
  restTimerSound: true,
  safetyNoticeAccepted: false,
};

export const EmailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, 'Informe seu e-mail.')
  .max(254, 'E-mail muito longo.')
  .regex(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, 'Informe um endereço de e-mail válido.');

export const StrongPasswordSchema = z
  .string()
  .min(8, 'A senha deve ter no mínimo 8 caracteres.')
  .max(128, 'A senha excede 128 caracteres.')
  .regex(/[A-Z]/, 'Inclua pelo menos uma letra maiúscula.')
  .regex(/[a-z]/, 'Inclua pelo menos uma letra minúscula.')
  .regex(/[0-9]/, 'Inclua pelo menos um número.');

export const LoginSchema = z.object({
  email: EmailSchema,
  password: z.string().min(1, 'Informe sua senha.'),
});

export const RegisterSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, 'Informe seu nome completo (mínimo 2 caracteres).')
      .max(120, 'Nome muito longo.'),
    email: EmailSchema,
    password: StrongPasswordSchema,
    confirmPassword: z.string().min(1, 'Confirme sua senha.'),
    acceptedTerms: z.boolean().refine((v) => v === true, {
      message: 'Aceite os Termos de Uso e a Política de Privacidade para criar sua conta.',
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'As senhas não coincidem.',
  });

export interface PasswordStrengthReport {
  score: 0 | 1 | 2 | 3 | 4;
  label: string;
  checks: {
    minLength: boolean;
    hasUpper: boolean;
    hasLower: boolean;
    hasDigit: boolean;
    hasSymbol: boolean;
  };
}

export function evaluatePasswordStrength(password: string): PasswordStrengthReport {
  const checks = {
    minLength: password.length >= 8,
    hasUpper: /[A-Z]/.test(password),
    hasLower: /[a-z]/.test(password),
    hasDigit: /[0-9]/.test(password),
    hasSymbol: /[^A-Za-z0-9]/.test(password),
  };

  let points = 0;
  if (checks.minLength) points++;
  if (checks.hasUpper && checks.hasLower) points++;
  if (checks.hasDigit) points++;
  if (checks.hasSymbol || password.length >= 12) points++;

  const score = Math.min(4, points) as 0 | 1 | 2 | 3 | 4;
  const labels: Record<0 | 1 | 2 | 3 | 4, string> = {
    0: 'Muito fraca',
    1: 'Fraca',
    2: 'Razoável',
    3: 'Forte',
    4: 'Muito forte',
  };

  return { score, label: labels[score], checks };
}
