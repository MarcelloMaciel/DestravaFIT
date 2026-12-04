/**
 * Definições biomecânicas dos 30 novos exercícios (61 a 90):
 * 8 PUSH, 8 PULL, 8 LEGS (incluindo stiff-barra) e 6 CORE.
 */
export function buildNew30Scenes(h) {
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
    // ================= PUSH (+8) =================
    {
      slug: 'supino-declinado-barra',
      accent: '#F43F5E',
      render(p, t) {
        const bench = `<polygon points="150,185 280,224 275,240 145,201" fill="#475569" />
                       <rect x="274" y="182" width="16" height="58" rx="5" fill="#475569" />
                       <rect x="166" y="110" width="10" height="192" fill="#94A3B8" />
                       <rect x="275" y="240" width="14" height="62" fill="#64748B" />`;
        const shoulder = pt(186, 188);
        const hip = pt(268, 212);
        const knee = pt(302, 184);
        const foot = pt(310, 232);
        const headP = pt(154, 178);
        const hand = pt(204, lerp(92, 168, p));
        const elbow = pt(192, lerp(142, 216, p));
        return `
          ${bench}
          ${arrowVertical(108, 92, 174, t < 0.5, '#F43F5E')}
          ${limb(hip, knee, 16, '#334155')}
          ${limb(knee, foot, 14, '#475569')}
          ${limb(shoulder, hip, 20, '#0F172A')}
          ${glowSpot(pt(206, 192), 18, '#F43F5E', p)}
          ${limb(shoulder, elbow, 13, '#334155')}
          ${limb(elbow, hand, 12, '#1E293B')}
          ${barbellEnd(hand, 20)}
          ${head(headP, 16)}
        `;
      },
    },
    {
      slug: 'crucifixo-inclinado-halteres',
      accent: '#F43F5E',
      render(p, t) {
        const bench = `<polygon points="196,158 284,158 276,226 204,226" fill="#475569" />
                       <rect x="232" y="226" width="16" height="76" fill="#64748B" />`;
        const shoulderL = pt(214, 172);
        const shoulderR = pt(266, 172);
        const headP = pt(240, 140);
        const angle = lerp(0.18, 1.38, p);
        const armLen = 68;
        const handL = pt(shoulderL.x - Math.cos(angle) * armLen, shoulderL.y - Math.sin(angle) * armLen);
        const handR = pt(shoulderR.x + Math.cos(angle) * armLen, shoulderR.y - Math.sin(angle) * armLen);
        return `
          ${bench}
          ${arrowHorizontal(140, 210, 96, t < 0.5, '#F43F5E')}
          ${arrowHorizontal(270, 340, 96, t >= 0.5, '#F43F5E')}
          ${glowSpot(pt(240, 178), 20, '#F43F5E', p)}
          ${limb(shoulderL, handL, 12, '#334155')}
          ${limb(shoulderR, handR, 12, '#334155')}
          ${dumbbell(handL, -15)}
          ${dumbbell(handR, 15)}
          ${head(headP, 16)}
        `;
      },
    },
    {
      slug: 'crossover-polia-baixa',
      accent: '#F43F5E',
      render(p, t) {
        const towers = `<rect x="74" y="24" width="18" height="278" rx="4" fill="#334155" />
                        <rect x="388" y="24" width="18" height="278" rx="4" fill="#334155" />`;
        const shoulderL = pt(218, 138);
        const shoulderR = pt(262, 138);
        const handL = pt(lerp(136, 228, p), lerp(236, 134, p));
        const handR = pt(lerp(344, 252, p), lerp(236, 134, p));
        return `
          ${towers}
          <line x1="92" y1="278" x2="${handL.x}" y2="${handL.y}" stroke="#64748B" stroke-width="2.5" />
          <line x1="388" y1="278" x2="${handR.x}" y2="${handR.y}" stroke="#64748B" stroke-width="2.5" />
          ${arrowVertical(124, 134, 224, t >= 0.5, '#F43F5E')}
          <polygon points="214,132 266,132 256,216 224,216" fill="#0F172A" />
          ${glowSpot(pt(240, 146), 18, '#F43F5E', p)}
          ${limb(shoulderL, handL, 12, '#334155')}
          ${limb(shoulderR, handR, 12, '#334155')}
          ${joint(handL, 7, '#0F172A')}
          ${joint(handR, 7, '#0F172A')}
          ${limb(pt(226, 216), pt(220, 294), 14, '#334155')}
          ${limb(pt(254, 216), pt(260, 294), 14, '#334155')}
          ${head(pt(240, 102), 16)}
        `;
      },
    },
    {
      slug: 'paralelas-peito-triceps',
      accent: '#F43F5E',
      render(p, t) {
        const bars = `<rect x="190" y="162" width="100" height="10" rx="4" fill="#475569" />
                      <rect x="196" y="172" width="12" height="130" fill="#64748B" />
                      <rect x="272" y="172" width="12" height="130" fill="#64748B" />`;
        const shoulder = pt(236, lerp(110, 166, p));
        const hip = pt(218, lerp(180, 232, p));
        const foot = pt(210, lerp(244, 286, p));
        const elbow = pt(lerp(220, 200, p), lerp(142, 160, p));
        const hand = pt(236, 162);
        return `
          ${bars}
          ${arrowVertical(146, 112, 196, t < 0.5, '#F43F5E')}
          ${limb(hip, foot, 15, '#334155')}
          ${limb(shoulder, hip, 20, '#0F172A')}
          ${glowSpot(pt(230, shoulder.y + 16), 18, '#F43F5E', p)}
          ${limb(shoulder, elbow, 12, '#334155')}
          ${limb(elbow, hand, 11, '#1E293B')}
          ${joint(hand, 7, '#0F172A')}
          ${head(pt(shoulder.x + 12, shoulder.y - 24), 16)}
        `;
      },
    },
    {
      slug: 'desenvolvimento-arnold-halteres',
      accent: '#F59E0B',
      render(p, t) {
        const bench = `<rect x="195" y="138" width="14" height="100" rx="5" fill="#475569" />
                       <rect x="195" y="232" width="92" height="14" rx="5" fill="#475569" />
                       <rect x="234" y="246" width="14" height="56" fill="#64748B" />`;
        const shoulderL = pt(208, 152);
        const shoulderR = pt(244, 152);
        const handL = pt(lerp(196, 186, p), lerp(140, 62, p));
        const handR = pt(lerp(256, 266, p), lerp(140, 62, p));
        const elbowL = pt(lerp(186, 174, p), lerp(184, 108, p));
        const elbowR = pt(lerp(266, 278, p), lerp(184, 108, p));
        return `
          ${bench}
          ${arrowVertical(346, 62, 146, t >= 0.5, '#F59E0B')}
          ${glowSpot(shoulderL, 14, '#F59E0B', p)}
          ${glowSpot(shoulderR, 14, '#F59E0B', p)}
          <polygon points="205,146 247,146 242,226 210,226" fill="#0F172A" />
          ${limb(shoulderL, elbowL, 12, '#334155')}
          ${limb(elbowL, handL, 11, '#1E293B')}
          ${limb(shoulderR, elbowR, 12, '#334155')}
          ${limb(elbowR, handR, 11, '#1E293B')}
          ${dumbbell(handL, lerp(90, 0, p))}
          ${dumbbell(handR, lerp(90, 0, p))}
          ${limb(pt(214, 226), pt(214, 294), 14, '#334155')}
          ${limb(pt(238, 226), pt(238, 294), 14, '#334155')}
          ${head(pt(226, 120), 16)}
        `;
      },
    },
    {
      slug: 'elevacao-lateral-polia',
      accent: '#F59E0B',
      render(p, t) {
        const tower = `<rect x="110" y="28" width="22" height="274" rx="4" fill="#334155" />`;
        const shoulderL = pt(216, 126);
        const shoulderR = pt(258, 126);
        const angle = lerp(1.38, 0.08, p);
        const handR = pt(shoulderR.x + Math.cos(angle) * 84, shoulderR.y + Math.sin(angle) * 84);
        return `
          ${tower}
          <line x1="132" y1="274" x2="${handR.x}" y2="${handR.y}" stroke="#64748B" stroke-width="2.5" />
          ${arrowVertical(362, 124, 206, t >= 0.5, '#F59E0B')}
          <polygon points="212,120 262,120 254,206 220,206" fill="#0F172A" />
          ${glowSpot(shoulderR, 16, '#F59E0B', p)}
          ${limb(shoulderL, pt(134, 152), 11, '#475569')}
          ${limb(shoulderR, handR, 12, '#334155')}
          ${joint(handR, 7, '#0F172A')}
          ${limb(pt(224, 206), pt(220, 294), 14, '#334155')}
          ${limb(pt(250, 206), pt(254, 294), 14, '#334155')}
          ${head(pt(237, 90), 16)}
        `;
      },
    },
    {
      slug: 'triceps-pulley-barra',
      accent: '#8B5CF6',
      render(p, t) {
        const tower = `<rect x="314" y="24" width="24" height="278" rx="4" fill="#334155" />
                       <rect x="256" y="24" width="70" height="12" rx="4" fill="#475569" />`;
        const shoulder = pt(224, 128);
        const hip = pt(216, 204);
        const foot = pt(218, 294);
        const elbow = pt(232, 168);
        const hand = pt(lerp(274, 246, p), lerp(152, 224, p));
        return `
          ${tower}
          <line x1="274" y1="36" x2="${hand.x}" y2="${hand.y}" stroke="#64748B" stroke-width="3" />
          <line x1="${hand.x - 16}" y1="${hand.y}" x2="${hand.x + 16}" y2="${hand.y}" stroke="#0F172A" stroke-width="6" stroke-linecap="round" />
          ${arrowVertical(146, 152, 228, t < 0.5, '#8B5CF6')}
          ${limb(hip, foot, 15, '#334155')}
          ${limb(shoulder, hip, 20, '#0F172A')}
          ${glowSpot(pt(228, 152), 15, '#8B5CF6', p)}
          ${limb(shoulder, elbow, 12, '#334155')}
          ${limb(elbow, hand, 11, '#1E293B')}
          ${head(pt(230, 96), 16)}
        `;
      },
    },
    {
      slug: 'triceps-coice-halter',
      accent: '#8B5CF6',
      render(p, t) {
        const bench = `<rect x="132" y="218" width="180" height="16" rx="6" fill="#475569" />
                       <rect x="150" y="234" width="14" height="68" fill="#64748B" />
                       <rect x="284" y="234" width="14" height="68" fill="#64748B" />`;
        const shoulder = pt(264, 152);
        const hip = pt(186, 166);
        const elbow = pt(244, 166);
        const angle = lerp(Math.PI * 0.5, 0.08, p);
        const hand = pt(elbow.x - Math.cos(angle) * 56, elbow.y + Math.sin(angle) * 56);
        return `
          ${bench}
          ${arrowHorizontal(176, 240, 120, t >= 0.5, '#8B5CF6')}
          ${limb(hip, pt(182, 218), 15, '#334155')}
          ${limb(pt(182, 218), pt(132, 218), 13, '#475569')}
          ${limb(shoulder, hip, 20, '#0F172A')}
          ${limb(shoulder, pt(268, 218), 11, '#475569')}
          ${glowSpot(pt(254, 162), 15, '#8B5CF6', p)}
          ${limb(shoulder, elbow, 12, '#334155')}
          ${limb(elbow, hand, 11, '#1E293B')}
          ${dumbbell(hand, 0)}
          ${head(pt(296, 142), 16)}
        `;
      },
    },

    // ================= PULL (+8) =================
    {
      slug: 'barra-fixa-pronada',
      accent: '#0284C7',
      render(p, t) {
        const bar = `<rect x="130" y="48" width="220" height="10" rx="5" fill="#334155" />`;
        const dy = lerp(0, -68, p);
        const shoulderL = pt(214, 154 + dy);
        const shoulderR = pt(266, 154 + dy);
        const handL = pt(178, 53);
        const handR = pt(302, 53);
        const elbowL = pt(lerp(184, 174, p), lerp(108, 164 + dy, p));
        const elbowR = pt(lerp(296, 306, p), lerp(108, 164 + dy, p));
        return `
          ${bar}
          ${arrowVertical(358, 72, 168, t >= 0.5, '#0284C7')}
          ${glowSpot(pt(216, 172 + dy), 15, '#0284C7', p)}
          ${glowSpot(pt(264, 172 + dy), 15, '#0284C7', p)}
          <polygon points="210,${148 + dy} 270,${148 + dy} 256,${226 + dy} 224,${226 + dy}" fill="#0F172A" />
          ${limb(shoulderL, elbowL, 12, '#334155')}
          ${limb(elbowL, handL, 11, '#1E293B')}
          ${limb(shoulderR, elbowR, 12, '#334155')}
          ${limb(elbowR, handR, 11, '#1E293B')}
          ${limb(pt(226, 226 + dy), pt(222, 294 + dy), 14, '#334155')}
          ${limb(pt(254, 226 + dy), pt(258, 294 + dy), 14, '#334155')}
          ${head(pt(240, 122 + dy), 16)}
        `;
      },
    },
    {
      slug: 'remada-cavalinho-barra',
      accent: '#0284C7',
      render(p, t) {
        const foot = pt(208, 294);
        const knee = pt(222, 238);
        const hip = pt(188, 186);
        const shoulder = pt(262, 146);
        const elbow = pt(lerp(256, 220, p), lerp(200, 134, p));
        const hand = pt(lerp(274, 242, p), lerp(236, 180, p));
        return `
          <line x1="115" y1="294" x2="${hand.x + 28}" y2="${hand.y - 16}" stroke="#64748B" stroke-width="6" stroke-linecap="round" />
          ${arrowVertical(352, 164, 242, t >= 0.5, '#0284C7')}
          ${limb(foot, knee, 15, '#334155')}
          ${limb(knee, hip, 16, '#1E293B')}
          ${limb(hip, shoulder, 20, '#0F172A')}
          ${glowSpot(pt(232, 160), 17, '#0284C7', p)}
          ${limb(shoulder, elbow, 12, '#334155')}
          ${limb(elbow, hand, 11, '#1E293B')}
          ${barbellEnd(pt(hand.x + 18, hand.y - 8), 20)}
          ${head(pt(292, 132), 16)}
        `;
      },
    },
    {
      slug: 'remada-inclinada-halteres',
      accent: '#0284C7',
      render(p, t) {
        const bench = `<polygon points="184,148 286,214 278,228 176,162" fill="#475569" />
                       <rect x="206" y="182" width="14" height="120" fill="#64748B" />
                       <rect x="278" y="220" width="14" height="82" fill="#64748B" />`;
        const shoulder = pt(262, 166);
        const hip = pt(194, 206);
        const knee = pt(164, 250);
        const foot = pt(148, 294);
        const elbow = pt(lerp(262, 224, p), lerp(218, 146, p));
        const hand = pt(lerp(264, 228, p), lerp(266, 200, p));
        return `
          ${bench}
          ${arrowVertical(346, 178, 264, t >= 0.5, '#0284C7')}
          ${limb(hip, knee, 16, '#334155')}
          ${limb(knee, foot, 14, '#475569')}
          ${limb(hip, shoulder, 20, '#0F172A')}
          ${glowSpot(pt(232, 180), 17, '#0284C7', p)}
          ${limb(shoulder, elbow, 12, '#334155')}
          ${limb(elbow, hand, 11, '#1E293B')}
          ${dumbbell(hand, 0)}
          ${head(pt(290, 144), 16)}
        `;
      },
    },
    {
      slug: 'retracao-escapular-polia',
      accent: '#0284C7',
      render(p, t) {
        const machine = `<rect x="334" y="96" width="24" height="206" rx="4" fill="#334155" />
                         <rect x="138" y="228" width="110" height="14" rx="6" fill="#475569" />
                         <rect x="184" y="242" width="14" height="60" fill="#64748B" />`;
        const hip = pt(178, 220);
        const shoulder = pt(lerp(186, 164, p), 146);
        const hand = pt(lerp(268, 246, p), 152);
        return `
          ${machine}
          <line x1="334" y1="152" x2="${hand.x}" y2="${hand.y}" stroke="#64748B" stroke-width="3" />
          ${arrowHorizontal(148, 210, 108, t >= 0.5, '#0284C7')}
          ${limb(hip, pt(246, 224), 16, '#334155')}
          ${limb(pt(246, 224), pt(296, 260), 14, '#475569')}
          ${limb(hip, shoulder, 20, '#0F172A')}
          ${glowSpot(pt(shoulder.x + 8, shoulder.y + 10), 17, '#0284C7', p)}
          ${limb(shoulder, hand, 12, '#334155')}
          ${joint(hand, 7, '#0F172A')}
          ${head(pt(shoulder.x + 4, 112), 16)}
        `;
      },
    },
    {
      slug: 'encolhimento-ombros-barra',
      accent: '#0284C7',
      render(p, t) {
        const dy = lerp(0, -18, p);
        const shoulderL = pt(212, 126 + dy);
        const shoulderR = pt(268, 126 + dy);
        const handL = pt(204, 214 + dy);
        const handR = pt(276, 214 + dy);
        return `
          ${arrowVertical(346, 98, 146, t >= 0.5, '#0284C7')}
          ${glowSpot(pt(222, 112 + dy), 13, '#0284C7', p)}
          ${glowSpot(pt(258, 112 + dy), 13, '#0284C7', p)}
          <polygon points="208,${122 + dy} 272,${122 + dy} 260,204 220,204" fill="#0F172A" />
          ${limb(shoulderL, handL, 12, '#334155')}
          ${limb(shoulderR, handR, 12, '#334155')}
          <line x1="168" y1="${handL.y}" x2="312" y2="${handR.y}" stroke="#1E293B" stroke-width="6" stroke-linecap="round" />
          ${barbellEnd(pt(164, handL.y), 16)}
          ${barbellEnd(pt(316, handR.y), 16)}
          ${limb(pt(224, 204), pt(220, 294), 14, '#334155')}
          ${limb(pt(256, 204), pt(260, 294), 14, '#334155')}
          ${head(pt(240, 88), 16)}
        `;
      },
    },
    {
      slug: 'rosca-scott-barra',
      accent: '#0284C7',
      render(p, t) {
        const bench = `<rect x="148" y="218" width="64" height="14" rx="5" fill="#475569" />
                       <rect x="172" y="232" width="14" height="70" fill="#64748B" />
                       <polygon points="234,142 252,142 276,214 258,214" fill="#475569" />
                       <rect x="250" y="214" width="14" height="88" fill="#64748B" />`;
        const hip = pt(178, 210);
        const shoulder = pt(214, 142);
        const elbow = pt(260, 198);
        const hand = pt(lerp(306, 250, p), lerp(218, 128, p));
        return `
          ${bench}
          ${arrowVertical(346, 130, 218, t >= 0.5, '#0284C7')}
          ${limb(hip, pt(204, 248), 15, '#334155')}
          ${limb(pt(204, 248), pt(208, 294), 14, '#475569')}
          ${limb(hip, shoulder, 20, '#0F172A')}
          ${glowSpot(pt(244, 174), 15, '#0284C7', p)}
          ${limb(shoulder, elbow, 13, '#334155')}
          ${limb(elbow, hand, 12, '#1E293B')}
          ${barbellEnd(hand, 16)}
          ${head(pt(222, 108), 16)}
        `;
      },
    },
    {
      slug: 'rosca-inclinada-halteres',
      accent: '#0284C7',
      render(p, t) {
        const bench = `<polygon points="154,142 228,224 216,236 142,154" fill="#475569" />
                       <rect x="216" y="224" width="66" height="14" rx="5" fill="#475569" />
                       <rect x="170" y="182" width="14" height="120" fill="#64748B" />
                       <rect x="254" y="238" width="14" height="64" fill="#64748B" />`;
        const hip = pt(234, 218);
        const shoulder = pt(186, 152);
        const elbow = pt(184, 212);
        const hand = pt(lerp(184, 224, p), lerp(266, 154, p));
        return `
          ${bench}
          ${arrowVertical(336, 150, 252, t >= 0.5, '#0284C7')}
          ${limb(hip, pt(282, 232), 16, '#334155')}
          ${limb(pt(282, 232), pt(292, 294), 14, '#475569')}
          ${limb(hip, shoulder, 20, '#0F172A')}
          ${glowSpot(pt(186, 184), 15, '#0284C7', p)}
          ${limb(shoulder, elbow, 13, '#334155')}
          ${limb(elbow, hand, 12, '#1E293B')}
          ${dumbbell(hand, 0)}
          ${head(pt(166, 122), 16)}
        `;
      },
    },
    {
      slug: 'rosca-inversa-barra',
      accent: '#0284C7',
      render(p, t) {
        const foot = pt(216, 294);
        const hip = pt(216, 200);
        const shoulder = pt(218, 120);
        const elbow = pt(222, 174);
        const hand = pt(lerp(236, 266, p), lerp(226, 130, p));
        return `
          ${arrowVertical(336, 128, 224, t >= 0.5, '#0284C7')}
          ${limb(foot, hip, 16, '#334155')}
          ${limb(hip, shoulder, 20, '#0F172A')}
          ${glowSpot(pt(244, lerp(200, 156, p)), 15, '#0284C7', p)}
          ${limb(shoulder, elbow, 12, '#334155')}
          ${limb(elbow, hand, 12, '#1E293B')}
          ${barbellEnd(hand, 16)}
          ${head(pt(220, 88), 16)}
        `;
      },
    },

    // ================= LEGS (+8) =================
    {
      slug: 'stiff-barra',
      accent: '#10B981',
      render(p, t) {
        const foot = pt(232, 294);
        const knee = pt(236, 238);
        const hip = pt(lerp(228, 188, p), lerp(180, 186, p));
        const shoulder = pt(lerp(232, 292, p), lerp(108, 174, p));
        const hand = pt(lerp(244, 272, p), lerp(188, 242, p));
        return `
          ${arrowVertical(352, 166, 248, t < 0.5, '#10B981')}
          ${limb(foot, knee, 15, '#334155')}
          ${limb(knee, hip, 17, '#1E293B')}
          ${glowSpot(pt((hip.x + knee.x) / 2 - 8, (hip.y + knee.y) / 2), 16, '#10B981', p)}
          ${glowSpot(hip, 14, '#10B981', p)}
          ${limb(hip, shoulder, 20, '#0F172A')}
          ${limb(shoulder, hand, 11, '#334155')}
          ${barbellEnd(hand, 20)}
          ${head(pt(shoulder.x + 14, shoulder.y - 20), 16)}
        `;
      },
    },
    {
      slug: 'agachamento-hack-maquina',
      accent: '#10B981',
      render(p, t) {
        const sled = `<polygon points="130,264 316,136 326,152 140,280" fill="#475569" />
                      <rect x="282" y="156" width="18" height="146" fill="#64748B" />
                      <polygon points="108,292 154,264 162,278 116,302" fill="#334155" />`;
        const foot = pt(154, 272);
        const hip = pt(lerp(250, 198, p), lerp(156, 202, p));
        const shoulder = pt(hip.x + 48, hip.y - 44);
        const knee = pt(lerp(202, 176, p), lerp(214, 192, p));
        return `
          ${sled}
          ${arrowVertical(96, 140, 224, t < 0.5, '#10B981')}
          ${limb(foot, knee, 15, '#334155')}
          ${limb(knee, hip, 17, '#1E293B')}
          ${glowSpot(pt((knee.x + hip.x) / 2, (knee.y + hip.y) / 2), 17, '#10B981', p)}
          ${limb(hip, shoulder, 20, '#0F172A')}
          ${head(pt(shoulder.x + 18, shoulder.y - 18), 16)}
        `;
      },
    },
    {
      slug: 'agachamento-sumo-halter',
      accent: '#10B981',
      render(p, t) {
        const dy = lerp(0, 56, p);
        const hipL = pt(222, 186 + dy);
        const hipR = pt(258, 186 + dy);
        const kneeL = pt(lerp(186, 152, p), lerp(236, 232, p));
        const kneeR = pt(lerp(294, 328, p), lerp(236, 232, p));
        const footL = pt(164, 294);
        const footR = pt(316, 294);
        const hand = pt(240, 210 + dy);
        return `
          ${arrowVertical(96, 118, 204, t < 0.5, '#10B981')}
          ${limb(footL, kneeL, 14, '#334155')}
          ${limb(kneeL, hipL, 16, '#1E293B')}
          ${limb(footR, kneeR, 14, '#334155')}
          ${limb(kneeR, hipR, 16, '#1E293B')}
          ${glowSpot(pt(214, 212 + dy * 0.5), 16, '#10B981', p)}
          ${glowSpot(pt(266, 212 + dy * 0.5), 16, '#10B981', p)}
          <polygon points="214,${118 + dy} 266,${118 + dy} 258,${188 + dy} 222,${188 + dy}" fill="#0F172A" />
          ${limb(pt(220, 126 + dy), hand, 10, '#334155')}
          ${limb(pt(260, 126 + dy), hand, 10, '#334155')}
          ${dumbbell(hand, 90)}
          ${head(pt(240, 88 + dy), 16)}
        `;
      },
    },
    {
      slug: 'passada-caminhando-halteres',
      accent: '#10B981',
      render(p, t) {
        const dy = lerp(0, 44, p);
        const hip = pt(236, 180 + dy);
        const shoulder = pt(238, 108 + dy);
        const kneeF = pt(lerp(264, 296, p), lerp(232, 236, p));
        const footF = pt(296, 294);
        const kneeB = pt(lerp(214, 184, p), lerp(234, 272, p));
        const footB = pt(154, 290);
        const hand = pt(238, 186 + dy);
        return `
          ${arrowVertical(110, 120, 206, t < 0.5, '#10B981')}
          ${limb(footB, kneeB, 14, '#475569')}
          ${limb(kneeB, hip, 16, '#334155')}
          ${limb(footF, kneeF, 15, '#334155')}
          ${limb(kneeF, hip, 17, '#1E293B')}
          ${glowSpot(pt(266, 214 + dy * 0.5), 17, '#10B981', p)}
          ${limb(hip, shoulder, 20, '#0F172A')}
          ${limb(shoulder, hand, 11, '#334155')}
          ${dumbbell(hand, 0)}
          ${head(pt(240, 78 + dy), 16)}
        `;
      },
    },
    {
      slug: 'flexora-em-pe-maquina',
      accent: '#10B981',
      render(p, t) {
        const machine = `<rect x="266" y="138" width="20" height="164" rx="4" fill="#334155" />
                         <rect x="244" y="182" width="28" height="14" rx="5" fill="#475569" />`;
        const hip = pt(226, 184);
        const shoulder = pt(232, 112);
        const knee = pt(232, 240);
        const angle = lerp(Math.PI * 0.5, Math.PI * 1.02, p);
        const foot = pt(knee.x + Math.cos(angle) * 58, knee.y + Math.sin(angle) * 58);
        return `
          ${machine}
          ${arrowVertical(138, 174, 260, t < 0.5, '#10B981')}
          ${limb(hip, pt(236, 294), 14, '#64748B')}
          ${glowSpot(pt(216, 214), 16, '#10B981', p)}
          ${limb(hip, knee, 16, '#1E293B')}
          ${limb(knee, foot, 14, '#334155')}
          ${limb(hip, shoulder, 20, '#0F172A')}
          ${limb(shoulder, pt(274, 146), 11, '#475569')}
          ${head(pt(234, 82), 16)}
        `;
      },
    },
    {
      slug: 'gluteo-coice-polia',
      accent: '#10B981',
      render(p, t) {
        const tower = `<rect x="334" y="42" width="22" height="260" rx="4" fill="#334155" />`;
        const hip = pt(214, 186);
        const shoulder = pt(258, 134);
        const angle = lerp(Math.PI * 0.55, Math.PI * 1.06, p);
        const ankle = pt(hip.x + Math.cos(angle) * 108, hip.y + Math.sin(angle) * 108);
        return `
          ${tower}
          <line x1="334" y1="278" x2="${ankle.x}" y2="${ankle.y}" stroke="#64748B" stroke-width="2.5" />
          ${arrowVertical(104, 176, 264, t < 0.5, '#10B981')}
          ${limb(hip, pt(222, 294), 14, '#64748B')}
          ${glowSpot(pt(204, 186), 18, '#10B981', p)}
          ${limb(hip, ankle, 16, '#1E293B')}
          ${limb(hip, shoulder, 20, '#0F172A')}
          ${limb(shoulder, pt(334, 146), 11, '#334155')}
          ${head(pt(280, 108), 16)}
        `;
      },
    },
    {
      slug: 'abducao-quadril-solo',
      accent: '#10B981',
      render(p, t) {
        const mat = `<rect x="82" y="294" width="320" height="9" rx="4" fill="#64748B" />`;
        const shoulder = pt(158, 266);
        const hip = pt(244, 276);
        const angle = lerp(-0.04, -0.62, p);
        const footTop = pt(hip.x + Math.cos(angle) * 124, hip.y + Math.sin(angle) * 124);
        return `
          ${mat}
          ${arrowVertical(352, 182, 268, t < 0.5, '#10B981')}
          ${limb(hip, pt(360, 286), 14, '#64748B')}
          ${glowSpot(pt(242, 262), 18, '#10B981', p)}
          ${limb(hip, footTop, 16, '#1E293B')}
          ${limb(shoulder, hip, 20, '#0F172A')}
          ${limb(shoulder, pt(134, 286), 11, '#334155')}
          ${head(pt(124, 256), 15)}
        `;
      },
    },
    {
      slug: 'panturrilha-sentado-maquina',
      accent: '#10B981',
      render(p, t) {
        const machine = `<rect x="148" y="218" width="66" height="14" rx="5" fill="#475569" />
                         <rect x="172" y="232" width="14" height="70" fill="#64748B" />
                         <rect x="274" y="280" width="36" height="22" rx="4" fill="#334155" />`;
        const hip = pt(180, 210);
        const shoulder = pt(180, 134);
        const dy = lerp(8, -22, p);
        const knee = pt(258, 212 + dy * 0.6);
        const footTip = pt(282, 282);
        const heel = pt(248, 286 + dy);
        return `
          ${machine}
          ${arrowVertical(346, 224, 280, t >= 0.5, '#10B981')}
          ${limb(hip, shoulder, 20, '#0F172A')}
          ${limb(hip, knee, 16, '#1E293B')}
          ${glowSpot(pt(244, 256), 14, '#10B981', p)}
          ${limb(knee, heel, 14, '#334155')}
          ${limb(heel, footTip, 10, '#0F172A')}
          <rect x="238" y="${194 + dy * 0.6}" width="38" height="12" rx="5" fill="#0284C7" />
          ${head(pt(180, 100), 16)}
        `;
      },
    },

    // ================= CORE (+6) =================
    {
      slug: 'bird-dog-core',
      accent: '#06B6D4',
      render(p, t) {
        const mat = `<rect x="82" y="294" width="320" height="9" rx="4" fill="#64748B" />`;
        const hip = pt(274, 214);
        const shoulder = pt(188, 214);
        const armAngle = lerp(Math.PI * 0.5, 0.04, p);
        const hand = pt(shoulder.x - Math.cos(armAngle) * 74, shoulder.y + Math.sin(armAngle) * 74);
        const legAngle = lerp(Math.PI * 0.5, 0.04, p);
        const foot = pt(hip.x + Math.cos(legAngle) * 86, hip.y + Math.sin(legAngle) * 86);
        return `
          ${mat}
          ${arrowHorizontal(112, 174, 152, t < 0.5, '#06B6D4')}
          ${limb(shoulder, pt(186, 290), 11, '#64748B')}
          ${limb(hip, pt(274, 260), 14, '#64748B')}
          ${limb(pt(274, 260), pt(302, 290), 12, '#94A3B8')}
          ${glowSpot(pt(246, 214), 19, '#06B6D4', p)}
          ${limb(shoulder, hip, 20, '#0F172A')}
          ${limb(shoulder, hand, 11, '#334155')}
          ${limb(hip, foot, 15, '#1E293B')}
          ${head(pt(158, 204), 15)}
        `;
      },
    },
    {
      slug: 'prancha-toque-ombros',
      accent: '#06B6D4',
      render(p, t) {
        const mat = `<rect x="82" y="294" width="320" height="9" rx="4" fill="#64748B" />`;
        const shoulder = pt(168, 198);
        const hip = pt(264, 224);
        const foot = pt(364, 286);
        const handSupport = pt(164, 290);
        const handTap = pt(lerp(168, 178, p), lerp(290, 204, p));
        return `
          ${mat}
          ${arrowVertical(114, 200, 276, t < 0.5, '#06B6D4')}
          ${glowSpot(pt(222, 216), 20, '#06B6D4', p)}
          ${limb(hip, foot, 15, '#334155')}
          ${limb(shoulder, hip, 20, '#0F172A')}
          ${limb(shoulder, handSupport, 11, '#64748B')}
          ${limb(shoulder, handTap, 12, '#1E293B')}
          ${head(pt(138, 182), 16)}
        `;
      },
    },
    {
      slug: 'abdominal-canivete-solo',
      accent: '#06B6D4',
      render(p, t) {
        const mat = `<rect x="82" y="294" width="320" height="9" rx="4" fill="#64748B" />`;
        const hip = pt(236, 282);
        const shoulder = pt(lerp(154, 202, p), lerp(280, 202, p));
        const hand = pt(lerp(98, 236, p), lerp(276, 174, p));
        const foot = pt(lerp(362, 248, p), lerp(282, 172, p));
        return `
          ${mat}
          ${arrowVertical(242, 158, 234, t < 0.5, '#06B6D4')}
          ${glowSpot(pt(222, 270), 19, '#06B6D4', p)}
          ${limb(hip, pt(362, 284), 14, '#94A3B8')}
          ${limb(hip, foot, 15, '#1E293B')}
          ${limb(hip, shoulder, 20, '#0F172A')}
          ${limb(shoulder, hand, 11, '#334155')}
          ${head(pt(shoulder.x - 20, shoulder.y - 16), 15)}
        `;
      },
    },
    {
      slug: 'woodchopper-polia',
      accent: '#06B6D4',
      render(p, t) {
        const tower = `<rect x="86" y="34" width="22" height="268" rx="4" fill="#334155" />`;
        const hip = pt(252, 204);
        const shoulder = pt(lerp(244, 260, p), 124);
        const hand = pt(lerp(174, 326, p), lerp(114, 178, p));
        return `
          ${tower}
          <line x1="108" y1="108" x2="${hand.x}" y2="${hand.y}" stroke="#64748B" stroke-width="2.5" />
          ${arrowHorizontal(190, 314, 78, t < 0.5, '#06B6D4')}
          ${limb(pt(232, 204), pt(222, 294), 14, '#334155')}
          ${limb(pt(272, 204), pt(282, 294), 14, '#334155')}
          ${glowSpot(pt(254, 176), 20, '#06B6D4', p)}
          ${limb(hip, shoulder, 22, '#0F172A')}
          ${limb(shoulder, hand, 11, '#334155')}
          ${joint(hand, 7, '#0F172A')}
          ${head(pt(252, 92), 16)}
        `;
      },
    },
    {
      slug: 'extensao-lombar-banco',
      accent: '#06B6D4',
      render(p, t) {
        const bench = `<line x1="150" y1="296" x2="240" y2="206" stroke="#64748B" stroke-width="12" stroke-linecap="round" />
                       <rect x="218" y="196" width="38" height="14" rx="6" fill="#334155" />
                       <rect x="132" y="274" width="36" height="14" rx="5" fill="#334155" />`;
        const foot = pt(154, 286);
        const hip = pt(228, 206);
        const angle = lerp(0.55, -0.72, p);
        const shoulder = pt(hip.x + Math.cos(angle) * 76, hip.y + Math.sin(angle) * 76);
        return `
          ${bench}
          ${arrowVertical(346, 152, 244, t >= 0.5, '#06B6D4')}
          ${limb(foot, hip, 16, '#334155')}
          ${glowSpot(pt(236, 198), 18, '#06B6D4', p)}
          ${limb(hip, shoulder, 20, '#0F172A')}
          ${head(pt(shoulder.x + 22, shoulder.y - 12), 15)}
        `;
      },
    },
    {
      slug: 'prancha-elevacao-perna',
      accent: '#06B6D4',
      render(p, t) {
        const mat = `<rect x="82" y="294" width="320" height="9" rx="4" fill="#64748B" />`;
        const elbow = pt(154, 290);
        const hand = pt(118, 290);
        const shoulder = pt(158, 228);
        const hip = pt(256, 232);
        const footStay = pt(372, 286);
        const footLift = pt(372, lerp(284, 224, p));
        return `
          ${mat}
          ${arrowVertical(386, 218, 284, t >= 0.5, '#06B6D4')}
          ${glowSpot(pt(222, 234), 20, '#06B6D4', p)}
          ${limb(hip, footStay, 14, '#64748B')}
          ${limb(hip, footLift, 15, '#1E293B')}
          ${limb(shoulder, hip, 20, '#0F172A')}
          ${limb(shoulder, elbow, 12, '#334155')}
          ${limb(elbow, hand, 11, '#1E293B')}
          ${head(pt(124, 220), 16)}
        `;
      },
    },
  ];
}
