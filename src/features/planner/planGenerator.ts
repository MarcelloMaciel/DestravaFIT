import type {
  Difficulty,
  Equipment,
  Exercise,
  ExerciseCategory,
  JointConcern,
  MuscleGroup,
  SpecificMuscleId,
} from '@/domain/models/exercise';
import {
  CARDIO_INTENSITY_META,
  CARDIO_MODALITY_META,
  type CardioIntensity,
  type CardioModality,
  type CardioPrescription,
  type PlanItemProgress,
  type Workout,
  type WorkoutExerciseItem,
} from '@/domain/models/workout';

export type PlanGoal =
  | 'hipertrofia'
  | 'emagrecimento'
  | 'forca'
  | 'condicionamento'
  | 'manutencao'
  | 'saude_adaptacao'
  | 'gluteos_pernas'
  | 'superiores_postura';

export type EquipmentAccess =
  | 'academia_completa'
  | 'preferencia_maquinas'
  | 'pesos_livres'
  | 'halteres_casa'
  | 'peso_corporal';

export type JointProtection = 'nenhuma' | JointConcern;

export type CardioMode = 'nenhum' | 'leve' | 'moderado' | 'intenso' | 'personalizado';

export type PriorityMuscleKey =
  | 'peitoral'
  | 'costas'
  | 'ombros'
  | 'biceps'
  | 'triceps'
  | 'quadriceps'
  | 'isquiotibiais'
  | 'gluteos'
  | 'panturrilhas'
  | 'core';

export interface UserPlanProfile {
  goal: PlanGoal;
  level: Difficulty;
  daysPerWeek: 2 | 3 | 4 | 5;
  equipmentAccess: EquipmentAccess;
  sessionMinutes: 30 | 45 | 60 | 75 | 90;
  jointProtection: JointProtection;
  /** Configuração opcional do sistema inteligente de cardio */
  cardioMode?: CardioMode;
  customCardioMinutes?: number;
  preferredCardioModalities?: CardioModality[];
  /** Músculos prioritários escolhidos pelo usuário */
  priorityMuscles?: PriorityMuscleKey[];
}

export interface WeeklyScheduleSlot {
  dayLabel: string;
  fullDayLabel?: string;
  workoutIndex: number | null; // null = Descanso / Caminhada leve
  label: string;
}

export interface GeneratedPlan {
  id: string;
  title: string;
  summary: string;
  strategyNotes: string[];
  recoveryWarnings?: string[];
  profile: UserPlanProfile;
  workouts: Workout[];
  weeklySchedule: WeeklyScheduleSlot[];
  estimatedMinutesPerSession: number;
  planProgress?: Record<string, Record<string, PlanItemProgress>>;
  createdAt: string;
}

export const WEEKDAYS_FULL = [
  { short: 'Seg', full: 'Segunda-feira' },
  { short: 'Ter', full: 'Terça-feira' },
  { short: 'Qua', full: 'Quarta-feira' },
  { short: 'Qui', full: 'Quinta-feira' },
  { short: 'Sex', full: 'Sexta-feira' },
  { short: 'Sáb', full: 'Sábado' },
  { short: 'Dom', full: 'Domingo' },
] as const;

export const PLAN_GOAL_META: Record<
  PlanGoal,
  { label: string; shortLabel: string; description: string; badge: string }
> = {
  hipertrofia: {
    label: 'Hipertrofia (Ganho de Massa)',
    shortLabel: 'Hipertrofia',
    description: 'Volume equilibrado (8–12 reps) para desenvolver músculos com recuperação planejada.',
    badge: 'Massa muscular',
  },
  emagrecimento: {
    label: 'Emagrecimento',
    shortLabel: 'Emagrecimento',
    description: 'Combina musculação metabólica e cardio moderado (20–35 min) para alto gasto calórico.',
    badge: 'Queima calórica',
  },
  forca: {
    label: 'Ganho de Força',
    shortLabel: 'Força',
    description: 'Ênfase em compostos multiarticulares (5–8 reps), descansos longos e cardio leve.',
    badge: 'Progressão',
  },
  condicionamento: {
    label: 'Condicionamento Físico',
    shortLabel: 'Condicionamento',
    description: 'Resistência muscular e cardiovascular integrada (20–40 min de cardio ajustado).',
    badge: 'Fôlego & Energia',
  },
  manutencao: {
    label: 'Manutenção',
    shortLabel: 'Manutenção',
    description: 'Rotina sustentável para preservar massa magra, saúde articular e disposição.',
    badge: 'Equilíbrio',
  },
  saude_adaptacao: {
    label: 'Começar do Zero & Adaptação',
    shortLabel: 'Adaptação',
    description: 'Movimentos seguros e didáticos para criar hábito e aprender postura sem sustos.',
    badge: 'Ideal 1ª vez',
  },
  gluteos_pernas: {
    label: 'Foco Glúteos & Pernas',
    shortLabel: 'Glúteos & Pernas',
    description: 'Ênfase em glúteos, coxas e posterior, mantendo superiores e core equilibrados.',
    badge: 'Inferiores',
  },
  superiores_postura: {
    label: 'Superiores & Postura',
    shortLabel: 'Superiores',
    description: 'Foco em peito, costas fortes, ombros saudáveis, braços definidos e alinhamento postural.',
    badge: 'Postura & Força',
  },
};

export const EQUIPMENT_ACCESS_META: Record<
  EquipmentAccess,
  { label: string; description: string }
> = {
  academia_completa: {
    label: 'Ambos (Máquinas e Pesos Livres)',
    description: 'Combina máquinas guiadas, halteres, barras e peso corporal.',
  },
  preferencia_maquinas: {
    label: 'Preferência por Máquinas',
    description: 'Prioriza aparelhos guiados e polias (ótimo para controle e segurança).',
  },
  pesos_livres: {
    label: 'Pesos Livres (Halteres e Barras)',
    description: 'Foca em halteres, barras e peso corporal sem depender de máquinas.',
  },
  halteres_casa: {
    label: 'Halteres + Peso Corporal',
    description: 'Perfeito para academia de condomínio ou treino em casa com halteres.',
  },
  peso_corporal: {
    label: 'Apenas Peso Corporal',
    description: 'Zero equipamentos — treine em casa, no parque ou viajando.',
  },
};

export const JOINT_PROTECTION_META: Record<
  JointProtection,
  { label: string; detail: string }
