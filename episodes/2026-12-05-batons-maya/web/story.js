// « Les bâtons rouges de Maya » (Vie quotidienne, fiction) — 69,9 s, 30 fps, 2098 images. Cadres calés sur phrases.json (whisper).
// Monde : web/world.js. VILLAGE x -40..75 (route le long de x, fossé côté fond), CUISINE x = 300.
// Héroïne : Maya (bonnet jaune, manteau turquoise, écharpe rouge). Moqueur : Gaston (bonnet brun, écharpe jaune, moustache grise).
// Plant : le gros thermos rouge (phrase 6, ~15 s, plan rapproché dans la cuisine) -> retour (phrase 15, ~63 s, même cadrage, tendu à Gaston).
import { M as E, frameOn, frameTwo, clamp, lerp, ramp, idle, blinkAt, q, calm, crane, follow, transition, shake, tremble, crowd, posesAt } from '../motion.js';
import { mood, blendMood } from '../moods.js';
export const FPS = 30, TOTAL = 2098, DECK = 0;
export const LOOP_NOTE = 'la fin revient au bâton rouge frappé dans la neige (même cadre que l\'image 0)';
export const SHOTS = [
  { id: 'accroche', a: 0, b: 75 }, { id: 'rue', a: 76, b: 124 }, { id: 'decor', a: 125, b: 264 }, { id: 'moqueur', a: 265, b: 400 },
  { id: 'silence', a: 401, b: 455 }, { id: 'thermos', a: 456, b: 525 }, { id: 'lendemain', a: 526, b: 648 }, { id: 'tracteur', a: 649, b: 781 },
  { id: 'village', a: 782, b: 911 }, { id: 'pari', a: 912, b: 1065 }, { id: 'ciel', a: 1066, b: 1208 }, { id: 'explication', a: 1209, b: 1427 },
  { id: 'batons', a: 1428, b: 1558 }, { id: 'tempete', a: 1559, b: 1789 }, { id: 'secours', a: 1790, b: 1943 }, { id: 'porte', a: 1944, b: 2011 }, { id: 'fin', a: 2012, b: 2097 },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

// ---------- lumière ----------
const JOUR = mood('jour'), DORE = mood('dore'), SOIR = mood('soir'), FROID = mood('froid'), EXPL = mood('explication'), TEMP = mood('tempete');
const WHITE = mood('explication', { fog: '#dfe6fa', fogNear: 3, fogFar: 20, sky: '#dfe6fa', skyTop: '#c4d0f2', skyHor: '#e6ecfc', exposure: 1.18, sat: 1.05 });
const GREY = blendMood(FROID, TEMP, 0.45);
export const lightFor = (S, f) => {
  if (f < 20) return blendMood(DORE, JOUR, ramp(f, 0, 20));
  if (f < 782) return JOUR;
  if (f < 1066) return blendMood(JOUR, SOIR, ramp(f, 782, 810));
  if (f < 1209) return blendMood(SOIR, GREY, ramp(f, 1066, 1110));
  if (f < 1428) return blendMood(blendMood(GREY, EXPL, ramp(f, 1209, 1222)), WHITE, ramp(f, 1222, 1262));
  if (f < 1559) return blendMood(WHITE, EXPL, ramp(f, 1470, 1540));
  if (f < 1879) return blendMood(EXPL, TEMP, ramp(f, 1559, 1580));
  if (f < 1944) return blendMood(TEMP, DORE, ramp(f, 1879, 1905));
  return DORE;
};

// ---------- positions ----------
const HX = -6.6, HZ = 0.35;                       // le bâton de l'accroche (index 1)
const MAYA0 = [HX - 0.3, 0, HZ + 0.05];
const MS = [6.5, 0, 0.5], GT = [12.4, 0.25, -3.9];  // Maya au bord de la route, Gaston sur la terrasse
const KIT = [300, 0, 0], MK_ = [300, 0, -0.95], THX = [299.85, 0.98, 0.05], BAGX = [300.55, 1.02, 0.05];
const SX = (i) => -9 + i * 2.4;
const GROUND = [20.0, 0, 0.3];
const hitTop = (f) => { const k = Math.floor(f / 18), t = (f % 18) / 18; return 1.12 - 0.045 * Math.min(k, 3) - 0.1 * ramp(t, 0, 0.12) * (1 - ramp(t, 0.12, 0.35)); };
// tracteur
const tractor = (f) => {
  if (f >= 649 && f < 782) return { x: 20.0, y: 0, z: 0.3, yaw: 0, roll: 0, pitch: 0, spin: 0 };
  if (f >= 1559 && f < 1944) {
    if (f < 1620) return { x: 8, y: 0, z: 0.4, yaw: 0, roll: 0, pitch: 0, spin: 0 };
    const k = ramp(f, 1620, 1712), s = E.smooth(k), x = 8 + 17 * (1 - (1 - k) * (1 - k));
    const zig = Math.sin(k * 11) * (0.9 * (1 - 0.3 * k)), yawZ = Math.cos(k * 11) * 0.28;
    const slide = E.smooth(ramp(f, 1700, 1735));
    return { x: x + 0.7 * slide, y: -0.34 * slide, z: 0.4 + zig - 1.6 * slide, yaw: yawZ * (1 - slide) - 0.3 * slide, roll: -0.3 * slide + 0.03 * Math.sin(f * 0.8) * (1 - slide), pitch: 0.06 * slide, spin: x * 1.0 };
  }
  return null;
};
const seatOf = (T) => [T.x - 0.1, T.y + 1.12, T.z];
const hands = (x, z) => [x + 0.62, 0.9, z + 0.3];
const mayaXAt = (f) => {
  if (f >= 526 && f < 649) return 37.0 + 14.0 * E.smooth(ramp(f, 526, 622));
  return 0;
};
const mayaWalk = (f) => (f < 1790 ? 0 : lerp(4.0, 23.2, E.smooth(ramp(f, 1790, 1878))));
const thermosAt = (f) => {
  if (f >= 456 && f < 526) { const a = E.smooth(ramp(f, 466, 484)), b = E.smooth(ramp(f, 484, 500)); return [lerp(THX[0], BAGX[0], a), lerp(THX[1], THX[1] + 0.25, ramp(f, 466, 476)) * (1 - b) + lerp(1.02, 1.0, b) * b, lerp(THX[2], BAGX[2] + 0.02, a), 0.0]; }
  if (f >= 1790 && f < 1944) { const x = mayaWalk(f), g = tractor(1800); return f < 1879 ? [x + 0.5, 0.88, 0.95] : [x + 0.72, 0.9, 0.95]; }
  return null;
};
const bundleAt = (f) => (f >= 1944 ? (f < 2012 ? [-15.1, 0.55, -2.15, 0.12] : [HX + 0.75, 0.0, HZ + 0.4, 0.12]) : null);

export const worldAt = (f) => {
  const S = { lampes: 1 };
  // bâtons
  if (f < 76) { S.sticks = 20; S.skip = 1; S.hit = [SX(1), HZ, hitTop(f)]; S.hitK = Math.max(0, 1 - ((f % 18) / 6)); }
  else if (f < 526) S.sticks = 20;
  else if (f < 622) S.sticks = 20 + 6 * ramp(f, 530, 616);
  else if (f < 1209) S.sticks = 26;
  else if (f < 1428) S.sticks = 0;
  else S.sticks = 26;
  if (f >= 1209 && f < 1428) S.sticks = f >= 1360 ? 0 : 0;
  if (f >= 1428 && f < 1480) S.sticks = 26;
  if (f >= 2046) { S.sticks = 26; S.skip = 1; S.hit = [SX(1), HZ, hitTop(f - 2040)]; S.hitK = Math.max(0, 1 - (((f - 2040) % 18) / 6)); }
  S.fdoor = f < 1992 ? (f >= 1944 ? 0 : 0) : E.smooth(ramp(f, 1992, 2008));
  if (f >= 1944 && f < 2012) S.fdoor = f < 1990 ? 0 : E.smooth(ramp(f, 1990, 2004));
  const T = tractor(f); if (T) S.tractor = T;
  const th = thermosAt(f); if (th) S.thermos = th;
  const bu = bundleAt(f); if (bu) S.bundle = bu;
  return S;
};

// ---------- caméras ----------
const TC = (p) => ({ pos: [p[0] + 0.32, p[1] + 0.62, p[2] + 1.95], look: [p[0], p[1] + 0.32, p[2]], fov: 36, dist: 2.0 });
const HITCAM = { pos: [HX + 0.35, 0.92, HZ + 1.55], look: [HX, 0.78, HZ], fov: 40, dist: 1.6 };
const CAMS = [
  { f: 0, ...HITCAM, punch: [20, 38, 56] },
  // 76 : la rue entière, les bâtons s'éloignent
  { f: 76, pos: [-4.5, 1.1, 5.8], look: [14, 0.9, -1.6], fov: 50, dist: 20, move: 8 },
  { f: 104, pos: [4.0, 1.4, 5.6], look: [22, 0.9, -1.6], fov: 50, dist: 20, move: 18 },
  // 125 : Maya (10 ans) au bord de la route
  { f: 125, ...frameOn(MS, { headW: 0.36, yaw: 12, low: 6 }), move: 10 },
  { f: 183, pos: [9.0, 1.3, 6.2], look: [14, 0.5, -2.8], fov: 46, dist: 9, move: 14 },
  // 265 : Gaston sur sa terrasse
  { f: 265, ...frameOn(GT, { headW: 0.36, yaw: -10, low: 14 }), move: 10 },
  { f: 335, ...frameTwo(MS, GT, { headW: 0.13, yaw: 6, low: 4 }), move: 12 },
  { f: 373, ...frameOn(GT, { headW: 0.62, yaw: -6, low: 8, frameY: 0.44 }), move: 6, punch: [380] },
  { f: 401, ...frameOn(MS, { headW: 0.44, yaw: 8, low: 4, frameY: 0.44 }), move: 8 },
  // 456 : cuisine, le thermos (plant)
  { f: 456, ...TC(THX), cut: true },
  { f: 506, ...frameOn(MK_, { headW: 0.36, yaw: 6, low: 6 }), move: 10 },
  // 526 : le lendemain, elle plante vers le pont (suivi dans le montage)
  { f: 526, ...frameOn([37.5, 0, 0.5], { headW: 0.32, yaw: 16, low: 6 }), cut: true },
  { f: 622, ...frameOn([51.2, 0, 0.5], { headW: 0.3, yaw: -16, low: 6 }), move: 12 },
  // 649 : Gaston sur le tracteur
  { f: 649, ...frameOn(seatOf({ x: 20, y: 0, z: 0.3 }), { headW: 0.4, yaw: -8, low: 16, sit: true }), move: 8 },
  { f: 700, ...frameOn(seatOf({ x: 20, y: 0, z: 0.3 }), { headW: 0.62, yaw: 6, low: 10, frameY: 0.44, sit: true }), move: 8, punch: [706] },
  { f: 740, pos: [23, 1.2, 6.4], look: [20, 1.4, -0.5], fov: 42, dist: 7, move: 12 },
  // 782 : le soir, la place
  { f: 782, ...frameTwo([30, 0, 0.5], [27.6, 0, 0.7], { headW: 0.2, yaw: -12, low: 8, dutch: 3 }), move: 10 },
  { f: 835, ...frameOn([30, 0, 0.5], { headW: 0.44, yaw: -8, low: 10 }), move: 8, punch: [846] },
  { f: 880, pos: [31, 1.5, 7.4], look: [30, 1.0, -3.4], fov: 46, dist: 11, move: 12 },
  // 912 : le pari
  { f: 912, ...frameOn([30, 0, 0.5], { headW: 0.4, yaw: 14, low: 12 }), move: 8 },
  { f: 960, ...frameOn([30, 0, 0.5], { headW: 0.32, yaw: -10, low: 8 }), move: 10 },
  { f: 1000, ...frameOn([30, 0, 0.5], { headW: 0.62, yaw: 4, low: 6, frameY: 0.44 }), move: 6, punch: [1010] },
  // 1066 : Maya regarde le ciel
  { f: 1066, ...frameOn([27.4, 0, 0.7], { headW: 0.4, yaw: 10, low: 6, frameY: 0.44 }), move: 8 },
  { f: 1120, ...frameOn([27.4, 0, 0.7], { headW: 0.3, yaw: 8, low: 26, dutch: 4, frameY: 0.28 }), move: 16 },
  // 1209 : « Tu vois, » tout est blanc
  { f: 1209, pos: [14, 1.5, 9], look: [20, 1.0, -2], fov: 48, dist: 10, cut: true },
  { f: 1262, ...frameOn([18, 0, 0.8], { headW: 0.2, yaw: -8, low: 6 }), move: 12 },
  { f: 1315, ...frameOn([18, 0, 0.8], { headW: 0.44, yaw: 6, low: 6, frameY: 0.44 }), move: 8 },
  { f: 1360, ...frameOn([18, 0, 0.8], { headW: 0.3, yaw: -18, low: 8, dutch: 4 }), move: 10 },
  // 1428 : le bâton rouge dans le blanc, puis la rangée
  { f: 1428, pos: [14.8, 1.0, 1.6], look: [14.4, 0.9, -1.9], fov: 40, dist: 3.6, cut: true },
  { f: 1480, pos: [6, 1.6, 4.6], look: [22, 0.8, -1.9], fov: 48, dist: 18, move: 16 },
  { f: 1520, pos: [10, 1.4, 5.2], look: [26, 0.8, -1.9], fov: 48, dist: 18, move: 14 },
  // 1559 : la tempête
  { f: 1559, pos: [9, 2.0, 7.8], look: [14, 1.2, -1.5], fov: 48, dist: 10, cut: true },
  { f: 1700, pos: [23, 1.6, 6.8], look: [20, 1.2, -1.2], fov: 46, dist: 8, move: 14 },
  { f: 1736, pos: [26.5, 1.1, 5.4], look: [25.6, 1.4, -1.2], fov: 44, dist: 6.5, move: 6 },
  // 1790 : Maya arrive, thermos
  { f: 1790, ...frameOn([5, 0, 0.9], { headW: 0.34, yaw: 12, low: 6 }), cut: true },
];
const FOLLOW = (f) => follow((ff) => [mayaWalk(ff) + 0.2, 0, 0.9], f, { headW: 0.3, yaw: 12, lag: 6, lead: 0.5 });
const base = (f) => {
  if (f >= 526 && f < 622) return follow((ff) => [mayaXAt(ff) + 0.4, 0, 0.5], f, { headW: 0.3, yaw: 18, lag: 6, lead: 0.6 });
  if (f >= 1559 && f < 1736) { const T0 = tractor(f); return { pos: [T0.x + 1.5, 1.5, 6.4], look: [T0.x + 0.6, 1.3, T0.z], fov: 44, dist: 6.6 }; }
  if (f >= 1790 && f < 1870) return FOLLOW(f);
  if (f >= 1870 && f < 1944) return { ...TC([mayaWalk(1878) + 0.72, 0.9, 0.95]), move: 0 };
  if (f >= 1944 && f < 1990) return frameOn([-15.6, 0.0, -2.0], { headW: 0.4, yaw: 10, low: 6 });
  if (f >= 1990 && f < 2012) return frameOn([-15.6, 0.0, -2.0], { headW: 0.3, yaw: -12, low: 8 });
  if (f >= 2012 && f < 2046) return { pos: [-15.2, 1.15, -0.1], look: [-15.1, 0.55, -2.15], fov: 38, dist: 2.2 };
  if (f >= 2046) return HITCAM;
  return calm(CAMS, f);
};
const TRS = [[456, 'whip', 1], [526, 'whip', -1], [1944, 'push', 1], [2012, 'whip', -1], [2046, 'push', 1]];
export const camAt = (f) => {
  for (const [b, type, dir] of TRS) if (f >= b - 8 && f < b + 6) return transition(type, base(b - 9), base(b + 6), f, b - 8, 14, { dir });
  let c = base(f);
  if (f >= 1700 && f < 1736) c = shake(c, f, 1716, 0.09, 14);
  return f >= 1736 && f < 1750 ? shake(c, f, 1736, 0.07, 12) : c;
};
export const dofAt = (f) => { const C = camAt(f); const d = C.dist ?? Math.hypot(C.pos[0] - C.look[0], C.pos[1] - C.look[1], C.pos[2] - C.look[2]); return { focus: d, cinf: shotAt(f).id === 'rue' || shotAt(f).id === 'decor' ? 1 : 3 }; };

// ---------- effets 3D ----------
export const envAt = (f) => {
  if (f < 76) return { snow: 0.55, wind: [3, 0.6], motes: 0.05 };
  if (f >= 456 && f < 526) return { motes: 0.12 };
  if (f >= 1066 && f < 1209) return { snow: 0.18, wind: [1.5, 0.2] };
  if (f >= 1209 && f < 1559) return { snow: f < 1400 ? 0.3 : 0.2, wind: [1.5, 0.3] };
  if (f >= 1559 && f < 1879) {
    const s = { snow: 1.0, wind: [9, 1.5] };
    if (f >= 1700 && f < 1790) s.spray = [{ at: [25.6, 0.2, -1.2], f0: 1722, n: 24, power: 1.4, col: '#ffffff' }];
    return s;
  }
  if (f >= 1879 && f < 1944) return { snow: 0.25, wind: [3, 0.5], smoke: [{ at: [mayaWalk(1878) + 0.72, 1.55, 0.95], f0: 1879, f1: 1944, rate: 0.5, col: '#ffffff', size: 0.18, rise: 0.6 }] };
  if (f >= 2012) return { snow: 0.4, wind: [3, 0.6] };
  return { snow: f < 782 ? 0.1 : 0.15, wind: [1, 0.2] };
};

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.maya = { tunic: '#1ea6b4', skin: '#f0c8a0', hat: 'bonnet', hatCol: '#f2c230', scarf: '#e0343a', hair: '#5a3220', brows: '#5a3220', mop: 'mop', buttons: true, cuffs: '#fff4d0', head: 1.1, legs: 0.85 };
  O.gaston = { tunic: '#6a7a3a', skin: '#e0a878', hat: 'bonnet', hatCol: '#8a3a2a', scarf: '#f2c230', hair: '#a8a8a8', brows: '#9a9a9a', moustache: '#a8a8a8', stout: true, buttons: true, belt: true, cuffs: '#f2c230', head: 1.05 };
  O.vA = { tunic: '#7a5aa0', skin: '#f0c8a0', hair: '#8a4a2a', brows: '#8a4a2a', mop: 'mop', hat: 'bonnet', hatCol: '#e8872a' };
  O.vB = { tunic: '#e8872a', skin: '#c88a5a', hair: '#2a1a14', brows: '#2a1a14', mop: 'spiky', stout: true, scarf: '#fff4d0' };
  O.vC = { tunic: '#d86a9a', skin: '#e8b890', hair: '#4a2a18', brows: '#4a2a18', mop: 'quiff', hat: 'bonnet', hatCol: '#3f9ad8' };
  O.vD = { tunic: '#2f6fb8', skin: '#a8764a', hair: '#1a1210', brows: '#1a1210', mop: 'mop', scarf: '#f2c230' };
  O.vE = { tunic: '#8aa83a', skin: '#f0c8a0', hair: '#c8883a', brows: '#c8883a', mop: 'spiky', hat: 'bonnet', hatCol: '#e0343a' };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), tilt: q(I.tilt, 0), headTilt: q(I.headTilt, 0), ...o }; };
