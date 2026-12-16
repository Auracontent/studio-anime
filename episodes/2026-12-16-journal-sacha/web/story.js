// « Le cadeau en papier journal » (Vie quotidienne) — 69,8 s, 30 fps, 2095 images. Cadres calés sur phrases.json (whisper).
// Héros : Sacha (14 ans, pull moutarde, cheveux en épi). Moqueur : Basile (cousin, veste turquoise, banane). Mamie : robe violette, lunettes, chignon blanc.
// Plant : le petit carré découpé dans le journal (phrase 3, ~9-12 s, cadre CAMK au grenier) -> retour : le même carré dans le cadre (~2000, cadre CAMK2 équivalent).
import { M as E, frameOn, frameTwo, lerp, ramp, clamp, idle, blinkAt, q, calm, transition, shake, posesAt, popIn, crane } from '../motion.js';
import { beatMood } from '../moods.js';
import { PAQ, ATT, ATABLE, STAGE } from './world.js';
export const FPS = 30, TOTAL = 2095, DECK = 0;
export const LOOP = true;
export const SHOTS = [
  ['hook', 0], ['sacha', 103], ['famille', 172], ['grenier', 253], ['carre', 279], ['poche', 351], ['arrive', 392], ['dore', 454], ['pointe', 512], ['replique', 558],
  ['ficelle', 675], ['calme', 733], ['photo', 793], ['recyclage', 851], ['chaise', 920], ['premier', 1002], ['collier', 1042],
  ['mamie', 1118], ['table1', 1166], ['table2', 1215], ['manteau', 1256], ['ticket', 1290], ['souvenir', 1327],
  ['ouvre', 1376], ['poli', 1419], ['pose', 1452], ['defait', 1496], ['lisse', 1559], ['une', 1604], ['elle', 1723], ['rit', 1760], ['sacha2', 1800],
  ['ecrin', 1832], ['basile', 1875], ['boite', 1917], ['cadre', 1942], ['carre2', 1971], ['mot', 2020], ['fin', 2070],
].map(([id, a], i, arr) => ({ id, a, b: (arr[i + 1]?.[1] ?? TOTAL) - 1 }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const inR = (f, a, b) => f >= a && f < b;
const lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));

// ---------- lumière ----------
export const BEATS = [['accroche', 0], ['decor', 103], ['moqueur', 512], ['montees', 793], ['explication', 1118], ['resultat', 1376]];
export const lightFor = (S, f) => beatMood(BEATS, f, TOTAL, { accroche: 'jour', decor: 'jour', moqueur: 'jour', montees: ['jour', 'soir'], resultat: 'dore' });

// ---------- positions ----------
const SAC = [-0.7, 0, 0.3], BAS = [0.7, 0, 0.3], MAM = [0, 0, -2.3], TAN = [-2.0, 0, 0.2], ONC = [2.1, 0, 0.25];
const ASAC = [ATT[0], 0, -2.3];
const MS = 0.92;                       // échelle de Mamie
const DOR_T = [0.95, 0.85, -1.4], ECR_T = [0.45, 0.85, -1.75];
const HAND_KNOT = (f, j = 1) => [PAQ[0] + 0.02 * Math.sin(f * 0.5) * j, PAQ[1] + 0.27 + 0.02 * Math.sin(f * 0.9) * j, PAQ[2] + 0.02 * Math.cos(f * 0.5) * j];
const basPos = (f) => {   // Basile : à côté de Sacha ; vers la chaise (940-985) ; au centre pour l'annonce (1002+)
  if (f < 940) return BAS;
  if (f < 985) return lerp3(BAS, [0.2, 0, 0.15], E.smooth(ramp(f, 940, 985)));
  if (f < 1002) return [0.2, 0, 0.15];
  if (f < 1030) return lerp3([0.2, 0, 0.15], [0.3, 0, 0.7], E.smooth(ramp(f, 1002, 1030)));
  if (f < 1118) return [0.3, 0, 0.7];
  return lerp3([0.3, 0, 0.7], BAS, E.smooth(ramp(f, 1118, 1150)));
};

