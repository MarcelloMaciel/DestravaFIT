import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { Resvg } from '@resvg/resvg-js';
import ffmpegPath from 'ffmpeg-static';
import { buildExtra40Scenes } from './extra-40-scenes.mjs';
import { buildNew30Scenes } from './new-30-scenes.mjs';

const FFMPEG_BIN = ffmpegPath && fs.existsSync(ffmpegPath) ? ffmpegPath : 'ffmpeg';

const ROOT = process.cwd();
const VIDEOS_DIR = path.join(ROOT, 'public', 'media', 'videos');
const THUMBS_DIR = path.join(ROOT, 'public', 'media', 'thumbs');
const ICONS_DIR = path.join(ROOT, 'public', 'icons');

fs.mkdirSync(VIDEOS_DIR, { recursive: true });
fs.mkdirSync(THUMBS_DIR, { recursive: true });
fs.mkdirSync(ICONS_DIR, { recursive: true });

const WIDTH = 480;
const HEIGHT = 360;
const FPS = 24;
const FRAMES = 72; // 3.0s loop perfeitamente contínuo

const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => 0.5 - 0.5 * Math.cos(2 * Math.PI * t); // 0 -> 1 -> 0 contínuo

function pt(x, y) {
  return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
}

function limb(a, b, width = 14, color = '#1E293B') {
  return `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" />`;
}

function joint(p, r = 5, color = '#334155') {
  return `<circle cx="${p.x}" cy="${p.y}" r="${r}" fill="${color}" />`;
}

function glowSpot(p, r, color, intensity) {
  const op1 = (0.18 + intensity * 0.25).toFixed(2);
  const op2 = (0.42 + intensity * 0.4).toFixed(2);
  return `
    <circle cx="${p.x}" cy="${p.y}" r="${(r * 1.65).toFixed(1)}" fill="${color}" opacity="${op1}" />
    <circle cx="${p.x}" cy="${p.y}" r="${r.toFixed(1)}" fill="${color}" opacity="${op2}" />
  `;
}

function head(p, r = 18) {
  return `<circle cx="${p.x}" cy="${p.y}" r="${r}" fill="#0F172A" />`;
}

function dumbbell(p, angleDeg = 0) {
  return `
    <g transform="translate(${p.x}, ${p.y}) rotate(${angleDeg})">
      <rect x="-15" y="-4" width="30" height="8" rx="3" fill="#475569" />
      <rect x="-20" y="-11" width="9" height="22" rx="3" fill="#0F172A" />
      <rect x="11" y="-11" width="9" height="22" rx="3" fill="#0F172A" />
    </g>
  `;
}

function barbellEnd(p, radius = 22) {
  return `
    <circle cx="${p.x}" cy="${p.y}" r="${radius}" fill="#0F172A" stroke="#64748B" stroke-width="3" />
    <circle cx="${p.x}" cy="${p.y}" r="6" fill="#CBD5E1" />
  `;
}

function arrowVertical(x, y1, y2, dirDown, color = '#0284C7') {
  const tipY = dirDown ? y2 : y1;
  const dy = dirDown ? -9 : 9;
  return `
    <g opacity="0.72">
      <line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="${color}" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="6 5" />
      <polyline points="${x - 7},${tipY + dy} ${x},${tipY} ${x + 7},${tipY + dy}" fill="none" stroke="${color}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" />
    </g>
  `;
}

function arrowHorizontal(x1, x2, y, dirRight, color = '#0284C7') {
  const tipX = dirRight ? x2 : x1;
  const dx = dirRight ? -9 : 9;
  return `
    <g opacity="0.72">
      <line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="${color}" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="6 5" />
      <polyline points="${tipX + dx},${y - 7} ${tipX},${y} ${tipX + dx},${y + 7}" fill="none" stroke="${color}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" />
    </g>
  `;
}

function wrapScene(bodySvg, accentColor, progress) {
  const barWidth = Math.round(120 * progress);
  return `
  <svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
    <defs>
      <linearGradient id="bgGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#F8FAFC" />
        <stop offset="100%" stop-color="#E2E8F0" />
      </linearGradient>
    </defs>
    <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#bgGrad)" />
    <!-- Grade técnica discreta de referência postural -->
    <g stroke="#CBD5E1" stroke-width="1" opacity="0.55">
      <line x1="0" y1="90" x2="${WIDTH}" y2="90" />
      <line x1="0" y1="180" x2="${WIDTH}" y2="180" />
      <line x1="0" y1="270" x2="${WIDTH}" y2="270" />
      <line x1="120" y1="0" x2="120" y2="305" />
      <line x1="240" y1="0" x2="240" y2="305" />
      <line x1="360" y1="0" x2="360" y2="305" />
    </g>
    <!-- Piso da academia -->
    <rect x="0" y="302" width="${WIDTH}" height="58" fill="#CBD5E1" opacity="0.55" />
    <line x1="0" y1="302" x2="${WIDTH}" y2="302" stroke="#94A3B8" stroke-width="2.5" />

    ${bodySvg}

    <!-- Indicador minimalista do ciclo de repetição -->
    <rect x="180" y="328" width="120" height="6" rx="3" fill="#CBD5E1" />
    <rect x="180" y="328" width="${barWidth}" height="6" rx="3" fill="${accentColor}" />
  </svg>`;
}

