// « La table bancale » (Vie quotidienne) — 54,7 s, 30 fps, 1641 images. Cadres calés sur phrases.json (whisper).
// Héros : Samir (16 ans, tablier orange). Moqueur : Régis, l'oncle (chemise verte, moustache, sur un tabouret). Figurante : mamie (robe rose, chignon).
// Plant : la bille glissée dans la poche (phrase 2, ~8 s, cadre POCKET) -> retour : il la sort et la pose (phrase « Samir pose sa bille », ~31 s, même cadre POCKET).
import { M as E, frameOn, frameTwo, lerp, ramp, clamp, idle, blinkAt, q, calm, transition, shake, posesAt, popIn, crane, tremble, track } from '../motion.js';
import { beatMood } from '../moods.js';
import { TX, TZ, HALF, FT, TOP_Y, rotZ } from './world.js';
export const FPS = 30, TOTAL = 1641, DECK = 0;
export const LOOP = true;
export const SHOTS = [
  ['hook', 0], ['hook2', 70], ['decor', 120], ['bille', 228], ['regis', 287], ['bravo', 356], ['cut2', 403], ['scotche', 450], ['cut3', 545], ['pari', 574],
  ['soupe', 690], ['tremble', 780], ['sol', 846], ['pocket2', 931], ['roule', 978], ['explic', 1040], ['jambes', 1186], ['mamie', 1288], ['vague', 1367],
  ['regis2', 1395], ['verre', 1523], ['choc', 1590], ['scie', 1613],
].map(([id, a], i, arr) => ({ id, a, b: (arr[i + 1]?.[1] ?? TOTAL) - 1 }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const inR = (f, a, b) => f >= a && f < b;
const sm = (t) => t * t * (3 - 2 * t);
const rp = (f, a, b) => sm(ramp(f, a, b));

// ---------- lumière ----------
export const BEATS = [['accroche', 0], ['decor', 120], ['moqueur', 287], ['montees', 403], ['explication', 846], ['resultat', 1288]];
export const lightFor = (S, f) => beatMood(BEATS, f, TOTAL, { accroche: 'jour', decor: 'jour', moqueur: 'jour', montees: ['jour', 'lampe'], resultat: 'dore' });

// ---------- le sol penché ----------
const THETA = Math.atan2(0.15, 2 * HALF);                       // la pente du sol de mamie = ce que les trois coups de scie compensent
const thetaAt = (f) => THETA * rp(f, 873, 930);
const FLOOR = (loc, f) => { const th = thetaAt(f); return [loc[0] * Math.cos(th), loc[0] * Math.sin(th), loc[2]]; };   // point du sol (coordonnées locales) -> monde
const FL = (loc) => FLOOR(loc, 9999);                           // idem, une fois le sol penché

// ---------- positions (locales) ----------
const SAM = [0.95, 0, 1.0], REG = [2.3, 0, 0.5], MAM = [1.2, 0, -2.5];
const REG2 = [-0.05, 0, 1.3];                                   // Régis devant la table, il scotche
const MAM2 = [-1.5, 0, 1.2];                                   // mamie devant la table, elle pose la soupière
const REG3 = [-1.75, 0, -2.0];                                  // Régis devant sa table pliante
const DEMO = [40, 0, 0], SAMD = [39.4, 0, 1.5];
const POCKET = [SAM[0] + 0.2, 0.86, SAM[2] + 0.12];             // la poche du tablier de Samir
const HANDP = [SAM[0] + 0.36, 1.0, SAM[2] + 0.18];

// ---------- états du monde ----------
export const worldAt = (f) => {
  const S = {};
  S.theta = thetaAt(f);
  S.cut = 0.05 * (rp(f, 12, 60) + rp(f, 410, 438) + rp(f, 548, 566));
  S.sawOn = inR(f, 0, 72) || inR(f, 400, 455) || inR(f, 540, 582) || f >= 1613;
  S.sawX = 0.37 + 0.1 * Math.sin(f * 1.15); S.sawY = 0.07; S.sawZ = 0.55; S.sawA = 0;
  if (f >= 1613) { S.sawX = SAM[0] + 0.1; S.sawY = 1.0; S.sawZ = SAM[2] + 0.3; S.sawA = 0.15; }
  S.paper = f < 500 ? 0 : clamp(popIn(f, 500, 8), 0, 1.15);
  S.soup = inR(f, 690, 1030) ? clamp(popIn(f, 690, 8), 0, 1.1) : f >= 1335 ? clamp(popIn(f, 1335, 6), 0, 1.1) : 0;
  S.slosh = inR(f, 702, 846) ? 1 : 0;
  // soupière portée par mamie
  if (inR(f, 1288, 1335)) { const t = rp(f, 1300, 1334); S.soupAt = [lerp(MAM2[0] + 0.05, TX, t), lerp(1.02, 0.8, t), lerp(MAM2[2] - 0.2, TZ, t)]; }
  // la bille : dans la main, dans la poche (plant), puis sortie et pose, roulée jusqu'au mur
  S.bille = null;
  if (inR(f, 228, 264)) { const t = rp(f, 236, 262); S.bille = [lerp(HANDP[0], POCKET[0], t), lerp(HANDP[1], POCKET[1], t), lerp(HANDP[2], POCKET[2] + 0.03, t)]; }
  else if (inR(f, 931, 1040)) {
    const hp = [HANDP[0], HANDP[1], HANDP[2]], fl = [0.75, 0.05, 2.3];
    if (f < 948) { const t = rp(f, 934, 948); S.bille = [lerp(POCKET[0], hp[0], t), lerp(POCKET[1], hp[1], t), lerp(POCKET[2] + 0.03, hp[2], t)]; }
    else if (f < 978) { const t = rp(f, 950, 976); S.bille = [lerp(hp[0], fl[0], t), lerp(hp[1], fl[1], t * t), lerp(hp[2], fl[2], t)]; }
    else { const t = clamp((f - 978) / 32); const tt = t * t; S.bille = [fl[0] - 5.0 * tt, 0.05, fl[2]]; S.billeRot = (f - 978) * 0.5; }
  }
  // table pliante + verre qui glisse vers le bas du sol
  S.glass = null;
  if (f >= 1500) { const t = clamp((f - 1523) / 38); S.glass = [0.0 - 0.43 * t * t, 0.0]; S.glassTilt = f > 1560 ? 0.12 * Math.sin((f - 1560) * 0.9) * Math.exp(-(f - 1560) / 18) : 0.1 * t; }
  // démonstration (x = 40)
  S.dm = { tilt: 0.15 * rp(f, 1040, 1075), tbl: inR(f, 1060, 1186) ? clamp(popIn(f, 1075, 10), 0, 1.1) : 0, slide: rp(f, 1096, 1140), spill: rp(f, 1146, 1166), arrow: inR(f, 1045, 1186) ? rp(f, 1045, 1062) : 0 };
  return S;
};

// ---------- caméras ----------
const DM = (x = DEMO[0], y = 1.2, dz = 4.6, h = 1.5) => ({ pos: [x + 0.3, h, dz], look: [x, y, 0.2], fov: 44, dist: dz });
const POCKETCAM = (loc) => ({ pos: [loc[0] + 0.25, 0.98, loc[2] + 1.15], look: [loc[0] + 0.15, 0.9, loc[2]], fov: 40, dist: 1.2 });
const CAM_H = { pos: [0.55, 0.55, 1.65], look: [0.3, 0.42, 0.55], fov: 42, dist: 1.15 };
const DEC_C = [0, 1.0, 0], DEC_O = { from: { r: 9.5, h: 3.4, yaw: 14, lookUp: 0.8 }, to: { r: 5.4, h: 1.6, yaw: 0, lookUp: 1.1 }, fov: 46 };
const DEC_END = crane(DEC_C, 227, 120, 107, DEC_O);
const SAMW = FL(SAM), MAMW = FL(MAM2), REGW = FL(REG);
const REGF = FL(REG3);
const CAMS = [
  { ...CAM_H, f: 0 },
  { f: 70, ...frameOn([0.55, 0, 1.0], { headW: 0.3, yaw: -14, low: 6, frameY: 0.5 }), move: 10 },
  { f: 120, ...DEC_END, move: 1 },
  { f: 228, ...POCKETCAM(SAM), move: 10 },
  { f: 287, ...frameTwo(SAM, REG, { headW: 0.24, yaw: -6, low: 6 }), move: 10 },
  { f: 356, ...frameOn(REG, { headW: 0.6, yaw: -10, low: 6, sit: true, frameY: 0.42 }), move: 6, punch: [380] },
  { f: 403, ...frameOn([0.5, 0, 1.0], { headW: 0.22, yaw: -12, low: 5, frameY: 0.55 }), move: 8 },
  { f: 450, ...frameTwo(REG2, SAM, { headW: 0.24, yaw: 6, low: 6 }), move: 8 },
  { ...CAM_H, f: 545, move: 8 },
  { f: 574, ...frameOn(REG, { headW: 0.4, yaw: -12, low: 10, sit: true, frameY: 0.42 }), move: 8, punch: [610] },
  { f: 690, pos: [-0.3, 1.25, 2.7], look: [-0.45, 0.86, 0.2], fov: 42, dist: 2.5, move: 9 },
  { f: 780, ...frameOn(SAM, { headW: 0.4, yaw: -6, low: 4, frameY: 0.42, dutch: 4 }), move: 8 },
  { f: 846, pos: [0.3, 1.5, 6.6], look: [0, 1.15, 0], fov: 46, dist: 6.6, move: 10 },
  { f: 931, ...POCKETCAM(SAMW), move: 6 },
  { f: 978, pos: [-0.2, 0.5, 2.9], look: [-1.4, 0.2, 1.3], fov: 44, dist: 3, move: 8 },
  { f: 1040, ...DM(DEMO[0], 1.0, 7.0, 1.5), move: 1 },
  { f: 1186, pos: [FL([0.2, 0, 0])[0] + 0.6, 0.62, 2.1], look: [FL([0.1, 0, 0.4])[0], 0.4, 0.5], fov: 42, dist: 1.8, move: 6 },
  { f: 1288, ...frameTwo(MAMW, SAMW, { headW: 0.22, yaw: 4, low: 4 }), move: 8 },
  { f: 1367, pos: [0.1, 1.4, 1.9], look: [-0.5, 0.85, 0.2], fov: 40, dist: 1.8, move: 8 },
  { f: 1395, ...frameTwo(REGF, FL([FT[0] + 0.3, 0, FT[1]]), { headW: 0.26, yaw: 8, low: 5 }), move: 10 },
  { f: 1523, pos: [FL(FT)[0] - 0.1, 1.0, FT[1] + 1.1], look: [FL(FT)[0] - 0.25, 0.8, FT[1]], fov: 40, dist: 1.15, move: 7 },
  { f: 1590, ...frameOn(REGF, { headW: 0.55, yaw: 10, low: 4, frameY: 0.42, dutch: 4 }), move: 6, punch: [1594] },
  { f: 1613, ...frameTwo(SAMW, FL([1.95, 0, 1.15]), { headW: 0.24, yaw: -4, low: 6 }), move: 10 },
  { ...CAM_H, f: 1630, move: 11 },
];
const TRS = [[1040, 'push', 1], [1186, 'push', -1]];
const base = (f) => calm(CAMS, f);
export const camAt = (f) => {
  for (const [b, type, dir] of TRS) if (f >= b - 5 && f < b + 5) return transition(type, base(b - 6), base(b + 5), f, b - 5, 10, { dir });
  if (f >= 120 && f < 228) return crane(DEC_C, f, 120, 107, DEC_O);
  if (f >= 978 && f < 1040) { return track((ff) => rotZ(THETA, worldAt(Math.max(ff, 931)).bille || [0, 0, 0]), f, [1.4, 0.4, 1.8], { fov: 44, lookUp: 0.05 }); }
  let c = base(f);
  if (f >= 1590 && f < 1604) c = shake(c, f, 1590, 0.04, 12);
  return c;
};
export const dofAt = (f) => {
  const C = camAt(f), id = shotAt(f).id;
  const wide = ['decor', 'sol', 'regis2'].includes(id);
  return { focus: C.dist ?? 3, cinf: wide ? 1 : ['hook', 'hook2', 'bille', 'pocket2', 'jambes', 'vague', 'verre'].includes(id) ? 4 : 3, near: 1.4 };
};

// ---------- effets 3D ----------
export const envAt = (f) => {
  const E_ = { motes: 0.04 };
  const sparksAt = (x, y, z) => ({ at: [x, y, z] });
  // sciure : des petits jets à chaque aller-retour de scie
  const sparks = [];
  for (const [a, b] of [[4, 62], [408, 440], [548, 568]]) for (let t = a; t < b; t += 7) sparks.push({ at: [0.28, 0.1, 0.62], f0: t, f1: t + 6, rate: 40, speed: 1.6, size: 0.5, col: '#ffe6a8' });
  E_.sparks = sparks;
  const smoke = [], sp = (x, y, z, f0, f1, rate = 6, size = 0.2) => smoke.push({ at: [x, y, z], f0, f1, rate, size, rise: 0.5, col: '#ffffff' });
  const tp = (th) => rotZ(th, [TX, TOP_Y(f >= 880 ? 0.15 : 0.15) + 0.33, 0]);
  const a = tp(0), b = tp(THETA);
  sp(a[0], a[1], TZ, 700, 876);
  sp(b[0], b[1], TZ, 876, 1032);
  sp(b[0], b[1], TZ, 1335, TOTAL);
  E_.smoke = smoke;
  return E_;
};

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.samir = { tunic: '#1f8f9a', skin: '#c88a62', apron: '#ee7a22', hair: '#1c1412', mop: 'spiky', brows: '#1c1412', head: 1.0, legs: 1.0, buttons: true };
  O.regis = { tunic: '#3f9a4a', skin: '#f0c8a0', hair: '#8a7a6a', mop: 'quiff', moustache: '#6a3a1c', brows: '#5a4030', stout: true, head: 1.05, legs: 0.9, sash: '#e8c24a' };
  O.mamie = { tunic: '#c8508a', dress: '#c8508a', skin: '#f0c8a0', hair: '#e4e4e4', mop: 'mop', bun: '#e4e4e4', brows: '#9a9a9a', head: 1.0, legs: 0.85 };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), tilt: q(I.tilt, 0), headTilt: q(I.headTilt, 0), ...o }; };

