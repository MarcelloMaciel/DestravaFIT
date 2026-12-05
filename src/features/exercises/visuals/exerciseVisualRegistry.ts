import {
  PRIMARY_MUSCLE_HEX,
  SECONDARY_MUSCLE_HEX,
  computeMovementPhase,
  renderAnatomicalBodyMapSvg,
  wrapAnatomicalStudioSvg,
  type AnatomicalMuscleId,
  type MovementPhaseState,
  type MuscleHighlightMap,
  type PerspectiveId,
} from './anatomicalEngine.ts';
import { CORE_SCENES } from './scenesCore.ts';
import { LEGS_SCENES } from './scenesLegs.ts';
import { PULL_SCENES } from './scenesPull.ts';
import { PUSH_SCENES } from './scenesPush.ts';
import type { ExerciseSceneDefinition, ExerciseVisualCues } from './types.ts';

export const ALL_EXERCISE_SCENES: ExerciseSceneDefinition[] = [
  ...PUSH_SCENES,
  ...PULL_SCENES,
  ...LEGS_SCENES,
  ...CORE_SCENES,
];

export const EXERCISE_SCENE_BY_SLUG: Record<string, ExerciseSceneDefinition> = Object.fromEntries(
  ALL_EXERCISE_SCENES.map((scene) => [scene.slug, scene]),
);

export const PERSPECTIVE_META: Record<
  PerspectiveId,
  { id: PerspectiveId; label: string; shortLabel: string; description: string }
> = {
  lateral: {
    id: 'lateral',
    label: 'Vista Lateral',
    shortLabel: 'Lateral',
    description: 'Perfil biomecânico ideal para postura da coluna, amplitude e trajetória.',
  },
  frontal: {
    id: 'frontal',
    label: 'Vista Frontal',
    shortLabel: 'Frontal',
    description: 'Alinhamento simétrico de ombros, pegada, joelhos e abertura da base.',
  },
  posterior: {
    id: 'posterior',
    label: 'Vista Posterior',
    shortLabel: 'Posterior',
    description: 'Retração escapular, ativação dorsal, glúteos e cadeia posterior.',
  },
  anatomical: {
    id: 'anatomical',
    label: 'Região Muscular',
    shortLabel: 'Músculos',
    description: 'Mapa anatômico frente e costas com músculos principais e auxiliares em contração.',
  },
};

export const ANATOMICAL_MUSCLE_LABELS: Record<AnatomicalMuscleId, string> = {
  peitoral: 'Peitoral',
  deltoides: 'Deltoides (Ombros)',
  triceps: 'Tríceps braquial',
  latissimo_dorso: 'Latíssimo do dorso (Costas)',
  trapezio: 'Trapézio',
  romboides: 'Romboides',
  biceps: 'Bíceps braquial',
  braquial_braquiorradial: 'Braquial e Antebraço',
  quadriceps: 'Quadríceps',
  isquiotibiais: 'Isquiotibiais (Posterior de coxa)',
  gluteos: 'Glúteos',
  panturrilhas: 'Panturrilhas',
  adutores_abdutores: 'Adutores / Abdutores',
  reto_abdominal: 'Reto abdominal',
  obliquos: 'Oblíquos',
  transverso_abdominal: 'Transverso abdominal',
  eretor_espinha: 'Eretor da espinha (Lombar)',
  multifidos: 'Multífidos (Estabilizadores lombares)',
};

export function hasVerifiedVisualDemonstration(slug: string): boolean {
  return Object.prototype.hasOwnProperty.call(EXERCISE_SCENE_BY_SLUG, slug);
}

export function getExerciseVisualSpec(slug: string): ExerciseSceneDefinition | null {
  return EXERCISE_SCENE_BY_SLUG[slug] ?? null;
}

export function getAvailablePerspectives(slug: string): PerspectiveId[] {
  const scene = getExerciseVisualSpec(slug);
  if (!scene) return [];
  const list: PerspectiveId[] = [scene.primaryPerspective];
  if (scene.secondaryPerspective !== scene.primaryPerspective) {
    list.push(scene.secondaryPerspective);
  }
  list.push('anatomical');
  return list;
}

export function renderExerciseFrameSvg(
  slug: string,
  perspective: PerspectiveId,
  rawT: number,
  opts?: { width?: number; height?: number; hideHud?: boolean },
): { svg: string; phase: MovementPhaseState } | null {
  const scene = getExerciseVisualSpec(slug);
  if (!scene) return null;

  const phase = computeMovementPhase(rawT, { isometricHold: scene.isometricHold });
  if (perspective === 'anatomical') {
    return {
      svg: renderAnatomicalBodyMapSvg(scene.muscles, phase),
      phase,
    };
  }

  const inner =
    perspective === scene.secondaryPerspective
      ? scene.renderSecondary(phase, scene.muscles)
      : scene.renderPrimary(phase, scene.muscles);

  const svg = wrapAnatomicalStudioSvg(inner, phase, {
    width: opts?.width,
    height: opts?.height,
    hideHud: opts?.hideHud,
    hasSecondary: scene.muscles.secondary.length > 0,
  });

  return { svg, phase };
}

export {
  PRIMARY_MUSCLE_HEX,
  SECONDARY_MUSCLE_HEX,
  computeMovementPhase,
  type AnatomicalMuscleId,
  type ExerciseSceneDefinition,
  type ExerciseVisualCues,
  type MovementPhaseState,
  type MuscleHighlightMap,
  type PerspectiveId,
};
