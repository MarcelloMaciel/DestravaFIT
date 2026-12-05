import {
  FLOOR_Y,
  assembleFrontBackAthlete,
  assembleSideAthlete,
  computeMovementPhase,
  drawAlignmentAxis,
  drawBarbellFront,
  drawBarbellSidePlate,
  drawCableTower,
  drawDumbbellSide,
  drawFlatBench,
  drawMotionArrowHorizontal,
  drawMotionArrowVertical,
  lerp,
  pt,
  type MovementPhaseState,
  type MuscleHighlightMap,
  type Point,
} from './anatomicalEngine.ts';
import {
  ANKLE_Y,
  drawBarEnd,
  drawCable,
  drawCableHandle,
  drawPlateSmall,
  drawPreacherPad,
  drawPullUpFrame,
  drawSeatSide,
  drawWeightStack,
  fromVertical,
  ikDir,
  polar,
  seatedSide,
  shadow,
  standFront,
  standSide,
  lyingSide,
} from './sceneKit.ts';
import type { ExerciseSceneDefinition } from './types.ts';

// ============================================================================
// EQUIPAMENTOS ESPECÍFICOS DE PUXADAS / REMADAS
// ============================================================================

/** Estação de puxada alta (pulley) vista de lado com pilha de placas sincronizada. */
function drawLatMachineSide(p: number, handle: Point, padY = 196): string {
  return `
    <g>
      ${drawWeightStack(300, p, 30)}
      <rect x="226" y="24" width="84" height="8" rx="3" fill="#94A3B8" stroke="#64748B" stroke-width="1" />
      <circle cx="232" cy="32" r="5.5" fill="#334155" stroke="#0F172A" stroke-width="1.2" />
      ${drawCable(pt(232, 32), handle)}
      <rect x="244" y="${padY}" width="30" height="11" rx="5" fill="#334155" stroke="#1E293B" stroke-width="1" />
      <rect x="266" y="${padY + 8}" width="7" height="${222 - padY}" fill="#64748B" />
    </g>
  `;
}

function drawLatMachineBack(p: number, hL: Point, hR: Point, kind: 'wide' | 'close' | 'triangle'): string {
  const y = (hL.y + hR.y) / 2;
  const bar =
    kind === 'triangle'
      ? `<path d="M 240,${y - 16} L ${hL.x},${y} L ${hR.x},${y} Z" fill="none" stroke="#1E293B" stroke-width="3" stroke-linejoin="round" />`
      : `<line x1="${Math.min(hL.x, hR.x) - (kind === 'wide' ? 18 : 10)}" y1="${y}" x2="${Math.max(hL.x, hR.x) + (kind === 'wide' ? 18 : 10)}" y2="${y}" stroke="#334155" stroke-width="4.5" stroke-linecap="round" />`;
  return `
    <g>
      <rect x="226" y="20" width="28" height="12" rx="3" fill="#94A3B8" stroke="#64748B" stroke-width="1" />
      <line x1="240" y1="32" x2="240" y2="${y - (kind === 'triangle' ? 16 : 0)}" stroke="#475569" stroke-width="2.1" />
      ${bar}
      <rect x="${232 - 4 + 0 * p}" y="214" width="16" height="10" rx="4" fill="#334155" />
    </g>
  `;
}

function seatBench(x: number, y: number, w: number): string {
  return drawSeatSide(x, y, w, 'none');
}

// ============================================================================
// FAMÍLIAS DE MOVIMENTO (cada exercício parametriza sua trajetória específica)
// ============================================================================

interface PulldownSpec {
  top: Point;
  bottom: Point;
  lean0: number;
  lean1: number;
  handle: 'bar' | 'triangle' | 'rope';
  elbowDir: Point;
}

function pulldownSide(phase: MovementPhaseState, muscles: MuscleHighlightMap, s: PulldownSpec): string {
  const hip = pt(214, 222);
  const hand = pt(lerp(s.top.x, s.bottom.x, phase.p), lerp(s.top.y, s.bottom.y, phase.p));
  return seatedSide(
    {
      hip,
      lean: lerp(s.lean0, s.lean1, phase.p),
      ankle: pt(270, ANKLE_Y),
      hand,
      elbowDir: s.elbowDir,
      bg: seatBench(186, 224, 58) + drawLatMachineSide(phase.p, hand),
      fg: (j) => drawCableHandle(j.hand, s.handle),
      cues: drawMotionArrowVertical(150, s.top.y + 6, s.bottom.y, phase.isConcentric),
    },
    muscles,
    phase.p,
  );
}

function pulldownBack(
  phase: MovementPhaseState,
  muscles: MuscleHighlightMap,
  topHalf: number,
  bottomHalf: number,
  topY: number,
  bottomY: number,
  kind: 'wide' | 'close' | 'triangle',
): string {
  const half = lerp(topHalf, bottomHalf, phase.p);
  const y = lerp(topY, bottomY, phase.p);
  const hL = pt(240 - half, y);
  const hR = pt(240 + half, y);
  return standFront(
    {
      isBack: true,
      seatedY: 216,
      stance: 30,
      kneeLOverride: pt(214, 246),
      kneeROverride: pt(266, 246),
      handL: hL,
      handR: hR,
      elbowOut: 1,
      elbowUp: 0.6,
      bg: `<rect x="212" y="222" width="56" height="12" rx="5" fill="#334155" />
           <rect x="234" y="234" width="12" height="${FLOOR_Y - 234}" fill="#64748B" />
           ${shadow(240, 50)}`,
      fg: (j) => drawLatMachineBack(phase.p, j.hL, j.hR, kind),
      cues: drawMotionArrowVertical(356, topY, bottomY, phase.isConcentric),
    },
    muscles,
    phase.p,
  );
}

interface CurlSideSpec {
  startDeg: number;
  endDeg: number;
  implement: 'barbell' | 'dumbbell' | 'hammer' | 'cable' | 'reverse';
  elbowFwd?: number;
}

/** Rosca em pé vista de lado com úmero fixo (cotovelo como dobradiça). */
function curlStandingSide(phase: MovementPhaseState, muscles: MuscleHighlightMap, c: CurlSideSpec, farP?: number): string {
  const facing = 1;
  const hip = pt(218, ANKLE_Y - 101);
  const shoulder = fromVertical(hip, 75, 0, facing);
  const elbow = polar(shoulder, 42, 90 - (c.elbowFwd ?? 4));
  const hand = polar(elbow, 40, lerp(c.startDeg, c.endDeg, phase.p));
  let farOverride: { mid: Point; end: Point } | undefined;
  if (farP !== undefined) {
    const fs = pt(shoulder.x - 6, shoulder.y - 2);
    const fe = polar(fs, 42, 90 - (c.elbowFwd ?? 4));
    farOverride = { mid: fe, end: polar(fe, 40, lerp(c.startDeg, c.endDeg, farP)) };
  }
  const drawImpl = (h: Point, fa: Point): string => {
    const deg = (Math.atan2(h.y - fa.y, h.x - fa.x) * 180) / Math.PI;
    switch (c.implement) {
      case 'barbell':
      case 'reverse':
        return drawBarbellSidePlate(h, 17);
      case 'dumbbell':
        return drawPlateSmall(h, 9);
      case 'hammer':
        return drawDumbbellSide(h, deg + 90, 0.85);
      case 'cable':
        return drawCableHandle(h, 'bar');
    }
  };
  return standSide(
    {
      facing,
      hand,
      armOverride: { mid: elbow, end: hand },
      farArmOverride: farOverride,
      bg:
        c.implement === 'cable'
          ? drawCableTower(326, 288, hand, phase.p, true)
          : shadow(220, 40),
      fg: (j) =>
        (farOverride && j.farHand && j.farElbow ? drawImpl(j.farHand, j.farElbow) : '') +
        drawImpl(j.hand, j.elbow),
      cues:
        drawAlignmentAxis(shoulder, elbow, '#10B981') +
        drawMotionArrowVertical(300, 128, 206, !phase.isConcentric),
    },
    muscles,
    phase.p,
  );
}

