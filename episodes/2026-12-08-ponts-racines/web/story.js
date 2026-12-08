// « Les ponts de racines » (Histoire vraie, Meghalaya) — 73,3 s, 30 fps, 2200 images. Cadres calés sur phrases.json (whisper).
// Monde : web/world.js. Gorge, rivière le long de z, pont de racines du héros en z = 0, pont de bambou du voisin en z = 2,6, gros plans à x = 3000 / 3200.
// Héros : le villageois khasi (chapeau tressé, tunique rouille ; cheveux blancs et moustache grise à la fin). Moqueur : le voisin (chemise moutarde, parasol rouge).
// Plant : le tronc de palmier creux avec la racine dedans (phrase 4, 396-471, cadre PALM_CAM) -> retour (1602-1712, MÊME cadre, tronc disparu, racines épaisses).
import { M as E, frameOn, frameTwo, clamp, lerp, ramp, idle, blinkAt, q, calm, transition, shake, hop, tremble, posesAt, crane, follow, crowd } from '../motion.js';
import { mood, blendMood } from '../moods.js';
import { DECK as BD, BANK, BAMBZ, MAC1, MAC2 } from './world.js';
export const FPS = 30, TOTAL = 2200, DECK = 0;
export const LOOP = true;
export const SHOTS = [
  { id: 'accroche', a: 0, b: 128 }, { id: 'gorge', a: 129, b: 273 }, { id: 'crue', a: 274, b: 371 }, { id: 'alors', a: 372, b: 395 }, { id: 'plant', a: 396, b: 471 },
  { id: 'guide', a: 472, b: 534 }, { id: 'construit', a: 535, b: 636 }, { id: 'siffle', a: 637, b: 707 }, { id: 'moqueur', a: 708, b: 761 }, { id: 'calme', a: 762, b: 809 },
  { id: 'cordes', a: 810, b: 872 }, { id: 'pourrit', a: 873, b: 935 }, { id: 'refait', a: 936, b: 1019 }, { id: 'parasol', a: 1020, b: 1125 }, { id: 'vingt', a: 1126, b: 1167 },
  { id: 'pied', a: 1168, b: 1248 }, { id: 'portent', a: 1249, b: 1316 }, { id: 'grossit', a: 1317, b: 1439 }, { id: 'soude', a: 1440, b: 1509 }, { id: 'avale', a: 1510, b: 1601 },
  { id: 'retour', a: 1602, b: 1712 }, { id: 'mousson', a: 1713, b: 1820 }, { id: 'emporte', a: 1821, b: 1872 }, { id: 'berge', a: 1873, b: 1969 }, { id: 'traverse', a: 1970, b: 2060 }, { id: 'fin', a: 2061, b: 2199 },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const inS = (f, id) => { const s = SHOTS.find((x) => x.id === id); return f >= s.a && f <= s.b; };

// ---------- lumière : jour chaud pour l'accroche, la pluie arrive au décor, jour revenu pour le moqueur, automne, doré, bleu pour l'explication, tempête, doré ----------
const JOUR = mood('jour'), SOIR = mood('soir'), TEMP = mood('tempete'), EXPL = mood('explication'), DORE = mood('dore');
export const lightFor = (S, f) => {
  if (f < 200) return JOUR;
  if (f < 274) return blendMood(JOUR, TEMP, 0.4 * ramp(f, 200, 250));
  if (f < 372) return blendMood(JOUR, TEMP, 0.4 + 0.3 * ramp(f, 274, 290));
  if (f < 762) return blendMood(blendMood(JOUR, TEMP, 0.7), JOUR, ramp(f, 372, 392));
  if (f < 1126) return blendMood(JOUR, SOIR, 0.75 * ramp(f, 762, 840));
  if (f < 1317) return blendMood(SOIR, DORE, ramp(f, 1126, 1146));
  if (f < 1713) return blendMood(DORE, EXPL, ramp(f, 1317, 1332));
  if (f < 1970) return blendMood(EXPL, TEMP, ramp(f, 1713, 1735));
  return blendMood(TEMP, DORE, ramp(f, 1970, 2010));
};

// ---------- places ----------
const HP = [-3.5, 0, 0.9];                 // le héros sur la rive gauche
const P1 = [-3.3, 0, 1.0];                 // plant / retour : même place
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const nbX = (f) => lerp(-3.3, 3.3, ramp(f, 637, 708));                     // le voisin traverse son pont en sifflant
const crossX = (f) => lerp(-3.4, 3.4, E.smooth(ramp(f, 1972, 2040)));      // le voisin traverse enfin
const heroX = (f) => lerp(-3.4, -0.5, E.smooth(ramp(f, 1170, 1242)));      // le héros pose le pied
const onDeck = (x) => BD * ramp(x, -3.25, -2.75);

// ---------- le monde à l'image f ----------
const bambAt = (f) => {
  if (f >= 274 && f < 372) return { build: 1, rot: 0.35, wash: ramp(f, 300, 354) };
  if (f >= 535 && f < 873) return { build: ramp(f, 540, 622), rot: 0, wash: 0 };
  if (f >= 873 && f < 936) return { build: 1, rot: ramp(f, 873, 925), wash: 0 };
  if (f >= 936 && f < 1020) return { build: ramp(f, 940, 1000), rot: 0, wash: 0 };
  if (f >= 1020 && f < 1822) return { build: ramp(f, 1022, 1052), rot: 0.1 * ramp(f, 1126, 1700), wash: 0 };
  if (f >= 1822 && f < 1880) return { build: 1, rot: 0.15, wash: ramp(f, 1822, 1868) };
  return null;
};
export const worldAt = (f) => {
  const S = { stage: f < 810 ? 0 : f < 1126 ? 0 : f < 1170 ? 2 : 2, reach: 1, palm: 1, palmRot: 0 };
  // racines : fines jusqu'à l'automne, moyennes (un an, minces cordes), épaisses après vingt ans
  S.stage = f < 762 ? 0 : f < 1126 ? 1 : 2;
  if (f >= 810 && f < 873) S.stage = 0;
  S.reach = f < 129 ? lerp(0.42, 0.62, ramp(f, 0, 128)) : f < 396 ? 0.62 : f < 472 ? lerp(0.62, 0.72, ramp(f, 400, 470)) : f < 535 ? lerp(0.72, 1, ramp(f, 472, 530)) : 1;
  S.palm = f < 1602 ? 1 : 1 - ramp(f, 1604, 1636);
  S.palmRot = ramp(f, 1602, 1630);
  const b = bambAt(f); if (b) S.bamb = b;
  if (f >= 1317 && f < 1510) { S.mac1 = true; S.grow = f < 1440 ? lerp(0.6, 1.15, ramp(f, 1317, 1439)) : 1.15; S.fuse = ramp(f, 1440, 1510); }
  if (f >= 1510 && f < 1602) { S.mac2 = true; S.swallow = ramp(f, 1515, 1595); }
  return S;
};

// ---------- caméras ----------
const AXIS = (z = 2.2, y = 1.3, x = -5.4) => ({ pos: [x, y, z], look: [1.0, 0.6, 0], fov: 44, dist: 7 });
const HOOK = { pos: [-5.0, 1.2, 3.4], look: [-2.7, 0.75, 0.3], fov: 44, dist: 4.6, roll: 3 };
const PALM_CAM = { pos: [-2.5, 1.05, 3.8], look: [-3.5, 0.6, 0.5], fov: 38, dist: 3.8 };
const CRANE = (f) => crane([0, 0.8, 0], f, 129, 145, { from: { r: 26, h: 11, yaw: -25, lookUp: 0.5 }, to: { r: 12, h: 2.6, yaw: 12, lookUp: 1.0 }, fov: 46 });
const CAMS = [
  { f: 0, ...HOOK },
  { f: 129, pos: [-9, 3.2, 12], look: [0, 0.8, 0], fov: 46, move: 12 },
  { f: 274, pos: [5, 2.3, 11.5], look: [-0.6, 0.3, 2.8], fov: 44, dist: 12 },
  { f: 372, ...frameOn(HP, { headW: 0.4, yaw: 12, low: 6, s: 0.9 }), move: 8 },
  { f: 396, ...PALM_CAM, move: 10 },
  { f: 472, ...AXIS(2.2, 1.2), move: 10 },
  { f: 535, pos: [-1.2, 1.5, 9.4], look: [-0.8, 0.7, 2.6], fov: 46, dist: 7 },
  { f: 585, pos: [1.0, 1.5, 9.4], look: [1.2, 0.7, 2.6], fov: 46, dist: 7, move: 14 },
  { f: 637, ...frameOn([-3.3, BD, BAMBZ], { headW: 0.3, yaw: 8, low: 14 }), move: 10 },
  { f: 708, ...frameOn([3.3, 0, BAMBZ], { headW: 0.4, yaw: -14, low: 8 }), move: 8, punch: [726] },
  { f: 726, ...frameOn([3.3, 0, BAMBZ], { headW: 0.62, yaw: -10, low: 4, frameY: 0.42 }), move: 6 },
  { f: 762, ...frameOn(HP, { headW: 0.36, yaw: 14, low: 4, s: 0.9 }), move: 8 },
  { f: 810, ...AXIS(1.8, 1.0, -4.9), move: 10 },
  { f: 873, pos: [1.2, 1.3, 6.6], look: [0.4, 0.5, BAMBZ], fov: 40, dist: 4.2, move: 10 },
  { f: 936, ...frameOn([3.6, 0, 3.0], { headW: 0.3, yaw: -18, low: 8 }), move: 10 },
  { f: 1020, ...frameOn([0, BD + 0.03, BAMBZ], { headW: 0.3, yaw: 6, low: 14, sit: true }), move: 10 },
  { f: 1126, pos: [-5.5, 1.6, 1.4], look: [0.4, 0.9, 0], fov: 46, dist: 6.5 },
  { f: 1168, ...frameOn([-3.2, 0, 0.9], { headW: 0.3, yaw: 8, low: 8, s: 0.9 }), move: 10 },
  { f: 1249, ...frameOn([-0.5, BD, 0], { headW: 0.34, yaw: 8, low: 12, s: 0.9 }), move: 8 },
  { f: 1317, pos: [MAC1[0], 0.3, 4.6], look: [MAC1[0], 0.25, 0], fov: 40, dist: 4.6 },
  { f: 1440, pos: [MAC1[0], 0.3, 3.6], look: [MAC1[0], 0.3, 0], fov: 40, dist: 3.6, move: 10 },
  { f: 1483, pos: [MAC1[0], 0.3, 3.6], look: [MAC1[0], 0.3, 0], fov: 40, dist: 3.6, punch: [1483], move: 6 },
  { f: 1510, pos: [MAC2[0] + 0.2, 1.3, 4.8], look: [MAC2[0] + 0.1, 1.2, 0], fov: 40, dist: 4.8 },
  { f: 1602, ...PALM_CAM },
  { f: 1713, ...AXIS(1.2, 1.6) },
  { f: 1821, pos: [5, 2.3, 11.5], look: [-0.5, 0.4, 2.8], fov: 44, dist: 12 },
  { f: 1873, ...frameOn([-3.8, 0, 3.1], { headW: 0.42, yaw: 12, low: 6 }), move: 8 },
  { f: 1970, ...frameOn([-3.4, BD, 0.3], { headW: 0.3, yaw: 8, low: 10 }) },
  { f: 2036, ...frameTwo([2.2, BD, 0.3], [3.5, 0, 0.5], { headW: 0.26, yaw: -10, low: 8 }), move: 10 },
  { f: 2061, ...HOOK, move: 14 },
];
const base = (f) => {
  if (inS(f, 'gorge')) return CRANE(f);
  if (inS(f, 'siffle')) return follow((g) => [nbX(g), BD, BAMBZ], f, { headW: 0.3, yaw: 8, low: 14, lag: 6, lead: 0.5 });
  if (inS(f, 'pied')) return follow((g) => [heroX(g), onDeck(heroX(g)), 0.5], f, { headW: 0.3, yaw: 8, low: 8, lag: 8, lead: 0.5, s: 0.9 });
  if (inS(f, 'traverse') && f < 2036) return follow((g) => [crossX(g), onDeck(crossX(g)), 0.3], f, { headW: 0.3, yaw: 8, low: 10, lag: 8, lead: 0.6 });
  return calm(CAMS, f);
};
const TRS = [[129, 'push', 1], [274, 'whip', 1], [396, 'push', 1], [535, 'whip', 1], [810, 'whip', -1], [873, 'whip', 1], [1126, 'rise', 1], [1317, 'push', 1], [1510, 'whip', 1], [1602, 'whip', -1], [1713, 'whip', 1], [1821, 'whip', 1], [2061, 'push', 1], [372, 'whip', -1], [472, 'whip', 1], [637, 'whip', -1], [708, 'whip', 1], [762, 'whip', -1], [936, 'whip', 1], [1020, 'whip', -1], [1168, 'whip', 1], [1873, 'whip', -1], [1970, 'whip', 1]];
export const camAt = (f) => {
  for (const [b, type, dir] of TRS) if (f >= b - 5 && f < b + 5) return transition(type, base(b - 6), base(b + 5), f, b - 5, 10, { dir });
  let c = base(f);
  if (f >= 300 && f < 340) c = shake(c, f, 300, 0.03, 40);
  if (f >= 1262 && f < 1276) c = shake(c, f, 1262, 0.02, 12);
  if (f >= 1745 && f < 1765) c = shake(c, f, 1745, 0.05, 20);
  if (f >= 1823 && f < 1865) c = shake(c, f, 1823, 0.07, 40);
  return c;
};
export const dofAt = (f) => { const C = camAt(f); const d = C.dist ?? Math.hypot(C.pos[0] - C.look[0], C.pos[1] - C.look[1], C.pos[2] - C.look[2]); const id = shotAt(f).id;
  return { focus: d, cinf: ['gorge', 'crue', 'mousson', 'emporte', 'construit', 'vingt', 'accroche'].includes(id) ? 1 : 3 }; };

// ---------- effets 3D ----------
export const envAt = (f) => {
  const E_ = { motes: 0.04 };
  const mac = f >= 1317 && f < 1602;
  // la rivière : calme turquoise au début, brune et haute en crue (274-371), calme, puis la mousson (1713-2035)
  const flood = f < 274 ? 0 : f < 372 ? ramp(f, 274, 300) * (1 - ramp(f, 350, 372)) : f < 1713 ? 0 : f < 2040 ? ramp(f, 1713, 1745) * (1 - ramp(f, 2000, 2040)) : 0;
  const rain = f < 200 ? 0 : f < 274 ? 0.4 * ramp(f, 200, 250) : f < 372 ? 0.9 : f < 392 ? 0.9 * (1 - ramp(f, 372, 392)) : f < 1713 ? 0 : f < 2040 ? 1 - 0.6 * ramp(f, 1970, 2040) : 0;
  if (rain > 0) E_.rain = rain;
  if (!mac) E_.sea = { y: lerp(-2.7, -1.15, flood), amp: lerp(0.14, 0.95, flood), col: flood > 0.05 ? '#a8794a' : '#4fb0a8', deep: flood > 0.05 ? '#6a4428' : '#2a6a78', foam: '#f4f8ee', foamAmt: 0.6 + flood, chop: 0.4 * flood, within: { c: [0, 0], rx: 3.6, rz: 90 } };
  if (flood > 0.2 && !mac) E_.wind = [-3, 1];
  if (f >= 1713 && f < 2000) E_.lightning = [1745, 1790, 1836, 1900];
  const spray = [];
  if (flood > 0.3 && !mac) for (let k = 0; k < 20; k++) { const f0 = Math.floor(f / 9) * 9 - k * 9; if (f - f0 >= 0 && f - f0 < 8) spray.push({ at: [(k % 2 ? -1.8 : 1.9), -1.2, -3 - (k % 5) * 3], f0, n: 8, power: 0.8, col: '#f4f8ee' }); }
  if (f >= 1840 && f < 1870) spray.push({ at: [lerp(-1, 1, ramp(f, 1840, 1870)), -1.4, BAMBZ + 2.5], f0: f - ((f - 1840) % 6), n: 10, power: 1.1, col: '#f4f8ee' });
  if (f >= 310 && f < 350) spray.push({ at: [lerp(-1, 1, ramp(f, 310, 350)), -1.4, BAMBZ + 2.0], f0: f - ((f - 310) % 6), n: 10, power: 1.0, col: '#f4f8ee' });
  if (spray.length) E_.spray = spray;
  return E_;
};

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.hero = { tunic: '#c8532a', skin: '#a8714a', hat: 'paille', hatCol: '#d8b868', hatBand: '#2f8f6a', brows: '#1c1412', moustache: '#2a1a12', belt: true, head: 1.05, legs: 0.95 };
  O.heroVieux = { ...O.hero, brows: '#e8e4dc', moustache: '#e8e4dc', stout: false, head: 1.05, hatBand: '#c8312c' };
  O.voisin = { tunic: '#e0a82a', skin: '#c98b62', hair: '#1c1412', mop: 'quiff', brows: '#1c1412', sash: '#2a62c8', belt: true, thin: true, legs: 1.08, head: 1.04 };
  O.v1 = { tunic: '#2f8f9a', skin: '#a8714a', hat: 'foulard', hatCol: '#e8742a', brows: '#1c1412', head: 1.05 };
  O.v2 = { tunic: '#8a4ab8', skin: '#c98b62', hair: '#1c1412', mop: 'mop', brows: '#1c1412', thin: true, head: 1.02 };
  O.v3 = { tunic: '#e8742a', skin: '#b07a52', hat: 'paille', hatCol: '#c8a050', hatBand: '#8a4ab8', brows: '#2a1a12', stout: true, head: 1.08, legs: 0.92 };
  O.v4 = { tunic: '#d8365a', skin: '#d8a070', hair: '#4a3020', mop: 'spiky', brows: '#3a2418', head: 1.03 };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), tilt: q(I.tilt, 0), headTilt: q(I.headTilt, 0), ...o }; };
