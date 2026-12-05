/**
 * Motor Anatômico e Biomecânico Unificado do DestravaFIT
 * ------------------------------------------------------
 * Compartilhado entre:
 * 1. Pipeline offline de geração de vídeos HD MP4 (720x540, H.264, 24fps) e miniaturas WebP (`scripts/generate-media.mjs`)
 * 2. Visualizador interativo multi-perspectiva e Mapa Anatômico Muscular no `ExercisePlayer`
 *
 * Princípios biomecânicos:
 * - Cinemática inversa analítica de 2 segmentos (solveIK): comprimentos ósseos 100% constantes entre todos os quadros (zero deformação corporal).
 * - Cadência didática em 5 fases: 1. Posição Inicial -> 2. Fase Concêntrica -> 3. Ponto de Contração -> 4. Fase Excêntrica -> 5. Repetição Contínua.
 * - Destaque anatômico em duas cores distintas:
 *   • Músculo(s) Principal(is): Carmim Anatômico (#E11D48 / #F43F5E)
 *   • Músculo(s) Secundário(s) / Auxiliar(es): Âmbar Anatômico (#F59E0B / #FBBF24)
 */

export type AnatomicalMuscleId =
  | 'peitoral'
  | 'deltoides'
  | 'triceps'
  | 'latissimo_dorso'
  | 'trapezio'
  | 'romboides'
  | 'biceps'
  | 'braquial_braquiorradial'
  | 'quadriceps'
  | 'isquiotibiais'
  | 'gluteos'
  | 'panturrilhas'
  | 'adutores_abdutores'
  | 'reto_abdominal'
  | 'obliquos'
  | 'transverso_abdominal'
  | 'eretor_espinha'
  | 'multifidos';

export type PerspectiveId = 'lateral' | 'frontal' | 'posterior' | 'anatomical';

export interface Point {
  x: number;
  y: number;
}

export interface MuscleHighlightMap {
  primary: AnatomicalMuscleId[];
  secondary: AnatomicalMuscleId[];
}

export interface MovementPhaseState {
  /** Progresso biomecânico normalizado [0..1] (0 = início, 1 = pico de contração) */
  p: number;
  /** Tempo normalizado do ciclo [0..1) */
  t: number;
  /** Índice da fase (1 a 5) */
  phaseIndex: 1 | 2 | 3 | 4 | 5;
  /** Nome curto da fase para HUD/interface */
  phaseLabel: string;
  /** Verdadeiro durante subida/contração concêntrica e pico */
  isConcentric: boolean;
}

export const STUDIO_VIEWBOX_W = 480;
export const STUDIO_VIEWBOX_H = 360;
export const RENDER_OUTPUT_W = 720;
export const RENDER_OUTPUT_H = 540;
export const FLOOR_Y = 304;

export const PRIMARY_MUSCLE_HEX = '#E11D48';
export const SECONDARY_MUSCLE_HEX = '#F59E0B';

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
export const clamp = (v: number, min: number, max: number): number =>
  Math.max(min, Math.min(max, v));
const round1 = (n: number): number => Math.round(n * 10) / 10;

export function pt(x: number, y: number): Point {
  return { x: round1(x), y: round1(y) };
}

function smoothstep(u: number): number {
  const c = clamp(u, 0, 1);
  return c * c * (3 - 2 * c);
}

/**
 * Curva biomecânica em 5 fases distintas (ciclo contínuo de 4.0s):
 * 1. Posição inicial (estabilização postural)
 * 2. Fase concêntrica (contração fluida)
 * 3. Ponto de contração (pausa isométrica no pico)
 * 4. Fase excêntrica (retorno mais lento e controlado)
 * 5. Repetição contínua (transição suave sem salto para o próximo ciclo)
 */
export function computeMovementPhase(
  rawT: number,
  opts?: { isometricHold?: boolean },
): MovementPhaseState {
  const t = ((rawT % 1) + 1) % 1;
  const iso = Boolean(opts?.isometricHold);

  const tStartEnd = 0.09;
  const tConcEnd = iso ? 0.27 : 0.42;
  const tPeakEnd = iso ? 0.72 : 0.54;
  const tEccEnd = 0.93;

  if (t < tStartEnd) {
    return {
      p: 0,
      t,
      phaseIndex: 1,
      phaseLabel: '1. Posição inicial',
      isConcentric: true,
    };
  }
  if (t < tConcEnd) {
    const u = (t - tStartEnd) / (tConcEnd - tStartEnd);
    return {
      p: smoothstep(u),
      t,
      phaseIndex: 2,
      phaseLabel: '2. Fase concêntrica',
      isConcentric: true,
    };
  }
  if (t < tPeakEnd) {
    // Micro-tensão fisiológica sutil no pico para manter sensação viva
    const micro = 1 - 0.015 * Math.sin(((t - tConcEnd) / (tPeakEnd - tConcEnd)) * Math.PI);
    return {
      p: clamp(micro, 0.98, 1),
      t,
      phaseIndex: 3,
      phaseLabel: '3. Ponto de contração',
      isConcentric: true,
    };
  }
  if (t < tEccEnd) {
    const u = (t - tPeakEnd) / (tEccEnd - tPeakEnd);
    return {
      p: 1 - smoothstep(u),
      t,
      phaseIndex: 4,
      phaseLabel: '4. Fase excêntrica',
      isConcentric: false,
    };
  }
  return {
    p: 0,
    t,
    phaseIndex: 5,
    phaseLabel: '5. Repetição contínua',
    isConcentric: false,
  };
}

/**
 * Cinemática inversa analítica 2D de 2 ossos:
 * Mantém comprimentos L1 e L2 rigorosamente constantes em todos os frames.
 */
export function solveIK(
  a: Point,
  b: Point,
  L1: number,
  L2: number,
  flip: 1 | -1 = 1,
): { mid: Point; end: Point } {
  let dx = b.x - a.x;
  let dy = b.y - a.y;
  let d = Math.hypot(dx, dy);
  const minD = Math.abs(L1 - L2) + 2;
  const maxD = L1 + L2 - 0.6;

  if (d < 0.001) {
    dx = 0;
    dy = minD;
    d = minD;
  }

  const clampedD = clamp(d, minD, maxD);
  const ux = dx / d;
  const uy = dy / d;
  const end = pt(a.x + ux * clampedD, a.y + uy * clampedD);

  const cosA = clamp(
    (L1 * L1 + clampedD * clampedD - L2 * L2) / (2 * L1 * clampedD),
    -1,
    1,
  );
  const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
  const nx = -uy * flip;
  const ny = ux * flip;

  const mid = pt(
    a.x + (ux * cosA + nx * sinA) * L1,
    a.y + (uy * cosA + ny * sinA) * L1,
  );
  return { mid, end };
}

function segTransform(a: Point, b: Point, nominalLen: number): {
  tx: number;
  ty: number;
  deg: number;
  sx: number;
  len: number;
} {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.max(1, Math.hypot(dx, dy));
  const deg = round1((Math.atan2(dy, dx) * 180) / Math.PI);
  const sx = round1((len / nominalLen) * 100) / 100;
  return { tx: a.x, ty: a.y, deg, sx, len };
}

/**
 * Retorna +1 ou -1 para que o eixo +Y local do segmento (a -> b) aponte na direção `desiredWorldDir`.
 */
export function orientToward(a: Point, b: Point, desiredWorldDir: Point): 1 | -1 {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  // Em SVG (+Y para baixo), o vetor +Y local após rotate(atan2(dy, dx)) é (-dy, dx)
  const dot = -dy * desiredWorldDir.x + dx * desiredWorldDir.y;
  return dot >= 0 ? 1 : -1;
}

/**
 * Determina automaticamente o lado côncavo/convexo de uma articulação em dobradiça (cotovelo ou joelho).
 */
export function hingeSide(
  prox: Point,
  joint: Point,
  dist: Point,
  segA: Point,
  segB: Point,
  wantConvexSide: boolean,
  fallbackDir: Point,
): 1 | -1 {
  const midX = (prox.x + dist.x) / 2;
  const midY = (prox.y + dist.y) / 2;
  const vx = wantConvexSide ? joint.x - midX : midX - joint.x;
  const vy = wantConvexSide ? joint.y - midY : midY - joint.y;
  if (Math.hypot(vx, vy) < 2.2) {
    return orientToward(segA, segB, fallbackDir);
  }
  return orientToward(segA, segB, { x: vx, y: vy });
}

function getMuscleRole(
  muscle: AnatomicalMuscleId | AnatomicalMuscleId[],
  highlights: MuscleHighlightMap,
): 'primary' | 'secondary' | 'none' {
  const list = Array.isArray(muscle) ? muscle : [muscle];
  if (list.some((m) => highlights.primary.includes(m))) return 'primary';
  if (list.some((m) => highlights.secondary.includes(m))) return 'secondary';
  return 'none';
}