/** Rosca vista de frente: antebraço projetado (encurta ao apontar para a câmera). */
function curlFront(
  phase: MovementPhaseState,
  muscles: MuscleHighlightMap,
  implement: 'barbell' | 'dumbbell' | 'hammer' | 'cable' | 'reverse',
  pL: number,
  pR: number,
  gripHalf = 30,
): string {
  const shY = 118;
  const proj = (p: number): number => 40 * Math.cos((lerp(0, 138, p) * Math.PI) / 180);
  const elL = pt(214, shY + 42);
  const elR = pt(266, shY + 42);
  const hxL = implement === 'barbell' || implement === 'reverse' || implement === 'cable' ? 240 - gripHalf : 210;
  const hxR = implement === 'barbell' || implement === 'reverse' || implement === 'cable' ? 240 + gripHalf : 270;
  const hL = pt(hxL, elL.y + proj(pL));
  const hR = pt(hxR, elR.y + proj(pR));
  return standFront(
    {
      handL: hL,
      handR: hR,
      elbowL: elL,
      elbowR: elR,
      bg: implement === 'cable' ? `<rect x="230" y="276" width="20" height="28" rx="3" fill="#334155" />` : shadow(240, 46),
      fg: (j) => {
        if (implement === 'barbell' || implement === 'reverse') return drawBarbellFront(j.hL, j.hR, 15);
        if (implement === 'cable')
          return (
            drawCable(pt(240, 280), pt(240, (j.hL.y + j.hR.y) / 2)) +
            `<line x1="${j.hL.x - 6}" y1="${j.hL.y}" x2="${j.hR.x + 6}" y2="${j.hR.y}" stroke="#334155" stroke-width="4" stroke-linecap="round" />`
          );
        if (implement === 'hammer') return drawDumbbellSide(j.hL, 90, 0.8) + drawDumbbellSide(j.hR, 90, 0.8);
        return drawDumbbellSide(j.hL, 0, 0.8) + drawDumbbellSide(j.hR, 0, 0.8);
      },
      cues: drawMotionArrowVertical(350, 128, 204, !phase.isConcentric),
    },
    muscles,
    phase.p,
  );
}

interface RowHingeSpec {
  lean: number;
  hipBack: number;
  hipDrop: number;
  hang: Point;
  pull: Point;
  implement: 'barbell' | 'dumbbell' | 'tbar';
}

function bentRowSide(phase: MovementPhaseState, muscles: MuscleHighlightMap, r: RowHingeSpec, extraBg = ''): string {
  const hand = pt(lerp(r.hang.x, r.pull.x, phase.p), lerp(r.hang.y, r.pull.y, phase.p));
  return standSide(
    {
      facing: 1,
      ankleX: 214,
      lean: r.lean,
      hipBack: r.hipBack,
      hipDrop: r.hipDrop,
      hand,
      elbowDir: { x: -1, y: -0.7 },
      bg: extraBg + shadow(224, 54),
      fg: (j) => {
        if (r.implement === 'barbell') return drawBarbellSidePlate(j.hand, 19);
        if (r.implement === 'dumbbell') return drawPlateSmall(j.hand, 9);
        const pivot = pt(108, FLOOR_Y - 6);
        const dx = j.hand.x - pivot.x;
        const dy = j.hand.y - pivot.y;
        const L = Math.hypot(dx, dy);
        const plate = pt(j.hand.x + (dx / L) * 22, j.hand.y + (dy / L) * 22);
        return `<line x1="${pivot.x}" y1="${pivot.y}" x2="${plate.x}" y2="${plate.y}" stroke="#64748B" stroke-width="5" stroke-linecap="round" />
                <circle cx="${pivot.x}" cy="${pivot.y}" r="5" fill="#1E293B" />
                ${drawBarbellSidePlate(plate, 17)}
                <line x1="${j.hand.x - 9}" y1="${j.hand.y}" x2="${j.hand.x + 9}" y2="${j.hand.y}" stroke="#1E293B" stroke-width="3.5" stroke-linecap="round" />`;
      },
      cues:
        drawAlignmentAxis(pt(150, 180), pt(310, 120), '#10B981') +
        drawMotionArrowVertical(338, r.pull.y, r.hang.y, !phase.isConcentric),
    },
    muscles,
    phase.p,
  );
}

/** Remada inclinada vista de frente (tronco encurtado em projeção), cotovelos subindo. */
function bentRowFront(
  phase: MovementPhaseState,
  muscles: MuscleHighlightMap,
  implement: 'barbell' | 'dumbbell' | 'tbar' | 'machine',
  halfGrip: number,
  torsoLen = 50,
): string {
  const pelvisY = 206;
  const shY = pelvisY - torsoLen + 6;
  const hangY = shY + 80;
  const pullY = shY + 28;
  const y = lerp(hangY, pullY, phase.p);
  return standFront(
    {
      isBack: false,
      drop: 14,
      stance: 22,
      torsoLen,
      handL: pt(240 - halfGrip, y),
      handR: pt(240 + halfGrip, y),
      elbowOut: 1,
      elbowUp: -0.4,
      bg: shadow(240, 56),
      fg: (j) =>
        implement === 'barbell'
          ? drawBarbellFront(j.hL, j.hR, 16)
          : implement === 'dumbbell'
            ? drawDumbbellSide(j.hL, 0, 0.8) + drawDumbbellSide(j.hR, 0, 0.8)
            : implement === 'tbar'
              ? `<line x1="${j.hL.x - 6}" y1="${j.hL.y}" x2="${j.hR.x + 6}" y2="${j.hR.y}" stroke="#1E293B" stroke-width="4" stroke-linecap="round" />
                 <line x1="240" y1="${j.hL.y}" x2="240" y2="${j.hL.y + 18}" stroke="#64748B" stroke-width="5" />
                 ${drawPlateSmall(pt(240, j.hL.y + 26), 15)}`
              : `<line x1="${j.hL.x}" y1="${j.hL.y}" x2="${j.hL.x - 14}" y2="${j.hL.y - 50}" stroke="#64748B" stroke-width="5" stroke-linecap="round" />
                 <line x1="${j.hR.x}" y1="${j.hR.y}" x2="${j.hR.x + 14}" y2="${j.hR.y - 50}" stroke="#64748B" stroke-width="5" stroke-linecap="round" />`,
      cues: drawMotionArrowVertical(356, pullY, hangY, !phase.isConcentric),
    },
    muscles,
    phase.p,
  );
}

/** Movimento escapular / abdução horizontal em vista posterior com cotovelos explícitos. */
function rearDeltBack(
  phase: MovementPhaseState,
  muscles: MuscleHighlightMap,
  mode: 'facepull' | 'fly' | 'machine' | 'retraction',
  seatedY?: number,
): string {
  const pelvisY = seatedY ?? 192;
  const shY = pelvisY - 74;
  const p = phase.p;
  let elL: Point;
  let elR: Point;
  let hL: Point;
  let hR: Point;
  let span = 24;
  if (mode === 'facepull') {
    elL = pt(lerp(220, 178, p), lerp(shY + 18, shY + 2, p));
    elR = pt(lerp(260, 302, p), lerp(shY + 18, shY + 2, p));
    hL = pt(lerp(232, 184, p), lerp(shY + 12, shY - 36, p));
    hR = pt(lerp(248, 296, p), lerp(shY + 12, shY - 36, p));
  } else if (mode === 'retraction') {
    span = lerp(25, 19, p);
    elL = pt(240 - span - 2, shY + 12);
    elR = pt(240 + span + 2, shY + 12);
    hL = pt(240 - span + 2, shY + 16);
    hR = pt(240 + span - 2, shY + 16);
  } else {
    // Abdução horizontal com braços quase estendidos (crucifixo inverso)
    const reach = lerp(10, 78, p);
    const yy = lerp(shY + 22, shY + 2, p);
    elL = pt(240 - 24 - reach * 0.52, lerp(shY + 14, shY + 2, p));
    elR = pt(240 + 24 + reach * 0.52, lerp(shY + 14, shY + 2, p));
    hL = pt(240 - 24 - reach, yy);
    hR = pt(240 + 24 + reach, yy);
  }
  return standFront(
    {
      isBack: true,
      seatedY,
      stance: seatedY ? 30 : 18,
      kneeLOverride: seatedY ? pt(214, seatedY + 30) : undefined,
      kneeROverride: seatedY ? pt(266, seatedY + 30) : undefined,
      shoulderSpan: span,
      handL: hL,
      handR: hR,
      elbowL: elL,
      elbowR: elR,
      bg: seatedY
        ? `<rect x="226" y="${seatedY - 98}" width="28" height="100" rx="8" fill="#334155" />
           <rect x="212" y="${seatedY + 6}" width="56" height="12" rx="5" fill="#334155" />
           <rect x="234" y="${seatedY + 18}" width="12" height="${FLOOR_Y - seatedY - 18}" fill="#64748B" />`
        : shadow(240, 44),
      fg: (j) => {
        if (mode === 'facepull')
          return `${drawCable(pt(240, 40), pt((j.hL.x + j.hR.x) / 2, j.hL.y + 6))}
                  ${drawCableHandle(j.hL, 'rope')}${drawCableHandle(j.hR, 'rope')}`;
        if (mode === 'fly') return drawDumbbellSide(j.hL, 90, 0.75) + drawDumbbellSide(j.hR, 90, 0.75);
        if (mode === 'machine')
          return `<circle cx="${j.hL.x}" cy="${j.hL.y}" r="5" fill="#0F172A" /><circle cx="${j.hR.x}" cy="${j.hR.y}" r="5" fill="#0F172A" />
                  <line x1="${j.hL.x}" y1="${j.hL.y}" x2="${j.hL.x}" y2="${j.hL.y - 54}" stroke="#64748B" stroke-width="5" />
                  <line x1="${j.hR.x}" y1="${j.hR.y}" x2="${j.hR.x}" y2="${j.hR.y - 54}" stroke="#64748B" stroke-width="5" />`;
        return `${drawCable(pt(240, 120), j.hL)}${drawCable(pt(240, 120), j.hR)}`;
      },
      cues: drawMotionArrowHorizontal(150, 330, shY - 52, phase.isConcentric),
    },
    muscles,
    phase.p,
  );
}

