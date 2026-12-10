// « Le bateau de Rémi » (Vie quotidienne) — 70,9 s, 30 fps, 2127 images. Cadres calés sur phrases.json (whisper).
// Héros : Rémi, CM2, maillot turquoise, bonnet de bain jaune (calme, `determined`). Moqueur : Mathis, le plus grand, maillot rouge (`smug`).
// Figurants : copains (jaune, violet), maître-nageur. Décor : la piscine municipale (world.js).
// Plant 1 : le bout de bougie glissé dans la poche (571-660, cadre POCHE) -> retour (1921-1994, MÊME cadre POCHE : il le sort puis le tend).
// Plant 2 : la bouée posée devant Rémi (990-1118) -> elle repêche Mathis (1874-1994).
import { M as E, frameOn, frameTwo, clamp, lerp, ramp, idle, blinkAt, q, calm, transition, shake, tremble, posesAt, crowd, crane, hop, rock } from '../motion.js';
import { beatMood } from '../moods.js';
import { WATER_Y } from './world.js';
export const FPS = 30, TOTAL = 2127, DECK = 0;
export const LOOP = true;
export const SHOTS = [
  ['hook', 0], ['cm2', 89], ['piscine', 152], ['trophee', 212], ['mathis', 280], ['rouge', 327], ['doigt', 389], ['moque', 448], ['clair', 497], ['sourit', 540], ['poche', 571],
  ['imite', 661], ['crayon', 746], ['plie', 787], ['affiche', 852], ['texte', 921], ['bouee', 990], ['cadeau', 1070], ['souritb', 1119],
  ['cire', 1205], ['gras', 1261], ['gouttes', 1315], ['manteau', 1354], ['sec', 1424], ['solide', 1458], ['celuide', 1514], ['peint', 1534], ['buvard', 1569],
  ['sifflet', 1629], ['plieb', 1666], ['coule', 1717], ['file', 1767], ['gagne', 1815], ['bouee2', 1874], ['sort', 1921], ['tend', 1951], ['lundi', 1995], ['entree', 2016], ['atelier', 2065],
].map(([id, a], i, arr) => ({ id, a, b: (arr[i + 1]?.[1] ?? TOTAL) - 1 }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const at = (id) => SHOTS.find((s) => s.id === id);
const inS = (f, id) => { const s = at(id); return f >= s.a && f <= s.b; };

// ---------- lumière ----------
export const BEATS = [['accroche', 0], ['decor', 89], ['moqueur', 389], ['montees', 661], ['explication', 1205], ['resultat', 1629]];
export const lightFor = (S, f) => beatMood(BEATS, f, TOTAL, { montees: ['jour', 'soir'] });

// ---------- lieux ----------
const REM = [-4.0, 0, -0.2];                 // Rémi à sa table (bout gauche)
const MAT = [-2.7, 0, 1.4];                  // Mathis devant la table de Rémi
const TB_BOAT = [1.95, 0.88, -0.2];          // le bateau rouge sur la table de Mathis
const RB_TABLE = [-2.6, 0.88, -0.2];         // le bateau de Rémi sur sa table
const CMAT = [4.4, 0, 3.0], CK1 = [6.0, 0, 3.8], CK2 = [2.8, 0, 4.2];   // la cour (plage, à droite)
const VMAT = [-10.0, 0, 3.8];                // Mathis à la porte du vestiaire
const EMAT = [9.9, 0, 3.4];                  // Mathis à l'entrée
const DEMO_R = [-5.0, 0, 0.5];               // Rémi derrière la table d'essai
const POD = [9.8, 0, -4.0];
const RACE_Z = { r: -6.2, m: -4.4 };
// trajets
const mathisCarry = (f) => f < 280 ? [7.8, 0, 1.4] : f < 340 ? [lerp(7.8, 3.2, E.easeOut(ramp(f, 280, 340))), 0, 1.4] : f < 358 ? [3.2, 0, 1.4] : f < 415 ? [lerp(3.2, MAT[0], E.smooth(ramp(f, 358, 415))), 0, lerp(1.4, MAT[2], ramp(f, 358, 415))] : MAT;
const walking = (f) => (f >= 280 && f < 340) || (f >= 358 && f < 415);
const rbX = (f) => f < 1651 ? 0 : lerp(0, 8.0, E.smooth(ramp(f, 1651, 1815)));
const mbX = (f) => f < 1651 ? 0 : f < 1692 ? lerp(0, 4.1, E.easeOut(ramp(f, 1651, 1692))) : lerp(4.1, 4.7, ramp(f, 1692, 1750));
const mathisSwim = (f) => f < 1905 ? [4.7, 0, RACE_Z.m] : [lerp(4.7, 6.5, E.smooth(ramp(f, 1905, 1965))), 0, lerp(RACE_Z.m, -4.9, E.smooth(ramp(f, 1905, 1965)))];
const BOAT_Y = WATER_Y - 0.12;
const mathisY = (f) => f < 1717 ? BOAT_Y + 0.12 : lerp(BOAT_Y + 0.12, -1.55, E.smooth(ramp(f, 1717, 1750)));

// ---------- le monde à l'image f ----------
export const worldAt = (f) => {
  const S = {};
  // bateau de Rémi : sur sa table, puis dans le bassin
  S.rb = f < 1629 ? [RB_TABLE[0], RB_TABLE[1], RB_TABLE[2], 0, 0] : [rbX(f) - 0.2, BOAT_Y, RACE_Z.r, 0, 0];
  if (f >= 1629) { const bob = Math.sin(f * 0.25) * 0.02; S.rb[1] += bob; }
  // bateau de Mathis : porté, sur la table, puis dans le bassin
  if (f < 280) S.mb = null;
  else if (f < 340) { const m = mathisCarry(f); S.mb = [m[0] + 0.1, 1.15, m[2] + 0.55, 0, 0]; }
  else if (f < 1629) { const k = E.easeOut(ramp(f, 340, 358)); const m = mathisCarry(340); S.mb = [lerp(m[0] + 0.1, TB_BOAT[0], k), lerp(1.15, TB_BOAT[1], k), lerp(m[2] + 0.55, TB_BOAT[2], k), 0, 0]; }
  else {
    const fold = ramp(f, 1688, 1714) * 1.15, sink = E.smooth(ramp(f, 1712, 1752));
    S.mb = [mbX(f) - 0.2, BOAT_Y - sink * 2.4, RACE_Z.m, 0, fold];
  }
  S.wax = f < 5 ? 0 : f < 70 ? ramp(f, 5, 70) : 1;
  S.beadsOn = f >= 1261 && f < 1424 ? ramp(f, 1261, 1290) : f >= 1424 && f < 1514 ? 1 - ramp(f, 1424, 1440) : 0;
  S.pour = f >= 1261 && f < 1330 ? 1 : f >= 1354 && f < 1385 ? 1 : 0;
  S.pour2 = f >= 1534 && f < 1625 ? 1 : 0;
  S.soak = f < 1560 ? 0 : E.smooth(ramp(f, 1560, 1628));
  S.poster1 = f < 905 ? 0 : f >= 905 && f < 990 ? ramp(f, 905, 925) : f < 1205 ? 1 : 0;
  S.poster2 = f < 2016 ? 0 : ramp(f, 2016, 2034);
  S.trophyUp = f >= 1815;
  S.trophyTable = false;
  // bouée : posée devant Rémi (990-1118), puis sur son bateau, lancée, enfin autour de Mathis
  if (f >= 990 && f < 1119) S.buoy = [-3.4, 0.16, 0.7];
  else if (f >= 1629 && f < 1884) S.buoy = [rbX(f) - 0.9, 0.95, RACE_Z.r - 0.75];
  else if (f >= 1884 && f < 1912) { const t = ramp(f, 1884, 1912), a = [rbX(1884) - 0.9, 0.95, RACE_Z.r - 0.75], b = [4.9, WATER_Y + 0.1, RACE_Z.m + 0.1]; S.buoy = [lerp(a[0], b[0], t), lerp(a[1], b[1], t) + 2.2 * 4 * t * (1 - t), lerp(a[2], b[2], t)]; }
  else if (f >= 1912 && f < 2127) { const m = mathisSwim(f); S.buoy = [m[0] - 0.1, WATER_Y + 0.12 + 0.03 * Math.sin(f * 0.2), m[2] + 0.2]; }
  return S;
};

// ---------- caméras ----------
const HOOK = { pos: [-2.6, 1.7, 2.3], look: [-3.3, 1.25, -0.2], fov: 48, dist: 2.7, roll: 3 };
const POCHE = { pos: [REM[0] + 0.3, 1.45, 1.5], look: [REM[0] - 0.05, 1.15, REM[2]], fov: 40, dist: 1.8, roll: -2 };
const CRANEC = (f) => crane([0, 0, -2], f, 152, 60, { from: { r: 6, h: 1.6, yaw: -10, lookUp: 1.4 }, to: { r: 17, h: 5, yaw: 14, lookUp: 1.5 }, fov: 50 });
const trackBoat = (f) => ({ pos: [rbX(f) - 3.0, 2.2, 0.4], look: [rbX(f) + 0.6, 0.2, RACE_Z.r], fov: 46, dist: 7 });
const CAMS = [
  { f: 0, ...HOOK },
  { f: 89, ...frameOn(REM, { headW: 0.36, yaw: 12, low: 6, s: 0.85, head: 1.1 }), move: 8 },
  { f: 152, pos: [0, 1.8, 7.5], look: [0, 2.2, -8], fov: 52, dist: 16, move: 10 },
  { f: 212, pos: [8.2, 1.5, 0.6], look: [9.8, 1.6, -4.0], fov: 46, dist: 4.5, move: 10, roll: -2 },
  { f: 280, ...frameOn([4.6, 0, 1.4], { headW: 0.34, yaw: -12, low: 18, s: 1.0 }), move: 10 },
  { f: 327, ...frameOn([3.6, 0, 1.4], { headW: 0.42, yaw: -6, low: 4, s: 1.0, frameY: 0.3 }), move: 8 },
  { f: 389, ...frameTwo(REM, MAT, { headW: 0.24, yaw: 14, low: 6 }), move: 8 },
  { f: 448, ...frameOn(MAT, { headW: 0.44, yaw: 10, low: 12, s: 1.0 }), move: 8, punch: [460] },
  { f: 497, ...frameOn(MAT, { headW: 0.6, yaw: 8, low: 4, s: 1.0, frameY: 0.42 }), move: 6, punch: [505] },
  { f: 540, ...frameOn(REM, { headW: 0.42, yaw: -10, low: 6, s: 0.85, head: 1.1 }), move: 8 },
  { f: 571, ...POCHE, move: 10 },
  { f: 661, ...frameTwo(CMAT, CK1, { headW: 0.24, yaw: -8, low: 6 }), move: 8 },
  { f: 746, ...frameOn(CMAT, { headW: 0.4, yaw: 8, low: 8, s: 1.0 }), move: 8 },
  { f: 787, pos: [4.4, 1.5, 9.8], look: [4.4, 1.6, 3.0], fov: 50, dist: 7, move: 8, roll: 3 },
  { f: 852, ...frameOn(VMAT, { headW: 0.36, yaw: 90, low: 12, s: 1.0, dutch: 4 }), move: 8, cut: true },
  { f: 921, pos: [-6.4, 2.2, 5.0], look: [-11.9, 2.2, 5.0], fov: 32, dist: 5.5, move: 8, roll: -3 },
  { f: 990, ...frameTwo(REM, MAT, { headW: 0.26, yaw: 20, low: 14 }), move: 8 },
  { f: 1070, ...frameOn(MAT, { headW: 0.5, yaw: 8, low: 10, s: 1.0 }), move: 8, punch: [1090] },
  { f: 1119, ...frameOn(REM, { headW: 0.34, yaw: -14, low: 6, s: 0.85, head: 1.1 }), move: 8 },
  // explication : la table d'essai
  { f: 1205, ...frameOn(DEMO_R, { headW: 0.34, yaw: 10, low: 4, s: 0.85, head: 1.1 }), move: 10, cut: true },
  { f: 1261, pos: [-5.6, 1.9, 3.6], look: [-5.0, 1.1, 1.6], fov: 40, dist: 2.7, move: 8 },
  { f: 1315, pos: [-5.8, 1.5, 3.0], look: [-5.8, 0.98, 1.6], fov: 30, dist: 1.8, move: 8 },
  { f: 1354, ...frameOn(DEMO_R, { headW: 0.36, yaw: 6, low: 6, s: 0.85, head: 1.1 }), move: 8 },
  { f: 1424, pos: [-5.8, 1.4, 3.0], look: [-5.8, 0.98, 1.6], fov: 30, dist: 1.8, move: 8 },
  { f: 1458, ...frameOn(DEMO_R, { headW: 0.38, yaw: -8, low: 6, s: 0.85, head: 1.1 }), move: 8 },
  { f: 1514, pos: [-4.4, 1.7, 3.2], look: [-4.3, 1.0, 1.6], fov: 34, dist: 2.2, move: 8 },
  { f: 1534, pos: [-4.4, 1.5, 3.0], look: [-4.3, 0.98, 1.6], fov: 28, dist: 1.8, move: 6 },
  { f: 1569, pos: [-4.3, 1.4, 2.7], look: [-4.3, 0.95, 1.6], fov: 26, dist: 1.5, move: 8, roll: -3 },
  // course
  { f: 1629, pos: [0.6, 2.3, 1.6], look: [1.5, 0.2, -6], fov: 52, dist: 8, move: 10, cut: true },
  { f: 1666, pos: [3.6, 2.4, 0.6], look: [3.9, 0.2, -4.6], fov: 40, dist: 5.6, move: 10, roll: 3 },
  { f: 1717, pos: [4.0, 2.2, 0.4], look: [4.7, 0.0, -4.4], fov: 38, dist: 5.2, move: 8, roll: -3 },
  { f: 1767, ...{ pos: [3.4, 2.2, 0.4], look: [5.6, 0.2, -6.2], fov: 46, dist: 7 }, move: 8 },
  { f: 1815, ...frameOn([8.0, -0.2, RACE_Z.r], { headW: 0.34, yaw: -22, low: 12, s: 0.85, head: 1.1, sit: true }), move: 8, punch: [1822] },
  { f: 1874, ...frameTwo([8.0, -0.2, RACE_Z.r], [5.0, -1.2, RACE_Z.m], { headW: 0.2, yaw: -6, low: 4 }), move: 8 },
  { f: 1921, pos: [8.0 - 0.7, 0.95, -3.7], look: [8.0 - 0.1, 0.8, RACE_Z.r], fov: 32, dist: 2.7, move: 10 },
  { f: 1951, ...frameTwo([8.0, -0.2, RACE_Z.r], [6.5, -1.6, -4.9], { headW: 0.22, yaw: -4, low: 2, frameY: 0.4 }), move: 8 },
  { f: 1995, pos: [0, 2.0, 11], look: [9, 2.0, 1], fov: 52, dist: 14, move: 10 },
  { f: 2016, ...frameOn(EMAT, { headW: 0.34, yaw: -90, low: 8, s: 1.0 }), move: 8 },
  { f: 2065, ...frameOn(EMAT, { headW: 0.46, yaw: -80, low: 10, s: 1.0, frameY: 0.42 }), move: 8, punch: [2080] },
];
const base = (f) => inS(f, 'piscine') ? (f < 212 ? CRANEC(f) : calm(CAMS, f)) : inS(f, 'file') ? { ...trackBoat(f) } : calm(CAMS, f);
const TRS = [[212, 'push', 1], [661, 'whip', 1], [152, 'push', 1], [280, 'whip', 1], [852, 'whip', 1], [1205, 'push', 1], [1629, 'whip', 1], [1995, 'whip', -1]];
export const camAt = (f) => {
  for (const [b, type, dir] of TRS) if (f >= b - 5 && f < b + 5) return transition(type, base(b - 6), base(b + 5), f, b - 5, 10, { dir });
  let c = base(f);
  if (f >= 1717 && f < 1735) c = shake(c, f, 1717, 0.07, 18);
  if (f >= 1651 && f < 1659) c = shake(c, f, 1651, 0.04, 8);
  if (f >= 497 && f < 510) c = shake(c, f, 497, 0.03, 10);
  return c;
};
export const dofAt = (f) => { const C = camAt(f); const id = shotAt(f).id;
  return { focus: C.dist ?? 5, cinf: ['piscine', 'sifflet', 'file', 'plie', 'lundi', 'trophee'].includes(id) ? 0 : ['hook', 'poche', 'gouttes', 'sec', 'buvard', 'peint', 'texte'].includes(id) ? 2 : 3 }; };

// ---------- effets 3D ----------
export const envAt = (f) => {
  const E_ = { motes: 0.03, wind: [0.1, 0] };
  const sp = [];
  if (f >= 1717 && f < 1790) sp.push({ at: [4.7, WATER_Y, RACE_Z.m], f0: 1718, n: 48, power: 1.7, col: '#cfefff' });
  if (f >= 1651 && f < 1760) sp.push({ at: [0.4, WATER_Y, -5.4], f0: 1652, n: 30, power: 0.8, col: '#cfefff' }, { at: [2.4, WATER_Y, -5.5], f0: 1690, n: 24, power: 0.7, col: '#cfefff' });
  if (f >= 1884 && f < 1960) sp.push({ at: [4.9, WATER_Y, RACE_Z.m], f0: 1910, n: 30, power: 1.1, col: '#cfefff' });
  if (f >= 1261 && f < 1424) sp.push({ at: [-5.8, 1.0, 1.6], f0: 1261, n: 50, power: 0.5, col: '#aee6ff' });
  if (f >= 1534 && f < 1629) sp.push({ at: [-4.25, 1.0, 1.6], f0: 1534, n: 50, power: 0.4, col: '#aee6ff' });
  if (sp.length) E_.spray = sp;
  if (f >= 1815 && f < 1900) E_.sparks = [{ at: [9.8, 2.2, -4.0], f0: 1815, f1: 1880, rate: 1.2, col: '#ffe070', speed: 3, size: 0.09 }];
  return E_;
};

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.remi = { tunic: '#1fb0a8', skin: '#f0c8a0', hat: 'bain', hatCol: '#f2c230', brows: '#3a2418', head: 1.1, legs: 0.85, buttons: false };
  O.mathis = { tunic: '#d8321f', skin: '#e0b088', hair: '#2a1a12', mop: 'spiky', brows: '#2a1a12', head: 1.02, legs: 1.1, belt: false, sash: '#fff4e0' };
  O.copain = { tunic: '#f2c230', skin: '#a8714a', hair: '#1c1412', mop: 'quiff', brows: '#1c1412', head: 1.05, legs: 0.9, thin: true };
  O.copine = { tunic: '#8a4ab8', skin: '#f0c8a0', hat: 'bain', hatCol: '#f07ab0', brows: '#4a2a1a', head: 1.06, legs: 0.9 };
  O.copain2 = { tunic: '#ff8a30', skin: '#e8b890', hair: '#8a4a22', mop: 'mop', brows: '#5a3418', head: 1.04, legs: 0.92, stout: true };
  O.maitre = { tunic: '#f4f4f4', skin: '#e0a878', hat: 'chauff', hatCol: '#e8362a', moustache: '#2b211c', brows: '#2b211c', sash: '#e8362a', stout: true, head: 1.04, buttons: true };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), tilt: q(I.tilt, 0), headTilt: q(I.headTilt, 0), ...o }; };
