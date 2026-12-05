/**
 * Kit de Poses Biomecânicas Reutilizáveis
 * ---------------------------------------
 * Construtores de pose baseados em cinemática inversa analítica (solveIK) que garantem
 * comprimentos ósseos constantes e proporções idênticas em todos os exercícios.
 * Cada exercício continua tendo sua própria cena única (equipamento, trajetória, pegada,
 * amplitude, perspectiva e destaque muscular); o kit apenas padroniza a anatomia.
 */
import {
  FLOOR_Y,
  assembleFrontBackAthlete,
  assembleSideAthlete,
  lerp,
  pt,
  solveIK,
  type MuscleHighlightMap,
  type Point,
} from './anatomicalEngine.ts';

export const UPPER_ARM = 42;
export const FOREARM = 40;
export const THIGH = 52;
export const SHIN = 51;
export const TORSO = 75;
export const ANKLE_Y = FLOOR_Y - 9;

/** IK que escolhe automaticamente o lado da dobra (cotovelo/joelho) mais próximo de `dir`. */
export function ikDir(
  a: Point,
  b: Point,
  L1: number,
  L2: number,
  dir: Point,
): { mid: Point; end: Point } {
  const s1 = solveIK(a, b, L1, L2, 1);
  const s2 = solveIK(a, b, L1, L2, -1);
  const mx = (a.x + s1.end.x) / 2;
  const my = (a.y + s1.end.y) / 2;
  const d1 = (s1.mid.x - mx) * dir.x + (s1.mid.y - my) * dir.y;
  const d2 = (s2.mid.x - mx) * dir.x + (s2.mid.y - my) * dir.y;
  return d1 >= d2 ? s1 : s2;
}

/** Ponto a partir de `origin`, com ângulo em graus medido da vertical para cima, inclinando para `facing`. */
export function fromVertical(origin: Point, len: number, deg: number, facing: 1 | -1): Point {
  const r = (deg * Math.PI) / 180;
  return pt(origin.x + Math.sin(r) * len * facing, origin.y - Math.cos(r) * len);
}

/** Ponto polar em graus (0 = direita, 90 = para baixo, coordenadas SVG). */
export function polar(origin: Point, len: number, deg: number): Point {
  const r = (deg * Math.PI) / 180;
  return pt(origin.x + Math.cos(r) * len, origin.y + Math.sin(r) * len);
}

export function headFor(hip: Point, shoulder: Point, facing: 1 | -1, fwd = 5): Point {
  const dx = shoulder.x - hip.x;
  const dy = shoulder.y - hip.y;
  const L = Math.max(1, Math.hypot(dx, dy));
  return pt(shoulder.x + (dx / L) * 31 + facing * fwd, shoulder.y + (dy / L) * 31);
}

export function chestFor(hip: Point, shoulder: Point, facing: 1 | -1): Point {
  const dx = shoulder.x - hip.x;
  const dy = shoulder.y - hip.y;
  const L = Math.max(1, Math.hypot(dx, dy));
  // Perpendicular ao tronco apontando para a frente do atleta
  const c1 = { x: -dy / L, y: dx / L };
  return c1.x * facing >= 0 ? c1 : { x: -c1.x, y: -c1.y };
}

export interface StandSideOpts {
  facing?: 1 | -1;
  ankleX?: number;
  /** Deslocamento do quadril para trás (agachamento/dobradiça) */
  hipBack?: number;
  /** Queda vertical do quadril (profundidade do agachamento) */
  hipDrop?: number;
  /** Inclinação do tronco à frente em graus (0 = vertical) */
  lean?: number;
  hand: Point;
  elbowDir?: Point;
  farHand?: Point | null;
  farElbowDir?: Point;
  /** Tornozelo da perna distante (afundos/passadas); se ausente usa offset padrão */
  farAnkle?: Point;
  farKneeDir?: Point;
  nearAnkle?: Point;
  heelLift?: number;
  headFwd?: number;
  headTilt?: number;
  /** Elevação escapular (encolhimentos) em px */
  shrug?: number;
  /** Braço explícito (projeção ortográfica de movimentos fora do plano sagital) */
  armOverride?: { mid: Point; end: Point };
  farArmOverride?: { mid: Point; end: Point };
  bg?: string;
  mid?: string;
  fg?: (j: SideJoints) => string;
  cues?: string;
}

