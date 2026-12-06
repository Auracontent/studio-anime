// « Les étoiles de Noé » (Vie quotidienne, fiction) — 63,3 s, 30 fps, 1899 images. Cadres calés sur phrases.json (whisper).
// Monde : web/world.js, une seule pièce (salle des fêtes de l'école : estrade y = 0,42, rideau rouge, chaises z 1,7..3,7, allée centrale).
// Héros : Noé (pull orange, mèche, 12 ans). Moqueuse : Capucine (robe violette, couronne dorée). Figurantes : deux amies.
// Plant : la grosse lampe de poche jaune posée sur sa caisse derrière le rideau (phrase 11, ~14 s, plan rapproché) -> retour (phrase 45, ~57 s, même cadrage, il la prend et la tend).
import { M as E, frameOn, frameTwo, clamp, lerp, ramp, idle, blinkAt, q, calm, transition, shake, tremble, fallOver, follow, posesAt, run } from '../motion.js';
import { mood, blendMood } from '../moods.js';
import { STARS, CRATE, TORCH_ON, STAGE_Y } from './world.js';
export const FPS = 30, TOTAL = 1899, DECK = 0;
export const LOOP_NOTE = 'la fin revient au gros plan des étoiles jaunes sur le sol : même cadre que l\'image 0';
export const SHOTS = [
  { id: 'accroche', a: 0, b: 67 }, { id: 'chaises', a: 68, b: 108 }, { id: 'noe', a: 109, b: 164 }, { id: 'scene', a: 165, b: 223 }, { id: 'capucine', a: 224, b: 299 },
  { id: 'moqueur', a: 300, b: 357 }, { id: 'sourit', a: 358, b: 409 }, { id: 'lampe', a: 410, b: 488 }, { id: 'lendemain', a: 489, b: 583 }, { id: 'imite', a: 584, b: 690 },
  { id: 'amies', a: 691, b: 747 }, { id: 'pancarte', a: 748, b: 848 }, { id: 'guirlande', a: 849, b: 969 }, { id: 'muet', a: 970, b: 1021 }, { id: 'fils', a: 1022, b: 1090 },
  { id: 'truc', a: 1091, b: 1191 }, { id: 'eponge', a: 1192, b: 1287 }, { id: 'noir', a: 1288, b: 1401 }, { id: 'fil', a: 1402, b: 1474 }, { id: 'panne', a: 1475, b: 1530 },
  { id: 'tatons', a: 1531, b: 1592 }, { id: 'coincee', a: 1593, b: 1645 }, { id: 'suit', a: 1646, b: 1700 }, { id: 'tend', a: 1701, b: 1747 }, { id: 'salut', a: 1748, b: 1830 },
  { id: 'demande', a: 1831, b: 1879 }, { id: 'fin', a: 1880, b: 1898 },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

// ---------- lumière ----------
const JOUR = mood('jour'), DORE = mood('dore'), SOIR = mood('soir'), LAMPE = mood('lampe', { hemi: 1.3 }), EXPL = mood('explication');
const PANNE = mood('nuit', { hemi: 0.62, sunI: 0.7 }), FLASH = mood('jour', { exposure: 2.4 });
export const lightFor = (S, f) => {
  if (f < 20) return blendMood(DORE, JOUR, ramp(f, 0, 20));
  if (f < 489) return JOUR;
  if (f < 584) return blendMood(JOUR, SOIR, ramp(f, 489, 520) * 0.6);
  if (f < 748) return blendMood(SOIR, JOUR, ramp(f, 584, 748) * 0.8);
  if (f < 1091) return JOUR;
  if (f < 1288) return blendMood(JOUR, EXPL, ramp(f, 1091, 1104));
  if (f < 1402) return blendMood(EXPL, PANNE, ramp(f, 1288, 1302));
  if (f < 1475) return blendMood(PANNE, LAMPE, ramp(f, 1396, 1408));
  if (f < 1481) return blendMood(LAMPE, FLASH, f < 1478 ? ramp(f, 1475, 1478) : 1 - ramp(f, 1478, 1481));
  if (f < 1748) return PANNE;
  if (f < 1764) return blendMood(PANNE, DORE, ramp(f, 1748, 1764));
  return DORE;
};

// ---------- positions ----------
const NA = [-0.9, 0, 1.3], CA = [0.6, 0, 0.9], CB = [0.75, 0, 0.5], NB_BG = [-1.15, 0, 0.3];
const F1 = [1.3, 0, -0.8], F2 = [2.1, 0, -0.3];
const STEP_N = [0.25, 0, -0.9];
const CG = [-0.4, 0, 0.5], NC = [-0.3, 0, 0.95];
const CSTAGE = [0.3, STAGE_Y, -3.2], CSTUCK = [-3.9, STAGE_Y, -3.95], N_B = [-0.7, STAGE_Y, -3.0], C_B = [0.55, STAGE_Y, -3.0];
const SIGN = [2.6, 0, 0.5], PLUG = [5.85, 0.1, 1.3];
const WAY = [[1646, [-0.95, 0, 0.3]], [1670, [-0.8, 0, -1.2]], [1680, [-0.5, 0.2, -2.05]], [1688, [-1.2, STAGE_Y, -2.7]], [1701, [-2.2, STAGE_Y, -2.8]], [1712, [-3.05, STAGE_Y, -2.8]]];
const noePath = (f) => {
  if (f <= WAY[0][0]) return WAY[0][1]; if (f >= WAY[WAY.length - 1][0]) return WAY[WAY.length - 1][1];
  let i = 0; while (f >= WAY[i + 1][0]) i++; const [fa, a] = WAY[i], [fb, b] = WAY[i + 1], t = ramp(f, fa, fb); return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
};
const HOOK = { pos: [0.4, 0.8, 3.9], look: [-0.35, 0.1, 2.55], fov: 40, dist: 1.9 };
const TORCHC = { pos: [-3.2, 1.45, -1.0], look: [-3.55, 1.15, -3.1], fov: 36, dist: 2.2 };

// ---------- monde animé ----------
const starCount = (f) => {
  let x; if (f < 68) x = 3 + 4 * ramp(f, 0, 67); else if (f < 489) x = 7 + (f >= 130 ? 1 : 0); else if (f < 584) x = 8 + 4 * ramp(f, 489, 565); else x = 12 + 4 * ramp(f, 595, 700);
  return Math.floor(x + 1e-6) + clamp((x - Math.floor(x + 1e-6)) * 3);
};
export const worldAt = (f) => {
  const S = { stars: starCount(f), glow: 0, lampes: 1 };
  // lampe de poche : posée sur sa caisse (plant), reprise par Noé au retour
  if (f >= 436 && f < 1748) {
    const HP = [-3.0, 1.55, -2.5];
    if (f < 436 + 40) { const t = E.smooth(ramp(f, 436, 476)); S.torch = [lerp(HP[0], TORCH_ON[0], t), lerp(HP[1], TORCH_ON[1], t) + 0.25 * Math.sin(Math.PI * t), lerp(HP[2], TORCH_ON[2], t), 0.8, 0, 1.0]; }
    else if (f < 1708) S.torch = [TORCH_ON[0], TORCH_ON[1], TORCH_ON[2], Math.PI / 2, 0, 0];
    else { const t = E.smooth(ramp(f, 1708, 1724)), HX = [-3.5, 1.55, -2.85]; S.torch = [lerp(TORCH_ON[0], HX[0], t), lerp(TORCH_ON[1], HX[1], t), lerp(TORCH_ON[2], HX[2], t), lerp(0.8, 0, t), 0, lerp(1.0, Math.PI / 2, t)]; S.beam = ramp(f, 1716, 1726); }
  }
  // pancarte : apparaît à « elle accroche une pancarte »
  if (f >= 760 && f < 1091) S.sign = ramp(f, 760, 780);
  // guirlande : se déroule (849-915), se lève et s'allume (915-950), éteinte dans le noir
  if (f >= 849) { S.garland = ramp(f, 849, 915); S.lift = ramp(f, 912, 950); S.cord = 1; }
  const on = (f >= 935 && f < 1296) || (f >= 1402 && f < 1475) || f >= 1748; S.gon = on ? 1 : 0;
  if (f >= 1296 && f < 1402) S.lampes = 0;
  if (f >= 1288 && f < 1296) S.lampes = 1 - ramp(f, 1288, 1296);
  if (f >= 1475 && f < 1748) S.lampes = 0;
  // les étoiles brillent dans le noir
  if (f >= 1296 && f < 1402) S.glow = ramp(f, 1300, 1345);
  else if (f >= 1475 && f < 1748) S.glow = ramp(f, 1478, 1510);
  else if (f >= 1748 && f < 1770) S.glow = 1 - ramp(f, 1748, 1770);
  if (f >= 1150 && f < 1288) S.charge = 1;
  // éponge (explication) : apparaît, se presse, rend sa lumière
  if (f >= 1214 && f < 1288) { const pop = f < 1226 ? E.back((f - 1214) / 12) : 1, sq = Math.sin(Math.PI * ramp(f, 1244, 1272)); S.sponge = [-1.25, 0.16, -0.3, sq, pop]; }
  if (f >= 1440 && f < 1475) S.pull = E.smooth(ramp(f, 1452, 1466));
  return S;
};

// ---------- caméras ----------
const SIGNW = { pos: [1.7, 1.55, 5.0], look: [2.2, 1.35, 0.5], fov: 40, dist: 4.5 };
const SIGNC = { pos: [2.6, 1.5, 3.2], look: [2.6, 1.45, 0.5], fov: 38, dist: 2.7 };
const CAMS = [
  { f: 0, ...HOOK, punch: [30], creep: 0.001 },
  { f: 68, pos: [3.6, 2.3, 6.2], look: [-0.4, 0.6, 1.8], fov: 50, dist: 7, move: 14 },
  { f: 109, ...frameOn(NA, { headW: 0.38, yaw: 10, low: 4 }), move: 9 },
  { f: 165, pos: [0, 1.8, 5.4], look: [0, 1.9, -3.5], fov: 50, dist: 9, move: 14 },
  { f: 224, ...frameOn(CA, { headW: 0.4, yaw: -12, low: 14 }), move: 8 },
  { f: 300, ...frameOn(CA, { headW: 0.62, yaw: -5, low: 8, frameY: 0.44 }), move: 6, punch: [306] },
  { f: 358, ...frameOn(NA, { headW: 0.4, yaw: 10, low: 4 }), move: 8 },
  { f: 410, ...TORCHC, cut: true },
  { f: 489, ...frameOn(STEP_N, { headW: 0.34, yaw: 14, low: 10, sit: true }), cut: true },
  { f: 584, ...frameOn(CB, { headW: 0.38, yaw: -10, low: 6, sit: true }), move: 8 },
  { f: 691, ...frameTwo(F1, F2, { headW: 0.3, yaw: -6 }), move: 8, punch: [700] },
  { f: 748, ...SIGNW, cut: true },
  { f: 790, ...SIGNC, move: 10 },
  { f: 849, pos: [0, 1.8, 6.8], look: [0, 1.7, -0.6], fov: 52, dist: 7.4, move: 12 },
  { f: 916, ...frameOn(CG, { headW: 0.44, yaw: 8, low: 16 }), move: 8, punch: [920] },
  { f: 970, ...frameOn(NC, { headW: 0.5, yaw: -8, low: 6, frameY: 0.42 }), move: 8 },
  { f: 1022, pos: [1.4, 0.8, 3.3], look: [1.4, 0.3, 1.2], fov: 42, dist: 2.3, move: 8 },
  { f: 1091, pos: [-0.1, 0.75, 1.65], look: [-0.95, 0.15, 0.3], fov: 36, dist: 1.6, cut: true },
  { f: 1192, pos: [-0.55, 0.65, 0.95], look: [-1.25, 0.15, -0.3], fov: 36, dist: 1.5, move: 10 },
  { f: 1288, pos: [0.4, 0.7, 5.2], look: [-0.7, 0.2, 0.4], fov: 50, dist: 5.2, cut: true },
  { f: 1330, pos: [0.0, 0.35, 3.6], look: [-0.8, 0.1, -1.2], fov: 44, dist: 5, move: 14 },
  { f: 1402, pos: [1.0, 1.5, 4.2], look: [0, 1.5, -3.3], fov: 48, dist: 7.5, cut: true },
  { f: 1440, pos: [3.9, 0.6, -0.1], look: [5.7, 0.2, 1.3], fov: 36, dist: 2.3, cut: true },
  { f: 1475, pos: [0.3, 1.6, 3.4], look: [0, 1.0, -3.0], fov: 52, dist: 6.5, cut: true },
  { f: 1531, ...frameOn([0.5, STAGE_Y, -3.0], { headW: 0.34, yaw: 8, low: 8, dutch: 4 }), move: 8 },
  { f: 1593, ...frameOn(CSTUCK, { headW: 0.42, yaw: 10, low: 4, frameY: 0.4 }), cut: true },
  { f: 1646, ...frameOn(WAY[0][1], { headW: 0.34, yaw: -10, low: 6 }), cut: true },
  { f: 1701, ...TORCHC, cut: true },
  { f: 1722, ...frameTwo([-3.05, STAGE_Y, -2.8], CSTUCK, { headW: 0.3, yaw: -6, low: 4 }), move: 8 },
  { f: 1748, ...frameTwo(N_B, C_B, { headW: 0.26, yaw: 2, low: 6 }), cut: true },
  { f: 1784, ...frameOn(C_B, { headW: 0.4, yaw: -10, low: 6 }), move: 8 },
  { f: 1831, ...frameOn(C_B, { headW: 0.6, yaw: -4, low: 4, frameY: 0.44 }), move: 6, punch: [1850] },
  { f: 1872, ...frameOn(N_B, { headW: 0.4, yaw: 12, low: 8 }), move: 8 },
  { f: 1880, ...HOOK, cut: true },
];
const base = (f) => (f >= 1646 && f < 1701 ? follow(noePath, f, { headW: 0.34, yaw: -10, low: 6, lag: 6, lead: 0.5 }) : calm(CAMS, f));
const TRS = [[410, 'whip', 1], [489, 'whip', -1], [748, 'whip', 1], [1091, 'push', 1], [1288, 'push', 1], [1402, 'whip', -1], [1440, 'whip', 1], [1593, 'whip', 1], [1646, 'whip', -1], [1701, 'push', 1], [1748, 'push', 1], [1880, 'push', 1]];
export const camAt = (f) => {
  for (const [b, type, dir] of TRS) if (f >= b - 8 && f < b + 6) return transition(type, base(b - 9), base(b + 6), f, b - 8, 14, { dir });
  let c = base(f);
  if (f >= 1456 && f < 1470) c = shake(c, f, 1456, 0.05, 12);
  if (f >= 1576 && f < 1590) c = shake(c, f, 1576, 0.06, 12);
  return c;
};
export const dofAt = (f) => { const C = camAt(f); const d = C.dist ?? Math.hypot(C.pos[0] - C.look[0], C.pos[1] - C.look[1], C.pos[2] - C.look[2]); const id = shotAt(f).id; return { focus: d, cinf: id === 'chaises' || id === 'scene' || id === 'noir' || id === 'guirlande' ? 1 : 3 }; };

// ---------- effets 3D ----------
export const envAt = (f) => {
  const E_ = { motes: 0.05 };
  if (f >= 1100 && f < 1192) E_.sparks = [{ at: [-0.95, 0.25, 0.3], f0: 1100, f1: 1192, rate: 5, col: '#fff08a', speed: 0.6, size: 0.12 }];
  if (f >= 1252 && f < 1288) E_.spray = [{ at: [-1.25, 0.3, -0.3], f0: 1252, n: 36, power: 0.9, col: '#ffe27a' }];
  if (f >= 1330 && f < 1402) E_.sparks = [{ at: [-0.8, 0.2, 0.6], f0: 1330, f1: 1402, rate: 4, col: '#fff08a', speed: 0.5, size: 0.1 }];
  if (f >= 1452 && f < 1475) E_.sparks = [{ at: [5.7, 0.25, 1.3], f0: 1452, f1: 1475, rate: 26, col: '#ffe08a', speed: 2.2, size: 0.2 }];
  if (f >= 1500 && f < 1748) E_.sparks = [{ at: [-0.8, 0.2, -0.6], f0: 1500, f1: 1748, rate: 3, col: '#fff08a', speed: 0.5, size: 0.1 }];
  if (f >= 1748) E_.sparks = [{ at: [-0.45, 0.15, 2.5], f0: 1748, f1: 1899, rate: 3, col: '#ffe9a8', speed: 1.2, size: 0.14 }];
  return E_;
};

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.noe = { tunic: '#e8872a', skin: '#d89c70', hair: '#3a2216', brows: '#3a2216', mop: 'quiff', cuffs: '#fff4d0', head: 1.06, legs: 0.9 };
  O.capucine = { tunic: '#8a3fc8', dress: '#8a3fc8', skin: '#f4cfa8', hair: '#e8a83a', brows: '#b87a2a', mop: 'mop', hat: 'couronne', hatCol: '#f2c230', sash: '#f2c230', cuffs: '#fff4d0', head: 1.08, legs: 0.95 };
  O.amiA = { tunic: '#2fa0a0', skin: '#f0c8a0', hair: '#2a1a14', brows: '#2a1a14', mop: 'spiky', buttons: true };
  O.amiB = { tunic: '#e8486a', skin: '#b07a4a', hair: '#1a1210', brows: '#1a1210', mop: 'mop', scarf: '#ffd23a' };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), tilt: q(I.tilt, 0), headTilt: q(I.headTilt, 0), ...o }; };
