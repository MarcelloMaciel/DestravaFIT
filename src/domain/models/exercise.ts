import { z } from 'zod';

export const MUSCLE_GROUPS = [
  'peito',
  'costas',
  'pernas',
  'ombros',
  'bracos',
  'abdomen',
] as const;

export type MuscleGroup = (typeof MUSCLE_GROUPS)[number];

export const EQUIPMENTS = [
  'peso_corporal',
  'halteres',
  'maquinas',
  'barra',
] as const;

export type Equipment = (typeof EQUIPMENTS)[number];

export const MEDIA_TYPES = ['video', 'gif', 'image'] as const;
export type MediaType = (typeof MEDIA_TYPES)[number];

export const DIFFICULTIES = ['iniciante', 'intermediario', 'avancado'] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

export const JOINT_CONCERNS = ['joelhos', 'lombar', 'ombros'] as const;
export type JointConcern = (typeof JOINT_CONCERNS)[number];

export const MOVEMENT_PATTERNS = [
  'empurrar',
  'puxar',
  'agachar',
  'quadril',
  'isolado',
  'core',
] as const;
export type MovementPattern = (typeof MOVEMENT_PATTERNS)[number];

export const ExerciseSchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1),
  name: z.string().min(2),
  popularNames: z.array(z.string()).default([]),
  muscleGroup: z.enum(MUSCLE_GROUPS),
  primaryMuscle: z.string().min(2),
  secondaryMuscles: z.array(z.string()).default([]),
  equipment: z.enum(EQUIPMENTS),
  difficulty: z.enum(DIFFICULTIES).default('iniciante'),

  /** Articulações que exigem cautela neste movimento (usado pelo gerador de plano personalizado) */
  jointCaution: z.array(z.enum(JOINT_CONCERNS)).default([]),
  /** Padrão biomecânico para sugerir substitutos inteligentes quando o aparelho estiver ocupado */
  movementPattern: z.enum(MOVEMENT_PATTERNS).default('isolado'),

  // Estratégia flexível de mídia + prompt padronizado para IA futura
  mediaUrl: z.string().min(1),
  mediaUrlFallback: z.string().optional(),
  thumbnailUrl: z.string().min(1),
  mediaType: z.enum(MEDIA_TYPES),
  aspectRatio: z.string().default('4/3'),
  fallbackPrompt: z.string().min(10),

  // Guia rápido escaneável em 5 segundos
  startingPosition: z.string().min(10),
  movementSteps: z.array(z.string().min(4)).min(2).max(5),
  commonMistakes: z.array(z.string().min(4)).min(2).max(4),
  breathingTip: z.string().min(8),
});

export type Exercise = z.infer<typeof ExerciseSchema>;

export const MUSCLE_GROUP_META: Record<
  MuscleGroup,
  { label: string; shortLabel: string; accentClass: string }
> = {
  peito: {
    label: 'Peito',
    shortLabel: 'Peito',
    accentClass: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30',
  },
  costas: {
    label: 'Costas',
    shortLabel: 'Costas',
    accentClass: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30',
  },
  pernas: {
    label: 'Pernas',
    shortLabel: 'Pernas',
    accentClass: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
  },
  ombros: {
    label: 'Ombros',
    shortLabel: 'Ombros',
    accentClass: 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/30',
  },
  bracos: {
    label: 'Braços',
    shortLabel: 'Braços',
    accentClass: 'bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/30',
  },
  abdomen: {
    label: 'Abdômen',
    shortLabel: 'Abdômen',
    accentClass: 'bg-cyan-500/15 text-cyan-800 dark:text-cyan-300 border-cyan-500/30',
  },
};

export const EQUIPMENT_META: Record<
  Equipment,
  { label: string; shortLabel: string }
> = {
  peso_corporal: { label: 'Peso corporal', shortLabel: 'Peso corporal' },
  halteres: { label: 'Halteres', shortLabel: 'Halteres' },
  maquinas: { label: 'Máquinas', shortLabel: 'Máquinas' },
  barra: { label: 'Barra', shortLabel: 'Barra' },
};

export const DIFFICULTY_META: Record<Difficulty, { label: string }> = {
  iniciante: { label: 'Iniciante' },
  intermediario: { label: 'Intermediário' },
  avancado: { label: 'Avançado' },
};