function muscleStyle(
  role: 'primary' | 'secondary' | 'none',
  contraction: number,
  isFar = false,
): { fill: string; opacity: string; stroke: string; fiberStroke: string } | null {
  if (role === 'none') return null;
  const c = clamp(contraction, 0, 1);
  const farMul = isFar ? 0.72 : 1;
  if (role === 'primary') {
    const op = ((0.56 + 0.39 * c) * farMul).toFixed(2);
    return {
      fill: 'url(#dfPrimaryGrad)',
      opacity: op,
      stroke: '#9F1239',
      fiberStroke: 'rgba(255,228,230,0.48)',
    };
  }
  const op = ((0.44 + 0.34 * c) * farMul).toFixed(2);
  return {
    fill: 'url(#dfSecondaryGrad)',
    opacity: op,
    stroke: '#B45309',
    fiberStroke: 'rgba(254,243,199,0.46)',
  };
}

export function drawJointRing(p: Point, r = 2.7, isFar = false): string {
  if (isFar) return '';
  return `<circle cx="${p.x}" cy="${p.y}" r="${r}" fill="#F8FAFC" stroke="#475569" stroke-width="1.3" />`;
}

/**
 * Cabeça humana anatômica em perfil lateral (facing: 1 = olhando p/ direita, -1 = olhando p/ esquerda)
 */
export function drawHeadSide(
  neckBase: Point,
  headCenter: Point,
  facing: 1 | -1 = 1,
  tiltDeg = 0,
): string {
  const neckAngle =
    (Math.atan2(headCenter.y - neckBase.y, headCenter.x - neckBase.x) * 180) / Math.PI;
  const neckLen = Math.max(8, Math.hypot(headCenter.x - neckBase.x, headCenter.y - neckBase.y));
  const rot = round1(tiltDeg);
  return `
    <g>
      <!-- Pescoço anatômico com linha esternocleidomastoidea -->
      <g transform="translate(${neckBase.x}, ${neckBase.y}) rotate(${round1(neckAngle)})">
        <path d="M -2,-5.5 L ${round1(neckLen)},-4.8 L ${round1(neckLen)},4.8 L -2,5.5 Z" fill="url(#dfSkinNear)" stroke="#475569" stroke-width="1.2" />
        <line x1="2" y1="${facing * 2.5}" x2="${round1(neckLen * 0.8)}" y2="${-facing * 1.5}" stroke="#94A3B8" stroke-width="0.9" opacity="0.65" />
      </g>
      <!-- Crânio, perfil facial e cabelo atlético -->
      <g transform="translate(${headCenter.x}, ${headCenter.y}) scale(${facing}, 1) rotate(${rot})">
        <path d="M -13,-4 C -14,-14 -4,-18 5,-16 C 12,-14 14,-8 14,-3 L 16.2,1.2 L 13.8,3.6 C 13.8,7.2 13,11.5 9.2,13.5 C 4.5,14.5 -2,12.5 -7,9 C -11.5,6 -13,1 -13,-4 Z"
              fill="url(#dfSkinNear)" stroke="#334155" stroke-width="1.35" stroke-linejoin="round" />
        <!-- Cabelo atlético limpo -->
        <path d="M -13.2,-3 C -14.2,-14.5 -3.5,-18.8 6.5,-16.2 C 11.5,-14.8 13.6,-11 13.2,-8.2 C 9.5,-10.2 4.5,-10 -0.5,-8.5 C -4.2,-7.2 -6.2,-3.2 -8.2,-0.5 C -10.5,-0.5 -12.4,-1.5 -13.2,-3 Z"
              fill="#0F172A" />
        <!-- Orelha e linha mandibular sutil -->
        <path d="M -3.5,-1 C -1.8,-1 -1.5,3.5 -3.6,4.2" fill="none" stroke="#64748B" stroke-width="1.1" stroke-linecap="round" />
        <circle cx="9.6" cy="-2.2" r="1.15" fill="#1E293B" />
      </g>
    </g>
  `;
}

export function drawHeadFront(neckBase: Point, headCenter: Point, isBack = false): string {
  return `
    <g>
      <rect x="${round1(neckBase.x - 5.5)}" y="${round1(Math.min(neckBase.y, headCenter.y + 8))}" width="11" height="${round1(Math.max(10, Math.abs(neckBase.y - headCenter.y)))}" rx="4" fill="url(#dfSkinNear)" stroke="#475569" stroke-width="1.2" />
      <g transform="translate(${headCenter.x}, ${headCenter.y})">
        <path d="M -12.5,-4 C -12.5,-14.5 -6.5,-17.5 0,-17.5 C 6.5,-17.5 12.5,-14.5 12.5,-4 C 12.5,5 8.2,14 0,14.5 C -8.2,14 -12.5,5 -12.5,-4 Z"
              fill="url(#dfSkinNear)" stroke="#334155" stroke-width="1.35" />
        <!-- Orelhas -->
        <path d="M -12.6,-2.5 C -14.8,-2.5 -14.8,3.2 -12.3,3.8" fill="url(#dfSkinNear)" stroke="#475569" stroke-width="1.1" />
        <path d="M 12.6,-2.5 C 14.8,-2.5 14.8,3.2 12.3,3.8" fill="url(#dfSkinNear)" stroke="#475569" stroke-width="1.1" />
        ${
          isBack
            ? `<path d="M -12.6,-3.5 C -12.8,-15 -6.5,-18 0,-18 C 6.5,-18 12.8,-15 12.6,-3.5 C 11,4 7,7.5 0,7.5 C -7,7.5 -11,4 -12.6,-3.5 Z" fill="#0F172A" />`
            : `<path d="M -12.7,-4.5 C -12.8,-15 -6.5,-18 0,-18 C 6.5,-18 12.8,-15 12.7,-4.5 C 9.5,-9 4.5,-10.5 0,-10.2 C -4.5,-10.5 -9.5,-9 -12.7,-4.5 Z" fill="#0F172A" />
               <line x1="-5.5" y1="-2.2" x2="-2.5" y2="-2.2" stroke="#334155" stroke-width="1.2" stroke-linecap="round" />
               <line x1="2.5" y1="-2.2" x2="5.5" y2="-2.2" stroke="#334155" stroke-width="1.2" stroke-linecap="round" />
               <path d="M -2.5,6.8 Q 0,8.2 2.5,6.8" fill="none" stroke="#64748B" stroke-width="1.1" stroke-linecap="round" />`
        }
      </g>
    </g>
  `;
}

/**
 * Tronco anatômico lateral (hip -> shoulder).
 * `anteriorSide`: 1 se o peito/abdômen aponta para +Y local, -1 se aponta para -Y local.
 * Dica: Quando hip=(240,190) e shoulder=(240,115), dx=0, dy=-75 => angle=-90°.
 * Nesse ângulo (-90°), +Y local aponta para +X da tela (direita)!
 * Portanto, se o atleta olha p/ DIREITA (facing=1), anteriorSide = 1; se olha p/ ESQUERDA (facing=-1), anteriorSide = -1.
 */