// ---------- états du monde ----------
export const worldAt = (f) => {
  const S = {};
  // le paquet de Sacha : tourne à l'accroche, ficelle serrée à 675-733, défait à 1496, papier ôté à 1559
  S.paq = f < 103 ? lerp(-0.55, 0.45, E.smooth(ramp(f, 0, 103))) : 0.3;
  S.paqStr = f < 103 ? lerp(0.15, 0.6, ramp(f, 10, 90)) : f < 675 ? 0.6 : f < 733 ? lerp(0.6, 1, ramp(f, 675, 725)) : f < 1496 ? 1 : lerp(1, 0.1, ramp(f, 1496, 1555));
  S.unwrap = f >= 1559; S.sheet = f >= 1559;
  S.lid = f < 1917 ? 0 : ramp(f, 1917, 1940); S.cadre = f < 1942 ? 0 : ramp(f, 1942, 1972);
  // mains : Sacha (hook, ficelle), Mamie (ficelle, lisser)
  S.h1 = (inR(f, 8, 100) || inR(f, 675, 733)) ? HAND_KNOT(f) : null;
  S.h2 = inR(f, 1496, 1559) ? HAND_KNOT(f, 0.6) : inR(f, 1559, 1604) ? [PAQ[0] + 0.5 + 0.22 * Math.sin((f - 1559) * 0.24), PAQ[1] + 0.07, PAQ[2] + 0.35 + 0.1 * Math.cos((f - 1559) * 0.3)] : null;
  // le doré
  S.dorVis = f >= 392;
  S.dorAt = f < 558 ? [BAS[0] + 0.1 + 0.02 * Math.sin(f * 0.15), 0.87, BAS[2] + 0.55] : DOR_T;
  S.dorLid = f < 1376 ? 0 : ramp(f, 1376, 1410);
  S.ecrinVis = f >= 1380;
  S.ecrin = f < 1452 ? [DOR_T[0], DOR_T[1] + 0.2 * ramp(f, 1380, 1410), DOR_T[2]] : lerp3([DOR_T[0], DOR_T[1] + 0.2, DOR_T[2]], ECR_T, E.smooth(ramp(f, 1452, 1490)));
  // chaise
  if (f >= 920 && f < 1002) { S.chair = lerp3([2.8, 0, 0.1], [0.2, 0, 0.1], E.smooth(ramp(f, 920, 945))); S.chairYaw = Math.PI; }
  // grenier : on découpe le carré
  S.sheetA = inR(f, 253, 392); S.cut = ramp(f, 288, 332); S.scis = inR(f, 286, 334); S.carreOff = f >= 332;
  S.carreVis = inR(f, 279, 351);
  const base = [ATABLE[0] + 0.04, ATABLE[1] + 0.012, ATABLE[2] - 0.02];
  if (f < 332) S.carre = base;
  else { const t = E.smooth(ramp(f, 332, 350)); S.carre = lerp3(base, [ATABLE[0] + 0.1, ATABLE[1] + 0.3, ATABLE[2] + 0.1], t); S.carreRx = -0.6 * t; S.carreRz = 0.3 * t; if (f < 351) S.h1 = [S.carre[0] - 0.04, S.carre[1] - 0.03, S.carre[2] + 0.04]; }
  if (S.scis) S.h1 = [ATABLE[0] + 0.04, ATABLE[1] + 0.1, ATABLE[2] + 0.1];
  // explication : le ticket sort du manteau, souvenirs qui jaillissent
  S.tk = inR(f, 1270, 1376) ? ramp(f, 1275, 1325) : 0;
  S.burst = inR(f, 1327, 1376) ? ramp(f, 1327, 1372) : 0;
  return S;
};

