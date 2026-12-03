// « L'impôt sur les toilettes de Vespasien » (Histoire vraie, Les grandes arnaques) : 69,9 s, 30 fps, 2098 images. Cadres calés sur phrases.json (whisper).
// Monde : web/world.js -> library/rome.js. Rue de Rome x = 0 (jarre en [-2.6, -3.2]), salle du trésor x = 100.
// Héros : Vespasien (tunique blanche, bande pourpre, laurier). Moqueur : Titus (tunique orange). Plant : la jarre et le foulon (retour à 1269 : même cadre qu'à 196).
import { M as E, frameOn, frameTwo, clamp, lerp, ramp, idle, blinkAt, q, calm, crane, transition, shake, hop, tremble, posesAt, crowd } from '../motion.js';
import { mood, blendMood, beatMood } from '../moods.js';
export const FPS = 30, TOTAL = 2098, DECK = 0;
export const LOOP_NOTE = 'la fin revient à la pièce d\'or sous le nez de Titus (même cadre que l\'image 0)';
export const BEATS = [['accroche', 0], ['decor', 106], ['moqueur', 535], ['montees', 690], ['explication', 1269], ['resultat', 1628]];
export const SHOTS = [
  { id: 'accroche', a: 0, b: 105 }, { id: 'rome', a: 106, b: 195 }, { id: 'jarre', a: 196, b: 289 }, { id: 'caisses', a: 290, b: 357 },
  { id: 'edit', a: 358, b: 534 }, { id: 'moqueur', a: 535, b: 689 }, { id: 'monte1', a: 690, b: 901 }, { id: 'monte2', a: 902, b: 1089 },
  { id: 'monte3', a: 1090, b: 1268 }, { id: 'explication', a: 1269, b: 1627 }, { id: 'resultat', a: 1628, b: 1933 }, { id: 'retour', a: 1934, b: 1999 }, { id: 'fin', a: 2000, b: 2097 },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
export const lightFor = (S, f) => beatMood(BEATS, f, TOTAL, { accroche: 'dore', decor: 'jour', montees: ['jour', 'soir'], resultat: ['lampe', 'dore'] });

// ---------- positions ----------
const JARP = [-2.6, 0, -3.2], TR = 100;
const TIT = [-0.7, 0, -0.8], VES = [1.6, 0, -0.8];            // accroche, moqueur, fin
const TIT_T = [TR - 1.0, 0, -1.4], VES_T = [TR + 0.8, 0, -1.4];  // trésor
const FOUL = [-1.15, 0, -2.3], COLL = [-1.1, 0, -2.3];
const SCR = [-1.1, 0, -1.0], VES_E = [0.5, 0, -1.2];
const C2 = [-2.1, 0, -0.6];
const TIT_H = [0.0, 0, -0.4], VES_H = [1.3, 0, -0.5];
const pc = (f) => ({ pos: [0.65, 1.75, 4.6], look: [0.65, 1.7, -0.4], fov: 40, dist: 5 });
const JARCAM = { pos: [0.1, 1.4, 3.4], look: [-1.7, 1.0, -3.0], fov: 42, dist: 6.7 };
const coinHook = (f) => ({ pos: [0.65, 1.2, 1.7], tilt: Math.PI / 2, rotY: 0.5 * Math.sin(f * 0.07), s: 3.0 });

export const worldAt = (f) => {
  const S = {};
  S.tresor = f < 290 ? 1 : f < 358 ? 0 : f < 1090 ? 1 : f < 1170 ? ramp(f, 1090, 1170) : 1;
  if (f >= 290 && f < 358) S.tresor = 0;
  if (f < 106 || f >= 2000) S.coin = coinHook(f);
  if (f >= 1717 && f < 1873) S.coin = { pos: [TR - 0.1, 1.3, 0.2], tilt: Math.PI / 2, rotY: 0.4 * Math.sin(f * 0.08), s: 2.4 };
  if (f >= 1950 && f < 1990) { const k = ramp(f, 1950, 1990); S.coin = { pos: [JARP[0] + 0.1, lerp(2.6, 1.1, k * k), JARP[2] + 0.1], tilt: 0, rotY: f * 0.5, s: 1.4 }; }
  return S;
};

// ---------- caméras ----------
const CRANE = (f) => crane([0, 0, -3], f, 106, 90, { from: { r: 26, h: 9, yaw: -18, lookUp: 1 }, to: { r: 11, h: 2.4, yaw: 4, lookUp: 1.8 }, fov: 44 });
const CAMS = [
  { f: 0, ...pc(0), punch: [30] },
  { f: 106, ...pc(0) },
  { f: 196, ...JARCAM },
  { f: 250, ...JARCAM, pos: [-0.3, 1.35, 2.9], move: 12 },
  { f: 290, ...frameOn(VES_T, { headW: 0.34, yaw: 10, low: 10 }), cut: true },
  { f: 322, pos: [TR - 0.5, 1.0, 1.2], look: [TR, 0.9, -4], fov: 42, dist: 5.4, move: 10 },
  { f: 358, ...frameTwo(VES_E, SCR, { headW: 0.26, yaw: -6, low: 6 }), cut: true },
  { f: 410, ...frameOn(VES_E, { headW: 0.36, yaw: -8, low: 12 }), move: 8, punch: [425] },
  { f: 464, ...frameTwo([-0.4, 0, -2.4], [1.0, 0, -2.2], { headW: 0.24, yaw: 6, low: 6 }), move: 10 },
  { f: 500, pos: [0.4, 1.4, 4.2], look: [-1.0, 1.2, -3.0], fov: 44, dist: 7, move: 12 },
  { f: 535, ...frameTwo(TIT, VES, { headW: 0.22, yaw: -4, low: 4 }), cut: true },
  { f: 580, ...frameOn(TIT, { headW: 0.4, yaw: -12, low: 10, frameY: 0.44 }), move: 8 },
  { f: 640, ...frameOn(TIT, { headW: 0.42, yaw: -10, low: 8, frameY: 0.44 }), move: 6, punch: [653] },
  { f: 660, ...frameOn(TIT, { headW: 0.62, yaw: -8, low: 4, frameY: 0.44 }), move: 5 },
  { f: 690, ...frameTwo(TIT, C2, { headW: 0.24, yaw: 8, low: 6 }), move: 8 },
  { f: 760, pos: [0.0, 1.5, 5.2], look: [0.0, 1.6, -3.0], fov: 46, dist: 8.2, move: 14 },
  { f: 829, pos: [3.8, 1.2, 4.2], look: [-0.5, 1.3, -3.0], fov: 46, dist: 7.6, move: 12 },
  { f: 902, ...frameTwo([0.2, 0, -1.9], COLL, { headW: 0.24, yaw: -10, low: 6 }), move: 10 },
  { f: 960, ...frameOn(COLL, { headW: 0.38, yaw: -14, low: 8 }), move: 8 },
  { f: 1000, ...frameOn(TIT, { headW: 0.36, yaw: 10, low: 12, frameY: 0.44, dutch: 3 }), move: 8, punch: [1011, 1055] },
  { f: 1090, pos: [TR, 1.7, 5.2], look: [TR, 1.2, -4], fov: 44, dist: 9, cut: true },
  { f: 1150, ...frameOn(VES_T, { headW: 0.3, yaw: 12, low: 12 }), move: 12 },
  { f: 1186, ...frameTwo([TR - 0.6, 0, -1.6], [TR + 1.2, 0, -1.6], { headW: 0.24, yaw: -8, low: 6 }), move: 8 },
  { f: 1220, ...frameTwo([-6.4, 0, -0.2], [-5.0, 0, 0.6], { headW: 0.27, yaw: 10, low: 6 }), cut: true },
  { f: 1269, ...JARCAM, cut: true },
  { f: 1400, ...JARCAM, move: 10 },
  { f: 1450, ...frameOn([FOUL[0], 0, FOUL[2]], { headW: 0.34, yaw: 14, low: 6 }), move: 10 },
  { f: 1530, pos: [-0.5, 1.5, -0.2], look: [-1.3, 1.45, -2.3], fov: 36, dist: 2.3, move: 8, punch: [1535] },
  { f: 1628, ...frameOn(VES_T, { headW: 0.36, yaw: -6, low: 10 }), cut: true },
  { f: 1700, ...frameTwo(TIT_T, VES_T, { headW: 0.2, yaw: 0, low: 4 }), move: 10 },
  { f: 1764, pos: [TR - 0.1, 1.6, 4.6], look: [TR - 0.1, 1.55, -1.4], fov: 40, dist: 6, move: 12 },
  { f: 1822, ...frameOn(TIT_T, { headW: 0.5, yaw: 8, low: 4, frameY: 0.44 }), move: 8 },
  { f: 1847, ...frameOn(TIT_T, { headW: 0.62, yaw: 4, low: 2, frameY: 0.44 }), move: 5, punch: [1850] },
  { f: 1873, ...frameOn(VES_T, { headW: 0.5, yaw: -8, low: 12, frameY: 0.44 }), move: 6 },
  { f: 1934, ...JARCAM, cut: true },
  { f: 2000, ...pc(0), cut: true },
  { f: 2040, ...pc(0), move: 14 },
];
const slowK = (K) => K.map((k) => (k.move ? { ...k, move: Math.round(k.move * 0.6) } : k));
const CAMS_ = slowK(CAMS);
const base = (f) => (f >= 106 && f < 196 ? CRANE(f) : calm(CAMS_, f));
const TRS = [[196, 'push', 1], [290, 'whip', 1], [358, 'whip', -1], [1090, 'whip', 1], [1220, 'whip', -1], [1269, 'drop', 1], [1628, 'whip', 1], [1934, 'whip', -1], [2000, 'push', 1]];
export const camAt = (f) => {
  for (const [b, type, dir] of TRS) if (f >= b - 8 && f < b + 6) return transition(type, base(b - 9), base(b + 6), f, b - 8, 14, { dir });
  const c = base(f);
  return f >= 653 && f < 665 ? shake(c, f, 653, 0.04, 10) : f >= 1847 && f < 1859 ? shake(c, f, 1847, 0.05, 12) : c;
};
export const dofAt = (f) => { const C = camAt(f); const d = C.dist ?? Math.hypot(C.pos[0] - C.look[0], C.pos[1] - C.look[1], C.pos[2] - C.look[2]); return { focus: d, cinf: (f >= 106 && f < 196) || (f >= 829 && f < 902) || (f >= 1090 && f < 1150) ? 0 : 3 }; };

// ---------- effets 3D ----------
export const envAt = (f) => {
  const e = { motes: 0.12 };
  if (f >= 1450 && f < 1560) { const T0 = [1470, 1500, 1520]; e.spray = T0.filter((t) => f >= t && f < t + 40).map((t) => ({ at: [JARP[0] + 0.2, 1.7, JARP[2] + 0.5], n: 14, col: '#f4f0d0', r: 0.4, h: 0.6, t0: t })); }
  if (f >= 1970 && f < 2000) e.spray = [{ at: [JARP[0] + 0.1, 1.55, JARP[2] + 0.1], n: 10, col: '#ffe070', r: 0.3, h: 0.5, t0: 1988 }];
  if (f >= 1090 && f < 1269) e.sparks = [];
  return e;
};

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.vesp = { tunic: '#f4ecd4', toga: '#7a2a9a', skin: '#e6b48c', hat: 'laurier', hair: '#a6a29a', hatCol: '#a8b038', brows: '#a6a29a', stout: true, head: 1.1, belt: true, cuffs: '#d9a845' };
  O.titus = { tunic: '#e8803a', toga: '#fff4d8', skin: '#f2cca6', hair: '#3a2418', brows: '#3a2418', mop: 'quiff', head: 1.08, legs: 1.1, thin: true, belt: true };
  O.foul = { tunic: '#3f8ac8', skin: '#d9a27a', hair: '#2a1a14', brows: '#2a1a14', mop: 'mop', apron: true, moustache: '#2a1a14', head: 1.05 };
  O.scribe = { tunic: '#8a5aa8', skin: '#f0c8a0', hair: '#4a2a18', brows: '#4a2a18', mop: 'mop', cuffs: '#f4f1e6', thin: true };
  O.coll = { tunic: '#2fa89a', toga: '#f4e8c0', skin: '#c88a5a', hair: '#1a1210', brows: '#1a1210', mop: 'quiff', belt: true, head: 1.05 };
  O.m1 = { tunic: '#c8312c', skin: '#e8b890', hair: '#4a2a18', brows: '#4a2a18', mop: 'spiky', moustache: '#4a2a18', stout: true };
  O.m2 = { tunic: '#e8b030', skin: '#a8764a', hair: '#1a1210', brows: '#1a1210', mop: 'mop', beard: '#1a1210' };
  O.sold = { ...O.legion, spear: false, shield: false, cape: '#b8322f' };
  O.work = { tunic: '#d8704a', skin: '#d9a27a', hair: '#2a1a14', brows: '#2a1a14', mop: 'spiky', apron: true };
  O.c1 = { tunic: '#7a5aa0', skin: '#f0c8a0', hair: '#8a4a2a', brows: '#8a4a2a', mop: 'mop' };
  O.c2 = { tunic: '#e87aa8', skin: '#c88a5a', hair: '#2a1a14', brows: '#2a1a14', mop: 'quiff' };
  O.c3 = { tunic: '#f2c230', skin: '#e8b890', hair: '#4a2a18', brows: '#4a2a18', mop: 'spiky', moustache: '#4a2a18' };
  O.c4 = { tunic: '#3fb0b8', skin: '#a8764a', hair: '#1a1210', brows: '#1a1210', mop: 'mop' };
  O.friend = { tunic: '#9ac04a', skin: '#e8b890', hair: '#6a4a2a', brows: '#6a4a2a', mop: 'quiff', head: 1.0 };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ground: pos[1], ...extra });