export function drawTorsoSide(
  hip: Point,
  shoulder: Point,
  anteriorSide: 1 | -1,
  highlights: MuscleHighlightMap,
  contraction: number,
): string {
  const { tx, ty, deg, sx } = segTransform(hip, shoulder, 76);

  const pecStyle = muscleStyle(getMuscleRole('peitoral', highlights), contraction);
  const latStyle = muscleStyle(
    getMuscleRole(['latissimo_dorso', 'romboides'], highlights),
    contraction,
  );
  const trapStyle = muscleStyle(getMuscleRole('trapezio', highlights), contraction);
  const absStyle = muscleStyle(
    getMuscleRole(['reto_abdominal', 'transverso_abdominal'], highlights),
    contraction,
  );
  const oblStyle = muscleStyle(getMuscleRole('obliquos', highlights), contraction);
  const lumbarStyle = muscleStyle(
    getMuscleRole(['eretor_espinha', 'multifidos'], highlights),
    contraction,
  );
  const gluteStyle = muscleStyle(
    getMuscleRole(['gluteos', 'adutores_abdutores'], highlights),
    contraction,
  );

  return `
    <g transform="translate(${tx}, ${ty}) rotate(${deg}) scale(${sx}, ${anteriorSide})">
      <!-- Base anatômica do tronco (pelve -> caixa torácica -> ombro) -->
      <path d="M -8,-11 C 4,-14 16,-11 28,-10.5 C 44,-11 60,-15 74,-13 C 81,-11 84,-4 83,3 C 81,11 71,16.5 58,16 C 43,15.5 31,12.5 18,12 C 6,12 -5,9 -9,1 C -11,-4 -10,-8 -8,-11 Z"
            fill="url(#dfSkinNear)" stroke="#334155" stroke-width="1.35" stroke-linejoin="round" />

      <!-- Shorts esportivos discretos na pelve -->
      <path d="M -10,-10.5 C 2,-13.5 13,-11.5 19,-10.5 L 19,12 C 10,12.2 -3,10 -9.5,2 C -11,-3 -11,-7 -10,-10.5 Z"
            fill="#1E293B" stroke="#0F172A" stroke-width="1.1" />

      <!-- Linhas anatômicas base sutis -->
      <path d="M 52,14.8 C 57,7 66,4 76,7" fill="none" stroke="#94A3B8" stroke-width="1" opacity="0.55" />
      <path d="M 24,11.2 L 49,13.5" fill="none" stroke="#94A3B8" stroke-width="0.9" stroke-dasharray="4 3" opacity="0.45" />

      <!-- GLÚTEOS (região pélvica posterior: -Y) -->
      ${
        gluteStyle
          ? `<path d="M -10,-2 C -9,-11 3,-15 16,-12 C 17,-6 13,-1 4,0 C -3,1 -8,0 -10,-2 Z"
                   fill="${gluteStyle.fill}" opacity="${gluteStyle.opacity}" stroke="${gluteStyle.stroke}" stroke-width="1.1" />
             <path d="M -5,-9 C 2,-11 9,-10 13,-7" fill="none" stroke="${gluteStyle.fiberStroke}" stroke-width="0.9" />`
          : ''
      }

      <!-- LOMBAR / ERETOR DA ESPINHA / MULTÍFIDOS (coluna posterior) -->
      ${
        lumbarStyle
          ? `<path d="M 16,-10.5 C 26,-11 39,-11.8 49,-12.5 C 49,-7.5 46,-5 38,-4.8 C 28,-4.5 20,-5.5 16,-10.5 Z"
                   fill="${lumbarStyle.fill}" opacity="${lumbarStyle.opacity}" stroke="${lumbarStyle.stroke}" stroke-width="1" />`
          : ''
      }

      <!-- LATÍSSIMO DO DORSO & ROMBOIDES (asa dorsal) -->
      ${
        latStyle
          ? `<path d="M 35,-11 C 49,-13.5 64,-15 74,-12 C 73,-4 65,1 54,1.5 C 44,1.5 38,-4 35,-11 Z"
                   fill="${latStyle.fill}" opacity="${latStyle.opacity}" stroke="${latStyle.stroke}" stroke-width="1.1" />
             <path d="M 42,-9 L 69,-9 M 46,-5 L 67,-4" fill="none" stroke="${latStyle.fiberStroke}" stroke-width="0.9" />`
          : ''
      }

      <!-- TRAPÉZIO (borda cérvico-escapular superior) -->
      ${
        trapStyle
          ? `<path d="M 62,-13.8 C 70,-15.2 79,-13.5 84,-8 C 79,-4.5 70,-5 62,-9 Z"
                   fill="${trapStyle.fill}" opacity="${trapStyle.opacity}" stroke="${trapStyle.stroke}" stroke-width="1" />`
          : ''
      }

      <!-- RETO ABDOMINAL / TRANSVERSO (parede anterior +Y) -->
      ${
        absStyle
          ? `<path d="M 19,5.5 C 31,5 43,5.8 53,8 C 53,13.5 43,14.8 31,13.6 C 23,12.8 19,10.5 19,5.5 Z"
                   fill="${absStyle.fill}" opacity="${absStyle.opacity}" stroke="${absStyle.stroke}" stroke-width="1" />
             <line x1="30" y1="5.5" x2="30" y2="13.2" stroke="${absStyle.fiberStroke}" stroke-width="0.9" />
             <line x1="41" y1="6.2" x2="41" y2="14" stroke="${absStyle.fiberStroke}" stroke-width="0.9" />`
          : ''
      }

      <!-- OBLÍQUOS (faixa lateral oblíqua do tronco) -->
      ${
        oblStyle
          ? `<path d="M 20,-1 C 32,-1.5 45,0 52,4.5 C 48,8.5 34,8 20,6 Z"
                   fill="${oblStyle.fill}" opacity="${oblStyle.opacity}" stroke="${oblStyle.stroke}" stroke-width="1" />`
          : ''
      }

      <!-- PEITORAL MAIOR & MENOR (placa torácica ântero-superior +Y) -->
      ${
        pecStyle
          ? `<path d="M 53,2.5 C 63,0.5 74,1.5 80,7 C 78,14 68,16.8 56,15.5 C 52,13 51,7.5 53,2.5 Z"
                   fill="${pecStyle.fill}" opacity="${pecStyle.opacity}" stroke="${pecStyle.stroke}" stroke-width="1.15" />
             <path d="M 57,12 C 64,11 71,9 76,6 M 56,7.5 C 63,7 70,6 75,4.5" fill="none" stroke="${pecStyle.fiberStroke}" stroke-width="0.95" />`
          : ''
      }
    </g>
  `;
}

/**
 * Tronco anatômico frontal ou posterior (pelvisCenter -> shoulderMid)
 */
