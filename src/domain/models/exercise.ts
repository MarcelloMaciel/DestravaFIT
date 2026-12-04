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

export const EXERCISE_CATEGORIES = ['PUSH', 'PULL', 'LEGS', 'CORE'] as const;
export type ExerciseCategory = (typeof EXERCISE_CATEGORIES)[number];

export const SPECIFIC_MUSCLES = [
  // PUSH
  'peitoral',
  'deltoides',
  'triceps',
  // PULL
  'latissimo_dorso',
  'trapezio',
  'romboides',
  'biceps',
  'braquial_braquiorradial',
  // LEGS
  'quadriceps',
  'isquiotibiais',
  'gluteos',
  'panturrilhas',
  'adutores_abdutores',
  // CORE
  'reto_abdominal',
  'obliquos',
  'transverso_abdominal',
  'eretor_espinha',
  'multifidos',
] as const;

export type SpecificMuscleId = (typeof SPECIFIC_MUSCLES)[number];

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

export interface SpecificMuscleInfo {
  id: SpecificMuscleId;
  category: ExerciseCategory;
  name: string;
  shortLabel: string;
  functionDescription: string;
}

export const SPECIFIC_MUSCLE_META: Record<SpecificMuscleId, SpecificMuscleInfo> = {
  // PUSH
  peitoral: {
    id: 'peitoral',
    category: 'PUSH',
    name: 'Peitoral maior e menor',
    shortLabel: 'Peitoral',
    functionDescription:
      'Peitoral: realiza movimentos de empurrar, adução horizontal (fechar os braços à frente) e flexão do ombro, além de estabilizar a escápula.',
  },
  deltoides: {
    id: 'deltoides',
    category: 'PUSH',
    name: 'Deltoide anterior, lateral e posterior',
    shortLabel: 'Deltoides',
    functionDescription:
      'Deltoides: auxiliam na elevação, abdução e movimentação dos braços em diferentes direções (frente, lateral e posterior).',
  },
  triceps: {
    id: 'triceps',
    category: 'PUSH',
    name: 'Tríceps braquial',
    shortLabel: 'Tríceps',
    functionDescription:
      'Tríceps: responsável pela extensão do cotovelo, garantindo força para esticar os braços em movimentos de empurrar.',
  },

  // PULL
  latissimo_dorso: {
    id: 'latissimo_dorso',
    category: 'PULL',
    name: 'Latíssimo do dorso (costas)',
    shortLabel: 'Latíssimo do dorso',
    functionDescription:
      'Latíssimo do dorso: auxilia na extensão, adução e rotação interna do ombro, tracionando os braços para baixo e para trás.',
  },
  trapezio: {
    id: 'trapezio',
    category: 'PULL',
    name: 'Trapézio (superior, médio e inferior)',
    shortLabel: 'Trapézio',
    functionDescription:
      'Trapézio: estabiliza, eleva, retrai e deprime as escápulas, mantendo ombros e pescoço alinhados durante puxadas.',
  },
  romboides: {
    id: 'romboides',
    category: 'PULL',
    name: 'Romboides',
    shortLabel: 'Romboides',
    functionDescription:
      'Romboides: aproximam as escápulas da coluna vertebral (retração escapular), essenciais para postura firme nas remadas.',
  },
  biceps: {
    id: 'biceps',
    category: 'PULL',
    name: 'Bíceps braquial',
    shortLabel: 'Bíceps',
    functionDescription:
      'Bíceps: realiza flexão do cotovelo e auxilia na supinação do antebraço (girar a palma da mão para cima).',
  },
  braquial_braquiorradial: {
    id: 'braquial_braquiorradial',
    category: 'PULL',
    name: 'Braquial e braquiorradial',
    shortLabel: 'Braquial / Antebraço',
    functionDescription:
      'Braquial e braquiorradial: realizam a flexão do cotovelo com pegada neutra ou pronada, reforçando a força de braços e antebraços.',
  },

  // LEGS
  quadriceps: {
    id: 'quadriceps',
    category: 'LEGS',
    name: 'Quadríceps',
    shortLabel: 'Quadríceps',
    functionDescription:
      'Quadríceps: realiza a extensão do joelho e auxilia na estabilização articular ao agachar, levantar e subir escadas.',
  },
  isquiotibiais: {
    id: 'isquiotibiais',
    category: 'LEGS',
    name: 'Isquiotibiais',
    shortLabel: 'Isquiotibiais',
    functionDescription:
      'Isquiotibiais: realizam flexão do joelho e extensão do quadril, protegendo os joelhos e gerando potência na parte posterior da coxa.',
  },
  gluteos: {
    id: 'gluteos',
    category: 'LEGS',
    name: 'Glúteo máximo, médio e mínimo',
    shortLabel: 'Glúteos',
    functionDescription:
      'Glúteos: participam da extensão, abdução e estabilização do quadril e da pelve em agachamentos, passadas e elevações pélvicas.',
  },
  panturrilhas: {
    id: 'panturrilhas',
    category: 'LEGS',
    name: 'Panturrilhas (gastrocnêmio e sóleo)',
    shortLabel: 'Panturrilhas',
    functionDescription:
      'Panturrilhas: auxiliam na flexão plantar do tornozelo, garantindo impulso, equilíbrio e absorção de impacto ao caminhar e correr.',
  },
  adutores_abdutores: {
    id: 'adutores_abdutores',
    category: 'LEGS',
    name: 'Adutores e abdutores',
    shortLabel: 'Adutores e Abdutores',
    functionDescription:
      'Adutores e abdutores: realizam o fechamento e a abertura das pernas, estabilizando o alinhamento dos quadris e joelhos.',
  },

  // CORE
  reto_abdominal: {
    id: 'reto_abdominal',
    category: 'CORE',
    name: 'Reto abdominal',
    shortLabel: 'Reto abdominal',
    functionDescription:
      'Reto abdominal: realiza a flexão da coluna para frente e auxilia na estabilização da pelve e das costelas.',
  },
  obliquos: {
    id: 'obliquos',
    category: 'CORE',
    name: 'Oblíquos internos e externos',
    shortLabel: 'Oblíquos',
    functionDescription:
      'Oblíquos: realizam rotação, inclinação lateral e controle anti-rotação do tronco, protegendo a cintura.',
  },
  transverso_abdominal: {
    id: 'transverso_abdominal',
    category: 'CORE',
    name: 'Transverso abdominal',
    shortLabel: 'Transverso abdominal',
    functionDescription:
      'Transverso abdominal: atua como cinturão profundo do abdômen, comprimindo a parede abdominal e estabilizando a coluna.',
  },
  eretor_espinha: {
    id: 'eretor_espinha',
    category: 'CORE',
    name: 'Eretor da espinha (lombar)',
    shortLabel: 'Lombar (Eretor)',
    functionDescription:
      'Lombar (eretor da espinha): auxilia na extensão, sustentação ereta e estabilização da coluna vertebral.',
  },
  multifidos: {
    id: 'multifidos',
    category: 'CORE',
    name: 'Multífidos',
    shortLabel: 'Multífidos',
    functionDescription:
      'Multífidos: músculos profundos ao longo das vértebras que garantem estabilidade segmentar da coluna durante movimentos.',
  },
};

