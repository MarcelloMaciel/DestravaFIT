import type { Difficulty, Exercise, ExerciseCategory } from '@/domain/models/exercise';

export const CATALOG_MUSCLE_FILTER_IDS = [
  'peito',
  'costas',
  'ombros',
  'biceps',
  'triceps',
  'quadriceps',
  'posterior_coxa',
  'gluteos',
  'panturrilhas',
  'abdomen',
] as const;

export type CatalogMuscleFilterId = (typeof CATALOG_MUSCLE_FILTER_IDS)[number];

export const CATALOG_MUSCLE_FILTER_META: Record<
  CatalogMuscleFilterId,
  { id: CatalogMuscleFilterId; label: string; dotClass: string }
> = {
  peito: { id: 'peito', label: 'Peito', dotClass: 'bg-rose-500' },
  costas: { id: 'costas', label: 'Costas', dotClass: 'bg-sky-500' },
  ombros: { id: 'ombros', label: 'Ombros', dotClass: 'bg-amber-500' },
  biceps: { id: 'biceps', label: 'Bíceps', dotClass: 'bg-indigo-500' },
  triceps: { id: 'triceps', label: 'Tríceps', dotClass: 'bg-pink-500' },
  quadriceps: { id: 'quadriceps', label: 'Quadríceps', dotClass: 'bg-emerald-500' },
  posterior_coxa: {
    id: 'posterior_coxa',
    label: 'Posterior de coxa',
    dotClass: 'bg-teal-500',
  },
  gluteos: { id: 'gluteos', label: 'Glúteos', dotClass: 'bg-purple-500' },
  panturrilhas: { id: 'panturrilhas', label: 'Panturrilhas', dotClass: 'bg-lime-600' },
  abdomen: { id: 'abdomen', label: 'Abdômen', dotClass: 'bg-cyan-500' },
};

export const CATALOG_CATEGORY_META: Record<
  ExerciseCategory,
  { id: ExerciseCategory; label: string; dotClass: string }
> = {
  PUSH: { id: 'PUSH', label: 'Empurrar', dotClass: 'bg-rose-500' },
  PULL: { id: 'PULL', label: 'Puxar', dotClass: 'bg-sky-500' },
  LEGS: { id: 'LEGS', label: 'Pernas', dotClass: 'bg-emerald-500' },
  CORE: { id: 'CORE', label: 'Core', dotClass: 'bg-cyan-500' },
};

export const CATALOG_EQUIPMENT_FILTER_IDS = [
  'halteres',
  'barra',
  'maquinas',
  'cabos',
  'peso_corporal',
  'outros',
] as const;

export type CatalogEquipmentFilterId = (typeof CATALOG_EQUIPMENT_FILTER_IDS)[number];

export const CATALOG_EQUIPMENT_FILTER_META: Record<
  CatalogEquipmentFilterId,
  { id: CatalogEquipmentFilterId; label: string }
> = {
  halteres: { id: 'halteres', label: 'Halteres' },
  barra: { id: 'barra', label: 'Barra' },
  maquinas: { id: 'maquinas', label: 'Máquinas' },
  cabos: { id: 'cabos', label: 'Cabos' },
  peso_corporal: { id: 'peso_corporal', label: 'Peso corporal' },
  outros: { id: 'outros', label: 'Outros' },
};

export const CATALOG_LEVEL_META: Record<Difficulty, { id: Difficulty; label: string }> = {
  iniciante: { id: 'iniciante', label: 'Iniciante' },
  intermediario: { id: 'intermediario', label: 'Intermediário' },
  avancado: { id: 'avancado', label: 'Avançado' },
};

const CABLE_REGEX = /\b(polia|cabo|crossover|pulldown|face pull|corda)\b/i;
const OTHER_APPARATUS_REGEX =
  /\b(banco|paralelas|barra fixa|degrau|step|bola|roda|anilha|el[aá]stico)\b/i;

