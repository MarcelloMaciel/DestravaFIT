import type {
  AnatomicalMuscleId,
  MovementPhaseState,
  MuscleHighlightMap,
  PerspectiveId,
} from './anatomicalEngine.ts';

export interface ExerciseVisualCues {
  /** Resumo curto da direção e cadência do movimento */
  direction: string;
  /** Amplitude ideal recomendada */
  amplitude: string;
  /** Posicionamento correto de mãos e pés */
  handsAndFeet: string;
  /** Alinhamento articular e postura da coluna */
  jointAndSpine: string;
  /** Principal erro técnico a evitar */
  commonErrorAlert: string;
}

export interface ExerciseSceneDefinition {
  slug: string;
  /** Perspectiva principal renderizada no vídeo HD MP4 e miniatura WebP */
  primaryPerspective: Exclude<PerspectiveId, 'anatomical'>;
  /** Segunda perspectiva complementar (ortogonal) disponível para alternância interativa */
  secondaryPerspective: Exclude<PerspectiveId, 'anatomical'>;
  /** Caso isométrico (ex.: pranchas), usa janela estendida de contração com entrada/saída completa */
  isometricHold?: boolean;
  /** Destaque cromático distinto para músculos principais vs secundários/auxiliares */
  muscles: MuscleHighlightMap;
  /** Indicadores visuais complementares de execução */
  cues?: Partial<ExerciseVisualCues>;
  /** Renderiza o conteúdo interno SVG (sem wrapper) na perspectiva principal */
  renderPrimary: (phase: MovementPhaseState, muscles: MuscleHighlightMap) => string;
  /** Renderiza o conteúdo interno SVG (sem wrapper) na perspectiva ortogonal complementar */
  renderSecondary: (phase: MovementPhaseState, muscles: MuscleHighlightMap) => string;
}

export type { AnatomicalMuscleId, MovementPhaseState, MuscleHighlightMap, PerspectiveId };
