// « Les tulipes de Joseph » (fiction du quotidien) — 64,5 s, 30 fps, 1934 images. Cadres calés sur phrases.json (whisper).
// Monde : web/world.js. Cuisine x = 0 (frigo à gauche, évier au fond), balcons du 3e étage x = 100 (Joseph à gauche, Gaston à droite),
// coupe du pot x = 300 (oignons de tulipe pour « Tu vois, »). Héros : Joseph (pull moutarde, béret). Moqueur : Gaston (gilet bordeaux, rond).
import { M as E, frameOn, frameTwo, clamp, lerp, ramp, idle, blinkAt, q, calm, crane, transition, shake, hop, tremble, fallOver, run, posesAt, fgCard, popIn } from '../motion.js';
import { mood, blendMood } from '../moods.js';
export const FPS = 30, TOTAL = 1934, DECK = 0;
export const LOOP_NOTE = 'la fin revient au frigo (même cadre que l\'image 0)';
export const SHOTS = [
  { id: 'accroche', a: 0, b: 92 },        // le pot entre dans le frigo, la porte se referme
  { id: 'decor', a: 93, b: 188 },         // la cour, les balcons du 3e : Joseph
  { id: 'ines', a: 189, b: 304 },         // dessin d'Inès, calendrier : avril entouré
  { id: 'moqueur', a: 305, b: 517 },      // Gaston : « Tu gardes de la terre au frais ? »
  { id: 'monte1', a: 518, b: 609 },       // sous la pluie, le pot sort sur le balcon
  { id: 'monte1b', a: 610, b: 704 },      // Gaston rit plus fort
  { id: 'monte2', a: 705, b: 825 },       // neige : la couverture
  { id: 'monte2b', a: 826, b: 939 },      // Gaston appelle toute la cour
  { id: 'monte3', a: 940, b: 1127 },      // le pari, la bouteille
  { id: 'arrosoir', a: 1128, b: 1193 },   // Joseph remplit son arrosoir
  { id: 'explication', a: 1194, b: 1543 },// Tu vois, ... (coupe, froid, réveil, soleil)
  { id: 'resultat', a: 1544, b: 1750 },   // avril : tulipes, Inès
  { id: 'gaston', a: 1751, b: 1839 },     // Gaston regarde son balcon vide, puis le pot
  { id: 'fin', a: 1840, b: 1933 },        // le soir : Gaston à la porte, pot vide
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

// ---------- lumière ----------
const DORE = mood('dore'), JOUR = mood('jour'), SOIR = mood('soir'), TEMP = blendMood(mood('soir'), mood('tempete'), 0.5), FROID = mood('froid'), LAMPE = mood('lampe'), EXPL = mood('explication'), MATIN = mood('matin');
export const lightFor = (S, f) => {
  if (f < 40) return DORE;
  if (f < 305) return blendMood(DORE, JOUR, ramp(f, 40, 120));
  if (f < 518) return JOUR;
  if (f < 705) return blendMood(blendMood(JOUR, SOIR, ramp(f, 500, 540)), TEMP, ramp(f, 530, 580));
  if (f < 1128) return blendMood(TEMP, FROID, ramp(f, 705, 730));
  if (f < 1194) return blendMood(FROID, LAMPE, ramp(f, 1128, 1145));
  if (f < 1466) return blendMood(LAMPE, EXPL, ramp(f, 1194, 1208));
  if (f < 1544) return blendMood(EXPL, DORE, ramp(f, 1466, 1500));
  if (f < 1840) return DORE;
  return blendMood(blendMood(DORE, SOIR, ramp(f, 1840, 1870)), DORE, ramp(f, 1890, 1934));
};
const TINT = (f) => (f >= 1194 && f < 1396 ? '#d8e4ff' : f >= 705 && f < 1194 ? '#e8f0ff' : f >= 518 && f < 705 ? '#e8e8f4' : '#fff4e4');

// ---------- positions ----------
const KIT = [0, 0, 0], BAL = [100, 0, 0], DY = 8.4;
const JK0 = [-2.95, 0, -1.9], GK = [-1.5, 0, -1.5], JSINK = [0.35, 0, -2.45], JSLP = [-1.9, 0, 1.0], DOORK = [4.3, 0, 0.35];
const JB = [98.45, DY, -0.45], GB = [100.95, DY, -0.45], POTB = [99.35, DY + 0.5, -0.5];
const SHELF = [-4.05, 1.09, -3.37];
const NEIGH = [[96.1, DY], [103.9, DY], [98.8, 5.6], [101.2, 5.6], [93.0, DY]];

// le pot (monde)
const potPos = (f) => {
  if (f < 50) { const k = E.smooth(ramp(f, 4, 48)); return [lerp(JK0[0] - 0.6, SHELF[0], k), lerp(1.2, SHELF[1], k) + 0.35 * Math.sin(Math.PI * k), lerp(JK0[2] + 0.6, SHELF[2], k)]; }
  if (f < 506) return SHELF;
  if (f < 520) return null;
  if (f < 566) { const k = E.smooth(ramp(f, 520, 560)); return [lerp(98.7, POTB[0], k), lerp(DY + 1.15, POTB[1], k), lerp(-0.95, POTB[2], k)]; }
  if (f < 1136) return POTB;
  if (f < 1190) return null;
  if (f < 1544) return null;
  if (f < 1840) return POTB;
  return null;
};
const tulipAt = (f) => (f < 1550 ? 0 : clamp((f - 1550) / 100));
const coverAt = (f) => (f < 735 ? 0 : f < 1544 ? E.smooth(ramp(f, 735, 765)) : 0);
const snowcapAt = (f) => (f < 790 ? 0 : f < 1544 ? E.smooth(ramp(f, 790, 830)) : 0);
const bottleAt = (f) => f >= 972 && f < 1840;

export const worldAt = (f) => {
  const S = {};
  S.pot = potPos(f); S.tulip = tulipAt(f); S.cover = coverAt(f); S.snowcap = snowcapAt(f);
  // frigo : ouvert au début (le pot entre), se referme ; rouvert pour Gaston ; refermé
  S.fridge = f < 56 ? 1 : f < 74 ? 1 - E.smooth(ramp(f, 56, 74)) : f < 335 ? 0 : f < 358 ? E.smooth(ramp(f, 335, 358)) : f < 462 ? 1 : f < 488 ? 1 - E.smooth(ramp(f, 462, 488)) : 0;
  if (bottleAt(f)) S.bottle = f < 976 ? null : f < 1030 ? [GB[0] + 0.7, DY + 1.2 + 0.06 * Math.sin(f * 0.3), -0.25] : [BAL[0] + 2.0, DY + 0.5, -0.5];
  if (!S.bottle) delete S.bottle;
  // arrosoir + eau
  if (f >= 1128 && f < 1194) { S.can = [-0.2, 1.02, -2.85]; S.canYaw = 0; S.canTilt = 0; S.tap = f >= 1136 && f < 1176 ? 1 : 0; }
  if (f >= 1840) { S.pot2 = [DOORK[0] - 0.1, 1.1, DOORK[2] + 0.55]; S.pot2Tilt = 0; }
  // pot de Gaston (vide)
  // coupe
  if (f >= 1194 && f < 1544) {
    S.bulb = ramp(f, 1217, 1262); S.cold = f >= 1288 && f < 1400 ? 1 : 0; S.sprout = ramp(f, 1500, 1540); S.sun = f >= 1472 ? ramp(f, 1472, 1492) : 0;
  }
  if (f >= 1396 && f < 1470) S.clock = f >= 1420 ? 1 : 0.5;
  if (f >= 1396 && f < 1470 && f < 1420) S.clock = 0; else if (f >= 1396 && f < 1470) S.clock = 1;
  return S;
};

// ---------- caméras ----------
const JKf = (o) => frameOn(JK0, { s: 1.0, frameY: 0.42, ...o });
const HERO0 = { pos: [-3.6, 1.5, 1.7], look: [-3.7, 1.3, -2.9], fov: 40, dist: 4.6 };
const CRANE = (f) => crane([BAL[0] - 1.3, DY, -0.5], f, 100, 88, { from: { r: 30, h: -4.5, yaw: -22, lookUp: 1.6 }, to: { r: 5.2, h: 1.5, yaw: 6, lookUp: 1.4 }, fov: 44 });
const JBf = (o) => frameOn(JB, { s: 1.0, frameY: 0.42, ...o });
const GBf = (o) => frameOn(GB, { s: 1.0, frameY: 0.42, ...o });
const CAMS = [
  { f: 0, ...HERO0, punch: [48] },
  { f: 60, ...JKf({ headW: 0.38, yaw: 14, low: 6 }), move: 8 },
  { f: 189, pos: [-3.2, 1.7, 0.4], look: [-3.7, 1.5, -2.8], fov: 40, dist: 3.3, cut: true },
  { f: 250, ...frameOn(JK0, { headW: 0.3, yaw: 6, low: 2, frameY: 0.45 }), move: 10 },
  { f: 288, ...frameTwo(JK0, GK, { headW: 0.22, yaw: -2, low: 8 }), move: 10 },
  { f: 330, ...frameOn(GK, { headW: 0.44, yaw: -14, low: 14, frameY: 0.44 }), move: 8, punch: [352] },
  { f: 400, ...frameTwo(JK0, GK, { headW: 0.2, yaw: -4, low: 6 }), move: 8 },
  { f: 440, ...frameOn(GK, { headW: 0.6, yaw: -6, low: 4, frameY: 0.44 }), move: 6, punch: [446] },
  { f: 470, ...JKf({ headW: 0.4, yaw: 16, low: 8 }), move: 8 },
  { f: 518, ...JBf({ headW: 0.26, yaw: -10, low: 4 }), cut: true },
  { f: 566, pos: [POTB[0] - 0.3, POTB[1] + 1.8, 1.5], look: [POTB[0], POTB[1] + 0.3, -0.5], fov: 38, dist: 2.7, move: 10 },
  { f: 610, ...GBf({ headW: 0.44, yaw: 12, low: 12 }), move: 8 },
  { f: 650, ...GBf({ headW: 0.62, yaw: 6, low: 4, frameY: 0.44 }), move: 6, punch: [660] },
  { f: 705, ...JBf({ headW: 0.34, yaw: -12, low: 8 }), move: 8 },
  { f: 745, pos: [POTB[0] - 0.2, POTB[1] + 1.8, 1.5], look: [POTB[0], POTB[1] + 0.3, -0.5], fov: 38, dist: 2.7, move: 8 },
  { f: 790, ...JBf({ headW: 0.3, yaw: 10, low: 6 }), move: 8 },
  { f: 826, ...GBf({ headW: 0.4, yaw: 14, low: 10 }), move: 8, punch: [840] },
  { f: 893, pos: [BAL[0] - 0.2, DY + 1.9, 9.5], look: [BAL[0] - 0.4, DY + 1.0, -0.5], fov: 46, dist: 10, move: 12 },
  { f: 940, ...frameTwo(JB, GB, { headW: 0.2, yaw: -8, low: 10, dutch: 3 }), move: 12 },
  { f: 972, ...GBf({ headW: 0.42, yaw: 12, low: 12 }), move: 8, punch: [990] },
  { f: 1024, ...GBf({ headW: 0.62, yaw: 4, low: 4, frameY: 0.44 }), move: 6, punch: [1034] },
  { f: 1079, ...JBf({ headW: 0.44, yaw: -10, low: 4 }), move: 10 },
  { f: 1136, ...frameTwo(JSINK, [-0.5, 0, -2.9], { headW: 0.3, yaw: 4, low: 4 }), cut: true },
];
// coupe du pot (x = 300) : cadres propres
const CUTC = { x: 300 };
const CUT_CAMS = [
  { f: 1194, pos: [300.2, 1.9, 6.0], look: [300.1, 1.8, 0], fov: 44, dist: 6, cut: true },
  { f: 1217, pos: [300.0, 1.25, 2.3], look: [300.0, 1.2, 0], fov: 38, dist: 2.3, move: 10 },
  { f: 1288, pos: [299.7, 1.3, 2.5], look: [300.0, 1.3, 0], fov: 36, dist: 2.5, move: 12 },
  { f: 1340, pos: [300.0, 1.3, 1.7], look: [300.0, 1.2, 0], fov: 34, dist: 1.7, move: 10 },
  { f: 1472, pos: [300.7, 2.3, 6.0], look: [300.7, 2.3, 0], fov: 46, dist: 6, cut: true },
  { f: 1504, pos: [300.0, 1.6, 3.0], look: [300.0, 1.6, 0], fov: 40, dist: 3.0, move: 12 },
];
const CAMS2 = [
  { f: 1396, ...frameTwo(JSLP, [-0.9, 0, 0.5], { headW: 0.3, yaw: 8, low: 6 }), cut: true },
  { f: 1430, ...frameOn(JSLP, { headW: 0.44, yaw: 4, low: 4, frameY: 0.44 }), move: 6, punch: [1440] },
  { f: 1544, pos: [POTB[0] + 0.15, POTB[1] + 1.6, 1.9], look: [POTB[0], POTB[1] + 0.75, -0.5], fov: 40, dist: 2.9, cut: true },
  { f: 1600, pos: [POTB[0] + 0.1, POTB[1] + 1.6, 1.9], look: [POTB[0], POTB[1] + 0.75, -0.5], fov: 40, dist: 2.9, move: 12 },
  { f: 1652, ...frameTwo([98.9, DY, -0.45], [98.0, DY, -0.45], { headW: 0.22, yaw: -4, low: 6 }), move: 10 },
  { f: 1700, ...frameOn([98.9, DY, -0.45], { headW: 0.36, yaw: 10, low: 8, frameY: 0.44 }), move: 8, punch: [1706] },
  { f: 1751, ...GBf({ headW: 0.4, yaw: 8, low: 10, frameY: 0.44 }), cut: true },
  { f: 1790, ...GBf({ headW: 0.6, yaw: -6, low: 2, frameY: 0.44 }), move: 6, punch: [1796] },
  { f: 1796, pos: [POTB[0] + 0.2, POTB[1] + 1.8, 1.8], look: [POTB[0] - 0.1, POTB[1] + 0.5, -0.5], fov: 40, dist: 2.8, move: 10 },
  { f: 1840, ...frameTwo(DOORK, [DOORK[0] - 1.1, 0, DOORK[2] + 0.2], { headW: 0.24, yaw: -55, low: 6 }), cut: true },
  { f: 1880, ...frameOn([DOORK[0], 0, DOORK[2]], { headW: 0.4, yaw: -48, low: 10, frameY: 0.44 }), move: 8, punch: [1886] },
  { f: 1909, ...HERO0, move: 22 },
];
const slow = (K) => K.map((k) => (k.move ? { ...k, move: Math.round(k.move * 0.6) } : k));
const CAMS_ = slow(CAMS), CUT_ = slow(CUT_CAMS), CAMS2_ = slow(CAMS2);
const camSel = (f) => (f >= 1194 && f < 1396 ? calm(CUT_, f) : f >= 1466 && f < 1544 ? calm(CUT_, f) : f >= 1396 && f < 1466 ? calm(CAMS2_, f) : f >= 1544 ? calm(CAMS2_, f) : calm(CAMS_, f));
const TRS = [[98, 'whip', 1], [189, 'push', 1], [518, 'whip', -1], [1136, 'push', 1], [1194, 'drop', 1], [1396, 'rise', 1], [1466, 'whip', 1], [1544, 'rise', 1], [1840, 'whip', -1]];
export const camAt = (f) => {
  for (const [b, type, dir] of TRS) {
    if (f >= b - 8 && f < b + 6) {
      const A = b === 189 ? CRANE(188) : camSel(b - 1), B = b === 98 ? CRANE(104) : camSel(b + 6);
      return transition(type, A, B, f, b - 8, 14, { dir });
    }
  }
  if (f >= 104 && f < 189) return CRANE(f);
  if (f >= 98 && f < 104) return CRANE(f);
  const c = camSel(f);
  if (f >= 335 && f < 345) return shake(c, f, 335, 0.03, 8);
  return f >= 1440 && f < 1452 ? shake(c, f, 1440, 0.05, 10) : c;
};
const FG = {};
export const dofAt = (f) => { const C = camAt(f); const d = C.dist ?? Math.hypot(C.pos[0] - C.look[0], C.pos[1] - C.look[1], C.pos[2] - C.look[2]); return { focus: d, cinf: (f >= 104 && f < 189) || (f >= 893 && f < 940) ? 0 : 3 }; };

// ---------- effets 3D ----------
export const envAt = (f) => {
  if (f < 93) return { motes: 0.2 };
  if (f >= 518 && f < 705) return { rain: 0.8, wind: [0.5, 0.2], motes: 0 };
  if (f >= 705 && f < 1136) return { snow: 1.0, wind: [0.3, 0.1], motes: 0 };
  if (f >= 1288 && f < 1400) return { snow: 0.45, motes: 0 };
  if (f >= 1544 && f < 1840) return { motes: 0.25, wind: [0.2, 0.1], beams: [{ at: [BAL[0] - 3, DY + 6, 8], yaw: 0.2, pitch: 0.7, len: 14, r: 2.0, col: '#ffe2a0', a: 0.15 }] };
  return { motes: 0.12 };
};

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.joseph = { tunic: '#e0a21c', skin: '#f0c8a0', cap: '#7a2a3a', hair: '#e4e4e4', moustache: '#d4d4d4', brows: '#d8d8d8', buttons: true, cuffs: '#fff4d0', legs: 0.95, head: 1.02 };
  O.gaston = { tunic: '#8a2a3a', skin: '#e0a57c', hair: '#3a2a20', moustache: '#3a2a20', brows: '#3a2a20', mop: 'quiff', stout: true, lapels: '#5a1a28', buttons: true, belt: true, head: 1.05, legs: 0.95 };
  O.ines = { tunic: '#2fb8c8', dress: '#2fb8c8', skin: '#c88a5a', hair: '#2a1a14', brows: '#2a1a14', braids: '#2a1a14', ribbon: '#ffd23a', belt: true };
  O.nA = { tunic: '#7a5aa0', skin: '#f0c8a0', hair: '#8a4a2a', brows: '#8a4a2a', mop: 'mop' };
  O.nB = { tunic: '#f2a21c', skin: '#d9a27a', hair: '#2a1a14', brows: '#2a1a14', mop: 'spiky', thin: true };
  O.nC = { tunic: '#3f9ad8', skin: '#f0c8a0', hair: '#c8c8c8', brows: '#c8c8c8', moustache: '#c8c8c8', stout: true };
  O.nD = { tunic: '#e8483a', skin: '#c88a5a', hair: '#4a2a18', brows: '#4a2a18', mop: 'mop' };
  O.nE = { tunic: '#7cc043', skin: '#f0c8a0', hair: '#b86a2a', brows: '#b86a2a', mop: 'quiff' };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), tilt: q(I.tilt, 0), headTilt: q(I.headTilt, 0), ...o }; };