> = {
  nenhuma: {
    label: 'Sem restrições',
    detail: 'Catálogo completo liberado conforme seu nível.',
  },
  joelhos: {
    label: 'Proteger joelhos',
    detail: 'Evita agachamentos profundos/impacto; prioriza ponte, flexoras e máquinas suaves.',
  },
  lombar: {
    label: 'Proteger lombar',
    detail: 'Evita cargas livres curvadas; prioriza máquinas apoiadas e core estabilizador.',
  },
  ombros: {
    label: 'Proteger ombros',
    detail: 'Evita pressões pesadas acima da cabeça; prioriza ângulos seguros e postura.',
  },
};

export const CARDIO_MODE_META: Record<
  CardioMode,
  { label: string; description: string }
> = {
  nenhum: {
    label: 'Não incluir cardio',
    description: 'Foco 100% no treino de musculação.',
  },
  leve: {
    label: 'Cardio leve',
    description: 'Caminhada ou bike em ritmo confortável, preservando máxima recuperação.',
  },
  moderado: {
    label: 'Cardio moderado',
    description: 'Ritmo constante (zona aeróbica) ajustado ao seu objetivo e tempo.',
  },
  intenso: {
    label: 'Cardio intenso',
    description: 'Treino cardiovascular vigoroso ou intervalado para condicionamento e gasto.',
  },
  personalizado: {
    label: 'Cardio personalizado',
    description: 'Escolha você mesmo a duração média e as modalidades preferidas.',
  },
};

export const PRIORITY_MUSCLE_META: Record<
  PriorityMuscleKey,
  { label: string; specificMuscles: SpecificMuscleId[] }
> = {
  peitoral: { label: 'Peitoral', specificMuscles: ['peitoral'] },
  costas: { label: 'Costas', specificMuscles: ['latissimo_dorso', 'romboides', 'trapezio'] },
  ombros: { label: 'Ombros', specificMuscles: ['deltoides', 'trapezio'] },
  biceps: { label: 'Bíceps', specificMuscles: ['biceps', 'braquial_braquiorradial'] },
  triceps: { label: 'Tríceps', specificMuscles: ['triceps'] },
  quadriceps: { label: 'Quadríceps', specificMuscles: ['quadriceps'] },
  isquiotibiais: { label: 'Posterior', specificMuscles: ['isquiotibiais'] },
  gluteos: { label: 'Glúteos', specificMuscles: ['gluteos', 'adutores_abdutores'] },
  panturrilhas: { label: 'Panturrilhas', specificMuscles: ['panturrilhas'] },
  core: {
    label: 'Core / Abdômen',
    specificMuscles: ['reto_abdominal', 'obliquos', 'transverso_abdominal', 'eretor_espinha', 'multifidos'],
  },
};

interface MuscleSlotSpec {
  label: string;
  specificMuscles: SpecificMuscleId[];
  allowedCategories?: ExerciseCategory[];
  allowedMuscleGroups?: MuscleGroup[];
  priorityKey: PriorityMuscleKey;
}

interface DayBlueprint {
  code: string;
  roleKey: string;
  name: string;
  focusDescription: string;
  workedMuscles: string[];
  isLegHeavy: boolean;
  slots: MuscleSlotSpec[];
}

const SLOTS = {
  peito: {
    label: 'Peito',
    specificMuscles: ['peitoral'],
    allowedCategories: ['PUSH'],
    allowedMuscleGroups: ['peito'],
    priorityKey: 'peitoral',
  } as MuscleSlotSpec,
  costas: {
    label: 'Costas',
    specificMuscles: ['latissimo_dorso', 'romboides'],
    allowedCategories: ['PULL'],
    allowedMuscleGroups: ['costas'],
    priorityKey: 'costas',
  } as MuscleSlotSpec,
  trapezio: {
    label: 'Trapézio',
    specificMuscles: ['trapezio'],
    allowedCategories: ['PULL'],
    allowedMuscleGroups: ['ombros', 'costas'],
    priorityKey: 'ombros',
  } as MuscleSlotSpec,
  ombros: {
    label: 'Ombros',
    specificMuscles: ['deltoides'],
    allowedCategories: ['PUSH'],
    allowedMuscleGroups: ['ombros'],
    priorityKey: 'ombros',
  } as MuscleSlotSpec,
  biceps: {
    label: 'Bíceps',
    specificMuscles: ['biceps', 'braquial_braquiorradial'],
    allowedCategories: ['PULL'],
    allowedMuscleGroups: ['bracos'],
    priorityKey: 'biceps',
  } as MuscleSlotSpec,
  triceps: {
    label: 'Tríceps',
    specificMuscles: ['triceps'],
    allowedCategories: ['PUSH'],
    allowedMuscleGroups: ['bracos'],
    priorityKey: 'triceps',
  } as MuscleSlotSpec,
  quadriceps: {
    label: 'Quadríceps',
    specificMuscles: ['quadriceps'],
    allowedCategories: ['LEGS'],
    allowedMuscleGroups: ['pernas'],
    priorityKey: 'quadriceps',
  } as MuscleSlotSpec,
  posterior: {
    label: 'Posterior de Coxa',
    specificMuscles: ['isquiotibiais'],
    allowedCategories: ['LEGS'],
    allowedMuscleGroups: ['pernas'],
    priorityKey: 'isquiotibiais',
  } as MuscleSlotSpec,
  gluteos: {
    label: 'Glúteos',
    specificMuscles: ['gluteos'],
    allowedCategories: ['LEGS'],
    allowedMuscleGroups: ['pernas'],
    priorityKey: 'gluteos',
  } as MuscleSlotSpec,
  adutoresAbdutores: {
    label: 'Adutores e Abdutores',
    specificMuscles: ['adutores_abdutores'],
    allowedCategories: ['LEGS'],
    allowedMuscleGroups: ['pernas'],
    priorityKey: 'gluteos',
  } as MuscleSlotSpec,
  panturrilha: {
    label: 'Panturrilhas',
    specificMuscles: ['panturrilhas'],
    allowedCategories: ['LEGS'],
    allowedMuscleGroups: ['pernas'],
    priorityKey: 'panturrilhas',
  } as MuscleSlotSpec,
  core: {
    label: 'Core',
    specificMuscles: [
      'reto_abdominal',
      'obliquos',
      'transverso_abdominal',
      'eretor_espinha',
      'multifidos',
    ],
    allowedCategories: ['CORE'],
    allowedMuscleGroups: ['abdomen', 'costas'],
    priorityKey: 'core',
  } as MuscleSlotSpec,
};