const laugh = (f) => ({ dy: Math.abs(Math.sin(f * 0.5)) * 0.03, roll: Math.sin(f * 0.5) * 0.04, marks: false });

export const actorsAt = (f, T) => {
  const out = [];
  const push = (who, o, pos, ex = {}, seed = 3) => out.push(R_(T, who, life(f, seed, o), pos, { s: 0.92, ground: pos[1], ...ex }));
  const HERO = (o, pos = HP, ex = {}, who = 'hero') => push(who, { head: 1.05, look: 0.5, ...o }, pos, ex, 3);
  const NB = (o, pos, ex = {}) => push('voisin', { look: 0.2, ...o }, pos, ex, 5);
  const sh = shotAt(f).id;

  // 0-128 accroche : le héros tend la racine au-dessus de l'eau
  if (sh === 'accroche') HERO({ expr: 'determined', ...posesAt([[0, 'reach', 'reach'], [60, 'reach', 'lift']], f), look: 0.7 }, [-3.3, 0, 0.5], tremble(f, 0.006, 2));
  // 129-273 : la gorge, le héros tout petit sur la rive, il montre le ciel
  if (sh === 'gorge') HERO({ expr: f < 200 ? 'smile' : 'squint', ...posesAt([[129, 'hip', 'hip'], [190, 'hip', 'up']], f), look: 0.5 }, [-3.6, 0, 1.3], { s: 0.9 });
  // 274-371 : la crue emporte le pont de bambou
  if (sh === 'crue') HERO({ expr: f < 330 ? 'shock' : 'pained', L: 'head', R: 'head', look: 0.6 }, [-4.2, 0, 4.4], { ...(f >= 300 ? tremble(f, 0.012, 3) : {}), s: 0.95 });
  // 372-395 : « Alors lui » calme
  if (sh === 'alors') HERO({ expr: 'determined', L: 'hip', R: 'fist', look: 0.5 }, HP);
  // 396-471 : le plant, il glisse la racine dans le tronc creux
  if (sh === 'plant') HERO({ expr: 'determined', ...posesAt([[396, 'reach', 'reach'], [440, 'push', 'push']], f), look: 0.8 }, P1);
  // 472-534 : il guide la racine vers l'autre rive
  if (sh === 'guide') HERO({ expr: 'determined', L: 'push', R: 'push', look: 0.8 }, [-3.4, 0, 0.5], { dx: 0.03 * Math.sin(f * 0.15) });
  // 535-636 : le voisin cloue son pont ; au fond, le héros continue
  if (sh === 'construit') {
    const b = ramp(f, 540, 622), x = -3.3 + 6.7 * b;
    NB({ expr: 'smug', L: 'hip', R: f % 16 < 8 ? 'up' : 'reach', holdR: 'tool', look: 0.3 }, [x, BD + 0.02, BAMBZ], { dx: 0 });
    HERO({ expr: 'determined', L: 'reach', R: 'reach', look: 0.7 }, [-3.4, 0, -0.1], { s: 0.9 });
  }
  // 637-707 : il traverse en sifflant
  if (sh === 'siffle') NB({ expr: f < 672 ? 'smile' : 'grin', L: 'hip', R: 'hip', mark: 'note', look: 0.3, step: q((f * 0.06) % 1, 2) }, [nbX(f), BD + 0.02, BAMBZ], { dy: Math.abs(Math.sin(f * 0.35)) * 0.02 });
  // 708-761 : la réplique du moqueur, en gros plan
  if (sh === 'moqueur') NB({ expr: f < 724 ? 'smug' : 'laugh', L: 'hip', R: f > 705 ? 'point' : 'hip', look: -0.6, headTilt: 4 }, [3.3, 0, BAMBZ], f >= 726 ? laugh(f) : {});
  // 762-809 : le héros ne répond pas, il glisse une racine de plus
  if (sh === 'calme') HERO({ expr: 'determined', ...posesAt([[762, 'hang', 'reach'], [790, 'push', 'push']], f), look: 0.7 }, HP);
  // 810-872 : un an plus tard, de minces cordes ; le héros les touche
  if (sh === 'cordes') HERO({ expr: 'deadpan', L: 'hip', R: 'chin', look: 0.8 }, [-3.5, 0, 0.9]);
  // 873-935 : le bambou pourrit
  if (sh === 'pourrit') NB({ expr: f < 900 ? 'shock' : 'nervous', L: 'head', R: 'hip', look: -0.4 }, [1.6, 0, 4.0], tremble(f, 0.01, 4));
  // 936-1019 : il en refait un et prévient tout le village
  if (sh === 'refait') {
    NB({ expr: 'grin', L: 'up', R: f % 14 < 7 ? 'up' : 'point', look: 0.7 }, [3.6, 0, 3.0], { dy: Math.abs(Math.sin(f * 0.4)) * 0.03 });
    out.push(...crowd(T, f, { center: [6.2, 0, 3.6], n: 4, w: 2.6, d: 1.6, outfits: ['v1', 'v2', 'v3', 'v4'], exprs: ['shock', 'laugh', 'smile', 'grin'], seed: 7, s: 0.88 }));
  }
  // 1020-1125 : le troisième pont, il s'assoit au milieu avec un parasol
  if (sh === 'parasol') NB({ expr: f < 1060 ? 'smug' : 'sly', L: 'hip', R: 'show', holdR: 'parasol', sit: true, look: -0.2, headTilt: 3 }, [0, BD + 0.03, BAMBZ]);
  // 1126-1167 : vingt ans plus tard, le héros aux cheveux blancs devant le pont
  if (sh === 'vingt') HERO({ expr: 'proud', L: 'hip', R: 'hip', look: 0.7, headTilt: 3 }, HP, {}, 'heroVieux');
  // 1168-1248 : il pose le pied sur ses racines
  if (sh === 'pied') { const x = heroX(f), moving = f < 1244; HERO({ expr: f < 1215 ? 'nervous' : 'smile', L: 'hang', R: 'hang', look: 0.7, step: moving ? q((f * 0.05) % 1, 2) : 0 }, [x, onDeck(x), 0.5], { dy: moving ? Math.abs(Math.sin(f * 0.3)) * 0.02 : 0 }, 'heroVieux'); }
  // 1249-1316 : elles le portent : il saute dessus, ça tient
  if (sh === 'portent') HERO({ expr: f < 1280 ? 'shock' : 'laugh', L: 'up', R: 'up', look: 0.5 }, [-0.5, BD, 0.5], { ...hop(f, 1262, 0.14, 12), ...(f >= 1285 ? laugh(f) : {}) }, 'heroVieux');
  // 1602-1712 : retour du plant, même cadre, le héros vieux regarde
  if (sh === 'retour') HERO({ expr: f < 1650 ? 'squint' : 'proud', L: 'hip', R: f < 1650 ? 'chin' : 'show', look: 0.8 }, P1, {}, 'heroVieux');
  // 1713-1820 : la mousson ; le héros regarde, tranquille, sur la rive
  if (sh === 'mousson') HERO({ expr: 'deadpan', L: 'hip', R: 'hip', look: 0.7 }, [-3.8, 0, 1.2], { s: 0.9 }, 'heroVieux');
  // 1821-1872 : le pont du voisin part ; le voisin sur la berge
  if (sh === 'emporte') NB({ expr: 'shock', L: 'head', R: 'show', holdR: 'parasol', look: 0.7 }, [-4.0, 0, 3.0], tremble(f, 0.012, 3));
  // 1873-1969 : il est coincé sur la berge, parasol à la main
  if (sh === 'berge') NB({ expr: f < 1925 ? 'pained' : 'nervous', L: 'hang', R: 'show', holdR: 'parasol', look: 0.6, headTilt: 4 }, [-3.8, 0, 3.1], f < 1940 ? tremble(f, 0.01, 4) : {});
  // 1970-2060 : il traverse enfin sur le pont de racines ; le héros l'attend
  if (sh === 'traverse') {
    const x = crossX(f), moving = f < 2040;
    NB({ expr: f < 2010 ? 'nervous' : f < 2036 ? 'dazed' : 'shock', L: 'hang', R: 'show', holdR: 'parasol', look: 0.6, step: moving ? q((f * 0.05) % 1, 2) : 0 }, [x, onDeck(x), 0.3], { dy: moving ? Math.abs(Math.sin(f * 0.3)) * 0.02 : 0, ...(f >= 2040 ? tremble(f, 0.012, 2) : {}) });
    HERO({ expr: f < 2020 ? 'deadpan' : 'smile', L: 'hip', R: 'hip', look: -0.6 }, [3.6, 0, 0.6], { s: 0.9 }, 'heroVieux');
  }
  // 2061-2199 : la boucle : le héros à la place du début, les racines épaisses
  if (sh === 'fin') HERO({ expr: 'proud', L: 'hip', R: 'hip', look: 0.7, headTilt: 3 }, [-3.3, 0, 0.8], {}, 'heroVieux');
  return out;
};
export const fxAt = (f, T) => [];