export interface SideJoints {
  hip: Point;
  shoulder: Point;
  head: Point;
  knee: Point;
  ankle: Point;
  elbow: Point;
  hand: Point;
  farElbow?: Point;
  farHand?: Point;
  farKnee?: Point;
  farAnkle?: Point;
}

/** Atleta em pé/agachado/inclinado em vista lateral, com pernas e braços resolvidos por IK. */
export function standSide(
  o: StandSideOpts,
  muscles: MuscleHighlightMap,
  p: number,
): string {
  const facing = o.facing ?? 1;
  const ankleX = o.ankleX ?? 220;
  const ankle = o.nearAnkle ?? pt(ankleX, ANKLE_Y - (o.heelLift ?? 0));
  const hip = pt(ankle.x - facing * (2 + (o.hipBack ?? 0)), ANKLE_Y - 101 + (o.hipDrop ?? 0) - (o.heelLift ?? 0));
  const knee = ikDir(hip, ankle, THIGH, SHIN, { x: facing, y: 0 }).mid;
  const sh0 = fromVertical(hip, TORSO, o.lean ?? 0, facing);
  const shoulder = pt(sh0.x, sh0.y - (o.shrug ?? 0));
  const head = headFor(hip, sh0, facing, o.headFwd ?? 4);
  const arm =
    o.armOverride ?? ikDir(shoulder, o.hand, UPPER_ARM, FOREARM, o.elbowDir ?? { x: -facing, y: 0 });
  const chestDir = chestFor(hip, shoulder, facing);

  let legFar: { prox: Point; mid: Point; end: Point } | undefined;
  let farKnee: Point | undefined;
  if (o.farAnkle) {
    const fh = pt(hip.x - facing * 4, hip.y - 2);
    farKnee = ikDir(fh, o.farAnkle, THIGH, SHIN, o.farKneeDir ?? { x: facing, y: 0 }).mid;
    legFar = { prox: fh, mid: farKnee, end: o.farAnkle };
  }
  let armFar: { prox: Point; mid: Point; end: Point } | undefined | null;
  let farArm: { mid: Point; end: Point } | undefined;
  if (o.farHand || o.farArmOverride) {
    const fs = pt(shoulder.x - facing * 6, shoulder.y - 2);
    farArm =
      o.farArmOverride ??
      ikDir(fs, o.farHand ?? o.hand, UPPER_ARM, FOREARM, o.farElbowDir ?? o.elbowDir ?? { x: -facing, y: 0 });
    armFar = { prox: fs, mid: farArm.mid, end: farArm.end };
  }

  const joints: SideJoints = {
    hip,
    shoulder,
    head,
    knee,
    ankle,
    elbow: arm.mid,
    hand: arm.end,
    farElbow: farArm?.mid,
    farHand: farArm?.end,
    farKnee,
    farAnkle: o.farAnkle,
  };

  return assembleSideAthlete(
    {
      hip,
      shoulder,
      head,
      headTiltDeg: o.headTilt ?? 0,
      facing,
      chestDir,
      legNear: { mid: knee, end: ankle, footAngleDeg: o.heelLift ? -18 : 0 },
      ...(legFar ? { legFar } : {}),
      armNear: { mid: arm.mid, end: arm.end },
      ...(armFar ? { armFar } : {}),
      bgEquipment: o.bg,
      midEquipment: o.mid,
      fgEquipment: o.fg ? o.fg(joints) : '',
      cuesSvg: o.cues,
    },
    muscles,
    p,
  );
}