export interface ExerciseCategoryMeta {
  id: ExerciseCategory;
  code: ExerciseCategory;
  title: string;
  shortLabel: string;
  functionDescription: string;
  badgeClass: string;
  surfaceAccentClass: string;
  muscles: SpecificMuscleInfo[];
}

export const EXERCISE_CATEGORY_META: Record<ExerciseCategory, ExerciseCategoryMeta> = {
  PUSH: {
    id: 'PUSH',
    code: 'PUSH',
    title: 'Membros Superiores — Empurrar',
    shortLabel: 'Empurrar (PUSH)',
    functionDescription:
      'Reúne exercícios de empurrar cargas na horizontal ou acima da cabeça e extensões de cotovelo, fortalecendo peitoral, deltoides e tríceps.',
    badgeClass: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30',
    surfaceAccentClass: 'border-rose-500/35 hover:border-rose-500',
    muscles: [
      SPECIFIC_MUSCLE_META.peitoral,
      SPECIFIC_MUSCLE_META.deltoides,
      SPECIFIC_MUSCLE_META.triceps,
    ],
  },
  PULL: {
    id: 'PULL',
    code: 'PULL',
    title: 'Membros Superiores — Puxar',
    shortLabel: 'Puxar (PULL)',
    functionDescription:
      'Concentra movimentos de puxada vertical e remadas que melhoram postura, força das costas, retração escapular e flexão dos braços.',
    badgeClass: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30',
    surfaceAccentClass: 'border-sky-500/35 hover:border-sky-500',
    muscles: [
      SPECIFIC_MUSCLE_META.latissimo_dorso,
      SPECIFIC_MUSCLE_META.trapezio,
      SPECIFIC_MUSCLE_META.romboides,
      SPECIFIC_MUSCLE_META.biceps,
      SPECIFIC_MUSCLE_META.braquial_braquiorradial,
    ],
  },
  LEGS: {
    id: 'LEGS',
    code: 'LEGS',
    title: 'Membros Inferiores',
    shortLabel: 'Pernas (LEGS)',
    functionDescription:
      'Engloba padrões de agachar, estender o quadril e isolar joelho, tornozelo e quadril para força, mobilidade e proteção articular.',
    badgeClass: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
    surfaceAccentClass: 'border-emerald-500/35 hover:border-emerald-500',
    muscles: [
      SPECIFIC_MUSCLE_META.quadriceps,
      SPECIFIC_MUSCLE_META.isquiotibiais,
      SPECIFIC_MUSCLE_META.gluteos,
      SPECIFIC_MUSCLE_META.panturrilhas,
      SPECIFIC_MUSCLE_META.adutores_abdutores,
    ],
  },
  CORE: {
    id: 'CORE',
    code: 'CORE',
    title: 'Core',
    shortLabel: 'Core (CORE)',
    functionDescription:
      'Trabalha o cinturão central do corpo para estabilizar a coluna vertebral, proteger a lombar e transferir força com segurança.',
    badgeClass: 'bg-cyan-500/15 text-cyan-800 dark:text-cyan-300 border-cyan-500/30',
    surfaceAccentClass: 'border-cyan-500/35 hover:border-cyan-500',
    muscles: [
      SPECIFIC_MUSCLE_META.reto_abdominal,
      SPECIFIC_MUSCLE_META.obliquos,
      SPECIFIC_MUSCLE_META.transverso_abdominal,
      SPECIFIC_MUSCLE_META.eretor_espinha,
      SPECIFIC_MUSCLE_META.multifidos,
    ],
  },
};