// ============================================================================
// DEFINIÇÃO BIOMECÂNICA DE CADA UM DOS 20 EXERCÍCIOS
// ============================================================================
const EXERCISES = [
  {
    slug: 'agachamento-livre',
    accent: '#10B981',
    render(p, t) {
      const foot = pt(245, 296);
      const knee = pt(lerp(248, 282, p), lerp(236, 240, p));
      const hip = pt(lerp(236, 185, p), lerp(180, 232, p));
      const shoulder = pt(lerp(240, 235, p), lerp(110, 155, p));
      const headP = pt(shoulder.x + 4, shoulder.y - 24);
      const hand = pt(lerp(260, 312, p), lerp(158, 155, p));
      const elbow = pt(lerp(250, 275, p), lerp(142, 156, p));
      const quadMid = pt((hip.x + knee.x) / 2, (hip.y + knee.y) / 2);
      const goingDown = t < 0.5;
      return `
        ${arrowVertical(135, 130, 220, goingDown, '#10B981')}
        ${limb(foot, knee, 15, '#334155')}
        ${limb(knee, hip, 17, '#1E293B')}
        ${glowSpot(quadMid, 16, '#10B981', p)}
        ${glowSpot(hip, 14, '#10B981', p)}
        ${limb(hip, shoulder, 20, '#0F172A')}
        ${limb(shoulder, elbow, 12, '#334155')}
        ${limb(elbow, hand, 11, '#475569')}
        ${head(headP, 17)}
        <rect x="234" y="294" width="32" height="8" rx="4" fill="#0F172A" />
      `;
    },
  },
  {
    slug: 'puxada-frontal-polia',
    accent: '#0284C7',
    render(p, t) {
      // Estrutura da máquina + cabo
      const barY = lerp(58, 156, p);
      const seat = `<rect x="175" y="232" width="110" height="14" rx="6" fill="#475569" />
                    <rect x="224" y="246" width="14" height="56" fill="#64748B" />
                    <rect x="255" y="205" width="44" height="12" rx="6" fill="#334155" />
                    <rect x="225" y="18" width="16" height="18" rx="4" fill="#334155" />`;
      const cable = `<line x1="233" y1="36" x2="233" y2="${barY}" stroke="#64748B" stroke-width="3" />
                     <line x1="158" y1="${barY}" x2="308" y2="${barY}" stroke="#0F172A" stroke-width="7" stroke-linecap="round" />`;
      const hip = pt(233, 224);
      const shoulderL = pt(213, 148);
      const shoulderR = pt(253, 148);
      const headP = pt(233, 116);
      const handL = pt(168, barY);
      const handR = pt(298, barY);
      const elbowL = pt(lerp(182, 178, p), lerp(105, 185, p));
      const elbowR = pt(lerp(284, 288, p), lerp(105, 185, p));
      const goingDown = t < 0.5;
      return `
        ${seat}
        ${cable}
        ${arrowVertical(355, 72, 165, goingDown, '#0284C7')}
        ${glowSpot(pt(212, 168), 14, '#0284C7', p)}
        ${glowSpot(pt(254, 168), 14, '#0284C7', p)}
        <polygon points="210,142 256,142 246,226 220,226" fill="#0F172A" />
        ${limb(shoulderL, elbowL, 12, '#334155')}
        ${limb(elbowL, handL, 11, '#475569')}
        ${limb(shoulderR, elbowR, 12, '#334155')}
        ${limb(elbowR, handR, 11, '#475569')}
        ${limb(pt(220, 226), pt(215, 294), 14, '#334155')}
        ${limb(pt(246, 226), pt(252, 294), 14, '#334155')}
        ${head(headP, 17)}
      `;
    },
  },
  {
    slug: 'supino-reto-halteres',
    accent: '#F43F5E',
    render(p, t) {
      // Banco reto
      const bench = `<rect x="130" y="218" width="205" height="16" rx="6" fill="#475569" />
                     <rect x="152" y="234" width="14" height="68" fill="#64748B" />
                     <rect x="302" y="234" width="14" height="68" fill="#64748B" />`;
      const shoulder = pt(196, 206);
      const hip = pt(286, 208);
      const knee = pt(342, 222);
      const foot = pt(354, 294);
      const headP = pt(160, 200);
      const elbow = pt(lerp(196, 198, p), lerp(236, 165, p));
      const hand = pt(lerp(198, 202, p), lerp(182, 108, p));
      const goingUp = t < 0.5;
      return `
        ${bench}
        ${arrowVertical(110, 105, 195, !goingUp, '#F43F5E')}
        ${limb(hip, knee, 16, '#334155')}
        ${limb(knee, foot, 14, '#475569')}
        ${limb(shoulder, hip, 20, '#0F172A')}
        ${glowSpot(pt(208, 200), 18, '#F43F5E', p)}
        ${limb(shoulder, elbow, 13, '#334155')}
        ${limb(elbow, hand, 12, '#1E293B')}
        ${dumbbell(hand, 0)}
        ${head(headP, 16)}
      `;
    },
  },
  {
    slug: 'desenvolvimento-ombros-halteres',
    accent: '#F59E0B',
    render(p, t) {
      const bench = `<rect x="195" y="138" width="14" height="100" rx="5" fill="#475569" />
                     <rect x="195" y="232" width="92" height="14" rx="5" fill="#475569" />
                     <rect x="234" y="246" width="14" height="56" fill="#64748B" />`;
      const hip = pt(226, 224);
      const shoulderL = pt(208, 152);
      const shoulderR = pt(244, 152);
      const headP = pt(226, 120);
      const handL = pt(lerp(174, 194, p), lerp(124, 58, p));
      const handR = pt(lerp(278, 258, p), lerp(124, 58, p));
      const elbowL = pt(lerp(172, 192, p), lerp(164, 108, p));
      const elbowR = pt(lerp(280, 260, p), lerp(164, 108, p));
      const goingUp = t < 0.5;
      return `
        ${bench}
        ${arrowVertical(346, 58, 145, !goingUp, '#F59E0B')}
        ${glowSpot(shoulderL, 14, '#F59E0B', p)}
        ${glowSpot(shoulderR, 14, '#F59E0B', p)}
        <polygon points="205,146 247,146 242,226 210,226" fill="#0F172A" />
        ${limb(shoulderL, elbowL, 12, '#334155')}
        ${limb(elbowL, handL, 11, '#1E293B')}
        ${limb(shoulderR, elbowR, 12, '#334155')}
        ${limb(elbowR, handR, 11, '#1E293B')}
        ${dumbbell(handL, 0)}
        ${dumbbell(handR, 0)}
        ${limb(pt(214, 226), pt(214, 294), 14, '#334155')}
        ${limb(pt(238, 226), pt(238, 294), 14, '#334155')}
        ${head(headP, 16)}
      `;
    },
  },
  {
    slug: 'prancha-abdominal',
    accent: '#06B6D4',
    render(p) {
      // Respiração sutil + alinhamento reto de coluna
      const breath = lerp(0, -4, p);
      const mat = `<rect x="82" y="294" width="320" height="9" rx="4" fill="#64748B" />`;
      const elbow = pt(154, 290);
      const hand = pt(118, 290);
      const shoulder = pt(158, 228 + breath);
      const hip = pt(256, 232 + breath);
      const foot = pt(372, 286);
      const headP = pt(124, 220 + breath);
      const core = pt(214, 234 + breath);
      return `
        ${mat}
        <!-- Linha guia de alinhamento reto da coluna -->
        <line x1="120" y1="212" x2="375" y2="275" stroke="#06B6D4" stroke-width="2.5" stroke-dasharray="8 6" opacity="0.65" />
        ${glowSpot(core, 22, '#06B6D4', p)}
        ${limb(hip, foot, 15, '#334155')}
        ${limb(shoulder, hip, 20, '#0F172A')}
        ${limb(shoulder, elbow, 12, '#334155')}
        ${limb(elbow, hand, 11, '#1E293B')}
        ${head(headP, 16)}
      `;
    },
  },
  {
    slug: 'flexao-de-bracos',
    accent: '#F43F5E',
    render(p, t) {
      const mat = `<rect x="82" y="294" width="320" height="9" rx="4" fill="#64748B" />`;
      const hand = pt(148, 290);
      const foot = pt(372, 288);
      const shoulder = pt(lerp(150, 152, p), lerp(206, 258, p));
      const hip = pt(lerp(256, 258, p), lerp(244, 272, p));
      const elbow = pt(lerp(158, 178, p), lerp(248, 260, p));
      const headP = pt(shoulder.x - 32, shoulder.y - 12);
      const goingDown = t < 0.5;
      return `
        ${mat}
        ${arrowVertical(96, 195, 268, goingDown, '#F43F5E')}
        ${glowSpot(pt(shoulder.x + 18, shoulder.y + 8), 16, '#F43F5E', p)}
        ${limb(hip, foot, 15, '#334155')}
        ${limb(shoulder, hip, 19, '#0F172A')}
        ${limb(shoulder, elbow, 12, '#334155')}
        ${limb(elbow, hand, 11, '#1E293B')}
        ${head(headP, 16)}
      `;
    },
  },
  {
    slug: 'supino-reto-barra',
    accent: '#F43F5E',
    render(p, t) {
      const bench = `<rect x="130" y="218" width="205" height="16" rx="6" fill="#475569" />
                     <rect x="152" y="234" width="14" height="68" fill="#64748B" />
                     <rect x="302" y="234" width="14" height="68" fill="#64748B" />
                     <rect x="172" y="135" width="10" height="167" fill="#94A3B8" />`;
      const shoulder = pt(196, 206);
      const hip = pt(286, 208);
      const knee = pt(342, 222);
      const foot = pt(354, 294);
      const headP = pt(160, 200);
      const hand = pt(210, lerp(110, 184, p));
      const elbow = pt(204, lerp(164, 232, p));
      const goingDown = t < 0.5;
      return `
        ${bench}
        ${arrowVertical(110, 108, 192, goingDown, '#F43F5E')}
        ${limb(hip, knee, 16, '#334155')}
        ${limb(knee, foot, 14, '#475569')}
        ${limb(shoulder, hip, 20, '#0F172A')}
        ${glowSpot(pt(212, 200), 18, '#F43F5E', p)}
        ${limb(shoulder, elbow, 13, '#334155')}
        ${limb(elbow, hand, 12, '#1E293B')}
        ${barbellEnd(hand, 20)}
        ${head(headP, 16)}
      `;
    },
  },
  {
    slug: 'supino-maquina-articulado',
    accent: '#F43F5E',
    render(p, t) {
      const machine = `<rect x="156" y="110" width="16" height="192" rx="4" fill="#475569" />
                       <rect x="172" y="140" width="14" height="86" rx="5" fill="#334155" />
                       <rect x="172" y="226" width="84" height="14" rx="5" fill="#334155" />
                       <rect x="205" y="240" width="14" height="62" fill="#64748B" />`;
      const shoulder = pt(202, 164);
      const hip = pt(206, 218);
      const knee = pt(266, 224);
      const foot = pt(274, 294);
      const headP = pt(204, 128);
      const hand = pt(lerp(238, 304, p), 166);
      const elbow = pt(lerp(200, 255, p), lerp(180, 168, p));
      const pushing = t < 0.5;
      return `
        ${machine}
        <line x1="164" y1="118" x2="${hand.x}" y2="${hand.y}" stroke="#64748B" stroke-width="6" stroke-linecap="round" />
        ${arrowHorizontal(235, 325, 118, pushing, '#F43F5E')}
        ${limb(hip, knee, 16, '#334155')}
        ${limb(knee, foot, 14, '#475569')}
        ${limb(shoulder, hip, 20, '#0F172A')}
        ${glowSpot(pt(214, 168), 16, '#F43F5E', p)}
        ${limb(shoulder, elbow, 13, '#334155')}
        ${limb(elbow, hand, 12, '#1E293B')}
        ${joint(hand, 8, '#0F172A')}
        ${head(headP, 16)}
      `;
    },
  },
  {
    slug: 'remada-baixa-polia',
    accent: '#0284C7',
    render(p, t) {
      const machine = `<rect x="115" y="236" width="185" height="14" rx="5" fill="#475569" />
                       <rect x="145" y="250" width="14" height="52" fill="#64748B" />
                       <rect x="265" y="250" width="14" height="52" fill="#64748B" />
                       <rect x="348" y="135" width="22" height="167" rx="4" fill="#334155" />
                       <rect x="330" y="218" width="18" height="44" rx="4" fill="#64748B" />`;
      const hip = pt(178, 224);
      const shoulder = pt(174, 148);
      const headP = pt(176, 116);
      const knee = pt(255, 222);
      const foot = pt(326, 234);
      const hand = pt(lerp(268, 205, p), 192);
      const elbow = pt(lerp(222, 152, p), lerp(180, 194, p));
      const pulling = t < 0.5;
      return `
        ${machine}
        <line x1="348" y1="192" x2="${hand.x}" y2="${hand.y}" stroke="#64748B" stroke-width="3" />
        ${arrowHorizontal(200, 290, 128, !pulling, '#0284C7')}
        ${limb(hip, knee, 16, '#334155')}
        ${limb(knee, foot, 14, '#475569')}
        ${glowSpot(pt(170, 174), 17, '#0284C7', p)}
        ${limb(shoulder, hip, 20, '#0F172A')}
        ${limb(shoulder, elbow, 13, '#334155')}
        ${limb(elbow, hand, 12, '#1E293B')}
        ${joint(hand, 7, '#0F172A')}
        ${head(headP, 16)}
      `;
    },
  },
  {
    slug: 'remada-unilateral-halter',
    accent: '#0284C7',
    render(p, t) {
      const bench = `<rect x="135" y="220" width="185" height="15" rx="6" fill="#475569" />
                     <rect x="155" y="235" width="14" height="67" fill="#64748B" />
                     <rect x="290" y="235" width="14" height="67" fill="#64748B" />`;
      const shoulder = pt(186, 156);
      const hip = pt(276, 164);
      const headP = pt(154, 146);
      const supportHand = pt(172, 218);
      const supportKnee = pt(270, 218);
      const standFoot = pt(312, 294);
      const hand = pt(208, lerp(254, 186, p));
      const elbow = pt(lerp(198, 224, p), lerp(206, 142, p));
      const pulling = t < 0.5;
      return `
        ${bench}
        ${arrowVertical(102, 165, 250, !pulling, '#0284C7')}
        ${limb(shoulder, supportHand, 11, '#64748B')}
        ${limb(hip, supportKnee, 14, '#475569')}
        ${limb(hip, standFoot, 15, '#334155')}
        ${glowSpot(pt(218, 158), 18, '#0284C7', p)}
        ${limb(shoulder, hip, 20, '#0F172A')}
        ${limb(shoulder, elbow, 13, '#334155')}
        ${limb(elbow, hand, 12, '#1E293B')}
        ${dumbbell(hand, 0)}
        ${head(headP, 16)}
      `;
    },
  },
  {
    slug: 'remada-curvada-barra',
    accent: '#0284C7',
    render(p, t) {
      const foot = pt(255, 294);
      const knee = pt(268, 232);
      const hip = pt(238, 174);
      const shoulder = pt(180, 140);
      const headP = pt(150, 126);
      const hand = pt(lerp(186, 212, p), lerp(236, 182, p));
      const elbow = pt(lerp(182, 220, p), lerp(188, 132, p));
      const pulling = t < 0.5;
      return `
        ${arrowVertical(114, 164, 240, !pulling, '#0284C7')}
        ${limb(foot, knee, 15, '#334155')}
        ${limb(knee, hip, 16, '#1E293B')}
        ${glowSpot(pt(208, 156), 18, '#0284C7', p)}
        ${limb(hip, shoulder, 20, '#0F172A')}
        ${limb(shoulder, elbow, 13, '#334155')}
        ${limb(elbow, hand, 12, '#1E293B')}
        ${barbellEnd(hand, 19)}
        ${head(headP, 16)}
      `;
    },
  },
  {
    slug: 'leg-press-45',
    accent: '#10B981',
    render(p, t) {
      // Base inclinada 45 graus
      const frame = `<line x1="175" y1="278" x2="365" y2="112" stroke="#64748B" stroke-width="10" stroke-linecap="round" />
                     <polygon points="105,220 182,272 172,286 95,234" fill="#334155" />
                     <rect x="135" y="268" width="55" height="34" fill="#475569" />`;
      const shoulder = pt(132, 224);
      const hip = pt(186, 258);
      const headP = pt(106, 206);
      const foot = pt(lerp(292, 242, p), lerp(148, 192, p));
      const knee = pt(lerp(245, 196, p), lerp(202, 184, p));
      const quadMid = pt((hip.x + knee.x) / 2, (hip.y + knee.y) / 2);
      const sled = `<g transform="translate(${foot.x + 12}, ${foot.y - 10}) rotate(-42)">
                      <rect x="-8" y="-34" width="14" height="68" rx="4" fill="#0F172A" />
                      <circle cx="14" cy="0" r="18" fill="#1E293B" stroke="#94A3B8" stroke-width="3" />
                    </g>`;
      const goingDown = t < 0.5;
      return `
        ${frame}
        ${sled}
        ${arrowHorizontal(260, 335, 86, !goingDown, '#10B981')}
        ${glowSpot(quadMid, 18, '#10B981', p)}
        ${limb(shoulder, hip, 20, '#0F172A')}
        ${limb(hip, knee, 17, '#1E293B')}
        ${limb(knee, foot, 15, '#334155')}
        ${head(headP, 16)}
      `;
    },
  },
  {
    slug: 'cadeira-extensora',
    accent: '#10B981',
    render(p, t) {
      const seat = `<rect x="160" y="138" width="16" height="92" rx="5" fill="#475569" />
                    <rect x="160" y="222" width="96" height="16" rx="5" fill="#475569" />
                    <rect x="200" y="238" width="16" height="64" fill="#64748B" />`;
      const shoulder = pt(192, 156);
      const hip = pt(196, 212);
      const knee = pt(254, 214);
      const headP = pt(194, 122);
      const angleRad = lerp(Math.PI * 0.48, Math.PI * 0.04, p);
      const foot = pt(knee.x + Math.cos(angleRad) * 74, knee.y + Math.sin(angleRad) * 74);
      const quadMid = pt((hip.x + knee.x) / 2, hip.y - 4);
      const goingUp = t < 0.5;
      return `
        ${seat}
        ${arrowVertical(350, 200, 280, !goingUp, '#10B981')}
        ${glowSpot(quadMid, 18, '#10B981', p)}
        ${limb(shoulder, hip, 20, '#0F172A')}
        ${limb(hip, knee, 17, '#1E293B')}
        ${limb(knee, foot, 15, '#334155')}
        <line x1="${knee.x}" y1="${knee.y}" x2="${foot.x}" y2="${foot.y}" stroke="#94A3B8" stroke-width="4" opacity="0.5" />
        <circle cx="${foot.x + 6}" cy="${foot.y - 4}" r="11" fill="#0F172A" />
        ${head(headP, 16)}
      `;
    },
  },
  {
    slug: 'afundo-halteres',
    accent: '#10B981',
    render(p, t) {
      const hipY = lerp(176, 224, p);
      const shoulder = pt(244, hipY - 68);
      const hip = pt(242, hipY);
      const headP = pt(246, shoulder.y - 26);
      const frontFoot = pt(302, 294);
      const frontKnee = pt(lerp(288, 304, p), lerp(234, 232, p));
      const backFoot = pt(178, 292);
      const backKnee = pt(lerp(208, 214, p), lerp(238, 282, p));
      const hand = pt(242, hipY + 18);
      const goingDown = t < 0.5;
      return `
        ${arrowVertical(122, 130, 220, goingDown, '#10B981')}
        ${limb(hip, backKnee, 15, '#475569')}
        ${limb(backKnee, backFoot, 13, '#64748B')}
        ${glowSpot(pt((hip.x + frontKnee.x) / 2, (hip.y + frontKnee.y) / 2), 16, '#10B981', p)}
        ${limb(hip, frontKnee, 17, '#1E293B')}
        ${limb(frontKnee, frontFoot, 15, '#334155')}
        ${limb(shoulder, hip, 20, '#0F172A')}
        ${limb(shoulder, hand, 11, '#334155')}
        ${dumbbell(hand, 0)}
        ${head(headP, 16)}
      `;
    },
  },
  {
    slug: 'agachamento-barra-livre',
    accent: '#10B981',
    render(p, t) {
      const foot = pt(245, 296);
      const knee = pt(lerp(248, 284, p), lerp(236, 240, p));
      const hip = pt(lerp(236, 182, p), lerp(180, 232, p));
      const shoulder = pt(lerp(240, 232, p), lerp(110, 154, p));
      const headP = pt(shoulder.x + 8, shoulder.y - 24);
      const barPos = pt(shoulder.x - 10, shoulder.y - 4);
      const quadMid = pt((hip.x + knee.x) / 2, (hip.y + knee.y) / 2);
      const goingDown = t < 0.5;
      return `
        ${arrowVertical(130, 115, 210, goingDown, '#10B981')}
        ${limb(foot, knee, 15, '#334155')}
        ${limb(knee, hip, 17, '#1E293B')}
        ${glowSpot(quadMid, 17, '#10B981', p)}
        ${glowSpot(hip, 14, '#10B981', p)}
        ${limb(hip, shoulder, 20, '#0F172A')}
        ${head(headP, 16)}
        ${barbellEnd(barPos, 21)}
      `;
    },
  },
  {
    slug: 'elevacao-lateral-halteres',
    accent: '#F59E0B',
    render(p, t) {
      const shoulderL = pt(218, 124);
      const shoulderR = pt(262, 124);
      const headP = pt(240, 92);
      const angle = lerp(Math.PI * 0.44, 0.04, p);
      const armLen = 84;
      const handL = pt(shoulderL.x - Math.cos(angle) * armLen, shoulderL.y + Math.sin(angle) * armLen);
      const handR = pt(shoulderR.x + Math.cos(angle) * armLen, shoulderR.y + Math.sin(angle) * armLen);
      const goingUp = t < 0.5;
      return `
        ${arrowVertical(376, 116, 198, !goingUp, '#F59E0B')}
        ${glowSpot(shoulderL, 15, '#F59E0B', p)}
        ${glowSpot(shoulderR, 15, '#F59E0B', p)}
        <polygon points="214,120 266,120 256,204 224,204" fill="#0F172A" />
        ${limb(pt(230, 204), pt(226, 294), 15, '#334155')}
        ${limb(pt(250, 204), pt(254, 294), 15, '#334155')}
        ${limb(shoulderL, handL, 12, '#334155')}
        ${limb(shoulderR, handR, 12, '#334155')}
        ${dumbbell(handL, 90)}
        ${dumbbell(handR, 90)}
        ${head(headP, 17)}
      `;
    },
  },
  {
    slug: 'rosca-direta-barra',
    accent: '#8B5CF6',
    render(p, t) {
      const shoulder = pt(232, 122);
      const hip = pt(232, 204);
      const foot = pt(232, 294);
      const headP = pt(234, 90);
      const elbow = pt(234, 174);
      const angle = lerp(Math.PI * 0.45, -Math.PI * 0.36, p);
      const hand = pt(elbow.x + Math.cos(angle) * 52, elbow.y + Math.sin(angle) * 52);
      const bicepsSpot = pt(238, 152);
      const goingUp = t < 0.5;
      return `
        ${arrowVertical(336, 126, 224, !goingUp, '#8B5CF6')}
        ${limb(hip, foot, 16, '#334155')}
        ${limb(shoulder, hip, 20, '#0F172A')}
        ${glowSpot(bicepsSpot, 15, '#8B5CF6', p)}
        ${limb(shoulder, elbow, 13, '#334155')}
        ${limb(elbow, hand, 12, '#1E293B')}
        ${barbellEnd(hand, 16)}
        ${head(headP, 16)}
      `;
    },
  },
  {
    slug: 'triceps-polia-corda',
    accent: '#8B5CF6',
    render(p, t) {
      const tower = `<rect x="336" y="24" width="24" height="278" rx="4" fill="#334155" />
                     <rect x="292" y="34" width="44" height="12" rx="4" fill="#475569" />`;
      const shoulder = pt(218, 124);
      const hip = pt(214, 204);
      const foot = pt(212, 294);
      const headP = pt(224, 92);
      const elbow = pt(228, 172);
      const angle = lerp(-Math.PI * 0.16, Math.PI * 0.46, p);
      const hand = pt(elbow.x + Math.cos(angle) * 52, elbow.y + Math.sin(angle) * 52);
      const tricepsSpot = pt(218, 154);
      const goingDown = t < 0.5;
      return `
        ${tower}
        <line x1="298" y1="46" x2="${hand.x}" y2="${hand.y}" stroke="#64748B" stroke-width="3" />
        ${arrowVertical(140, 145, 232, goingDown, '#8B5CF6')}
        ${limb(hip, foot, 16, '#334155')}
        ${limb(shoulder, hip, 20, '#0F172A')}
        ${glowSpot(tricepsSpot, 15, '#8B5CF6', p)}
        ${limb(shoulder, elbow, 13, '#334155')}
        ${limb(elbow, hand, 12, '#1E293B')}
        <circle cx="${hand.x}" cy="${hand.y}" r="8" fill="#0F172A" />
        ${head(headP, 16)}
      `;
    },
  },
  {
    slug: 'rosca-alternada-halteres',
    accent: '#8B5CF6',
    render(p, t) {
      // Braço esquerdo e direito em fase oposta suave
      const pL = ease(t);
      const pR = ease((t + 0.5) % 1);
      const shoulderL = pt(216, 124);
      const shoulderR = pt(264, 124);
      const elbowL = pt(208, 174);
      const elbowR = pt(272, 174);
      const handL = pt(204, lerp(224, 136, pL));
      const handR = pt(276, lerp(224, 136, pR));
      const headP = pt(240, 92);
      return `
        ${glowSpot(pt(208, 152), 14, '#8B5CF6', pL)}
        ${glowSpot(pt(272, 152), 14, '#8B5CF6', pR)}
        <polygon points="212,120 268,120 258,204 222,204" fill="#0F172A" />
        ${limb(pt(230, 204), pt(226, 294), 15, '#334155')}
        ${limb(pt(250, 204), pt(254, 294), 15, '#334155')}
        ${limb(shoulderL, elbowL, 12, '#334155')}
        ${limb(elbowL, handL, 11, '#1E293B')}
        ${limb(shoulderR, elbowR, 12, '#334155')}
        ${limb(elbowR, handR, 11, '#1E293B')}
        ${dumbbell(handL, 0)}
        ${dumbbell(handR, 0)}
        ${head(headP, 17)}
      `;
    },
  },
  {
    slug: 'abdominal-supra-solo',
    accent: '#06B6D4',
    render(p, t) {
      const mat = `<rect x="82" y="294" width="320" height="9" rx="4" fill="#64748B" />`;
      const hip = pt(238, 282);
      const knee = pt(302, 224);
      const foot = pt(346, 290);
      const shoulder = pt(lerp(154, 176, p), lerp(282, 232, p));
      const headP = pt(lerp(122, 154, p), lerp(274, 208, p));
      const elbow = pt(shoulder.x + 14, shoulder.y - 20);
      const absSpot = pt(204, lerp(276, 260, p));
      const goingUp = t < 0.5;
      return `
        ${mat}
        ${arrowVertical(108, 198, 272, !goingUp, '#06B6D4')}
        ${glowSpot(absSpot, 19, '#06B6D4', p)}
        ${limb(hip, knee, 16, '#1E293B')}
        ${limb(knee, foot, 14, '#334155')}
        ${limb(hip, shoulder, 20, '#0F172A')}
        ${limb(shoulder, elbow, 10, '#475569')}
        ${head(headP, 16)}
      `;
    },
  },
];

