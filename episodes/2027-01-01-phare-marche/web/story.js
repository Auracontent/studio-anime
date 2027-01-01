// « Ce phare de briques se met à marcher » (Histoire vraie, Cape Hatteras 1999) — 43,3 s, 30 fps. Cadres calés sur phrases.json (whisper).
// Héros : le chef de chantier (veste rouge, casque jaune). Moqueur : un habitant (gilet orange, casquette bleue). Secondaires : deux ouvriers, une curieuse.
// Plant : les petits rouleaux d'acier sous les poutres (344-405) -> retour même cadrage (790-866).
// Boucle : le dernier plan reprend le cadrage de l'image 0 (phare qui glisse), mais à 46 m de là : fondu seul (pas de glissade).
import { M as E, frameOn, frameTwo, lerp, ramp, clamp, idle, blinkAt, q, shake, posesAt, calm, transition, tremble, crowd } from '../motion.js';
import { beatMood, blendMood, mood } from '../moods.js';
import { TZ, SHORE, X0 } from './world.js';
export const FPS = 30, TOTAL = 1298, DECK = 0;
export const LOOP = true;
export const CHAR3 = true;
export const SHOTS = [
  ['hook', 0], ['cote', 104], ['mer', 207], ['poutres', 276], ['plant', 344], ['habitants', 405], ['replique', 439], ['souleve', 515], ['pousse', 575], ['immobile', 632],
  ['curieux', 698], ['retour', 790], ['piano', 880], ['temps', 1008], ['droit', 1108], ['bouche', 1138], ['large', 1198], ['boucle', 1262],
].map(([id, a], i, arr) => ({ id, a, b: (arr[i + 1]?.[1] ?? TOTAL) - 1 }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const inR = (f, a, b) => f >= a && f < b;
const sm = (f, a, b) => E.smooth(ramp(f, a, b));

// ---------- lumière : matin chaud (accroche), jour, soir qui vient, bleu pour l'explication, doré ----------
export const BEATS = [['accroche', 0], ['decor', 104], ['moqueur', 405], ['montees', 515], ['explication', 790], ['resultat', 1008], ['fin', 1262]];
export const lightFor = (S, f) => beatMood(BEATS, f, TOTAL, { accroche: 'matin', decor: 'jour', moqueur: 'jour', montees: ['jour', 'soir'], explication: 'explication', resultat: 'dore', fin: 'matin' });

// ---------- le phare avance ----------
export const TXE = 44;
const step = (f, a, b, d) => d * sm(f, a, b);
export const TX = (f) => {
  let x = X0 + 1.6 * E.easeOut(clamp(f / 108));
  x += step(f, 575, 592, 0.6) + step(f, 598, 615, 0.6) + step(f, 618, 632, 0.6);
  x += step(f, 700, 720, 0.3) + step(f, 745, 765, 0.3) + step(f, 775, 790, 0.2);
  x += 1.4 * ramp(f, 790, 866);
  return x + (TXE - 4.6 - X0 - 1.6) * sm(f, 1008, 1120);
};
const PUSH = [[575, 592], [598, 615], [618, 632], [634, 664], [700, 720], [745, 765], [775, 790], [790, 866]];
const RAM = (f) => { let r = 0; for (const [a, b] of PUSH) { if (f >= a && f < b) r = Math.max(r, E.smooth(ramp(f, a, b))); else if (f >= b && f < b + 8) r = Math.max(r, 1 - ramp(f, b, b + 8)); } return r; };
const LIFT = (f) => 0.3 * sm(f, 515, 545) * (1 - sm(f, 560, 575));
const BEAMX = (f) => lerp(X0 + 11, X0 + 6.6, sm(f, 276, 344));
const PX = (f) => (f < 880 ? 17 : f < 940 ? lerp(17, 18.6, ramp(f, 880, 940)) : lerp(18.6, 26, E.easeOut(ramp(f, 940, 1008))));
export const worldAt = (f) => ({ tx: TX(f), lift: LIFT(f), ram: RAM(f), beam: inR(f, 276, 405) ? [BEAMX(f), 1.0, -3.4] : null, px: inR(f, 880, 1008) ? PX(f) : null });

// ---------- caméras ----------
const mk = (pos, look, fov = 40, roll = 0, extra = {}) => ({ pos, look, fov, dist: Math.hypot(look[0] - pos[0], look[1] - pos[1], look[2] - pos[2]), roll, ...extra });
const hookCam = (tx, f = 0) => mk([tx + 2.6, 1.8, TZ + 17.5], [tx + 0.3, 3.7, TZ], 46);
const plantCam = (tx) => mk([tx + 0.4, 0.6, TZ + 2.4 + 4.6], [tx + 0.4, 0.75, TZ + 2.4], 44);
const RT = (dx, z = -2.6) => (f) => [TX(f) + dx, 0, z];
const CHEF = RT(-2.6, -2.5), OUV1 = RT(-5.1, -3.0), OUV2 = RT(-6.4, -2.5), HAB = RT(-1.2, -1.4), DAME = RT(-0.2, -1.3);
const CAMS = [
  { f: 0, ...hookCam(X0), trk: 0.5, anc: 0 },
  { f: 104, ...mk([TX(104) + 20, 8.5, TZ + 32], [TX(104) + 1, 12, TZ], 46), cut: true },
  { f: 207, ...mk([2.8, 1.2, TZ + 9], [-6.5, 1.6, TZ + 1], 50), cut: true },
  { f: 276, ...mk([X0 + 11, 1.7, -3.4 + 13.5], [X0 + 11, 1.2, -3.4], 46), cut: true, trk: 1, anc: 276 },
  { f: 344, ...plantCam(TX(344)), move: 8 },
  { f: 405, ...frameTwo(HAB(405), CHEF(405), { headW: 0.24, s: 0.95, yaw: 10, low: 4, frameY: 0.42 }), move: 8 },
  { f: 439, ...frameOn(HAB(439), { headW: 0.5, s: 0.95, yaw: 12, low: 10, frameY: 0.46, dutch: 4 }), move: 8, punch: [470] },
  { f: 515, ...mk([TX(515) - 1.2, 1.3, TZ + 12.5], [TX(515) - 3.0, 1.8, TZ + 1], 50), move: 8 },
  { f: 575, ...mk([TX(575) - 3.0, 1.3, TZ + 11], [TX(575) - 4.4, 1.3, TZ + 3.2], 48), move: 8, trk: 1, anc: 575 },
  { f: 632, ...frameTwo(CHEF(632), OUV1(632), { headW: 0.26, s: 0.95, yaw: -8, low: 4, frameY: 0.42, dutch: 3 }), move: 8, trk: 1, anc: 632 },
  { f: 698, ...frameTwo(DAME(698), HAB(698), { headW: 0.26, s: 0.95, yaw: 6, low: 6, frameY: 0.42 }), move: 8 },
  { f: 745, ...mk([TX(745) + 3, 1.2, TZ + 9.5], [TX(745) + 0.5, 6.5, TZ], 50), move: 8 },
  { f: 790, ...plantCam(TX(790)), move: 8, trk: 1, anc: 790 },
  { f: 880, ...mk([PX(880) + 3.0, 1.9, 5.6], [PX(880) + 0.6, 1.0, -1], 44), cut: true, fol: PX, trk: 0.6, anc: 880 },
  { f: 940, ...mk([PX(940) + 4, 1.9, 5.6], [PX(940) + 1.3, 1.0, -1], 44), move: 8, fol: PX, trk: 0.9, anc: 940 },
  { f: 1008, ...mk([TX(1008) - 1.5, 2.0, TZ + 26], [TX(1008) + 3.0, 7.5, TZ], 50), cut: true, trk: 0.85, anc: 1008 },
  { f: 1108, ...mk([TXE + 3, 0.7, TZ + 15], [TXE, 13, TZ], 52, 0, {}), cut: true },
  { f: 1138, ...frameOn(RT(0, -1.6)(1138).map((v, i) => (i === 0 ? TXE - 4.6 : v)), { headW: 0.5, s: 0.95, yaw: 10, low: 6, frameY: 0.46, dutch: 3 }), move: 8, punch: [1150] },
  { f: 1198, ...mk([TXE - 18, 22, TZ + 96], [TXE - 22, 6, TZ], 52), cut: true },
  { f: 1262, ...hookCam(TXE), cut: true },
];
const TRS = [[104, 'push', 1], [207, 'whip', -1], [276, 'whip', 1], [880, 'whip', 1], [1008, 'whip', -1], [1108, 'whip', 1], [1198, 'rise', 1], [1262, 'whip', 1]];
const trkOffset = (f) => { let k = null; for (const c of CAMS) if (f >= c.f) k = c; return k && k.trk ? ((k.fol || TX)(f) - (k.fol || TX)(k.anc)) * k.trk : 0; };
const camBase = (f) => { const c = calm(CAMS, f), dx = trkOffset(f); return dx ? { ...c, pos: [c.pos[0] + dx, c.pos[1], c.pos[2]], look: [c.look[0] + dx, c.look[1], c.look[2]] } : c; };
export const camAt = (f) => {
  for (const [b, type, dir] of TRS) if (f >= b - 5 && f < b + 5) return transition(type, camBase(b - 6), camBase(b + 4), f, b - 5, 10, { dir });
  let c = camBase(f);
  if (f >= 515 && f < 525) c = shake(c, f, 515, 0.02, 10);
  return c;
};
export const dofAt = (f) => { const C = camAt(f), id = shotAt(f).id; return { focus: C.dist ?? 5, cinf: id === 'plant' || id === 'retour' ? 1 : 2, near: 1.2 }; };

// ---------- effets 3D ----------
export const envAt = (f) => {
  const id = shotAt(f).id, tx = TX(f);
  const e = { motes: 0.04, sea: { y: -0.05, amp: id === 'mer' || id === 'cote' ? 0.55 : 0.3, col: '#39a9bf', deep: '#1d6f8a', foam: '#f2fbff', within: { c: [SHORE - 52.5, -10], rx: 52.5, rz: 150 } } };
  const sm_ = [];
  for (const [a, b] of PUSH) if (f >= a && f < b + 8 && (a < 634 || a > 690)) sm_.push({ at: [tx - 3.3, 0.4, TZ + 3], f0: a, f1: b + 8, rate: 7, size: 0.7, col: '#e6cfa0', rise: 0.2 });
  if (inR(f, 634, 672)) sm_.push({ at: [tx - 5, 0.6, TZ + 0.5], f0: 634, f1: 672, rate: 10, size: 0.5, col: '#d8d8dc', rise: 0.35 });
  if (id === 'temps') sm_.push({ at: [tx - 3.5, 0.5, TZ + 3], f0: 1008, f1: 1124, rate: 12, size: 0.9, col: '#e6cfa0', rise: 0.15 });
  if (id === 'hook') sm_.push({ at: [tx - 3.6, 0.4, TZ + 3.6], f0: 0, f1: 108, rate: 7, size: 0.7, col: '#e6cfa0', rise: 0.2 });
  if (sm_.length) e.smoke = sm_;
  const sp = [];
  for (const f0 of [220, 244, 262]) if (f >= f0 && f < f0 + 48) sp.push({ at: [SHORE + 0.4, 0.2, TZ + 7 + (f0 - 220) * 0.04], f0, n: 140, power: 4, col: '#f2fbff' });
  if (sp.length) e.spray = sp;
  if (inR(f, 515, 575)) e.sparks = [{ at: [tx - 4, 0.9, TZ + 3], f0: 520, f1: 560, rate: 10, speed: 1.6, col: '#ffd070' }];
  return e;
};

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.cdc = { tunic: '#d8262c', skin: '#c98f6a', hat: 'hardhat', hatCol: '#f2c230', hair: '#2a1a12', moustache: '#2a1a12', brows: '#2a1a12', lapels: '#a81e22', buttons: true, belt: true, stout: true, head: 1.05, legs: 0.95 };
  O.hab = { tunic: '#f0781e', skin: '#f0c8a0', cap: '#2a4a7a', beard: '#d8d4cc', brows: '#b8b4ac', lapels: '#f8a040', buttons: true, stout: true, head: 1.08, legs: 0.9 };
  O.ouv1 = { tunic: '#18b8d8', skin: '#8a5a3c', hat: 'hardhat', hatCol: '#f6f6f0', hair: '#1a1411', brows: '#1a1411', cuffs: '#0f7f96', head: 1.0, legs: 1.05 };
  O.ouv2 = { tunic: '#8a3aa8', skin: '#f4c9a4', hat: 'hardhat', hatCol: '#f08a2a', hair: '#c8501e', brows: '#8a3a10', thin: true, head: 0.98, legs: 1.1 };
  O.dame = { tunic: '#e87aa8', dress: '#e87aa8', skin: '#e8b890', hat: 'paille', hatCol: '#f1e6c8', hair: '#4a2a1a', brows: '#4a2a1a', ribbon: '#3a6ad8', head: 1.05 };
  O.vois1 = { tunic: '#3fa07a', skin: '#f0c8a0', cap: '#e8c24a', hair: '#7a4a2a', brows: '#7a4a2a', head: 1.0 };
  O.vois2 = { tunic: '#7a5ac8', skin: '#b9825a', mop: 'quiff', hair: '#1a1411', brows: '#1a1411', thin: true, head: 1.0 };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I_ = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I_.bob, 3), tilt: q(I_.tilt, 0), headTilt: q(I_.headTilt, 0), ...o }; };
