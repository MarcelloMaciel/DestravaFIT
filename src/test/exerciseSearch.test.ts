import { describe, expect, it } from 'vitest';
import { SEED_EXERCISES } from '@/data/seedExercises';
import { EXERCISE_CATEGORIES, SPECIFIC_MUSCLES } from '@/domain/models/exercise';
import { filterAndRankExercises } from '@/features/exercises/hooks/useExerciseSearch';

describe('Busca instantânea e filtros de exercícios', () => {
  it('encontra exercício pelo nome popular ("puxada frente") sem acento', () => {
    const results = filterAndRankExercises(SEED_EXERCISES, {
      query: 'puxada frente',
      muscleGroup: null,
      equipment: null,
    });
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].slug).toBe('puxada-frontal-polia');
  });

  it('tolera acentos e pequenos erros de digitação ("agachamnto")', () => {
    const results = filterAndRankExercises(SEED_EXERCISES, {
      query: 'agachamnto',
      muscleGroup: null,
      equipment: null,
    });
    expect(results.some((e) => e.slug === 'agachamento-livre')).toBe(true);
  });

  it('combina filtros de grupo muscular e equipamento corretamente', () => {
    const results = filterAndRankExercises(SEED_EXERCISES, {
      query: '',
      muscleGroup: 'peito',
      equipment: 'halteres',
    });
    expect(results.length).toBeGreaterThan(0);
    expect(
      results.every((e) => e.muscleGroup === 'peito' && e.equipment === 'halteres'),
    ).toBe(true);
  });

  it('filtra por categoria (PUSH/PULL/LEGS/CORE), músculo específico, equipamento e dificuldade', () => {
    const legsIsquioBarra = filterAndRankExercises(SEED_EXERCISES, {
      query: '',
      category: 'LEGS',
      specificMuscle: 'isquiotibiais',
      equipment: 'barra',
      difficulty: 'intermediario',
    });
    expect(legsIsquioBarra.some((e) => e.slug === 'stiff-barra')).toBe(true);
    expect(
      legsIsquioBarra.every(
        (e) =>
          e.category === 'LEGS' &&
          e.specificMuscles.includes('isquiotibiais') &&
          e.equipment === 'barra' &&
          e.difficulty === 'intermediario',
      ),
    ).toBe(true);

    const pullRomboides = filterAndRankExercises(SEED_EXERCISES, {
      query: '',
      category: 'PULL',
      specificMuscle: 'romboides',
      equipment: null,
    });
    expect(pullRomboides.length).toBeGreaterThan(0);
    expect(
      pullRomboides.every(
        (e) => e.category === 'PULL' && e.specificMuscles.includes('romboides'),
      ),
    ).toBe(true);

    const coreMultifidos = filterAndRankExercises(SEED_EXERCISES, {
      query: '',
      category: 'CORE',
      specificMuscle: 'multifidos',
      equipment: 'peso_corporal',
    });
    expect(coreMultifidos.some((e) => e.slug === 'bird-dog-core')).toBe(true);
    expect(coreMultifidos.some((e) => e.slug === 'extensao-lombar-banco')).toBe(true);
  });

  it('cobre todas as 4 categorias, todos os 18 músculos específicos, 6 grupos e 4 equipamentos', () => {
    const categories = new Set(SEED_EXERCISES.map((e) => e.category));
    const specificMuscles = new Set(SEED_EXERCISES.flatMap((e) => e.specificMuscles));
    const muscles = new Set(SEED_EXERCISES.map((e) => e.muscleGroup));
    const equipments = new Set(SEED_EXERCISES.map((e) => e.equipment));

    expect(categories.size).toBe(EXERCISE_CATEGORIES.length);
    expect(specificMuscles.size).toBe(SPECIFIC_MUSCLES.length);
    expect(muscles.size).toBe(6);
    expect(equipments.size).toBe(4);
  });
});