export const actorsAt = (f, T) => {
  const out = [], sh = shotAt(f).id;
  const saw = f % 6 < 3;
  const SA = (o, pos = FLOOR(SAM, f), ex = {}) => out.push(R_(T, 'samir', life(f, 3, { look: 0.6, ...o }), pos, { s: 1.0, ...ex }));
  const RE = (o, pos = FLOOR(REG, f), ex = {}) => out.push(R_(T, 'regis', life(f, 7, { look: -0.5, ...o }), pos, { s: 1.0, ...ex }));
  const MA = (o, pos = FLOOR(MAM, f), ex = {}) => out.push(R_(T, 'mamie', life(f, 11, { look: 0.3, ...o }), pos, { s: 0.94, ...ex }));
  const seat = { sit: true, seat: false };
  const talk = inR(f, 356, 403) ? { talk: true } : {};

  // ----- Samir -----
  if (f < 70) SA({ expr: 'determined', L: 'reach', R: saw ? 'reach' : 'lift', look: -0.8 });
  else if (f < 120) SA({ expr: 'determined', L: 'hip', R: saw ? 'reach' : 'lift', look: -0.6 });
  else if (f < 228) SA({ expr: 'determined', L: 'hip', R: 'reach', look: -0.4 });
  else if (f < 270) SA({ expr: 'sly', L: 'hip', R: f < 252 ? 'show' : 'hip', ...(f < 252 ? { holdR: 'coin' } : {}), look: 0.6 });
  else if (f < 403) SA({ expr: 'determined', L: 'hip', R: 'hip', look: 0.7 });
  else if (f < 455) SA({ expr: 'stubborn', L: 'hip', R: saw ? 'reach' : 'lift', look: -0.7 });
  else if (f < 545) SA({ expr: 'determined', L: 'hip', R: 'hip', look: 0.4 });
  else if (f < 582) SA({ expr: 'stubborn', L: 'hip', R: saw ? 'reach' : 'lift', look: -0.7 });
  else if (f < 690) SA({ expr: 'determined', L: 'hip', R: 'reach', look: 0.5 });
  else if (f < 780) SA({ expr: 'nervous', L: 'hip', R: 'hip', look: -0.6 });
  else if (f < 846) SA({ expr: 'pained', L: 'hip', R: 'reach', look: -0.5, ...tremble(f, 0.012, 3) });
  else if (f < 931) SA({ expr: 'squint', L: 'hip', R: 'hip', look: -0.2, headTilt: 3 });
  else if (f < 978) SA({ expr: 'sly', L: 'hip', R: f < 960 ? 'reach' : 'hip', look: 0.2 });
  else if (f < 1040) SA({ expr: 'smile', L: 'hip', R: 'hip', look: -0.5 });
  else if (f < 1186) SA({ expr: 'determined', L: 'hip', R: f > 1100 ? 'point' : 'hip', look: 0.6 }, SAMD, { s: 0.7 });
  else if (f < 1288) SA({ expr: 'proud', L: 'hip', R: 'point', look: 0.3, headTilt: 3 });
  else if (f < 1613) SA({ expr: 'proud', L: 'cross', R: 'cross', look: 0.3, headTilt: 3 });
  else SA({ expr: 'grin', L: 'hip', R: 'show', look: 0.5, headTilt: 3 });

  // ----- Régis -----
  if (f >= 120 && f < 450) RE({ expr: f < 356 ? 'smug' : f < 403 ? 'laugh' : 'smug', L: 'cross', R: f < 356 ? 'cross' : 'point', look: -0.6, headTilt: 3, ...seat, ...talk });
  else if (f >= 450 && f < 574) RE({ expr: 'smug', L: 'hip', ...(f < 495 ? { R: 'show', holdR: 'paper' } : { R: 'point' }), look: -0.3, headTilt: 3 }, FLOOR(REG2, f));
  else if (f >= 574 && f < 690) RE({ expr: f < 640 ? 'smug' : 'laugh', L: 'cross', R: 'show', holdR: 'mug', look: -0.6, headTilt: 3, ...seat });
  else if (f >= 690 && f < 846) RE({ expr: 'smug', L: 'cross', R: 'cross', look: -0.6, ...seat });
  else if (f >= 846 && f < 1186) RE({ expr: f < 1040 ? 'suspicious' : 'smug', L: 'cross', R: 'cross', look: -0.4, ...seat }, FLOOR(REG, f));
  else if (f >= 1395 && f < 1447) RE({ expr: 'smug', L: 'hip', R: 'hip', look: 0.5, headTilt: 3 }, FL(REG3));
  else if (f >= 1447 && f < 1523) RE({ expr: 'proud', L: 'hip', R: 'show', holdR: f < 1500 ? 'mug' : undefined, look: 0.5, headTilt: 3 }, FL(REG3));
  else if (f >= 1523 && f < 1566) RE({ expr: 'nervous', ...posesAt([[1523, 'hip', 'hip'], [1546, 'reach', 'reach']], f), look: 0.9 }, FL(REG3));
  else if (f >= 1566 && f < 1613) RE({ expr: 'shock', L: 'reach', R: 'reach', look: 0.9 }, FL(REG3));
  else if (f >= 1613) RE({ expr: 'pained', L: 'hip', R: 'reach', look: 0.6 }, FL([1.95, 0, 1.15]));

  // ----- mamie -----
  if (f >= 120 && f < 1288) MA({ expr: 'smile', L: 'hip', R: f % 40 < 20 ? 'reach' : 'lift', look: 0.3 });
  else if (f >= 1288 && f < 1335) MA({ expr: 'smile', L: 'carry', R: 'carry', look: 0.1 }, FL(MAM2));
  else if (f >= 1335 && f < 1395) MA({ expr: 'proud', L: 'hip', R: 'hip', look: 0.2, headTilt: 3 }, FL(MAM2));
  return out;
};
export const fxAt = () => [];