export function drawTorsoFrontOrBack(
  pelvis: Point,
  clavicleMid: Point,
  halfShoulderWidth: number,
  isBack: boolean,
  highlights: MuscleHighlightMap,
  contraction: number,
): string {
  const { tx, ty, deg, sx } = segTransform(pelvis, clavicleMid, 78);
  const hw = halfShoulderWidth;
  const waistW = hw * 0.68;
  const hipW = hw * 0.74;

  const pecStyle = muscleStyle(getMuscleRole('peitoral', highlights), contraction);
  const absStyle = muscleStyle(
    getMuscleRole(['reto_abdominal', 'transverso_abdominal'], highlights),
    contraction,
  );
  const oblStyle = muscleStyle(getMuscleRole('obliquos', highlights), contraction);
  const latStyle = muscleStyle(getMuscleRole('latissimo_dorso', highlights), contraction);
  const trapStyle = muscleStyle(getMuscleRole('trapezio', highlights), contraction);
  const rhombStyle = muscleStyle(getMuscleRole('romboides', highlights), contraction);
  const lumbarStyle = muscleStyle(
    getMuscleRole(['eretor_espinha', 'multifidos'], highlights),
    contraction,
  );
  const gluteStyle = muscleStyle(getMuscleRole('gluteos', highlights), contraction);

  return `
    <g transform="translate(${tx}, ${ty}) rotate(${deg}) scale(${sx}, 1)">
      <!-- Silhueta V-taper anatômica do tronco -->
      <path d="M -4,-${round1(hipW)} C 16,-${round1(waistW)} 44,-${round1(hw * 0.88)} 76,-${round1(hw)}
               C 83,-${round1(hw * 0.6)} 83,${round1(hw * 0.6)} 76,${round1(hw)}
               C 44,${round1(hw * 0.88)} 16,${round1(waistW)} -4,${round1(hipW)}
               C -10,${round1(hipW * 0.65)} -10,-${round1(hipW * 0.65)} -4,-${round1(hipW)} Z"
            fill="url(#dfSkinNear)" stroke="#334155" stroke-width="1.35" stroke-linejoin="round" />

      <!-- Shorts atléticos na pelve -->
      <path d="M -8,-${round1(hipW)} L 16,-${round1(waistW * 1.03)} L 16,${round1(waistW * 1.03)} L -8,${round1(hipW)} C -12,${round1(hipW * 0.4)} -12,-${round1(hipW * 0.4)} -8,-${round1(hipW)} Z"
            fill="#1E293B" stroke="#0F172A" stroke-width="1.1" />

      ${
        !isBack
          ? `
        <!-- VISTA FRONTAL -->
        <line x1="18" y1="0" x2="74" y2="0" stroke="#94A3B8" stroke-width="0.9" opacity="0.55" />
        ${
          latStyle
            ? `<path d="M 38,-${round1(waistW * 0.98)} C 52,-${round1(hw * 0.95)} 66,-${round1(hw)} 72,-${round1(hw * 0.85)} L 56,-${round1(waistW * 0.82)} Z"
                     fill="${latStyle.fill}" opacity="${latStyle.opacity}" stroke="${latStyle.stroke}" stroke-width="0.9" />
               <path d="M 38,${round1(waistW * 0.98)} C 52,${round1(hw * 0.95)} 66,${round1(hw)} 72,${round1(hw * 0.85)} L 56,${round1(waistW * 0.82)} Z"
                     fill="${latStyle.fill}" opacity="${latStyle.opacity}" stroke="${latStyle.stroke}" stroke-width="0.9" />`
            : ''
        }
        ${
          oblStyle
            ? `<path d="M 18,-${round1(waistW * 0.98)} L 46,-${round1(waistW * 1.02)} L 44,-${round1(waistW * 0.52)} L 18,-${round1(waistW * 0.5)} Z"
                     fill="${oblStyle.fill}" opacity="${oblStyle.opacity}" stroke="${oblStyle.stroke}" stroke-width="0.9" />
               <path d="M 18,${round1(waistW * 0.98)} L 46,${round1(waistW * 1.02)} L 44,${round1(waistW * 0.52)} L 18,${round1(waistW * 0.5)} Z"
                     fill="${oblStyle.fill}" opacity="${oblStyle.opacity}" stroke="${oblStyle.stroke}" stroke-width="0.9" />`
            : ''
        }
        ${
          absStyle
            ? `<rect x="17" y="-${round1(waistW * 0.52)}" width="34" height="${round1(waistW * 1.04)}" rx="5"
                     fill="${absStyle.fill}" opacity="${absStyle.opacity}" stroke="${absStyle.stroke}" stroke-width="1.05" />
               <line x1="17" y1="0" x2="51" y2="0" stroke="${absStyle.fiberStroke}" stroke-width="1" />
               <line x1="28" y1="-${round1(waistW * 0.48)}" x2="28" y2="${round1(waistW * 0.48)}" stroke="${absStyle.fiberStroke}" stroke-width="0.9" />
               <line x1="39" y1="-${round1(waistW * 0.48)}" x2="39" y2="${round1(waistW * 0.48)}" stroke="${absStyle.fiberStroke}" stroke-width="0.9" />`
            : `<rect x="19" y="-${round1(waistW * 0.45)}" width="31" height="${round1(waistW * 0.9)}" rx="4" fill="none" stroke="#94A3B8" stroke-width="0.8" opacity="0.35" />`
        }
        ${
          pecStyle
            ? `<path d="M 52,-1.2 L 74,-1.2 L 75,-${round1(hw * 0.86)} C 64,-${round1(hw * 0.92)} 54,-${round1(hw * 0.75)} 51,-${round1(waistW * 0.55)} Z"
                     fill="${pecStyle.fill}" opacity="${pecStyle.opacity}" stroke="${pecStyle.stroke}" stroke-width="1.1" />
               <path d="M 52,1.2 L 74,1.2 L 75,${round1(hw * 0.86)} C 64,${round1(hw * 0.92)} 54,${round1(hw * 0.75)} 51,${round1(waistW * 0.55)} Z"
                     fill="${pecStyle.fill}" opacity="${pecStyle.opacity}" stroke="${pecStyle.stroke}" stroke-width="1.1" />`
            : `<path d="M 52,-2 C 52,-${round1(hw * 0.75)} 62,-${round1(hw * 0.8)} 72,-${round1(hw * 0.82)} M 52,2 C 52,${round1(hw * 0.75)} 62,${round1(hw * 0.8)} 72,${round1(hw * 0.82)}" fill="none" stroke="#94A3B8" stroke-width="1" opacity="0.5" />`
        }
        ${
          trapStyle
            ? `<path d="M 75,-${round1(hw * 0.78)} L 84,-6 L 76,-4 Z" fill="${trapStyle.fill}" opacity="${trapStyle.opacity}" stroke="${trapStyle.stroke}" stroke-width="0.9" />
               <path d="M 75,${round1(hw * 0.78)} L 84,6 L 76,4 Z" fill="${trapStyle.fill}" opacity="${trapStyle.opacity}" stroke="${trapStyle.stroke}" stroke-width="0.9" />`
            : ''
        }
      `
          : `
        <!-- VISTA POSTERIOR (COSTAS & GLÚTEOS) -->
        <line x1="16" y1="0" x2="78" y2="0" stroke="#64748B" stroke-width="1" opacity="0.5" />
        ${
          gluteStyle
            ? `<ellipse cx="1" cy="-${round1(hipW * 0.48)}" rx="10" ry="${round1(hipW * 0.46)}" fill="${gluteStyle.fill}" opacity="${gluteStyle.opacity}" stroke="${gluteStyle.stroke}" stroke-width="1.05" />
               <ellipse cx="1" cy="${round1(hipW * 0.48)}" rx="10" ry="${round1(hipW * 0.46)}" fill="${gluteStyle.fill}" opacity="${gluteStyle.opacity}" stroke="${gluteStyle.stroke}" stroke-width="1.05" />`
            : ''
        }
        ${
          lumbarStyle
            ? `<rect x="16" y="-${round1(waistW * 0.42)}" width="25" height="${round1(waistW * 0.84)}" rx="4" fill="${lumbarStyle.fill}" opacity="${lumbarStyle.opacity}" stroke="${lumbarStyle.stroke}" stroke-width="1" />`
            : ''
        }
        ${
          latStyle
            ? `<path d="M 24,-3 L 68,-${round1(hw * 0.94)} C 52,-${round1(hw * 0.96)} 34,-${round1(waistW * 1.02)} 19,-${round1(waistW * 0.86)} Z"
                     fill="${latStyle.fill}" opacity="${latStyle.opacity}" stroke="${latStyle.stroke}" stroke-width="1.1" />
               <path d="M 24,3 L 68,${round1(hw * 0.94)} C 52,${round1(hw * 0.96)} 34,${round1(waistW * 1.02)} 19,${round1(waistW * 0.86)} Z"
                     fill="${latStyle.fill}" opacity="${latStyle.opacity}" stroke="${latStyle.stroke}" stroke-width="1.1" />`
            : ''
        }
        ${
          rhombStyle
            ? `<polygon points="48,-${round1(hw * 0.56)} 68,-${round1(hw * 0.62)} 68,-3 46,-3" fill="${rhombStyle.fill}" opacity="${rhombStyle.opacity}" stroke="${rhombStyle.stroke}" stroke-width="1" />
               <polygon points="48,${round1(hw * 0.56)} 68,${round1(hw * 0.62)} 68,3 46,3" fill="${rhombStyle.fill}" opacity="${rhombStyle.opacity}" stroke="${rhombStyle.stroke}" stroke-width="1" />`
            : ''
        }
        ${
          trapStyle
            ? `<polygon points="84,0 74,-${round1(hw * 0.72)} 42,0 74,${round1(hw * 0.72)}"
                        fill="${trapStyle.fill}" opacity="${trapStyle.opacity}" stroke="${trapStyle.stroke}" stroke-width="1.1" />`
            : `<polygon points="82,0 74,-${round1(hw * 0.58)} 46,0 74,${round1(hw * 0.58)}" fill="none" stroke="#94A3B8" stroke-width="0.9" opacity="0.45" />`
        }
      `
      }
    </g>
  `;
}

/**
 * Braço superior anatômico (shoulder -> elbow): Deltoide, Bíceps e Tríceps
 */
export function drawUpperArm(
  shoulder: Point,
  elbow: Point,
  bicepsSide: 1 | -1,
  highlights: MuscleHighlightMap,
  contraction: number,
  isFar = false,
): string {
  const { tx, ty, deg, sx } = segTransform(shoulder, elbow, 44);
  const skinFill = isFar ? 'url(#dfSkinFar)' : 'url(#dfSkinNear)';
  const strokeCol = isFar ? '#64748B' : '#334155';

  const deltStyle = muscleStyle(getMuscleRole('deltoides', highlights), contraction, isFar);
  const bicStyle = muscleStyle(getMuscleRole('biceps', highlights), contraction, isFar);
  const triStyle = muscleStyle(getMuscleRole('triceps', highlights), contraction, isFar);
  const bicPeak = round1(8.2 + (bicStyle ? 2.2 * contraction : 0.6 * contraction));

  return `
    <g transform="translate(${tx}, ${ty}) rotate(${deg}) scale(${sx}, ${bicepsSide})">
      <!-- Contorno anatômico do braço (úmero + ventres musculares) -->
      <path d="M -5,-7.5 C 6,-9.5 22,-9.2 34,-6.5 L 44,-4.5 L 44,4.8 C 35,6.2 24,${bicPeak} 12,7.8 C 3,7.5 -5,4.5 -5,-7.5 Z"
            fill="${skinFill}" stroke="${strokeCol}" stroke-width="1.3" stroke-linejoin="round" />

      <!-- TRÍCEPS BRAQUIAL (-Y posterior) -->
      ${
        triStyle
          ? `<path d="M 7,-8.6 C 18,-9.8 31,-8.5 41,-5 L 39,-0.8 C 28,-1.8 16,-2.2 7,-3.5 Z"
                   fill="${triStyle.fill}" opacity="${triStyle.opacity}" stroke="${triStyle.stroke}" stroke-width="1" />`
          : ''
      }

      <!-- BÍCEPS BRAQUIAL (+Y anterior, com pico de contração dinâmico) -->
      ${
        bicStyle
          ? `<path d="M 10,1.2 C 18,${round1(bicPeak + 0.8)} 31,${round1(bicPeak + 0.4)} 40,3.8 L 38,0.2 C 28,-0.5 18,-0.5 10,1.2 Z"
                   fill="${bicStyle.fill}" opacity="${bicStyle.opacity}" stroke="${bicStyle.stroke}" stroke-width="1.05" />`
          : ''
      }

      <!-- DELTOIDE (cápsula proximal do ombro em gota) -->
      ${
        deltStyle
          ? `<path d="M -7,-7.8 C 1,-10.5 13,-8.8 18,-1.2 C 13,6.5 1,8.5 -7,5.2 C -9.5,1 -9.5,-4 -7,-7.8 Z"
                   fill="${deltStyle.fill}" opacity="${deltStyle.opacity}" stroke="${deltStyle.stroke}" stroke-width="1.1" />
             <line x1="-4" y1="0" x2="13" y2="-0.5" stroke="${deltStyle.fiberStroke}" stroke-width="0.9" />`
          : `<path d="M -5,4.5 C 4,5.5 12,3 16,-1" fill="none" stroke="#94A3B8" stroke-width="0.9" opacity="0.5" />`
      }
    </g>
    ${drawJointRing(shoulder, 2.5, isFar)}
  `;
}

