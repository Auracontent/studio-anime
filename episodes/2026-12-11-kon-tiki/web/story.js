// « Kon-Tiki » (Histoire vraie, série Le monde insolite) — 65,6 s, 30 fps, 1969 images. Cadres calés sur phrases.json (whisper).
// Héros : le chef (pull rouge, barbe blonde). Équipage : Tomas (jaune), Pablo (turquoise) + 3 figurants. Moqueurs : deux experts du port (haut-de-forme violet, casque colonial).
// Plant : les cordes que le chef serre (phrase 4, 386-468, cadre CORDES) -> retour : cordes enfoncées dans le bois, MÊME cadre (1441-1537).
import { M as E, frameOn, frameTwo, clamp, lerp, ramp, idle, blinkAt, q, calm, transition, shake, tremble, posesAt, crowd, crane, hop, rock, track, run } from '../motion.js';
import { beatMood } from '../moods.js';
import { SEA_Y, DECK_UP, IX_ISLE, IX_MUSEE, raftPose } from './world.js';
export const FPS = 30, TOTAL = 1969, DECK = 0;
export const LOOP = true;
export const SHOTS = [
  ['hook', 0], ['large', 62], ['peru', 142], ['clou', 244], ['but', 281], ['plant', 386], ['experts', 495], ['moque', 584], ['serre', 662], ['noeud', 709],
  ['remorque', 773], ['lache', 820], ['vide', 841], ['tempete', 911], ['vagues', 943], ['boit', 1015], ['enfonce', 1042], ['semaine', 1081], ['raison', 1132],
  ['truc', 1190], ['eau', 1203], ['cordes', 1312], ['pate', 1390], ['retour', 1441], ['oublie', 1505], ['flotte', 1566], ['avance', 1619], ['jours', 1660], ['recif', 1706],
  ['six', 1771], ['musee', 1821], ['boucle', 1900],
].map(([id, a], i, arr) => ({ id, a, b: (arr[i + 1]?.[1] ?? TOTAL) - 1 }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const at = (id) => SHOTS.find((s) => s.id === id);
const inS = (f, id) => { const s = at(id); return f >= s.a && f <= s.b; };
const inR = (f, a, b) => f >= a && f < b;

// ---------- lumière ----------
export const BEATS = [['accroche', 0], ['decor', 142], ['moqueur', 495], ['montees', 773], ['explication', 1190], ['resultat', 1566]];
export const lightFor = (S, f) => beatMood(BEATS, f, TOTAL, { decor: 'jour', moqueur: 'jour', montees: ['jour', 'tempete'], resultat: 'dore' });

// ---------- le radeau à l'image f : [x, z, yaw, amp, sink] ----------
const SEA0 = [600, 0], STORM0 = [900, 0], CALM0 = [1200, 0], SAIL0 = 1500;
export const raftAt = (f) => {
  if (f < 142) return [SEA0[0], SEA0[1], 0, 0.3, 0];
  if (f < 773) return [0, 0, 0, 0.1, 0];
  if (f < 911) { const t = E.smooth(ramp(f, 773, 885)); return [lerp(0, 74, t), 0, 0, 0.2, 0]; }
  if (f < 1132) { const s = f < 1015 ? 0.1 * ramp(f, 943, 1015) : lerp(0.1, 1, E.smooth(ramp(f, 1015, 1111))); return [STORM0[0] + (f - 911) * 0.02, 0, 0.08, f < 1015 ? 1.1 : lerp(1.1, 0.5, ramp(f, 1015, 1100)), s]; }
  if (f < 1190) return null;
  if (f < 1566) return [CALM0[0], 0, 0, 0.15, 0.7];
  if (f < 1660) return [SAIL0 + (f - 1566) * 0.14, 0, 0, 0.3, 0.85];
  if (f < 1821) { const t = E.smooth(ramp(f, 1660, 1745)); return [lerp(IX_ISLE - 52, IX_ISLE - 10, t), 0, 0, 0.18 * (1 - ramp(f, 1730, 1750)) + 0.02, 0.8]; }
  return null;
};
const NLOGS = (f) => (f >= 142 && f < 246 ? 8 : 9);
const ROPES = (f) => f < 142 ? 36 : f < 386 ? Math.round(lerp(0, 12, ramp(f, 142, 386))) : f < 662 ? Math.round(lerp(12, 36, E.smooth(ramp(f, 386, 640)))) : 36;
const TIGHT = (f) => f < 142 ? 1 : f < 386 ? 0.5 : f < 640 ? lerp(0.5, 1, ramp(f, 386, 640)) : 1;
const SUNK = (f) => (f < 1441 ? 0 : 1);
// point du pont du radeau (lx, lz) à l'image f -> position monde du pied
const deck = (f, lx, lz, R = raftAt(f)) => { const P_ = raftPose(R[0], R[1], f, R[3], R[4]); return [R[0] + lx, P_.y + DECK_UP, R[1] + lz]; };

// ---------- le monde ----------
export const worldAt = (f) => {
  const S = {}; const R = raftAt(f);
  S.raft = R; S.nlogs = NLOGS(f); S.ropes = ROPES(f); S.tight = TIGHT(f); S.sunk = SUNK(f); S.sail = f < 773 ? 1 : 1;
  // le tronc porté (phrase 2)
  if (inR(f, 150, 240)) { const t = E.smooth(ramp(f, 150, 232)); S.logCarry = [lerp(-9, -1.0, t), 1.05 - 0.9 * ramp(f, 226, 240), lerp(-3.4, 2.4, t)]; if (f >= 236) S.logCarry = null; }
  S.sign = f < 281 ? 0 : f < 300 ? ramp(f, 281, 300) : f < 495 ? 1 : 0;
  if (inR(f, 773, 880)) { const rx = R[0]; S.tug = [rx + 9.6 + (f > 825 ? (f - 825) * 0.1 : 0), 0.0]; S.tugAmp = 0.2; S.towLen = f < 820 ? 1 : 0.0; S.towSlack = f < 820 ? 0 : 1; }
  if (inR(f, 1190, 1566)) { S.slice = true; S.wet = f < 1203 ? 0 : f < 1295 ? 1 - Math.pow(1 - ramp(f, 1203, 1295), 1.7) : 1; S.sunkSlice = f < 1312 ? 0 : ramp(f, 1339, 1441); }
  return S;
};

// ---------- caméras ----------
// cadre CORDES : même cadrage au plant (port, 386) et au retour (en mer, 1441) : relatif au radeau
const ROPEC = (R) => ({ pos: [R[0] + 1.3, 1.0, R[1] + 4.8], look: [R[0] + 1.3, 0.75, R[1] + 1.0], fov: 44, dist: 3.9, roll: -2 });
const CHEF = (R, lx = 0.5, lz = 1.0) => deck(0, lx, lz, R);   // pied du chef (vague de l'image 0), pour cadrer
const PORT = [0, 0, 0, 0.1, 0];
const E1 = [-1.6, 0, -3.5], E2 = [0.5, 0, -3.6];
const MUS = [IX_MUSEE, 0.52, -3];
const CAMS = [
  { f: 0, pos: [SEA0[0] + 1.6, 1.2, SEA0[1] + 4.6], look: [SEA0[0] + 1.0, 1.0, SEA0[1] + 1.7], fov: 46, dist: 3.1, roll: 4 },
  { f: 62, pos: [SEA0[0] - 3.5, 1.5, SEA0[1] + 8.5], look: [SEA0[0] + 0.0, 1.4, SEA0[1]], fov: 48, dist: 9.5, move: 16 },
  { f: 142, pos: [-9.0, 2.2, 7.5], look: [-4.6, 1.2, 0.2], fov: 46, dist: 8.5, move: 10 },
  { f: 244, ...frameOn(CHEF(PORT, 1.4, 1.1), { headW: 0.34, yaw: -12, low: 6, s: 0.95 }), move: 8 },
  { f: 281, ...frameOn([3.0, 0, -4.6], { headW: 0.17, yaw: -10, low: 4, s: 0.95 }), move: 10 },
  { f: 330, pos: [-1.0, 3.2, 12.0], look: [2.0, 1.2, -2], fov: 50, dist: 12, move: 10 },
  { f: 386, ...ROPEC(PORT), move: 10 },
  { f: 435, ...frameOn(CHEF(PORT, 1.3, 1.0), { headW: 0.36, yaw: -8, low: 6, s: 0.95 }), move: 8 },
  { f: 495, ...frameTwo(E1, E2, { headW: 0.26, yaw: 6, low: 14 }), move: 10 },
  { f: 560, ...frameOn(E1, { headW: 0.42, yaw: 8, low: 10, head: 1.05 }), move: 8 },
  { f: 584, ...frameOn(E1, { headW: 0.55, yaw: 6, low: 6, frameY: 0.42 }), move: 6, punch: [592, 616] },
  { f: 622, ...frameOn(E2, { headW: 0.46, yaw: -6, low: 10 }), move: 6 },
  { f: 662, ...frameOn(CHEF(PORT, 1.3, 1.0), { headW: 0.36, yaw: -10, low: 8, s: 0.95 }), move: 8 },
  { f: 709, pos: [2.5, 1.2, 3.6], look: [1.3, 0.9, 1.0], fov: 40, dist: 2.9, move: 8, roll: 3 },
];
const TOWCAM = (f) => { const R = raftAt(f); const rx = R[0]; return { pos: [rx + 5.5, 2.4, 12.5], look: [rx + 5.5, 0.6, 0], fov: 50, dist: 12.8 }; };
const STORMCAM = (f) => { const R = raftAt(f); return { pos: [R[0] - 1.5, 1.7, 5.4], look: [R[0] + 0.0, 1.2, R[1]], fov: 46, dist: 5.6, roll: 5 }; };
const SINKCAM = (f) => { const R = raftAt(f) || [STORM0[0], 0]; const wob = Math.sin(f * 0.11) * 0.04; return { pos: [R[0] + 1.4, 0.8 + wob, R[1] + 6.0], look: [R[0] + 0.4, 0.6, R[1] + 0.6], fov: 44, dist: 6.0, roll: -3 }; };
const SLICE = [CALM0[0] + 2.3, 0.3, 0.9];
const CAMS2 = [
  { f: 1132, ...frameTwo(E1, E2, { headW: 0.26, yaw: -8, low: 12, dutch: 3 }), move: 8 },
  { f: 1159, ...frameOn(E1, { headW: 0.48, yaw: 6, low: 8, frameY: 0.42 }), move: 6, punch: [1166] },
  { f: 1190, pos: [CALM0[0] + 3.2, 0.95, 4.2], look: [CALM0[0] + 2.3, 0.4, 0.9], fov: 40, dist: 3.4, move: 10, cut: true },
  { f: 1203, pos: [CALM0[0] + 2.4, 0.9, 2.5], look: [CALM0[0] + 2.3, 0.4, 0.9], fov: 48, dist: 1.9, move: 8 },
  { f: 1263, pos: [CALM0[0] + 2.9, 0.9, 2.6], look: [CALM0[0] + 2.2, 0.4, 0.9], fov: 46, dist: 2.1, move: 8, roll: -3 },
  { f: 1312, ...frameOn([CALM0[0] + 1.2, 0.3 + SEA_Y + 0.35, 1.4], { headW: 0.4, yaw: 14, low: 6 }), move: 8 },
  { f: 1339, pos: [CALM0[0] + 2.1, 0.85, 2.4], look: [CALM0[0] + 2.3, 0.4, 0.9], fov: 44, dist: 1.9, move: 8 },
  { f: 1390, pos: [CALM0[0] + 1.6, 0.8, 2.3], look: [CALM0[0] + 2.0, 0.42, 0.9], fov: 40, dist: 1.8, move: 8, punch: [1400] },
];
const SAILCAM = (f) => { const R = raftAt(f), x = lerp(R[0] + 1.5, SAIL0 + 7, 0.5); return { pos: [x, 1.4, 12.5], look: [x, 1.4, 0], fov: 56, dist: 12.6 }; };
const ISLECAM = (f) => { const R = raftAt(f); return { pos: [R[0] + 1.0, 1.8, 10], look: [R[0] + 1.0, 1.3, 0], fov: 46, dist: 10.2 }; };
const MUSCAM = [
  { f: 1821, ...frameTwo([MUS[0] - 2.2, 0, 1.4], [MUS[0] - 0.4, 0, 1.6], { headW: 0.28, yaw: 8, low: 12 }), move: 10, cut: true },
  { f: 1877, ...frameTwo([MUS[0] - 2.2, 0, 1.4], [MUS[0] - 0.4, 0, 1.6], { headW: 0.4, yaw: 8, low: 8, dutch: 3 }), move: 8 },
  { f: 1896, pos: [MUS[0] - 3.0, 1.4, 7.2], look: [MUS[0], 1.9, -3], fov: 50, dist: 10.5, move: 14 },
  { f: 1930, pos: [MUS[0] - 0.6, 1.5, 0.3], look: [MUS[0] + 0.1, 1.15, -1.5], fov: 30, dist: 2.2, move: 10, roll: 3 },
];
const base = (f) => {
  if (f < 495 || (f >= 495 && f < 773)) return calm(CAMS, f);
  if (f < 820) return TOWCAM(f);
  if (f < 911) { const R = raftAt(f); return f < 841 ? { ...TOWCAM(f), dist: 11.8 } : { pos: [R[0] + 3, 2.4, 14], look: [R[0] + 3, 0.9, 0], fov: 52, dist: 14.5 }; }
  if (f < 1015) return STORMCAM(f);
  if (f < 1081) return SINKCAM(f);
  if (f < 1132) { const R = raftAt(f); return { pos: [R[0] + 3.5, 2.3, 8.0], look: [R[0], 0.3, R[1]], fov: 44, dist: 8.5, roll: -4 }; }
  if (f < 1441) return calm(CAMS2, f);
  if (f < 1505) return { ...ROPEC(raftAt(f)), roll: -2 };
  if (f < 1566) return calm([{ f: 1505, ...frameTwo(E1, E2, { headW: 0.3, yaw: 4, low: 10 }), move: 6, punch: [1520] }], f);
  if (f < 1660) return SAILCAM(f);
  if (f < 1771) return ISLECAM(f);
  if (f < 1821) return { pos: [IX_ISLE - 1.0, 1.0, 6.2], look: [IX_ISLE - 4.5, 1.7, -0.5], fov: 44, dist: 6.4, move: 8 };
  return calm(MUSCAM, f);
};
const TRS = [[1771, 'push', 1], [244, 'push', 1], [1015, 'push', 1], [1081, 'push', 1], [1505, 'whip', 1], [142, 'whip', 1], [281, 'push', 1], [773, 'whip', 1], [911, 'whip', 1], [1132, 'whip', -1], [1190, 'push', 1], [1566, 'rise', 1], [1660, 'whip', 1], [1821, 'whip', 1]];
export const camAt = (f) => {
  for (const [b, type, dir] of TRS) if (f >= b - 5 && f < b + 5) return transition(type, base(b - 6), base(b + 5), f, b - 5, 10, { dir });
  let c = base(f);
  if (f >= 911 && f < 1015) c = shake(c, f, 911 + ((f - 911) >> 4 << 4), 0.06, 10);
  if (f >= 1735 && f < 1750) c = shake(c, f, 1735, 0.12, 14);
  if (f >= 584 && f < 592) c = shake(c, f, 584, 0.03, 8);
  return c;
};
export const dofAt = (f) => { const C = camAt(f); const id = shotAt(f).id; return { focus: C.dist ?? 5, cinf: ['large', 'peru', 'but', 'remorque', 'lache', 'vide', 'tempete', 'vagues', 'flotte', 'avance', 'jours', 'recif', 'six', 'boucle'].includes(id) ? 0 : ['hook', 'plant', 'retour', 'eau', 'cordes', 'pate', 'noeud'].includes(id) ? 2 : 3 }; };

// ---------- effets 3D ----------
const SEA_CALM = { col: '#2fa8cc', deep: '#1a6a9a', foam: '#f2fbff', foamAmt: 0.8 };
export const envAt = (f) => {
  const R = raftAt(f);
  const E_ = { motes: 0.03, wind: [0.4, 0], sea: { y: SEA_Y, amp: R ? R[3] : 0.25, ...SEA_CALM } };
  if (f < 142) E_.sea.amp = 0.3;
  if (inR(f, 911, 1132)) { E_.rain = f < 1015 ? 1 : 0.6; E_.wind = [-7, 2]; E_.sea = { y: SEA_Y, amp: R[3], col: '#3a7f8e', deep: '#16384a', foam: '#e8f4f6', foamAmt: 1.4 }; E_.motes = 0;
    E_.lightning = [930, 962, 985]; E_.spray = [{ at: [R[0] - 3, SEA_Y + 0.5, 1.2], f0: 936, n: 120, power: 5 }, { at: [R[0] + 2, SEA_Y + 0.5, 2.2], f0: 968, n: 120, power: 5 }, { at: [R[0] - 1, SEA_Y + 0.5, 2], f0: 990, n: 100, power: 4.5 }]; }
  if (inR(f, 1132, 1190)) E_.sea.amp = 0.3;
  if (inR(f, 1735, 1760)) E_.spray = [{ at: [IX_ISLE - 6.4, SEA_Y + 0.2, 1.5], f0: 1735, n: 60, power: 2.2, col: '#f2fbff' }];
  if (f >= 1566 && f < 1660) E_.sparks = [];
  if (f >= 1660 && f < 1771) E_.sea.foamAmt = 1.0;
  if (f >= 1821) E_.motes = 0.12;
  return E_;
};

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.chef = { tunic: '#d8321f', skin: '#e8b890', hair: '#c8a050', mop: 'quiff', beard: '#c8a050', brows: '#9a7030', head: 1.05, legs: 1.0, belt: '#8a5a2a', cuffs: '#f4ecd8' };
  O.tomas = { tunic: '#f2c230', skin: '#8a5a3a', hair: '#1c1412', mop: 'spiky', brows: '#1c1412', head: 1.04, legs: 1.1, thin: true };
  O.pablo = { tunic: '#1fb0a8', skin: '#c88a62', hat: 'bonnet', hatCol: '#fff4e0', moustache: '#2b211c', brows: '#2b211c', head: 1.06, legs: 0.9, stout: true };
  O.marin3 = { tunic: '#8a4ab8', skin: '#f0c8a0', hair: '#6a3a1c', mop: 'mop', brows: '#4a2a1a', head: 1.02, legs: 1.0 };
  O.marin4 = { tunic: '#ff8a30', skin: '#e0a878', cap: '#2f3440', brows: '#3a2a1a', head: 1.0, legs: 1.0 };
  O.marin5 = { tunic: '#2f7ae0', skin: '#a8714a', hair: '#1c1412', mop: 'quiff', brows: '#1c1412', head: 1.02, legs: 1.0, thin: true };
  O.expert1 = { tunic: '#7a4ab0', skin: '#f0c8a0', hat: 'tophat', moustache: '#e8e4dc', brows: '#e8e4dc', stout: true, head: 1.08, legs: 0.9, lapels: '#2a1a40', buttons: true, medals: 2, sash: '#f2c230' };
  O.expert2 = { tunic: '#4a6aa0', skin: '#e8b890', hat: 'colonial', moustache: '#4a3020', brows: '#4a3020', thin: true, head: 1.0, legs: 1.15, buttons: true, epaulettes: '#f2c230' };
  O.docker = { tunic: '#ff8a30', skin: '#e0a878', cap: '#3a3a3a', brows: '#3a2a1a', moustache: '#4a3020', head: 1.0, legs: 1.0, apron: '#4a3a30' };
  O.docker2 = { tunic: '#3a9a5a', skin: '#8a5a3a', cap: '#d8321f', brows: '#1c1412', head: 1.02, legs: 1.0, stout: true };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), tilt: q(I.tilt, 0), headTilt: q(I.headTilt, 0), ...o }; };
