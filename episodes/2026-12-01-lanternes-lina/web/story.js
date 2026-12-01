// « Lina et les lanternes » (fiction du quotidien) — 78,6 s, 30 fps, 2357 images. Cadres calés sur phrases.json (whisper).
// Monde : web/world.js (sentier le long de x, z ≈ -1,3 ; sept arbres x = -5,2 + 2,6 i ; escabeau x = 1,9 ; maison de Lina à x = -8,5 ; foot à x ≈ 12).
// Héroïne : Lina (8 ans, petite, tresses, pull moutarde). Moqueur : Hugo (15 ans, grand maigre, maillot rouge). Pas de figurants.
import { M as E, frameOn, frameTwo, clamp, lerp, ramp, idle, blinkAt, q, calm, crane, transition, shake, hop, tremble, fallOver, run, posesAt, fgCard } from '../motion.js';
import { mood, blendMood } from '../moods.js';
const TREE_X = (i) => -5.2 + 2.6 * i, LANT = (i) => [TREE_X(i) - 0.7, 2.15, -2.1], LADDER = [TREE_X(3) - 1.5, 0, -1.4];   // = world.js
export const FPS = 30, TOTAL = 2357, DECK = 0;
export const SHOTS = [
  { id: 'accroche', a: 0, b: 146 },      // Cette petite fille accroche des lanternes dans les arbres, en plein jour. Lina en a sept.
  { id: 'decor', a: 147, b: 335 },       // Son frère Hugo rentre du foot par le sentier... le lampadaire est cassé.
  { id: 'moqueur', a: 336, b: 438 },     // Hugo éclate de rire : « Tu éclaires qui ? Les écureuils ? »
  { id: 'monte1', a: 439, b: 583 },      // Lina ne répond pas. Elle monte sur l'escabeau et accroche la suivante.
  { id: 'monte2', a: 584, b: 837 },      // Le lendemain, ruban rouge. Hugo rit plus fort : « fête pour les hiboux ? »
  { id: 'monte3', a: 838, b: 1010 },     // Le surlendemain, caillou blanc. Hugo parie son dessert.
  { id: 'nuit', a: 1011, b: 1197 },      // Ce soir-là, le match dure, la nuit tombe, le courant saute.
  { id: 'perdu', a: 1198, b: 1427 },     // Hugo coupe par le sentier... ne retrouve plus la maison.
  { id: 'explication', a: 1428, b: 1824 },// Tu vois, ...
  { id: 'allume', a: 1825, b: 1926 },    // Lina les allume une par une, depuis la maison.
  { id: 'flammes', a: 1927, b: 2140 },   // Hugo lève la tête. Une flamme, puis une autre, puis sept...
  { id: 'boue', a: 2141, b: 2265 },      // Il arrive plein de boue, et Lina l'attend avec la dernière lanterne.
  { id: 'fin', a: 2266, b: 2356 },       // Et le lendemain, c'est Hugo qui tient l'escabeau.
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

// ---------- lumière : doré (accroche) -> jour -> soir -> nuit (courant coupé) -> bleu lumineux (« Tu vois, ») -> nuit chaude (lanternes) -> doré (le lendemain) ----------
const DORE = mood('dore'), JOUR = mood('jour'), SOIR = mood('soir'), NUIT = mood('nuit', { exposure: 1.25, gamma: 1.15 }), EXPL = mood('explication');
export const lightFor = (S, f) => {
  if (f < 90) return DORE;
  if (f < 336) return blendMood(DORE, JOUR, ramp(f, 90, 150));
  if (f < 584) return JOUR;
  if (f < 1011) return blendMood(JOUR, SOIR, ramp(f, 584, 1000));
  if (f < 1198) return blendMood(blendMood(SOIR, NUIT, ramp(f, 1030, 1105)), NUIT, ramp(f, 1105, 1130));
  if (f < 1428) return NUIT;
  if (f < 1825) return blendMood(NUIT, EXPL, ramp(f, 1428, 1448));
  if (f < 2266) return blendMood(EXPL, NUIT, ramp(f, 1825, 1850));
  return blendMood(NUIT, DORE, ramp(f, 2260, 2290));
};
const TINT = (f) => (f >= 1100 && f < 2266 ? '#cfd8ff' : f >= 1011 ? '#ffe0c8' : '#fff4e4');

// ---------- positions ----------
const LTOP = [LADDER[0], 1.25, -1.45];                          // sommet de l'escabeau
const LINA_G = [1.5, 0, -0.9], HUGO_A = [3.0, 0, -0.9], DOOR = [-8.5, 0, -4.2];
const PATH_Z = -1.3;
const linaPos = (f) => {
  if (f < 190) return { pos: LTOP, mode: 'hang' };
  if (f < 501) return { pos: LINA_G, mode: 'watch' };
  if (f < 548) { const k = E.smooth(ramp(f, 501, 548)); return { pos: [lerp(LINA_G[0], LTOP[0], k), lerp(0, 1.25, k), lerp(LINA_G[2], LTOP[2], k)], mode: 'climb' }; }
  if (f < 692) return { pos: LTOP, mode: f < 584 ? 'hang' : 'ribbon' };
  if (f < 838) return { pos: [lerp(LTOP[0], LINA_G[0], E.smooth(ramp(f, 692, 720))), lerp(1.25, 0, E.smooth(ramp(f, 692, 720))), lerp(LTOP[2], LINA_G[2], E.smooth(ramp(f, 692, 720)))], mode: 'watch' };
  if (f < 1011) return { pos: [0.9, 0, -1.0], mode: 'stone' };
  if (f < 1825) return null;
  if (f < 1927) return { pos: DOOR, mode: 'light' };
  if (f < 2141) return null;
  if (f < 2266) return { pos: DOOR, mode: 'wait' };
  return { pos: LTOP, mode: 'hang2' };
};
const hugoPos = (f) => {
  if (f < 195) return null;
  if (f < 336) { const k = E.smooth(ramp(f, 195, 330)); return { pos: [lerp(14, 3.0, k), 0, lerp(-1.3, -0.9, k)], mode: k < 1 ? 'walk' : 'stand' }; }
  if (f < 1011) return { pos: f < 916 ? HUGO_A : [2.6, 0, -0.8], mode: f < 439 ? 'laugh' : f < 584 ? 'smirk' : f < 838 ? 'laugh2' : 'bet' };
  if (f < 1102) return { pos: [12.4, 0, -1.4], mode: 'match' };
  if (f < 1198) return { pos: [12.4, 0, -1.4], mode: 'dark' };
  if (f < 1262) { const k = ramp(f, 1198, 1262); return { pos: [lerp(12.4, 8.6, k), 0, PATH_Z], mode: 'run' }; }
  if (f < 1342) { const k = ramp(f, 1262, 1342); return { pos: [lerp(8.6, 7.2, k), 0, PATH_Z], mode: 'grope' }; }
  if (f < 1428) return { pos: [7.2, 0, PATH_Z], mode: f < 1396 ? 'fall' : 'lost' };
  if (f < 1927) return { pos: [7.2, 0, PATH_Z], mode: f < 1584 ? 'lost' : 'blind' };
  if (f < 1990) return { pos: [7.2, 0, PATH_Z], mode: 'look' };
  if (f < 2141) { const k = ramp(f, 1990, 2141); return { pos: [lerp(7.2, -7.3, k), 0, lerp(PATH_Z, -3.6, E.smooth(ramp(f, 2060, 2141)))], mode: 'walkhome' }; }
  if (f < 2266) return { pos: [-7.3, 0, -3.6], mode: 'muddy' };
  return { pos: [LADDER[0] - 0.1, 0, -0.9], mode: 'holdladder' };
};
const hugoRoll = (f) => (f >= 1342 && f < 1396 ? fallOver(f, 1342, -1, 10) : f >= 1396 && f < 1416 ? { roll: lerp(-1.45, 0, E.smooth(ramp(f, 1396, 1416))), dy: 0, sx: 1, sy: 1 } : {});

export const worldAt = (f) => {
  const hung = f < 147 ? [0, 0, 0, 1, 0, 0, 0] : [0, 1, 2, 3, 4, 5, 6].map((i) => (i === 3 ? 1 : clamp((f - (150 + [2, 0, 1, 0, 3, 4, 5][i] * 6 + i * 2)) / 10)));
  const ribbons = f < 640 ? 0 : 7, stones = f < 884 ? 0 : 7;
  const T0 = [1690, 1745, 1840, 1880, 1925, 1975, 2030];
  const lit = T0.map((t) => (f < 2266 ? clamp((f - t) / 8) : clamp(1 - (f - 2266) / 20)));
  const win = f < 1108 ? 1 : f < 1118 ? 0.7 : 0;
  const H = hugoPos(f);
  let ball = null;
  if (H && H.mode === 'walk') ball = [H.pos[0] - 0.3, 0.95, H.pos[2] + 0.1];
  else if (H && (H.mode === 'match' || H.mode === 'dark')) ball = [H.pos[0] - 0.5 - 0.5 * Math.abs(Math.sin(f * 0.18)), 0.16 + 0.5 * Math.abs(Math.sin(f * 0.18)) * 0.6, H.pos[2] + 0.2];
  else if (f >= 1198 && f < 1262) ball = null;
  return { hung, ribbons, stones, lit, win, sway: f < 336 ? 0.09 : 0.04, big: f < 40 || f >= 2300, bigI: 3, ball };
};

// ---------- caméras ----------
const HERO0 = { pos: [2.45, 2.2, -0.2], look: [1.9, 2.15, -2.1], fov: 38, dist: 2 };
const LIN_TOP = (o) => frameOn(LTOP, { s: 0.8, frameY: 0.42, ...o });
const HUGO = (at, o) => frameOn(at, { s: 1.1, frameY: 0.42, ...o });
const CRANE = (f) => crane([2.6, 0, -2.2], f, 147, 189, { from: { r: 24, h: 7, yaw: -22, lookUp: 1.8 }, to: { r: 9, h: 1.8, yaw: 14, lookUp: 1.4 }, fov: 44 });
const CAMS = [
  { f: 0, ...HERO0, punch: [14] },
  { f: 34, ...LIN_TOP({ headW: 0.4, yaw: 16, low: 10 }), move: 16 },
  { f: 100, ...CRANE(147), move: 20 },
  { f: 336, ...HUGO(HUGO_A, { headW: 0.42, yaw: -14, low: 14 }), cut: true },
  { f: 386, ...HUGO(HUGO_A, { headW: 0.6, yaw: -8, low: 6, frameY: 0.44 }), move: 6, punch: [418] },
  { f: 439, ...frameOn(LINA_G, { s: 0.8, headW: 0.42, yaw: 14, frameY: 0.42, low: 4 }), move: 10 },
  { f: 501, pos: [1.0, 0.9, 1.6], look: [LADDER[0], 1.1, -1.4], fov: 44, dist: 3, move: 10 },
  { f: 550, ...LIN_TOP({ headW: 0.36, yaw: -14, low: 8 }), move: 10 },
  { f: 584, ...LIN_TOP({ headW: 0.3, yaw: 20, low: 12 }), move: 8 },
  { f: 640, pos: [2.5, 2.0, -0.7], look: [1.9, 2.05, -2.1], fov: 33, dist: 1.6, move: 12 },
  { f: 692, ...HUGO(HUGO_A, { headW: 0.44, yaw: 12, low: 12 }), move: 8 },
  { f: 751, ...HUGO(HUGO_A, { headW: 0.58, yaw: 6, low: 4, frameY: 0.44 }), move: 6, punch: [770] },
  { f: 838, ...frameOn([0.9, 0, -1.0], { s: 0.8, headW: 0.4, yaw: -14, frameY: 0.42, low: 6 }), move: 10 },
  { f: 884, pos: [1.0, 0.7, -0.4], look: [0.55, 0.2, -2.4], fov: 32, dist: 2.2, move: 12, punch: [888] },
  { f: 916, ...frameTwo([0.9, 0, -1.0], [2.6, 0, -0.8], { headW: 0.24, yaw: -8, low: 8, s: 0.95 }), move: 10 },
  { f: 960, ...HUGO([2.6, 0, -0.8], { headW: 0.46, yaw: 12, low: 14 }), move: 8, punch: [962] },
  { f: 1011, ...HUGO([12.4, 0, -1.4], { headW: 0.2, yaw: 25, low: 6 }), move: 18 },
  { f: 1081, pos: [8.0, 1.6, 3.6], look: [12.5, 2.4, -3.0], fov: 46, dist: 6, move: 14 },
  { f: 1102, pos: [4.0, 2.4, 10.0], look: [4.0, 2.8, -8.0], fov: 48, dist: 18, move: 12, punch: [1110] },
  { f: 1160, ...HUGO([12.4, 0, -1.4], { headW: 0.36, yaw: -10, low: 8, dutch: 4 }), move: 10 },
  { f: 1198, ...frameOn([12.0, 0, PATH_Z], { s: 1.1, headW: 0.3, yaw: 40, frameY: 0.42, low: 6, dutch: 4 }), move: 8 },
  { f: 1230, ...frameOn([10.2, 0, PATH_Z], { s: 1.1, headW: 0.3, yaw: 20, frameY: 0.42, low: 6, dutch: 4 }), move: 14 },
  { f: 1262, ...HUGO([8.6, 0, PATH_Z], { headW: 0.34, yaw: -12, low: 10, dutch: 5 }), move: 14 },
  { f: 1304, ...HUGO([7.2, 0, PATH_Z], { headW: 0.3, yaw: 14, low: 2, dutch: 5 }), move: 12 },
  { f: 1342, pos: [6.0, 0.5, 1.0], look: [7.2, 0.5, PATH_Z], fov: 40, dist: 3, move: 6, punch: [1344] },
  { f: 1396, ...HUGO([7.2, 0, PATH_Z], { headW: 0.34, yaw: 16, low: 8, dutch: -5 }), move: 10 },
  { f: 1428, pos: [10.4, 2.0, 2.8], look: [3.5, 1.2, -2.2], fov: 46, dist: 8, move: 14 },
  { f: 1457, ...HUGO([7.2, 0, PATH_Z], { headW: 0.3, yaw: 20, low: 6, dutch: 5 }), move: 12 },
  { f: 1510, ...HUGO([7.2, 0, PATH_Z], { headW: 0.46, yaw: -8, low: 6, frameY: 0.44 }), move: 10 },
  { f: 1584, ...HUGO([7.2, 0, PATH_Z], { headW: 0.62, yaw: -4, low: 2, frameY: 0.44 }), move: 10 },
  { f: 1629, ...HUGO([7.2, 0, PATH_Z], { headW: 0.68, yaw: 4, low: 2, frameY: 0.44 }), move: 8, punch: [1635] },
  { f: 1675, pos: [3.6, 1.7, 2.2], look: [-1.5, 2.0, -2.2], fov: 42, dist: 6, move: 12 },
  { f: 1735, pos: [7.0, 1.8, 2.6], look: [0.0, 2.0, -2.2], fov: 46, dist: 8, move: 16 },
  { f: 1825, ...frameOn(DOOR, { s: 0.8, headW: 0.36, yaw: -16, low: 6, frameY: 0.42 }), move: 18 },
  { f: 1867, pos: [-3.5, 2.0, 3.8], look: [2.5, 1.9, -3.0], fov: 48, dist: 9, move: 14 },
  { f: 1927, ...HUGO([7.2, 0, PATH_Z], { headW: 0.42, yaw: 12, low: 20 }), move: 18 },
  { f: 1971, pos: [8.4, 1.6, 0.2], look: [1.5, 2.0, -2.2], fov: 38, dist: 7, move: 12 },
  { f: 2046, pos: [4.4, 1.7, 0.6], look: [-3.5, 2.0, -2.4], fov: 40, dist: 8, move: 12, punch: [2048] },
  { f: 2108, pos: [-1.5, 1.6, 1.0], look: [-8.5, 1.5, -3.8], fov: 40, dist: 8, move: 12 },
  { f: 2141, ...frameTwo([-7.3, 0, -3.6], DOOR, { headW: 0.26, yaw: 6, low: 6, s: 0.95 }), move: 12 },
  { f: 2164, ...frameOn(DOOR, { s: 0.8, headW: 0.4, yaw: -10, low: 10, frameY: 0.44 }), move: 8 },
  { f: 2266, ...frameTwo([LADDER[0] - 0.1, 0, -0.9], LTOP, { headW: 0.22, yaw: -8, low: 8, s: 0.95 }), cut: true },
  { f: 2288, ...HUGO([LADDER[0] - 0.1, 0, -0.9], { headW: 0.4, yaw: 10, low: 14 }), move: 8 },
  { f: 2322, ...HERO0, move: 14 },
];
export const camAt = (f) => {
  if (f >= 330 && f < 342) return transition('whip', CRANE(330), calm(CAMS, 342), f, 330, 12, { dir: 1 });
  if (f >= 2260 && f < 2272) return transition('push', calm(CAMS, 2260), calm(CAMS, 2272), f, 2260, 12);
  if (f >= 147 && f < 336) return CRANE(f);
  const c = calm(CAMS, f);
  return f >= 1102 && f < 1118 ? shake(c, f, 1105, 0.05, 12) : f >= 1342 && f < 1356 ? shake(c, f, 1342, 0.06, 12) : c;
};
const FG = { moqueur: 'lantern', explication: 'lantern' };
export const dofAt = (f) => { const C = camAt(f); const d = C.dist ?? Math.hypot(C.pos[0] - C.look[0], C.pos[1] - C.look[1], C.pos[2] - C.look[2]); return { focus: d, cinf: shotAt(f).id === 'decor' || f >= 1102 && f < 1160 ? 0 : 3 }; };

// ---------- effets 3D ----------
export const envAt = (f) => {
  const S = shotAt(f);
  if (f < 336) return { motes: 0.25, wind: [0.3, 0.1], beams: [{ at: [-6, 9, 4], yaw: 0.45, pitch: 0.7, len: 16, r: 2.2, col: '#ffe2a0', a: 0.16 }] };
  if (f >= 1011 && f < 1198) return { motes: 0 };
  if (f >= 1825 && f < 1927) return { motes: 0.1, sparks: [{ at: [-8.0, 1.3, -3.9], f0: 1830, rate: 12, speed: 1.6 }], embers: [{ at: [-8.0, 1.3, -3.9], f0: 1830, rate: 6 }] };
  if (f >= 1927 && f < 2266) return { motes: 0.1, embers: [{ at: LANT(2), f0: 1927, rate: 5 }, { at: LANT(5), f0: 1960, rate: 5 }] };
  if (f >= 2266) return { motes: 0.25, wind: [0.3, 0.1], beams: [{ at: [-6, 9, 4], yaw: 0.45, pitch: 0.7, len: 16, r: 2.2, col: '#ffe2a0', a: 0.16 * ramp(f, 2266, 2300) }] };
  return { motes: 0.12 };
};

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.lina = { tunic: '#e0a21c', dress: '#e0a21c', skin: '#e2a878', hair: '#3a2214', brows: '#3a2214', braids: '#3a2214', ribbon: '#e8203a', belt: true };
  O.hugo = { tunic: '#d6322e', skin: '#f0c8a0', hair: '#4a2a18', brows: '#4a2a18', mop: 'spiky', thin: true, head: 1.0, legs: 1.15, pattern: 'vstripes', patternCol: '#f4f1e6', cuffs: '#f4f1e6' };
  O.hugo2 = { ...O.hugo, pattern: 'dots', patternCol: '#6a4a2a' };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), tilt: q(I.tilt, 0), headTilt: q(I.headTilt, 0), ...o }; };
