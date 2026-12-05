// « La tarte à l'envers de Rosalie » (Vie quotidienne, fiction) — 70,5 s, 30 fps, 2115 images. Cadres calés sur phrases.json (whisper).
// Monde : web/world.js, une seule pièce (halle-cuisine du concours). Comptoir de Rosalie x = -2,35 (fente sous le comptoir : le plat bleu), fourneau x = 1,1, four x = 2,85,
// chaises du public z = 1,5, piliers à affiches z = 2,1.
// Héroïne : Rosalie (tablier jaune moutarde, chignon gris). Moqueur : Armand (veste verte, calepin ; serviette blanche au cou).
// Plant : le grand plat rond bleu glissé sous le comptoir (phrase 11, ~16 s, plan rapproché sur le plat) -> retour (phrase 34, ~52 s, même cadrage, il ressort de la fente).
import { M as E, frameOn, frameTwo, clamp, lerp, ramp, idle, blinkAt, q, calm, transition, shake, tremble, crowd, posesAt } from '../motion.js';
import { mood, blendMood } from '../moods.js';
export const FPS = 30, TOTAL = 2115, DECK = 0;
export const LOOP_NOTE = 'la fin revient au gros plan du moule du début : mêmes pommes, même cadre que l\'image 0';
export const SHOTS = [
  { id: 'accroche', a: 0, b: 124 }, { id: 'rosalie', a: 125, b: 186 }, { id: 'halle', a: 187, b: 274 }, { id: 'critique', a: 275, b: 375 }, { id: 'moqueur', a: 376, b: 457 },
  { id: 'plat', a: 458, b: 588 }, { id: 'une', a: 589, b: 734 }, { id: 'affiches', a: 735, b: 798 }, { id: 'concours', a: 799, b: 951 },
  { id: 'sucre', a: 952, b: 1083 }, { id: 'four', a: 1084, b: 1147 }, { id: 'coupe', a: 1148, b: 1421 }, { id: 'retourner', a: 1422, b: 1549 },
  { id: 'plat2', a: 1550, b: 1608 }, { id: 'poignet', a: 1609, b: 1673 }, { id: 'resultat', a: 1674, b: 1807 }, { id: 'armand2', a: 1808, b: 1942 }, { id: 'lundi', a: 1943, b: 2061 }, { id: 'fin', a: 2062, b: 2114 },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

// ---------- lumière ----------
const JOUR = mood('jour'), DORE = mood('dore'), SOIR = mood('soir'), LAMPE = mood('lampe', { hemi: 1.25 }), EXPL = mood('explication');
const FLASH = mood('jour', { exposure: 2.4 });
export const lightFor = (S, f) => {
  if (f < 20) return blendMood(DORE, JOUR, ramp(f, 0, 20));
  if (f >= 346 && f < 358) return blendMood(JOUR, FLASH, f < 351 ? ramp(f, 346, 350) : 1 - ramp(f, 351, 358));
  if (f < 589) return JOUR;
  if (f < 735) return blendMood(JOUR, SOIR, ramp(f, 589, 700) * 0.6);
  if (f < 799) return blendMood(JOUR, SOIR, 0.6 + 0.4 * ramp(f, 735, 790));
  if (f < 952) return SOIR;
  if (f < 1084) return blendMood(SOIR, LAMPE, ramp(f, 952, 975));
  if (f < 1523) return blendMood(LAMPE, EXPL, ramp(f, 1084, 1100));
  if (f < 1550) return blendMood(EXPL, DORE, ramp(f, 1523, 1548));
  return DORE;
};

// ---------- positions ----------
const TIN = [-2.35, 0.85, -2.5], STOVE_TIN = [1.1, 1.1, -2.45], OVEN_TIN = [2.85, 1.17, -2.7], SLAB = [-2.35, 1.13, -2.45];
const RC = [-1.75, 0, -1.5], RS = [0.45, 0, -1.5], RO = [2.15, 0, -1.5], RF = [-1.4, 0, -1.5];
const A0 = [-0.5, 0, -0.7], AP = [2.55, 0, 2.95], ASIT = [-0.5, 0, 1.5];
const POSTER_X = 3.3;
// plat bleu : sort de la fente (z = -2.1), se lève, se pose sur le moule
const SLOT = [-2.35, 0.5, -2.1];
const plateAt = (f) => {
  if (f >= 491 && f < 575) {            // le plant : elle le tient, l'abaisse, le glisse dans la fente
    const a = E.smooth(ramp(f, 491, 518)), b = E.smooth(ramp(f, 520, 556));
    const hand = [-1.75, 1.15, -1.1], low = [SLOT[0], 0.5, -1.2];
    const p = [lerp(hand[0], low[0], a), lerp(hand[1], low[1], a), lerp(hand[2], low[2], a)];
    const tilt = lerp(-0.7, 0, a), z = lerp(p[2], SLOT[2] - 0.75, b);
    return [p[0], p[1], z, tilt, 0, 0];
  }
  if (f >= 1550 && f < 1609) {          // le retour : même cadrage, il ressort de la fente puis monte sur le moule
    const a = E.smooth(ramp(f, 1552, 1580)), b = E.smooth(ramp(f, 1580, 1606));
    const z0 = SLOT[2] - 0.75, z = lerp(z0, -1.25, a), x = lerp(SLOT[0], TIN[0], b), y = lerp(0.5, 1.03, b), zz = lerp(z, TIN[2], b);
    return [x, y, zz, 0, 0, 0];
  }
  return null;
};
const inTart = (f) => f >= 1609;
const flipK = (f) => E.smooth(ramp(f, 1617, 1650));
const tinState = (f) => {
  const S = {};
  if (f < 952 || (f >= 1550 && f < 2062) || f >= 2062) {
    let t = [TIN[0], TIN[1], TIN[2], 0, 0, 0, 0, 0];
    if (f < 125) { S.apples = 4.7 + 4.3 * ramp(f, 0, 62); S.pate = ramp(f, 66, 118); S.cook = 0.2; S.sugar = 1; S.bub = f < 70 ? 1 : 0.6 * (1 - ramp(f, 70, 118)); }
    else if (f < 952) { S.apples = 9; S.pate = 1; S.cook = 0.2; S.sugar = 1; S.bub = 0; }
    else if (f < 2062) {
      S.apples = 9; S.pate = 1; S.cook = 1; S.sugar = 1; S.bub = 0;
      const k = flipK(f), lift = E.smooth(ramp(f, 1648, 1676));
      t = [TIN[0], TIN[1], TIN[2], k, lift, f >= 1609 ? 1 : 0, 0, 0.32 * Math.sin(Math.PI * clamp((f - 1617) / 33))];
      if (k >= 1 && f > 1700) t[7] = 0;
    } else { S.apples = 9; S.pate = 1; S.cook = 1; S.sugar = 1; S.bub = 0; t = [TIN[0], TIN[1], TIN[2], 1, 1.5, 1, 0, 0]; }
    S.tin = t;
  } else if (f < 1084) { S.tin = [STOVE_TIN[0], STOVE_TIN[1], STOVE_TIN[2], 0, 0, 0, 0, 0]; S.apples = 0; S.pate = 0; S.cook = 0; S.sugar = 0.78 * ramp(f, 985, 1070); S.bub = ramp(f, 1030, 1080) * 0.5; }
  else if (f < 1148) { S.tin = [OVEN_TIN[0], OVEN_TIN[1], OVEN_TIN[2], 0, 0, 0, 0, 0]; S.apples = 9; S.pate = 1; S.cook = 0.4; S.sugar = 1; S.bub = 0; }
  return S;
};
export const worldAt = (f) => {
  const S = { lampes: 1, ...tinState(f) };
  const pl = plateAt(f); if (pl) S.plate = pl;
  if (f >= 952 && f < 1084) S.flame = f < 981 ? 0.95 : lerp(0.95, 0.4, ramp(f, 981, 1000));
  S.oven = f >= 1084 && f < 1148 ? ramp(f, 1084, 1094) : 0;
  if (f >= 1148 && f < 1550) S.slab = [SLAB[0], SLAB[1], SLAB[2], E.smooth(ramp(f, 1430, 1482)), ramp(f, 1150, 1190), 0.15 + 0.85 * ramp(f, 1204, 1244), 0.1 + 0.9 * ramp(f, 1330, 1400), 0.3 * Math.sin(Math.PI * ramp(f, 1430, 1482))];
  if (f >= 1148 && f < 1550) S.bub = f < 1300 ? ramp(f, 1190, 1210) : 0.6;
  if (f >= 1241 && f < 1299) { S.pan = [STOVE_TIN[0], STOVE_TIN[1] - 0.02, STOVE_TIN[2], ramp(f, 1245, 1295)]; S.flame = 0.6; }
  if (f >= 589 && f < 735) { const pop = f < 589 + 10 ? E.back((f - 589) / 10) : 1; S.paper = f < 667 ? [0.0, 1.35, -0.35, -0.06, 1.15 * pop, 0, 0] : [-1.15, 1.5, 0.4, 0.08, 0.85, 0, 0.0]; }
  if (f >= 1975 && f < 2062) { const pop = f < 1985 ? E.back((f - 1975) / 10) : 1; S.paper = [0.0, 1.35, -0.35, 0.05, 1.15 * pop, 1, 0]; }
  S.posters = f < 735 ? (f >= 700 ? 0 : 0) : f < 799 ? 1 + Math.floor((f - 745) / 16) * (f >= 745 ? 1 : 0) : f < 1943 ? 4 : 4;
  if (f < 735) S.posters = 0; else if (f < 745) S.posters = 0; else if (f < 799) S.posters = Math.min(4, 1 + Math.floor((f - 745) / 14));
  if (f >= 1892 && f < 1975) { const t = ramp(f, 1892, 1925); S.napkin = [-0.5 - 0.1 * t, lerp(1.1, 0.03, t * t), 1.62 + 0.3 * t, 0.5 * t, 0.2 * t]; }
  return S;
};

// ---------- caméras ----------
const HOOK = { pos: [-3.0, 1.55, -0.75], look: [-2.35, 0.95, -2.5], fov: 40, dist: 1.9 };
const TCAM = { pos: [-2.0, 1.15, 1.3], look: [-2.35, 0.7, -1.7], fov: 36, dist: 3.1 };
const SLABC = (dy = 0.0, d = 2.9, fov = 36, x = 0.15) => ({ pos: [SLAB[0] + x, SLAB[1] + 0.2 + dy, SLAB[2] + d], look: [SLAB[0], SLAB[1] + dy, SLAB[2]], fov, dist: d });
const PAPERC = { pos: [0.0, 1.35, 1.3], look: [0, 1.35, -0.35], fov: 40, dist: 1.65 };
const CAMS = [
  { f: 0, ...HOOK, punch: [68], creep: 0.001 },
  { f: 125, ...frameOn(RC, { headW: 0.38, yaw: 14, low: 4 }), move: 8 },
  { f: 187, pos: [3.8, 1.9, 5.5], look: [0.2, 1.35, -1.2], fov: 50, dist: 8, move: 10 },
  { f: 232, pos: [-2.4, 1.6, 5.3], look: [0.8, 1.45, -1.5], fov: 50, dist: 8, move: 18 },
  { f: 275, ...frameOn(A0, { headW: 0.4, yaw: -12, low: 10 }), move: 8 },
  { f: 329, ...frameTwo(A0, RC, { headW: 0.3, yaw: 8, low: 4 }), move: 10, punch: [349] },
  { f: 376, ...frameOn(A0, { headW: 0.4, yaw: 10, low: 8 }), move: 8 },
  { f: 428, ...frameOn(A0, { headW: 0.62, yaw: 4, low: 6, frameY: 0.44 }), move: 6, punch: [432] },
  { f: 458, ...frameOn(RC, { headW: 0.4, yaw: 6, low: 4 }), move: 8 },
  { f: 491, ...TCAM, move: 8 },
  { f: 589, ...PAPERC, cut: true },
  { f: 667, pos: [0.6, 1.45, 3.6], look: [-0.5, 1.35, -0.2], fov: 46, dist: 4, move: 12 },
  { f: 735, pos: [1.3, 1.45, 5.4], look: [2.9, 1.4, 2.5], fov: 40, dist: 3.4, cut: true },
  { f: 780, ...frameOn(AP, { headW: 0.34, yaw: -16, low: 8 }), move: 10 },
  { f: 799, pos: [4.6, 2.1, 5.8], look: [-0.4, 1.3, 0.4], fov: 50, dist: 9, cut: true },
  { f: 842, ...frameOn(ASIT, { headW: 0.4, yaw: 16, low: 20, sit: true }), move: 12 },
  { f: 881, ...frameOn(ASIT, { headW: 0.5, yaw: 8, low: 14, sit: true, frameY: 0.42 }), move: 8 },
  { f: 907, ...frameOn(ASIT, { headW: 0.34, yaw: -14, low: 18, dutch: 3, sit: true }), move: 10 },
  { f: 952, pos: [RS[0] + 1.0, 1.7, -0.2], look: [1.0, 1.3, -2.2], fov: 38, dist: 2.7, cut: true },
  { f: 981, pos: [STOVE_TIN[0] + 0.55, 1.75, STOVE_TIN[2] + 1.35], look: [STOVE_TIN[0], STOVE_TIN[1] + 0.05, STOVE_TIN[2]], fov: 34, dist: 1.8, move: 10 },
  { f: 1084, pos: [OVEN_TIN[0] + 0.15, 1.85, OVEN_TIN[2] + 2.6], look: [OVEN_TIN[0], 1.5, OVEN_TIN[2]], fov: 42, dist: 3.0, cut: true },
  { f: 1148, ...SLABC(-0.15, 1.9, 34), cut: true },
  { f: 1202, ...SLABC(0.0, 2.5, 36), move: 12 },
  { f: 1241, pos: [STOVE_TIN[0] + 0.3, 1.9, STOVE_TIN[2] + 1.5], look: [STOVE_TIN[0], STOVE_TIN[1], STOVE_TIN[2]], fov: 34, dist: 1.9, cut: true },
  { f: 1299, ...SLABC(0.18, 2.6, 36, -0.1), cut: true },
  { f: 1370, ...SLABC(0.22, 1.9, 32, 0.1), move: 14 },
  { f: 1422, ...SLABC(0.0, 3.3, 38, 0.0), move: 8 },
  { f: 1490, ...SLABC(0.0, 2.6, 36, 0.2), move: 14 },
  { f: 1550, ...TCAM, cut: true },
  { f: 1609, pos: [-1.5, 1.95, 0.3], look: [-2.0, 1.05, -2.3], fov: 38, dist: 2.8, move: 8 },
  { f: 1650, ...frameOn(RF, { headW: 0.4, yaw: 10, low: 10, frameY: 0.4 }), move: 8 },
  { f: 1674, pos: [-1.6, 1.55, -0.9], look: [-2.35, 1.05, -2.5], fov: 38, dist: 2.0, move: 10 },
  { f: 1734, pos: [0.4, 1.65, 2.0], look: [-1.3, 1.4, -1.0], fov: 46, dist: 4.0, move: 12 },
  { f: 1808, ...frameOn(ASIT, { headW: 0.4, yaw: -10, low: 8, sit: true }), move: 8 },
  { f: 1857, ...frameOn(ASIT, { headW: 0.62, yaw: 4, low: 6, sit: true, frameY: 0.44 }), move: 6, punch: [1862] },
  { f: 1892, pos: [-1.0, 0.75, 3.2], look: [-0.55, 0.55, 1.7], fov: 42, dist: 3.0, move: 10 },
  { f: 1943, ...PAPERC, cut: true },
  { f: 2062, ...HOOK, cut: true },
];
const base = (f) => calm(CAMS, f);
const TRS = [[589, 'whip', 1], [735, 'whip', -1], [799, 'push', 1], [952, 'whip', 1], [1084, 'push', 1], [1148, 'push', 1], [1241, 'whip', 1], [1299, 'rise', 1], [1550, 'whip', -1], [1943, 'whip', 1], [2062, 'push', 1]];
export const camAt = (f) => {
  for (const [b, type, dir] of TRS) if (f >= b - 8 && f < b + 6) return transition(type, base(b - 9), base(b + 6), f, b - 8, 14, { dir });
  let c = base(f);
  if (f >= 349 && f < 361) c = shake(c, f, 349, 0.03, 10);
  if (f >= 1641 && f < 1655) c = shake(c, f, 1641, 0.07, 12);
  return c;
};
export const dofAt = (f) => { const C = camAt(f); const d = C.dist ?? Math.hypot(C.pos[0] - C.look[0], C.pos[1] - C.look[1], C.pos[2] - C.look[2]); const id = shotAt(f).id; return { focus: d, cinf: id === 'halle' || id === 'concours' ? 1 : 3 }; };

// ---------- effets 3D ----------
export const envAt = (f) => {
  const E_ = { motes: 0.05 };
  if (f < 125) E_.smoke = [{ at: [TIN[0], 1.05, TIN[2]], f0: 0, f1: 125, rate: 3, col: '#fff6e8', size: 0.16, rise: 0.5 }];
  if (f >= 952 && f < 1084) { E_.embers = [{ at: [STOVE_TIN[0], 1.1, STOVE_TIN[2]], f0: 952, f1: 1084, rate: 14, col: '#ffb040' }]; E_.smoke = [{ at: [STOVE_TIN[0], 1.35, STOVE_TIN[2]], f0: 1020, f1: 1084, rate: 2, col: '#fff6e8', size: 0.14, rise: 0.4 }]; }
  if (f >= 1084 && f < 1148) E_.embers = [{ at: [OVEN_TIN[0], 1.4, OVEN_TIN[2] + 0.3], f0: 1084, f1: 1148, rate: 16, col: '#ff9a3a' }];
  if (f >= 1148 && f < 1202) E_.embers = [{ at: [SLAB[0], SLAB[1] - 0.1, SLAB[2] + 0.3], f0: 1148, f1: 1202, rate: 8, col: '#ffb040' }];
  if (f >= 1241 && f < 1299) E_.smoke = [{ at: [STOVE_TIN[0], 1.2, STOVE_TIN[2]], f0: 1241, f1: 1299, rate: 4, col: '#fff6e8', size: 0.14, rise: 0.5 }];
  if (f >= 1330 && f < 1400) E_.sparks = [{ at: [SLAB[0], SLAB[1] + 0.3, SLAB[2] + 0.2], f0: 1330, f1: 1400, rate: 6, col: '#ffe08a', speed: 1.5, size: 0.5 }];
  if (f >= 1641 && f < 1660) E_.spray = [{ at: [TIN[0], 1.0, TIN[2]], f0: 1641, n: 24, power: 1.2, col: '#ffe9a8' }];
  if (f >= 1674 && f < 1740) E_.sparks = [{ at: [TIN[0], 1.15, TIN[2]], f0: 1674, f1: 1740, rate: 5, col: '#ffe9a8', speed: 1.8, size: 0.18 }];
  if (f >= 2062) E_.sparks = [{ at: [TIN[0], 1.15, TIN[2]], f0: 2062, f1: 2115, rate: 3, col: '#ffe9a8', speed: 1.5, size: 0.15 }];
  return E_;
};

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.rosalie = { tunic: '#d8573a', apron: '#f0b82a', skin: '#f0c8a0', hair: '#b8b8c2', brows: '#a0a0ac', bun: '#b8b8c2', mop: 'mop', buttons: true, cuffs: '#fff4d0', head: 1.08, legs: 0.9 };
  O.armand = { tunic: '#2f8a5a', skin: '#e0a878', hair: '#2a1a14', brows: '#2a1a14', mop: 'quiff', moustache: '#2a1a14', lapels: true, buttons: true, thin: true, head: 1.04, legs: 1.05, cuffs: '#f6efe0' };
  O.armandN = { ...O.armand, scarf: '#ffffff' };
  O.cA = { tunic: '#7a5aa0', skin: '#f0c8a0', hair: '#8a4a2a', brows: '#8a4a2a', mop: 'mop', hat: 'bonnet', hatCol: '#e8872a' };
  O.cB = { tunic: '#e8872a', skin: '#c88a5a', hair: '#2a1a14', brows: '#2a1a14', mop: 'spiky', stout: true, scarf: '#fff4d0' };
  O.cC = { tunic: '#d86a9a', skin: '#e8b890', hair: '#4a2a18', brows: '#4a2a18', mop: 'quiff', hat: 'bonnet', hatCol: '#3f9ad8' };
  O.cD = { tunic: '#2f6fb8', skin: '#a8764a', hair: '#1a1210', brows: '#1a1210', mop: 'mop', scarf: '#f2c230' };
  O.cE = { tunic: '#8aa83a', skin: '#f0c8a0', hair: '#c8883a', brows: '#c8883a', mop: 'spiky', hat: 'bonnet', hatCol: '#e0343a' };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), tilt: q(I.tilt, 0), headTilt: q(I.headTilt, 0), ...o }; };