function shrugFront(phase: MovementPhaseState, muscles: MuscleHighlightMap, implement: 'dumbbell' | 'barbell'): string {
  const shrug = lerp(0, 11, phase.p);
  const shY = 118 - shrug;
  const half = implement === 'barbell' ? 22 : 30;
  return standFront(
    {
      isBack: implement === 'barbell',
      shrug,
      handL: pt(240 - half, shY + 81),
      handR: pt(240 + half, shY + 81),
      bg: shadow(240, 44),
      fg: (j) =>
        implement === 'barbell'
          ? drawBarbellFront(j.hL, j.hR, 16)
          : drawDumbbellSide(j.hL, 90, 0.85) + drawDumbbellSide(j.hR, 90, 0.85),
      cues: drawMotionArrowVertical(344, 104, 126, !phase.isConcentric),
    },
    muscles,
    phase.p,
  );
}

function shrugSide(phase: MovementPhaseState, muscles: MuscleHighlightMap, implement: 'dumbbell' | 'barbell'): string {
  const shrug = lerp(0, 11, phase.p);
  const hip = pt(218, ANKLE_Y - 101);
  const sh = pt(218, hip.y - 75 - shrug);
  const hand = pt(implement === 'barbell' ? 226 : 220, sh.y + 81);
  return standSide(
    {
      shrug,
      hand,
      armOverride: { mid: pt(lerp(sh.x, hand.x, 0.5) - 1, sh.y + 41), end: hand },
      bg: shadow(220, 40),
      fg: (j) => (implement === 'barbell' ? drawBarbellSidePlate(j.hand, 18) : drawDumbbellSide(j.hand, 90, 0.85)),
      cues: drawMotionArrowVertical(300, 100, 124, !phase.isConcentric),
    },
    muscles,
    phase.p,
  );
}

