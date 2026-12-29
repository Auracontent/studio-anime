// « Elle pose une cuillère en bois en travers de sa casserole » (Vie quotidienne, colo) — 52,7 s, 30 fps, 1580 images. Cadres calés sur phrases.json (whisper).
// Monde : web/world.js (cantine meublée, plan de travail, deux casseroles, mousse animée, rail suspendu, bulle de pensée ballon + crayon).
// Héroïne : Lina (12 ans, tablier turquoise). Moqueur : Maxime (pull orange, casquette bleue), dans le même pétrin (casserole voisine).
// Plant : le couvercle que Lina accroche au rail (255-343, gros plan) -> retour (1289-1359) : même cadrage sur le couvercle de Maxime qui saute.
// Boucle : le dernier plan reprend le cadre de l'image 0 sur la casserole de Maxime ; le moteur ramène la caméra sur celle de Lina.
import { M as E, frameOn, frameTwo, lerp, ramp, clamp, idle, blinkAt, q, shake, posesAt, calm, crowd, transition } from '../motion.js';
import { beatMood } from '../moods.js';
import { PL, PM, ZC, ZK, ZR, RIM, BX, RAILY } from './world.js';
export const FPS = 30, TOTAL = 1580, DECK = 0;
export const LOOP = true;
export const CHAR3 = true;
export const SHOTS = [
  ['hook', 0], ['lina', 85], ['salle', 116], ['plant', 255], ['maxime', 343], ['sarcasme', 423], ['bout', 502], ['louche', 579], ['bord', 681], ['filme', 744], ['assiettes', 806], ['souffle', 859],
  ['mousse', 924], ['bulles', 998], ['contact', 1065], ['ballon', 1147], ['retombe', 1211], ['retour', 1289], ['deborde', 1359], ['sert', 1423], ['tete', 1476], ['boucle', 1512],
].map(([id, a], i, arr) => ({ id, a, b: (arr[i + 1]?.[1] ?? TOTAL) - 1 }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const inR = (f, a, b) => f >= a && f < b;
const sm = (f, a, b) => E.smooth(ramp(f, a, b));

// ---------- lumière : jour chaud (accroche, décor, moqueur), jour -> soir pendant les montées, bleu lumineux pour l'explication, doré au résultat ----------
export const BEATS = [['accroche', 0], ['decor', 85], ['moqueur', 343], ['montees', 543], ['explication', 924], ['resultat', 1211], ['fin', 1512]];
export const lightFor = (S, f) => beatMood(BEATS, f, TOTAL, { accroche: 'jour', decor: 'jour', moqueur: 'jour', montees: ['jour', 'soir'], explication: 'explication', resultat: 'dore', fin: 'jour' });

// ---------- le monde ----------
const FL = (f) => (f < 543 ? 0.4 : f < 598 ? lerp(0.4, 0.55, sm(f, 543, 580)) : f < 681 ? lerp(0.55, 0.68, sm(f, 598, 658)) : f < 1205 ? lerp(0.68, 0.9, sm(f, 681, 722)) + 0.025 * Math.sin(f * 0.35) : lerp(0.9, 0.12, sm(f, 1205, 1250)));
const FM = (f) => (f < 1316 ? 0 : f < 1440 ? 3.0 * sm(f, 1316, 1346) : lerp(3.0, 0.25, sm(f, 1440, 1500)));
export const worldAt = (f) => {
  const S = { fl: FL(f), fm: FM(f), spillL: 0, spillM: f < 1330 ? 0 : 0.35 + 0.65 * sm(f, 1330, 1400), spL: f < 22 ? lerp(0.35, 1, E.smooth(f / 22)) : 1, spM: f < 1512 ? 0 : sm(f, 1512, 1536), hang: sm(f, 262, 300) };
  S.lidM = f < 1316 ? { t: -1, rat: ramp(f, 1230, 1310) } : { t: (f - 1316) / 36, rat: 0 };
  if (inR(f, 1095, 1150)) S.pops = true;
  if (inR(f, 1147, 1211)) S.bub = { s: 0.85, pop: f < 1160 ? E.back(ramp(f, 1147, 1160)) : 1, t: ramp(f, 1160, 1200) };
  return S;
};

// ---------- caméras ----------
const mk = (pos, look, fov = 40, roll = 0, extra = {}) => ({ pos, look, fov, dist: Math.hypot(look[0] - pos[0], look[1] - pos[1], look[2] - pos[2]), roll, ...extra });
const LI = [PL, 0, ZK], MA = [PM, 0, ZK], SL = 0.8, SM = 0.95;
const hookCam = () => mk([PL + 0.02, 2.4, ZC + 2.1], [PL, RIM - 0.08, ZC], 44);
const CAMS = [
  { f: 0, ...hookCam() },
  { f: 85, ...frameOn(LI, { headW: 0.34, s: SL, yaw: 8, frameY: 0.45 }), move: 8 },
  { f: 116, ...mk([0.1, 1.7, 4.6], [0.0, 1.2, -2.2], 56), move: 12 },
  { f: 255, ...mk([PL + 0.3, 1.9, ZC + 0.9], [PL - 0.35, 2.1, ZR], 52), move: 8 },
  { f: 343, ...frameOn(MA, { headW: 0.34, s: SM, yaw: -8, frameY: 0.45 }), move: 8 },
  { f: 423, ...frameOn(MA, { headW: 0.52, s: SM, yaw: -6, low: 6, frameY: 0.46 }), move: 7, punch: [445, 465] },
  { f: 502, ...mk([PL + 0.55, 2.2, ZC + 1.3], [PL, RIM - 0.03, ZC], 42), move: 8 },
  { f: 579, ...frameOn(MA, { headW: 0.4, s: SM, yaw: -12, low: 8, frameY: 0.45 }), move: 8 },
  { f: 681, ...mk([PL + 0.35, 1.0, ZC + 0.95], [PL, RIM + 0.1, ZC], 44, 0.05), move: 8 },
  { f: 744, ...frameOn(MA, { headW: 0.38, s: SM, yaw: -8, low: 4, dutch: 4, frameY: 0.45 }), move: 8 },
  { f: 806, ...mk([0.1, 1.7, 4.8], [0.0, 1.2, -2.2], 56), move: 8 },
  { f: 859, ...frameOn(LI, { headW: 0.6, s: SL, yaw: 6, frameY: 0.46 }), move: 6, punch: [900] },
  { f: 924, ...mk([PL, 2.1, ZC + 1.3], [PL, RIM - 0.05, ZC], 40), move: 12 },
  { f: 998, ...mk([PL + 0.15, 1.85, ZC + 0.8], [PL, RIM, ZC], 40), move: 8 },
  { f: 1065, ...mk([PL - 0.15, 1.5, ZC + 1.0], [PL + 0.12, RIM + 0.04, ZC], 34), move: 8 },
  { f: 1147, ...mk([BX, 3.0, 7.5], [BX, 3.0, 0], 40), move: 6, cut: true },
  { f: 1211, ...hookCam(), move: 10, cut: true },
  { f: 1289, ...mk([PM, 1.75, ZC + 2.0], [PM, 1.25, ZC], 44), move: 8 },
  { f: 1359, ...mk([PM - 0.2, 1.75, ZC + 1.9], [PM, 1.3, ZK], 52), move: 8 },
  { f: 1423, ...frameTwo(LI, MA, { headW: 0.24, s: 0.88, frameY: 0.45, yaw: -4 }), move: 10 },
  { f: 1476, ...frameOn(MA, { headW: 0.6, s: SM, yaw: -10, frameY: 0.46 }), move: 6, punch: [1480] },
  { f: 1512, ...mk([PM + 0.02, 2.4, ZC + 2.1], [PM, RIM - 0.08, ZC], 44), move: 8 },
];
const TRS = [[579, 'push', 1], [1147, 'whip', 1], [1211, 'whip', -1]];
export const camAt = (f) => { for (const [b, type, dir] of TRS) if (f >= b - 5 && f < b + 5) return transition(type, calm(CAMS, b - 6), calm(CAMS, b + 4), f, b - 5, 10, { dir }); let c = calm(CAMS, f); if (f >= 1316 && f < 1332) c = shake(c, f, 1316, 0.02, 14); return c; };
export const dofAt = (f) => { const C = camAt(f); const wide = ['salle', 'assiettes', 'deborde'].includes(shotAt(f).id); return { focus: C.dist ?? 5, cinf: wide ? 0.5 : 2, near: 1.2 }; };

// ---------- effets 3D ----------
export const envAt = (f) => ({ motes: 0.04, smoke: [
  { at: [PM, RIM + 0.12, ZC], f0: 1250, f1: 1316, rate: 5, size: 0.3, rise: 0.4, col: '#f4f1ea' },
  { at: [PM, RIM + 0.2, ZC], f0: 1316, f1: 1440, rate: 7, size: 0.5, rise: 0.7, col: '#f4f1ea' },
] });

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.lina = { tunic: '#25b5ae', skin: '#f4c9a4', hair: '#6a3a1e', mop: 'mop', brows: '#4a2a14', apron: '#f6efe0', buttons: true, head: 1.12, legs: 0.9 };
  O.maxime = { tunic: '#ee8a2a', skin: '#d9a070', cap: '#274a9a', hair: '#2a1a12', brows: '#2a1a12', sash: '#f6efe0', head: 1.0, legs: 1.1, thin: true };
  const cols = ['#d8433a', '#e8c44a', '#6a4aa8', '#3f7ad0', '#6aa84a', '#e8832a'], skins = ['#f4c9a4', '#c89060', '#8a5a38', '#e8b88a', '#a8714a', '#f0c8a0'];
  for (let i = 0; i < 6; i++) O['k' + i] = { tunic: cols[i], skin: skins[i], hair: ['#1c1210', '#6a3a1e', '#c8501e', '#2a1a12', '#e8c44a', '#4a2a14'][i], mop: ['mop', 'quiff', 'spiky'][i % 3], brows: '#2a1a12', head: 1.05, legs: 0.9 };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I_ = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I_.bob, 3), tilt: q(I_.tilt, 0), headTilt: q(I_.headTilt, 0), ...o }; };
