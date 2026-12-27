// « La vache et le vaccin » (Histoire vraie, Série : Le monde insolite) — 60,3 s, 30 fps, 1808 images. Cadres calés sur phrases.json (whisper).
// Héros : le médecin anglais (redingote bleue, perruque grise). Secondaires : la laitière (foulard jaune, tablier), le garçon (chemise blanche). Moqueur : le docteur au haut-de-forme (bordeaux) + 2 collègues.
// Plant : la main de la laitière couverte de cloques (phrase 5-6, ~11-16 s, cadre HAND) -> retour au même cadre pendant l'explication (« ressemble à la variole », ~41 s) et au résultat (bras propre, ~53 s).
import { M as E, frameOn, frameTwo, lerp, ramp, clamp, idle, blinkAt, q, calm, transition, shake, posesAt, popIn, crane, tremble, fallOver } from '../motion.js';
import { mood, beatMood } from '../moods.js';
import { A1, A2, A3, ST, COW_AT, COW_YAW } from './world.js';
export const FPS = 30, TOTAL = 1808, DECK = 0;
export const LOOP = true;
export const SHOTS = [
  ['hook', 0], ['hook2', 66], ['an', 148], ['variole', 194], ['trois', 263], ['lait', 335], ['cloques', 431], ['lancette', 501], ['glisse', 562], ['surnom', 656], ['veau', 705],
  ['rapport', 754], ['fievre', 829], ['hochent', 871], ['pire', 950], ['semaines', 1026], ['injecte', 1067], ['regard', 1147], ['tuvois', 1212], ['plant', 1233], ['faible', 1292],
  ['corps', 1331], ['test', 1409], ['rien', 1520], ['clean', 1584], ['moq2', 1633], ['vacca', 1682], ['boucle', 1770],
].map(([id, a], i, arr) => ({ id, a, b: (arr[i + 1]?.[1] ?? TOTAL) - 1 }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const inR = (f, a, b) => f >= a && f < b;
const sm = (f, a, b) => E.smooth(ramp(f, a, b));
const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------- lumière : chaud à l'accroche, froid chez les malades, du jour vers l'orage pendant les montées, bleu pour l'explication, doré au résultat ----------
export const BEATS = [['accroche', 0], ['decor', 148], ['moqueur', 656], ['montees', 829], ['explication', 1212], ['resultat', 1520], ['fin', 1770]];
export const lightFor = (S, f) => {
  if (inR(f, 194, 335) || inR(f, 829, 871)) return mood('froid');
  return beatMood(BEATS, f, TOTAL, { accroche: 'jour', decor: 'jour', moqueur: 'jour', montees: ['soir', 'tempete'], explication: 'explication', resultat: 'dore', fin: 'jour' });
};

// ---------- positions ----------
const LAIT = [-0.95, 0, 1.45], DOC = [0.5, 0, 1.0], BOY = [1.6, 0, 1.15];
const HAND1 = [0.1, 1.1, 1.25], HANDS = add3(ST, [0.1, 1.1, 1.25]);                 // la main : à l'étable, puis sur le plateau (mêmes décalages → même cadrage)
const MOQ = [-1.55, 0, 0.55], COL1 = [-2.5, 0, 1.0], COL2 = [-0.7, 0, -0.1];       // collègues venus voir (étable)
const MQ3 = add3(A3, [-0.2, 0, 1.0]), CA3 = add3(A3, [-1.5, 0, 0.5]), CB3 = add3(A3, [2.0, 0, 0.5]);
const SICK = [add3(A2, [-2.6, 0, -0.9]), add3(A2, [2.2, 0, -1.0]), add3(A2, [-0.3, 0, -1.3])];
const DOC2 = add3(A2, [0.3, 0, 0.9]), BOY2 = add3(A2, [-2.0, 0, -0.4]);
const DOCS = add3(ST, [-1.0, 0, 0.4]), BOYS = add3(ST, [1.0, 0, 0.4]);
const HANDCAM = (at, d = 1.05, dy = -0.1) => ({ pos: [at[0], at[1] + dy, at[2] + d], look: [at[0], at[1] + dy, at[2]], fov: 40, dist: d });

// ---------- états du monde ----------
export const worldAt = (f) => {
  const S = {};
  const sway = (a) => ({ rot: 0.12 * Math.sin(f * 0.13) * a, rotY: 0.25 * Math.sin(f * 0.09) * a });
  S.cowHead = 0.1 * Math.sin(f * 0.11) + (inR(f, 0, 66) ? 0.12 * Math.sin(f * 0.3) : 0);
  S.cowTurn = f >= 1682 ? -0.8 * sm(f, 1690, 1730) : 0;
  S.bucketOn = true;
  // la main (accroche, cloques montrées, lancette, retour explication, bras propre, boucle)
  if (f < 66) S.hand = { at: [HAND1[0], HAND1[1] + 0.02 * Math.sin(f * 0.2), HAND1[2]], s: 1.8, bl: 1, ...sway(1) };
  else if (inR(f, 431, 562)) { S.hand = { at: HAND1, s: 1.8, bl: 1, ...sway(0.5) }; S.lancet = sm(f, 505, 540); S.drop = sm(f, 538, 560); }
  else if (inR(f, 1233, 1292)) S.hand = { at: add3(HANDS, [0, 0.02 * Math.sin(f * 0.2), 0]), s: 1.8, bl: 1, ...sway(1) };
  else if (inR(f, 1584, 1633)) S.hand = { at: [HAND1[0], HAND1[1] + 0.02 * Math.sin(f * 0.2), HAND1[2]], s: 1.8, bl: 0, ...sway(0.6) };
  else if (f >= 1770) S.hand = { at: [HAND1[0], HAND1[1] + 0.02 * Math.sin(f * 0.2), HAND1[2]], s: 1.8, bl: ramp(f, 1770, 1790), ...sway(1) };
  // carton, panneau, rapport
  S.sign = inR(f, 690, 1633) ? clamp(popIn(f, 690, 8), 0, 1.1) : 0;
  S.signFall = f >= 1640 ? ramp(f, 1640, 1668) : 0;
  S.rapport = inR(f, 760, 840) ? clamp(popIn(f, 760, 8), 0, 1.1) : 0;
  S.stamp = inR(f, 792, 840) ? clamp(popIn(f, 792, 5), 0, 1.1) : 0;
  S.rapFly = inR(f, 812, 840) ? ramp(f, 812, 840) : 0;
  // plateau d'explication
  const face = f < 1331;
  S.st = { a: face ? sm(f, 1296, 1308) : 0, b: face ? sm(f, 1300, 1314) : 0, mug: f < 1409 ? sm(f, 1336, 1352) : 0, test: f < 1520 ? sm(f, 1412, 1426) : 0, exam: f < 1520 ? sm(f, 1450, 1466) : 0, flash: inR(f, 1360, 1400) ? Math.sin(((f - 1360) / 40) * Math.PI) : 0 };
  return S;
};

// ---------- caméras ----------
const DEC_C = [0, 1.0, 0.6], DEC_O = { from: { r: 9, h: 3.6, yaw: 14, lookUp: 0.8 }, to: { r: 5.2, h: 1.7, yaw: 0, lookUp: 1.1 }, fov: 46 };
const DEC_END = crane(DEC_C, 193, 148, 46, DEC_O);
const CAMS = [
  { f: 0, ...HANDCAM(HAND1, 1.05, -0.08) },
  { f: 66, ...frameTwo(DOC, BOY, { headW: 0.24, yaw: -8, low: 6 }), move: 8 },
  { f: 148, ...DEC_END, move: 1 },
  { f: 194, ...frameOn(add3(A2, [-0.6, 0, -0.4]), { headW: 0.2, yaw: 6, low: 3, frameY: 0.5 }), cut: true },
  { f: 263, ...frameOn(DOC2, { headW: 0.4, yaw: -10, low: 8, frameY: 0.42, dutch: 4 }), move: 9 },
  { f: 335, ...frameTwo(DOC, LAIT, { headW: 0.24, yaw: 8, low: 6 }), cut: true },
  { f: 431, ...HANDCAM(HAND1, 1.05, -0.08), move: 9 },
  { f: 501, ...HANDCAM(HAND1, 0.8, -0.04), move: 8 },
  { f: 562, ...frameTwo(DOC, BOY, { headW: 0.26, yaw: -12, low: 5 }), move: 8 },
  { f: 656, ...frameOn(MQ3, { headW: 0.42, yaw: -6, low: 8, frameY: 0.42 }), cut: true, punch: [676] },
  { f: 705, pos: add3(A3, [0.75, 1.7, 2.1]), look: add3(A3, [0.75, 1.75, 0.7]), fov: 40, dist: 1.5, move: 8 },
  { f: 754, ...frameTwo(MQ3, CB3, { headW: 0.24, yaw: -8, low: 6 }), move: 9, punch: [800] },
  { f: 829, ...frameTwo(DOC2, BOY2, { headW: 0.26, yaw: 10, low: 3, dutch: 4 }), cut: true },
  { f: 871, ...frameTwo(CA3, MQ3, { headW: 0.22, yaw: 6, low: 6 }), cut: true, punch: [900] },
  { f: 950, ...frameOn(DOC, { headW: 0.42, yaw: -10, low: 12, frameY: 0.42, dutch: 4 }), cut: true },
  { f: 1026, ...frameTwo(DOC, BOY, { headW: 0.26, yaw: 12, low: 4 }), move: 10 },
  { f: 1067, ...frameTwo(DOC, BOY, { headW: 0.3, yaw: -14, low: 5, dutch: 4 }), move: 8, punch: [1092] },
  { f: 1147, ...frameTwo(MOQ, COL1, { headW: 0.24, yaw: 14, low: 4, dutch: 4 }), move: 8 },
  { f: 1212, ...frameTwo(DOCS, BOYS, { headW: 0.24, yaw: 0, low: 5 }), cut: true },
  { f: 1233, ...HANDCAM(HANDS, 1.05, -0.08), move: 8 },
  { f: 1292, pos: add3(ST, [0, 2.0, 4.6]), look: add3(ST, [0, 2.0, -0.9]), fov: 50, dist: 5.5, move: 8 },
  { f: 1331, ...frameOn(BOYS, { headW: 0.3, yaw: 0, low: 4, frameY: 0.3 }), move: 8 },
  { f: 1409, pos: add3(ST, [0, 2.0, 4.6]), look: add3(ST, [0, 2.0, -0.7]), fov: 50, dist: 5.3, move: 9 },
  { f: 1520, ...frameTwo(DOC, BOY, { headW: 0.26, yaw: 10, low: 5 }), cut: true },
  { f: 1584, ...HANDCAM(HAND1, 1.05, -0.08), move: 7 },
  { f: 1633, ...frameOn(MQ3, { headW: 0.58, yaw: 0, low: 4, frameY: 0.42, dutch: 5 }), cut: true, punch: [1640] },
  { f: 1682, pos: [1.0, 1.35, 2.4], look: [-0.05, 1.15, -0.4], fov: 40, dist: 2.9, cut: true },
  { f: 1770, ...HANDCAM(HAND1, 1.05, -0.08), move: 11 },
];
const TRS = [[194, 'whip', 1], [335, 'push', 1], [656, 'whip', -1], [829, 'drop', 1], [871, 'whip', 1], [950, 'rise', 1], [1212, 'push', 1], [1520, 'whip', -1], [1633, 'whip', 1], [1682, 'push', 1]];
const base = (f) => calm(CAMS, f);
export const camAt = (f) => {
  for (const [b, type, dir] of TRS) if (f >= b - 5 && f < b + 5) return transition(type, base(b - 6), base(b + 5), f, b - 5, 10, { dir });
  if (f >= 148 && f < 194) return crane(DEC_C, f, 148, 46, DEC_O);
  let c = base(f);
  if (f >= 1067 && f < 1081) c = shake(c, f, 1067, 0.03, 12);
  if (f >= 1633 && f < 1646) c = shake(c, f, 1633, 0.04, 12);
  return c;
};
export const dofAt = (f) => {
  const C = camAt(f), id = shotAt(f).id;
  const wide = ['an', 'faible', 'test', 'variole'].includes(id);
  return { focus: C.dist ?? 3, cinf: wide ? 1 : ['hook', 'cloques', 'lancette', 'plant', 'clean', 'boucle', 'vacca'].includes(id) ? 4 : 3, near: 1.4 };
};

// ---------- effets 3D ----------
export const envAt = (f) => {
  const E_ = { motes: 0.04 };
  const sp = [];
  for (let t = 0; t < 66; t += 9) sp.push({ at: [HAND1[0] + 0.02, 0.8, HAND1[2]], f0: t, f1: t + 8, rate: 26, speed: 1.2, size: 0.35, col: '#fffaf0' });   // gouttes de lait
  for (let t = 1770; t < 1808; t += 9) sp.push({ at: [HAND1[0] + 0.02, 0.8, HAND1[2]], f0: t, f1: t + 8, rate: 26, speed: 1.2, size: 0.35, col: '#fffaf0' });
  if (inR(f, 1360, 1400)) sp.push({ at: add3(BOYS, [0, 1.2, 0]), f0: 1360, f1: 1400, rate: 50, speed: 2.5, size: 0.4, col: '#9ad0ff' });
  E_.sparks = sp;
  return E_;
};

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.doc = { tunic: '#2c5aa8', skin: '#f0c8a0', hat: 'perruque', hatCol: '#e4e4e4', hair: '#dcdcdc', brows: '#8a8a8a', lapels: '#f4f1e6', buttons: true, cuffs: '#f4f1e6', head: 1.04, legs: 1.0, tie: '#f4f1e6' };
  O.lait = { tunic: '#e8b422', dress: '#d84a3a', skin: '#d9a47c', hat: 'foulard', hatCol: '#f2c230', hair: '#5a3418', mop: 'mop', brows: '#4a2a14', apron: '#f4f1e6', head: 1.05, legs: 0.85 };
  O.garcon = { tunic: '#f4f1e6', skin: '#f0c8a0', hair: '#e8c060', mop: 'spiky', brows: '#b08a3a', head: 1.22, legs: 0.9, buttons: true };
  O.moq = { tunic: '#8a2a3a', skin: '#f0c8a0', hat: 'tophat', hair: '#4a3a2a', brows: '#3a2a1a', moustache: '#4a3a2a', lapels: '#e8c24a', buttons: true, stout: true, head: 1.08, legs: 0.9, sash: '#e8c24a' };
  O.cola = { tunic: '#2a8a6a', skin: '#c98b62', hat: 'perruque', hatCol: '#e4e4e4', hair: '#e4e4e4', brows: '#8a8a8a', lapels: '#f4f1e6', buttons: true, thin: true, head: 1.0, legs: 1.08 };
  O.colb = { tunic: '#d8962a', skin: '#8a5a3a', hat: 'perruque', hatCol: '#cfcfcf', hair: '#cfcfcf', brows: '#6a6a6a', beard: '#cfcfcf', buttons: true, stout: true, head: 1.06, legs: 0.88 };
  O.mal1 = { tunic: '#7a8ea8', skin: '#d8c8a0', hair: '#6a4a2a', mop: 'quiff', brows: '#4a3a2a', head: 1.06, legs: 0.95 };
  O.mal2 = { tunic: '#a88a6a', skin: '#e8b890', hat: 'bonnet', hatCol: '#e8e0cc', brows: '#6a4a2a', head: 1.04, legs: 0.92, thin: true };
  O.mal3 = { tunic: '#8a6a8a', skin: '#c98b62', hair: '#1c1412', mop: 'mop', brows: '#1c1412', head: 1.1, legs: 0.9, dress: '#8a6a8a' };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), tilt: q(I.tilt, 0), headTilt: q(I.headTilt, 0), ...o }; };