/**
 * Antebraço anatômico + mão empunhando equipamento (elbow -> hand)
 */
export function drawForearmAndHand(
  elbow: Point,
  hand: Point,
  flexorSide: 1 | -1,
  highlights: MuscleHighlightMap,
  contraction: number,
  isFar = false,
): string {
  const { tx, ty, deg, sx } = segTransform(elbow, hand, 40);
  const skinFill = isFar ? 'url(#dfSkinFar)' : 'url(#dfSkinNear)';
  const strokeCol = isFar ? '#64748B' : '#334155';
  const foreStyle = muscleStyle(
    getMuscleRole('braquial_braquiorradial', highlights),
    contraction,
    isFar,
  );

  return `
    <g transform="translate(${tx}, ${ty}) rotate(${deg}) scale(${sx}, ${flexorSide})">
      <!-- Antebraço afunilando do braquiorradial até o punho -->
      <path d="M -2,-5.5 C 8,-7.2 20,-5.8 35,-3.6 L 36,3.6 C 21,5.6 9,6.8 -2,4.8 Z"
            fill="${skinFill}" stroke="${strokeCol}" stroke-width="1.25" stroke-linejoin="round" />
      ${
        foreStyle
          ? `<path d="M 1,-6.2 C 11,-7.6 22,-5.8 31,-3.2 L 30,2.2 C 20,4.2 10,4.5 1,2.5 Z"
                   fill="${foreStyle.fill}" opacity="${foreStyle.opacity}" stroke="${foreStyle.stroke}" stroke-width="1" />`
          : ''
      }
      <!-- Mão anatômica fechada em pegada firme -->
      <path d="M 35,-4.5 C 39.5,-5.2 43.5,-3.5 43.8,0 C 43.5,3.8 39.5,5.2 35,4.2 Z"
            fill="${skinFill}" stroke="${strokeCol}" stroke-width="1.25" />
    </g>
    ${drawJointRing(elbow, 2.4, isFar)}
  `;
}

/**
 * Coxa anatômica (hip -> knee): Quadríceps, Isquiotibiais e Adutores/Abdutores
 */
export function drawThigh(
  hip: Point,
  knee: Point,
  quadSide: 1 | -1,
  highlights: MuscleHighlightMap,
  contraction: number,
  isFar = false,
): string {
  const { tx, ty, deg, sx } = segTransform(hip, knee, 56);
  const skinFill = isFar ? 'url(#dfSkinFar)' : 'url(#dfSkinNear)';
  const strokeCol = isFar ? '#64748B' : '#334155';

  const quadStyle = muscleStyle(getMuscleRole('quadriceps', highlights), contraction, isFar);
  const hamStyle = muscleStyle(getMuscleRole('isquiotibiais', highlights), contraction, isFar);
  const addStyle = muscleStyle(
    getMuscleRole('adutores_abdutores', highlights),
    contraction,
    isFar,
  );

  return `
    <g transform="translate(${tx}, ${ty}) rotate(${deg}) scale(${sx}, ${quadSide})">
      <!-- Contorno anatômico da coxa (curva anterior do reto femoral + posterior dos isquiotibiais) -->
      <path d="M -4,-10.5 C 12,-12 32,-10.5 55,-6.2 L 56,6.4 C 38,11.2 18,12.5 -4,9.5 Z"
            fill="${skinFill}" stroke="${strokeCol}" stroke-width="1.35" stroke-linejoin="round" />

      <!-- Barra da bermuda esportiva cobrindo o terço proximal -->
      <path d="M -5,-10.8 L 15,-11.2 L 15,11.2 L -5,9.8 Z" fill="#1E293B" stroke="#0F172A" stroke-width="1" />

      <!-- ISQUIOTIBIAIS (-Y posterior da coxa) -->
      ${
        hamStyle
          ? `<path d="M 14,-10.8 C 28,-11.6 43,-9.5 53,-5.8 L 52,-0.8 C 38,-1.8 25,-2.2 14,-3.2 Z"
                   fill="${hamStyle.fill}" opacity="${hamStyle.opacity}" stroke="${hamStyle.stroke}" stroke-width="1.05" />
             <line x1="18" y1="-6.8" x2="48" y2="-4.2" stroke="${hamStyle.fiberStroke}" stroke-width="0.9" />`
          : ''
      }

      <!-- ADUTORES / ABDUTORES (faixa central/medial da coxa) -->
      ${
        addStyle
          ? `<path d="M 14,-3.5 L 48,-2.2 L 48,2.8 L 14,4.2 Z"
                   fill="${addStyle.fill}" opacity="${addStyle.opacity}" stroke="${addStyle.stroke}" stroke-width="1" />`
          : ''
      }

      <!-- QUADRÍCEPS (+Y anterior da coxa com gota do vasto) -->
      ${
        quadStyle
          ? `<path d="M 14,1.2 C 26,0.8 41,1.2 53,5.6 C 42,10.8 26,12.2 14,10.2 Z"
                   fill="${quadStyle.fill}" opacity="${quadStyle.opacity}" stroke="${quadStyle.stroke}" stroke-width="1.1" />
             <path d="M 18,6.5 C 29,7.8 41,7.4 49,5.2" fill="none" stroke="${quadStyle.fiberStroke}" stroke-width="0.95" />`
          : `<path d="M 18,6.5 C 30,8 42,7.5 51,4.8" fill="none" stroke="#94A3B8" stroke-width="0.9" opacity="0.45" />`
      }
    </g>
    ${drawJointRing(hip, 2.7, isFar)}
  `;
}

/**
 * Perna inferior (panturrilha gastrocnêmio/sóleo) + tênis esportivo anatômico (knee -> ankle)
 */
export function drawCalfAndFoot(
  knee: Point,
  ankle: Point,
  shinFrontSide: 1 | -1,
  highlights: MuscleHighlightMap,
  contraction: number,
  opts?: { isFar?: boolean; footWorldAngleDeg?: number; facing?: 1 | -1; frontFoot?: boolean },
): string {
  const isFar = Boolean(opts?.isFar);
  const { tx, ty, deg, sx } = segTransform(knee, ankle, 52);
  const skinFill = isFar ? 'url(#dfSkinFar)' : 'url(#dfSkinNear)';
  const strokeCol = isFar ? '#64748B' : '#334155';
  const calfStyle = muscleStyle(getMuscleRole('panturrilhas', highlights), contraction, isFar);

  const facing = opts?.facing ?? shinFrontSide;
  const footDeg = opts?.footWorldAngleDeg ?? 0;

  return `
    <g transform="translate(${tx}, ${ty}) rotate(${deg}) scale(${sx}, ${shinFrontSide})">
      <!-- Tíbia anterior reta (+Y) e ventre curvo do gastrocnêmio/sóleo (-Y) -->
      <path d="M -2,-6.5 C 10,-10.8 24,-10.5 36,-5.8 L 51,-3.8 L 51,4.2 L -2,5.8 Z"
            fill="${skinFill}" stroke="${strokeCol}" stroke-width="1.3" stroke-linejoin="round" />
      ${
        calfStyle
          ? `<path d="M 3,-7.2 C 13,-11.2 26,-10.5 37,-5.5 L 36,-0.5 C 24,-1.2 12,-1.5 3,-2.5 Z"
                   fill="${calfStyle.fill}" opacity="${calfStyle.opacity}" stroke="${calfStyle.stroke}" stroke-width="1.05" />`
          : ''
      }
      <!-- Meia esportiva curta no tornozelo -->
      <rect x="43" y="-4" width="8.5" height="8.2" rx="1.5" fill="#F8FAFC" stroke="#94A3B8" stroke-width="0.8" />
    </g>
    ${
      opts?.frontFoot
        ? `<g transform="translate(${ankle.x}, ${ankle.y})">
             <path d="M -7,-2 C -7,-5 7,-5 7,-2 L 8.5,6.5 C 8.5,8.5 -8.5,8.5 -8.5,6.5 Z" fill="#0F172A" stroke="#334155" stroke-width="1.1" />
             <line x1="-8" y1="6.8" x2="8" y2="6.8" stroke="#F8FAFC" stroke-width="1.8" stroke-linecap="round" />
           </g>`
        : `<g transform="translate(${ankle.x}, ${ankle.y}) rotate(${round1(footDeg)}) scale(${facing}, 1)">
             <path d="M -6,-3 L 5,-3 L 16,2.2 C 19.5,3.5 20.5,6.8 18,7.8 L -7,7.8 C -8.5,7.8 -8.5,1 -6,-3 Z"
                   fill="${isFar ? '#334155' : '#0F172A'}" stroke="#1E293B" stroke-width="1.1" stroke-linejoin="round" />
             <line x1="-7.2" y1="6.8" x2="18.2" y2="6.8" stroke="#F8FAFC" stroke-width="1.7" stroke-linecap="round" />
           </g>`
    }
    ${drawJointRing(knee, 2.6, isFar)}
    ${drawJointRing(ankle, 2.1, isFar)}
  `;
}

