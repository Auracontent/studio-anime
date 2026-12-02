// « Le télégraphe qui marchait sans pile » (tempête solaire de 1859, fiction documentée) : 69,2 s, 30 fps, 2075 images. Cadres calés sur phrases.json (whisper).
// Mondes (web/world.js) : Boston x = 0 (bureau, fenêtre sur l'aurore), Portland x = 100, la rue x = 200, l'espace x = 300, bobine x = 500, vélo x = 560.
// Héros : l'opérateur de Boston (casquette verte, chemise blanche, moustache). Moqueur : le collègue au gilet à carreaux (chapeau haut-de-forme).
import { M as E, frameOn, frameTwo, clamp, lerp, ramp, idle, blinkAt, q, calm, crane, transition, shake, hop, tremble, fallOver, posesAt, fgCard, popIn } from '../motion.js';
import { mood, blendMood } from '../moods.js';
export const FPS = 30, TOTAL = 2075, DECK = 0;
export const LOOP_NOTE = 'la fin revient au bureau : fil, pile débranchée et télégraphe (même cadre que l\'image 0)';
export const SHOTS = [
  { id: 'accroche', a: 0, b: 108 },       // le fil de cuivre crache des étincelles, l'opérateur le débranche, le télégraphe marche encore
  { id: 'decor', a: 109, b: 323 },        // Boston, le bureau, la carte de la ligne, la clé qui tape
  { id: 'chaos', a: 324, b: 564 },        // fils fous, décharges, poteaux, papier qui brûle
  { id: 'ciel', a: 565, b: 691 },         // l'aurore rouge et verte, un passant lit le journal
  { id: 'idee', a: 692, b: 882 },         // l'idée : « coupe ta pile »
  { id: 'moqueur', a: 883, b: 1055 },     // les collègues ricanent, il coupe sa pile
  { id: 'montees', a: 1056, b: 1379 },    // il tape, l'aiguille bouge, fort, faible, la phrase passe
  { id: 'silence', a: 1380, b: 1426 },    // les rieurs se taisent
  { id: 'explication', a: 1427, b: 1819 },// Tu vois, : Soleil, Terre, bobine, dynamo
  { id: 'resultat', a: 1820, b: 2075 },   // deux heures sans pile ; c'est le Soleil
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

// ---------- lumière ----------
const DORE = mood('dore'), LAMPE = mood('lampe', { exposure: 1.3 }), NUIT = mood('nuit'), EXPL = mood('explication');
export const lightFor = (S, f) => {
  if (f < 36) return DORE;
  if (f < 455) { const base = blendMood(DORE, LAMPE, ramp(f, 36, 140)); return f >= 324 && f % 13 < 2 ? blendMood(base, mood('jour'), 0.7) : base; }
  if (f < 506) return NUIT;
  if (f < 565) return f % 11 < 2 ? blendMood(LAMPE, DORE, 0.7) : LAMPE;
  if (f < 692) return NUIT;
  if (f < 1427) return LAMPE;
  if (f < 1820) return blendMood(LAMPE, EXPL, ramp(f, 1427, 1439));
  return blendMood(EXPL, DORE, ramp(f, 1820, 1860));
};
const TINT = (f) => (f >= 455 && f < 506) || (f >= 565 && f < 692) ? '#e4e8ff' : f >= 1427 && f < 1820 ? '#dce4ff' : '#fff0d8';

// ---------- positions ----------
const DT = 0.765;                                    // hauteur du bureau (log de world.js)
const BOS = [0, 0, 0], POR = [100, 0, 0], EXT = [200, 0, 0], SPA = [300, 0, 0], COI = [500, 0, 0], BIK = [560, 0, 0];
const HK = [0, 0, -3.0], MK_ = [1.55, 0, -1.2], CK = [-1.6, 0, -1.5], PK = [100, 0, -3.0], PASS = [200.4, 0, -3];
const TERM = [0.35, DT + 0.17, -2.22], BAT = [-0.48, DT + 0.3, -2.2], STRIP = [-0.28, DT + 0.15, -1.95];
const POLEP = [6, -8, -22, -36, -50].flatMap((z) => [-0.8, 0, 0.8].map((dz) => [203.4, 6.95, z + dz]));

// ---------- état du monde ----------
const keyTap = (f, f0, f1, per = 7) => (f >= f0 && f < f1 && (f - f0) % per < per / 2 ? 1 : 0);
export const worldAt = (f) => {
  const S = {};
  // le fil de Boston : débranché dans l'accroche (0-108), rebranché pour le décor, recoupé à 995
  if (f < 18) S.wA = undefined;
  else if (f < 108) { const k = E.smooth(ramp(f, 18, 52)); S.wA = [lerp(BAT[0], 0.22, k), lerp(BAT[1], DT + 0.62, k) + 0.1 * Math.sin(Math.PI * k), lerp(BAT[2], -2.62, k)]; if (f > 70) S.wA = [lerp(0.22, 0.12, ramp(f, 70, 96)), lerp(DT + 0.62, DT + 0.1, E.smooth(ramp(f, 70, 96))), -2.62 + 0.2 * ramp(f, 70, 96)]; }
  else if (f >= 995) { const k = f < 1032 ? E.smooth(ramp(f, 995, 1030)) : 1; S.wA = [lerp(BAT[0], 0.1, k), lerp(BAT[1], DT + 0.12, k) + 0.12 * Math.sin(Math.PI * k), lerp(BAT[2], -2.8, k)]; }
  // télégraphe de Boston
  const tapB = keyTap(f, 0, 108, 6) || keyTap(f, 219, 323, 8) || keyTap(f, 1056, 1072, 5) || keyTap(f, 1308, 1335, 5) || keyTap(f, 1820, 1892, 8) || keyTap(f, 1893, 2075, 7) || ((f >= 324 && f < 564) ? (f % 5 < 2 ? 1 : 0) : 0);
  S.key1 = tapB;
  S.needle1 = f < 108 ? 0.55 * Math.sin(f * 0.33) : (f >= 324 && f < 564) ? 0.9 * Math.sin(f * 0.8) : (f >= 1820 || f >= 1056 && f < 1380) ? 0.28 * Math.sin(f * 0.37) : 0.05 * Math.sin(f * 0.2);
  S.strip1 = -f * 0.006 * (f < 108 || (f >= 324 && f < 564) || f >= 1820 ? 1 : 0.3);
  S.burn1 = f < 506 ? 0 : clamp(ramp(f, 506, 564) * 1.1);
  // Portland : l'aiguille bouge (1073-1380) selon le courant du ciel
  let n2 = 0;
  if (f >= 842 && f < 884) n2 = 0.05 * Math.sin(f * 0.3);
  if (f >= 1073 && f < 1127) n2 = 0.55 * Math.sin((f - 1073) * 0.42) * ramp(f, 1073, 1085);
  else if (f >= 1127 && f < 1232) n2 = 1.0 * Math.sin(f * 0.55) * (0.6 + 0.4 * Math.sin(f * 0.07));       // fort : l'aiguille double
  else if (f >= 1232 && f < 1281) n2 = 0.04 * Math.sin(f * 0.5);                                           // faible : presque rien
  else if (f >= 1281 && f < 1380) n2 = 0.5 * Math.sin(f * 0.45);
  S.needle2 = n2;
  S.key2 = f >= 1281 && f < 1354 ? (f % 9 < 4 ? 1 : 0) : f >= 1073 && f < 1127 ? (f % 8 < 4 ? 1 : 0) : 0;
  S.strip2 = -f * 0.005 * (f >= 1073 && f < 1380 ? 1 : 0.2);
  // espace
  S.cloud = f < 1475 ? 0 : clamp(ramp(f, 1475, 1590));
  S.flare = f >= 1467 && f < 1520 ? ramp(f, 1467, 1485) * (1 - ramp(f, 1495, 1520)) : 0;
  S.hit = f >= 1589 && f < 1700 ? 1 : 0; S.field = f >= 1427 ? (f >= 1560 ? 1 : 0.3 * 0) : 0; S.field = f >= 1575 && f < 1700 ? 1 : 0; S.earth = true;
  S.mag = f >= 1676 && f < 1790 ? 1 : 0; S.bulb = f >= 1741 && f < 1790 ? ramp(f, 1741, 1750) : 0;
  S.pedal = f >= 1788 && f < 1822 ? ramp(f, 1788, 1802) : 0; S.lamp = f >= 1800 && f < 1822 ? ramp(f, 1800, 1808) : 0;
  // note « coupe ta pile » et horloge
  S.clk = f >= 1820 && f < 1900 ? ramp(f, 1820, 1890) * 0.17 : f >= 1900 ? 0.17 : 0;
  S.sunwin = f >= 2018 ? ramp(f, 2018, 2040) : 0;
  return S;
};

// ---------- caméras ----------
// Boston : bureau à z = -2,1, héros derrière (z = -3), télégraphe au centre ; la caméra regarde vers -z
const TELE = (o = {}) => ({ pos: [0.05, DT + 0.55, 0.15], look: [0.0, DT + 0.45, -2.5], fov: 42, dist: 2.7, ...o });
const KEY = (o = {}) => ({ pos: [0.0, DT + 0.35, -0.85], look: [0.0, DT + 0.18, -2.1], fov: 40, dist: 1.6, ...o });
const HERO = (o = {}) => frameOn(HK, { headW: 0.36, frameY: 0.42, ...o });
const MOK = (o = {}) => frameOn(MK_, { headW: 0.42, frameY: 0.44, ...o });
const PORT = (o = {}) => ({ pos: [100.05, DT + 0.5, 0.15], look: [100.0, DT + 0.4, -2.5], fov: 42, dist: 2.7, ...o });
const DIAL = (o = {}) => ({ pos: [99.88, DT + 0.55, -0.8], look: [99.88, DT + 0.5, -2.2], fov: 36, dist: 1.4, ...o });
const CRANE = (f) => crane([0, 1.2, -1.8], f, 109, 96, { from: { r: 9.5, h: 2.5, yaw: -34, lookUp: 1.3 }, to: { r: 5.6, h: 1.4, yaw: 6, lookUp: 1.3 }, fov: 46 });
const MAPV = { pos: [1.0, 1.95, -2.3], look: [4.9, 2.0, -2.3], fov: 40, dist: 3.9 };
const WIN = { pos: [-0.9, 1.4, 1.2], look: [1.1, 1.7, -3.2], fov: 46, dist: 5.0 };
const STREET = (o = {}) => ({ pos: [199.2, 1.2, 8], look: [203, 5.6, -22], fov: 46, dist: 30, ...o });
const SKYV = { pos: [199.4, 1.0, 5], look: [200.5, 8, -30], fov: 56, dist: 35 };
const PASSC = (o = {}) => frameOn(PASS, { headW: 0.4, frameY: 0.44, yaw: 8, low: 4, ...o });
const SPAC = (o = {}) => ({ pos: [300, 23.2, 14], look: [300, 23.2, -9], fov: 46, dist: 23, ...o });
const CAMS = [
  { f: 0, ...TELE({ pos: [-0.12, DT + 0.55, 0.75], look: [-0.12, DT + 0.35, -2.4], fov: 40, dist: 3.2 }), punch: [58] },
  { f: 60, ...HERO({ headW: 0.4, yaw: 8, low: 4 }), move: 8 },
  { f: 109, ...CRANE(205), cut: true },
  { f: 205, ...CRANE(205), move: 1 },
  { f: 212, ...frameOn(HK, { headW: 0.3, yaw: 6, low: 4, frameY: 0.4 }), move: 12 },
  { f: 224, ...MAPV, move: 10 },
  { f: 262, ...KEY(), move: 10 },
  { f: 300, ...TELE(), move: 8 },
  { f: 324, ...KEY({ pos: [0.2, DT + 0.3, -0.7] }), cut: true },
  { f: 364, ...frameTwo(HK, CK, { headW: 0.2, yaw: -6, low: 6, dutch: 4 }), move: 8 },
  { f: 407, ...HERO({ headW: 0.46, yaw: -8, low: 8, dutch: 4 }), move: 7 },
  { f: 455, ...STREET(), cut: true },
  { f: 480, ...STREET({ pos: [200.6, 1.0, -2], look: [203.4, 6.9, -14], dist: 15, fov: 50 }), move: 18 },
  { f: 506, ...TELE({ pos: [-0.2, DT + 0.4, -0.5], look: [-0.2, DT + 0.3, -2.1], fov: 38, dutch: 3 }), cut: true },
  { f: 540, ...HERO({ headW: 0.5, yaw: -6, low: 6, dutch: 4 }), move: 8 },
  { f: 565, ...SKYV, cut: true },
  { f: 580, ...SKYV, move: 4 },
  { f: 621, ...PASSC({ headW: 0.42 }), move: 12, punch: [632] },
  { f: 692, ...HERO({ headW: 0.46, yaw: 10, low: 10 }), cut: true },
  { f: 735, ...HERO({ headW: 0.62, yaw: 4, low: 6, frameY: 0.45 }), move: 8, punch: [742] },
  { f: 770, ...KEY({ pos: [0.2, DT + 0.7, -0.5], look: [0.1, DT + 0.1, -2.1], dist: 1.5 }), move: 12 },
  { f: 842, ...PORT(), cut: true },
  { f: 862, ...frameOn(PK, { headW: 0.4, yaw: 8, low: 4, frameY: 0.44 }), move: 8 },
  { f: 883, ...frameTwo(HK, MK_, { headW: 0.2, yaw: -12, low: 8 }), cut: true },
  { f: 912, ...MOK({ headW: 0.46, yaw: -14, low: 14 }), move: 8, punch: [931] },
  { f: 950, ...MOK({ headW: 0.62, yaw: -6, low: 4, frameY: 0.46 }), move: 6, punch: [957] },
  { f: 993, ...KEY({ pos: [-0.2, DT + 0.55, -0.4], look: [-0.2, DT + 0.2, -2.2], dist: 1.9 }), move: 12 },
  { f: 1034, ...HERO({ headW: 0.38, yaw: 12, low: 6 }), move: 8 },
  { f: 1056, ...KEY(), move: 8 },
  { f: 1073, ...PORT({ pos: [100.1, DT + 0.55, -0.3] }), cut: true },
  { f: 1096, ...DIAL(), move: 10 },
  { f: 1152, ...DIAL({ pos: [99.9, DT + 0.5, -0.9], fov: 34 }), move: 10 },
  { f: 1232, ...DIAL({ pos: [99.9, DT + 0.52, -0.8], fov: 34 }), move: 8 },
  { f: 1281, ...frameTwo(HK, MK_, { headW: 0.2, yaw: 12, low: 8, dutch: 3 }), cut: true },
  { f: 1308, ...KEY(), move: 8 },
  { f: 1335, ...PORT({ pos: [100.1, DT + 0.5, -0.2] }), cut: true },
  { f: 1354, ...frameOn(PK, { headW: 0.42, yaw: 6, low: 4, frameY: 0.44 }), move: 8 },
  { f: 1380, ...MOK({ headW: 0.58, yaw: -4, low: 2, frameY: 0.46 }), cut: true, punch: [1392] },
  { f: 1427, ...SPAC(), cut: true },
  { f: 1467, ...SPAC({ pos: [300, 25.6, 12], look: [300, 26.4, -9], fov: 44 }), move: 12 },
  { f: 1500, ...SPAC({ pos: [300, 23.4, 12], look: [300, 23.4, -9], fov: 46 }), move: 14 },
  { f: 1560, ...SPAC({ pos: [300.3, 19.6, 8.5], look: [300, 18.6, -9], fov: 42 }), move: 14 },
  { f: 1589, ...SPAC({ pos: [300.2, 18.8, 5.6], look: [300, 18.3, -9], fov: 40 }), move: 6 },
  { f: 1676, pos: [500.0, 1.55, 3.4], look: [500.0, 1.5, 0], fov: 38, dist: 3.4, cut: true },
  { f: 1741, pos: [501.6, 0.95, 4.2], look: [501.6, 0.75, 0], fov: 46, dist: 4.2, move: 14 },
  { f: 1788, pos: [560.6, 1.5, 6.6], look: [560.6, 1.5, 0], fov: 40, dist: 6.6, cut: true },
  { f: 1806, pos: [560.9, 1.9, 4.6], look: [560.9, 1.9, 0], fov: 40, dist: 4.6, move: 12 },
  { f: 1820, pos: [3.4, 2.2, 3.2], look: [0.0, 1.3, -2.4], fov: 46, dist: 5.6, cut: true },
  { f: 1860, pos: [2.8, 1.9, 2.6], look: [0.4, 1.4, -2.4], fov: 46, dist: 4.6, move: 16 },
  { f: 1893, ...TELE({ pos: [0.5, DT + 0.4, -0.4], look: [-0.1, DT + 0.3, -2.3], fov: 38 }), move: 8 },
  { f: 1937, ...HERO({ headW: 0.42, yaw: 8, low: 6 }), move: 8 },
  { f: 2018, ...WIN, move: 14, punch: [2024] },
];
const TRS = [[109, 'push', 1], [455, 'whip', 1], [506, 'whip', -1], [565, 'rise', 1], [692, 'drop', 1], [842, 'push', 1], [883, 'whip', 1], [1073, 'push', 1], [1281, 'whip', -1], [1335, 'push', 1], [1380, 'whip', 1], [1427, 'drop', 1], [1676, 'whip', 1], [1788, 'whip', -1], [1820, 'rise', 1]];
const camSel = (f) => (f >= 109 && f < 205 ? CRANE(f) : calm(CAMS, f));
export const camAt = (f) => {
  for (const [b, type, dir] of TRS) {
    if (f >= b - 8 && f < b + 6) return transition(type, camSel(b - 9), camSel(b + 6), f, b - 8, 14, { dir });
  }
  const c = camSel(f);
  if (f >= 324 && f < 450) return shake(c, f, 324, 0.012 + 0.012 * Math.sin(f * 0.1), 130);
  if (f >= 507 && f < 540) return shake(c, f, 507, 0.015, 30);
  if (f >= 1589 && f < 1640) return shake(c, f, 1589, 0.03, 40);
  return c;
};
export const dofAt = (f) => { const C = camAt(f); const d = C.dist ?? Math.hypot(C.pos[0] - C.look[0], C.pos[1] - C.look[1], C.pos[2] - C.look[2]); return { focus: d, cinf: (f >= 109 && f < 205) || (f >= 455 && f < 506) || (f >= 565 && f < 621) || f >= 1427 && f < 1820 ? 0 : 3 }; };

// ---------- effets 3D ----------
const at = (p, f0, f1, rate, col, speed = 3, size = 0.07) => ({ at: p, f0, f1, rate, col, speed, size });
export const envAt = (f) => {
  const E_ = { motes: f >= 109 && f < 324 ? 0.12 : 0 };
  const sp = [], sm = [], em = [];
  if (f < 109) { sp.push(at(BAT, 18, 75, 70, '#bfefff', 3.4, 0.09), at(TERM, 0, 108, 18, '#ffd870', 2.4, 0.06)); }
  if (f >= 324 && f < 455) { sp.push(at(TERM, 324, 455, 90, '#ffe08a', 4.2, 0.1), at([0.55, 2.3, -3.7], 324, 455, 40, '#bfefff', 3, 0.1), at([-2.7, 2.3, -3.7], 340, 455, 50, '#ffe08a', 3, 0.1), at(BAT, 330, 455, 40, '#bfefff', 3, 0.08)); }
  if (f >= 455 && f < 506) POLEP.forEach((p) => sp.push(at(p, 455, 506, 45, '#ffe9a0', 5, 0.18)));
  if (f >= 506 && f < 564) { sm.push({ at: STRIP, f0: 506, f1: 564, rate: 9, col: '#8a8078', size: 0.35, rise: 0.7 }); em.push({ at: STRIP, f0: 506, f1: 564, rate: 40, col: '#ff9a3a' }); sp.push(at(TERM, 506, 564, 60, '#ffe08a', 3.5, 0.09)); }
  if (f >= 995 && f < 1040) sp.push(at(BAT, 995, 1040, 40, '#bfefff', 3, 0.08));
  if (f >= 1893) { sp.push(at(BAT, 1893, 2075, 70, '#bfefff', 3.4, 0.09), at(TERM, 1893, 2075, 18, '#ffd870', 2.4, 0.06)); }
  if (sp.length) E_.sparks = sp; if (sm.length) E_.smoke = sm; if (em.length) E_.embers = em;
  return E_;
};

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.opBoston = { tunic: '#f4efe0', skin: '#f0c8a0', cap: '#2f8f5a', hair: '#3a2a20', moustache: '#4a3020', brows: '#3a2a20', buttons: true, cuffs: '#ffffff', sash: '#d6322e', belt: false, head: 1.04 };
  O.moqueur = { tunic: '#d6a022', skin: '#e0a57c', hat: 'tophat', hair: '#2a1a14', moustache: '#2a1a14', brows: '#2a1a14', stout: true, pattern: 'checks', patternCol: '#7a3a1a', lapels: '#7a3a1a', buttons: true, medals: 1, head: 1.06, legs: 0.95 };
  O.clerc = { tunic: '#e8602a', skin: '#c88a5a', hair: '#2a1a14', brows: '#2a1a14', mop: 'spiky', thin: true, cuffs: '#fff4d0', buttons: true };
  O.opPortland = { tunic: '#3f9ad8', skin: '#f0c8a0', hair: '#b8502a', brows: '#b8502a', mop: 'mop', moustache: '#b8502a', cuffs: '#ffffff', buttons: true, pattern: 'vstripes', patternCol: '#2a6ab0' };
  O.passant = { tunic: '#8a2a3a', skin: '#e0a57c', hat: 'tophat', hair: '#4a4a4a', moustache: '#4a4a4a', brows: '#4a4a4a', stout: true, lapels: '#4a1a24', buttons: true };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), tilt: q(I.tilt, 0), headTilt: q(I.headTilt, 0), ...o }; };