// ---------- caméras ----------
const CAM_H = { pos: [-0.3, 1.38, -0.05], look: [-0.4, 0.98, -1.2], fov: 40, dist: 1.22 };                // accroche (reprise à la fin)
const CAMK = { pos: [ATT[0] + 0.05, 1.5, 0.2], look: [ATT[0] + 0.04, 0.87, -1.32], fov: 40, dist: 1.6 };    // le carré découpé (plant et retour : même cadre)
const CAMK2 = { pos: [-0.3, 1.58, 0.28], look: [-0.4, 1.12, -1.42], fov: 40, dist: 1.6 };                  // le carré dans le cadre (retour)
const CAMS = [
  { ...CAM_H, f: 0 },
  { f: 103, ...frameOn(SAC, { headW: 0.36, yaw: 10, low: 6, frameY: 0.42 }), move: 8 },
  { f: 172, pos: [0.4, 4.5, 11.0], look: [0, 1.2, -1.5], fov: 48, dist: 11, move: 12 },
  { f: 253, pos: [ATT[0] + 0.6, 1.7, 3.4], look: [ATT[0], 1.2, -1.5], fov: 46, dist: 4.6, move: 1 },
  { f: 279, ...CAMK, move: 9 },
  { f: 351, ...frameOn(ASAC, { headW: 0.36, yaw: 8, low: 6, frameY: 0.42 }), move: 6 },
  { f: 392, ...frameOn(BAS, { headW: 0.26, yaw: -10, low: 10, frameY: 0.42 }), move: 1 },
  { f: 454, pos: [0.55, 1.42, 1.95], look: [0.75, 1.25, 0.85], fov: 40, dist: 1.2, move: 8, punch: [470] },
  { f: 512, ...frameTwo(SAC, BAS, { headW: 0.24, yaw: 5, low: 6 }), move: 8, punch: [538] },
  { f: 558, ...frameOn(BAS, { headW: 0.6, yaw: -6, low: 6, frameY: 0.42 }), move: 6, punch: [575, 640] },
  { ...CAM_H, f: 675, move: 8 },
  { f: 733, ...frameOn(SAC, { headW: 0.4, yaw: 10, low: 8, frameY: 0.44 }), move: 8 },
  { f: 793, ...frameOn(BAS, { headW: 0.36, yaw: -12, low: 6, frameY: 0.42 }), move: 8, punch: [820] },
  { f: 851, ...frameTwo(BAS, ONC, { headW: 0.24, yaw: 4, low: 6 }), move: 8, punch: [880] },
  { f: 920, pos: [0.4, 1.8, 4.8], look: [0.3, 1.0, -0.3], fov: 44, dist: 5.0, move: 10 },
  { f: 1002, ...frameOn([0.3, 0, 0.7], { headW: 0.36, yaw: -8, low: 12, frameY: 0.44 }), move: 8 },
  { f: 1042, ...frameOn([0.3, 0, 0.7], { headW: 0.46, yaw: -6, low: 14, frameY: 0.42 }), move: 8, punch: [1060, 1085] },
  { f: 1118, ...frameOn(MAM, { headW: 0.4, yaw: 4, s: MS, frameY: 0.44 }), move: 8 },
  { f: 1166, pos: [0.95, 1.45, -0.2], look: [0.95, 1.15, -1.4], fov: 40, dist: 1.3, move: 8 },
  { f: 1215, ...CAM_H, move: 12 },
  { f: 1256, pos: [STAGE[0] + 0.2, 1.7, 1.0], look: [STAGE[0], 1.55, -2.1], fov: 42, dist: 3.1, move: 1 },
  { f: 1290, pos: [STAGE[0] - 0.1, 1.65, -0.5], look: [STAGE[0] - 0.15, 1.6, -2.0], fov: 40, dist: 1.5, move: 9 },
  { f: 1327, pos: [STAGE[0] + 0.3, 1.9, 1.4], look: [STAGE[0] + 0.2, 1.9, -1.8], fov: 44, dist: 3.2, move: 10, punch: [1334] },
  { f: 1376, pos: [0.6, 1.9, 1.3], look: [0.5, 1.35, -1.9], fov: 44, dist: 3.3, move: 1 },
  { f: 1419, ...frameOn(MAM, { headW: 0.42, yaw: 6, s: MS, frameY: 0.44 }), move: 8 },
  { f: 1452, pos: [0.4, 1.8, 1.4], look: [0.4, 1.3, -1.9], fov: 44, dist: 3.3, move: 8 },
  { f: 1496, ...CAM_H, move: 10 },
  { f: 1559, pos: [0.1, 1.85, 0.2], look: [0.1, 0.86, -0.8], fov: 42, dist: 1.2, move: 10 },
  { f: 1604, pos: [0.12, 1.4, -0.1], look: [0.1, 0.86, -0.85], fov: 40, dist: 0.9, move: 10, punch: [1639, 1696] },
  { f: 1723, ...frameOn(MAM, { headW: 0.5, yaw: -4, s: MS, frameY: 0.44 }), move: 6, punch: [1726] },
  { f: 1760, ...frameOn(MAM, { headW: 0.58, yaw: 6, s: MS, frameY: 0.44, low: 4 }), move: 6, punch: [1790] },
  { f: 1800, ...frameOn(SAC, { headW: 0.42, yaw: 10, low: 6, frameY: 0.44 }), move: 8 },
  { f: 1832, pos: [0.4, 1.25, -0.7], look: [0.45, 0.92, -1.75], fov: 40, dist: 1.1, move: 8 },
  { f: 1875, ...frameOn(BAS, { headW: 0.58, yaw: -4, low: 4, frameY: 0.44, dutch: 4 }), move: 6, punch: [1884] },
  { f: 1917, pos: [-0.35, 1.5, 0.0], look: [-0.4, 1.0, -1.45], fov: 40, dist: 1.5, move: 8 },
  { f: 1942, ...CAMK2, move: 8 },
  { f: 1971, ...CAMK2, move: 6 },
  { f: 2020, pos: [-0.35, 1.38, -0.15], look: [-0.4, 1.14, -1.42], fov: 40, dist: 1.2, move: 10 },
  { f: 2070, pos: [-0.38, 1.3, -0.5], look: [-0.4, 1.17, -1.42], fov: 40, dist: 0.85, move: 10, punch: [2072] },
];
const TRS = [[172, 'push', 1], [253, 'whip', 1], [392, 'whip', -1], [1256, 'push', 1], [1376, 'push', -1]];
const base = (f) => calm(CAMS, f);
const CR = (f) => crane([0, 1.0, -1.2], f, 172, 70, { from: { r: 11.5, h: 4.4, yaw: 10, lookUp: 1.0 }, to: { r: 4.6, h: 1.6, yaw: -4, lookUp: 1.0 }, fov: 46 });
const pre = (f) => (f >= 172 && f < 253 ? CR(f) : base(f));
export const camAt = (f) => {
  for (const [b, type, dir] of TRS) if (f >= b - 5 && f < b + 5) return transition(type, pre(b - 6), pre(b + 5), f, b - 5, 10, { dir });
  if (f >= 172 && f < 253) return CR(f);
  let c = base(f);
  if (f >= 558 && f < 570) c = shake(c, f, 558, 0.02, 8);
  if (f >= 1875 && f < 1889) c = shake(c, f, 1875, 0.03, 10);
  return c;
};
export const dofAt = (f) => {
  const C = camAt(f), id = shotAt(f).id;
  const wide = ['famille', 'grenier', 'chaise', 'manteau', 'souvenir', 'ouvre', 'pose'].includes(id);
  return { focus: C.dist ?? 5, cinf: wide ? 1 : 3, near: 1.4 };
};