export function inferDefaultCategory(muscleGroup: MuscleGroup, primaryMuscle = ''): ExerciseCategory {
  const pm = primaryMuscle.toLowerCase();
  if (pm.includes('lombar')) return 'CORE';
  if (pm.includes('trapézio') || pm.includes('trapezio') || pm.includes('bíceps') || pm.includes('biceps')) {
    return 'PULL';
  }
  switch (muscleGroup) {
    case 'peito':
    case 'ombros':
      return 'PUSH';
    case 'costas':
      return 'PULL';
    case 'bracos':
      return pm.includes('tríceps') || pm.includes('triceps') ? 'PUSH' : 'PULL';
    case 'pernas':
      return 'LEGS';
    case 'abdomen':
    default:
      return 'CORE';
  }
}

export function inferDefaultSpecificMuscles(
  category: ExerciseCategory,
  primaryMuscle = '',
): SpecificMuscleId[] {
  const pm = primaryMuscle.toLowerCase();
  if (category === 'PUSH') {
    if (pm.includes('peitoral')) return ['peitoral', 'triceps'];
    if (pm.includes('tríceps') || pm.includes('triceps')) return ['triceps'];
    return ['deltoides', 'triceps'];
  }
  if (category === 'PULL') {
    if (pm.includes('trapézio') || pm.includes('trapezio')) return ['trapezio'];
    if (pm.includes('romboides')) return ['romboides', 'trapezio'];
    if (pm.includes('braquiorradial') || pm.includes('braquial')) return ['braquial_braquiorradial', 'biceps'];
    if (pm.includes('bíceps') || pm.includes('biceps')) return ['biceps'];
    return ['latissimo_dorso', 'romboides', 'biceps'];
  }
  if (category === 'LEGS') {
    if (pm.includes('posterior') || pm.includes('isquio')) return ['isquiotibiais', 'gluteos'];
    if (pm.includes('panturrilha') || pm.includes('gêmeos') || pm.includes('sóleo')) return ['panturrilhas'];
    if (pm.includes('adutor') || pm.includes('abdutor')) return ['adutores_abdutores', 'gluteos'];
    if (pm.includes('glúteo') || pm.includes('gluteo')) return ['gluteos', 'quadriceps'];
    return ['quadriceps', 'gluteos'];
  }
  if (pm.includes('oblíquo') || pm.includes('obliquo')) return ['obliquos', 'reto_abdominal'];
  if (pm.includes('transverso')) return ['transverso_abdominal', 'eretor_espinha'];
  if (pm.includes('lombar') || pm.includes('eretor') || pm.includes('multífido')) {
    return ['eretor_espinha', 'multifidos'];
  }
  return ['reto_abdominal', 'transverso_abdominal'];
}

export const ExerciseSchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1),
  name: z.string().min(2),
  popularNames: z.array(z.string()).default([]),
  muscleGroup: z.enum(MUSCLE_GROUPS),
  category: z.enum(EXERCISE_CATEGORIES),
  specificMuscles: z.array(z.enum(SPECIFIC_MUSCLES)).min(1),
  primaryMuscle: z.string().min(2),
  secondaryMuscles: z.array(z.string()).default([]),
  equipment: z.enum(EQUIPMENTS),
  difficulty: z.enum(DIFFICULTIES).default('iniciante'),

  /** Função biomecânica e objetivo principal do exercício */
  functionObjective: z.string().min(12),
  /** Prescrição padrão recomendada exibida nos detalhes do exercício */
  recommendedSets: z.number().int().min(1).max(10).default(3),
  recommendedReps: z.string().min(1).max(24).default('10-12'),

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
