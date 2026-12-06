// « Bertha Benz » (Histoire vraie, série Le monde insolite) — 68,1 s, 30 fps, 2043 images. Cadres calés sur phrases.json (whisper).
// Monde : web/world.js. Route le long de x (caméras côté +z) : atelier Benz x 0, village x 60, pharmacie x 130, forge x 200, côte x 262-304, Pforzheim x 480.
// Héroïne : Bertha (robe bleue, chignon + longue épingle dorée). Secondaires : ses deux fils (Eugen, Richard). Moqueur : le cocher (haut-de-forme, moustache). Figurants : villageois.
// Plant : l'épingle dans le chignon (phrase 2, 140-237, gros plan) -> retour (phrase 13, 1464-1479, MÊME cadrage : elle la retire) puis dans le tuyau (1480-1513).
// Plant 2 (jarretière) : non montré au départ (robe longue) ; elle apparaît seulement à la phrase 13.
import { M as E, frameOn, frameTwo, clamp, lerp, ramp, idle, blinkAt, q, calm, transition, shake, hop, run, tremble, crowd, posesAt, fallOver, crane } from '../motion.js';
import { mood, blendMood } from '../moods.js';
import { GX, VX, PX, FX, TX, IX, roadY } from './world.js';
export const FPS = 30, TOTAL = 2043, DECK = 0;
export const LOOP = false;
export const LOOP_NOTE = 'la fin revient au plan de côté de la voiture (même cadrage que l\'image 0), en lumière dorée';
export const SHOTS = [
  { id: 'accroche', a: 0, b: 67 }, { id: 'karl', a: 68, b: 93 }, { id: 'fils', a: 94, b: 139 }, { id: 'epingle', a: 140, b: 237 }, { id: 'ville', a: 238, b: 359 }, { id: 'maison', a: 360, b: 452 },
  { id: 'cocher', a: 453, b: 487 }, { id: 'moqueur', a: 488, b: 576 }, { id: 'levier', a: 577, b: 677 }, { id: 'essence', a: 678, b: 716 }, { id: 'pharmacie', a: 717, b: 824 },
  { id: 'appelle', a: 825, b: 877 }, { id: 'foule', a: 878, b: 944 }, { id: 'chaine', a: 945, b: 982 }, { id: 'forge', a: 983, b: 1010 }, { id: 'chaise', a: 1011, b: 1101 },
  { id: 'cote', a: 1102, b: 1142 }, { id: 'pousse', a: 1143, b: 1188 }, { id: 'pari', a: 1189, b: 1256 }, { id: 'circuit', a: 1257, b: 1284 }, { id: 'ovale', a: 1285, b: 1349 },
  { id: 'test', a: 1350, b: 1410 }, { id: 'tuyau', a: 1411, b: 1463 }, { id: 'epingle2', a: 1464, b: 1479 }, { id: 'debouche', a: 1480, b: 1513 }, { id: 'fil', a: 1514, b: 1544 },
  { id: 'jarretiere', a: 1545, b: 1596 }, { id: 'freins', a: 1597, b: 1637 }, { id: 'cuir', a: 1638, b: 1704 }, { id: 'nuit', a: 1705, b: 1772 }, { id: 'chapeau', a: 1773, b: 1830 },
  { id: 'telegraphe', a: 1831, b: 1873 }, { id: 'karl2', a: 1874, b: 1921 }, { id: 'frein', a: 1922, b: 1990 }, { id: 'fin', a: 1991, b: 2042 },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

// ---------- lumière : aube chaude (accroche), plein jour, soir dans la côte, explication bleue, nuit lumineuse à Pforzheim, lampe, doré ----------
const MATIN = mood('matin'), JOUR = mood('jour'), SOIR = mood('soir'), EXPL = mood('explication'), NUIT = mood('nuit'), LAMPE = mood('lampe', { hemi: 1.3 }), DORE = mood('dore');
export const lightFor = (S, f) => {
  if (f < 140) return blendMood(DORE, MATIN, ramp(f, 0, 60));
  if (f < 238) return MATIN;
  if (f < 360) return blendMood(MATIN, JOUR, ramp(f, 238, 330));
  if (f < 1102) return JOUR;
  if (f < 1257) return blendMood(JOUR, SOIR, 0.9 * ramp(f, 1102, 1135));
  if (f < 1411) return blendMood(SOIR, EXPL, ramp(f, 1257, 1275));
  if (f < 1705) return blendMood(EXPL, JOUR, 0.45 + 0.4 * ramp(f, 1411, 1460));
  if (f < 1831) return blendMood(JOUR, NUIT, ramp(f, 1705, 1735));
  if (f < 1922) return LAMPE;
  return blendMood(LAMPE, DORE, ramp(f, 1922, 1950));
};

// ---------- la voiture ----------
const BX = 8, SIGN_X = 26, VCAR = VX + 4, PCAR = 104, FCAR = 136, CHCAR = 190, FOCAR = FX - 4, HC0 = 270, TCAR = 345, WCAR = 360, BRCAR = 378, NCAR = TX - 4;
const ROT = (x) => x / 0.7;   // angle de roue : distance / rayon (0,7 m)
const OV = [8, 8, 11.2, 5.2];    // ovale d'essai [cx, cz, a, b]
const ovalPt = (f) => { const t = (f - 1257) * 0.055 + 0.6; return { x: OV[0] + OV[2] * Math.cos(t), z: OV[1] + OV[3] * Math.sin(t), ry: Math.atan2(-OV[3] * Math.cos(t), -OV[2] * Math.sin(t)), rot: t * 7 }; };
export const carAt = (f) => {
  const st = (x, o = {}) => ({ x, z: 0, rot: ROT(x), ry: 0, jolt: 0, ...o });
  if (f < 68) { const x = lerp(-3, BX, E.smooth(ramp(f, 0, 68))); return st(x, { jolt: 0.6 }); }
  if (f < 238) return st(BX);
  if (f < 300) { const x = lerp(BX, SIGN_X - 2, E.smooth(ramp(f, 238, 300))); return st(x, { jolt: 0.5 }); }
  if (f < 453) return st(SIGN_X - 2);
  if (f < 577) return st(VCAR);
  if (f < 678) { const x = VCAR + 1.5 * E.smooth(ramp(f, 618, 656)); return st(x, { jolt: f > 600 && f < 664 ? 2.5 : 0 }); }
  if (f < 825) return st(PCAR);
  if (f < 945) return st(FCAR);
  if (f < 969) { const x = lerp(CHCAR - 5, CHCAR, E.easeOut(ramp(f, 945, 962))); return st(x, { jolt: f < 956 ? 1 : 0 }); }
  if (f < 1102) return st(f < 983 ? CHCAR : FOCAR);
  if (f < 1143) { const x = lerp(HC0 - 8, HC0, E.easeOut(ramp(f, 1102, 1130))); return st(x, { jolt: f < 1130 ? 1.2 : 0 }); }
  if (f < 1257) { const x = HC0 + 2.5 * ramp(f, 1143, 1189) + 0.4 * ramp(f, 1189, 1256); return st(x, { jolt: f < 1189 ? 1.5 : 0 }); }
  if (f < 1350) { const o = ovalPt(f); return { x: o.x, z: o.z, rot: o.rot, ry: o.ry, jolt: 0.4 }; }
  if (f < 1411) { const x = 316 + 0.17 * (f - 1350) * 1.0; return st(x, { jolt: 0.6 }); }
  if (f < 1514) return st(TCAR);
  if (f < 1597) return st(WCAR);
  if (f < 1705) return st(BRCAR + (f > 1672 ? 3 * ramp(f, 1672, 1705) : 0));
  if (f < 1773) { const x = lerp(NCAR - 22, NCAR, E.easeOut(ramp(f, 1705, 1772))); return st(x, { jolt: 0.5 }); }
  return st(NCAR);
};
// sièges (y du « sol » de la carte assise, z relatif) : Bertha au guidon, les fils derrière elle sur le banc / la plateforme
const BERTHA_OFF = [0.0, 0.55, 0.1], EUGEN_OFF = [-0.95, 0.55, -0.05], RICHARD_OFF = [-1.45, 0.55, 0.0];
const bertha = (cx) => [cx + BERTHA_OFF[0], BERTHA_OFF[1] + roadY(cx), BERTHA_OFF[2]];
const COCH = { v: [VX + 11, 0, 2.0], ph: [PX + 4.5, 0, 2.0], fo: [FX + 2.4, 0.0, -2.0], hl: [HC0 + 16, roadY(HC0 + 16), 3.0], pf: [TX + 4, 0, 1.6] };
const SMITH = [FX - 0.9, 0, -3.1];
const PH_K = [IX.pharma - 0.1, 0, -2.6], PH_C = [IX.pharma - 0.1, 0, -0.4], KARL_B = [IX.chambre + 0.6, 0.5, -2.9], TELE = [IX.bureau, 0, -3.1];

// ---------- monde animé ----------
export const worldAt = (f) => {
  const c = carAt(f), S = { lampes: 1 };
  S.car = [c.x, c.z, c.rot, c.ry, c.jolt, undefined, undefined];
  S.chain = f >= 958 && f < 1074 ? 1 : 0;
  S.pipe = f < 1500 ? 0 : 1; S.pipeVis = f >= 1400 && f < 1514 ? 1 : 0;
  if (f >= 1480 && f < 1513) { const t = ramp(f, 1480, 1500), px = TCAR - 0.54; S.pin = [px + 0.6 - 0.5 * E.smooth(t) + (f > 1496 ? 0.3 * ramp(f, 1496, 1510) : 0), 1.45 - 0.17 * E.smooth(t), 1.5 - 0.6 * E.smooth(t), 0.25]; }
  S.wireVis = f >= 1500 && f < 1597 ? 1 : 0; S.wire = f >= 1560 ? ramp(f, 1560, 1590) : 0;
  S.brakeVis = f >= 1590 ? 1 : 0; S.leather = f >= 1640 ? E.smooth(ramp(f, 1642, 1672)) : 0;
  if (f >= 678 && f < 717) S.can = [PCAR + 2.2, 0.0, 1.6, 1.5];
  if (f >= 760 && f < 800) S.bot = [PH_K[0] + 0.5, 1.35 + 0.1 * Math.sin(f * 0.2), PH_K[2] + 1.0, 0];
  if (f >= 878 && f < 925) S.bot = [FCAR - 1.35, 1.75, 0.2, ramp(f, 878, 900) * 2.0];
  // chapeau du cocher qui s'envole (1789-1830)
  if (f >= 1789 && f < 1832) { const t = (f - 1789) / 30, y = Math.max(0.0, 2.9 + 4.2 * t - 5.5 * t * t); S.hat = [COCH.pf[0] + 0.35 * t * 1.4 + Math.max(0, t - 0.85) * 1.8, y + 0.02, COCH.pf[2] + 0.25, y > 0.02 ? t * 9 : Math.PI / 2]; }
  return S;
};

// ---------- caméras ----------
const sideCar = (cx, { d = 5.2, h = 0.9, dx = 0.8, ly = 1.25, lx = -0.1, fov = 40 } = {}) => ({ pos: [cx + dx, h, d], look: [cx + lx, ly, 0], fov, dist: d });
const BERTHA_CLOSE = (cx) => frameOn(bertha(cx), { headW: 0.5, yaw: -10, low: 8, sit: true, frameY: 0.4 });
const pipeCam = (cx) => ({ pos: [cx + 0.2, 1.7, 3.6], look: [cx + 0.47, 1.28, 0.84], fov: 38, dist: 3.4 });
const wireCam = (cx) => ({ pos: [cx + 0.2, 1.7, 3.6], look: [cx + 0.47, 1.28, 0.84], fov: 38, dist: 3.4 });
const brakeCam = (cx) => ({ pos: [cx + 0.2, 1.6, 3.6], look: [cx + 0.47, 1.2, 0.84], fov: 38, dist: 3.4 });
const chainCam = (cx) => ({ pos: [cx - 0.5, 2.2, 2.4], look: [cx - 0.74, 0.84, 0.7], fov: 36, dist: 2.0 });
const CAMS = [
  { f: 0, ...sideCar(-3), cut: true },
  { f: 68, ...frameOn(KARL_B, { headW: 0.4, yaw: 8, low: 4, sit: true }), cut: true },
  { f: 94, pos: [BX + 1.2, 1.4, 6.2], look: [BX - 1.5, 1.2, 0], fov: 42, dist: 6, cut: true },
  { f: 140, ...BERTHA_CLOSE(BX), cut: true, punch: [172], creep: 0.001 },
  { f: 238, pos: [14, 20, 30], look: [4, 0, -2], fov: 44, dist: 36, cut: true },
  { f: 360, ...frameOn(bertha(SIGN_X - 2), { headW: 0.34, yaw: 24, low: 8, sit: true }), cut: true },
  { f: 453, ...frameOn(COCH.v, { headW: 0.36, yaw: 8, low: 10 }), cut: true },
  { f: 488, ...frameOn(COCH.v, { headW: 0.62, yaw: 6, low: 12, frameY: 0.44 }), move: 6, punch: [496, 520] },
  { f: 577, pos: [VCAR - 0.4, 1.35, 4.4], look: [VCAR - 0.9, 1.35, 0], fov: 40, dist: 4.4, cut: true },
  { f: 618, pos: [VCAR - 0.6, 1.5, 3.4], look: [VCAR - 1.5, 1.45, 0], fov: 36, dist: 3.4, move: 8 },
  { f: 678, pos: [PCAR + 0.8, 1.3, 4.6], look: [PCAR + 0.8, 1.0, 0.5], fov: 42, dist: 4.6, cut: true },
  { f: 717, ...frameTwo(PH_K, PH_C, { headW: 0.26, yaw: 0, low: 4 }), cut: true },
  { f: 760, ...frameOn(PH_C, { headW: 0.4, yaw: -6, low: 6 }), move: 8 },
  { f: 825, ...frameOn(COCH.ph, { headW: 0.4, yaw: -8, low: 12 }), cut: true, punch: [858] },
  { f: 878, pos: [FCAR - 0.6, 1.5, 6.2], look: [FCAR + 1.2, 1.3, 0], fov: 46, dist: 6, cut: true },
  { f: 945, ...chainCam(CHCAR), cut: true },
  { f: 983, ...frameOn(SMITH, { headW: 0.4, yaw: 8, low: 8 }), cut: true },
  { f: 1011, ...frameTwo(SMITH, COCH.fo, { headW: 0.26, yaw: -4, low: 6 }), cut: true },
  { f: 1102, pos: [HC0 - 6, 1.6, 9.5], look: [HC0 + 2, 2.8, 0], fov: 50, dist: 9, cut: true },
  { f: 1143, ...frameTwo([HC0 + 2.5 - 2.9, roadY(HC0 + 2.5), 0.3], [HC0 + 2.5 - 3.6, roadY(HC0 + 2.5), -0.2], { headW: 0.26, yaw: 14, low: 6 }), cut: true },
  { f: 1189, ...frameOn(COCH.hl, { headW: 0.4, yaw: -10, low: 14 }), cut: true, punch: [1214] },
  { f: 1257, pos: [0, 0, 0], look: [0, 0, 0], fov: 40, cut: true },   // piloté par base() : caméra qui accompagne la voiture sur l'ovale
  { f: 1285, pos: [0, 0, 0], look: [0, 0, 0], fov: 40, cut: true },   // piloté par base() : grue
  { f: 1350, pos: [0, 0, 0], look: [0, 0, 0], fov: 40, cut: true },   // piloté par base() : accompagne
  { f: 1411, ...pipeCam(TCAR), cut: true },
  { f: 1464, ...BERTHA_CLOSE(TCAR), cut: true },
  { f: 1480, ...pipeCam(TCAR), cut: true, punch: [1500] },
  { f: 1514, ...wireCam(WCAR), cut: true },
  { f: 1597, ...brakeCam(BRCAR), cut: true },
  { f: 1705, pos: [0, 0, 0], look: [0, 0, 0], fov: 40, cut: true },   // piloté par base()
  { f: 1773, ...frameOn(COCH.pf, { headW: 0.3, yaw: -8, low: 6, frameY: 0.52 }), cut: true },
  { f: 1831, ...frameOn(TELE, { headW: 0.4, yaw: 6, low: 4 }), cut: true },
  { f: 1874, ...frameOn(KARL_B, { headW: 0.42, yaw: 8, low: 4, sit: true }), cut: true, punch: [1900] },
  { f: 1922, ...brakeCam(NCAR + 0.0), cut: true },
  { f: 1991, ...sideCar(NCAR, { d: 5.2, dx: 0.8 }), move: 22 },
];
const base = (f) => {
  const c = carAt(f);
  if (f < 68) return { ...sideCar(c.x), roll: 0 };
  if (f >= 238 && f < 360) return crane([20, 0, 0], f, 238, 120, { from: { r: 34, h: 20, yaw: -28, lookUp: 0 }, to: { r: 13, h: 3, yaw: 10, lookUp: 1.4 }, fov: 44 });
  if (f >= 1257 && f < 1285) { const k = f - 1257; return { pos: [c.x + 0.6, 1.0, c.z + 5.0 - 0.012 * k * 5], look: [c.x + 0.1, 1.2, c.z], fov: 40, dist: 5, roll: 0 }; }
  if (f >= 1285 && f < 1350) return crane([8, 0, 8], f, 1285, 64, { from: { r: 8, h: 2.4, yaw: 22, lookUp: 1.1 }, to: { r: 46, h: 32, yaw: -14, lookUp: 0 }, fov: 42 });
  if (f >= 1350 && f < 1411) return { ...sideCar(c.x, { d: 5.0, dx: 1.6, h: 1.0, ly: 1.25, lx: 0.2, fov: 42 }), roll: 0 };
  if (f >= 1705 && f < 1773) return { ...sideCar(c.x, { d: 5.6, dx: 1.4, h: 1.1, ly: 1.4, lx: 0.2, fov: 42 }), roll: 0 };
  return calm(CAMS, f);
};
const TRS = [[94, 'whip', 1], [238, 'rise', 1], [360, 'whip', 1], [453, 'whip', 1], [678, 'whip', 1], [717, 'push', 1], [825, 'whip', 1], [945, 'whip', 1], [1102, 'whip', 1], [1257, 'push', 1], [1411, 'push', 1], [1705, 'whip', 1], [1831, 'push', 1], [1922, 'push', 1], [68, 'whip', -1], [140, 'push', 1], [577, 'push', 1], [983, 'whip', -1], [1011, 'push', 1], [1143, 'push', 1], [1189, 'push', 1], [1285, 'push', 1], [1464, 'push', 1], [1480, 'push', 1], [1514, 'whip', 1], [1597, 'whip', -1], [1773, 'push', 1], [1874, 'whip', 1]];
export const camAt = (f) => {
  for (const [b, type, dir] of TRS) if (f >= b - 7 && f < b + 7) return transition(type, base(b - 8), base(b + 7), f, b - 7, 14, { dir });
  let c = base(f);
  if (f >= 618 && f < 640) c = shake(c, f, 618, 0.04, 18);
  if (f >= 957 && f < 969) c = shake(c, f, 957, 0.06, 12);
  if (f >= 1597 && f < 1625) c = shake(c, f, 1597, 0.03, 26);
  return c;
};
export const dofAt = (f) => { const C = camAt(f); const d = C.dist ?? Math.hypot(C.pos[0] - C.look[0], C.pos[1] - C.look[1], C.pos[2] - C.look[2]); const id = shotAt(f).id; return { focus: d, cinf: id === 'ville' || id === 'ovale' || id === 'foule' ? 1 : 3 }; };

// ---------- effets 3D ----------
export const envAt = (f) => {
  const E_ = { motes: 0.04 }, c = carAt(f);
  const eng = [c.x - 1.55, 1.3, 0.0];
  const moving = (f < 68) || (f >= 238 && f < 300) || (f >= 618 && f < 664) || (f >= 1102 && f < 1190) || (f >= 1257 && f < 1411) || (f >= 1705 && f < 1773);
  const sm = [];
  if (moving) sm.push({ at: eng, f0: f - 60, f1: f + 1, rate: 14, size: 0.5, col: f >= 618 && f < 664 ? '#4a4048' : '#e8e2da', rise: 0.7 });
  if (f >= 577 && f < 618) sm.push({ at: eng, f0: 580, f1: 618, rate: 10, size: 0.45, col: '#cfc8c0', rise: 0.6 });
  if (f >= 1597 && f < 1672) sm.push({ at: [BRCAR + 0.47, 1.2, 1.0], f0: 1597, f1: 1655, rate: 10, size: 0.22, col: '#cfc8c0', rise: 0.5 });
  if (f >= 1480 && f < 1513) sm.push({ at: [TCAR + 0.47, 1.28, 1.0], f0: 1500, f1: 1513, rate: 14, size: 0.3, col: '#6a5a50', rise: 0.4 });
  if (f >= 1773 && f < 1831) sm.push({ at: [NCAR - 1.55, 1.3, 0], f0: 1773, f1: 1830, rate: 5, size: 0.4, col: '#dfe6ff', rise: 0.6 });
  if (sm.length) E_.smoke = sm;
  const sp = [];
  if (f >= 950 && f < 970) sp.push({ at: [CHCAR - 0.74, 0.9, 0.7], f0: 955, f1: 968, rate: 40, col: '#ffe08a', speed: 2.4, size: 0.18 });
  if (f >= 983 && f < 1102) sp.push({ at: [SMITH[0] + 1.1, 1.1, SMITH[2]], f0: 983, f1: 1074, rate: 18, col: '#ffd060', speed: 2.0, size: 0.16 });
  if (f >= 1514 && f < 1560) sp.push({ at: [WCAR + 0.47, 1.28, 1.0], f0: 1514, f1: 1560, rate: 30, col: '#aee0ff', speed: 1.6, size: 0.14 });
  if (f >= 140 && f < 238) sp.push({ at: [bertha(BX)[0] + 0.1, 3.0, 0.2], f0: 150, f1: 238, rate: 2, col: '#fff2a0', speed: 0.3, size: 0.14 });
  if (sp.length) E_.sparks = sp;
  if (f >= 983 && f < 1102) E_.embers = [{ at: [FX - 4.4, 1.0, -3.8], f0: 983, f1: 1102, rate: 12, col: '#ff9a3a' }];
  if (f >= 1102 && f < 1257) E_.smoke = [...(E_.smoke || []), { at: [c.x - 3, roadY(c.x), 0.5], f0: 1102, f1: 1257, rate: 6, size: 0.9, col: '#d8c0a0', rise: 0.3 }];
  return E_;
};

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.bertha = { tunic: '#2f6fb8', dress: '#2f6fb8', skin: '#f0c8a0', hair: '#4a2c1a', brows: '#3a2216', mop: 'chignon', cuffs: '#fff4d0', buttons: true, head: 1.04, legs: 0.95 };
  O.berthaN = { ...O.bertha, noPin: true };
  O.eugen = { tunic: '#2fa0a0', skin: '#f0c8a0', hair: '#6a3f26', brows: '#4a2c1a', mop: 'quiff', cuffs: '#fff4d0', head: 1.06, legs: 0.9 };
  O.richard = { tunic: '#e8872a', skin: '#f4cfa8', hair: '#c8963a', brows: '#a8762a', mop: 'spiky', head: 1.08, legs: 0.88 };
  O.cocher = { tunic: '#8a4a22', skin: '#e0a880', hat: 'tophat', moustache: '#3a2418', brows: '#3a2418', sash: '#c8312c', stout: true, buttons: true, head: 1.06 };
  O.cocherN = { tunic: '#8a4a22', skin: '#e0a880', hair: '#7a6a5a', mop: 'mop', moustache: '#3a2418', brows: '#3a2418', sash: '#c8312c', stout: true, buttons: true, head: 1.06 };
  O.forgeron = { tunic: '#6a6a78', skin: '#c88a60', hair: '#2a1a14', brows: '#2a1a14', mop: 'spiky', apron: '#5a3b2a', moustache: '#2a1a14', stout: true, cuffs: '#3a3a46', head: 1.06 };
  O.pharmacien = { tunic: '#f2f2ee', skin: '#f0c8a0', hair: '#b8b4b0', brows: '#8a8480', mop: 'mop', moustache: '#b8b4b0', buttons: true, head: 1.04 };
  O.karl = { tunic: '#f6efe0', skin: '#f0c8a0', hat: 'bonnet', hatCol: '#f6efe0', hatBand: '#e8dcc0', moustache: '#3a2418', brows: '#3a2418', head: 1.05 };
  O.karlJ = { ...O.karl };
  O.vilA = { tunic: '#e8c24a', skin: '#f0c8a0', hat: 'paille', moustache: '#6a4a2a', buttons: true };
  O.vilB = { tunic: '#e8486a', skin: '#b07a4a', hair: '#1a1210', mop: 'mop', scarf: '#ffd23a' };
  O.vilC = { tunic: '#8a3fc8', skin: '#e0a880', hair: '#a8501e', mop: 'spiky', dress: '#8a3fc8' };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), tilt: q(I.tilt, 0), headTilt: q(I.headTilt, 0), ...o }; };
