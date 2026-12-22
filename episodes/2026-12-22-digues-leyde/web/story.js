// « Il noie ses champs pour sauver sa ville » (Histoire vraie, siège de Leyde 1574) — 51,6 s, 30 fps, 1547 images. Cadres calés sur phrases.json (whisper).
// Monde : web/world.js (digue z ≈ 0, plaine z < 0, forts espagnols, moulins, murs de Leyde z ≈ -61, barges, baignoire x = 300). Plant : aucun.
// Héros : le prince (manteau orange, collerette blanche, ceinture dorée). Moqueur : l'officier espagnol (chapeau à plume, manteau rouge). Figurants : 2 ouvriers, soldats, habitants maigres, 2 marins.
import { M as E, frameOn, frameTwo, lerp, ramp, clamp, idle, blinkAt, q, calm, transition, shake, posesAt, tremble, run, fallOver, crowd } from '../motion.js';
import { mood, blendMood } from '../moods.js';
import { DIKE_H as DK, FORT_H, FORTS, QUAY_Y, GATE_Z, TUB, seaY, seaAmp, floodD, boatPose } from './layout.js';
export const FPS = 30, TOTAL = 1547, DECK = 0;
export const LOOP = true;
export const SHOTS = [
  ['hook', 0], ['prince', 41], ['leyde', 112], ['pays', 127], ['encercle', 157], ['faim', 250], ['percer', 327], ['mer', 388], ['reviennent', 467], ['foin', 520], ['officier', 591],
  ['inonde', 626], ['trop_peu', 688], ['echouent', 772], ['km', 808], ['rient', 855], ['tuvois', 928], ['bateau', 938], ['pied', 1033], ['jouet', 1063], ['pieds', 1135],
  ['vent', 1193], ['iles', 1288], ['pain', 1354], ['fuite', 1425], ['marmite', 1488],
].map(([id, a], i, arr) => ({ id, a, b: (arr[i + 1]?.[1] ?? TOTAL) - 1 }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const inR = (f, a, b) => f >= a && f < b;
const sm = (f, a, b) => E.smooth(ramp(f, a, b));
const hexL = (a, b, t) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };

// ---------- lumière ----------
const DORE = mood('dore'), JOUR = mood('jour'), SOIR = mood('soir'), NUIT = mood('nuit'), FROID = mood('froid'), EXPL = mood('explication'), TEMP = mood('tempete');
export const BEATS = [['accroche', 0], ['decor', 112], ['moqueur', 591], ['montees', 688], ['explication', 928], ['resultat', 1288]];
export const lightFor = (S, f) => {
  if (f < 41) return DORE;
  if (f < 112) return blendMood(DORE, JOUR, ramp(f, 41, 70));
  if (f < 240) return JOUR;
  if (f < 262) return blendMood(JOUR, FROID, ramp(f, 240, 262));
  if (f < 327) return FROID;
  if (f < 345) return blendMood(FROID, JOUR, ramp(f, 327, 345));
  if (f < 591) return JOUR;
  if (f < 688) return blendMood(JOUR, DORE, ramp(f, 591, 626));
  if (f < 720) return blendMood(DORE, SOIR, ramp(f, 688, 720));
  if (f < 928) return SOIR;
  if (f < 948) return blendMood(SOIR, EXPL, ramp(f, 928, 948));
  if (f < 1193) return EXPL;
  if (f < 1215) return blendMood(EXPL, blendMood(SOIR, TEMP, 0.35), ramp(f, 1193, 1215));
  if (f < 1288) return blendMood(SOIR, TEMP, 0.35);
  if (f < 1320) return blendMood(blendMood(SOIR, TEMP, 0.35), DORE, ramp(f, 1288, 1320));
  if (f < 1425) return DORE;
  if (f < 1450) return blendMood(DORE, NUIT, ramp(f, 1425, 1450));
  return NUIT;
};

// ---------- monde animé ----------
export const worldAt = (f) => {
  const S = {};
  if (f < 41) { S.breach = 1; S.jet = 1; }
  else { S.breach = clamp((f - 327) / 68); S.jet = f < 327 ? 0 : clamp((f - 345) / 40) * (f >= 1193 ? 1 : 1 - 0.0); }
  S.plug = f < 520 ? 0 : f < 572 ? ramp(f, 520, 572) : f < 1193 ? 1 : 1 - sm(f, 1193, 1225);
  S.mill = 0.012 * f + 0.16 * Math.max(0, Math.min(f, 1340) - 1193);
  S.boats = f >= 688;
  S.bread = f >= 1354 || f < 0 ? 1 : 0;
  S.gauge = f >= 928 && f < 1063;
  S.fire = f >= 1380 ? 1 : 0; S.pot = f >= 1380;
  // flèches : poussée de l'eau (bleu), poids (jaune)
  if (inR(f, 938, 1033)) { const k = sm(f, 950, 975); S.arrows = [{ at: [-4.1, 0.1, -24], dir: 'up', col: 'blue', k }, { at: [-0.9, 0.1, -24], dir: 'up', col: 'blue', k }, { at: [-2.5, 3.1, -24], dir: 'down', col: 'yellow', k: k * 0.6 }]; }
  else if (inR(f, 1033, 1063)) { const k = sm(f, 1038, 1052); S.arrows = [{ at: [3.0, 3.6, -14], dir: 'down', col: 'yellow', k }, { at: [3.9, 0.1, -14], dir: 'up', col: 'blue', k: k * 0.15 }]; }
  else if (inR(f, 1063, 1193)) { S.tub = true; const feet = sm(f, 1140, 1165); S.feet = feet; S.tubW = lerp(0.5, 0.82, sm(f, 1150, 1175));
    const k = sm(f, 1080, 1100); S.arrows = f < 1135 ? [{ at: [299.4, 0.5, 0], dir: 'up', col: 'blue', k }] : [{ at: [301.2, 3.6, 0.3], dir: 'down', col: 'yellow', k: sm(f, 1140, 1155) }, { at: [299.4, 0.5, 0], dir: 'up', col: 'blue', k: 0.5 }]; }
  return S;
};

// ---------- caméras ----------
const SOLD0 = [FORTS[0][0], FORT_H, FORTS[0][1]];
const PR = [-5.2, DK, 0.2];
const CAMS = [
  { f: 0, pos: [-3.3, 2.3, 5.6], look: [-3.0, 1.9, -2.0], fov: 62, dist: 7.8, creep: 0.002, punch: [30] },
  { f: 41, ...frameOn([-6.0, DK, 0.2], { headW: 0.2, yaw: 0, low: 8, s: 1.0, frameY: 0.4 }), move: 10 },
  { f: 112, pos: [0, 3.6, -26], look: [0, 3.2, -62], fov: 52, dist: 36, move: 12 },
  { f: 127, pos: [-10, 3.2, 0.8], look: [-30, 6.5, -16], fov: 46, dist: 28, move: 10 },
  { f: 157, pos: [-4, 3.4, -11], look: [-14, 1.6, -22], fov: 48, dist: 15, move: 12 },
  { f: 250, ...frameTwo([-1.4, QUAY_Y, GATE_Z + 2.4], [0.3, QUAY_Y, GATE_Z + 2.4], { headW: 0.26, yaw: 0, low: 4, s: 0.95, thin: true, frameY: 0.4 }), move: 10 },
  { f: 327, ...frameOn([-3.3, PR[1], PR[2]], { headW: 0.15, yaw: -8, low: 8, s: 1.0, frameY: 0.4 }), move: 10, punch: [345] },
  { f: 388, pos: [12, 9.5, 0.5], look: [-1, 0.6, -24], fov: 54, dist: 30, move: 16 },
  { f: 467, ...frameTwo([SOLD0[0] - 1.6, FORT_H, SOLD0[2] + 1.2], [SOLD0[0] + 0.2, FORT_H, SOLD0[2] + 1.2], { headW: 0.26, yaw: 12, low: 6, s: 1.0, frameY: 0.4 }), move: 10 },
  { f: 520, pos: [0.3, 2.9, 9.3], look: [0, 1.9, 0], fov: 58, dist: 9.3, move: 11 },
  { f: 591, ...frameOn([SOLD0[0] - 0.4, FORT_H, SOLD0[2] + 1.2], { headW: 0.4, yaw: 10, low: 14, s: 1.05, frameY: 0.4 }), move: 9 },
  { f: 626, ...frameOn([SOLD0[0] - 0.4, FORT_H, SOLD0[2] + 1.2], { headW: 0.62, yaw: 6, low: 8, s: 1.05, frameY: 0.45 }), move: 6, punch: [640] },
  { f: 688, pos: [4, 0.7, -5.5], look: [-2, 0.5, -22], fov: 50, dist: 12, move: 12 },
  { f: 772, ...frameTwo([-3.4, 0.76, -22.6], [-2.0, 0.76, -24.6], { headW: 0.26, yaw: 38, low: 4, s: 0.95, frameY: 0.4 }), move: 16 },
  { f: 808, pos: [9, 8.5, -6], look: [-1, 0.5, -48], fov: 52, dist: 44, move: 14 },
  { f: 855, ...frameTwo([SOLD0[0] - 1.6, FORT_H, SOLD0[2] + 1.0], [SOLD0[0] + 0.3, FORT_H, SOLD0[2] + 1.0], { headW: 0.26, yaw: 10, low: 8, s: 1.0, frameY: 0.4 }), move: 9, punch: [870] },
  { f: 893, ...frameOn([SOLD0[0] - 0.4, FORT_H, SOLD0[2] + 1.2], { headW: 0.58, yaw: 8, low: 6, s: 1.05, frameY: 0.45 }), move: 7 },
  { f: 928, pos: [-7.5, 1.6, -18.5], look: [-2.5, 1.2, -24], fov: 48, dist: 7, move: 8 },
  { f: 938, pos: [-6.8, 1.4, -19.2], look: [-2.5, 1.2, -24], fov: 46, dist: 6.5, move: 8, creep: 0.002 },
  { f: 1033, ...frameOn([3.0, 0, -14], { headW: 0.4, yaw: 16, low: 4, s: 1.0, frameY: 0.46 }), move: 8 },
  { f: 1063, pos: [300, 3.3, 7.4], look: [300.1, 0.9, 0], fov: 42, dist: 8, move: 1 },
  { f: 1135, pos: [300.4, 3.5, 7.8], look: [300.3, 1.5, 0], fov: 42, dist: 8, move: 8 },
  { f: 1193, pos: [-21, 1.8, 7], look: [-29, 4.6, -14], fov: 54, dist: 23, move: 1 },
  { f: 1288, pos: [-4.5, 4.4, -12.5], look: [-15, 1.0, -21.5], fov: 46, dist: 12, move: 10 },
  { f: 1354, pos: [0.5, 3.0, -39], look: [0, 1.5, -55], fov: 54, dist: 17, move: 1 },
  { f: 1400, ...frameTwo([-1.2, QUAY_Y, GATE_Z + 2.4], [0.5, QUAY_Y, GATE_Z + 2.4], { headW: 0.26, yaw: 0, low: 4, s: 0.95, frameY: 0.4 }), move: 16 },
  { f: 1425, pos: [3, 1.3, -3], look: [12, 1.1, -9], fov: 50, dist: 12, move: 1 },
  { f: 1458, pos: [4.4, 1.5, -4.2], look: [7.9, 1.4, -8.5], fov: 44, dist: 6, move: 10 },
  { f: 1488, pos: [6.0, 2.4, -3.6], look: [8.4, 1.7, -8.4], fov: 46, dist: 6, move: 10, creep: 0.003 },
];
const TRS = [[41, 'whip', 1], [112, 'push', 1], [127, 'whip', -1], [157, 'rise', 1], [250, 'whip', -1], [327, 'whip', 1], [388, 'rise', 1], [467, 'whip', 1], [520, 'push', 1], [591, 'whip', -1], [688, 'whip', -1], [808, 'rise', 1], [855, 'whip', 1], [928, 'push', 1], [1033, 'push', 1], [1063, 'whip', 1], [1193, 'whip', -1], [1288, 'rise', 1], [1354, 'push', 1], [1425, 'whip', 1]];
const base = (f) => calm(CAMS, f);
export const camAt = (f) => {
  for (const [b, type, dir] of TRS) if (f >= b - 6 && f < b + 5) return transition(type, base(b - 7), base(b + 5), f, b - 6, 11, { dir });
  let c = base(f);
  if (f >= 350 && f < 366) c = shake(c, f, 350, 0.05, 16);
  if (f >= 1193 && f < 1215) c = shake(c, f, 1197, 0.05, 18);
  return c;
};
export const dofAt = (f) => { const C = camAt(f); const d = C.dist ?? 4; const id = shotAt(f).id; const wide = ['hook', 'leyde', 'pays', 'encercle', 'mer', 'foin', 'trop_peu', 'km', 'vent', 'iles', 'pain', 'fuite', 'bateau', 'tuvois'].includes(id); return { focus: d, cinf: wide ? 0.5 : 3, near: 1.4 }; };

// ---------- effets 3D ----------
const BR = [0, 0.5, -3.4];
export const envAt = (f) => {
  const E_ = { motes: 0.03, wind: f >= 1193 && f < 1300 ? [-8, 1] : [1.2, 0] };
  const t = clamp((f - 1193) / 100);
  if (f < 41) E_.sea = { y: 0.16, amp: 0.12, col: '#7a8a6a', deep: '#5a6a4a', foam: '#f2f0e0', within: { c: [0, -7], rx: 11, rz: 6 } };
  else { const D = floodD(f); E_.sea = { y: seaY(f), amp: seaAmp(f), col: hexL('#93ab9c', '#3d8aa8', t), deep: hexL('#6f897e', '#24607a', t), foam: hexL('#e4efe6', '#f2fbff', t), within: { c: [0, -D / 2 - 2], rx: Math.min(80, 9 + D * 1.4), rz: D / 2 + 2.5 } }; }
  const sp = [];
  if (f < 41) for (let k = 0; k < 4; k++) sp.push({ at: [(k - 1.5) * 1.6, 0.2, -3.6 - (k % 2)], f0: -2 + k * 8, n: 22, power: 1.4, col: '#eaf6ff' });
  if (inR(f, 350, 700)) for (let f0 = 350; f0 < 700; f0 += 22) sp.push({ at: [((f0 / 22) % 5 - 2) * 1.2, 0.3, -3.6], f0, n: 20, power: 1.1, col: '#eaf6ff' });
  if (inR(f, 1193, 1300)) for (let f0 = 1197; f0 < 1300; f0 += 14) sp.push({ at: [((f0 / 14) % 5 - 2) * 1.3, 0.3, -3.5], f0, n: 18, power: 1.6, col: '#eaf6ff' });
  if (f >= 1150 && f < 1190) sp.push({ at: [300.6, 1.2, 0], f0: 1150, n: 30, power: 1.8, col: '#d8f0ff' });
  if (sp.length) E_.spray = sp;
  const sm_ = [];
  if (f >= 112 && f < 340) for (const [x, z] of FORTS.slice(0, 3)) sm_.push({ at: [x + 1.2, FORT_H + 0.5, z - 0.5], f0: 100, f1: 340, rate: 0.7, col: '#d8d0c0', size: 0.9, rise: 0.8 });
  if (f >= 1488) sm_.push({ at: [FORTS[3][0] + 0.4, FORT_H + 1.5, FORTS[3][1] + 0.6], f0: 1380, f1: 1547, rate: 1.2, col: '#f4f1e8', size: 0.5, rise: 0.9 });
  if (sm_.length) E_.smoke = sm_;
  if (f >= 1380) E_.embers = [{ at: [FORTS[3][0] + 0.4, FORT_H + 0.5, FORTS[3][1] + 0.6], f0: 1380, f1: 1547, rate: 3, col: '#ffb040' }];
  return E_;
};

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.prince = { tunic: '#e8742a', skin: '#e8b890', hair: '#3a2416', brows: '#2a1a10', mop: 'quiff', scarf: '#f4f1e6', belt: '#f2c230', buttons: true, head: 1.04 };
  O.officier = { tunic: '#b8322f', skin: '#d89c70', hat: 'chapeauplume', hatCol: '#8a929c', plume: '#f4f1e6', moustache: '#1c1210', brows: '#1c1210', medals: 2, epaulettes: true, sash: '#f2c230', stout: true, head: 1.08, legs: 0.92 };
  O.soldA = { tunic: '#c8862a', skin: '#c98b62', helmet: true, brows: '#1c1210', moustache: '#2a1a14', buttons: true };
  O.soldB = { tunic: '#8a3a2a', skin: '#f0c8a0', helmet: true, brows: '#5a3a1a', thin: true, legs: 1.1 };
  O.soldC = { tunic: '#b8322f', skin: '#a8714a', helmet: true, brows: '#1c1210', stout: true, legs: 0.92 };
  O.ouvA = { tunic: '#2fa0a0', skin: '#e8b890', hat: 'paille', brows: '#6a4a2a', apron: '#7a5a3a', stout: true, legs: 0.95 };
  O.ouvB = { tunic: '#8a5aa8', skin: '#b07a4a', hat: 'bonnet', hatCol: '#d8321f', brows: '#1c1210', thin: true, legs: 1.08 };
  O.citA = { tunic: '#9a9488', dress: '#9a9488', skin: '#e8c8a8', hair: '#6a5a4a', brows: '#4a3a2a', mop: 'mop', thin: true, legs: 1.05 };
  O.citB = { tunic: '#7a8a8a', skin: '#c8a078', hair: '#2a2420', brows: '#2a2420', mop: 'quiff', thin: true };
  O.citC = { tunic: '#a89a7a', dress: '#a89a7a', skin: '#f0d0b0', hat: 'foulard', hatCol: '#8a6a5a', brows: '#4a3a2a', thin: true };
  O.citD = { tunic: '#8a7a6a', skin: '#b88a60', hair: '#d8d0c0', brows: '#a89a8a', mop: 'spiky', moustache: '#d8d0c0', thin: true, legs: 0.95 };
  O.marin = { tunic: '#2a7aa8', skin: '#d8a070', hat: 'bonnet', hatCol: '#e8742a', brows: '#3a2418', scarf: '#f4f1e6', buttons: true, stout: true, head: 1.05, legs: 0.95 };
  O.marinB = { tunic: '#f4f1e6', skin: '#e8b890', hat: 'bonnet', hatCol: '#2a7aa8', brows: '#6a4a2a', moustache: '#a8582a', thin: true, legs: 1.08 };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), tilt: q(I.tilt, 0), headTilt: q(I.headTilt, 0), ...o }; };
