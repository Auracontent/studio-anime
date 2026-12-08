// « Le fort de Mina » (Vie quotidienne, fiction, aucune série) — 62,1 s, 30 fps, 1862 images. Cadres calés sur phrases.json (whisper).
// Monde : web/world.js. Cour : fort de Mina en MF, château de Basile en BC, maison de Mina en HOUSE, gros plan de la neige en MAC (x = 3000).
// Héros : Mina (manteau rouge, bonnet jaune). Moqueur : Basile, le cousin (manteau bleu, écharpe verte, seau sur la tête). Figurants : 3 copains.
// Plant : le thermomètre (phrase 4, 466-545, cadre THERMO_CAM) -> retour (phrase 8, 1021-1079, MÊME cadre THERMO_CAM, colonne bien sous zéro).
import { M as E, frameOn, frameTwo, clamp, lerp, ramp, idle, blinkAt, q, calm, transition, shake, hop, tremble, posesAt, fallOver, crane } from '../motion.js';
import { mood, blendMood } from '../moods.js';
import { MF, BC, THERMO, SIGN, HOUSE, MAC, NBALL } from './world.js';
export const FPS = 30, TOTAL = 1862, DECK = 0;
export const LOOP = true;
export const SHOTS = [
  { id: 'accroche', a: 0, b: 106 }, { id: 'mina', a: 107, b: 163 }, { id: 'bataille', a: 164, b: 232 }, { id: 'chateau', a: 233, b: 315 }, { id: 'moqueur', a: 316, b: 375 },
  { id: 'fondre', a: 376, b: 405 }, { id: 'silence', a: 406, b: 465 }, { id: 'plant', a: 466, b: 545 }, { id: 'soir', a: 546, b: 633 }, { id: 'seau', a: 634, b: 743 },
  { id: 'pancarte', a: 744, b: 810 }, { id: 'pancarte2', a: 811, b: 895 }, { id: 'photo', a: 896, b: 980 }, { id: 'roi', a: 981, b: 1020 }, { id: 'retour', a: 1021, b: 1079 },
  { id: 'air', a: 1080, b: 1198 }, { id: 'eau', a: 1199, b: 1344 }, { id: 'dur', a: 1345, b: 1428 }, { id: 'pluie', a: 1429, b: 1488 }, { id: 'ecroule', a: 1489, b: 1554 },
  { id: 'rebond', a: 1555, b: 1646 }, { id: 'abri', a: 1647, b: 1744 }, { id: 'porte', a: 1745, b: 1861 },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const inS = (f, id) => { const s = SHOTS.find((x) => x.id === id); return f >= s.a && f <= s.b; };

// ---------- lumière : jour chaud (accroche, décor, moqueur), soir pendant les montées, bleu lumineux pour l'explication, doré pour le résultat, matin à la porte ----------
const JOUR = mood('jour'), SOIR = mood('soir'), FROID = mood('froid'), EXPL = mood('explication'), DORE = mood('dore'), MATIN = mood('matin');
export const lightFor = (S, f) => {
  if (f < 546) return JOUR;
  if (f < 744) return blendMood(JOUR, SOIR, 0.9 * ramp(f, 546, 566));
  if (f < 1021) return blendMood(JOUR, SOIR, 0.55 * ramp(f, 744, 760) + 0.3 * ramp(f, 760, 1021));
  if (f < 1080) return blendMood(SOIR, FROID, ramp(f, 1021, 1040));
  if (f < 1429) return blendMood(FROID, EXPL, ramp(f, 1080, 1092));
  if (f < 1745) return blendMood(EXPL, DORE, ramp(f, 1429, 1445));
  return blendMood(DORE, MATIN, ramp(f, 1745, 1765));
};

// ---------- places ----------
const MINA_P = [-3.0, 0, 0.55], BAS_P = [1.9, 0, 1.6];
const KIDS = [[7.2, 0, 3.4], [8.8, 0, 1.8], [5.6, 0, 5.6], [10.2, 0, 4.4]];
const ROW = [[0.4, 0, 3.6], [2.2, 0, 3.9], [4.0, 0, 3.9], [5.8, 0, 3.6]];       // la photo : les enfants alignés devant la tour
const DOOR_P = [HOUSE[0] + 0.4, 0, HOUSE[2] + 3.9];
const THERMO_CAM = { pos: [THERMO[0] + 0.1, 0.95, THERMO[2] + 2.7], look: [THERMO[0] - 0.05, 0.85, THERMO[2]], fov: 34, dist: 2.7 };
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const H = (i, k) => { const x = Math.sin((i + 1) * 12.9898 + (k + 1) * 78.233) * 43758.5453; return x - Math.floor(x); };

// ---------- boules de neige : arcs déterministes ----------
const arc = (f, f0, dur, A, B, h) => { const t = (f - f0) / dur; if (t < 0 || t > 1) return null; return [lerp(A[0], B[0], t), lerp(A[1], B[1], t) + 4 * h * t * (1 - t), lerp(A[2], B[2], t)]; };
const FIGHT = Array.from({ length: 14 }, (_, i) => ({ f0: 160 + Math.round(i * 5.2), dur: 22 + (i % 3) * 4, A: [KIDS[i % 4][0] + (H(i, 1) - 0.5), 2.0, KIDS[i % 4][2]], B: [-1 + H(i, 2) * 6, 1.0, 1.5 + H(i, 3) * 3], h: 1.4 }));
const BARR = Array.from({ length: 24 }, (_, i) => ({ f0: 1432 + Math.round(i * 2.6), dur: 26 + (i % 4) * 2, A: [KIDS[i % 4][0] + 2, 1.9, KIDS[i % 4][2] - 1.5], B: [BC[0] + (H(i, 4) - 0.5) * 5, 1.2 + H(i, 5) * 2.4, BC[2] + 1.0], h: 1.8 }));
const REB = Array.from({ length: 14 }, (_, i) => ({ f0: 1556 + Math.round(i * 5.5), dur: 20, A: [KIDS[i % 4][0] - 2, 1.9, KIDS[i % 4][2] - 2.5], B: [-0.45, 1.1 + H(i, 6) * 0.9, -0.2 + H(i, 7) * 0.9], h: 1.2 }));
export const ballsAt = (f) => {
  const out = [];
  if (f >= 160 && f < 240) for (const b of FIGHT) { const p = arc(f, b.f0, b.dur, b.A, b.B, b.h); if (p) out.push(p); }
  if (f >= 1432 && f < 1520) for (const b of BARR) { const p = arc(f, b.f0, b.dur, b.A, b.B, b.h); if (p) out.push(p); }
  if (f >= 1556 && f < 1650) for (const b of REB) { const p = arc(f, b.f0, b.dur, b.A, b.B, b.h) || arc(f, b.f0 + b.dur, 14, b.B, [b.B[0] + 1.0, 0.2, b.B[2] + 0.5], 0.7); if (p) out.push(p); }
  return out.slice(0, NBALL);
};

// ---------- le monde à l'image f ----------
const thermoAt = (f) => f < 466 ? 0.66 : f < 546 ? lerp(0.66, 0.44, ramp(f, 480, 540)) : f < 1021 ? 0.2 : 0.2;
const crashAt = (f) => ramp(f, 1493, 1545);
const iceAt = (f) => ramp(f, 1254, 1340);
const canAt = (f) => {
  if (f < 106) return [MINA_P[0] - 0.45, 1.05 + 0.04 * Math.sin(f * 0.3), MINA_P[2] - 0.2, 0.5 + 0.05 * Math.sin(f * 0.2), -0.8, 1];
  if (f >= 546 && f < 634) { const x = MINA_P[0] + (f - 546) * 0.025 - 0.5; return [x - 0.45, 1.05, MINA_P[2] - 0.2, 0.5, -0.8, 1]; }
  return null;
};
export const worldAt = (f) => {
  const S = { lampes: 1, thermo: thermoAt(f), ice: iceAt(f), crash: crashAt(f), balls: ballsAt(f) };
  const c = canAt(f); if (c) S.can = c;
  S.sign = ramp(f, 770, 784);
  if (f >= 1080 && f < 1345) { S.macro = { water: ramp(f, 1205, 1245), freeze: ramp(f, 1254, 1300) }; S.cookie = f >= 1170; }
  return S;
};

// ---------- caméras ----------
const FORT_FRONT = { pos: [1.0, 1.3, 3.6], look: [-1.3, 1.2, 0.2], fov: 42, dist: 4.2 };
const HOOK = { pos: [MINA_P[0] + 0.7, 1.3, 3.5], look: [MINA_P[0] - 0.55, 1.2, -0.3], fov: 40, dist: 4.0, roll: 3 };
const SIGN_CAM = { pos: [SIGN[0] + 0.35, 1.7, SIGN[2] + 4.6], look: [SIGN[0] - 0.1, 1.65, SIGN[2]], fov: 34, dist: 4.6 };
const MAC_A = { pos: [MAC[0], 0.8, 3.4], look: [MAC[0], 0.75, 0], fov: 40, dist: 3.4 };
const MAC_B = { pos: [MAC[0] + 2.8, 0.9, 3.0], look: [MAC[0] + 2.8, 0.4, 0.3], fov: 38, dist: 3.0 };
const MAC_C = { pos: [MAC[0], 0.8, 2.6], look: [MAC[0], 0.75, 0], fov: 38, dist: 2.6 };
const CRANE_END = crane([4.5, 0, 3.0], 233, 164, 69, { from: { r: 15, h: 8, yaw: -28, lookUp: 0.6 }, to: { r: 9, h: 2.6, yaw: 4, lookUp: 1.2 }, fov: 44 });
const CAMS = [
  { f: 0, ...HOOK },
  { f: 107, ...frameOn(MINA_P, { headW: 0.34, yaw: 14, low: 6, s: 0.88, head: 1.08 }), move: 12 },
  { f: 164, ...CRANE_END, move: 10 },   // base() pilote la grue sur la bataille ; la clé garde son cadrage final
  { f: 233, ...frameOn(BAS_P, { headW: 0.3, yaw: -10, low: 18 }), move: 12 },
  { f: 316, ...frameOn(BAS_P, { headW: 0.4, yaw: -12, low: 8 }), move: 7, punch: [345] },
  { f: 376, ...frameOn(BAS_P, { headW: 0.62, yaw: -8, low: 4, frameY: 0.42 }), move: 6, punch: [379] },
  { f: 406, ...frameOn(MINA_P, { headW: 0.38, yaw: 10, s: 0.88, head: 1.08 }), move: 8 },
  { f: 466, ...THERMO_CAM, move: 12 },
  { f: 546, ...frameOn([MINA_P[0] + 0.7, 0, MINA_P[2]], { headW: 0.26, yaw: 22, low: 6, s: 0.88, head: 1.08 }), move: 12 },
  { f: 634, ...frameOn([BAS_P[0] + 0.4, 0, BAS_P[2] + 1.0], { headW: 0.42, yaw: -10, low: 4 }), move: 8 },
  { f: 696, ...frameTwo([BAS_P[0] + 0.4, 0, BAS_P[2] + 1.0], KIDS[0], { headW: 0.22, yaw: -4, low: 6 }), move: 10, punch: [700] },
  { f: 744, ...frameOn([SIGN[0] - 0.9, 0, SIGN[2] + 0.2], { headW: 0.3, yaw: 14, low: 8 }), move: 10 },
  { f: 811, ...SIGN_CAM, move: 9, punch: [832] },
  { f: 896, ...frameOn([3.2, 0, 3.6], { headW: 0.2, yaw: 0, low: 6 }), move: 10 },
  { f: 981, ...frameOn([BAS_P[0] + 1.2, 0, BAS_P[2] + 1.0], { headW: 0.46, yaw: -10, low: 20, dutch: 4 }), move: 8, punch: [993] },
  { f: 1021, ...THERMO_CAM, move: 10 },
  { f: 1080, ...MAC_A, cut: true },
  { f: 1182, ...MAC_B, move: 12 },
  { f: 1199, ...MAC_C, move: 10 },
  { f: 1254, ...MAC_C, move: 6, punch: [1256] },
  { f: 1280, pos: [MAC[0] + 0.3, 0.9, 2.0], look: [MAC[0] + 0.2, 0.75, 0], fov: 36, dist: 2.0, move: 12 },
  { f: 1345, ...frameOn([MF[0] + 0.4, 0, 0.85], { headW: 0.36, yaw: 22, low: 4, s: 0.88, head: 1.08 }), cut: true },
  { f: 1403, pos: [MF[0] - 0.4, 1.5, 2.1], look: [MF[0] - 1.1, 1.2, -0.2], fov: 36, dist: 2.2, move: 8, punch: [1405] },
  { f: 1429, pos: [-7.0, 1.7, 6.2], look: [3.8, 1.5, -0.8], fov: 46, dist: 12, cut: true },
  { f: 1489, pos: [-0.2, 1.5, 7.2], look: [BC[0], 2.0, BC[2]], fov: 44, dist: 9, move: 10 },
  { f: 1555, ...FORT_FRONT, cut: true },
  { f: 1647, ...frameTwo([MF[0] - 0.6, 0, MINA_P[2]], [MF[0] + 0.7, 0, MINA_P[2]], { headW: 0.26, yaw: 8, low: 4 }), cut: true },
  { f: 1745, ...frameOn(DOOR_P, { headW: 0.4, yaw: 0, low: 6 }), cut: true, punch: [1790] },
];
const base = (f) => {
  if (inS(f, 'bataille')) return crane([4.5, 0, 3.0], f, 164, 69, { from: { r: 15, h: 8, yaw: -28, lookUp: 0.6 }, to: { r: 9, h: 2.6, yaw: 4, lookUp: 1.2 }, fov: 44 });
  return calm(CAMS, f);
};
const TRS = [[164, 'whip', 1], [1080, 'whip', 1], [1345, 'rise', 1], [1745, 'push', 1], [1429, 'whip', -1], [1555, 'whip', 1], [1647, 'whip', 1]];
export const camAt = (f) => {
  for (const [b, type, dir] of TRS) if (f >= b - 5 && f < b + 5) return transition(type, base(b - 6), base(b + 5), f, b - 5, 10, { dir });
  let c = base(f);
  if (f >= 1254 && f < 1270) c = shake(c, f, 1254, 0.03, 14);
  if (f >= 1403 && f < 1415) c = shake(c, f, 1403, 0.02, 12);
  if (f >= 1496 && f < 1535) c = shake(c, f, 1496, 0.07, 36);
  return c;
};
export const dofAt = (f) => { const C = camAt(f); const d = C.dist ?? Math.hypot(C.pos[0] - C.look[0], C.pos[1] - C.look[1], C.pos[2] - C.look[2]); const id = shotAt(f).id;
  return { focus: d, cinf: ['bataille', 'pluie', 'ecroule', 'rebond'].includes(id) ? 1 : 3 }; };

// ---------- effets 3D ----------
export const envAt = (f) => {
  const E_ = { motes: 0.03 }, sm = [], sp = [], spray = [];
  if (f >= 546 && f < 1080) E_.snow = 0.22;
  // hook et soir : l'eau éclabousse le mur, la vapeur de froid sort de la bouche de Mina
  const wallHit = (x) => [x - 0.5, 0.8, MF[2] - 0.8];
  if (f < 106) for (let k = 0; k < 106; k += 7) spray.push({ at: wallHit(MINA_P[0] - 0.45), f0: k, n: 8, power: 0.55, col: '#cfe8ff' });
  if (f >= 546 && f < 634) for (let k = 546; k < 634; k += 8) { const c = canAt(k); if (c) spray.push({ at: wallHit(c[0]), f0: k, n: 8, power: 0.5, col: '#cfe8ff' }); }
  if (f < 106 || (f >= 546 && f < 634) || (f >= 406 && f < 466)) sm.push({ at: [MINA_P[0] + (f >= 546 ? (f - 546) * 0.025 - 0.5 : 0) - 0.15, 1.9, MINA_P[2] + 0.3], f0: f - 20, f1: f + 1, rate: 5, size: 0.35, col: '#f4faff', rise: 0.6 });
  // l'écroulement : gros nuage de neige, éclats
  if (f >= 1493 && f < 1580) { sm.push({ at: [BC[0], 0.6, BC[2] - 0.5], f0: 1493, f1: 1580, rate: 26, size: 2.2, col: '#f4f8ff', rise: 0.5 }); sm.push({ at: [BC[0] - 2.5, 0.6, BC[2]], f0: 1495, f1: 1560, rate: 16, size: 1.6, col: '#f4f8ff', rise: 0.4 }); sm.push({ at: [BC[0] + 2.5, 0.6, BC[2]], f0: 1495, f1: 1560, rate: 16, size: 1.6, col: '#f4f8ff', rise: 0.4 }); }
  for (const b of BARR) if (f >= b.f0 + b.dur && f < b.f0 + b.dur + 3) spray.push({ at: b.B, f0: b.f0 + b.dur, n: 8, power: 0.9, col: '#ffffff' });
  for (const b of REB) if (f >= b.f0 + b.dur && f < b.f0 + b.dur + 3) spray.push({ at: b.B, f0: b.f0 + b.dur, n: 6, power: 0.5, col: '#ffffff' });
  // la glace prend : éclats bleus dans le gros plan, puis le « toc » sur le mur
  if (f >= 1254 && f < 1290) sp.push({ at: [MAC[0], 0.9, MAC[2]], f0: 1254, f1: 1290, rate: 36, col: '#bfe8ff', speed: 2.0, size: 0.07 });
  if (f >= 1403 && f < 1412) sp.push({ at: [MF[0] - 1.2, 1.2, -0.6], f0: 1403, f1: 1412, rate: 30, col: '#e8f6ff', speed: 1.6, size: 0.06 });
  if (sm.length) E_.smoke = sm; if (sp.length) E_.sparks = sp; if (spray.length) E_.spray = spray;
  return E_;
};

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.mina = { tunic: '#d8362c', skin: '#c98b62', hat: 'bonnet', hatCol: '#f2c230', hatBand: '#d8362c', brows: '#3a2418', scarf: '#f4f1e6', buttons: true, head: 1.1, legs: 0.95 };
  O.basile = { tunic: '#2a62c8', skin: '#f0c8a0', hair: '#6a3a1a', brows: '#4a2a14', mop: 'quiff', scarf: '#4fa83a', buttons: true, thin: true, legs: 1.08, head: 1.04 };
  O.basileSeau = { ...O.basile, mop: undefined, hair: undefined, hat: 'seau', hatCol: '#8a929c' };
  O.copain1 = { tunic: '#e8742a', skin: '#a8714a', hat: 'bonnet', hatCol: '#8a4ab8', hatBand: '#f4f1e6', brows: '#1c1412', scarf: '#2fa0a0', stout: true, head: 1.08, legs: 0.92 };
  O.copain2 = { tunic: '#8a4ab8', skin: '#f0c8a0', hair: '#c8581e', brows: '#a8481e', mop: 'spiky', scarf: '#f2c230', thin: true, head: 1.02 };
  O.copain3 = { tunic: '#2fa0a0', skin: '#e0a880', hat: 'bonnet', hatCol: '#d8362c', hatBand: '#f4f1e6', brows: '#3a2418', scarf: '#e8742a', head: 1.06 };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), tilt: q(I.tilt, 0), headTilt: q(I.headTilt, 0), ...o }; };
