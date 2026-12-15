// « Les cuillères de Nora » (Vie quotidienne) — 72,6 s, 30 fps, 2179 images. Cadres calés sur phrases.json (whisper).
// Héroïne : Nora (manteau violet, bonnet orange). Moqueur : Gaétan (parka bleu pétrole, écharpe rouge, moustache, bonnet avec cuillères). Figurants : clients.
// Plant : le seau d'eau tiède qui fume (phrase 2, ~9 s, cadre CAMK) -> retour : Gaétan le lui emprunte (~2090, même cadre CAMK).
import { M as E, frameOn, frameTwo, lerp, ramp, clamp, idle, blinkAt, q, calm, transition, shake, posesAt, crowd, popIn, crane, fgCard } from '../motion.js';
import { beatMood } from '../moods.js';
import { NORA, GAET, BUCKET, GL_N, GFILL_T, GCRACK_T, NORA_GL, GAET_GL, TY } from './world.js';
export const FPS = 30, TOTAL = 2179, DECK = 0;
export const LOOP = true;
export const SHOTS = [
  ['hook', 0], ['verse', 75], ['marche', 137], ['verres', 200], ['seau', 262], ['nora', 345], ['chalet', 366], ['gaet', 404], ['regarde', 491], ['replique', 541],
  ['trempe', 610], ['glisse', 679], ['plustard', 744], ['cuilleres', 776], ['rit', 881], ['pari', 919], ['nora2', 1004], ['mega', 1045], ['fee', 1088], ['neige', 1136], ['ruee', 1214],
  ['ex1', 1313], ['ex2', 1424], ['ex3', 1490], ['ex4', 1553], ['verse3', 1649], ['crac', 1733], ['fend', 1784], ['choc', 1834], ['tete', 1878],
  ['fument', 1908], ['garde', 1976], ['soir', 2047], ['seau2', 2088], ['fin', 2151],
].map(([id, a], i, arr) => ({ id, a, b: (arr[i + 1]?.[1] ?? TOTAL) - 1 }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const inR = (f, a, b) => f >= a && f < b;

// ---------- lumière ----------
export const BEATS = [['accroche', 0], ['decor', 137], ['moqueur', 491], ['montees', 744], ['explication', 1313], ['resultat', 1649]];
export const lightFor = (S, f) => beatMood(BEATS, f, TOTAL, { accroche: 'jour', decor: 'jour', moqueur: 'jour', montees: ['jour', 'soir'], resultat: ['soir', 'dore'] });

// ---------- états du monde ----------
const GL_I = [-1.9, TY, 0.78];
export const worldAt = (f) => {
  const S = {};
  // le verre de Nora : accroche (0-140), puis le trempage / versage (600-770), puis le retour final (1895+)
  const lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
  S.agVis = f < 140 || inR(f, 600, 780) || f >= 1895;
  S.ag = GL_I; S.agFill = 0; S.agSpoon = 1;
  S.kBlend = 0; S.kTilt = 0; S.stream = 0;
  if (f < 140) {
    S.agSpoon = ramp(f, 3, 17); S.agFill = 0.85 * E.smooth(ramp(f, 90, 126));
    S.kBlend = ramp(f, 56, 76) * (1 - ramp(f, 128, 140)); S.kTilt = E.smooth(ramp(f, 74, 90)) * (1 - ramp(f, 124, 136)); S.stream = inR(f, 88, 128) ? 1 : 0;
  } else if (inR(f, 600, 780)) {
    const up = [-3.6, 1.2, 0.32], inb = [-3.62, 0.36, 0.32], hm = [-2.0, 1.0, 0.7];
    let p = hm;
    if (f < 626) p = lerp3(hm, up, E.smooth(ramp(f, 612, 626)));
    else if (f < 642) p = lerp3(up, inb, E.smooth(ramp(f, 626, 642)));
    else if (f < 656) p = inb;
    else if (f < 668) p = lerp3(inb, up, E.smooth(ramp(f, 656, 668)));
    else p = lerp3(up, GL_I, E.smooth(ramp(f, 668, 686)));
    S.ag = p; S.agFill = f < 706 ? 0 : 0.85 * E.smooth(ramp(f, 706, 738)); S.agSpoon = f < 682 ? 0 : E.smooth(ramp(f, 682, 698));
    S.kBlend = ramp(f, 696, 706) * (1 - ramp(f, 740, 752)); S.kTilt = E.smooth(ramp(f, 702, 712)) * (1 - ramp(f, 738, 748)); S.stream = inR(f, 710, 740) ? 1 : 0;
    if (f >= 686 && f < 706) S.ag = GL_I;
  } else if (f >= 1895) { S.agFill = 0.85; S.agSpoon = 1; }
  S.nTea = f < 770 ? 6 : f < 1100 ? 7 : f < 1214 ? 9 : f < 1895 ? 11 : 16;
  // Gaétan
  S.jBlend = ramp(f, 1645, 1655) * (1 - ramp(f, 1728, 1742));
  S.jTilt = S.jBlend; S.jTarget = clamp(Math.floor((f - 1652) / 4.4), 0, 13); S.jStream = inR(f, 1654, 1716) ? 1 : 0;
  S.spill = f < 1834 ? 0 : E.smooth(ramp(f, 1834, 1885));
  // le seau part avec Gaétan (retour du plant)
  S.bk = f < 2108 ? BUCKET : lerp3(BUCKET, [-1.4, 0.2, 1.7], E.smooth(ramp(f, 2108, 2140)));
  // démonstration (x = 40)
  S.dMode = inR(f, 1313, 1424) ? 'hot' : inR(f, 1424, 1490) ? 'spoon' : inR(f, 1490, 1553) ? 'warm' : inR(f, 1553, 1649) ? 'mug' : 'off';
  S.dT = S.dMode === 'hot' ? ramp(f, 1313, 1424) : S.dMode === 'spoon' ? ramp(f, 1424, 1490) : S.dMode === 'warm' ? ramp(f, 1490, 1553) : S.dMode === 'mug' ? ramp(f, 1553, 1640) : 0;
  S.dIn = S.dMode === 'hot' ? E.smooth(ramp(f, 1330, 1372)) : S.dMode === 'spoon' ? 0.3 + 0.1 * Math.sin(f * 0.2) : S.dMode === 'warm' ? 0.55 : 0.4;
  S.dOut = S.dMode === 'hot' ? 0.05 + 0.08 * ramp(f, 1330, 1400) : S.dMode === 'spoon' ? 0.25 : S.dMode === 'warm' ? 0.55 : 0.4;
  S.dCrack = f >= 1380 && f < 1424 ? E.smooth(ramp(f, 1380, 1390)) : 0;
  S.dStream = S.dMode === 'mug' ? (f < 1640 ? 1 : 0) : 0;
  return S;
};

// ---------- caméras ----------
const CAM_H = { pos: [-1.95, 1.42, 2.05], look: [-1.95, 1.34, 0.78], fov: 40, dist: 1.27 };                      // l'accroche : le verre remplit le cadre (reprise à la fin)
const CAMK = { pos: [-3.4, 1.02, 2.15], look: [-3.65, 0.55, 0.3], fov: 40, dist: 1.9 };                       // le seau d'eau tiède (plant et retour : même cadre)
const DM = (x, y = 1.2, z = 0.3, dz = 3.0, h = 1.5, fov = 42) => ({ pos: [x + 0.2, h, z + dz], look: [x, y, z], fov, dist: dz });
const NS = 0.95;
const nOpt = (o = {}) => ({ s: NS, ...o });
const CAMS = [
  { ...CAM_H, f: 0 },
  { f: 137, pos: [0.4, 2.4, 9.5], look: [0, 1.5, 0], fov: 50, dist: 9.5, move: 14 },
  { f: 200, pos: [-2.1, 1.55, 4.3], look: [-2.1, 1.35, 0], fov: 42, dist: 4.3, move: 12 },
  { f: 262, ...CAMK, move: 9 },
  { f: 345, ...frameOn(NORA, { headW: 0.36, yaw: 8, low: 4, s: NS, frameY: 0.4 }), move: 8 },
  { f: 366, pos: [1.2, 1.9, 6.2], look: [1.9, 1.5, 0], fov: 46, dist: 6.2, move: 12 },
  { f: 404, ...frameOn(GAET, { headW: 0.4, yaw: -8, low: 12, head: 1.05, frameY: 0.4 }), move: 8 },
  { f: 491, ...frameOn(GAET, { headW: 0.46, yaw: -12, low: 8, head: 1.05, frameY: 0.4 }), move: 8, punch: [520] },
  { f: 541, ...frameOn(GAET, { headW: 0.6, yaw: -4, low: 6, head: 1.05, frameY: 0.42 }), move: 6, punch: [560, 590] },
  { f: 610, pos: [-3.35, 1.6, 2.5], look: [-3.35, 0.9, 0.4], fov: 44, dist: 2.4, move: 8 },
  { ...CAM_H, f: 679, move: 8 },
  { f: 744, ...frameOn(GAET, { headW: 0.34, yaw: -8, low: 6, head: 1.05, frameY: 0.4 }), move: 8 },
  { f: 776, ...frameOn(GAET, { headW: 0.42, yaw: -3, low: 8, head: 1.05, frameY: 0.55 }), move: 8, punch: [800, 824] },
  { f: 881, pos: [0.2, 1.9, 7.2], look: [0.3, 1.4, 0], fov: 46, dist: 7.2, move: 10 },
  { f: 919, ...frameOn(GAET, { headW: 0.4, yaw: -3, low: 10, head: 1.05, frameY: 0.52 }), move: 8, punch: [946] },
  { f: 1004, ...frameOn(NORA, { headW: 0.34, yaw: 6, low: 4, s: NS, frameY: 0.4 }), move: 8 },
  { f: 1045, ...frameOn(GAET, { headW: 0.42, yaw: -3, low: 8, head: 1.05, frameY: 0.52 }), move: 8, punch: [1090] },
  { f: 1088, pos: [0.5, 2.0, 7.8], look: [0.3, 1.5, 0], fov: 48, dist: 7.8, move: 14 },
  { f: 1136, pos: [0.4, 1.4, 6.5], look: [0.3, 2.6, -2], fov: 48, dist: 7, move: 10 },
  { f: 1214, pos: [-2.0, 1.75, 6.4], look: [-2.0, 1.3, 0], fov: 44, dist: 6.4, move: 10 },
  // explication : la scène bleue (x = 40)
  { f: 1313, ...DM(39.0, 1.15, 0.3, 3.2), move: 8 },
  { f: 1424, ...DM(39.0, 1.2, 0.3, 2.9), move: 8 },
  { f: 1490, ...DM(41.0, 1.0, 0.3, 2.8, 2.1), move: 8 },
  { f: 1553, ...DM(41.7, 1.0, 0.4, 2.6), move: 8 },
  // résultat
  { f: 1649, pos: [2.1, 1.75, 4.2], look: [2.1, 1.25, 0.3], fov: 44, dist: 4.2, move: 10 },
  { f: 1733, pos: [1.5, 1.4, 1.95], look: [1.4, 1.2, 0.5], fov: 40, dist: 1.5, move: 6, punch: [1744, 1757] },
  { f: 1784, pos: [2.1, 1.75, 4.2], look: [2.1, 1.25, 0.3], fov: 44, dist: 4.2, move: 8 },
  { f: 1834, pos: [2.2, 1.9, 3.7], look: [2.2, 1.25, 0.3], fov: 42, dist: 3.7, move: 8 },
  { f: 1878, ...frameOn(GAET, { headW: 0.58, yaw: -4, low: 4, head: 1.05, frameY: 0.42, dutch: 4 }), move: 6, punch: [1884] },
  { f: 1908, pos: [-2.2, 1.5, 2.6], look: [-2.2, 1.2, 0.5], fov: 44, dist: 2.1, move: 10 },
  { f: 1976, pos: [-1.8, 1.45, 1.6], look: [-1.8, 1.25, 0.45], fov: 40, dist: 1.2, move: 8 },
  { f: 2047, ...frameTwo(NORA, [-1.5, 0, 1.4], { headW: 0.24, yaw: 4, s: NS, frameY: 0.4 }), move: 10 },
  { f: 2088, ...CAMK, move: 9 },
  { ...CAM_H, f: 2151, move: 12 },
];
const TRS = [[744, 'whip', 1], [1313, 'push', 1], [1649, 'whip', -1]];
const base = (f) => calm(CAMS, f);
export const camAt = (f) => {
  for (const [b, type, dir] of TRS) if (f >= b - 5 && f < b + 5) return transition(type, base(b - 6), base(b + 5), f, b - 5, 10, { dir });
  if (f >= 137 && f < 200) return crane([0, 1.2, 0], f, 137, 55, { from: { r: 12.5, h: 4.5, yaw: 8, lookUp: 1.0 }, to: { r: 4.4, h: 1.7, yaw: -1, lookUp: 1.3 }, fov: 46 });
  let c = base(f);
  if (f >= 1733 && f < 1745) c = shake(c, f, 1733, 0.03, 10); if (f >= 1744 && f < 1756) c = shake(c, f, 1744, 0.035, 10); if (f >= 1757 && f < 1772) c = shake(c, f, 1757, 0.05, 14);
  if (f >= 1878 && f < 1892) c = shake(c, f, 1878, 0.04, 12);
  return c;
};
export const dofAt = (f) => {
  const C = camAt(f), id = shotAt(f).id;
  const wide = ['marche', 'chalet', 'rit', 'fee', 'neige', 'ruee', 'verse3', 'fend', 'choc', 'verres'].includes(id);
  return { focus: C.dist ?? 5, cinf: wide ? 1 : id.startsWith('ex') ? 1 : ['hook', 'verse', 'glisse', 'fin', 'seau', 'seau2', 'garde'].includes(id) ? 4 : 3, near: id === 'verres' || id === 'garde' ? 3 : 1.4 };
};

// ---------- effets 3D ----------
export const envAt = (f) => {
  const E_ = { motes: 0.03 };
  const away = inR(f, 1313, 1649);
  E_.snow = away ? 0 : f < 1136 ? 0.12 : f < 1214 ? lerp(0.12, 0.85, ramp(f, 1136, 1200)) : f < 1880 ? 0.85 : 0.5;
  const smoke = [];
  const bkx = f < 2108 ? BUCKET[0] : lerp(BUCKET[0], -1.4, ramp(f, 2108, 2140));
  smoke.push({ at: [bkx, 0.6 + (f < 2108 ? 0 : 0.4 * ramp(f, 2108, 2140)), f < 2108 ? BUCKET[2] : lerp(BUCKET[2], 1.7, ramp(f, 2108, 2140))], f0: 0, f1: TOTAL, rate: 7, size: 0.3, rise: 0.55, col: '#f4f6fa' });
  smoke.push({ at: [GL_I[0], 1.32, GL_I[2]], f0: 100, f1: 140, rate: 7, size: 0.22, rise: 0.5, col: '#f4f6fa' });
  smoke.push({ at: [GL_I[0], 1.32, GL_I[2]], f0: 716, f1: 780, rate: 7, size: 0.22, rise: 0.5, col: '#f4f6fa' });
  smoke.push({ at: [GL_I[0], 1.32, GL_I[2]], f0: 1900, f1: TOTAL, rate: 7, size: 0.22, rise: 0.5, col: '#f4f6fa' });
  for (const i of [1, 3, 5, 9, 12]) { const p = NORA_GL(i); smoke.push({ at: [p[0], 1.3, p[2]], f0: 1908, f1: 2088, rate: 5, size: 0.16, rise: 0.45, col: '#f4f6fa' }); }
  smoke.push({ at: [3.35, 1.65, -0.1], f0: 380, f1: 1640, rate: 5, size: 0.25, rise: 0.5, col: '#f4f6fa' });
  for (const i of [0, 3, 6, 9]) { const p = GAET_GL(i); smoke.push({ at: [p[0], 1.38, p[2]], f0: Math.round(GFILL_T(i)), f1: 1760, rate: 4, size: 0.14, rise: 0.4, col: '#f4f6fa' }); }
  E_.smoke = smoke;
  return E_;
};

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.nora = { tunic: '#7a3aa8', skin: '#e8b890', hat: 'bonnet', hatCol: '#ff8a30', hatBand: '#f4e9d8', brows: '#3a2418', head: 1.04, legs: 0.95, buttons: true, cuffs: '#f4ecd8' };
  O.gaetan = { tunic: '#1f6f80', skin: '#f0c8a0', hat: 'bonnet', hatCol: '#e8d8a8', hatBand: '#d8321f', moustache: '#4a3020', brows: '#4a3020', stout: true, head: 1.05, legs: 0.9, sash: '#d8321f', buttons: true };
  for (let n = 1; n <= 3; n++) O['gaetan' + n] = { ...O.gaetan, spoons: n };
  O.cl1 = { tunic: '#e8c24a', skin: '#c88a62', hat: 'bonnet', hatCol: '#d8321f', brows: '#1c1412', head: 1.0, legs: 1.0 };
  O.cl2 = { tunic: '#4a9a5a', skin: '#f0c8a0', hair: '#6a3a1c', mop: 'mop', brows: '#4a2a1a', head: 1.0, legs: 1.0 };
  O.cl3 = { tunic: '#d8321f', skin: '#8a5a3a', hat: 'bonnet', hatCol: '#f4ecd8', brows: '#1c1412', head: 1.03, legs: 1.05, thin: true };
  O.cl4 = { tunic: '#2f7ae0', skin: '#e8b890', hair: '#1c1412', mop: 'spiky', brows: '#1c1412', head: 1.0, legs: 1.0 };
  O.cl5 = { tunic: '#ff8a30', skin: '#f0c8a0', hat: 'bonnet', hatCol: '#2f7ae0', moustache: '#6a3a1c', brows: '#4a3020', stout: true, head: 1.05, legs: 0.9 };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), tilt: q(I.tilt, 0), headTilt: q(I.headTilt, 0), ...o }; };

