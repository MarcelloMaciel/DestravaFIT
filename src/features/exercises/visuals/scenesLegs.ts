import {
  FLOOR_Y,
  assembleSideAthlete,
  computeMovementPhase,
  drawAlignmentAxis,
  drawBarbellFront,
  drawBarbellSidePlate,
  drawCableTower,
  drawDumbbellSide,
  drawExerciseMat,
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
  SHIN,
  THIGH,
  drawCable,
  drawPlateSmall,
  drawSeatSide,
  drawWeightStack,
  fromVertical,
  ikDir,
  lyingSide,
  overheadFigure,
  polar,
  seatedSide,
  shadow,
  sideTorso,
  standFront,
  standSide,
} from './sceneKit.ts';
import type { ExerciseSceneDefinition } from './types.ts';

function drawStepBlock(x = 186, w = 68, h = 24): string {
  return `<rect x="${x}" y="${FLOOR_Y - h}" width="${w}" height="${h}" rx="4" fill="#334155" stroke="#1E293B" stroke-width="1.2" />
          <line x1="${x + 6}" y1="${FLOOR_Y - h + 4}" x2="${x + w - 6}" y2="${FLOOR_Y - h + 4}" stroke="#64748B" stroke-width="1.2" opacity="0.6" />`;
}

function squatFront(
  phase: MovementPhaseState,
  muscles: MuscleHighlightMap,
  mode: 'bodyweight' | 'barbell' | 'goblet' | 'sumo' | 'hack',
): string {
  const p = phase.p;
  const drop = lerp(0, mode === 'sumo' ? 44 : 48, p);
  const stance = mode === 'sumo' ? 46 : 26;
  const pelvisY = 192 + drop;
  const clavY = pelvisY - 80;
  const shY = clavY + 6;

  let handL: Point;
  let handR: Point;
  let elbowL: Point | undefined;
  let elbowR: Point | undefined;
  let elbowOut = 1;

  if (mode === 'bodyweight') {
    handL = pt(214, shY + lerp(76, 10, p));
    handR = pt(266, shY + lerp(76, 10, p));
    elbowL = pt(214, shY + lerp(40, 12, p));
    elbowR = pt(266, shY + lerp(40, 12, p));
  } else if (mode === 'barbell') {
    handL = pt(178, shY - 2);
    handR = pt(302, shY - 2);
    elbowOut = 1;
  } else if (mode === 'goblet') {
    handL = pt(232, shY + 26);
    handR = pt(248, shY + 26);
    elbowL = pt(214, shY + 42);
    elbowR = pt(266, shY + 42);
  } else if (mode === 'sumo') {
    handL = pt(232, shY + 76);
    handR = pt(248, shY + 76);
    elbowL = pt(222, shY + 40);
    elbowR = pt(258, shY + 40);
  } else {
    // hack
    handL = pt(204, shY + 12);
    handR = pt(276, shY + 12);
    elbowL = pt(198, shY + 34);
    elbowR = pt(282, shY + 34);
  }

  return standFront(
    {
      drop,
      stance,
      kneeOut: mode === 'sumo' ? 1.25 : 0.75,
      handL,
      handR,
      elbowL,
      elbowR,
      elbowOut,
      bg:
        mode === 'hack'
          ? `<rect x="184" y="40" width="8" height="${FLOOR_Y - 40}" rx="2" fill="#94A3B8" />
             <rect x="288" y="40" width="8" height="${FLOOR_Y - 40}" rx="2" fill="#94A3B8" />
             <rect x="206" y="${shY - 12}" width="68" height="84" rx="8" fill="#334155" opacity="0.85" />
             ${shadow(240, 62)}`
          : shadow(240, mode === 'sumo' ? 62 : 48),
      fg: (j) => {
        if (mode === 'barbell') return drawBarbellFront(j.hL, j.hR, 17);
        if (mode === 'goblet') return drawDumbbellSide(pt(240, j.hL.y), 90, 0.9);
        if (mode === 'sumo') return drawDumbbellSide(pt(240, j.hL.y + 8), 90, 1.0);
        if (mode === 'hack') {
          return `<rect x="204" y="${shY - 12}" width="18" height="24" rx="5" fill="#1E293B" />
                  <rect x="258" y="${shY - 12}" width="18" height="24" rx="5" fill="#1E293B" />`;
        }
        return '';
      },
      cues: drawMotionArrowVertical(360, 114, 168, phase.isConcentric),
    },
    muscles,
    p,
  );
}

function stiffSide(
  phase: MovementPhaseState,
  muscles: MuscleHighlightMap,
  implement: 'dumbbell' | 'barbell',
): string {
  const p = phase.p;
  const lean = lerp(6, 76, p);
  const hipBack = lerp(2, 26, p);
  const hipDrop = lerp(0, 10, p);
  const { hip, shoulder } = sideTorso({ ankleX: 224, hipBack, hipDrop, lean });
  const hand = pt(lerp(shoulder.x + 8, shoulder.x + 4, p), shoulder.y + 80);
  const elbow = pt(lerp(shoulder.x + 4, shoulder.x + 2, p), shoulder.y + 41);

  return standSide(
    {
      ankleX: 224,
      hipBack,
      hipDrop,
      lean,
      hand,
      armOverride: { mid: elbow, end: hand },
      bg: shadow(220, 56),
      fg: (j) =>
        implement === 'barbell'
          ? drawBarbellSidePlate(j.hand, 19)
          : drawDumbbellSide(j.hand, 90, 0.9),
      cues:
        drawAlignmentAxis(hip, shoulder, '#10B981') +
        drawMotionArrowVertical(330, 184, 260, phase.isConcentric),
    },
    muscles,
    p,
  );
}

function stiffFront(
  phase: MovementPhaseState,
  muscles: MuscleHighlightMap,
  implement: 'dumbbell' | 'barbell',
): string {
  const p = phase.p;
  const torsoLen = lerp(80, 34, p);
  const drop = lerp(0, 10, p);
  const shY = 192 + drop - torsoLen + 6;
  const grip = implement === 'barbell' ? 28 : 22;
  return standFront(
    {
      drop,
      stance: 18,
      torsoLen,
      handL: pt(240 - grip, shY + 80),
      handR: pt(240 + grip, shY + 80),
      elbowL: pt(240 - grip - 2, shY + 41),
      elbowR: pt(240 + grip + 2, shY + 41),
      bg: shadow(240, 46),
      fg: (j) =>
        implement === 'barbell'
          ? drawBarbellFront(j.hL, j.hR, 16)
          : drawDumbbellSide(j.hL, 0, 0.85) + drawDumbbellSide(j.hR, 0, 0.85),
      cues: drawMotionArrowVertical(352, 186, 252, phase.isConcentric),
    },
    muscles,
    p,
  );
}

