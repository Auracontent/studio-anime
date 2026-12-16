// « La coupole de Florence » (Histoire vraie, 72 s, 30 fps, 2161 images). Cadres calés sur phrases.json (whisper).
// Héros : Filippo (tunique rouge, bonnet). Secondaires : l'expert moqueur (violet) et le chef de chantier (orange). Figurants : ouvriers, experts assis, enfants.
// Plant : les briques posées de travers, en épi (images 673-761, cadre CAMK) -> retour 1422-1606 (même cadre CAMK, l'anneau se verrouille).
import { M as E, frameOn, frameTwo, lerp, lerp3, ramp, clamp, idle, blinkAt, q, calm, transition, shake, posesAt, crane, run, tremble } from '../motion.js';
import { beatMood } from '../moods.js';
import { domeAt, NR, RIN, PL, INT_Y } from './world.js';
export const FPS = 30, TOTAL = 2161, DECK = 0;
export const LOOP = true;
export const BEATS = [['accroche', 0], ['decor', 141], ['moqueur', 461], ['montees', 762], ['explication', 1422], ['resultat', 1786]];
export const SHOTS = [
  ['hook', 0], ['hero', 87], ['trou', 141], ['chiffre', 218], ['siecle', 275], ['echafaud', 336], ['bois', 383], ['moqueur', 461], ['oiseau', 548], ['commence', 604], ['plant', 673],
  ['murs', 762], ['machine', 803], ['boeufs', 851], ['bloc', 905], ['courbe', 948], ['pari', 1010], ['chaises', 1067], ['grimpent', 1144], ['penche', 1187], ['rienbouge', 1231],
  ['chef', 1286], ['tas', 1343], ['regarde', 1422], ['coince', 1535], ['ronde', 1606], ['cercle', 1696], ['porte', 1734], ['anneau', 1786], ['seize', 1882], ['ferme', 1941],
  ['parieurs', 1972], ['siecles', 2043], ['final', 2105],
].map(([id, a], i, arr) => ({ id, a, b: (arr[i + 1]?.[1] ?? TOTAL) - 1 }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
export const lightFor = (S, f) => beatMood(BEATS, f, TOTAL, { decor: 'jour' });
const sm = (f, a, b) => E.smooth(ramp(f, a, b));
const inR = (f, a, b) => f >= a && f < b;

// ---------- l'avancement du dôme (anneaux posés) ----------
const RK = [[0, 6.6], [140, 7.0], [141, 0], [603, 0], [640, 0.6], [761, 1.0], [802, 5], [947, 8], [1066, 9], [1230, 11], [1421, 11.3], [1785, 11.5], [1881, 14]];
const ringsAt = (f) => { let i = 0; for (let k = 0; k < RK.length; k++) if (f >= RK[k][0]) i = k; const a = RK[i], b = RK[i + 1]; if (!b || (a[0] === 140 && b[0] === 141)) return a[1]; return lerp(a[1], b[1], ramp(f, a[0], b[0])); };
export const topAt = (f) => domeAt(clamp(ringsAt(f) / NR));
const PLK = (f, z = 0) => { const t = topAt(f); return [t.r + 1.15, t.y, z]; };          // un point sur la planche de travail
const HW = [9.5, 0, 0.6], MQ = [9.3, 0, -1.4], EX2 = [9.0, 0, 1.6];                   // chemin de ronde, côté « public »
const AN = (a, r) => [r * Math.sin((a * Math.PI) / 180), 0, r * Math.cos((a * Math.PI) / 180)];
const FOREMAN = AN(335, 10.6);
const FO = PL.forest, WA = PL.wall, MA = PL.mach, RO = PL.ronde, IN = PL.inter, ST = PL.stack;
const HERO_FO = [FO[0], 0, FO[2] - 1], HERO_MA = [MA[0] - 1.2, 0, MA[2] + 6.5];
const CHAIRP = [[8.6, 3.6], [9.6, 1.4], [9.4, -2.0]];

// ---------- états du monde ----------
export const worldAt = (f) => {
  const S = { rings: ringsAt(f), plank: true };
  if (f >= 1941) S.lantern = sm(f, 1941, 1962);
  S.scaf = inR(f, 336, 385) ? ramp(f, 346, 385) : -1;
  S.label = inR(f, 218, 275);
  if (S.label) S.arr = [['y', [-7.2, 1.4, 2.4], [7.2, 1.4, 2.4], sm(f, 226, 250)], ['y', [7.2, 1.4, 2.4], [-7.2, 1.4, 2.4], sm(f, 226, 250)]];
  if (inR(f, 548, 604)) { const t = ramp(f, 548, 596); S.bird = [lerp(-6, 7, t), 3.6 + 1.4 * Math.sin(t * 5) + 0.6, lerp(1.4, -1.2, t)]; }
  if (inR(f, 673, 762)) S.brick = ramp(f, 700, 735);
  if (inR(f, 1422, 1606)) { S.brick = 1.001; }
  if (inR(f, 1422, 1606)) S.lock = sm(f, 1432, 1500);
  S.ox = f * 0.012 * (inR(f, 803, 905) ? 1 : 0) + (f >= 905 ? 905 * 0.012 : 0);
  S.mblock = lerp(1, 5.6, ramp(f, 803, 905));
  if (inR(f, 905, 948)) S.block = lerp(-24, 1.2, E.smooth(ramp(f, 905, 946)));
  S.chairs = f >= 1067 ? sm(f, 1067, 1105) : 0;
  S.pile = f >= 1286 && f < 1422;
  S.ladder = inR(f, 1144, 1231);
  if (inR(f, 1535, 1606)) { const b = sm(f, 1545, 1575); S.arr = [['b', [WA[0] - 1.4, 3.4, WA[2] + 0.3], [WA[0] - 1.4, 2.1, WA[2] + 0.3], b], ['b', [WA[0] + 0.2, 3.4, WA[2] + 0.3], [WA[0] + 0.2, 2.1, WA[2] + 0.3], b], ['b', [WA[0] + 1.8, 3.4, WA[2] + 0.3], [WA[0] + 1.8, 2.1, WA[2] + 0.3], b],
    ['y', [WA[0] - 2.2, 1.9, WA[2] + 0.3], [WA[0] - 1.0, 1.9, WA[2] + 0.3], sm(f, 1565, 1590)], ['y', [WA[0] + 2.9, 1.9, WA[2] + 0.3], [WA[0] + 1.7, 1.9, WA[2] + 0.3], sm(f, 1565, 1590)]]; }
  if (inR(f, 1734, 1786)) { S.stack = sm(f, 1736, 1770) * 3 + 0.001; const b = sm(f, 1750, 1770); S.arr = [['b', [ST[0], 4.2, ST[2]], [ST[0], 3.0, ST[2]], b], ['y', [ST[0] + 2.4, 1.6, ST[2]], [ST[0] + 1.8, 1.6, ST[2]], b], ['y', [ST[0] - 2.4, 1.6, ST[2]], [ST[0] - 1.8, 1.6, ST[2]], b]]; }
  return S;
};

// ---------- caméras ----------
const CAMK = { pos: [WA[0] + 0.9, 3.0, WA[2] + 2.5], look: [WA[0] + 0.9, 2.9, WA[2]], fov: 42, dist: 2.5 };   // le plant : mur d'épi, bord du dessus (plant et retour : même cadre)
const hp = (f) => PLK(f, -0.8), hh = (f) => PLK(f, 0.8);
const CAMS = [
  { f: 0, pos: [11.4, 7.0, 3.4], look: [6.2, 6.4, 0.2], fov: 52, dist: 6, punch: [48] },
  { f: 87, ...frameOn(PLK(87, 0.8), { headW: 0.4, yaw: 62, low: 6, frameY: 0.42 }), move: 8 },
  { f: 141, pos: [-30, 42, 44], look: [0, -4, 0], fov: 48, dist: 70, cut: true },
  { f: 218, pos: [0.5, 22, 7.5], look: [0, -4, 0], fov: 50, dist: 24, move: 14 },
  { f: 275, ...frameOn(HW, { headW: 0.34, yaw: 76, low: 6 }), move: 12 },
  { f: 336, pos: [13.6, 3.4, 0.6], look: [8.6, 4.0, -3.0], fov: 52, dist: 7, move: 8 },
  { f: 383, ...frameTwo(HERO_FO, [FO[0] + 2.0, 0, FO[2] - 0.4], { headW: 0.30, yaw: -6, low: 4 }), cut: true },
  { f: 461, ...frameOn(MQ, { headW: 0.42, yaw: 72, low: 8 }), cut: true, punch: [505] },
  { f: 530, ...frameOn(MQ, { headW: 0.62, yaw: 70, low: 4, frameY: 0.42 }), move: 6 },
  { f: 548, ...frameTwo(MQ, HW, { headW: 0.26, yaw: 78, low: 8 }), move: 8 },
  { f: 604, ...frameTwo(hp(604), hh(604), { headW: 0.28, yaw: 70, low: 8 }), move: 10 },
  { ...CAMK, f: 673, cut: true },
  { f: 762, pos: [12.8, 1.2, 3.2], look: [4.0, 5.2, 0], fov: 58, dist: 10, cut: true },
  { f: 803, ...frameOn(HERO_MA, { headW: 0.34, yaw: 8, low: 6 }), cut: true },
  { f: 851, pos: [MA[0] + 4, 4.5, MA[2] + 11], look: [MA[0] + 3.5, 4.5, MA[2]], fov: 50, dist: 11, move: 10 },
  { f: 905, pos: [-8.6, 1.8, 2.4], look: [-14.5, -5, 0], fov: 60, dist: 9, cut: true },
  { f: 948, ...frameTwo(MQ, EX2, { headW: 0.26, yaw: 70, low: 18 }), cut: true },
  { f: 1010, ...frameTwo(MQ, EX2, { headW: 0.30, yaw: 80, low: 6 }), move: 8, punch: [1030] },
  { f: 1067, pos: [15.0, 1.7, 0.4], look: [8.6, 1.5, 0.4], fov: 54, dist: 7, move: 10 },
  { f: 1110, ...frameOn([CHAIRP[1][0], 0, CHAIRP[1][1]], { headW: 0.40, yaw: 78, low: 6, sit: true }), move: 8 },
  { f: 1144, pos: [12.8, 0.6, -0.6], look: [4.4, 6.5, 0.1], fov: 58, dist: 9, cut: true },
  { f: 1187, pos: [10.4, 1.0, 0.2], look: [3.0, 9.6, 0], fov: 62, dist: 9, roll: 5, move: 6 },
  { f: 1231, ...frameTwo([CHAIRP[0][0], 0, CHAIRP[0][1]], [CHAIRP[2][0], 0, CHAIRP[2][1]], { headW: 0.22, yaw: 80, low: 8 }), cut: true, punch: [1245] },
  { f: 1286, ...frameOn(FOREMAN, { headW: 0.42, yaw: -25, low: 6 }), cut: true },
  { f: 1343, ...frameOn(FOREMAN, { headW: 0.16, yaw: -25, low: 4, frameY: 0.6 }), move: 14 },
  { ...CAMK, f: 1422, cut: true },
  { f: 1535, pos: [WA[0] + 0.5, 2.3, WA[2] + 5.2], look: [WA[0] + 0.3, 2.2, WA[2]], fov: 44, dist: 5.2, move: 8 },
  { f: 1606, ...frameOn([RO[0], 0, RO[2] - 1], { headW: 0.2, yaw: 0, low: 6, frameY: 0.5 }), cut: true },
  { f: 1696, ...frameOn([RO[0], 0, RO[2] - 1], { headW: 0.24, yaw: 8, low: 8, frameY: 0.5 }), move: 8 },
  { f: 1734, pos: [ST[0] + 0.5, 2.3, ST[2] + 6.2], look: [ST[0], 2.0, ST[2]], fov: 40, dist: 6.2, cut: true },
  { f: 1786, pos: [12.4, 1.4, 4.6], look: [2.4, 7.0, 0], fov: 62, dist: 12, cut: true },
  { f: 1882, pos: [-28, 34, 40], look: [0, 2, 0], fov: 48, dist: 56, cut: true },
  { f: 1941, pos: [5.0, 15.4, 5.6], look: [0, 12.2, 0], fov: 52, dist: 7, cut: true },
  { f: 1972, ...frameTwo([IN[0] - 2.0, 0, IN[2] + 0.5], [IN[0] + 0.4, 0, IN[2] + 0.7], { headW: 0.34, yaw: 0, low: 22, frameY: 0.7 }), cut: true },
  { f: 2043, pos: [-26, 30, 36], look: [0, 4, 0], fov: 50, dist: 50, cut: true },
  { f: 2105, ...frameTwo([9.4, 0, 0.8], [9.4, 0, -1.0], { headW: 0.28, yaw: 70, low: 8 }), cut: true },
];
const TRS = [[141, 'rise', 1], [203, 'whip', 1], [383, 'whip', -1], [461, 'whip', 1], [673, 'push', 1], [762, 'whip', 1], [803, 'whip', -1], [851, 'push', 1], [905, 'whip', 1], [948, 'rise', 1], [1286, 'whip', -1],
  [1422, 'push', 1], [218, 'push', 1], [275, 'push', 1], [1144, 'whip', 1], [1231, 'push', 1], [1606, 'whip', 1], [1734, 'whip', -1], [1786, 'whip', 1], [1882, 'rise', 1], [1941, 'push', 1], [1972, 'whip', 1], [2043, 'whip', -1], [2105, 'push', 1]];
const CRN = (f) => crane([0, -6, 0], f, 141, 78, { from: { r: 46, h: 30, yaw: -30, lookUp: -8 }, to: { r: 20, h: 11, yaw: 22, lookUp: -8 }, fov: 50 });
const CRN2 = (f) => crane([0, 3, 0], f, 2043, 62, { from: { r: 52, h: 34, yaw: -35, lookUp: 0 }, to: { r: 30, h: 16, yaw: -10, lookUp: 5 }, fov: 50 });
const pre = (f) => (f >= 141 && f < 218 ? CRN(f) : f >= 2043 && f < 2105 ? CRN2(f) : calm(CAMS, f));
export const camAt = (f) => {
  for (const [b, type, dir] of TRS) if (f >= b - 5 && f < b + 5) { const c = transition(type, pre(b - 6), pre(b + 5), f, b - 5, 10, { dir }); return b === 1882 ? { ...c, flash: Math.max(0, 1 - Math.abs(f - b) / 5) } : c; }
  let c = pre(f);
  if (f >= 336 && f < 385) c = shake(c, f, 346, 0.03, 40);
  if (inR(f, 1187, 1231)) c = shake(c, f, 1187, 0.012, 44);
  if (inR(f, 1941, 1965)) c = shake(c, f, 1950, 0.04, 14);
  return c;
};
export const dofAt = (f) => { const C = camAt(f), id = shotAt(f).id; const wide = ['trou', 'chiffre', 'murs', 'bloc', 'seize', 'siecles', 'machine', 'boeufs', 'ronde', 'cercle', 'anneau', 'grimpent', 'penche', 'hook'].includes(id); return { focus: C.dist ?? 5, cinf: wide ? 0 : 3, near: 1.4 }; };

// ---------- effets 3D ----------
export const envAt = (f) => {
  const E_ = { motes: 0.04 }, sp = [];
  const t = topAt(f);
  if (inR(f, 0, 141) || inR(f, 604, 1422) || inR(f, 1786, 1882)) sp.push({ at: [t.r + 0.6, t.y + 0.3, 0], f0: 0, f1: TOTAL, rate: 2, col: '#e8c8a0', speed: 0.8, size: 0.06 });
  if (inR(f, 346, 390)) E_.spray = [{ at: [RIN - 1, 4, -3.2], f0: 352, f1: 380, rate: 40, col: '#a8764a', speed: 3, size: 0.2 }];
  if (inR(f, 1187, 1231)) sp.push({ at: [t.r, t.y, 0], f0: 1187, f1: 1231, rate: 6, col: '#d8c8b0', speed: 0.5, size: 0.08 });
  if (inR(f, 1941, 1990)) sp.push({ at: [0, 13, 0], f0: 1950, f1: 1990, rate: 20, col: '#ffe8a0', speed: 2.4, size: 0.1 });
  if (sp.length) E_.sparks = sp;
  if (inR(f, 803, 905)) E_.smoke = [{ at: [MA[0] + 2, 0.6, MA[2] + 1], f0: 803, f1: 905, rate: 6, col: '#d8c8a8', size: 0.9 }];
  return E_;
};

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.fil = { tunic: '#d63a2e', skin: '#e8b890', hat: 'bonnet', hatCol: '#b8322a', hair: '#5a3a28', brows: '#3a2418', belt: '#3a2a22', buttons: true, head: 1.04, legs: 1.0 };
  O.exp1 = { tunic: '#7a3aa8', skin: '#f0d0b0', hat: 'chapeauplume', hatCol: '#5a2a6a', moustache: '#2b211c', brows: '#2b211c', lapels: '#e8c24a', buttons: true, medals: 2, thin: true, legs: 1.12, head: 1.0 };
  O.exp2 = { tunic: '#2f9a5a', skin: '#c98b62', hat: 'toque', hatCol: '#2f9a5a', beard: '#d8d0c0', brows: '#d8d0c0', stout: true, sash: '#f2c230', head: 1.05, legs: 0.92 };
  O.exp3 = { tunic: '#2f8aa8', skin: '#f0c8a0', hat: 'bonnet', hatCol: '#1f6a88', moustache: '#8a8a90', brows: '#8a8a90', lapels: '#f4f1e6', pattern: 'vstripes', patternCol: '#f4f1e6', head: 1.0 };
  O.chef = { tunic: '#f08a2a', skin: '#d8a070', hat: 'paille', moustache: '#4a2a1a', brows: '#4a2a1a', apron: '#e8d8b0', stout: true, head: 1.06, legs: 0.92 };
  O.ouv1 = { tunic: '#2f6fd0', skin: '#e8b890', hat: 'bonnet', hatCol: '#e8d8a0', hair: '#3a2418', brows: '#3a2418', apron: '#c8b890', head: 1.0 };
  O.ouv2 = { tunic: '#f2c230', skin: '#c98b62', hat: 'paille', hair: '#1c1412', brows: '#1c1412', thin: true, head: 1.0, legs: 1.1 };
  const kc = ['#e8483a', '#2f7ae0', '#f2c230', '#9a5ad8', '#ff8ab0', '#4ac8c0'], kh = ['#4a2a1a', '#1c1412', '#c9742e', '#2a1c14', '#8a3a1c', '#3a2418'];
  kc.forEach((c, i) => { O['kid' + i] = { tunic: c, dress: i % 2 ? c : undefined, skin: ['#f0c8a0', '#c98b62', '#e8b890'][i % 3], hair: kh[i], mop: ['mop', 'spiky', 'quiff'][i % 3], brows: kh[i], head: 1.12, legs: 0.85 }; });
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), tilt: q(I.tilt, 0), headTilt: q(I.headTilt, 0), ...o }; };
export const actorsAt = (f, T) => {
  const out = [], id = shotAt(f).id, rings = ringsAt(f);
  const onPlank = ['hook', 'hero', 'commence', 'murs', 'penche', 'anneau'].includes(id);
  // ----- les ouvriers et Filippo sur la planche -----
  if (onPlank) {
    const heroP = PLK(f, 0.8), w1P = PLK(f, -0.8);
    const lay = f % 24 < 12;
    out.push(R_(T, 'fil', life(f, 3, { expr: id === 'hook' ? 'proud' : id === 'penche' ? 'determined' : 'determined', ...posesAt([[0, 'point', 'hip'], [87, 'hip', 'point'], [604, 'reach', 'hip'], [762, 'hip', 'point']], f), look: -0.6, headTilt: id === 'hero' ? 4 : 0 }), heroP));
    out.push(R_(T, 'ouv1', life(f, 11, { expr: id === 'penche' ? 'nervous' : 'determined', L: lay ? 'reach' : 'lift', R: 'reach', holdR: id === 'penche' ? undefined : 'tool', look: 0.3 }), w1P, id === 'penche' ? tremble(f, 0.02, 3) : {}));
  }
  if (id === 'trou') out.push(R_(T, 'fil', life(f, 3, { expr: 'determined', L: 'hip', R: 'point', look: -0.6 }), [HW[0] - 0.4, 0, HW[2] + 2.5], { s: 1.0 }));
  if (id === 'siecle') out.push(R_(T, 'fil', life(f, 3, { expr: 'squint', L: 'chin', R: 'hip', look: -0.8, headTilt: 2 }), HW));
  if (id === 'echafaud') {
    const w = inR(f, 346, 385) ? tremble(f, 0.03, 5) : {};
    out.push(R_(T, 'ouv1', life(f, 11, { expr: f < 346 ? 'nervous' : 'shock', L: 'head', R: 'head', look: -0.4 }), [10.2, 0, -3.2], w));
    out.push(R_(T, 'ouv2', life(f, 13, { expr: f < 346 ? 'nervous' : 'shock', L: 'up', R: 'head', look: -0.5 }), [10.6, 0, -1.6], w));
  }
  if (id === 'bois') {
    out.push(R_(T, 'fil', life(f, 3, { expr: f < 410 ? 'pained' : 'nervous', L: 'shrug', R: 'shrug', look: 0.5 }), HERO_FO));
    out.push(R_(T, 'ouv2', life(f, 13, { expr: 'nervous', L: 'hang', R: 'chin', look: -0.5 }), [FO[0] + 2.0, 0, FO[2] - 0.4]));
  }
  if (['moqueur', 'oiseau'].includes(id)) {
    const ex = f < 505 ? 'smug' : f < 530 ? 'sly' : 'laugh';
    out.push(R_(T, 'exp1', life(f, 7, { expr: ex, ...posesAt([[461, 'hip', 'point'], [505, 'belly', 'point'], [548, 'belly', 'up']], f), look: 0.6, headTilt: ex === 'laugh' ? 4 : 0 }), MQ, { s: 1.04 }));
    if (id === 'oiseau') out.push(R_(T, 'fil', life(f, 3, { expr: 'determined', ...posesAt([[548, 'reach', 'hip'], [580, 'lift', 'hip']], f), holdR: 'tool', look: -0.4 }), HW));
  }
  if (id === 'moqueur' && f < 548) out.push(R_(T, 'exp2', life(f, 9, { expr: 'smug', L: 'hip', R: 'hip', look: 0.6 }), [EX2[0] - 0.6, 0, EX2[2] + 0.8], { s: 0.95 }));
  if (id === 'machine') out.push(R_(T, 'fil', life(f, 3, { expr: 'proud', L: 'show', R: 'hip', holdL: 'paper', look: 0.4 }), HERO_MA));
  if (id === 'courbe' || id === 'pari') {
    out.push(R_(T, 'exp1', life(f, 7, { expr: id === 'pari' ? (f < 1030 ? 'sly' : 'smug') : 'suspicious', L: 'cross', R: id === 'pari' ? 'show' : 'cross', holdR: id === 'pari' ? 'coin' : undefined, look: -0.2 }), MQ));
    out.push(R_(T, 'exp2', life(f, 9, { expr: id === 'pari' ? 'grin' : 'squint', L: 'hip', R: id === 'pari' ? 'show' : 'chin', holdR: id === 'pari' ? 'coin' : undefined, look: 0.5 }), EX2));
  }
  if (['chaises', 'rienbouge'].includes(id)) {
    const sit = id === 'chaises', up = id === 'rienbouge' && f > 1245;
    const who = ['exp1', 'exp2', 'exp3'], ex = f < 1110 ? ['smug', 'grin', 'sly'] : up ? ['shock', 'shock', 'shock'] : ['smug', 'laugh', 'smug'];
    who.forEach((w, i) => { const c = CHAIRP[i]; out.push(R_(T, w, life(f, 7 + i * 2, { expr: ex[i], L: up ? 'head' : i === 1 ? 'belly' : 'hip', R: up ? 'up' : i === 0 ? 'cross' : 'hip', look: -0.5, sit: !up, seat: false }), [c[0] + 0.2, up ? 0 : 0.45, c[1]], { s: 1 })); });
    if (id === 'chaises') out.push(R_(T, 'chef', life(f, 15, { expr: 'nervous', L: 'hip', R: 'hip', look: 0.4 }), [9.8, 0, 4.6], { s: 0.9 }));
  }
  if (id === 'grimpent') {
    const t = ramp(f, 1146, 1186), top = PLK(f, 0);
    [['ouv1', 0], ['ouv2', 0.35]].forEach(([w, off], i) => { const u = clamp(t - off); const x = lerp(9.7, top[0] + 0.2, u), y = lerp(0, top[1], u); out.push(R_(T, w, life(f, 11 + i * 2, { expr: 'determined', L: 'reach', R: 'reach', step: (f * 0.045 + i * 0.5) % 1, look: -0.5 }), [x, y, 0.1 + 0.1 * i], { dy: Math.abs(Math.sin(f * 0.5 + i)) * 0.05 })); });
  }
  if (id === 'penche') out.push(R_(T, 'chef', life(f, 15, { expr: 'nervous', L: 'head', R: 'hip', look: -0.6 }), [9.6, 0, 1.4]));
  if (id === 'chef' || id === 'tas') out.push(R_(T, 'chef', life(f, 15, { expr: f < 1343 ? 'nervous' : 'pained', L: 'head', R: 'paper', holdR: 'paper', look: 0.5 }), FOREMAN, tremble(f, 0.01, 4)));
  if (id === 'regarde' || id === 'coince') {
    out.push(R_(T, 'fil', life(f, 3, { expr: 'smile', L: 'show', R: 'point', look: 0.2 }), [WA[0] - 2.4, 0, WA[2] + 1.6], { s: 1.0, ...(id === 'regarde' && f < 1520 ? {} : {}) }));
  }
  if (id === 'ronde' || id === 'cercle') {
    const ang = f * (id === 'cercle' ? 0.03 : 0.02), lean = id === 'cercle' ? 0.14 : 0.04;
    for (let i = 0; i < 6; i++) { const a = ang + (i / 6) * Math.PI * 2, x = RO[0] + 2.2 * Math.cos(a), z = RO[2] - 1 + 1.5 * Math.sin(a);
      out.push(R_(T, 'kid' + i, life(f, 21 + i, { expr: i % 2 ? 'laugh' : 'grin', L: 'reach', R: 'reach', look: 0 }), [x, 0, z], { s: 0.85, roll: (Math.cos(a) > 0 ? -1 : 1) * Math.sign(Math.cos(a)) * lean * Math.abs(Math.cos(a)) * (id === 'cercle' ? 1 : 0.3), dy: Math.max(0, Math.sin(f * 0.3 + i)) * 0.06 })); }
  }
  if (id === 'porte') out.push(R_(T, 'fil', life(f, 3, { expr: 'proud', L: 'show', R: 'point', look: -0.2 }), [ST[0] - 3.4, 0, ST[2] + 1.6]));
  if (id === 'anneau') out.push(R_(T, 'chef', life(f, 15, { expr: 'proud', L: 'up', R: 'fist', look: 0.4 }), [9.6, 0, 1.8]));
  if (id === 'parieurs') {
    const who = [['exp1', -2.4, 0], ['exp2', -0.2, 1], ['exp3', 2.0, 2]];
    who.forEach(([w, x, i]) => { const st = (f * 0.03 + i * 0.3) % 1; out.push(R_(T, w, life(f, 7 + i, { expr: f % 60 < 40 ? 'shock' : 'dazed', L: i === 1 ? 'hip' : 'hang', R: i === 0 ? 'up' : 'hang', look: 0, headTilt: -5, step: st }), [IN[0] + x + Math.sin(f * 0.03 + i) * 0.4, 0, IN[2] + 0.5 - ramp(f, 1972, 2043) * 0.8 + i * 0.35], { s: 1.0 })); });
  }
  if (id === 'final') {
    out.push(R_(T, 'fil', life(f, 3, { expr: 'proud', L: 'hip', R: 'point', look: -0.5 }), [9.4, 0, 0.8]));
    out.push(R_(T, 'ouv1', life(f, 11, { expr: 'grin', L: 'fist', R: 'hip', look: -0.4 }), [9.4, 0, -1.0]));
  }
  return out;
};
export const fxAt = () => [];
