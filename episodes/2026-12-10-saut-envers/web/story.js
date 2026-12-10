// « Le saut à l'envers » (Histoire vraie, série La science qu'on peut voir) — 60,9 s, 30 fps, 1827 images. Cadres calés sur phrases.json (whisper).
// Héros : un lycéen au maillot rouge (cheveux bruns), qui saute le dos à la barre. Moqueur : les entraîneurs, les camarades et deux journaux (cartes en gros plan).
// Décors : stade du lycée (0), université (+120), finale (-120), plateau bleu d'explication (+240).
// Plant : le gros tapis de mousse bleu (399-499, cadre TAPIS) -> retour (1502-1598, MÊME cadre TAPIS : le tapis disparaît, le héros a peur).
import { M as E, frameOn, frameTwo, clamp, lerp, ramp, idle, blinkAt, q, calm, transition, shake, tremble, posesAt, crowd, crane, hop, popIn } from '../motion.js';
import { beatMood } from '../moods.js';
import { OX, BAR0 } from './world.js';
export const FPS = 30, TOTAL = 1827, DECK = 0;
export const LOOP = true;
export const SHOTS = [
  ['hook', 0], ['usa', 122], ['ventre', 175], ['lui', 249], ['tourne', 295], ['cambre', 324], ['dos', 358], ['tapis', 399], ['coach', 500], ['copains', 562],
  ['journal', 600], ['poisson', 691], ['continue', 781], ['cran', 817], ['retombe', 842], ['passe', 893], ['univ', 937], ['mexico', 972],
  ['expl0', 1042], ['enjambe', 1085], ['arc', 1185], ['tete', 1246], ['dos2', 1273], ['jambes', 1295], ['cg', 1320], ['fil', 1394],
  ['sans', 1502], ['danger', 1538], ['finale', 1599], ['franchit', 1634], ['record', 1676], ['plustard', 1715], ['sept', 1751], ['fin', 1800],
].map(([id, a], i, arr) => ({ id, a, b: (arr[i + 1]?.[1] ?? TOTAL) - 1 }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const inS = (f, id) => { const s = SHOTS.find((x) => x.id === id); return f >= s.a && f <= s.b; };
const smooth = E.smooth;

// ---------- lumière ----------
export const BEATS = [['accroche', 0], ['decor', 122], ['moqueur', 500], ['montees', 781], ['explication', 1042], ['resultat', 1599]];
export const lightFor = (S, f) => beatMood(BEATS, f, TOTAL, { montees: ['jour', 'soir'], resultat: 'dore' });

// ---------- le saut ----------
const S_HERO = 0.9, HCARD = 2.25 * 1.2, HH = HCARD * S_HERO;          // hauteur de la carte du héros (m)
const MAT_TOP = 0.92;
const JUMPS = {
  j0: { f0: -18, rest: 78 },                                               // accroche
  j1: { f0: 312 }, j2: { f0: 840, barY: BAR0 + 0.2 }, j3: { f0: 1808 },
  jc: { f0: 1630, ox: OX.C, barY: BAR0 + 0.4, rest: 30 },
};
/** état d'un sauteur à l'image f : { mode, x, y, z, roll, cx, cy } (pivot de la carte = pieds ; cx, cy = centre du corps) */
const jumpAt = (f, J) => {
  const o = { ox: 0, z: 0.2, x0: -2.4, x1: 2.4, barY: BAR0, matTop: MAT_TOP, dur: 48, rest: 12, stand: 14, run: 30, sx0: -8.4, zStart: 3.6, h: HH, rm: 1.57, ...J };
  const h = o.h, lieY = o.matTop + 0.42, peak = o.barY + 0.45, f0 = o.f0, d = f - f0, X = (x) => o.ox + x;
  const foot = (cx, cy, r) => ({ x: X(cx + Math.sin(r) * h / 2), y: cy - Math.cos(r) * h / 2, roll: r, cx: X(cx), cy });
  if (f < f0 - o.run) return { mode: 'pre', x: X(o.sx0), y: 0, z: o.zStart, roll: 0, cx: X(o.sx0), cy: h / 2 };
  if (d < 0) { const t = (f - (f0 - o.run)) / o.run, x = lerp(o.sx0, o.x0, t), z = o.z + (o.zStart - o.z) * (1 - t) * (1 - t); return { mode: 'run', x: X(x), y: 0, z, roll: 0, cx: X(x), cy: h / 2 }; }
  if (d <= o.dur) { const u = d / o.dur, cx = lerp(o.x0, o.x1, u), base = lerp(h / 2, lieY, u), cy = base + 4 * u * (1 - u) * (peak - (h / 2 + lieY) / 2), r = -o.rm * smooth(ramp(u, 0.05, 0.4)); return { mode: 'air', z: o.z, ...foot(cx, cy, r) }; }
  const dl = d - o.dur, lx = o.x1 - h / 2;
  if (dl <= o.rest) { const b = dl < 24 ? 0.26 * Math.exp(-dl / 5) * Math.abs(Math.sin(dl * 0.55)) : 0; return { mode: 'lie', z: o.z, ...foot(o.x1, lieY + b, -o.rm) }; }
  const k = smooth(ramp(dl, o.rest, o.rest + o.stand)), r = -o.rm * (1 - k);
  return { mode: k < 1 ? 'rise' : 'stand', z: o.z, x: X(o.x1 - h / 2), y: o.matTop, roll: r, cx: X(o.x1 - h / 2 + Math.sin(-r) * 0), cy: o.matTop + h / 2 };
};
// caméra qui suit un saut (gros plan sur le corps en vol)
const flyCam = (f, J, { d = 5.6, dx = -1.0, dy = 0.35, fov = 44, lead = 0.35 } = {}) => {
  const s = jumpAt(f, J), z = (J.z ?? 0.2);
  const look = [s.cx + lead, s.cy, z];
  return { pos: [look[0] + dx, look[1] + dy, z + d], look, fov, dist: d, roll: 2 };
};

// ---------- lieux ----------
const STAND_A = [-3.0, 0, 1.1];
const TAPIS = { pos: [2.5, 3.0, 8.2], look: [2.5, 0.75, 0], fov: 52, dist: 8.2, roll: 0 };
const hero0 = (f) => flyCam(f + 18, { ...JUMPS.j0, f0: 0 });                  // accroche (t = f + 18 depuis le saut)
const heroEnd = (f) => flyCam(f - 1808 + 18, { ...JUMPS.j3, f0: 18 });         // même cadre qu'à l'image 0 -> la boucle
const P2 = { z: 11.2, x0: -2.0, x1: 3.0, barY: 1.95, matTop: 0.55, h: 2.2, sx0: -7, zStart: 14, rm: 1.0 };
const PS1 = { ...P2, f0: 146 }, PS2 = { ...P2, f0: 192, z: 11.6 };
const OA = [2.3, MAT_TOP, 0.6];
const O_B = [OX.B - 3.4, 0, 1.4], O_C = OX.C;

// ---------- le monde à l'image f ----------
const barAt = (f) => f < 822 ? BAR0 : f < 838 ? lerp(BAR0, BAR0 + 0.2, E.easeOut(ramp(f, 822, 838))) : BAR0 + 0.2;
export const worldAt = (f) => {
  const S = { barA: barAt(f), matA: 1 };
  // le tapis disparaît (retour du plant)
  if (f >= 1524 && f < 1602) S.matA = 1 - smooth(ramp(f, 1524, 1536)); else if (f >= 1602 && f < 1630) S.matA = smooth(ramp(f, 1602, 1616));
  S.barC = BAR0 + 0.4; S.score = f >= 1678 ? 1 : 0;
  if (f >= 1678 && f < 1730) S.barW = Math.exp(-(f - 1678) / 14) * Math.sin((f - 1678) * 1.1) * 0.07;
  if (f >= 815 && f < 842) S.barWA = 0; if (f >= 893 && f < 935) S.barWA = Math.exp(-(f - 893) / 10) * Math.sin((f - 893) * 1.1) * 0.05;
  // journaux : arrivent d'un coup, devant la caméra
  const paper = (id, f0, f1) => { if (f < f0 || f >= f1) return null; const C = camAt(f), fw = [C.look[0] - C.pos[0], C.look[1] - C.pos[1], C.look[2] - C.pos[2]], n = Math.hypot(...fw), p = [C.pos[0] + fw[0] / n * 3.5, C.pos[1] + fw[1] / n * 3.5 - 0.1, C.pos[2] + fw[2] / n * 3.5];
    const k = popIn(f, f0, 9); return { id, pos: p, yaw: Math.atan2(C.pos[0] - p[0], C.pos[2] - p[2]), roll: 0.06 * Math.sin(f * 0.28) + (1 - Math.min(1, k)) * 0.5, s: 0.2 + 0.8 * Math.min(1.12, k) }; };
  S.paper = paper(1, 600, 691) || paper(2, 691, 781);
  // plateau d'explication
  if (f >= 1085 && f < 1185) S.dg = { mode: 'flat', u: lerp(0.08, 0.92, smooth(ramp(f, 1096, 1178))), glow: 0, cg: 1 };
  if (f >= 1185 && f < 1394) {
    const u = f < 1257 ? lerp(0.12, 0.3125, ramp(f, 1190, 1257)) : f < 1280 ? lerp(0.3125, 0.5, ramp(f, 1257, 1280)) : f < 1320 ? lerp(0.5, 0.6875, ramp(f, 1280, 1307)) : lerp(0.6875, 0.5, smooth(ramp(f, 1320, 1338)));
    S.dg = { mode: 'arc', u, pop: popIn(f, 1186, 9), glow: f >= 1246 && f < 1273 ? 1 : f >= 1273 && f < 1295 ? 2 : f >= 1295 && f < 1320 ? 3 : 0, gap: f >= 1340, cg: 1 };
    if (f < 1200) S.dg.pop = Math.min(1, popIn(f, 1186, 9));
  }
  S.limbo = f >= 1394 && f < 1502;
  return S;
};

// ---------- caméras ----------
const heroC = (f, o = {}) => { const s = jumpAt(f, o.J); return s; };
const CAMS = [
  { f: 34, ...hero0(34), cut: true },
  { f: 70, pos: [3.0, 1.9, 3.8], look: [3.1, 1.5, 0], fov: 40, dist: 3.8, move: 14, roll: -3 },
  // 122 : les États-Unis, tous face au sol
  { f: 122, pos: [-5.5, 2.4, 16.5], look: [1.8, 1.3, 11], fov: 50, dist: 9, move: 8 },
  { f: 175, pos: [-1.6, 1.8, 17.5], look: [0.9, 1.5, 11.4], fov: 46, dist: 6.5, move: 8 },
  { f: 249, ...frameOn([-1.0, 0, 1.1], { headW: 0.40, yaw: 14, low: 8, s: S_HERO, head: 1.08 }), move: 8 },
  // 282 course
  { f: 295, pos: [-3.4, 1.8, 6.2], look: [-3.8, 1.4, 0.8], fov: 44, dist: 6, move: 6, roll: 2 },
  { f: 358, pos: [2.4, 2.4, 6.4], look: [2.4, 1.3, 0], fov: 42, dist: 6.4, move: 8, roll: -2 },
  { f: 399, ...TAPIS, move: 12 },
  { f: 500, ...frameTwo([-1.2, 0, 1.6], [-0.1, 0, 1.4], { headW: 0.26, yaw: 18, low: 14 }), move: 8 },
  { f: 562, ...frameTwo([-0.8, 0, 2.6], [0.6, 0, 2.4], { headW: 0.26, yaw: -12, low: 8 }), move: 8 },
  { f: 600, pos: [0, 2.0, 6.0], look: [0, 2.0, 0], fov: 40, dist: 6, move: 8, cut: true },
  { f: 691, pos: [0.2, 2.0, 6.0], look: [0.2, 2.0, 0], fov: 40, dist: 6, move: 6 },
  { f: 781, ...frameOn([-2.8, 0, 1.2], { headW: 0.36, yaw: -10, low: 10, s: S_HERO, head: 1.08 }), move: 8 },
  { f: 817, pos: [-0.9, 2.9, 4.8], look: [-0.1, 2.5, 0], fov: 38, dist: 4.8, move: 10, roll: 3 },
  { f: 893, ...frameOn([2.2, MAT_TOP, 0.6], { headW: 0.34, yaw: -12, low: 14, s: S_HERO, head: 1.08 }), move: 8, punch: [905] },
  // 937 université, 972 Mexico
  { f: 937, pos: [OX.B - 6.0, 1.3, 5.8], look: [OX.B - 3.4, 2.4, -2], fov: 52, dist: 8, move: 8, cut: true },
  { f: 972, ...frameTwo([OX.C - 1.4, 0, 1.4], [OX.C + 0.6, 0, 1.4], { headW: 0.26, yaw: -8, low: 16 }), move: 8, cut: true },
  { f: 1010, ...frameOn([OX.C - 1.4, 0, 1.4], { headW: 0.44, yaw: -4, low: 6, s: S_HERO, head: 1.08 }), move: 8, punch: [1020] },
  // 1042 explication (plateau bleu)
  { f: 1042, pos: [OX.D, 2.4, 9.8], look: [OX.D, 2.1, 0], fov: 50, dist: 9.8, move: 8, cut: true },
  { f: 1085, pos: [OX.D, 2.6, 9.4], look: [OX.D, 2.4, 0], fov: 46, dist: 9.4, move: 8 },
  { f: 1185, pos: [OX.D - 0.5, 2.5, 8.6], look: [OX.D - 0.4, 2.3, 0], fov: 44, dist: 8.6, move: 10, punch: [1190] },
  { f: 1246, pos: [OX.D - 0.6, 2.7, 5.6], look: [OX.D + 0.0, 2.5, 0], fov: 40, dist: 5.6, move: 8 },
  { f: 1273, pos: [OX.D + 0.0, 2.8, 5.6], look: [OX.D, 2.5, 0], fov: 40, dist: 5.6, move: 6 },
  { f: 1295, pos: [OX.D + 0.8, 2.7, 5.8], look: [OX.D + 0.8, 2.4, 0], fov: 40, dist: 5.8, move: 6 },
  { f: 1320, pos: [OX.D + 0.2, 2.5, 4.6], look: [OX.D + 0.2, 2.35, 0], fov: 34, dist: 4.6, move: 8, punch: [1342] },
  { f: 1394, pos: [OX.D - 3.6, 1.6, 10.2], look: [OX.D - 3.2, 1.3, 0], fov: 52, dist: 10, move: 8 },
  // 1502 retour du plant : même cadre que le tapis du début
  { f: 1502, ...TAPIS, move: 10, cut: true },
  { f: 1538, ...frameOn([2.2, 0, 0.6], { headW: 0.42, yaw: -10, low: 8, s: S_HERO, head: 1.08 }), move: 8 },
  // 1599 finale à Mexico
  { f: 1599, pos: [OX.C - 2.6, 1.7, 9.6], look: [OX.C + 0.4, 3.4, -4], fov: 56, dist: 10, move: 8, cut: true },
  { f: 1676, pos: [OX.C + 2.6, 1.3, 7.8], look: [OX.C + 2.6, 3.9, -3], fov: 54, dist: 8, move: 8 },
  { f: 1715, pos: [-1.2, 3.4, 13.5], look: [1.5, 1.8, 0], fov: 50, dist: 13, move: 8, cut: true },
  { f: 1751, pos: [-2.2, 2.6, 11.5], look: [1.6, 1.8, 0], fov: 50, dist: 11, move: 10, roll: -2 },
];
const base = (f) => f < 34 ? hero0(f) : f >= 1800 ? heroEnd(f)
  : inS(f, 'cambre') ? flyCam(f, JUMPS.j1)
  : inS(f, 'tourne') ? flyCam(f, JUMPS.j1, { d: 6.4, dx: -0.4, lead: 0.9, dy: 0.1 })
  : inS(f, 'ventre') ? (f < 196 ? flyCam(f, PS1, { d: 5.4, dx: -0.8 }) : flyCam(f, PS2, { d: 5.4, dx: -0.8 }))
  : inS(f, 'retombe') ? (f < 884 ? flyCam(f, JUMPS.j2, { d: 5.8 }) : calm(CAMS, f))
  : inS(f, 'franchit') ? flyCam(f, JUMPS.jc, { d: 5.8, dx: -1.2 })
  : inS(f, 'fil') ? (() => { const x = OX.D + lerp(-4.2, 4.2, ramp(f, 1405, 1470)); const c = calm(CAMS, f); return f > 1410 ? { ...c, pos: [lerp(c.pos[0], x - 0.6, 0.85), c.pos[1], c.pos[2]], look: [lerp(c.look[0], x, 0.85), c.look[1], c.look[2]] } : c; })()
  : inS(f, 'usa') ? crane([1.6, 1.4, 11.2], f, 122, 53, { from: { r: 16, h: 5.5, yaw: -22, lookUp: 1.2 }, to: { r: 10, h: 2.2, yaw: -8, lookUp: 1.4 }, fov: 48 })
  : calm(CAMS, f);
const TRS = [[175, 'push', 1], [196, 'whip', 1], [249, 'whip', -1], [295, 'push', 1], [358, 'whip', 1], [600, 'push', 1], [884, 'whip', 1], [1634, 'push', 1], [1676, 'whip', 1], [122, 'push', 1], [937, 'whip', 1], [972, 'whip', 1], [1042, 'push', 1], [1502, 'whip', -1], [1599, 'whip', 1], [1715, 'whip', -1], [1800, 'whip', 1]];
export const camAt = (f) => {
  for (const [b, type, dir] of TRS) if (f >= b - 5 && f < b + 5) return transition(type, base(b - 6), base(b + 5), f, b - 5, 10, { dir });
  let c = base(f);
  if (f >= 358 && f < 370) c = shake(c, f, 358, 0.05, 12);
  if (f >= 888 && f < 900) c = shake(c, f, 888, 0.04, 10);
  if (f >= 1678 && f < 1692) c = shake(c, f, 1678, 0.06, 14);
  if (f >= 1530 && f < 1544) c = shake(c, f, 1530, 0.06, 14);
  return c;
};
export const dofAt = (f) => { const C = camAt(f); const id = shotAt(f).id;
  return { focus: C.dist ?? 5, cinf: ['usa', 'finale', 'plustard', 'sept', 'expl0', 'fil', 'univ'].includes(id) ? 0 : ['journal', 'poisson', 'tapis', 'sans'].includes(id) ? 1 : 2 }; };

// ---------- effets 3D ----------
export const envAt = (f) => {
  const E_ = { motes: 0.03, wind: [0.1, 0] };
  const sp = [];
  const land = (f0, at, col, n = 26, power = 0.9) => { if (f >= f0 && f < f0 + 40) sp.push({ at, f0, n, power, col }); };
  land(360, [2.4, 0.95, 0.2], '#fff4d0'); land(888, [2.4, 0.95, 0.2], '#fff4d0'); land(1678, [OX.C + 2.4, 0.95, 0.2], '#fff4d0', 34, 1.1);
  land(146 + 48, [3.0, 0.55, 11.2], '#f0d890'); land(192 + 48, [3.0, 0.55, 11.6], '#f0d890');
  if (f >= 1538 && f < 1560) sp.push({ at: [2.5, 0.1, 0.4], f0: 1538, n: 24, power: 0.8, col: '#e6c48c' });
  if (sp.length) E_.spray = sp;
  if (f >= 1678 && f < 1740) E_.sparks = [{ at: [OX.C, 8.6, -9.6], f0: 1678, f1: 1735, rate: 1.4, col: '#ffd23f', speed: 3.2, size: 0.1 }];
  return E_;
};

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.fos = { tunic: '#e0302a', skin: '#f0c8a0', hair: '#5a3a22', mop: 'mop', brows: '#3a2418', head: 1.08, legs: 0.95, buttons: false };
  O.coach = { tunic: '#2a6fb0', skin: '#e0a878', hat: 'chauff', hatCol: '#1f3a6a', moustache: '#2b211c', brows: '#2b211c', stout: true, head: 1.04, buttons: true, medals: 1 };
  O.coach2 = { tunic: '#f4f4f4', skin: '#c88e62', hair: '#d8d8d8', mop: 'quiff', brows: '#9a9a9a', head: 1.0, legs: 1.05, thin: true, sash: '#2a6fb0' };
  O.kopa = { tunic: '#f2c230', skin: '#a8714a', hair: '#1c1412', mop: 'quiff', brows: '#1c1412', head: 1.05, legs: 0.9, thin: true };
  O.kopb = { tunic: '#8a4ab8', skin: '#f0c8a0', hair: '#c8602a', mop: 'mop', brows: '#8a3a18', head: 1.06, legs: 0.92, stout: true };
  O.kopc = { tunic: '#2fb0a8', skin: '#7a4a2e', hair: '#1c1412', mop: 'spiky', brows: '#1c1412', head: 1.04, legs: 0.95 };
  O.off = { tunic: '#243a7a', skin: '#e8b890', hat: 'tophat', moustache: '#9a9a9a', brows: '#6a6a6a', head: 1.02, sash: '#e8362a', medals: 2, buttons: true };
  O.rv1 = { tunic: '#ff8a30', skin: '#e0b088', hair: '#1c1412', mop: 'spiky', brows: '#1c1412', head: 1.04, legs: 1.1, thin: true };
  O.rv2 = { tunic: '#f4f4f4', skin: '#5a3420', hair: '#120c0a', mop: 'quiff', brows: '#120c0a', head: 1.05, legs: 1.05, sash: '#2f7ae0' };
  O.rv3 = { tunic: '#1f8ac8', skin: '#f4d4b0', hair: '#e8c060', mop: 'mop', brows: '#a8803a', head: 1.03, legs: 1.0, stout: true };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), tilt: q(I.tilt, 0), headTilt: q(I.headTilt, 0), ...o }; };