const step = (f, k = 0.08) => q((f * k) % 1, 2);
const laugh = (f) => ({ dy: Math.abs(Math.sin(f * 0.5)) * 0.03, roll: Math.sin(f * 0.5) * 0.04, marks: false });

export const actorsAt = (f, T) => {
  const out = [];
  // ---------------- Maya ----------------
  let ma = null, mo = {}, mex = {};
  if (f < 76) { ma = MAYA0; mo = { expr: 'determined', ...posesAt([[0, 'reach', 'lift'], [18, 'lift', 'reach'], [36, 'reach', 'lift'], [54, 'lift', 'reach']], f), look: 0.8 }; mex = { dy: Math.abs(Math.sin(f * 0.17)) * 0.03, roll: -0.04 }; }
  else if (f < 125) { ma = [3.6 + 3 * ramp(f, 76, 124), 0, 0.6]; mo = { expr: 'determined', L: 'carry', R: 'carry', look: 0.5, step: step(f, 0.08) }; }
  else if (f < 265) { ma = MS; mo = f < 183 ? { expr: 'determined', L: 'hip', R: 'point', look: 0.2, headTilt: 3 } : { expr: 'determined', L: 'hang', R: 'hang', look: 0.5 }; }
  else if (f < 373) { ma = MS; mo = { expr: 'deadpan', L: 'hang', R: 'hang', look: 0.6 }; }
  else if (f < 456) { ma = MS; mo = f < 401 ? { expr: 'deadpan', L: 'hang', R: 'hang', look: 0.6 } : { expr: 'stubborn', L: 'cross', R: 'cross', look: -0.3 }; }
  else if (f < 526) {
    ma = MK_; const a = ramp(f, 462, 480);
    mo = f < 466 ? { expr: 'determined', L: 'hang', R: 'reach', look: 0.5 } : f < 500 ? { expr: 'determined', L: 'reach', R: 'reach', look: 0.5, headTilt: -2 } : { expr: 'proud', L: 'hip', R: 'hip', look: 0.2 };
  }
  else if (f < 649) { const x = mayaXAt(f); ma = [x, 0, 0.6]; mo = f < 622 ? { expr: 'determined', ...(f % 24 < 12 ? { L: 'reach', R: 'carry' } : { L: 'carry', R: 'reach' }), look: 0.6, step: step(f, 0.1) } : { expr: 'determined', L: 'hip', R: 'hip', look: 0.6 }; }
  else if (f >= 1066 && f < 1209) { ma = [27.4, 0, 0.7]; mo = f < 1090 ? { expr: 'deadpan', L: 'hang', R: 'hang', look: 0.1 } : { expr: 'determined', L: 'hang', R: 'hang', look: -0.2, headTilt: -6 }; }
  else if (f >= 1790 && f < 1944) {
    const x = mayaWalk(f); ma = [x, 0, 0.95];
    mo = f < 1870 ? { expr: 'determined', L: 'carry', R: 'carry', look: 0.6, step: step(f, 0.1) } : { expr: 'smile', L: 'hip', R: 'show', look: 0.7, headTilt: 2 };
  }
  else if (f >= 1990 && f < 2012) { ma = [-15.8, 0, -3.6]; mo = { expr: 'smile', L: 'hip', R: 'hip', look: 0.2 }; }
  if (ma) out.push(R_(T, 'maya', life(f, 7, mo), ma, { s: 0.85, ground: ma[1], ...mex }));

  // ---------------- Gaston ----------------
  let ga = null, go = {}, gex = {}, sit = false;
  if (f >= 265 && f < 373) { ga = GT; go = f < 335 ? { expr: 'smug', L: 'hip', R: 'show', holdR: 'mug', look: 0.7, headTilt: 5 } : { expr: 'sly', L: 'hip', R: 'show', holdR: 'mug', look: 0.8 }; gex = { roll: -0.03 }; }
  else if (f >= 373 && f < 456) { ga = GT; go = f < 401 ? { expr: 'laugh', L: 'belly', R: 'show', holdR: 'mug', look: 0.8 } : { expr: 'smug', L: 'cross', R: 'cross', look: 0.7, headTilt: 4 }; gex = f < 401 ? laugh(f) : {}; }
  else if (f >= 649 && f < 782) { const T0 = tractor(f); ga = seatOf(T0); sit = true; go = f < 700 ? { expr: 'smug', L: 'hip', R: 'hip', look: 0.4 } : { expr: 'laugh', L: 'up', R: 'up', look: 0.8 }; gex = f >= 700 ? { ...laugh(f), dy: 0 } : {}; }
  else if (f >= 782 && f < 912) { ga = [30, 0, 0.5]; go = f < 835 ? { expr: 'grin', L: 'up', R: 'point', look: -0.2 } : { expr: 'laugh', L: 'belly', R: 'point', look: 0.8 }; gex = f >= 835 ? laugh(f) : {}; }
  else if (f >= 912 && f < 1066) { ga = [30, 0, 0.5]; go = f < 960 ? { expr: 'sly', L: 'hip', R: 'show', holdR: 'tool', look: 0.6 } : f < 1000 ? { expr: 'smug', L: 'belly', R: 'show', holdR: 'tool', look: -0.5, headTilt: 5 } : { expr: 'laugh', L: 'belly', R: 'show', holdR: 'tool', look: 0.4 }; gex = f >= 1000 ? laugh(f) : {}; }
  else if (f >= 1209 && f < 1428) { ga = [18, 0, 0.8]; go = f < 1262 ? { expr: 'smug', L: 'hip', R: 'hip', look: -0.2 } : f < 1360 ? { expr: 'squint', L: 'up', R: 'hang', look: -0.5 } : { expr: 'nervous', L: 'reach', R: 'head', look: 0.4 }; gex = f >= 1360 ? tremble(f, 0.006, 2) : {}; }
  else if (f >= 1559 && f < 1944) {
    const T0 = tractor(Math.min(f, 1900)); ga = seatOf(T0); sit = true;
    go = f < 1620 ? { expr: 'determined', L: 'push', R: 'push', look: 0.4 } : f < 1700 ? { expr: 'nervous', L: 'flail', R: 'flail', look: 0.3, wv: f * 0.3 } : f < 1790 ? { expr: 'shock', L: 'head', R: 'head', look: 0.5 } : f < 1879 ? { expr: 'dazed', L: 'hang', R: 'hang', look: 0.6 } : { expr: 'dazed', L: 'hang', R: 'show', look: 0.6, headTilt: 4 };
    gex = f >= 1700 ? tremble(f, 0.008, 3) : {};
  }
  else if (f >= 1944 && f < 2012) { ga = [-15.2, 0, -2.0]; go = f < 1968 ? { expr: 'nervous', L: 'hang', R: 'hang', look: -0.5, headTilt: 3 } : f < 1990 ? { expr: 'pained', L: 'hang', R: 'push', look: -0.4 } : { expr: 'dazed', L: 'hang', R: 'hang', look: -0.3, headTilt: 4 }; gex = f >= 1968 && f < 1990 ? { dx: (f % 8 < 3 ? 0.03 : 0) } : {}; }
  else if (f >= 2012 && f < 2046) { ga = [-15.6, 0, -1.6]; go = { expr: 'pained', L: 'show', R: 'hang', look: 0.3 }; }
  else if (f >= 2046) { ga = [HX - 0.6, 0, HZ + 0.1]; go = { expr: 'pained', ...posesAt([[2046, 'reach', 'lift'], [2064, 'lift', 'reach'], [2082, 'reach', 'lift']], f), look: 0.8 }; gex = { dy: Math.abs(Math.sin(f * 0.17)) * 0.03, roll: -0.04 }; }
  if (ga) out.push(R_(T, 'gaston', life(f, 13, go), ga, { s: 1.06, ground: sit ? 0.0 : ga[1], ...(sit ? { sit: true, seat: false } : {}), ...gex }));

  // ---------------- les voisins (devant la clôture, derrière Gaston) ----------------
  if (f >= 782 && f < 1066) out.push(...crowd(T, f, { center: [30, 0, -2.6], n: f < 835 ? 4 : 9, w: 9, d: 1.4, outfits: ['vA', 'vB', 'vC', 'vD', 'vE'], exprs: f < 835 ? ['smile', 'grin'] : ['laugh', 'grin', 'smile'], seed: 3, cheer: f >= 835 ? 0.5 : 0, arms: ['hang', 'point', 'belly'] }));
  return out;
};
export const fxAt = (f, T) => [];