// L'opérateur de Boston : présent dans les plans de bureau
const heroOn = (f) => !((f >= 455 && f < 506) || (f >= 565 && f < 692) || (f >= 842 && f < 883) || (f >= 1073 && f < 1281) || (f >= 1335 && f < 1380) || (f >= 1427 && f < 1820));
const heroActor = (T, f, tint) => {
  let o = { expr: 'determined', L: 'hip', R: 'hip', look: 0.2 }, ex = {};
  if (f < 18) o = { ...o, expr: 'shock', L: 'reach', R: 'reach', look: -0.1 };
  else if (f < 60) { o = { ...o, expr: 'shock', L: 'hang', R: 'lift', look: -0.1, headTilt: -3 }; }
  else if (f < 109) { o = { ...o, expr: f < 90 ? 'shock' : 'grin', L: 'head', R: 'head', look: 0 }; ex = tremble(f, 0.004, 3); }
  else if (f < 324) o = { ...o, expr: 'determined', L: 'hip', R: 'reach', look: 0.3 };
  else if (f < 407) { o = { ...o, expr: 'shock', L: 'head', R: 'head', look: 0 }; ex = tremble(f, 0.008, 5); }
  else if (f < 455) { o = { ...o, expr: 'pained', L: 'up', R: 'head', look: -0.3 }; ex = { ...tremble(f, 0.01, 7), ...(f >= 410 && f < 425 ? hop(f, 410, 0.18, 12) : {}) }; }
  else if (f < 565) { o = { ...o, expr: 'nervous', L: 'lift', R: 'lift', look: -0.4 }; ex = tremble(f, 0.01, 4); }
  else if (f < 692) o = { ...o };
  else if (f < 764) o = { ...o, expr: 'scheming', L: 'hip', R: 'chin', look: 0.5, headTilt: 4 };
  else if (f < 842) o = { ...o, expr: 'determined', L: 'hip', R: 'reach', look: -0.4, holdL: 'paper' };
  else if (f < 915) o = { ...o, expr: 'deadpan', L: 'hip', R: 'hip', look: 0.7 };
  else if (f < 995) o = { ...o, expr: 'deadpan', L: 'cross', R: 'cross', look: 0.8 };
  else if (f < 1056) o = { ...o, expr: 'smug', L: 'hip', R: 'reach', look: -0.2 };
  else if (f < 1073) o = { ...o, expr: 'determined', L: 'hip', R: 'reach', look: -0.2 };
  else if (f < 1335) o = { ...o, expr: f < 1281 ? 'smug' : 'determined', L: 'cross', R: f >= 1308 ? 'reach' : 'cross', look: f >= 1308 ? -0.2 : 0.5 };
  else if (f < 1427) o = { ...o, expr: 'proud', L: 'hip', R: 'hip', look: 0.6, headTilt: 3 };
  else if (f < 1893) o = { ...o, expr: 'grin', L: 'hip', R: 'reach', look: 0.3 };
  else if (f < 1937) o = { ...o, expr: 'smug', L: 'hip', R: 'point', look: -0.5 };
  else if (f < 2018) o = { ...o, expr: 'grin', L: 'shrug', R: 'shrug', look: 0.2, headTilt: 3 };
  else o = { ...o, expr: 'proud', L: 'hip', R: 'point', look: 0.7, headTilt: 5 };
  return R_(T, 'opBoston', life(f, 7, o), HK, { tint, s: 1.0, ground: 0, ...ex });
};
export const actorsAt = (f, T) => {
  const out = [], tint = TINT(f);
  if (heroOn(f)) out.push(heroActor(T, f, tint));
  // le clerc (figurant) : secoué par les décharges, regarde ensuite
  if ((f >= 324 && f < 455) || (f >= 506 && f < 565) || (f >= 1281 && f < 1427) || (f >= 1820)) {
    let o = { expr: 'shock', L: 'head', R: 'head', look: 0.5 }, ex = {};
    if (f >= 324 && f < 455) { ex = tremble(f, 0.01, 2); if (f >= 407) { o = { ...o, expr: 'pained', L: 'up', R: 'up' }; ex = { ...ex, ...fallOver(f, 424, 1, 12) }; } }
    else if (f >= 506 && f < 565) { o = { ...o, expr: 'shock', L: 'up', R: 'up' }; ex = tremble(f, 0.012, 9); }
    else if (f >= 1281 && f < 1427) o = { ...o, expr: f < 1380 ? 'suspicious' : 'shock', L: 'cross', R: 'hip', look: 0.6 };
    else o = { ...o, expr: f < 1937 ? 'laugh' : 'grin', L: 'wave', R: 'hip', look: 0.4 };
    out.push(R_(T, 'clerc', life(f, 21, o), f >= 1820 ? [-1.9, 0, -1.7] : CK, { tint, s: 0.95, ground: 0, ...ex }));
  }
  // le moqueur
  if ((f >= 883 && f < 1427) || f >= 1820) {
    let o = { expr: 'smug', L: 'belly', R: 'hip', look: -0.7 }, ex = {}, pos = MK_;
    if (f >= 883 && f < 915) { o = { ...o, expr: 'laugh', R: 'point' }; ex = { dy: Math.abs(Math.sin(f * 0.5)) * 0.03, roll: Math.sin(f * 0.5) * 0.04, marks: false }; }
    else if (f < 995) { o = { ...o, expr: f < 957 ? 'sly' : 'laugh', R: 'point', look: -0.8, headTilt: 5 }; if (f >= 957) ex = { dy: Math.abs(Math.sin(f * 0.55)) * 0.035, roll: Math.sin(f * 0.55) * 0.05, marks: false }; }
    else if (f < 1281) { o = { ...o, expr: f < 1073 ? 'smug' : 'sly', L: 'cross', R: 'cross', look: -0.6 }; }
    else if (f < 1380) { o = { ...o, expr: f < 1335 ? 'smug' : 'squint', L: 'cross', R: 'cross', look: -0.6 }; }
    else if (f < 1427) { o = { ...o, expr: f < 1395 ? 'shock' : 'dazed', L: 'head', R: 'head', look: -0.3 }; ex = tremble(f, 0.005, 6); }
    else { o = { ...o, expr: f < 1893 ? 'dazed' : 'shock', L: 'hang', R: 'hang', look: -0.4 }; pos = [1.7, 0, -1.4]; }
    out.push(R_(T, 'moqueur', life(f, 13, o), pos, { tint, s: 1.05, ground: 0, ...ex }));
  }
  // Portland
  if ((f >= 842 && f < 883) || (f >= 1073 && f < 1281) || (f >= 1335 && f < 1380)) {
    let o = { expr: 'determined', L: 'hip', R: 'reach', look: 0.2 };
    if (f < 862) o = { ...o, expr: 'shock', L: 'up', R: 'hold' === 'x' ? 'hip' : 'hip' };
    else if (f < 883) o = { ...o, expr: 'smug', L: 'hip', R: 'chin' };
    else if (f < 1127) o = { ...o, expr: 'shock', L: 'up', R: 'point', look: -0.2 };
    else if (f < 1232) o = { ...o, expr: 'shock', L: 'head', R: 'head', look: -0.2 };
    else if (f < 1281) o = { ...o, expr: 'suspicious', L: 'chin', R: 'hip', look: -0.2 };
    else o = { ...o, expr: 'laugh', L: 'up', R: 'up', look: 0.2 };
    out.push(R_(T, 'opPortland', life(f, 31, o), PK, { tint, s: 1.0, ground: 0 }));
  }
  // le passant qui lit le journal sous l'aurore
  if (f >= 565 && f < 692) {
    out.push(R_(T, 'passant', life(f, 41, { expr: f < 621 ? 'squint' : 'shock', L: 'show', R: 'hip', holdL: 'paper', look: -0.2, headTilt: f < 621 ? 5 : 0 }), PASS, { tint, s: 1.0, ground: 0 }));
    out.push(R_(T, 'clerc', life(f, 22, { expr: 'shock', L: 'point', R: 'hip', look: 0.4 }), [199.2, 0, -5.5], { tint, s: 0.9, ground: 0 }));
  }
  return out;
};
export const fxAt = (f, T) => [];
