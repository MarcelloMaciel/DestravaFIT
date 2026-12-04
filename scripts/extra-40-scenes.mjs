/**
 * Definições biomecânicas dos 40 novos exercícios (21 a 60).
 * Recebe helpers de desenho do scripts/generate-media.mjs para manter estilo 100% uniforme.
 */
export function buildExtra40Scenes(h) {
  const {
    lerp,
    ease,
    pt,
    limb,
    joint,
    glowSpot,
    head,
    dumbbell,
    barbellEnd,
    arrowVertical,
    arrowHorizontal,
  } = h;

  return [
    // ================= PEITO (+6) =================
    {
      slug: 'supino-inclinado-halteres',
      accent: '#F43F5E',
      render(p, t) {
        const bench = `<polygon points="145,160 245,222 237,236 137,174" fill="#475569" />
                       <rect x="235" y="224" width="75" height="14" rx="5" fill="#475569" />
                       <rect x="172" y="198" width="14" height="104" fill="#64748B" />
                       <rect x="275" y="238" width="14" height="64" fill="#64748B" />`;
        const shoulder = pt(186, 174);
        const hip = pt(258, 218);
        const knee = pt(318, 224);
        const foot = pt(332, 294);
        const headP = pt(156, 152);
        const hand = pt(lerp(202, 220, p), lerp(146, 82, p));
        const elbow = pt(lerp(186, 204, p), lerp(206, 134, p));
        return `
          ${bench}
          ${arrowVertical(108, 86, 168, t >= 0.5, '#F43F5E')}
          ${limb(hip, knee, 16, '#334155')}
          ${limb(knee, foot, 14, '#475569')}
          ${limb(shoulder, hip, 20, '#0F172A')}
          ${glowSpot(pt(204, 176), 17, '#F43F5E', p)}
          ${limb(shoulder, elbow, 13, '#334155')}
          ${limb(elbow, hand, 12, '#1E293B')}
          ${dumbbell(hand, -12)}
          ${head(headP, 16)}
        `;
      },
    },
    {
      slug: 'supino-inclinado-barra',
      accent: '#F43F5E',
      render(p, t) {
        const bench = `<polygon points="145,160 245,222 237,236 137,174" fill="#475569" />
                       <rect x="235" y="224" width="75" height="14" rx="5" fill="#475569" />
                       <rect x="172" y="106" width="10" height="196" fill="#94A3B8" />
                       <rect x="275" y="238" width="14" height="64" fill="#64748B" />`;
        const shoulder = pt(186, 174);
        const hip = pt(258, 218);
        const knee = pt(318, 224);
        const foot = pt(332, 294);
        const headP = pt(156, 152);
        const hand = pt(208, lerp(84, 154, p));
        const elbow = pt(196, lerp(136, 204, p));
        return `
          ${bench}
          ${arrowVertical(108, 86, 168, t < 0.5, '#F43F5E')}
          ${limb(hip, knee, 16, '#334155')}
          ${limb(knee, foot, 14, '#475569')}
          ${limb(shoulder, hip, 20, '#0F172A')}
          ${glowSpot(pt(204, 176), 17, '#F43F5E', p)}
          ${limb(shoulder, elbow, 13, '#334155')}
          ${limb(elbow, hand, 12, '#1E293B')}
          ${barbellEnd(hand, 20)}
          ${head(headP, 16)}
        `;
      },
    },
    {
      slug: 'crucifixo-maquina-peck-deck',
      accent: '#F43F5E',
      render(p, t) {
        const seat = `<rect x="218" y="132" width="44" height="96" rx="8" fill="#475569" />
                      <rect x="200" y="228" width="80" height="14" rx="6" fill="#334155" />
                      <rect x="233" y="242" width="14" height="60" fill="#64748B" />`;
        const shoulderL = pt(216, 154);
        const shoulderR = pt(264, 154);
        const headP = pt(240, 118);
        const handL = pt(lerp(136, 224, p), 160);
        const handR = pt(lerp(344, 256, p), 160);
        const elbowL = pt(lerp(168, 204, p), 168);
        const elbowR = pt(lerp(312, 276, p), 168);
        return `
          ${seat}
          ${arrowHorizontal(140, 212, 110, t < 0.5, '#F43F5E')}
          ${arrowHorizontal(268, 340, 110, t >= 0.5, '#F43F5E')}
          <polygon points="214,148 266,148 256,226 224,226" fill="#0F172A" />
          ${glowSpot(pt(240, 166), 20, '#F43F5E', p)}
          ${limb(shoulderL, elbowL, 12, '#334155')}
          ${limb(elbowL, handL, 11, '#1E293B')}
          ${limb(shoulderR, elbowR, 12, '#334155')}
          ${limb(elbowR, handR, 11, '#1E293B')}
          ${joint(handL, 8, '#0F172A')}
          ${joint(handR, 8, '#0F172A')}
          ${limb(pt(226, 228), pt(222, 294), 14, '#334155')}
          ${limb(pt(254, 228), pt(258, 294), 14, '#334155')}
          ${head(headP, 17)}
        `;
      },
    },
    {
      slug: 'crucifixo-reto-halteres',
      accent: '#F43F5E',
      render(p, t) {
        const bench = `<rect x="200" y="218" width="80" height="18" rx="6" fill="#475569" />
                       <rect x="233" y="236" width="14" height="66" fill="#64748B" />`;
        const shoulderL = pt(214, 208);
        const shoulderR = pt(266, 208);
        const headP = pt(240, 198);
        const angle = lerp(0.12, Math.PI * 0.44, p);
        const len = 88;
        const handL = pt(shoulderL.x - Math.cos(angle) * len, shoulderL.y - Math.sin(angle) * len);
        const handR = pt(shoulderR.x + Math.cos(angle) * len, shoulderR.y - Math.sin(angle) * len);
        return `
          ${bench}
          ${arrowHorizontal(145, 215, 96, t < 0.5, '#F43F5E')}
          ${arrowHorizontal(265, 335, 96, t >= 0.5, '#F43F5E')}
          <rect x="206" y="196" width="68" height="24" rx="10" fill="#0F172A" />
          ${glowSpot(pt(240, 206), 20, '#F43F5E', p)}
          ${limb(shoulderL, handL, 12, '#334155')}
          ${limb(shoulderR, handR, 12, '#334155')}
          ${dumbbell(handL, 40)}
          ${dumbbell(handR, -40)}
          ${head(headP, 14)}
        `;
      },
    },
    {
      slug: 'crossover-polia-alta',
      accent: '#F43F5E',
      render(p, t) {
        const towers = `<rect x="74" y="24" width="22" height="278" rx="4" fill="#334155" />
                        <rect x="384" y="24" width="22" height="278" rx="4" fill="#334155" />`;
        const shoulderL = pt(216, 124);
        const shoulderR = pt(264, 124);
        const headP = pt(240, 92);
        const handL = pt(lerp(132, 232, p), lerp(142, 196, p));
        const handR = pt(lerp(348, 248, p), lerp(142, 196, p));
        return `
          ${towers}
          <line x1="96" y1="54" x2="${handL.x}" y2="${handL.y}" stroke="#64748B" stroke-width="2.5" />
          <line x1="384" y1="54" x2="${handR.x}" y2="${handR.y}" stroke="#64748B" stroke-width="2.5" />
          ${arrowHorizontal(155, 222, 232, t < 0.5, '#F43F5E')}
          <polygon points="212,120 268,120 258,206 222,206" fill="#0F172A" />
          ${glowSpot(pt(240, 146), 19, '#F43F5E', p)}
          ${limb(pt(228, 206), pt(222, 294), 15, '#334155')}
          ${limb(pt(252, 206), pt(258, 294), 15, '#334155')}
          ${limb(shoulderL, handL, 12, '#334155')}
          ${limb(shoulderR, handR, 12, '#334155')}
          ${joint(handL, 7, '#0F172A')}
          ${joint(handR, 7, '#0F172A')}
          ${head(headP, 17)}
        `;
      },
    },
    {
      slug: 'flexao-inclinada-banco',
      accent: '#F43F5E',
      render(p, t) {
        const bench = `<rect x="86" y="216" width="96" height="16" rx="5" fill="#475569" />
                       <rect x="102" y="232" width="14" height="70" fill="#64748B" />
                       <rect x="154" y="232" width="14" height="70" fill="#64748B" />`;
        const hand = pt(164, 214);
        const foot = pt(364, 290);
        const shoulder = pt(lerp(186, 166, p), lerp(152, 194, p));
        const hip = pt(lerp(274, 264, p), lerp(218, 238, p));
        const elbow = pt(lerp(178, 198, p), lerp(184, 214, p));
        const headP = pt(shoulder.x - 24, shoulder.y - 24);
        return `
          ${bench}
          ${arrowVertical(118, 128, 192, t < 0.5, '#F43F5E')}
          ${glowSpot(pt(shoulder.x + 12, shoulder.y + 10), 16, '#F43F5E', p)}
          ${limb(hip, foot, 15, '#334155')}
          ${limb(shoulder, hip, 19, '#0F172A')}
          ${limb(shoulder, elbow, 12, '#334155')}
          ${limb(elbow, hand, 11, '#1E293B')}
          ${head(headP, 16)}
        `;
      },
    },

    // ================= COSTAS (+7) =================
    {
      slug: 'puxada-supinada-polia',
      accent: '#0284C7',
      render(p, t) {
        const barY = lerp(60, 160, p);
        const seat = `<rect x="175" y="232" width="110" height="14" rx="6" fill="#475569" />
                      <rect x="224" y="246" width="14" height="56" fill="#64748B" />
                      <rect x="225" y="18" width="16" height="18" rx="4" fill="#334155" />`;
        const shoulderL = pt(214, 150);
        const shoulderR = pt(252, 150);
        const handL = pt(204, barY);
        const handR = pt(262, barY);
        const elbowL = pt(lerp(202, 194, p), lerp(108, 188, p));
        const elbowR = pt(lerp(264, 272, p), lerp(108, 188, p));
        return `
          ${seat}
          <line x1="233" y1="36" x2="233" y2="${barY}" stroke="#64748B" stroke-width="3" />
          <line x1="194" y1="${barY}" x2="272" y2="${barY}" stroke="#0F172A" stroke-width="7" stroke-linecap="round" />
          ${arrowVertical(336, 70, 166, t < 0.5, '#0284C7')}
          ${glowSpot(pt(214, 174), 14, '#0284C7', p)}
          ${glowSpot(pt(252, 174), 14, '#0284C7', p)}
          <polygon points="210,144 256,144 246,226 220,226" fill="#0F172A" />
          ${limb(shoulderL, elbowL, 12, '#334155')}
          ${limb(elbowL, handL, 11, '#475569')}
          ${limb(shoulderR, elbowR, 12, '#334155')}
          ${limb(elbowR, handR, 11, '#475569')}
          ${limb(pt(220, 226), pt(215, 294), 14, '#334155')}
          ${limb(pt(246, 226), pt(252, 294), 14, '#334155')}
          ${head(pt(233, 118), 16)}
        `;
      },
    },
    {
      slug: 'puxada-triangulo-polia',
      accent: '#0284C7',
      render(p, t) {
        const barY = lerp(66, 166, p);
        const seat = `<rect x="175" y="232" width="110" height="14" rx="6" fill="#475569" />
                      <rect x="224" y="246" width="14" height="56" fill="#64748B" />`;
        const shoulderL = pt(214, 150);
        const shoulderR = pt(252, 150);
        const handL = pt(222, barY);
        const handR = pt(244, barY);
        const elbowL = pt(lerp(204, 190, p), lerp(112, 192, p));
        const elbowR = pt(lerp(262, 276, p), lerp(112, 192, p));
        return `
          ${seat}
          <line x1="233" y1="24" x2="233" y2="${barY - 12}" stroke="#64748B" stroke-width="3" />
          <polygon points="233,${barY - 14} 218,${barY + 4} 248,${barY + 4}" fill="none" stroke="#0F172A" stroke-width="5" stroke-linejoin="round" />
          ${arrowVertical(336, 70, 166, t < 0.5, '#0284C7')}
          ${glowSpot(pt(233, 174), 18, '#0284C7', p)}
          <polygon points="210,144 256,144 246,226 220,226" fill="#0F172A" />
          ${limb(shoulderL, elbowL, 12, '#334155')}
          ${limb(elbowL, handL, 11, '#475569')}
          ${limb(shoulderR, elbowR, 12, '#334155')}
          ${limb(elbowR, handR, 11, '#475569')}
          ${limb(pt(220, 226), pt(215, 294), 14, '#334155')}
          ${limb(pt(246, 226), pt(252, 294), 14, '#334155')}
          ${head(pt(233, 118), 16)}
        `;
      },
    },
    {
      slug: 'remada-maquina-articulada',
      accent: '#0284C7',
      render(p, t) {
        const machine = `<rect x="242" y="138" width="16" height="84" rx="5" fill="#475569" />
                         <rect x="168" y="226" width="84" height="14" rx="5" fill="#334155" />
                         <rect x="206" y="240" width="14" height="62" fill="#64748B" />
                         <rect x="252" y="222" width="14" height="80" fill="#64748B" />`;
        const shoulder = pt(218, 158);
        const hip = pt(208, 220);
        const knee = pt(268, 232);
        const foot = pt(282, 294);
        const hand = pt(lerp(306, 234, p), 168);
        const elbow = pt(lerp(262, 174, p), lerp(170, 174, p));
        return `
          ${machine}
          <line x1="316" y1="120" x2="${hand.x}" y2="${hand.y}" stroke="#64748B" stroke-width="6" stroke-linecap="round" />
          ${arrowHorizontal(218, 308, 110, t >= 0.5, '#0284C7')}
          ${limb(hip, knee, 16, '#334155')}
          ${limb(knee, foot, 14, '#475569')}
          ${glowSpot(pt(206, 172), 18, '#0284C7', p)}
          ${limb(shoulder, hip, 20, '#0F172A')}
          ${limb(shoulder, elbow, 13, '#334155')}
          ${limb(elbow, hand, 12, '#1E293B')}
          ${joint(hand, 7, '#0F172A')}
          ${head(pt(222, 124), 16)}
        `;
      },
    },
    {
      slug: 'pulldown-corda-polia',
      accent: '#0284C7',
      render(p, t) {
        const tower = `<rect x="348" y="24" width="24" height="278" rx="4" fill="#334155" />
                       <rect x="304" y="34" width="44" height="12" rx="4" fill="#475569" />`;
        const foot = pt(196, 294);
        const hip = pt(186, 206);
        const shoulder = pt(212, 132);
        const angle = lerp(-0.35, 1.32, p);
        const hand = pt(shoulder.x + Math.cos(angle) * 86, shoulder.y + Math.sin(angle) * 86);
        return `
          ${tower}
          <line x1="310" y1="46" x2="${hand.x}" y2="${hand.y}" stroke="#64748B" stroke-width="3" />
          ${arrowVertical(132, 130, 224, t < 0.5, '#0284C7')}
          ${limb(hip, foot, 16, '#334155')}
          ${glowSpot(pt(198, 164), 18, '#0284C7', p)}
          ${limb(hip, shoulder, 20, '#0F172A')}
          ${limb(shoulder, hand, 12, '#1E293B')}
          ${joint(hand, 7, '#0F172A')}
          ${head(pt(224, 102), 16)}
        `;
      },
    },
    {
      slug: 'remada-australiana-barra',
      accent: '#0284C7',
      render(p, t) {
        const rack = `<rect x="166" y="138" width="12" height="164" fill="#64748B" />
                      <circle cx="172" cy="148" r="9" fill="#0F172A" />`;
        const hand = pt(172, 148);
        const foot = pt(354, 292);
        const shoulder = pt(lerp(174, 174, p), lerp(236, 172, p));
        const hip = pt(lerp(264, 264, p), lerp(262, 228, p));
        const elbow = pt(lerp(174, 146, p), lerp(192, 186, p));
        return `
          ${rack}
          ${arrowVertical(108, 152, 238, t >= 0.5, '#0284C7')}
          ${limb(hip, foot, 15, '#334155')}
          ${glowSpot(pt(shoulder.x + 18, shoulder.y + 8), 18, '#0284C7', p)}
          ${limb(shoulder, hip, 19, '#0F172A')}
          ${limb(shoulder, elbow, 12, '#334155')}
          ${limb(elbow, hand, 11, '#1E293B')}
          ${head(pt(shoulder.x - 28, shoulder.y - 12), 16)}
        `;
      },
    },
    {
      slug: 'superman-solo',
      accent: '#0284C7',
      render(p, t) {
        const mat = `<rect x="82" y="294" width="320" height="9" rx="4" fill="#64748B" />`;
        const hip = pt(246, 282);
        const shoulder = pt(176, lerp(282, 250, p));
        const hand = pt(106, lerp(286, 228, p));
        const foot = pt(364, lerp(286, 242, p));
        return `
          ${mat}
          ${arrowVertical(88, 214, 272, t >= 0.5, '#0284C7')}
          ${glowSpot(pt(216, 272), 18, '#0284C7', p)}
          ${limb(hip, foot, 15, '#334155')}
          ${limb(shoulder, hip, 19, '#0F172A')}
          ${limb(shoulder, hand, 11, '#1E293B')}
          ${head(pt(shoulder.x - 26, shoulder.y - 10), 15)}
        `;
      },
    },
    {
      slug: 'face-pull-polia',
      accent: '#0284C7',
      render(p, t) {
        const tower = `<rect x="352" y="24" width="22" height="278" rx="4" fill="#334155" />`;
        const hip = pt(190, 206);
        const foot = pt(192, 294);
        const shoulder = pt(196, 126);
        const headP = pt(198, 94);
        const hand = pt(lerp(282, 218, p), lerp(124, 102, p));
        const elbow = pt(lerp(240, 174, p), lerp(126, 112, p));
        return `
          ${tower}
          <line x1="352" y1="112" x2="${hand.x}" y2="${hand.y}" stroke="#64748B" stroke-width="3" />
          ${arrowHorizontal(218, 306, 72, t >= 0.5, '#0284C7')}
          ${limb(hip, foot, 16, '#334155')}
          ${glowSpot(pt(188, 122), 17, '#0284C7', p)}
          ${limb(hip, shoulder, 20, '#0F172A')}
          ${limb(shoulder, elbow, 12, '#334155')}
          ${limb(elbow, hand, 11, '#1E293B')}
          ${joint(hand, 7, '#0F172A')}
          ${head(headP, 16)}
        `;
      },
    },

    // ================= PERNAS & GLÚTEOS (+10) =================
    {
      slug: 'mesa-flexora',
      accent: '#10B981',
      render(p, t) {
        const bench = `<rect x="112" y="220" width="214" height="16" rx="6" fill="#475569" />
                       <rect x="142" y="236" width="14" height="66" fill="#64748B" />
                       <rect x="292" y="236" width="14" height="66" fill="#64748B" />`;
        const shoulder = pt(158, 208);
        const hip = pt(238, 210);
        const knee = pt(314, 214);
        const angle = lerp(0.08, -Math.PI * 0.58, p);
        const foot = pt(knee.x + Math.cos(angle) * 76, knee.y + Math.sin(angle) * 76);
        return `
          ${bench}
          ${arrowVertical(394, 134, 214, t >= 0.5, '#10B981')}
          ${glowSpot(pt(276, 204), 17, '#10B981', p)}
          ${limb(shoulder, hip, 19, '#0F172A')}
          ${limb(hip, knee, 17, '#1E293B')}
          ${limb(knee, foot, 15, '#334155')}
          <circle cx="${foot.x}" cy="${foot.y - 8}" r="10" fill="#0F172A" />
          ${head(pt(126, 200), 15)}
        `;
      },
    },
    {
      slug: 'cadeira-flexora',
      accent: '#10B981',
      render(p, t) {
        const seat = `<rect x="160" y="138" width="16" height="92" rx="5" fill="#475569" />
                      <rect x="160" y="222" width="96" height="16" rx="5" fill="#475569" />
                      <rect x="200" y="238" width="16" height="64" fill="#64748B" />`;
        const shoulder = pt(192, 156);
        const hip = pt(196, 212);
        const knee = pt(256, 214);
        const angle = lerp(0.06, Math.PI * 0.56, p);
        const foot = pt(knee.x + Math.cos(angle) * 74, knee.y + Math.sin(angle) * 74);
        return `
          ${seat}
          ${arrowVertical(346, 208, 286, t < 0.5, '#10B981')}
          ${glowSpot(pt(226, 218), 17, '#10B981', p)}
          ${limb(shoulder, hip, 20, '#0F172A')}
          ${limb(hip, knee, 17, '#1E293B')}
          ${limb(knee, foot, 15, '#334155')}
          <circle cx="${foot.x - 6}" cy="${foot.y + 6}" r="10" fill="#0F172A" />
          ${head(pt(194, 122), 16)}
        `;
      },
    },
    {
      slug: 'cadeira-abdutora',
      accent: '#10B981',
      render(p, t) {
        const seat = `<rect x="196" y="138" width="88" height="94" rx="10" fill="#475569" />
                      <rect x="233" y="232" width="14" height="70" fill="#64748B" />`;
        const hipL = pt(224, 218);
        const hipR = pt(256, 218);
        const kneeL = pt(lerp(212, 150, p), 232);
        const kneeR = pt(lerp(268, 330, p), 232);
        return `
          ${seat}
          ${arrowHorizontal(118, 184, 186, t >= 0.5, '#10B981')}
          ${arrowHorizontal(296, 362, 186, t < 0.5, '#10B981')}
          <polygon points="214,146 266,146 258,220 222,220" fill="#0F172A" />
          ${glowSpot(pt(204, 224), 15, '#10B981', p)}
          ${glowSpot(pt(276, 224), 15, '#10B981', p)}
          ${limb(hipL, kneeL, 17, '#1E293B')}
          ${limb(hipR, kneeR, 17, '#1E293B')}
          ${limb(kneeL, pt(kneeL.x - 4, 294), 14, '#334155')}
          ${limb(kneeR, pt(kneeR.x + 4, 294), 14, '#334155')}
          ${head(pt(240, 118), 16)}
        `;
      },
    },
    {
      slug: 'cadeira-adutora',
      accent: '#10B981',
      render(p, t) {
        const seat = `<rect x="196" y="138" width="88" height="94" rx="10" fill="#475569" />
                      <rect x="233" y="232" width="14" height="70" fill="#64748B" />`;
        const hipL = pt(224, 218);
        const hipR = pt(256, 218);
        const kneeL = pt(lerp(154, 224, p), 232);
        const kneeR = pt(lerp(326, 256, p), 232);
        return `
          ${seat}
          ${arrowHorizontal(132, 198, 186, t < 0.5, '#10B981')}
          ${arrowHorizontal(282, 348, 186, t >= 0.5, '#10B981')}
          <polygon points="214,146 266,146 258,220 222,220" fill="#0F172A" />
          ${glowSpot(pt(240, 232), 18, '#10B981', p)}
          ${limb(hipL, kneeL, 17, '#1E293B')}
          ${limb(hipR, kneeR, 17, '#1E293B')}
          ${limb(kneeL, pt(kneeL.x, 294), 14, '#334155')}
          ${limb(kneeR, pt(kneeR.x, 294), 14, '#334155')}
          ${head(pt(240, 118), 16)}
        `;
      },
    },
    {
      slug: 'elevacao-pelvica-solo',
      accent: '#10B981',
      render(p, t) {
        const mat = `<rect x="82" y="294" width="320" height="9" rx="4" fill="#64748B" />`;
        const shoulder = pt(156, 282);
        const hip = pt(238, lerp(282, 224, p));
        const knee = pt(302, lerp(224, 218, p));
        const foot = pt(322, 290);
        return `
          ${mat}
          ${arrowVertical(238, 150, 212, t >= 0.5, '#10B981')}
          ${glowSpot(hip, 20, '#10B981', p)}
          ${limb(shoulder, hip, 20, '#0F172A')}
          ${limb(hip, knee, 17, '#1E293B')}
          ${limb(knee, foot, 15, '#334155')}
          ${head(pt(122, 280), 15)}
        `;
      },
    },
    {
      slug: 'elevacao-pelvica-barra',
      accent: '#10B981',
      render(p, t) {
        const bench = `<rect x="92" y="216" width="84" height="86" rx="8" fill="#475569" />`;
        const shoulder = pt(178, 216);
        const hip = pt(252, lerp(266, 212, p));
        const knee = pt(324, 214);
        const foot = pt(332, 292);
        return `
          ${bench}
          ${arrowVertical(252, 134, 198, t >= 0.5, '#10B981')}
          ${glowSpot(hip, 20, '#10B981', p)}
          ${limb(shoulder, hip, 20, '#0F172A')}
          ${limb(hip, knee, 17, '#1E293B')}
          ${limb(knee, foot, 15, '#334155')}
          ${barbellEnd(pt(hip.x + 2, hip.y - 12), 20)}
          ${head(pt(154, 192), 15)}
        `;
      },
    },
    {
      slug: 'stiff-halteres',
      accent: '#10B981',
      render(p, t) {
        const foot = pt(246, 294);
        const knee = pt(252, 236);
        const hip = pt(lerp(244, 196, p), lerp(180, 184, p));
        const shoulder = pt(lerp(244, 286, p), lerp(110, 176, p));
        const hand = pt(lerp(256, 278, p), lerp(196, 250, p));
        return `
          ${arrowVertical(138, 128, 224, t < 0.5, '#10B981')}
          ${limb(foot, knee, 15, '#334155')}
          ${glowSpot(pt((hip.x + knee.x) / 2 - 6, (hip.y + knee.y) / 2), 18, '#10B981', p)}
          ${glowSpot(hip, 14, '#10B981', p)}
          ${limb(knee, hip, 17, '#1E293B')}
          ${limb(hip, shoulder, 20, '#0F172A')}
          ${limb(shoulder, hand, 11, '#334155')}
          ${dumbbell(hand, 0)}
          ${head(pt(shoulder.x + (p * 18), shoulder.y - 22), 16)}
        `;
      },
    },
    {
      slug: 'agachamento-goblet-halter',
      accent: '#10B981',
      render(p, t) {
        const foot = pt(245, 296);
        const knee = pt(lerp(248, 284, p), lerp(236, 240, p));
        const hip = pt(lerp(236, 186, p), lerp(180, 234, p));
        const shoulder = pt(lerp(240, 236, p), lerp(110, 156, p));
        const hand = pt(shoulder.x + 26, shoulder.y + 26);
        return `
          ${arrowVertical(132, 126, 218, t < 0.5, '#10B981')}
          ${limb(foot, knee, 15, '#334155')}
          ${glowSpot(pt((hip.x + knee.x) / 2, (hip.y + knee.y) / 2), 17, '#10B981', p)}
          ${limb(knee, hip, 17, '#1E293B')}
          ${limb(hip, shoulder, 20, '#0F172A')}
          ${limb(shoulder, hand, 12, '#334155')}
          ${dumbbell(hand, 90)}
          ${head(pt(shoulder.x + 4, shoulder.y - 24), 16)}
        `;
      },
    },
    {
      slug: 'agachamento-bulgaro-halteres',
      accent: '#10B981',
      render(p, t) {
        const bench = `<rect x="96" y="236" width="76" height="66" rx="6" fill="#475569" />`;
        const hipY = lerp(176, 224, p);
        const hip = pt(246, hipY);
        const shoulder = pt(252, hipY - 68);
        const frontFoot = pt(314, 294);
        const frontKnee = pt(lerp(298, 314, p), lerp(234, 232, p));
        const backFoot = pt(164, 238);
        const backKnee = pt(lerp(212, 214, p), lerp(238, 278, p));
        const hand = pt(248, hipY + 18);
        return `
          ${bench}
          ${arrowVertical(382, 134, 224, t < 0.5, '#10B981')}
          ${limb(hip, backKnee, 15, '#475569')}
          ${limb(backKnee, backFoot, 13, '#64748B')}
          ${glowSpot(pt((hip.x + frontKnee.x) / 2, (hip.y + frontKnee.y) / 2), 17, '#10B981', p)}
          ${limb(hip, frontKnee, 17, '#1E293B')}
          ${limb(frontKnee, frontFoot, 15, '#334155')}
          ${limb(shoulder, hip, 20, '#0F172A')}
          ${limb(shoulder, hand, 11, '#334155')}
          ${dumbbell(hand, 0)}
          ${head(pt(shoulder.x + 4, shoulder.y - 24), 16)}
        `;
      },
    },
    {
      slug: 'panturrilha-em-pe',
      accent: '#10B981',
      render(p, t) {
        const lift = lerp(0, -24, p);
        const step = `<rect x="206" y="280" width="70" height="22" rx="4" fill="#475569" />`;
        const foot = pt(242, 276);
        const heel = pt(222, 278 + lift);
        const knee = pt(240, 220 + lift);
        const hip = pt(238, 162 + lift);
        const shoulder = pt(238, 96 + lift);
        return `
          ${step}
          ${arrowVertical(336, 176, 256, t >= 0.5, '#10B981')}
          ${glowSpot(pt(232, 248 + lift), 16, '#10B981', p)}
          ${limb(knee, heel, 14, '#334155')}
          ${limb(heel, foot, 10, '#0F172A')}
          ${limb(hip, knee, 16, '#1E293B')}
          ${limb(shoulder, hip, 20, '#0F172A')}
          ${head(pt(238, 68 + lift), 16)}
        `;
      },
    },

    // ================= OMBROS (+6) =================
    {
      slug: 'desenvolvimento-maquina',
      accent: '#F59E0B',
      render(p, t) {
        const seat = `<rect x="218" y="136" width="44" height="96" rx="8" fill="#475569" />
                      <rect x="200" y="230" width="80" height="14" rx="5" fill="#334155" />
                      <rect x="233" y="244" width="14" height="58" fill="#64748B" />`;
        const shoulderL = pt(214, 154);
        const shoulderR = pt(266, 154);
        const handL = pt(lerp(174, 194, p), lerp(128, 60, p));
        const handR = pt(lerp(306, 286, p), lerp(128, 60, p));
        const elbowL = pt(lerp(174, 194, p), lerp(168, 112, p));
        const elbowR = pt(lerp(306, 286, p), lerp(168, 112, p));
        return `
          ${seat}
          <line x1="${handL.x}" y1="${handL.y}" x2="${handL.x - 18}" y2="${handL.y}" stroke="#0F172A" stroke-width="7" stroke-linecap="round" />
          <line x1="${handR.x}" y1="${handR.y}" x2="${handR.x + 18}" y2="${handR.y}" stroke="#0F172A" stroke-width="7" stroke-linecap="round" />
          ${arrowVertical(360, 62, 146, t >= 0.5, '#F59E0B')}
          ${glowSpot(shoulderL, 15, '#F59E0B', p)}
          ${glowSpot(shoulderR, 15, '#F59E0B', p)}
          <polygon points="212,148 268,148 258,228 222,228" fill="#0F172A" />
          ${limb(shoulderL, elbowL, 12, '#334155')}
          ${limb(elbowL, handL, 11, '#1E293B')}
          ${limb(shoulderR, elbowR, 12, '#334155')}
          ${limb(elbowR, handR, 11, '#1E293B')}
          ${limb(pt(226, 230), pt(222, 294), 14, '#334155')}
          ${limb(pt(254, 230), pt(258, 294), 14, '#334155')}
          ${head(pt(240, 120), 16)}
        `;
      },
    },
    {
      slug: 'desenvolvimento-militar-barra',
      accent: '#F59E0B',
      render(p, t) {
        const foot = pt(236, 294);
        const hip = pt(236, 206);
        const shoulder = pt(236, 128);
        const hand = pt(244, lerp(124, 52, p));
        const elbow = pt(248, lerp(164, 92, p));
        return `
          ${arrowVertical(340, 54, 144, t >= 0.5, '#F59E0B')}
          ${limb(hip, foot, 16, '#334155')}
          ${glowSpot(shoulder, 17, '#F59E0B', p)}
          ${limb(hip, shoulder, 20, '#0F172A')}
          ${limb(shoulder, elbow, 12, '#334155')}
          ${limb(elbow, hand, 11, '#1E293B')}
          ${barbellEnd(hand, 18)}
          ${head(pt(232, 98), 16)}
        `;
      },
    },
    {
      slug: 'elevacao-frontal-halteres',
      accent: '#F59E0B',
      render(p, t) {
        const foot = pt(214, 294);
        const hip = pt(214, 204);
        const shoulder = pt(214, 124);
        const angle = lerp(Math.PI * 0.44, -0.02, p);
        const hand = pt(shoulder.x + Math.cos(angle) * 84, shoulder.y + Math.sin(angle) * 84);
        return `
          ${arrowVertical(346, 114, 204, t >= 0.5, '#F59E0B')}
          ${limb(hip, foot, 16, '#334155')}
          ${glowSpot(pt(222, 126), 16, '#F59E0B', p)}
          ${limb(hip, shoulder, 20, '#0F172A')}
          ${limb(shoulder, hand, 12, '#334155')}
          ${dumbbell(hand, 90)}
          ${head(pt(214, 92), 16)}
        `;
      },
    },
    {
      slug: 'crucifixo-inverso-halteres',
      accent: '#F59E0B',
      render(p, t) {
        const foot = pt(248, 294);
        const knee = pt(260, 232);
        const hip = pt(236, 178);
        const shoulder = pt(178, 146);
        const hand = pt(lerp(184, 176, p), lerp(234, 126, p));
        return `
          ${arrowVertical(114, 122, 224, t >= 0.5, '#F59E0B')}
          ${limb(foot, knee, 15, '#334155')}
          ${limb(knee, hip, 16, '#1E293B')}
          ${glowSpot(pt(184, 144), 17, '#F59E0B', p)}
          ${limb(hip, shoulder, 20, '#0F172A')}
          ${limb(shoulder, hand, 12, '#334155')}
          ${dumbbell(hand, 0)}
          ${head(pt(148, 134), 16)}
        `;
      },
    },
    {
      slug: 'crucifixo-inverso-maquina',
      accent: '#F59E0B',
      render(p, t) {
        const seat = `<rect x="218" y="134" width="44" height="94" rx="8" fill="#475569" />
                      <rect x="200" y="228" width="80" height="14" rx="5" fill="#334155" />
                      <rect x="233" y="242" width="14" height="60" fill="#64748B" />`;
        const shoulderL = pt(216, 154);
        const shoulderR = pt(264, 154);
        const handL = pt(lerp(222, 134, p), 160);
        const handR = pt(lerp(258, 346, p), 160);
        return `
          ${seat}
          ${arrowHorizontal(126, 200, 112, t >= 0.5, '#F59E0B')}
          ${arrowHorizontal(280, 354, 112, t < 0.5, '#F59E0B')}
          <polygon points="214,148 266,148 256,226 224,226" fill="#0F172A" />
          ${glowSpot(shoulderL, 15, '#F59E0B', p)}
          ${glowSpot(shoulderR, 15, '#F59E0B', p)}
          ${limb(shoulderL, handL, 12, '#334155')}
          ${limb(shoulderR, handR, 12, '#334155')}
          ${joint(handL, 7, '#0F172A')}
          ${joint(handR, 7, '#0F172A')}
          ${limb(pt(226, 228), pt(222, 294), 14, '#334155')}
          ${limb(pt(254, 228), pt(258, 294), 14, '#334155')}
          ${head(pt(240, 118), 16)}
        `;
      },
    },
    {
      slug: 'encolhimento-ombros-halteres',
      accent: '#F59E0B',
      render(p, t) {
        const shrug = lerp(0, -18, p);
        const shoulderL = pt(212, 128 + shrug);
        const shoulderR = pt(268, 128 + shrug);
        const handL = pt(204, 220 + shrug);
        const handR = pt(276, 220 + shrug);
        return `
          ${arrowVertical(346, 108, 166, t >= 0.5, '#F59E0B')}
          ${glowSpot(pt(224, 118 + shrug), 14, '#F59E0B', p)}
          ${glowSpot(pt(256, 118 + shrug), 14, '#F59E0B', p)}
          <polygon points="210,${124 + shrug} 270,${124 + shrug} 258,204 222,204" fill="#0F172A" />
          ${limb(pt(230, 204), pt(226, 294), 15, '#334155')}
          ${limb(pt(250, 204), pt(254, 294), 15, '#334155')}
          ${limb(shoulderL, handL, 12, '#334155')}
          ${limb(shoulderR, handR, 12, '#334155')}
          ${dumbbell(handL, 90)}
          ${dumbbell(handR, 90)}
          ${head(pt(240, 92), 17)}
        `;
      },
    },

    // ================= BRAÇOS (+6) =================
    {
      slug: 'rosca-martelo-halteres',
      accent: '#8B5CF6',
      render(p, t) {
        const shoulder = pt(226, 122);
        const hip = pt(226, 204);
        const foot = pt(226, 294);
        const elbow = pt(230, 174);
        const angle = lerp(Math.PI * 0.45, -Math.PI * 0.36, p);
        const hand = pt(elbow.x + Math.cos(angle) * 52, elbow.y + Math.sin(angle) * 52);
        return `
          ${arrowVertical(334, 126, 220, t >= 0.5, '#8B5CF6')}
          ${limb(hip, foot, 16, '#334155')}
          ${limb(shoulder, hip, 20, '#0F172A')}
          ${glowSpot(pt(238, 158), 16, '#8B5CF6', p)}
          ${limb(shoulder, elbow, 13, '#334155')}
          ${limb(elbow, hand, 12, '#1E293B')}
          ${dumbbell(hand, 90)}
          ${head(pt(228, 90), 16)}
        `;
      },
    },
    {
      slug: 'rosca-concentrada-halter',
      accent: '#8B5CF6',
      render(p, t) {
        const bench = `<rect x="148" y="232" width="110" height="14" rx="5" fill="#475569" />
                       <rect x="196" y="246" width="14" height="56" fill="#64748B" />`;
        const hip = pt(196, 224);
        const knee = pt(264, 228);
        const foot = pt(274, 294);
        const shoulder = pt(226, 152);
        const elbow = pt(258, 214);
        const hand = pt(lerp(262, 240, p), lerp(272, 166, p));
        return `
          ${bench}
          ${arrowVertical(338, 156, 258, t >= 0.5, '#8B5CF6')}
          ${limb(hip, knee, 16, '#334155')}
          ${limb(knee, foot, 14, '#475569')}
          ${limb(shoulder, hip, 20, '#0F172A')}
          ${glowSpot(pt(246, 186), 15, '#8B5CF6', p)}
          ${limb(shoulder, elbow, 12, '#334155')}
          ${limb(elbow, hand, 11, '#1E293B')}
          ${dumbbell(hand, 0)}
          ${head(pt(240, 120), 16)}
        `;
      },
    },
    {
      slug: 'rosca-polia-baixa',
      accent: '#8B5CF6',
      render(p, t) {
        const tower = `<rect x="342" y="24" width="22" height="278" rx="4" fill="#334155" />`;
        const shoulder = pt(212, 122);
        const hip = pt(212, 204);
        const foot = pt(212, 294);
        const elbow = pt(218, 174);
        const angle = lerp(Math.PI * 0.42, -Math.PI * 0.34, p);
        const hand = pt(elbow.x + Math.cos(angle) * 52, elbow.y + Math.sin(angle) * 52);
        return `
          ${tower}
          <line x1="342" y1="280" x2="${hand.x}" y2="${hand.y}" stroke="#64748B" stroke-width="3" />
          ${arrowVertical(144, 130, 224, t >= 0.5, '#8B5CF6')}
          ${limb(hip, foot, 16, '#334155')}
          ${limb(shoulder, hip, 20, '#0F172A')}
          ${glowSpot(pt(222, 154), 15, '#8B5CF6', p)}
          ${limb(shoulder, elbow, 13, '#334155')}
          ${limb(elbow, hand, 12, '#1E293B')}
          ${joint(hand, 7, '#0F172A')}
          ${head(pt(216, 90), 16)}
        `;
      },
    },
    {
      slug: 'triceps-frances-halter',
      accent: '#8B5CF6',
      render(p, t) {
        const seat = `<rect x="184" y="232" width="90" height="14" rx="5" fill="#475569" />
                      <rect x="222" y="246" width="14" height="56" fill="#64748B" />`;
        const hip = pt(222, 222);
        const shoulder = pt(222, 148);
        const elbow = pt(222, 92);
        const hand = pt(lerp(186, 222, p), lerp(112, 38, p));
        return `
          ${seat}
          ${arrowVertical(314, 42, 128, t >= 0.5, '#8B5CF6')}
          ${limb(hip, pt(274, 232), 16, '#334155')}
          ${limb(pt(274, 232), pt(282, 294), 14, '#475569')}
          ${limb(shoulder, hip, 20, '#0F172A')}
          ${glowSpot(pt(216, 118), 15, '#8B5CF6', p)}
          ${limb(shoulder, elbow, 12, '#334155')}
          ${limb(elbow, hand, 11, '#1E293B')}
          ${dumbbell(hand, 90)}
          ${head(pt(232, 116), 16)}
        `;
      },
    },
    {
      slug: 'triceps-testa-barra',
      accent: '#8B5CF6',
      render(p, t) {
        const bench = `<rect x="130" y="218" width="205" height="16" rx="6" fill="#475569" />
                       <rect x="152" y="234" width="14" height="68" fill="#64748B" />
                       <rect x="302" y="234" width="14" height="68" fill="#64748B" />`;
        const shoulder = pt(196, 206);
        const hip = pt(286, 208);
        const knee = pt(342, 222);
        const foot = pt(354, 294);
        const elbow = pt(194, 150);
        const hand = pt(lerp(196, 148, p), lerp(96, 158, p));
        return `
          ${bench}
          ${arrowVertical(108, 98, 174, t < 0.5, '#8B5CF6')}
          ${limb(hip, knee, 16, '#334155')}
          ${limb(knee, foot, 14, '#475569')}
          ${limb(shoulder, hip, 20, '#0F172A')}
          ${glowSpot(pt(190, 176), 15, '#8B5CF6', p)}
          ${limb(shoulder, elbow, 12, '#334155')}
          ${limb(elbow, hand, 11, '#1E293B')}
          ${barbellEnd(hand, 16)}
          ${head(pt(160, 200), 15)}
        `;
      },
    },
    {
      slug: 'mergulho-banco-triceps',
      accent: '#8B5CF6',
      render(p, t) {
        const bench = `<rect x="100" y="216" width="96" height="86" rx="6" fill="#475569" />`;
        const hand = pt(192, 216);
        const drop = lerp(0, 44, p);
        const shoulder = pt(218, 176 + drop);
        const hip = pt(228, 232 + drop);
        const knee = pt(294, 234 + drop * 0.4);
        const foot = pt(312, 294);
        const elbow = pt(194, 198 + drop * 0.5);
        return `
          ${bench}
          ${arrowVertical(366, 174, 250, t < 0.5, '#8B5CF6')}
          ${limb(hip, knee, 16, '#334155')}
          ${limb(knee, foot, 14, '#475569')}
          ${glowSpot(pt(204, 190 + drop * 0.7), 15, '#8B5CF6', p)}
          ${limb(shoulder, hip, 19, '#0F172A')}
          ${limb(shoulder, elbow, 12, '#334155')}
          ${limb(elbow, hand, 11, '#1E293B')}
          ${head(pt(222, 146 + drop), 15)}
        `;
      },
    },

    // ================= ABDÔMEN / CORE (+5) =================
    {
      slug: 'prancha-lateral',
      accent: '#06B6D4',
      render(p) {
        const breath = lerp(0, -4, p);
        const mat = `<rect x="82" y="294" width="320" height="9" rx="4" fill="#64748B" />`;
        const elbow = pt(154, 290);
        const shoulder = pt(156, 224 + breath);
        const hip = pt(256, 244 + breath);
        const foot = pt(368, 288);
        return `
          ${mat}
          <line x1="120" y1="214" x2="374" y2="278" stroke="#06B6D4" stroke-width="2.5" stroke-dasharray="8 6" opacity="0.65" />
          ${glowSpot(pt(218, 246 + breath), 20, '#06B6D4', p)}
          ${limb(hip, foot, 15, '#334155')}
          ${limb(shoulder, hip, 20, '#0F172A')}
          ${limb(shoulder, elbow, 12, '#334155')}
          ${limb(shoulder, pt(160, 170 + breath), 10, '#475569')}
          ${head(pt(126, 208 + breath), 15)}
        `;
      },
    },
    {
      slug: 'abdominal-bicicleta',
      accent: '#06B6D4',
      render(p, t) {
        const mat = `<rect x="82" y="294" width="320" height="9" rx="4" fill="#64748B" />`;
        const p2 = ease((t + 0.5) % 1);
        const hip = pt(238, 282);
        const shoulder = pt(168, lerp(252, 236, p));
        const kneeA = pt(lerp(268, 318, p), lerp(218, 256, p));
        const footA = pt(lerp(318, 378, p), lerp(226, 248, p));
        const kneeB = pt(lerp(268, 318, p2), lerp(218, 256, p2));
        const footB = pt(lerp(318, 378, p2), lerp(226, 248, p2));
        return `
          ${mat}
          ${glowSpot(pt(208, 266), 20, '#06B6D4', p)}
          ${limb(hip, kneeB, 14, '#64748B')}
          ${limb(kneeB, footB, 12, '#94A3B8')}
          ${limb(hip, kneeA, 16, '#1E293B')}
          ${limb(kneeA, footA, 14, '#334155')}
          ${limb(hip, shoulder, 20, '#0F172A')}
          ${limb(shoulder, pt(lerp(212, 184, p), 226), 10, '#334155')}
          ${head(pt(146, 224), 15)}
        `;
      },
    },
    {
      slug: 'elevacao-pernas-deitado',
      accent: '#06B6D4',
      render(p, t) {
        const mat = `<rect x="82" y="294" width="320" height="9" rx="4" fill="#64748B" />`;
        const shoulder = pt(148, 284);
        const hip = pt(236, 284);
        const angle = lerp(-0.18, -Math.PI * 0.48, p);
        const foot = pt(hip.x + Math.cos(angle) * 124, hip.y + Math.sin(angle) * 124);
        return `
          ${mat}
          ${arrowVertical(360, 164, 258, t >= 0.5, '#06B6D4')}
          ${glowSpot(pt(214, 274), 18, '#06B6D4', p)}
          ${limb(shoulder, hip, 20, '#0F172A')}
          ${limb(hip, foot, 16, '#1E293B')}
          ${head(pt(116, 280), 15)}
        `;
      },
    },
    {
      slug: 'dead-bug-core',
      accent: '#06B6D4',
      render(p, t) {
        const mat = `<rect x="82" y="294" width="320" height="9" rx="4" fill="#64748B" />`;
        const shoulder = pt(164, 282);
        const hip = pt(246, 282);
        const armAngle = lerp(-Math.PI * 0.5, -Math.PI * 0.92, p);
        const hand = pt(shoulder.x + Math.cos(armAngle) * 74, shoulder.y + Math.sin(armAngle) * 74);
        const knee = pt(lerp(256, 314, p), lerp(218, 254, p));
        const foot = pt(lerp(314, 374, p), lerp(218, 266, p));
        return `
          ${mat}
          ${glowSpot(pt(208, 276), 19, '#06B6D4', p)}
          ${arrowHorizontal(96, 162, 188, t >= 0.5, '#06B6D4')}
          ${limb(shoulder, hip, 20, '#0F172A')}
          ${limb(shoulder, hand, 11, '#334155')}
          ${limb(hip, knee, 16, '#1E293B')}
          ${limb(knee, foot, 14, '#334155')}
          ${head(pt(134, 280), 15)}
        `;
      },
    },
    {
      slug: 'abdominal-cabo-ajoelhado',
      accent: '#06B6D4',
      render(p, t) {
        const tower = `<rect x="336" y="24" width="24" height="278" rx="4" fill="#334155" />`;
        const knee = pt(236, 290);
        const foot = pt(182, 292);
        const hip = pt(204, 224);
        const shoulder = pt(lerp(220, 246, p), lerp(152, 204, p));
        const hand = pt(shoulder.x + 14, shoulder.y - 12);
        return `
          ${tower}
          <line x1="336" y1="54" x2="${hand.x}" y2="${hand.y}" stroke="#64748B" stroke-width="3" />
          ${arrowVertical(138, 150, 232, t < 0.5, '#06B6D4')}
          ${limb(foot, knee, 14, '#475569')}
          ${limb(knee, hip, 16, '#334155')}
          ${glowSpot(pt(222, lerp(196, 214, p)), 18, '#06B6D4', p)}
          ${limb(hip, shoulder, 20, '#0F172A')}
          ${limb(shoulder, hand, 10, '#334155')}
          ${head(pt(shoulder.x + 16, shoulder.y - 24), 15)}
        `;
      },
    },
  ];
}