const stepAt = (f, k = 0.07) => q((f * k) % 1, 2);

export const actorsAt = (f, T) => {
  const out = [];
  const push = (who, o, pos, ex = {}, seed = 3) => out.push(R_(T, who, life(f, seed, o), pos, { s: 0.9, ground: pos[1], ...ex }));
  const RE = (o, pos = REM, ex = {}) => push('remi', { look: 0.6, ...o }, pos, { s: 0.85, ...ex }, 3);
  const MA = (o, pos = MAT, ex = {}) => push('mathis', { look: -0.6, ...o }, pos, { s: 1.0, ...ex }, 7);
  const K1 = (o, pos, ex = {}) => push('copain', { look: 0.4, ...o }, pos, { s: 0.88, ...ex }, 11);
  const K2 = (o, pos, ex = {}) => push('copine', { look: -0.4, ...o }, pos, { s: 0.86, ...ex }, 13);
  const K3 = (o, pos, ex = {}) => push('copain2', { look: 0.2, ...o }, pos, { s: 0.9, ...ex }, 17);
  const MN = (o, pos, ex = {}) => push('maitre', { look: 0, ...o }, pos, { s: 0.98, ...ex }, 19);
  const sh = shotAt(f).id;
  const rub = f % 20 < 10 ? 'reach' : 'lift';

  // 0-88 accroche : Rémi frotte la bougie sur toute la coque (le bateau remplit le cadre, les traits de cire apparaissent)
  if (sh === 'hook') RE({ expr: 'determined', L: 'hip', R: rub, holdR: 'candle', look: 0.9 });
  if (sh === 'cm2') RE({ expr: 'determined', L: 'hip', R: rub, holdR: 'candle', look: 0.9 });
  // 152-211 le décor : copains, maître-nageur, Rémi à sa table
  if (sh === 'piscine') {
    RE({ expr: 'determined', L: 'hip', R: rub, holdR: 'candle', look: 0.9 });
    K1({ expr: 'grin', L: 'wave', R: 'hip', look: -0.5 }, [-7.0, 0, 3.6]); K2({ expr: 'smile', L: 'hip', R: 'show', look: 0.5 }, [-6.0, 0, -0.9]); K3({ expr: 'laugh', L: 'up', R: 'hip', look: -0.4 }, [1.2, 0, 4.4]);
    MN({ expr: 'deadpan', L: 'hip', R: 'cross', look: -0.3 }, [6.4, 0, -1.2]);
  }
  // 212-279 le vrai trophée (la coupe dorée sur le podium) : un copain l'admire, Rémi aussi
  if (sh === 'trophee') {
    RE({ expr: 'grin', L: 'hip', R: 'point', look: 0.7, headTilt: 4 }, [8.3, 0, -1.2]);
    K3({ expr: 'shock', L: 'up', R: 'hip', look: 0.7 }, [10.6, 0, -1.4]);
  }
  // 280-326 Mathis arrive en portant son bateau rouge brillant ; 327-388 il le pose sur sa table
  if (sh === 'mathis' || sh === 'rouge') {
    const m = mathisCarry(f), carrying = f < 340;
    MA({ expr: 'smug', ...(carrying ? { L: 'carry', R: 'carry' } : posesAt([[340, 'carry', 'carry'], [358, 'hip', 'hip']], f)), look: -0.4, ...(walking(f) ? { step: stepAt(f), run: false } : {}) }, m, { dy: walking(f) ? Math.abs(Math.sin(f * 0.45)) * 0.025 : 0 });
    K2({ expr: 'shock', L: 'up', R: 'hip', look: 0.6 }, [6.6, 0, 2.8]);
  }
  // 389-447 : il montre la bougie du doigt ; 448-540 « Capitaine Bougie » ; Rémi sourit
  if (sh === 'doigt' || sh === 'moque' || sh === 'clair' || sh === 'sourit') {
    const m = mathisCarry(f);
    MA({ expr: sh === 'doigt' ? 'sly' : 'laugh', ...posesAt([[389, 'hip', 'point'], [448, 'belly', 'point'], [497, 'belly', 'belly']], f), look: -0.5, ...(walking(f) ? { step: stepAt(f) } : {}) }, m);
    RE({ expr: sh === 'sourit' ? 'smile' : 'determined', L: 'hip', R: 'hip', holdR: 'candle', look: 0.9 });
    K1({ expr: 'laugh', L: 'wave', R: 'hip', look: -0.5 }, [-6.4, 0, 1.8]);
  }
  // 571-660 PLANT : il glisse le bout de bougie dans la poche (cadre POCHE)
  if (sh === 'poche') RE({ expr: 'smile', ...posesAt([[571, 'hip', 'show'], [612, 'hip', 'hip']], f), holdR: f < 625 ? 'candle' : undefined, look: 0.9 });
  // 661-851 le lendemain : l'imitation devant les copains
  if (sh === 'imite') {
    MA({ expr: 'sly', L: 'hip', ...posesAt([[661, 'belly', 'point'], [700, 'hip', 'show']], f), look: 0.5 }, CMAT);
    K1({ expr: 'laugh', L: 'up', R: 'hip', look: -0.6 }, CK1); K2({ expr: 'laugh', L: 'hip', R: 'wave', look: 0.4 }, CK2);
  }
  if (sh === 'crayon') MA({ expr: 'grin', L: 'show', holdL: 'case', R: f % 16 < 8 ? 'reach' : 'lift', holdR: 'stick', look: 0.5 }, CMAT);
  if (sh === 'plie') {
    MA({ expr: 'laugh', L: 'belly', R: 'point', look: 0.3 }, CMAT, { dy: Math.abs(Math.sin(f * 0.4)) * 0.03 });
    out.push(...crowd(T, f, { center: [4.4, 0, 3.0], n: 8, w: 9, d: 1.4, outfits: ['copain', 'copine', 'copain2'], exprs: ['laugh', 'laugh', 'grin'], seed: 3, cheer: 0.5, arms: ['belly', 'up', 'point', 'belly'] }).filter((a) => Math.abs(a.x - 4.4) > 1.3));
  }
  // 852-989 le soir : l'affiche sur la porte du vestiaire
  if (sh === 'affiche') MA({ expr: 'smug', L: 'reach', R: f < 905 ? 'reach' : 'hip', holdR: f < 905 ? 'paper' : undefined, look: -0.9, headTilt: 3 }, VMAT, f >= 905 && f < 925 ? hop(f, 905, 0.08, 6) : {});
  if (sh === 'texte') { MA({ expr: 'laugh', L: 'hip', R: 'point', look: -0.8 }, [VMAT[0], 0, 3.2], { dy: Math.abs(Math.sin(f * 0.35)) * 0.025 }); }
  // 990-1118 vendredi : la bouée posée devant Rémi (plant 2) et le « c'est cadeau »
  if (sh === 'bouee' || sh === 'cadeau' || sh === 'souritb') {
    MA({ expr: sh === 'cadeau' ? 'smug' : 'sly', ...posesAt([[990, 'carry', 'carry'], [1010, 'show', 'point'], [1070, 'hip', 'show']], f), look: -0.8 }, MAT);
    RE({ expr: sh === 'souritb' ? 'smile' : 'determined', L: 'hip', R: sh === 'souritb' ? rub : 'hip', holdR: 'candle', look: 0.9 });
  }
  // 1205-1628 l'explication : la table d'essai
  if (['cire', 'gras', 'gouttes', 'manteau', 'sec', 'solide', 'celuide', 'peint', 'buvard'].includes(sh)) {
    const ex = sh === 'buvard' ? 'squint' : sh === 'solide' ? 'grin' : 'determined';
    const poses = f < 1261 ? { L: 'hip', R: 'show', holdR: 'candle' } : f < 1424 ? { L: 'hip', R: 'show', holdR: 'arrosoir' } : f < 1514 ? { L: 'point', R: 'hip' } : f < 1534 ? { L: 'hip', R: 'point' } : { L: 'hip', R: 'show', holdR: 'arrosoir' };
    RE({ expr: ex, ...poses, look: 0.2 }, DEMO_R);
  }
  // 1629-1766 la course : Mathis (devant) puis Rémi (derrière) dans leurs bateaux
  if (f >= 1629 && f < 1874) {
    const paddle = f % 14 < 7 ? 'reach' : 'push';
    const rx = rbX(f) - 0.2, mx = mbX(f) - 0.2;
    RE({ expr: f < 1815 ? 'determined' : 'laugh', ...(f >= 1815 ? { L: 'up', R: 'up' } : { L: 'cross', R: 'cross' }), look: 0.9 }, [rx + 0.25, BOAT_Y - 0.5 + Math.sin(f * 0.25) * 0.02, RACE_Z.r], { s: 0.85, ground: BOAT_Y - 0.5 });
    const sunk = f >= 1717;
    MA({ expr: f < 1688 ? 'smug' : f < 1717 ? 'nervous' : 'shock', ...(f < 1688 ? { L: paddle, R: 'push' } : { L: 'head', R: 'head' }), look: 0.8 },
      [mx + 0.25, mathisY(f), RACE_Z.m], { sit: !sunk, seat: false, ...(f >= 1692 ? tremble(f, 0.015, 3) : {}), ground: mathisY(f) });
    if (f < 1815) { out.push(...crowd(T, f, { center: [-6.5, 0, -0.8], n: 5, w: 5, d: 0.6, outfits: ['copain', 'copine', 'copain2'], exprs: ['grin', 'shock', 'laugh'], seed: 5, cheer: f > 1700 ? 0.6 : 0.2, arms: ['up', 'wave', 'hip'] })); }
    if (f < 1690) MN({ expr: 'grin', L: 'hip', R: 'up', look: -0.3 }, [-7.5, 0, 0.6]);
  }
  // 1874-1994 : la bouée, puis le bout de bougie (plant 1 : même cadre POCHE que la phrase 5, mais à la hauteur de Rémi assis)
  if (f >= 1874 && f < 1995) {
    const m = mathisSwim(f);
    RE({ expr: f < 1951 ? 'determined' : 'smile', ...posesAt([[1874, 'up', 'lift'], [1900, 'hip', 'hip'], [1921, 'hip', 'show'], [1951, 'hip', 'show']], f), holdR: f >= 1921 ? 'candle' : undefined, look: -0.9 }, [8.0, BOAT_Y - 0.5, RACE_Z.r], { s: 0.85, ground: BOAT_Y - 0.5 });
    MA({ expr: f < 1900 ? 'shock' : f < 1951 ? 'dazed' : 'shock', L: f < 1912 ? 'head' : 'hip', R: f < 1912 ? 'head' : 'hip', look: 0.9 }, [m[0], mathisY(f), m[2]], { ground: mathisY(f), ...tremble(f, 0.008, 4) });
  }
  // 1995-2126 lundi : l'affiche « Atelier cire, avec Mathis » à l'entrée ; Mathis tient le bout de bougie
  if (sh === 'lundi') { K1({ expr: 'smile', L: 'hip', R: 'wave', look: 0.5 }, [6.0, 0, 5.4]); K2({ expr: 'grin', L: 'hip', R: 'hip', look: 0.4 }, [8.4, 0, 6.2]); MA({ expr: 'deadpan', L: 'hip', R: 'show', holdR: 'candle', look: 0.7 }, [10.0, 0, 3.6]); }
  if (sh === 'entree' || sh === 'atelier') MA({ expr: sh === 'atelier' && f > 2090 ? 'smile' : 'deadpan', L: 'hip', R: 'show', holdR: 'candle', look: 0.9, headTilt: 2 }, EMAT);
  return out;
};
export const fxAt = (f, T) => [];
