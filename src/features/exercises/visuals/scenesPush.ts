import {
  FLOOR_Y,
  assembleFrontBackAthlete,
  assembleSideAthlete,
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
  solveIK,
  type MuscleHighlightMap,
} from './anatomicalEngine.ts';
import type { ExerciseSceneDefinition } from './types.ts';

function drawInclineBenchSide(inclineDeg = 34, withRack = false): string {
  const rad = (inclineDeg * Math.PI) / 180;
  const hx = 248;
  const hy = 228;
  const backLen = 96;
  const topX = Math.round(hx - Math.cos(rad) * backLen);
  const topY = Math.round(hy - Math.sin(rad) * backLen);
  return `
    <g>
      <ellipse cx="235" cy="${FLOOR_Y + 2}" rx="95" ry="5" fill="#94A3B8" opacity="0.28" />
      ${
        withRack
          ? `<rect x="${topX + 20}" y="94" width="8" height="${FLOOR_Y - 94}" rx="2" fill="#64748B" stroke="#475569" stroke-width="1" />
             <path d="M ${topX + 28},116 L ${topX + 39},116 L ${topX + 39},109" fill="none" stroke="#1E293B" stroke-width="3" stroke-linecap="round" />`
          : ''
      }
      <line x1="${topX + 28}" y1="${topY + 22}" x2="${topX + 18}" y2="${FLOOR_Y}" stroke="#64748B" stroke-width="10" />
      <line x1="286" y1="236" x2="294" y2="${FLOOR_Y}" stroke="#64748B" stroke-width="10" />
      <line x1="${topX}" y1="${topY}" x2="${hx}" y2="${hy}" stroke="#334155" stroke-width="13" stroke-linecap="round" />
      <line x1="${hx}" y1="${hy}" x2="310" y2="${hy - 8}" stroke="#334155" stroke-width="13" stroke-linecap="round" />
      <circle cx="${hx}" cy="${hy}" r="5" fill="#94A3B8" />
    </g>
  `;
}

function drawSeatedBenchFront(cx = 240): string {
  return `
    <g>
      <ellipse cx="${cx}" cy="${FLOOR_Y + 2}" rx="56" ry="4.5" fill="#94A3B8" opacity="0.25" />
      <rect x="${cx - 21}" y="114" width="42" height="114" rx="8" fill="#334155" stroke="#1E293B" stroke-width="1.2" />
      <rect x="${cx - 38}" y="226" width="76" height="13" rx="5" fill="#475569" stroke="#1E293B" stroke-width="1.1" />
      <rect x="${cx - 7}" y="239" width="14" height="${FLOOR_Y - 239}" fill="#64748B" />
      <rect x="${cx - 24}" y="${FLOOR_Y - 5}" width="48" height="5" rx="2" fill="#1E293B" />
    </g>
  `;
}

function renderFrontBenchPress(
  p: number,
  isConcentric: boolean,
  muscles: MuscleHighlightMap,
  mode: 'barbell' | 'dumbbell',
  topY = 98,
  botY = 166,
): string {
  const handY = lerp(botY, topY, p);
  const spread = mode === 'barbell' ? 58 : lerp(54, 34, p);
  const shL = pt(214, 178);
  const shR = pt(266, 178);
  const hL = pt(240 - spread, handY);
  const hR = pt(240 + spread, handY);
  const ikL = solveIK(shL, hL, 42, 40, -1);
  const ikR = solveIK(shR, hR, 42, 40, 1);

  return assembleFrontBackAthlete(
    {
      pelvis: pt(240, 228),
      clavicle: pt(240, 172),
      head: pt(240, 146),
      halfShoulderWidth: 25,
      legL: { hip: pt(222, 232), knee: pt(204, 246), ankle: pt(202, 295) },
      legR: { hip: pt(258, 232), knee: pt(276, 246), ankle: pt(278, 295) },
      armL: { shoulder: shL, elbow: ikL.mid, hand: ikL.end },
      armR: { shoulder: shR, elbow: ikR.mid, hand: ikR.end },
      bgEquipment: drawSeatedBenchFront(240),
      fgEquipment:
        mode === 'barbell'
          ? drawBarbellFront(ikL.end, ikR.end, 17)
          : drawDumbbellSide(ikL.end, 0, 0.9) + drawDumbbellSide(ikR.end, 0, 0.9),
      cuesSvg: drawMotionArrowVertical(366, topY, botY, !isConcentric),
    },
    muscles,
    p,
  );
}

