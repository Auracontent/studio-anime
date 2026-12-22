// « Le sel de Lina » (Vie quotidienne, fiction) — 55,2 s, 30 fps, 1657 images. Cadres calés sur phrases.json (whisper).
// Monde : web/world.js (rue : boulangerie z = -9, trottoir A z -8,4..-6,4, route, trottoir B, boutique de Rayan en face z = +1,2). Plant : aucun.
// Héroïne : Lina (12 ans, manteau moutarde, écharpe turquoise). Moqueur : Rayan (livreur, casquette orange), dans le même pétrin au résultat. Figurants : 2 parents boulangers, 4 clients.
import { M as E, frameOn, frameTwo, lerp, ramp, clamp, idle, blinkAt, q, calm, transition, shake, posesAt, hop, tremble, run, fallOver, crowd } from '../motion.js';
import { mood, blendMood } from '../moods.js';
import { tumble } from '../physics.js';
import { WALK, KERB, LINA, DOORB, SHOP, BOXN, BOX } from './layout.js';
export const FPS = 30, TOTAL = 1657, DECK = 0;
export const LOOP = true;
export const SHOTS = [
  ['hook', 0], ['soleil', 58], ['boulangerie', 86], ['lina', 140], ['parents', 197], ['rayan0', 225], ['moqueur', 340], ['sac2', 418], ['bord', 458], ['mime', 502], ['calme', 590],
  ['nuit', 626], ['gel', 650], ['pari', 670], ['matin', 773], ['miroir', 797], ['traverse', 843], ['menton', 868], ['pieds', 952], ['glisse', 978], ['sourire', 1003],
  ['eau', 1071], ['the', 1141], ['froid', 1199], ['devant', 1281], ['noir', 1315], ['clients', 1369], ['envol', 1438], ['creme', 1483], ['tend', 1557], ['fin', 1607],
].map(([id, a], i, arr) => ({ id, a, b: (arr[i + 1]?.[1] ?? TOTAL) - 1 }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const inR = (f, a, b) => f >= a && f < b;
const sm = (f, a, b) => E.smooth(ramp(f, a, b));
const lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const path = (keys, f) => { if (f <= keys[0][0]) return keys[0][1]; if (f >= keys[keys.length - 1][0]) return keys[keys.length - 1][1]; let i = 0; while (f >= keys[i + 1][0]) i++; const [fa, a] = keys[i], [fb, b] = keys[i + 1]; return lerp3(a, b, ramp(f, fa, fb)); };

// ---------- lumière ----------
const DORE = mood('dore'), JOUR = mood('jour'), SOIR = mood('soir'), NUIT = mood('nuit'), FROID = mood('froid'), EXPL = mood('explication');
export const BEATS = [['accroche', 0], ['decor', 140], ['moqueur', 340], ['montees', 418], ['explication', 1071], ['resultat', 1281]];
export const lightFor = (S, f) => {
  if (f < 30) return blendMood(DORE, JOUR, ramp(f, 0, 30));
  if (f < 590) return JOUR;
  if (f < 626) return blendMood(JOUR, SOIR, ramp(f, 590, 626));
  if (f < 660) return blendMood(SOIR, NUIT, ramp(f, 626, 660));
  if (f < 748) return NUIT;
  if (f < 780) return blendMood(NUIT, FROID, ramp(f, 748, 780));
  if (f < 1071) return FROID;
  if (f < 1090) return blendMood(FROID, EXPL, ramp(f, 1071, 1090));
  if (f < 1281) return EXPL;
  if (f < 1305) return blendMood(EXPL, DORE, ramp(f, 1281, 1305));
  return DORE;
};

// ---------- positions ----------
const LP = (f) => path([[0, [-3.1, WALK, -7.3]], [330, [-4.0, WALK, -7.3]], [418, [-3.0, WALK, -7.3]], [458, [-2.6, WALK, -7.3]], [502, [-2.6, WALK, -6.85]], [560, [-2.9, WALK, -7.1]], [1000, [-3.0, WALK, -7.0]]], f);
const RAYAN_END = [-1.5, 0.04, -5.2];
const RP = (f) => {
  if (f < 340) return path([[225, [4.3, WALK, -6.75]], [335, [-1.4, WALK, -6.75]]], f);
  if (f < 790) return [-1.4, WALK, -6.75];
  if (f < 843) return [SHOP[0], WALK, SHOP[2]];
  if (f < 952) return path([[843, [SHOP[0], WALK, 0.2]], [865, [0.1, 0.04, -0.9]], [952, [-0.3, 0.04, -3.9]]], f);
  if (f < 1071) return path([[952, [-0.3, 0.04, -3.9]], [1003, [-0.8, 0.04, -4.6]], [1071, [-1.1, 0.04, -4.95]]], f);
  return path([[1071, [-1.1, 0.04, -4.95]], [1437, RAYAN_END]], f);
};
const CLIENTS = [[0.5, WALK, -7.0], [1.2, WALK, -7.25], [1.9, WALK, -6.9], [2.6, WALK, -7.2]];
const KIT = CLIENTS.map((c, i) => c);

// ---------- chute des boîtes (physique) ----------
export const CHUTE = tumble({ f0: 1438, n: 120, ground: 0.04, bounce: 0.35, walls: [{ at: [0, 0.07, -7.4], size: [40, 0.14, 2.0] }],
  bodies: Array.from({ length: BOXN }, (_, i) => ({ shape: 'box', size: BOX, at: [RAYAN_END[0] + 0.0, 0.04 + 0.72 + i * BOX[1] * 1.02, RAYAN_END[2] + 0.32], vel: [(i - 2.5) * 0.7, 2.6 + (i % 3) * 0.7, -1.4 - (i % 2) * 0.9], spin: [(i % 2 ? 1 : -1) * 3, 2 - i, (i - 3) * 1.5] })) });
export const PHYSICS = [CHUTE];

// ---------- monde animé ----------
const sackPose = (f) => {   // [x,y,z], tilt, pour
  const L = LP(f);
  if (f < 418) { const t = ramp(f, 0, 24); return { sack: [L[0] + 0.45, WALK + 0.78, L[2] + 0.28], tilt: -1.0, pour: 1 }; }
  if (f < 502) return { sack: [L[0] + 0.45, WALK + 0.78, L[2] + 0.28], tilt: -1.05, pour: ramp(f, 418, 430) };
  if (f < 590) return { sack: [L[0] - 0.7, WALK + 0.3, L[2] + 0.3], tilt: 0.0, pour: 0 };
  if (f < 626) return { sack: [L[0] - 0.7, WALK + 0.3, L[2] + 0.3], tilt: 0, pour: 0 };
  if (f < 1557) return {};
  if (f < 1607) return { sack: [-2.15 + 0.45, WALK + 0.82, -6.4 + 0.1], tilt: 0.0, pour: 0 };
  return { sack: [-0.15, WALK + 0.78, 0.38], tilt: -1.0, pour: 1 };
};
export const worldAt = (f) => {
  const S = {};
  S.lampes = f < 590 ? 0.0 : f < 1281 ? 1 : 0.3;
  S.salt = f < 418 ? lerp(0, 0.55, ramp(f, 0, 418)) : f < 502 ? lerp(0.55, 1, ramp(f, 418, 502)) : f < 626 ? 1 : f < 1071 ? lerp(1, 0.25, ramp(f, 700, 790)) : 0.2;
  S.wet = f < 748 ? 0 : sm(f, 748, 800);
  S.ice = f < 650 ? 0 : f < 748 ? ramp(f, 650, 748) * 0.8 : lerp(0.8, 1, ramp(f, 748, 790));
  const sp = sackPose(f); Object.assign(S, sp);
  if (f >= 1607) { S.salt2 = ramp(f, 1607, 1657) * 0.9; S.pourY = WALK; }
  // pile de boîtes
  const R = RP(f);
  if (f >= 225 && f < 502) S.stack = [R[0], R[1] + 0.78, R[2] + 0.3];
  else if (f >= 502 && f < 843) S.stack = [R[0] + 1.0, R[1], R[2] + 0.2];
  else if (f >= 843 && f < 1071) { S.stack = [R[0], R[1] + 0.78, R[2] - 0.3]; S.slip = ramp(f, 952, 1003); S.wobble = f < 952 ? 0.4 : 1.2; }
  if (f >= 1483 && f < 1557) { S.cream = [RAYAN_END[0], RAYAN_END[2] + 0.05, 0, 0.04]; S.creamK = ramp(f, 1483, 1520); }
  else if (f >= 1450) { S.cream = [RAYAN_END[0] - 0.4, RAYAN_END[2] + 0.1, 0, 0.04]; S.creamK = 0.0; }
  // schémas
  if (f >= 1071 && f < 1141) { S.dia = 1; S.diaK = ramp(f, 1071, 1086); S.diap = ramp(f, 1086, 1140); }
  else if (f >= 1141 && f < 1199) { S.dia = 2; S.diaK = ramp(f, 1141, 1154); S.diap = ramp(f, 1156, 1196); }
  else if (f >= 1199 && f < 1281) { S.dia = 3; S.diaK = ramp(f, 1199, 1212); S.diap = ramp(f, 1214, 1270); }
  return S;
};

// ---------- caméras ----------
const LF = (f) => LP(f);
const mkFrame = (at, o) => frameOn(at, o);
const CAMS = [
  { f: 0, pos: [-2.5, 0.8, -3.9], look: [-2.5, 0.62, -6.95], fov: 46, dist: 3.1, creep: 0.0015, punch: [40] },
  { f: 58, ...mkFrame([-3.0, WALK, -7.3], { headW: 0.3, yaw: 18, low: 10, s: 0.74, frameY: 0.36 }), move: 12 },
  { f: 86, pos: [1.2, 2.3, -1.6], look: [-3.0, 1.7, -8.0], fov: 52, dist: 7.5, move: 14 },
  { f: 140, ...mkFrame([-3.7, WALK, -7.3], { headW: 0.38, yaw: 10, low: 6, s: 0.74 }), move: 10 },
  { f: 197, ...frameTwo([-1.9, WALK, -7.6], [-1.1, WALK, -7.6], { headW: 0.3, yaw: 0, low: 4, s: 0.95 }), move: 9 },
  { f: 225, pos: [2.6, 1.1, -3.4], look: [0.3, 1.2, -7.0], fov: 46, dist: 4.2, move: 10 },
  { f: 340, ...mkFrame([-1.4, WALK, -6.75], { headW: 0.52, yaw: -12, low: 14, s: 0.95, frameY: 0.4 }), move: 8, punch: [363] },
  { f: 418, ...mkFrame([-3.0, WALK, -7.3], { headW: 0.36, yaw: 12, low: 6, s: 0.74, frameY: 0.4 }), move: 8 },
  { f: 458, pos: [-0.2, 0.45, -5.2], look: [-3.3, 0.3, -7.0], fov: 46, dist: 3.6, move: 10 },
  { f: 502, ...frameTwo([-1.4, WALK, -6.75], [0.7, WALK, -7.1], { headW: 0.24, yaw: -8, low: 6, s: 0.95 }), move: 10 },
  { f: 590, ...mkFrame([-2.9, WALK, -7.1], { headW: 0.4, yaw: 8, low: 5, s: 0.74 }), move: 8 },
  { f: 626, pos: [3.5, 1.6, -0.5], look: [-1.5, 1.2, -7.4], fov: 52, dist: 8.2, move: 1 },
  { f: 650, pos: [0.5, 0.9, -2.4], look: [-2.0, 0.1, -6.8], fov: 46, dist: 2.7, move: 10 },
  { f: 670, ...frameTwo([-2.5, WALK, -7.0], [-1.4, WALK, -6.75], { headW: 0.26, yaw: 6, low: 4, s: 0.9 }), move: 9, punch: [700] },
  { f: 773, pos: [1.8, 1.7, -1.8], look: [-1.8, 1.0, -7.5], fov: 54, dist: 6.5, move: 1 },
  { f: 797, pos: [-0.4, 0.5, -1.0], look: [-1.0, 0.05, -4.2], fov: 44, dist: 3.4, move: 10 },
  { f: 843, ...frameOn([0.1, 0.04, -0.9], { headW: 0.34, yaw: 85, low: 6, s: 0.95, frameY: 0.42 }), move: 9 },
  { f: 868, ...frameOn([0.1, 0.04, -1.6], { headW: 0.4, yaw: 85, low: 4, s: 0.95, frameY: 0.46 }), move: 8 },
  { f: 952, ...frameOn([-0.3, 0.04, -3.9], { headW: 0.34, yaw: 22, low: 14, dutch: 5, s: 0.95, frameY: 0.55 }), move: 7 },
  { f: 978, ...frameOn([-0.6, 0.04, -4.3], { headW: 0.3, yaw: -25, low: 8, dutch: -5, s: 0.95, frameY: 0.5 }), move: 7 },
  { f: 1003, ...frameOn([-0.8, 0.04, -4.6], { headW: 0.62, yaw: 12, low: 4, s: 0.95, frameY: 0.44 }), move: 6, punch: [1014] },
  { f: 1071, pos: [-1.0, 2.0, -2.3], look: [-0.9, 2.1, -5.6], fov: 40, dist: 3.4, move: 9 },
  { f: 1141, pos: [-1.0, 2.0, -2.3], look: [-0.9, 2.15, -5.6], fov: 40, dist: 3.3, move: 8 },
  { f: 1199, pos: [-1.0, 2.0, -2.3], look: [-0.9, 2.15, -5.6], fov: 40, dist: 3.3, move: 8 },
  { f: 1281, pos: [1.6, 1.5, -3.6], look: [-3.0, 1.0, -8.0], fov: 48, dist: 5.8, move: 10 },
  { f: 1315, pos: [-0.6, 1.0, -3.5], look: [-2.4, 0.5, -7.6], fov: 54, dist: 4.5, move: 9 },
  { f: 1369, pos: [0.0, 1.3, -3.3], look: [-1.0, 1.2, -8.0], fov: 58, dist: 4.8, move: 9 },
  { f: 1438, ...frameOn([-1.5, 0.04, -5.2], { headW: 0.3, yaw: -10, low: 8, s: 0.95, frameY: 0.5 }), move: 7, punch: [1440] },
  { f: 1483, ...frameOn([-1.5, 0.04, -5.2], { headW: 0.4, yaw: 8, low: 3, s: 0.95, sit: true, frameY: 0.38 }), move: 8 },
  { f: 1557, ...frameTwo([-2.1, WALK, -6.5], [-1.5, 0.04, -5.4], { headW: 0.28, yaw: 80, low: 5, s: 0.85 }), move: 9 },
  { f: 1607, pos: [-2.7, 0.65, 0.5], look: [-0.5, 0.55, 0.2], fov: 44, dist: 2.3, move: 8, creep: 0.0015 },
];
const TRS = [[626, 'whip', 1], [773, 'whip', -1], [1071, 'push', 1], [1281, 'whip', 1], [1438, 'whip', -1], [1607, 'whip', 1]];
const base = (f) => calm(CAMS, f);
export const camAt = (f) => {
  for (const [b, type, dir] of TRS) if (f >= b - 6 && f < b + 5) return transition(type, base(b - 7), base(b + 5), f, b - 6, 11, { dir });
  let c = base(f);
  if (f >= 1438 && f < 1452) c = shake(c, f, 1438, 0.06, 12);
  if (f >= 1003 && f < 1010) c = shake(c, f, 1003, 0.02, 7);
  return c;
};
export const dofAt = (f) => { const C = camAt(f); const d = C.dist ?? 4; const id = shotAt(f).id; const wide = ['boulangerie', 'nuit', 'matin', 'devant', 'rayan0', 'clients', 'traverse', 'envol', 'eau', 'the', 'froid', 'gel', 'miroir', 'bord', 'noir', 'fin'].includes(id); return { focus: d, cinf: wide ? 1 : 3, near: 1.4 }; };

// ---------- effets 3D ----------
export const envAt = (f) => {
  const E_ = { motes: 0.04 };
  if (inR(f, 650, 790)) E_.snow = 0.1;
  const sp = [];
  if (inR(f, 790, 1071)) for (const x of [-2.4, 0.4, 2.0]) sp.push({ at: [x, 0.12, -3.6], f0: 790, f1: 1071, rate: 1.4, col: '#ffffff', speed: 0.35, size: 0.06 });
  if (inR(f, 1438, 1520)) sp.push({ at: [-1.5, 0.5, -5.0], f0: 1438, f1: 1520, rate: 6, col: '#fff6ea', speed: 1.2, size: 0.08 });
  if (sp.length) E_.sparks = sp;
  return E_;
};

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.lina = { tunic: '#e8b030', dress: '#e8b030', skin: '#b07a4a', hair: '#1a1210', brows: '#1a1210', mop: 'mop', sash: '#2fc4c0', cuffs: '#2fc4c0', buttons: true, head: 1.06 };
  O.rayan = { tunic: '#f07a1e', skin: '#e8b890', cap: '#f07a1e', hair: '#5a3418', brows: '#3a2210', moustache: '#3a2210', lapels: '#f4f1e6', buttons: true, belt: '#f4f1e6', head: 1.0, legs: 1.06 };
  O.mere = { tunic: '#f4f1e6', dress: '#f4f1e6', skin: '#f0c8a0', hat: 'toqueB', apron: '#e8483a', hair: '#6a3a1c', brows: '#4a2a1a', stout: true };
  O.pere = { tunic: '#f4f1e6', skin: '#c98b62', hat: 'toqueB', apron: '#2a7aa8', hair: '#1c1412', brows: '#1c1412', moustache: '#2a2420', buttons: true, stout: true };
  O.cliA = { tunic: '#8a3fc8', dress: '#8a3fc8', skin: '#f0c8a0', hair: '#6a3a1c', brows: '#4a2a1a', mop: 'mop' };
  O.cliB = { tunic: '#2a7aa8', skin: '#b07a4a', hair: '#1a1210', brows: '#1a1210', mop: 'quiff', buttons: true };
  O.cliC = { tunic: '#3fa86a', dress: '#3fa86a', skin: '#e8b890', hair: '#c8862a', brows: '#8a5a1a', mop: 'spiky' };
  O.cliD = { tunic: '#d8321f', skin: '#d89c70', hair: '#2a1a14', brows: '#2a1a14', mop: 'mop', stout: true, moustache: '#2a1a14' };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), tilt: q(I.tilt, 0), headTilt: q(I.headTilt, 0), ...o }; };