function getAllowedEquipments(access: EquipmentAccess): Equipment[] {
  switch (access) {
    case 'peso_corporal':
      return ['peso_corporal'];
    case 'halteres_casa':
      return ['halteres', 'peso_corporal'];
    case 'pesos_livres':
      return ['halteres', 'barra', 'peso_corporal'];
    case 'preferencia_maquinas':
      return ['maquinas', 'peso_corporal', 'halteres'];
    case 'academia_completa':
    default:
      return ['maquinas', 'halteres', 'barra', 'peso_corporal'];
  }
}

export function buildCardioPrescription(
  profile: UserPlanProfile,
  isLegHeavyDay: boolean,
  dayIndex: number,
): CardioPrescription {
  const mode: CardioMode = profile.cardioMode ?? 'moderado';

  if (mode === 'nenhum') {
    return {
      enabled: false,
      modality: 'caminhada',
      intensity: 'leve',
      durationMinutes: 0,
      timing: 'apos_musculacao',
      rationale: 'Sem cardio programado — foco integral em musculação e recuperação.',
    };
  }

  // Tempo base recomendado por objetivo
  let targetMinutes = 20;
  let recommendedIntensity: CardioIntensity = 'moderada';
  let rationale = '';

  switch (profile.goal) {
    case 'hipertrofia':
    case 'gluteos_pernas':
    case 'superiores_postura':
      targetMinutes = profile.level === 'iniciante' ? 12 : 15;
      recommendedIntensity = 'leve';
      rationale =
        'Duração curta (10–20 min) para estimular saúde cardiovascular sem prejudicar hipertrofia e recuperação.';
      break;
    case 'emagrecimento':
      targetMinutes = profile.level === 'iniciante' ? 20 : profile.level === 'intermediario' ? 25 : 30;
      recommendedIntensity = 'moderada';
      rationale =
        '20–35 min em ritmo moderado após a musculação para elevar gasto calórico mantendo massa magra.';
      break;
    case 'forca':
      targetMinutes = 12;
      recommendedIntensity = 'leve';
      rationale =
        'Cardio curto e leve (10–15 min) para preservar estoque energético e desempenho máximo nas cargas.';
      break;
    case 'condicionamento':
      targetMinutes = profile.level === 'iniciante' ? 20 : profile.level === 'intermediario' ? 28 : 35;
      recommendedIntensity = profile.level === 'avancado' ? 'intensa' : 'moderada';
      rationale =
        '20–40 min progressivos ajustados ao seu nível para elevar capacidade cardiorrespiratória.';
      break;
    case 'manutencao':
    case 'saude_adaptacao':
    default:
      targetMinutes = profile.level === 'iniciante' ? 15 : 22;
      recommendedIntensity = 'leve';
      rationale =
        '15–30 min sustentáveis para saúde do coração, humor e condicionamento diário.';
      break;
  }

  // Sobrescreve conforme modo escolhido explicitamente pelo usuário
  if (mode === 'leve') {
    recommendedIntensity = 'leve';
    targetMinutes = Math.min(targetMinutes, 20);
  } else if (mode === 'moderado') {
    recommendedIntensity = 'moderada';
  } else if (mode === 'intenso') {
    recommendedIntensity = profile.level === 'iniciante' ? 'moderada' : 'intensa';
    targetMinutes = Math.max(targetMinutes, 20);
  } else if (mode === 'personalizado' && profile.customCardioMinutes) {
    targetMinutes = Math.max(5, Math.min(60, profile.customCardioMinutes));
  }

  // Adapta ao tempo total disponível na sessão (não sacrifica toda a musculação em sessões de 30 min)
  const maxCardioRatio = profile.goal === 'condicionamento' || profile.goal === 'emagrecimento' ? 0.45 : 0.35;
  const maxAllowedByTime = Math.max(10, Math.round(profile.sessionMinutes * maxCardioRatio));
  targetMinutes = Math.min(targetMinutes, maxAllowedByTime);

  // Proteção articular / recuperação em dia pesado de pernas
  if (isLegHeavyDay && (profile.goal === 'hipertrofia' || profile.goal === 'forca')) {
    targetMinutes = Math.max(10, Math.min(targetMinutes, 15));
    recommendedIntensity = 'leve';
    rationale = 'Cardio leve pós-treino de pernas para soltar a musculatura sem sobrecarregar recuperação.';
  }

  // Escolha inteligente de modalidade
  const defaultModalities: CardioModality[] =
    profile.jointProtection === 'joelhos'
      ? ['bicicleta', 'eliptico', 'caminhada']
      : isLegHeavyDay
        ? ['bicicleta', 'caminhada', 'eliptico']
        : profile.goal === 'emagrecimento' || profile.goal === 'condicionamento'
          ? ['esteira', 'escada', 'bicicleta', 'eliptico', 'corrida']
          : ['caminhada', 'bicicleta', 'eliptico', 'esteira'];

  const pool =
    profile.preferredCardioModalities && profile.preferredCardioModalities.length > 0
      ? profile.preferredCardioModalities
      : defaultModalities;

  // Evita corrida/escada quando há proteção de joelhos caso haja alternativa
  const safePool =
    profile.jointProtection === 'joelhos'
      ? pool.filter((m) => m !== 'corrida' && m !== 'escada')
      : pool;
  const effectivePool = safePool.length > 0 ? safePool : pool;
  const modality = effectivePool[dayIndex % effectivePool.length];

  return {
    enabled: true,
    modality,
    intensity: recommendedIntensity,
    durationMinutes: targetMinutes,
    timing: 'apos_musculacao',
    rationale,
  };
}

export function formatCardioSummary(cardio?: CardioPrescription | null): string {
  if (!cardio || !cardio.enabled || cardio.durationMinutes <= 0) {
    return 'Sem cardio programado para esta sessão.';
  }
  const modLabel = CARDIO_MODALITY_META[cardio.modality]?.label ?? cardio.modality;
  const intLabel = CARDIO_INTENSITY_META[cardio.intensity]?.label.toLowerCase() ?? cardio.intensity;
  return `${cardio.durationMinutes} minutos de ${modLabel.toLowerCase()} (intensidade ${intLabel}).`;
}

export function estimateStrengthMinutes(items: WorkoutExerciseItem[]): number {
  if (items.length === 0) return 0;
  const totalSeconds = items.reduce((acc, item) => {
    const workSecPerSet = 45;
    const transitionSec = 35;
    return acc + item.sets * (workSecPerSet + item.restSeconds) + transitionSec;
  }, 0);
  return Math.max(8, Math.round(totalSeconds / 60));
}