const step = (f) => q((f * 0.08) % 1, 2);
export const actorsAt = (f, T) => {
  const out = [], tint = TINT(f), S = shotAt(f);
  const L = linaPos(f), H = hugoPos(f);
  if (L) {
    let o = { expr: 'determined', L: 'hip', R: 'hip', look: 0.2 }, ex = {};
    switch (L.mode) {
      case 'hang': o = { ...o, L: 'up', R: 'up', holdR: f >= 501 ? 'lantern' : undefined, look: 0.4, expr: f < 120 ? 'determined' : 'proud' }; ex = f < 190 ? {} : {}; break;
      case 'watch': o = { ...o, L: 'hang', R: 'hang', look: 0.7, expr: 'determined' }; break;
      case 'climb': o = { ...o, L: 'reach', R: 'reach', holdR: 'lantern', look: 0.1, step: step(f) }; ex = { dy: 0, ...{} }; break;
      case 'ribbon': o = { ...o, L: 'reach', R: 'reach', look: 0.1, expr: 'determined' }; break;
      case 'stone': o = { ...o, L: 'hang', R: f < 884 ? 'show' : 'point', holdR: f < 884 ? 'stone' : undefined, look: f < 884 ? 0.1 : -0.3, expr: 'determined' }; break;
      case 'light': o = { ...o, L: 'hip', R: 'up', holdR: 'stick', look: 0.5, expr: f < 1900 ? 'determined' : 'proud' }; break;
      case 'wait': o = { ...o, L: 'hip', R: 'show', holdR: 'lantern', look: 0.6, expr: 'proud', headTilt: 4 }; break;
      case 'hang2': o = { ...o, L: 'up', R: 'up', holdR: f < 2300 ? 'lantern' : undefined, look: 0.2, expr: 'proud' }; break;
    }
    if (o.holdR === undefined) delete o.holdR;
    out.push(R_(T, 'lina', life(f, 5, o), L.pos, { tint, s: 0.8, ...ex, ground: L.pos[1] }));
  }
  if (H) {
    let o = { expr: 'smug', L: 'hip', R: 'hip', look: -0.6 }, ex = { ...hugoRoll(f) };
    switch (H.mode) {
      case 'walk': o = { ...o, step: step(f), L: 'hang', R: 'hip', expr: 'smug', look: -0.4 }; ex = { dy: Math.abs(Math.sin(f * 0.35)) * 0.02, ...ex }; break;
      case 'stand': o = { ...o, L: 'hang', R: 'hip', expr: 'sly', look: -0.7 }; break;
      case 'laugh': o = { ...o, L: 'belly', R: 'point', expr: f < 386 ? 'laugh' : f < 418 ? 'laugh' : 'grin', look: -0.7 }; ex = { dy: Math.abs(Math.sin(f * 0.5)) * 0.03, roll: Math.sin(f * 0.5) * 0.04, marks: false }; break;
      case 'smirk': o = { ...o, L: 'belly', R: 'hip', expr: 'smug', look: -0.7 }; break;
      case 'laugh2': o = { ...o, L: 'belly', R: 'point', expr: f < 751 ? 'sly' : 'laugh', look: -0.7 }; ex = f >= 751 ? { dy: Math.abs(Math.sin(f * 0.55)) * 0.035, roll: Math.sin(f * 0.55) * 0.05, marks: false } : {}; break;
      case 'bet': o = { ...o, L: 'belly', R: 'reach', expr: f < 960 ? 'sly' : 'smug', look: -0.7, headTilt: 5 }; break;
      case 'match': o = { ...o, L: 'flail', R: 'push', run: true, step: step(f), wv: q(f * 0.3, 1), expr: 'laugh', look: -0.5 }; ex = { dy: Math.abs(Math.sin(f * 0.18)) * 0.04, marks: false }; break;
      case 'dark': o = { ...o, L: 'head', R: 'hip', expr: f < 1140 ? 'shock' : 'nervous', look: 0.3, wv: q(f * 0.3, 1) }; break;
      case 'run': o = { ...o, L: 'push', R: 'push', run: true, step: step(f * 2), expr: 'nervous', look: 0.6 }; ex = { dy: Math.abs(Math.sin(f * 0.5)) * 0.03, roll: 0.06, ...{} }; break;
      case 'grope': o = { ...o, L: 'reach', R: 'reach', step: step(f), expr: 'nervous', look: 0.6 }; ex = { dy: 0, ...tremble(f, 0.006, 3) }; break;
      case 'fall': o = { ...o, L: 'flail', R: 'flail', wv: q(f * 0.3, 1), expr: f < 1360 ? 'shock' : 'dazed', look: 0.3 }; break;
      case 'lost': o = { ...o, L: 'head', R: 'reach', expr: 'nervous', look: 0.9 * Math.sin(f * 0.07) }; ex = tremble(f, 0.006, 5); break;
      case 'blind': o = { ...o, L: 'reach', R: 'reach', expr: f < 1675 ? 'squint' : 'pained', look: 0.5 * Math.sin(f * 0.05) }; ex = tremble(f, 0.005, 2); break;
      case 'look': o = { ...o, L: 'up', R: 'hang', expr: f < 1990 ? 'shock' : 'nervous', look: 0, headTilt: -8 }; break;
      case 'walkhome': o = { ...o, step: step(f), L: 'hang', R: 'hang', expr: 'dazed', look: -0.6, run: false }; ex = { dy: Math.abs(Math.sin(f * 0.35)) * 0.03, roll: 0.03 * Math.sin(f * 0.2), ...{} }; break;
      case 'muddy': o = { ...o, L: 'hang', R: 'chin', expr: f < 2190 ? 'pained' : 'nervous', look: -0.7, headTilt: 6 }; break;
      case 'holdladder': o = { ...o, L: 'push', R: 'push', expr: 'proud', look: 0, headTilt: -8 }; break;
    }
    const who = f >= 1342 ? 'hugo2' : 'hugo';
    out.push(R_(T, who, life(f, 11, o), H.pos, { tint, s: 1.1, ...ex }));
  }
  // lanterne tenue de très près au premier plan (flou) sur la phrase du moqueur
  if (f >= 336 && f < 386) { const cam = camAt(f); out.push(fgCard(cam, T.fgProp('lantern', { seed: 2 }), { key: 'fglan', side: -1, dist: 1.15, drop: 0.6, s: 0.5 })); }
  return out;
};
export const fxAt = (f, T) => [];