const talk = (f, a, b) => (f >= a && f < b ? { talk: true } : {});
const face = (dx, dz) => Math.atan2(dx, dz);
const stepAt = (f, a, b, v = 0.045) => (f >= a && f < b ? { step: q((f * v) % 1, 2) } : {});

export const actorsAt = (f, T) => {
  const out = [];
  const A = (who, seed, o, pos, ex = {}) => out.push(R_(T, who, life(f, seed, o), pos, { ground: pos[1] || DECK, ...ex }));
  const onSite = f >= 276 && f < 1008;
  const piano = inR(f, 880, 1008);
  // ---- le chef (héros) ----
  if (onSite && !piano && !inR(f, 344, 405) && !inR(f, 790, 866) && !inR(f, 439, 515) && !inR(f, 698, 790) || inR(f, 405, 439)) {
    const ex = f < 515 ? 'determined' : f < 575 ? 'determined' : f < 632 ? 'determined' : f < 698 ? 'squint' : 'determined';
    let pose = posesAt([[276, 'point', 'hip'], [405, 'hip', 'cross'], [515, 'up', 'hip'], [575, 'hip', 'point'], [632, 'chin', 'hip']], f);
    if (inR(f, 515, 575)) pose = { ...pose, holdR: 'tool', R: 'reach' };
    if (pose.holdR === undefined) delete pose.holdR;
    A('cdc', 5, { expr: ex, ...pose, look: -0.5 }, f < 405 ? RT(-0.6, -2.2)(f) : CHEF(f), { s: 0.95, yaw: face(-0.3, 1) });
  }
  // ---- ouvriers ----
  if (inR(f, 276, 344)) {  // portent la poutre
    const bx = BEAMX(f);
    A('ouv1', 11, { expr: 'determined', L: 'carry', R: 'carry', look: 0.4, ...stepAt(f, 276, 344, 0.06) }, [bx - 2.0, 0, -3.4], { s: 0.95, yaw: face(-0.7, 1) });
    A('ouv2', 13, { expr: 'pained', L: 'carry', R: 'carry', look: -0.4, ...stepAt(f, 276, 344, 0.06) }, [bx + 2.0, 0, -3.4], { s: 0.95, yaw: face(-0.7, 1) });
  } else if (inR(f, 515, 698) || inR(f, 405, 439)) {
    const push = inR(f, 575, 632);
    A('ouv1', 11, { expr: inR(f, 632, 698) ? 'pained' : 'determined', ...(push ? { L: 'push', R: 'push' } : inR(f, 632, 698) ? { L: 'shrug', R: 'shrug' } : { L: 'up', R: 'hip' }), look: 0.4, ...(push ? tremble(f, 0.006, 3) : {}) }, OUV1(f), { s: 0.95, yaw: face(0.4, 1) });
    A('ouv2', 13, { expr: inR(f, 632, 698) ? 'nervous' : 'determined', ...(push ? { L: 'push', R: 'push' } : inR(f, 632, 698) ? { L: 'head', R: 'head' } : { L: 'lift', R: 'lift' }), look: 0.4, ...(push ? tremble(f, 0.006, 5) : {}) }, OUV2(f), { s: 0.95, yaw: face(0.4, 1) });
  }
  // ---- l'habitant (moqueur) ----
  if (inR(f, 405, 515) || inR(f, 632, 790) || inR(f, 1138, 1298)) {
    const late = f >= 1138;
    const ex = f < 439 ? 'stubborn' : f < 515 ? 'stern' : f < 698 ? 'smug' : f < 790 ? 'nervous' : f < 1170 ? 'shock' : 'dazed';
    let pose = posesAt([[405, 'up', 'up'], [439, 'fist', 'point'], [515, 'cross', 'cross'], [698, 'temple', 'temple'], [1138, 'head', 'head'], [1170, 'hang', 'hang']], f);
    const pos = late ? [TXE - 4.6, 0, -1.6] : HAB(f);
    A('hab', 7, { expr: ex, ...pose, look: 0.3, headTilt: inR(f, 439, 515) ? 4 : 0, ...talk(f, 439, 515), ...(inR(f, 439, 481) ? tremble(f, 0.01, 2) : {}) }, pos, { s: 0.98, yaw: face(0.4, 1) });
  }
  // ---- la curieuse ----
  if (inR(f, 698, 790)) A('dame', 17, { expr: 'nervous', L: 'temple', R: 'temple', look: -0.4 }, DAME(f), { s: 0.95, yaw: face(-0.4, 1) });
  // ---- foule de voisins ----
  if (inR(f, 405, 515)) out.push(...crowd(T, f, { center: [TX(f) - 2, 0, -4.2], n: 6, w: 7, d: 1.5, outfits: ['vois1', 'vois2', 'dame'], exprs: ['nervous', 'stern', 'shock'], seed: 4, s: 0.95 }));
  if (inR(f, 698, 790)) out.push(...crowd(T, f, { center: [TX(f) + 2.5, 0, -4.4], n: 7, w: 9, d: 1.5, outfits: ['vois1', 'vois2', 'dame', 'hab'], exprs: ['nervous', 'squint', 'shock'], seed: 6, s: 0.95 }));
  if (inR(f, 1138, 1198)) out.push(...crowd(T, f, { center: [TXE - 3, 0, -4.4], n: 6, w: 8, d: 1.5, outfits: ['vois1', 'vois2', 'dame'], exprs: ['shock', 'dazed', 'shock'], seed: 8, s: 0.95 }));
  // ---- piano (explication) : l'ouvrier pousse, puis un doigt suffit ----
  if (piano) {
    const px = PX(f), poke = f >= 940;
    A('ouv2', 13, { expr: poke ? 'smug' : 'pained', ...(poke ? { L: 'hip', R: 'point' } : { L: 'push', R: 'push' }), look: 0.6, ...(poke ? {} : { ...stepAt(f, 880, 940, 0.02), ...tremble(f, 0.008, 5) }) }, [px - 1.9 + (poke ? 0.4 : 0), 0, -1.0], { s: 0.95, yaw: face(0.8, 1) });
  }
  // ---- résultat : le chef et les ouvriers devant le phare arrivé ----
  if (inR(f, 1108, 1298) && !inR(f, 1138, 1198) && f < 1262) {
    A('cdc', 5, { expr: 'smile', L: 'fist', R: 'hip', look: 0.3 }, [TXE - 2.4, 0, TZ + 8], { s: 0.95, yaw: face(0.2, 1) });
    A('ouv1', 11, { expr: 'laugh', L: 'up', R: 'up', look: 0 }, [TXE - 4.4, 0, TZ + 8.2], { s: 0.95, yaw: face(0.2, 1) });
    A('ouv2', 13, { expr: 'grin', L: 'up', R: 'fist', look: 0 }, [TXE - 0.6, 0, TZ + 8.2], { s: 0.95, yaw: face(-0.2, 1) });
  }
  return out;
};
export const fxAt = () => [];