export interface SeatedSideOpts {
  facing?: 1 | -1;
  hip: Point;
  lean?: number;
  ankle: Point;
  kneeDir?: Point;
  hand: Point;
  elbowDir?: Point;
  farHand?: Point | null;
  headFwd?: number;
  footAngle?: number;
  armOverride?: { mid: Point; end: Point };
  bg?: string;
  mid?: string;
  fg?: (j: SideJoints) => string;
  cues?: string;
}

/** Atleta sentado (máquinas, bancos, remadas) em vista lateral. */
export function seatedSide(o: SeatedSideOpts, muscles: MuscleHighlightMap, p: number): string {
  const facing = o.facing ?? 1;
  const shoulder = fromVertical(o.hip, TORSO, o.lean ?? 0, facing);
  const head = headFor(o.hip, shoulder, facing, o.headFwd ?? 4);
  const leg = ikDir(o.hip, o.ankle, THIGH, SHIN, o.kneeDir ?? { x: facing, y: -1 });
  const arm =
    o.armOverride ?? ikDir(shoulder, o.hand, UPPER_ARM, FOREARM, o.elbowDir ?? { x: -facing, y: 0.3 });
  let armFar: { prox: Point; mid: Point; end: Point } | undefined;
  if (o.farHand) {
    const fs = pt(shoulder.x - facing * 6, shoulder.y - 2);
    const fa = ikDir(fs, o.farHand, UPPER_ARM, FOREARM, o.elbowDir ?? { x: -facing, y: 0.3 });
    armFar = { prox: fs, mid: fa.mid, end: fa.end };
  }
  const joints: SideJoints = {
    hip: o.hip,
    shoulder,
    head,
    knee: leg.mid,
    ankle: leg.end,
    elbow: arm.mid,
    hand: arm.end,
    farElbow: armFar?.mid,
    farHand: armFar?.end,
  };
  return assembleSideAthlete(
    {
      hip: o.hip,
      shoulder,
      head,
      facing,
      chestDir: chestFor(o.hip, shoulder, facing),
      legNear: { mid: leg.mid, end: leg.end, footAngleDeg: o.footAngle ?? 0 },
      armNear: { mid: arm.mid, end: arm.end },
      ...(armFar ? { armFar } : {}),
      bgEquipment: o.bg,
      midEquipment: o.mid,
      fgEquipment: o.fg ? o.fg(joints) : '',
      cuesSvg: o.cues,
    },
    muscles,
    p,
  );
}

export interface LyingSideOpts {
  /** Lado da cabeça: -1 cabeça à esquerda (padrão) */
  headSide?: 1 | -1;
  hip: Point;
  shoulder: Point;
  /** true = barriga para cima (decúbito dorsal); false = decúbito ventral/prancha */
  supine: boolean;
  ankle: Point;
  kneeDir?: Point;
  hand: Point;
  elbowDir?: Point;
  farAnkle?: Point;
  farKneeDir?: Point;
  farHand?: Point;
  farElbowDir?: Point;
  headLift?: number;
  footAngle?: number;
  bg?: string;
  mid?: string;
  fg?: (j: SideJoints) => string;
  cues?: string;
}

