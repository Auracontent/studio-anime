// « Une tasse sur un banc vide… pour qui ? » (Vie quotidienne, petite gare sous la neige) — 55,0 s, 30 fps, 1649 images. Cadres calés sur phrases.json (whisper).
// Monde : web/world.js (banc en x = 0, kiosque à gauche, hall + machine à café à droite, voies au fond, levier d'aiguillage en x = -13, bulle « veste » en x = 300).
// Héroïne : Odette (manteau moutarde, bonnet violet). Moqueur : Gérard (manteau neuf rouge, écharpe jaune). Un cheminot (gilet orange).
// Plant : les gants épais orange posés à côté de la tasse (phrase 4, image 279) -> retour (image 1324) : même cadre sur le banc, le cheminot les prend.
import { M as E, frameOn, frameTwo, lerp, ramp, clamp, idle, blinkAt, q, calm, transition, shake, posesAt, follow, walk } from '../motion.js';
import { mood, blendMood } from '../moods.js';
import { CUP, GLOVES, MACH, LEVER } from './world.js';
export const FPS = 30, TOTAL = 1649, DECK = 0.15;
export const LOOP = true;
export const CHAR3 = true;
export const SHOTS = [
  ['hook', 0], ['kiosque', 137], ['gants', 279], ['gerard', 367], ['fantomes', 452], ['tasse2', 520], ['pari', 655], ['preuve', 740], ['neige', 780], ['hall', 869],
  ['cheminot', 976], ['inquiete', 1069], ['levier', 1114], ['veste', 1186], ['assis', 1262], ['retour', 1324], ['tire', 1371], ['train', 1425], ['tend', 1470], ['prend', 1560], ['fin', 1617],
].map(([id, a], i, arr) => ({ id, a, b: (arr[i + 1]?.[1] ?? TOTAL) - 1 }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const inR = (f, a, b) => f >= a && f < b;
const sm = (f, a, b) => E.smooth(ramp(f, a, b));

// ---------- lumière ----------
const DORE = mood('dore'), FROID = mood('froid', { sat: 1.2 }), MATIN = mood('matin', { sat: 1.15 }), TEMP = mood('tempete', { sat: 1.1 }), EXPL = mood('explication');
const DORE2 = { ...blendMood(DORE, FROID, 0.5), sat: 1.65 }, EXPL2 = { ...blendMood(EXPL, FROID, 0.72), sat: 1.3 };
export const BEATS = [['accroche', 0], ['decor', 137], ['moqueur', 367], ['montees', 520], ['explication', 1114], ['resultat', 1425]];
export const lightFor = (S, f) => {
  if (f < 40) return DORE;
  if (f < 120) return blendMood(DORE, MATIN, ramp(f, 40, 120));
  if (f < 367) return blendMood(MATIN, FROID, ramp(f, 200, 367));
  if (f < 780) return FROID;
  if (f < 1000) return blendMood(FROID, TEMP, ramp(f, 780, 1000) * 0.8);
  if (f < 1114) return blendMood(FROID, TEMP, 0.8);
  if (f < 1144) return blendMood(blendMood(FROID, TEMP, 0.8), EXPL2, ramp(f, 1114, 1144));
  if (f < 1262) return EXPL2;
  if (f < 1290) return blendMood(EXPL2, FROID, ramp(f, 1262, 1290));
  if (f < 1425) return blendMood(FROID, DORE2, ramp(f, 1340, 1425));
  if (f < 1590) return DORE2;
  if (f < 1617) return blendMood(DORE2, DORE, ramp(f, 1590, 1617));
  return DORE;
};

// ---------- positions ----------
const OB_R = [2.0, 0.15, 0.9], OB_L = [-1.9, 0.15, 0.9], KI = [-6.6, 0.15, 1.6], G = [8.4, 0.15, 0.8], GH = [9.0, 0.15, 0.5];
const CH_L = [-16.9, 0.02, -4.5], CH_S = [-0.5, 0.4, 0.25], OD_H = [7.4, 0.15, 0.9];
const CHW = (f) => { const u = ramp(f, 976, 1114), x = lerp(0, CH_L[0], u), z = x > -13 ? 3.2 : lerp(3.2, CH_L[2], E.smooth(ramp(x, -13, CH_L[0]))); return [x, z < -3.6 ? 0.02 : 0.15, z]; };

// ---------- monde animé ----------
export const worldAt = (f) => {
  const S = { cupY: f < 22 ? 0.4 * (1 - E.easeOut(ramp(f, 0, 22))) : 0, frost: f < 1385 ? 1 : 0, lever: sm(f, 1371, 1397), leverWob: inR(f, 1114, 1186) };
  S.cup1 = f < 1285 || f >= 1617;
  S.cup2 = inR(f, 538, 1470);
  S.plaid = f >= 1617 ? 0 : sm(f, 587, 640);
  S.gloves = f < 1364 || f >= 1617 ? 1 : 0;
  S.glovesY = inR(f, 279, 300) ? 0.6 * (1 - E.easeOut(ramp(f, 283, 300))) : inR(f, 1348, 1363) ? 0.6 * ramp(f, 1348, 1363) : 0;
  S.glovesX = inR(f, 1348, 1364) ? 1.2 * E.smooth(ramp(f, 1348, 1363)) : 0;
  S.mach = f < 833 ? 1 : 1 - sm(f, 833, 846);
  S.trainLit = sm(f, 1395, 1428);
  const tt = Math.max(0, f - 1440); S.trainX = tt * tt * 0.012 + tt * 0.2;
  S.bub = inR(f, 1186, 1262);
  S.zip = 0;
  return S;
};

// ---------- caméras ----------
const HOOK = { pos: [0.5, 2.3, 2.5], look: [0.5, 1.3, 0], fov: 46, dist: 2.5 };
const PLANT = { pos: [1.2, 1.75, 2.9], look: [1.2, 1.3, 0], fov: 46, dist: 2.9 };
const CAMS = [
  { f: 0, ...HOOK, creep: 0.0012 },
  { f: 137, cut: 1, pos: [-5.6, 2.3, 7.4], look: [-8.0, 2.4, 0], fov: 50, dist: 7.4, creep: 0.0012 },
  { f: 279, cut: 1, ...PLANT, creep: 0.0008 },
  { f: 367, cut: 1, ...frameOn(G, { headW: 0.4, yaw: -14, low: 6 }), creep: 0.001 },
  { f: 452, ...frameOn(G, { headW: 0.6, yaw: -8, low: 4, frameY: 0.42 }), move: 6, punch: [458] },
  { f: 520, cut: 1, ...frameOn(OB_L, { headW: 0.3, yaw: 22, low: 4 }), creep: 0.001 },
  { f: 655, cut: 1, ...frameOn(GH, { headW: 0.4, yaw: -12, low: 8 }), creep: 0.001 },
  { f: 740, cut: 1, ...frameOn(OB_L, { headW: 0.34, yaw: 14, low: 6 }), creep: 0.001 },
  { f: 780, cut: 1, pos: [6.0, 2.0, 8.5], look: [9.4, 2.5, 0], fov: 50, dist: 8.5, creep: 0.0004 },
  { f: 869, cut: 1, ...frameOn(GH, { headW: 0.42, yaw: -10, low: 4, dutch: 4 }), creep: 0.001 },
  { f: 976, cut: 1, ...frameOn(CHW(976), { headW: 0.2, yaw: 24 }) },
  { f: 1069, cut: 1, ...frameOn(OB_R, { headW: 0.46, yaw: 18, low: 4, dutch: 5 }), creep: 0.001 },
  { f: 1114, cut: 1, ...frameOn(CH_L, { headW: 0.26, yaw: 16, low: 6 }), creep: 0.001 },
  { f: 1186, cut: 1, pos: [300, 3.2, 13], look: [300, 3.0, 0], fov: 44, dist: 13, creep: 0.0008 },
  { f: 1262, cut: 1, ...frameOn(CH_S, { headW: 0.34, yaw: -14, low: 4, sit: true }), creep: 0.001 },
  { f: 1324, cut: 1, ...PLANT, creep: 0.0008 },
  { f: 1371, cut: 1, ...frameOn(CH_L, { headW: 0.3, yaw: 18, low: 10 }), punch: [1384], creep: 0.001 },
  { f: 1425, cut: 1, pos: [-6.0, 1.7, 4.5], look: [4.0, 3.0, -12.8], fov: 58, dist: 20, creep: 0.0006 },
  { f: 1470, cut: 1, ...frameTwo(OD_H, G, { headW: 0.27, yaw: 6, low: 4 }), creep: 0.001 },
  { f: 1560, ...frameOn(GH, { headW: 0.55, yaw: -8, low: 3, frameY: 0.42 }), move: 8, creep: 0.001 },
  { f: 1617, cut: 1, ...HOOK, creep: 0.0012 },
];
const base = (f) => {
  if (inR(f, 976, 1069)) return { ...follow(CHW, f, { headW: 0.2, yaw: 24, lag: 8, lead: 0.5 }) };
  return calm(CAMS, f);
};
const TRS = [[137, 'whip', 1], [279, 'push', 1], [367, 'whip', -1], [520, 'whip', 1], [655, 'push', 1], [780, 'whip', 1], [869, 'push', 1], [976, 'whip', -1], [1069, 'whip', 1], [1114, 'whip', 1], [1186, 'push', 1], [1262, 'push', -1], [1371, 'whip', 1], [1425, 'rise', 1], [1470, 'whip', 1], [1617, 'push', 1]];
export const camAt = (f) => {
  for (const [b, type, dir] of TRS) if (f >= b - 6 && f < b + 5) return transition(type, base(b - 7), base(b + 5), f, b - 6, 11, { dir });
  let c = base(f);
  if (f < 137) c = { ...c, pos: [c.pos[0] + f * 0.0016, c.pos[1] + f * 0.0006, c.pos[2] - f * 0.0012] };   // l'accroche bouge déjà
  if (f >= 833 && f < 850) c = shake(c, f, 833, 0.05, 14);
  if (f >= 1384 && f < 1398) c = shake(c, f, 1384, 0.05, 12);
  return c;
};
export const dofAt = (f) => { const C = camAt(f); const id = shotAt(f).id; const wide = ['kiosque', 'neige', 'train', 'veste', 'cheminot'].includes(id); return { focus: C.dist ?? 5, cinf: wide ? 0.5 : ['hall', 'prend', 'gerard', 'fantomes'].includes(id) ? 1.2 : 2.5, near: 1.2 }; };

// ---------- effets 3D ----------
export const envAt = (f) => {
  const strong = inR(f, 780, 1262) ? 1 : f < 780 ? 0.55 : 0.4;
  const E_ = { snow: f >= 1186 && f < 1262 ? 0 : strong, motes: 0, wind: [-2.2, 0] };
  const steam = [], top = 1.1 + 0.15 + 0.52;
  if (f < 1285 || f >= 1617) steam.push({ at: [CUP[0], top, CUP[2]], f0: -100, rate: 16, size: 0.5, rise: 0.55, col: '#ffffff' });
  if (inR(f, 540, 1470)) steam.push({ at: [-0.95, top, 0.12], f0: 440, rate: 12, size: 0.42, rise: 0.5, col: '#ffffff' });
  if (inR(f, 833, 900)) steam.push({ at: [MACH[0], 3.4, MACH[2]], f0: 833, f1: 880, rate: 10, size: 0.8, rise: 1.0, col: '#6a6a74' });
  if (inR(f, 869, 975) || inR(f, 1470, 1617)) steam.push({ at: [GH[0] - 0.2, 3.1, GH[2] + 0.5], f0: f < 975 ? 869 : 1470, rate: 5, size: 0.3, rise: 0.35, col: '#e8f0ff' });   // le souffle de Gérard
  if (f >= 1425 && f < 1600) steam.push({ at: [1.0 + (S_X(f)), 4.6, -12.6], f0: 1430, rate: 14, size: 1.2, rise: 1.4, col: '#e8eef8' });
  E_.smoke = steam;
  if (inR(f, 833, 850)) E_.sparks = [{ at: [MACH[0], 2.6, MACH[2] + 0.8], f0: 833, f1: 846, rate: 80, speed: 5 }];
  if (f >= 1384) E_.spray = [{ at: [LEVER[0], 1.7, LEVER[2]], f0: 1384, n: 140, power: 4, col: '#f4fbff' }];
  return E_;
};
const S_X = (f) => { const tt = Math.max(0, f - 1440); return tt * tt * 0.012 + tt * 0.2; };

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.odette = { tunic: '#e0a020', dress: '#e0a020', skin: '#f2cfae', hat: 'bonnet', hatCol: '#7a3a8a', brows: '#8a8a92', sash: '#c8302a', buttons: true, belt: '#7a3a22', head: 1.08, legs: 0.9, stout: true };
  O.gerard = { tunic: '#c8201c', skin: '#f0c8a0', hair: '#5a5a62', mop: 'quiff', moustache: '#3a3a40', brows: '#3a3a40', lapels: true, buttons: true, sash: '#f2c230', stout: true, head: 1.1, legs: 0.92 };
  O.chem = { tunic: '#f07a10', skin: '#8a5a38', hat: 'cap', hatCol: '#2a3a5a', brows: '#1c1210', belt: '#3a2a22', buttons: true, pattern: 'stripes', patternCol: '#f2c230', head: 1.05, legs: 1.0 };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I_ = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I_.bob, 3), tilt: q(I_.tilt, 0), headTilt: q(I_.headTilt, 0), ...o }; };