function renderSvgToRgba(svgString, width = WIDTH) {
  const resvg = new Resvg(svgString, {
    fitTo: { mode: 'width', value: width },
  });
  const rendered = resvg.render();
  return {
    pixels: rendered.pixels,
    png: rendered.asPng(),
    width: rendered.width,
    height: rendered.height,
  };
}

function encodeMp4(slug, exercise) {
  return new Promise((resolve, reject) => {
    const outPath = path.join(VIDEOS_DIR, `${slug}.mp4`);
    const ff = spawn(FFMPEG_BIN, [
      '-y',
      '-f', 'rawvideo',
      '-pix_fmt', 'rgba',
      '-s', `${WIDTH}x${HEIGHT}`,
      '-r', String(FPS),
      '-i', 'pipe:0',
      '-c:v', 'libx264',
      '-profile:v', 'main',
      '-level', '3.1',
      '-pix_fmt', 'yuv420p',
      '-crf', '24',
      '-preset', 'fast',
      '-movflags', '+faststart',
      '-an',
      outPath,
    ]);

    let stderr = '';
    ff.stderr.on('data', (d) => {
      stderr += d.toString();
    });

    ff.on('error', reject);
    ff.on('close', (code) => {
      if (code === 0) {
        const sizeKb = (fs.statSync(outPath).size / 1024).toFixed(1);
        resolve({ outPath, sizeKb });
      } else {
        reject(new Error(`FFmpeg failed for ${slug} (code ${code}): ${stderr}`));
      }
    });

    for (let i = 0; i < FRAMES; i++) {
      const t = i / FRAMES;
      const p = ease(t);
      const svg = wrapScene(exercise.render(p, t), exercise.accent, t);
      const { pixels } = renderSvgToRgba(svg);
      ff.stdin.write(Buffer.from(pixels));
    }
    ff.stdin.end();
  });
}