const talk = (f, a, b) => (f >= a && f < b ? { talk: true } : {});
const swing = (f, p = 12) => (Math.floor(f / (p / 2)) % 2 ? ['reach', 'up'] : ['up', 'reach']);
const ICT = ['citA', 'citB', 'citC', 'citD'];
const boatDeck = (i, f, lx) => { const B = boatPose(i, f); if (!B) return null; const y = Math.max(seaY(f) + 0.06, 0.1) + 0.64; const c = Math.cos(B.yaw), s = Math.sin(B.yaw); return [B.x + lx * c, y, B.z - lx * s]; };

export const actorsAt = (f, T) => {
  const out = [];
  const A = (who, seed, o, pos, ex = {}) => out.push(R_(T, who, life(f, seed, o), pos, { ground: pos[1], ...ex }));
  // ---------------- le prince ----------------
  if (f < 41) A('prince', 3, { expr: f < 14 ? 'shock' : 'determined', L: 'hip', R: 'point', look: 0.7 }, [-3.5, DK, 0.4], { s: 1.0 });
  else if (f < 112) A('prince', 3, { expr: 'determined', L: 'hip', R: 'point', look: 0.5 }, [-6.0, DK, 0.2], { s: 1.0 });
  else if (f < 327) null;
  else if (f < 520) A('prince', 3, { expr: f < 345 ? 'smug' : f < 388 ? 'proud' : 'determined', L: 'hip', R: f < 400 ? 'point' : 'cross', look: 0.3, headTilt: 3 }, [PR[0], PR[1], PR[2]], { s: 1.0 });
  else if (f >= 1354 && f < 1425) { const d = boatDeck(2, f, 1.0); A('prince', 3, { expr: f < 1400 ? 'proud' : 'smile', L: 'up', R: 'show', look: 0.2, holdR: 'flag' }, d, { s: 1.0 }); }
  // ---------------- ouvriers (pioches) ----------------
  if (f >= 41 && f < 112) { const [a, b] = swing(f), [c, d] = swing(f + 6);
    A('ouvA', 11, { expr: 'determined', L: a, R: b, look: 0.5, holdR: 'tool' }, [-4.7, DK, 0.2], { s: 0.95 }); A('ouvB', 13, { expr: 'grin', L: c, R: d, look: 0.4, holdR: 'tool' }, [-7.4, DK, 0.2], { s: 0.95 }); }
  if (f >= 327 && f < 440) { const [a, b] = swing(f, 10), [c, d] = swing(f + 5, 10);
    A('ouvA', 11, { expr: 'determined', L: a, R: b, look: 0.6, holdR: 'tool' }, [-3.8, DK, 0.2], { s: 0.95 }); A('ouvB', 13, { expr: 'grin', L: c, R: d, look: 0.5, holdR: 'tool' }, [-6.7, DK, 0.2], { s: 0.95, }); }
  // ---------------- armée espagnole ----------------
  if (f >= 157 && f < 250) out.push(...crowd(T, f, { center: [SOLD0[0], FORT_H, SOLD0[2] + 0.4], n: 6, w: 4.4, d: 2.4, outfits: ['soldA', 'soldB', 'soldC', 'officier'], exprs: ['smug', 'deadpan', 'grin'], seed: 5, s: 1.0, arms: ['hang', 'hip', 'cross'] }));
  if (f >= 157 && f < 250) out.push(...crowd(T, f, { center: [FORTS[1][0], FORT_H, FORTS[1][1] + 0.4], n: 4, w: 3.4, d: 2, outfits: ['soldC', 'soldA', 'soldB'], exprs: ['deadpan', 'smug'], seed: 7, s: 1.0, arms: ['hang', 'hip'] }));
  if (f >= 467 && f < 520) { A('officier', 21, { expr: f < 485 ? 'shock' : 'dazed', L: 'head', R: 'hang', look: -0.7 }, [SOLD0[0] + 0.2, FORT_H, SOLD0[2] + 1.2], { s: 1.05 });
    A('soldB', 22, { expr: 'shock', L: 'up', R: 'up', look: -0.7 }, [SOLD0[0] - 1.6, FORT_H, SOLD0[2] + 1.2], { s: 1.0 }); }
  if (f >= 520 && f < 591) { const w = ramp(f, 520, 572);
    A('soldA', 23, { expr: 'nervous', L: 'carry', R: 'carry', look: 0.4 }, [-3.15, DK, 0.3], { s: 0.95, dy: Math.abs(Math.sin(f * 0.3)) * 0.04 });
    A('soldC', 24, { expr: 'determined', L: 'carry', R: 'carry', look: -0.4 }, [3.15, DK, 0.3], { s: 0.95, dy: Math.abs(Math.sin(f * 0.3 + 1)) * 0.04 });
    A('soldB', 25, { expr: 'pained', L: 'carry', R: 'carry', look: 0.3 }, [-1.1 - 0.4 * w, 0.0, -4.2], { s: 0.95 }); }
  if (f >= 591 && f < 688) { A('officier', 21, { expr: f < 626 ? 'smug' : 'laugh', L: f < 626 ? 'hip' : 'up', R: 'hip', look: -0.6, headTilt: 4, ...talk(f, 626, 688) }, [SOLD0[0] - 0.4, FORT_H, SOLD0[2] + 1.2], { s: 1.05 });
    if (f >= 591 && f < 626) A('soldA', 26, { expr: 'grin', L: 'cross', R: 'cross', look: 0.5 }, [SOLD0[0] + 1.4, FORT_H, SOLD0[2] + 1.0], { s: 1.0 }); }
  if (f >= 855 && f < 928) { const ph = Math.floor(f / 6) % 2;
    A('officier', 21, { expr: 'laugh', L: ph ? 'up' : 'belly', R: ph ? 'belly' : 'up', look: -0.5, headTilt: ph ? 5 : -5 }, [SOLD0[0] - 0.4, FORT_H, SOLD0[2] + 1.2], { s: 1.05, dy: Math.abs(Math.sin(f * 0.4)) * 0.03 });
    A('soldA', 26, { expr: 'laugh', L: 'belly', R: 'point', look: -0.7 }, [SOLD0[0] + 1.5, FORT_H, SOLD0[2] + 1.0], { s: 1.0 });
    A('soldB', 22, { expr: 'laugh', L: 'up', R: 'belly', look: -0.4 }, [SOLD0[0] - 2.2, FORT_H, SOLD0[2] + 1.0], { s: 1.0 }); }
  if (f >= 1033 && f < 1063) { const sink = sm(f, 1036, 1056);
    A('soldB', 22, { expr: f < 1056 ? 'shock' : 'nervous', L: 'flail', R: 'flail', wv: f * 0.4, look: 0.2 }, [3.0, 0, -14], { s: 1.0, dy: -0.42 * sink, ...tremble(f, 0.03, 2) }); }
  if (f >= 1288 && f < 1354) { const ph = f * 0.5;
    A('officier', 21, { expr: 'shock', L: 'head', R: 'head', look: 0.5 }, [SOLD0[0] - 0.4, FORT_H, SOLD0[2] + 1.2], { s: 1.05, ...tremble(f, 0.015, 3) });
    A('soldA', 26, { expr: 'nervous', L: 'flail', R: 'flail', wv: ph, look: -0.5 }, [SOLD0[0] + 1.6, FORT_H, SOLD0[2] + 1.0], { s: 1.0 });
    A('soldC', 24, { expr: 'shock', L: 'up', R: 'up', look: 0.3 }, [SOLD0[0] - 2.2, FORT_H, SOLD0[2] + 0.9], { s: 1.0 }); }
  // fuite de nuit : de leur camp (fort 3) vers la droite
  if (f >= 1425 && f < 1488) { const F3 = FORTS[3]; const F3z = F3[1];
    [['officier', 21, 0, 'shock', 1.05], ['soldA', 26, 7, 'nervous', 1.0], ['soldC', 24, 14, 'shock', 1.0], ['soldB', 22, 22, 'nervous', 1.0]].forEach(([who, sd, d, ex, s], i) => { const t = clamp((f - 1425 - d) / 60); if (t >= 1) return;
      const x = F3[0] - 1.0 + i * 0.3 + t * 11 + 0.0, z = F3z + 0.6 - i * 0.5 - t * 1.2; const y = lerp(FORT_H, 0.0, sm(f, 1425 + d + 20, 1425 + d + 40));
      A(who, sd, { expr: ex, L: 'flail', R: 'flail', run: true, step: ((f + i * 5) * 0.05) % 1, wv: f * 0.6, look: -0.3 }, [x, y, z], { s, dy: Math.abs(Math.sin(f * 0.5 + i)) * 0.05, roll: -0.05 }); }); }
  // ---------------- habitants ----------------
  if (f >= 250 && f < 327) { A('citA', 31, { expr: 'pained', L: 'hang', R: 'hang', look: 0.4, holdR: 'mug' }, [-1.4, QUAY_Y, GATE_Z + 2.4], { s: 0.95 }); A('citB', 32, { expr: 'dazed', L: 'hang', R: 'belly', look: -0.3 }, [0.3, QUAY_Y, GATE_Z + 2.4], { s: 0.95 });
    out.push(...crowd(T, f, { center: [-0.5, QUAY_Y, GATE_Z + 0.4], n: 8, w: 7, d: 1.2, outfits: ICT, exprs: ['pained', 'nervous', 'deadpan'], seed: 9, s: 0.95, arms: ['hang', 'belly', 'reach'] })); }
  if (f >= 1354 && f < 1425) {
    out.push(...crowd(T, f, { center: [0, QUAY_Y, GATE_Z + 1.0], n: 10, w: 9, d: 1.6, outfits: ICT, exprs: ['grin', 'laugh', 'smile'], seed: 12, s: 0.95, cheer: 0.8, arms: ['up', 'wave', 'reach'] }));
    if (f >= 1400) { A('citA', 31, { expr: 'grin', L: 'reach', R: 'reach', look: 0.4 }, [-1.2, QUAY_Y, GATE_Z + 2.4], { s: 0.95 }); A('citB', 32, { expr: 'laugh', L: 'up', R: 'up', look: -0.3 }, [0.5, QUAY_Y, GATE_Z + 2.4], { s: 0.95 }); } }
  // ---------------- marins ----------------
  if (f >= 772 && f < 808) { const a = boatDeck(0, f, -1.4), b = boatDeck(0, f, 0.1), pu = Math.sin(f * 0.5);
    A('marin', 41, { expr: 'nervous', L: 'push', R: 'push', look: 0.5 }, a, { s: 0.95, dx: pu * 0.02 }); A('marinB', 42, { expr: 'pained', L: 'push', R: 'push', look: -0.4 }, b, { s: 0.95 }); }
  if (f >= 928 && f < 1033) { const a = boatDeck(0, f, -0.3); A('marin', 41, { expr: 'smile', L: 'hip', R: 'show', look: 0.3, headTilt: 2 }, a, { s: 0.95 }); }
  if (f >= 688 && f < 772) { const a = boatDeck(0, f, -1.4); if (a) A('marin', 41, { expr: 'smile', L: 'hip', R: 'hang', look: 0.3 }, a, { s: 0.95 }); }
  if (f >= 1354 && f < 1425) { const a = boatDeck(0, f, -1.2), b = boatDeck(3, f, 0.2); if (a) A('marin', 41, { expr: 'smile', L: 'up', R: 'wave', look: 0.4 }, a, { s: 0.95 }); if (b) A('marinB', 42, { expr: 'grin', L: 'wave', R: 'up', look: -0.4 }, b, { s: 0.95 }); }
  return out;
};
export const fxAt = () => [];
