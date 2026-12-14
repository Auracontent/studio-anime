// « Le carrelage de Camille » (Vie quotidienne) — 71,4 s, 30 fps, 2141 images. Cadres calés sur phrases.json (whisper).
// Héroïne : Camille (apprentie, salopette orange, casque jaune). Moqueur : Bruno (gilet vert pomme, moustache). Secondaire : madame Rossi (tablier turquoise). Figurants : passants.
// Plant : la grille d'évacuation au coin (la bille roule vers elle, 664) -> retour : même cadre KG sur la grille (1384, 1636) puis la bille qui y roule à la fin (boucle).
import { M as E, lerp3, fgCard, frameOn, frameTwo, lerp, ramp, clamp, idle, blinkAt, q, calm, crane, transition, shake, posesAt, crowd, popIn, fallOver, tremble, hop } from '../motion.js';
import { beatMood, blendMood, mood } from '../moods.js';
const EXPL = mood('explication', { hemi: 1.75, sunI: 2.7, exposure: 1.3, sat: 1.1 });
import { G, DEMO, DOORP } from './world.js';
export const FPS = 30, TOTAL = 2141, DECK = 0;
export const LOOP = true;
export const SHOTS = [
  ['hook', 0], ['decor', 143], ['pose', 232], ['bruno', 299], ['bruno2', 346], ['niveau', 405], ['nivins', 470], ['pente', 503], ['cam', 527], ['carreau', 584], ['lache', 616], ['grille', 664],
  ['lendemain', 757], ['panneau', 824], ['passants', 854], ['chaise', 931], ['sandwich', 972], ['bruno3', 1010],
  ['samedi', 1063], ['fier', 1101], ['niv2', 1148], ['bulle', 1191],
  ['tilt', 1264], ['tilt2', 1351], ['grille2', 1384], ['plat', 1443], ['assiette', 1506],
  ['orage', 1543], ['cote', 1615], ['grille3', 1636], ['lac', 1715], ['rossi', 1843], ['rossi2', 1912], ['bruno4', 1980], ['fin', 2053],
].map(([id, a], i, arr) => ({ id, a, b: (arr[i + 1]?.[1] ?? TOTAL) - 1 }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const inR = (f, a, b) => f >= a && f < b;
const path = (keys, f) => { if (f <= keys[0][0]) return [keys[0][1], keys[0][2]]; for (let i = 1; i < keys.length; i++) if (f <= keys[i][0]) { const [f0, x0, z0] = keys[i - 1], [f1, x1, z1] = keys[i], t = E.smooth(ramp(f, f0, f1)); return [lerp(x0, x1, t), lerp(z0, z1, t)]; } const k = keys[keys.length - 1]; return [k[1], k[2]]; };

// ---------- lumière ----------
export const BEATS = [['accroche', 0], ['decor', 143], ['moqueur', 299], ['montees', 757], ['explication', 1264], ['resultat', 1543]];
export const lightFor = (S, f) => {
  if (f < 1543) return beatMood(BEATS, f, TOTAL, { accroche: 'jour', decor: 'jour', moqueur: 'jour', montees: ['jour', 'soir'], explication: EXPL });
  if (f < 1990) return blendMood(EXPL, 'tempete', ramp(f, 1543, 1556));
  return blendMood('tempete', 'dore', ramp(f, 1990, 2060));
};

// ---------- positions ----------
const CP = [-0.4, 0, -1.6];               // Camille
const BP = [1.6, 0, -1.5];                // Bruno debout
const BS = [-1.5, 0, -1.3];               // Bruno près du panneau
const BCH = [1.5, 0, -1.4];               // Bruno assis (chaise)
const RP = (f) => { const [x, z] = path([[1843, DOORP[0], -5.2], [1880, 2.9, -3.4], [1912, 2.6, -2.7], [2200, 2.6, -2.7]], f); return [x, 0, z]; };
// la bille : part près de Camille et roule vers la grille, de plus en plus vite
const S0 = [-0.78, -1.0], DV = [G[0] - S0[0], G[1] - S0[1]], DL = Math.hypot(...DV), UD = [DV[0] / DL, DV[1] / DL], PD = [-UD[1], UD[0]];
const rollPos = (t, T) => { const u = clamp(Math.pow((t + 8) / (T + 8), 1.8)), w = 0.035 * Math.sin(t * 0.22) * (1 - u); return [S0[0] + DV[0] * u + PD[0] * w, S0[1] + DV[1] * u + PD[1] * w]; };
const ballCam = (b) => ({ pos: [b[0] + UD[0] * 1.1 + PD[0] * 0.12, 0.28, b[1] + UD[1] * 1.1 + PD[1] * 0.12], look: [b[0] - UD[0] * 0.5, 0.62, b[1] - UD[1] * 0.5], fov: 56, dist: 1.2 });
const ballSide = (b) => ({ pos: [b[0] + PD[0] * 0.9, 0.5, b[1] + PD[1] * 0.9], look: [b[0], 0.12, b[1]], fov: 48, dist: 1.0 });
const hookCam = (f) => ballCam(rollPos(f, 142));
const laCam = (f) => ballSide(rollPos(f - 616, 118));
const endCam = (f) => ballCam(rollPos(f - 2053, 150));
const KG = { pos: [G[0] + 0.95, 1.05, G[1] + 1.45], look: [G[0] - 0.15, 0.0, G[1] - 0.45], fov: 44, dist: 1.9 };   // cadre de la grille (plant et retours)
const dm = (x, y, z, lx, ly, lz, fov = 40, d = 4) => ({ pos: [DEMO[0] + x, y, z], look: [DEMO[0] + lx, ly, lz], fov, dist: d });
const AB = (x, y, z, lx, ly, lz, fov = 40, d = 5) => ({ pos: [x, y, z], look: [lx, ly, lz], fov, dist: d });

// ---------- états du monde ----------
export const worldAt = (f) => {
  const S = {};
  // bille
  if (f < 143) { const b = rollPos(f, 142); S.br = 1; S.bx = b[0]; S.bz = b[1]; }
  else if (inR(f, 616, 757)) { const b = rollPos(f - 616, 118); S.br = 1; S.bx = b[0]; S.bz = b[1]; }
  else if (f >= 2053) { const b = rollPos(f - 2053, 150); S.br = 1; S.bx = b[0]; S.bz = b[1]; }
  // niveau
  if (inR(f, 430, 527)) { S.lv = popIn(f, 430, 8); S.lvX = -1.2; S.lvZ = -0.7; S.lvYaw = 0.3; S.bub = 0.85; }
  else if (inR(f, 1063, 1264)) { S.lv = 1; S.lvX = 0.5; S.lvZ = -0.5; S.lvYaw = 0.05; S.bub = 0.0; }
  // panneau
  S.sign = f < 790 ? 0 : f < 1063 ? Math.max(0.01, popIn(f, 790, 8)) : 0; S.signX = CP[0] + 0.9; S.signZ = CP[2] - 0.1;
  S.chair = f < 931 ? 0 : 1; S.burger = f < 972 ? 0 : f < 1264 ? 1 : 0;
  S.lake = f < 1755 ? 0 : ramp(f, 1755, 1830);
  S.flow = f < 1384 ? 0 : f < 1443 ? 0.0 : inR(f, 1384, 1443) ? 0.3 : f < 1615 ? 0 : f < 2010 ? ramp(f, 1615, 1650) : 1 - ramp(f, 2010, 2060);
  if (inR(f, 1384, 1443)) S.flow = 0.35;
  S.door = f < 1843 ? 0 : f < 1870 ? ramp(f, 1843, 1870) : f < 1900 ? 1 : 1 - ramp(f, 1900, 1925);
  S.drop = inR(f, 1276, 1400) ? ((f - 1276) / 40) % 1 : -1;
  S.fill = f < 1443 ? 0 : ramp(f, 1450, 1520);
  return S;
};

// ---------- caméras ----------
const CAMS = [
  { f: 0, ...hookCam(142) },
  { f: 143, pos: [3.0, 2.2, 6.4], look: [0, 1.0, -2.2], fov: 50, dist: 8, move: 12 },
  { f: 232, ...frameOn(CP, { headW: 0.32, yaw: 14, low: 4, sit: true }), move: 10 },
  { f: 299, ...frameOn(BP, { headW: 0.34, yaw: -14, low: 8 }), move: 10 },
  { f: 346, ...frameOn(BP, { headW: 0.42, yaw: -8, low: 4, frameY: 0.42 }), move: 8 },
  { f: 405, ...frameTwo([-0.5, 0, -1.0], [-1.7, 0, -1.3], { headW: 0.24, yaw: 10, low: 4 }), move: 10 },
  { f: 470, pos: [-0.2, 0.75, 0.9], look: [-1.1, 0.12, -0.7], fov: 40, dist: 1.9, move: 8 },
  { f: 503, ...frameOn([-0.9, 0, -1.2], { headW: 0.6, yaw: -6, low: 4, frameY: 0.42 }), move: 6, punch: [505, 520] },
  { f: 527, ...frameOn(CP, { headW: 0.4, yaw: 6, low: 3 }), move: 8 },
  { f: 584, ...frameOn(CP, { headW: 0.34, yaw: 12, low: 2 }), move: 8 },
  { f: 616, ...laCam(663), move: 6 },
  { f: 664, ...KG, move: 8 },
  { f: 757, ...frameTwo(CP, BS, { headW: 0.22, yaw: 8, low: 6 }), move: 10 },
  { f: 824, ...frameOn([CP[0] + 0.45, 0, CP[2]], { headW: 0.3, yaw: -6, low: 0, frameY: 0.5 }), move: 8, punch: [838] },
  { f: 854, pos: [0.6, 1.6, 5.6], look: [0.6, 1.3, -2.0], fov: 46, dist: 7.5, move: 10 },
  { f: 931, ...frameTwo(BCH, CP, { headW: 0.22, yaw: 14, low: 6 }), move: 10 },
  { f: 972, pos: [2.9, 1.15, 0.9], look: [2.45, 0.55, -0.9], fov: 40, dist: 2.2, move: 8 },
  { f: 1010, ...frameOn(BCH, { headW: 0.36, yaw: -10, low: 8, sit: true }), move: 8 },
  { f: 1063, pos: [0.4, 2.4, 6.2], look: [0.4, 0.8, -2.0], fov: 50, dist: 8, move: 12 },
  { f: 1101, ...frameOn(BP, { headW: 0.34, yaw: -10, low: 10 }), move: 10 },
  { f: 1148, pos: [0.9, 0.7, 0.7], look: [0.5, 0.15, -0.5], fov: 40, dist: 1.4, move: 8 },
  { f: 1191, pos: [0.5, 0.55, 0.35], look: [0.5, 0.17, -0.5], fov: 34, dist: 1.0, move: 8 },
  // explication : le plateau
  { f: 1264, ...dm(-1.0, 2.3, 2.4, -1.5, 1.05, -0.6, 44, 3.0), cut: true },
  { f: 1351, ...dm(-1.6, 2.4, 3.0, -1.7, 1.05, -0.6, 46, 3.6), move: 10 },
  { f: 1384, ...KG, cut: true },
  { f: 1443, ...dm(1.9, 2.1, 2.0, 1.9, 1.0, -0.6, 42, 2.6), cut: true },
  { f: 1506, ...dm(1.9, 1.7, 1.2, 1.9, 1.0, -0.6, 40, 1.6), move: 8 },
  // résultat
  { f: 1543, pos: [2.4, 2.1, 6.2], look: [0, 1.0, -2.2], fov: 50, dist: 8, cut: true },
  { f: 1615, ...frameTwo(CP, [-2.0, 0, -0.2], { headW: 0.26, yaw: 10, low: 4 }), move: 10 },
  { f: 1636, ...KG, move: 8 },
  { f: 1715, ...frameOn(BCH, { headW: 0.32, yaw: -12, low: 8, sit: true }), move: 8, punch: [1790] },
  { f: 1843, pos: [1.6, 1.7, 3.6], look: [2.6, 1.2, -3.2], fov: 46, dist: 7, move: 10 },
  { f: 1912, ...frameOn(RP(1912), { headW: 0.4, yaw: -10, low: 4, frameY: 0.42 }), move: 8, punch: [1925] },
  { f: 1980, ...frameOn(BCH, { headW: 0.44, yaw: 6, low: 3, sit: true, frameY: 0.42 }), move: 8 },
  { f: 2053, ...endCam(2053), cut: true },
];
const TRS = [[143, 'whip', 1], [757, 'push', 1], [1264, 'push', 1], [1384, 'whip', 1], [1715, 'push', 1], [616, 'whip', 1], [664, 'push', 1], [1443, 'whip', -1], [1543, 'whip', 1], [2053, 'whip', -1]];
const craneAt = (f) => ({ ...crane([0, 0, -2.2], f, 143, 89, { from: { r: 11, h: 4.2, yaw: 24, lookUp: 1.2 }, to: { r: 7.6, h: 2.2, yaw: -6, lookUp: 1.2 }, fov: 50 }), dist: 8 });
const mix = (A, B, t) => ({ ...B, pos: lerp3(A.pos, B.pos, t), look: lerp3(A.look, B.look, t), fov: lerp(A.fov, B.fov, t), roll: lerp(A.roll || 0, B.roll || 0, t), dist: lerp(A.dist ?? 5, B.dist ?? 5, t) });
const base = (f) => {
  if (f < 143) return hookCam(f);
  if (f < 232) return craneAt(f);
  if (f < 242) return mix(craneAt(231), calm(CAMS, f), E.easeOut((f - 232) / 10));
  if (f >= 616 && f < 664) return f < 624 ? mix(calm(CAMS, 615), laCam(f), E.easeOut((f - 616) / 8)) : laCam(f);
  if (f >= 2053) return endCam(f);
  return calm(CAMS, f);
};
export const camAt = (f) => {
  for (const [b, type, dir] of TRS) if (f >= b - 5 && f < b + 5) return transition(type, base(b - 6), base(b + 5), f, b - 5, 10, { dir });
  let c = base(f);
  if (f >= 1593 && f < 1606) c = shake(c, f, 1593, 0.05, 12);
  return c;
};
export const dofAt = (f) => { const C = camAt(f); const id = shotAt(f).id; return { focus: C.dist ?? 5, cinf: ['decor', 'passants', 'samedi', 'orage', 'rossi'].includes(id) ? 0 : 3 }; };

// ---------- effets 3D ----------
export const envAt = (f) => {
  const e = { motes: f < 1543 ? 0.04 : 0 };
  if (f >= 1543 && f < 2040) { e.rain = f < 1556 ? ramp(f, 1543, 1556) : f < 1990 ? 1 : 1 - ramp(f, 1990, 2040); e.wind = [1.5, 0.5]; }
  if (f >= 1543 && f < 1990) e.lightning = [1560, 1582, 1700];
  if (f >= 1636 && f < 1715) e.spray = [{ at: [G[0], 0.1, G[1]], f0: 1650, n: 14, power: 0.6, col: '#a8e0ff' }];
  return e;
};

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.camille = { tunic: '#ff8a1f', skin: '#c8865a', hat: 'hardhat', hatCol: '#f2c230', brows: '#2a1c14', hair: '#2a1c14', head: 1.04, legs: 1.0, buttons: '#f2c230', belt: '#6a4426', cuffs: '#f4ecd8' };
  O.bruno = { tunic: '#8fd04a', skin: '#f0c8a0', hair: '#5a3a1c', mop: 'quiff', moustache: '#2a1c14', brows: '#2a1c14', stout: true, head: 1.06, legs: 0.9, lapels: '#f4f1e6', belt: '#3a2a22', buttons: '#f4f1e6', cuffs: '#f4f1e6' };
  O.rossi = { tunic: '#2fb8b0', skin: '#ecc4a0', hair: '#d8d8e0', mop: 'mop', brows: '#a8a8b0', apron: '#f4ecd8', head: 1.04, legs: 0.95, buttons: '#f4ecd8', cuffs: '#f4ecd8' };
  O.pas1 = { tunic: '#e86a9a', skin: '#8a5a3a', hair: '#1c1412', mop: 'spiky', brows: '#1c1412', head: 1.03, legs: 1.05, thin: true };
  O.pas2 = { tunic: '#2f7ae0', skin: '#f0c8a0', hat: 'bonnet', hatCol: '#fff4e0', moustache: '#4a3020', brows: '#4a3020', stout: true, head: 1.05, legs: 0.9 };
  O.pas3 = { tunic: '#ff4a2a', skin: '#c88a62', hair: '#1c1412', mop: 'quiff', brows: '#1c1412', head: 1.0, legs: 1.0, apron: '#f4ecd8' };
  O.pas4 = { tunic: '#9a6ad8', skin: '#e0a878', hair: '#d8b868', mop: 'mop', brows: '#8a6a3a', head: 1.0, legs: 1.05 };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1] || 0, z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), tilt: q(I.tilt, 0), headTilt: q(I.headTilt, 0), ...o }; };