/** Atleta deitado/prancha em vista lateral (supino, abdominais, pranchas, pontes). */
export function lyingSide(o: LyingSideOpts, muscles: MuscleHighlightMap, p: number): string {
  const hs = o.headSide ?? -1;
  const facing = hs;
  const dx = o.shoulder.x - o.hip.x;
  const dy = o.shoulder.y - o.hip.y;
  const L = Math.max(1, Math.hypot(dx, dy));
  const up = o.supine ? -1 : 1;
  const head = pt(
    o.shoulder.x + (dx / L) * 30,
    o.shoulder.y + (dy / L) * 30 + up * (5 + (o.headLift ?? 0)),
  );
  const normal = { x: -dy / L, y: dx / L };
  const chestDir = normal.y * up >= 0 ? normal : { x: -normal.x, y: -normal.y };
  const leg = ikDir(o.hip, o.ankle, THIGH, SHIN, o.kneeDir ?? { x: 0, y: -1 });
  const arm = ikDir(o.shoulder, o.hand, UPPER_ARM, FOREARM, o.elbowDir ?? { x: -hs, y: 0 });
  let legFar: { prox: Point; mid: Point; end: Point } | undefined;
  if (o.farAnkle) {
    const fh = pt(o.hip.x, o.hip.y - 2);
    const fl = ikDir(fh, o.farAnkle, THIGH, SHIN, o.farKneeDir ?? o.kneeDir ?? { x: 0, y: -1 });
    legFar = { prox: fh, mid: fl.mid, end: fl.end };
  }
  let armFar: { prox: Point; mid: Point; end: Point } | undefined;
  if (o.farHand) {
    const fs = pt(o.shoulder.x, o.shoulder.y - 2);
    const fa = ikDir(fs, o.farHand, UPPER_ARM, FOREARM, o.farElbowDir ?? o.elbowDir ?? { x: -hs, y: 0 });
    armFar = { prox: fs, mid: fa.mid, end: fa.end };
  }
  const joints: SideJoints = {
    hip: o.hip,
    shoulder: o.shoulder,
    head,
    knee: leg.mid,
    ankle: leg.end,
    elbow: arm.mid,
    hand: arm.end,
    farHand: armFar?.end,
    farElbow: armFar?.mid,
    farKnee: legFar?.mid,
    farAnkle: legFar?.end,
  };
  return assembleSideAthlete(
    {
      hip: o.hip,
      shoulder: o.shoulder,
      head,
      headTiltDeg: o.supine ? 0 : 14,
      facing,
      chestDir,
      legNear: { mid: leg.mid, end: leg.end, footAngleDeg: o.footAngle ?? 0 },
      ...(legFar ? { legFar } : {}),
      armNear: { mid: arm.mid, end: arm.end },
      ...(armFar ? { armFar } : {}),
      bgEquipment: o.bg,
      midEquipment: o.mid,
      fgEquipment: o.fg ? o.fg(joints) : '',
      cuesSvg: o.cues,
    },
    muscles,
    p,
  );
}

export interface FrontOpts {
  isBack?: boolean;
  cx?: number;
  /** Queda da pelve (agachamento) */
  drop?: number;
  /** Abertura dos pés a partir do centro */
  stance?: number;
  /** Inclinação lateral do tronco em px (positivo para a direita) */
  sway?: number;
  /** Encolhimento/elevação dos ombros em px */
  shrug?: number;
  /** Mão esquerda e direita (da perspectiva da imagem) */
  handL: Point;
  handR: Point;
  elbowOut?: number;
  elbowUp?: number;
  kneeOut?: number;
  ankleL?: Point;
  ankleR?: Point;
  seatedY?: number;
  /** Comprimento aparente do tronco (encurtado quando inclinado em direção à câmera) */
  torsoLen?: number;
  /** Meia largura entre ombros (retração escapular reduz) */
  shoulderSpan?: number;
  /** Cotovelos explícitos (projeção de antebraço apontando para a câmera) */
  elbowL?: Point;
  elbowR?: Point;
  /** Joelhos explícitos (projeção de coxa apontando para a câmera, ex.: sentado) */
  kneeLOverride?: Point;
  kneeROverride?: Point;
  bg?: string;
  mid?: string;
  fg?: (j: FrontJoints) => string;
  cues?: string;
}

export interface FrontJoints {
  pelvis: Point;
  clavicle: Point;
  head: Point;
  shL: Point;
  shR: Point;
  elL: Point;
  elR: Point;
  hL: Point;
  hR: Point;
  kneeL: Point;
  kneeR: Point;
  ankleL: Point;
  ankleR: Point;
}