// ============================================================================
// EQUIPAMENTOS DE ACADEMIA REALISTAS E PADRONIZADOS
// ============================================================================

export function drawDumbbellSide(p: Point, angleDeg = 0, scale = 1): string {
  return `
    <g transform="translate(${p.x}, ${p.y}) rotate(${round1(angleDeg)}) scale(${scale})">
      <rect x="-15" y="-2.4" width="30" height="4.8" rx="2" fill="#94A3B8" stroke="#475569" stroke-width="1" />
      <rect x="-19" y="-9.5" width="6.5" height="19" rx="2" fill="#1E293B" stroke="#0F172A" stroke-width="1" />
      <rect x="-12" y="-7.5" width="4" height="15" rx="1.5" fill="#334155" />
      <rect x="12.5" y="-9.5" width="6.5" height="19" rx="2" fill="#1E293B" stroke="#0F172A" stroke-width="1" />
      <rect x="8" y="-7.5" width="4" height="15" rx="1.5" fill="#334155" />
    </g>
  `;
}

export function drawBarbellSidePlate(p: Point, radius = 19): string {
  return `
    <g transform="translate(${p.x}, ${p.y})">
      <circle cx="0" cy="0" r="${radius}" fill="#1E293B" stroke="#475569" stroke-width="2.2" />
      <circle cx="0" cy="0" r="${round1(radius * 0.65)}" fill="none" stroke="#334155" stroke-width="1.4" />
      <circle cx="0" cy="0" r="4.8" fill="#CBD5E1" stroke="#475569" stroke-width="1.2" />
    </g>
  `;
}

export function drawBarbellFront(leftHand: Point, rightHand: Point, plateR = 16): string {
  const y = round1((leftHand.y + rightHand.y) / 2);
  const x1 = Math.min(leftHand.x, rightHand.x) - 34;
  const x2 = Math.max(leftHand.x, rightHand.x) + 34;
  return `
    <g>
      <line x1="${round1(x1 - 8)}" y1="${y}" x2="${round1(x2 + 8)}" y2="${y}" stroke="#64748B" stroke-width="4.5" stroke-linecap="round" />
      <rect x="${round1(x1 - 5)}" y="${round1(y - plateR)}" width="6" height="${plateR * 2}" rx="2" fill="#1E293B" stroke="#0F172A" stroke-width="1" />
      <rect x="${round1(x1 + 2)}" y="${round1(y - plateR * 0.78)}" width="4.5" height="${round1(plateR * 1.56)}" rx="1.5" fill="#334155" />
      <rect x="${round1(x2 - 1)}" y="${round1(y - plateR)}" width="6" height="${plateR * 2}" rx="2" fill="#1E293B" stroke="#0F172A" stroke-width="1" />
      <rect x="${round1(x2 - 6.5)}" y="${round1(y - plateR * 0.78)}" width="4.5" height="${round1(plateR * 1.56)}" rx="1.5" fill="#334155" />
    </g>
  `;
}

export function drawFlatBench(x = 128, y = 222, width = 198, withRack = false): string {
  const leg1 = x + 24;
  const leg2 = x + width - 38;
  return `
    <g>
      <ellipse cx="${round1(x + width / 2)}" cy="${FLOOR_Y + 2}" rx="${round1(width * 0.52)}" ry="5" fill="#94A3B8" opacity="0.28" />
      ${
        withRack
          ? `<rect x="${x + 36}" y="106" width="8" height="${FLOOR_Y - 106}" rx="2" fill="#64748B" stroke="#475569" stroke-width="1" />
             <path d="M ${x + 44},126 L ${x + 55},126 L ${x + 55},119" fill="none" stroke="#1E293B" stroke-width="3" stroke-linecap="round" />`
          : ''
      }
      <!-- Pés de aço do banco com sapatas -->
      <rect x="${leg1}" y="${y + 13}" width="11" height="${FLOOR_Y - (y + 13)}" fill="#64748B" stroke="#475569" stroke-width="1" />
      <rect x="${leg1 - 5}" y="${FLOOR_Y - 5}" width="21" height="5" rx="2" fill="#1E293B" />
      <rect x="${leg2}" y="${y + 13}" width="11" height="${FLOOR_Y - (y + 13)}" fill="#64748B" stroke="#475569" stroke-width="1" />
      <rect x="${leg2 - 5}" y="${FLOOR_Y - 5}" width="21" height="5" rx="2" fill="#1E293B" />
      <!-- Longarina estrutural + estofado anatômico -->
      <rect x="${x + 14}" y="${y + 11}" width="${width - 28}" height="6" fill="#475569" />
      <rect x="${x}" y="${y}" width="${width}" height="13" rx="6" fill="#334155" stroke="#1E293B" stroke-width="1.2" />
      <line x1="${x + 8}" y1="${y + 3}" x2="${x + width - 8}" y2="${y + 3}" stroke="#64748B" stroke-width="1" opacity="0.55" />
    </g>
  `;
}

/**
 * Coluna de polia / crossover com pilha de placas que se move em sincronia com `p`!
 */
export function drawCableTower(
  x: number,
  pulleyY: number,
  cableTarget: Point,
  p: number,
  alignRight = false,
): string {
  const stackLift = round1(p * 28);
  const pulleyX = alignRight ? x - 3 : x + 21;
  return `
    <g>
      <!-- Estrutura metálica vertical da torre -->
      <rect x="${x}" y="26" width="18" height="${FLOOR_Y - 26}" rx="3" fill="#CBD5E1" stroke="#64748B" stroke-width="1.3" />
      <rect x="${x - 6}" y="${FLOOR_Y - 6}" width="30" height="6" rx="2" fill="#334155" />
      <!-- Guias internas + pilha de placas movendo-se com a repetição -->
      <line x1="${x + 6}" y1="34" x2="${x + 6}" y2="${FLOOR_Y - 8}" stroke="#94A3B8" stroke-width="1.2" />
      <line x1="${x + 12}" y1="34" x2="${x + 12}" y2="${FLOOR_Y - 8}" stroke="#94A3B8" stroke-width="1.2" />
      <rect x="${x + 2.5}" y="${round1(FLOOR_Y - 58 - stackLift)}" width="13" height="24" rx="2" fill="#1E293B" stroke="#0F172A" stroke-width="1" />
      <rect x="${x + 2.5}" y="${round1(FLOOR_Y - 32)}" width="13" height="24" rx="2" fill="#475569" />
      <!-- Roldana articulada + cabo de aço tensionado -->
      <circle cx="${pulleyX}" cy="${pulleyY}" r="5.5" fill="#334155" stroke="#0F172A" stroke-width="1.2" />
      <circle cx="${pulleyX}" cy="${pulleyY}" r="2" fill="#CBD5E1" />
      <line x1="${pulleyX}" y1="${pulleyY}" x2="${cableTarget.x}" y2="${cableTarget.y}" stroke="#475569" stroke-width="2.1" />
    </g>
  `;
}

export function drawExerciseMat(x = 78, width = 324): string {
  return `
    <g>
      <ellipse cx="${round1(x + width / 2)}" cy="${FLOOR_Y + 2}" rx="${round1(width * 0.48)}" ry="4" fill="#94A3B8" opacity="0.25" />
      <rect x="${x}" y="${FLOOR_Y - 6}" width="${width}" height="7" rx="3.5" fill="#334155" stroke="#1E293B" stroke-width="1" />
      <line x1="${x + 8}" y1="${FLOOR_Y - 3.5}" x2="${x + width - 8}" y2="${FLOOR_Y - 3.5}" stroke="#64748B" stroke-width="1" opacity="0.6" />
    </g>
  `;
}