export const PUSH_SCENES: ExerciseSceneDefinition[] = [
  // 1. SUPINO RETO COM BARRA
  {
    slug: 'supino-reto-barra',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'frontal',
    muscles: { primary: ['peitoral'], secondary: ['triceps', 'deltoides'] },
    cues: {
      direction: 'Desça a barra de forma controlada ao meio do peito e empurre verticalmente.',
      amplitude: 'Toque suave na linha esternal até extensão firme sem hiperestender cotovelos.',
      handsAndFeet: 'Pegada pronada ~1,5x largura dos ombros; pés inteiros firmes no solo.',
      jointAndSpine: 'Escápulas retraídas no banco com curvatura lombar natural preservada.',
      commonErrorAlert: 'Evite abrir cotovelos a 90° (mantenha ~45–60°) ou quicar a barra no tórax.',
    },
    renderPrimary(phase, muscles) {
      // p=0: barra no topo (braços estendidos), p=0.5..1 -> p=1 no pico da fase?
      // No supino: Posição inicial = braços estendidos em cima; desce controlado e empurra!
      // Como p=0 é início e p=1 é pico de contração: para mostrar descida excêntrica -> subida concêntrica ou início embaixo/em cima:
      // Vamos usar barY = lerp(182, 118, phase.p) (de baixo no peito p=0 até contração completa p=1, ou vice-versa com arco natural)
      const hand = pt(lerp(202, 194, phase.p), lerp(180, 118, phase.p));
      const shoulder = pt(192, 206);
      const hip = pt(268, 208);
      const knee = pt(326, 218);
      const ankle = pt(336, 295);
      const ikArm = solveIK(shoulder, hand, 42, 40, 1);

      return assembleSideAthlete(
        {
          hip,
          shoulder,
          head: pt(154, 202),
          facing: 1,
          chestDir: { x: 0, y: -1 },
          legNear: { mid: knee, end: ankle },
          armNear: { mid: ikArm.mid, end: ikArm.end },
          bgEquipment: drawFlatBench(124, 220, 204, true),
          fgEquipment: drawBarbellSidePlate(ikArm.end, 20),
          cuesSvg: drawMotionArrowVertical(102, 118, 184, !phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
    renderSecondary(phase, muscles) {
      return renderFrontBenchPress(phase.p, phase.isConcentric, muscles, 'barbell', 102, 168);
    },
  },

  // 2. SUPINO RETO COM HALTERES
  {
    slug: 'supino-reto-halteres',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'frontal',
    muscles: { primary: ['peitoral'], secondary: ['triceps', 'deltoides'] },
    cues: {
      direction: 'Empurre os halteres para cima convergindo suavemente sobre a linha do peito.',
      amplitude: 'Halteres descem até a linha lateral do peitoral e sobem sem bater no topo.',
      handsAndFeet: 'Punhos neutros/firmes alinhados aos antebraços; pés plantados no chão.',
      jointAndSpine: 'Ombros encaixados para baixo e para trás contra o estofado.',
      commonErrorAlert: 'Evite bater os halteres no topo ou perder o apoio das escápulas.',
    },
    renderPrimary(phase, muscles) {
      const shoulder = pt(192, 206);
      const hip = pt(268, 208);
      const hand = pt(lerp(204, 196, phase.p), lerp(184, 118, phase.p));
      const ikArm = solveIK(shoulder, hand, 42, 40, 1);
      return assembleSideAthlete(
        {
          hip,
          shoulder,
          head: pt(154, 202),
          facing: 1,
          chestDir: { x: 0, y: -1 },
          legNear: { mid: pt(326, 218), end: pt(336, 295) },
          armNear: { mid: ikArm.mid, end: ikArm.end },
          bgEquipment: drawFlatBench(124, 220, 204, false),
          fgEquipment: drawDumbbellSide(ikArm.end, 0),
          cuesSvg: drawMotionArrowVertical(102, 118, 186, !phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
    renderSecondary(phase, muscles) {
      return renderFrontBenchPress(phase.p, phase.isConcentric, muscles, 'dumbbell', 102, 170);
    },
  },

  // 3. SUPINO MÁQUINA ARTICULADO
  {
    slug: 'supino-maquina-articulado',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'frontal',
    muscles: { primary: ['peitoral'], secondary: ['triceps', 'deltoides'] },
    cues: {
      direction: 'Empurre as manoplas à frente mantendo as costas coladas no encosto.',
      amplitude: 'Deixe as mãos retornarem até a linha do peito e estenda à frente.',
      handsAndFeet: 'Manoplas na altura média do peitoral; pés apoiados com firmeza.',
      jointAndSpine: 'Cabeça, coluna torácica e quadril estáveis no banco vertical.',
      commonErrorAlert: 'Evite desencostar os ombros do banco ao finalizar a extensão.',
    },
    renderPrimary(phase, muscles) {
      const hip = pt(196, 218);
      const shoulder = pt(190, 146);
      const hand = pt(lerp(222, 272, phase.p), lerp(156, 150, phase.p));
      const ikArm = solveIK(shoulder, hand, 42, 40, -1);
      const pivot = pt(164, 96);
      const machineBg = `
        <rect x="144" y="82" width="18" height="${FLOOR_Y - 82}" rx="3" fill="#CBD5E1" stroke="#64748B" stroke-width="1.3" />
        <rect x="147" y="${Math.round(FLOOR_Y - 62 - phase.p * 26)}" width="12" height="24" rx="2" fill="#1E293B" />
        <rect x="166" y="120" width="13" height="104" rx="5" fill="#334155" />
        <rect x="166" y="224" width="68" height="13" rx="5" fill="#334155" />
        <rect x="192" y="237" width="12" height="${FLOOR_Y - 237}" fill="#64748B" />
      `;
      const leverFg = `
        <line x1="${pivot.x}" y1="${pivot.y}" x2="${ikArm.end.x}" y2="${ikArm.end.y}" stroke="#64748B" stroke-width="5" stroke-linecap="round" />
        <circle cx="${pivot.x}" cy="${pivot.y}" r="5" fill="#1E293B" />
        <circle cx="${ikArm.end.x}" cy="${ikArm.end.y}" r="5.5" fill="#0F172A" />
      `;
      return assembleSideAthlete(
        {
          hip,
          shoulder,
          head: pt(194, 114),
          facing: 1,
          chestDir: { x: 1, y: 0 },
          legNear: { mid: pt(252, 224), end: pt(262, 295) },
          armNear: { mid: ikArm.mid, end: ikArm.end },
          bgEquipment: machineBg,
          fgEquipment: leverFg,
          cuesSvg: drawMotionArrowHorizontal(218, 286, 108, phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
    renderSecondary(phase, muscles) {
      return renderFrontBenchPress(phase.p, phase.isConcentric, muscles, 'dumbbell', 142, 174);
    },
  },

  // 4. SUPINO INCLINADO COM HALTERES
  {
    slug: 'supino-inclinado-halteres',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'frontal',
    muscles: { primary: ['peitoral'], secondary: ['deltoides', 'triceps'] },
    cues: {
      direction: 'Empurre os halteres verticalmente acima da porção clavicular do peito.',
      amplitude: 'Desça até os halteres alinharem com a parte alta do peitoral.',
      handsAndFeet: 'Banco ajustado entre 30° e 45°; pés firmes para estabilidade.',
      jointAndSpine: 'Escápulas retraídas contra o encosto inclinado.',
      commonErrorAlert: 'Evite inclinar o banco acima de 45° para não transferir tudo aos ombros.',
    },
    renderPrimary(phase, muscles) {
      const hip = pt(244, 214);
      const shoulder = pt(182, 172);
      const hand = pt(lerp(196, 192, phase.p), lerp(156, 94, phase.p));
      const ikArm = solveIK(shoulder, hand, 42, 40, 1);
      return assembleSideAthlete(
        {
          hip,
          shoulder,
          head: pt(154, 150),
          facing: 1,
          chestDir: { x: 0.55, y: -0.83 },
          legNear: { mid: pt(302, 218), end: pt(314, 295) },
          armNear: { mid: ikArm.mid, end: ikArm.end },
          bgEquipment: drawInclineBenchSide(34, false),
          fgEquipment: drawDumbbellSide(ikArm.end, -10),
          cuesSvg: drawMotionArrowVertical(110, 92, 164, !phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
    renderSecondary(phase, muscles) {
      return renderFrontBenchPress(phase.p, phase.isConcentric, muscles, 'dumbbell', 90, 156);
    },
  },

  // 5. SUPINO INCLINADO COM BARRA
  {
    slug: 'supino-inclinado-barra',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'frontal',
    muscles: { primary: ['peitoral'], secondary: ['deltoides', 'triceps'] },
    cues: {
      direction: 'Desça a barra até a parte superior do peitoral (abaixo da clavícula) e empurre.',
      amplitude: 'Toque controlado no peito alto até extensão completa dos braços.',
      handsAndFeet: 'Pegada pronada ligeiramente mais larga que os ombros.',
      jointAndSpine: 'Antebraços verticais sob a barra durante toda a trajetória.',
      commonErrorAlert: 'Evite descer a barra sobre o pescoço ou abrir cotovelos excessivamente.',
    },
    renderPrimary(phase, muscles) {
      const hip = pt(244, 214);
      const shoulder = pt(182, 172);
      const hand = pt(lerp(198, 192, phase.p), lerp(154, 94, phase.p));
      const ikArm = solveIK(shoulder, hand, 42, 40, 1);
      return assembleSideAthlete(
        {
          hip,
          shoulder,
          head: pt(154, 150),
          facing: 1,
          chestDir: { x: 0.55, y: -0.83 },
          legNear: { mid: pt(302, 218), end: pt(314, 295) },
          armNear: { mid: ikArm.mid, end: ikArm.end },
          bgEquipment: drawInclineBenchSide(34, true),
          fgEquipment: drawBarbellSidePlate(ikArm.end, 19),
          cuesSvg: drawMotionArrowVertical(110, 92, 164, !phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
    renderSecondary(phase, muscles) {
      return renderFrontBenchPress(phase.p, phase.isConcentric, muscles, 'barbell', 90, 156);
    },
  },

  // 6. SUPINO DECLINADO COM BARRA
  {
    slug: 'supino-declinado-barra',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'frontal',
    muscles: { primary: ['peitoral'], secondary: ['triceps', 'deltoides'] },
    cues: {
      direction: 'Desça a barra até a linha inferior do esterno e empurre na vertical.',
      amplitude: 'Controle total na descida até tocar suavemente a base do peitoral.',
      handsAndFeet: 'Tornozelos travados nos rolos de apoio; pegada pronada firme.',
      jointAndSpine: 'Cabeça apoiada no banco declinado sem elevar o pescoço.',
      commonErrorAlert: 'Evite soltar o peso rápido ou desalinhar a barra em direção ao rosto.',
    },
    renderPrimary(phase, muscles) {
      const shoulder = pt(186, 206);
      const hip = pt(260, 188);
      const knee = pt(304, 170);
      const ankle = pt(318, 216);
      const hand = pt(lerp(206, 200, phase.p), lerp(176, 114, phase.p));
      const ikArm = solveIK(shoulder, hand, 42, 40, 1);
      const declineBench = `
        <ellipse cx="236" cy="${FLOOR_Y + 2}" rx="95" ry="5" fill="#94A3B8" opacity="0.28" />
        <rect x="168" y="104" width="8" height="${FLOOR_Y - 104}" rx="2" fill="#64748B" />
        <line x1="150" y1="224" x2="294" y2="188" stroke="#334155" stroke-width="13" stroke-linecap="round" />
        <line x1="294" y1="188" x2="322" y2="220" stroke="#475569" stroke-width="9" stroke-linecap="round" />
        <circle cx="304" cy="178" r="7" fill="#1E293B" />
        <circle cx="320" cy="218" r="7" fill="#1E293B" />
        <rect x="274" y="196" width="11" height="${FLOOR_Y - 196}" fill="#64748B" />
      `;
      return assembleSideAthlete(
        {
          hip,
          shoulder,
          head: pt(150, 212),
          facing: 1,
          chestDir: { x: -0.22, y: -0.97 },
          legNear: { mid: knee, end: ankle },
          armNear: { mid: ikArm.mid, end: ikArm.end },
          bgEquipment: declineBench,
          fgEquipment: drawBarbellSidePlate(ikArm.end, 19),
          cuesSvg: drawMotionArrowVertical(108, 114, 180, !phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
    renderSecondary(phase, muscles) {
      return renderFrontBenchPress(phase.p, phase.isConcentric, muscles, 'barbell', 112, 174);
    },
  },

  // 7. CRUCIFIXO NA MÁQUINA (PECK DECK)
  {
    slug: 'crucifixo-maquina-peck-deck',
    primaryPerspective: 'frontal',
    secondaryPerspective: 'lateral',
    muscles: { primary: ['peitoral'], secondary: ['deltoides'] },
    cues: {
      direction: 'Feche os braços em arco amplo à frente do peito como se abraçasse um tronco.',
      amplitude: 'Alongue até a linha do tronco e una as hastes no centro com pausa de 1s.',
      handsAndFeet: 'Cotovelos levemente semiflexionados na linha média do peitoral.',
      jointAndSpine: 'Coluna totalmente apoiada no encosto sem projetar ombros à frente.',
      commonErrorAlert: 'Evite jogar as costas para frente ou deixar os pesos baterem na volta.',
    },
    renderPrimary(phase, muscles) {
      const shL = pt(215, 150);
      const shR = pt(265, 150);
      const hL = pt(lerp(144, 226, phase.p), 156);
      const hR = pt(lerp(336, 254, phase.p), 156);
      const ikL = solveIK(shL, hL, 42, 40, 1);
      const ikR = solveIK(shR, hR, 42, 40, -1);
      const machineTop = `
        <rect x="150" y="38" width="180" height="10" rx="4" fill="#475569" />
        <line x1="168" y1="48" x2="${ikL.end.x}" y2="${ikL.end.y}" stroke="#64748B" stroke-width="4.5" />
        <line x1="312" y1="48" x2="${ikR.end.x}" y2="${ikR.end.y}" stroke="#64748B" stroke-width="4.5" />
        ${drawSeatedBenchFront(240)}
      `;
      return assembleFrontBackAthlete(
        {
          pelvis: pt(240, 224),
          clavicle: pt(240, 144),
          head: pt(240, 114),
          halfShoulderWidth: 24,
          legL: { hip: pt(224, 228), knee: pt(214, 250), ankle: pt(214, 295) },
          legR: { hip: pt(256, 228), knee: pt(266, 250), ankle: pt(266, 295) },
          armL: { shoulder: shL, elbow: ikL.mid, hand: ikL.end },
          armR: { shoulder: shR, elbow: ikR.mid, hand: ikR.end },
          bgEquipment: machineTop,
          fgEquipment: `<rect x="${ikL.end.x - 4}" y="142" width="8" height="26" rx="3" fill="#0F172A" />
                        <rect x="${ikR.end.x - 4}" y="142" width="8" height="26" rx="3" fill="#0F172A" />`,
          cuesSvg:
            drawMotionArrowHorizontal(148, 218, 92, phase.isConcentric) +
            drawMotionArrowHorizontal(262, 332, 92, !phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
    renderSecondary(phase, muscles) {
      const hip = pt(196, 218);
      const shoulder = pt(192, 148);
      const hand = pt(lerp(186, 268, phase.p), 154);
      const ikArm = solveIK(shoulder, hand, 42, 40, -1);
      return assembleSideAthlete(
        {
          hip,
          shoulder,
          head: pt(194, 116),
          facing: 1,
          chestDir: { x: 1, y: 0 },
          legNear: { mid: pt(252, 224), end: pt(260, 295) },
          armNear: { mid: ikArm.mid, end: ikArm.end },
          bgEquipment: `<rect x="164" y="42" width="16" height="${FLOOR_Y - 42}" fill="#64748B" />
                        <rect x="178" y="122" width="12" height="102" rx="4" fill="#334155" />
                        <rect x="178" y="224" width="66" height="12" rx="4" fill="#334155" />`,
          fgEquipment: `<line x1="180" y1="50" x2="${ikArm.end.x}" y2="${ikArm.end.y}" stroke="#64748B" stroke-width="4" />`,
          cuesSvg: drawMotionArrowHorizontal(198, 274, 108, phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
  },

  // 8. CRUCIFIXO RETO COM HALTERES
  {
    slug: 'crucifixo-reto-halteres',
    primaryPerspective: 'frontal',
    secondaryPerspective: 'lateral',
    muscles: { primary: ['peitoral'], secondary: ['deltoides'] },
    cues: {
      direction: 'Abra os braços em grande arco lateral e feche sobre o centro do peito.',
      amplitude: 'Desça até sentir alongamento peitoral seguro na linha do tronco.',
      handsAndFeet: 'Palmas voltadas uma para a outra (pegada neutra); pés firmes no piso.',
      jointAndSpine: 'Mantenha ângulo fixo de ~15–20° nos cotovelos durante todo o arco.',
      commonErrorAlert: 'Evite dobrar demais os cotovelos transformando o movimento em supino.',
    },
    renderPrimary(phase, muscles) {
      const shL = pt(214, 182);
      const shR = pt(266, 182);
      const ang = lerp(0.1, 1.38, phase.p);
      const reach = 74;
      const hL = pt(shL.x - Math.cos(ang) * reach, shL.y - Math.sin(ang) * reach);
      const hR = pt(shR.x + Math.cos(ang) * reach, shR.y - Math.sin(ang) * reach);
      const ikL = solveIK(shL, hL, 42, 40, -1);
      const ikR = solveIK(shR, hR, 42, 40, 1);

      return assembleFrontBackAthlete(
        {
          pelvis: pt(240, 232),
          clavicle: pt(240, 176),
          head: pt(240, 150),
          halfShoulderWidth: 25,
          legL: { hip: pt(222, 236), knee: pt(204, 248), ankle: pt(202, 295) },
          legR: { hip: pt(258, 236), knee: pt(276, 248), ankle: pt(278, 295) },
          armL: { shoulder: shL, elbow: ikL.mid, hand: ikL.end },
          armR: { shoulder: shR, elbow: ikR.mid, hand: ikR.end },
          bgEquipment: drawSeatedBenchFront(240),
          fgEquipment:
            drawDumbbellSide(ikL.end, lerp(0, 75, phase.p), 0.88) +
            drawDumbbellSide(ikR.end, lerp(0, -75, phase.p), 0.88),
          cuesSvg:
            drawMotionArrowHorizontal(138, 214, 92, phase.isConcentric) +
            drawMotionArrowHorizontal(266, 342, 92, !phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
    renderSecondary(phase, muscles) {
      const shoulder = pt(192, 206);
      const hip = pt(268, 208);
      const hand = pt(198, lerp(198, 122, phase.p));
      const ikArm = solveIK(shoulder, hand, 42, 40, 1);
      return assembleSideAthlete(
        {
          hip,
          shoulder,
          head: pt(154, 202),
          facing: 1,
          chestDir: { x: 0, y: -1 },
          legNear: { mid: pt(326, 218), end: pt(336, 295) },
          armNear: { mid: ikArm.mid, end: ikArm.end },
          bgEquipment: drawFlatBench(124, 220, 204, false),
          fgEquipment: drawDumbbellSide(ikArm.end, 90),
          cuesSvg: drawMotionArrowVertical(104, 120, 198, !phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
  },

  // 9. CRUCIFIXO INCLINADO COM HALTERES
  {
    slug: 'crucifixo-inclinado-halteres',
    primaryPerspective: 'frontal',
    secondaryPerspective: 'lateral',
    muscles: { primary: ['peitoral'], secondary: ['deltoides'] },
    cues: {
      direction: 'Abra em arco amplo no banco inclinado e feche acima do peitoral superior.',
      amplitude: 'Alongamento controlado até a linha dos ombros e contração no topo.',
      handsAndFeet: 'Banco a 30–35°; pegada neutra com cotovelos semiflexionados.',
      jointAndSpine: 'Escápulas firmes no encosto durante toda a abertura.',
      commonErrorAlert: 'Evite descer os halteres além da linha segura da cápsula do ombro.',
    },
    renderPrimary(phase, muscles) {
      const shL = pt(214, 168);
      const shR = pt(266, 168);
      const ang = lerp(0.14, 1.4, phase.p);
      const reach = 74;
      const hL = pt(shL.x - Math.cos(ang) * reach, shL.y - Math.sin(ang) * reach);
      const hR = pt(shR.x + Math.cos(ang) * reach, shR.y - Math.sin(ang) * reach);
      const ikL = solveIK(shL, hL, 42, 40, -1);
      const ikR = solveIK(shR, hR, 42, 40, 1);

      return assembleFrontBackAthlete(
        {
          pelvis: pt(240, 228),
          clavicle: pt(240, 162),
          head: pt(240, 134),
          halfShoulderWidth: 25,
          legL: { hip: pt(222, 232), knee: pt(206, 248), ankle: pt(204, 295) },
          legR: { hip: pt(258, 232), knee: pt(274, 248), ankle: pt(276, 295) },
          armL: { shoulder: shL, elbow: ikL.mid, hand: ikL.end },
          armR: { shoulder: shR, elbow: ikR.mid, hand: ikR.end },
          bgEquipment: drawSeatedBenchFront(240),
          fgEquipment:
            drawDumbbellSide(ikL.end, lerp(0, 72, phase.p), 0.88) +
            drawDumbbellSide(ikR.end, lerp(0, -72, phase.p), 0.88),
          cuesSvg:
            drawMotionArrowHorizontal(138, 214, 82, phase.isConcentric) +
            drawMotionArrowHorizontal(266, 342, 82, !phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
    renderSecondary(phase, muscles) {
      const hip = pt(244, 214);
      const shoulder = pt(182, 172);
      const hand = pt(196, lerp(176, 98, phase.p));
      const ikArm = solveIK(shoulder, hand, 42, 40, 1);
      return assembleSideAthlete(
        {
          hip,
          shoulder,
          head: pt(154, 150),
          facing: 1,
          chestDir: { x: 0.55, y: -0.83 },
          legNear: { mid: pt(302, 218), end: pt(314, 295) },
          armNear: { mid: ikArm.mid, end: ikArm.end },
          bgEquipment: drawInclineBenchSide(34, false),
          fgEquipment: drawDumbbellSide(ikArm.end, 85),
          cuesSvg: drawMotionArrowVertical(110, 96, 176, !phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
  },

  // 10. CROSSOVER NA POLIA ALTA
  {
    slug: 'crossover-polia-alta',
    primaryPerspective: 'frontal',
    secondaryPerspective: 'lateral',
    muscles: { primary: ['peitoral'], secondary: ['deltoides', 'reto_abdominal'] },
    cues: {
      direction: 'Traga os cabos das polias altas em arco descendente até se encontrarem à frente.',
      amplitude: 'Alongamento controlado no alto até contração máxima à frente do quadril/peito baixo.',
      handsAndFeet: 'Base semi-afastada (um pé levemente à frente) para equilíbrio do tronco.',
      jointAndSpine: 'Tronco levemente inclinado (~15°) e core firme sem balançar.',
      commonErrorAlert: 'Evite usar impulso do tronco ou esticar totalmente os cotovelos.',
    },
    renderPrimary(phase, muscles) {
      const shL = pt(216, 118);
      const shR = pt(264, 118);
      const hL = pt(lerp(144, 229, phase.p), lerp(126, 186, phase.p));
      const hR = pt(lerp(336, 251, phase.p), lerp(126, 186, phase.p));
      const ikL = solveIK(shL, hL, 42, 40, 1);
      const ikR = solveIK(shR, hR, 42, 40, -1);
      const towers =
        drawCableTower(64, 46, ikL.end, phase.p, false) +
        drawCableTower(398, 46, ikR.end, phase.p, true) +
        `<rect x="64" y="20" width="352" height="8" rx="3" fill="#475569" />`;

      return assembleFrontBackAthlete(
        {
          pelvis: pt(240, 192),
          clavicle: pt(240, 112),
          head: pt(240, 82),
          halfShoulderWidth: 23,
          legL: { hip: pt(226, 196), knee: pt(222, 246), ankle: pt(220, 295) },
          legR: { hip: pt(254, 196), knee: pt(258, 246), ankle: pt(260, 295) },
          armL: { shoulder: shL, elbow: ikL.mid, hand: ikL.end },
          armR: { shoulder: shR, elbow: ikR.mid, hand: ikR.end },
          bgEquipment: towers,
          cuesSvg:
            drawMotionArrowHorizontal(150, 218, 222, phase.isConcentric) +
            drawMotionArrowHorizontal(262, 330, 222, !phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
    renderSecondary(phase, muscles) {
      const hip = pt(222, 194);
      const shoulder = pt(234, 118);
      const hand = pt(lerp(202, 276, phase.p), lerp(118, 182, phase.p));
      const ikArm = solveIK(shoulder, hand, 42, 40, -1);
      return assembleSideAthlete(
        {
          hip,
          shoulder,
          head: pt(240, 88),
          facing: 1,
          chestDir: { x: 0.98, y: 0.16 },
          legNear: { mid: pt(248, 244), end: pt(256, 295) },
          legFar: { prox: hip, mid: pt(208, 246), end: pt(196, 295) },
          armNear: { mid: ikArm.mid, end: ikArm.end },
          bgEquipment: drawCableTower(122, 46, ikArm.end, phase.p, false),
          cuesSvg: drawMotionArrowHorizontal(204, 282, 74, phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
  },

  // 11. CROSSOVER NA POLIA BAIXA
  {
    slug: 'crossover-polia-baixa',
    primaryPerspective: 'frontal',
    secondaryPerspective: 'lateral',
    muscles: { primary: ['peitoral'], secondary: ['deltoides'] },
    cues: {
      direction: 'Eleve os cabos de baixo para cima convergindo na altura da parte alta do peito.',
      amplitude: 'Das laterais das coxas até a linha clavicular com contração no topo.',
      handsAndFeet: 'Pegada supinada nas alças; base firme na largura dos ombros.',
      jointAndSpine: 'Peito aberto e escápulas estabilizadas sem encolher trapézio.',
      commonErrorAlert: 'Evite dobrar os cotovelos como uma rosca bíceps ou inclinar o tronco para trás.',
    },
    renderPrimary(phase, muscles) {
      const shL = pt(216, 118);
      const shR = pt(264, 118);
      const hL = pt(lerp(154, 226, phase.p), lerp(206, 126, phase.p));
      const hR = pt(lerp(326, 254, phase.p), lerp(206, 126, phase.p));
      const ikL = solveIK(shL, hL, 42, 40, -1);
      const ikR = solveIK(shR, hR, 42, 40, 1);
      const towers =
        drawCableTower(64, 276, ikL.end, phase.p, false) +
        drawCableTower(398, 276, ikR.end, phase.p, true) +
        `<rect x="64" y="20" width="352" height="8" rx="3" fill="#475569" />`;

      return assembleFrontBackAthlete(
        {
          pelvis: pt(240, 192),
          clavicle: pt(240, 112),
          head: pt(240, 82),
          halfShoulderWidth: 23,
          legL: { hip: pt(226, 196), knee: pt(222, 246), ankle: pt(220, 295) },
          legR: { hip: pt(254, 196), knee: pt(258, 246), ankle: pt(260, 295) },
          armL: { shoulder: shL, elbow: ikL.mid, hand: ikL.end },
          armR: { shoulder: shR, elbow: ikR.mid, hand: ikR.end },
          bgEquipment: towers,
          cuesSvg: drawMotionArrowVertical(126, 124, 206, !phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
    renderSecondary(phase, muscles) {
      const hip = pt(224, 194);
      const shoulder = pt(228, 118);
      const hand = pt(lerp(220, 286, phase.p), lerp(200, 126, phase.p));
      const ikArm = solveIK(shoulder, hand, 42, 40, 1);
      return assembleSideAthlete(
        {
          hip,
          shoulder,
          head: pt(232, 88),
          facing: 1,
          chestDir: { x: 1, y: 0 },
          legNear: { mid: pt(242, 244), end: pt(248, 295) },
          armNear: { mid: ikArm.mid, end: ikArm.end },
          bgEquipment: drawCableTower(128, 276, ikArm.end, phase.p, false),
          cuesSvg: drawMotionArrowVertical(336, 122, 202, !phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
  },

  // 12. FLEXÃO DE BRAÇOS
  {
    slug: 'flexao-de-bracos',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'frontal',
    muscles: { primary: ['peitoral'], secondary: ['triceps', 'deltoides', 'reto_abdominal'] },
    cues: {
      direction: 'Desça o corpo em bloco único até o peito aproximar do solo e empurre.',
      amplitude: 'Peito a ~3–5 cm do colchonete até extensão firme dos braços.',
      handsAndFeet: 'Mãos pouco além da largura dos ombros; pontas dos pés firmes.',
      jointAndSpine: 'Linha reta contínua entre cabeça, tronco, quadril e tornozelos.',
      commonErrorAlert: 'Evite deixar o quadril cair (hiperextensão lombar) ou abrir cotovelos a 90°.',
    },
    renderPrimary(phase, muscles) {
      // p=0: baixo próximo do solo -> p=1: empurrada completa em prancha alta
      const hand = pt(164, 292);
      const ankle = pt(356, 288);
      const shoulder = pt(lerp(168, 164, phase.p), lerp(258, 212, phase.p));
      const hip = pt(lerp(262, 260, phase.p), lerp(272, 248, phase.p));
      const knee = pt(lerp(310, 309, phase.p), lerp(280, 268, phase.p));
      const ikArm = solveIK(shoulder, hand, 42, 40, -1);
      const headP = pt(shoulder.x - 28, shoulder.y - 8);

      return assembleSideAthlete(
        {
          hip,
          shoulder,
          head: headP,
          headTiltDeg: 18,
          facing: -1,
          chestDir: { x: -0.25, y: 0.96 },
          legNear: { mid: knee, end: ankle, footAngleDeg: -65 },
          armNear: { mid: ikArm.mid, end: ikArm.end },
          bgEquipment: drawExerciseMat(86, 312),
          cuesSvg:
            drawAlignmentAxis(headP, ankle, '#10B981') +
            drawMotionArrowVertical(104, 204, 266, !phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
    renderSecondary(phase, muscles) {
      const bodyY = lerp(252, 208, phase.p);
      const shL = pt(212, bodyY);
      const shR = pt(268, bodyY);
      const hL = pt(186, 294);
      const hR = pt(294, 294);
      const ikL = solveIK(shL, hL, 42, 40, -1);
      const ikR = solveIK(shR, hR, 42, 40, 1);
      return assembleFrontBackAthlete(
        {
          pelvis: pt(240, bodyY + 18),
          clavicle: pt(240, bodyY - 4),
          head: pt(240, bodyY - 22),
          halfShoulderWidth: 26,
          legL: { hip: pt(228, bodyY + 20), knee: pt(228, 268), ankle: pt(228, 294) },
          legR: { hip: pt(252, bodyY + 20), knee: pt(252, 268), ankle: pt(252, 294) },
          armL: { shoulder: shL, elbow: ikL.mid, hand: ikL.end },
          armR: { shoulder: shR, elbow: ikR.mid, hand: ikR.end },
          bgEquipment: drawExerciseMat(120, 240),
          cuesSvg: drawMotionArrowVertical(350, 200, 264, !phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
  },

  // 13. FLEXÃO INCLINADA NO BANCO
  {
    slug: 'flexao-inclinada-banco',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'frontal',
    muscles: { primary: ['peitoral'], secondary: ['triceps', 'deltoides', 'reto_abdominal'] },
    cues: {
      direction: 'Apoie as mãos na borda firme do banco, desça o peito até a borda e empurre.',
      amplitude: 'Toque leve do esterno na quina estofada até extensão completa.',
      handsAndFeet: 'Mãos afastadas pouco além dos ombros; pés firmes no chão.',
      jointAndSpine: 'Abdômen e glúteos contraídos mantendo prancha diagonal reta.',
      commonErrorAlert: 'Evite projetar o pescoço ou deixar a lombar afundar na descida.',
    },
    renderPrimary(phase, muscles) {
      const hand = pt(172, 220);
      const ankle = pt(356, 293);
      const shoulder = pt(lerp(178, 192, phase.p), lerp(202, 154, phase.p));
      const hip = pt(lerp(268, 276, phase.p), lerp(248, 224, phase.p));
      const knee = pt(lerp(312, 316, phase.p), lerp(271, 259, phase.p));
      const ikArm = solveIK(shoulder, hand, 42, 40, -1);
      const headP = pt(shoulder.x - 24, shoulder.y - 16);

      return assembleSideAthlete(
        {
          hip,
          shoulder,
          head: headP,
          facing: -1,
          chestDir: { x: -0.5, y: 0.86 },
          legNear: { mid: knee, end: ankle, footAngleDeg: -50 },
          armNear: { mid: ikArm.mid, end: ikArm.end },
          bgEquipment: drawFlatBench(92, 222, 96, false),
          cuesSvg:
            drawAlignmentAxis(headP, ankle, '#10B981') +
            drawMotionArrowVertical(114, 144, 204, !phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
    renderSecondary(phase, muscles) {
      return renderFrontBenchPress(phase.p, phase.isConcentric, muscles, 'dumbbell', 140, 192);
    },
  },

  // 14. PARALELAS (MERGULHO NAS BARRAS)
  {
    slug: 'paralelas-peito-triceps',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'frontal',
    muscles: { primary: ['peitoral', 'triceps'], secondary: ['deltoides'] },
    cues: {
      direction: 'Incline levemente o tronco à frente, flexione os cotovelos até ~90° e empurre.',
      amplitude: 'Ombros alinhados aos cotovelos na base até extensão completa no topo.',
      handsAndFeet: 'Pegada neutra firme nas barras paralelas; joelhos flexionados e cruzados.',
      jointAndSpine: 'Escápulas deprimidas (ombros longe das orelhas) durante toda a série.',
      commonErrorAlert: 'Evite descer além da mobilidade segura da cápsula anterior do ombro.',
    },
    renderPrimary(phase, muscles) {
      const hand = pt(234, 166);
      const dy = lerp(42, 0, phase.p);
      const shoulder = pt(238, 108 + dy);
      const hip = pt(214, 178 + dy);
      const knee = pt(218, 232 + dy);
      const ankle = pt(190, 266 + dy * 0.7);
      const ikArm = solveIK(shoulder, hand, 42, 40, -1);
      const dipBars = `
        <ellipse cx="234" cy="${FLOOR_Y + 2}" rx="68" ry="4.5" fill="#94A3B8" opacity="0.26" />
        <rect x="188" y="168" width="11" height="${FLOOR_Y - 168}" fill="#64748B" />
        <rect x="274" y="168" width="11" height="${FLOOR_Y - 168}" fill="#64748B" />
        <rect x="180" y="162" width="112" height="9" rx="4.5" fill="#334155" stroke="#0F172A" stroke-width="1.2" />
      `;
      return assembleSideAthlete(
        {
          hip,
          shoulder,
          head: pt(shoulder.x + 12, shoulder.y - 24),
          facing: 1,
          chestDir: { x: 0.94, y: 0.32 },
          legNear: { mid: knee, end: ankle },
          armNear: { mid: ikArm.mid, end: ikArm.end },
          bgEquipment: dipBars,
          cuesSvg: drawMotionArrowVertical(324, 104, 162, !phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
    renderSecondary(phase, muscles) {
      const dy = lerp(40, 0, phase.p);
      const shL = pt(215, 108 + dy);
      const shR = pt(265, 108 + dy);
      const hL = pt(196, 164);
      const hR = pt(284, 164);
      const ikL = solveIK(shL, hL, 42, 40, -1);
      const ikR = solveIK(shR, hR, 42, 40, 1);
      const bars = `
        <rect x="191" y="164" width="10" height="${FLOOR_Y - 164}" fill="#64748B" />
        <rect x="279" y="164" width="10" height="${FLOOR_Y - 164}" fill="#64748B" />
      `;
      return assembleFrontBackAthlete(
        {
          pelvis: pt(240, 182 + dy),
          clavicle: pt(240, 104 + dy),
          head: pt(240, 76 + dy),
          halfShoulderWidth: 24,
          legL: { hip: pt(228, 186 + dy), knee: pt(228, 234 + dy), ankle: pt(234, 266 + dy * 0.6) },
          legR: { hip: pt(252, 186 + dy), knee: pt(252, 234 + dy), ankle: pt(246, 266 + dy * 0.6) },
          armL: { shoulder: shL, elbow: ikL.mid, hand: ikL.end },
          armR: { shoulder: shR, elbow: ikR.mid, hand: ikR.end },
          bgEquipment: bars,
          cuesSvg: drawMotionArrowVertical(336, 98, 158, !phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
  },

  // ================= OMBROS (7) =================

  // 15. DESENVOLVIMENTO DE OMBROS COM HALTERES
  {
    slug: 'desenvolvimento-ombros-halteres',
    primaryPerspective: 'frontal',
    secondaryPerspective: 'lateral',
    muscles: { primary: ['deltoides'], secondary: ['triceps', 'trapezio'] },
    cues: {
      direction: 'Empurre os halteres da linha das orelhas até acima da cabeça em arco suave.',
      amplitude: 'Cotovelos a ~90° na base até extensão alta sem bater halteres.',
      handsAndFeet: 'Sentado com pés firmes no solo; cotovelos levemente à frente (~30° no plano escapular).',
      jointAndSpine: 'Lombar neutra apoiada no encosto vertical sem arquear costelas.',
      commonErrorAlert: 'Evite hiperestender a lombar ou despencar os halteres na descida.',
    },
    renderPrimary(phase, muscles) {
      const shL = pt(215, 148);
      const shR = pt(265, 148);
      const hL = pt(lerp(174, 198, phase.p), lerp(132, 62, phase.p));
      const hR = pt(lerp(306, 282, phase.p), lerp(132, 62, phase.p));
      const ikL = solveIK(shL, hL, 42, 40, -1);
      const ikR = solveIK(shR, hR, 42, 40, 1);
      return assembleFrontBackAthlete(
        {
          pelvis: pt(240, 224),
          clavicle: pt(240, 144),
          head: pt(240, 114),
          halfShoulderWidth: 24,
          legL: { hip: pt(224, 228), knee: pt(212, 248), ankle: pt(212, 295) },
          legR: { hip: pt(256, 228), knee: pt(268, 248), ankle: pt(268, 295) },
          armL: { shoulder: shL, elbow: ikL.mid, hand: ikL.end },
          armR: { shoulder: shR, elbow: ikR.mid, hand: ikR.end },
          bgEquipment: drawSeatedBenchFront(240),
          fgEquipment: drawDumbbellSide(ikL.end, 0, 0.9) + drawDumbbellSide(ikR.end, 0, 0.9),
          cuesSvg: drawMotionArrowVertical(352, 62, 138, !phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
    renderSecondary(phase, muscles) {
      const hip = pt(216, 220);
      const shoulder = pt(212, 146);
      const hand = pt(lerp(222, 214, phase.p), lerp(130, 62, phase.p));
      const ikArm = solveIK(shoulder, hand, 42, 40, 1);
      return assembleSideAthlete(
        {
          hip,
          shoulder,
          head: pt(214, 114),
          facing: 1,
          chestDir: { x: 1, y: 0 },
          legNear: { mid: pt(268, 226), end: pt(276, 295) },
          armNear: { mid: ikArm.mid, end: ikArm.end },
          bgEquipment: `<rect x="190" y="124" width="12" height="102" rx="5" fill="#334155" />
                        <rect x="190" y="224" width="68" height="12" rx="5" fill="#334155" />
                        <rect x="216" y="236" width="12" height="${FLOOR_Y - 236}" fill="#64748B" />`,
          fgEquipment: drawDumbbellSide(ikArm.end, 0),
          cuesSvg: drawMotionArrowVertical(310, 62, 138, !phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
  },

  // 16. DESENVOLVIMENTO NA MÁQUINA
  {
    slug: 'desenvolvimento-maquina',
    primaryPerspective: 'frontal',
    secondaryPerspective: 'lateral',
    muscles: { primary: ['deltoides'], secondary: ['triceps', 'trapezio'] },
    cues: {
      direction: 'Empurre as manoplas guiadas verticalmente acima dos ombros.',
      amplitude: 'Manoplas na altura das orelhas até extensão controlada no topo.',
      handsAndFeet: 'Assento ajustado para as alças iniciarem na linha dos ombros.',
      jointAndSpine: 'Costas totalmente apoiadas no encosto do aparelho.',
      commonErrorAlert: 'Evite travar os cotovelos bruscamente ou desencostar a lombar.',
    },
    renderPrimary(phase, muscles) {
      const shL = pt(215, 148);
      const shR = pt(265, 148);
      const hL = pt(lerp(178, 192, phase.p), lerp(136, 64, phase.p));
      const hR = pt(lerp(302, 288, phase.p), lerp(136, 64, phase.p));
      const ikL = solveIK(shL, hL, 42, 40, -1);
      const ikR = solveIK(shR, hR, 42, 40, 1);
      const machineFrame = `
        <rect x="152" y="38" width="10" height="${FLOOR_Y - 38}" fill="#94A3B8" />
        <rect x="318" y="38" width="10" height="${FLOOR_Y - 38}" fill="#94A3B8" />
        <line x1="157" y1="${ikL.end.y}" x2="${ikL.end.x + 8}" y2="${ikL.end.y}" stroke="#334155" stroke-width="6" stroke-linecap="round" />
        <line x1="323" y1="${ikR.end.y}" x2="${ikR.end.x - 8}" y2="${ikR.end.y}" stroke="#334155" stroke-width="6" stroke-linecap="round" />
        ${drawSeatedBenchFront(240)}
      `;
      return assembleFrontBackAthlete(
        {
          pelvis: pt(240, 224),
          clavicle: pt(240, 144),
          head: pt(240, 114),
          halfShoulderWidth: 24,
          legL: { hip: pt(224, 228), knee: pt(212, 248), ankle: pt(212, 295) },
          legR: { hip: pt(256, 228), knee: pt(268, 248), ankle: pt(268, 295) },
          armL: { shoulder: shL, elbow: ikL.mid, hand: ikL.end },
          armR: { shoulder: shR, elbow: ikR.mid, hand: ikR.end },
          bgEquipment: machineFrame,
          cuesSvg: drawMotionArrowVertical(358, 64, 140, !phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
    renderSecondary(phase, muscles) {
      const hip = pt(216, 220);
      const shoulder = pt(212, 146);
      const hand = pt(222, lerp(136, 64, phase.p));
      const ikArm = solveIK(shoulder, hand, 42, 40, 1);
      return assembleSideAthlete(
        {
          hip,
          shoulder,
          head: pt(214, 114),
          facing: 1,
          chestDir: { x: 1, y: 0 },
          legNear: { mid: pt(268, 226), end: pt(276, 295) },
          armNear: { mid: ikArm.mid, end: ikArm.end },
          bgEquipment: `<rect x="164" y="42" width="14" height="${FLOOR_Y - 42}" fill="#CBD5E1" stroke="#64748B" />
                        <rect x="190" y="124" width="12" height="102" rx="5" fill="#334155" />
                        <rect x="190" y="224" width="68" height="12" rx="5" fill="#334155" />`,
          fgEquipment: `<line x1="171" y1="88" x2="${ikArm.end.x}" y2="${ikArm.end.y}" stroke="#475569" stroke-width="5" />`,
          cuesSvg: drawMotionArrowVertical(310, 64, 140, !phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
  },

  // 17. DESENVOLVIMENTO MILITAR COM BARRA
  {
    slug: 'desenvolvimento-militar-barra',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'frontal',
    muscles: { primary: ['deltoides'], secondary: ['triceps', 'reto_abdominal', 'trapezio'] },
    cues: {
      direction: 'Em pé, pressione a barra da clavícula até acima da cabeça alinhada ao meio do pé.',
      amplitude: 'Da parte alta do peitoral até bloqueio estável sobre os ombros.',
      handsAndFeet: 'Pés na largura do quadril; pegada pronada pouco além dos ombros.',
      jointAndSpine: 'Glúteos e abdômen firmes evitando hiperextensão lombar.',
      commonErrorAlert: 'Evite impulsionar com as pernas (push press) ou inclinar o tronco para trás.',
    },
    renderPrimary(phase, muscles) {
      const hip = pt(236, 188);
      const shoulder = pt(236, 114);
      const ankle = pt(240, 295);
      const knee = pt(242, 242);
      const hand = pt(lerp(252, 238, phase.p), lerp(112, 44, phase.p));
      const ikArm = solveIK(shoulder, hand, 42, 40, 1);
      const headX = phase.p < 0.35 ? 232 : 238;
      return assembleSideAthlete(
        {
          hip,
          shoulder,
          head: pt(headX, 84),
          facing: 1,
          chestDir: { x: 1, y: 0 },
          legNear: { mid: knee, end: ankle },
          armNear: { mid: ikArm.mid, end: ikArm.end },
          fgEquipment: drawBarbellSidePlate(ikArm.end, 17),
          cuesSvg:
            drawAlignmentAxis(pt(238, 44), pt(238, 295), '#10B981') +
            drawMotionArrowVertical(324, 44, 118, !phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
    renderSecondary(phase, muscles) {
      const shL = pt(216, 116);
      const shR = pt(264, 116);
      const y = lerp(114, 46, phase.p);
      const hL = pt(192, y);
      const hR = pt(288, y);
      const ikL = solveIK(shL, hL, 42, 40, -1);
      const ikR = solveIK(shR, hR, 42, 40, 1);
      return assembleFrontBackAthlete(
        {
          pelvis: pt(240, 190),
          clavicle: pt(240, 110),
          head: pt(240, 80),
          halfShoulderWidth: 23,
          legL: { hip: pt(226, 194), knee: pt(224, 244), ankle: pt(222, 295) },
          legR: { hip: pt(254, 194), knee: pt(256, 244), ankle: pt(258, 295) },
          armL: { shoulder: shL, elbow: ikL.mid, hand: ikL.end },
          armR: { shoulder: shR, elbow: ikR.mid, hand: ikR.end },
          fgEquipment: drawBarbellFront(ikL.end, ikR.end, 16),
          cuesSvg: drawMotionArrowVertical(358, 46, 116, !phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
  },

  // 18. DESENVOLVIMENTO ARNOLD COM HALTERES
  {
    slug: 'desenvolvimento-arnold-halteres',
    primaryPerspective: 'frontal',
    secondaryPerspective: 'lateral',
    muscles: { primary: ['deltoides'], secondary: ['triceps', 'peitoral'] },
    cues: {
      direction: 'Inicie com palmas voltadas ao rosto à frente do peito e gire abrindo ao subir.',
      amplitude: 'Rotação fluida de 180° nos punhos da altura do queixo até extensão acima da cabeça.',
      handsAndFeet: 'Sentado com tronco firme; movimento contínuo sem trancos.',
      jointAndSpine: 'Escápulas apoiadas no banco mantendo pescoço relaxado.',
      commonErrorAlert: 'Evite girar os cotovelos bruscamente antes de iniciar a subida.',
    },
    renderPrimary(phase, muscles) {
      const shL = pt(215, 148);
      const shR = pt(265, 148);
      const hL = pt(lerp(206, 194, phase.p), lerp(146, 62, phase.p));
      const hR = pt(lerp(274, 286, phase.p), lerp(146, 62, phase.p));
      const ikL = solveIK(shL, hL, 42, 40, -1);
      const ikR = solveIK(shR, hR, 42, 40, 1);
      const dbRot = lerp(75, 0, phase.p);
      return assembleFrontBackAthlete(
        {
          pelvis: pt(240, 224),
          clavicle: pt(240, 144),
          head: pt(240, 114),
          halfShoulderWidth: 24,
          legL: { hip: pt(224, 228), knee: pt(212, 248), ankle: pt(212, 295) },
          legR: { hip: pt(256, 228), knee: pt(268, 248), ankle: pt(268, 295) },
          armL: { shoulder: shL, elbow: ikL.mid, hand: ikL.end },
          armR: { shoulder: shR, elbow: ikR.mid, hand: ikR.end },
          bgEquipment: drawSeatedBenchFront(240),
          fgEquipment:
            drawDumbbellSide(ikL.end, dbRot, 0.88) + drawDumbbellSide(ikR.end, -dbRot, 0.88),
          cuesSvg: drawMotionArrowVertical(348, 62, 148, !phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
    renderSecondary(phase, muscles) {
      const hip = pt(216, 220);
      const shoulder = pt(212, 146);
      const hand = pt(lerp(248, 214, phase.p), lerp(144, 62, phase.p));
      const ikArm = solveIK(shoulder, hand, 42, 40, 1);
      return assembleSideAthlete(
        {
          hip,
          shoulder,
          head: pt(214, 114),
          facing: 1,
          chestDir: { x: 1, y: 0 },
          legNear: { mid: pt(268, 226), end: pt(276, 295) },
          armNear: { mid: ikArm.mid, end: ikArm.end },
          bgEquipment: `<rect x="190" y="124" width="12" height="102" rx="5" fill="#334155" />
                        <rect x="190" y="224" width="68" height="12" rx="5" fill="#334155" />`,
          fgEquipment: drawDumbbellSide(ikArm.end, lerp(80, 0, phase.p)),
          cuesSvg: drawMotionArrowVertical(310, 62, 148, !phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
  },

  // 19. ELEVAÇÃO LATERAL COM HALTERES
  {
    slug: 'elevacao-lateral-halteres',
    primaryPerspective: 'frontal',
    secondaryPerspective: 'lateral',
    muscles: { primary: ['deltoides'], secondary: ['trapezio'] },
    cues: {
      direction: 'Eleve os braços lateralmente conduzindo pelos cotovelos até a linha dos ombros.',
      amplitude: 'Da lateral das coxas até abdução de 90° (paralelo ao solo).',
      handsAndFeet: 'Pés na largura do quadril; cotovelos com leve flexão fixa (~15°).',
      jointAndSpine: 'Ombros baixos (deprimidos) isolando o deltoide lateral.',
      commonErrorAlert: 'Evite balançar o tronco ou subir as mãos acima dos ombros encolhendo o pescoço.',
    },
    renderPrimary(phase, muscles) {
      const shL = pt(216, 116);
      const shR = pt(264, 116);
      const ang = lerp(1.36, 0.04, phase.p);
      const reach = 77;
      const hL = pt(shL.x - Math.cos(ang) * reach, shL.y + Math.sin(ang) * reach);
      const hR = pt(shR.x + Math.cos(ang) * reach, shR.y + Math.sin(ang) * reach);
      const ikL = solveIK(shL, hL, 42, 40, 1);
      const ikR = solveIK(shR, hR, 42, 40, -1);

      return assembleFrontBackAthlete(
        {
          pelvis: pt(240, 190),
          clavicle: pt(240, 110),
          head: pt(240, 80),
          halfShoulderWidth: 23,
          legL: { hip: pt(226, 194), knee: pt(224, 244), ankle: pt(222, 295) },
          legR: { hip: pt(254, 194), knee: pt(256, 244), ankle: pt(258, 295) },
          armL: { shoulder: shL, elbow: ikL.mid, hand: ikL.end },
          armR: { shoulder: shR, elbow: ikR.mid, hand: ikR.end },
          fgEquipment:
            drawDumbbellSide(ikL.end, lerp(85, 8, phase.p), 0.88) +
            drawDumbbellSide(ikR.end, lerp(-85, -8, phase.p), 0.88),
          cuesSvg: drawMotionArrowVertical(366, 116, 194, !phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
    renderSecondary(phase, muscles) {
      const hip = pt(232, 190);
      const shoulder = pt(234, 116);
      // No plano escapular (leve avanço de 20° à frente do tronco)
      const hand = pt(lerp(242, 258, phase.p), lerp(194, 118, phase.p));
      const ikArm = solveIK(shoulder, hand, 42, 40, 1);
      return assembleSideAthlete(
        {
          hip,
          shoulder,
          head: pt(236, 84),
          facing: 1,
          chestDir: { x: 1, y: 0 },
          legNear: { mid: pt(238, 244), end: pt(236, 295) },
          armNear: { mid: ikArm.mid, end: ikArm.end },
          fgEquipment: drawDumbbellSide(ikArm.end, 0),
          cuesSvg: drawMotionArrowVertical(316, 116, 194, !phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
  },

  // 20. ELEVAÇÃO LATERAL NA POLIA
  {
    slug: 'elevacao-lateral-polia',
    primaryPerspective: 'frontal',
    secondaryPerspective: 'lateral',
    muscles: { primary: ['deltoides'], secondary: ['trapezio'] },
    cues: {
      direction: 'Tracionando a polia baixa lateralmente, eleve o braço até a altura do ombro.',
      amplitude: 'Tensão contínua desde a frente da coxa até 90° de abdução.',
      handsAndFeet: 'Mão livre apoiada na estrutura para estabilizar o tronco.',
      jointAndSpine: 'Coluna ereta sem pender excessivamente para o lado oposto.',
      commonErrorAlert: 'Evite puxar com impulso do quadril ou dobrar o cotovelo no meio da subida.',
    },
    renderPrimary(phase, muscles) {
      const shL = pt(214, 118);
      const shR = pt(262, 118);
      const ang = lerp(1.42, 0.06, phase.p);
      const reach = 77;
      const hR = pt(shR.x + Math.cos(ang) * reach, shR.y + Math.sin(ang) * reach);
      const ikR = solveIK(shR, hR, 42, 40, -1);
      const ikL = solveIK(shL, pt(132, 146), 42, 40, 1);

      return assembleFrontBackAthlete(
        {
          pelvis: pt(238, 192),
          clavicle: pt(238, 112),
          head: pt(238, 82),
          halfShoulderWidth: 23,
          legL: { hip: pt(224, 196), knee: pt(220, 246), ankle: pt(218, 295) },
          legR: { hip: pt(252, 196), knee: pt(256, 246), ankle: pt(258, 295) },
          armL: { shoulder: shL, elbow: ikL.mid, hand: ikL.end },
          armR: { shoulder: shR, elbow: ikR.mid, hand: ikR.end },
          bgEquipment: drawCableTower(106, 278, ikR.end, phase.p, false),
          cuesSvg: drawMotionArrowVertical(366, 118, 196, !phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
    renderSecondary(phase, muscles) {
      const hip = pt(232, 190);
      const shoulder = pt(234, 116);
      const hand = pt(lerp(236, 254, phase.p), lerp(196, 118, phase.p));
      const ikArm = solveIK(shoulder, hand, 42, 40, 1);
      return assembleSideAthlete(
        {
          hip,
          shoulder,
          head: pt(236, 84),
          facing: 1,
          chestDir: { x: 1, y: 0 },
          legNear: { mid: pt(238, 244), end: pt(236, 295) },
          armNear: { mid: ikArm.mid, end: ikArm.end },
          bgEquipment: drawCableTower(138, 278, ikArm.end, phase.p, false),
          cuesSvg: drawMotionArrowVertical(316, 118, 196, !phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
  },

  // 21. ELEVAÇÃO FRONTAL COM HALTERES
  {
    slug: 'elevacao-frontal-halteres',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'frontal',
    muscles: { primary: ['deltoides'], secondary: ['peitoral', 'trapezio'] },
    cues: {
      direction: 'Eleve os halteres à frente das coxas até a linha dos olhos/ombros.',
      amplitude: 'De 0° ao lado/frente da coxa até 90° de flexão do ombro.',
      handsAndFeet: 'Pés firmes na largura dos ombros; cotovelos destravados (~15°).',
      jointAndSpine: 'Core contraído impedindo que o tronco balance para trás.',
      commonErrorAlert: 'Evite jogar o quadril para frente para impulsionar a carga.',
    },
    renderPrimary(phase, muscles) {
      const hip = pt(214, 190);
      const shoulder = pt(214, 116);
      const ang = lerp(1.38, 0.02, phase.p);
      const reach = 77;
      const hand = pt(shoulder.x + Math.cos(ang) * reach, shoulder.y + Math.sin(ang) * reach);
      const ikArm = solveIK(shoulder, hand, 42, 40, 1);

      return assembleSideAthlete(
        {
          hip,
          shoulder,
          head: pt(216, 84),
          facing: 1,
          chestDir: { x: 1, y: 0 },
          legNear: { mid: pt(218, 244), end: pt(216, 295) },
          armNear: { mid: ikArm.mid, end: ikArm.end },
          fgEquipment: drawDumbbellSide(ikArm.end, 85),
          cuesSvg: drawMotionArrowVertical(326, 116, 194, !phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
    renderSecondary(phase, muscles) {
      const shL = pt(216, 116);
      const shR = pt(264, 116);
      const handY = lerp(194, 118, phase.p);
      const ikL = solveIK(shL, pt(216, handY), 42, 40, -1);
      const ikR = solveIK(shR, pt(264, handY), 42, 40, 1);
      return assembleFrontBackAthlete(
        {
          pelvis: pt(240, 190),
          clavicle: pt(240, 110),
          head: pt(240, 80),
          halfShoulderWidth: 23,
          legL: { hip: pt(226, 194), knee: pt(224, 244), ankle: pt(222, 295) },
          legR: { hip: pt(254, 194), knee: pt(256, 244), ankle: pt(258, 295) },
          armL: { shoulder: shL, elbow: ikL.mid, hand: ikL.end },
          armR: { shoulder: shR, elbow: ikR.mid, hand: ikR.end },
          fgEquipment:
            drawDumbbellSide(ikL.end, 0, 0.85) + drawDumbbellSide(ikR.end, 0, 0.85),
          cuesSvg: drawMotionArrowVertical(346, 118, 194, !phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
  },

  // ================= TRÍCEPS (6) =================

  // 22. TRÍCEPS NA POLIA COM CORDA
  {
    slug: 'triceps-polia-corda',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'frontal',
    muscles: { primary: ['triceps'], secondary: ['braquial_braquiorradial'] },
    cues: {
      direction: 'Com cotovelos fixos ao lado das costelas, estenda os antebraços abrindo a corda.',
      amplitude: 'De ~80° de flexão do cotovelo até extensão total ao lado das coxas.',
      handsAndFeet: 'Pegada neutra na corda; leve inclinação estável do tronco (~10°).',
      jointAndSpine: 'Úmero imóvel como dobradiça; apenas o antebraço se movimenta.',
      commonErrorAlert: 'Evite levar os cotovelos para frente/cima ou jogar o peso do corpo sobre o cabo.',
    },
    renderPrimary(phase, muscles) {
      const hip = pt(212, 192);
      const shoulder = pt(220, 118);
      const elbow = pt(226, 160);
      const ang = lerp(-0.35, 1.38, phase.p);
      const hand = pt(elbow.x + Math.cos(ang) * 40, elbow.y + Math.sin(ang) * 40);
      const ropeEnd = `<line x1="${hand.x}" y1="${hand.y}" x2="${hand.x - 6}" y2="${hand.y + 10}" stroke="#1E293B" stroke-width="3" stroke-linecap="round" />
                       <circle cx="${hand.x - 6}" cy="${hand.y + 11}" r="3.5" fill="#0F172A" />`;

      return assembleSideAthlete(
        {
          hip,
          shoulder,
          head: pt(226, 86),
          facing: 1,
          chestDir: { x: 1, y: 0 },
          legNear: { mid: pt(218, 244), end: pt(216, 295) },
          armNear: { mid: elbow, end: hand },
          bgEquipment: drawCableTower(324, 38, hand, phase.p, true),
          fgEquipment: ropeEnd,
          cuesSvg: drawMotionArrowVertical(154, 146, 206, phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
    renderSecondary(phase, muscles) {
      const shL = pt(216, 118);
      const shR = pt(264, 118);
      const elL = pt(214, 160);
      const elR = pt(266, 160);
      const hL = pt(lerp(232, 204, phase.p), lerp(148, 198, phase.p));
      const hR = pt(lerp(248, 276, phase.p), lerp(148, 198, phase.p));
      const cableTop = `<rect x="231" y="20" width="18" height="22" rx="3" fill="#334155" />
                        <line x1="240" y1="42" x2="240" y2="${lerp(136, 178, phase.p)}" stroke="#475569" stroke-width="2.2" />
                        <line x1="240" y1="${lerp(136, 178, phase.p)}" x2="${hL.x}" y2="${hL.y}" stroke="#1E293B" stroke-width="3" />
                        <line x1="240" y1="${lerp(136, 178, phase.p)}" x2="${hR.x}" y2="${hR.y}" stroke="#1E293B" stroke-width="3" />`;
      return assembleFrontBackAthlete(
        {
          pelvis: pt(240, 192),
          clavicle: pt(240, 112),
          head: pt(240, 82),
          halfShoulderWidth: 23,
          legL: { hip: pt(226, 196), knee: pt(224, 246), ankle: pt(222, 295) },
          legR: { hip: pt(254, 196), knee: pt(256, 246), ankle: pt(258, 295) },
          armL: { shoulder: shL, elbow: elL, hand: hL },
          armR: { shoulder: shR, elbow: elR, hand: hR },
          fgEquipment: cableTop,
          cuesSvg: drawMotionArrowVertical(336, 146, 202, phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
  },

  // 23. TRÍCEPS PULLEY COM BARRA
  {
    slug: 'triceps-pulley-barra',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'frontal',
    muscles: { primary: ['triceps'], secondary: ['braquial_braquiorradial'] },
    cues: {
      direction: 'Empurre a barra reta da polia alta até estender completamente os cotovelos.',
      amplitude: 'Antebraços sobem até ~90° e descem até extensão completa.',
      handsAndFeet: 'Pegada pronada firme na largura dos ombros; joelhos semiflexionados.',
      jointAndSpine: 'Ombros baixos e cotovelos travados junto ao tronco.',
      commonErrorAlert: 'Evite quebrar os punhos para trás ou afastar os cotovelos das costelas.',
    },
    renderPrimary(phase, muscles) {
      const hip = pt(212, 192);
      const shoulder = pt(220, 118);
      const elbow = pt(226, 160);
      const ang = lerp(-0.28, 1.35, phase.p);
      const hand = pt(elbow.x + Math.cos(ang) * 40, elbow.y + Math.sin(ang) * 40);

      return assembleSideAthlete(
        {
          hip,
          shoulder,
          head: pt(226, 86),
          facing: 1,
          chestDir: { x: 1, y: 0 },
          legNear: { mid: pt(218, 244), end: pt(216, 295) },
          armNear: { mid: elbow, end: hand },
          bgEquipment: drawCableTower(324, 38, hand, phase.p, true),
          fgEquipment: `<rect x="${hand.x - 6}" y="${hand.y - 3}" width="12" height="6" rx="2" fill="#0F172A" />`,
          cuesSvg: drawMotionArrowVertical(154, 148, 206, phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
    renderSecondary(phase, muscles) {
      const shL = pt(216, 118);
      const shR = pt(264, 118);
      const elL = pt(214, 160);
      const elR = pt(266, 160);
      const barY = lerp(148, 198, phase.p);
      const hL = pt(218, barY);
      const hR = pt(262, barY);
      const barSvg = `<rect x="231" y="20" width="18" height="22" rx="3" fill="#334155" />
                      <line x1="240" y1="42" x2="240" y2="${barY}" stroke="#475569" stroke-width="2.2" />
                      <line x1="204" y1="${barY}" x2="276" y2="${barY}" stroke="#0F172A" stroke-width="5.5" stroke-linecap="round" />`;
      return assembleFrontBackAthlete(
        {
          pelvis: pt(240, 192),
          clavicle: pt(240, 112),
          head: pt(240, 82),
          halfShoulderWidth: 23,
          legL: { hip: pt(226, 196), knee: pt(224, 246), ankle: pt(222, 295) },
          legR: { hip: pt(254, 196), knee: pt(256, 246), ankle: pt(258, 295) },
          armL: { shoulder: shL, elbow: elL, hand: hL },
          armR: { shoulder: shR, elbow: elR, hand: hR },
          fgEquipment: barSvg,
          cuesSvg: drawMotionArrowVertical(336, 148, 202, phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
  },

  // 24. TRÍCEPS FRANCÊS COM HALTER
  {
    slug: 'triceps-frances-halter',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'posterior',
    muscles: { primary: ['triceps'], secondary: ['deltoides'] },
    cues: {
      direction: 'Com braços elevados ao lado da cabeça, flexione atrás da nuca e estenda ao teto.',
      amplitude: 'Alongamento máximo da cabeça longa atrás da nuca até extensão vertical.',
      handsAndFeet: 'Segure a face interna do disco do halter com ambas as mãos em diamante.',
      jointAndSpine: 'Costelas baixas e abdômen firme para proteger a lombar.',
      commonErrorAlert: 'Evite abrir demais os cotovelos para os lados ou arquear a coluna.',
    },
    renderPrimary(phase, muscles) {
      const hip = pt(222, 220);
      const shoulder = pt(220, 146);
      const elbow = pt(218, 102);
      const ang = lerp(2.45, -1.52, phase.p);
      const hand = pt(elbow.x + Math.cos(ang) * 39, elbow.y + Math.sin(ang) * 39);
      return assembleSideAthlete(
        {
          hip,
          shoulder,
          head: pt(226, 116),
          facing: 1,
          chestDir: { x: 1, y: 0 },
          legNear: { mid: pt(272, 226), end: pt(280, 295) },
          armNear: { mid: elbow, end: hand },
          bgEquipment: `<rect x="194" y="132" width="12" height="92" rx="5" fill="#334155" />
                        <rect x="194" y="224" width="68" height="12" rx="5" fill="#334155" />
                        <rect x="220" y="236" width="12" height="${FLOOR_Y - 236}" fill="#64748B" />`,
          fgEquipment: drawDumbbellSide(hand, 90, 0.92),
          cuesSvg: drawMotionArrowVertical(316, 56, 134, !phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
    renderSecondary(phase, muscles) {
      const shL = pt(218, 146);
      const shR = pt(262, 146);
      const elL = pt(214, 96);
      const elR = pt(266, 96);
      const handY = lerp(136, 56, phase.p);
      const hL = pt(232, handY);
      const hR = pt(248, handY);
      return assembleFrontBackAthlete(
        {
          pelvis: pt(240, 224),
          clavicle: pt(240, 142),
          head: pt(240, 114),
          halfShoulderWidth: 23,
          isBack: true,
          legL: { hip: pt(224, 228), knee: pt(214, 250), ankle: pt(214, 295) },
          legR: { hip: pt(256, 228), knee: pt(266, 250), ankle: pt(266, 295) },
          armL: { shoulder: shL, elbow: elL, hand: hL },
          armR: { shoulder: shR, elbow: elR, hand: hR },
          fgEquipment: drawDumbbellSide(pt(240, handY), 90, 0.92),
          cuesSvg: drawMotionArrowVertical(346, 56, 138, !phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
  },

  // 25. TRÍCEPS TESTA COM BARRA
  {
    slug: 'triceps-testa-barra',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'frontal',
    muscles: { primary: ['triceps'], secondary: ['braquial_braquiorradial'] },
    cues: {
      direction: 'Deitado no banco, dobre apenas os cotovelos descendo a barra à testa e estenda.',
      amplitude: 'Da linha da testa/topo da cabeça até extensão completa mantendo úmeros fixos.',
      handsAndFeet: 'Pegada pronada na largura dos ombros (preferencialmente barra W ou reta).',
      jointAndSpine: 'Úmeros levemente inclinados (~10° para trás) para tensão contínua no tríceps.',
      commonErrorAlert: 'Evite movimentar os ombros como um pullover ou abrir demais os cotovelos.',
    },
    renderPrimary(phase, muscles) {
      const shoulder = pt(196, 206);
      const hip = pt(272, 208);
      const elbow = pt(190, 163);
      const ang = lerp(-2.75, -1.48, phase.p);
      const hand = pt(elbow.x + Math.cos(ang) * 40, elbow.y + Math.sin(ang) * 40);
      return assembleSideAthlete(
        {
          hip,
          shoulder,
          head: pt(158, 202),
          facing: 1,
          chestDir: { x: 0, y: -1 },
          legNear: { mid: pt(328, 218), end: pt(338, 295) },
          armNear: { mid: elbow, end: hand },
          bgEquipment: drawFlatBench(126, 220, 204, false),
          fgEquipment: drawBarbellSidePlate(hand, 16),
          cuesSvg: drawMotionArrowVertical(110, 118, 178, !phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
    renderSecondary(phase, muscles) {
      return renderFrontBenchPress(phase.p, phase.isConcentric, muscles, 'barbell', 102, 152);
    },
  },

  // 26. MERGULHO NO BANCO (TRÍCEPS)
  {
    slug: 'mergulho-banco-triceps',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'posterior',
    muscles: { primary: ['triceps'], secondary: ['deltoides', 'peitoral'] },
    cues: {
      direction: 'Mãos apoiadas na borda do banco atrás do quadril; desça rente ao banco e empurre.',
      amplitude: 'Flexão controlada até cotovelos atingirem ~90° sem forçar a frente do ombro.',
      handsAndFeet: 'Dedos voltados para frente na borda do banco; calcanhares firmes no piso.',
      jointAndSpine: 'Costas descem rente à borda do banco (sem afastar o quadril para frente).',
      commonErrorAlert: 'Evite afastar o quadril do banco ou encolher os ombros nas orelhas.',
    },
    renderPrimary(phase, muscles) {
      const hand = pt(186, 220);
      const drop = lerp(38, 0, phase.p);
      const shoulder = pt(208, 168 + drop);
      const hip = pt(218, 228 + drop);
      const knee = pt(282, 228 + drop * 0.35);
      const ankle = pt(306, 295);
      const ikArm = solveIK(shoulder, hand, 42, 40, -1);

      return assembleSideAthlete(
        {
          hip,
          shoulder,
          head: pt(212, 138 + drop),
          facing: 1,
          chestDir: { x: 1, y: 0 },
          legNear: { mid: knee, end: ankle },
          armNear: { mid: ikArm.mid, end: ikArm.end },
          bgEquipment: drawFlatBench(96, 222, 96, false),
          cuesSvg: drawMotionArrowVertical(352, 168, 232, !phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
    renderSecondary(phase, muscles) {
      const drop = lerp(36, 0, phase.p);
      const shL = pt(216, 164 + drop);
      const shR = pt(264, 164 + drop);
      const hL = pt(204, 222);
      const hR = pt(276, 222);
      const ikL = solveIK(shL, hL, 42, 40, -1);
      const ikR = solveIK(shR, hR, 42, 40, 1);
      return assembleFrontBackAthlete(
        {
          pelvis: pt(240, 230 + drop),
          clavicle: pt(240, 160 + drop),
          head: pt(240, 130 + drop),
          halfShoulderWidth: 23,
          isBack: true,
          legL: { hip: pt(226, 234 + drop), knee: pt(224, 268), ankle: pt(224, 295) },
          legR: { hip: pt(254, 234 + drop), knee: pt(256, 268), ankle: pt(256, 295) },
          armL: { shoulder: shL, elbow: ikL.mid, hand: ikL.end },
          armR: { shoulder: shR, elbow: ikR.mid, hand: ikR.end },
          bgEquipment: drawFlatBench(172, 222, 136, false),
          cuesSvg: drawMotionArrowVertical(346, 160, 224, !phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
  },

  // 27. TRÍCEPS COICE COM HALTER
  {
    slug: 'triceps-coice-halter',
    primaryPerspective: 'lateral',
    secondaryPerspective: 'posterior',
    muscles: { primary: ['triceps'], secondary: ['deltoides'] },
    cues: {
      direction: 'Com tronco paralelo ao banco e cotovelo alto fixo, estenda o antebraço para trás.',
      amplitude: 'De 90° no cotovelo até alinhamento reto do braço paralelo ao tronco.',
      handsAndFeet: 'Mão e joelho opostos apoiados no banco para estabilidade lombar.',
      jointAndSpine: 'Coluna reta horizontal e úmero colado na lateral da costela.',
      commonErrorAlert: 'Evite balançar o ombro ou deixar o cotovelo cair durante a série.',
    },
    renderPrimary(phase, muscles) {
      const hip = pt(196, 172);
      const shoulder = pt(270, 162);
      const elbow = pt(238, 164);
      const ang = lerp(1.55, 3.05, phase.p);
      const hand = pt(elbow.x + Math.cos(ang) * 40, elbow.y + Math.sin(ang) * 40);
      const supportArm = solveIK(pt(268, 164), pt(274, 220), 42, 40, -1);

      return assembleSideAthlete(
        {
          hip,
          shoulder,
          head: pt(302, 154),
          headTiltDeg: 15,
          facing: 1,
          chestDir: { x: 0.12, y: 0.99 },
          legNear: { mid: pt(178, 232), end: pt(164, 295) },
          legFar: { prox: hip, mid: pt(204, 220), end: pt(164, 220) },
          armNear: { mid: elbow, end: hand },
          armFar: { prox: shoulder, mid: supportArm.mid, end: supportArm.end },
          bgEquipment: drawFlatBench(146, 222, 168, false),
          fgEquipment: drawDumbbellSide(hand, lerp(85, 5, phase.p), 0.88),
          cuesSvg:
            drawAlignmentAxis(hip, shoulder, '#10B981') +
            drawMotionArrowHorizontal(182, 244, 122, !phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
    renderSecondary(phase, muscles) {
      const shL = pt(218, 150);
      const shR = pt(262, 150);
      const elR = pt(268, 174);
      const hR = pt(270, lerp(212, 166, phase.p));
      const ikL = solveIK(shL, pt(214, 218), 42, 40, -1);
      return assembleFrontBackAthlete(
        {
          pelvis: pt(240, 198),
          clavicle: pt(240, 146),
          head: pt(240, 122),
          halfShoulderWidth: 22,
          isBack: true,
          legL: { hip: pt(226, 202), knee: pt(222, 248), ankle: pt(220, 295) },
          legR: { hip: pt(254, 202), knee: pt(258, 248), ankle: pt(260, 295) },
          armL: { shoulder: shL, elbow: ikL.mid, hand: ikL.end },
          armR: { shoulder: shR, elbow: elR, hand: hR },
          fgEquipment: drawDumbbellSide(hR, 0, 0.85),
          cuesSvg: drawMotionArrowVertical(324, 160, 214, !phase.isConcentric),
        },
        muscles,
        phase.p,
      );
    },
  },
];
