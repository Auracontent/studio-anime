// « Sa tente en pente » (Vie quotidienne) — 52,5 s, 30 fps, 1575 images. Cadres calés sur phrases.json (whisper).
// Héroïne : Inès (12 ans, ciré jaune). Moqueur : Hugo, le cousin (pull rouge, sur une caisse en bas, dans le même pétrin : sa tente est dans le creux).
// Plant : le sillon creusé à la cuillère (images 275-385, ~9-12 s, cadre SILLON) -> retour (images 1264-1345, ~42-45 s, même cadre SILLON, l'eau le suit).
import { M as E, frameOn, frameTwo, lerp, ramp, clamp, idle, blinkAt, q, calm, transition, shake, posesAt, popIn, crane, tremble } from '../motion.js';
import { beatMood } from '../moods.js';
import { gy, TENT, HTENT, POND, STAGE } from './world.js';
export const FPS = 30, TOTAL = 1575, DECK = 0;
export const LOOP = true;
export const SHOTS = [
  ['hook', 0], ['creux', 70], ['decor', 133], ['sillon', 275], ['hugo', 385], ['lance', 468], ['pancarte', 537], ['ciel', 661], ['pari', 711], ['chaise', 822],
  ['orage', 885], ['inquiete', 967], ['eau', 1048], ['soupe', 1100], ['bassine', 1184], ['sillon2', 1264], ['matin', 1374], ['hugo2', 1444], ['mare', 1485], ['question', 1525],
].map(([id, a], i, arr) => ({ id, a, b: (arr[i + 1]?.[1] ?? TOTAL) - 1 }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const inR = (f, a, b) => f >= a && f < b;
const sm = (t) => t * t * (3 - 2 * t);
const rp = (f, a, b) => sm(ramp(f, a, b));
const P3 = (x, z, dy = 0) => [x, gy(x) + dy, z];

// ---------- lumière : chaud pour l'accroche, nuit bleue au camp, orage, bleu pour l'explication, doré au matin ----------
export const BEATS = [['accroche', 0], ['decor', 133], ['moqueur', 385], ['montees', 537], ['explication', 1048], ['resultat', 1374]];
import { mood } from '../moods.js';
const NUIT = mood('nuit', { hemi: 1.55, exposure: 1.3, gamma: 1.4, sat: 1.3, el: 50, az: 140, sunI: 2.4, sun: '#d8e0ff', ground: '#8a7a6a' });
const ORAGE = mood('tempete', { hemi: 1.5, exposure: 1.2, gamma: 1.3, sat: 1.15 });
export const lightFor = (S, f) => beatMood(BEATS, f, TOTAL, { accroche: 'jour', decor: NUIT, moqueur: NUIT, montees: [NUIT, ORAGE], resultat: 'dore' });

// ---------- positions ----------
const INES_H = [1.1, 1.3], INES_D = [-0.7, 0.85], INES_S = [-0.3, 0.9], INES_T = [0.6, 1.25], INES_M = [0.9, 1.3];
const HUG0 = [4.9, 1.3], HUG_SIGN = [2.0, 2.6], HUG_CH = [2.6, 2.3], HUG_MAT = [POND[0] + 0.5, POND[1] + 0.5];
const hugAt = (f) => {
  if (inR(f, 537, 661)) return HUG_SIGN;
  if (inR(f, 822, 862)) { const t = rp(f, 826, 858); return [lerp(HUG0[0], HUG_CH[0], t), lerp(HUG0[1], HUG_CH[1], t)]; }
  if (f >= 862 && f < 1048) return HUG_CH;
  if (f >= 1444) return HUG_MAT;
  return HUG0;
};

// ---------- états du monde ----------
export const worldAt = (f) => {
  const S = {};
  S.flap = inR(f, 0, 133) || f >= 1540 ? 1 : f >= 885 && f < 1370 ? 1 : 0.15;
  S.dig = rp(f, 282, 360);
  S.dug = f >= 361 ? 1 : 0;
  S.spoon = inR(f, 275, 362) ? [INES_D[0] + 0.32 + 0.1 * Math.sin(f * 0.8), gy(INES_D[0]) + 0.45 + 0.1 * Math.abs(Math.sin(f * 0.8)), INES_D[1] + 0.5] : null;
  S.sign = f < 548 ? 0 : clamp(popIn(f, 548, 8), 0, 1.15);
  if (inR(f, 822, 862)) { const t = rp(f, 826, 858); S.chair = [lerp(HUG0[0], HUG_CH[0], t) + 0.35, lerp(HUG0[1], HUG_CH[1], t) + 0.1]; S.chairYaw = -1.2; }
  else if (f >= 862 && f < 1048) { S.chair = [HUG_CH[0], HUG_CH[1]]; S.chairYaw = -1.2; }
  S.flow = f < 905 ? 0 : f < 1365 ? rp(f, 905, 960) : 1 - rp(f, 1365, 1385);
  S.pond = rp(f, 990, 1300);
  S.mat = f >= 1370 ? clamp(popIn(f, 1378, 10), 0, 1.1) : 0;
  S.stage = { tilt: 0.38 * rp(f, 1106, 1132), soup: rp(f, 1112, 1150), drip: rp(f, 1128, 1136) };
  return S;
};

// ---------- caméras ----------
const SILLON = { pos: [-0.4, 1.2, 4.8], look: [-0.4, 0.85, 0.8], fov: 50, dist: 4.0 };
const HOOK = { pos: [1.0, 0.75, 4.1], look: [0.65, 0.95, 0], fov: 42, roll: 5, dist: 4.3 };
const HUGO = P3(HUG0[0], HUG0[1]);
const DEC_C = [1.5, 0.2, -1], DEC_O = { from: { r: 11, h: 3.8, yaw: 12, lookUp: 0.8 }, to: { r: 8.5, h: 2.0, yaw: 0, lookUp: 1.0 }, fov: 48 };
const DEC_END = crane(DEC_C, 274, 133, 142, DEC_O);
const STAGE_CAM = { pos: [STAGE[0] + 0.2, 1.4, 4.2], look: [STAGE[0] + 0.1, 1.05, 0], fov: 44, dist: 4.2 };
const CAMS = [
  { ...HOOK, f: 0 },
  { f: 70, pos: [3.4, 1.2, 12], look: [3.2, -0.2, 0], fov: 52, dist: 12, move: 12 },
  { f: 133, ...DEC_END, move: 1 },
  { f: 275, ...SILLON, move: 10 },
  { f: 385, ...frameOn(HUGO, { headW: 0.3, yaw: 8, low: 6, sit: true, frameY: 0.45 }), move: 10 },
  { f: 468, ...frameOn(HUGO, { headW: 0.42, yaw: 10, low: 8, sit: true, frameY: 0.42, dutch: 3 }), move: 8, punch: [495] },
  { f: 537, ...frameOn(P3(...HUG_SIGN), { headW: 0.26, yaw: -10, low: 4, frameY: 0.45 }), move: 10 },
  { f: 661, pos: [1.2, 0.5, 6.4], look: [1.2, 2.0, 0], fov: 54, dist: 6.4, move: 12 },
  { f: 711, ...frameOn(HUGO, { headW: 0.42, yaw: 10, low: 8, sit: true, frameY: 0.42 }), move: 8, punch: [750] },
  { f: 822, ...frameOn(P3(3.4, 2.1), { headW: 0.24, yaw: -12, low: 5, frameY: 0.45 }), move: 8 },
  { f: 885, pos: [0.9, 1.0, 7.2], look: [1.0, 1.3, 0], fov: 48, dist: 7.2, move: 10 },
  { f: 967, ...frameOn(P3(...INES_T), { headW: 0.5, yaw: -8, low: 4, frameY: 0.42, dutch: 4 }), move: 8, punch: [995] },
  { f: 1048, pos: [1.2, 0.5, 6.0], look: [1.3, 0.0, 0.4], fov: 46, dist: 6.0, move: 10 },
  { f: 1100, ...STAGE_CAM, move: 1 },
  { f: 1184, pos: [4.6, 1.2, 8.8], look: [5.0, -0.8, 0], fov: 50, dist: 8.8, move: 1 },
  { f: 1264, ...SILLON, move: 9 },
  { f: 1374, ...frameOn(P3(...INES_M), { headW: 0.3, yaw: -12, low: 5, frameY: 0.45 }), move: 10 },
  { f: 1444, ...frameOn(P3(...HUG_MAT, 0.1), { headW: 0.42, yaw: 8, low: 4, sit: true, frameY: 0.42 }), move: 8, punch: [1450] },
  { f: 1485, pos: [5.4, 1.5, 7.6], look: [6.0, -0.9, 0], fov: 52, dist: 7.6, move: 10 },
  { f: 1525, ...frameOn(P3(...HUG_MAT, 0.1), { headW: 0.55, yaw: 6, low: 6, sit: true, frameY: 0.42, dutch: 4 }), move: 8, punch: [1530] },
  { ...HOOK, f: 1560, move: 12 },
];
const TRS = [[1100, 'push', 1], [1184, 'push', -1]];
const base = (f) => calm(CAMS, f);
export const camAt = (f) => {
  for (const [b, type, dir] of TRS) if (f >= b - 5 && f < b + 5) return transition(type, base(b - 6), base(b + 5), f, b - 5, 10, { dir });
  if (f >= 133 && f < 275) return crane(DEC_C, f, 133, 142, DEC_O);
  let c = base(f);
  for (const l of [890, 912, 1010]) if (f >= l && f < l + 10) c = shake(c, f, l, 0.04, 10);
  return c;
};
export const dofAt = (f) => {
  const C = camAt(f), id = shotAt(f).id;
  const wide = ['creux', 'decor', 'ciel', 'orage', 'eau', 'bassine', 'mare'].includes(id);
  return { focus: C.dist ?? 3, cinf: wide ? 1 : ['hook', 'sillon', 'sillon2'].includes(id) ? 4 : 3, near: 1.4 };
};

// ---------- effets 3D ----------
export const envAt = (f) => {
  const E_ = { motes: 0.03 };
  const rain = 0.15 * rp(f, 740, 880) + 0.85 * rp(f, 890, 930);
  E_.rain = f < 1368 ? rain : rain * (1 - rp(f, 1368, 1385));
  E_.wind = [f >= 880 && f < 1370 ? 2.5 : 0.6, 0.3];
  E_.lightning = [890, 912, 1010];
  const sm_ = [];
  sm_.push({ at: [HTENT[0], gy(HTENT[0]) + 0.3, HTENT[1]], f0: 1300, f1: 1370, rate: 5, size: 0.3, rise: 0.4, col: '#dfe8f0' });
  E_.smoke = sm_;
  return E_;
};

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.ines = { tunic: '#f0b820', skin: '#c88a5e', hair: '#2a1a14', mop: 'mop', brows: '#2a1a14', head: 1.08, legs: 0.85, buttons: true };
  O.hugo = { tunic: '#d8322c', skin: '#f0c8a0', hair: '#c0602a', mop: 'quiff', brows: '#7a3a1c', stout: true, head: 1.05, legs: 0.9, belt: true };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), tilt: q(I.tilt, 0), headTilt: q(I.headTilt, 0), ...o }; };

