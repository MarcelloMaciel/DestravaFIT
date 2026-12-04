import type { Exercise, JointConcern } from '@/domain/models/exercise';

/**
 * Sugere substitutos inteligentes quando o aparelho ou equipamento estiver ocupado na academia.
 * Prioriza: mesmo grupo muscular -> mesmo padrão de movimento -> equipamento alternativo -> dificuldade compatível.
 */
export function findExerciseSubstitutes(
  target: Exercise,
  catalog: Exercise[],
  options?: { limit?: number; avoidJoint?: JointConcern | null },
): Exercise[] {
  const limit = options?.limit ?? 4;
  const avoidJoint = options?.avoidJoint ?? null;

  return catalog
    .filter((candidate) => candidate.id !== target.id && candidate.muscleGroup === target.muscleGroup)
    .map((candidate) => {
      let score = 10;

      // Mesmo padrão biomecânico (ex.: empurrar <-> empurrar, puxar <-> puxar)
      if (candidate.movementPattern === target.movementPattern) {
        score += 40;
      }

      // Equipamento diferente ganha bônus pois a dor típica é "máquina/aparelho ocupado"
      if (candidate.equipment !== target.equipment) {
        score += 20;
      }

      // Músculo principal semelhante
      if (
        candidate.primaryMuscle.toLowerCase().includes(target.primaryMuscle.toLowerCase().split(' ')[0])
      ) {
        score += 15;
      }

      // Mesma dificuldade ou mais acessível para iniciantes
      if (candidate.difficulty === target.difficulty) {
        score += 10;
      } else if (candidate.difficulty === 'iniciante') {
        score += 6;
      }

      if (avoidJoint && candidate.jointCaution.includes(avoidJoint)) {
        score -= 50;
      }

      return { candidate, score };
    })
    .sort((a, b) => b.score - a.score || a.candidate.name.localeCompare(b.candidate.name, 'pt-BR'))
    .slice(0, limit)
    .map((entry) => entry.candidate);
}
