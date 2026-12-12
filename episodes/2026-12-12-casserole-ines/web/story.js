// « La casserole d'Inès » (Vie quotidienne) — 71,2 s, 30 fps, 2135 images. Cadres calés sur phrases.json (whisper).
// Héros : Inès (anorak turquoise, bonnet jaune). Moqueur : Hugo (anorak rouge, ado grand sûr de lui). Figurants : 5 randonneurs.
// Plant : Inès coupe sa flamme (cadre CAMK, 420) -> retour : le bouton d'Hugo, même cadre (1815), puis la bouteille d'Inès (2083).
import { M as E, frameOn, frameTwo, lerp, ramp, clamp, idle, blinkAt, q, calm, transition, shake, posesAt, crowd, popIn } from '../motion.js';
import { beatMood } from '../moods.js';
import { INES, HUGO, TABLE_Y } from './world.js';
export const FPS = 30, TOTAL = 2135, DECK = 0;
export const LOOP = true;
export const SHOTS = [
  ['hook', 0], ['mont', 91], ['age', 154], ['soir', 207], ['elec', 267], ['gaz', 292], ['bout', 375], ['coupe', 420], ['hugo', 479], ['rechaud', 524], ['nuit', 586], ['nuit2', 631],
  ['sourit', 669], ['couv', 703], ['chrono', 788], ['dix', 849], ['menu', 924], ['appelle', 1030], ['photo', 1104], ['bonnet', 1194],
  ['ex1', 1288], ['ex2', 1359], ['ex3', 1425], ['ex4', 1521], ['ex5', 1577], ['heure', 1675], ['siffle', 1711], ['eteint', 1778], ['vide', 1815], ['dur', 1846], ['hugoch', 1871],
  ['tourne', 1894], ['soul', 1969], ['fume', 2046], ['jauge', 2083],
].map(([id, a], i, arr) => ({ id, a, b: (arr[i + 1]?.[1] ?? TOTAL) - 1 }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const inR = (f, a, b) => f >= a && f < b;

// ---------- lumière ----------
export const BEATS = [['accroche', 0], ['decor', 91], ['moqueur', 479], ['montees', 788], ['explication', 1288], ['resultat', 1675]];
export const lightFor = (S, f) => beatMood(BEATS, f, TOTAL, { accroche: 'lampe', decor: 'lampe', moqueur: 'lampe', montees: ['lampe', 'soir'], resultat: ['lampe', 'dore'] });

// ---------- états du monde ----------
export const worldAt = (f) => {
  const S = { lampes: f >= 1675 && f < 1969 ? 0.85 : 1 };
  // couvertures d'Inès : accroche (1 -> 3), rangées avant la casserole sur le feu, puis 0 -> 2 (445) et 2 -> 3 (703)
  S.blank = f < 91 ? lerp(1, 3, E.smooth(ramp(f, 4, 84))) : f < 130 ? 3 : f < 150 ? 3 * (1 - ramp(f, 130, 150)) : f < 445 ? 0
    : f < 478 ? lerp(0, 2, E.smooth(ramp(f, 445, 478))) : f < 710 ? 2 : f < 745 ? lerp(2, 3, E.smooth(ramp(f, 710, 745))) : 3;
  S.hat = f < 1200 ? 0 : f < 1960 ? ramp(f, 1200, 1235) : 1 - ramp(f, 1960, 1980);
  S.lift = ramp(f, 1969, 2030); S.lidUp = ramp(f, 2005, 2040); S.rice = f >= 2030;
  S.rattle = inR(f, 375, 420);
  S.flameI = f < 375 ? 0 : f < 420 ? 1 : f < 436 ? 1 - ramp(f, 424, 436) : 0;
  S.knobI = f < 420 ? 0 : ramp(f, 420, 436);
  S.gaugeI = f < 375 ? 1 : lerp(1, 0.5, E.smooth(ramp(f, 375, 436)));
  S.stoveH = f < 524 ? 0 : ramp(f, 524, 546);
  S.flameH = f < 546 ? 0 : f < 1711 ? 1 : f < 1761 ? 0.55 + 0.4 * Math.sin(f * 0.9) ** 2 : f < 1778 ? 0.9 * Math.abs(Math.sin(f * 1.5)) * (1 - ramp(f, 1761, 1778) * 0.4) : f < 1790 ? 0.3 * (1 - ramp(f, 1778, 1790)) : 0;
  S.knobH = f < 1790 ? 0 : f < 1815 ? ramp(f, 1790, 1810) : 1 - ramp(f, 1815, 1830);
  S.gaugeH = f < 1711 ? 1 : lerp(1, 0, E.smooth(ramp(f, 1711, 1815)));
  S.chrono = f < 800 ? 0 : ramp(f, 800, 815);
  S.menu = f < 960 ? 0 : ramp(f, 960, 975);
  S.lidHUp = f < 1846 ? 0 : ramp(f, 1846, 1858); S.rawH = f >= 1846;
  // démonstration (x = 40)
  S.dBlank = f < 1425 ? 0 : lerp(0, 3, E.smooth(ramp(f, 1432, 1510)));
  S.dGlow = inR(f, 1288, 1660);
  S.orbs = inR(f, 1288, 1359) ? 'leak' : inR(f, 1425, 1577) ? 'trap' : 'off';
  S.bucket = inR(f, 1359, 1425) ? 1 : 0;
  S.flask = f < 1577 ? 0 : ramp(f, 1580, 1596);
  return S;
};

// ---------- caméras ----------
const I3 = [INES[0], 0, -0.55], H3 = [HUGO[0], 0, -0.55], DOORH = [4.0, 0, -1.0];
const KX = (sx) => ({ pos: [sx + 0.1, 1.5, 2.4], look: [sx, 1.17, 0.3], fov: 40, dist: 2.2 });   // CAMK : même cadre sur un bouton et sa bouteille
const CAMK_I = KX(INES[0] - 0.15), CAMK_H = KX(HUGO[0] + 0.6);
const DM = (x, y = 1.2, z = 0.3, dz = 3.0, h = 1.5, fov = 42) => ({ pos: [x + 0.2, h, z + dz], look: [x, y, z], fov, dist: dz });
const CAMS = [
  { f: 0, pos: [-0.65, 1.6, 2.7], look: [-0.9, 1.6, 0.2], fov: 40, dist: 2.5 },
  { f: 91, pos: [1.0, 2.1, 8.0], look: [0.5, 1.6, -3], fov: 50, dist: 11, move: 14 },
  { f: 154, ...frameOn(I3, { headW: 0.38, yaw: 14, low: 6 }), move: 8 },
  { f: 207, ...frameOn([-0.3, 0, -0.55], { headW: 0.2, yaw: -18, low: 4 }), move: 10 },
  { f: 267, pos: [0.9, 1.5, 1.7], look: [0.2, 1.3, 0.55], fov: 40, dist: 1.4, move: 8 },
  { f: 292, pos: [-1.3, 1.5, 1.7], look: [-1.45, 1.2, 0.35], fov: 40, dist: 1.4, move: 8 },
  { f: 375, pos: [-0.8, 1.6, 2.1], look: [-0.9, 1.35, 0.25], fov: 40, dist: 1.9, move: 8, punch: [380] },
  { f: 420, ...CAMK_I, move: 8 },
  { f: 479, ...frameOn(H3, { headW: 0.34, yaw: -10, low: 8 }), move: 8 },
  { f: 524, pos: [1.9, 1.75, 2.5], look: [1.7, 1.35, 0.2], fov: 42, dist: 2.3, move: 8 },
  { f: 586, ...frameOn(H3, { headW: 0.55, yaw: -6, low: 4, frameY: 0.42 }), move: 6, punch: [596, 622] },
  { f: 631, ...frameOn(H3, { headW: 0.42, yaw: 8, low: 8 }), move: 8, punch: [641] },
  { f: 669, ...frameOn(I3, { headW: 0.5, yaw: 10, low: 4, frameY: 0.42 }), move: 8 },
  { f: 703, pos: [-0.7, 1.5, 1.6], look: [-0.9, 1.3, 0.25], fov: 40, dist: 1.4, move: 8 },
  { f: 788, pos: [1.0, 1.55, 1.9], look: [0.7, 1.2, 0.5], fov: 40, dist: 1.6, move: 8 },
  { f: 849, ...frameOn([1.2, 0, -0.6], { headW: 0.42, yaw: -10, low: 12 }), move: 8, punch: [878, 892] },
  { f: 924, ...frameOn(DOORH, { headW: 0.3, yaw: -25, low: 4 }), move: 10, punch: [980] },
  { f: 1030, ...frameOn([1.0, 0, -0.8], { headW: 0.17, yaw: -8, low: 4 }), move: 10 },
  { f: 1104, pos: [-0.3, 1.6, 2.6], look: [-0.7, 1.45, 0.1], fov: 42, dist: 2.5, move: 10, punch: [1130, 1150] },
  { f: 1194, pos: [-0.8, 1.75, 1.55], look: [-0.9, 1.5, 0.25], fov: 40, dist: 1.4, move: 8 },
  // explication : la scène bleue (x = 40)
  { f: 1288, ...DM(39.0, 1.2, 0.3, 3.0), move: 8 },
  { f: 1359, ...DM(41.9, 1.15, 0.3, 2.7), move: 8 },
  { f: 1425, ...DM(39.1, 1.25, 0.3, 3.4), move: 8 },
  { f: 1521, ...DM(39.0, 1.35, 0.3, 3.0, 1.7), move: 10 },
  { f: 1577, ...DM(40.0, 1.15, 0.4, 6.6, 1.6), move: 10, punch: [1590] },
  // résultat
  { f: 1675, pos: [0.8, 2.0, 6.5], look: [0.3, 1.5, -1], fov: 48, dist: 8, move: 10 },
  { f: 1711, pos: [2.0, 1.75, 2.5], look: [1.8, 1.4, 0.2], fov: 42, dist: 2.4, move: 8 },
  { f: 1778, pos: [2.0, 1.75, 2.5], look: [1.8, 1.4, 0.2], fov: 42, dist: 2.4, move: 6 },
  { f: 1815, ...CAMK_H, move: 8 },
  { f: 1846, pos: [2.0, 1.9, 1.6], look: [HUGO[0] + 0.27, 1.55, 0.25], fov: 40, dist: 1.6, move: 8 },
  { f: 1871, ...frameOn(H3, { headW: 0.55, yaw: -6, low: 4, frameY: 0.42 }), move: 6, punch: [1876] },
  { f: 1894, pos: [0.5, 2.0, 6.2], look: [0.3, 1.5, -0.5], fov: 48, dist: 7, move: 12 },
  { f: 1969, pos: [-0.5, 2.05, 2.4], look: [-0.9, 1.65, 0.2], fov: 40, dist: 2.3, move: 8 },
  { f: 2046, pos: [-0.8, 1.65, 1.5], look: [-0.9, 1.4, 0.25], fov: 40, dist: 1.2, move: 8 },
  { f: 2083, ...CAMK_I, move: 8 },
];
const TRS = [[1288, 'push', 1], [1675, 'whip', 1], [1030, 'whip', 1]];
const base = (f) => calm(CAMS, f);
export const camAt = (f) => {
  for (const [b, type, dir] of TRS) if (f >= b - 5 && f < b + 5) return transition(type, base(b - 6), base(b + 5), f, b - 5, 10, { dir });
  let c = base(f);
  if (f >= 1761 && f < 1778) c = shake(c, f, 1761, 0.05, 17);
  if (f >= 1871 && f < 1883) c = shake(c, f, 1871, 0.04, 12);
  return c;
};
export const dofAt = (f) => { const C = camAt(f); const id = shotAt(f).id; return { focus: C.dist ?? 5, cinf: ['mont', 'soir', 'heure', 'tourne', 'photo'].includes(id) ? 0 : id.startsWith('ex') ? 1 : 3 }; };

// ---------- effets 3D ----------
export const envAt = (f) => {
  const E_ = { motes: 0.03 };
  const smoke = [];
  const px = INES[0], pz = INES[1];
  smoke.push({ at: [HUGO[0] + 0.2, TABLE_Y + 0.5, HUGO[1]], f0: 1765, f1: 1805, rate: 8, size: 0.4, rise: 0.5, col: '#6a6670' });
  E_.smoke = smoke;
  E_.embers = [{ at: [px, TABLE_Y + 0.2, pz + 0.1], f0: 375, f1: 430, rate: 6, col: '#ffd890' }];
  return E_;
};

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.ines = { tunic: '#1fb0a8', skin: '#d8a070', hat: 'bonnet', hatCol: '#f2c230', brows: '#2b211c', head: 1.04, legs: 0.95, buttons: true, cuffs: '#f4ecd8', belt: '#3a2a22' };
  O.hugo = { tunic: '#d8321f', skin: '#f0c8a0', hair: '#2b211c', mop: 'quiff', brows: '#2b211c', head: 1.0, legs: 1.15, thin: true, lapels: '#f4f1e6', buttons: true, sash: '#f2c230' };
  O.hik1 = { tunic: '#7a3aa8', skin: '#e8b890', hair: '#6a3a1c', mop: 'mop', brows: '#4a2a1a', head: 1.0, legs: 1.0 };
  O.hik2 = { tunic: '#f2c230', skin: '#8a5a3a', hair: '#1c1412', mop: 'spiky', brows: '#1c1412', head: 1.03, legs: 1.05, thin: true };
  O.hik3 = { tunic: '#2f7ae0', skin: '#f0c8a0', hat: 'bonnet', hatCol: '#fff4e0', moustache: '#4a3020', brows: '#4a3020', stout: true, head: 1.05, legs: 0.9 };
  O.hik4 = { tunic: '#ff8a30', skin: '#c88a62', hair: '#1c1412', mop: 'quiff', brows: '#1c1412', head: 1.0, legs: 1.0 };
  O.hik5 = { tunic: '#4a9a5a', skin: '#e0a878', cap: '#d8321f', brows: '#3a2a1a', head: 1.0, legs: 1.05 };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), tilt: q(I.tilt, 0), headTilt: q(I.headTilt, 0), ...o }; };