// ---------- effets 3D ----------
export const envAt = (f) => {
  const E_ = { motes: f < 392 ? 0.06 : 0.03 };
  const sp = [];
  if (inR(f, 1042, 1118)) sp.push({ at: [0.55, 2.0, 0.9], f0: 1046, f1: 1118, rate: 22, col: '#ffd860', speed: 2.6, size: 0.05 });
  if (inR(f, 1215, 1256)) sp.push({ at: [-0.4, 1.1, -1.2], f0: 1218, f1: 1256, rate: 20, col: '#ffe8a0', speed: 2.2, size: 0.04 });
  if (inR(f, 1327, 1376)) sp.push({ at: [STAGE[0] + 0.2, 1.8, -1.8], f0: 1327, f1: 1376, rate: 40, col: '#fff0b0', speed: 3.4, size: 0.05 });
  if (inR(f, 1696, 1832)) sp.push({ at: [0.0, 2.2, -2.0], f0: 1700, f1: 1832, rate: 14, col: '#ffe8a0', speed: 2.4, size: 0.05 });
  if (inR(f, 1990, 2095)) sp.push({ at: [-0.4, 1.4, -1.4], f0: 1995, f1: 2095, rate: 12, col: '#ffe8a0', speed: 1.8, size: 0.035 });
  if (sp.length) E_.sparks = sp;
  return E_;
};

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.sacha = { tunic: '#e0a31c', skin: '#f0c8a0', hair: '#3a2418', mop: 'spiky', brows: '#3a2418', head: 1.04, legs: 1.0, cuffs: '#fff4e0', belt: '#6a4a2a', buttons: true };
  O.basile = { tunic: '#1f9aa0', skin: '#c98b62', hair: '#1c1412', mop: 'quiff', brows: '#1c1412', lapels: '#f4f1e6', buttons: true, belt: '#d8321f', head: 1.0, legs: 1.1, thin: true };
  O.mamie = { tunic: '#7a3aa8', skin: '#f0d0b0', dress: '#7a3aa8', hair: '#f2f0ee', mop: 'chignon', glasses: true, brows: '#b8b4b0', head: 1.06, legs: 0.9, cuffs: '#fff4e0', buttons: true };
  O.tante = { tunic: '#e8483a', skin: '#e8b890', dress: '#e8483a', hair: '#6a3a1c', mop: 'mop', brows: '#4a2a1a', head: 1.02, legs: 0.95, stout: true };
  O.oncle = { tunic: '#2f6fd0', skin: '#e8b890', hair: '#2a2420', mop: 'mop', moustache: '#3a2a22', brows: '#2a2420', stout: true, head: 1.03, legs: 0.92, belt: '#f2c230', buttons: true };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), tilt: q(I.tilt, 0), headTilt: q(I.headTilt, 0), ...o }; };

