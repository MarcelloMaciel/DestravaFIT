import type {
  Difficulty,
  Equipment,
  Exercise,
  JointConcern,
  MuscleGroup,
} from '@/domain/models/exercise';
import type { Workout, WorkoutExerciseItem } from '@/domain/models/workout';

export type PlanGoal =
  | 'emagrecimento'
  | 'hipertrofia'
  | 'forca'
  | 'gluteos_pernas'
  | 'superiores_postura'
  | 'saude_adaptacao';

export type EquipmentAccess =
  | 'academia_completa'
  | 'preferencia_maquinas'
  | 'halteres_casa'
  | 'peso_corporal';

export type JointProtection = 'nenhuma' | JointConcern;

export interface UserPlanProfile {
  goal: PlanGoal;
  level: Difficulty;
  daysPerWeek: 2 | 3 | 4 | 5;
  equipmentAccess: EquipmentAccess;
  sessionMinutes: 30 | 45 | 60;
  jointProtection: JointProtection;
}

export interface WeeklyScheduleSlot {
  dayLabel: string;
  workoutIndex: number | null; // null = Descanso / Caminhada leve
  label: string;
}

export interface GeneratedPlan {
  id: string;
  title: string;
  summary: string;
  strategyNotes: string[];
  profile: UserPlanProfile;
  workouts: Workout[];
  weeklySchedule: WeeklyScheduleSlot[];
  estimatedMinutesPerSession: number;
  createdAt: string;
}

export const PLAN_GOAL_META: Record<
  PlanGoal,
  { label: string; shortLabel: string; description: string; badge: string }