function getTargetExerciseCount(
  profile: UserPlanProfile,
  cardioMinutes: number,
  maxSlotsAvailable: number,
): number {
  const strengthBudget = Math.max(18, profile.sessionMinutes - cardioMinutes);
  let targetByTime: number;

  if (strengthBudget <= 22) {
    targetByTime = 4;
  } else if (strengthBudget <= 34) {
    targetByTime = 5;
  } else if (strengthBudget <= 46) {
    targetByTime = 6;
  } else if (strengthBudget <= 58) {
    targetByTime = 7;
  } else if (strengthBudget <= 70) {
    targetByTime = 8;
  } else {
    targetByTime = 9;
  }

  // Iniciantes não recebem volume excessivo mesmo com janelas grandes
  if (profile.level === 'iniciante') {
    targetByTime = Math.min(targetByTime, profile.sessionMinutes >= 75 ? 7 : 6);
  } else if (profile.level === 'intermediario') {
    targetByTime = Math.min(targetByTime, 8);
  }

  // Garante mínimo de 4 exercícios para sessões >= 40 min
  const minCount = profile.sessionMinutes >= 45 ? 4 : 3;
  return Math.max(minCount, Math.min(maxSlotsAvailable, targetByTime));
}

function getPrescription(goal: PlanGoal, level: Difficulty, exercise: Exercise, isPriority: boolean) {
  const isCompound = ['agachar', 'empurrar', 'puxar', 'quadril'].includes(
    exercise.movementPattern,
  );
  const isIsometric =
    exercise.slug.includes('prancha') || exercise.slug.includes('superman');

  if (isIsometric) {
    const duration =
      level === 'iniciante' ? '30s' : level === 'intermediario' ? '40s' : '50s';
    return {
      sets: 3,
      reps: duration,
      restSeconds: 45,
      notes: 'Mantenha respiração contínua e coluna alinhada.',
    };
  }

  const priorityBonus = isPriority && level !== 'iniciante' ? 1 : 0;

  switch (goal) {
    case 'emagrecimento':
      return {
        sets: 3,
        reps: '12-15',
        restSeconds: isCompound ? 60 : 45,
        notes: 'Ritmo constante com descansos curtos para manter gasto calórico elevado.',
      };
    case 'condicionamento':
      return {
        sets: 3,
        reps: '12-15',
        restSeconds: isCompound ? 50 : 40,
        notes: 'Execução fluida mantendo frequência cardíaca ativa e postura firme.',
      };
    case 'forca':
      return {
        sets: Math.min(5, (isCompound ? 4 : 3) + priorityBonus),
        reps: isCompound ? '5-8' : '8-10',
        restSeconds: isCompound ? 120 : 90,
        notes: 'Técnica precisa e cargas progressivas respeitando o descanso completo.',
      };
    case 'hipertrofia':
      return {
        sets: Math.min(5, (isCompound && level !== 'iniciante' ? 4 : 3) + priorityBonus),
        reps: isCompound ? '8-12' : '10-12',
        restSeconds: isCompound ? 90 : 60,
        notes: 'Controle a fase excêntrica (2–3 segundos) sentindo o músculo principal.',
      };
    case 'manutencao':
      return {
        sets: 3,
        reps: '10-12',
        restSeconds: 60,
        notes: 'Volume sustentável focado em consistência semanal e conforto articular.',
      };
    case 'gluteos_pernas':
      return {
        sets: Math.min(5, (exercise.muscleGroup === 'pernas' && isCompound ? 4 : 3) + priorityBonus),
        reps: exercise.muscleGroup === 'pernas' ? '10-12' : '12',
        restSeconds: exercise.muscleGroup === 'pernas' ? 90 : 60,
        notes:
          exercise.muscleGroup === 'pernas'
            ? 'Segure 1 segundo no ponto de maior contração do glúteo/coxa.'
            : 'Movimento controlado para equilibrar postura e tronco.',
      };
    case 'superiores_postura':
      return {
        sets: 3 + priorityBonus,
        reps: '10-12',
        restSeconds: 60,
        notes:
          exercise.muscleGroup === 'costas' || exercise.muscleGroup === 'ombros'
            ? 'Aproxime as escápulas e mantenha ombros longe das orelhas.'
            : 'Controle a execução sem usar impulso.',
      };
    case 'saude_adaptacao':
    default:
      return {
        sets: 3,
        reps: '12',
        restSeconds: 60,
        notes: 'Comece leve para dominar o movimento com conforto articular.',
      };
  }
}

function getPrioritySlots(priorities: PriorityMuscleKey[], allowed: PriorityMuscleKey[]): MuscleSlotSpec[] {
  const slotByPriority: Record<PriorityMuscleKey, MuscleSlotSpec> = {
    peitoral: SLOTS.peito,
    costas: SLOTS.costas,
    ombros: SLOTS.ombros,
    biceps: SLOTS.biceps,
    triceps: SLOTS.triceps,
    quadriceps: SLOTS.quadriceps,
    isquiotibiais: SLOTS.posterior,
    gluteos: SLOTS.gluteos,
    panturrilhas: SLOTS.panturrilha,
    core: SLOTS.core,
  };

  return priorities
    .filter((p) => allowed.includes(p))
    .map((p) => slotByPriority[p]);
}