const laugh = (f) => ({ dy: Math.abs(Math.sin(f * 0.5)) * 0.03, roll: Math.sin(f * 0.5) * 0.04, marks: false });

export const actorsAt = (f, T) => {
  const out = [];
  // ---------------- Noé ----------------
  let no = null, np = NA, nx = {}, ns = 0.86;
  if (f < 68) { np = [lerp(0.15, -0.5, ramp(f, 0, 67)), 0, lerp(2.2, 1.75, ramp(f, 0, 67))]; no = { expr: 'determined', ...posesAt([[0, 'reach', 'hip'], [20, 'hip', 'reach'], [44, 'reach', 'hip']], f), look: -0.4 }; nx = { sit: true, seat: false }; }
  else if (f < 109) { np = [-0.5, 0, 1.75]; no = { expr: 'determined', L: 'hip', R: 'reach', look: -0.3 }; nx = { sit: true, seat: false }; }
  else if (f < 224) { no = { expr: 'smile', L: 'hip', R: 'hip', look: 0.4 }; }
  else if (f < 358) { no = { expr: 'smile', L: 'hip', R: 'hip', look: 0.7 }; }
  else if (f < 410) { no = { expr: 'grin', L: 'hip', R: 'show', look: 0.3, headTilt: 3 }; }
  else if (f < 489) { np = [-2.6, STAGE_Y, -3.0]; no = f < 456 ? { expr: 'grin', L: 'hip', R: 'reach', look: -0.4 } : { expr: 'smile', L: 'hip', R: 'hip', look: 0.2 }; }
  else if (f < 584) { np = STEP_N; no = { expr: 'determined', ...posesAt([[489, 'reach', 'hip'], [520, 'hip', 'reach'], [550, 'reach', 'hip']], f), look: -0.3 }; nx = { sit: true, seat: false }; }
  else if (f < 970) { np = f < 748 ? NB_BG : [-0.9, 0, 0.6]; no = { expr: f < 691 ? 'deadpan' : 'smile', L: 'hip', R: 'hip', look: 0.6 }; if (f >= 849) np = [-2.3, 0, 0.3]; }
  else if (f < 1091) { np = NC; no = { expr: 'deadpan', L: 'hang', R: 'hang', look: -0.2, headTilt: -3 }; }
  else if (f < 1192) { np = [0.3, 0, 0.2]; no = { expr: 'smile', L: 'hip', R: 'point', look: -0.6 }; }
  else if (f < 1288) { np = [-0.1, 0, -0.45]; no = { expr: 'smile', L: 'hip', R: f < 1244 ? 'show' : 'reach', look: -0.5 }; }
  else if (f < 1402) { np = [-0.2, 0, -0.6]; no = { expr: 'smile', L: 'hip', R: 'hip', look: 0.2 }; }
  else if (f < 1475) { np = [-3.0, STAGE_Y, -2.8]; no = { expr: 'smile', L: 'hip', R: 'hip', look: 0.5 }; }
  else if (f < 1646) { no = null; }
  else if (f < 1701) { const r = run(f); np = noePath(f); no = { expr: 'determined', L: 'flail', R: 'flail', wv: f * 0.4, run: true, step: r.step, look: -0.3 }; nx = { bob: r.bob, tilt: r.tilt }; }
  else if (f < 1748) { np = noePath(f); no = { expr: 'smile', L: 'hip', R: f < 1712 ? 'reach' : 'show', look: -0.7 }; }
  else if (f < 1880) { np = N_B; no = { expr: f < 1850 ? 'smile' : 'grin', L: 'hip', R: 'hip', look: 0.6 }; }
  if (no) out.push(R_(T, 'noe', life(f, 5, no), np, { s: ns, ground: np[1], ...nx }));

  // ---------------- Capucine ----------------
  let ca = null, cp = CA, cx = {}, cs = 0.98;
  if (f >= 224 && f < 358) { ca = f < 300 ? { expr: 'smug', L: 'hip', R: 'point', look: -0.6, headTilt: 4 } : { expr: 'smug', L: 'hip', R: 'point', look: -0.6, headTilt: 6 }; if (f >= 330) ca = { expr: 'laugh', L: 'belly', R: 'point', look: -0.5 }; if (f >= 330) cx = laugh(f); }
  else if (f >= 358 && f < 410) { ca = { expr: 'smug', L: 'hip', R: 'hip', look: -0.4 }; }
  else if (f >= 584 && f < 691) { cp = [CB[0] + 0.28 * Math.sin(f * 0.22), 0, CB[2]]; ca = { expr: 'grin', L: 'flail', R: 'flail', wv: f * 0.3, look: -0.6 }; cx = { sit: true, seat: false, dy: Math.abs(Math.sin(f * 0.22)) * 0.05 }; }
  else if (f >= 691 && f < 748) { ca = { expr: 'laugh', L: 'belly', R: 'point', look: -0.5 }; cp = CB; cx = laugh(f); }
  else if (f >= 748 && f < 849) { cp = [1.25, 0, 0.95]; ca = f < 790 ? { expr: 'sly', L: 'hip', R: 'reach', look: 0.5 } : { expr: 'smug', L: 'hip', R: 'point', look: -0.3, headTilt: 4 }; }
  else if (f >= 849 && f < 970) { cp = CG; ca = f < 916 ? { expr: 'sly', L: 'up', R: 'reach', look: 0.4 } : { expr: 'proud', L: 'up', R: 'fist', look: 0.5, headTilt: 5 }; }
  else if (f >= 1402 && f < 1475) { cp = CSTAGE; ca = { expr: 'proud', L: 'up', R: 'hip', look: 0.2 }; }
  else if (f >= 1475 && f < 1531) { cp = CSTAGE; ca = f < 1500 ? { expr: 'shock', L: 'head', R: 'head', look: 0.2 } : { expr: 'nervous', L: 'reach', R: 'reach', look: 0.3 }; cx = f >= 1500 ? tremble(f, 0.01, 3) : {}; }
  else if (f >= 1531 && f < 1593) {
    const t = ramp(f, 1531, 1576); cp = [lerp(0.3, 0.9, t), STAGE_Y, lerp(-3.2, -2.55, t)];
    ca = f < 1576 ? { expr: 'nervous', L: 'reach', R: 'reach', look: 0.3 } : { expr: 'shock', L: 'up', R: 'up', look: 0.2 }; cx = f < 1576 ? tremble(f, 0.01, 3) : fallOver(f, 1576, 1, 12);
  }
  else if (f >= 1593 && f < 1701) { cp = CSTUCK; ca = { expr: 'pained', L: 'head', R: 'reach', look: 0.3 }; cx = tremble(f, 0.008, 4); }
  else if (f >= 1701 && f < 1748) { cp = CSTUCK; ca = f < 1722 ? { expr: 'nervous', L: 'head', R: 'reach', look: 0.7 } : { expr: 'shock', L: 'up', R: 'reach', look: 0.8 }; }
  else if (f >= 1748 && f < 1880) { cp = C_B; ca = f < 1784 ? { expr: 'shock', L: 'hang', R: 'hang', look: -0.6 } : f < 1831 ? { expr: 'nervous', L: 'hip', R: 'chin', look: -0.7, headTilt: 3 } : { expr: 'smile', L: 'hip', R: 'show', look: -0.7, headTilt: 5 }; }
  if (ca) out.push(R_(T, 'capucine', life(f, 11, ca), cp, { s: cs, ground: cp[1], ...cx }));

  // ---------------- les amies ----------------
  if (f >= 584 && f < 748) {
    const lf = f >= 640;
    out.push(R_(T, 'amiA', life(f, 21, { expr: lf ? 'laugh' : 'smile', L: 'belly', R: 'point', look: -0.7 }), F1, { s: 0.92, ground: 0, ...(lf ? laugh(f) : {}) }));
    out.push(R_(T, 'amiB', life(f, 23, { expr: lf ? 'laugh' : 'grin', L: 'point', R: 'belly', look: -0.7 }), F2, { s: 0.9, ground: 0, ...(lf ? laugh(f + 4) : {}) }));
  }
  return out;
};
export const fxAt = (f, T) => [];
