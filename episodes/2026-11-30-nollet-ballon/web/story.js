// « Nollet et le ballon » — 75,3 s, 30 fps, 2258 images. Cadres calés sur phrases.json / words.json (whisper).
// Lieux : cuisine d'aujourd'hui (x = 0, accroche + explication + boucle), salon doré de la cour (x = 100), cour du couvent (x = 200).
// Héros : l'abbé Nollet (soutane noire, perruque poudrée, bocal de Leyde). Moqueur : le courtisan (habit rose). Secondaires : gardes bleus, moines bruns.
import { M as E, frameOn, frameTwo, clamp, lerp, ramp, idle, blinkAt, q, calm, shake, hop, tremble, transition, crane, fgCard, crowd } from '../motion.js';
import { mood, blendMood, beatMood } from '../moods.js';
export const FPS = 30, TOTAL = 2258, DECK = 0;
const SA = 100, SC = 200;   // abscisses du salon et du couvent
export const BEATS = [['accroche', 0], ['decor', 223], ['moqueur', 370], ['montees', 544], ['explication', 1375], ['resultat', 1801]];
const LOC = [[0, 'cuisine'], [223, 'salon'], [1106, 'couvent'], [1375, 'cuisine'], [1621, 'couvent'], [1705, 'cuisine'], [1801, 'couvent'], [2174, 'cuisine']];
const locAt = (f) => LOC.reduce((a, [k, n]) => (f >= k ? n : a), 'cuisine');
export const SHOTS = [
  ['hook', 0], ['frotte', 114], ['roi', 223], ['abbe', 274], ['moqueur', 370], ['silence', 476], ['gardes', 544], ['fil', 607], ['rit', 755], ['saut', 872], ['pari', 1024],
  ['moines', 1106], ['previent', 1270], ['voit', 1375], ['attire', 1511], ['bocal', 1621], ['claque', 1705], ['bondit', 1801], ['bourse', 1914], ['tend', 1969], ['saute', 2011], ['retard', 2078], ['boucle', 2174],
].map(([id, a], i, arr) => ({ id, a, b: (arr[i + 1]?.[1] ?? TOTAL) - 1 }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

// ---------- lumière : jour chaud -> soir (les montées) -> bleu (Tu vois) -> doré (résultat) -> jour (boucle) ----------
const JOUR = mood('jour'), DORE = mood('dore');
export const lightFor = (S, f) => (f >= 2174 ? blendMood(DORE, JOUR, ramp(f, 2174, 2200)) : beatMood(BEATS, f, TOTAL, { decor: 'dore', moqueur: 'dore', montees: ['dore', 'soir'] }));

// ---------- positions ----------
const KID = [0.1, 0, -2.1];
const NOL_SALON = (f) => (f < 544 ? [SA + 1.1, 0, -1.7] : [SA - 5.0, 0, -2.8]);
const COUR_SALON = (f) => (f < 544 ? [SA - 1.2, 0, -1.5] : [SA - 3.0, 0, -1.3]);
const GN = 10, GX = (i) => SA - 4.0 + i * 0.95, GZ = -3.0;
const guardAt = (i, f) => { const k = E.smooth(ramp(f, 548 + i * 5, 600 + i * 2)); return [lerp(SA + 11 + i * 0.6, GX(i), k), Math.abs(Math.sin(f * 0.45 + i)) * 0.03 * (k > 0 && k < 1 ? 1 : 0), GZ]; };
const MN = 10, RC = [SC, 0, -3.4], RR = 2.3;
const monkAt = (i) => { const a = (i / MN) * Math.PI * 2 + 0.3; return [RC[0] + Math.cos(a) * RR, 0, RC[2] + Math.sin(a) * RR * 0.8]; };
const NOL_CLO = [SC + 3.4, 0, -1.1], COUR_CLO = [SC - 3.0, 0, -1.2];
const nolAt = (f) => { const l = locAt(f); return l === 'salon' ? NOL_SALON(f) : l === 'couvent' ? NOL_CLO : null; };
const courAt = (f) => { const l = locAt(f); return l === 'salon' ? COUR_SALON(f) : l === 'couvent' && (f < 1375 || f >= 1801) ? COUR_CLO : null; };
const JAR_Y = 0.85;
const wireGuards = () => [[SA - 5.0, 0.95, -2.8], ...Array.from({ length: GN }, (_, i) => [GX(i), 0.82, GZ + 0.05])];
const wireRing = () => { const pts = [[NOL_CLO[0] - 0.4, 0.95, NOL_CLO[2]]]; for (let i = 0; i <= MN; i++) { const p = monkAt(i % MN); pts.push([p[0], 0.82, p[2] + 0.05]); } return pts; };

// ---------- monde ----------
const BALL0 = [-0.42, 1.02, -3.15];
const ballHook = (f) => [BALL0[0] + 0.1 * Math.sin(f * 0.11), BALL0[1] + 0.07 * Math.sin(f * 0.17), BALL0[2] + 0.08 * Math.sin(f * 0.09)];
export const worldAt = (f) => {
  const l = locAt(f), S = shotAt(f), W = {};
  if (l === 'cuisine') {
    let b = null, stream = 0;
    if (f < 114) { b = ballHook(f); stream = 0.5 + 0.1 * Math.sin(f * 0.2); W.ballRoll = 0.15 * Math.sin(f * 0.1); W.ballS = 1.1; }
    else if (f < 156) { b = null; stream = 0; }
    else if (f < 223) { b = [-0.42, 1.0, -3.15]; stream = 0.35 + 0.5 * ramp(f, 156, 196); }
    else if (S.id === 'voit') { b = [-0.42, 1.2 + 0.03 * Math.sin(f * 0.3), -2.9]; }
    else if (S.id === 'attire') {
      b = [-0.42, 1.0, -3.1];
      const k = ramp(f, 1511, 1620);
      W.bits = Array.from({ length: 6 }, (_, i) => { const t = clamp(ramp(f, 1548 + i * 4, 1580 + i * 4)); return [lerp(b[0] - 0.9 - i * 0.12, b[0] - 0.05, E.smooth(t)), lerp(b[1] - 0.5, b[1] + 0.05 - i * 0.03, E.smooth(t)), b[2] + 0.1, 0.4 + f * 0.05 * (1 - t), 0, 0.3]; });
      if (f > 1580) stream = 0.9 * ramp(f, 1589, 1615);
    } else if (S.id === 'boucle') { b = ballHook(f); stream = 0.5 + 0.1 * Math.sin(f * 0.2); W.ballRoll = 0.15 * Math.sin(f * 0.1); W.ballS = 1.1; }
    if (b) { W.balloon = b; W.bend = [b[0], 0, b[2]]; }
    if (stream) W.stream = stream; else if (b && S.id !== 'voit') { W.stream = 0.5; }
    if (f >= 156 && f < 223) W.stream = 0.35 + 0.5 * ramp(f, 156, 196);
    if (S.id === 'voit') delete W.stream;
    if (S.id === 'claque') delete W.balloon;
  }
  // fil de fer : visible dès que Nollet range les gardes, s'allume quand ça saute
  if (f >= 607 && f < 1106) {
    W.wire = wireGuards();
    const t0 = 892;   // il touche le premier garde
    if (f >= t0 && f < 1024) { const k = ramp(f, t0 + 38, t0 + 52); W.wireGlow = f < 944 ? 0 : 1 * (f < 975 ? 1 : 0); if (f >= 936 && f < 950) W.pulse = wireGuards()[1 + Math.min(GN - 1, Math.floor(ramp(f, 936, 948) * GN))]; }
  }
  if (f >= 1237 && f < 1801 && locAt(f) === 'couvent') {
    W.wire = wireRing();
    if (f >= 1862 && f < 1910) { W.wireGlow = 1; const n = W.wire.length, k = ramp(f, 1862, 1874); W.pulse = W.wire[Math.min(n - 1, Math.floor(k * n))]; }
  }
  if (f >= 1801 && locAt(f) === 'couvent') {
    W.wire = wireRing();
    if (f >= 1862 && f < 1910) { W.wireGlow = 1; const n = W.wire.length, k = ramp(f, 1862, 1874); W.pulse = W.wire[Math.min(n - 1, Math.floor(k * n))]; }
    if (f >= 2011 && f < 2040) W.wireGlow = 1;
    if (f >= 2078 && f < 2174) { W.wireGlow = 1; const n = W.wire.length, k = ramp(f, 2092, 2112); W.pulse = W.wire[Math.min(n - 1, Math.floor(k * n))]; W.pulseS = 1.5; }
  }
  W.lampes = 1;
  return W;
};

// ---------- caméras ----------
const FA = (at, o = {}) => frameOn(at, { s: 0.9, ...o });
const CAMS = [
  { f: 0, pos: [-0.6, 1.2, -1.2], look: [-0.5, 1.0, -3.3], fov: 42, dist: 2.1 },                                       // accroche : le ballon remplit le cadre, le filet se courbe
  { f: 114, ...FA(KID, { headW: 0.3, yaw: 14, low: 6 }), move: 8 },                                                      // il frotte le ballon sur ses cheveux
  { f: 156, ...frameTwo(KID, [-0.2, 0, -2.6], { headW: 0.27, yaw: 14, low: 2 }), move: 12, punch: [180] },               // le filet d'eau se courbe
  { f: 223, pos: [SA + 0.5, 3.4, 8.2], look: [SA, 1.3, -3.5], fov: 50, dist: 12, cut: true },                              // la cour (large, une fois)
  { f: 250, pos: [SA + 0.3, 2.2, 5.2], look: [SA + 0.3, 1.4, -2.2], fov: 46, dist: 7.4, move: 22 },
  { f: 274, ...FA(NOL_SALON(274), { headW: 0.3, yaw: 4, low: 6 }), move: 8 },                                          // l'abbé en fait un spectacle
  { f: 322, ...frameTwo(NOL_SALON(322), COUR_SALON(322), { headW: 0.22, yaw: 0, low: 4 }), move: 10 },
  { f: 370, ...FA(COUR_SALON(370), { headW: 0.32, yaw: -4, low: 8 }), move: 8, punch: [410, 431] },                    // le courtisan ricane (gros plan, contre-plongée)
  { f: 476, ...FA(NOL_SALON(476), { headW: 0.3, yaw: 4, low: 6 }), move: 8 },                                            // Nollet ne répond pas
  { f: 544, pos: [SA - 0.5, 3.0, 8.4], look: [SA - 0.5, 1.1, -3.0], fov: 50, dist: 11.8, move: 14 },                       // les gardes entrent (large)
  { f: 607, ...frameTwo(NOL_SALON(607), [GX(0), 0, GZ], { headW: 0.2, yaw: 30, low: 4 }), move: 12, punch: [665] },     // la file, le fil, le bocal
  { f: 700, pos: [SA - 5.8, 1.5, 0.6], look: [SA + 1.8, 1.0, -3.0], fov: 46, dist: 8, move: 16 },
  { f: 755, ...FA(COUR_SALON(755), { headW: 0.3, yaw: -4, low: 6, dutch: 3 }), move: 8, punch: [800, 836], cut: false },  // il rit plus fort
  { f: 872, ...frameTwo(NOL_SALON(872), [GX(0), 0, GZ], { headW: 0.22, yaw: 20, low: 4 }), move: 10 },               // Nollet touche le premier garde
  { f: 918, pos: [SA - 7.0, 1.6, 2.0], look: [SA + 2.0, 1.0, -3.0], fov: 46, dist: 9.5, move: 14, punch: [946] },       // tous sautent
  { f: 1024, ...FA([SA - 3.0, 0, -1.3], { headW: 0.32, yaw: 4, low: 6, dutch: 4 }), move: 8, punch: [1050] },          // le pari
  { f: 1106, pos: [SC + 9, 7, 8], look: [SC, 1.0, -3.4], fov: 46, dist: 13, cut: true },                                  // le couvent : le cercle de moines
  { f: 1140, pos: [SC - 3.0, 2.0, 5.2], look: [SC, 1.0, -3.4], fov: 48, dist: 8.5, move: 40 },
  { f: 1270, ...FA(COUR_CLO, { headW: 0.3, yaw: -14, low: 10 }), move: 8, punch: [1312, 1337] },                        // il prévient toute la cour
  { f: 1375, ...FA(KID, { headW: 0.28, yaw: 12, low: 4 }), cut: true },                                                   // Tu vois, (cuisine, bleu)
  { f: 1435, pos: [0.6, 1.3, -0.4], look: [-0.3, 1.2, -3.0], fov: 40, dist: 3.0, move: 12 },                            // le ballon arrache des grains
  { f: 1511, pos: [-0.5, 1.1, -1.3], look: [-0.5, 1.0, -3.1], fov: 40, dist: 1.8, cut: true },                           // papier, cheveu, filet d'eau
  { f: 1621, ...FA([SC + 0.5, 0, -2.0], { headW: 0.3, yaw: -10, low: 10 }), cut: true },                                    // le bocal les gardait
  { f: 1675, pos: [SC - 1.4, 1.2, 0.2], look: [SC + 0.5, 1.0, -2.0], fov: 38, dist: 2.2, move: 10, punch: [1698] },
  { f: 1705, ...FA([0.0, 0, -2.2], { headW: 0.3, yaw: 12 }), cut: true },                                                  // la poignée de porte, en hiver
  { f: 1801, pos: [SC + 0.4, 3.2, 7.0], look: [SC, 1.0, -3.4], fov: 46, dist: 11, cut: true, punch: [1872] },           // les moines bondissent ensemble
  { f: 1914, ...FA(COUR_CLO, { headW: 0.32, yaw: -12, low: 10 }), move: 8 },                                               // le courtisan perd sa bourse
  { f: 1969, ...frameTwo(COUR_CLO, NOL_CLO, { headW: 0.2, yaw: 4, low: 8 }), move: 10, punch: [1985] },               // Nollet lui tend le fil
  { f: 2011, ...FA(COUR_CLO, { headW: 0.2, yaw: 0, low: 0 }), move: 8 },                                                  // il saute plus haut que les gardes
  { f: 2078, pos: [SC + 7, 4.2, 6.8], look: [SC, 0.9, -3.2], fov: 48, dist: 11, move: 16 },                                // d'un moine à l'autre : aucun retard
  { f: 2174, pos: [-0.6, 1.2, -1.2], look: [-0.5, 1.0, -3.3], fov: 42, dist: 2.1, cut: true },                          // la boucle : le ballon et le filet d'eau
];
const TR = [{ a: 223, type: 'whip', dir: 1 }, { a: 1106, type: 'whip', dir: -1 }, { a: 1375, type: 'push' }, { a: 1621, type: 'whip', dir: 1 }, { a: 1705, type: 'whip', dir: -1 }, { a: 1801, type: 'whip', dir: 1 }, { a: 2174, type: 'whip', dir: -1 }];
export const camAt = (f) => {
  const T = TR.find((t) => f >= t.a - 6 && f < t.a + 6);
  let c = T ? transition(T.type, calm(CAMS, T.a - 6), calm(CAMS, T.a + 6), f, T.a - 6, 12, { dir: T.dir || 1 }) : calm(CAMS, f);
  c = shake(shake(shake(c, f, 946, 0.07, 12), f, 1872, 0.06, 12), f, 2020, 0.05, 10);
  const fl = Math.max(f >= 944 && f < 951 ? 1 - ramp(f, 944, 951) : 0, f >= 1869 && f < 1876 ? 1 - ramp(f, 1869, 1876) : 0, f >= 2020 && f < 2026 ? 0.8 * (1 - ramp(f, 2020, 2026)) : 0);
  return fl > 0 ? { ...c, flash: fl } : c;
};
const FGF = { fil: 'bocal' };
export const dofAt = (f) => { const C = camAt(f), d = C.dist ?? 5, id = shotAt(f).id; return { focus: d, cinf: id === 'hook' || id === 'boucle' ? 1 : (d < 4 ? 4 : d < 8 ? 2 : 0), ...(FGF[id] ? { near: 3 } : {}) }; };

// ---------- effets 3D ----------
export const envAt = (f) => {
  const S = shotAt(f), l = locAt(f), o = { motes: l === 'couvent' ? 0.2 : 0.3 };
  if (l === 'cuisine' && (f < 223 || S.id === 'voit' || S.id === 'attire' || S.id === 'boucle')) {
    const b = f < 114 || S.id === 'boucle' ? ballHook(f) : [-0.42, 1.1, -3.1];
    if (f < 114 || S.id === 'voit' || S.id === 'boucle' || (f >= 114 && f < 156)) o.sparks = [{ at: f >= 114 && f < 156 ? [KID[0] - 0.1, 1.55, KID[2]] : b, f0: S.a, rate: 10, speed: 1.2 }];
  }
  if (S.id === 'saut') o.sparks = [{ at: [SA - 5.0, 1.0, -2.8], f0: 936, rate: 50, speed: 3 }];
  if (S.id === 'bondit') o.sparks = [{ at: [SC + 3.0, 1.0, -1.1], f0: 1862, rate: 50, speed: 3 }];
  if (S.id === 'bocal') o.sparks = [{ at: [SC + 0.1, 1.15, -2.0], f0: 1621, rate: 8, speed: 1.5 }, { at: [SC + 0.7, 0.9, -2.0], f0: 1698, rate: 60, speed: 3 }];
  if (S.id === 'claque') o.sparks = [{ at: [-0.4, 1.0, -2.9], f0: 1750, rate: 80, speed: 3 }];
  if (S.id === 'saute') o.sparks = [{ at: [SC - 2.0, 1.0, -1.2], f0: 2019, rate: 60, speed: 3 }];
  if (l === 'salon') o.beams = [{ at: [SA - 8, 4.6, -4], yaw: 0.9, pitch: 0.4, len: 12, r: 1.6, col: '#ffe0a0', a: 0.1 }];
  return o;
};

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.nollet = { tunic: '#2a2230', skin: '#e9b890', hat: 'perruque', hatCol: '#ece8e4', brows: '#8a8680', cuffs: '#ffffff', lapels: true, sash: '#7a3aa8', stout: true, buttons: true, head: 1.05 };
  O.cour = { tunic: '#e0508a', skin: '#f4d2b4', hat: 'perruque', hatCol: '#f4f0ea', brows: '#6a5a50', moustache: '#6a5a50', thin: true, legs: 1.15, lapels: true, buttons: true, cuffs: '#ffffff', plume: '#ffffff', pattern: 'stripes', patternCol: '#f4a8c8', medals: 2, head: 1.05 };
  O.kid = { tunic: '#14a88a', skin: '#e8b48a', hair: '#d8861a', brows: '#8a4a1a', buttons: true };
  const G = ['#f2c8a0', '#d9a074', '#a9724a', '#f0d0b0'];
  for (let i = 0; i < 4; i++) O['gar' + i] = { tunic: '#2b5fb8', skin: G[i], hat: 'bicorne', hatCol: '#1d1a24', epaulettes: true, buttons: true, belt: true, cuffs: '#f4f1ea', moustache: i % 2 ? '#3a2a1a' : null, brows: '#3a2a1a' };
  const M_ = ['#f0c8a0', '#c58e66', '#e8b48a', '#8a5a38'];
  for (let i = 0; i < 4; i++) O['moi' + i] = { tunic: ['#7a4f2e', '#6a4428', '#8a5a34', '#74492a'][i], skin: M_[i], hat: 'capuche', hatCol: ['#7a4f2e', '#6a4428', '#8a5a34', '#74492a'][i], belt: true, stout: i % 2 === 0, brows: '#3a2a1a', beard: i === 1 ? '#6a5a50' : undefined };
  O.cA = { tunic: '#7a3aa8', skin: '#f4d2b4', hat: 'perruque', hatCol: '#f0ece6', lapels: true, buttons: true, thin: true };
  O.cB = { tunic: '#14a88a', dress: '#14a88a', skin: '#f0d0b0', hat: 'perruque', hatCol: '#e6e0e8', brows: '#7a6a60' };
  O.cC = { tunic: '#e8a020', skin: '#d9a074', hat: 'perruque', hatCol: '#f0ece6', stout: true, buttons: true, cuffs: '#ffffff' };
  O.cD = { tunic: '#d6322e', dress: '#d6322e', skin: '#f4d2b4', hat: 'perruque', hatCol: '#f4f0ea', brows: '#7a6a60' };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), tilt: q(I.tilt, 0), headTilt: q(I.headTilt, 0), ...o }; };