export const actorsAt = (f, T) => {
  const out = [];
  const DC = (o, pos = DOC, ex = {}) => out.push(R_(T, 'doc', life(f, 3, { look: 0.6, ...o }), pos, { s: 1.0, ...ex }));
  const LA = (o, pos = LAIT, ex = {}) => out.push(R_(T, 'lait', life(f, 5, { look: 0.5, ...o }), pos, { s: 0.94, ...ex }));
  const BY = (o, pos = BOY, ex = {}) => out.push(R_(T, 'garcon', life(f, 9, { look: -0.5, ...o }), pos, { s: 0.72, ...ex }));
  const MQ = (o, pos = MOQ, ex = {}) => out.push(R_(T, 'moq', life(f, 7, { look: 0.5, ...o }), pos, { s: 1.0, ...ex }));
  const CA = (o, pos, ex = {}) => out.push(R_(T, 'cola', life(f, 13, { look: 0.4, ...o }), pos, { s: 1.0, ...ex }));
  const CB = (o, pos, ex = {}) => out.push(R_(T, 'colb', life(f, 17, { look: -0.4, ...o }), pos, { s: 0.96, ...ex }));
  const nod = (f0) => (Math.sin((f - f0) * 0.45) > 0.3 ? 4 : -1);
  const talkL = inR(f, 335, 431) ? { talk: true } : {};

  // ----- A1 : étable -----
  if (f >= 66 && f < 148) { DC({ expr: 'determined', L: 'hip', R: 'point', look: 0.8 }); BY({ expr: 'nervous', L: 'hip', R: 'hip', look: -0.7 }); }
  else if (f >= 335 && f < 431) { DC({ expr: 'squint', L: 'chin', R: 'hip', look: -0.7 }); LA({ expr: 'proud', L: 'hip', R: 'show', look: 0.7, headTilt: 3, ...talkL }); }
  else if (f >= 562 && f < 656) { DC({ expr: 'determined', L: 'hip', R: 'reach', look: 0.9 }); BY({ expr: f < 600 ? 'nervous' : 'pained', L: 'hip', R: 'reach', look: -0.8 }); }
  else if (f >= 950 && f < 1026) { DC({ expr: 'determined', L: 'hip', R: 'reach', look: 0.3 }); }
  else if (f >= 1026 && f < 1067) { DC({ expr: 'determined', L: 'hip', R: 'reach', look: 0.8 }); BY({ expr: 'nervous', L: 'hip', R: 'hip', look: -0.7 }); }
  else if (f >= 1067 && f < 1212) {
    const late = f >= 1147;
    DC({ expr: 'determined', L: 'hip', R: 'reach', look: 0.9, headTilt: 3 }); BY({ expr: f < 1110 ? 'nervous' : 'pained', L: 'hip', R: 'reach', look: -0.8, ...tremble(f, 0.005, 2) });
    MQ({ expr: late ? 'shock' : 'nervous', L: late ? 'head' : 'hip', R: late ? 'head' : 'hip', look: 0.9, ...(late ? tremble(f, 0.01, 4) : {}) }, MOQ);
    CA({ expr: 'nervous', L: late ? 'head' : 'cross', R: late ? 'head' : 'cross', look: 0.9 }, COL1); CB({ expr: 'pained', L: 'cross', R: 'cross', look: 0.9 }, COL2);
  }
  else if (f >= 1520 && f < 1584) { DC({ expr: 'proud', L: 'hip', R: 'show', look: 0.5, headTilt: 3 }); BY({ expr: 'grin', L: 'hip', R: 'up', look: -0.4, headTilt: 3 }); }
  else if (f >= 1584 && f < 1633) { /* gros plan sur le bras propre : pas de personnage */ }
  // ----- A2 : malades -----
  if (f >= 194 && f < 263) { [['mal1', 'pained'], ['mal2', 'nervous'], ['mal3', 'pained']].forEach(([w, e], i) => out.push(R_(T, w, life(f, 21 + i, { expr: e, L: 'hip', R: i === 1 ? 'head' : 'cross', look: 0.2 }), SICK[i], { s: 0.96 }))); }
  else if (f >= 263 && f < 335) {
    DC({ expr: 'pained', L: 'shrug', R: 'shrug', look: 0.5 }, DOC2);
    out.push(R_(T, 'mal1', life(f, 21, { expr: 'pained', L: 'hip', R: 'hip', look: 0.6 }), add3(A2, [-1.4, 0, 0.0]), { s: 0.96 })); out.push(R_(T, 'mal3', life(f, 23, { expr: 'nervous', L: 'cross', R: 'cross', look: 0.6 }), add3(A2, [1.6, 0, 0.1]), { s: 0.9 }));
  } else if (f >= 829 && f < 871) {
    DC({ expr: 'squint', L: 'chin', R: 'hip', look: -0.6 }, DOC2); BY({ expr: 'pained', L: 'hip', R: 'hip', look: 0.2, headTilt: -4, ...tremble(f, 0.008, 5) }, BOY2, { sit: true, seat: false });
  }
  // ----- A3 : collègues -----
  if (f >= 656 && f < 829) {
    const lat = f < 705;
    MQ({ expr: f < 754 ? 'laugh' : 'smug', L: f < 754 ? 'point' : 'cross', R: 'hip', look: -0.4, headTilt: 3 }, MQ3);
    CA({ expr: 'smile', L: 'cross', R: 'cross', look: 0.5, headTilt: nod(660) }, CA3); CB({ expr: lat ? 'smile' : 'laugh', L: 'hip', R: 'hip', look: -0.5 }, CB3);
  } else if (f >= 871 && f < 950) {
    MQ({ expr: 'smug', L: 'cross', R: 'cross', look: -0.3, headTilt: 3 }, MQ3); CA({ expr: 'smug', L: 'cross', R: 'cross', look: 0.5, headTilt: nod(871) }, CA3); CB({ expr: 'deadpan', L: 'cross', R: 'cross', look: -0.5, headTilt: nod(880) }, CB3);
  } else if (f >= 1633 && f < 1682) {
    MQ({ expr: f < 1665 ? 'dazed' : 'shock', L: 'hip', R: 'hip', look: 0.1, mark: 'stars' }, MQ3); CA({ expr: 'shock', L: 'head', R: 'head', look: 0.5 }, CA3); CB({ expr: 'shock', L: 'hip', R: 'hip', look: -0.5 }, CB3);
  }
  // ----- plateau -----
  if (f >= 1212 && f < 1520) {
    const fistT = inR(f, 1331, 1409);
    DC({ expr: f < 1292 ? 'proud' : 'smile', L: 'hip', R: f >= 1292 ? 'point' : 'hip', look: 0.4, headTilt: 3 }, DOCS);
    BY({ expr: fistT ? 'determined' : 'smile', L: 'hip', R: fistT ? 'fist' : 'hip', look: fistT ? 0 : -0.4 }, BOYS);
  }
  return out;
};
export const fxAt = () => [];