/** Atleta em vista frontal ou posterior (em pé, agachado ou sentado via `seatedY`). */
export function standFront(o: FrontOpts, muscles: MuscleHighlightMap, p: number): string {
  const cx = o.cx ?? 240;
  const drop = o.drop ?? 0;
  const stance = o.stance ?? 18;
  const sway = o.sway ?? 0;
  const pelvisY = o.seatedY ?? 192 + drop;
  const pelvis = pt(cx + sway * 0.2, pelvisY);
  const tl = o.torsoLen ?? 80;
  const clavicle = pt(cx + sway, pelvisY - tl);
  const head = pt(cx + sway * 1.15, pelvisY - tl - 30 - (o.shrug ?? 0) * 0.3);
  const hipL = pt(pelvis.x - 14, pelvisY + 4);
  const hipR = pt(pelvis.x + 14, pelvisY + 4);
  const ankleL = o.ankleL ?? pt(cx - stance, ANKLE_Y);
  const ankleR = o.ankleR ?? pt(cx + stance, ANKLE_Y);
  const ko = o.kneeOut ?? 0.4;
  const kneeL =
    o.kneeLOverride ?? ikDir(hipL, ankleL, THIGH, SHIN, { x: -ko, y: o.seatedY ? -1 : 0 }).mid;
  const kneeR =
    o.kneeROverride ?? ikDir(hipR, ankleR, THIGH, SHIN, { x: ko, y: o.seatedY ? -1 : 0 }).mid;
  const shY = clavicle.y + 6 - (o.shrug ?? 0);
  const span = o.shoulderSpan ?? 24;
  const shL = pt(clavicle.x - span, shY);
  const shR = pt(clavicle.x + span, shY);
  const eo = o.elbowOut ?? 1;
  const eu = o.elbowUp ?? 0;
  const aL = o.elbowL
    ? { mid: o.elbowL, end: o.handL }
    : ikDir(shL, o.handL, UPPER_ARM, FOREARM, { x: -eo, y: eu });
  const aR = o.elbowR
    ? { mid: o.elbowR, end: o.handR }
    : ikDir(shR, o.handR, UPPER_ARM, FOREARM, { x: eo, y: eu });
  const j: FrontJoints = {
    pelvis,
    clavicle,
    head,
    shL,
    shR,
    elL: aL.mid,
    elR: aR.mid,
    hL: aL.end,
    hR: aR.end,
    kneeL,
    kneeR,
    ankleL,
    ankleR,
  };
  return assembleFrontBackAthlete(
    {
      pelvis,
      clavicle,
      head,
      halfShoulderWidth: span,
      isBack: o.isBack,
      legL: { hip: hipL, knee: kneeL, ankle: ankleL },
      legR: { hip: hipR, knee: kneeR, ankle: ankleR },
      armL: { shoulder: shL, elbow: aL.mid, hand: aL.end },
      armR: { shoulder: shR, elbow: aR.mid, hand: aR.end },
      bgEquipment: o.bg,
      midEquipment: o.mid,
      fgEquipment: o.fg ? o.fg(j) : '',
      cuesSvg: o.cues,
    },
    muscles,
    p,
  );
}


/** Calcula quadril e ombro exatamente como `standSide` (para posicionar mãos relativas ao tronco). */
export function sideTorso(o: {
  facing?: 1 | -1;
  ankleX?: number;
  hipBack?: number;
  hipDrop?: number;
  lean?: number;
  heelLift?: number;
}): { hip: Point; shoulder: Point } {
  const facing = o.facing ?? 1;
  const ankleX = o.ankleX ?? 220;
  const hip = pt(ankleX - facing * (2 + (o.hipBack ?? 0)), ANKLE_Y - 101 + (o.hipDrop ?? 0) - (o.heelLift ?? 0));
  return { hip, shoulder: fromVertical(hip, TORSO, o.lean ?? 0, facing) };
}

export interface OverheadOpts {
  /** true = vista de cima de atleta em decúbito ventral (mostra costas) */
  isBack?: boolean;
  /** Fator de encurtamento do tronco (1 = deitado plano; <1 = tronco elevado em direção à câmera) */
  torsoK?: number;
  /** Encurtamento das coxas/pernas (projeção) por lado */
  thighK?: [number, number];
  shinK?: [number, number];
  /** Abertura lateral dos joelhos e pés */
  kneeSpread?: [number, number];
  footSpread?: [number, number];
  handL: Point;
  handR: Point;
  elbowL: Point;
  elbowR: Point;
  /** Rotação lateral do tronco (px) */
  twist?: number;
  pelvisY?: number;
  fg?: string;
  cues?: string;
}

