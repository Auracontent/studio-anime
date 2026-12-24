// « Un puits brûle comme une torche, et cet homme y apporte une bombe » (Histoire vraie, Sahara) — 45,6 s, 30 fps, 1368 images. Cadres calés sur phrases.json (whisper).
// Monde : web/world.js (puits à l'origine, flamme le long de +y, bulldozer qui avance vers +x, abri de sable x = -41, bulle bougie x = 300).
// Héros : le conducteur (combinaison turquoise, casque blanc). Moqueur : l'ouvrier moustachu à casquette verte. Figurants : 2 ouvriers.
// Plant : bulldozer à long bras et fût rouge (phrase 5, image 244) -> retour (image 709) : même cadre relatif au bulldozer, fût au bout du bras près de la flamme.
import { M as E, frameOn, frameTwo, lerp, ramp, clamp, idle, blinkAt, q, calm, transition, shake, posesAt, run } from '../motion.js';
import { mood, blendMood } from '../moods.js';
import { FH, ARM } from './world.js';
export const FPS = 30, TOTAL = 1368, DECK = 0;
export const LOOP = true;
export const CHAR3 = true;
export const SHOTS = [
  ['hook', 0], ['bombe', 47], ['sahara', 104], ['flamme', 149], ['bull', 244], ['fut', 298], ['moq', 357], ['cri', 400], ['engin', 473], ['jets', 516],
  ['abri', 597], ['pari', 652], ['plant', 709], ['bouclier', 757], ['recule', 782], ['inquiet', 817], ['tuvois', 856], ['onde', 937], ['bougie', 1036], ['boom', 1146], ['silence', 1171],
  ['bouche', 1219], ['fin', 1273],
].map(([id, a], i, arr) => ({ id, a, b: (arr[i + 1]?.[1] ?? TOTAL) - 1 }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const inR = (f, a, b) => f >= a && f < b;
const sm = (f, a, b) => E.smooth(ramp(f, a, b));

// ---------- lumière ----------
const DORE = mood('dore'), JOUR = mood('jour'), SOIR = mood('soir'), EXPL = mood('explication');
export const BEATS = [['accroche', 0], ['decor', 47], ['moqueur', 357], ['montees', 473], ['explication', 856], ['resultat', 1146]];
export const lightFor = (S, f) => {
  if (f < 40) return DORE;
  if (f < 110) return blendMood(DORE, JOUR, ramp(f, 40, 110));
  if (f < 473) return JOUR;
  if (f < 856) return blendMood(JOUR, SOIR, ramp(f, 473, 820) * 0.7);
  if (f < 886) return blendMood(blendMood(JOUR, SOIR, 0.7), EXPL, ramp(f, 856, 886));
  if (f < 1146) return EXPL;
  if (f < 1180) return blendMood(EXPL, DORE, ramp(f, 1146, 1180));
  return DORE;
};

// ---------- le bulldozer avance vers la flamme ----------
const KB = [[0, -48, 0], [244, -42, 0], [357, -38.6, 0], [597, -33, 0], [709, -15.8, 1], [782, -15.6, 0], [817, -18.0, 1]];
export const BX = (f) => { if (f <= KB[0][0]) return KB[0][1]; for (let i = 1; i < KB.length; i++) if (f <= KB[i][0]) { const [a, x0] = KB[i - 1], [b, x1, sm_] = KB[i], u = ramp(f, a, b); return lerp(x0, x1, sm_ ? E.smooth(u) : u); } return KB[KB.length - 1][1]; };
const DRV = (f) => [BX(f) - 0.9, 2.12, 0];

export const worldAt = (f) => {
  const S = { bx: BX(f), flame: 1 };
  S.hot = f < 520 ? 0.12 : f < 757 ? 0.12 + 0.35 * sm(f, 520, 757) : 0.47 + 0.5 * sm(f, 757, 815);
  S.jets = inR(f, 497, 1146) ? sm(f, 497, 520) : 0;
  S.drum = f < 1148;
  S.air = inR(f, 870, 1036) ? sm(f, 870, 900) * (1 - sm(f, 1020, 1036)) : 0;
  S.airDir = f < 937 ? 1 : -1;
  S.ring = inR(f, 955, 1036) ? ((f - 955) % 40) / 39 : 0;
  S.bub = f >= 1036 && f < 1146;
  S.candle = f < 1110 ? 1 : 1 - sm(f, 1110, 1118);
  S.blow = inR(f, 1052, 1112) ? sm(f, 1052, 1062) : 0;
  S.smokeOut = f >= 1112 ? ramp(f, 1112, 1146) : 0;
  if (f >= 1148) S.flame = 1 - sm(f, 1148, 1160);
  S.boom = f >= 1146 ? ramp(f, 1146, 1180) : 0;
  return S;
};

// ---------- caméras ----------
const HOOK = { pos: [-10, 3.2, 17.5], look: [0, 13.5, 0], fov: 58, dist: 20 };
const MOQ_A = [-31, 0, -4.5], MOQ_S = [-40.2, 0, -7.4], W1_S = [-42.6, 0, -7.0], W2_S = [-38.2, 0, -7.0];
const HERO_G = [-12.5, 0, 10.5];
const bullCam = (f, o = [9.2, 2.4, 34], l = [9.2, 3.2, 0], fov = 50) => { const b = BX(f); return { pos: [b + o[0], o[1], o[2]], look: [b + l[0], l[1], l[2]], fov, dist: o[2] }; };
const CAMS = [
  { f: 0, ...HOOK, creep: 0.0015 },
  { f: 47, rel: 1, cut: 1, ...bullCam(47, [-13, 3.2, 8.5], [3, 3.4, 0], 48), move: 6, creep: 0.001 },
  { f: 104, cut: 1, pos: [-42, 8, 52], look: [-16, 11, 0], fov: 56, dist: 54, cut: 1, creep: 0.0008 },
  { f: 149, cut: 1, pos: [7, 0.9, 20], look: [0, 9, 0], fov: 58, dist: 20, move: 10, creep: 0.001 },
  { f: 244, rel: 1, cut: 1, ...bullCam(244, [7.5, 2.6, 40], [7.5, 3.5, 0], 44), move: 10, creep: 0.0004 },
  { f: 298, rel: 1, ...bullCam(298, [ARM + 4, 2.2, 7.0], [ARM, 2.3, 0], 46), cut: 1, creep: 0.0008 },
  { f: 357, ...frameOn(MOQ_A, { headW: 0.4, yaw: -16, low: 6 }), glide: 14 },
  { f: 400, ...frameOn(MOQ_A, { headW: 0.6, yaw: -8, low: 4, frameY: 0.42 }), move: 6, punch: [406] },
  { f: 473, rel: 1, ...frameOn(DRV(473), { headW: 0.34, yaw: -32, low: 6 }), move: 8 },
  { f: 516, rel: 1, ...bullCam(516, [ARM - 1, 3.0, 15], [ARM, 3.4, 0], 50), glide: 16 },
  { f: 597, ...frameTwo([-34, 0, -4.5], [-39, 0, -6.5], { headW: 0.15, yaw: 8, low: 4 }), glide: 20, creep: 0.001 },
  { f: 652, ...frameTwo(MOQ_S, W2_S, { headW: 0.2, yaw: 6, low: 8 }), move: 8, punch: [670] },
  { f: 709, rel: 1, cut: 1, ...bullCam(709, [7.5, 2.6, 40], [7.5, 3.5, 0], 44), move: 10, creep: 0.0004 },
  { f: 757, rel: 1, ...bullCam(757, [ARM + 3.5, 2.8, 6.0], [ARM + 1, 2.8, 0], 44), glide: 22, creep: 0.0012 },
  { f: 782, rel: 1, ...bullCam(782, [ARM - 1.5, 2.8, 22], [ARM - 2, 3.0, 0], 50), glide: 14, creep: 0.0006 },
  { f: 817, ...frameOn(DRV(817), { headW: 0.5, yaw: -20, low: 0, frameY: 0.42, dutch: 4 }), glide: 14, punch: [832] },
  { f: 856, ...frameOn(HERO_G, { headW: 0.26, yaw: -34, low: 8 }), glide: 14, creep: 0.0008 },
  { f: 937, ...frameOn(HERO_G, { headW: 0.22, yaw: -44, low: 6 }), move: 10, punch: [958] },
  { f: 1036, cut: 1, ...frameTwo([299.4, 0, 1.4], [301, 0, 0.4], { headW: 0.24, yaw: 8, low: 4 }), move: 10 },
  { f: 1146, cut: 1, pos: [-14, 4, 17], look: [-6.5, 5.5, 0], fov: 56, dist: 18, move: 6, creep: 0.0012 },
  { f: 1171, pos: [-30, 6, 54], look: [-8, 8, 0], fov: 56, dist: 54, glide: 26, creep: 0.0006 },
  { f: 1219, cut: 1, ...frameOn(MOQ_S, { headW: 0.6, yaw: -6, low: 4, frameY: 0.42 }), move: 8, punch: [1224] },
  { f: 1273, ...frameTwo([-6.4, 0, 12.6], [-0.8, 0, 12.6], { headW: 0.17, yaw: 0, low: 3 }), cut: 1, creep: 0.0008 },
];
const baseRaw = (f) => {
  const c = calm(CAMS, f); let k = CAMS[0]; for (const K of CAMS) if (f >= K.f) k = K;
  if (k.rel) { const dx = BX(f) - BX(k.f); c.pos = [c.pos[0] + dx, c.pos[1], c.pos[2]]; c.look = [c.look[0] + dx, c.look[1], c.look[2]]; }
  return c;
};
const base = (f) => {
  let k = CAMS[0]; for (const K of CAMS) if (f >= K.f) k = K;
  if (k.glide && f < k.f + k.glide) {
    const A = baseRaw(k.f - 1), B = baseRaw(k.f + k.glide), t = E.smooth(ramp(f, k.f, k.f + k.glide));
    return { ...B, pos: A.pos.map((v, i) => lerp(v, B.pos[i], t)), look: A.look.map((v, i) => lerp(v, B.look[i], t)), fov: lerp(A.fov, B.fov, t), roll: lerp(A.roll || 0, B.roll || 0, t), dist: lerp(A.dist ?? 5, B.dist ?? 5, t) };
  }
  return baseRaw(f);
};
const TRS = [[47, 'whip', 1], [104, 'push', 1], [149, 'rise', 1], [244, 'whip', -1], [298, 'push', 1], [709, 'push', 1], [1036, 'push', 1], [1146, 'whip', 1], [1219, 'push', 1], [1273, 'rise', -1]];
export const camAt = (f) => {
  for (const [b, type, dir] of TRS) if (f >= b - 6 && f < b + 5) return transition(type, base(b - 7), base(b + 5), f, b - 6, 11, { dir });
  let c = base(f);
  if (f < 47) c = { ...c, pos: [c.pos[0] + f * 0.05, c.pos[1], c.pos[2] - f * 0.04] };           // l'accroche bouge déjà
  if (f >= 817 && f < 832) c = shake(c, f, 817, 0.03, 12);
  if (f >= 1146 && f < 1175) c = shake(c, f, 1146, 0.7, 28);
  if (f >= 1144 && f < 1152) c = { ...c, flash: f < 1146 ? 0.4 : 1 - ramp(f, 1146, 1152) };
  return c;
};
export const dofAt = (f) => { const C = camAt(f); const id = shotAt(f).id; const wide = ['sahara', 'flamme', 'silence', 'boom', 'hook', 'fin', 'abri', 'bull', 'plant'].includes(id); return { focus: C.dist ?? 8, cinf: wide ? 0.5 : 3, near: 1.4 }; };

// ---------- effets 3D ----------
export const envAt = (f) => {
  const E_ = { motes: 0.03, wind: [-1.5, 0] };
  if (f < 1148) {
    E_.embers = [{ at: [0, 5, 0], rate: 22, col: '#ffb040' }];
    E_.sparks = [{ at: [0, 3.6, 0], rate: 24, speed: 7 }];
    E_.smoke = [{ at: [-1, FH * 0.9, 0], rate: 2.5, size: 6, rise: 2, col: '#2a2420' }];
  } else {
    E_.spray = [{ at: [BX(1148) + ARM + 0.5, 2, 0], f0: 1147, n: 260, power: 12, col: '#e8c890' }];
    E_.smoke = [{ at: [BX(1148) + ARM + 0.5, 1.5, 0], f0: 1147, f1: 1195, rate: 14, size: 8, rise: 1.2, col: '#f4f1e6' }, { at: [0, 4, 0], f0: 1155, rate: 2, size: 2.4, rise: 0.7, col: '#f0ece4' }];
  }
  return E_;
};

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.cond = { tunic: '#1fb0a8', skin: '#8a5a38', hat: 'hardhat', hatCol: '#f4f1e6', brows: '#1c1210', belt: '#3a2a22', buttons: true, pattern: 'stripes', patternCol: '#f2c230', head: 1.08, legs: 0.98 };
  O.moq = { tunic: '#e0b020', skin: '#f0c8a0', cap: '#3a6a3a', moustache: '#2b211c', brows: '#2b211c', lapels: true, buttons: true, stout: true, head: 1.1, legs: 0.92 };
  O.ouvA = { tunic: '#8ab82a', skin: '#c98b62', hair: '#2b211c', brows: '#1c1210', mop: 'quiff', thin: true, head: 1.06, legs: 1.05 };
  O.ouvB = { tunic: '#3a5ad8', skin: '#e8b890', hat: 'hardhat', hatCol: '#f4f1e6', brows: '#3a2416', stout: true, head: 1.06 };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I_ = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I_.bob, 3), tilt: q(I_.tilt, 0), headTilt: q(I_.headTilt, 0), ...o }; };
