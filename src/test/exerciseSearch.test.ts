import { describe, expect, it } from 'vitest';
import { SEED_EXERCISES } from '@/data/seedExercises';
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

  it('cobre todos os 6 grupos musculares e 4 equipamentos no catálogo seed', () => {
    const muscles = new Set(SEED_EXERCISES.map((e) => e.muscleGroup));
    const equipments = new Set(SEED_EXERCISES.map((e) => e.equipment));
    expect(muscles.size).toBe(6);
    expect(equipments.size).toBe(4);
  });
});
