// « Goddard et la fusée dans le champ de choux » (Histoire vraie) — 65,5 s, 30 fps, 1964 images. Cadres calés sur phrases.json (whisper).
// Héros : Goddard (manteau bleu, casquette ocre, moustache). Moqueur : le rédacteur du grand journal (haut-de-forme, lunettes). Secondaires : les voisins (paille, foulard).
// Plants : le journal punaisé sur la grange (402-425, ~13 s) -> retour : MÊME cadre KJ avec l'encadré de correction (1832-1886) ; moteur en haut / réservoir dessous (793-902).
import { M as E, lerp3, frameOn, frameTwo, lerp, ramp, clamp, idle, blinkAt, q, calm, crane, transition, shake, posesAt, crowd } from '../motion.js';
import { beatMood, blendMood, mood } from '../moods.js';
const EXPL = mood('explication', { hemi: 1.75, sunI: 2.7, exposure: 1.3, sat: 1.1 });
import { RP, LAND, JP, OFF, DEMO, SPACE } from './world.js';
export const FPS = 30, TOTAL = 1964, DECK = 0;
export const LOOP = true;
export const SHOTS = [
  ['hook', 0], ['decor', 114], ['lune', 203], ['rediteur', 288], ['rediteur2', 359], ['plant', 402], ['vide', 425], ['voisins', 560], ['goddard', 620],
  ['boulons', 653], ['oxygene', 720], ['bete', 793], ['moteur', 847], ['matin', 902], ['cadre', 939], ['oublie', 1042], ['pousse', 1162], ['gaz', 1225], ['ballon', 1348], ['vide2', 1462],
  ['feu', 1568], ['monte', 1613], ['tombe', 1700], ['choux', 1726], ['an49', 1752], ['correction', 1832], ['rediteur3', 1886], ['fin', 1939],
].map(([id, a], i, arr) => ({ id, a, b: (arr[i + 1]?.[1] ?? TOTAL) - 1 }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const inR = (f, a, b) => f >= a && f < b;
const ez = (t) => E.smooth(clamp(t));

// ---------- lumière ----------
export const BEATS = [['accroche', 0], ['decor', 114], ['moqueur', 288], ['montees', 560], ['explication', 1042], ['resultat', 1568]];
export const lightFor = (S, f) => {
  if (inR(f, 902, 1042)) return blendMood(blendMood('soir', 'froid', ramp(f, 902, 940)), EXPL, ramp(f, 1020, 1042));
  return beatMood(BEATS, f, TOTAL, { accroche: 'dore', decor: 'jour', moqueur: 'jour', montees: ['jour', 'soir'], explication: EXPL, resultat: 'dore' });
};

// ---------- positions ----------
const GP = [-0.1, 0, -1.7];                 // Goddard
const BOUL = [RP[0] - 1.5, 0, -1.4];
const G0 = [-0.5, 0, 0.1];
const NB1 = [-2.1, 0, -1.4], NB2 = [-3.4, 0, -2.0];   // voisins
const ED = [OFF[0] + 1.0, 0, -1.2];         // rédacteur (bureau)
const GD = [DEMO[0] - 1.9, 0, 0.3];         // Goddard sur le plateau
const EDF = [-0.3, 0, -1.0];                // rédacteur dans le champ (fin)
const dm = (x, y, z, lx, ly, lz, fov = 40, d = 4) => ({ pos: [DEMO[0] + x, y, z], look: [DEMO[0] + lx, ly, lz], fov, dist: d });
const AB = (x, y, z, lx, ly, lz, fov = 40, d = 5) => ({ pos: [x, y, z], look: [lx, ly, lz], fov, dist: d });
const KJ = AB(JP[0] + 0.3, 1.75, -1.7, JP[0], 1.72, -6.0, 40, 4.3);     // cadre du journal (plant et retour)
const hookCam = (f) => ({ pos: [-0.7 + 0.45 * Math.sin(f / 46), 1.45 + 0.12 * Math.sin(f / 31), 1.35], look: [RP[0] - 0.3, 2.2, RP[2]], fov: 52, dist: 4.2, roll: 0 });

// ---------- vol de la fusée ----------
const T0 = 1596, TP = 1680, TL = 1745;
const rocketAt = (f) => {
  if (f < T0 || f >= 1752) return { x: RP[0], y: 0.12, r: 0 };
  if (f >= TL) return { x: LAND[0], y: 0.5, r: -1.45 };
  const u = (f - T0) / (TL - T0), x = RP[0] + (LAND[0] - RP[0]) * u;
  const y = f < TP ? 12 * Math.sin((Math.PI / 2) * ez((f - T0) / (TP - T0)) ** 0.8) : 12 * (1 - ((f - TP) / (TL - TP)) ** 2);
  return { x, y: Math.max(0.5, y) + 0.12, r: -1.45 * u ** 1.6 };
};

// ---------- états du monde ----------
export const worldAt = (f) => {
  const S = {}, rk = rocketAt(f);
  S.rkx = rk.x; S.rky = rk.y; S.rkz = RP[2] + (LAND[2] - RP[2]) * clamp((rk.x - RP[0]) / (LAND[0] - RP[0])); S.rkr = rk.r;
  S.fl = f < 114 ? 1 - ramp(f, 100, 126) : inR(f, 1568, 1672) ? ramp(f, 1568, 1590) : inR(f, 1672, 1682) ? 1 - ramp(f, 1672, 1682) : f >= 1944 ? ramp(f, 1944, 1963) : 0;
  S.shk = f < 114 ? 1 : inR(f, 1575, 1600) ? 1 : f >= 1950 ? 1 : 0;
  S.burn = inR(f, 1590, 1752) ? 1 : 0;
  S.corr = f >= 1832 ? 1 : 0; S.cal = f >= 1752 && f < 1939 ? 1 : f >= 1752 ? 1 : 0; S.cal = f >= 1752 ? 1 : 0;
  // plateau
  S.mrv = inR(f, 1042, 1348) ? 1 : 0; S.mfl = inR(f, 1170, 1348) ? 1 : 0;
  S.gas = inR(f, 1225, 1348) ? ramp(f, 1225, 1250) : 0; S.up = inR(f, 1285, 1348) ? ramp(f, 1285, 1305) : 0;
  S.mr = f < 1285 ? 0 : 0.9 * ez(ramp(f, 1285, 1340));
  S.jp = inR(f, 1042, 1162) ? 1 : 0; S.xx = inR(f, 1100, 1162) ? 1 : 0;
  S.bal = inR(f, 1352, 1462) ? ramp(f, 1356, 1450) : -1;
  S.sp = inR(f, 1462, 1568) ? ramp(f, 1466, 1560) : 0;
  return S;
};

// ---------- caméras ----------
const CAMS = [
  { f: 0, ...hookCam(0) },
  { f: 114, pos: [4, 2.6, 7.5], look: [1, 1.2, -3], fov: 50, dist: 8, move: 12 },
  { f: 203, ...frameOn(GP, { headW: 0.36, yaw: -10, low: 14 }), move: 10 },
  { f: 288, ...frameOn(ED, { headW: 0.36, yaw: -8, low: 6 }), move: 10 },
  { f: 359, ...frameOn(ED, { headW: 0.5, yaw: 6, low: 8, frameY: 0.42 }), move: 8, punch: [365] },
  { f: 402, ...KJ, move: 8 },
  { f: 425, ...frameOn(ED, { headW: 0.4, yaw: -10, low: 4 }), move: 8, punch: [464, 539] },
  { f: 560, ...frameTwo(NB1, NB2, { headW: 0.24, yaw: 12, low: 4 }), move: 10, punch: [596] },
  { f: 620, ...frameTwo(GP, NB1, { headW: 0.24, yaw: -14, low: 6 }), move: 10 },
  { f: 653, ...frameTwo(BOUL, [RP[0] - 0.2, 0, -2.3], { headW: 0.24, yaw: -22, low: 6 }), move: 10 },
  { f: 720, ...frameTwo(BOUL, [RP[0] - 0.1, 0, -2.2], { headW: 0.22, yaw: -30, low: 4 }), move: 10 },
  { f: 902, pos: [3.4, 1.5, 2.6], look: [0.6, 1.5, -2.4], fov: 48, dist: 5, move: 10 },
  { f: 939, ...frameTwo(GP, [RP[0] - 0.9, 0, -2.2], { headW: 0.24, yaw: 6, low: 6 }), move: 10 },
  // explication : le plateau
  { f: 1042, ...dm(-0.8, 1.7, 4.4, -0.2, 1.4, -0.3, 44, 4.8), move: 10 },
  { f: 1100, ...frameOn(GD, { headW: 0.36, yaw: 12, low: 6 }), move: 8 },
  { f: 1162, ...dm(0.4, 1.4, 3.2, 0, 1.3, -0.3, 40, 3.2), move: 8 },
  { f: 1225, ...dm(-0.2, 1.2, 3.6, 0, 1.0, -0.3, 40, 3.6), move: 8 },
  { f: 1348, ...dm(-0.4, 1.7, 4.6, 0, 1.4, 0.8, 46, 4.8), move: 8 },
  { f: 1462, ...AB(SPACE[0] + 0.2, 1.4, 4.2, SPACE[0] + 0.2, 1.8, -1, 46, 4.4), cut: true },
];
const TRS = [[114, 'push', 1], [288, 'push', 1], [402, 'whip', 1], [425, 'whip', -1], [560, 'whip', 1], [902, 'whip', 1], [1042, 'push', 1], [1348, 'whip', 1], [1462, 'push', 1], [1568, 'whip', 1], [1752, 'push', 1], [1832, 'whip', 1], [1886, 'whip', -1], [1939, 'whip', 1]];
const mix = (A, B, t) => ({ ...B, pos: lerp3(A.pos, B.pos, t), look: lerp3(A.look, B.look, t), fov: lerp(A.fov, B.fov, t), roll: lerp(A.roll || 0, B.roll || 0, t), dist: lerp(A.dist ?? 5, B.dist ?? 5, t) });
const craneAt = (f) => ({ ...crane([2, 0, -3], f, 114, 89, { from: { r: 17, h: 9, yaw: 32, lookUp: 1.4 }, to: { r: 8.5, h: 2.6, yaw: -8, lookUp: 1.6 }, fov: 50 }), dist: 9 });
const tiltA = AB(0.4, 0.7, 0.9, RP[0], 0.9, -2.7, 44, 3.6), tiltB = AB(0.7, 1.7, 0.7, RP[0], 3.3, -2.5, 46, 3.6);
const launchCam = (f) => {
  const r = rocketAt(f);
  if (f < 1596) return { ...calm([{ f: 1568, ...AB(3.6, 1.0, 3.8, RP[0], 1.6, -2.4, 46, 6) }], f), dist: 6 };
  const lk = [r.x - 0.5, Math.max(1.5, r.y * 0.7 + 1.0), RP[2]];
  if (f < 1726) return { pos: [RP[0] + 3.5 + 0.03 * (f - 1596), 2.2 + 0.014 * (f - 1596), 9.5], look: lk, fov: 54, dist: 11 };
  return { ...AB(LAND[0] - 3.2, 1.5, 3.2, LAND[0] - 0.4, 1.6, LAND[2], 50, 5) };
};
const base = (f) => {
  if (f < 114) return hookCam(f);
  if (f < 203) return craneAt(f);
  if (f < 213) return mix(craneAt(202), calm(CAMS, f), E.easeOut((f - 203) / 10));
  if (f >= 793 && f < 902) { const t = ez(ramp(f, 793, 850)); return mix(tiltA, tiltB, t); }
  if (f >= 1568 && f < 1752) return launchCam(f);
  if (f >= 1752 && f < 1832) return calm([{ f: 1752, ...AB(OFF[0] + 0.6, 1.75, 2.3, OFF[0] + 0.6, 1.9, -3.9, 44, 6) }, { f: 1800, ...frameOn(ED, { headW: 0.34, yaw: -6, low: 4 }), move: 12 }], f);
  if (f >= 1832 && f < 1886) return calm([{ f: 1832, ...KJ }], f);
  if (f >= 1886 && f < 1939) return calm([{ f: 1886, ...frameOn(ED, { headW: 0.6, yaw: 4, low: 4, frameY: 0.45 }) }], f);
  if (f >= 1939) return { ...hookCam(f - 1939 + 114 > 114 ? 0 : 0), pos: [-0.7 + 0.45 * Math.sin((f - 1939) / 46 - 0.1), 1.45, 1.35 - 0.3 * (1 - ramp(f, 1939, 1964))], look: [RP[0] - 0.3, 2.2, RP[2]], fov: 52, dist: 4.2 };
  return calm(CAMS, f);
};
export const camAt = (f) => {
  for (const [b, type, dir] of TRS) if (f >= b - 5 && f < b + 7) return transition(type, base(b - 6), base(b + 7), f, b - 5, 12, { dir });
  let c = base(f);
  for (const b of [793, 1596, 1726]) if (f >= b && f < b + 8) c = mix(base(b - 1), c, E.easeOut((f - b + 1) / 9));
  if (inR(f, 1600, 1612)) c = shake(c, f, 1600, 0.08, 12);
  if (inR(f, 1730, 1742)) c = shake(c, f, 1730, 0.07, 12);
  return c;
};
export const dofAt = (f) => { const C = camAt(f); const id = shotAt(f).id; return { focus: C.dist ?? 5, cinf: ['decor', 'feu', 'monte', 'tombe', 'matin'].includes(id) ? 0 : 3 }; };

// ---------- effets 3D ----------
export const envAt = (f) => {
  const e = { motes: 0.04 };
  const nz = [RP[0], 2.55, RP[2]];
  if (f < 114) { e.sparks = [{ at: [nz[0], 1.2, nz[2]], f0: 0, f1: 114, rate: 70, col: '#ffb040', speed: 3.2 }]; e.smoke = [{ at: [nz[0], 0.4, nz[2]], f0: 0, f1: 130, rate: 7, col: '#f4efe8', size: 1.3, rise: 0.9 }]; }
  if (inR(f, 653, 793)) e.smoke = [{ at: [RP[0] - 0.1, 1.9, RP[2] - 0.2], f0: 700, f1: 793, rate: 9, col: '#eaf6ff', size: 0.9, rise: -0.25 }];
  if (inR(f, 1568, 1752)) {
    const r = rocketAt(f);
    e.sparks = [{ at: [r.x, Math.max(0.3, r.y + 2.6 - 1.8), RP[2]], f0: 1568, f1: 1680, rate: 80, col: '#ffb040', speed: 3.4 }];
    e.smoke = [{ at: [RP[0], 0.4, RP[2]], f0: 1568, f1: 1700, rate: 14, col: '#f0e8dc', size: 2.0, rise: 0.7 }];
    e.spray = [{ at: [LAND[0], 0.5, LAND[2]], f0: 1740, n: 120, power: 3, col: '#a8c878' }];
  }
  if (f >= 1944) { e.sparks = [{ at: [nz[0], 1.2, nz[2]], f0: 1944, rate: 60, col: '#ffb040', speed: 3 }]; e.smoke = [{ at: [nz[0], 0.4, nz[2]], f0: 1944, rate: 7, col: '#f4efe8', size: 1.3, rise: 0.9 }]; }
  if (f >= 1462 && f < 1568) e.motes = 0;
  return e;
};

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.goddard = { tunic: '#2f5fa8', skin: '#f0c8a0', cap: '#d8a838', hair: '#5a3a1c', moustache: '#5a3a1c', brows: '#4a3020', head: 1.05, legs: 1.0, buttons: '#f2c230', belt: '#4a3020', cuffs: '#f4ecd8', lapels: '#f4ecd8' };
  O.editeur = { tunic: '#5a3a8a', skin: '#f0c8a0', hat: 'tophat', hair: '#d8d8e0', moustache: '#d8d8e0', brows: '#a8a8b0', glasses: true, stout: true, head: 1.06, legs: 0.9, lapels: '#f4f1e6', buttons: '#f2c230', belt: '#2a1c14', cuffs: '#f4f1e6', medals: 1 };
  O.farm1 = { tunic: '#e8483a', skin: '#c88a62', hat: 'paille', hatCol: '#e8c870', hair: '#2a1c14', moustache: '#2a1c14', brows: '#2a1c14', stout: true, head: 1.04, legs: 0.9 };
  O.farm2 = { tunic: '#f2c230', skin: '#f0c8a0', hat: 'foulard', hatCol: '#d8321f', hair: '#8a5a3a', brows: '#6a4a30', apron: '#f4ecd8', head: 1.03, legs: 1.0, buttons: '#f4ecd8' };
  O.farm3 = { tunic: '#2fb8b0', skin: '#8a5a3a', cap: '#6a4426', hair: '#1c1412', brows: '#1c1412', head: 1.0, legs: 1.05, thin: true };
  O.farm4 = { tunic: '#9a6ad8', skin: '#e0a878', hair: '#d8b868', mop: 'mop', brows: '#8a6a3a', head: 1.0, legs: 1.0 };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1] || 0, z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), tilt: q(I.tilt, 0), headTilt: q(I.headTilt, 0), ...o }; };