const life = (f, seed, o = {}) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), tilt: q(I.tilt, 0), headTilt: q(I.headTilt, 0), ...o }; };
const step = (f, k = 0.08) => q((f * k) % 1, 2);
const inR = (f, a, b) => f >= a && f < b;

export const actorsAt = (f, T) => {
  const out = [], push = (who, seed, o, pos, ex = {}) => out.push(R_(T, who, life(f, seed, o), pos, ex));
  const laughB = (k = 0.5) => ({ dy: Math.abs(Math.sin(f * k)) * 0.03, roll: Math.sin(f * k) * 0.04, marks: false });

  // --- accroche (0-105) + fin (2000-2097) : la pièce sous le nez de Titus
  if (f < 106 || f >= 2000) {
    const end = f >= 2000;
    push('titus', 3, { expr: end ? (f < 2060 ? 'shock' : 'dazed') : 'shock', L: 'head', R: 'hip', look: 0.8 }, TIT_H, { s: 1.05, roll: Math.sin(f * 0.3) * 0.02 });
    push('vesp', 7, { expr: 'smug', L: 'hip', R: 'point', look: -0.8, headTilt: 5 }, VES_H, { s: 1.0, flip: true });
  }
  // --- rome (106-195) : la rue, les passants
  if (inR(f, 106, 196)) {
    push('vesp', 7, { expr: 'proud', L: 'hip', R: 'point', look: 0.5, headTilt: 4 }, [1.6, 0, -1.4], { s: 1.0 });
    push('scribe', 11, { expr: 'smile', L: 'hang', R: 'show', holdR: 'paper', look: 0.6 }, [0.3, 0, -1.2], { s: 0.95 });
    const x1 = lerp(-5, -1.5, ramp(f, 106, 196)); push('c1', 20, { expr: 'smile', L: 'hang', R: 'hang', look: 0.4, step: step(f, 0.07), marks: false }, [x1, 0, 0.6], { s: 0.92, marks: false });
    const x2 = lerp(6, 2.5, ramp(f, 106, 196)); push('c3', 21, { expr: 'neutral', L: 'hip', R: 'hang', look: -0.4, step: step(f, 0.07) }, [x2, 0, 1.1], { s: 0.92, flip: true, marks: false });
    const x3 = lerp(-6, -3.4, ramp(f, 106, 196)); push('c4', 22, { expr: 'smile', L: 'hang', R: 'hang', look: 0.4, step: step(f, 0.07) }, [x3, 0, -1.6], { s: 0.92, marks: false });
    push('foul', 5, { expr: 'smile', L: 'hang', R: 'show', holdR: 'woolSale', look: -0.4 }, [lerp(4.5, 1.8, ramp(f, 106, 196)), 0, -2.0], { s: 0.95, flip: true, marks: false });
  }
  // --- jarre (196-289) : PLANT, le foulon passe près de la jarre
  if (inR(f, 196, 290)) {
    const k = E.smooth(ramp(f, 196, 262));
    push('foul', 5, { expr: 'determined', L: 'hang', R: 'show', holdR: 'woolSale', look: -0.8, step: k < 1 ? step(f, 0.08) : 0 }, [lerp(2.8, FOUL[0], k), 0, FOUL[2]], { s: 0.95, flip: true, marks: false });
    push('c1', 20, { expr: 'pained', L: 'hang', R: 'hang', look: -0.6, step: step(f, 0.07) }, [lerp(3.4, 0.2, ramp(f, 196, 290)), 0, -1.0], { s: 0.92, flip: true, marks: false });
  }
  // --- caisses vides (290-357) : trésor
  if (inR(f, 290, 358)) push('vesp', 7, { expr: f < 322 ? 'nervous' : 'determined', ...posesAt([[290, 'shrug', 'shrug'], [322, 'chin', 'hip']], f), look: 0.7 }, VES_T, { s: 1.0 });
  // --- l'édit (358-534)
  if (inR(f, 358, 535)) {
    push('vesp', 7, { expr: f < 464 ? 'scheming' : 'smug', ...posesAt([[358, 'hip', 'point'], [464, 'hip', 'cross']], f), look: -0.7, headTilt: 4 }, VES_E, { s: 1.0, flip: true });
    push('scribe', 11, { expr: 'determined', L: 'hang', R: 'show', holdR: 'paper', look: 0.8 }, SCR, { s: 0.95, ...(f % 12 < 6 ? { dy: 0.012 } : {}) });
    if (f >= 440) out.push(...crowd(T, f, { center: [0.3, 0, -2.6], n: 6, w: 5.5, d: 1.2, seed: 3, outfits: ['c1', 'c2', 'c3', 'c4'], exprs: ['pained', 'nervous', 'pained'], arms: ['head', 'hang', 'hang', 'up'] }));
  }
  // --- le moqueur (535-689)
  if (inR(f, 535, 690)) {
    const tx = f < 578 ? { expr: 'laugh', L: 'belly', R: 'point', look: 0.8, ...laughB(0.5) } : f < 653 ? { expr: 'smug', ...posesAt([[578, 'belly', 'point'], [640, 'hip', 'point']], f), look: 0.8, headTilt: 5 } : { expr: 'laugh', L: 'belly', R: 'belly', look: 0.7 };
    push('titus', 3, tx, TIT, { s: 1.05, ...(f >= 653 ? laughB(0.55) : {}) });
    push('vesp', 7, { expr: f < 653 ? 'deadpan' : 'smug', L: 'hip', R: 'cross', look: -0.7 }, VES, { s: 1.0, flip: true });
  }
  // --- montée 1 : tout le monde rigole, le pari (690-828), les files (829-901)
  if (inR(f, 690, 829)) {
    push('titus', 3, { expr: f < 760 ? 'laugh' : 'sly', L: 'belly', R: 'show', holdR: 'coin', look: -0.8, headTilt: 5 }, TIT, { s: 1.05, ...(f < 760 ? laughB(0.5) : {}) });
    push('friend', 14, { expr: 'grin', L: 'hang', R: 'show', holdR: 'coin', look: 0.8 }, C2, { s: 0.95, flip: true });
    out.push(...crowd(T, f, { center: [1.2, 0, -2.8], n: 9, w: 9, d: 1.6, seed: 5, outfits: ['c1', 'c2', 'c3', 'c4', 'm1', 'm2'], exprs: ['laugh', 'grin', 'laugh'], cheer: 1 }));
  }
  if (inR(f, 829, 902)) {
    const n = 2 + Math.floor((f - 829) / 16);
    const who = ['m1', 'c3', 'm2', 'c1', 'c2', 'c4'];
    for (let i = 0; i < Math.min(n, 6); i++) push(who[i], 30 + i, { expr: i % 2 ? 'nervous' : 'pained', L: i % 2 ? 'hip' : 'hang', R: 'hang', look: -0.7, step: ramp(f, 829, 850) < 1 && i === 0 ? step(f, 0.07) : 0 }, [0.5 + i * 1.3, 0, -1.9 + (i % 2) * 0.35], { s: 0.92, flip: true, marks: false });
    push('coll', 40, { expr: 'smug', L: 'hip', R: 'show', holdR: 'coin', look: 0.8 }, COLL, { s: 1.0 });
  }
  // --- montée 2 : les marchands râlent mais paient (902-1000), Titus insiste (1000-1089)
  if (inR(f, 902, 1000)) {
    const pay = f > 950;
    push('m1', 31, { expr: 'pained', L: 'hang', R: pay ? 'reach' : 'shrug', holdR: pay ? 'coin' : undefined, look: -0.8, headTilt: -4 }, [0.2, 0, -1.9], { s: 1.0, flip: true, ...(pay ? {} : tremble(f, 0.01, 3)) });
    push('m2', 32, { expr: 'stubborn', L: 'cross', R: 'cross', look: -0.7 }, [1.5, 0, -2.0], { s: 0.95, flip: true });
    push('coll', 40, { expr: 'smug', L: 'hip', R: pay ? 'reach' : 'show', holdR: pay ? undefined : 'coin', look: 0.8 }, COLL, { s: 1.0 });
  }
  if (inR(f, 1000, 1090)) {
    push('titus', 3, { expr: f < 1040 ? 'stubborn' : 'sly', ...posesAt([[1000, 'cross', 'cross'], [1011, 'shrug', 'shrug'], [1050, 'cross', 'cross']], f), look: -0.4, headTilt: 5 }, [0.2, 0, -0.8], { s: 1.05 });
    push('m1', 31, { expr: 'pained', L: 'hang', R: 'hang', look: -0.8 }, [-1.7, 0, -0.8], { s: 1.0, flip: true });
  }
  // --- montée 3 : les coffres débordent, les soldats payés, la route (1090-1268)
  if (inR(f, 1090, 1220)) {
    push('vesp', 7, { expr: f < 1170 ? 'smile' : 'proud', ...posesAt([[1090, 'up', 'up'], [1150, 'hip', 'show']], f), look: -0.3, headTilt: 4 }, VES_T, { s: 1.0, ...(f < 1150 ? { dy: Math.abs(Math.sin(f * 0.3)) * 0.04 } : {}) });
    if (f >= 1170) { push('sold', 50, { expr: 'grin', L: 'hang', R: 'reach', look: 0.6 }, [TR + 1.2, 0, -1.6], { s: 1.0, flip: true }); push('coll', 40, { expr: 'smug', L: 'hip', R: 'show', holdR: 'coin', look: -0.8 }, [TR - 0.6, 0, -1.6], { s: 1.0 }); }
  }
  if (inR(f, 1220, 1269)) {
    const k = f % 30 < 15;
    push('work', 60, { expr: 'determined', L: 'lift', R: 'lift', look: 0.6, ...(k ? {} : {}) }, [-6.4, 0, -0.2], { s: 0.95, dy: k ? 0.03 : 0, roll: 0.05 });
    push('work', 61, { expr: 'grin', L: 'carry', R: 'carry', look: -0.6 }, [-5.0, 0, 0.6], { s: 0.95, flip: true });
    push('sold', 50, { expr: 'proud', L: 'hip', R: 'hip', look: -0.4 }, [-3.6, 0, -0.4], { s: 1.0, flip: true });
  }
  // --- « Tu vois, » (1269-1627) : la jarre, le foulon (même cadre que 196)
  if (inR(f, 1269, 1628)) {
    const dip = inR(f, 1470, 1535), clean = f >= 1535;
    push('foul', 5, { expr: clean ? 'grin' : 'determined', ...posesAt([[1269, 'hang', 'show'], [1450, 'hang', 'reach'], [1535, 'hang', 'up']], f), holdR: clean ? 'woolPropre' : 'woolSale', look: -0.8 }, FOUL, { s: 0.95, flip: true, marks: false, ...(dip ? { dy: Math.sin((f - 1470) * 0.3) * 0.03 } : {}) });
    if (f >= 1330) push('c1', 20, { expr: 'smile', L: 'hang', R: 'hang', look: -0.6 }, [0.6, 0, -1.2], { s: 0.92, flip: true, marks: false });
  }
  // --- le résultat (1628-1933) : trésor, la pièce sous le nez
  if (inR(f, 1628, 1934)) {
    const phase = f < 1717 ? 0 : f < 1873 ? 1 : 2;
    const vexp = f < 1717 ? 'proud' : f < 1873 ? 'smug' : 'proud';
    push('vesp', 7, { expr: vexp, L: 'hip', R: f < 1717 ? 'show' : 'point', holdR: f < 1717 ? 'coin' : undefined, look: f < 1700 ? 0.2 : -0.8, headTilt: 4, ...posesAt([[1628, 'hip', 'show'], [1717, 'hip', 'point'], [1873, 'hip', 'cross']], f) }, VES_T, { s: 1.0, flip: f >= 1700 });
    if (f >= 1700) {
      const sn = inR(f, 1822, 1847), no = f >= 1847;
      push('titus', 3, { expr: no ? (f < 1873 ? 'shock' : 'dazed') : sn ? 'squint' : 'suspicious', L: no ? 'head' : 'hip', R: 'hip', look: 0.7, headTilt: sn ? 6 : 0 }, TIT_T, { s: 1.05, ...(sn ? { dy: Math.abs(Math.sin(f * 0.7)) * 0.015 } : {}) });
    }
  }
  // --- retour sur la jarre (1934-1999) : la pièce tombe dans la jarre
  if (inR(f, 1934, 2000)) {
    push('foul', 5, { expr: 'grin', L: 'hang', R: 'up', holdR: 'woolPropre', look: -0.8 }, FOUL, { s: 0.95, flip: true, marks: false });
  }
  return out;
};
export const fxAt = (f, T) => [];