const step = (f) => q((f * 0.08) % 1, 2);

// Joseph : position + mode selon l'image
const josephAt = (f) => {
  if (f < 93) return { pos: JK0, mode: f < 48 ? 'carry' : f < 62 ? 'reach' : 'smile' };
  if (f < 189) return { pos: JB, mode: 'rail' };
  if (f < 250) return { pos: JK0, mode: 'fond' };
  if (f < 305) return { pos: JK0, mode: 'calend' };
  if (f < 335) return { pos: JK0, mode: 'listen' };
  if (f < 500) return { pos: JK0, mode: f < 462 ? 'check' : f < 488 ? 'close' : 'grin' };
  if (f < 518) return { pos: JK0, mode: 'grin' };
  if (f < 566) { const k = E.smooth(ramp(f, 518, 556)); return { pos: [lerp(98.55, 98.75, k), DY, lerp(-0.95, -0.45, k)], mode: f < 548 ? 'carryb' : 'place' }; }
  if (f < 705) return { pos: [98.65, DY, -0.45], mode: f < 600 ? 'look' : 'hipcalm' };
  if (f < 826) return { pos: [98.65, DY, -0.45], mode: f < 735 ? 'hipcalm' : f < 790 ? 'cover' : 'proudb' };
  if (f < 1079) return { pos: [98.65, DY, -0.45], mode: 'hipcalm' };
  if (f < 1128) return { pos: [98.65, DY, -0.45], mode: 'silent' };
  if (f < 1194) return { pos: JSINK, mode: 'fill' };
  if (f < 1396) return null;
  if (f < 1466) return { pos: JSLP, mode: f < 1432 ? 'sleep' : 'wake' };
  if (f < 1544) return null;
  if (f < 1652) return { pos: [98.55, DY, -0.45], mode: 'proudb' };
  if (f < 1751) return { pos: [f < 1690 ? 98.9 : 98.9, DY, -0.45], mode: f < 1690 ? 'open' : 'hug' };
  if (f < 1840) return { pos: [98.85, DY, -0.45], mode: 'hug' };
  return { pos: [DOORK[0] - 1.1, 0, DOORK[2] + 0.2], mode: 'door' };
};
const gastonAt = (f) => {
  if (f < 290) return null;
  if (f < 500) { const k = E.smooth(ramp(f, 290, 325)); return { pos: [lerp(0.4, GK[0], k), 0, GK[2]], mode: k < 1 ? 'walk' : f < 352 ? 'sly' : f < 400 ? 'ask' : f < 440 ? 'laugh' : 'smug' }; }
  if (f < 600) return null;
  if (f < 705) return { pos: GB, mode: f < 650 ? 'laugh' : 'laugh2' };
  if (f < 826) return { pos: GB, mode: 'smugb' };
  if (f < 940) return { pos: GB, mode: f < 893 ? 'shout' : 'point' };
  if (f < 1128) return { pos: GB, mode: f < 972 ? 'sly' : f < 1024 ? 'bet' : 'betsure' };
  if (f < 1751) return null;
  if (f < 1840) return { pos: GB, mode: f < 1796 ? 'shock' : 'dazed' };
  return { pos: DOORK, mode: 'knock' };
};
export const actorsAt = (f, T) => {
  const out = [], tint = TINT(f), J = josephAt(f), G = gastonAt(f);
  if (J) {
    let o = { expr: 'smug', L: 'hang', R: 'hang', look: 0.2 }, ex = {};
    switch (J.mode) {
      case 'carry': o = { ...o, L: 'carry', R: 'carry', expr: 'determined', look: -0.6, step: step(f) }; break;
      case 'reach': o = { ...o, L: 'reach', R: 'reach', expr: 'smug', look: -0.7 }; break;
      case 'smile': o = { ...o, L: 'hip', R: 'hip', expr: 'smug', look: 0.3 }; break;
      case 'rail': o = { ...o, L: 'hip', R: 'wave', expr: 'proud', look: 0.3, headTilt: 3 }; break;
      case 'fond': o = { ...o, L: 'hip', R: 'hang', expr: 'proud', look: -0.8, headTilt: -4 }; break;
      case 'calend': o = { ...o, L: 'hip', R: 'point', expr: 'proud', look: 0.8 }; break;
      case 'listen': o = { ...o, L: 'hip', R: 'hip', expr: 'smug', look: 0.6 }; break;
      case 'check': o = { ...o, L: 'hip', R: 'show', expr: 'smug', look: -0.6 }; break;
      case 'close': o = { ...o, L: 'hip', R: 'reach', expr: 'smug', look: -0.4 }; break;
      case 'grin': o = { ...o, L: 'hip', R: 'hip', expr: 'grin', look: 0.5 }; break;
      case 'carryb': o = { ...o, L: 'carry', R: 'carry', expr: 'determined', look: 0.5, step: step(f) }; break;
      case 'place': o = { ...o, L: 'reach', R: 'reach', expr: 'determined', look: 0.5 }; break;
      case 'look': o = { ...o, L: 'hip', R: 'hip', expr: 'smug', look: 0.6 }; break;
      case 'hipcalm': o = { ...o, L: 'hip', R: 'hip', expr: 'deadpan', look: 0.4 }; break;
      case 'cover': o = { ...o, L: 'lift', R: 'reach', expr: 'determined', look: 0.5 }; break;
      case 'proudb': o = { ...o, L: 'hip', R: 'hip', expr: 'proud', look: 0.5, headTilt: 3 }; break;
      case 'silent': o = { ...o, L: 'hip', R: 'hip', expr: 'deadpan', look: 0.7 }; break;
      case 'fill': o = { ...o, L: 'reach', R: 'hip', expr: 'smug', look: -0.8 }; break;
      case 'sleep': o = { ...o, L: 'hang', R: 'hang', expr: 'snore', look: 0, headTilt: 8 + 3 * Math.sin(f * 0.1) }; ex = { roll: 0.04 * Math.sin(f * 0.1) }; break;
      case 'wake': o = { ...o, L: 'up', R: 'head', expr: f < 1440 ? 'shock' : 'squint', look: -0.7 }; ex = { ...hop(f, 1432, 0.25, 14) }; break;
      case 'open': o = { ...o, L: 'wave', R: 'hip', expr: 'proud', look: -0.7 }; break;
      case 'hug': o = { ...o, L: 'carry', R: 'carry', expr: 'laugh', look: -0.4 }; ex = f < 1700 ? { ...hop(f, 1690, 0.25, 12) } : {}; break;
      case 'door': o = { ...o, L: 'hip', R: 'hip', expr: f < 1888 ? 'smug' : 'grin', look: 0.8, headTilt: 3 }; break;
    }
    out.push(R_(T, 'joseph', life(f, 7, o), J.pos, { tint, s: 1.0, ground: J.pos[1], ...ex }));
  }
  if (G) {
    let o = { expr: 'smug', L: 'belly', R: 'hip', look: -0.6 }, ex = {};
    switch (G.mode) {
      case 'walk': o = { ...o, L: 'hang', R: 'hang', step: step(f), look: -0.4 }; break;
      case 'sly': o = { ...o, expr: 'sly', L: 'belly', R: 'point', look: -0.7 }; break;
      case 'ask': o = { ...o, expr: 'smug', L: 'belly', R: 'point', look: -0.8, headTilt: 5 }; break;
      case 'laugh': o = { ...o, expr: 'laugh', L: 'belly', R: 'point', look: -0.7 }; ex = { dy: Math.abs(Math.sin(f * 0.5)) * 0.03, roll: Math.sin(f * 0.5) * 0.04, marks: false }; break;
      case 'smug': o = { ...o, expr: 'smug', L: 'belly', R: 'hip', look: -0.6 }; break;
      case 'laugh2': o = { ...o, expr: 'laugh', L: 'belly', R: 'point', look: -0.7 }; ex = { dy: Math.abs(Math.sin(f * 0.55)) * 0.035, roll: Math.sin(f * 0.55) * 0.05, marks: false }; break;
      case 'smugb': o = { ...o, expr: 'smug', L: 'belly', R: 'hip', look: -0.7 }; break;
      case 'shout': o = { ...o, expr: 'laugh', L: 'up', R: 'up', look: 0.3 }; ex = { dy: Math.abs(Math.sin(f * 0.4)) * 0.03, marks: false }; break;
      case 'point': o = { ...o, expr: 'laugh', L: 'belly', R: 'point', look: -0.8 }; ex = { dy: Math.abs(Math.sin(f * 0.5)) * 0.03, roll: Math.sin(f * 0.5) * 0.04, marks: false }; break;
      case 'bet': o = { ...o, expr: 'sly', L: 'belly', R: 'show', look: -0.8, headTilt: 5 }; break;
      case 'betsure': o = { ...o, expr: 'smug', L: 'cross', R: 'cross', look: -0.7, headTilt: 5 }; break;
      case 'shock': o = { ...o, expr: 'shock', L: 'head', R: 'head', look: -0.8 }; ex = tremble(f, 0.006, 5); break;
      case 'dazed': o = { ...o, expr: 'dazed', L: 'hang', R: 'hang', look: -0.5 }; break;
      case 'knock': o = { ...o, expr: f < 1888 ? 'nervous' : 'pained', L: 'carry', R: 'carry', look: -0.7, headTilt: -4 }; ex = f >= 1850 && f < 1880 && (f % 12) < 3 ? { dy: 0.02 } : {}; break;
    }
    out.push(R_(T, 'gaston', life(f, 13, o), G.pos, { tint, s: 1.05, ground: G.pos[1], ...ex }));
  }
  // Inès arrive en courant et saute dans les bras de Joseph
  if (f >= 1652 && f < 1840) {
    const k = ramp(f, 1652, 1690), x = lerp(97.6, 98.4, E.smooth(k)), jumping = f >= 1688 && f < 1704, hugging = f >= 1704;
    let o = { expr: k < 1 ? 'laugh' : 'laugh', L: 'up', R: 'up', look: 0.5, run: k < 1, step: step(f * 2) }, ex = {};
    if (hugging) { o = { ...o, run: false, L: 'up', R: 'up' }; }
    const y = hugging ? DY + 0.55 : jumping ? DY + 0.55 * ramp(f, 1688, 1704) : DY;
    out.push(R_(T, 'ines', life(f, 3, o), [hugging ? 98.55 : x, y, -0.2], { tint, s: 0.75, ground: DY, ...ex, dy: k < 1 ? Math.abs(Math.sin(f * 0.5)) * 0.03 : 0 }));
  }
  // voisins : penchés aux balcons pendant l'appel de Gaston
  if (f >= 826 && f < 1000) {
    const who = ['nA', 'nB', 'nC', 'nD', 'nE'], on = [850, 856, 864, 872, 880], ex2 = ['laugh', 'grin', 'smile', 'laugh', 'grin'], arms = ['point', 'belly', 'wave', 'point', 'belly'];
    NEIGH.forEach(([x, y], i) => {
      if (f < on[i]) return; const o = { expr: ex2[i], L: 'hip', R: arms[i], look: -0.5, headTilt: 4, marks: false };
      out.push(R_(T, who[i], life(f, 20 + i, o), [x, y, -0.45], { tint, s: 0.95, ground: y, dy: Math.abs(Math.sin(f * 0.3 + i)) * 0.02, marks: false }));
    });
  }
  return out;
};
export const fxAt = (f, T) => [];