> = {
  saude_adaptacao: {
    label: 'Começar do Zero & Adaptação',
    shortLabel: 'Adaptação',
    description: 'Movimentos seguros e didáticos para criar hábito e aprender postura sem sustos.',
    badge: 'Ideal 1ª vez',
  },
  emagrecimento: {
    label: 'Emagrecimento & Condicionamento',
    shortLabel: 'Emagrecimento',
    description: 'Treinos dinâmicos com grandes grupos musculares e descansos curtos para alto gasto.',
    badge: 'Queima calórica',
  },
  hipertrofia: {
    label: 'Hipertrofia (Ganho de Massa)',
    shortLabel: 'Hipertrofia',
    description: 'Volume equilibrado de 8–12 repetições para fortalecer e desenvolver os músculos.',
    badge: 'Massa muscular',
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
  forca: {
    label: 'Força & Base Estrutural',
    shortLabel: 'Força',
    description: 'Ênfase em exercícios multiarticulares com descansos maiores para evoluir cargas.',
    badge: 'Progressão',
  },
};

export const EQUIPMENT_ACCESS_META: Record<
  EquipmentAccess,
  { label: string; description: string }
> = {
  academia_completa: {
    label: 'Academia Completa',
    description: 'Máquinas, halteres, barras e peso corporal.',
  },
  preferencia_maquinas: {
    label: 'Preferência por Máquinas',
    description: 'Prioriza aparelhos guiados (ótimo para segurança inicial).',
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

interface DayBlueprint {
  code: string;
  name: string;
  focusDescription: string;
  muscleSlots: MuscleGroup[];
}

function getAllowedEquipments(access: EquipmentAccess): Equipment[] {
  switch (access) {
    case 'peso_corporal':
      return ['peso_corporal'];
    case 'halteres_casa':
      return ['halteres', 'peso_corporal'];
    case 'preferencia_maquinas':
      return ['maquinas', 'peso_corporal', 'halteres'];
    case 'academia_completa':
    default:
      return ['maquinas', 'halteres', 'barra', 'peso_corporal'];
  }
}

function getPrescription(goal: PlanGoal, level: Difficulty, exercise: Exercise) {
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
      notes: 'Mantenha respiração contínua e postura alinhada.',
    };
  }

  switch (goal) {
    case 'emagrecimento':
      return {
        sets: 3,
        reps: '12-15',
        restSeconds: isCompound ? 60 : 45,
        notes: 'Ritmo constante e descansos curtos para manter o gasto energético alto.',
      };
    case 'forca':
      return {
        sets: isCompound ? 4 : 3,
        reps: isCompound ? '6-8' : '8-10',
        restSeconds: isCompound ? 120 : 90,
        notes: 'Priorize técnica impecável e aumente carga gradualmente quando sobrar força.',
      };
    case 'hipertrofia':
      return {
        sets: isCompound && level !== 'iniciante' ? 4 : 3,
        reps: isCompound ? '8-12' : '10-12',
        restSeconds: isCompound ? 90 : 60,
        notes: 'Controle a descida (2–3 segundos) sentindo o músculo principal trabalhar.',
      };
    case 'gluteos_pernas':
      return {
        sets: exercise.muscleGroup === 'pernas' && isCompound ? 4 : 3,
        reps: exercise.muscleGroup === 'pernas' ? '10-12' : '12',
        restSeconds: exercise.muscleGroup === 'pernas' ? 90 : 60,
        notes:
          exercise.muscleGroup === 'pernas'
            ? 'Segure 1 segundo no ponto de maior contração do glúteo/coxa.'
            : 'Movimento controlado para equilibrar postura e tronco.',
      };
    case 'superiores_postura':
      return {
        sets: 3,
        reps: '10-12',
        restSeconds: 60,
        notes:
          exercise.muscleGroup === 'costas' || exercise.muscleGroup === 'ombros'
            ? 'Aproxime as escápulas e mantenha os ombros longe das orelhas.'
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

function buildBlueprints(goal: PlanGoal, days: 2 | 3 | 4 | 5): DayBlueprint[] {
  if (days === 2) {
    return [
      {
        code: 'Treino A',
        name: 'Treino A — Corpo Inteiro 1',
        focusDescription: 'Base completa de pernas, empurrar, puxar e core.',
        muscleSlots:
          goal === 'gluteos_pernas'
            ? ['pernas', 'pernas', 'costas', 'peito', 'pernas', 'abdomen', 'ombros', 'bracos']
            : ['pernas', 'peito', 'costas', 'ombros', 'bracos', 'abdomen', 'pernas', 'costas'],
      },
      {
        code: 'Treino B',
        name: 'Treino B — Corpo Inteiro 2',
        focusDescription: 'Variação complementar para estimular todos os músculos na semana.',
        muscleSlots:
          goal === 'superiores_postura'
            ? ['costas', 'peito', 'ombros', 'bracos', 'costas', 'pernas', 'abdomen', 'bracos']
            : ['pernas', 'costas', 'peito', 'pernas', 'ombros', 'abdomen', 'bracos', 'costas'],
      },
    ];
  }

  if (days === 3) {
    if (goal === 'gluteos_pernas') {
      return [
        {
          code: 'Treino A',
          name: 'Treino A — Glúteos & Posterior',
          focusDescription: 'Ênfase na cadeia posterior, glúteos e estabilização do core.',
          muscleSlots: ['pernas', 'pernas', 'pernas', 'pernas', 'abdomen', 'pernas', 'abdomen', 'pernas'],
        },
        {
          code: 'Treino B',
          name: 'Treino B — Superiores & Postura',
          focusDescription: 'Costas, peito, ombros e braços para harmonia e postura.',
          muscleSlots: ['costas', 'peito', 'costas', 'ombros', 'bracos', 'bracos', 'abdomen', 'ombros'],
        },
        {
          code: 'Treino C',
          name: 'Treino C — Quadríceps, Glúteos & Core',
          focusDescription: 'Foco em coxas fortes, glúteo médio e abdômen.',
          muscleSlots: ['pernas', 'pernas', 'pernas', 'pernas', 'abdomen', 'pernas', 'costas', 'abdomen'],
        },
      ];
    }

    if (goal === 'superiores_postura') {
      return [
        {
          code: 'Treino A',
          name: 'Treino A — Costas, Postura & Bíceps',
          focusDescription: 'Fortalecimento dorsal, escápulas e braços.',
          muscleSlots: ['costas', 'costas', 'costas', 'ombros', 'bracos', 'bracos', 'abdomen', 'costas'],
        },
        {
          code: 'Treino B',
          name: 'Treino B — Pernas & Core',
          focusDescription: 'Base firme de membros inferiores e proteção lombar.',
          muscleSlots: ['pernas', 'pernas', 'pernas', 'pernas', 'abdomen', 'abdomen', 'pernas', 'costas'],
        },
        {
          code: 'Treino C',
          name: 'Treino C — Peito, Ombros & Tríceps',
          focusDescription: 'Empurradas equilibradas com foco em ombros saudáveis.',
          muscleSlots: ['peito', 'peito', 'ombros', 'ombros', 'bracos', 'bracos', 'peito', 'abdomen'],
        },
      ];
    }

    if (goal === 'saude_adaptacao' || goal === 'emagrecimento') {
      return [
        {
          code: 'Treino A',
          name: 'Treino A — Full Body Base',
          focusDescription: 'Movimentos essenciais de corpo inteiro para criar ritmo.',
          muscleSlots: ['pernas', 'peito', 'costas', 'ombros', 'bracos', 'abdomen', 'pernas', 'costas'],
        },
        {
          code: 'Treino B',
          name: 'Treino B — Full Body Postura & Glúteos',
          focusDescription: 'Ênfase em cadeia posterior, costas e estabilidade.',
          muscleSlots: ['pernas', 'costas', 'peito', 'pernas', 'bracos', 'abdomen', 'ombros', 'abdomen'],
        },
        {
          code: 'Treino C',
          name: 'Treino C — Full Body Metabólico',
          focusDescription: 'Fechamento da semana com exercícios completos e seguros.',
          muscleSlots: ['pernas', 'peito', 'costas', 'pernas', 'ombros', 'abdomen', 'bracos', 'pernas'],
        },
      ];
    }

    // ABC clássico para hipertrofia / força
    return [
      {
        code: 'Treino A',
        name: 'Treino A — Peito, Ombros & Tríceps',
        focusDescription: 'Treino de empurrar com foco em peitoral, ombros e tríceps.',
        muscleSlots: ['peito', 'peito', 'ombros', 'ombros', 'bracos', 'peito', 'bracos', 'abdomen'],
      },
      {
        code: 'Treino B',
        name: 'Treino B — Costas, Bíceps & Abdômen',
        focusDescription: 'Treino de puxar para costas largas, postura e bíceps.',
        muscleSlots: ['costas', 'costas', 'costas', 'bracos', 'bracos', 'abdomen', 'ombros', 'abdomen'],
      },
      {
        code: 'Treino C',
        name: 'Treino C — Pernas & Glúteos Completo',
        focusDescription: 'Quadríceps, posterior de coxa, glúteos e panturrilha.',
        muscleSlots: ['pernas', 'pernas', 'pernas', 'pernas', 'pernas', 'abdomen', 'pernas', 'abdomen'],
      },
    ];
  }

  if (days === 4) {
    if (goal === 'gluteos_pernas') {
      return [
        {
          code: 'Treino A',
          name: 'Treino A — Quadríceps & Glúteos',
          focusDescription: 'Foco na frente da coxa e glúteo máximo.',
          muscleSlots: ['pernas', 'pernas', 'pernas', 'pernas', 'abdomen', 'pernas', 'abdomen', 'pernas'],
        },
        {
          code: 'Treino B',
          name: 'Treino B — Costas, Ombros & Postura',
          focusDescription: 'Parte superior com foco em costas e alinhamento.',
          muscleSlots: ['costas', 'costas', 'ombros', 'ombros', 'bracos', 'abdomen', 'costas', 'bracos'],
        },
        {
          code: 'Treino C',
          name: 'Treino C — Posterior & Glúteo Médio',
          focusDescription: 'Ênfase em posterior de coxa, ponte/hip thrust e abdutora.',
          muscleSlots: ['pernas', 'pernas', 'pernas', 'pernas', 'pernas', 'abdomen', 'pernas', 'abdomen'],
        },
        {
          code: 'Treino D',
          name: 'Treino D — Peito, Braços & Core',
          focusDescription: 'Equilíbrio de superiores e fortalecimento abdominal.',
          muscleSlots: ['peito', 'peito', 'ombros', 'bracos', 'bracos', 'abdomen', 'costas', 'abdomen'],
        },
      ];
    }

    // Upper / Lower (4 dias) — excelente equilíbrio de recuperação
    return [
      {
        code: 'Treino A',
        name: 'Treino A — Superiores 1 (Força & Base)',
        focusDescription: 'Peito, costas, ombros e braços com foco nos movimentos principais.',
        muscleSlots: ['peito', 'costas', 'peito', 'costas', 'ombros', 'bracos', 'bracos', 'abdomen'],
      },
      {
        code: 'Treino B',
        name: 'Treino B — Inferiores 1 (Quadríceps & Core)',
        focusDescription: 'Pernas completas com prioridade em quadríceps e estabilidade.',
        muscleSlots: ['pernas', 'pernas', 'pernas', 'pernas', 'abdomen', 'pernas', 'abdomen', 'pernas'],
      },
      {
        code: 'Treino C',
        name: 'Treino C — Superiores 2 (Postura & Definição)',
        focusDescription: 'Ênfase em remadas, ombros laterais/posteriores e braços.',
        muscleSlots: ['costas', 'peito', 'ombros', 'costas', 'bracos', 'bracos', 'ombros', 'abdomen'],
      },
      {
        code: 'Treino D',
        name: 'Treino D — Inferiores 2 (Glúteos & Posterior)',
        focusDescription: 'Foco em glúteos, posterior de coxa, panturrilha e core.',
        muscleSlots: ['pernas', 'pernas', 'pernas', 'pernas', 'pernas', 'abdomen', 'pernas', 'abdomen'],
      },
    ];
  }

  // 5 dias
  if (goal === 'gluteos_pernas') {
    return [
      {
        code: 'Treino A',
        name: 'Treino A — Glúteos & Posterior',
        focusDescription: 'Início da semana priorizando glúteos e parte de trás das coxas.',
        muscleSlots: ['pernas', 'pernas', 'pernas', 'pernas', 'abdomen', 'pernas', 'abdomen', 'pernas'],
      },
      {
        code: 'Treino B',
        name: 'Treino B — Costas & Bíceps',
        focusDescription: 'Costas fortes e postura ereta.',
        muscleSlots: ['costas', 'costas', 'costas', 'ombros', 'bracos', 'bracos', 'abdomen', 'costas'],
      },
      {
        code: 'Treino C',
        name: 'Treino C — Quadríceps & Panturrilha',
        focusDescription: 'Frente da coxa, estabilização e panturrilhas.',
        muscleSlots: ['pernas', 'pernas', 'pernas', 'pernas', 'abdomen', 'pernas', 'abdomen', 'pernas'],
      },
      {
        code: 'Treino D',
        name: 'Treino D — Peito, Ombros & Tríceps',
        focusDescription: 'Superiores anteriores e tríceps.',
        muscleSlots: ['peito', 'peito', 'ombros', 'ombros', 'bracos', 'bracos', 'abdomen', 'peito'],
      },
      {
        code: 'Treino E',
        name: 'Treino E — Glúteo Isolado & Core',
        focusDescription: 'Estímulo extra em glúteo médio/máximo e abdômen completo.',
        muscleSlots: ['pernas', 'pernas', 'pernas', 'abdomen', 'abdomen', 'pernas', 'costas', 'abdomen'],
      },
    ];
  }

  return [
    {
      code: 'Treino A',
      name: 'Treino A — Peito & Abdômen',
      focusDescription: 'Peitoral completo em diferentes ângulos + core.',
      muscleSlots: ['peito', 'peito', 'peito', 'peito', 'abdomen', 'bracos', 'abdomen', 'ombros'],
    },
    {
      code: 'Treino B',
      name: 'Treino B — Costas & Postura',
      focusDescription: 'Puxadas, remadas e saúde postural dos ombros.',
      muscleSlots: ['costas', 'costas', 'costas', 'costas', 'ombros', 'bracos', 'costas', 'abdomen'],
    },
    {
      code: 'Treino C',
      name: 'Treino C — Pernas (Quadríceps & Glúteos)',
      focusDescription: 'Volume consistente para membros inferiores.',
      muscleSlots: ['pernas', 'pernas', 'pernas', 'pernas', 'pernas', 'abdomen', 'pernas', 'abdomen'],
    },
    {
      code: 'Treino D',
      name: 'Treino D — Ombros & Braços',
      focusDescription: 'Deltóides (frente, lateral e trás), bíceps e tríceps.',
      muscleSlots: ['ombros', 'ombros', 'ombros', 'bracos', 'bracos', 'bracos', 'bracos', 'abdomen'],
    },
    {
      code: 'Treino E',
      name: 'Treino E — Posterior, Glúteos & Core',
      focusDescription: 'Fechamento equilibrado com foco em cadeia posterior e abdômen.',
      muscleSlots: ['pernas', 'pernas', 'pernas', 'costas', 'abdomen', 'abdomen', 'pernas', 'peito'],
    },
  ];
}

function buildWeeklySchedule(days: 2 | 3 | 4 | 5, workouts: Workout[]): WeeklyScheduleSlot[] {
  const daysOfWeek = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
  const activeIndicesByFreq: Record<2 | 3 | 4 | 5, number[]> = {
    2: [0, 3], // Seg, Qui
    3: [0, 2, 4], // Seg, Qua, Sex
    4: [0, 1, 3, 4], // Seg, Ter, Qui, Sex
    5: [0, 1, 2, 3, 4], // Seg a Sex
  };

  const activeIndices = activeIndicesByFreq[days];
  let wkCursor = 0;

  return daysOfWeek.map((dayLabel, idx) => {
    if (activeIndices.includes(idx) && workouts[wkCursor]) {
      const assignedIdx = wkCursor++;
      return {
        dayLabel,
        workoutIndex: assignedIdx,
        label: workouts[assignedIdx].name.split('—')[0].trim(),
      };
    }
    return {
      dayLabel,
      workoutIndex: null,
      label: idx === 6 ? 'Descanso' : 'Descanso ativo',
    };
  });
}

function scoreExercise(
  ex: Exercise,
  profile: UserPlanProfile,
  allowedEquipments: Equipment[],
  usedGlobally: Set<string>,
  dayHint: string,
): number {
  let score = 50;

  // Equipamento permitido vs preferido
  if (!allowedEquipments.includes(ex.equipment)) {
    score -= 1000;
  }
  if (profile.equipmentAccess === 'preferencia_maquinas' && ex.equipment === 'maquinas') {
    score += 35;
  }
  if (profile.equipmentAccess === 'halteres_casa' && ex.equipment === 'halteres') {
    score += 20;
  }

  // Nível de dificuldade
  if (profile.level === 'iniciante') {
    if (ex.difficulty === 'iniciante') score += 30;
    if (ex.difficulty === 'intermediario') score -= 18;
    if (ex.difficulty === 'avancado') score -= 60;
  } else if (profile.level === 'intermediario') {
    if (ex.difficulty === 'intermediario') score += 20;
    if (ex.difficulty === 'iniciante') score += 10;
    if (ex.difficulty === 'avancado') score -= 12;
  } else {
    if (ex.difficulty === 'avancado' || ex.difficulty === 'intermediario') score += 20;
  }

  // Proteção articular (penalidade altíssima para proteger o usuário!)
  if (
    profile.jointProtection !== 'nenhuma' &&
    ex.jointCaution.includes(profile.jointProtection)
  ) {
    score -= 220;
  }

  // Alinhamento com o objetivo/foco
  if (profile.goal === 'forca' && ['agachar', 'empurrar', 'puxar', 'quadril'].includes(ex.movementPattern)) {
    score += 25;
  }
  if (profile.goal === 'emagrecimento' && ['agachar', 'empurrar', 'puxar', 'quadril'].includes(ex.movementPattern)) {
    score += 18;
  }
  if (
    profile.goal === 'gluteos_pernas' &&
    (ex.primaryMuscle.toLowerCase().includes('glúteo') ||
      ex.primaryMuscle.toLowerCase().includes('posterior'))
  ) {
    score += 24;
  }
  if (
    profile.goal === 'superiores_postura' &&
    ['face-pull-polia', 'remada-maquina-articulada', 'crucifixo-inverso-maquina', 'crucifixo-inverso-halteres', 'puxada-frontal-polia'].includes(
      ex.slug,
    )
  ) {
    score += 24;
  }
  if (
    profile.goal === 'saude_adaptacao' &&
    ['dead-bug-core', 'elevacao-pelvica-solo', 'supino-maquina-articulado', 'remada-maquina-articulada', 'puxada-frontal-polia'].includes(
      ex.slug,
    )
  ) {
    score += 22;
  }

  // Afinidade com o foco específico do dia (ex.: Posterior vs Quadríceps)
  const hint = dayHint.toLowerCase();
  const primary = ex.primaryMuscle.toLowerCase();
  if (hint.includes('posterior') && (primary.includes('posterior') || primary.includes('glúteo'))) {
    score += 28;
  }
  if (hint.includes('quadríceps') && primary.includes('quadríceps')) {
    score += 26;
  }
  if (hint.includes('glúteo') && primary.includes('glúteo')) {
    score += 24;
  }
  if (hint.includes('bíceps') && primary.includes('bíceps')) {
    score += 28;
  }
  if (hint.includes('tríceps') && primary.includes('tríceps')) {
    score += 28;
  }

  // Variedade entre treinos da semana
  if (usedGlobally.has(ex.id)) {
    score -= 32;
  }

  return score;
}

export function generatePersonalizedPlan(
  profile: UserPlanProfile,
  catalog: Exercise[],
): GeneratedPlan {
  const nowIso = new Date().toISOString();
  const allowedEquipments = getAllowedEquipments(profile.equipmentAccess);
  const exercisesPerDay =
    profile.sessionMinutes === 30 ? 4 : profile.sessionMinutes === 45 ? 6 : 7;

  const blueprints = buildBlueprints(profile.goal, profile.daysPerWeek);
  const usedGlobally = new Set<string>();

  const workouts: Workout[] = blueprints.map((bp, bpIdx) => {
    const usedInDay = new Set<string>();
    const targetSlots = bp.muscleSlots.slice(0, exercisesPerDay);
    const items: WorkoutExerciseItem[] = [];

    for (let sIdx = 0; sIdx < targetSlots.length; sIdx++) {
      const targetMuscle = targetSlots[sIdx];

      // 1º: tenta escolher no músculo alvo dentro dos equipamentos permitidos
      let candidates = catalog.filter(
        (ex) =>
          ex.muscleGroup === targetMuscle &&
          allowedEquipments.includes(ex.equipment) &&
          !usedInDay.has(ex.id),
      );

      // 2º: fallback para setups ultra-restritos (ex.: apenas peso corporal em dia de ombros/braços)
      if (candidates.length === 0) {
        candidates = catalog.filter(
          (ex) => allowedEquipments.includes(ex.equipment) && !usedInDay.has(ex.id),
        );
      }

      if (candidates.length === 0) continue;

      candidates.sort(
        (a, b) =>
          scoreExercise(b, profile, allowedEquipments, usedGlobally, bp.name) -
          scoreExercise(a, profile, allowedEquipments, usedGlobally, bp.name),
      );

      const chosen = candidates[0];
      usedInDay.add(chosen.id);
      usedGlobally.add(chosen.id);

      const presc = getPrescription(profile.goal, profile.level, chosen);
      items.push({
        id: `plan-item-${bpIdx}-${sIdx}-${chosen.slug}`,
        exerciseId: chosen.id,
        sets: presc.sets,
        reps: presc.reps,
        restSeconds: presc.restSeconds,
        notes: presc.notes,
      });
    }

    return {
      id: `plan-wk-${bpIdx + 1}-${Date.now().toString(36)}`,
      name: bp.name,
      description: `${bp.focusDescription} · Plano ${PLAN_GOAL_META[profile.goal].shortLabel}`,
      isTemplate: false,
      targetLevel: profile.level,
      items,
      createdAt: nowIso,
      updatedAt: nowIso,
    };
  });

  const weeklySchedule = buildWeeklySchedule(profile.daysPerWeek, workouts);
  const goalMeta = PLAN_GOAL_META[profile.goal];

  const strategyNotes: string[] = [
    `Divisão de ${profile.daysPerWeek}x na semana calibrada para ${goalMeta.label.toLowerCase()}, com cerca de ${profile.sessionMinutes} min por sessão (${exercisesPerDay} exercícios/dia).`,
    `Equipamentos configurados: ${EQUIPMENT_ACCESS_META[profile.equipmentAccess].label}.`,
  ];

  if (profile.jointProtection !== 'nenhuma') {
    strategyNotes.push(
      `Proteção ativa (${JOINT_PROTECTION_META[profile.jointProtection].label}): ${JOINT_PROTECTION_META[profile.jointProtection].detail}`,
    );
  } else {
    strategyNotes.push(
      'Progressão simples: quando conseguir completar todas as séries com boa postura e folga, aumente a carga em 1 a 2 kg na semana seguinte.',
    );
  }

  return {
    id: `plan-${Date.now().toString(36)}`,
    title: `Plano ${goalMeta.shortLabel} · ${profile.daysPerWeek}x/semana`,
    summary: goalMeta.description,
    strategyNotes,
    profile,
    workouts,
    weeklySchedule,
    estimatedMinutesPerSession: profile.sessionMinutes,
    createdAt: nowIso,
  };
}