function buildBlueprints(profile: UserPlanProfile): DayBlueprint[] {
  const priorities = profile.priorityMuscles ?? [];
  const days = profile.daysPerWeek;

  if (days === 2) {
    return [
      {
        code: 'Treino A',
        roleKey: 'full_body_1',
        name: 'Treino A — Full Body 1',
        focusDescription:
          'Corpo inteiro: peito, costas, ombros, quadríceps, posterior de coxa, glúteos, bíceps, tríceps e core.',
        workedMuscles: [
          'Peito',
          'Costas',
          'Ombros',
          'Quadríceps',
          'Posterior de coxa',
          'Glúteos',
          'Bíceps',
          'Tríceps',
          'Core',
        ],
        isLegHeavy: true,
        slots: [
          SLOTS.quadriceps,
          SLOTS.peito,
          SLOTS.costas,
          SLOTS.posterior,
          SLOTS.ombros,
          SLOTS.gluteos,
          SLOTS.biceps,
          SLOTS.triceps,
          SLOTS.core,
        ],
      },
      {
        code: 'Treino B',
        roleKey: 'full_body_2',
        name: 'Treino B — Full Body 2',
        focusDescription:
          'Variação complementar sem repetir movimentos: peito, costas, ombros, pernas, glúteos, braços e core.',
        workedMuscles: ['Peito', 'Costas', 'Ombros', 'Pernas', 'Glúteos', 'Braços', 'Core'],
        isLegHeavy: true,
        slots: [
          SLOTS.gluteos,
          SLOTS.costas,
          SLOTS.peito,
          SLOTS.quadriceps,
          SLOTS.ombros,
          SLOTS.posterior,
          SLOTS.triceps,
          SLOTS.biceps,
          SLOTS.core,
        ],
      },
    ];
  }

  if (days === 3) {
    const complementaryExtras = getPrioritySlots(priorities, [
      'peitoral',
      'costas',
      'ombros',
      'biceps',
      'triceps',
      'gluteos',
      'quadriceps',
      'isquiotibiais',
      'panturrilhas',
      'core',
    ]);

    return [
      {
        code: 'Treino A',
        roleKey: 'upper_3d',
        name: 'Treino A — Membros Superiores',
        focusDescription:
          'Trabalho completo de peito, costas, ombros, bíceps e tríceps com recuperação otimizada.',
        workedMuscles: ['Peito', 'Costas', 'Ombros', 'Bíceps', 'Tríceps'],
        isLegHeavy: false,
        slots: [
          SLOTS.peito,
          SLOTS.costas,
          SLOTS.ombros,
          SLOTS.peito,
          SLOTS.costas,
          SLOTS.biceps,
          SLOTS.triceps,
          ...getPrioritySlots(priorities, ['peitoral', 'costas', 'ombros', 'biceps', 'triceps']),
        ],
      },
      {
        code: 'Treino B',
        roleKey: 'lower_3d',
        name: 'Treino B — Membros Inferiores',
        focusDescription:
          'Quadríceps, posterior de coxa, glúteos e panturrilhas com proteção articular.',
        workedMuscles: ['Quadríceps', 'Posterior de coxa', 'Glúteos', 'Panturrilhas'],
        isLegHeavy: true,
        slots: [
          SLOTS.quadriceps,
          SLOTS.posterior,
          SLOTS.gluteos,
          SLOTS.quadriceps,
          SLOTS.adutoresAbdutores,
          SLOTS.panturrilha,
          ...getPrioritySlots(priorities, ['quadriceps', 'isquiotibiais', 'gluteos', 'panturrilhas']),
        ],
      },
      {
        code: 'Treino C',
        roleKey: 'mixed_core_3d',
        name: 'Treino C — Misto & Core (Prioridades)',
        focusDescription:
          'Combinação equilibrada de superiores, inferiores e core reforçando músculos com menor volume semanal.',
        workedMuscles: ['Superiores', 'Inferiores', 'Core', 'Estabilizadores'],
        isLegHeavy: false,
        slots: [
          ...complementaryExtras,
          SLOTS.core,
          SLOTS.costas,
          SLOTS.gluteos,
          SLOTS.ombros,
          SLOTS.peito,
          SLOTS.biceps,
          SLOTS.triceps,
          SLOTS.core,
        ],
      },
    ];
  }

  if (days === 4) {
    return [
      {
        code: 'Treino A',
        roleKey: 'chest_triceps_4d',
        name: 'Treino A — Peito e Tríceps',
        focusDescription: 'Ênfase em peitoral maior/menor e extensão de cotovelo (tríceps braquial).',
        workedMuscles: ['Peito', 'Tríceps'],
        isLegHeavy: false,
        slots: [
          SLOTS.peito,
          SLOTS.peito,
          SLOTS.peito,
          SLOTS.triceps,
          SLOTS.triceps,
          SLOTS.peito,
          SLOTS.triceps,
          SLOTS.peito,
        ],
      },
      {
        code: 'Treino B',
        roleKey: 'back_biceps_4d',
        name: 'Treino B — Costas e Bíceps',
        focusDescription: 'Puxadas e remadas para dorsal, romboides, trapézio, bíceps e antebraços.',
        workedMuscles: ['Costas', 'Romboides', 'Trapézio', 'Bíceps'],
        isLegHeavy: false,
        slots: [
          SLOTS.costas,
          SLOTS.costas,
          SLOTS.costas,
          SLOTS.biceps,
          SLOTS.biceps,
          SLOTS.costas,
          SLOTS.biceps,
          SLOTS.trapezio,
        ],
      },
      {
        code: 'Treino C',
        roleKey: 'legs_4d',
        name: 'Treino C — Pernas Completas',
        focusDescription: 'Quadríceps, posterior de coxa, glúteos, adutores/abdutores e panturrilhas.',
        workedMuscles: ['Quadríceps', 'Posterior de coxa', 'Glúteos', 'Panturrilhas'],
        isLegHeavy: true,
        slots: [
          SLOTS.quadriceps,
          SLOTS.posterior,
          SLOTS.gluteos,
          SLOTS.quadriceps,
          SLOTS.adutoresAbdutores,
          SLOTS.panturrilha,
          SLOTS.posterior,
          SLOTS.gluteos,
        ],
      },
      {
        code: 'Treino D',
        roleKey: 'shoulders_core_4d',
        name: 'Treino D — Ombros e Core',
        focusDescription:
          'Deltoides anterior, lateral e posterior combinados com fortalecimento completo do core.',
        workedMuscles: ['Ombros (Deltoides)', 'Core (Abdômen e Lombar)'],
        isLegHeavy: false,
        slots: [
          SLOTS.ombros,
          SLOTS.ombros,
          SLOTS.core,
          SLOTS.ombros,
          SLOTS.core,
          SLOTS.ombros,
          SLOTS.core,
          SLOTS.core,
        ],
      },
    ];
  }

  // 5 dias — Divisão Completa
  const day5Extras = getPrioritySlots(priorities, [
    'peitoral',
    'costas',
    'biceps',
    'triceps',
    'ombros',
    'core',
  ]);

  return [
    {
      code: 'Treino A',
      roleKey: 'chest_triceps_5d',
      name: 'Treino A — Peito e Tríceps',
      focusDescription: 'Peitoral completo em ângulos variados e tríceps braquial.',
      workedMuscles: ['Peito', 'Tríceps'],
      isLegHeavy: false,
      slots: [
        SLOTS.peito,
        SLOTS.peito,
        SLOTS.peito,
        SLOTS.triceps,
        SLOTS.triceps,
        SLOTS.peito,
        SLOTS.triceps,
        SLOTS.peito,
      ],
    },
    {
      code: 'Treino B',
      roleKey: 'back_biceps_5d',
      name: 'Treino B — Costas e Bíceps',
      focusDescription: 'Latíssimo do dorso, romboides e flexores do cotovelo (bíceps/braquial).',
      workedMuscles: ['Costas', 'Romboides', 'Bíceps'],
      isLegHeavy: false,
      slots: [
        SLOTS.costas,
        SLOTS.costas,
        SLOTS.costas,
        SLOTS.biceps,
        SLOTS.biceps,
        SLOTS.costas,
        SLOTS.biceps,
        SLOTS.biceps,
      ],
    },
    {
      code: 'Treino C',
      roleKey: 'legs_5d',
      name: 'Treino C — Pernas Completas',
      focusDescription: 'Quadríceps, posterior de coxa, glúteos e panturrilhas com equilíbrio articular.',
      workedMuscles: ['Quadríceps', 'Posterior de coxa', 'Glúteos', 'Panturrilhas'],
      isLegHeavy: true,
      slots: [
        SLOTS.quadriceps,
        SLOTS.posterior,
        SLOTS.gluteos,
        SLOTS.quadriceps,
        SLOTS.adutoresAbdutores,
        SLOTS.panturrilha,
        SLOTS.posterior,
        SLOTS.gluteos,
      ],
    },
    {
      code: 'Treino D',
      roleKey: 'shoulders_traps_5d',
      name: 'Treino D — Ombros e Trapézio',
      focusDescription: 'Deltoides (anterior, lateral e posterior) e estabilização escapular do trapézio.',
      workedMuscles: ['Ombros (Deltoides)', 'Trapézio'],
      isLegHeavy: false,
      slots: [
        SLOTS.ombros,
        SLOTS.ombros,
        SLOTS.trapezio,
        SLOTS.ombros,
        SLOTS.ombros,
        SLOTS.trapezio,
        SLOTS.ombros,
        SLOTS.trapezio,
      ],
    },
    {
      code: 'Treino E',
      roleKey: 'upper_arms_core_5d',
      name: 'Treino E — Complementar: Superiores, Braços & Core',
      focusDescription:
        'Reforço complementar de membros superiores, braços e core priorizando estímulos de menor volume.',
      workedMuscles: ['Superiores', 'Bíceps', 'Tríceps', 'Core'],
      isLegHeavy: false,
      slots: [
        ...day5Extras,
        SLOTS.core,
        SLOTS.costas,
        SLOTS.peito,
        SLOTS.biceps,
        SLOTS.triceps,
        SLOTS.core,
        SLOTS.core,
        SLOTS.biceps,
      ],
    },
  ];
}