// ============================================================================
// INDICADORES VISUAIS BIOMECÂNICOS (SETAS, AMPLITUDE E COLUNA NEUTRA)
// ============================================================================

export function drawMotionArrowVertical(
  x: number,
  yTop: number,
  yBottom: number,
  pointingDown: boolean,
  showRomTicks = true,
): string {
  const tipY = pointingDown ? yBottom : yTop;
  const dy = pointingDown ? -7.5 : 7.5;
  return `
    <g opacity="0.82">
      ${
        showRomTicks
          ? `<line x1="${x - 6}" y1="${yTop}" x2="${x + 6}" y2="${yTop}" stroke="#64748B" stroke-width="1.5" stroke-linecap="round" />
             <line x1="${x - 6}" y1="${yBottom}" x2="${x + 6}" y2="${yBottom}" stroke="#64748B" stroke-width="1.5" stroke-linecap="round" />`
          : ''
      }
      <line x1="${x}" y1="${yTop + 3}" x2="${x}" y2="${yBottom - 3}" stroke="#0284C7" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="5 4" />
      <polyline points="${x - 5.5},${tipY + dy} ${x},${tipY} ${x + 5.5},${tipY + dy}" fill="none" stroke="#0284C7" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" />
    </g>
  `;
}

export function drawMotionArrowHorizontal(
  xLeft: number,
  xRight: number,
  y: number,
  pointingRight: boolean,
  showRomTicks = true,
): string {
  const tipX = pointingRight ? xRight : xLeft;
  const dx = pointingRight ? -7.5 : 7.5;
  return `
    <g opacity="0.82">
      ${
        showRomTicks
          ? `<line x1="${xLeft}" y1="${y - 5}" x2="${xLeft}" y2="${y + 5}" stroke="#64748B" stroke-width="1.5" stroke-linecap="round" />
             <line x1="${xRight}" y1="${y - 5}" x2="${xRight}" y2="${y + 5}" stroke="#64748B" stroke-width="1.5" stroke-linecap="round" />`
          : ''
      }
      <line x1="${xLeft + 3}" y1="${y}" x2="${xRight - 3}" y2="${y}" stroke="#0284C7" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="5 4" />
      <polyline points="${tipX + dx},${y - 5.5} ${tipX},${y} ${tipX + dx},${y + 5.5}" fill="none" stroke="#0284C7" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" />
    </g>
  `;
}

export function drawAlignmentAxis(a: Point, b: Point, color = '#10B981'): string {
  return `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${color}" stroke-width="1.6" stroke-dasharray="5 4" opacity="0.58" />`;
}

/**
 * Envolve a cena biomecânica em um estúdio limpo de alta definição (viewBox 480x360 -> render 720x540)
 * com definições de gradientes musculares e barra minimalista de fase + legenda cromática.
 */