function encodeThumbWebp(slug, exercise) {
  return new Promise((resolve, reject) => {
    const outPath = path.join(THUMBS_DIR, `${slug}.webp`);
    const t = 0.42;
    const p = ease(t);
    const svg = wrapScene(exercise.render(p, t), exercise.accent, t);
    const { pixels } = renderSvgToRgba(svg);

    const ff = spawn(FFMPEG_BIN, [
      '-y',
      '-f', 'rawvideo',
      '-pix_fmt', 'rgba',
      '-s', `${WIDTH}x${HEIGHT}`,
      '-i', 'pipe:0',
      '-frames:v', '1',
      '-c:v', 'libwebp',
      '-quality', '84',
      outPath,
    ]);

    let stderr = '';
    ff.stderr.on('data', (d) => {
      stderr += d.toString();
    });
    ff.on('error', reject);
    ff.on('close', (code) => {
      if (code === 0) {
        const sizeKb = (fs.statSync(outPath).size / 1024).toFixed(1);
        resolve({ outPath, sizeKb });
      } else {
        reject(new Error(`FFmpeg webp failed for ${slug}: ${stderr}`));
      }
    });

    ff.stdin.write(Buffer.from(pixels));
    ff.stdin.end();
  });
}

function generatePwaIcons() {
  const makeIconSvg = (size, maskable = false) => {
    const pad = maskable ? size * 0.12 : 0;
    const scale = (size - pad * 2) / 512;
    return `
      <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
        <rect width="${size}" height="${size}" rx="${maskable ? 0 : Math.round(size * 0.22)}" fill="#0F172A" />
        <g transform="translate(${pad}, ${pad}) scale(${scale})">
          <!-- Escudo geométrico DestravaFIT -->
          <path d="M256 54 L424 114 V254 C424 358 352 430 256 462 C160 430 88 358 88 254 V114 Z"
                fill="#1E293B" stroke="#10B981" stroke-width="18" stroke-linejoin="round" />
          <!-- Haltere minimalista de alto contraste -->
          <rect x="166" y="240" width="180" height="32" rx="12" fill="#F8FAFC" />
          <rect x="128" y="186" width="38" height="140" rx="14" fill="#10B981" />
          <rect x="346" y="186" width="38" height="140" rx="14" fill="#10B981" />
          <rect x="102" y="212" width="22" height="88" rx="9" fill="#34D399" />
          <rect x="388" y="212" width="22" height="88" rx="9" fill="#34D399" />
        </g>
      </svg>
    `;
  };

  const specs = [
    { file: 'icon-192.png', size: 192, maskable: false },
    { file: 'icon-512.png', size: 512, maskable: false },
    { file: 'icon-512-maskable.png', size: 512, maskable: true },
    { file: 'apple-touch-icon-180.png', size: 180, maskable: true },
  ];

  for (const spec of specs) {
    const svg = makeIconSvg(spec.size, spec.maskable);
    const { png } = renderSvgToRgba(svg, spec.size);
    fs.writeFileSync(path.join(ICONS_DIR, spec.file), png);
    console.log(`[ICON] ${spec.file} (${spec.size}x${spec.size})`);
  }
}

