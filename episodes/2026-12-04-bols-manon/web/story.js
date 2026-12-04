// « Les bols de Manon » (fiction du quotidien) — 64,1 s, 30 fps, 1922 images. Cadres calés sur phrases.json (whisper).
// Monde : web/world.js. ABRI x = 0 (bols, tomates, banc + couverture, explication), JARDIN x = 100 (Lucien, voisins, porte de l'abri, givre).
// Héroïne : Manon (ciré rouge, bonnet jaune). Moqueur : Lucien (salopette bleue, chapeau de paille). Plant : la vieille couverture rayée (phrase 5 -> phrase 18).
import { M as E, frameOn, frameTwo, clamp, lerp, ramp, idle, blinkAt, q, calm, crane, transition, shake, hop, tremble, crowd, posesAt } from '../motion.js';
import { mood, blendMood } from '../moods.js';
export const FPS = 30, TOTAL = 1922, DECK = 0;
export const LOOP_NOTE = 'la fin revient aux bols d\'eau (même cadre que l\'image 0)';
export const SHOTS = [
  { id: 'accroche', a: 0, b: 122 }, { id: 'decor', a: 123, b: 242 }, { id: 'moqueur', a: 243, b: 405 }, { id: 'couverture', a: 406, b: 476 },
  { id: 'froid', a: 477, b: 546 }, { id: 'monte1', a: 547, b: 718 }, { id: 'monte2', a: 719, b: 885 }, { id: 'monte3', a: 886, b: 1041 },
  { id: 'porte', a: 1042, b: 1145 }, { id: 'explication', a: 1146, b: 1352 }, { id: 'matin', a: 1353, b: 1502 }, { id: 'tomates', a: 1503, b: 1618 },
  { id: 'lucien', a: 1619, b: 1711 }, { id: 'retour', a: 1712, b: 1829 }, { id: 'fin', a: 1830, b: 1921 },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

// ---------- lumière ----------
const DORE = mood('dore'), JOUR = mood('jour'), SOIR = mood('soir'), FROID = mood('froid'), NUIT = mood('nuit'), EXPL = mood('explication'), MATIN = mood('matin');
export const lightFor = (S, f) => {
  if (f < 123) return blendMood(DORE, JOUR, ramp(f, 100, 123));
  if (f < 406) return blendMood(JOUR, SOIR, ramp(f, 330, 406));
  if (f < 477) return SOIR;
  if (f < 547) return blendMood(SOIR, FROID, ramp(f, 477, 495));
  if (f < 719) return blendMood(FROID, SOIR, ramp(f, 547, 600));
  if (f < 1146) return blendMood(SOIR, NUIT, ramp(f, 719, 760));
  if (f < 1353) return blendMood(blendMood(NUIT, EXPL, ramp(f, 1146, 1160)), NUIT, ramp(f, 1236, 1262));
  if (f < 1503) return blendMood(NUIT, MATIN, ramp(f, 1353, 1375));
  if (f < 1830) return blendMood(MATIN, DORE, ramp(f, 1503, 1530));
  return DORE;
};

// ---------- positions ----------
const M0 = [1.1, 0, 0.3], MB = [104.2, 0, 0.7], L0 = [100.6, 0, 0.7], MP = [105.3, 0, -0.7], LD = [104.6, 0, -0.5], L1 = [99.6, 0, 0.5];
const BENCH = [-3.4, 0.62, 0.7], PL2 = [98.5, 0.62, -2.6], PL_GONE = [0, 1, 3, 4], WALK = (f) => lerp(99.4, MB[0], ramp(f, 547, 598));
const bagAt = (f) => clamp(2.4 + f * 0.092, 0, 12);
const SEAU_DOOR = [106.3, 0, -1.1];
const hands = (x, z) => [x + 0.62, 0.55, z + 0.25];

export const worldAt = (f) => {
  const S = {};
  // bols : le 1er remplissage ; la fin
  if (f < 123) S.bols = clamp(2.4 + f * 0.09, 2, 12);
  else if (f < 243) S.bols = 12;
  else if (f >= 1146 && f < 1503) S.bols = 12;
  else if (f >= 1503 && f < 1830) S.bols = 12;
  else if (f >= 1830) S.bols = f < 1849 ? 6 : clamp(6 + (f - 1849) * 0.1, 6, 12);
  else S.bols = 12;
  // chaleur
  if (f >= 1146 && f < 1353) { S.heat = f < 1236 ? E.smooth(ramp(f, 1150, 1215)) : 1 - 0.8 * E.smooth(ramp(f, 1240, 1300)); S.halo = f < 1236 ? 0.3 * ramp(f, 1180, 1215) : E.smooth(ramp(f, 1236, 1290)) * (1 - 0.3 * ramp(f, 1330, 1352)); }
  if (f >= 1289 && f < 1336) S.bouil = [0.4, 0, 0.1];
  // couverture : sur le banc (phrase 5) puis autour du dernier plant (phrase 18)
  if (f < 1740) S.cov = { pos: BENCH, wrap: 0, fold: ramp(f, 406, 450) < 1 && f >= 406 ? ramp(f, 406, 450) : 0, yaw: 0.1 };
  else {
    const k = E.smooth(ramp(f, 1740, 1780));
    const wrapK = ramp(f, 1790, 1810);
    S.cov = { pos: [lerp(96.6, PL2[0], k), lerp(0.95, PL2[1] + (wrapK > 0.5 ? -0.12 : 0), k), lerp(-1.0, PL2[2] + 0.05, k)], wrap: wrapK, fold: 0, yaw: 0 };
  }
  // seau
  if (f >= 547 && f < 596) S.seau = [...hands(WALK(f), 0.8).map((v, i) => (i === 1 ? 0.3 : v))];
  else if (f >= 596 && f < 1146) { const k = E.smooth(ramp(f, 596, 618)); const h0 = hands(MB[0], 0.8); S.seau = [lerp(h0[0], SEAU_DOOR[0], k), lerp(0.3, 0, k), lerp(h0[2], SEAU_DOOR[2], k)]; }
  // jardin
  const night = f >= 719 && f < 1146;
  S.frost = f < 477 ? 0 : f < 719 ? 0.25 : night ? 0.45 : f < 1353 ? 0.5 : f < 1503 ? E.smooth(ramp(f, 1353, 1385)) * 0.7 + 0.3 : 0.9;
  S.door = f < 1088 ? 1 : 1 - E.smooth(ramp(f, 1100, 1136));
  if (f >= 1503 && f < 1830) S.door = f >= 1619 && f < 1712 ? 1 : 1;
  S.hat = f >= 936;
  S.plants = f < 1353 ? 0 : f < 1431 ? 1 : 2;
  if (f >= 1712 && f < 1830) S.gone = PL_GONE;
  if (f >= 1503 && f < 1712) S.gone = [];
  return S;
};

// ---------- caméras ----------
const BCAM = (bp) => ({ pos: [bp[0] + 0.35, bp[1] + 0.85, bp[2] + 2.9], look: [bp[0], bp[1] + 0.05, bp[2]], fov: 38, dist: 3.0 });
const BOW0 = { pos: [1.5, 1.2, 4.3], look: [0.9, 0.75, -0.8], fov: 42, dist: 5.2 };
const POTS_WIDE = { pos: [0, 1.5, 5.4], look: [0, 1.0, -2.2], fov: 44, dist: 7 };
const CAMS = [
  { f: 0, ...BOW0, punch: [34] },
  { f: 64, ...frameOn(M0, { headW: 0.34, yaw: -10, low: 6 }), move: 12 },
  { f: 123, pos: [0.2, 1.7, 6.6], look: [0, 1.2, -2.0], fov: 46, dist: 7, move: 14 },
  { f: 183, ...frameOn([-0.3, 0, 0.5], { headW: 0.36, yaw: 8, low: 8 }), move: 10 },
  // 243 : le jardin, Lucien
  { f: 243, ...frameTwo(L0, MB, { headW: 0.2, yaw: -8, low: 4 }), cut: true },
  { f: 319, ...frameOn(L0, { headW: 0.5, yaw: -10, low: 14, frameY: 0.44 }), move: 6, punch: [334] },
  { f: 352, ...frameOn(MB, { headW: 0.42, yaw: 12, low: 4, frameY: 0.44 }), move: 8 },
  { f: 385, ...frameTwo(L0, MB, { headW: 0.22, yaw: -6, low: 6 }), move: 8 },
  // 406 : la couverture (plant)
  { f: 406, ...BCAM(BENCH), cut: true },
  { f: 462, ...frameOn([-3.0, 0, 0.0], { headW: 0.34, yaw: 10, low: 6 }), move: 10 },
  // 477 : il fait plus froid
  { f: 477, ...frameOn([102.5, 0, 0.7], { headW: 0.42, yaw: -8, low: 4, frameY: 0.44 }), cut: true },
  { f: 547, ...frameOn([100.4, 0, 0.8], { headW: 0.3, yaw: -14, low: 6 }), move: 12, },
  { f: 574, ...frameOn([103.4, 0, 0.8], { headW: 0.3, yaw: -10, low: 6 }), move: 12 },
  { f: 596, ...frameTwo(MB, [101.4, 0, 0.8], { headW: 0.22, yaw: -6, low: 4 }), move: 8 },
  { f: 636, ...frameOn([101.4, 0, 0.8], { headW: 0.5, yaw: -8, low: 12, frameY: 0.44 }), move: 6, punch: [640] },
  { f: 662, ...frameTwo(MB, [101.4, 0, 0.8], { headW: 0.24, yaw: -4, low: 6, dutch: 3 }), move: 8 },
  // 719 : le soir du gel
  { f: 719, pos: [102, 2.4, 9.2], look: [103, 1.4, -2], fov: 46, dist: 11, move: 14 },
  { f: 758, ...frameOn([101.4, 0, 0.8], { headW: 0.36, yaw: 12, low: 12 }), move: 10 },
  { f: 832, ...frameOn([101.4, 0, 0.8], { headW: 0.3, yaw: -14, low: 8 }), move: 8, punch: [850] },
  { f: 886, ...frameOn([101.4, 0, 0.8], { headW: 0.4, yaw: 6, low: 10 }), move: 10 },
  { f: 926, ...frameOn([101.0, 0, 0.8], { headW: 0.3, yaw: 14, low: 8 }), move: 8 },
  { f: 945, ...frameTwo([101.0, 0, 0.8], MB, { headW: 0.2, yaw: -6, low: 8, dutch: 4 }), move: 10 },
  { f: 960, ...frameOn([101.0, 0, 0.8], { headW: 0.6, yaw: -6, low: 10, frameY: 0.44 }), move: 6, punch: [966] },
  { f: 1000, ...frameTwo([101.0, 0, 0.8], MB, { headW: 0.22, yaw: -8, low: 6, dutch: 3 }), move: 10 },
  // 1042 : Manon ne dit rien, ferme la porte
  { f: 1042, ...frameOn(MP, { headW: 0.42, yaw: 8, low: 6, frameY: 0.44 }), move: 8 },
  { f: 1088, ...frameOn([105.6, 0, -0.5], { headW: 0.26, yaw: -26, low: 4 }), move: 10 },
  // 1146 : Tu vois, (l'abri)
  { f: 1146, pos: [0.95, 0.85, 1.7], look: [0.6, 0.35, -0.9], fov: 38, dist: 2.8, cut: true },
  { f: 1236, ...POTS_WIDE, move: 14 },
  { f: 1289, pos: [1.0, 1.2, 2.7], look: [0.5, 0.5, 0.0], fov: 40, dist: 2.9, move: 10 },
  { f: 1329, ...POTS_WIDE, move: 12 },
  // 1353 : le matin (grue 1353-1431)
  { f: 1431, ...frameOn(L1, { headW: 0.4, yaw: 6, low: 6 }), cut: true },
  { f: 1466, pos: [96.2, 1.1, 1.2], look: [96.2, 0.75, -2.6], fov: 40, dist: 3.7, move: 10 },
  // 1503 : les tomates
  { f: 1503, ...POTS_WIDE, cut: true },
  { f: 1531, pos: [0.0, 1.2, 1.1], look: [0.0, 1.0, -2.3], fov: 38, dist: 3.4, move: 12 },
  { f: 1582, ...frameOn([0.9, 0, 0.6], { headW: 0.34, yaw: -8, low: 6 }), move: 10 },
  // 1619 : Lucien devant la porte
  { f: 1619, ...frameOn(LD, { headW: 0.4, yaw: 14, low: 6 }), cut: true },
  { f: 1670, ...frameOn(LD, { headW: 0.6, yaw: 8, low: 4, frameY: 0.44 }), move: 6 },
  // 1712 : la dernière plante, la couverture revient
  { f: 1712, ...frameOn([99.4, 0, 0.5], { headW: 0.3, yaw: -12, low: 6 }), cut: true },
  { f: 1740, ...BCAM(PL2), move: 12 },
  // 1830 : les bols, Lucien
  { f: 1830, ...frameTwo(M0, [0.2, 0, 0.5], { headW: 0.24, yaw: -8, low: 6 }), cut: true },
  { f: 1898, ...BOW0, move: 14 },
];
const CRANE1 = (f) => crane([102, 0, -1.5], f, 1353, 78, { from: { r: 22, h: 12, yaw: -20, lookUp: 0.5 }, to: { r: 11, h: 3.4, yaw: -6, lookUp: 1.2 }, fov: 44 });
const base = (f) => (f >= 1353 && f < 1431 ? CRANE1(f) : calm(CAMS, f));
const TRS = [[243, 'whip', 1], [406, 'whip', -1], [477, 'push', 1], [1146, 'drop', 1], [1353, 'rise', 1], [1503, 'whip', 1], [1619, 'push', 1], [1712, 'whip', -1], [1830, 'whip', -1]];
export const camAt = (f) => {
  for (const [b, type, dir] of TRS) if (f >= b - 8 && f < b + 6) return transition(type, base(b - 9), base(b + 6), f, b - 8, 14, { dir });
  const c = base(f);
  return f >= 1128 && f < 1140 ? shake(c, f, 1128, 0.04, 10) : c;
};
export const dofAt = (f) => { const C = camAt(f); const d = C.dist ?? Math.hypot(C.pos[0] - C.look[0], C.pos[1] - C.look[1], C.pos[2] - C.look[2]); return { focus: d, cinf: 3 }; };

// ---------- effets 3D ----------
export const envAt = (f) => {
  if (f >= 1353 && f < 1503) return { motes: 0.3, wind: [0.1, 0] };
  if (f >= 477 && f < 547) return { motes: 0.1, snow: 0.08 };
  if (f >= 719 && f < 1146) return { motes: 0.08 };
  return { motes: 0.18 };
};

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.manon = { tunic: '#e0343a', skin: '#f0c8a0', hat: 'bonnet', hatCol: '#f2c230', hair: '#5a3220', brows: '#5a3220', mop: 'mop', buttons: true, cuffs: '#fff4d0', head: 1.1, legs: 0.85 };
  O.lucien = { tunic: '#3f6fb8', skin: '#e0a878', hat: 'paille', hatCol: '#e0b85a', hair: '#a8a8a8', brows: '#9a9a9a', moustache: '#a8a8a8', stout: true, buttons: true, belt: true, cuffs: '#f2c230', head: 1.05 };
  O.lucienN = { ...O.lucien, hat: undefined, hatCol: undefined, mop: 'quiff' };
  O.vA = { tunic: '#7a5aa0', skin: '#f0c8a0', hair: '#8a4a2a', brows: '#8a4a2a', mop: 'mop' };
  O.vB = { tunic: '#e8872a', skin: '#c88a5a', hair: '#2a1a14', brows: '#2a1a14', mop: 'spiky', stout: true };
  O.vC = { tunic: '#2fa89a', skin: '#e8b890', hair: '#4a2a18', brows: '#4a2a18', mop: 'quiff' };
  O.vD = { tunic: '#d86a9a', skin: '#a8764a', hair: '#1a1210', brows: '#1a1210', mop: 'mop' };
  O.vE = { tunic: '#8aa83a', skin: '#f0c8a0', hair: '#c8883a', brows: '#c8883a', mop: 'spiky', hat: 'paille', hatCol: '#d8c070' };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), tilt: q(I.tilt, 0), headTilt: q(I.headTilt, 0), ...o }; };