const at_ = (tl, f, d = 'neutral') => tl.reduce((a, [k, e]) => (f >= k ? e : a), d);
const EXC = [[0, 'smug'], [370, 'smug'], [421, 'laugh'], [476, 'smug'], [755, 'smug'], [790, 'laugh'], [872, 'smug'], [938, 'shock'], [1000, 'dazed'], [1024, 'sly'], [1106, 'smug'], [1270, 'smug'], [1312, 'laugh'], [1801, 'smug'], [1868, 'shock'], [1914, 'dazed'], [1969, 'nervous'], [2011, 'nervous'], [2022, 'shock'], [2040, 'dazed']];
const EXN = [[0, 'determined'], [274, 'proud'], [476, 'stubborn'], [607, 'determined'], [872, 'determined'], [940, 'grin'], [1106, 'determined'], [1801, 'determined'], [1868, 'grin'], [1969, 'sly'], [2078, 'proud']];
const EXK = [[0, 'shock'], [114, 'grin'], [156, 'shock'], [223, 'smile'], [1375, 'grin'], [1511, 'shock'], [1705, 'nervous'], [1750, 'shock'], [2174, 'shock']];
export const actorsAt = (f, T) => {
  const S = shotAt(f), l = locAt(f), out = [], step = q((f * 0.08) % 1, 2);
  const push = (who, seed, o, pos, ex = {}) => out.push(R_(T, who, life(f, seed, o), pos, ex));
  const camF = camAt(f);
  if (l === 'cuisine') {
    if ((f >= 114 && f < 223) || S.id === 'voit' || S.id === 'attire' || S.id === 'claque') {
      let o = { expr: at_(EXK, f), L: 'hip', R: 'hip', look: -0.6 };
      if (f < 156) o = { ...o, L: 'hip', R: 'lift', holdR: 'ballon', wv: q(f * 0.9, 1), look: 0 };
      else if (f < 223) o = { ...o, R: 'reach', L: 'hip', look: -0.7 };
      else if (S.id === 'voit') o = { ...o, R: 'reach', L: f >= 1470 ? 'head' : 'hip', look: -0.6, expr: f >= 1470 ? 'pained' : 'grin' };
      else if (S.id === 'attire') o = { ...o, R: 'reach', L: 'hip', look: -0.7 };
      else if (S.id === 'claque') o = { ...o, R: f < 1750 ? 'reach' : 'head', L: f < 1750 ? 'hip' : 'head', look: -0.8, wv: q(f * 0.5, 1) };
      push('kid', 9, o, S.id === 'claque' ? [0.0, 0, -2.2] : KID, { s: 0.95, ...(f >= 1750 && S.id === 'claque' ? tremble(f, 0.012, 3) : {}) });
    }
    return out;
  }
  const nol = nolAt(f), cour = courAt(f);
  if (nol) {
    const jar = f >= 274 && !(S.id === 'bondit' && f >= 1801 && false);
    let o = { expr: at_(EXN, f), L: 'hip', R: 'hip', look: -0.7, headTilt: 3 };
    if (l === 'salon') {
      if (f >= 274 && f < 544) o = { ...o, L: 'show', holdL: 'bocal', R: 'hip', look: f < 370 ? 0.1 : -0.8 };
      else o = { ...o, L: 'show', holdL: 'bocal', R: f >= 872 && f < 945 ? 'reach' : 'hip', look: 0.7 };
    } else {
      o = { ...o, L: 'show', holdL: 'bocal', R: f >= 1969 && f < 2060 ? 'show' : 'hip', look: -0.6 };
      if (S.id === 'bocal') o = { ...o, look: 0.2, expr: 'determined' };
      if (f >= 1934 && f < 2060) o = { ...o, R: 'show', holdR: 'wallet' };
    }
    if (S.id === 'bocal') push('nollet', 5, o, [SC + 0.5, 0, -2.0], { s: 0.95 });
    else push('nollet', 5, o, nol, { s: 0.95 });
  }
  if (cour) {
    let ex = at_(EXC, f), o = { expr: ex, L: 'hip', R: 'hip', look: 0.7 };
    if (ex === 'laugh') o = { ...o, L: 'belly', R: 'point' };
    if (ex === 'shock' || ex === 'dazed') o = { ...o, L: 'head', R: 'head', wv: q(f * 0.4, 1) };
    if (f >= 1024 && f < 1060) o = { ...o, R: 'show', holdR: 'wallet' };
    if (f >= 1270 && f < 1375) o = { ...o, R: 'point', L: 'up' };
    if (f >= 1969 && f < 2078) o = { ...o, R: 'reach', L: 'hip', look: 0.7, expr: at_(EXC, f) };
    const ex2 = {};
    if (f >= 2019) Object.assign(ex2, hop(f, 2019, 1.3, 16));
    if (f >= 1914 && f < 1969) Object.assign(ex2, tremble(f, 0.008, 4));
    if (f >= 1914 && f < 1969) o = { ...o, L: 'head', R: 'head', wv: q(f * 0.4, 1), expr: 'dazed', holdR: undefined };
    if (o.holdR === undefined) delete o.holdR;
    push('cour', 14, o, cour, { s: 1.0, ...ex2 });
  }
  if (l === 'salon') {
    // la cour (en fond) : des perruques poudrées, toujours derrière la file
    out.push(...crowd(T, f, { center: [SA, 0, -5.0], n: 9, w: 13, d: 1.2, outfits: ['cA', 'cB', 'cC', 'cD'], exprs: f < 544 ? ['smile', 'grin', 'smug'] : f < 940 ? ['squint', 'smile', 'nervous'] : ['shock', 'laugh', 'grin'], seed: 3, s: 0.92, cheer: f >= 940 && f < 1000 ? 0.5 : 0 }));
    if (f >= 544) for (let i = 0; i < GN; i++) {
      const jump = hop(f, 944, 0.55, 14), touched = f >= 940;
      push('gar' + (i % 4), 30 + i, { expr: touched && f < 1006 ? 'shock' : f < 872 ? (i % 2 ? 'deadpan' : 'nervous') : 'deadpan', L: i % 2 ? 'hang' : 'hip', R: i % 2 ? 'hip' : 'hang', look: 0.3, step: f < 600 ? step : 0, run: false },
        guardAt(i, f), { s: 0.95, ...(f >= 944 ? jump : {}), marks: false });
    }
  } else {
    // cour du couvent : le cercle de moines et la cour qui regarde
    out.push(...crowd(T, f, { center: [SC, 0, -6.8], n: 8, w: 14, d: 0.8, outfits: ['cA', 'cB', 'cC', 'cD'], exprs: f < 1801 ? ['squint', 'smile', 'nervous'] : ['shock', 'laugh', 'grin'], seed: 8, s: 0.92, cheer: f >= 1880 && f < 1930 ? 0.5 : 0 }));
    if (f >= 1106 && S.id !== 'bocal') for (let i = 0; i < MN; i++) {
      const jump = f >= 1870 && f < 2078 ? hop(f, 1870, 0.55, 14) : {};
      push('moi' + (i % 4), 50 + i, { expr: f >= 1868 && f < 1960 ? 'shock' : f < 1801 ? (i % 2 ? 'squint' : 'nervous') : 'neutral', L: 'hip', R: 'hang', look: 0.2 }, monkAt(i), { s: 0.95, ...jump, marks: false });
    }
  }
  if (FGF[S.id]) out.push(fgCard(camF, T.fgProp(FGF[S.id], { seed: 2 }), { key: 'fg' + S.id, side: 1, dist: 1.15, drop: 0.6, s: 0.5 }));
  return out;
};
export const fxAt = () => [];
