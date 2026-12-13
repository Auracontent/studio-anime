// « Le facteur qui n'a pas sonné » (Vie quotidienne) — 81,3 s, 30 fps, 2439 images. Cadres calés sur phrases.json (whisper).
// Héros : Samir (facteur, veste jaune moutarde, casquette et sacoche bleues). Moqueur : Gaston (peignoir rouge). Secondaire : Odette (châle violet, canne). Figurants : 9 voisins.
// Plant : le petit tabouret pliant contre le mur (cadre KT, 418) -> retour : Samir le déplie pour Gaston, même cadre (2345).
import { M as E, fgCard, frameOn, frameTwo, lerp, ramp, clamp, idle, blinkAt, q, calm, crane, transition, shake, posesAt, crowd, popIn, fallOver, tremble } from '../motion.js';
import { beatMood } from '../moods.js';
import { DOOR1, DOOR2, SEC, SEC_WALL, SCB } from './world.js';
export const FPS = 30, TOTAL = 2439, DECK = 0;
export const LOOP = true;
export const SHOTS = [
  ['hook', 0], ['bell', 70], ['tour', 145], ['etage', 234], ['clock', 303], ['wait', 363], ['tabou', 418], ['nassoit', 489], ['gaston', 539], ['rep', 620], ['sourit', 697], ['montre', 747], ['bouge', 787],
  ['prev', 828], ['foule', 906], ['phone', 1020], ['chef', 1082], ['chaise', 1140], ['cine', 1222], ['bret', 1266],
  ['derr', 1360], ['odette', 1383], ['canne', 1440], ['sonn', 1552], ['chute', 1620], ['att2', 1671], ['bois', 1762], ['ana', 1791],
  ['porte', 1898], ['toc', 1952], ['ouvre', 1983], ['lettre', 2006], ['esc', 2104], ['range', 2167], ['sem', 2219], ['platre', 2253], ['dix', 2282], ['deplie', 2345], ['assoit', 2401],
].map(([id, a], i, arr) => ({ id, a, b: (arr[i + 1]?.[1] ?? TOTAL) - 1 }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const inR = (f, a, b) => f >= a && f < b;
// trajet par points clés [[f, x, z], ...] (interpolation douce)
const path = (keys, f) => { if (f <= keys[0][0]) return [keys[0][1], keys[0][2]]; for (let i = 1; i < keys.length; i++) if (f <= keys[i][0]) { const [f0, x0, z0] = keys[i - 1], [f1, x1, z1] = keys[i], t = E.smooth(ramp(f, f0, f1)); return [lerp(x0, x1, t), lerp(z0, z1, t)]; } const k = keys[keys.length - 1]; return [k[1], k[2]]; };

// ---------- lumière ----------
export const BEATS = [['accroche', 0], ['decor', 145], ['moqueur', 539], ['montees', 828], ['explication', 1360], ['resultat', 1898]];
export const lightFor = (S, f) => beatMood(BEATS, f, TOTAL, { accroche: 'matin', decor: 'matin', moqueur: 'jour', montees: ['jour', 'lampe'], resultat: ['jour', 'dore'] });

// ---------- positions ----------
const SAM = [-0.9, 0, -0.9], SAM2 = [1.1, 0, -1.0], SAMS = [SEC[0] + 3.2, 0, -0.2], SAMB = [SCB[0] - 0.85, 0, 0.1];
const GP = [0.5, -0.45];
const GCH = [1.6, -0.2];
const gastonXZ = (f) => path([[539, 2.9, -3.4], [575, 2.9, -2.0], [620, GP[0], GP[1]], [1000, GP[0], GP[1]], [1019, 3.9, -1.4], [1100, 3.9, -1.4], [1132, 1.6, -0.2], [2200, 1.6, -0.2], [2218, 2.9, -2.0],
  [2253, 2.9, -4.4], [2315, 2.9, -2.2], [2385, 2.9, -2.0], [2400, 2.0, -1.2]], f);
const ODX = (f) => path([[1383, 40.9, -0.2], [1440, 40.9, -0.2], [1487, 41.05, -0.2], [1512, 41.2, -0.2], [1552, 41.2, -0.2], [1610, 41.7, -0.2], [1671, 41.7, -0.2], [1790, 41.95, -0.2]], f)[0];
const TABXZ = (f) => (f < 2330 ? [-2.1, -1.85] : [2.0, -1.3]);
const KT = (tx, tz) => ({ pos: [tx + 0.4, 0.9, tz + 1.45], look: [tx, 0.35, tz], fov: 40, dist: 1.6 });   // cadre du tabouret (plant et retour)

// ---------- états du monde ----------
export const worldAt = (f) => {
  const S = {};
  S.door1 = inR(f, 1983, 2000) ? ramp(f, 1983, 2000) : f >= 2000 ? 1 - ramp(f, 2108, 2130) : 0;
  S.knock = inR(f, 1952, 1983) ? 1 : 0;
  S.door2 = f < 539 ? 0 : f < 560 ? ramp(f, 539, 560) : f < 640 ? 1 - ramp(f, 600, 640) : f >= 2285 && f < 2310 ? ramp(f, 2285, 2310) : f >= 2310 ? 1 : f >= 2200 && f < 2218 ? 1 - ramp(f, 2200, 2218) : f >= 2218 && f < 2335 ? 0 : 0;
  if (inR(f, 2190, 2218)) S.door2 = ramp(f, 2190, 2205) * (1 - ramp(f, 2205, 2218));
  S.tabS = f < 418 ? 0 : Math.max(0.01, popIn(f, 418, 10));
  S.tab = f < 2345 ? 0 : ramp(f, 2345, 2378);
  [S.tabX, S.tabZ] = TABXZ(f);
  S.chair = f < 1140 ? 0 : f < 2167 ? ramp(f, 1140, 1160) : 1 - ramp(f, 2167, 2190);
  S.snack = f >= 1177 && f < 2190;
  S.cast = f >= 2253 ? 1 : 0; const g = gastonXZ(f); S.castX = g[0]; S.castZ = g[1];
  S.phone = 0;
  S.ring = inR(f, 1552, 1625) ? f - 1552 : -1;
  S.tocT = inR(f, 1700, 1790) ? (f - 1700) % 30 : inR(f, 1487, 1530) ? (f - 1487) % 25 : -1; S.tocX = f < 1600 ? ODX(f) : ODX(f) + 0.0;
  S.pile = f >= 1791 && f < 1898 ? 1 : 0; const cp = carrierXZ(f); S.pileX = cp[0]; S.pileZ = cp[1] + 0.4;
  return S;
};
const carrierXZ = (f) => path([[1791, SCB[0] + 1.5, 0.3], [1860, SCB[0] + 0.05, 0.3], [1885, SCB[0], -0.5], [1898, SCB[0], -1.6]], f);

// ---------- caméras ----------
const SEC_C = (x, h, d = 4, fov = 42) => ({ pos: [x, h, d], look: [x, 1.15, 0], fov, dist: d });
const CAMS = [
  { f: 0, ...frameOn(SAM, { headW: 0.46, yaw: 14, low: 8 }) },
  { f: 70, pos: [0.75, 1.5, 0.3], look: [-0.08, 1.32, -2.26], fov: 38, dist: 2.7, move: 8 },
  { f: 145, pos: [2.0, 2.0, 6.6], look: [-0.5, 1.5, -2], fov: 50, dist: 9, move: 12 },
  { f: 234, ...frameOn(SAM, { headW: 0.3, yaw: -24, low: 4 }), move: 10 },
  { f: 303, pos: [1.0, 2.15, -0.7], look: [0.9, 2.3, -2.26], fov: 38, dist: 1.6, move: 8 },
  { f: 363, ...frameOn(SAM, { headW: 0.36, yaw: 10, low: 6 }), move: 8 },
  { f: 418, ...KT(-2.1, -1.85), move: 8 },
  { f: 489, ...frameTwo(SAM, [-2.1, 0, -1.85], { headW: 0.22, yaw: 8, low: 4 }), move: 10 },
  { f: 539, ...frameOn([2.9, 0, -2.4], { headW: 0.3, yaw: -10, low: 8 }), move: 10 },
  { f: 620, ...frameOn([GP[0], 0, GP[1]], { headW: 0.58, yaw: -4, low: 6, frameY: 0.42 }), move: 6, punch: [629, 656] },
  { f: 697, ...frameOn(SAM, { headW: 0.46, yaw: 12, low: 4, frameY: 0.42 }), move: 8 },
  { f: 747, ...frameOn(SAM, { headW: 0.34, yaw: -8, low: 4 }), move: 8 },
  { f: 787, ...frameTwo(SAM, [GP[0], 0, GP[1]], { headW: 0.2, yaw: 6, low: 4 }), move: 10 },
  { f: 828, ...frameOn([GP[0], 0, GP[1]], { headW: 0.38, yaw: -14, low: 10 }), move: 8 },
  { f: 906, pos: [0.9, 1.7, 5.2], look: [1.2, 1.3, -1.6], fov: 46, dist: 6.8, move: 12 },
  { f: 1020, ...frameOn([3.9, 0, -1.4], { headW: 0.34, yaw: -18, low: 6 }), move: 8 },
  { f: 1082, ...frameOn([3.9, 0, -1.4], { headW: 0.5, yaw: -10, low: 6, frameY: 0.42, dutch: 4 }), move: 6, punch: [1100] },
  { f: 1140, ...frameOn([1.8, 0, -0.2], { headW: 0.3, yaw: 10, low: 8, sit: true }), move: 10 },
  { f: 1222, pos: [2.2, 1.35, 1.5], look: [2.5, 0.8, -0.1], fov: 40, dist: 1.7, move: 8 },
  { f: 1266, ...frameOn(SAM, { headW: 0.42, yaw: 8, low: 6 }), move: 8 },
  // explication : la coupe derrière la porte (x = 40..44)
  { f: 1360, pos: [41.9, 1.6, 6.5], look: [41.9, 1.2, 0], fov: 46, dist: 6.5, move: 8 },
  { f: 1383, ...frameOn([40.9, 0, -0.2], { headW: 0.4, yaw: -6, low: 4, s: 0.9 }), move: 10 },
  { f: 1440, ...frameOn([41.0, 0, -0.2], { headW: 0.2, yaw: -4, low: 2, s: 0.9 }), move: 10, punch: [1487, 1512] },
  { f: 1552, pos: [42.0, 1.5, 4.0], look: [41.9, 1.2, 0], fov: 42, dist: 4, move: 6 },
  { f: 1620, ...frameOn([41.7, 0, -0.2], { headW: 0.26, yaw: 6, low: 2, s: 0.9 }), move: 6, punch: [1620] },
  { f: 1671, ...frameOn(SAMS, { headW: 0.36, yaw: 8, low: 6 }), move: 10 },
  { f: 1762, pos: [42.0, 1.2, 1.9], look: [42.3, 1.15, -0.1], fov: 40, dist: 2.1, move: 10 },
  { f: 1791, pos: [60.0, 1.55, 4.8], look: [60.0, 1.2, 0], fov: 42, dist: 4.8, move: 8 },
  // résultat
  { f: 1898, ...frameOn(SAM, { headW: 0.3, yaw: 18, low: 4 }), move: 8 },
  { f: 1952, pos: [-2.3, 1.3, -0.3], look: [-1.0, 1.1, -2.3], fov: 40, dist: 2.4, move: 8 },
  { f: 1983, ...frameTwo([-1.1, 0, -0.9], [-0.9, 0, -2.7], { headW: 0.24, yaw: 6, low: 4 }), move: 8 },
  { f: 2006, ...frameTwo([-1.2, 0, -1.0], [-0.8, 0, -2.4], { headW: 0.3, yaw: 8, low: 6, frameY: 0.4 }), move: 8, punch: [2030] },
  { f: 2104, pos: [0.9, 1.7, 5.2], look: [1.0, 1.3, -1.6], fov: 46, dist: 6.8, move: 12 },
  { f: 2167, ...frameOn([1.6, 0, -0.2], { headW: 0.42, yaw: 8, low: 8 }), move: 8, punch: [2178] },
  { f: 2219, pos: [1.9, 1.5, 3.4], look: [2.3, 1.2, -2.2], fov: 42, dist: 5.8, move: 10 },
  { f: 2253, ...frameOn([2.9, 0, -2.0], { headW: 0.36, yaw: -10, low: 4 }), move: 8 },
  { f: 2282, ...frameOn([1.7, 0, -1.2], { headW: 0.22, yaw: -4, low: 4 }), move: 10 },
  { f: 2345, ...KT(2.0, -1.3), move: 8 },
  { f: 2401, ...frameOn([2.0, 0, -1.3], { headW: 0.42, yaw: 8, low: 6, sit: true }), move: 8, punch: [2410] },
];
const TRS = [[1360, 'push', 1], [1791, 'whip', 1], [1898, 'whip', -1], [2219, 'rise', 1]];
const base = (f) => calm(CAMS, f);
export const camAt = (f) => {
  for (const [b, type, dir] of TRS) if (f >= b - 5 && f < b + 5) return transition(type, base(b - 6), base(b + 5), f, b - 5, 10, { dir });
  let c = f >= 145 && f < 234 ? crane([-0.3, 0, -1.2], f, 145, 80, { from: { r: 11, h: 3.6, yaw: 28, lookUp: 1.3 }, to: { r: 7.2, h: 1.9, yaw: -6, lookUp: 1.3 }, fov: 48 }) : base(f);
  if (f >= 145 && f < 234) c = { ...c, dist: 8 };
  if (f >= 1620 && f < 1634) c = shake(c, f, 1620, 0.04, 14);
  return c;
};
export const dofAt = (f) => { const C = camAt(f); const id = shotAt(f).id; return { focus: C.dist ?? 5, cinf: ['tour', 'foule', 'esc', 'derr', 'sem', 'ana', 'sonn'].includes(id) ? 0 : 3 }; };

// ---------- effets 3D ----------
export const envAt = (f) => ({ motes: f < 303 || f >= 1898 ? 0.05 : 0.03 });

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.samir = { tunic: '#e8a818', skin: '#b8774a', hat: 'chauff', hatCol: '#2f5fb0', moustache: '#2a1c14', brows: '#2a1c14', hair: '#1c1412', head: 1.02, legs: 1.0, buttons: '#fff4d8', sash: '#2f5fb0', satchel: '#2f5fb0', cuffs: '#2f5fb0' };
  O.gaston = { tunic: '#d8321f', skin: '#f2cfae', hair: '#8a8a92', mop: 'quiff', moustache: '#8a8a92', brows: '#6a6a72', stout: true, head: 1.06, legs: 0.9, lapels: '#f4f1e6', belt: '#f4ecd8', cuffs: '#f4f1e6' };
  O.odette = { tunic: '#7a3aa8', skin: '#ecc4a0', hair: '#f4f4f6', mop: 'mop', brows: '#c8c8d0', thin: true, head: 1.06, legs: 0.9, sash: '#c890e0', cuffs: '#e8d0f4', buttons: '#f4ecd8' };
  O.porteuse = { tunic: '#2fa8a0', skin: '#a8683c', hair: '#1c1412', mop: 'quiff', brows: '#1c1412', head: 1.0, legs: 1.0, buttons: '#f4ecd8' };
  O.voi1 = { tunic: '#7a9a3a', skin: '#e8b890', hair: '#6a3a1c', mop: 'mop', brows: '#4a2a1a', head: 1.0, legs: 1.0 };
  O.voi2 = { tunic: '#e86a9a', skin: '#8a5a3a', hair: '#1c1412', mop: 'spiky', brows: '#1c1412', head: 1.03, legs: 1.05, thin: true };
  O.voi3 = { tunic: '#2f7ae0', skin: '#f0c8a0', hat: 'bonnet', hatCol: '#fff4e0', moustache: '#4a3020', brows: '#4a3020', stout: true, head: 1.05, legs: 0.9 };
  O.voi4 = { tunic: '#ff8a30', skin: '#c88a62', hair: '#1c1412', mop: 'quiff', brows: '#1c1412', head: 1.0, legs: 1.0, apron: '#f4ecd8' };
  O.voi5 = { tunic: '#9a6ad8', skin: '#e0a878', hair: '#d8b868', mop: 'mop', brows: '#8a6a3a', head: 1.0, legs: 1.05 };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1] || 0, z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), tilt: q(I.tilt, 0), headTilt: q(I.headTilt, 0), ...o }; };