export const actorsAt = (f, T) => {
  const out = [];
  const GO = (o, pos = GP, ex = {}) => out.push(R_(T, 'goddard', life(f, 3, { look: 0.5, ...o }), pos, { s: 1.0, ...ex }));
  const ED_ = (o, pos = ED, ex = {}) => out.push(R_(T, 'editeur', life(f, 7, { look: -0.4, ...o }), pos, { s: 1.0, ...ex }));
  const NB = (who, o, pos, seed, ex = {}) => out.push(R_(T, who, life(f, seed, { look: 0.6, ...o }), pos, { s: 1.0, ...ex }));
  const hand = f % 24 < 12;
  const fld = RP;

  // ---- Goddard ----
  if (f < 114) GO({ expr: f < 40 ? 'shock' : 'grin', L: 'up', R: 'hip', look: 0.9 }, G0, { s: 0.8 });
  else if (f < 203) GO({ expr: 'determined', L: 'hip', R: 'hip', look: 0.4 }, [0.6, 0, -1.6]);
  else if (f < 288) GO({ expr: f < 235 ? 'proud' : 'determined', L: 'hip', R: 'up', look: 0.2, headTilt: 3 }, GP);
  else if (inR(f, 402, 425)) {}
  else if (inR(f, 425, 560)) {}
  else if (inR(f, 560, 653)) GO({ expr: 'determined', L: 'hip', R: hand ? 'lift' : 'reach', holdR: 'tool', look: 0.3 }, GP);
  else if (inR(f, 653, 720)) GO({ expr: 'determined', L: 'hip', R: hand ? 'lift' : 'reach', holdR: 'tool', look: 0.7 }, BOUL);
  else if (inR(f, 720, 793)) GO({ expr: 'squint', L: 'hip', R: 'lift', holdR: 'mug', look: 0.8 }, BOUL);
  else if (inR(f, 793, 902)) GO({ expr: 'smile', L: 'hip', R: 'point', look: 0.8 }, BOUL);
  else if (inR(f, 902, 1042)) GO({ expr: f < 960 ? 'nervous' : 'determined', ...posesAt([[902, 'hip', 'reach'], [960, 'reach', 'lift']], f), holdR: 'tool', look: 0.8 }, BOUL);
  else if (inR(f, 1042, 1162)) GO({ expr: f < 1100 ? 'squint' : 'smug', L: 'hip', R: f < 1100 ? 'chin' : 'point', look: 0.8 }, GD);
  else if (inR(f, 1162, 1348)) GO({ expr: 'proud', L: 'hip', R: 'point', look: 0.9 }, GD);
  else if (inR(f, 1348, 1462)) GO({ expr: 'grin', L: 'hip', R: 'show', look: 0.7 }, GD);
  else if (inR(f, 1568, 1596)) GO({ expr: 'nervous', L: 'head', R: 'hip', look: 0.8 }, [RP[0] - 1.9, 0, -1.1]);
  else if (inR(f, 1596, 1700)) GO({ expr: 'shock', L: 'up', R: 'up', look: 0.9 }, [RP[0] - 1.9, 0, -1.1]);
  else if (inR(f, 1700, 1752)) GO({ expr: 'grin', L: 'fist', R: 'fist', look: 0.9 }, [RP[0] - 1.9, 0, -1.1]);

  // ---- le rédacteur ----
  if (inR(f, 288, 359)) ED_({ expr: 'smug', L: 'hip', R: 'show', holdR: 'paper', look: -0.5 });
  else if (inR(f, 359, 402)) ED_({ expr: 'laugh', L: 'belly', R: 'show', holdR: 'paper', look: -0.5, headTilt: 3 });
  else if (inR(f, 425, 476)) ED_({ expr: 'smug', L: 'shrug', R: 'shrug', look: -0.4 });
  else if (inR(f, 476, 560)) ED_({ expr: f < 539 ? 'sly' : 'smug', L: 'cross', R: 'point', look: -0.5 });
  else if (inR(f, 1752, 1832)) ED_({ expr: 'pained', L: 'hip', R: 'show', holdR: 'paper', look: -0.2 });
  else if (inR(f, 1886, 1939)) ED_({ expr: f < 1910 ? 'dazed' : 'pained', L: 'head', R: 'hip', look: 0.0 });
  else if (f >= 1939) ED_({ expr: 'pained', L: 'hip', R: 'salute', look: 0.6, headTilt: -3 }, [0.9, 0, -0.8], { s: 0.8 });

  // ---- voisins ----
  if (inR(f, 560, 653)) { NB('farm1', { expr: 'laugh', L: 'belly', R: 'point', look: 0.7, headTilt: 3 }, NB1, 5); NB('farm2', { expr: 'grin', L: 'hip', R: 'point', look: 0.6 }, NB2, 9);
    out.push(...crowd(T, f, { center: [-2.6, 0, -3.4], n: 4, w: 4.6, d: 0.6, outfits: ['farm3', 'farm4', 'farm1', 'farm2'], exprs: ['laugh', 'grin'], seed: 6, arms: ['point', 'up'] })); }
  if (inR(f, 902, 1042)) NB('farm2', { expr: 'suspicious', L: 'cross', R: 'cross', look: 0.4 }, [-2.6, 0, -2.4], 9);
  if (inR(f, 653, 720)) NB('farm1', { expr: 'smug', L: 'cross', R: 'cross', look: 0.7 }, [-2.6, 0, -2.4], 5);
  return out;
};
export const fxAt = () => [];