const laugh = (f) => ({ dy: Math.abs(Math.sin(f * 0.5)) * 0.03, roll: Math.sin(f * 0.5) * 0.04, marks: false });
const CROWD = { outfits: ['cA', 'cB', 'cC', 'cD', 'cE'], seed: 5 };

export const actorsAt = (f, T) => {
  const out = [];
  // ---------------- Rosalie ----------------
  let ro = null, rp = RC, rx = {};
  if (f >= 125 && f < 187) { ro = { expr: 'proud', L: 'hip', R: 'show', holdR: 'pate', look: 0.2 }; }
  else if (f >= 187 && f < 329) { ro = { expr: 'determined', ...posesAt([[187, 'reach', 'reach'], [215, 'lift', 'reach'], [245, 'reach', 'lift']], f), look: 0.3 }; }
  else if (f >= 329 && f < 458) { ro = f < 376 ? { expr: 'determined', L: 'reach', R: 'hip', look: 0.4 } : { expr: 'smile', L: 'hip', R: 'hip', look: 0.4, headTilt: 3 }; }
  else if (f >= 458 && f < 491) { ro = { expr: 'smile', L: 'hip', R: 'reach', look: 0.5 }; }
  else if (f >= 491 && f < 589) { rp = [-1.2, 0, -1.3]; ro = f < 556 ? { expr: 'determined', L: 'reach', R: 'carry', look: -0.4 } : { expr: 'sly', L: 'hip', R: 'hip', look: 0.4 }; }
  else if (f >= 589 && f < 952) { ro = { expr: f < 735 ? 'determined' : 'sly', L: 'reach', R: 'reach', look: 0.3 }; }
  else if (f >= 952 && f < 1084) { rp = RS; ro = f < 981 ? { expr: 'determined', L: 'reach', R: 'hip', look: 0.7 } : { expr: 'smile', L: 'hip', R: 'chin', look: 0.8 }; }
  else if (f >= 1084 && f < 1148) { rp = RO; ro = { expr: 'proud', L: 'hip', R: 'show', look: 0.6 }; }
  else if (f >= 1241 && f < 1299) { rp = [0.3, 0, -1.45]; ro = { expr: 'smile', L: 'reach', R: 'hip', look: 0.7 }; }
  else if (f >= 1550 && f < 1674) { rp = RF; ro = f < 1609 ? { expr: 'determined', L: 'reach', R: 'reach', look: 0.2 } : f < 1641 ? { expr: 'determined', L: 'lift', R: 'lift', look: 0.1 } : { expr: 'grin', L: 'up', R: 'up', look: 0.4 }; if (f >= 1641 && f < 1655) rx = { dy: 0.05 }; }
  else if (f >= 1674 && f < 1808) { rp = RF; ro = { expr: 'proud', L: 'hip', R: 'show', look: 0.5, headTilt: 3 }; }
  if (ro) out.push(R_(T, 'rosalie', life(f, 7, ro), rp, { s: 0.9, ground: 0, ...rx }));

  // ---------------- Armand ----------------
  let ar = null, ap = A0, arx = {}, outfit = 'armand', sit = false;
  if (f >= 275 && f < 329) ar = { expr: 'smug', L: 'hip', R: 'show', holdR: 'carnet', look: 0.8, headTilt: 4 };
  else if (f >= 329 && f < 376) { ar = f < 349 ? { expr: 'sly', L: 'up', R: 'hip', look: 0.9 } : { expr: 'smug', L: 'hip', R: 'show', holdR: 'carnet', look: 0.9 }; }
  else if (f >= 376 && f < 428) { ar = { expr: 'smug', L: 'hip', R: 'point', look: 0.9, headTilt: 5 }; arx = { roll: -0.03 }; }
  else if (f >= 428 && f < 458) { ar = { expr: 'laugh', L: 'belly', R: 'show', holdR: 'carnet', look: 0.8 }; arx = laugh(f); }
  else if (f >= 667 && f < 735) { ap = [-1.0, 0, 0.3]; ar = { expr: 'laugh', L: 'belly', R: 'up', look: 0.6 }; arx = laugh(f); }
  else if (f >= 735 && f < 799) { ap = AP; ar = { expr: 'smug', L: 'hip', R: f % 24 < 12 ? 'show' : 'reach', holdR: 'brush', look: 0.9, headTilt: 4 }; }
  else if (f >= 799 && f < 1084) {
    ap = ASIT; sit = true; outfit = f >= 881 ? 'armandN' : 'armand';
    ar = f < 842 ? { expr: 'smug', L: 'hip', R: 'hip', look: 0.2 } : f < 881 ? { expr: 'smug', L: 'cross', R: 'cross', look: -0.4, headTilt: 4 } : f < 907 ? { expr: 'grin', L: 'up', R: 'show', holdR: 'fork', look: -0.5 } : { expr: 'smug', L: 'hip', R: 'show', holdR: 'fork', look: -0.5, headTilt: 5 };
  }
  else if (f >= 1808 && f < 1943) {
    ap = ASIT; sit = true; outfit = f < 1892 ? 'armandN' : 'armand';
    ar = f < 1830 ? { expr: 'smug', L: 'hip', R: 'show', holdR: 'fork', look: -0.5 } : f < 1857 ? { expr: 'squint', L: 'hip', R: 'show', holdR: 'fork', look: -0.6 } : f < 1892 ? { expr: 'shock', L: 'hang', R: 'up', holdR: 'fork', look: -0.4 } : { expr: 'dazed', L: 'hang', R: 'up', holdR: 'fork', look: -0.3, headTilt: 4 };
    arx = f >= 1857 ? tremble(f, 0.006, 3) : {};
  }
  if (ar) out.push(R_(T, outfit, life(f, 13, ar), ap, { s: 1.04, ground: 0, ...(sit ? { sit: true } : {}), ...arx }));

  // ---------------- le public ----------------
  if (f >= 667 && f < 735) out.push(...crowd(T, f, { ...CROWD, center: [-0.2, 0, -0.4], n: 4, w: 2.6, d: 0.6, exprs: ['laugh', 'grin', 'smile'], arms: ['point', 'belly', 'point'], cheer: 0 }));
  if (f >= 799 && f < 952) { out.push(...crowd(T, f, { ...CROWD, center: [2.6, 0, 3.0], n: 6, w: 2.6, d: 1.4, exprs: ['smile', 'grin'], arms: ['hang', 'wave'] })); out.push(...crowd(T, f, { ...CROWD, seed: 6, center: [-3.7, 0, 3.4], n: 3, w: 1.6, d: 1.0, exprs: ['smile', 'grin'], arms: ['hang', 'belly'] })); }
  if (f >= 1550 && f < 1808) { const sh = f >= 1641; out.push(...crowd(T, f, { ...CROWD, seed: 7, center: [0.7, 0, -0.5], n: 6, w: 2.2, d: 1.3, exprs: sh ? ['shock', 'grin', 'laugh'] : ['smile', 'nervous'], arms: sh ? ['up', 'head', 'wave'] : ['hang', 'chin'], cheer: sh ? 0.5 : 0 })); out.push(...crowd(T, f, { ...CROWD, seed: 8, center: [-4.1, 0, -0.6], n: 3, w: 1.2, d: 1.0, exprs: sh ? ['shock', 'laugh'] : ['smile'], arms: sh ? ['up', 'head'] : ['hang'], cheer: sh ? 0.5 : 0 })); }
  return out;
};
export const fxAt = (f, T) => [];