/** Vista superior (câmera acima do colchonete) de atleta deitado: plano frontal/posterior com encurtamento real dos segmentos elevados. */
export function overheadFigure(o: OverheadOpts, muscles: MuscleHighlightMap, p: number): string {
  const pelvisY = o.pelvisY ?? 200;
  const tk = o.torsoK ?? 1;
  const tw = o.twist ?? 0;
  const pelvis = pt(240, pelvisY);
  const clavicle = pt(240 + tw, pelvisY - 80 * tk);
  const head = pt(240 + tw * 1.1, clavicle.y - 26 * Math.max(0.55, tk));
  const [tl, tr] = o.thighK ?? [1, 1];
  const [sl, sr] = o.shinK ?? [1, 1];
  const [kl, kr] = o.kneeSpread ?? [2, 2];
  const [fl, fr] = o.footSpread ?? [3, 3];
  const hipL = pt(226, pelvisY + 4);
  const hipR = pt(254, pelvisY + 4);
  const kneeL = pt(hipL.x - kl, hipL.y + THIGH * tl);
  const kneeR = pt(hipR.x + kr, hipR.y + THIGH * tr);
  const ankleL = pt(hipL.x - fl, kneeL.y + SHIN * sl);
  const ankleR = pt(hipR.x + fr, kneeR.y + SHIN * sr);
  const shY = clavicle.y + 6 * tk;
  const mat = `<rect x="176" y="22" width="128" height="${FLOOR_Y - 16}" rx="12" fill="#CBD5E1" stroke="#94A3B8" stroke-width="1.2" opacity="0.55" />`;
  return assembleFrontBackAthlete(
    {
      pelvis,
      clavicle,
      head,
      halfShoulderWidth: 24,
      isBack: o.isBack,
      legL: { hip: hipL, knee: kneeL, ankle: ankleL },
      legR: { hip: hipR, knee: kneeR, ankle: ankleR },
      armL: { shoulder: pt(clavicle.x - 24, shY), elbow: o.elbowL, hand: o.handL },
      armR: { shoulder: pt(clavicle.x + 24, shY), elbow: o.elbowR, hand: o.handR },
      bgEquipment: mat,
      fgEquipment: o.fg,
      cuesSvg: o.cues,
    },
    muscles,
    p,
  );
}

// ============================================================================
// EQUIPAMENTOS COMPLEMENTARES
// ============================================================================

export function shadow(cx: number, rx: number): string {
  return `<ellipse cx="${cx}" cy="${FLOOR_Y + 2}" rx="${rx}" ry="4.5" fill="#94A3B8" opacity="0.26" />`;
}

/** Barra horizontal (barra fixa / puxada) com pórtico. */
export function drawPullUpFrame(y: number, x1 = 150, x2 = 330): string {
  return `
    <g>
      <rect x="${x1 - 8}" y="${y - 6}" width="8" height="${FLOOR_Y - y + 6}" rx="2" fill="#94A3B8" stroke="#64748B" stroke-width="1" />
      <rect x="${x2}" y="${y - 6}" width="8" height="${FLOOR_Y - y + 6}" rx="2" fill="#94A3B8" stroke="#64748B" stroke-width="1" />
      <line x1="${x1 - 10}" y1="${y}" x2="${x2 + 10}" y2="${y}" stroke="#475569" stroke-width="4.5" stroke-linecap="round" />
    </g>
  `;
}

/** Barra horizontal vista lateralmente (seção circular). */
export function drawBarEnd(p: Point, r = 4.5): string {
  return `<circle cx="${p.x}" cy="${p.y}" r="${r}" fill="#475569" stroke="#1E293B" stroke-width="1.2" />`;
}