const talk = (f, a, b) => (f >= a && f < b ? { talk: true } : {});
const face = (dx, dz) => Math.atan2(dx, dz);

export const actorsAt = (f, T) => {
  const out = [];
  const A = (who, seed, o, pos, ex = {}) => out.push(R_(T, who, life(f, seed, o), pos, { ground: pos[1] || DECK, ...ex }));
  // Lina
  const lx = f < 859 ? 'determined' : f < 924 ? 'nervous' : f < 1205 ? 'determined' : f < 1476 ? 'proud' : 'grin';
  const lp = f < 255 ? [[0, 'hip', 'reach']] : f < 305 ? [[255, 'hip', 'reach'], [262, 'hip', 'up'], [296, 'hip', 'hip']] : f < 1423 ? [[305, 'hip', 'hip']] : [[1423, 'hip', 'tool']];
  const lpose = f >= 1423 ? { ...posesAt([[1423, 'hip', 'show']], f), holdR: 'tool' } : f >= 859 && f < 924 ? { L: 'cross', R: 'cross' } : posesAt(lp, f);
  A('lina', 21, { expr: lx, ...lpose, look: 0.35, headTilt: f >= 1423 ? 4 : 0 }, LI, { s: SL, yaw: face(0.5, 1), ...(inR(f, 806, 924) ? { dx: 0.006 * Math.sin(f * 2.1) } : {}) });
  // Maxime
  const mx = f < 502 ? 'smug' : f < 579 ? 'smug' : f < 658 ? 'sly' : f < 744 ? 'laugh' : f < 806 ? 'smug' : f < 859 ? 'laugh' : f < 1289 ? 'smug' : f < 1476 ? 'shock' : f < 1512 ? 'dazed' : 'stubborn';
  let mp = posesAt([[0, 'cross', 'cross'], [579, 'hip', 'salute'], [681, 'hip', 'hip'], [744, 'hip', 'up'], [859, 'cross', 'cross'], [1316, 'head', 'head'], [1423, 'hang', 'hang'], [1512, 'hip', 'reach']], f);
  if (inR(f, 579, 681)) mp = { ...mp, holdR: 'tool' }; if (inR(f, 744, 806)) mp = { ...mp, holdR: 'ticket' };
  A('maxime', 9, { expr: mx, ...mp, look: -0.4, headTilt: inR(f, 423, 502) ? 5 : 0, ...talk(f, 423, 502) }, MA, { s: SM, yaw: face(-0.5, 1) });
  // les enfants qui attendent : de chaque côté de la file, devant le plan de travail
  const vis = inR(f, 116, 255) || inR(f, 806, 859) || inR(f, 1423, 1476);
  if (vis) { const chee = inR(f, 806, 859) ? 0.9 : inR(f, 1423, 1476) ? 0.5 : 0;
    const ex = chee ? ['grin', 'laugh'] : ['neutral', 'pained', 'nervous'];
    out.push(...crowd(T, f, { center: [-1.5, 0, -0.8], n: 5, w: 1.5, d: 0.9, outfits: ['k0', 'k1', 'k2'], exprs: ex, seed: 3, s: 0.72, cheer: chee, arms: chee ? ['up', 'up', 'fist'] : ['hang', 'belly', 'hip'] }));
    out.push(...crowd(T, f, { center: [1.6, 0, -0.8], n: 5, w: 1.5, d: 0.9, outfits: ['k3', 'k4', 'k5'], exprs: ex, seed: 8, s: 0.72, cheer: chee, arms: chee ? ['up', 'up', 'fist'] : ['hang', 'belly', 'hip'] })); }
  return out;
};
export const fxAt = () => [];