const talk = (f, a, b) => (f >= a && f < b ? { talk: true } : {});

export const actorsAt = (f, T) => {
  const out = [];
  const A = (who, seed, o, pos, ex = {}) => out.push(R_(T, who, life(f, seed, o), pos, { ground: pos[1], ...ex }));
  const OD = 11, GE = 7, CH = 3;
  // ---------- Odette ----------
  if (inR(f, 0, 137)) A('odette', OD, { expr: 'sly', ...posesAt([[0, 'reach', 'hang'], [24, 'hip', 'hang']], f), look: -0.9 }, OB_R, { s: 1.0 });
  if (inR(f, 137, 279)) A('odette', OD, { expr: 'proud', ...posesAt([[137, 'hip', 'hang'], [200, 'show', 'hang']], f), look: 0.4, headTilt: 3 }, KI, { s: 1.0 });
  if (inR(f, 279, 367)) A('odette', OD, { expr: 'sly', ...posesAt([[279, 'reach', 'hang'], [308, 'hip', 'hang']], f), look: -0.8 }, OB_R, { s: 1.0 });
  if (inR(f, 367, 520)) A('odette', OD, { expr: 'deadpan', L: 'hip', R: 'hang', look: -0.2 }, OB_R, { s: 1.0, ghost: false });
  if (inR(f, 520, 655)) A('odette', OD, { expr: 'proud', ...posesAt([[520, 'lift', 'carry'], [575, 'reach', 'lift'], [630, 'hip', 'hang']], f), holdL: f < 575 ? 'mug' : undefined, look: -0.8 }, OB_L, { s: 1.0 });
  if (inR(f, 655, 780)) A('odette', OD, { expr: f < 740 ? 'sly' : 'proud', L: 'hip', R: 'chin', look: 0.6, headTilt: 3 }, OB_L, { s: 1.0 });
  if (inR(f, 780, 869)) A('odette', OD, { expr: 'sly', L: 'hip', R: 'hang', look: 0.5 }, OB_L, { s: 1.0 });
  if (inR(f, 1069, 1114)) A('odette', OD, { expr: 'nervous', ...posesAt([[1069, 'hip', 'hang'], [1080, 'cheek', 'cheek']], f), look: -0.9 }, OB_R, { s: 1.0 });
  if (inR(f, 1114, 1186)) A('odette', OD, { expr: 'nervous', L: 'cheek', R: 'cheek', look: -0.9 }, OB_R, { s: 1.0 });
  if (inR(f, 1262, 1425)) A('odette', OD, { expr: f < 1371 ? 'nervous' : 'grin', L: f < 1371 ? 'cheek' : 'up', R: f < 1371 ? 'cheek' : 'hip', look: -0.9 }, OB_R, { s: 1.0 });
  if (inR(f, 1425, 1470)) A('odette', OD, { expr: 'grin', L: 'hip', R: 'wave', look: -0.9 }, OB_R, { s: 1.0 });
  if (inR(f, 1470, 1560)) A('odette', OD, { expr: 'proud', ...posesAt([[1470, 'carry', 'hang'], [1500, 'reach', 'hang']], f), holdL: 'mug', look: 0.9, headTilt: 3 }, OD_H, { s: 1.0 });
  if (inR(f, 1560, 1617)) A('odette', OD, { expr: 'proud', L: 'hip', R: 'hang', look: 0.9 }, OD_H, { s: 1.0 });
  // ---------- Gérard ----------
  if (inR(f, 367, 452)) A('gerard', GE, { expr: 'smug', ...posesAt([[367, 'cross', 'cross'], [400, 'cross', 'point']], f), look: -0.9, headTilt: 5 }, G, { s: 1.0, dx: 0 });
  if (inR(f, 452, 520)) A('gerard', GE, { expr: f < 500 ? 'laugh' : 'grin', ...posesAt([[452, 'cross', 'point'], [470, 'belly', 'point']], f), look: -0.9, headTilt: 5, ...talk(f, 454, 512) }, G, { s: 1.0 });
  if (inR(f, 655, 740)) A('gerard', GE, { expr: 'smug', ...posesAt([[655, 'cross', 'cross'], [676, 'point', 'belly']], f), look: -0.9, headTilt: 4 }, GH, { s: 1.0 });
  if (inR(f, 740, 780)) A('gerard', GE, { expr: 'laugh', L: 'belly', R: 'point', look: -0.9 }, GH, { s: 1.0 });
  if (inR(f, 780, 869)) A('gerard', GE, f < 833 ? { expr: 'smug', L: 'cross', R: 'cross', look: -0.9 } : { expr: 'shock', ...posesAt([[833, 'cross', 'cross'], [840, 'head', 'head']], f), look: 0.3 }, G, { s: 1.0, ...(f >= 846 ? {} : {}) });
  if (inR(f, 869, 976)) A('gerard', GE, { expr: f < 925 ? 'pained' : 'nervous', L: 'cross', R: 'cross', look: 0.2, ...(f >= 869 ? { tremble: true } : {}) }, GH, { s: 1.0, dx: Math.sin(f * 2.3) * 0.02 });
  if (inR(f, 1470, 1560)) A('gerard', GE, { expr: 'pained', L: 'cross', R: 'cross', look: -0.8 }, G, { s: 1.0, dx: Math.sin(f * 2.3) * 0.02 });
  if (inR(f, 1560, 1617)) A('gerard', GE, { expr: f < 1590 ? 'pained' : 'deadpan', ...posesAt([[1560, 'cross', 'cross'], [1580, 'carry', 'carry']], f), holdL: f >= 1580 ? 'mug' : undefined, look: -0.2 }, GH, { s: 1.0, dx: Math.sin(f * 2.3) * (f < 1590 ? 0.02 : 0) });
  // ---------- le cheminot ----------
  if (inR(f, 976, 1069)) { const w = walk(f, 976, 3.4, 0.8); A('chem', CH, { expr: 'determined', L: 'cross', R: 'cross', step: q(w.phase, 2), bob: 0.03, look: -0.9 }, CHW(f), { s: 1.0 }); }
  if (inR(f, 1069, 1114)) A('chem', CH, { expr: 'determined', L: 'cross', R: 'cross', step: q(walk(f, 976, 3.4, 0.8).phase, 2), look: -0.9 }, CHW(f), { s: 1.0 });
  if (inR(f, 1114, 1186)) A('chem', CH, { expr: f < 1160 ? 'pained' : 'nervous', L: 'reach', R: 'reach', look: -0.9, headTilt: 3 }, [CH_L[0] + Math.sin(f * 1.7) * 0.015, 0.15, CH_L[2]], { s: 1.0 });
  if (inR(f, 1262, 1371)) A('chem', CH, { expr: f < 1300 ? 'pained' : f < 1340 ? 'grin' : 'proud', ...posesAt([[1262, 'reach', 'hang'], [1280, 'carry', 'carry'], [1324, 'show', 'carry'], [1345, 'hip', 'carry']], f), holdL: f >= 1285 ? 'mug' : undefined, sit: true, seat: false, look: 0.3, ...(f >= 1262 && f < 1300 ? { talk: false } : {}) }, CH_S, { s: 1.0 });
  if (inR(f, 1371, 1425)) A('chem', CH, { expr: f < 1397 ? 'determined' : 'proud', ...posesAt([[1371, 'reach', 'reach'], [1384, 'push', 'push'], [1400, 'hip', 'fist']], f), look: -0.7 }, CH_L, { s: 1.0 });
  if (inR(f, 1425, 1470)) A('chem', CH, { expr: 'proud', L: 'salute', R: 'hip', look: 0.9 }, CH_L, { s: 1.0 });
  return out;
};
export const fxAt = () => [];