export function buildDefaultWeeklySchedule(
  days: 2 | 3 | 4 | 5,
  workouts: Workout[],
): WeeklyScheduleSlot[] {
  const activeIndicesByFreq: Record<2 | 3 | 4 | 5, number[]> = {
    2: [0, 3], // Seg, Qui (Full Body com 72h de intervalo)
    3: [0, 2, 4], // Seg, Qua, Sex
    4: [0, 1, 3, 4], // Seg, Ter, Qui, Sex
    5: [0, 1, 2, 3, 4], // Seg, Ter, Qua, Qui, Sex
  };

  const activeIndices = activeIndicesByFreq[days];
  let wkCursor = 0;

  return WEEKDAYS_FULL.map((day, idx) => {
    if (activeIndices.includes(idx) && workouts[wkCursor]) {
      const assignedIdx = wkCursor++;
      return {
        dayLabel: day.short,
        fullDayLabel: day.full,
        workoutIndex: assignedIdx,
        label: workouts[assignedIdx].name.split('—')[0].trim(),
      };
    }
    return {
      dayLabel: day.short,
      fullDayLabel: day.full,
      workoutIndex: null,
      label: idx === 6 ? 'Descanso' : 'Descanso ativo',
    };
  });
}

export function analyzeScheduleRecovery(
  weeklySchedule: WeeklyScheduleSlot[],
  workouts: Workout[],
  catalogById: Record<string, Exercise>,
): string[] {
  const warnings: string[] = [];

  for (let i = 0; i < weeklySchedule.length - 1; i++) {
    const currSlot = weeklySchedule[i];
    const nextSlot = weeklySchedule[i + 1];
    if (currSlot.workoutIndex === null || nextSlot.workoutIndex === null) continue;

    const wkA = workouts[currSlot.workoutIndex];
    const wkB = workouts[nextSlot.workoutIndex];
    if (!wkA || !wkB) continue;

    const getPrimaryMuscles = (wk: Workout) => {
      const set = new Set<SpecificMuscleId>();
      wk.items.forEach((item) => {
        const ex = catalogById[item.exerciseId];
        if (ex && ex.specificMuscles[0]) {
          set.add(ex.specificMuscles[0]);
        }
      });
      return set;
    };

    const setA = getPrimaryMuscles(wkA);
    const setB = getPrimaryMuscles(wkB);

    const heavyOverlap = ['peitoral', 'latissimo_dorso', 'quadriceps', 'isquiotibiais', 'gluteos'].filter(
      (m) => setA.has(m as SpecificMuscleId) && setB.has(m as SpecificMuscleId),
    );

    if (heavyOverlap.length >= 2) {
      warnings.push(
        `${currSlot.dayLabel} e ${nextSlot.dayLabel}: treinos seguidos estimulam grandes grupos semelhantes. Se possível, intercale um dia de descanso.`,
      );
    }
  }

  return warnings;
}

function matchesSlotStrict(ex: Exercise, slot: MuscleSlotSpec): boolean {
  const hasSpecific = slot.specificMuscles.some((m) => ex.specificMuscles.includes(m));
  if (!hasSpecific) return false;
  if (slot.allowedCategories && !slot.allowedCategories.includes(ex.category)) {
    return false;
  }
  if (slot.allowedMuscleGroups && !slot.allowedMuscleGroups.includes(ex.muscleGroup)) {
    return false;
  }
  return true;
}

function matchesSlotFallback(ex: Exercise, slot: MuscleSlotSpec): boolean {
  if (slot.specificMuscles.some((m) => ex.specificMuscles.includes(m))) {
    return true;
  }
  // Para setup extremamente restrito (ex.: apenas peso corporal em ombros/trapézio), aceita sinergistas da mesma região
  const sec = ex.secondaryMuscles.join(' ').toLowerCase();
  if (slot.priorityKey === 'ombros' && (sec.includes('ombro') || sec.includes('deltóide') || sec.includes('trapézio'))) {
    return true;
  }
  if (slot.priorityKey === 'biceps' && (sec.includes('bíceps') || sec.includes('braquial'))) {
    return true;
  }
  if (slot.priorityKey === 'triceps' && sec.includes('tríceps')) {
    return true;
  }
  return false;
}