const stepAt = (f, k = 0.07) => q((f * k) % 1, 2);

export const actorsAt = (f, T) => {
  const out = [];
  const push = (who, o, pos, ex = {}, seed = 3) => out.push(R_(T, who, life(f, seed, o), pos, { s: 0.9, ground: pos[1], ...ex }));
  const R = raftAt(f);
  const CH = (o, pos, ex = {}) => push('chef', { look: 0.4, ...o }, pos, { s: 0.95, ...ex }, 3);
  const TO = (o, pos, ex = {}) => push('tomas', { look: 0.3, ...o }, pos, { s: 0.95, ...ex }, 7);
  const PA = (o, pos, ex = {}) => push('pablo', { look: -0.3, ...o }, pos, { s: 0.9, ...ex }, 11);
  const M3 = (o, pos, ex = {}) => push('marin3', { look: 0.2, ...o }, pos, { s: 0.92, ...ex }, 13);
  const M4 = (o, pos, ex = {}) => push('marin4', { look: -0.2, ...o }, pos, { s: 0.92, ...ex }, 17);
  const M5 = (o, pos, ex = {}) => push('marin5', { look: 0.2, ...o }, pos, { s: 0.92, ...ex }, 19);
  const X1 = (o, pos, ex = {}) => push('expert1', { look: 0.5, ...o }, pos, { s: 1.0, ...ex }, 23);
  const X2 = (o, pos, ex = {}) => push('expert2', { look: -0.5, ...o }, pos, { s: 1.0, ...ex }, 29);
  const D1 = (o, pos, ex = {}) => push('docker', { look: 0.3, ...o }, pos, { s: 0.95, ...ex }, 31);
  const D2 = (o, pos, ex = {}) => push('docker2', { look: 0.3, ...o }, pos, { s: 0.95, ...ex }, 37);
  const sh = shotAt(f).id;
  const dk = (lx, lz) => deck(f, lx, lz, R);
  const crew = (poses = {}, exprs = {}) => {   // les six hommes sur le pont (chef + 5) : debout, pas trop serrés
    const o = (k, d) => ({ expr: exprs[k] || d.expr, L: poses[k]?.[0] || d.L, R: poses[k]?.[1] || d.R, ...(poses[k]?.[2] || {}) });
    CH(o('chef', { expr: 'determined', L: 'hip', R: 'point' }), dk(0.8, 1.0));
    TO(o('tomas', { expr: 'grin', L: 'wave', R: 'hip' }), dk(-0.6, 1.2));
    PA(o('pablo', { expr: 'laugh', L: 'up', R: 'hip' }), dk(2.0, 0.6));
    M3(o('m3', { expr: 'smile', L: 'hip', R: 'wave' }), dk(-1.9, 1.7)); M4(o('m4', { expr: 'grin', L: 'hip', R: 'up' }), dk(1.7, 1.7)); M5(o('m5', { expr: 'smile', L: 'hip', R: 'hip' }), dk(-0.1, 1.75));
  };

  // 0-61 accroche : le chef serre une corde, tout contre les troncs ; 62-141 les six hommes en pleine mer
  if (sh === 'hook') { CH({ expr: f < 20 ? 'determined' : 'grin', L: 'reach', R: f % 16 < 8 ? 'lift' : 'reach', look: 0.9 }, deck(f, 0.9, 1.7, R), { s: 0.95 }); }
  if (sh === 'large') crew({ chef: ['hip', 'point', {}], tomas: ['wave', 'hip'], pablo: ['up', 'wave'] });
  // 142-243 : au port, deux dockers portent le dernier tronc ; le chef et un marin lient les cordes
  if (sh === 'peru') {
    const lc = worldAt(f).logCarry, walking = f < 232;
    if (lc) { D1({ expr: 'pained', L: 'carry', R: 'carry', look: 0.5, ...(walking ? { step: stepAt(f) } : {}) }, [lc[0] - 1.5, 0, lc[2]], { dy: walking ? Math.abs(Math.sin(f * 0.45)) * 0.03 : 0, ...tremble(f, 0.01, 1) });
      D2({ expr: 'pained', L: 'carry', R: 'carry', look: -0.5, ...(walking ? { step: stepAt(f) } : {}) }, [lc[0] + 1.5, 0, lc[2] + 0.1], { dy: walking ? Math.abs(Math.sin(f * 0.45 + 1)) * 0.03 : 0, ...tremble(f, 0.01, 2) }); }
    else { D1({ expr: 'grin', L: 'up', R: 'hip', look: 0.5 }, [-2.8, 0, 2.6]); D2({ expr: 'laugh', L: 'hip', R: 'wave', look: -0.4 }, [-1.0, 0, 2.8]); }
    CH({ expr: 'proud', L: 'hip', R: 'point', look: -0.5 }, dk(1.6, 1.1)); TO({ expr: 'grin', L: 'reach', R: 'lift', look: 0.6 }, dk(-0.8, 1.3)); PA({ expr: 'smile', L: 'hip', R: 'show', look: 0.4 }, dk(1.7, 1.7));
  }
  if (sh === 'clou') {   // pas de clou : un docker brandit un marteau, le chef le repousse de la main
    CH({ expr: 'stubborn', L: 'hip', R: 'cross', look: -0.7, headTilt: -3 }, deck(f, 1.4, 1.1, PORT));
    D1({ expr: 'shock', L: 'show', holdL: 'tool', R: 'hip', look: 0.9 }, [PORT[0] + 3.2, 0, 3.0]);
  }
  // 281-385 le but : le chef montre le panneau POLYNÉSIE et l'horizon
  if (sh === 'but') {
    CH({ expr: 'proud', ...posesAt([[281, 'hip', 'hip'], [300, 'hip', 'point']], f), look: -0.8, headTilt: 3 }, [2.4, 0, -4.4]);
    TO({ expr: 'grin', L: 'wave', R: 'hip', look: 0.4 }, dk(0.4, 1.1)); D1({ expr: 'smile', L: 'hip', R: 'hip', look: -0.2 }, [4.4, 0, -4.4]);
  }
  // 386-494 le PLANT : les cordes, serrées une à une ; gros plan sur les mains du chef
  if (sh === 'plant' || sh === 'serre' || sh === 'noeud') {
    const pull = f % 24 < 12;
    CH({ expr: f < 440 ? 'pained' : 'determined', ...(pull ? { L: 'reach', R: 'lift' } : { L: 'lift', R: 'reach' }), look: 0.9, ...(sh === 'noeud' ? {} : {}) }, deck(f, 1.3, 1.0, PORT), { s: 0.95, ...tremble(f, 0.006, 3) });
    if (sh === 'plant') { TO({ expr: 'smile', L: 'hip', R: 'hip', look: 0.4 }, deck(f, -1.4, 1.2, PORT)); }
  }
  // 495-661 les experts du port, sur le quai : bras croisés, le moqueur en gros plan
  if (sh === 'experts' || sh === 'moque') {
    X1({ expr: f < 584 ? 'smug' : f < 616 ? 'sly' : 'laugh', ...posesAt([[495, 'cross', 'cross'], [584, 'chin', 'cross'], [616, 'belly', 'point']], f), look: 0.4, headTilt: f > 616 ? -3 : 3 }, E1);
    X2({ expr: f < 584 ? 'suspicious' : 'smug', L: 'hip', R: f < 584 ? 'chin' : 'cross', look: -0.4 }, E2);
    if (sh === 'experts') CH({ expr: 'determined', L: 'reach', R: f % 20 < 10 ? 'lift' : 'reach', look: 0.9 }, deck(f, 1.0, 1.3, PORT));
    if (sh === 'moque') D1({ expr: 'shock', L: 'hip', R: 'hip', look: 0.3 }, [3.0, 0, -4.2]);
  }
  // 773-910 : le remorqueur tire, lâche la corde, personne autour ; les six sur le radeau
  if (inR(f, 773, 911)) {
    const lost = f >= 820;
    CH({ expr: lost ? 'determined' : 'grin', L: 'hip', R: lost ? 'point' : 'wave', look: lost ? 0.2 : -0.6 }, dk(0.6, 1.0));
    TO({ expr: lost ? 'nervous' : 'smile', L: 'hip', R: 'hip' }, dk(-0.8, 1.2)); PA({ expr: lost ? 'shock' : 'laugh', L: 'head', R: 'hip' }, dk(2.0, 0.6));
    M3({ expr: 'nervous', L: 'hip', R: 'hip' }, dk(-1.9, 1.7)); M4({ expr: 'grin', L: 'hip', R: 'up' }, dk(1.7, 1.7)); M5({ expr: lost ? 'shock' : 'smile', L: 'hip', R: 'hip' }, dk(-0.1, 1.75));
  }
  // 911-1014 tempête : tout le monde s'accroche au mât, les vagues passent
  if (inR(f, 911, 1015)) {
    const sw = Math.sin(f * 0.3);
    CH({ expr: 'determined', L: 'reach', R: 'reach', look: 0.5 }, dk(0.2, 0.5), { ...tremble(f, 0.015, 2), roll: 0.02 * sw });
    TO({ expr: 'shock', L: 'flail', R: 'head', wv: q(f * 0.5, 1), look: 0.4 }, dk(-1.0, 1.4), tremble(f, 0.02, 4)); PA({ expr: 'nervous', L: 'head', R: 'head', look: -0.4 }, dk(1.8, 0.9), tremble(f, 0.02, 5));
    M3({ expr: 'pained', L: 'head', R: 'reach', look: 0.3 }, dk(-1.9, 1.7), tremble(f, 0.02, 6)); M4({ expr: 'shock', L: 'flail', R: 'flail', wv: q(f * 0.6, 1) }, dk(1.7, 1.7), tremble(f, 0.02, 7));
  }
  // 1015-1131 : le radeau s'enfonce ; l'équipage tient bon, le chef calme
  if (inR(f, 1015, 1132)) {
    const R2 = R; CH({ expr: 'determined', L: 'hip', R: 'cross', look: 0.5 }, dk(0.6, 1.0));
    TO({ expr: 'nervous', L: 'head', R: 'hip', look: 0.4 }, dk(-0.9, 1.3)); PA({ expr: 'pained', L: 'hip', R: 'belly', look: -0.4 }, dk(2.0, 0.7)); M3({ expr: 'nervous', L: 'hip', R: 'hip' }, dk(-1.9, 1.7));
  }
  // 1132-1189 les experts : « non ? »
  if (sh === 'raison') {
    X1({ expr: f < 1159 ? 'sly' : 'smug', L: 'hip', R: 'show', holdR: 'paper', look: 0.4, headTilt: 3 }, E1);
    X2({ expr: f < 1159 ? 'smug' : 'laugh', L: 'cross', R: 'chin', look: -0.4 }, E2);
  }
  // 1190-1440 explication : le chef montre la tranche de tronc (l'eau entre, les cordes s'enfoncent)
  if (inR(f, 1190, 1441)) {
    const me = f < 1312 ? 'point' : 'show';
    CH({ expr: f < 1312 ? 'determined' : f < 1390 ? 'squint' : 'grin', ...(f < 1312 ? { L: 'hip', R: 'point' } : { L: 'hip', R: f < 1390 ? 'point' : 'point' }), look: 0.9 }, deck(f, 1.2, 1.5, R));
  }
  // 1441-1537 RETOUR du plant : même cadre CORDES, les cordes sont enfoncées dans le bois
  if (inR(f, 1441, 1505)) CH({ expr: 'proud', L: 'hip', R: f % 24 < 12 ? 'lift' : 'reach', look: 0.9, headTilt: 3 }, deck(f, 1.3, 1.0, R), { s: 0.95 });
  if (inR(f, 1505, 1566)) { X1({ expr: 'dazed', L: 'head', R: 'hip', look: 0.4 }, E1); X2({ expr: 'shock', L: 'up', R: 'hip', look: -0.4 }, E2); }
  // 1566-1659 : le radeau avance, noyé mais fier
  if (inR(f, 1566, 1660)) {
    CH({ expr: 'grin', L: 'hip', R: 'point', look: 0.9 }, dk(0.8, 1.0)); TO({ expr: 'laugh', L: 'up', R: 'hip' }, dk(-0.6, 1.3)); PA({ expr: 'grin', L: 'hip', R: 'wave' }, dk(2.0, 0.6));
    M3({ expr: 'smile', L: 'hip', R: 'hip' }, dk(-1.9, 1.7)); M4({ expr: 'grin', L: 'hip', R: 'up' }, dk(1.7, 1.7)); M5({ expr: 'smile', L: 'hip', R: 'hip' }, dk(-0.1, 1.75));
  }
  // 1660-1820 : l'arrivée sur le récif ; les six sautent sur le sable
  if (inR(f, 1660, 1821)) {
    const hit = f >= 1735, land = f >= 1771, sx = IX_ISLE - 10;
    const jump = (t0, h) => hop(f, t0, h, 16);
    if (!land) { crew({ chef: ['up', 'point', {}], tomas: ['wave', 'up'], pablo: ['up', 'up'] }, { chef: hit ? 'laugh' : 'determined', tomas: hit ? 'shock' : 'grin', pablo: 'laugh', m3: hit ? 'shock' : 'smile' }); }
    else {
      CH({ expr: 'laugh', L: 'up', R: 'up', look: 0.6 }, [IX_ISLE - 4.2, 0.05, 0.5], jump(1771, 0.5)); TO({ expr: 'laugh', L: 'up', R: 'up', look: 0.6 }, [IX_ISLE - 5.4, 0.05, 1.6], jump(1778, 0.5)); PA({ expr: 'grin', L: 'fist', R: 'up', look: 0.6 }, [IX_ISLE - 3.0, 0.05, 1.8], jump(1785, 0.45));
      M3({ expr: 'laugh', L: 'up', R: 'hip', look: 0.6 }, [IX_ISLE - 6.6, 0.05, -0.6], jump(1790, 0.4)); M4({ expr: 'grin', L: 'up', R: 'up', look: 0.6 }, [IX_ISLE - 2.2, 0.05, -0.4], jump(1796, 0.45)); M5({ expr: 'smile', L: 'fist', R: 'hip', look: 0.6 }, [IX_ISLE - 1.2, 0.05, 1.2], jump(1802, 0.4));
    }
  }
  // 1821-1969 le musée d'Oslo : le radeau sur son socle, les experts le regardent
  if (f >= 1821) {
    const e = f < 1896 ? 'shock' : 'dazed';
    X1({ expr: e, L: 'head', R: f < 1877 ? 'hip' : 'point', look: 0.7 }, [MUS[0] - 2.2, 0, 1.4], f >= 1830 && f < 1846 ? hop(f, 1830, 0.1, 8) : {}); X2({ expr: f < 1877 ? 'shock' : 'dazed', L: f < 1877 ? 'up' : 'hip', R: 'hip', look: 0.7 }, [MUS[0] - 0.4, 0, 1.6]);
    if (f >= 1896) { D1({ expr: 'smile', L: 'hip', R: 'hip', look: -0.6 }, [MUS[0] + 3.0, 0, 3.2]); D2({ expr: 'grin', L: 'wave', R: 'hip', look: 0.4 }, [MUS[0] + 4.6, 0, 2.6]); }
  }
  return out;
};
export const fxAt = (f, T) => [];