const stepAt = (f, k = 0.16) => q((f * k) % 1, 2);
const OUT = ['kopa', 'kopb', 'kopc', 'rv1', 'rv2', 'rv3'];

export const actorsAt = (f, T) => {
  const out = [];
  const push = (who, o, pos, ex = {}, seed = 3) => out.push(R_(T, who, life(f, seed, o), pos, { s: 0.9, ground: pos[1], ...ex }));
  const sh = shotAt(f).id;
  // le héros à partir d'un état de saut
  const HERO = (J, o = {}) => {
    const s = jumpAt(f, J), air = s.mode === 'air', lie = s.mode === 'lie', run = s.mode === 'run';
    const arms = run ? { L: 'hip', R: 'hip', run: true, step: stepAt(f) } : air ? { L: 'up', R: 'up' } : lie ? { L: 'cross', R: 'cross' } : s.mode === 'rise' ? { L: 'hip', R: 'hip' } : {};
    push('fos', { expr: air ? 'determined' : lie ? 'smile' : 'determined', look: 0.4, ...arms, ...o }, [s.x, s.y, s.z], { s: S_HERO, roll: s.roll, marks: false, ground: s.mode === 'air' ? 0 : (s.y > 0.5 ? MAT_TOP : 0) }, 3);
    return s;
  };
  const stand = (o, pos, ex = {}) => push('fos', { look: 0.4, ...o }, pos, { s: S_HERO, ...ex }, 3);
  const PEOPLE = (who, o, pos, ex = {}, seed = 9) => push(who, { look: -0.4, ...o }, pos, { s: 0.92, ...ex }, seed);

  // 0-121 accroche : le héros en plein vol, dos à la barre, puis allongé sur le tapis, les yeux au ciel
  if (sh === 'hook') HERO(JUMPS.j0, f > 20 ? { expr: f > 70 ? 'proud' : 'smile', look: 0, headTilt: 3 } : { expr: 'smile', look: 0 });
  // 122-248 : tous sautent face au sol (fosse de sciure)
  if (sh === 'usa' || sh === 'ventre') {
    for (const [J, who] of [[PS1, 'kopa'], [PS2, 'kopb']]) { const s = jumpAt(f, J);
      push(who, { expr: s.mode === 'air' ? 'determined' : s.mode === 'lie' ? 'dazed' : 'smile', look: 0.5, ...(s.mode === 'run' ? { L: 'hip', R: 'hip', run: true, step: stepAt(f) } : s.mode === 'air' ? { L: 'reach', R: 'reach' } : { L: 'hip', R: 'hip' }) },
        [s.x, s.y, s.z], { s: 0.86, roll: s.roll, marks: false, ground: s.y > 0.4 ? 0.55 : 0 }, who === 'kopa' ? 11 : 13); }
    PEOPLE('kopc', { expr: 'smile', L: 'hip', R: 'wave' }, [-3.4, 0, 9.2], { s: 0.86 }, 15); PEOPLE('rv1', { expr: 'grin', L: 'hip', R: 'hip' }, [-5.2, 0, 10.4], { s: 0.86 }, 17);
    stand({ expr: 'determined', L: 'hip', R: 'hip', look: 0.3 }, [-1.5, 0, 2.8], { s: 0.8 });
  }
  // 249-294 : lui, seize ans, calme
  if (sh === 'lui') stand({ expr: 'determined', ...posesAt([[249, 'hip', 'hip'], [270, 'hip', 'chin']], f), look: 0.5, headTilt: 2 }, [-1.0, 0, 1.1]);
  // 295-398 : il se tourne, se cambre, retombe sur le dos
  if (sh === 'tourne' || sh === 'cambre' || sh === 'dos') {
    HERO(JUMPS.j1, f > 358 ? { expr: 'smile', look: 0 } : { expr: 'determined', look: 0.3 });
    PEOPLE('coach', { expr: 'deadpan', L: 'hip', R: 'cross' }, [-2.4, 0, 3.4], { s: 0.9 }, 5);
  }
  // 399-499 PLANT : le gros tapis de mousse (cadre TAPIS). Le héros assis sur son tapis, qui rebondit
  if (sh === 'tapis') { const s = jumpAt(f, JUMPS.j1); stand({ expr: 'smile', ...posesAt([[399, 'hip', 'hip'], [440, 'shrug', 'shrug']], f), look: 0, ...hop(f, 436, 0.3, 12) }, [s.x, MAT_TOP, 0.4], { s: S_HERO }); }
  // 500-599 les moqueurs : entraîneurs qui hochent la tête, camarades qui rigolent
  if (sh === 'coach' || sh === 'copains') {
    stand({ expr: 'determined', L: 'hip', R: 'hip', look: -0.2 }, [2.3, MAT_TOP, 0.4], { s: S_HERO });
    if (sh === 'coach') { const nod = 4 * Math.sin(f * 0.45);
      PEOPLE('coach', { expr: 'deadpan', L: 'cross', R: 'cross', headTilt: nod, look: 0.6 }, [-1.2, 0, 1.6], { s: 0.92 }, 5);
      PEOPLE('coach2', { expr: 'smug', L: 'hip', R: 'chin', headTilt: -nod, look: 0.6 }, [-0.1, 0, 1.4], { s: 0.9 }, 6);
    } else {
      PEOPLE('kopa', { expr: 'laugh', L: 'belly', R: 'point', look: 0.6 }, [-0.8, 0, 2.6], { s: 0.9, dy: Math.abs(Math.sin(f * 0.4)) * 0.04 }, 11);
      PEOPLE('kopb', { expr: 'laugh', L: 'belly', R: 'belly', look: 0.6 }, [0.6, 0, 2.4], { s: 0.9, dy: Math.abs(Math.sin(f * 0.37 + 1)) * 0.04 }, 13);
    }
  }
  // 600-780 les journaux (cartes devant la caméra), le héros au fond
  if (sh === 'journal' || sh === 'poisson') {
    PEOPLE('kopa', { expr: 'laugh', L: 'belly', R: 'point', look: 0.6 }, [-2.2, 0, -2.2], { s: 0.9 }, 11); PEOPLE('kopb', { expr: 'laugh', L: 'belly', R: 'belly', look: 0.6 }, [2.0, 0, -2.4], { s: 0.9 }, 13);
    PEOPLE('coach', { expr: 'smug', L: 'cross', R: 'cross' }, [-3.6, 0, -1.4], { s: 0.9 }, 5);
  }
  // 781-841 : il continue, il monte la barre d'un cran
  if (sh === 'continue') { stand({ expr: 'determined', ...posesAt([[781, 'hip', 'hip'], [800, 'fist', 'hip']], f), look: 0.6 }, [-2.8, 0, 1.2]); PEOPLE('kopa', { expr: 'laugh', L: 'belly', R: 'point', look: 0.6 }, [-0.4, 0, 3.0], { s: 0.9 }, 11); PEOPLE('coach', { expr: 'deadpan', L: 'cross', R: 'cross' }, [0.8, 0, 2.4], { s: 0.92 }, 5); }
  if (sh === 'cran') { stand({ expr: 'determined', ...posesAt([[817, 'hip', 'lift'], [836, 'hip', 'hip']], f), look: 0.4 }, [-0.9, 0, 1.0], { s: S_HERO }); PEOPLE('kopb', { expr: 'laugh', L: 'belly', R: 'belly' }, [-3.2, 0, 3.2], { s: 0.9 }, 13); }
  // 842-936 : il retombe sur le dos, et il passe
  if (sh === 'retombe' || sh === 'passe') {
    HERO(JUMPS.j2, f > 888 ? { expr: 'laugh', look: 0 } : {});
    if (f > 888) { PEOPLE('coach', { expr: 'shock', L: 'up', R: 'up', look: 0.6 }, [-1.0, 0, 2.0], { s: 0.92 }, 5); PEOPLE('coach2', { expr: 'shock', L: 'head', R: 'head', look: 0.6 }, [0.6, 0, 2.4], { s: 0.9 }, 6); PEOPLE('kopa', { expr: 'shock', L: 'up', R: 'hip', look: 0.6 }, [-2.2, 0, 3.0], { s: 0.9 }, 11); }
    else PEOPLE('kopa', { expr: 'laugh', L: 'belly', R: 'point', look: 0.6 }, [-2.2, 0, 3.0], { s: 0.9 }, 11);
    if (f > 902) { const s = jumpAt(f, JUMPS.j2); void s; }
  }
  // 937-971 : l'université
  if (sh === 'univ') { const t = ramp(f, 937, 971); stand({ expr: 'determined', L: 'hip', R: 'carry', run: false, step: stepAt(f, 0.1), look: 0.5 }, [OX.B + lerp(-6.4, -3.0, t), 0, 2.6], { s: S_HERO, dy: Math.abs(Math.sin(f * 0.3)) * 0.03 });
    PEOPLE('kopc', { expr: 'smile', L: 'hip', R: 'wave' }, [OX.B + 1.0, 0, 3.4], { s: 0.9 }, 15); PEOPLE('rv2', { expr: 'grin', L: 'hip', R: 'hip' }, [OX.B + 4.0, 0, 2.2], { s: 0.9 }, 17); }
  // 972-1041 : la sélection pour Mexico (une lettre, un officiel, les drapeaux)
  if (sh === 'mexico') { const k = f > 1000;
    stand({ expr: k ? 'laugh' : 'shock', L: k ? 'up' : 'hip', R: 'show', holdR: 'letter', look: 0.7, ...(k ? hop(f, 1004, 0.3, 12) : {}) }, [OX.C - 1.4, 0, 1.4], { s: S_HERO });
    PEOPLE('off', { expr: 'proud', L: 'hip', R: 'point', look: -0.6 }, [OX.C + 0.6, 0, 1.4], { s: 0.92 }, 21);
    out.push(...crowd(T, f, { center: [OX.C, 0, -8.2], n: 10, w: 20, d: 1.2, outfits: ['kopa', 'kopb', 'kopc', 'rv1', 'rv2'], exprs: ['laugh', 'grin', 'shock'], seed: 4, cheer: k ? 0.6 : 0.2, arms: ['up', 'wave', 'up', 'hip'] })); }
  // 1042-1501 : explication sur le plateau bleu (la carte du héros se tient à gauche)
  if (['expl0', 'enjambe', 'arc', 'tete', 'dos2', 'jambes', 'cg'].includes(sh)) stand({ expr: sh === 'expl0' ? 'smile' : 'determined', ...(sh === 'expl0' ? { L: 'hip', R: 'show' } : { L: 'hip', R: 'point' }), look: 0.8 }, [OX.D - 3.6, 0, 1.4], { s: S_HERO });
  if (sh === 'fil') {
    const x = lerp(-4.2, 4.2, ramp(f, 1405, 1470)), r = 1.05 * smooth(ramp(f, 1400, 1420)) * (1 - smooth(ramp(f, 1470, 1490)));
    stand({ expr: r > 0.5 ? 'grin' : 'laugh', L: r > 0.5 ? 'up' : 'up', R: r > 0.5 ? 'up' : 'up', look: 0.5 }, [OX.D + x, 0, 0.8], { s: S_HERO, roll: r });
  }
  // 1502-1598 retour du plant : sans le tapis, la chute serait dangereuse
  if (sh === 'sans') { const y = f < 1530 ? MAT_TOP : lerp(MAT_TOP, 0, ramp(f, 1530, 1537)); stand({ expr: f < 1526 ? 'smile' : 'shock', L: f < 1526 ? 'hip' : 'head', R: f < 1526 ? 'hip' : 'head', look: 0 }, [2.3, y, 0.4], { s: S_HERO, ...(f < 1526 ? hop(f, 1504, 0.25, 12) : {}) }); }
  if (sh === 'danger') stand({ expr: f < 1565 ? 'nervous' : 'pained', L: 'head', R: 'head', look: -0.2 }, [2.3, 0, 0.4], { s: S_HERO, ...tremble(f, 0.015, 3) });
  // 1599-1714 la finale à Mexico
  if (sh === 'finale') {
    stand({ expr: 'determined', ...posesAt([[1599, 'hip', 'hip'], [1615, 'fist', 'fist']], f), look: 0.6 }, [OX.C - 4.8, 0, 2.6], { s: S_HERO });
    PEOPLE('rv1', { expr: 'smug', L: 'hip', R: 'hip', look: 0.5 }, [OX.C - 2.4, 0, 3.4], { s: 0.92 }, 17); PEOPLE('rv2', { expr: 'sly', L: 'cross', R: 'cross', look: 0.5 }, [OX.C - 0.2, 0, 3.6], { s: 0.92 }, 18); PEOPLE('rv3', { expr: 'deadpan', L: 'hip', R: 'hip', look: 0.5 }, [OX.C + 1.8, 0, 3.2], { s: 0.9 }, 19);
    out.push(...crowd(T, f, { center: [OX.C, 0, -8.2], n: 12, w: 24, d: 1.2, outfits: ['kopa', 'kopb', 'kopc', 'rv1', 'rv2', 'rv3'], exprs: ['grin', 'laugh', 'smile'], seed: 6, cheer: 0.3, arms: ['up', 'wave', 'hip'] }));
  }
  if (sh === 'franchit' || sh === 'record') {
    const s = HERO(JUMPS.jc, f > 1678 ? { expr: 'laugh', L: 'up', R: 'up', look: 0 } : {});
    void s;
    if (sh === 'record') { PEOPLE('rv1', { expr: 'shock', L: 'head', R: 'head', look: 0.5 }, [OX.C - 1.4, 0, 2.6], { s: 0.92 }, 17); PEOPLE('rv2', { expr: 'shock', L: 'up', R: 'up', look: 0.5 }, [OX.C + 5.4, 0, 2.2], { s: 0.92 }, 18); PEOPLE('rv3', { expr: 'dazed', L: 'head', R: 'hip', look: 0.5 }, [OX.C - 3.4, 0, 3.0], { s: 0.9 }, 19); }
    else { PEOPLE('rv1', { expr: 'smug', L: 'hip', R: 'hip', look: 0.5 }, [OX.C - 2.6, 0, 3.6], { s: 0.9 }, 17); PEOPLE('rv3', { expr: 'nervous', L: 'hip', R: 'hip', look: 0.5 }, [OX.C - 0.6, 0, 3.8], { s: 0.9 }, 19); }
    out.push(...crowd(T, f, { center: [OX.C, 0, -8.2], n: 12, w: 24, d: 1.2, outfits: ['kopa', 'kopb', 'kopc', 'rv1', 'rv2', 'rv3'], exprs: ['grin', 'laugh', 'shock'], seed: 6, cheer: f > 1678 ? 0.9 : 0.3, arms: ['up', 'wave', 'up'] }));
  }
  // 1715-1827 quatre ans plus tard : presque tout le monde saute à l'envers, puis le héros (boucle sur l'image 0)
  if (sh === 'plustard' || sh === 'sept' || sh === 'fin') {
    for (let k = 0; k < 6; k++) { const J = { f0: 1706 + 9 * k, z: -1.0 + k * 0.5, x0: -2.4 + (k % 2) * 0.3, x1: 1.9 + (k % 3) * 0.7, rest: 3, stand: 8, h: 2.0, dur: 46 }; const s = jumpAt(f, J); if (f > J.f0 + J.dur + 14) continue;
      push(OUT[k], { expr: s.mode === 'air' ? 'grin' : 'laugh', look: 0.2, ...(s.mode === 'run' || s.mode === 'pre' ? { L: 'hip', R: 'hip', run: true, step: stepAt(f) } : s.mode === 'air' ? { L: 'up', R: 'up' } : { L: 'cross', R: 'cross' }) }, [s.x, s.y, s.z], { s: 0.8, roll: s.roll, marks: false, ground: s.y > 0.5 ? MAT_TOP : 0 }, 20 + k); }
    if (f >= 1778) HERO(JUMPS.j3, { expr: 'smile', look: 0 });
    else if (f >= 1715) stand({ expr: 'smile', L: 'hip', R: 'hip', look: 0.5 }, [-3.2, 0, 1.4], { s: S_HERO });
  }
  return out;
};
export const fxAt = (f, T) => [];