export const actorsAt = (f, T) => {
  const out = [], sh = shotAt(f).id;
  const IN = (o, pos = I3, ex = {}) => out.push(R_(T, 'ines', life(f, 3, { look: 0.5, ...o }), pos, { s: 0.95, ...ex }));
  const HU = (o, pos = H3, ex = {}) => out.push(R_(T, 'hugo', life(f, 7, { look: -0.5, ...o }), pos, { s: 1.0, ...ex }));
  const hand = f % 24 < 12;
  const hikers = (n, o = {}) => crowd(T, f, { center: [-0.2, 0, -1.15], n, w: 4.8, d: 0.5, outfits: ['hik1', 'hik2', 'hik3', 'hik4', 'hik5'], exprs: ['smile', 'grin', 'laugh', 'shock'], seed: 5, arms: ['up', 'show', 'up', 'wave'], ...o });
  const pop = (arr, f0) => arr.map((a, i) => ({ ...a, s: a.s * Math.max(0.01, popIn(f, f0 + i * 2, 8)) }));

  if (f < 91) IN({ expr: f < 40 ? 'determined' : 'smile', L: hand ? 'reach' : 'lift', R: hand ? 'lift' : 'reach', look: 0.9 });
  else if (f < 154) IN({ expr: 'determined', L: 'hip', R: 'hip', look: 0.4 });
  else if (f < 207) IN({ expr: 'smile', L: 'hip', R: 'point', look: 0.5, headTilt: 2 });
  else if (f < 267) IN({ expr: 'determined', ...posesAt([[207, 'hip', 'hip'], [240, 'hip', 'point']], f), look: 0.4 });
  else if (f < 375) IN({ expr: f < 292 ? 'squint' : 'nervous', L: 'chin', R: 'hip', look: -0.6 });
  else if (f < 420) IN({ expr: 'determined', L: 'hip', R: 'reach', look: 0.9 });
  else if (f < 479) IN({ expr: f < 440 ? 'determined' : 'smug', L: f < 445 ? 'hip' : hand ? 'lift' : 'reach', R: 'reach', look: 0.9 });
  else if (f < 669) IN({ expr: 'smug', L: 'hip', R: 'hip', look: 0.7 }, [-0.6, 0, -0.55]);
  else if (f < 703) IN({ expr: 'smile', L: 'hip', R: 'hip', look: 0.6, headTilt: 3 });
  else if (f < 788) IN({ expr: 'smile', L: hand ? 'lift' : 'reach', R: 'reach', look: 0.9 });
  else if (f < 1194) IN({ expr: 'smug', ...posesAt([[788, 'hip', 'cross'], [1030, 'cross', 'cross']], f), look: 0.7 });
  else if (f < 1288) IN({ expr: 'proud', L: hand ? 'lift' : 'reach', R: 'reach', look: 0.9, headTilt: 3 });
  else if (f >= 1675 && f < 1969) IN({ expr: f < 1846 ? 'smug' : 'proud', L: 'hip', R: 'cross', look: 0.5 });
  else if (f >= 1969) IN({ expr: f < 2046 ? 'determined' : 'grin', L: f < 2040 ? 'lift' : 'show', R: 'reach', look: 0.9, headTilt: 2 });

  // Hugo
  if (f < 479) { /* pas encore là */ }
  else if (f < 524) HU({ expr: 'smug', L: 'hip', R: 'point', look: -0.6 }, [1.4, 0, -0.55]);
  else if (f < 586) HU({ expr: 'proud', L: 'hip', R: 'show', look: -0.4, headTilt: 3 });
  else if (f < 631) HU({ expr: f < 606 ? 'smug' : 'laugh', L: 'hip', R: 'point', look: -0.7, headTilt: 3 });
  else if (f < 669) HU({ expr: 'laugh', L: 'belly', R: 'point', look: -0.7, headTilt: -3 });
  else if (f < 788) HU({ expr: 'sly', L: 'cross', R: 'cross', look: -0.7 });
  else if (f < 849) HU({ expr: 'smug', L: 'hip', R: 'reach', look: 0.5 }, [1.25, 0, -0.55]);
  else if (f < 924) HU({ expr: f < 878 ? 'smug' : 'laugh', L: 'hip', R: f < 878 ? 'point' : 'belly', look: -0.5, headTilt: 3 }, [1.25, 0, -0.55]);
  else if (f < 1030) HU({ expr: 'sly', L: 'hip', R: f < 975 ? 'reach' : 'point', look: 0.9 }, DOORH);
  else if (f < 1104) HU({ expr: 'grin', L: 'up', R: 'point', look: -0.6, headTilt: 3 }, [2.1, 0, -0.55]);
  else if (f < 1194) HU({ expr: 'laugh', L: 'belly', R: 'point', look: -0.6 }, [2.1, 0, -0.55]);
  else if (f >= 1675 && f < 1711) HU({ expr: 'determined', L: 'hip', R: 'hip', look: -0.4 });
  else if (f >= 1711 && f < 1778) HU({ expr: f < 1745 ? 'nervous' : 'shock', L: 'hip', R: 'reach', look: 0.3 });
  else if (f >= 1778 && f < 1846) HU({ expr: 'pained', L: 'head', R: 'reach', look: 0.5 });
  else if (f >= 1846 && f < 1894) HU({ expr: f < 1871 ? 'nervous' : 'shock', L: 'head', R: 'head', look: 0.3, ...(f >= 1871 ? { dy: 0 } : {}) });
  else if (f >= 1894 && f < 2046) HU({ expr: 'dazed', L: 'head', R: 'hip', look: 0.4 });

  // randonneurs
  if (inR(f, 1050, 1194)) out.push(...pop(hikers(10), 1060));
  if (inR(f, 1675, 1894)) out.push(...hikers(8, { exprs: ['smug', 'neutral', 'smile'], arms: ['hang', 'hip', 'cross'] }));
  if (inR(f, 1894, 2135)) out.push(...hikers(10, { exprs: ['shock', 'smile', 'grin'], arms: ['up', 'point', 'up', 'wave'], cheer: f >= 1969 ? 0.4 : 0 }));
  return out;
};
export const fxAt = () => [];