export const actorsAt = (f, T) => {
  const out = [];
  const IN = (o, pos, ex = {}) => out.push(R_(T, 'ines', life(f, 3, { look: 0.6, ...o }), P3(...pos), { s: 0.9, ...ex }));
  const HU = (o, pos = hugAt(f), ex = {}) => out.push(R_(T, 'hugo', life(f, 7, { look: -0.7, ...o }), P3(...pos), { s: 1.0, ...ex }));
  const seat = { sit: true, seat: false };
  const saw = f % 8 < 4;

  // ----- Inès -----
  if (f < 70) IN({ expr: 'determined', L: 'hip', R: saw ? 'reach' : 'lift', holdR: 'tool', look: -0.7 }, INES_H);
  else if (f < 133) IN({ expr: 'determined', L: 'hip', R: 'hip', look: 0.5 }, INES_H);
  else if (f < 275) IN({ expr: 'determined', L: 'hip', R: 'reach', look: -0.4 }, INES_D);
  else if (f < 365) IN({ expr: 'determined', L: 'hip', R: saw ? 'reach' : 'lift', holdR: 'tool', look: -0.6 }, INES_D);
  else if (f < 537) IN({ expr: 'determined', L: 'hip', R: 'hip', look: 0.8, headTilt: 2 }, INES_S);
  else if (f < 661) IN({ expr: 'stubborn', L: 'cross', R: 'cross', look: 0.5 }, INES_S);
  else if (f < 885) IN({ expr: f < 780 ? 'determined' : 'squint', L: 'hip', R: 'hip', look: 0.7 }, INES_S);
  else if (f < 1048) IN({ expr: f < 967 ? 'shock' : 'nervous', L: f < 967 ? 'up' : 'hip', R: f < 967 ? 'hip' : 'head', look: -0.3, ...tremble(f, 0.008, 2) }, INES_T);
  else if (f >= 1374) IN({ expr: f < 1444 ? 'proud' : 'grin', L: 'hip', R: f < 1444 ? 'up' : 'hip', look: 0.7, headTilt: 3 }, INES_M);

  // ----- Hugo -----
  if (f < 385) HU({ expr: 'smug', L: 'cross', R: 'cross', ...seat, look: -0.7 });
  else if (f >= 385 && f < 537) HU({ expr: f < 493 ? 'smug' : 'laugh', L: 'cross', R: f < 493 ? 'cross' : 'point', ...seat, talk: inR(f, 493, 537) ? true : undefined, headTilt: 3 });
  else if (f >= 537 && f < 661) HU({ expr: 'laugh', L: 'hip', R: f < 580 ? 'show' : 'point', holdR: f < 580 ? 'paper' : undefined, look: 0.7, headTilt: 3 });
  else if (f >= 661 && f < 822) HU({ expr: f < 711 ? 'smug' : 'sly', L: 'cross', R: f < 711 ? 'cross' : 'show', holdR: f < 711 ? undefined : 'mug', ...seat, headTilt: 3, talk: inR(f, 711, 805) ? true : undefined });
  else if (f >= 822 && f < 862) HU({ expr: 'smug', L: 'carry', R: 'carry', look: -0.6, step: f * 0.5 });
  else if (f >= 862 && f < 900) HU({ expr: 'laugh', L: 'cross', R: 'cross', look: -0.7, ...seat });
  else if (f >= 900 && f < 1048) HU({ expr: f < 960 ? 'shock' : 'nervous', L: 'head', R: 'head', look: -0.5, ...seat, ...tremble(f, 0.01, 4) });
  else if (f >= 1444 && f < 1485) HU({ expr: 'shock', L: 'reach', R: 'reach', look: -0.6, ...seat }, HUG_MAT, { y: gy(HUG_MAT[0]) - 0.05 });
  else if (f >= 1485) HU({ expr: f < 1525 ? 'dazed' : 'pained', L: 'hip', R: f < 1525 ? 'hip' : 'show', look: -0.7, talk: f >= 1525 ? true : undefined, ...seat }, HUG_MAT, { y: gy(HUG_MAT[0]) - 0.05 });
  return out;
};
export const fxAt = () => [];