const laugh = (f) => ({ dy: Math.abs(Math.sin(f * 0.5)) * 0.03, roll: Math.sin(f * 0.5) * 0.04, marks: false });
const SIT = { sit: true, seat: false };

export const actorsAt = (f, T) => {
  const out = [], c = carAt(f), cx = c.x;
  const ry = roadY(cx), tr = c.jolt ? { dy: Math.abs(Math.sin(f * 1.7)) * 0.03 * c.jolt } : {};
  const carOn = !(f >= 717 && f < 825) && !(f >= 1831 && f < 1922);
  // ---------------- Bertha ----------------
  let be = null, bp = null, bx = {}, who = 'bertha';
  if (carOn) {
    const seat = [cx + BERTHA_OFF[0], BERTHA_OFF[1] + (f >= 1257 && f < 1350 ? 0 : roadY(cx)), c.z + BERTHA_OFF[2]]; bp = seat; bx = { ...SIT, ...tr, ground: 0 };
    if (f < 68) be = { expr: 'determined', L: 'hip', R: 'reach', look: 0.5 };
    else if (f < 140) be = { expr: 'determined', L: 'hip', R: 'reach', look: -0.3 };
    else if (f < 238) be = { expr: f < 190 ? 'determined' : 'proud', L: 'hip', R: 'reach', look: 0.2, headTilt: 3 };
    else if (f < 300) be = { expr: 'determined', L: 'hip', R: 'reach', look: 0.5 };
    else if (f < 360) be = { expr: 'determined', L: 'hip', R: 'reach', look: 0.5 };
    else if (f < 453) be = { expr: f < 392 ? 'determined' : 'proud', L: 'hip', R: 'point', look: 0.8 };
    else if (f < 488) be = { expr: 'stubborn', L: 'hip', R: 'reach', look: 0.7 };
    else if (f < 577) be = { expr: 'determined', L: 'hip', R: 'reach', look: 0.5 };
    else if (f < 618) be = { expr: 'determined', ...posesAt([[577, 'hip', 'reach'], [596, 'hip', 'up']], f), look: -0.3 };
    else if (f < 678) be = { expr: f < 660 ? 'nervous' : 'pained', L: 'hip', R: 'reach', look: -0.4, ...tr };
    else if (f >= 825 && f < 878) be = { expr: 'determined', L: 'hip', R: 'reach', look: 0.5 };
    else if (f < 945) be = { expr: 'stubborn', L: 'lift', R: 'lift', look: -0.6, headTilt: -3 };
    else if (f < 1102) be = { expr: 'nervous', L: 'hip', R: 'reach', look: 0.4 };
    else if (f < 1143) be = { expr: 'nervous', L: 'hip', R: 'reach', look: -0.4, ...tr };
    else if (f < 1257) be = { expr: 'determined', L: 'hip', R: 'reach', look: -0.5, ...tr };
    else if (f < 1350) be = { expr: 'smile', L: 'hip', R: 'reach', look: 0.3 };
    else if (f < 1411) be = { expr: 'proud', L: 'hip', R: 'reach', look: 0.5 };
    else if (f < 1464) be = { expr: 'determined', L: 'hip', R: 'reach', look: 0.4 };
    else if (f < 1480) { who = 'berthaN'; be = { expr: 'determined', ...posesAt([[1464, 'hip', 'reach'], [1466, 'hip', 'up']], f), holdR: 'tool', look: 0.1, headTilt: 3 }; }
    else if (f < 1705) { who = f >= 1464 ? 'berthaN' : 'bertha'; be = { expr: f < 1597 ? 'determined' : 'nervous', L: 'hip', R: 'reach', look: 0.4 }; }
    else if (f < 1773) { who = 'berthaN'; be = { expr: 'proud', L: 'hip', R: 'reach', look: 0.5 }; }
    else { who = 'berthaN'; be = { expr: 'grin', L: 'hip', R: 'wave', wv: q(f * 0.4, 1), look: 0.5 }; }
    if (f >= 1257 && f < 1350) { bp[1] = BERTHA_OFF[1]; bp[2] = c.z + 0.1; }
  } else if (f >= 717 && f < 825) { bp = PH_C; be = f < 760 ? { expr: 'determined', L: 'hip', R: 'point', look: -0.3 } : { expr: 'smile', L: 'hip', R: 'reach', look: -0.3 }; who = 'bertha'; bx = { s: 1.0, ground: 0 }; }
  else if (f >= 1831 && f < 1874) { bp = TELE; be = { expr: 'determined', L: 'hip', R: 'show', holdR: 'paper', look: 0.2 }; who = 'berthaN'; bx = { ground: 0 }; }
  if (be && bp) out.push(R_(T, who, life(f, 3, be), bp, { s: 1.0, ground: bp[1], ...bx }));

  // ---------------- les fils (Eugen, Richard) ----------------
  if (f < 94) { if (f < 68) { for (const [w, off, sd] of [['eugen', EUGEN_OFF, 7], ['richard', RICHARD_OFF, 9]]) out.push(R_(T, w, life(f, sd, { expr: 'smile', L: 'hip', R: 'hip', look: 0.4 }), [cx + off[0], off[1], c.z + off[2]], { s: w === 'eugen' ? 0.8 : 0.72, ground: 0, ...SIT, ...tr })); } }
  else if (carOn) {
    const board = f < 140 ? (k) => ramp(f, 100 + k * 8, 124 + k * 8) : () => 1;
    for (const [w, off, sd, k] of [['eugen', EUGEN_OFF, 7, 0], ['richard', RICHARD_OFF, 9, 1]]) {
      const t = board(k), x = lerp(cx - 3.2 - k * 0.7, cx + off[0], E.smooth(t)), y = lerp(0, off[1], E.smooth(t)) + (t > 0 && t < 1 ? Math.sin(Math.PI * t) * 0.5 : 0), z = lerp(1.6, c.z + off[2], t);
      const ex = f < 140 ? (t < 1 ? 'grin' : 'smile') : f < 360 ? 'smile' : f < 488 ? 'nervous' : f < 618 ? 'nervous' : f < 660 ? 'shock' : f < 945 ? 'smile' : f < 1102 ? 'nervous' : f < 1350 ? 'nervous' : f < 1705 ? 'determined' : 'grin';
      const arms = t < 1 ? { L: 'flail', R: 'flail', wv: q(f * 0.5, 1) } : { L: 'hip', R: 'hip' };
      if (f >= 1143 && f < 1189) continue;
      out.push(R_(T, w, life(f, sd, { expr: ex, ...arms, look: 0.4 }), [x, y, z], { s: w === 'eugen' ? 0.8 : 0.72, ground: 0, ...(t >= 1 ? SIT : {}), ...tr }));
    }
    if (f >= 1143 && f < 1189) {   // les fils poussent la voiture dans la côte
      for (const [w, dx, sd] of [['eugen', -3.1, 7], ['richard', -3.9, 9]]) { const x = cx + dx, tt = tremble(f, 0.012, sd);
        out.push(R_(T, w, life(f, sd, { expr: 'pained', L: 'push', R: 'push', look: 0.7 }), [x, roadY(x), 0.3 + (sd === 9 ? -0.2 : 0)], { s: w === 'eugen' ? 0.8 : 0.72, ground: 0, ...tt, tilt: 8 })); }
    }
  }

  // ---------------- le cocher (moqueur) ----------------
  let co = null, cp = null, cox = {}, cwho = f < 1789 ? 'cocher' : 'cocherN';
  if (f >= 453 && f < 488) { cp = COCH.v; co = { expr: 'laugh', L: 'belly', R: 'hip', look: -0.6 }; cox = laugh(f); }
  else if (f >= 488 && f < 577) { cp = COCH.v; co = { expr: f < 534 ? 'smug' : 'laugh', L: 'hip', R: 'point', look: -0.6, headTilt: 5 }; if (f >= 534) cox = laugh(f); }
  else if (f >= 577 && f < 678) { cp = COCH.v; co = { expr: 'smug', L: 'cross', R: 'cross', look: -0.7 }; }
  else if (f >= 825 && f < 878) { cp = COCH.ph; co = { expr: 'laugh', L: 'up', R: 'up', look: -0.2, ...{} }; cox = { dy: Math.abs(Math.sin(f * 0.35)) * 0.05 }; }
  else if (f >= 878 && f < 945) { cp = [PX + 9.5, 0, 2.6]; co = { expr: 'laugh', L: 'belly', R: 'point', look: -0.7 }; cox = laugh(f); }
  else if (f >= 1011 && f < 1102) { cp = COCH.fo; co = { expr: 'smug', L: 'cross', R: 'cross', look: -0.6, ...SIT }; cox = { ...SIT }; }
  else if (f >= 1102 && f < 1143) { cp = COCH.hl; co = { expr: 'smug', L: 'cross', R: 'cross', look: -0.7 }; }
  else if (f >= 1189 && f < 1257) { cp = COCH.hl; co = { expr: f < 1215 ? 'sly' : 'laugh', L: 'hip', R: f < 1215 ? 'point' : 'up', look: -0.6, headTilt: 5 }; if (f >= 1228) cox = laugh(f); }
  else if (f >= 1773 && f < 1831) { cp = COCH.pf; co = f < 1789 ? { expr: 'smug', L: 'cross', R: 'cross', look: -0.6 } : { expr: 'shock', L: 'head', R: 'head', look: 0.0 }; cox = f >= 1789 ? { ...hop(f, 1789, 0.25, 12) } : {}; }
  if (co && cp) out.push(R_(T, cwho, life(f, 13, co), cp, { s: 1.0, ground: cp[1], ...cox }));

  // ---------------- forgeron ----------------
  if (f >= 983 && f < 1102) { const k = (f % 14) / 14, up = k < 0.5; out.push(R_(T, 'forgeron', life(f, 17, { expr: 'determined', L: 'hip', R: up ? 'up' : 'reach', look: 0.5 }), SMITH, { s: 1.0, ground: 0 })); }

  // ---------------- pharmacien ----------------
  if (f >= 717 && f < 825) out.push(R_(T, 'pharmacien', life(f, 19, { expr: f < 760 ? 'suspicious' : 'smile', L: 'hip', R: f < 750 ? 'hip' : 'show', look: 0.2 }), PH_K, { s: 1.0, ground: 0 }));

  // ---------------- foule du village ----------------
  if (f >= 858 && f < 945) out.push(...crowd(T, f, { center: [FCAR + 5, 0, 2.2], n: 8, w: 8, d: 3, outfits: ['vilA', 'vilB', 'vilC'], exprs: ['laugh', 'grin', 'smile'], seed: 3, cheer: 0.5, arms: ['point', 'belly', 'up'] }));
  if (f >= 453 && f < 678) out.push(...crowd(T, f, { center: [VX + 14, 0, -2.4], n: 4, w: 6, d: 1.6, outfits: ['vilA', 'vilB', 'vilC'], exprs: ['smile', 'grin'], seed: 5, arms: ['hang', 'hip'] }));
  if (f >= 1102 && f < 1257) out.push(...crowd(T, f, { center: [HC0 + 24, roadY(HC0 + 24), -2.2], n: 3, w: 3, d: 1, outfits: ['vilB', 'vilC'], exprs: ['smile', 'grin'], seed: 8, arms: ['hang', 'point'] }));
  if (f >= 1705 && f < 1831) out.push(...crowd(T, f, { center: [TX + 10, 0, -2.6], n: 5, w: 10, d: 1.5, outfits: ['vilA', 'vilB', 'vilC'], exprs: ['shock', 'smile', 'grin'], seed: 11, arms: ['hang', 'wave', 'up'] }));

  // ---------------- Karl ----------------
  if (f >= 68 && f < 94) out.push(R_(T, 'karl', life(f, 23, { expr: 'snore', L: 'hang', R: 'hang', ...SIT }), KARL_B, { s: 1.0, ground: 0, ...SIT }));
  if (f >= 1874 && f < 1922) out.push(R_(T, 'karl', life(f, 23, { expr: f < 1895 ? 'shock' : 'grin', L: 'hip', R: 'show', holdR: 'paper', ...SIT, look: 0.2 }), KARL_B, { s: 1.0, ground: 0, ...SIT }));
  return out;
};
export const fxAt = (f, T) => [];