export function wrapAnatomicalStudioSvg(
  sceneContent: string,
  phase: MovementPhaseState,
  opts?: { width?: number; height?: number; hideHud?: boolean; hasSecondary?: boolean },
): string {
  const outW = opts?.width ?? RENDER_OUTPUT_W;
  const outH = opts?.height ?? RENDER_OUTPUT_H;
  const progressW = Math.round(140 * phase.t);
  const hasSec = opts?.hasSecondary ?? true;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${outW}" height="${outH}" viewBox="0 0 ${STUDIO_VIEWBOX_W} ${STUDIO_VIEWBOX_H}">
  <defs>
    <linearGradient id="dfStudioBg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#FAFBFD" />
      <stop offset="84%" stop-color="#EEF3F8" />
      <stop offset="100%" stop-color="#E2E8F0" />
    </linearGradient>
    <linearGradient id="dfSkinNear" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#E5ECF4" />
      <stop offset="100%" stop-color="#CBD5E1" />
    </linearGradient>
    <linearGradient id="dfSkinFar" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#CBD5E1" />
      <stop offset="100%" stop-color="#94A3B8" />
    </linearGradient>
    <linearGradient id="dfPrimaryGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FB7185" />
      <stop offset="55%" stop-color="#E11D48" />
      <stop offset="100%" stop-color="#BE123C" />
    </linearGradient>
    <linearGradient id="dfSecondaryGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FCD34D" />
      <stop offset="55%" stop-color="#F59E0B" />
      <stop offset="100%" stop-color="#D97706" />
    </linearGradient>
  </defs>

  <!-- Fundo de estúdio limpo com grade postural suave -->
  <rect width="${STUDIO_VIEWBOX_W}" height="${STUDIO_VIEWBOX_H}" fill="url(#dfStudioBg)" />
  <g stroke="#DCE4EE" stroke-width="0.9" opacity="0.65">
    <line x1="0" y1="84" x2="${STUDIO_VIEWBOX_W}" y2="84" />
    <line x1="0" y1="168" x2="${STUDIO_VIEWBOX_W}" y2="168" />
    <line x1="0" y1="252" x2="${STUDIO_VIEWBOX_W}" y2="252" />
    <line x1="120" y1="0" x2="120" y2="${FLOOR_Y}" />
    <line x1="240" y1="0" x2="240" y2="${FLOOR_Y}" />
    <line x1="360" y1="0" x2="360" y2="${FLOOR_Y}" />
  </g>

  <!-- Piso técnico antiderrapante -->
  <rect x="0" y="${FLOOR_Y}" width="${STUDIO_VIEWBOX_W}" height="${STUDIO_VIEWBOX_H - FLOOR_Y}" fill="#E2E8F0" opacity="0.82" />
  <line x1="0" y1="${FLOOR_Y}" x2="${STUDIO_VIEWBOX_W}" y2="${FLOOR_Y}" stroke="#94A3B8" stroke-width="2" />

  ${sceneContent}

  ${
    opts?.hideHud
      ? ''
      : `<!-- Barra inferior discreta: progresso das 5 fases + identificação cromática muscular -->
  <g transform="translate(0, 326)">
    <circle cx="42" cy="8" r="4.5" fill="${PRIMARY_MUSCLE_HEX}" />
    <rect x="51" y="5.5" width="34" height="5" rx="2.5" fill="#64748B" opacity="0.32" />
    ${
      hasSec
        ? `<circle cx="100" cy="8" r="4.5" fill="${SECONDARY_MUSCLE_HEX}" />
           <rect x="109" y="5.5" width="30" height="5" rx="2.5" fill="#64748B" opacity="0.25" />`
        : ''
    }
    <rect x="170" y="5" width="140" height="6" rx="3" fill="#CBD5E1" />
    <rect x="170" y="5" width="${progressW}" height="6" rx="3" fill="${PRIMARY_MUSCLE_HEX}" />
    <!-- Marcadores das 5 fases sobre a barra -->
    <circle cx="${170 + Math.round(140 * 0.09)}" cy="8" r="1.5" fill="#F8FAFC" />
    <circle cx="${170 + Math.round(140 * 0.42)}" cy="8" r="1.5" fill="#F8FAFC" />
    <circle cx="${170 + Math.round(140 * 0.54)}" cy="8" r="1.5" fill="#F8FAFC" />
    <circle cx="${170 + Math.round(140 * 0.93)}" cy="8" r="1.5" fill="#F8FAFC" />
  </g>`
  }
</svg>`;
}

export interface SideLimbPose {
  prox?: Point;
  mid: Point;
  end: Point;
  footAngleDeg?: number;
}

export interface SideAthletePose {
  hip: Point;
  shoulder: Point;
  head: Point;
  headTiltDeg?: number;
  facing: 1 | -1;
  /** Direção mundial para onde o peitoral/abdômen aponta (ex.: {x:1,y:0} em pé olhando p/ direita; {x:0,y:-1} deitado supino) */
  chestDir: Point;
  legNear: SideLimbPose;
  legFar?: SideLimbPose | null;
  armNear: SideLimbPose;
  armFar?: SideLimbPose | null;
  bgEquipment?: string;
  midEquipment?: string;
  fgEquipment?: string;
  cuesSvg?: string;
}

export function assembleSideAthlete(
  pose: SideAthletePose,
  highlights: MuscleHighlightMap,
  contraction: number,
): string {
  const { hip, shoulder, head, facing, chestDir } = pose;
  const torsoSide = orientToward(hip, shoulder, chestDir);

  const farOffset = pt(-6 * facing, -2);
  const effectiveLegFar: SideLimbPose | null =
    pose.legFar === undefined
      ? {
          prox: pt(hip.x + farOffset.x, hip.y + farOffset.y),
          mid: pt(pose.legNear.mid.x + farOffset.x, pose.legNear.mid.y + farOffset.y),
          end: pt(pose.legNear.end.x + farOffset.x, pose.legNear.end.y),
          footAngleDeg: pose.legNear.footAngleDeg,
        }
      : pose.legFar;

  const effectiveArmFar: SideLimbPose | null =
    pose.armFar === undefined
      ? {
          prox: pt(shoulder.x + farOffset.x, shoulder.y + farOffset.y),
          mid: pt(pose.armNear.mid.x + farOffset.x, pose.armNear.mid.y + farOffset.y),
          end: pt(pose.armNear.end.x + farOffset.x, pose.armNear.end.y + farOffset.y),
        }
      : pose.armFar;

  const renderLeg = (leg: SideLimbPose, isFar: boolean): string => {
    const h = leg.prox ?? hip;
    const thighSide = hingeSide(h, leg.mid, leg.end, h, leg.mid, true, chestDir);
    const shinSide = hingeSide(h, leg.mid, leg.end, leg.mid, leg.end, true, chestDir);
    return (
      drawThigh(h, leg.mid, thighSide, highlights, contraction, isFar) +
      drawCalfAndFoot(leg.mid, leg.end, shinSide, highlights, contraction, {
        isFar,
        facing,
        footWorldAngleDeg: leg.footAngleDeg ?? 0,
      })
    );
  };

  const renderArm = (arm: SideLimbPose, isFar: boolean): string => {
    const s = arm.prox ?? shoulder;
    const upperSide = hingeSide(s, arm.mid, arm.end, s, arm.mid, false, chestDir);
    const foreSide = hingeSide(s, arm.mid, arm.end, arm.mid, arm.end, false, chestDir);
    return (
      drawUpperArm(s, arm.mid, upperSide, highlights, contraction, isFar) +
      drawForearmAndHand(arm.mid, arm.end, foreSide, highlights, contraction, isFar)
    );
  };

  const neckBase = pt(
    lerp(hip.x, shoulder.x, 1.03),
    lerp(hip.y, shoulder.y, 1.03),
  );

  return `
    ${pose.bgEquipment ?? ''}
    ${effectiveLegFar ? renderLeg(effectiveLegFar, true) : ''}
    ${effectiveArmFar ? renderArm(effectiveArmFar, true) : ''}
    ${pose.midEquipment ?? ''}
    ${drawTorsoSide(hip, shoulder, torsoSide, highlights, contraction)}
    ${drawHeadSide(neckBase, head, facing, pose.headTiltDeg ?? 0)}
    ${renderLeg(pose.legNear, false)}
    ${renderArm(pose.armNear, false)}
    ${pose.fgEquipment ?? ''}
    ${pose.cuesSvg ?? ''}
  `;
}

export interface FrontBackAthletePose {
  pelvis: Point;
  clavicle: Point;
  head: Point;
  halfShoulderWidth?: number;
  isBack?: boolean;
  legL: { hip: Point; knee: Point; ankle: Point };
  legR: { hip: Point; knee: Point; ankle: Point };
  armL: { shoulder: Point; elbow: Point; hand: Point };
  armR: { shoulder: Point; elbow: Point; hand: Point };
  bgEquipment?: string;
  midEquipment?: string;
  fgEquipment?: string;
  cuesSvg?: string;
}

export function assembleFrontBackAthlete(
  pose: FrontBackAthletePose,
  highlights: MuscleHighlightMap,
  contraction: number,
): string {
  const isBack = Boolean(pose.isBack);
  const hw = pose.halfShoulderWidth ?? 23;
  // Em vista frontal, quadríceps/bíceps (+Y) voltados para fora; em vista posterior, isquiotibiais/panturrilha/tríceps (-Y) voltados para fora
  const outL = isBack ? { x: 1, y: 0 } : { x: -1, y: 0 };
  const outR = isBack ? { x: -1, y: 0 } : { x: 1, y: 0 };

  const qL = orientToward(pose.legL.hip, pose.legL.knee, outL);
  const qR = orientToward(pose.legR.hip, pose.legR.knee, outR);
  const cL = orientToward(pose.legL.knee, pose.legL.ankle, outL);
  const cR = orientToward(pose.legR.knee, pose.legR.ankle, outR);

  const bL = hingeSide(
    pose.armL.shoulder,
    pose.armL.elbow,
    pose.armL.hand,
    pose.armL.shoulder,
    pose.armL.elbow,
    isBack,
    outL,
  );
  const bR = hingeSide(
    pose.armR.shoulder,
    pose.armR.elbow,
    pose.armR.hand,
    pose.armR.shoulder,
    pose.armR.elbow,
    isBack,
    outR,
  );
  const fL = hingeSide(
    pose.armL.shoulder,
    pose.armL.elbow,
    pose.armL.hand,
    pose.armL.elbow,
    pose.armL.hand,
    isBack,
    outL,
  );
  const fR = hingeSide(
    pose.armR.shoulder,
    pose.armR.elbow,
    pose.armR.hand,
    pose.armR.elbow,
    pose.armR.hand,
    isBack,
    outR,
  );

  return `
    ${pose.bgEquipment ?? ''}
    ${drawThigh(pose.legL.hip, pose.legL.knee, qL, highlights, contraction)}
    ${drawThigh(pose.legR.hip, pose.legR.knee, qR, highlights, contraction)}
    ${drawCalfAndFoot(pose.legL.knee, pose.legL.ankle, cL, highlights, contraction, { frontFoot: true })}
    ${drawCalfAndFoot(pose.legR.knee, pose.legR.ankle, cR, highlights, contraction, { frontFoot: true })}
    ${pose.midEquipment ?? ''}
    ${drawTorsoFrontOrBack(pose.pelvis, pose.clavicle, hw, isBack, highlights, contraction)}
    ${drawHeadFront(pt(pose.clavicle.x, pose.clavicle.y - 4), pose.head, isBack)}
    ${drawUpperArm(pose.armL.shoulder, pose.armL.elbow, bL, highlights, contraction)}
    ${drawUpperArm(pose.armR.shoulder, pose.armR.elbow, bR, highlights, contraction)}
    ${drawForearmAndHand(pose.armL.elbow, pose.armL.hand, fL, highlights, contraction)}
    ${drawForearmAndHand(pose.armR.elbow, pose.armR.hand, fR, highlights, contraction)}
    ${pose.fgEquipment ?? ''}
    ${pose.cuesSvg ?? ''}
  `;
}

/**
 * Mapa Anatômico Muscular Frente & Costas (Região Muscular Aproximada)
 * Exibe simultaneamente a anatomia Anterior e Posterior com contração viva sincronizada.
 */
export function renderAnatomicalBodyMapSvg(
  highlights: MuscleHighlightMap,
  phase: MovementPhaseState,
): string {
  const c = phase.p;

  const buildFigure = (cx: number, isBack: boolean): string => {
    const labelSvg = `<rect x="${cx - 46}" y="22" width="92" height="18" rx="9" fill="#E2E8F0" stroke="#CBD5E1" stroke-width="1" />
      <circle cx="${cx - 32}" cy="31" r="3.5" fill="${isBack ? SECONDARY_MUSCLE_HEX : PRIMARY_MUSCLE_HEX}" />
      <line x1="${cx - 23}" y1="31" x2="${cx + 34}" y2="31" stroke="#475569" stroke-width="2.2" stroke-linecap="round" opacity="0.55" />`;

    return (
      labelSvg +
      assembleFrontBackAthlete(
        {
          pelvis: pt(cx, 184),
          clavicle: pt(cx, 104),
          head: pt(cx, 73),
          halfShoulderWidth: 23,
          isBack,
          legL: { hip: pt(cx - 13, 188), knee: pt(cx - 15, 242), ankle: pt(cx - 16, 293) },
          legR: { hip: pt(cx + 13, 188), knee: pt(cx + 15, 242), ankle: pt(cx + 16, 293) },
          armL: { shoulder: pt(cx - 24, 110), elbow: pt(cx - 33, 150), hand: pt(cx - 39, 188) },
          armR: { shoulder: pt(cx + 24, 110), elbow: pt(cx + 33, 150), hand: pt(cx + 39, 188) },
          bgEquipment: `<ellipse cx="${cx}" cy="${FLOOR_Y + 1}" rx="36" ry="4.5" fill="#94A3B8" opacity="0.28" />`,
        },
        highlights,
        c,
      )
    );
  };

  const content = `
    <line x1="240" y1="24" x2="240" y2="${FLOOR_Y - 10}" stroke="#CBD5E1" stroke-width="1.2" stroke-dasharray="5 5" />
    ${buildFigure(142, false)}
    ${buildFigure(338, true)}
  `;

  return wrapAnatomicalStudioSvg(content, phase, {
    hasSecondary: highlights.secondary.length > 0,
  });
}