function scoreExercise(
  ex: Exercise,
  profile: UserPlanProfile,
  allowedEquipments: Equipment[],
  usedInOtherDays: Set<string>,
  secondaryLoadToday: Map<string, number>,
  slot: MuscleSlotSpec,
): number {
  let score = 60;

  if (!allowedEquipments.includes(ex.equipment)) {
    score -= 1500;
  }

  // Preferência de equipamentos
  if (profile.equipmentAccess === 'preferencia_maquinas' && ex.equipment === 'maquinas') {
    score += 110;
  } else if (profile.equipmentAccess === 'pesos_livres' && (ex.equipment === 'halteres' || ex.equipment === 'barra')) {
    score += 75;
  } else if (profile.equipmentAccess === 'halteres_casa' && ex.equipment === 'halteres') {
    score += 40;
  }

  // Nível de dificuldade
  if (profile.level === 'iniciante') {
    if (ex.difficulty === 'iniciante') score += 35;
    if (ex.difficulty === 'intermediario') score -= 22;
    if (ex.difficulty === 'avancado') score -= 85;
  } else if (profile.level === 'intermediario') {
    if (ex.difficulty === 'intermediario') score += 24;
    if (ex.difficulty === 'iniciante') score += 10;
    if (ex.difficulty === 'avancado') score -= 10;
  } else {
    if (ex.difficulty === 'avancado' || ex.difficulty === 'intermediario') score += 22;
  }

  // Proteção articular (bloqueia/penaliza fortemente exercícios contraindicados)
  if (
    profile.jointProtection !== 'nenhuma' &&
    ex.jointCaution.includes(profile.jointProtection)
  ) {
    score -= 400;
  }

  // Foco exato no músculo primário do slot
  if (slot.specificMuscles.includes(ex.specificMuscles[0])) {
    score += 32;
  }

  // Prioridade muscular escolhida pelo usuário
  const priorities = profile.priorityMuscles ?? [];
  if (priorities.includes(slot.priorityKey)) {
    score += 35;
  }
  for (const prio of priorities) {
    const prioTargets = PRIORITY_MUSCLE_META[prio].specificMuscles;
    if (prioTargets.some((m) => ex.specificMuscles.includes(m))) {
      score += 20;
    }
  }

  // Objetivo físico
  if (profile.goal === 'forca' && ['agachar', 'empurrar', 'puxar', 'quadril'].includes(ex.movementPattern)) {
    score += 28;
  }
  if (
    (profile.goal === 'emagrecimento' || profile.goal === 'condicionamento') &&
    ['agachar', 'empurrar', 'puxar', 'quadril'].includes(ex.movementPattern)
  ) {
    score += 20;
  }
  if (profile.goal === 'gluteos_pernas' && ex.specificMuscles.includes('gluteos')) {
    score += 25;
  }
  if (
    profile.goal === 'superiores_postura' &&
    (ex.specificMuscles.includes('romboides') || ex.specificMuscles.includes('trapezio'))
  ) {
    score += 25;
  }

  // Evita sobrecarga excessiva de músculos secundários na mesma sessão
  for (const sec of ex.secondaryMuscles) {
    const key = sec.toLowerCase().split(' ')[0];
    const count = secondaryLoadToday.get(key) ?? 0;
    if (count >= 3) {
      score -= 18;
    }
  }

  // Variedade entre os dias da semana (evita repetir o mesmo exercício em dias diferentes)
  if (usedInOtherDays.has(ex.id)) {
    score -= 180;
  }

  return score;
}