export const actorsAt = (f, T) => {
  const out = [];
  const hand = f % 24 < 12;
  const SA = (o, pos = SAC, ex = {}) => out.push(R_(T, 'sacha', life(f, 3, { look: 0.7, ...o }), pos, ex));
  const BA = (o, pos = basPos(f), ex = {}) => out.push(R_(T, 'basile', life(f, 7, { look: -0.7, ...o }), pos, ex));
  const MA = (o, ex = {}) => out.push(R_(T, 'mamie', life(f, 5, { look: 0.3, ...o }), MAM, { s: MS, ...ex }));

  // ----- Sacha -----
  if (f < 103) SA({ expr: 'determined', L: 'reach', R: 'reach', look: 0.1 }, MAM);
  else if (f < 253) SA({ expr: 'smile', L: 'hip', R: f < 172 ? 'wave' : 'hip', look: f < 172 ? 0.2 : 0.6 });
  else if (f < 351) SA({ expr: 'determined', L: 'reach', R: 'reach', look: 0.1 }, ASAC);
  else if (f < 392) SA({ expr: 'smile', L: 'hip', ...posesAt([[351, 'show', 'show'], [366, 'hip', 'hip']], f), ...(f < 366 ? { holdR: 'paper' } : {}), look: 0.3, headTilt: 2 }, ASAC);
  else if (f < 512) SA({ expr: 'smile', L: 'hip', R: 'hip', look: 0.8 });
  else if (f < 733) SA({ expr: 'determined', L: 'cross', R: 'cross', look: 0.8 });
  else if (f < 793) SA({ expr: 'smile', L: 'hip', R: 'hip', look: 0.2, headTilt: 2 });
  else if (f < 1118) SA({ expr: f < 1002 ? 'determined' : 'nervous', L: 'hip', R: 'hip', look: 0.8 });
  else if (f < 1376) SA({ expr: 'nervous', L: 'hip', R: 'hip', look: 0.7 });
  else if (f < 1723) SA({ expr: 'nervous', L: 'cross', R: 'cross', look: 0.7 });
  else if (f < 1800) SA({ expr: 'smile', L: 'hip', R: 'hip', look: 0.7 });
  else SA({ expr: f < 1917 ? 'proud' : 'smile', L: 'hip', R: 'cheek', look: 0.7, headTilt: 3 });

  // ----- Basile -----
  if (f >= 392 && f < 512) BA({ expr: 'smug', L: 'carry', R: 'carry', look: -0.4, headTilt: 3 });
  else if (f >= 512 && f < 558) BA({ expr: 'smug', L: 'hip', R: 'point', look: -0.9 });
  else if (f >= 558 && f < 647) BA({ expr: f < 596 ? 'smug' : 'laugh', L: 'hip', R: 'point', look: -0.9, headTilt: 3 });
  else if (f >= 647 && f < 675) BA({ expr: 'laugh', L: 'belly', R: 'point', look: -0.8, headTilt: 3 });
  else if (f >= 675 && f < 733) BA({ expr: 'smug', L: 'cross', R: 'cross', look: -0.8 });
  else if (f >= 733 && f < 793) BA({ expr: 'sly', L: 'cross', R: 'cross', look: -0.7 });
  else if (f >= 793 && f < 851) BA({ expr: 'grin', L: 'hip', R: 'show', holdR: 'phone', look: -0.6, headTilt: 3 });
  else if (f >= 851 && f < 920) BA({ expr: 'laugh', L: 'hip', R: 'show', holdR: 'phone', look: 0.7, headTilt: 3 });
  else if (f >= 920 && f < 1002) BA({ expr: 'smug', L: 'cross', R: 'cross', look: -0.4, ...(f >= 985 ? { sit: true, seat: false } : {}) });
  else if (f >= 1002 && f < 1042) BA({ expr: 'proud', L: 'hip', R: 'up', look: -0.4, headTilt: 3 });
  else if (f >= 1042 && f < 1118) BA({ expr: 'grin', L: 'up', R: 'up', look: -0.3, headTilt: 3 });
  else if (f >= 1118 && f < 1376) BA({ expr: 'smug', L: 'hip', R: 'hip', look: -0.6 });
  else if (f >= 1376 && f < 1452) BA({ expr: 'proud', L: 'hip', R: 'hip', look: -0.6, headTilt: 3 });
  else if (f >= 1452 && f < 1559) BA({ expr: 'smug', L: 'hip', R: 'hip', look: -0.6 });
  else if (f >= 1559 && f < 1723) BA({ expr: 'squint', L: 'cross', R: 'cross', look: -0.6 });
  else if (f >= 1723 && f < 1832) BA({ expr: 'nervous', L: 'cross', R: 'cross', look: -0.6 });
  else if (f >= 1832 && f < 1875) BA({ expr: 'pained', L: 'hip', R: 'hip', look: -0.8 });
  else if (f >= 1875) BA({ expr: 'dazed', L: 'head', R: 'hip', look: -0.3 });

  // ----- Mamie (à partir de la vue large du salon) -----
  if (f >= 172 && f < 253) MA({ expr: 'proud', L: 'hip', R: 'belly', look: 0.2 });
  else if (f >= 392 && f < 1118) MA({ expr: 'smile', L: 'hip', R: 'belly', look: 0.3 });
  else if (f >= 1118 && f < 1166) MA({ expr: 'smile', L: 'chin', R: 'hip', look: 0.4, headTilt: 3 });
  else if (f >= 1166 && f < 1376) MA({ expr: 'smile', L: 'belly', R: 'belly', look: 0.3 });
  else if (f >= 1376 && f < 1419) MA({ expr: 'smile', L: 'lift', R: 'lift', look: 0.3 });
  else if (f >= 1419 && f < 1496) MA({ expr: 'smile', L: 'hip', R: 'reach', look: 0.5 });
  else if (f >= 1496 && f < 1604) MA({ expr: 'squint', L: 'reach', R: 'reach', look: 0.4 });
  else if (f >= 1604 && f < 1723) MA({ expr: f < 1696 ? 'squint' : 'shock', L: 'reach', R: 'reach', look: 0.4 });
  else if (f >= 1723 && f < 1760) MA({ expr: 'shock', L: 'cheek', R: 'cheek', look: 0.4 });
  else if (f >= 1760 && f < 1832) MA({ expr: 'laugh', L: 'belly', R: 'up', look: 0.5, headTilt: 3 });
  else if (f >= 1832 && f < 1917) MA({ expr: 'proud', L: 'hip', R: 'belly', look: 0.5 });
  else if (f >= 1917) MA({ expr: 'smile', L: 'reach', R: 'reach', look: 0.4 });

  // ----- la famille -----
  const fam = (f >= 172 && f < 253) || (f >= 392 && f < 1832);
  if (fam) {
    const ex = f >= 851 && f < 1042 ? 'laugh' : f >= 1604 && f < 1723 ? 'shock' : f >= 1760 ? 'smile' : f >= 512 && f < 851 ? 'grin' : 'smile';
    out.push(R_(T, 'tante', life(f, 11, { expr: ex, L: f >= 851 && f < 1042 ? 'belly' : 'hip', R: f >= 1042 && f < 1118 ? 'wave' : 'hip', look: 0.5 }), TAN, { s: 0.98 }));
    out.push(R_(T, 'oncle', life(f, 13, { expr: ex, L: 'hip', R: f >= 851 && f < 1042 ? 'point' : 'hip', look: -0.4 }), ONC, { s: 1.0 }));
  }
  return out;
};
export const fxAt = () => [];