const talk = (f, a, b) => (f >= a && f < b ? { talk: true } : {});
const CWHO = ['cliA', 'cliB', 'cliC', 'cliD'];

export const actorsAt = (f, T) => {
  const out = [];
  // ---------------- Lina ----------------
  const L = LP(f); let lo = null, lp = L, lx = {};
  const ls = 0.74;
  if (f < 418) { lo = { expr: f < 140 ? 'determined' : f < 225 ? 'smile' : 'determined', L: 'carry', R: 'carry', look: f < 100 ? -0.4 : 0.1 }; lx = { dy: 0 }; }
  else if (f < 502) lo = { expr: 'determined', L: 'carry', R: 'carry', look: -0.3 };
  else if (f < 626) lo = { expr: f < 560 ? 'deadpan' : 'smile', L: 'cross', R: 'cross', look: 0.6 };
  else if (f < 670) lo = null;
  else if (f < 773) { lp = [-2.5, WALK, -7.0]; lo = { expr: 'smile', L: 'cross', R: 'cross', look: 0.8, headTilt: 3 }; }
  else if (f < 843) lo = null;
  else if (f < 1281) { lp = [-2.7, WALK, -6.9]; lo = { expr: f < 1003 ? 'determined' : 'smile', L: f >= 1071 ? 'chin' : 'cross', R: f >= 1071 ? 'hip' : 'cross', look: 0.5 }; }
  else if (f < 1557) { lp = [-3.6, WALK, -7.0]; lo = { expr: 'proud', L: 'hip', R: 'hip', look: 0.5 }; }
  else if (f < 1607) { lp = [-2.15, WALK, -6.4]; lo = { expr: 'smile', L: 'reach', R: 'reach', look: 0.6, ...talk(f, 1557, 1597) }; }
  else { lp = [-0.6, WALK, 0.1]; lo = { expr: 'determined', L: 'carry', R: 'carry', look: -0.2 }; }
  if (lo) out.push(R_(T, 'lina', life(f, 3, lo), lp, { s: ls, ground: lp[1], ...lx }));

  // ---------------- Rayan ----------------
  const R = RP(f); let ro = null, rx = {}; const rs = 0.95;
  if (f < 225) ro = null;
  else if (f < 340) { const r = run(f, 225, 1.2, 0.9); ro = { expr: 'smug', L: 'carry', R: 'carry', step: (f * 0.045) % 1, look: -0.5 }; rx = { bob: r.bob * 0.4 }; }
  else if (f < 418) ro = { expr: f < 363 ? 'smug' : 'laugh', L: 'carry', R: 'carry', look: -0.7, headTilt: 4, ...talk(f, 363, 418) };
  else if (f < 502) ro = { expr: 'sly', L: 'carry', R: 'carry', look: -0.7, headTilt: 3 };
  else if (f < 590) { const ph = Math.floor(f / 7) % 2; ro = { expr: 'laugh', L: ph ? 'reach' : 'up', R: ph ? 'up' : 'reach', look: 0.2 }; rx = { dy: Math.abs(Math.sin(f * 0.3)) * 0.03 }; }
  else if (f < 626) ro = { expr: 'smug', L: 'hip', R: 'hip', look: -0.7 };
  else if (f < 670) ro = null;
  else if (f < 773) ro = { expr: 'smug', L: 'cross', R: f >= 700 && f < 748 ? 'show' : 'cross', look: -0.8, headTilt: 3, ...talk(f, 670, 748) };
  else if (f < 843) ro = null;
  else if (f < 952) { const r = run(f, 843, 1.2, 0.9); ro = { expr: f < 868 ? 'proud' : 'smug', L: 'carry', R: 'carry', step: (f * 0.045) % 1, look: 0.2 }; rx = { bob: r.bob * 0.4 }; }
  else if (f < 1003) { ro = { expr: 'shock', L: 'flail', R: 'flail', wv: f * 0.5, look: 0.2 }; rx = { roll: 0.12 * Math.sin((f - 952) * 0.5), dy: 0 }; }
  else if (f < 1071) { ro = { expr: f < 1020 ? 'shock' : 'nervous', L: 'flail', R: 'flail', wv: f * 0.4, look: 0.3 }; rx = { roll: 0.08 * Math.sin(f * 0.4) }; }
  else if (f < 1438) ro = null;
  else if (f < 1483) { const fo = fallOver(f, 1438, -1, 14); ro = { expr: 'shock', L: 'flail', R: 'flail', wv: f * 0.6, look: 0.2 }; rx = fo; }
  else { ro = { expr: f < 1530 ? 'dazed' : 'pained', L: 'hang', R: 'hang', look: 0.5, sit: true, seat: false, headTilt: -4 }; rx = { dy: -0.3 }; }
  if (ro) { const { sit: si, seat: se, ...rox } = ro; out.push(R_(T, 'rayan', life(f, 7, { ...rox, ...(si ? { sit: true, seat: false } : {}) }), R, { s: rs, ground: R[1], ...rx })); }

  // ---------------- parents ----------------
  if (f >= 58 && f < 340) {
    const par = f < 197 ? 0 : 1;
    out.push(R_(T, 'mere', life(f, 11, { expr: f < 197 ? 'smile' : 'pained', L: 'hip', R: f >= 197 && f < 225 ? 'wave' : 'hang', look: -0.6 }), [-1.95, WALK, -7.7], { s: 0.95, ground: WALK }));
    out.push(R_(T, 'pere', life(f, 13, { expr: f < 197 ? 'smile' : 'deadpan', L: 'hang', R: 'hip', look: -0.6 }), [-1.0, WALK, -7.8], { s: 0.95, ground: WALK }));
  }
  // ---------------- clients ----------------
  if (f >= 502 && f < 590) {
    out.push(...crowd(T, f, { center: [0.6, WALK, -7.2], n: 4, w: 1.9, d: 0.5, outfits: CWHO, exprs: ['laugh', 'grin', 'laugh', 'smile'], seed: 3, s: 0.9, cheer: 0, arms: ['hang', 'cross', 'hang', 'hip'] }));
  }
  if (f >= 1281 && f < 1420) {
    CLIENTS.forEach((c, i) => { const t0 = 1290 + i * 14, t = clamp((f - t0) / 70); const x = lerp(c[0] + 0.9 * i, DOORB[0] + 0.2 * (i % 2 ? 1 : -1) * 0.5, Math.pow(t, 0.9)), z = lerp(-7.0, -8.1, ramp(f, t0 + 40, t0 + 70));
      if (f >= t0 + 72 || (f < t0 && false)) return; const walking = t > 0 && t < 1;
      out.push(R_(T, CWHO[i], life(f, 40 + i, { expr: f >= 1315 ? 'smile' : 'neutral', L: 'hang', R: 'hang', look: -0.3, step: walking ? ((f * 0.05 + i * 0.3) % 1) : 0 }), [x, WALK, z], { s: 0.9, ground: WALK, bob: walking ? Math.abs(Math.sin(f * 0.3 + i)) * 0.02 : 0 })); });
  }
  return out;
};
export const fxAt = () => [];