const step = (f, k = 0.08) => q((f * k) % 1, 2);
const laugh = (f) => ({ dy: Math.abs(Math.sin(f * 0.5)) * 0.03, roll: Math.sin(f * 0.5) * 0.04, marks: false });

export const actorsAt = (f, T) => {
  const out = [];
  // ---------------- Manon ----------------
  let man = null, mo = {}, mex = {};
  if (f < 123) { man = M0; mo = { expr: 'determined', ...posesAt([[0, 'reach', 'lift'], [14, 'lift', 'reach'], [32, 'reach', 'lift'], [50, 'lift', 'reach'], [68, 'reach', 'lift'], [86, 'lift', 'reach'], [104, 'reach', 'lift']], f), look: -0.8 }; mex = { dy: Math.abs(Math.sin(f * 0.17)) * 0.03, roll: 0.05 }; }
  else if (f < 183) { man = [-0.3, 0, 0.5]; mo = { expr: 'proud', L: 'point', R: 'hip', look: -0.4, headTilt: 3 }; }
  else if (f < 243) { man = [-0.3, 0, 0.5]; mo = { expr: 'smile', ...posesAt([[183, 'point', 'hip'], [200, 'up', 'hip'], [222, 'proud' === 'x' ? 'hip' : 'hip', 'up']], f), look: 0.1 }; }
  else if (f < 352) { man = MB; mo = { expr: 'determined', L: 'hang', R: 'show', holdR: 'mug', look: -0.6 }; }
  else if (f < 406) { man = MB; mo = { expr: 'deadpan', L: 'hang', R: 'show', holdR: 'mug', look: 0.1 }; }
  else if (f < 477) { man = [-3.0, 0, 0.0]; mo = { expr: 'determined', L: 'carry', R: 'carry', look: 0.6, headTilt: -3 }; mex = f < 440 ? { dy: Math.abs(Math.sin(f * 0.3)) * 0.02 } : {}; }
  else if (f < 547) { man = [102.5, 0, 0.7]; mo = { expr: 'nervous', L: 'cross', R: 'cross', look: 0.2 }; const t = tremble(f, 0.01, 4); mex = { dx: t.dx, roll: t.roll }; }
  else if (f < 596) { man = [WALK(f), 0, 0.8]; mo = { expr: 'determined', L: 'carry', R: 'carry', look: 0.5, step: step(f, 0.08) }; mex = { roll: 0.04 }; }
  else if (f < 1042) { man = MB; mo = f < 636 ? { expr: 'deadpan', L: 'hang', R: 'hang', look: -0.5 } : { expr: 'deadpan', L: 'cross', R: 'cross', look: -0.4 }; }
  else if (f < 1088) { man = MP; mo = { expr: 'stubborn', L: 'cross', R: 'cross', look: -0.3 }; }
  else if (f < 1146) { man = MP; mo = { expr: 'determined', L: 'reach', R: 'push', look: 0.5 }; }
  else if (f >= 1582 && f < 1619) { man = [0.9, 0, 0.6]; mo = { expr: 'proud', L: 'hip', R: 'hip', look: -0.2, headTilt: 4 }; }
  else if (f >= 1712 && f < 1830) {
    const x = f < 1760 ? lerp(94.6, 97.4, E.smooth(ramp(f, 1712, 1760))) : 97.4;
    man = [x, 0, -1.55];
    mo = f < 1760 ? { expr: 'determined', L: 'carry', R: 'carry', look: 0.6, step: step(f, 0.08) } : f < 1810 ? { expr: 'determined', L: 'reach', R: 'reach', look: 0.8 } : { expr: 'proud', L: 'hip', R: 'hip', look: 0.6 };
  }
  else if (f >= 1830) { man = [-0.5, 0, 0.55]; mo = { expr: 'smile', L: 'hip', R: 'hip', look: 0.7, headTilt: 3 }; }
  if (man) out.push(R_(T, 'manon', life(f, 7, mo), man, { s: 0.85, ground: 0, ...mex }));

  // ---------------- Lucien ----------------
  let lu = null, lo = {}, lex = {}, who = 'lucien';
  if (f >= 243 && f < 352) { lu = L0; const g = f >= 319; lo = f < 319 ? { expr: 'smug', L: 'hip', R: 'show', holdR: 'tool', look: 0.7, headTilt: 5 } : { expr: f < 336 ? 'sly' : 'laugh', L: 'belly', R: 'show', holdR: 'tool', look: 0.8 }; lex = g && f >= 336 ? laugh(f) : { roll: -0.03 }; }
  else if (f >= 352 && f < 406) { lu = L0; lo = { expr: 'smug', L: 'cross', R: 'cross', look: 0.7, headTilt: 5 }; }
  else if (f >= 596 && f < 662) { lu = [101.4, 0, 0.8]; lo = { expr: 'laugh', L: 'belly', R: 'point', look: 0.8 }; lex = laugh(f); }
  else if (f >= 662 && f < 719) { lu = [101.4, 0, 0.8]; lo = { expr: 'laugh', L: 'flail', R: 'flail', look: 0.8, wv: f * 0.45 }; lex = laugh(f); }
  else if (f >= 719 && f < 758) { lu = [101.4, 0, 0.8]; lo = { expr: 'smug', L: 'hip', R: 'hip', look: 0.5 }; }
  else if (f >= 758 && f < 886) { lu = [101.4, 0, 0.8]; lo = f < 832 ? { expr: 'grin', L: 'up', R: 'point', look: -0.2 } : { expr: 'laugh', L: 'belly', R: 'point', look: 0.8 }; lex = f >= 832 ? laugh(f) : {}; }
  else if (f >= 886 && f < 1042) {
    lu = f < 930 ? [101.4, 0, 0.8] : [101.0, 0, 0.8]; if (f >= 930) who = 'lucienN';
    lo = f < 912 ? { expr: 'sly', L: 'hip', R: 'show', holdR: 'paper', look: 0.6 } : f < 945 ? { expr: 'sly', L: 'hip', R: 'up', look: -0.7 } : f < 1000 ? { expr: 'smug', L: 'belly', R: 'point', look: -0.8, headTilt: 5 } : { expr: 'laugh', L: 'belly', R: 'point', look: 0.4 };
    lex = f >= 1000 ? laugh(f) : {};
    if (f < 912) lo = { expr: 'sly', L: 'hip', R: 'hip', look: 0.6 };
  }
  else if (f >= 1042 && f < 1146) { lu = [101.0, 0, 0.8]; who = 'lucienN'; lo = { expr: 'smug', L: 'cross', R: 'cross', look: 0.6 }; }
  else if (f >= 1431 && f < 1503) { lu = L1; who = 'lucienN'; lo = f < 1466 ? { expr: 'shock', L: 'up', R: 'up', look: -0.5 } : { expr: 'dazed', L: 'head', R: 'head', look: -0.4 }; lex = tremble(f, 0.01, 2); }
  else if (f >= 1619 && f < 1712) { lu = LD; who = 'lucienN'; lo = f < 1670 ? { expr: 'dazed', L: 'hang', R: 'hang', look: 0.3 } : { expr: 'pained', L: 'head', R: 'hang', look: 0.2 }; lex = tremble(f, 0.006, 3); }
  else if (f >= 1712 && f < 1830) { lu = [99.9, 0, 0.7]; who = 'lucienN'; lo = { expr: 'pained', L: 'head', R: 'hang', look: -0.6 }; }
  else if (f >= 1830) {
    lu = M0; who = 'lucienN'; lo = { expr: 'determined', ...posesAt([[1830, 'reach', 'lift'], [1846, 'lift', 'reach'], [1864, 'reach', 'lift'], [1882, 'lift', 'reach'], [1900, 'reach', 'lift']], f), look: -0.8 }; lex = { dy: Math.abs(Math.sin(f * 0.17)) * 0.03, roll: 0.05 };
  }
  if (lu) out.push(R_(T, who, life(f, 13, lo), lu, { s: 1.06, ground: 0, ...lex }));

  // ---------------- les voisins (derrière la clôture) ----------------
  if (f >= 758 && f < 1146) out.push(...crowd(T, f, { center: [100.6, 0, -3.8], n: f < 832 ? 3 : 9, w: 9, d: 1.4, outfits: ['vA', 'vB', 'vC', 'vD', 'vE'], exprs: f < 832 ? ['smile', 'grin'] : ['laugh', 'grin', 'smile'], seed: 3, cheer: f >= 832 && f < 1042 ? 0.5 : 0, arms: ['hang', 'point', 'belly'] }));
  return out;
};
export const fxAt = (f, T) => [];