export const PULL_SCENES: ExerciseSceneDefinition[] = [
  // 1. PUXADA FRONTAL NA POLIA
  {
    slug: 'puxada-frontal-polia',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'posterior',
    muscles: { primary: ['latissimo_dorso'], secondary: ['biceps', 'romboides', 'deltoides'] },
    cues: {
      direction: 'Puxe a barra em direção à parte alta do peito levando os cotovelos para baixo e para trás.',
      amplitude: 'De braços quase estendidos acima da cabeça até a barra próxima à clavícula.',
      handsAndFeet: 'Pegada pronada ~1,5x a largura dos ombros; coxas travadas sob o apoio.',
      jointAndSpine: 'Tronco levemente inclinado para trás (~10°), peito aberto e escápulas deprimidas.',
      commonErrorAlert: 'Evite puxar atrás da nuca ou balançar o tronco para gerar impulso.',
    },
    renderPrimary(phase, muscles) {
      return pulldownSide(phase, muscles, {
        top: pt(234, 72),
        bottom: pt(232, 136),
        lean0: -4,
        lean1: -12,
        handle: 'bar',
        elbowDir: { x: -1, y: 0.6 },
      });
    },
    renderSecondary(phase, muscles) {
      return pulldownBack(phase, muscles, 62, 50, 58, 120, 'wide');
    },
  },

  // 2. PUXADA SUPINADA NA POLIA
  {
    slug: 'puxada-supinada-polia',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'posterior',
    muscles: { primary: ['latissimo_dorso'], secondary: ['biceps', 'braquial_braquiorradial', 'romboides'] },
    cues: {
      direction: 'Puxe a barra até o peito com cotovelos descendo à frente do tronco.',
      amplitude: 'Extensão quase completa no alto até a barra tocar o esterno.',
      handsAndFeet: 'Pegada supinada na largura dos ombros; pés firmes no solo.',
      jointAndSpine: 'Peito alto e coluna neutra com leve inclinação posterior.',
      commonErrorAlert: 'Evite transformar em rosca: inicie o movimento deprimindo as escápulas.',
    },
    renderPrimary(phase, muscles) {
      return pulldownSide(phase, muscles, {
        top: pt(232, 70),
        bottom: pt(236, 142),
        lean0: -2,
        lean1: -10,
        handle: 'bar',
        elbowDir: { x: 0.2, y: 1 },
      });
    },
    renderSecondary(phase, muscles) {
      return pulldownBack(phase, muscles, 28, 26, 56, 126, 'close');
    },
  },

  // 3. PUXADA COM TRIÂNGULO
  {
    slug: 'puxada-triangulo-polia',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'posterior',
    muscles: { primary: ['latissimo_dorso'], secondary: ['romboides', 'biceps', 'trapezio'] },
    cues: {
      direction: 'Traga o triângulo até o esterno mantendo os cotovelos colados ao corpo.',
      amplitude: 'Braços estendidos acima da cabeça até o puxador encostar no peito.',
      handsAndFeet: 'Pegada neutra fechada no triângulo; joelhos presos sob o apoio.',
      jointAndSpine: 'Inclinação posterior controlada (~15°) sem arquear excessivamente a lombar.',
      commonErrorAlert: 'Evite jogar o tronco para trás no final para compensar carga excessiva.',
    },
    renderPrimary(phase, muscles) {
      return pulldownSide(phase, muscles, {
        top: pt(236, 74),
        bottom: pt(240, 148),
        lean0: -6,
        lean1: -16,
        handle: 'triangle',
        elbowDir: { x: -0.3, y: 1 },
      });
    },
    renderSecondary(phase, muscles) {
      return pulldownBack(phase, muscles, 9, 9, 62, 130, 'triangle');
    },
  },

  // 4. BARRA FIXA PRONADA
  {
    slug: 'barra-fixa-pronada',
    primaryPerspective: 'posterior',
    secondaryPerspective: 'lateral',
    muscles: { primary: ['latissimo_dorso'], secondary: ['biceps', 'romboides', 'trapezio', 'reto_abdominal'] },
    cues: {
      direction: 'Eleve o corpo até o queixo ultrapassar a barra e desça sob controle.',
      amplitude: 'De suspensão com braços quase estendidos até o queixo acima da barra.',
      handsAndFeet: 'Pegada pronada pouco além dos ombros; pernas unidas e estáveis.',
      jointAndSpine: 'Core firme, sem balanço; escápulas deprimidas antes de flexionar os cotovelos.',
      commonErrorAlert: 'Evite chutar as pernas (kipping) ou meias repetições sem amplitude.',
    },
    renderPrimary(phase, muscles) {
      const lift = lerp(0, 46, phase.p);
      const pelvisY = 212 - lift;
      const clav = pt(240, pelvisY - 80);
      const shL = pt(216, clav.y + 6);
      const shR = pt(264, clav.y + 6);
      const hL = pt(180, 58);
      const hR = pt(300, 58);
      const aL = ikDir(shL, hL, 42, 40, { x: -1, y: 0.5 });
      const aR = ikDir(shR, hR, 42, 40, { x: 1, y: 0.5 });
      return assembleFrontBackAthlete(
        {
          pelvis: pt(240, pelvisY),
          clavicle: clav,
          head: pt(240, pelvisY - 108),
          halfShoulderWidth: 24,
          isBack: true,
          legL: { hip: pt(227, pelvisY + 4), knee: pt(229, pelvisY + 55), ankle: pt(238, pelvisY + 84) },
          legR: { hip: pt(253, pelvisY + 4), knee: pt(251, pelvisY + 55), ankle: pt(242, pelvisY + 84) },
          armL: { shoulder: shL, elbow: aL.mid, hand: aL.end },
          armR: { shoulder: shR, elbow: aR.mid, hand: aR.end },
          bgEquipment: drawPullUpFrame(58, 140, 340),
          cuesSvg: drawMotionArrowVertical(380, 120, 166, !phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
    renderSecondary(phase, muscles) {
      const lift = lerp(0, 46, phase.p);
      const shoulder = pt(lerp(230, 226, phase.p), 138 - lift);
      const hip = pt(shoulder.x - 6, shoulder.y + 75);
      const ankle = pt(hip.x - 30, hip.y + 82);
      const knee = ikDir(hip, ankle, 52, 51, { x: 1, y: 0 }).mid;
      const arm = ikDir(shoulder, pt(240, 58), 42, 40, { x: -1, y: 0 });
      return assembleSideAthlete(
        {
          hip,
          shoulder,
          head: pt(shoulder.x + 6, shoulder.y - 31),
          facing: 1,
          chestDir: { x: 1, y: 0 },
          legNear: { mid: knee, end: ankle, footAngleDeg: 30 },
          armNear: { mid: arm.mid, end: arm.end },
          bgEquipment: `<rect x="296" y="52" width="8" height="${FLOOR_Y - 52}" rx="2" fill="#94A3B8" /><line x1="240" y1="58" x2="300" y2="58" stroke="#475569" stroke-width="3" />`,
          fgEquipment: drawBarEnd(pt(240, 58), 5),
          cuesSvg: drawMotionArrowVertical(150, 92, 138, !phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
  },

  // 5. PULLDOWN COM CORDA (BRAÇOS ESTENDIDOS)
  {
    slug: 'pulldown-corda-polia',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'posterior',
    muscles: { primary: ['latissimo_dorso'], secondary: ['triceps', 'reto_abdominal', 'romboides'] },
    cues: {
      direction: 'Com braços quase estendidos, desça a corda em arco até as coxas.',
      amplitude: 'Das mãos na altura da testa até a corda tocar a frente das coxas.',
      handsAndFeet: 'Pegada neutra na corda; pés na largura do quadril, joelhos destravados.',
      jointAndSpine: 'Quadril flexionado ~25° com coluna neutra e cotovelos levemente flexionados fixos.',
      commonErrorAlert: 'Evite dobrar os cotovelos (vira tríceps) ou flexionar a coluna na descida.',
    },
    renderPrimary(phase, muscles) {
      const lean = 24;
      const hip = pt(212 - 8, ANKLE_Y - 101 + 6);
      const shoulder = fromVertical(hip, 75, lean, 1);
      const a = lerp(-28, 96, phase.p);
      const elbow = polar(shoulder, 42, a);
      const hand = polar(elbow, 40, a + 10);
      return standSide(
        {
          ankleX: 212,
          hipBack: 6,
          hipDrop: 6,
          lean,
          hand,
          armOverride: { mid: elbow, end: hand },
          bg: drawCableTower(336, 40, hand, phase.p, true),
          fg: (j) => drawCableHandle(j.hand, 'rope'),
          cues: drawMotionArrowVertical(132, 96, 210, phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
    renderSecondary(phase, muscles) {
      const shY = 118;
      const elL = pt(lerp(206, 210, phase.p), lerp(shY - 30, shY + 40, phase.p));
      const elR = pt(lerp(274, 270, phase.p), lerp(shY - 30, shY + 40, phase.p));
      const hL = pt(lerp(220, 224, phase.p), lerp(shY - 66, shY + 78, phase.p));
      const hR = pt(lerp(260, 256, phase.p), lerp(shY - 66, shY + 78, phase.p));
      return standFront(
        {
          isBack: true,
          handL: hL,
          handR: hR,
          elbowL: elL,
          elbowR: elR,
          bg: shadow(240, 44),
          fg: (j) =>
            drawCable(pt(240, 20), pt(240, Math.min(j.hL.y, j.hR.y) - 8)) +
            drawCableHandle(j.hL, 'rope') +
            drawCableHandle(j.hR, 'rope'),
          cues: drawMotionArrowVertical(356, 60, 196, phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
  },

  // 6. REMADA BAIXA NA POLIA
  {
    slug: 'remada-baixa-polia',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'posterior',
    muscles: { primary: ['latissimo_dorso', 'romboides'], secondary: ['biceps', 'trapezio', 'eretor_espinha'] },
    cues: {
      direction: 'Puxe o triângulo até o abdômen levando os cotovelos para trás e unindo as escápulas.',
      amplitude: 'Braços estendidos com ombros protraídos até o puxador encostar no umbigo.',
      handsAndFeet: 'Pés firmes na plataforma com joelhos levemente flexionados.',
      jointAndSpine: 'Tronco quase vertical no final; coluna neutra durante todo o percurso.',
      commonErrorAlert: 'Evite balançar o tronco para frente e para trás como alavanca.',
    },
    renderPrimary(phase, muscles) {
      const hip = pt(204, 262);
      const hand = pt(lerp(296, 236, phase.p), lerp(224, 214, phase.p));
      return seatedSide(
        {
          hip,
          lean: lerp(20, -4, phase.p),
          ankle: pt(306, 270),
          kneeDir: { x: 0, y: -1 },
          footAngle: -70,
          hand,
          elbowDir: { x: -1, y: 0.5 },
          bg: `<rect x="120" y="270" width="210" height="10" rx="4" fill="#334155" />
               <rect x="140" y="280" width="10" height="${FLOOR_Y - 280}" fill="#64748B" />
               <rect x="300" y="280" width="10" height="${FLOOR_Y - 280}" fill="#64748B" />
               <rect x="312" y="246" width="8" height="34" rx="2" fill="#475569" />
               ${drawCableTower(372, 252, hand, phase.p, true)}`,
          fg: (j) => drawCableHandle(j.hand, 'triangle'),
          cues: drawMotionArrowHorizontal(232, 300, 182, !phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
    renderSecondary(phase, muscles) {
      return rearDeltBack(phase, muscles, 'retraction', 236);
    },
  },

  // 7. REMADA UNILATERAL COM HALTER
  {
    slug: 'remada-unilateral-halter',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'frontal',
    muscles: { primary: ['latissimo_dorso'], secondary: ['romboides', 'biceps', 'deltoides'] },
    cues: {
      direction: 'Puxe o halter em direção ao quadril, cotovelo rente ao corpo.',
      amplitude: 'Braço estendido abaixo do ombro até o cotovelo passar a linha do tronco.',
      handsAndFeet: 'Mão e joelho do mesmo lado apoiados no banco; pé oposto firme no chão.',
      jointAndSpine: 'Tronco paralelo ao solo, coluna neutra e quadris nivelados.',
      commonErrorAlert: 'Evite girar o tronco para cima ao puxar a carga.',
    },
    renderPrimary(phase, muscles) {
      const hip = pt(196, 204);
      const shoulder = fromVertical(hip, 75, 78, 1);
      const hand = pt(lerp(shoulder.x + 2, shoulder.x - 30, phase.p), lerp(shoulder.y + 80, shoulder.y + 18, phase.p));
      const arm = ikDir(shoulder, hand, 42, 40, { x: -1, y: -1 });
      const farShoulder = pt(shoulder.x - 6, shoulder.y - 2);
      const farArm = ikDir(farShoulder, pt(shoulder.x + 8, 222), 42, 40, { x: -1, y: 0 });
      const farHip = pt(hip.x - 4, hip.y - 2);
      const farKnee = pt(hip.x + 30, 220);
      const nearAnkle = pt(176, ANKLE_Y);
      const nearKnee = ikDir(hip, nearAnkle, 52, 51, { x: 1, y: 0 }).mid;
      return assembleSideAthlete(
        {
          hip,
          shoulder,
          head: pt(shoulder.x + 30, shoulder.y - 8),
          headTiltDeg: 20,
          facing: 1,
          chestDir: { x: 0.2, y: 1 },
          legNear: { mid: nearKnee, end: nearAnkle },
          legFar: { prox: farHip, mid: farKnee, end: pt(farKnee.x - 40, 218), footAngleDeg: 80 },
          armNear: { mid: arm.mid, end: arm.end },
          armFar: { prox: farShoulder, mid: farArm.mid, end: farArm.end },
          bgEquipment: drawFlatBench(196, 226, 128, false),
          fgEquipment: drawPlateSmall(arm.end, 9),
          cuesSvg:
            drawAlignmentAxis(hip, pt(shoulder.x + 30, shoulder.y - 8)) +
            drawMotionArrowVertical(330, shoulder.y + 18, shoulder.y + 80, !phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
    renderSecondary(phase, muscles) {
      const pelvisY = 210;
      const torsoLen = 40;
      const shY = pelvisY - torsoLen + 6;
      const y = lerp(shY + 80, shY + 26, phase.p);
      return standFront(
        {
          seatedY: pelvisY,
          torsoLen,
          stance: 30,
          ankleL: pt(206, ANKLE_Y),
          ankleR: pt(276, 226),
          kneeROverride: pt(272, 222),
          handL: pt(214, y),
          handR: pt(266, 224),
          bg: `<rect x="250" y="226" width="80" height="12" rx="5" fill="#334155" /><rect x="286" y="238" width="10" height="${FLOOR_Y - 238}" fill="#64748B" />`,
          fg: (j) => drawDumbbellSide(j.hL, 0, 0.8),
          cues: drawMotionArrowVertical(150, shY + 26, shY + 80, !phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
  },

  // 8. REMADA CURVADA COM BARRA
  {
    slug: 'remada-curvada-barra',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'frontal',
    muscles: { primary: ['latissimo_dorso', 'romboides'], secondary: ['trapezio', 'biceps', 'eretor_espinha', 'isquiotibiais'] },
    cues: {
      direction: 'Puxe a barra em direção ao umbigo, cotovelos para trás a ~45° do tronco.',
      amplitude: 'Braços estendidos abaixo dos ombros até a barra tocar o abdômen.',
      handsAndFeet: 'Pegada pronada pouco além dos ombros; pés na largura do quadril.',
      jointAndSpine: 'Tronco inclinado ~45–60°, joelhos destravados e coluna neutra.',
      commonErrorAlert: 'Evite arredondar a lombar ou levantar o tronco a cada repetição.',
    },
    renderPrimary(phase, muscles) {
      return bentRowSide(phase, muscles, {
        lean: 60,
        hipBack: 16,
        hipDrop: 10,
        hang: pt(272, 252),
        pull: pt(242, 204),
        implement: 'barbell',
      });
    },
    renderSecondary(phase, muscles) {
      return bentRowFront(phase, muscles, 'barbell', 32, 48);
    },
  },

  // 9. REMADA MÁQUINA ARTICULADA
  {
    slug: 'remada-maquina-articulada',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'posterior',
    muscles: { primary: ['latissimo_dorso', 'romboides'], secondary: ['trapezio', 'biceps', 'deltoides'] },
    cues: {
      direction: 'Puxe as manoplas para trás com o peito apoiado no estofado.',
      amplitude: 'Braços estendidos à frente até os cotovelos passarem a linha das costas.',
      handsAndFeet: 'Manoplas na altura do peito inferior; pés apoiados na base.',
      jointAndSpine: 'Peito colado no apoio e coluna neutra sem extensão lombar.',
      commonErrorAlert: 'Evite afastar o peito do apoio para roubar no movimento.',
    },
    renderPrimary(phase, muscles) {
      const hip = pt(204, 222);
      const hand = pt(lerp(294, 230, phase.p), lerp(162, 168, phase.p));
      const pivot = pt(320, 96);
      return seatedSide(
        {
          hip,
          lean: 8,
          ankle: pt(262, ANKLE_Y),
          hand,
          elbowDir: { x: -1, y: 0.2 },
          bg: `${drawSeatSide(176, 224, 56, 'none')}
               <rect x="266" y="134" width="12" height="50" rx="6" fill="#334155" />
               <rect x="276" y="150" width="6" height="${FLOOR_Y - 150}" fill="#64748B" />
               ${drawWeightStack(330, phase.p, 26)}`,
          fg: (j) => `<line x1="${pivot.x}" y1="${pivot.y}" x2="${j.hand.x}" y2="${j.hand.y}" stroke="#64748B" stroke-width="5" stroke-linecap="round" />
                      <circle cx="${pivot.x}" cy="${pivot.y}" r="5" fill="#1E293B" />
                      <circle cx="${j.hand.x}" cy="${j.hand.y}" r="5.5" fill="#0F172A" />`,
          cues: drawMotionArrowHorizontal(226, 298, 120, !phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
    renderSecondary(phase, muscles) {
      return bentRowFront(phase, muscles, 'machine', 36, 76);
    },
  },

  // 10. REMADA CAVALINHO (T-BAR)
  {
    slug: 'remada-cavalinho-barra',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'frontal',
    muscles: { primary: ['latissimo_dorso', 'romboides'], secondary: ['trapezio', 'biceps', 'eretor_espinha'] },
    cues: {
      direction: 'Puxe as anilhas em direção ao peito inferior, cotovelos próximos ao corpo.',
      amplitude: 'Braços estendidos até as anilhas quase tocarem o tórax.',
      handsAndFeet: 'Pegada neutra fechada no puxador; pés afastados ao lado da barra.',
      jointAndSpine: 'Tronco a ~45°, joelhos semiflexionados e lombar neutra.',
      commonErrorAlert: 'Evite subir o tronco ou usar impulso do quadril para levantar a carga.',
    },
    renderPrimary(phase, muscles) {
      return bentRowSide(phase, muscles, {
        lean: 48,
        hipBack: 14,
        hipDrop: 16,
        hang: pt(258, 252),
        pull: pt(246, 208),
        implement: 'tbar',
      });
    },
    renderSecondary(phase, muscles) {
      return bentRowFront(phase, muscles, 'tbar', 8, 54);
    },
  },

  // 11. REMADA INCLINADA COM HALTERES (APOIO NO PEITO)
  {
    slug: 'remada-inclinada-halteres',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'frontal',
    muscles: { primary: ['romboides', 'latissimo_dorso'], secondary: ['trapezio', 'deltoides', 'biceps'] },
    cues: {
      direction: 'Com o peito apoiado no banco inclinado, puxe os halteres até as costelas.',
      amplitude: 'Braços pendentes até os cotovelos ultrapassarem a linha das costas.',
      handsAndFeet: 'Pegada neutra ou pronada; pontas dos pés firmes no chão.',
      jointAndSpine: 'Peito e abdômen colados no encosto (30–45°); pescoço neutro.',
      commonErrorAlert: 'Evite tirar o peito do banco ou encolher os ombros em direção às orelhas.',
    },
    renderPrimary(phase, muscles) {
      const hand = pt(lerp(268, 238, phase.p), lerp(244, 190, phase.p));
      return standSide(
        {
          ankleX: 168,
          hipBack: -40,
          hipDrop: 10,
          lean: 54,
          hand,
          elbowDir: { x: -1, y: -0.8 },
          bg: `<line x1="196" y1="232" x2="290" y2="164" stroke="#334155" stroke-width="13" stroke-linecap="round" />
               <line x1="230" y1="216" x2="228" y2="${FLOOR_Y}" stroke="#64748B" stroke-width="9" />
               <line x1="200" y1="236" x2="182" y2="${FLOOR_Y}" stroke="#64748B" stroke-width="8" />
               ${shadow(230, 60)}`,
          fg: (j) => drawPlateSmall(j.hand, 9),
          cues: drawMotionArrowVertical(330, 190, 244, !phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
    renderSecondary(phase, muscles) {
      return bentRowFront(phase, muscles, 'dumbbell', 34, 58);
    },
  },

  // 12. REMADA AUSTRALIANA (INVERTIDA)
  {
    slug: 'remada-australiana-barra',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'frontal',
    muscles: { primary: ['latissimo_dorso', 'romboides'], secondary: ['biceps', 'trapezio', 'reto_abdominal', 'gluteos'] },
    cues: {
      direction: 'Puxe o peito em direção à barra mantendo o corpo rígido como uma prancha.',
      amplitude: 'Braços estendidos sob a barra até o peito quase tocá-la.',
      handsAndFeet: 'Pegada pronada pouco além dos ombros; calcanhares apoiados no solo.',
      jointAndSpine: 'Linha reta entre ombros, quadril e tornozelos (glúteos contraídos).',
      commonErrorAlert: 'Evite deixar o quadril cair ou projetar o queixo à frente.',
    },
    renderPrimary(phase, muscles) {
      const bar = pt(204, 158);
      const ankle = pt(356, 292);
      const shoulder = pt(lerp(198, 186, phase.p), lerp(236, 174, phase.p));
      const dir = { x: ankle.x - shoulder.x, y: ankle.y - shoulder.y };
      const L = Math.hypot(dir.x, dir.y);
      const hip = pt(shoulder.x + (dir.x / L) * 75, shoulder.y + (dir.y / L) * 75);
      return lyingSide(
        {
          hip,
          shoulder,
          supine: true,
          ankle,
          kneeDir: { x: 0, y: 1 },
          hand: bar,
          elbowDir: { x: 0.6, y: 1 },
          footAngle: 70,
          bg: `<rect x="200" y="146" width="8" height="${FLOOR_Y - 146}" rx="2" fill="#94A3B8" stroke="#64748B" stroke-width="1" />
               ${shadow(260, 110)}`,
          fg: () => drawBarEnd(bar, 5),
          cues: drawAlignmentAxis(shoulder, ankle) + drawMotionArrowVertical(120, 174, 236, !phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
    renderSecondary(phase, muscles) {
      const pelvisY = lerp(270, 232, phase.p);
      const torsoLen = 46;
      const shY = pelvisY - torsoLen + 6;
      return standFront(
        {
          seatedY: pelvisY,
          torsoLen,
          stance: 20,
          ankleL: pt(222, ANKLE_Y),
          ankleR: pt(258, ANKLE_Y),
          kneeLOverride: pt(226, (pelvisY + ANKLE_Y) / 2),
          kneeROverride: pt(254, (pelvisY + ANKLE_Y) / 2),
          handL: pt(186, 150),
          handR: pt(294, 150),
          elbowOut: 1,
          elbowUp: 0.4,
          bg: drawPullUpFrame(150, 150, 330),
          cues: drawMotionArrowVertical(380, shY - 40, shY, !phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
  },

  // 13. RETRAÇÃO ESCAPULAR NA POLIA
  {
    slug: 'retracao-escapular-polia',
    primaryPerspective: 'posterior',
    secondaryPerspective: 'lateral',
    muscles: { primary: ['romboides', 'trapezio'], secondary: ['latissimo_dorso', 'deltoides'] },
    cues: {
      direction: 'Com braços estendidos, aproxime as escápulas sem dobrar os cotovelos.',
      amplitude: 'Movimento curto: de escápulas afastadas (protração) a totalmente unidas.',
      handsAndFeet: 'Pegada neutra no puxador; pés firmes na plataforma.',
      jointAndSpine: 'Tronco imóvel e vertical; apenas as escápulas deslizam.',
      commonErrorAlert: 'Evite flexionar os cotovelos ou encolher os ombros em direção às orelhas.',
    },
    renderPrimary(phase, muscles) {
      return rearDeltBack(phase, muscles, 'retraction', 216);
    },
    renderSecondary(phase, muscles) {
      const hip = pt(206, 222);
      const lean = lerp(4, -2, phase.p);
      const shoulder = fromVertical(hip, 75, lean, 1);
      const sh = pt(shoulder.x - lerp(0, 7, phase.p), shoulder.y);
      const hand = pt(sh.x + 80, sh.y + 6);
      return seatedSide(
        {
          hip,
          lean,
          ankle: pt(264, ANKLE_Y),
          hand,
          armOverride: { mid: pt(sh.x + 41, sh.y + 4), end: hand },
          bg: seatBench(178, 224, 56) + drawCableTower(366, 128, hand, phase.p, true),
          fg: (j) => drawCableHandle(j.hand, 'stirrup'),
          cues: drawMotionArrowHorizontal(270, 300, 112, false),
        },
        muscles,
        phase.p,
      );
    },
  },

  // 14. FACE PULL NA POLIA
  {
    slug: 'face-pull-polia',
    primaryPerspective: 'posterior',
    secondaryPerspective: 'lateral',
    muscles: { primary: ['deltoides', 'romboides'], secondary: ['trapezio', 'biceps'] },
    cues: {
      direction: 'Puxe a corda em direção ao rosto abrindo as mãos e rotacionando os ombros para fora.',
      amplitude: 'Braços estendidos à frente até as mãos ao lado das orelhas.',
      handsAndFeet: 'Pegada neutra na corda com polegares para trás; base firme.',
      jointAndSpine: 'Cotovelos altos (linha dos ombros) e tronco estável sem inclinar para trás.',
      commonErrorAlert: 'Evite puxar com os cotovelos baixos (vira remada) ou arquear a lombar.',
    },
    renderPrimary(phase, muscles) {
      return rearDeltBack(phase, muscles, 'facepull');
    },
    renderSecondary(phase, muscles) {
      const hand = pt(lerp(296, 236, phase.p), lerp(118, 96, phase.p));
      return standSide(
        {
          ankleX: 214,
          lean: -4,
          hand,
          elbowDir: { x: -1, y: -0.8 },
          bg: drawCableTower(350, 104, hand, phase.p, true),
          fg: (j) => drawCableHandle(j.hand, 'rope'),
          cues: drawMotionArrowHorizontal(236, 300, 70, !phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
  },

  // 15. CRUCIFIXO INVERSO COM HALTERES
  {
    slug: 'crucifixo-inverso-halteres',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'frontal',
    muscles: { primary: ['deltoides'], secondary: ['romboides', 'trapezio'] },
    cues: {
      direction: 'Inclinado à frente, abra os braços lateralmente em arco até a linha dos ombros.',
      amplitude: 'Halteres sob o peito até os braços paralelos ao solo.',
      handsAndFeet: 'Pegada neutra; cotovelos levemente flexionados e fixos; pés na largura do quadril.',
      jointAndSpine: 'Tronco quase paralelo ao solo com coluna neutra e pescoço alinhado.',
      commonErrorAlert: 'Evite subir o tronco ou usar impulso; cargas leves e controle total.',
    },
    renderPrimary(phase, muscles) {
      const lean = 70;
      const hip = pt(214 - 18, ANKLE_Y - 101 + 12);
      const shoulder = fromVertical(hip, 75, lean, 1);
      // Abdução horizontal projetada: o braço se aproxima da câmera, encurtando visualmente
      const ang = (lerp(0, 86, phase.p) * Math.PI) / 180;
      const reach = 80 * Math.cos(ang);
      const elbow = pt(shoulder.x + 1, shoulder.y + 42 * Math.cos(ang) - 2 * Math.sin(ang));
      const hand = pt(shoulder.x + 2, shoulder.y + reach - 4 * Math.sin(ang));
      return standSide(
        {
          ankleX: 214,
          lean,
          hipBack: 16,
          hipDrop: 12,
          hand,
          armOverride: { mid: elbow, end: hand },
          bg: shadow(226, 56),
          fg: (j) => drawDumbbellSide(j.hand, 0, 0.8),
          cues: drawAlignmentAxis(hip, shoulder) + drawMotionArrowVertical(340, shoulder.y - 2, shoulder.y + 78, !phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
    renderSecondary(phase, muscles) {
      const torsoLen = 40;
      const pelvisY = 208;
      const shY = pelvisY - torsoLen + 6;
      const reach = lerp(4, 76, phase.p);
      const yy = lerp(shY + 78, shY + 4, phase.p);
      return standFront(
        {
          drop: 16,
          torsoLen,
          handL: pt(216 - reach, yy),
          handR: pt(264 + reach, yy),
          elbowL: pt(216 - reach * 0.52, lerp(shY + 40, shY + 6, phase.p)),
          elbowR: pt(264 + reach * 0.52, lerp(shY + 40, shY + 6, phase.p)),
          bg: shadow(240, 50),
          fg: (j) => drawDumbbellSide(j.hL, 90, 0.75) + drawDumbbellSide(j.hR, 90, 0.75),
          cues: drawMotionArrowHorizontal(120, 360, shY - 30, phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
  },

  // 16. CRUCIFIXO INVERSO NA MÁQUINA (PECK DECK INVERSO)
  {
    slug: 'crucifixo-inverso-maquina',
    primaryPerspective: 'posterior',
    secondaryPerspective: 'lateral',
    muscles: { primary: ['deltoides'], secondary: ['romboides', 'trapezio'] },
    cues: {
      direction: 'Sentado de frente para o aparelho, abra os braços para trás em arco horizontal.',
      amplitude: 'Mãos à frente do peito até os braços alinhados ao tronco.',
      handsAndFeet: 'Pegada pronada ou neutra na altura dos ombros; pés apoiados.',
      jointAndSpine: 'Peito encostado no apoio, ombros baixos e cotovelos levemente flexionados.',
      commonErrorAlert: 'Evite ultrapassar a linha do tronco forçando a articulação do ombro.',
    },
    renderPrimary(phase, muscles) {
      return rearDeltBack(phase, muscles, 'machine', 222);
    },
    renderSecondary(phase, muscles) {
      const hip = pt(214, 222);
      const shoulder = fromVertical(hip, 75, 4, 1);
      const ang = (lerp(0, 88, phase.p) * Math.PI) / 180;
      const hand = pt(shoulder.x + 80 * Math.cos(ang), shoulder.y + 4);
      const elbow = pt(shoulder.x + 42 * Math.cos(ang), shoulder.y + 3);
      return seatedSide(
        {
          hip,
          lean: 4,
          ankle: pt(268, ANKLE_Y),
          hand,
          armOverride: { mid: elbow, end: hand },
          bg: `${seatBench(186, 224, 56)}
               <rect x="262" y="126" width="12" height="70" rx="6" fill="#334155" />
               <rect x="272" y="150" width="6" height="${FLOOR_Y - 150}" fill="#64748B" />
               ${drawWeightStack(330, phase.p, 24)}`,
          fg: (j) => `<line x1="${j.hand.x}" y1="${j.hand.y}" x2="${j.hand.x}" y2="${j.hand.y - 50}" stroke="#64748B" stroke-width="5" />
                      <circle cx="${j.hand.x}" cy="${j.hand.y}" r="5" fill="#0F172A" />`,
          cues: drawMotionArrowHorizontal(220, 300, 96, false),
        },
        muscles,
        phase.p,
      );
    },
  },

  // 17. ENCOLHIMENTO DE OMBROS COM HALTERES
  {
    slug: 'encolhimento-ombros-halteres',
    primaryPerspective: 'frontal',
    secondaryPerspective: 'lateral',
    muscles: { primary: ['trapezio'], secondary: ['braquial_braquiorradial', 'romboides'] },
    cues: {
      direction: 'Eleve os ombros verticalmente em direção às orelhas e desça devagar.',
      amplitude: 'De ombros relaxados até a elevação máxima com pausa de 1 s no topo.',
      handsAndFeet: 'Halteres ao lado do corpo com pegada neutra; pés na largura do quadril.',
      jointAndSpine: 'Braços estendidos como ganchos, pescoço neutro e coluna ereta.',
      commonErrorAlert: 'Evite girar os ombros em círculos ou flexionar os cotovelos.',
    },
    renderPrimary(phase, muscles) {
      return shrugFront(phase, muscles, 'dumbbell');
    },
    renderSecondary(phase, muscles) {
      return shrugSide(phase, muscles, 'dumbbell');
    },
  },

  // 18. ENCOLHIMENTO DE OMBROS COM BARRA
  {
    slug: 'encolhimento-ombros-barra',
    primaryPerspective: 'posterior',
    secondaryPerspective: 'lateral',
    muscles: { primary: ['trapezio'], secondary: ['romboides', 'braquial_braquiorradial'] },
    cues: {
      direction: 'Com a barra à frente das coxas, eleve os ombros em linha reta.',
      amplitude: 'Ombros relaxados até a contração máxima do trapézio superior.',
      handsAndFeet: 'Pegada pronada na largura dos ombros; pés firmes.',
      jointAndSpine: 'Tronco ereto, abdômen contraído e queixo neutro.',
      commonErrorAlert: 'Evite inclinar o tronco para trás ou usar impulso das pernas.',
    },
    renderPrimary(phase, muscles) {
      return shrugFront(phase, muscles, 'barbell');
    },
    renderSecondary(phase, muscles) {
      return shrugSide(phase, muscles, 'barbell');
    },
  },

  // 19. ROSCA DIRETA COM BARRA
  {
    slug: 'rosca-direta-barra',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'frontal',
    muscles: { primary: ['biceps'], secondary: ['braquial_braquiorradial', 'deltoides'] },
    cues: {
      direction: 'Flexione os cotovelos trazendo a barra em arco até a altura dos ombros.',
      amplitude: 'Braços estendidos ao lado das coxas até a contração máxima do bíceps.',
      handsAndFeet: 'Pegada supinada na largura dos ombros; pés na largura do quadril.',
      jointAndSpine: 'Cotovelos fixos ao lado do tronco e coluna ereta.',
      commonErrorAlert: 'Evite balançar o tronco ou projetar os cotovelos à frente.',
    },
    renderPrimary(phase, muscles) {
      return curlStandingSide(phase, muscles, { startDeg: 86, endDeg: -62, implement: 'barbell' });
    },
    renderSecondary(phase, muscles) {
      return curlFront(phase, muscles, 'barbell', phase.p, phase.p, 30);
    },
  },

  // 20. ROSCA ALTERNADA COM HALTERES
  {
    slug: 'rosca-alternada-halteres',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'frontal',
    muscles: { primary: ['biceps'], secondary: ['braquial_braquiorradial'] },
    cues: {
      direction: 'Flexione um braço por vez, supinando o punho durante a subida.',
      amplitude: 'Da extensão completa até o halter próximo ao ombro, alternando os lados.',
      handsAndFeet: 'Início com pegada neutra girando para supinada; pés firmes.',
      jointAndSpine: 'Cotovelos fixos ao lado das costelas; tronco sem rotação.',
      commonErrorAlert: 'Evite acelerar a descida ou girar o tronco para ajudar o braço.',
    },
    renderPrimary(phase, muscles) {
      const farP = computeMovementPhase(phase.t + 0.5).p;
      return curlStandingSide(phase, muscles, { startDeg: 88, endDeg: -66, implement: 'dumbbell' }, farP);
    },
    renderSecondary(phase, muscles) {
      const otherP = computeMovementPhase(phase.t + 0.5).p;
      return curlFront(phase, muscles, 'dumbbell', otherP, phase.p);
    },
  },

  // 21. ROSCA MARTELO
  {
    slug: 'rosca-martelo-halteres',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'frontal',
    muscles: { primary: ['braquial_braquiorradial', 'biceps'], secondary: ['deltoides'] },
    cues: {
      direction: 'Flexione os cotovelos mantendo os polegares para cima durante todo o arco.',
      amplitude: 'Braços estendidos até os halteres na altura dos ombros.',
      handsAndFeet: 'Pegada neutra (martelo) firme; pés na largura do quadril.',
      jointAndSpine: 'Cotovelos colados ao tronco e punhos alinhados aos antebraços.',
      commonErrorAlert: 'Evite girar os punhos ou usar o balanço do quadril.',
    },
    renderPrimary(phase, muscles) {
      return curlStandingSide(phase, muscles, { startDeg: 84, endDeg: -58, implement: 'hammer', elbowFwd: 6 });
    },
    renderSecondary(phase, muscles) {
      return curlFront(phase, muscles, 'hammer', phase.p, phase.p);
    },
  },

  // 22. ROSCA CONCENTRADA
  {
    slug: 'rosca-concentrada-halter',
    primaryPerspective: 'frontal',
    secondaryPerspective: 'lateral',
    muscles: { primary: ['biceps'], secondary: ['braquial_braquiorradial'] },
    cues: {
      direction: 'Com o cotovelo apoiado na parte interna da coxa, flexione levando o halter ao ombro oposto.',
      amplitude: 'Extensão quase total até contração máxima com pausa no topo.',
      handsAndFeet: 'Pegada supinada; pés afastados e firmes, sentado na ponta do banco.',
      jointAndSpine: 'Tronco inclinado à frente, braço de apoio na coxa oposta.',
      commonErrorAlert: 'Evite tirar o cotovelo da coxa ou usar o tronco para levantar.',
    },
    renderPrimary(phase, muscles) {
      const seatY = 226;
      const torsoLen = 58;
      const elR = pt(262, 232);
      const ang = lerp(96, 218, phase.p);
      const hR = polar(elR, 40, ang);
      return standFront(
        {
          seatedY: seatY,
          torsoLen,
          sway: 6,
          stance: 44,
          kneeLOverride: pt(194, 250),
          kneeROverride: pt(286, 250),
          handL: pt(196, 246),
          handR: hR,
          elbowR: elR,
          bg: `<rect x="196" y="${seatY + 6}" width="88" height="12" rx="5" fill="#334155" />
               <rect x="234" y="${seatY + 18}" width="12" height="${FLOOR_Y - seatY - 18}" fill="#64748B" />${shadow(240, 60)}`,
          fg: (j) => drawDumbbellSide(j.hR, 0, 0.8),
          cues: drawMotionArrowVertical(342, 196, 272, !phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
    renderSecondary(phase, muscles) {
      const hip = pt(206, 226);
      const lean = 38;
      const shoulder = fromVertical(hip, 75, lean, 1);
      const elbow = polar(shoulder, 42, 92);
      const hand = polar(elbow, 40, lerp(88, -20, phase.p));
      return seatedSide(
        {
          hip,
          lean,
          ankle: pt(284, ANKLE_Y),
          hand,
          armOverride: { mid: elbow, end: hand },
          bg: seatBench(170, 228, 62),
          fg: (j) => drawPlateSmall(j.hand, 9),
          cues: drawMotionArrowVertical(330, 170, 250, !phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
  },

  // 23. ROSCA NA POLIA BAIXA
  {
    slug: 'rosca-polia-baixa',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'frontal',
    muscles: { primary: ['biceps'], secondary: ['braquial_braquiorradial'] },
    cues: {
      direction: 'De frente para a polia, flexione os cotovelos trazendo a barra até o peito.',
      amplitude: 'Extensão completa até a contração máxima, mantendo tensão contínua do cabo.',
      handsAndFeet: 'Pegada supinada na barra reta; passo curto à frente da polia.',
      jointAndSpine: 'Cotovelos fixos ao lado do corpo e tronco ereto.',
      commonErrorAlert: 'Evite inclinar o corpo para trás ou deixar o peso bater na pilha.',
    },
    renderPrimary(phase, muscles) {
      return curlStandingSide(phase, muscles, { startDeg: 84, endDeg: -60, implement: 'cable' });
    },
    renderSecondary(phase, muscles) {
      return curlFront(phase, muscles, 'cable', phase.p, phase.p, 28);
    },
  },

  // 24. ROSCA SCOTT COM BARRA
  {
    slug: 'rosca-scott-barra',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'frontal',
    muscles: { primary: ['biceps'], secondary: ['braquial_braquiorradial'] },
    cues: {
      direction: 'Com a parte posterior dos braços no apoio, flexione os cotovelos até a barra subir.',
      amplitude: 'Da extensão quase completa (sem travar) até os antebraços verticais.',
      handsAndFeet: 'Pegada supinada na largura dos ombros; axilas encaixadas no topo do apoio.',
      jointAndSpine: 'Tronco estável e ombros baixos; braços imóveis sobre o banco Scott.',
      commonErrorAlert: 'Evite estender bruscamente no final da descida (estresse no tendão do bíceps).',
    },
    renderPrimary(phase, muscles) {
      const hip = pt(208, 224);
      const lean = 16;
      const shoulder = fromVertical(hip, 75, lean, 1);
      const elbow = polar(shoulder, 42, 48);
      const hand = polar(elbow, 40, lerp(60, -96, phase.p));
      return seatedSide(
        {
          hip,
          lean,
          ankle: pt(250, ANKLE_Y),
          hand,
          armOverride: { mid: elbow, end: hand },
          bg: seatBench(180, 226, 52) + drawPreacherPad(pt(shoulder.x + 6, shoulder.y + 14), pt(elbow.x + 6, elbow.y + 10)),
          fg: (j) => drawBarbellSidePlate(j.hand, 16),
          cues: drawMotionArrowVertical(330, 120, 216, !phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
    renderSecondary(phase, muscles) {
      const elL = pt(212, 196);
      const elR = pt(268, 196);
      const proj = 36 * Math.cos((lerp(30, 160, phase.p) * Math.PI) / 180);
      return standFront(
        {
          seatedY: 226,
          torsoLen: 72,
          stance: 24,
          kneeLOverride: pt(220, 252),
          kneeROverride: pt(260, 252),
          handL: pt(214, elL.y + proj),
          handR: pt(266, elR.y + proj),
          elbowL: elL,
          elbowR: elR,
          bg: `<path d="M 196,184 L 284,184 L 290,212 L 190,212 Z" fill="#334155" stroke="#1E293B" stroke-width="1.2" />
               <rect x="234" y="212" width="12" height="${FLOOR_Y - 212}" fill="#64748B" />`,
          fg: (j) => drawBarbellFront(j.hL, j.hR, 15),
          cues: drawMotionArrowVertical(352, 160, 228, !phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
  },

  // 25. ROSCA INCLINADA COM HALTERES
  {
    slug: 'rosca-inclinada-halteres',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'frontal',
    muscles: { primary: ['biceps'], secondary: ['braquial_braquiorradial', 'deltoides'] },
    cues: {
      direction: 'Recostado no banco inclinado, flexione os cotovelos com os braços pendentes atrás do tronco.',
      amplitude: 'Extensão completa (alongamento da cabeça longa) até a contração máxima.',
      handsAndFeet: 'Pegada supinada; banco a ~60°; pés firmes no chão.',
      jointAndSpine: 'Cabeça e costas apoiadas; úmero perpendicular ao solo durante todo o arco.',
      commonErrorAlert: 'Evite levar os cotovelos à frente ao subir, perdendo o alongamento.',
    },
    renderPrimary(phase, muscles) {
      const hip = pt(232, 222);
      const lean = -30;
      const shoulder = fromVertical(hip, 75, lean, 1);
      const elbow = polar(shoulder, 42, 94);
      const hand = polar(elbow, 40, lerp(90, -52, phase.p));
      return seatedSide(
        {
          hip,
          lean,
          ankle: pt(300, ANKLE_Y),
          hand,
          armOverride: { mid: elbow, end: hand },
          bg: `<line x1="${hip.x + 8}" y1="${hip.y + 8}" x2="${shoulder.x - 18}" y2="${shoulder.y - 28}" stroke="#334155" stroke-width="13" stroke-linecap="round" />
               <line x1="${hip.x + 6}" y1="${hip.y + 8}" x2="${hip.x + 64}" y2="${hip.y + 6}" stroke="#334155" stroke-width="13" stroke-linecap="round" />
               <line x1="${hip.x + 20}" y1="${hip.y + 12}" x2="${hip.x + 22}" y2="${FLOOR_Y}" stroke="#64748B" stroke-width="9" />
               <line x1="${shoulder.x - 8}" y1="${shoulder.y - 10}" x2="${shoulder.x - 30}" y2="${FLOOR_Y}" stroke="#64748B" stroke-width="8" />
               ${shadow(230, 70)}`,
          fg: (j) => drawPlateSmall(j.hand, 9),
          cues: drawMotionArrowVertical(140, 150, 240, !phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
    renderSecondary(phase, muscles) {
      const shY = 146;
      const proj = (p: number): number => 40 * Math.cos((lerp(0, 140, p) * Math.PI) / 180);
      const elL = pt(214, shY + 42);
      const elR = pt(266, shY + 42);
      return standFront(
        {
          seatedY: 226,
          torsoLen: 86,
          stance: 30,
          kneeLOverride: pt(212, 248),
          kneeROverride: pt(268, 248),
          handL: pt(210, elL.y + proj(phase.p)),
          handR: pt(270, elR.y + proj(phase.p)),
          elbowL: elL,
          elbowR: elR,
          bg: `<rect x="214" y="110" width="52" height="118" rx="10" fill="#334155" /><rect x="234" y="228" width="12" height="${FLOOR_Y - 228}" fill="#64748B" />`,
          fg: (j) => drawDumbbellSide(j.hL, 0, 0.8) + drawDumbbellSide(j.hR, 0, 0.8),
          cues: drawMotionArrowVertical(350, 160, 230, !phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
  },

  // 26. ROSCA INVERSA COM BARRA
  {
    slug: 'rosca-inversa-barra',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'frontal',
    muscles: { primary: ['braquial_braquiorradial'], secondary: ['biceps'] },
    cues: {
      direction: 'Com pegada pronada, flexione os cotovelos levando a barra até a altura do peito.',
      amplitude: 'Braços estendidos até os antebraços próximos à vertical.',
      handsAndFeet: 'Pegada pronada (dorso das mãos para cima) na largura dos ombros.',
      jointAndSpine: 'Punhos neutros, cotovelos fixos ao lado do tronco.',
      commonErrorAlert: 'Evite flexionar os punhos ou balançar o tronco; use carga moderada.',
    },
    renderPrimary(phase, muscles) {
      return curlStandingSide(phase, muscles, { startDeg: 88, endDeg: -48, implement: 'reverse', elbowFwd: 2 });
    },
    renderSecondary(phase, muscles) {
      return curlFront(phase, muscles, 'reverse', phase.p * 0.92, phase.p * 0.92, 26);
    },
  },
];

