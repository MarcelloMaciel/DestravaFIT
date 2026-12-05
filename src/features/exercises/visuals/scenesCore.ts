import {
  FLOOR_Y,
  assembleSideAthlete,
  computeMovementPhase,
  drawAlignmentAxis,
  drawCableTower,
  drawExerciseMat,
  drawMotionArrowHorizontal,
  drawMotionArrowVertical,
  lerp,
  pt,
} from './anatomicalEngine.ts';
import {
  ANKLE_Y,
  SHIN,
  THIGH,
  drawCableHandle,
  fromVertical,
  ikDir,
  lyingSide,
  overheadFigure,
  polar,
  shadow,
  standFront,
  standSide,
} from './sceneKit.ts';
import type { ExerciseSceneDefinition } from './types.ts';

export const CORE_SCENES: ExerciseSceneDefinition[] = [
  // 1. PRANCHA ABDOMINAL (ISOMÉTRICA COM ENTRADA E RETORNO CONTROLADO)
  {
    slug: 'prancha-abdominal',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'frontal',
    isometricHold: true,
    muscles: { primary: ['reto_abdominal', 'transverso_abdominal'], secondary: ['obliquos', 'eretor_espinha', 'deltoides', 'gluteos'] },
    cues: {
      direction: 'Eleve joelhos e quadril do colchonete entrando em prancha reta, sustente a contração isométrica e retorne controlado.',
      amplitude: 'Alinhamento total de cabeça, ombros, pelve e tornozelos durante toda a sustentação.',
      handsAndFeet: 'Cotovelos diretamente abaixo dos ombros; antebraços paralelos e pontas dos pés firmes.',
      jointAndSpine: 'Abdômen recolhido, glúteos contraídos e lombar neutra sem afundar.',
      commonErrorAlert: 'Evite deixar o quadril cair ou subir demais em formato de tenda.',
    },
    renderPrimary(phase, muscles) {
      // p=0: joelhos e quadril no colchonete (preparação) -> p=1: prancha completa alinhada e sustentada
      const p = phase.p;
      const shoulder = pt(164, lerp(256, 246, p));
      const hip = pt(238, lerp(278, 258, p));
      const knee = pt(288, lerp(294, 272, p));
      const ankle = pt(340, lerp(294, 286, p));
      const elbow = pt(164, 290);
      const hand = pt(126, 292);
      const head = pt(134, shoulder.y - 6);
      return assembleSideAthlete(
        {
          hip,
          shoulder,
          head,
          headTiltDeg: 18,
          facing: -1,
          chestDir: { x: -0.16, y: 0.98 },
          legNear: { mid: knee, end: ankle, footAngleDeg: -72 },
          armNear: { mid: elbow, end: hand },
          bgEquipment: drawExerciseMat(80, 320),
          cuesSvg:
            drawAlignmentAxis(head, ankle, '#10B981') +
            drawMotionArrowVertical(238, 232, 280, !phase.isConcentric),
        },
        muscles,
        p,
      );
    },
    renderSecondary(phase, muscles) {
      const p = phase.p;
      const pelvisY = lerp(266, 236, p);
      return standFront(
        {
          seatedY: pelvisY,
          torsoLen: 26,
          stance: 18,
          ankleL: pt(224, 292),
          ankleR: pt(256, 292),
          kneeLOverride: pt(224, lerp(292, 266, p)),
          kneeROverride: pt(256, lerp(292, 266, p)),
          elbowL: pt(208, 290),
          elbowR: pt(272, 290),
          handL: pt(218, 292),
          handR: pt(262, 292),
          bg: drawExerciseMat(120, 240),
          cues: drawMotionArrowVertical(352, 200, 268, !phase.isConcentric),
        },
        muscles,
        p,
      );
    },
  },

  // 2. PRANCHA LATERAL (COM ELEVAÇÃO DE QUADRIL E SUSTENTAÇÃO)
  {
    slug: 'prancha-lateral',
    primaryPerspective: 'frontal',
    secondaryPerspective: 'lateral',
    isometricHold: true,
    muscles: { primary: ['obliquos', 'transverso_abdominal'], secondary: ['gluteos', 'deltoides', 'reto_abdominal'] },
    cues: {
      direction: 'Apoiado no antebraço lateral, eleve o quadril do colchonete até alinhar todo o corpo e sustente.',
      amplitude: 'Do quadril apoiado no colchonete até linha reta contínua entre ombro, pelve e pés.',
      handsAndFeet: 'Cotovelo alinhado sob o ombro de apoio; pés empilhados (ou escalonados para mais base).',
      jointAndSpine: 'Tronco de frente, sem girar o peito para o chão; pescoço neutro.',
      commonErrorAlert: 'Evite deixar o quadril cair lateralmente ou projetar o ombro de apoio à frente.',
    },
    renderPrimary(phase, muscles) {
      const p = phase.p;
      const shoulder = pt(168, lerp(248, 236, p));
      const hip = pt(238, lerp(288, 256, p));
      const knee = pt(290, lerp(290, 272, p));
      const ankle = pt(342, 288);
      const head = pt(140, lerp(240, 224, p));
      return assembleSideAthlete(
        {
          hip,
          shoulder,
          head,
          facing: -1,
          chestDir: { x: 0, y: -1 },
          legNear: { mid: knee, end: ankle, footAngleDeg: -80 },
          legFar: { prox: pt(hip.x, hip.y + 4), mid: pt(knee.x, knee.y + 4), end: pt(ankle.x, ankle.y + 4), footAngleDeg: -80 },
          armNear: { mid: pt(204, lerp(258, 230, p)), end: pt(236, lerp(282, 248, p)) },
          armFar: { prox: pt(shoulder.x, shoulder.y + 4), mid: pt(162, 290), end: pt(126, 292) },
          bgEquipment: drawExerciseMat(82, 316),
          cuesSvg:
            drawAlignmentAxis(head, ankle, '#10B981') +
            drawMotionArrowVertical(240, 214, 288, !phase.isConcentric),
        },
        muscles,
        p,
      );
    },
    renderSecondary(phase, muscles) {
      const p = phase.p;
      return overheadFigure(
        {
          pelvisY: 196,
          torsoK: 0.94,
          twist: lerp(-8, 0, p),
          handL: pt(186, 134),
          handR: pt(258, 196),
          elbowL: pt(206, 128),
          elbowR: pt(268, 158),
          cues: drawAlignmentAxis(pt(240, 90), pt(240, 300), '#10B981'),
        },
        muscles,
        p,
      );
    },
  },

  // 3. PRANCHA COM TOQUE NOS OMBROS
  {
    slug: 'prancha-toque-ombros',
    primaryPerspective: 'frontal',
    secondaryPerspective: 'lateral',
    muscles: { primary: ['reto_abdominal', 'obliquos', 'transverso_abdominal'], secondary: ['deltoides', 'triceps', 'gluteos'] },
    cues: {
      direction: 'Em prancha alta, retire uma mão para tocar o ombro oposto sem deixar o quadril girar.',
      amplitude: 'Toque controlado alternando direita e esquerda mantendo o tronco estável.',
      handsAndFeet: 'Mãos sob os ombros; pés ligeiramente mais afastados para maior estabilidade antirrotação.',
      jointAndSpine: 'Pelve nivelada paralela ao solo; foco total em resistir à rotação.',
      commonErrorAlert: 'Evite balançar o quadril de um lado para o outro ao levantar a mão.',
    },
    renderPrimary(phase, muscles) {
      const p = phase.p;
      const pAlt = computeMovementPhase(phase.t + 0.5).p;
      const shY = 204;
      const hL = pt(lerp(206, 260, p), lerp(292, shY + 6, p));
      const hR = pt(lerp(274, 220, pAlt), lerp(292, shY + 6, pAlt));
      return standFront(
        {
          seatedY: 222,
          torsoLen: 24,
          stance: 32,
          ankleL: pt(208, 294),
          ankleR: pt(272, 294),
          kneeLOverride: pt(214, 260),
          kneeROverride: pt(266, 260),
          handL: hL,
          handR: hR,
          elbowOut: 0.7,
          bg: drawExerciseMat(110, 260),
          cues: drawMotionArrowHorizontal(196, 284, 154, phase.isConcentric),
        },
        muscles,
        Math.max(p, pAlt),
      );
    },
    renderSecondary(phase, muscles) {
      const p = phase.p;
      const shoulder = pt(168, 214);
      const hip = pt(258, 248);
      const ankle = pt(354, 288);
      const knee = pt(306, 268);
      const nearHand = pt(lerp(168, 174, p), lerp(292, 218, p));
      const armNear = ikDir(shoulder, nearHand, 42, 40, { x: 1, y: 0.4 });
      const farSh = pt(shoulder.x + 6, shoulder.y - 2);
      const armFar = ikDir(farSh, pt(174, 292), 42, 40, { x: 1, y: 0 });
      return assembleSideAthlete(
        {
          hip,
          shoulder,
          head: pt(140, 206),
          headTiltDeg: 18,
          facing: -1,
          chestDir: { x: -0.26, y: 0.96 },
          legNear: { mid: knee, end: ankle, footAngleDeg: -65 },
          armNear: { mid: armNear.mid, end: armNear.end },
          armFar: { prox: farSh, mid: armFar.mid, end: armFar.end },
          bgEquipment: drawExerciseMat(84, 314),
          cuesSvg:
            drawAlignmentAxis(pt(140, 206), ankle, '#10B981') +
            drawMotionArrowVertical(114, 214, 290, !phase.isConcentric),
        },
        muscles,
        p,
      );
    },
  },

  // 4. PRANCHA COM ELEVAÇÃO DE PERNA
  {
    slug: 'prancha-elevacao-perna',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'posterior',
    muscles: { primary: ['reto_abdominal', 'gluteos', 'transverso_abdominal'], secondary: ['eretor_espinha', 'isquiotibiais', 'deltoides'] },
    cues: {
      direction: 'Mantendo a prancha nos antebraços estável, eleve uma perna estendida contraindo o glúteo.',
      amplitude: 'Elevação controlada de ~20–30 cm sem arquear a região lombar.',
      handsAndFeet: 'Antebraços paralelos no colchonete; pé de apoio firme mantendo o corpo alinhado.',
      jointAndSpine: 'Quadril nivelado e lombar bloqueada pelo core contraído.',
      commonErrorAlert: 'Evite elevar a perna alto demais dobrando a lombar ou girando o quadril.',
    },
    renderPrimary(phase, muscles) {
      const p = phase.p;
      const shoulder = pt(164, 246);
      const hip = pt(238, 258);
      const liftDeg = lerp(16, -24, p);
      const knee = polar(hip, THIGH, liftDeg);
      const ankle = polar(knee, SHIN, liftDeg + 2);
      const head = pt(134, 240);
      return assembleSideAthlete(
        {
          hip,
          shoulder,
          head,
          headTiltDeg: 18,
          facing: -1,
          chestDir: { x: -0.16, y: 0.98 },
          legNear: { mid: knee, end: ankle, footAngleDeg: liftDeg - 70 },
          legFar: { prox: pt(hip.x, hip.y + 2), mid: pt(288, 272), end: pt(340, 286), footAngleDeg: -72 },
          armNear: { mid: pt(164, 290), end: pt(126, 292) },
          bgEquipment: drawExerciseMat(80, 320),
          cuesSvg:
            drawAlignmentAxis(head, pt(340, 286), '#10B981') +
            drawMotionArrowVertical(362, 212, 286, !phase.isConcentric),
        },
        muscles,
        p,
      );
    },
    renderSecondary(phase, muscles) {
      const p = phase.p;
      return overheadFigure(
        {
          isBack: true,
          pelvisY: 196,
          thighK: [0.96, lerp(0.96, 0.72, p)],
          shinK: [0.96, lerp(0.96, 0.72, p)],
          handL: pt(214, 72),
          handR: pt(266, 72),
          elbowL: pt(208, 108),
          elbowR: pt(272, 108),
          cues: drawMotionArrowVertical(346, 232, 296, !phase.isConcentric),
        },
        muscles,
        p,
      );
    },
  },

  // 5. ABDOMINAL SUPRA NO SOLO (CRUNCH)
  {
    slug: 'abdominal-supra-solo',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'frontal',
    muscles: { primary: ['reto_abdominal'], secondary: ['obliquos', 'transverso_abdominal'] },
    cues: {
      direction: 'Com a lombar apoiada no solo, enrole a parte alta do tronco elevando as escápulas e expire.',
      amplitude: 'Escápulas descolam do colchonete (~30–35° de flexão torácica) sem puxar o pescoço.',
      handsAndFeet: 'Pés firmes no colchonete com joelhos dobrados; dedos leves atrás das têmporas.',
      jointAndSpine: 'Queixo afastado do peito (espaço de um punho); foco na flexão da coluna torácica.',
      commonErrorAlert: 'Evite puxar a cabeça com as mãos ou subir com impulso até sentar completamente.',
    },
    renderPrimary(phase, muscles) {
      const p = phase.p;
      const hip = pt(236, 286);
      const deg = lerp(-4, -36, p);
      const shoulder = polar(hip, 74, 180 - deg);
      const head = polar(shoulder, 30, 180 - deg + 10);
      const hand = pt(head.x + 6, head.y - 4);
      const arm = ikDir(shoulder, hand, 42, 40, { x: 0.4, y: -1 });
      const ankle = pt(316, 292);
      const knee = ikDir(hip, ankle, THIGH, SHIN, { x: 0.2, y: -1 }).mid;
      return assembleSideAthlete(
        {
          hip,
          shoulder,
          head,
          facing: 1,
          chestDir: { x: 0.3, y: -0.95 },
          legNear: { mid: knee, end: ankle },
          armNear: { mid: arm.mid, end: arm.end },
          bgEquipment: drawExerciseMat(86, 308),
          cuesSvg: drawMotionArrowVertical(122, 224, 286, !phase.isConcentric),
        },
        muscles,
        p,
      );
    },
    renderSecondary(phase, muscles) {
      const p = phase.p;
      return overheadFigure(
        {
          pelvisY: 204,
          torsoK: lerp(0.95, 0.62, p),
          thighK: [0.56, 0.56],
          shinK: [0.6, 0.6],
          kneeSpread: [10, 10],
          footSpread: [10, 10],
          handL: pt(224, lerp(112, 138, p)),
          handR: pt(256, lerp(112, 138, p)),
          elbowL: pt(192, lerp(124, 146, p)),
          elbowR: pt(288, lerp(124, 146, p)),
          cues: drawMotionArrowVertical(346, 108, 166, phase.isConcentric),
        },
        muscles,
        p,
      );
    },
  },

  // 6. ABDOMINAL BICICLETA
  {
    slug: 'abdominal-bicicleta',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'frontal',
    muscles: { primary: ['obliquos', 'reto_abdominal'], secondary: ['transverso_abdominal', 'quadriceps'] },
    cues: {
      direction: 'Alterne a rotação do tronco levando o ombro em direção ao joelho oposto enquanto a outra perna estende.',
      amplitude: 'Rotação torácica completa com extensão controlada da perna oposta próxima ao solo.',
      handsAndFeet: 'Mãos leves atrás da cabeça; movimento contínuo de pedalada controlada.',
      jointAndSpine: 'Lombar pressionada no colchonete; gire pelos ombros e não apenas pelo cotovelo.',
      commonErrorAlert: 'Evite acelerar demais o ritmo ou forçar o pescoço puxando a cabeça.',
    },
    renderPrimary(phase, muscles) {
      const p = phase.p;
      const hip = pt(226, 284);
      const shoulder = polar(hip, 74, 180 + lerp(26, 36, Math.sin(p * Math.PI)));
      const head = polar(shoulder, 29, 212);
      const nearAnkle = pt(lerp(282, 336, p), lerp(234, 272, p));
      const farAnkle = pt(lerp(336, 282, p), lerp(272, 234, p));
      const nearKnee = ikDir(hip, nearAnkle, THIGH, SHIN, { x: -0.2, y: -1 }).mid;
      const farKnee = ikDir(pt(hip.x, hip.y - 2), farAnkle, THIGH, SHIN, { x: -0.2, y: -1 }).mid;
      const nearArm = ikDir(shoulder, pt(head.x + 8, head.y - 4), 42, 40, { x: 1, y: -0.6 });
      return assembleSideAthlete(
        {
          hip,
          shoulder,
          head,
          facing: 1,
          chestDir: { x: 0.4, y: -0.9 },
          legNear: { mid: nearKnee, end: nearAnkle, footAngleDeg: -20 },
          legFar: { prox: pt(hip.x, hip.y - 2), mid: farKnee, end: farAnkle, footAngleDeg: -20 },
          armNear: { mid: nearArm.mid, end: nearArm.end },
          bgEquipment: drawExerciseMat(80, 320),
          cuesSvg: drawMotionArrowHorizontal(256, 344, 200, phase.isConcentric),
        },
        muscles,
        Math.max(0.35, Math.abs(p - 0.5) * 2),
      );
    },
    renderSecondary(phase, muscles) {
      const p = phase.p;
      const twist = lerp(-16, 16, p);
      return overheadFigure(
        {
          pelvisY: 196,
          torsoK: 0.72,
          twist,
          thighK: [lerp(0.45, 0.92, p), lerp(0.92, 0.45, p)],
          shinK: [lerp(0.5, 0.92, p), lerp(0.92, 0.5, p)],
          handL: pt(226 + twist, 128),
          handR: pt(254 + twist, 128),
          elbowL: pt(196 + twist * 1.4, lerp(152, 132, p)),
          elbowR: pt(284 + twist * 1.4, lerp(132, 152, p)),
          cues: drawMotionArrowHorizontal(182, 298, 102, phase.isConcentric),
        },
        muscles,
        p,
      );
    },
  },

  // 7. ABDOMINAL CANIVETE (V-UP)
  {
    slug: 'abdominal-canivete-solo',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'frontal',
    muscles: { primary: ['reto_abdominal'], secondary: ['transverso_abdominal', 'obliquos', 'quadriceps'] },
    cues: {
      direction: 'Eleve simultaneamente o tronco e as pernas estendidas formando um "V" e retorne devagar.',
      amplitude: 'Do corpo totalmente estendido no colchonete até as mãos tocarem as canelas/pés no alto.',
      handsAndFeet: 'Braços estendidos acima da cabeça no início; pernas unidas e firmes.',
      jointAndSpine: 'Controle total na descida sem bater a lombar ou calcanhares no solo.',
      commonErrorAlert: 'Evite arquear excessivamente a lombar ao estender as pernas rente ao chão.',
    },
    renderPrimary(phase, muscles) {
      const p = phase.p;
      const hip = pt(240, 286);
      const torsoDeg = lerp(184, 240, p);
      const legDeg = lerp(-4, -56, p);
      const shoulder = polar(hip, 74, torsoDeg);
      const head = polar(shoulder, 29, torsoDeg + 4);
      const knee = polar(hip, THIGH, legDeg);
      const ankle = polar(knee, SHIN, legDeg + 4);
      const armDeg = lerp(180, -32, p);
      const elbow = polar(shoulder, 42, armDeg);
      const hand = polar(elbow, 40, armDeg + 4);
      return assembleSideAthlete(
        {
          hip,
          shoulder,
          head,
          facing: 1,
          chestDir: { x: 0.45, y: -0.9 },
          legNear: { mid: knee, end: ankle, footAngleDeg: legDeg },
          armNear: { mid: elbow, end: hand },
          bgEquipment: drawExerciseMat(74, 332),
          cuesSvg: drawMotionArrowVertical(240, 150, 242, !phase.isConcentric),
        },
        muscles,
        p,
      );
    },
    renderSecondary(phase, muscles) {
      const p = phase.p;
      return overheadFigure(
        {
          pelvisY: 196,
          torsoK: lerp(0.95, 0.44, p),
          thighK: [lerp(0.95, 0.48, p), lerp(0.95, 0.48, p)],
          shinK: [lerp(0.95, 0.48, p), lerp(0.95, 0.48, p)],
          handL: pt(222, lerp(62, 166, p)),
          handR: pt(258, lerp(62, 166, p)),
          elbowL: pt(214, lerp(96, 158, p)),
          elbowR: pt(266, lerp(96, 158, p)),
          cues: drawMotionArrowVertical(344, 96, 184, phase.isConcentric),
        },
        muscles,
        p,
      );
    },
  },

  // 8. ABDOMINAL NO CABO AJOELHADO (CRUNCH NA POLIA)
  {
    slug: 'abdominal-cabo-ajoelhado',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'frontal',
    muscles: { primary: ['reto_abdominal'], secondary: ['obliquos', 'transverso_abdominal'] },
    cues: {
      direction: 'Ajoelhado com a corda ao lado da cabeça, flexione a coluna levando as costelas em direção à pelve.',
      amplitude: 'Tronco ereto até cotovelos próximos às coxas, mantendo o quadril praticamente fixo.',
      handsAndFeet: 'Mãos segurando firmes a corda junto às têmporas; joelhos apoiados no colchonete.',
      jointAndSpine: 'Enrole a coluna torácica e abdominal; não sente nos calcanhares para baixar o peso.',
      commonErrorAlert: 'Evite apenas inclinar o quadril com costas retas (perde ativação abdominal).',
    },
    renderPrimary(phase, muscles) {
      const p = phase.p;
      const hip = pt(230, 236);
      const knee = pt(236, 288);
      const ankle = pt(288, 294);
      const lean = lerp(12, 82, p);
      const shoulder = fromVertical(hip, 74, lean, -1);
      const head = pt(shoulder.x - 24, shoulder.y - lerp(22, 4, p));
      const hand = pt(head.x + 8, head.y + 8);
      const arm = ikDir(shoulder, hand, 42, 40, { x: -1, y: 0.4 });
      return assembleSideAthlete(
        {
          hip,
          shoulder,
          head,
          facing: -1,
          chestDir: { x: -0.7, y: 0.7 },
          legNear: { mid: knee, end: ankle, footAngleDeg: 80 },
          armNear: { mid: arm.mid, end: arm.end },
          bgEquipment: drawExerciseMat(160, 180) + drawCableTower(96, 40, hand, p, false),
          fgEquipment: drawCableHandle(hand, 'rope'),
          cuesSvg: drawMotionArrowVertical(336, 166, 244, phase.isConcentric),
        },
        muscles,
        p,
      );
    },
    renderSecondary(phase, muscles) {
      const p = phase.p;
      const torsoLen = lerp(74, 34, p);
      const shY = 236 - torsoLen + 6;
      return standFront(
        {
          seatedY: 236,
          torsoLen,
          stance: 20,
          ankleL: pt(222, 294),
          ankleR: pt(258, 294),
          kneeLOverride: pt(222, 288),
          kneeROverride: pt(258, 288),
          handL: pt(226, shY - 6),
          handR: pt(254, shY - 6),
          elbowL: pt(204, shY + 18),
          elbowR: pt(276, shY + 18),
          bg: drawExerciseMat(140, 200),
          fg: (j) =>
            `<line x1="240" y1="24" x2="240" y2="${j.hL.y - 12}" stroke="#475569" stroke-width="2.1" />` +
            drawCableHandle(j.hL, 'rope') +
            drawCableHandle(j.hR, 'rope'),
          cues: drawMotionArrowVertical(346, 150, 220, phase.isConcentric),
        },
        muscles,
        p,
      );
    },
  },

  // 9. ELEVAÇÃO DE PERNAS DEITADO
  {
    slug: 'elevacao-pernas-deitado',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'frontal',
    muscles: { primary: ['reto_abdominal', 'transverso_abdominal'], secondary: ['obliquos', 'quadriceps'] },
    cues: {
      direction: 'Deitado de costas, eleve as pernas estendidas até a vertical e desça controladamente sem tocar o chão.',
      amplitude: 'De ~15° acima do solo até 90° mantendo a lombar colada no colchonete.',
      handsAndFeet: 'Braços estendidos ao lado do tronco (ou mãos sob os glúteos para apoio); pernas unidas.',
      jointAndSpine: 'Lombar pressionada contra o colchonete durante toda a fase excêntrica.',
      commonErrorAlert: 'Evite arquear a lombar ao descer as pernas (reduza a amplitude se perder o apoio).',
    },
    renderPrimary(phase, muscles) {
      const p = phase.p;
      const hip = pt(236, 286);
      const shoulder = pt(162, 284);
      const legDeg = lerp(-8, -86, p);
      const knee = polar(hip, THIGH, legDeg);
      const ankle = polar(knee, SHIN, legDeg + 2);
      return lyingSide(
        {
          hip,
          shoulder,
          supine: true,
          ankle,
          kneeDir: { x: 0.2, y: -1 },
          footAngle: legDeg,
          hand: pt(232, 294),
          elbowDir: { x: 0, y: 1 },
          bg: drawExerciseMat(82, 316),
          cues: drawMotionArrowVertical(356, 186, 282, !phase.isConcentric),
        },
        muscles,
        p,
      );
    },
    renderSecondary(phase, muscles) {
      const p = phase.p;
      const k = lerp(0.95, 0.16, p);
      return overheadFigure(
        {
          pelvisY: 196,
          thighK: [k, k],
          shinK: [k, k],
          handL: pt(204, 200),
          handR: pt(276, 200),
          elbowL: pt(208, 160),
          elbowR: pt(272, 160),
          cues: drawMotionArrowVertical(346, 210, 296, !phase.isConcentric),
        },
        muscles,
        p,
      );
    },
  },

  // 10. DEAD BUG (INSETO MORTO)
  {
    slug: 'dead-bug-core',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'frontal',
    muscles: { primary: ['transverso_abdominal', 'reto_abdominal'], secondary: ['obliquos', 'eretor_espinha'] },
    cues: {
      direction: 'Deitado com joelhos a 90° e braços ao alto, estenda braço e perna opostos mantendo a lombar fixa.',
      amplitude: 'Estenda quase até tocar o colchonete e retorne lentamente à posição de mesa.',
      handsAndFeet: 'Membro que não se move permanece estável a 90° apontando para o teto.',
      jointAndSpine: 'Pressão constante da lombar contra o colchonete — antiextensão pura do core.',
      commonErrorAlert: 'Evite descolar a lombar do solo ao estender a perna.',
    },
    renderPrimary(phase, muscles) {
      const p = phase.p;
      const hip = pt(236, 284);
      const shoulder = pt(162, 284);
      const nearArmDeg = lerp(-90, -172, p);
      const nearElb = polar(shoulder, 42, nearArmDeg);
      const nearHand = polar(nearElb, 40, nearArmDeg);
      const farAnkle = pt(lerp(286, 338, p), lerp(234, 282, p));
      const nearAnkle = pt(286, 234);
      const nearKnee = ikDir(hip, nearAnkle, THIGH, SHIN, { x: -0.4, y: -1 }).mid;
      const farKnee = ikDir(pt(hip.x, hip.y - 2), farAnkle, THIGH, SHIN, { x: -0.2, y: -1 }).mid;
      return assembleSideAthlete(
        {
          hip,
          shoulder,
          head: pt(132, 282),
          facing: 1,
          chestDir: { x: 0, y: -1 },
          legNear: { mid: nearKnee, end: nearAnkle, footAngleDeg: -60 },
          legFar: { prox: pt(hip.x, hip.y - 2), mid: farKnee, end: farAnkle, footAngleDeg: -20 },
          armNear: { mid: nearElb, end: nearHand },
          armFar: { prox: pt(shoulder.x, shoulder.y - 2), mid: pt(shoulder.x, shoulder.y - 42), end: pt(shoulder.x, shoulder.y - 82) },
          bgEquipment: drawExerciseMat(78, 324),
          cuesSvg:
            drawMotionArrowHorizontal(84, 158, 224, !phase.isConcentric) +
            drawMotionArrowHorizontal(284, 344, 214, phase.isConcentric),
        },
        muscles,
        p,
      );
    },
    renderSecondary(phase, muscles) {
      const p = phase.p;
      return overheadFigure(
        {
          pelvisY: 196,
          thighK: [0.35, lerp(0.35, 0.94, p)],
          shinK: [0.42, lerp(0.42, 0.94, p)],
          handL: pt(214, lerp(124, 54, p)),
          handR: pt(266, 124),
          elbowL: pt(214, lerp(122, 86, p)),
          elbowR: pt(266, 122),
          cues: drawMotionArrowVertical(346, 224, 294, phase.isConcentric),
        },
        muscles,
        p,
      );
    },
  },

  // 11. BIRD-DOG (QUATRO APOIOS ALTERNADO)
  {
    slug: 'bird-dog-core',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'posterior',
    muscles: { primary: ['multifidos', 'eretor_espinha', 'transverso_abdominal'], secondary: ['gluteos', 'deltoides', 'obliquos'] },
    cues: {
      direction: 'Em quatro apoios, estenda simultaneamente braço e perna opostos na horizontal e retorne.',
      amplitude: 'Extensão alinhada do punho ao calcanhar formando uma linha horizontal estável.',
      handsAndFeet: 'Mão de base sob o ombro e joelho de base sob o quadril.',
      jointAndSpine: 'Coluna neutra e pelve nivelada sem inclinar ou rodar para o lado.',
      commonErrorAlert: 'Evite levantar a perna acima da linha do quadril hiperestendendo a lombar.',
    },
    renderPrimary(phase, muscles) {
      const p = phase.p;
      const hip = pt(250, 232);
      const shoulder = pt(176, 230);
      const head = pt(146, 228);
      const armDeg = lerp(90, 180, p);
      const elbNear = polar(shoulder, 42, armDeg);
      const handNear = polar(elbNear, 40, armDeg);
      const legDeg = lerp(88, 2, p);
      const farKnee = polar(pt(hip.x, hip.y - 2), THIGH, legDeg);
      const farAnkle = polar(farKnee, SHIN, legDeg + (1 - p) * 86);
      return assembleSideAthlete(
        {
          hip,
          shoulder,
          head,
          headTiltDeg: 18,
          facing: -1,
          chestDir: { x: 0, y: 1 },
          legNear: { mid: pt(252, 286), end: pt(302, 292), footAngleDeg: 80 },
          legFar: { prox: pt(hip.x, hip.y - 2), mid: farKnee, end: farAnkle, footAngleDeg: 0 },
          armNear: { mid: elbNear, end: handNear },
          armFar: { prox: pt(shoulder.x + 6, shoulder.y - 2), mid: pt(182, 260), end: pt(182, 294) },
          bgEquipment: drawExerciseMat(82, 316),
          cuesSvg:
            drawAlignmentAxis(pt(96, 230), pt(354, 230), '#10B981') +
            drawMotionArrowHorizontal(102, 168, 204, !phase.isConcentric) +
            drawMotionArrowHorizontal(264, 348, 204, phase.isConcentric),
        },
        muscles,
        p,
      );
    },
    renderSecondary(phase, muscles) {
      const p = phase.p;
      return overheadFigure(
        {
          isBack: true,
          pelvisY: 196,
          thighK: [0.22, lerp(0.22, 0.96, p)],
          shinK: [0.35, lerp(0.35, 0.96, p)],
          handL: pt(214, lerp(118, 48, p)),
          handR: pt(266, 118),
          elbowL: pt(214, lerp(118, 84, p)),
          elbowR: pt(266, 118),
          cues: drawAlignmentAxis(pt(240, 48), pt(240, 296), '#10B981'),
        },
        muscles,
        p,
      );
    },
  },

  // 12. SUPERMAN NO SOLO
  {
    slug: 'superman-solo',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'posterior',
    muscles: { primary: ['eretor_espinha', 'multifidos'], secondary: ['gluteos', 'isquiotibiais', 'deltoides'] },
    cues: {
      direction: 'Deitado de bruços, eleve simultaneamente peito, braços e pernas estendidos e segure 1–2 s.',
      amplitude: 'Elevação moderada e controlada (~15–25 cm do solo) sem dor lombar.',
      handsAndFeet: 'Braços estendidos à frente e pernas unidas atrás com pontas dos pés alongadas.',
      jointAndSpine: 'Olhar voltado para o colchonete mantendo a cervical alinhada à coluna.',
      commonErrorAlert: 'Evite levantar a cabeça olhando para frente ou dar trancos bruscos.',
    },
    renderPrimary(phase, muscles) {
      const p = phase.p;
      const hip = pt(240, 288);
      const torsoDeg = lerp(180, 198, p);
      const shoulder = polar(hip, 74, torsoDeg);
      const head = polar(shoulder, 29, torsoDeg + 4);
      const armDeg = lerp(180, 208, p);
      const elbow = polar(shoulder, 42, armDeg);
      const hand = polar(elbow, 40, armDeg + 4);
      const legDeg = lerp(2, -18, p);
      const knee = polar(hip, THIGH, legDeg);
      const ankle = polar(knee, SHIN, legDeg - 2);
      return assembleSideAthlete(
        {
          hip,
          shoulder,
          head,
          headTiltDeg: 18,
          facing: -1,
          chestDir: { x: 0, y: 1 },
          legNear: { mid: knee, end: ankle, footAngleDeg: legDeg },
          armNear: { mid: elbow, end: hand },
          bgEquipment: drawExerciseMat(74, 332),
          cuesSvg:
            drawMotionArrowVertical(98, 240, 286, !phase.isConcentric) +
            drawMotionArrowVertical(366, 246, 288, !phase.isConcentric),
        },
        muscles,
        p,
      );
    },
    renderSecondary(phase, muscles) {
      const p = phase.p;
      return overheadFigure(
        {
          isBack: true,
          pelvisY: 196,
          torsoK: lerp(0.96, 0.84, p),
          thighK: [lerp(0.96, 0.86, p), lerp(0.96, 0.86, p)],
          shinK: [lerp(0.96, 0.86, p), lerp(0.96, 0.86, p)],
          handL: pt(218, lerp(46, 66, p)),
          handR: pt(262, lerp(46, 66, p)),
          elbowL: pt(216, lerp(82, 96, p)),
          elbowR: pt(264, lerp(82, 96, p)),
          cues: drawMotionArrowVertical(346, 120, 200, !phase.isConcentric),
        },
        muscles,
        p,
      );
    },
  },

  // 13. WOODCHOPPER NA POLIA (ROTAÇÃO DE TRONCO)
  {
    slug: 'woodchopper-polia',
    primaryPerspective: 'frontal',
    secondaryPerspective: 'lateral',
    muscles: { primary: ['obliquos'], secondary: ['reto_abdominal', 'transverso_abdominal', 'deltoides'] },
    cues: {
      direction: 'Com braços estendidos, puxe o cabo na diagonal rotacionando o tronco de cima para baixo.',
      amplitude: 'Das mãos acima de um ombro até a diagonal oposta junto ao quadril.',
      handsAndFeet: 'Pés afastados além dos ombros; giro controlado acompanhado pelo pé de trás.',
      jointAndSpine: 'Braços atuam como alavanca rígida; a força vem da rotação do tronco (core).',
      commonErrorAlert: 'Evite puxar dobrando os braços ou girar a lombar sem estabilizar o abdômen.',
    },
    renderPrimary(phase, muscles) {
      const p = phase.p;
      const sway = lerp(-12, 14, p);
      const handle = pt(lerp(168, 300, p), lerp(96, 206, p));
      return standFront(
        {
          sway,
          stance: 28,
          handL: pt(handle.x - 4, handle.y),
          handR: pt(handle.x + 4, handle.y),
          elbowL: pt(lerp(192, 260, p), lerp(112, 166, p)),
          elbowR: pt(lerp(212, 276, p), lerp(112, 166, p)),
          bg: drawCableTower(86, 62, handle, p, false) + shadow(240, 56),
          fg: () => drawCableHandle(handle, 'stirrup'),
          cues: drawMotionArrowHorizontal(174, 304, 72, phase.isConcentric),
        },
        muscles,
        p,
      );
    },
    renderSecondary(phase, muscles) {
      const p = phase.p;
      const hand = pt(lerp(272, 246, p), lerp(92, 204, p));
      return standSide(
        {
          ankleX: 224,
          lean: lerp(-6, 12, p),
          hand,
          elbowDir: { x: 0, y: 1 },
          bg: drawCableTower(340, 62, hand, p, true),
          fg: (j) => drawCableHandle(j.hand, 'stirrup'),
          cues: drawMotionArrowVertical(140, 96, 206, phase.isConcentric),
        },
        muscles,
        p,
      );
    },
  },

  // 14. EXTENSÃO LOMBAR NO BANCO ROMANO (45°)
  {
    slug: 'extensao-lombar-banco',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'posterior',
    muscles: { primary: ['eretor_espinha', 'multifidos'], secondary: ['gluteos', 'isquiotibiais'] },
    cues: {
      direction: 'Apoiado no banco romano, flexione o quadril à frente e estenda o tronco até alinhar com as pernas.',
      amplitude: 'Da flexão de ~75° até o alinhamento reto completo entre tronco e pernas (sem hiperestender).',
      handsAndFeet: 'Tornozelos presos nos rolos; almofada posicionada logo abaixo dos ossos do quadril.',
      jointAndSpine: 'Mãos cruzadas no peito; coluna neutra com contração firme dos glúteos no topo.',
      commonErrorAlert: 'Evite subir além da linha reta comprimindo as vértebras lombares.',
    },
    renderPrimary(phase, muscles) {
      const p = phase.p;
      const hip = pt(236, 188);
      const ankle = pt(154, 276);
      const knee = pt(194, 232);
      // Tronco parte dobrado para baixo (p=0) e estende até a diagonal reta das pernas (-44°) em p=1
      const torsoDeg = lerp(52, -44, p);
      const shoulder = polar(hip, 74, torsoDeg);
      const head = polar(shoulder, 29, torsoDeg - 4);
      const hand = pt(lerp(shoulder.x, hip.x, 0.35), lerp(shoulder.y, hip.y, 0.35) + 12);
      const arm = ikDir(shoulder, hand, 42, 40, { x: 0.2, y: 1 });
      const romanChair = `
        <line x1="146" y1="286" x2="246" y2="196" stroke="#64748B" stroke-width="9" stroke-linecap="round" />
        <line x1="168" y1="266" x2="168" y2="${FLOOR_Y}" stroke="#64748B" stroke-width="9" />
        <line x1="234" y1="206" x2="262" y2="${FLOOR_Y}" stroke="#64748B" stroke-width="9" />
        <rect x="218" y="188" width="28" height="16" rx="7" fill="#334155" stroke="#1E293B" stroke-width="1.2" />
        <circle cx="152" cy="270" r="8" fill="#1E293B" />
        ${shadow(212, 82)}
      `;
      return assembleSideAthlete(
        {
          hip,
          shoulder,
          head,
          facing: 1,
          chestDir: { x: 0.4, y: 0.9 },
          legNear: { mid: knee, end: ankle, footAngleDeg: 45 },
          armNear: { mid: arm.mid, end: arm.end },
          bgEquipment: romanChair,
          cuesSvg:
            drawAlignmentAxis(ankle, polar(hip, 100, -44), '#10B981') +
            drawMotionArrowVertical(336, 134, 252, !phase.isConcentric),
        },
        muscles,
        p,
      );
    },
    renderSecondary(phase, muscles) {
      const p = phase.p;
      const torsoLen = lerp(22, 76, p);
      const shY = 192 - torsoLen + 6;
      return standFront(
        {
          isBack: true,
          seatedY: 192,
          torsoLen,
          stance: 16,
          ankleL: pt(224, ANKLE_Y - 12),
          ankleR: pt(256, ANKLE_Y - 12),
          kneeLOverride: pt(224, 240),
          kneeROverride: pt(256, 240),
          handL: pt(232, shY + 26),
          handR: pt(248, shY + 26),
          elbowL: pt(208, shY + 30),
          elbowR: pt(272, shY + 30),
          bg: `<rect x="206" y="186" width="68" height="18" rx="6" fill="#334155" /><rect x="234" y="204" width="12" height="${FLOOR_Y - 204}" fill="#64748B" />`,
          cues: drawMotionArrowVertical(346, 118, 184, !phase.isConcentric),
        },
        muscles,
        p,
      );
    },
  },
];