export const actorsAt = (f, T) => {
  const out = [], sh = shotAt(f).id;
  const hand = f % 24 < 12;
  const NO = (o, pos = NORA, ex = {}) => out.push(R_(T, 'nora', life(f, 3, { look: 0.6, ...o }), pos, nOpt(ex)));
  const spoons = f < 776 ? 0 : f < 800 ? 1 : f < 824 ? 2 : 3;   // cuillères dans le bonnet (variantes d'habit gaetan1..3)
  const GA = (o, pos = GAET, ex = {}) => out.push(R_(T, 'gaetan' + (f >= 776 && f < 1900 ? spoons : ''), life(f, 7, { look: -0.5, ...o }), pos, { s: 1.0, ...ex }));
  const clients = (center, n, o = {}) => crowd(T, f, { center, n, w: 2.4, d: 0.8, outfits: ['cl1', 'cl2', 'cl3', 'cl4', 'cl5'], exprs: ['smile', 'grin', 'laugh'], seed: 5, arms: ['hang', 'hip', 'hang', 'wave'], ...o });
  const pop = (arr, f0) => arr.map((a, i) => ({ ...a, s: a.s * Math.max(0.01, popIn(f, f0 + i * 2, 8)) }));

  // ----- Nora -----
  if (f < 75) NO({ expr: 'determined', L: 'hip', R: 'reach', look: 0.9 }, [-2.55, 0, -0.55]);
  else if (f < 137) NO({ expr: 'smile', L: 'hip', R: 'reach', look: 0.9 }, [-2.55, 0, -0.55]);
  else if (f < 200) NO({ expr: 'smile', L: 'hip', R: 'point', look: 0.5 });
  else if (f < 262) NO({ expr: 'determined', ...posesAt([[200, 'hip', 'hip'], [225, 'hip', 'point']], f), look: 0.4 });
  else if (f < 366) NO({ expr: 'smile', L: 'hip', R: 'hip', look: 0.5, headTilt: 2 });
  else if (f < 610) NO({ expr: f < 541 ? 'smile' : 'determined', L: 'hip', R: 'hip', look: 0.6 });
  else if (f < 760) NO({ expr: 'determined', L: f < 650 ? 'reach' : hand ? 'lift' : 'reach', R: 'reach', look: f < 690 ? -0.8 : 0.9 });
  else if (f < 1136) NO({ expr: 'smile', L: 'hip', R: hand ? 'reach' : 'lift', look: 0.9 });
  else if (f < 1214) NO({ expr: 'shock', L: 'hip', R: 'wave', look: 0.2 });
  else if (f < 1313) NO({ expr: 'grin', L: hand ? 'lift' : 'reach', R: hand ? 'reach' : 'lift', look: 0.3 });
  else if (f >= 1649 && f < 1908) NO({ expr: 'smile', L: 'hip', R: 'cross', look: 0.7 });
  else if (f >= 1908 && f < 2047) NO({ expr: 'proud', L: 'hip', R: 'show', holdR: 'verre', look: 0.5, headTilt: 3 });
  else if (f >= 2047) NO({ expr: f < 2100 ? 'smile' : 'grin', L: 'hip', R: f < 2100 ? 'show' : 'point', ...(f < 2100 ? { holdR: 'verre' } : {}), look: 0.7 });

  // ----- Gaétan -----
  const GN2 = [-1.5, 0, 1.4];
  if (f >= 137 && f < 404) GA({ expr: 'smug', L: 'hip', R: 'hip', look: -0.4 });
  else if (f >= 404 && f < 491) GA({ expr: 'smug', L: 'hip', R: 'show', holdR: 'mug', look: -0.5, headTilt: 3 });
  else if (f >= 491 && f < 541) GA({ expr: 'laugh', L: 'belly', R: 'point', look: -0.7, headTilt: 3 });
  else if (f >= 541 && f < 610) GA({ expr: f < 575 ? 'smug' : 'laugh', L: 'hip', R: 'point', look: -0.7, headTilt: 3 });
  else if (f >= 610 && f < 776) GA({ expr: 'sly', ...posesAt([[610, 'cross', 'cross'], [744, 'reach', 'reach']], f), look: -0.7 });
  else if (f >= 776 && f < 881) GA({ expr: 'proud', L: 'hip', R: 'up', look: -0.4, headTilt: 3 });
  else if (f >= 881 && f < 919) GA({ expr: 'laugh', L: 'belly', R: 'up', look: -0.5 });
  else if (f >= 919 && f < 1004) GA({ expr: 'smug', L: 'hip', R: 'show', holdR: 'bill', look: -0.6, headTilt: 3 });
  else if (f >= 1004 && f < 1045) GA({ expr: 'sly', L: 'cross', R: 'cross', look: -0.7 });
  else if (f >= 1045 && f < 1136) GA({ expr: 'grin', L: 'hip', R: 'show', holdR: 'megaphone', look: -0.5, headTilt: 3 });
  else if (f >= 1136 && f < 1313) GA({ expr: f < 1214 ? 'squint' : 'shock', L: 'hip', R: 'hip', look: -0.6 });
  else if (f >= 1649 && f < 1733) GA({ expr: 'smug', L: 'hip', R: 'reach', look: -0.6 });
  else if (f >= 1733 && f < 1784) GA({ expr: f < 1760 ? 'nervous' : 'shock', L: 'hip', R: 'reach', look: -0.4 });
  else if (f >= 1784 && f < 1834) GA({ expr: 'pained', L: 'head', R: 'reach', look: -0.5 });
  else if (f >= 1834 && f < 2047) GA({ expr: 'dazed', L: 'head', R: 'hip', look: -0.3 });
  else if (f >= 2047 && f < 2151) GA({ expr: f < 2088 ? 'pained' : 'nervous', L: 'shrug', R: f < 2088 ? 'show' : 'shrug', ...(f < 2088 ? { holdR: 'mug' } : {}), look: -0.7 }, GN2, { s: 1.0 });

  // ----- clients, foules -----
  if (!(f >= 1313 && f < 1649) && !(f >= 2047)) {
    if (['marche', 'chalet', 'rit', 'fee', 'neige', 'ruee', 'verse3', 'fend', 'choc', 'fument', 'verres', 'nora'].includes(sh)) { out.push(...clients([-6.0, 0, 1.2], 3, { seed: 11 })); out.push(...clients([6.0, 0, 1.4], 3, { seed: 12 })); }
  }
  if (inR(f, 881, 1136)) out.push(...clients([4.6, 0, 2.0], 5, { w: 2.6, d: 1.0, seed: 22, exprs: ['laugh', 'grin'], arms: ['up', 'point'] }), ...pop(clients([-4.4, 0, 2.0], 5, { w: 2.6, d: 1.0, seed: 21, exprs: ['laugh', 'grin', 'smile'], arms: ['up', 'point', 'wave', 'hang'] }), 886));
  if (inR(f, 1136, 1214)) out.push(...clients([-4.6, 0, 2.2], 7, { w: 3.0, d: 1.0, seed: 23, exprs: ['shock', 'smile'], arms: ['up', 'point', 'hang'] }));
  if (inR(f, 1214, 1313)) out.push(...clients([-5.0, 0, 2.0], 9, { w: 3.2, d: 1.0, seed: 24, exprs: ['grin', 'smile', 'laugh'], arms: ['up', 'wave', 'point'], cheer: 0.35 }));
  if (inR(f, 1649, 2047)) out.push(...clients([-5.4, 0, 1.0], 4, { w: 2.4, d: 0.8, seed: 31, exprs: ['smile', 'grin'], cheer: f >= 1908 ? 0.3 : 0 }));
  return out;
};
export const fxAt = () => [];
