// « La baguette sur la grille » (Vie quotidienne, boulangerie) — 49,5 s, 30 fps. Cadres calés sur phrases.json (whisper).
// Héroïne : Inès (apprentie, tablier jaune moutarde). Moqueur : Roméo (tablier turquoise, toque de travers), dans le même pétrin (le même four).
// Secondaire : le vieux monsieur (béret, veste verte, cabas). Plant : le tournevis rouge dans le sac (203-277) -> retour dans la main du vieux monsieur (1171-1227).
// Boucle : le dernier plan reprend le cadre de l'image 0 (grille + baguette) ; Roméo accroche la baguette.
import { M as E, frameOn, frameTwo, lerp, ramp, clamp, idle, blinkAt, q, shake, posesAt, calm, transition, hop, tremble } from '../motion.js';
import { beatMood, blendMood, mood } from '../moods.js';
import { SX, SZ, GRX, GRZ } from './world.js';
export const FPS = 30, TOTAL = 1485, DECK = 0;
export const LOOP = true;
export const CHAR3 = true;
export const SHOTS = [
  ['hook', 0], ['glisse', 114], ['vide', 166], ['plant', 203], ['romeo', 278], ['fantomes', 337], ['lundi', 384], ['mardi', 488], ['mercredi', 561], ['crus', 643],
  ['blemit', 724], ['inquiete', 814], ['vieux', 949], ['flash', 1050], ['retour', 1171], ['flamme', 1228], ['dores', 1291], ['visages', 1340], ['efface', 1379], ['boucle', 1440],
].map(([id, a], i, arr) => ({ id, a, b: (arr[i + 1]?.[1] ?? TOTAL) - 1 }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const inR = (f, a, b) => f >= a && f < b;
const sm = (f, a, b) => E.smooth(ramp(f, a, b));
const lp = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

// ---------- lumière : matin chaud (accroche), jour (décor, moqueur), le four meurt -> froid, explication bleue, doré ----------
export const BEATS = [['accroche', 0], ['decor', 114], ['moqueur', 278], ['montees', 384], ['explication', 949], ['resultat', 1228], ['fin', 1379]];
const FROID = mood('froid');
export const lightFor = (S, f) => {
  const b = beatMood(BEATS, f, TOTAL, { accroche: 'matin', decor: 'matin', moqueur: 'jour', montees: ['jour', 'jour'], explication: 'explication', resultat: 'dore', fin: 'matin' });
  const cold = inR(f, 606, 949) ? 0.55 * sm(f, 606, 660) * (1 - sm(f, 900, 949)) : 0;
  return cold > 0 ? blendMood(b, FROID, cold) : b;
};

// ---------- le monde ----------
const BAG = (f) => (f < 126 ? 1 : f >= 1461 ? clamp(ramp(f, 1461, 1466)) : 0);
export const worldAt = (f) => {
  const fire = f < 606 ? 1 : f < 620 ? 1 - sm(f, 606, 620) : f < 1228 ? 0.04 : lerp(0.04, 1, sm(f, 1228, 1270));
  const oven = inR(f, 1291, 1340) ? sm(f, 1291, 1300) : inR(f, 1340, 1350) ? 1 - sm(f, 1340, 1350) : 0;
  const drv = inR(f, 1171, 1291) ? [-3.45, 1.0, -2.0, inR(f, 1171, 1228) ? -0.35 : -0.9] : null;
  return {
    bag: BAG(f), swing: f < 126 ? 0.07 : 0.0, sac: f < 150 ? 0 : f < 166 ? 1 : f < 1097 ? 2 : 2, chalk: f < 405 ? 0 : f < 480 ? ramp(f, 405, 480) : f < 1380 ? 1 : 1 - ramp(f, 1380, 1410),
    crois: f >= 488 && f < 1379, fire, oven, clock: f < 561 ? 5 : 5 + ramp(f, 561, 643), win: 0.08, door: inR(f, 949, 1050) ? sm(f, 949, 965) : 0,
    loaves: f >= 643 && f < 1350 ? { at: 'oven', gold: f < 1291 ? 0 : 1 } : { at: 'none', gold: 0 },
    trays: f >= 643 && f < 1350 ? { gold: f < 1291 ? 0 : ramp(f, 1291, 1330) } : null, drv, dough: { at: 'none', rise: 0 },
  };
};

// ---------- positions ----------
const GX = GRX - 0.15, GY = 1.5, FZ = GRZ + 1.35;            // devant la grille
const INES_G = [GX + 0.55, 0, FZ], ROM_G = [GX - 1.0, 0, FZ + 0.05], OLD_G = [GX + 1.2, 0, FZ + 0.1];
const OVF = [-2.5, 0, -1.9], DOOR = [4.6, 0, -2.4];

const P_INES = (f) => (f < 563 ? INES_G : f < 600 ? lp(INES_G, [-1.3, 0, -1.9], sm(f, 563, 600)) : [-1.3, 0, -1.9]);
const P_ROM = (f) => (f < 278 ? null : f < 563 ? ROM_G : f < 600 ? lp(ROM_G, [0.0, 0, -1.5], sm(f, 563, 600)) : f < 1379 ? [0.0, 0, -1.5] : ROM_G);
const P_OLD = (f) => (f < 949 ? null : f < 1050 ? [3.0, 0, -1.6] : f < 1097 ? lp([GX + 2.6, 0, FZ + 0.2], OLD_G, sm(f, 1050, 1090)) : f < 1171 ? OLD_G : f < 1291 ? [-2.7, 0, -1.6] : null);

// ---------- caméras ----------
const mk = (pos, look, fov = 40, roll = 0, extra = {}) => ({ pos, look, fov, dist: Math.hypot(look[0] - pos[0], look[1] - pos[1], look[2] - pos[2]), roll, ...extra });
const hookCam = () => mk([GX + 0.15, 1.7, GRZ + 2.4], [GX - 0.25, 1.55, GRZ], 46);
const plantCam = () => mk([GRX + 0.5, 2.2, GRZ + 2.3], [GRX + 0.5, 2.2, GRZ], 34);
const retourCam = () => mk([-3.4, 1.25, -0.5], [-3.5, 1.0, -2.5], 36);
const CAMS = [
  { f: 0, ...hookCam() },
  { f: 114, ...frameTwo(INES_G, [GX - 0.5, 0, FZ], { headW: 0.3, s: 0.9, yaw: -12, frameY: 0.42 }), move: 10 },
  { f: 166, ...mk([GRX + 0.5, 1.7, GRZ + 2.6], [GRX + 0.5, 1.4, GRZ], 44), move: 8 },
  { f: 203, ...plantCam(), move: 8 },
  { f: 278, ...frameTwo(INES_G, ROM_G, { headW: 0.23, s: 0.9, yaw: 8, low: 4, frameY: 0.42 }), move: 10 },
  { f: 337, ...frameOn(ROM_G, { headW: 0.5, s: 0.9, yaw: 12, low: 8, frameY: 0.46 }), move: 7, punch: [350, 365] },
  { f: 384, ...frameTwo(INES_G, ROM_G, { headW: 0.26, s: 0.9, yaw: -6, frameY: 0.42 }), move: 10 },
  { f: 420, ...mk([GRX - 0.2, 1.3, GRZ + 2.6], [GRX - 0.2, 1.15, GRZ], 42), move: 10 },
  { f: 488, ...frameOn(ROM_G, { headW: 0.36, s: 0.9, yaw: 10, low: 10, frameY: 0.44, dutch: 4 }), move: 8, punch: [520] },
  { f: 561, ...mk([-2.6, 1.6, 0.4], [-3.4, 1.0, -2.6], 48), move: 8 },
  { f: 643, ...mk([1.6, 1.9, 0.9], [0.8, 1.0, -2.9], 52), move: 10 },
  { f: 724, ...frameOn([0, 0, -1.5], { headW: 0.36, s: 0.9, yaw: 8, low: 6, frameY: 0.44 }), move: 8 },
  { f: 760, ...frameOn([0, 0, -1.5], { headW: 0.6, s: 0.9, yaw: -6, low: 4, frameY: 0.5, dutch: 4 }), move: 7, punch: [765] },
  { f: 814, ...frameOn([-1.3, 0, -1.9], { headW: 0.42, s: 0.9, yaw: 8, low: 8, frameY: 0.44, dutch: 4 }), move: 10 },
  { f: 926, ...frameOn([-1.3, 0, -1.9], { headW: 0.55, s: 0.9, yaw: -10, low: 6, frameY: 0.5, dutch: 5 }), move: 5, punch: [930] },
  { f: 949, ...frameOn([3.0, 0, -1.6], { headW: 0.36, s: 0.95, yaw: -10, low: 20, frameY: 0.42 }), move: 8 },
  { f: 1050, ...mk([GX + 1.2, 1.6, GRZ + 4.4], [GX + 1.0, 1.3, GRZ], 44), move: 8 },
  { f: 1137, ...mk([GX + 1.0, 1.7, GRZ + 4.4], [GX + 1.0, 2.6, GRZ], 44), move: 10 },
  { f: 1171, ...retourCam(), move: 8 },
  { f: 1228, ...frameTwo([-2.7, 0, -1.6], [-1.3, 0, -1.9], { headW: 0.2, s: 0.9, yaw: 20, low: 6, frameY: 0.42 }), move: 8 },
  { f: 1291, ...mk([-2.2, 1.4, 0.4], [-3.5, 0.95, -2.7], 50), move: 8 },
  { f: 1340, ...frameTwo([-1.3, 0, -1.9], [0.0, 0, -1.5], { headW: 0.34, s: 0.9, yaw: 0, low: 8, frameY: 0.44 }), move: 8, punch: [1350] },
  { f: 1379, ...frameOn(ROM_G, { headW: 0.34, s: 0.9, yaw: 8, low: 8, frameY: 0.44 }), move: 10 },
  { f: 1440, ...hookCam(), move: 16 },
];
const TRS = [[561, 'whip', 1], [949, 'push', 1], [1050, 'whip', -1], [1171, 'whip', 1], [1291, 'whip', -1], [1379, 'whip', -1]];
export const camAt = (f) => {
  for (const [b, type, dir] of TRS) if (f >= b - 5 && f < b + 5) return transition(type, calm(CAMS, b - 6), calm(CAMS, b + 4), f, b - 5, 10, { dir });
  let c = calm(CAMS, f);
  if (f >= 926 && f < 936) c = shake(c, f, 926, 0.02, 10);
  return c;
};
export const dofAt = (f) => { const C = camAt(f), id = shotAt(f).id; return { focus: C.dist ?? 5, cinf: id === 'plant' || id === 'retour' ? 1 : 2, near: 1.2 }; };

// ---------- effets 3D ----------
const BAGM = [GRX - 0.25, 1.2, GRZ + 0.1], OVM = [-3.6, 0.95, -2.7];
export const envAt = (f) => {
  const id = shotAt(f).id;
  const e = { motes: 0.05 };
  if (f < 126) e.smoke = [{ at: BAGM, f0: 0, f1: 126, rate: 7, size: 0.22, col: '#ffffff', rise: 0.5 }];
  if (id === 'mercredi') e.sparks = [{ at: OVM, f0: 606, rate: 40, speed: 3 }], e.smoke = [{ at: OVM, f0: 606, f1: 643, rate: 8, size: 0.4, col: '#555560', rise: 0.3 }];
  if (id === 'flash') e.smoke = [{ at: [GX + 0.4, 3.2, GRZ - 1.2], f0: 1137, f1: 1171, rate: 10, size: 0.5, col: '#666670', rise: 0.3 }];
  if (id === 'flamme' || id === 'retour') e.sparks = [{ at: OVM, f0: 1228, rate: 50, speed: 4 }], e.embers = [{ at: OVM, f0: 1228, rate: 20 }];
  if (id === 'dores') e.smoke = [{ at: [-3.2, 1.1, -2.2], f0: 1291, f1: 1340, rate: 10, size: 0.45, col: '#fff0d0', rise: 0.4 }];
  if (id === 'boucle' || id === 'efface') e.smoke = [{ at: BAGM, f0: 1461, f1: 1485, rate: 7, size: 0.22, col: '#ffffff', rise: 0.5 }];
  return e;
};

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.ines = { tunic: '#e8b422', apron: '#e8b422', skin: '#b9825a', hair: '#2a1a12', mop: 'mop', brows: '#2a1a12', hat: 'foulard', hatCol: '#d6322e', buttons: true, head: 1.12, legs: 0.9 };
  O.romeo = { tunic: '#f4f1e6', apron: '#18b8d8', skin: '#f4c9a4', hair: '#c8501e', brows: '#6a2a10', hat: 'toqueB', stout: true, head: 1.0, legs: 1.0 };
  O.vieux = { tunic: '#4f8a4a', skin: '#e9b890', hair: '#d8d4cc', moustache: '#d8d4cc', brows: '#bdb8b0', cap: '#3a3a4a', buttons: true, lapels: '#3f6f3e', thin: true, head: 1.02, legs: 1.0 };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I_ = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I_.bob, 3), tilt: q(I_.tilt, 0), headTilt: q(I_.headTilt, 0), ...o }; };