function generateWorkoutForBlueprint(
  bp: DayBlueprint,
  bpIdx: number,
  profile: UserPlanProfile,
  catalog: Exercise[],
  usedInOtherDays: Set<string>,
): Workout {
  const nowIso = new Date().toISOString();
  const allowedEquipments = getAllowedEquipments(profile.equipmentAccess);
  const cardio = buildCardioPrescription(profile, bp.isLegHeavy, bpIdx);
  const targetCount = getTargetExerciseCount(profile, cardio.durationMinutes, bp.slots.length);

  // Em dias com prioridade do usuário, reordena slots mantendo compostos primeiro e colocando prioridades no topo da cota
  const priorities = profile.priorityMuscles ?? [];
  const orderedSlots = [...bp.slots];
  if (priorities.length > 0) {
    const firstCompound = orderedSlots.slice(0, 2);
    const remaining = orderedSlots.slice(2).sort((a, b) => {
      const aPrio = priorities.includes(a.priorityKey) ? 1 : 0;
      const bPrio = priorities.includes(b.priorityKey) ? 1 : 0;
      return bPrio - aPrio;
    });
    orderedSlots.splice(0, orderedSlots.length, ...firstCompound, ...remaining);
  }

  const targetSlots = orderedSlots.slice(0, targetCount);
  const usedInDay = new Set<string>();
  const secondaryLoadToday = new Map<string, number>();
  const items: WorkoutExerciseItem[] = [];

  for (let sIdx = 0; sIdx < targetSlots.length; sIdx++) {
    const slot = targetSlots[sIdx];

    // 1. Filtra estritamente por compatibilidade muscular + equipamento + proteção articular
    let candidates = catalog.filter(
      (ex) =>
        matchesSlotStrict(ex, slot) &&
        allowedEquipments.includes(ex.equipment) &&
        !usedInDay.has(ex.id) &&
        (profile.jointProtection === 'nenhuma' || !ex.jointCaution.includes(profile.jointProtection)),
    );

    // 2. Fallback caso proteção articular elimine todas as opções estritas daquele músculo
    if (candidates.length === 0) {
      candidates = catalog.filter(
        (ex) =>
          matchesSlotStrict(ex, slot) &&
          allowedEquipments.includes(ex.equipment) &&
          !usedInDay.has(ex.id),
      );
    }

    // 3. Fallback para equipamentos ultra-restritos (ex.: apenas peso corporal em ombros/trapézio)
    if (candidates.length === 0) {
      candidates = catalog.filter(
        (ex) =>
          matchesSlotFallback(ex, slot) &&
          allowedEquipments.includes(ex.equipment) &&
          !usedInDay.has(ex.id) &&
          (profile.jointProtection === 'nenhuma' || !ex.jointCaution.includes(profile.jointProtection)),
      );
    }

    // Nunca preenche com grupo muscular incompatível (se não há candidato compatível, simplesmente não adiciona filler)
    if (candidates.length === 0) continue;

    candidates.sort(
      (a, b) =>
        scoreExercise(b, profile, allowedEquipments, usedInOtherDays, secondaryLoadToday, slot) -
        scoreExercise(a, profile, allowedEquipments, usedInOtherDays, secondaryLoadToday, slot),
    );

    const chosen = candidates[0];
    usedInDay.add(chosen.id);

    for (const sec of chosen.secondaryMuscles) {
      const key = sec.toLowerCase().split(' ')[0];
      secondaryLoadToday.set(key, (secondaryLoadToday.get(key) ?? 0) + 1);
    }

    const isPriority = priorities.includes(slot.priorityKey);
    const presc = getPrescription(profile.goal, profile.level, chosen, isPriority);

    items.push({
      id: `plan-item-${bpIdx}-${sIdx}-${chosen.slug}-${Date.now().toString(36).slice(-3)}`,
      exerciseId: chosen.id,
      sets: presc.sets,
      reps: presc.reps,
      restSeconds: presc.restSeconds,
      notes: presc.notes,
    });
  }

  const strengthMinutes = estimateStrengthMinutes(items);
  const cardioMinutes = cardio.enabled ? cardio.durationMinutes : 0;

  return {
    id: `plan-wk-${bpIdx + 1}-${Date.now().toString(36)}`,
    name: bp.name,
    description: `${bp.focusDescription} · Plano ${PLAN_GOAL_META[profile.goal].shortLabel}`,
    isTemplate: false,
    targetLevel: profile.level,
    workedMuscles: bp.workedMuscles,
    cardio,
    estimatedStrengthMinutes: strengthMinutes,
    estimatedCardioMinutes: cardioMinutes,
    estimatedTotalMinutes: strengthMinutes + cardioMinutes,
    dayRoleKey: bp.roleKey,
    items,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
}

export function regenerateSinglePlanDay(
  plan: GeneratedPlan,
  workoutIndex: number,
  catalog: Exercise[],
): GeneratedPlan {
  const blueprints = buildBlueprints(plan.profile);
  const targetWorkout = plan.workouts[workoutIndex];
  if (!targetWorkout) return plan;

  const matchingBp =
    blueprints.find((b) => b.roleKey === targetWorkout.dayRoleKey) ??
    blueprints[workoutIndex % blueprints.length];

  const usedInOtherDays = new Set<string>();
  plan.workouts.forEach((wk, idx) => {
    if (idx === workoutIndex) return;
    wk.items.forEach((i) => usedInOtherDays.add(i.exerciseId));
  });

  const regenerated = generateWorkoutForBlueprint(
    matchingBp,
    workoutIndex,
    plan.profile,
    catalog,
    usedInOtherDays,
  );

  // Preserva ID original da ficha para manter referência em Meus Treinos / Ativo
  const preservedWorkout: Workout = {
    ...regenerated,
    id: targetWorkout.id,
    fromPlanId: targetWorkout.fromPlanId ?? plan.id,
  };

  const nextWorkouts = plan.workouts.map((wk, idx) =>
    idx === workoutIndex ? preservedWorkout : wk,
  );

  return {
    ...plan,
    workouts: nextWorkouts,
  };
}

export function generatePersonalizedPlan(
  profile: UserPlanProfile,
  catalog: Exercise[],
): GeneratedPlan {
  const nowIso = new Date().toISOString();
  const blueprints = buildBlueprints(profile);
  const usedGlobally = new Set<string>();

  const workouts: Workout[] = blueprints.map((bp, bpIdx) => {
    const wk = generateWorkoutForBlueprint(bp, bpIdx, profile, catalog, usedGlobally);
    wk.items.forEach((i) => usedGlobally.add(i.exerciseId));
    return wk;
  });

  const weeklySchedule = buildDefaultWeeklySchedule(profile.daysPerWeek, workouts);
  const catalogById = Object.fromEntries(catalog.map((e) => [e.id, e]));
  const recoveryWarnings = analyzeScheduleRecovery(weeklySchedule, workouts, catalogById);

  const goalMeta = PLAN_GOAL_META[profile.goal];
  const avgTotal =
    workouts.length > 0
      ? Math.round(
          workouts.reduce((acc, w) => acc + (w.estimatedTotalMinutes ?? profile.sessionMinutes), 0) /
            workouts.length,
        )
      : profile.sessionMinutes;

  const avgStrength =
    workouts.length > 0
      ? Math.round(
          workouts.reduce((acc, w) => acc + (w.estimatedStrengthMinutes ?? 30), 0) /
            workouts.length,
        )
      : profile.sessionMinutes;

  const avgCardio =
    workouts.length > 0
      ? Math.round(
          workouts.reduce((acc, w) => acc + (w.estimatedCardioMinutes ?? 0), 0) / workouts.length,
        )
      : 0;

  const splitNames: Record<2 | 3 | 4 | 5, string> = {
    2: 'Full Body (2x/semana sem repetir movimentos entre os dias)',
    3: 'Divisão Média (Superiores, Inferiores e Misto + Core)',
    4: 'Divisão Específica (Peito/Tríceps, Costas/Bíceps, Pernas e Ombros/Core)',
    5: 'Divisão Completa (Peito/Tríceps, Costas/Bíceps, Pernas, Ombros/Trapézio e Complementar)',
  };

  const strategyNotes: string[] = [
    `Estrutura ${splitNames[profile.daysPerWeek]} calibrada para ${goalMeta.label.toLowerCase()}.`,
    `Tempo médio estimado por sessão: ~${avgTotal} min (${avgStrength} min musculação${avgCardio > 0 ? ` + ${avgCardio} min cardio` : ''}) dentro da meta de ${profile.sessionMinutes} min.`,
    `Preferência de equipamentos: ${EQUIPMENT_ACCESS_META[profile.equipmentAccess].label}.`,
  ];

  if (profile.priorityMuscles && profile.priorityMuscles.length > 0) {
    const names = profile.priorityMuscles.map((p) => PRIORITY_MUSCLE_META[p].label).join(', ');
    strategyNotes.push(`Prioridades musculares reforçadas: ${names}.`);
  }

  if (profile.jointProtection !== 'nenhuma') {
    strategyNotes.push(
      `Proteção articular ativa (${JOINT_PROTECTION_META[profile.jointProtection].label}): ${JOINT_PROTECTION_META[profile.jointProtection].detail}`,
    );
  } else {
    strategyNotes.push(
      'Progressão gradual: ao completar todas as séries com técnica limpa e margem de 2 reps, aumente 1–2 kg na semana seguinte.',
    );
  }

  return {
    id: `plan-${Date.now().toString(36)}`,
    title: `Plano ${goalMeta.shortLabel} · ${profile.daysPerWeek}x/semana`,
    summary: goalMeta.description,
    strategyNotes,
    recoveryWarnings,
    profile,
    workouts,
    weeklySchedule,
    estimatedMinutesPerSession: avgTotal,
    planProgress: {},
    createdAt: nowIso,
  };
}