export const actorsAt = (f, T) => {
  const out = [];
  const CA = (o, pos = CP, ex = {}) => out.push(R_(T, 'camille', life(f, 3, { look: 0.4, ...o }), pos, { s: 1.0, ...ex }));
  const BR = (o, pos = BP, ex = {}) => out.push(R_(T, 'bruno', life(f, 7, { look: -0.5, ...o }), pos, { s: 1.0, ...ex }));
  const RO = (o, pos, ex = {}) => out.push(R_(T, 'rossi', life(f, 5, { look: 0.3, ...o }), pos, { s: 1.0, ...ex }));
  const hand = f % 24 < 12;
  const sit = { sit: true, seat: false };

  // ---- Camille ----
  if (f < 143) CA({ expr: f < 60 ? 'squint' : 'shock', L: 'reach', R: 'point', look: 0.9, sit: true }, CP);
  else if (f < 232) CA({ expr: 'determined', L: 'reach', R: hand ? 'lift' : 'reach', holdR: 'brick', look: 0.3, sit: true }, CP);
  else if (f < 299) CA({ expr: 'determined', L: 'reach', R: hand ? 'lift' : 'reach', holdR: 'brick', look: 0.3, sit: true }, CP);
  else if (f < 405) CA({ expr: 'determined', L: 'hip', R: hand ? 'lift' : 'reach', holdR: 'brick', look: 0.5, sit: true }, CP);
  else if (f < 503) CA({ expr: 'deadpan', L: 'hip', R: 'hang', look: 0.3 }, CP);
  else if (f < 527) CA({ expr: 'stubborn', L: 'hip', R: 'hang', look: 0.3 }, CP);
  else if (f < 584) CA({ expr: 'deadpan', L: 'hip', R: 'hang', look: 0.2, headTilt: 2 }, CP);
  else if (f < 616) CA({ expr: 'determined', ...posesAt([[584, 'reach', 'lift'], [600, 'reach', 'reach']], f), holdR: 'brick', look: 0.5 }, CP);
  else if (f < 757) CA({ expr: 'smile', L: 'hip', R: 'point', look: 0.8 }, CP);
  else if (f < 1063) CA({ expr: f < 824 ? 'nervous' : 'deadpan', L: 'hip', R: 'hang', look: 0.5 }, CP);
  else if (f < 1264) CA({ expr: 'smile', L: 'hip', R: 'hip', look: 0.5 }, [-1.5, 0, -1.7]);
  else if (inR(f, 1615, 1636)) CA({ expr: 'smile', L: 'hip', R: 'point', look: 0.8 }, [-1.2, 0, -1.2]);
  else if (inR(f, 1790, 2053)) CA({ expr: f < 1912 ? 'smile' : 'grin', L: 'hip', R: 'hip', look: 0.4 }, [-1.5, 0, -1.9]);

  // ---- Bruno ----
  if (inR(f, 299, 405)) BR({ expr: 'smug', L: 'hip', R: hand ? 'lift' : 'reach', holdR: 'brick', look: -0.4 }, BP);
  else if (inR(f, 405, 503)) BR({ expr: f < 470 ? 'smug' : 'sly', L: 'reach', R: 'point', look: -0.6 }, [-0.4, 0, -1.0]);
  else if (inR(f, 503, 527)) BR({ expr: 'laugh', L: 'belly', R: 'point', look: -0.7, headTilt: 3 }, [-0.9, 0, -1.2]);
  else if (inR(f, 757, 824)) BR({ expr: 'sly', L: 'reach', R: 'point', look: 0.7 }, BS);
  else if (inR(f, 824, 931)) BR({ expr: 'laugh', L: 'belly', R: 'point', look: 0.6, headTilt: 3 }, BS);
  else if (inR(f, 931, 1010)) BR({ expr: 'smug', L: 'lift', R: 'reach', look: -0.5, ...sit }, BCH);
  else if (inR(f, 1010, 1063)) BR({ expr: 'grin', L: 'cross', R: 'lift', look: -0.6, ...sit }, BCH);
  else if (inR(f, 1063, 1148)) BR({ expr: 'proud', L: 'hip', R: 'point', look: -0.3, headTilt: 3 }, BP);
  else if (inR(f, 1148, 1264)) BR({ expr: 'proud', L: 'hip', R: 'hip', look: -0.2 }, [0.9, 0, -1.2]);
  else if (inR(f, 1543, 1590)) BR({ expr: 'smug', L: 'cross', R: 'cross', look: -0.4, ...sit }, BCH);
  else if (inR(f, 1590, 1715)) BR({ expr: 'shock', L: 'cross', R: 'hang', look: -0.3, ...sit }, BCH);
  else if (inR(f, 1715, 1843)) BR({ expr: f < 1800 ? 'shock' : 'pained', L: 'head', R: 'hip', look: -0.3, ...sit }, BCH);
  else if (inR(f, 1843, 1980)) BR({ expr: 'nervous', L: 'hip', R: 'hip', look: 0.5, ...sit }, BCH);
  else if (inR(f, 1980, 2053)) BR({ expr: f < 2040 ? 'dazed' : 'pained', L: 'hip', R: 'hip', look: 0.0, ...sit }, BCH);

  // ---- madame Rossi ----
  if (inR(f, 1843, 1980)) RO({ expr: f < 1912 ? 'stern' : 'stubborn', L: 'hip', R: f < 1930 ? 'hip' : 'point', look: f < 1930 ? -0.3 : -0.8 }, RP(f));
  // ---- passants ----
  if (inR(f, 854, 931)) out.push(...crowd(T, f, { center: [0.9, 0, -3.5], n: 6, w: 6.4, d: 0.8, outfits: ['pas1', 'pas2', 'pas3', 'pas4'], exprs: ['laugh', 'grin', 'smile'], seed: 4, arms: ['up', 'point', 'up', 'cross'] }));
  if (inR(f, 757, 854)) out.push(...crowd(T, f, { center: [0.9, 0, -4.2], n: 4, w: 6.0, d: 0.6, outfits: ['pas1', 'pas2', 'pas3', 'pas4'], exprs: ['grin', 'smile'], seed: 8, arms: ['cross', 'up'] }));
  return out;
};
export const fxAt = () => [];