async function main() {
  const force = process.argv.includes('--force');
  const sceneHelpers = {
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
  };
  const extra40 = buildExtra40Scenes(sceneHelpers);
  const new30 = buildNew30Scenes(sceneHelpers);
  const allExercises = [...EXERCISES, ...extra40, ...new30];

  console.log(`Processando ${allExercises.length} exercícios (MP4 H.264 + WebP) + ícones PWA...`);
  if (force || !fs.existsSync(path.join(ICONS_DIR, 'icon-512.png'))) {
    generatePwaIcons();
  }

  const pending = allExercises.filter((ex) => {
    if (force) return true;
    const mp4Exists = fs.existsSync(path.join(VIDEOS_DIR, `${ex.slug}.mp4`));
    const thumbExists = fs.existsSync(path.join(THUMBS_DIR, `${ex.slug}.webp`));
    return !mp4Exists || !thumbExists;
  });

  console.log(`Restam ${pending.length} exercício(s) para gerar (concorrência: 4 workers)...`);

  let cursor = 0;
  const CONCURRENCY = 4;
  async function worker() {
    while (cursor < pending.length) {
      const idx = cursor++;
      const ex = pending[idx];
      const [mp4, thumb] = await Promise.all([
        encodeMp4(ex.slug, ex),
        encodeThumbWebp(ex.slug, ex),
      ]);
      console.log(
        `[OK ${idx + 1}/${pending.length}] ${ex.slug}: ${mp4.sizeKb} KB (mp4) | ${thumb.sizeKb} KB (webp)`,
      );
    }
  }

  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, pending.length) }, () => worker()));
  console.log(`Geração de mídias concluída com sucesso! Total no catálogo: ${allExercises.length}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