const talk = (f, a, b) => (f >= a && f < b ? { talk: true } : {});

export const actorsAt = (f, T) => {
  const out = [];
  const A = (who, seed, o, pos, ex = {}) => out.push(R_(T, who, life(f, seed, o), pos, { ground: pos[1], ...ex }));
  const alt = (n) => Math.floor(f / n) % 2;
  // ---------- le conducteur, aux commandes du bulldozer, de 0 à 856 ----------
  if (f < 856) {
    const ex = f < 70 ? 'determined' : f < 782 ? 'determined' : 'nervous';
    A('cond', 3, { expr: ex, L: 'carry', R: 'carry', look: 0.9, ...(f >= 782 && f < 800 ? { headTilt: 3 } : {}) }, DRV(f), { s: 1.0 });
  }
  // ---------- un ouvrier regarde la flamme (échelle) ----------
  if (inR(f, 104, 244)) A('ouvA', 21, { expr: f < 149 ? 'shock' : 'shock', L: 'hang', R: 'point', look: 0.9 }, f < 149 ? [-24, 0, 14] : [4.4, 0, 15.2], { s: 1.0 });
  if (inR(f, 104, 149)) A('ouvB', 22, { expr: 'nervous', L: 'cheek', R: 'hang', look: 0.9 }, [-27, 0, 15], { s: 1.0 });
  // ---------- le moqueur : le long du chemin, puis à l'abri ----------
  if (inR(f, 244, 300)) A('moq', 7, { expr: 'smug', L: 'cross', R: 'cross', look: 0.8, headTilt: 3 }, MOQ_A, { s: 0.95 });
  if (inR(f, 357, 400)) A('moq', 7, { expr: 'smug', L: 'cross', R: 'cross', look: 0.8, headTilt: 3 }, MOQ_A, { s: 0.95 });
  if (inR(f, 400, 473)) A('moq', 7, { expr: f < 447 ? 'laugh' : 'grin', ...posesAt([[400, 'cross', 'cross'], [404, 'cheek', 'point'], [447, 'belly', 'point']], f), look: 0.8, headTilt: 4, ...talk(f, 402, 473) }, MOQ_A, { s: 0.95 });
  if (inR(f, 473, 597)) A('moq', 7, { expr: 'laugh', L: 'belly', R: 'point', look: 0.8, headTilt: 3 }, MOQ_A, { s: 0.95 });
  if (inR(f, 473, 597)) A('ouvB', 22, { expr: 'nervous', L: 'hang', R: 'cheek', look: 0.8 }, [-28, 0, -3.2], { s: 1.0 });
  if (inR(f, 597, 652)) {                                                       // les équipes courent à l'abri (vers -x)
    const r = run(f, 597, 3.6), d = Math.min(r.dist, 10);
    const go = (who, seed, x0, z0, x1, z1, off) => A(who, seed, { expr: 'shock', L: 'flail', R: 'flail', wv: q(f * 0.5 + off, 1), step: q(r.step + off * 0.1, 2), run: true, tilt: r.tilt, look: -0.8 }, [lerp(x0, x1, clamp(d / 10)), 0, lerp(z0, z1, clamp(d / 10))], { s: 1.0, dy: r.bob });
    go('moq', 7, -31, -4.5, -40.2, -7.4, 0); go('ouvB', 22, -28, -3.2, -38.2, -7.0, 1.2); go('ouvA', 21, -33.5, -2.4, -42.6, -7.0, 2.4);
  }
  if (inR(f, 652, 709)) {                                                       // le pari, dans l'abri
    A('moq', 7, { expr: 'smug', ...posesAt([[652, 'cross', 'cross'], [668, 'show', 'point']], f), holdL: f >= 668 ? 'paper' : undefined, look: 0.7, headTilt: 4, ...talk(f, 652, 694) }, MOQ_S, { s: 0.95 });
    A('ouvB', 22, { expr: 'nervous', L: 'cheek', R: 'hang', look: 0.9 }, W2_S, { s: 1.0 });
    A('ouvA', 21, { expr: 'pained', L: 'head', R: 'hang', look: 0.9 }, W1_S, { s: 1.0 });
  }
  if (inR(f, 709, 856)) {                                                       // les équipes regardent depuis l'abri (arrière-plan)
    A('moq', 7, { expr: 'sly', L: 'cross', R: 'cross', look: 0.9 }, MOQ_S, { s: 0.95 });
  }
  // ---------- explication : le conducteur à pied, devant le puits ----------
  if (inR(f, 856, 1036)) A('cond', 3, { expr: f < 937 ? 'grin' : 'proud', ...posesAt([[856, 'hip', 'point'], [937, 'show', 'point']], f), look: 0.9 }, HERO_G, { s: 1.0 });
  if (inR(f, 1036, 1146)) A('cond', 3, { expr: 'whistle', L: 'hip', R: 'hip', look: 0.9, headTilt: 3, ...(f < 1112 ? { talk: true } : {}) }, [299.4, 0, 1.4], { s: 1.0 });
  // ---------- résultat : le moqueur bouche bée ----------
  if (inR(f, 1146, 1219)) A('moq', 7, { expr: 'shock', ...posesAt([[1146, 'cross', 'cross'], [1152, 'head', 'head']], f), look: 0.9 }, MOQ_S, { s: 0.95 });
  if (inR(f, 1219, 1273)) A('moq', 7, { expr: f < 1262 ? 'shock' : 'dazed', L: 'head', R: 'head', look: 0.4 }, MOQ_S, { s: 0.95 });
  if (inR(f, 1219, 1273)) A('ouvB', 22, { expr: 'laugh', L: 'belly', R: 'point', look: 0.7 }, W2_S, { s: 1.0 });
  if (inR(f, 1273, 1368)) {
    A('cond', 3, { expr: f < 1330 ? 'grin' : 'proud', L: 'hip', R: 'up', look: 0.8 }, [-3.6, 0, 13], { s: 1.0 });
    A('ouvA', 21, { expr: 'laugh', L: alt(12) ? 'up' : 'wave', R: 'up', look: 0.6 }, [-6.4, 0, 12.6], { s: 1.0 });
    A('ouvB', 22, { expr: 'grin', L: 'wave', R: alt(14) ? 'up' : 'cheek', look: 0.6 }, [-0.8, 0, 12.6], { s: 1.0 });
  }
  return out;
};
export const fxAt = () => [];