export const LEGS_SCENES: ExerciseSceneDefinition[] = [
  // 1. AGACHAMENTO LIVRE (PESO CORPORAL)
  {
    slug: 'agachamento-livre',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'frontal',
    muscles: { primary: ['quadriceps', 'gluteos'], secondary: ['isquiotibiais', 'reto_abdominal', 'eretor_espinha'] },
    cues: {
      direction: 'Flexione quadris e joelhos simultaneamente descendo o quadril para trás e suba firme.',
      amplitude: 'Coxas paralelas ao solo (ou pouco abaixo) mantendo os calcanhares plantados.',
      handsAndFeet: 'Pés na largura dos ombros com pontas ~15° para fora; braços à frente para equilíbrio.',
      jointAndSpine: 'Coluna neutra, peito aberto e joelhos alinhados sobre a ponta dos pés.',
      commonErrorAlert: 'Evite tirar os calcanhares do chão ou deixar os joelhos fecharem para dentro (valgo).',
    },
    renderPrimary(phase, muscles) {
      const p = phase.p;
      const hipBack = lerp(2, 34, p);
      const hipDrop = lerp(0, 50, p);
      const lean = lerp(2, 24, p);
      const { shoulder } = sideTorso({ ankleX: 224, hipBack, hipDrop, lean });
      const armAng = lerp(82, -6, p);
      const elbow = polar(shoulder, 42, armAng);
      const hand = polar(elbow, 40, armAng - 6);
      return standSide(
        {
          ankleX: 224,
          hipBack,
          hipDrop,
          lean,
          hand,
          armOverride: { mid: elbow, end: hand },
          bg: shadow(224, 48),
          cues:
            drawAlignmentAxis(pt(224, 96), pt(224, ANKLE_Y), '#10B981') +
            drawMotionArrowVertical(126, 176, 244, phase.isConcentric),
        },
        muscles,
        p,
      );
    },
    renderSecondary(phase, muscles) {
      return squatFront(phase, muscles, 'bodyweight');
    },
  },

  // 2. AGACHAMENTO COM BARRA LIVRE
  {
    slug: 'agachamento-barra-livre',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'frontal',
    muscles: { primary: ['quadriceps', 'gluteos'], secondary: ['isquiotibiais', 'eretor_espinha', 'reto_abdominal'] },
    cues: {
      direction: 'Com a barra apoiada no trapézio, agache controladamente e suba mantendo a barra sobre o meio do pé.',
      amplitude: 'Desça até o quadril alinhar com os joelhos e estenda sem travar bruscamente.',
      handsAndFeet: 'Pegada firme na barra puxando cotovelos para baixo; pés estáveis no chão.',
      jointAndSpine: 'Trajetória vertical da barra sobre o centro dos pés; tronco rígido e coluna neutra.',
      commonErrorAlert: 'Evite arredondar a lombar no fundo do movimento ou inclinar excessivamente à frente.',
    },
    renderPrimary(phase, muscles) {
      const p = phase.p;
      const hipBack = lerp(2, 34, p);
      const hipDrop = lerp(0, 48, p);
      const lean = lerp(4, 28, p);
      const { shoulder } = sideTorso({ ankleX: 224, hipBack, hipDrop, lean });
      const barPos = pt(shoulder.x - 6, shoulder.y - 6);
      return standSide(
        {
          ankleX: 224,
          hipBack,
          hipDrop,
          lean,
          hand: barPos,
          elbowDir: { x: -1, y: 1 },
          bg: `<rect x="136" y="70" width="8" height="${FLOOR_Y - 70}" rx="2" fill="#94A3B8" stroke="#64748B" stroke-width="1" />
               <path d="M 144,116 L 158,116 L 158,108" fill="none" stroke="#1E293B" stroke-width="3" stroke-linecap="round" />
               ${shadow(224, 52)}`,
          fg: () => drawBarbellSidePlate(barPos, 20),
          cues:
            drawAlignmentAxis(pt(barPos.x, 76), pt(barPos.x, ANKLE_Y), '#10B981') +
            drawMotionArrowVertical(336, 108, 176, phase.isConcentric),
        },
        muscles,
        p,
      );
    },
    renderSecondary(phase, muscles) {
      return squatFront(phase, muscles, 'barbell');
    },
  },

  // 3. AGACHAMENTO GOBLET COM HALTER
  {
    slug: 'agachamento-goblet-halter',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'frontal',
    muscles: { primary: ['quadriceps', 'gluteos'], secondary: ['reto_abdominal', 'isquiotibiais', 'deltoides'] },
    cues: {
      direction: 'Segure o halter junto ao peito e agache mantendo o tronco mais vertical.',
      amplitude: 'Cotovelos aproximam-se da parte interna dos joelhos no fundo do agachamento.',
      handsAndFeet: 'Mãos sob a cabeça superior do halter; pés ligeiramente mais largos que os ombros.',
      jointAndSpine: 'Tronco ereto facilitado pelo contrapeso frontal; core ativado.',
      commonErrorAlert: 'Evite afastar o halter do peito (sobrecarrega a lombar).',
    },
    renderPrimary(phase, muscles) {
      const p = phase.p;
      const hipBack = lerp(2, 32, p);
      const hipDrop = lerp(0, 50, p);
      const lean = lerp(2, 16, p);
      const { shoulder } = sideTorso({ ankleX: 224, hipBack, hipDrop, lean });
      const hand = pt(shoulder.x + 24, shoulder.y + 18);
      return standSide(
        {
          ankleX: 224,
          hipBack,
          hipDrop,
          lean,
          hand,
          elbowDir: { x: 0, y: 1 },
          bg: shadow(224, 48),
          fg: (j) => drawDumbbellSide(pt(j.hand.x + 4, j.hand.y), 90, 0.9),
          cues: drawMotionArrowVertical(126, 172, 240, phase.isConcentric),
        },
        muscles,
        p,
      );
    },
    renderSecondary(phase, muscles) {
      return squatFront(phase, muscles, 'goblet');
    },
  },

  // 4. AGACHAMENTO HACK NA MÁQUINA
  {
    slug: 'agachamento-hack-maquina',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'frontal',
    muscles: { primary: ['quadriceps'], secondary: ['gluteos', 'isquiotibiais', 'panturrilhas'] },
    cues: {
      direction: 'Com costas e ombros apoiados no carrinho inclinado, agache profundo e empurre.',
      amplitude: 'Flexão completa dos joelhos até ~110° e extensão firme sem hiperestender.',
      handsAndFeet: 'Pés firmes na plataforma inclinada; mãos segurando as travas laterais.',
      jointAndSpine: 'Lombar e escápulas sempre coladas ao encosto durante toda a descida.',
      commonErrorAlert: 'Evite desencostar a lombar no fundo ou travar os joelhos no topo.',
    },
    renderPrimary(phase, muscles) {
      const p = phase.p;
      // Trilho inclinado ~58° (sobe para a esquerda)
      const slide = lerp(0, 54, p);
      const ux = 0.52;
      const uy = 0.85;
      const hip = pt(194 + ux * slide, 186 + uy * slide);
      const shoulder = pt(hip.x - ux * 74, hip.y - uy * 74);
      const ankle = pt(278, 272);
      const knee = ikDir(hip, ankle, THIGH, SHIN, { x: 1, y: -0.5 }).mid;
      const hand = pt(shoulder.x + 14, shoulder.y + 18);
      const arm = ikDir(shoulder, hand, 42, 40, { x: -0.3, y: 1 });
      const head = pt(shoulder.x - ux * 28 + 6, shoulder.y - uy * 28 - 4);
      const sledBg = `
        <line x1="112" y1="68" x2="262" y2="${FLOOR_Y}" stroke="#94A3B8" stroke-width="9" stroke-linecap="round" />
        <line x1="258" y1="296" x2="314" y2="254" stroke="#475569" stroke-width="11" stroke-linecap="round" />
        <line x1="296" y1="268" x2="300" y2="${FLOOR_Y}" stroke="#64748B" stroke-width="8" />
        <line x1="${hip.x - 10}" y1="${hip.y + 8}" x2="${shoulder.x - 12}" y2="${shoulder.y + 4}" stroke="#334155" stroke-width="14" stroke-linecap="round" />
        ${drawBarbellSidePlate(pt(hip.x - 24, hip.y + 16), 16)}
      `;
      return assembleSideAthlete(
        {
          hip,
          shoulder,
          head,
          facing: 1,
          chestDir: { x: 0.85, y: -0.52 },
          legNear: { mid: knee, end: ankle, footAngleDeg: -36 },
          armNear: { mid: arm.mid, end: arm.end },
          bgEquipment: sledBg,
          fgEquipment: `<rect x="${shoulder.x - 6}" y="${shoulder.y - 12}" width="18" height="14" rx="5" fill="#1E293B" />`,
          cuesSvg: drawMotionArrowVertical(354, 120, 198, phase.isConcentric),
        },
        muscles,
        p,
      );
    },
    renderSecondary(phase, muscles) {
      return squatFront(phase, muscles, 'hack');
    },
  },

  // 5. AGACHAMENTO SUMÔ COM HALTER
  {
    slug: 'agachamento-sumo-halter',
    primaryPerspective: 'frontal',
    secondaryPerspective: 'lateral',
    muscles: { primary: ['adutores_abdutores', 'gluteos', 'quadriceps'], secondary: ['isquiotibiais', 'eretor_espinha'] },
    cues: {
      direction: 'Com base bem afastada e pontas dos pés abertas, agache levando o halter em direção ao solo.',
      amplitude: 'Coxas paralelas ao chão sem inclinar demais o tronco à frente.',
      handsAndFeet: 'Pés ~1,5–2x a largura dos ombros, pontas a ~40°; braços estendidos no centro.',
      jointAndSpine: 'Joelhos acompanham o alinhamento dos dedos dos pés; tronco quase vertical.',
      commonErrorAlert: 'Evite deixar os joelhos caírem para dentro ou flexionar os braços para puxar o peso.',
    },
    renderPrimary(phase, muscles) {
      return squatFront(phase, muscles, 'sumo');
    },
    renderSecondary(phase, muscles) {
      const p = phase.p;
      const hipBack = lerp(2, 26, p);
      const hipDrop = lerp(0, 44, p);
      const lean = lerp(2, 16, p);
      const { shoulder } = sideTorso({ ankleX: 224, hipBack, hipDrop, lean });
      const hand = pt(shoulder.x + 6, shoulder.y + 78);
      return standSide(
        {
          ankleX: 224,
          hipBack,
          hipDrop,
          lean,
          hand,
          armOverride: { mid: pt(shoulder.x + 4, shoulder.y + 40), end: hand },
          bg: shadow(224, 50),
          fg: (j) => drawDumbbellSide(pt(j.hand.x, j.hand.y + 6), 90, 0.95),
          cues: drawMotionArrowVertical(126, 178, 240, phase.isConcentric),
        },
        muscles,
        p,
      );
    },
  },

  // 6. LEG PRESS 45°
  {
    slug: 'leg-press-45',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'frontal',
    muscles: { primary: ['quadriceps', 'gluteos'], secondary: ['isquiotibiais', 'panturrilhas'] },
    cues: {
      direction: 'Desça a plataforma trazendo os joelhos em direção ao peito e empurre com força pelos calcanhares.',
      amplitude: 'Flexão controlada até ~90–100° sem tirar o glúteo do banco até quase extensão.',
      handsAndFeet: 'Pés na largura dos ombros no centro da plataforma; mãos nas alças laterais.',
      jointAndSpine: 'Glúteos e lombar totalmente apoiados durante todo o curso.',
      commonErrorAlert: 'Evite travar (hiperestender) os joelhos no topo ou levantar o quadril do assento.',
    },
    renderPrimary(phase, muscles) {
      // p=0: pernas flexionadas (embaixo) -> p=1: empurrada completa (concêntrica)
      const p = phase.p;
      const hip = pt(190, 232);
      const shoulder = pt(132, 186);
      const head = pt(106, 164);
      const foot = pt(lerp(244, 286, p), lerp(186, 148, p));
      const knee = ikDir(hip, foot, THIGH, SHIN, { x: -0.6, y: -1 }).mid;
      const hand = pt(186, 224);
      const arm = ikDir(shoulder, hand, 42, 40, { x: -0.5, y: 1 });
      const sled = `
        <line x1="208" y1="268" x2="364" y2="112" stroke="#94A3B8" stroke-width="8" stroke-linecap="round" />
        <line x1="112" y1="186" x2="188" y2="246" stroke="#334155" stroke-width="14" stroke-linecap="round" />
        <line x1="186" y1="246" x2="226" y2="236" stroke="#334155" stroke-width="12" stroke-linecap="round" />
        <line x1="146" y1="216" x2="146" y2="${FLOOR_Y}" stroke="#64748B" stroke-width="10" />
        <line x1="220" y1="256" x2="220" y2="${FLOOR_Y}" stroke="#64748B" stroke-width="10" />
        <line x1="340" y1="138" x2="340" y2="${FLOOR_Y}" stroke="#64748B" stroke-width="10" />
        ${shadow(240, 120)}
      `;
      const platePlatform = `
        <line x1="${foot.x - 4}" y1="${foot.y + 18}" x2="${foot.x + 26}" y2="${foot.y - 16}" stroke="#1E293B" stroke-width="10" stroke-linecap="round" />
        ${drawBarbellSidePlate(pt(foot.x + 30, foot.y - 12), 18)}
      `;
      return assembleSideAthlete(
        {
          hip,
          shoulder,
          head,
          facing: 1,
          chestDir: { x: 0.62, y: -0.78 },
          legNear: { mid: knee, end: foot, footAngleDeg: -45 },
          armNear: { mid: arm.mid, end: arm.end },
          bgEquipment: sled,
          fgEquipment: platePlatform,
          cuesSvg: drawMotionArrowHorizontal(246, 304, 108, phase.isConcentric),
        },
        muscles,
        p,
      );
    },
    renderSecondary(phase, muscles) {
      const p = phase.p;
      const footY = lerp(180, 114, p);
      return standFront(
        {
          seatedY: 230,
          torsoLen: 56,
          ankleL: pt(214, footY),
          ankleR: pt(266, footY),
          kneeLOverride: pt(204, lerp(206, 174, p)),
          kneeROverride: pt(276, lerp(206, 174, p)),
          handL: pt(196, 224),
          handR: pt(284, 224),
          bg: `<rect x="196" y="156" width="88" height="90" rx="10" fill="#334155" />
               <rect x="234" y="246" width="12" height="${FLOOR_Y - 246}" fill="#64748B" />`,
          fg: () => `<rect x="186" y="${footY - 20}" width="108" height="16" rx="4" fill="#1E293B" />`,
          cues: drawMotionArrowVertical(352, 110, 182, !phase.isConcentric),
        },
        muscles,
        p,
      );
    },
  },

  // 7. AFUNDO COM HALTERES
  {
    slug: 'afundo-halteres',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'frontal',
    muscles: { primary: ['quadriceps', 'gluteos'], secondary: ['isquiotibiais', 'panturrilhas', 'reto_abdominal'] },
    cues: {
      direction: 'Desça verticalmente flexionando ambos os joelhos a ~90° e empurre com a perna da frente.',
      amplitude: 'Joelho de trás quase toca o solo e retorno até quase extensão completa.',
      handsAndFeet: 'Passo firme à frente; pé de trás na ponta; halteres ao lado do corpo.',
      jointAndSpine: 'Tronco ereto e quadril estável sem inclinar lateralmente.',
      commonErrorAlert: 'Evite bater o joelho no chão ou deixar o joelho da frente cair para dentro.',
    },
    renderPrimary(phase, muscles) {
      const p = phase.p;
      const hipDrop = lerp(0, 42, p);
      const { shoulder } = sideTorso({ ankleX: 234, hipBack: 10, hipDrop, lean: 6 });
      const hand = pt(shoulder.x + 2, shoulder.y + 80);
      return standSide(
        {
          ankleX: 234,
          nearAnkle: pt(268, ANKLE_Y),
          farAnkle: pt(170, ANKLE_Y - 6),
          hipBack: 10,
          hipDrop,
          lean: 6,
          hand,
          armOverride: { mid: pt(shoulder.x + 1, shoulder.y + 41), end: hand },
          bg: shadow(224, 72),
          fg: (j) => drawDumbbellSide(j.hand, 90, 0.85),
          cues: drawMotionArrowVertical(114, 174, 232, phase.isConcentric),
        },
        muscles,
        p,
      );
    },
    renderSecondary(phase, muscles) {
      const p = phase.p;
      const drop = lerp(0, 40, p);
      const shY = 192 + drop - 74;
      return standFront(
        {
          drop,
          stance: 20,
          ankleL: pt(218, ANKLE_Y),
          ankleR: pt(262, ANKLE_Y - 8),
          handL: pt(208, shY + 80),
          handR: pt(272, shY + 80),
          bg: shadow(240, 48),
          fg: (j) => drawDumbbellSide(j.hL, 90, 0.8) + drawDumbbellSide(j.hR, 90, 0.8),
          cues: drawMotionArrowVertical(352, 120, 174, phase.isConcentric),
        },
        muscles,
        p,
      );
    },
  },

  // 8. AGACHAMENTO BÚLGARO COM HALTERES
  {
    slug: 'agachamento-bulgaro-halteres',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'frontal',
    muscles: { primary: ['quadriceps', 'gluteos'], secondary: ['isquiotibiais', 'adutores_abdutores', 'reto_abdominal'] },
    cues: {
      direction: 'Com o peito do pé traseiro apoiado no banco, desça o quadril na vertical e empurre pela perna da frente.',
      amplitude: 'Coxa da frente paralela ao solo até extensão controlada.',
      handsAndFeet: 'Pé da frente bem plantado à distância de um passo largo do banco; halteres nas mãos.',
      jointAndSpine: 'Leve inclinação natural do tronco (~10°), quadril nivelado.',
      commonErrorAlert: 'Evite empurrar excessivamente com a perna de trás ou perder o equilíbrio lateral.',
    },
    renderPrimary(phase, muscles) {
      const p = phase.p;
      const hipDrop = lerp(0, 44, p);
      const { shoulder } = sideTorso({ ankleX: 256, hipBack: 12, hipDrop, lean: 12 });
      const hand = pt(shoulder.x + 2, shoulder.y + 80);
      return standSide(
        {
          ankleX: 256,
          nearAnkle: pt(286, ANKLE_Y),
          farAnkle: pt(172, 224),
          hipBack: 12,
          hipDrop,
          lean: 12,
          hand,
          armOverride: { mid: pt(shoulder.x + 1, shoulder.y + 41), end: hand },
          bg: drawFlatBench(94, 226, 86, false) + shadow(250, 56),
          fg: (j) => drawDumbbellSide(j.hand, 90, 0.85),
          cues: drawMotionArrowVertical(352, 168, 232, phase.isConcentric),
        },
        muscles,
        p,
      );
    },
    renderSecondary(phase, muscles) {
      const p = phase.p;
      const drop = lerp(0, 40, p);
      const shY = 192 + drop - 74;
      return standFront(
        {
          drop,
          stance: 22,
          ankleL: pt(218, ANKLE_Y),
          ankleR: pt(264, 236),
          handL: pt(208, shY + 80),
          handR: pt(272, shY + 80),
          bg: `<rect x="242" y="232" width="54" height="12" rx="4" fill="#334155" /><rect x="264" y="244" width="10" height="${FLOOR_Y - 244}" fill="#64748B" />${shadow(240, 56)}`,
          fg: (j) => drawDumbbellSide(j.hL, 90, 0.8) + drawDumbbellSide(j.hR, 90, 0.8),
          cues: drawMotionArrowVertical(352, 120, 174, phase.isConcentric),
        },
        muscles,
        p,
      );
    },
  },

  // 9. PASSADA CAMINHANDO COM HALTERES
  {
    slug: 'passada-caminhando-halteres',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'frontal',
    muscles: { primary: ['quadriceps', 'gluteos'], secondary: ['isquiotibiais', 'panturrilhas', 'reto_abdominal'] },
    cues: {
      direction: 'Dê um passo largo à frente, desça o joelho traseiro com controle e avance trocando a perna.',
      amplitude: 'Ambos os joelhos atingem ~90° na fase baixa antes da propulsão à frente.',
      handsAndFeet: 'Passo alinhado na largura do quadril (como trilhos, não em linha única).',
      jointAndSpine: 'Tronco ereto, olhar à frente e core contraído contra balanços.',
      commonErrorAlert: 'Evite passos curtos demais (sobrecarrega joelho) ou cruzar um pé na frente do outro.',
    },
    renderPrimary(phase, muscles) {
      const p = phase.p;
      const stride = lerp(10, 54, p);
      const hipDrop = lerp(0, 40, p);
      const { shoulder } = sideTorso({ ankleX: 240, hipBack: 6, hipDrop, lean: 8 });
      const hand = pt(shoulder.x + 2, shoulder.y + 80);
      return standSide(
        {
          ankleX: 240,
          nearAnkle: pt(240 + stride, ANKLE_Y),
          farAnkle: pt(232 - stride, ANKLE_Y - lerp(0, 8, p)),
          hipBack: 6,
          hipDrop,
          lean: 8,
          hand,
          armOverride: { mid: pt(shoulder.x + 1, shoulder.y + 41), end: hand },
          bg: shadow(238, 76),
          fg: (j) => drawDumbbellSide(j.hand, 90, 0.85),
          cues:
            drawMotionArrowHorizontal(188, 294, 70, true) +
            drawMotionArrowVertical(114, 174, 232, phase.isConcentric),
        },
        muscles,
        p,
      );
    },
    renderSecondary(phase, muscles) {
      const p = phase.p;
      const drop = lerp(0, 38, p);
      const shY = 192 + drop - 74;
      const alt = computeMovementPhase(phase.t + 0.5).p;
      return standFront(
        {
          drop,
          stance: 22,
          ankleL: pt(218, ANKLE_Y - alt * 6),
          ankleR: pt(262, ANKLE_Y - p * 6),
          handL: pt(208, shY + 80),
          handR: pt(272, shY + 80),
          bg: shadow(240, 50),
          fg: (j) => drawDumbbellSide(j.hL, 90, 0.8) + drawDumbbellSide(j.hR, 90, 0.8),
          cues: drawMotionArrowVertical(352, 120, 174, phase.isConcentric),
        },
        muscles,
        p,
      );
    },
  },

  // 10. CADEIRA EXTENSORA
  {
    slug: 'cadeira-extensora',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'frontal',
    muscles: { primary: ['quadriceps'], secondary: [] },
    cues: {
      direction: 'Estenda os joelhos elevando o rolo de apoio até a horizontal e desça devagar.',
      amplitude: 'De 90° de flexão até extensão completa com pausa de 1 s no topo.',
      handsAndFeet: 'Rolo ajustado logo acima dos tornozelos; mãos firmes nas alças laterais.',
      jointAndSpine: 'Quadril e costas totalmente encostados; eixo do joelho alinhado ao pivô da máquina.',
      commonErrorAlert: 'Evite dar trancos no início ou soltar a carga na volta.',
    },
    renderPrimary(phase, muscles) {
      const p = phase.p;
      const hip = pt(196, 214);
      const knee = pt(248, 214);
      const shinDeg = lerp(92, 4, p);
      const ankle = polar(knee, SHIN, shinDeg);
      const pad = polar(knee, SHIN - 4, shinDeg);
      return seatedSide(
        {
          hip,
          lean: -8,
          ankle,
          kneeDir: { x: 0.4, y: -1 },
          footAngle: shinDeg - 90,
          hand: pt(208, 218),
          elbowDir: { x: -1, y: 0.4 },
          bg: `${drawSeatSide(172, 218, 76, 'vertical', 1)}
               ${drawWeightStack(116, p, 28)}`,
          fg: () => `<line x1="${knee.x}" y1="${knee.y + 8}" x2="${pad.x}" y2="${pad.y}" stroke="#64748B" stroke-width="5" stroke-linecap="round" />
                     <circle cx="${knee.x}" cy="${knee.y + 8}" r="5" fill="#1E293B" />
                     <circle cx="${pad.x}" cy="${pad.y}" r="8" fill="#1E293B" stroke="#475569" stroke-width="1.5" />`,
          cues: drawMotionArrowVertical(330, 206, 270, !phase.isConcentric),
        },
        muscles,
        p,
      );
    },
    renderSecondary(phase, muscles) {
      const p = phase.p;
      const footY = lerp(290, 224, p);
      return standFront(
        {
          seatedY: 214,
          stance: 20,
          ankleL: pt(220, footY),
          ankleR: pt(260, footY),
          kneeLOverride: pt(220, 226),
          kneeROverride: pt(260, 226),
          handL: pt(196, 216),
          handR: pt(284, 216),
          bg: `<rect x="208" y="114" width="64" height="106" rx="10" fill="#334155" /><rect x="234" y="220" width="12" height="${FLOOR_Y - 220}" fill="#64748B" />`,
          fg: () => `<rect x="204" y="${footY - 6}" width="72" height="12" rx="6" fill="#1E293B" />`,
          cues: drawMotionArrowVertical(350, 222, 290, !phase.isConcentric),
        },
        muscles,
        p,
      );
    },
  },

  // 11. MESA FLEXORA
  {
    slug: 'mesa-flexora',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'posterior',
    muscles: { primary: ['isquiotibiais'], secondary: ['panturrilhas', 'gluteos'] },
    cues: {
      direction: 'Deitado de bruços, flexione os joelhos levando os calcanhares em direção aos glúteos.',
      amplitude: 'Extensão quase completa até ~110–120° de flexão dos joelhos.',
      handsAndFeet: 'Rolo atrás dos tornozelos; mãos firmes nas manoplas sob o banco.',
      jointAndSpine: 'Quadril pressionado contra o banco durante toda a contração.',
      commonErrorAlert: 'Evite levantar o quadril do banco ao puxar a carga.',
    },
    renderPrimary(phase, muscles) {
      const p = phase.p;
      const hip = pt(224, 210);
      const shoulder = pt(150, 206);
      const knee = pt(276, 212);
      const shinDeg = lerp(-4, -108, p);
      const ankle = polar(knee, SHIN, shinDeg);
      const pad = polar(knee, SHIN - 5, shinDeg);
      return lyingSide(
        {
          hip,
          shoulder,
          supine: false,
          ankle,
          kneeDir: { x: 0, y: 1 },
          footAngle: shinDeg,
          hand: pt(132, 224),
          elbowDir: { x: -1, y: 1 },
          bg: `${drawFlatBench(114, 216, 178, false)}
               ${drawWeightStack(358, p, 26)}`,
          fg: () => `<line x1="${knee.x}" y1="${knee.y + 8}" x2="${pad.x}" y2="${pad.y}" stroke="#64748B" stroke-width="5" stroke-linecap="round" />
                     <circle cx="${knee.x}" cy="${knee.y + 8}" r="5" fill="#1E293B" />
                     <circle cx="${pad.x}" cy="${pad.y}" r="8" fill="#1E293B" stroke="#475569" stroke-width="1.5" />`,
          cues: drawMotionArrowVertical(336, 152, 216, !phase.isConcentric),
        },
        muscles,
        p,
      );
    },
    renderSecondary(phase, muscles) {
      const p = phase.p;
      const shinK = lerp(1, 0.15, p);
      return overheadFigure(
        {
          isBack: true,
          pelvisY: 184,
          thighK: [0.95, 0.95],
          shinK: [shinK, shinK],
          handL: pt(200, 96),
          handR: pt(280, 96),
          elbowL: pt(196, 114),
          elbowR: pt(284, 114),
          fg: `<rect x="206" y="${Math.round(188 + THIGH * 0.95 + SHIN * shinK - 6)}" width="68" height="12" rx="6" fill="#1E293B" />`,
          cues: drawMotionArrowVertical(346, 220, 290, !phase.isConcentric),
        },
        muscles,
        p,
      );
    },
  },

  // 12. CADEIRA FLEXORA
  {
    slug: 'cadeira-flexora',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'frontal',
    muscles: { primary: ['isquiotibiais'], secondary: ['panturrilhas'] },
    cues: {
      direction: 'Sentado com coxas fixas sob o apoio, flexione os joelhos puxando o rolo para baixo.',
      amplitude: 'De pernas estendidas à frente até ~100° de flexão sob o banco.',
      handsAndFeet: 'Apoio superior firme sobre as coxas; rolo inferior atrás dos calcanhares.',
      jointAndSpine: 'Costas totalmente coladas no encosto e quadril imóvel.',
      commonErrorAlert: 'Evite deixar o rolo solto nas coxas ou arquear a lombar na puxada.',
    },
    renderPrimary(phase, muscles) {
      const p = phase.p;
      const hip = pt(196, 208);
      const knee = pt(248, 208);
      const shinDeg = lerp(6, 102, p);
      const ankle = polar(knee, SHIN, shinDeg);
      const pad = polar(knee, SHIN - 5, shinDeg);
      return seatedSide(
        {
          hip,
          lean: -6,
          ankle,
          kneeDir: { x: 0.4, y: -1 },
          footAngle: shinDeg - 90,
          hand: pt(238, 198),
          elbowDir: { x: -0.4, y: 1 },
          bg: `${drawSeatSide(172, 212, 74, 'vertical', 1)}
               ${drawWeightStack(340, p, 28)}`,
          fg: () => `<rect x="220" y="192" width="32" height="11" rx="5" fill="#1E293B" />
                     <line x1="${knee.x}" y1="${knee.y + 8}" x2="${pad.x}" y2="${pad.y}" stroke="#64748B" stroke-width="5" stroke-linecap="round" />
                     <circle cx="${knee.x}" cy="${knee.y + 8}" r="5" fill="#1E293B" />
                     <circle cx="${pad.x}" cy="${pad.y}" r="8" fill="#1E293B" stroke="#475569" stroke-width="1.5" />`,
          cues: drawMotionArrowVertical(316, 206, 272, phase.isConcentric),
        },
        muscles,
        p,
      );
    },
    renderSecondary(phase, muscles) {
      const p = phase.p;
      const footY = lerp(224, 290, p);
      return standFront(
        {
          seatedY: 214,
          stance: 20,
          ankleL: pt(220, footY),
          ankleR: pt(260, footY),
          kneeLOverride: pt(220, 224),
          kneeROverride: pt(260, 224),
          handL: pt(210, 204),
          handR: pt(270, 204),
          bg: `<rect x="208" y="114" width="64" height="106" rx="10" fill="#334155" /><rect x="234" y="220" width="12" height="${FLOOR_Y - 220}" fill="#64748B" />`,
          fg: () => `<rect x="204" y="206" width="72" height="10" rx="5" fill="#334155" />
                     <rect x="204" y="${footY - 6}" width="72" height="12" rx="6" fill="#1E293B" />`,
          cues: drawMotionArrowVertical(350, 222, 290, phase.isConcentric),
        },
        muscles,
        p,
      );
    },
  },

  // 13. FLEXORA EM PÉ UNILATERAL NA MÁQUINA
  {
    slug: 'flexora-em-pe-maquina',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'posterior',
    muscles: { primary: ['isquiotibiais'], secondary: ['panturrilhas', 'gluteos'] },
    cues: {
      direction: 'Em pé apoiado na máquina, flexione um joelho por vez elevando o rolo atrás do tornozelo.',
      amplitude: 'Perna estendida até ~105° de flexão do joelho com controle na descida.',
      handsAndFeet: 'Coxa encostada no apoio frontal; pé de base firme no chão.',
      jointAndSpine: 'Quadril encaixado e coluna neutra sem projetar a lombar.',
      commonErrorAlert: 'Evite afastar a coxa do apoio ou balançar o tronco.',
    },
    renderPrimary(phase, muscles) {
      const p = phase.p;
      const hip = pt(220, ANKLE_Y - 101);
      const shoulder = fromVertical(hip, 75, 10, 1);
      const knee = pt(224, hip.y + THIGH);
      const shinDeg = lerp(90, 195, p);
      const ankle = polar(knee, SHIN, shinDeg);
      const pad = polar(knee, SHIN - 5, shinDeg);
      const hand = pt(274, shoulder.y + 20);
      const arm = ikDir(shoulder, hand, 42, 40, { x: -0.3, y: 1 });
      return assembleSideAthlete(
        {
          hip,
          shoulder,
          head: pt(shoulder.x + 10, shoulder.y - 30),
          facing: 1,
          chestDir: { x: 1, y: 0 },
          legNear: { mid: knee, end: ankle, footAngleDeg: shinDeg - 90 },
          legFar: { prox: pt(hip.x - 4, hip.y - 2), mid: pt(220, hip.y + 50), end: pt(220, ANKLE_Y) },
          armNear: { mid: arm.mid, end: arm.end },
          bgEquipment: `<rect x="242" y="186" width="12" height="58" rx="5" fill="#334155" />
                        <rect x="272" y="130" width="10" height="${FLOOR_Y - 130}" fill="#64748B" />
                        ${drawWeightStack(326, p, 26)}`,
          fgEquipment: `<line x1="${knee.x}" y1="${knee.y}" x2="${pad.x}" y2="${pad.y}" stroke="#64748B" stroke-width="5" />
                        <circle cx="${pad.x}" cy="${pad.y}" r="7.5" fill="#1E293B" />`,
          cuesSvg: drawMotionArrowVertical(140, 224, 294, !phase.isConcentric),
        },
        muscles,
        p,
      );
    },
    renderSecondary(phase, muscles) {
      const p = phase.p;
      const rightAnkleY = lerp(ANKLE_Y, 228, p);
      return standFront(
        {
          isBack: true,
          stance: 18,
          ankleL: pt(222, ANKLE_Y),
          ankleR: pt(258, rightAnkleY),
          kneeROverride: pt(258, 246),
          handL: pt(214, 146),
          handR: pt(266, 146),
          bg: `<rect x="206" y="138" width="68" height="12" rx="4" fill="#334155" />${shadow(240, 44)}`,
          fg: () => `<rect x="244" y="${rightAnkleY - 6}" width="28" height="10" rx="5" fill="#1E293B" />`,
          cues: drawMotionArrowVertical(344, 226, 294, !phase.isConcentric),
        },
        muscles,
        p,
      );
    },
  },

  // 14. STIFF COM HALTERES
  {
    slug: 'stiff-halteres',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'frontal',
    muscles: { primary: ['isquiotibiais', 'gluteos'], secondary: ['eretor_espinha', 'trapezio'] },
    cues: {
      direction: 'Empurre o quadril para trás inclinando o tronco com coluna reta e retorne contraindo os glúteos.',
      amplitude: 'Halteres descem rentes às pernas até o meio da canela (máximo alongamento posterior).',
      handsAndFeet: 'Pés na largura do quadril; joelhos levemente destravados (sem agachar).',
      jointAndSpine: 'Coluna totalmente neutra, escápulas encaixadas e pescoço alinhado ao tronco.',
      commonErrorAlert: 'Evite arredondar a lombar ou afastar os halteres das coxas.',
    },
    renderPrimary(phase, muscles) {
      return stiffSide(phase, muscles, 'dumbbell');
    },
    renderSecondary(phase, muscles) {
      return stiffFront(phase, muscles, 'dumbbell');
    },
  },

  // 15. STIFF COM BARRA
  {
    slug: 'stiff-barra',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'frontal',
    muscles: { primary: ['isquiotibiais', 'gluteos'], secondary: ['eretor_espinha', 'latissimo_dorso', 'braquial_braquiorradial'] },
    cues: {
      direction: 'Deslize a barra rente às coxas e canelas projetando o quadril para trás e estenda o quadril na subida.',
      amplitude: 'Descida até o limite de flexibilidade dos isquiotibiais sem perder a retidão lombar.',
      handsAndFeet: 'Pegada pronada na largura dos ombros; pés paralelos sob o quadril.',
      jointAndSpine: 'Barra colada ao corpo com dorsais ativados e lombar neutra.',
      commonErrorAlert: 'Evite dobrar a coluna para tentar encostar a barra no chão.',
    },
    renderPrimary(phase, muscles) {
      return stiffSide(phase, muscles, 'barbell');
    },
    renderSecondary(phase, muscles) {
      return stiffFront(phase, muscles, 'barbell');
    },
  },

  // 16. ELEVAÇÃO PÉLVICA NO SOLO (PONTE DE GLÚTEOS)
  {
    slug: 'elevacao-pelvica-solo',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'frontal',
    muscles: { primary: ['gluteos'], secondary: ['isquiotibiais', 'reto_abdominal', 'eretor_espinha'] },
    cues: {
      direction: 'Deitado com joelhos dobrados, eleve o quadril até alinhar ombros, pelve e joelhos.',
      amplitude: 'Do solo até a linha reta completa com contração firme dos glúteos no topo.',
      handsAndFeet: 'Pés firmes na largura do quadril, calcanhares próximos aos glúteos; braços ao lado.',
      jointAndSpine: 'Pelve em leve retroversão no topo sem hiperestender a região lombar.',
      commonErrorAlert: 'Evite empurrar o quadril alto demais arqueando a lombar.',
    },
    renderPrimary(phase, muscles) {
      const p = phase.p;
      const shoulder = pt(156, 286);
      const hip = pt(lerp(228, 224, p), lerp(288, 244, p));
      const ankle = pt(302, 290);
      return lyingSide(
        {
          hip,
          shoulder,
          supine: true,
          ankle,
          kneeDir: { x: 0.2, y: -1 },
          hand: pt(230, 294),
          elbowDir: { x: 0, y: 1 },
          bg: drawExerciseMat(86, 310),
          cues:
            drawAlignmentAxis(shoulder, pt(274, lerp(252, 228, p)), '#10B981') +
            drawMotionArrowVertical(226, 210, 266, !phase.isConcentric),
        },
        muscles,
        p,
      );
    },
    renderSecondary(phase, muscles) {
      const p = phase.p;
      return overheadFigure(
        {
          pelvisY: lerp(200, 186, p),
          torsoK: lerp(0.92, 0.78, p),
          thighK: [0.58, 0.58],
          shinK: [0.62, 0.62],
          kneeSpread: [12, 12],
          footSpread: [12, 12],
          handL: pt(196, 206),
          handR: pt(284, 206),
          elbowL: pt(204, 166),
          elbowR: pt(276, 166),
          cues: drawMotionArrowVertical(344, 174, 212, !phase.isConcentric),
        },
        muscles,
        p,
      );
    },
  },

  // 17. ELEVAÇÃO PÉLVICA COM BARRA (HIP THRUST)
  {
    slug: 'elevacao-pelvica-barra',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'frontal',
    muscles: { primary: ['gluteos'], secondary: ['isquiotibiais', 'quadriceps', 'reto_abdominal'] },
    cues: {
      direction: 'Com a parte alta das costas no banco e barra sobre o quadril, eleve a pelve até a horizontal.',
      amplitude: 'Quadril próximo ao solo até alinhamento horizontal completo (tíbias verticais no topo).',
      handsAndFeet: 'Pés na largura do quadril; mãos estabilizam a barra almofadada na dobra do quadril.',
      jointAndSpine: 'Queixo levemente recolhido (olhar à frente) para manter coluna neutra.',
      commonErrorAlert: 'Evite jogar a cabeça para trás ou hiperestender a lombar no pico.',
    },
    renderPrimary(phase, muscles) {
      const p = phase.p;
      const shoulder = pt(178, 222);
      const hip = pt(lerp(236, 250, p), lerp(270, 222, p));
      const ankle = pt(312, ANKLE_Y);
      return lyingSide(
        {
          hip,
          shoulder,
          supine: true,
          ankle,
          kneeDir: { x: 0.4, y: -1 },
          hand: pt(hip.x + 2, hip.y - 6),
          elbowDir: { x: 0, y: 1 },
          bg: drawFlatBench(96, 228, 92, false) + shadow(250, 80),
          fg: () => drawBarbellSidePlate(pt(hip.x + 2, hip.y - 8), 20),
          cues:
            drawAlignmentAxis(shoulder, pt(310, 222), '#10B981') +
            drawMotionArrowVertical(252, 170, 232, !phase.isConcentric),
        },
        muscles,
        p,
      );
    },
    renderSecondary(phase, muscles) {
      const p = phase.p;
      const pelvisY = lerp(256, 220, p);
      return standFront(
        {
          seatedY: pelvisY,
          torsoLen: 48,
          stance: 24,
          ankleL: pt(216, ANKLE_Y),
          ankleR: pt(264, ANKLE_Y),
          kneeLOverride: pt(216, lerp(236, 224, p)),
          kneeROverride: pt(264, lerp(236, 224, p)),
          handL: pt(210, pelvisY - 4),
          handR: pt(270, pelvisY - 4),
          bg: `<rect x="184" y="196" width="112" height="22" rx="6" fill="#334155" /><rect x="196" y="218" width="10" height="${FLOOR_Y - 218}" fill="#64748B" /><rect x="274" y="218" width="10" height="${FLOOR_Y - 218}" fill="#64748B" />`,
          fg: (j) => drawBarbellFront(j.hL, j.hR, 17),
          cues: drawMotionArrowVertical(366, 200, 260, !phase.isConcentric),
        },
        muscles,
        p,
      );
    },
  },

  // 18. GLÚTEO COICE NA POLIA
  {
    slug: 'gluteo-coice-polia',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'posterior',
    muscles: { primary: ['gluteos'], secondary: ['isquiotibiais', 'reto_abdominal'] },
    cues: {
      direction: 'De frente para a torre baixa com tornozeleira, estenda a perna para trás contraindo o glúteo.',
      amplitude: 'Do pé próximo ao chão até extensão do quadril (~30–40° atrás) sem girar a pelve.',
      handsAndFeet: 'Mãos apoiadas na estrutura da torre; joelho da perna de base levemente flexionado.',
      jointAndSpine: 'Tronco estável a ~20° à frente e coluna lombar imóvel.',
      commonErrorAlert: 'Evite hiperestender a lombar para tentar levantar a perna mais alto.',
    },
    renderPrimary(phase, muscles) {
      const p = phase.p;
      const hip = pt(236, ANKLE_Y - 101);
      const shoulder = fromVertical(hip, 75, 20, 1);
      const kickDeg = lerp(92, 148, p);
      const knee = polar(hip, THIGH, kickDeg - 6);
      const ankle = polar(knee, SHIN, kickDeg + 4);
      const hand = pt(322, 148);
      const arm = ikDir(shoulder, hand, 42, 40, { x: 0, y: 1 });
      return assembleSideAthlete(
        {
          hip,
          shoulder,
          head: pt(shoulder.x + 14, shoulder.y - 26),
          facing: 1,
          chestDir: { x: 0.94, y: 0.34 },
          legNear: { mid: knee, end: ankle, footAngleDeg: kickDeg - 90 },
          legFar: { prox: pt(hip.x - 4, hip.y - 2), mid: pt(236, hip.y + 51), end: pt(236, ANKLE_Y) },
          armNear: { mid: arm.mid, end: arm.end },
          bgEquipment: drawCableTower(334, 286, ankle, p, true) + shadow(236, 46),
          fgEquipment: `<rect x="${ankle.x - 5}" y="${ankle.y - 4}" width="10" height="8" rx="3" fill="#0F172A" />`,
          cuesSvg: drawMotionArrowHorizontal(140, 232, 266, !phase.isConcentric),
        },
        muscles,
        p,
      );
    },
    renderSecondary(phase, muscles) {
      const p = phase.p;
      return standFront(
        {
          isBack: true,
          stance: 16,
          ankleL: pt(224, ANKLE_Y),
          ankleR: pt(256, lerp(ANKLE_Y, 246, p)),
          kneeROverride: pt(256, lerp(246, 224, p)),
          handL: pt(214, 144),
          handR: pt(266, 144),
          bg: `<rect x="228" y="40" width="24" height="${FLOOR_Y - 40}" rx="3" fill="#CBD5E1" stroke="#64748B" stroke-width="1" />`,
          fg: (j) => drawCable(pt(240, 286), j.ankleR),
          cues: drawMotionArrowVertical(344, 240, 294, !phase.isConcentric),
        },
        muscles,
        p,
      );
    },
  },

  // 19. CADEIRA ABDUTORA
  {
    slug: 'cadeira-abdutora',
    primaryPerspective: 'frontal',
    secondaryPerspective: 'lateral',
    muscles: { primary: ['adutores_abdutores', 'gluteos'], secondary: ['reto_abdominal'] },
    cues: {
      direction: 'Empurre as almofadas laterais para fora abrindo as coxas e retorne sob controle.',
      amplitude: 'De joelhos próximos à abertura máxima confortável sem soltar o peso.',
      handsAndFeet: 'Pés firmes nos apoios; mãos segurando as alças laterais do assento.',
      jointAndSpine: 'Coluna neutra apoiada no encosto (ou leve inclinação estável à frente).',
      commonErrorAlert: 'Evite bater as placas na volta ou fazer movimentos bruscos.',
    },
    renderPrimary(phase, muscles) {
      const p = phase.p;
      const spread = lerp(18, 62, p);
      return standFront(
        {
          seatedY: 214,
          ankleL: pt(240 - spread, 286),
          ankleR: pt(240 + spread, 286),
          kneeLOverride: pt(240 - spread, 232),
          kneeROverride: pt(240 + spread, 232),
          handL: pt(192, 218),
          handR: pt(288, 218),
          bg: `<rect x="208" y="114" width="64" height="108" rx="10" fill="#334155" />
               <rect x="234" y="222" width="12" height="${FLOOR_Y - 222}" fill="#64748B" />
               ${drawWeightStack(356, p, 24)}`,
          fg: () => `<rect x="${240 - spread - 12}" y="224" width="10" height="22" rx="4" fill="#1E293B" />
                     <rect x="${240 + spread + 2}" y="224" width="10" height="22" rx="4" fill="#1E293B" />`,
          cues: drawMotionArrowHorizontal(158, 322, 200, phase.isConcentric),
        },
        muscles,
        p,
      );
    },
    renderSecondary(phase, muscles) {
      const p = phase.p;
      return seatedSide(
        {
          hip: pt(204, 216),
          lean: 6,
          ankle: pt(262 - p * 8, ANKLE_Y - 6),
          hand: pt(214, 220),
          elbowDir: { x: -1, y: 0.4 },
          bg: drawSeatSide(178, 220, 62, 'vertical', 1) + drawWeightStack(330, p, 24),
          fg: (j) => `<rect x="${j.knee.x - 16}" y="${j.knee.y - 6}" width="24" height="12" rx="5" fill="#1E293B" />`,
          cues: drawMotionArrowHorizontal(218, 276, 174, !phase.isConcentric),
        },
        muscles,
        p,
      );
    },
  },

  // 20. CADEIRA ADUTORA
  {
    slug: 'cadeira-adutora',
    primaryPerspective: 'frontal',
    secondaryPerspective: 'lateral',
    muscles: { primary: ['adutores_abdutores'], secondary: ['gluteos'] },
    cues: {
      direction: 'Feche as coxas contra as almofadas internas aproximando os joelhos de forma controlada.',
      amplitude: 'De abertura confortável (sem dor na virilha) até a junção completa dos joelhos.',
      handsAndFeet: 'Parte interna das coxas e joelhos apoiada; mãos nas alças laterais.',
      jointAndSpine: 'Costas apoiadas no encosto e quadril estável.',
      commonErrorAlert: 'Evite abrir além da sua mobilidade ou usar impulso para fechar.',
    },
    renderPrimary(phase, muscles) {
      const p = phase.p;
      const spread = lerp(62, 18, p);
      return standFront(
        {
          seatedY: 214,
          ankleL: pt(240 - spread, 286),
          ankleR: pt(240 + spread, 286),
          kneeLOverride: pt(240 - spread, 232),
          kneeROverride: pt(240 + spread, 232),
          handL: pt(192, 218),
          handR: pt(288, 218),
          bg: `<rect x="208" y="114" width="64" height="108" rx="10" fill="#334155" />
               <rect x="234" y="222" width="12" height="${FLOOR_Y - 222}" fill="#64748B" />
               ${drawWeightStack(356, p, 24)}`,
          fg: () => `<rect x="${240 - spread + 4}" y="224" width="10" height="22" rx="4" fill="#1E293B" />
                     <rect x="${240 + spread - 14}" y="224" width="10" height="22" rx="4" fill="#1E293B" />`,
          cues: drawMotionArrowHorizontal(164, 316, 200, !phase.isConcentric),
        },
        muscles,
        p,
      );
    },
    renderSecondary(phase, muscles) {
      const p = phase.p;
      return seatedSide(
        {
          hip: pt(204, 216),
          lean: 0,
          ankle: pt(254 + p * 8, ANKLE_Y - 6),
          hand: pt(214, 220),
          elbowDir: { x: -1, y: 0.4 },
          bg: drawSeatSide(178, 220, 62, 'vertical', 1) + drawWeightStack(330, p, 24),
          fg: (j) => `<rect x="${j.knee.x - 16}" y="${j.knee.y - 6}" width="24" height="12" rx="5" fill="#1E293B" />`,
          cues: drawMotionArrowHorizontal(218, 276, 174, phase.isConcentric),
        },
        muscles,
        p,
      );
    },
  },

  // 21. ABDUÇÃO DE QUADRIL DEITADO (SOLO)
  {
    slug: 'abducao-quadril-solo',
    primaryPerspective: 'frontal',
    secondaryPerspective: 'lateral',
    muscles: { primary: ['gluteos', 'adutores_abdutores'], secondary: ['obliquos'] },
    cues: {
      direction: 'Deitado de lado no colchonete, eleve a perna de cima estendida em linha com o tronco.',
      amplitude: 'Eleve a ~40–45° mantendo a ponta do pé voltada para frente (não para o teto).',
      handsAndFeet: 'Perna inferior levemente flexionada para base; cabeça apoiada no braço inferior.',
      jointAndSpine: 'Quadril perpendicular ao solo sem rodar para trás.',
      commonErrorAlert: 'Evite rodar o quadril para trás ou flexionar a cintura ao subir a perna.',
    },
    renderPrimary(phase, muscles) {
      // Vista frontal do atleta deitado de lado no colchonete (tronco à esquerda, perna de cima subindo)
      const p = phase.p;
      const hip = pt(228, 278);
      const shoulder = pt(154, 276);
      const liftDeg = lerp(2, -42, p);
      const topKnee = polar(hip, THIGH, liftDeg);
      const topAnkle = polar(topKnee, SHIN, liftDeg + 2);
      const botKnee = pt(hip.x + 48, 288);
      const botAnkle = pt(botKnee.x + 46, 294);
      const hand = pt(186, 290);
      const arm = ikDir(shoulder, hand, 42, 40, { x: 0, y: -1 });
      return assembleSideAthlete(
        {
          hip,
          shoulder,
          head: pt(124, 274),
          facing: -1,
          chestDir: { x: 0, y: -1 },
          legNear: { mid: topKnee, end: topAnkle, footAngleDeg: liftDeg },
          legFar: { prox: pt(hip.x, hip.y + 4), mid: botKnee, end: botAnkle },
          armNear: { mid: arm.mid, end: arm.end },
          armFar: { prox: pt(shoulder.x, shoulder.y + 4), mid: pt(124, 290), end: pt(118, 276) },
          bgEquipment: drawExerciseMat(82, 316),
          cuesSvg:
            drawAlignmentAxis(pt(124, 276), pt(334, 276), '#10B981') +
            drawMotionArrowVertical(356, 210, 286, !phase.isConcentric),
        },
        muscles,
        p,
      );
    },
    renderSecondary(phase, muscles) {
      const p = phase.p;
      return overheadFigure(
        {
          pelvisY: 190,
          thighK: [0.95, 0.95],
          shinK: [0.95, 0.95],
          kneeSpread: [2, lerp(4, 34, p)],
          footSpread: [4, lerp(6, 64, p)],
          handL: pt(204, 152),
          handR: pt(274, 152),
          elbowL: pt(206, 130),
          elbowR: pt(272, 130),
          cues: drawMotionArrowHorizontal(256, 336, 266, phase.isConcentric),
        },
        muscles,
        p,
      );
    },
  },

  // 22. PANTURRILHA EM PÉ (ELEVAÇÃO DE CALCANHARES)
  {
    slug: 'panturrilha-em-pe',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'posterior',
    muscles: { primary: ['panturrilhas'], secondary: [] },
    cues: {
      direction: 'Com a ponta dos pés no degrau, desça os calcanhares alongando e suba o máximo possível.',
      amplitude: 'Do alongamento completo abaixo do degrau até a flexão plantar máxima com pausa.',
      handsAndFeet: 'Metatarsos firmes na borda do degrau; pés paralelos na largura do quadril.',
      jointAndSpine: 'Joelhos estendidos (destravados) e tronco ereto durante toda a subida.',
      commonErrorAlert: 'Evite quicar no fundo do movimento ou dobrar os joelhos para ajudar.',
    },
    renderPrimary(phase, muscles) {
      const p = phase.p;
      const lift = lerp(-2, 10, p);
      const ankle = pt(222, ANKLE_Y - 22 - lift);
      const { shoulder } = sideTorso({ ankleX: 222, heelLift: 22 + lift });
      const hand = pt(shoulder.x + 2, shoulder.y + 78);
      return standSide(
        {
          ankleX: 222,
          nearAnkle: ankle,
          heelLift: 22 + lift,
          hand,
          armOverride: { mid: pt(shoulder.x + 1, shoulder.y + 40), end: hand },
          bg: drawStepBlock(186, 62, 22),
          fg: (j) => drawDumbbellSide(j.hand, 90, 0.85),
          cues: drawMotionArrowVertical(302, 240, 290, !phase.isConcentric),
        },
        muscles,
        p,
      );
    },
    renderSecondary(phase, muscles) {
      const p = phase.p;
      const lift = lerp(-2, 10, p);
      const pelvisY = 192 - 22 - lift;
      const shY = pelvisY - 74;
      return standFront(
        {
          isBack: true,
          seatedY: pelvisY,
          ankleL: pt(224, ANKLE_Y - 22 - lift),
          ankleR: pt(256, ANKLE_Y - 22 - lift),
          kneeLOverride: pt(224, pelvisY + 52),
          kneeROverride: pt(256, pelvisY + 52),
          handL: pt(212, shY + 78),
          handR: pt(268, shY + 78),
          bg: drawStepBlock(194, 92, 22),
          fg: (j) => drawDumbbellSide(j.hL, 90, 0.8) + drawDumbbellSide(j.hR, 90, 0.8),
          cues: drawMotionArrowVertical(344, 240, 290, !phase.isConcentric),
        },
        muscles,
        p,
      );
    },
  },

  // 23. PANTURRILHA SENTADO NA MÁQUINA
  {
    slug: 'panturrilha-sentado-maquina',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'frontal',
    muscles: { primary: ['panturrilhas'], secondary: [] },
    cues: {
      direction: 'Com os joelhos a 90° sob as almofadas, eleve os calcanhares focando o músculo sóleo.',
      amplitude: 'Descida profunda dos calcanhares até elevação máxima na ponta dos pés.',
      handsAndFeet: 'Ponta dos pés no apoio inferior; almofada posicionada acima dos joelhos.',
      jointAndSpine: 'Tronco ereto e estável; mãos apoiadas nas alças da alavanca.',
      commonErrorAlert: 'Evite acelerar as repetições: o sóleo responde melhor a pausas controladas.',
    },
    renderPrimary(phase, muscles) {
      const p = phase.p;
      const lift = lerp(-5, 16, p);
      const hip = pt(194, 220);
      const ankle = pt(252, ANKLE_Y - 14 - lift);
      const knee = pt(248, 220 - lift);
      return seatedSide(
        {
          hip,
          lean: 2,
          ankle,
          footAngle: -lift * 1.4,
          hand: pt(246, 188 - lift),
          elbowDir: { x: -0.6, y: 1 },
          bg: `${drawSeatSide(168, 224, 54, 'none')}
               ${drawStepBlock(240, 34, 16)}
               <rect x="292" y="218" width="10" height="${FLOOR_Y - 218}" fill="#64748B" />`,
          fg: () => `<line x1="296" y1="224" x2="${knee.x}" y2="${knee.y - 12}" stroke="#64748B" stroke-width="5" stroke-linecap="round" />
                     <rect x="${knee.x - 14}" y="${knee.y - 18}" width="26" height="12" rx="5" fill="#1E293B" />
                     ${drawPlateSmall(pt(296, 224), 15)}`,
          cues: drawMotionArrowVertical(346, 200, 260, !phase.isConcentric),
        },
        muscles,
        p,
      );
    },
    renderSecondary(phase, muscles) {
      const p = phase.p;
      const lift = lerp(-4, 16, p);
      return standFront(
        {
          seatedY: 220,
          ankleL: pt(220, ANKLE_Y - 14 - lift),
          ankleR: pt(260, ANKLE_Y - 14 - lift),
          kneeLOverride: pt(220, 222 - lift),
          kneeROverride: pt(260, 222 - lift),
          handL: pt(214, 202 - lift),
          handR: pt(266, 202 - lift),
          bg: `<rect x="206" y="226" width="68" height="12" rx="5" fill="#334155" /><rect x="234" y="238" width="12" height="${FLOOR_Y - 238}" fill="#64748B" />${drawStepBlock(204, 72, 16)}`,
          fg: () => `<rect x="202" y="${208 - lift}" width="76" height="12" rx="5" fill="#1E293B" />`,
          cues: drawMotionArrowVertical(348, 200, 256, !phase.isConcentric),
        },
        muscles,
        p,
      );
    },
  },
];