const laugh = (f) => ({ dy: Math.abs(Math.sin(f * 0.5)) * 0.03, roll: Math.sin(f * 0.5) * 0.04, marks: false });
const KS = ['copain1', 'copain2', 'copain3', 'copain1'];

export const actorsAt = (f, T) => {
  const out = [];
  const push = (who, o, pos, ex = {}, seed = 3) => out.push(R_(T, who, life(f, seed, o), pos, { s: 1.0, ground: pos[1], ...ex }));
  const MINA = (o, pos = MINA_P, ex = {}) => push('mina', { head: 1.1, look: 0.2, ...o }, pos, { s: 0.88, ...ex }, 3);
  const kidsAt = (arr, o = (i) => ({}), ex = (i) => ({})) => arr.forEach((p, i) => push(KS[i], o(i), p, { s: 0.85, ...ex(i) }, 21 + i * 4));

  // ---------- 0-106 accroche : Mina arrose le mur, le soleil bas ----------
  if (f < 107) MINA({ expr: 'determined', L: 'carry', R: 'carry', look: -0.6, headTilt: 3 }, MINA_P, {});
  // ---------- 107-163 : Mina, dix ans ----------
  else if (f < 164) MINA({ expr: f < 140 ? 'determined' : 'smile', L: 'hip', R: 'fist', look: 0.6, ...posesAt([[107, 'hip', 'fist'], [140, 'hip', 'point']], f) }, MINA_P, {});
  // ---------- 164-232 : la bataille de boules de neige dans le quartier ----------
  if (f >= 164 && f < 233) {
    kidsAt(KIDS, (i) => ({ expr: i % 2 ? 'laugh' : 'grin', L: 'up', R: f % 14 < 7 ? 'up' : 'reach', look: -0.6 }), (i) => ({ dy: Math.abs(Math.sin(f * 0.35 + i)) * 0.05 }));
    MINA({ expr: 'determined', L: 'hip', R: 'hip', look: 0.6 }, MINA_P, {});
  }
  // ---------- 233-315 : Basile bâtit un énorme château ----------
  if (f >= 233 && f < 316) push('basile', { expr: 'smug', L: 'push', R: 'push', look: -0.3, facing: 1 }, [BAS_P[0] + 0.3, 0, BAS_P[2]], { dy: Math.abs(Math.sin(f * 0.2)) * 0.02 }, 5);
  if (f >= 233 && f < 316) MINA({ expr: 'deadpan', L: 'hang', R: 'carry', look: -0.4 }, [MINA_P[0] - 0.4, 0, MINA_P[2] - 0.2]);
  // ---------- 316-405 : le moqueur ----------
  if (f >= 316 && f < 406) push('basile', { expr: f < 345 ? 'smug' : f < 376 ? 'laugh' : 'sly', L: 'hip', R: f >= 345 ? 'point' : 'hip', look: -0.6, headTilt: 4 }, BAS_P, f >= 345 && f < 376 ? laugh(f) : {}, 5);
  // ---------- 406-465 : Mina ne répond rien, elle continue ----------
  if (f >= 406 && f < 466) MINA({ expr: f < 440 ? 'deadpan' : 'determined', L: 'carry', R: 'carry', look: 0.5 });
  // ---------- 466-545 : le plant, elle plante le thermomètre ----------
  if (f >= 466 && f < 546) MINA({ expr: 'determined', L: 'hang', ...posesAt([[466, 'reach', 'reach'], [500, 'hang', 'hang']], f), look: 0.5 }, [THERMO[0] - 0.75, 0, THERMO[2] + 0.2]);
  // ---------- 546-633 : le soir, elle arrose mur après mur ----------
  if (f >= 546 && f < 634) MINA({ expr: 'determined', L: 'carry', R: 'carry', look: -0.6 }, [MINA_P[0] + (f - 546) * 0.025 - 0.5, 0, MINA_P[2]]);
  // ---------- 634-743 : Basile l'imite, un seau sur la tête, les copains hurlent de rire ----------
  if (f >= 634 && f < 744) {
    push('basileSeau', { expr: 'laugh', L: 'carry', R: 'carry', headTilt: 3 }, [BAS_P[0] + 0.4, 0, BAS_P[2] + 1.0], { ...laugh(f), dy: Math.abs(Math.sin(f * 0.4)) * 0.04 }, 5);
    kidsAt(KIDS.slice(0, 3), (i) => ({ expr: 'laugh', L: 'up', R: 'up', look: -0.6 }), (i) => ({ ...laugh(f + i * 5), dy: Math.abs(Math.sin(f * 0.45 + i)) * 0.06 }));
  }
  // ---------- 744-895 : Basile plante la pancarte ----------
  if (f >= 744 && f < 896) push('basile', { expr: f < 811 ? 'smug' : 'laugh', ...posesAt([[744, 'push', 'push'], [790, 'hip', 'point']], f), look: 0.3 }, [SIGN[0] - 0.9, 0, SIGN[2] + 0.2], f >= 840 ? laugh(f) : {}, 5);
  // ---------- 896-980 : Samedi, la photo devant sa tour ----------
  if (f >= 896 && f < 1021) {
    const t = ramp(f, 905, 950);
    const walkP = (p, i) => mix(KIDS[i], p, E.smooth(t));
    kidsAt(KIDS.slice(0, 3).map((k, i) => walkP(ROW[i], i)), () => ({ expr: f < 950 ? 'grin' : 'smile', L: 'hang', R: 'hang', look: 0.1 }));
    push('basile', { expr: f < 981 ? 'proud' : 'laugh', L: f < 981 ? 'hip' : 'up', R: f < 981 ? 'point' : 'up', look: -0.2, headTilt: f < 981 ? 5 : 3 }, [3.4, 0, 3.0], f >= 995 ? { dy: Math.abs(Math.sin(f * 0.3)) * 0.05 } : {}, 5);
  }
  // ---------- 1021-1079 : Mina regarde le thermomètre (même cadre que le plant) ----------
  if (f >= 1021 && f < 1080) MINA({ expr: 'squint', L: 'hang', R: 'hang', look: 0.6 }, [THERMO[0] - 0.75, 0, THERMO[2] + 0.2]);
  // ---------- 1345-1428 : le mur dur comme un caillou de rivière ----------
  if (f >= 1345 && f < 1429) MINA({ expr: f < 1403 ? 'determined' : 'grin', L: 'hip', R: f < 1400 ? 'reach' : 'fist', look: 0.7 }, [MF[0] + 0.4, 0, 0.85]);
  // ---------- 1429-1554 : Dimanche, les boules pleuvent ; le château s'écroule ----------
  if (f >= 1429 && f < 1556) {
    kidsAt(KIDS, (i) => ({ expr: 'grin', L: 'up', R: f % 12 < 6 ? 'up' : 'reach', look: -0.7 }), (i) => ({ dy: Math.abs(Math.sin(f * 0.4 + i)) * 0.04 }));
    if (f >= 1489) push('basile', { expr: f < 1500 ? 'shock' : 'dazed', L: 'head', R: 'head', look: 0.3 }, [BC[0] - 3.6, 0, BC[2] + 3.2], f >= 1495 ? tremble(f, 0.015, 3) : {}, 5);
    else push('basile', { expr: 'determined', L: 'up', R: 'up', look: 0.3 }, [BC[0] - 3.6, 0, BC[2] + 3.2], {}, 5);
  }
  // ---------- 1555-1646 : les boules rebondissent sur le fort de Mina ----------
  if (f >= 1555 && f < 1647) {
    MINA({ expr: 'smile', L: 'hip', R: 'hip', look: 0.5 }, [-1.9, 0, 0.3]);
    push('basile', { expr: f < 1620 ? 'dazed' : 'nervous', L: 'head', R: 'head', look: -0.4 }, [MF[0] + 1.6, 0, 2.3], f < 1620 ? tremble(f, 0.012, 3) : {}, 5);
    kidsAt(KIDS.slice(0, 2).map((k) => [k[0] + 1.0, 0, k[2] - 0.8]), (i) => ({ expr: 'shock', L: 'up', R: 'up', look: -0.5 }), () => ({ ...tremble(f, 0.01, 2) }));
  }
  // ---------- 1647-1744 : Basile couvert de neige se glisse derrière le mur, Mina lui fait de la place ----------
  if (f >= 1647 && f < 1745) {
    const t = E.smooth(ramp(f, 1665, 1710)), mp = [MF[0] - 0.6 - 0.7 * ramp(f, 1712, 1738), 0, MINA_P[2]];
    push('basile', { expr: f < 1712 ? 'dazed' : 'nervous', L: 'hang', R: 'hang', look: 0.5, step: q((f * 0.05) % 1, 2) }, mix([MF[0] + 2.4, 0, MINA_P[2] + 0.2], [MF[0] + 0.7, 0, MINA_P[2]], t), { dy: t < 1 ? Math.abs(Math.sin(f * 0.4)) * 0.03 : 0 }, 5);
    MINA({ expr: f < 1712 ? 'deadpan' : 'smile', L: 'hip', ...posesAt([[1647, 'hip', 'hip'], [1712, 'hip', 'show']], f), look: 0.7 }, mp);
  }
  // ---------- 1745-1861 : lundi matin, Basile sonne chez Mina, un arrosoir dans les mains ----------
  if (f >= 1745) push('basile', { expr: f < 1790 ? 'nervous' : 'smile', L: 'hang', R: 'show', holdR: 'arrosoir', look: 0.1, headTilt: 3 }, DOOR_P, f >= 1790 ? { dy: 0 } : {}, 5);
  return out;
};
export const fxAt = (f, T) => [];