const talk = (f, a, b) => (f >= a && f < b ? { talk: true } : {});
const face = (dx, dz) => Math.atan2(dx, dz);
const stepAt = (f, a, b, v = 0.045) => (f >= a && f < b ? { step: q((f * v) % 1, 2) } : {});

export const actorsAt = (f, T) => {
  const out = [];
  const A = (who, seed, o, pos, ex = {}) => out.push(R_(T, who, life(f, seed, o), pos, { ground: pos[1] || DECK, ...ex }));
  const street = f < 561 || inR(f, 1050, 1171) || f >= 1379;
  // ---- Inès ----
  if (!(f >= 1379 && f < TOTAL) && !inR(f, 1050, 1171) && !inR(f, 166, 278)) {
    const ip = P_INES(f);
    const ix = f < 114 ? 'smile' : f < 203 ? 'smile' : f < 278 ? 'squint' : f < 384 ? 'nervous' : f < 488 ? 'stubborn' : f < 643 ? 'deadpan' : f < 724 ? 'pained' : f < 926 ? 'nervous' : f < 1228 ? 'nervous' : f < 1291 ? 'smile' : 'laugh';
    let pose = posesAt([[0, 'up', 'hip'], [114, 'carry', 'carry'], [150, 'hip', 'hip'], [384, 'push', 'push'], [488, 'hip', 'hip'], [643, 'head', 'head'], [814, 'hang', 'hang'], [1291, 'up', 'up']], f);
    if (f < 126) pose = { ...pose, L: 'up', R: 'hip', holdL: 'pain' };
    else if (inR(f, 126, 150)) pose = { ...pose, holdL: 'pain', holdR: 'pain', L: 'carry', R: 'carry' };
    A('ines', 21, { expr: ix, ...pose, look: f < 1228 ? 0.5 : -0.4, ...stepAt(f, 563, 600), ...(f >= 1340 && f < 1379 ? { expr: 'laugh' } : {}) },
      ip, { s: 0.88, yaw: f < 278 ? face(-0.2, 1) : f < 563 ? face(-0.5, 1) : f < 1228 ? face(0.5, 1) : face(-0.4, 1), ...(f >= 1291 && f < 1379 ? hop(f, 1300, 0.12, 12) : {}) });
  }
  // ---- Roméo ----
  const rp = P_ROM(f);
  if (rp) {
    const rx = f < 337 ? 'smug' : f < 384 ? 'laugh' : f < 488 ? 'smug' : f < 561 ? 'sly' : f < 724 ? 'nervous' : f < 814 ? 'shock' : f < 1228 ? 'nervous' : f < 1340 ? 'shock' : f < 1379 ? 'dazed' : f < 1425 ? 'pained' : 'smile';
    let pose = posesAt([[278, 'cross', 'cross'], [337, 'hip', 'point'], [384, 'cross', 'reach'], [488, 'hip', 'up'], [561, 'hip', 'hip'], [724, 'head', 'head'], [814, 'hang', 'hang'], [1379, 'hip', 'reach'], [1425, 'hang', 'show']], f);
    if (inR(f, 384, 488)) pose = { ...pose, holdR: 'tool' };
    if (f >= 1425) pose = { ...pose, holdR: 'pain' };
    if (f >= 1461) pose = { ...pose, holdR: undefined, R: 'up' };
    if (pose.holdR === undefined) delete pose.holdR;
    A('romeo', 9, { expr: rx, ...pose, look: f < 561 ? -0.6 : 0.4, headTilt: inR(f, 337, 384) ? 6 : 0, ...talk(f, 337, 384), ...talk(f, 760, 814), ...stepAt(f, 563, 600), ...stepAt(f, 1379, 1425) },
      rp, { s: 0.95, yaw: f < 563 ? face(0.6, 1) : face(0.3, 1), ...(inR(f, 337, 384) ? { dy: Math.abs(Math.sin(f * 0.5)) * 0.02, roll: Math.sin(f * 0.5) * 0.03, marks: false } : {}), ...(inR(f, 760, 814) ? tremble(f, 0.008, 3) : {}) });
  }
  // ---- le vieux monsieur ----
  const op = P_OLD(f);
  if (op) {
    const ox = f < 1050 ? 'deadpan' : f < 1171 ? 'squint' : f < 1291 ? 'determined' : 'smile';
    let pose = posesAt([[949, 'hang', 'hang'], [1050, 'hang', 'reach'], [1097, 'hang', 'hang'], [1171, 'hang', 'hang'], [1228, 'hip', 'lift']], f);
    if (inR(f, 1171, 1228)) pose = { ...pose, R: 'reach' };
    if (f >= 1228) pose = { ...pose, R: 'push' };
    if (pose.holdR === undefined) delete pose.holdR;
    A('vieux', 33, { expr: ox, ...pose, look: 0.3, ...stepAt(f, 960, 1040, 0.05), ...stepAt(f, 1050, 1090, 0.05), ...(f >= 1097 && f < 1171 ? { holdL: 'pain' } : {}) },
      op, { s: 0.95, yaw: f < 1050 ? face(-0.7, 1) : f < 1171 ? face(-0.4, 1) : face(-1, -0.4) });
  }
  return out;
};
export const fxAt = () => [];