/**
 * Classifica cada exercício em exatamente 1 dos 6 equipamentos do catálogo:
 * Halteres, Barra, Máquinas, Cabos, Peso corporal ou Outros.
 */
export function getExerciseEquipmentFilter(exercise: Exercise): CatalogEquipmentFilterId {
  const combined = `${exercise.name} ${exercise.popularNames.join(' ')}`;
  if (CABLE_REGEX.test(combined)) {
    return 'cabos';
  }
  if (exercise.equipment === 'peso_corporal' && OTHER_APPARATUS_REGEX.test(combined)) {
    return 'outros';
  }
  return exercise.equipment;
}

export function getExerciseEquipmentLabel(exercise: Exercise): string {
  return CATALOG_EQUIPMENT_FILTER_META[getExerciseEquipmentFilter(exercise)].label;
}

/**
 * Mapeia cada exercício para exatamente 1 grupo muscular principal (evita duplicação no agrupamento).
 */
export function getExercisePrimaryMuscleFilter(exercise: Exercise): CatalogMuscleFilterId {
  const pm = exercise.primaryMuscle.toLowerCase();

  if (exercise.category === 'CORE' || exercise.muscleGroup === 'abdomen') {
    return 'abdomen';
  }
  if (exercise.muscleGroup === 'peito') {
    return 'peito';
  }
  if (exercise.muscleGroup === 'costas') {
    return 'costas';
  }
  if (exercise.muscleGroup === 'ombros') {
    return 'ombros';
  }
  if (exercise.muscleGroup === 'bracos') {
    if (exercise.category === 'PUSH' || /tr[ií]ceps/.test(pm)) {
      return 'triceps';
    }
    return 'biceps';
  }

  // Membros inferiores (pernas)
  if (/panturrilha|g[eê]meos|s[oó]leo/.test(pm) || exercise.specificMuscles[0] === 'panturrilhas') {
    return 'panturrilhas';
  }
  if (/posterior|isquio/.test(pm) || exercise.specificMuscles[0] === 'isquiotibiais') {
    return 'posterior_coxa';
  }
  if (/gl[uú]teo|abdutor|adutor/.test(pm) || exercise.specificMuscles[0] === 'gluteos') {
    return 'gluteos';
  }
  return 'quadriceps';
}

/**
 * Verifica se um exercício atende ao filtro de grupo muscular selecionado.
 */
export function exerciseMatchesMuscleFilter(
  exercise: Exercise,
  muscleFilter: CatalogMuscleFilterId,
): boolean {
  if (getExercisePrimaryMuscleFilter(exercise) === muscleFilter) {
    return true;
  }

  const pm = exercise.primaryMuscle.toLowerCase();
  switch (muscleFilter) {
    case 'peito':
      return exercise.muscleGroup === 'peito' || exercise.specificMuscles.includes('peitoral');
    case 'costas':
      return (
        exercise.muscleGroup === 'costas' ||
        exercise.specificMuscles.some(
          (m) => m === 'latissimo_dorso' || m === 'trapezio' || m === 'romboides',
        )
      );
    case 'ombros':
      return exercise.muscleGroup === 'ombros' || exercise.specificMuscles.includes('deltoides');
    case 'biceps':
      return (
        exercise.specificMuscles.includes('biceps') ||
        exercise.specificMuscles.includes('braquial_braquiorradial') ||
        /b[ií]ceps|braquial/.test(pm)
      );
    case 'triceps':
      return exercise.specificMuscles.includes('triceps') || /tr[ií]ceps/.test(pm);
    case 'quadriceps':
      return exercise.specificMuscles.includes('quadriceps');
    case 'posterior_coxa':
      return exercise.specificMuscles.includes('isquiotibiais');
    case 'gluteos':
      return exercise.specificMuscles.includes('gluteos');
    case 'panturrilhas':
      return exercise.specificMuscles.includes('panturrilhas');
    case 'abdomen':
      return exercise.muscleGroup === 'abdomen' || exercise.category === 'CORE';
    default:
      return false;
  }
}