/** Puxador / barra curta na ponta do cabo vista lateralmente. */
export function drawCableHandle(p: Point, kind: 'bar' | 'rope' | 'triangle' | 'stirrup' = 'bar'): string {
  if (kind === 'rope') {
    return `<line x1="${p.x}" y1="${p.y - 6}" x2="${p.x}" y2="${p.y + 8}" stroke="#1E293B" stroke-width="3.2" stroke-linecap="round" />
            <circle cx="${p.x}" cy="${p.y + 9}" r="3.2" fill="#0F172A" />`;
  }
  if (kind === 'triangle') {
    return `<path d="M ${p.x},${p.y - 9} L ${p.x - 6},${p.y + 4} L ${p.x + 6},${p.y + 4} Z" fill="none" stroke="#1E293B" stroke-width="2.6" stroke-linejoin="round" />`;
  }
  if (kind === 'stirrup') {
    return `<path d="M ${p.x - 5},${p.y - 6} Q ${p.x},${p.y + 7} ${p.x + 5},${p.y - 6}" fill="none" stroke="#1E293B" stroke-width="2.6" stroke-linecap="round" />`;
  }
  return drawBarEnd(p, 4);
}

/** Banco de treino sentado (assento + encosto opcional) visto de lado. */
export function drawSeatSide(x: number, seatY: number, width = 66, backrest: 'none' | 'vertical' | 'pad' = 'none', facing: 1 | -1 = 1): string {
  const backX = facing === 1 ? x - 4 : x + width - 9;
  return `
    <g>
      ${shadow(x + width / 2, width * 0.6)}
      <rect x="${x + width / 2 - 6}" y="${seatY + 12}" width="12" height="${FLOOR_Y - seatY - 12}" fill="#64748B" />
      <rect x="${x + width / 2 - 22}" y="${FLOOR_Y - 5}" width="44" height="5" rx="2" fill="#1E293B" />
      <rect x="${x}" y="${seatY}" width="${width}" height="13" rx="6" fill="#334155" stroke="#1E293B" stroke-width="1.2" />
      ${backrest === 'vertical' ? `<rect x="${backX}" y="${seatY - 104}" width="13" height="108" rx="6" fill="#334155" stroke="#1E293B" stroke-width="1.2" />` : ''}
    </g>
  `;
}

/** Banco Scott (apoio inclinado para os braços). */
export function drawPreacherPad(top: Point, bottom: Point): string {
  return `
    <g>
      <line x1="${bottom.x}" y1="${bottom.y}" x2="${bottom.x - 4}" y2="${FLOOR_Y}" stroke="#64748B" stroke-width="10" />
      <line x1="${top.x}" y1="${top.y}" x2="${bottom.x}" y2="${bottom.y}" stroke="#334155" stroke-width="14" stroke-linecap="round" />
    </g>
  `;
}

/** Placa de anilha vista de frente sobre o solo ou presa a uma barra lateralmente. */
export function drawPlateSmall(p: Point, r = 12): string {
  return `<circle cx="${p.x}" cy="${p.y}" r="${r}" fill="#1E293B" stroke="#475569" stroke-width="1.8" />
          <circle cx="${p.x}" cy="${p.y}" r="3" fill="#CBD5E1" />`;
}

/** Cabo genérico entre dois pontos. */
export function drawCable(a: Point, b: Point): string {
  return `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="#475569" stroke-width="2.1" />`;
}

/** Pilha de placas isolada (máquinas articuladas/seletoras). */
export function drawWeightStack(x: number, p: number, lift = 26): string {
  return `
    <g>
      <rect x="${x}" y="70" width="22" height="${FLOOR_Y - 70}" rx="3" fill="#CBD5E1" stroke="#64748B" stroke-width="1.2" />
      <rect x="${x + 4}" y="${Math.round(FLOOR_Y - 60 - p * lift)}" width="14" height="24" rx="2" fill="#1E293B" />
      <rect x="${x + 4}" y="${FLOOR_Y - 32}" width="14" height="24" rx="2" fill="#475569" />
    </g>
  `;
}

export { lerp, pt };