export const actorsAt = (f, T) => {
  const out = [], sh = shotAt(f).id;
  const SA = (o, pos, ex = {}) => out.push(R_(T, 'samir', life(f, 3, { look: 0.3, ...o }), pos, { s: 1.0, ...ex }));
  const GA = (o, pos, ex = {}) => out.push(R_(T, 'gaston', life(f, 7, { look: -0.5, ...o }), pos, { s: 1.0, ...ex }));
  const OD = (o, pos, ex = {}) => out.push(R_(T, 'odette', life(f, 5, { look: 0.3, ...o }), pos, { s: 0.9, ...ex }));
  const hand = f % 24 < 12;
  const gp = gastonXZ(f), gpos = [gp[0], 0, gp[1]];
  const neigh = (n, o = {}) => crowd(T, f, { center: [2.0, 0, -1.55], n, w: 6.2, d: 0.9, outfits: ['voi1', 'voi2', 'voi3', 'voi4', 'voi5'], exprs: ['smile', 'grin', 'laugh', 'shock'], seed: 9, arms: ['point', 'cross', 'up', 'point'], ...o });
  const pop = (arr, f0) => arr.map((a, i) => ({ ...a, s: a.s * Math.max(0.01, popIn(f, f0 + i * 2, 8)) }));

  // ---- Samir ----
  const lt = f < 70 ? tremble(f, 0.004, 2) : {};
  if (f < 70) SA({ expr: 'determined', L: 'hip', R: hand ? 'lift' : 'up', holdR: 'letter', look: 0.7, ...lt }, SAM);
  else if (f < 234) SA({ expr: 'smile', L: 'hip', R: 'lift', holdR: 'letter', look: 0.7 }, SAM);
  else if (f < 303) SA({ expr: 'determined', L: 'hip', R: 'lift', holdR: 'letter', look: 0.7 }, SAM);
  else if (f < 363) SA({ expr: 'determined', L: 'hip', R: 'lift', holdR: 'letter', look: 0.7 }, SAM);
  else if (f < 418) SA({ expr: 'smile', ...posesAt([[363, 'hip', 'lift'], [385, 'lift', 'lift']], f), holdR: 'letter', look: 0.6 }, SAM);
  else if (f < 489) SA({ expr: 'smile', L: 'reach', R: 'lift', holdR: 'letter', look: -0.7 }, SAM);
  else if (f < 539) SA({ expr: 'smile', L: 'hip', R: 'lift', holdR: 'letter', look: 0.7, headTilt: 2 }, SAM);
  else if (f < 697) SA({ expr: 'determined', L: 'hip', R: 'lift', holdR: 'letter', look: -0.4 }, SAM);
  else if (f < 747) SA({ expr: 'smile', L: 'hip', R: 'lift', holdR: 'letter', look: -0.5, headTilt: 3 }, SAM);
  else if (f < 787) SA({ expr: 'smile', L: 'show', R: 'lift', holdR: 'letter', look: 0.0 }, SAM);
  else if (f < 1266) SA({ expr: 'determined', L: 'hip', R: 'lift', holdR: 'letter', look: 0.6 }, SAM);
  else if (f < 1360) SA({ expr: 'smile', ...posesAt([[1266, 'hip', 'lift'], [1300, 'belly', 'lift']], f), holdR: 'letter', look: 0.5 }, SAM);
  else if (inR(f, 1671, 1791)) SA({ expr: 'determined', L: 'chin', R: 'lift', holdR: 'letter', look: -0.8 }, SAMS);
  else if (inR(f, 1791, 1898)) SA({ expr: 'smile', L: 'hip', R: 'reach', look: 0.6, headTilt: 2 }, SAMB);
  else if (inR(f, 1898, 1983)) SA({ expr: 'determined', L: 'hip', R: 'lift', holdR: 'letter', look: -0.4 }, [-1.05, 0, -0.9]);
  else if (inR(f, 1983, 2104)) SA({ expr: 'grin', L: 'hip', R: f < 2040 ? 'reach' : 'hip', holdR: f < 2040 ? 'letter' : undefined, look: 0.6 }, [-1.15, 0, -1.0]);
  else if (inR(f, 2219, 2439)) SA({ expr: f < 2345 ? 'determined' : 'smile', L: 'hip', R: f < 2345 ? 'lift' : 'hip', holdR: f < 2345 ? 'letter' : undefined, look: f < 2345 ? 0.4 : 0.6, ...(f >= 2345 && f < 2378 ? { L: 'reach' } : {}) }, SAM2);

  // ---- Gaston ----
  if (inR(f, 539, 620)) GA({ expr: f < 575 ? 'smug' : 'proud', L: 'hip', R: f < 575 ? 'hip' : 'point', look: -0.3 }, gpos);
  else if (inR(f, 620, 697)) GA({ expr: f < 629 ? 'smug' : 'laugh', L: 'belly', R: 'point', look: -0.7, headTilt: 3 }, gpos);
  else if (inR(f, 697, 828)) GA({ expr: 'smug', L: 'hip', R: 'point', look: -0.7 }, gpos);
  else if (inR(f, 828, 906)) GA({ expr: 'laugh', L: 'up', R: 'point', look: 0.6, headTilt: 3 }, gpos);
  else if (inR(f, 906, 1020)) GA({ expr: 'smug', L: 'cross', R: 'cross', look: -0.6 }, gpos);
  else if (inR(f, 1020, 1082)) GA({ expr: 'sly', L: 'up', R: 'hip', look: 0.6 }, gpos);
  else if (inR(f, 1082, 1140)) GA({ expr: 'laugh', L: 'up', R: 'belly', look: 0.5, headTilt: 3 }, gpos);
  else if (inR(f, 1140, 1222)) GA({ expr: 'grin', L: 'reach', R: hand ? 'lift' : 'reach', look: -0.6, sit: true, seat: false }, [gpos[0], 0, gpos[2]]);
  else if (inR(f, 1222, 1360)) GA({ expr: 'grin', L: 'reach', R: hand ? 'lift' : 'reach', look: -0.6, sit: true, seat: false }, gpos);
  else if (inR(f, 1898, 2104)) { /* pas à l'image */ }
  else if (inR(f, 2104, 2167)) GA({ expr: 'nervous', L: 'hip', R: 'hip', look: -0.5, sit: true, seat: false }, gpos);
  else if (inR(f, 2167, 2219)) GA({ expr: f < 2190 ? 'shock' : 'nervous', L: 'head', R: 'hip', look: -0.4 }, gpos);
  else if (inR(f, 2300, 2400)) GA({ expr: 'pained', L: 'hip', R: 'hang', holdR: 'stick', look: -0.4 }, gpos);
  else if (inR(f, 2400, 2439)) GA({ expr: 'dazed', L: 'hip', R: 'hip', look: -0.4, sit: true, seat: false }, [2.0, 0, -1.3]);
  if (inR(f, 2253, 2300)) { /* derrière la porte fermée */ }

  // ---- Odette (coupe puis palier) ----
  if (inR(f, 1360, 1791)) {
    const ox = ODX(f), hurry = inR(f, 1560, 1620), fell = f >= 1620 && f < 1672;
    const stepBob = (inR(f, 1487, 1500) || inR(f, 1512, 1525)) ? { dy: 0.03 } : {};
    if (fell) OD({ expr: f < 1650 ? 'pained' : 'nervous', L: 'hip', R: 'hang', holdR: 'stick', look: 0.6, ...fallOver(f, 1620, -1, 10) }, [ox, 0, -0.2]);
    else OD({ expr: hurry ? 'nervous' : 'smile', L: hurry ? 'flail' : 'hip', R: 'hang', holdR: 'stick', look: 0.7, ...(hurry ? { dy: 0.04 * Math.abs(Math.sin(f * 0.8)) } : stepBob) }, [ox, 0, -0.2]);
  } else if (inR(f, 1983, 2104)) OD({ expr: 'grin', L: f < 2040 ? 'reach' : 'lift', R: 'hang', holdR: 'stick', holdL: f >= 2040 ? 'letter' : undefined, look: -0.6, headTilt: 3 }, [-0.9, 0, f < 2000 ? -3.1 : -2.55]);
  // ---- porteuse (la porte tenue) ----
  if (inR(f, 1791, 1898)) { const c = carrierXZ(f); out.push(R_(T, 'porteuse', life(f, 11, { expr: 'smile', L: 'carry', R: 'carry', look: -0.5, step: ((f - 1791) * 0.03) % 1 }), [c[0], 0, c[1]], { s: 0.95 })); }

  if (f < 70) { const C = camAt(f); out.push(fgCard(C, T.fgProp('letter'), { side: 1, dist: 0.9, drop: 0.35, s: 0.75, key: 'fgl' })); }
  // ---- voisins ----
  if (inR(f, 906, 1360)) out.push(...pop(neigh(10, { center: [2.2, 0, -1.65], w: 6.4 }), 912).filter((_, i) => f >= 1020 || true));
  if (inR(f, 2104, 2219)) out.push(...neigh(9, { exprs: ['nervous', 'neutral', 'smile', 'sly'], arms: ['hang', 'cross', 'hip'] }));
  return out;
};
export const fxAt = () => [];
