// « La guerre des émeus » (Histoire vraie, série Le monde insolite) — 64,5 s, 30 fps, 1934 images. Cadres calés sur phrases.json (whisper).
// Monde : web/world.js. Champ x -70..80 (piste z -4..4, blé derrière, réservoir en [22,-8]), camp x 100, bureau du ministre x 2000, salle de presse x 2500.
// Héros : le major (kaki, casque colonial, moustache rousse). Secondaires : le sergent (foulard orange), l'artilleur (foulard turquoise). Moqueur : le journaliste.
// Plant : le réservoir d'eau (phrase 5, 553-634, cadre RES_CAM) -> retour (phrase 6, 717-770, MÊME cadre RES_CAM, la mitrailleuse s'enraye devant).
import { M as E, frameOn, frameTwo, clamp, lerp, ramp, idle, blinkAt, q, calm, transition, shake, hop, tremble, crowd, posesAt, fallOver, crane, follow, track } from '../motion.js';
import { mood, blendMood } from '../moods.js';
import { RES, CAMP, IX, NEMU } from './world.js';
export const FPS = 30, TOTAL = 1934, DECK = 0;
export const LOOP = true;
export const SHOTS = [
  { id: 'accroche', a: 0, b: 69 }, { id: 'charge', a: 70, b: 142 }, { id: 'decor', a: 143, b: 206 }, { id: 'fermiers', a: 207, b: 268 }, { id: 'taille', a: 269, b: 312 },
  { id: 'ministre', a: 313, b: 375 }, { id: 'cartouches', a: 376, b: 429 }, { id: 'une', a: 430, b: 459 }, { id: 'moqueur', a: 460, b: 511 }, { id: 'diner', a: 512, b: 552 },
  { id: 'reservoir', a: 553, b: 634 }, { id: 'arrivent', a: 635, b: 680 }, { id: 'vise', a: 681, b: 716 }, { id: 'tire', a: 717, b: 770 }, { id: 'enraye', a: 771, b: 808 },
  { id: 'eclate', a: 809, b: 900 }, { id: 'camion', a: 901, b: 957 }, { id: 'tireur', a: 958, b: 1035 }, { id: 'jours', a: 1036, b: 1072 }, { id: 'rappel', a: 1073, b: 1110 },
  { id: 'part', a: 1111, b: 1133 }, { id: 'supplient', a: 1134, b: 1180 }, { id: 'revient', a: 1181, b: 1220 }, { id: 'expl1', a: 1221, b: 1304 }, { id: 'expl2', a: 1305, b: 1362 },
  { id: 'balle', a: 1363, b: 1412 }, { id: 'dix', a: 1413, b: 1488 }, { id: 'pluie', a: 1489, b: 1585 }, { id: 'repart', a: 1586, b: 1662 }, { id: 'broutent', a: 1663, b: 1726 },
  { id: 'journaux', a: 1727, b: 1785 }, { id: 'drapeau', a: 1786, b: 1850 }, { id: 'fin', a: 1851, b: 1933 },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const inS = (f, id) => { const s = SHOTS.find((x) => x.id === id); return f >= s.a && f <= s.b; };

// ---------- lumière : jour chaud (accroche, décor, moqueur), soir qui vient pendant les montées, bleu lumineux pour l'explication, doré pour le résultat ----------
const JOUR = mood('jour'), SOIR = mood('soir'), EXPL = mood('explication'), DORE = mood('dore');
export const lightFor = (S, f) => {
  if (f < 635) return JOUR;
  if (f < 1036) return blendMood(JOUR, SOIR, 0.8 * ramp(f, 635, 1036));
  if (f < 1221) return blendMood(SOIR, SOIR, 1);
  if (f < 1586) return blendMood(SOIR, EXPL, ramp(f, 1221, 1240));
  if (f < 1851) return blendMood(EXPL, DORE, ramp(f, 1586, 1606));
  return DORE;
};

// ---------- hasard déterministe ----------
const H = (i, k) => { const x = Math.sin((i + 1) * 12.9898 + (k + 1) * 78.233) * 43758.5453; return x - Math.floor(x); };
const mod = (a, n) => ((a % n) + n) % n;

// ---------- les émeus ----------
// base : ils broutent. 8 près des fermiers (zone mangée), les autres dispersés dans le blé.
const BASE = Array.from({ length: NEMU }, (_, i) => i < 9
  ? { x: -10 + H(i, 1) * 12.5, z: -6.2 - H(i, 2) * 5, cap: H(i, 3) * 6.28 }
  : { x: -40 + H(i, 1) * 100, z: -9 - H(i, 2) * 34, cap: H(i, 3) * 6.28 });
BASE[0] = { x: 0.9, z: -1.6, cap: Math.PI };       // celui qui se tient à côté du fermier (taille d'un homme)
const eM = (x, z, cap, ph, gait = 0, peck = 0, roll = 0, vis = 1) => [q(x, 3), q(z, 3), q(cap, 3), q(ph, 3), gait, q(peck, 2), q(roll, 3), vis];
const HIDE = [0, 0, 0, 0, 0, 0, 0, 0];
const pk = (f, i) => Math.pow(Math.max(0, Math.sin(f * 0.17 + i * 2.1)), 0.7);
const graze = (f, i, dx = 0, dz = 0) => { const b = BASE[i]; return eM(b.x + dx + 0.5 * Math.sin(f * 0.012 + i), b.z + dz, b.cap + 0.3 * Math.sin(f * 0.02 + i), f * 0.03 + i * 0.4, 0, pk(f, i)); };
const POND = (i) => [RES[0] - 7 + H(i, 4) * 6.5, RES[2] + 3.4 - H(i, 5) * 4.5];   // où ils boivent (côté gauche et devant du réservoir)
const C0 = [40, 0, -8];                                                          // le troupeau de la balle et de l'éclatement
const clusterPos = (i) => { const a = i * 2.4, rr = 0.6 + (i % 7) * 0.55; return [C0[0] + Math.cos(a) * rr * 1.3, C0[2] + Math.sin(a) * rr]; };
const ESC = (i) => ((i % 10) * 0.628 + 0.25);                                     // 10 groupes, 10 directions
const TIC = 5;                                                                    // le détenteur de la balle
export const emusAt = (f) => {
  const out = [];
  for (let i = 0; i < NEMU; i++) {
    let d;
    const fr = f >= 1851 ? f - 1851 : f;      // la fin rejoue l'accroche
    if (fr < 70 && (f < 70 || f >= 1851)) {   // 1. la ruée vers la caméra : lanes serrées, elles courent droit sur nous
      const lane = -5 + ((i * 7) % 17) * 0.62 + (H(i, 6) - 0.5) * 0.5, z0 = -30 + H(i, 7) * 38, sp = 11 + H(i, 8) * 3;
      const z = -32 + mod(z0 + 32 + sp * fr / 30, 40), x = lane * (0.7 + 0.3 * ramp(z, -32, 6)) + 0.5;
      d = z > 7.5 ? HIDE : eM(x, z, 1.5708 + (H(i, 9) - 0.5) * 0.12, fr * 0.1 + i * 0.37, 1, 0, 0);
    } else if (f >= 70 && f < 143) {          // 2. le troupeau file derrière le camion (de droite à gauche)
      const lane = -3.2 - H(i, 11) * 8, sp = 13 + H(i, 8) * 2, x = 26 - mod(H(i, 7) * 60 + sp * (f - 70) / 30, 62) + 6;
      d = i < 28 ? eM(x, lane, Math.PI + (H(i, 9) - 0.5) * 0.15, f * 0.1 + i * 0.37, 1, 0, 0) : HIDE;
    } else if (f >= 635 && f < 809) {         // arrivent vers le réservoir, puis boivent
      const [tx, tz] = POND(i), stag = H(i, 12) * 70, k = E.smooth(ramp(f, 600 + stag, 765 + stag * 0.4)), sx = -52 + H(i, 13) * 26, sz = -30 - H(i, 14) * 24;
      const x = lerp(sx, tx, k), z = lerp(sz, tz, k), run = k > 0 && k < 1;
      d = eM(x, z, run ? Math.atan2(tz - sz, tx - sx) : -2.8 + 0.5 * Math.sin(i), f * 0.1 + i * 0.37, run ? 1 : 0, run ? 0 : pk(f, i), 0);
    } else if (f >= 809 && f < 901) {         // éclatent en petits groupes dans tous les sens
      const [tx, tz] = POND(i), a = ESC(i) + (H(i, 5) - 0.5) * 0.3, t = Math.max(0, f - 809) / 30, dist = 13.5 * t * (0.5 + 0.5 * E.smooth(ramp(f, 809, 819)));
      d = eM(tx + Math.cos(a) * dist, tz + Math.sin(a) * dist, a, f * 0.1 + i * 0.37, 1, 0, 0);
    } else if (f >= 901 && f < 1036) {        // poursuite du camion : quelques émeus devant, qui zigzaguent
      const t = (f - 901) / 30, x0 = 8 + i * 1.6, z0 = -2.6 - (i % 5) * 1.5, ax = 13.5 + (i % 3) * 0.6;
      const x = x0 + ax * t, z = z0 - 0.9 * Math.sin(t * 2.2 + i) * (1 + (i % 3)), cap = Math.atan2(-2.0 * 0.9 * Math.cos(t * 2.2 + i) * 2.2 / 30 * 30, ax);
      d = i < 12 ? eM(x, z, cap * 0.25, f * 0.1 + i * 0.37, 1, 0, 0) : HIDE;
    } else if (f >= 1221 && f < 1363) {       // explication : un émeu double le camion puis change de direction d'un coup
      if (i === 1) { const t = f - 1221, tc = 91, x = t < tc ? 4 + 0.4 * t : 4 + 0.4 * tc + 0.4 * (t - tc) * Math.cos(1.25), z = t < tc ? 2.0 : 2.0 + 0.4 * (t - tc) * Math.sin(1.25);
        const turn = ramp(t, tc, tc + 6); d = z > 8 ? HIDE : eM(x, z, 1.25 * turn, f * 0.1, 1, 0, 0.12 * Math.sin(turn * 3.14), 1); }
      else if (i === 2) { const t = f - 1221, x = -6 + 0.4 * t, z = -5.4; d = eM(x, z, 0, f * 0.1 + 1, 1, 0, 0); }
      else d = HIDE;
    } else if (f >= 1363 && f < 1489) {       // la balle, puis l'éclatement en dix groupes
      const [cx, cz] = clusterPos(i);
      if (f < 1413) { const hit = i === TIC ? fallOver(f, 1384, 1, 10).roll * 0.5 : 0; d = i < 30 ? eM(cx, cz, 0.5 + H(i, 3) * 6, f * 0.03 + i * 0.4, 0, i === TIC && f >= 1384 ? 0 : pk(f, i), hit) : HIDE; }
      else { const a = ESC(i) + (H(i, 5) - 0.5) * 0.25, t = (f - 1413) / 30, dist = 13.5 * t * (0.4 + 0.6 * E.smooth(ramp(f, 1413, 1425))); d = i < 30 ? eM(cx + Math.cos(a) * dist, cz + Math.sin(a) * dist, a, f * 0.1 + i * 0.37, 1, 0, 0) : HIDE; }
    } else if (f >= 1586 && f < 1663) {       // le camion s'éloigne : ils broutent
      d = graze(f, i);
    } else d = graze(f, i);
    out.push(d);
  }
  return out;
};

// ---------- le camion ----------
const TS = 1.35;   // échelle du camion dans world.js (voir truckScale)
export const truckAt = (f) => {
  const st = (x, z = 0, o = {}) => ({ x, z, cap: 0, rot: x / 0.6, jolt: 0, ...o });
  if (f >= 70 && f < 143) return st(0.2 + 0.015 * (f - 70), 0, { jolt: 1 });
  if (f >= 376 && f < 430) return st(CAMP[0] + 6.5, -0.5);
  if (f >= 901 && f < 1036) return st(0 + 9 * (f - 901) / 30, 0, { jolt: 1.6 });
  if (f >= 1036 && f < 1111) return st(40, 0.4);
  if (f >= 1111 && f < 1134) { const t = (f - 1111) / 23; return st(40 + 24 * t * t, 0.4, { jolt: 1 }); }
  if (f >= 1181 && f < 1221) { const t = ramp(f, 1181, 1214); return st(lerp(-16, -3.4, E.easeOut(t)), 0, { jolt: t < 1 ? 1 : 0 }); }
  if (f >= 1221 && f < 1363) return st(10 + 8 * (f - 1221) / 30, 0, { jolt: 0.8 });
  if (f >= 1586 && f < 1663) { const t = (f - 1586) / 30; return st(-3 + 6 * t + 3 * t * t * 1.6, 0, { jolt: 0.8 }); }
  return null;
};

// ---------- places ----------
const FARM_A = [-3.0, 0, -0.9], FARM_B = [-1.2, 0, -0.5];
const MIN_P = [IX.bureau, 0, -3.1], JOUR_P = [IX.presse, 0, -1.3];
const RES_MAJ = [15.6, 0, -1.2], RES_GUN = [16.9, 0, -1.7], GUN_CAP = -2.8;
const GUN2 = [36.2, 0, 2.4];          // la mitrailleuse du plan « une balle »
const truckSeats = (T) => ({ major: [T.x - 2.1, 1.3, T.z + 0.1], gunner: [T.x - 0.45, 1.3, T.z - 0.2], sergent: [T.x - 3.1, 1.3, T.z + 0.0], gun: [T.x - 1.35, 1.3, T.z] });
export const worldAt = (f) => {
  const S = { lampes: 1, em: emusAt(f) }, T = truckAt(f);
  if (T) { S.truck = [T.x, T.z, T.cap, T.rot, T.jolt]; S.tgun = f >= 70 && f < 143 ? [0, 0] : (f >= 901 && f < 1036 ? [f % 4 < 2 && f > 930 && f < 1020 ? 1 : 0, 0] : [0, 0]); }
  if (f >= 553 && f < 809) { S.gun = [RES_GUN[0], 0, RES_GUN[2], GUN_CAP, f >= 765 ? 1 : 0, f >= 717 && f < 762 && f % 4 < 2 ? 1 : 0]; }
  if (f >= 1363 && f < 1413) { S.gun = [GUN2[0], 0, GUN2[2], -0.55, 0, f >= 1368 && f < 1372 ? 1 : 0]; if (f >= 1370 && f < 1384) { const [cx, cz] = clusterPos(TIC), k = (f - 1370) / 14; S.bullets = [[lerp(GUN2[0] + 1.6, cx, k), lerp(1.2, 1.0, k), lerp(GUN2[2] - 0.4, cz, k)]]; } }
  if (f >= 376 && f < 406) S.ammo = [CAMP[0] - 0.3, 0, 1.5];
  return S;
};

// ---------- caméras ----------
const RES_CAM = { pos: [12.4, 3.5, 6.2], look: [19.8, 0.3, -6.5], fov: 46, dist: 15 };
const CAM0 = { pos: [0.5, 0.8, 9.5], look: [0.5, 1.3, -10], fov: 56, dist: 14 };
const MAJ_T = (T) => truckSeats(T).major;
const T70 = truckAt(142), T1 = { x: T70.x, z: T70.z };
const emuB = BASE[2];
const CAMS = [
  { f: 0, ...CAM0, cut: true },
  { f: 70, ...frameOn(truckSeats(T1).major, { headW: 0.3, yaw: 6, low: 14 }), cut: true },
  { f: 143, pos: [0, 0, 0], look: [0, 0, 0], fov: 42, cut: true },    // piloté par base() : grue
  { f: 207, ...frameTwo(FARM_A, FARM_B, { headW: 0.23, yaw: 8, low: 4 }), cut: true },
  { f: 269, ...frameTwo([-1.8, 0, -0.9], [0.7, 0, -1.3], { headW: 0.22, yaw: 4, low: 6 }), move: 8 },
  { f: 313, ...frameOn(MIN_P, { headW: 0.4, yaw: 6, low: 8 }), cut: true },
  { f: 376, pos: [CAMP[0] + 0.2, 0.95, 3.4], look: [CAMP[0] - 0.3, 0.45, 1.5], fov: 36, dist: 3.4, cut: true },
  { f: 406, ...frameTwo([CAMP[0] - 2.6, 0, 1.4], [CAMP[0] - 4.2, 0, 1.1], { headW: 0.22, yaw: -8, low: 8 }), move: 10 },
  { f: 430, pos: [IX.presse + 1.3, 1.9, -1.0], look: [IX.presse + 1.3, 1.9, -3.9], fov: 38, dist: 2.9, cut: true },
  { f: 460, ...frameOn(JOUR_P, { headW: 0.42, yaw: -10, low: 8 }), move: 8, punch: [472] },
  { f: 512, ...frameOn(JOUR_P, { headW: 0.62, yaw: -8, low: 6, frameY: 0.42 }), move: 6, punch: [524] },
  { f: 553, ...RES_CAM, cut: true },
  { f: 635, pos: [9, 0.8, 3.2], look: [-6, 1.0, -14], fov: 54, dist: 18, move: 12 },
  { f: 681, ...frameOn(RES_MAJ, { headW: 0.4, yaw: 28, low: 12 }), move: 8, punch: [700] },
  { f: 717, ...RES_CAM, cut: true },
  { f: 771, pos: [RES_GUN[0] - 1.4, 1.35, RES_GUN[2] + 2.6], look: [RES_GUN[0] - 0.3, 1.25, RES_GUN[2]], fov: 34, dist: 3, move: 8 },
  { f: 809, pos: [0, 0, 0], look: [0, 0, 0], fov: 42, cut: true },    // piloté par base() : grue sur l'éclatement
  { f: 901, pos: [0, 0, 0], look: [0, 0, 0], fov: 46, cut: true },    // piloté par base() : poursuite
  { f: 958, pos: [0, 0, 0], look: [0, 0, 0], fov: 40, cut: true },    // piloté par base() : l'artilleur secoué
  { f: 1036, ...frameTwo([38.5, 0, 1.4], [40.3, 0, 1.0], { headW: 0.22, yaw: -4, low: 6 }), cut: true },
  { f: 1073, ...frameOn(MIN_P, { headW: 0.4, yaw: -10, low: 6 }), cut: true },
  { f: 1111, pos: [30, 1.7, 9], look: [48, 1.5, 0], fov: 46, dist: 20, cut: true },
  { f: 1134, ...frameTwo(FARM_A, FARM_B, { headW: 0.25, yaw: -10, low: 4 }), cut: true },
  { f: 1181, pos: [-7, 1.5, 8], look: [-6, 1.6, 0], fov: 48, dist: 8, cut: true },
  { f: 1221, pos: [19, 1.5, 12], look: [19, 1.3, 0], fov: 52, dist: 12, cut: true },
  { f: 1305, pos: [37, 1.5, 12], look: [37, 1.3, 0], fov: 52, dist: 12, cut: true },
  { f: 1363, pos: [34, 1.4, 8.4], look: [38.4, 1.2, -3], fov: 50, dist: 11, cut: true },
  { f: 1413, pos: [C0[0] + 6, 32, C0[2] + 11], look: [C0[0] + 4, 0, C0[2] - 3], fov: 54, dist: 34, cut: true },
  { f: 1489, ...frameOn([56, 0, 0], { headW: 0.36, yaw: -6, low: 6 }), cut: true },
  { f: 1586, pos: [-9, 1.7, 3.0], look: [30, 1.6, -0.5], fov: 42, dist: 40, cut: true },
  { f: 1663, pos: [-4.2, 1.3, -0.8], look: [-3.4, 1.1, -8.5], fov: 42, dist: 8, move: 8 },
  { f: 1727, ...frameOn(JOUR_P, { headW: 0.5, yaw: -8, low: 6 }), cut: true, punch: [1748] },
  { f: 1786, ...frameOn([0, 0, 1.2], { headW: 0.2, yaw: 0, low: 8 }), cut: true },
  { f: 1851, ...CAM0, cut: true },
];
const base = (f) => {
  if (inS(f, 'decor')) return crane([8, 0, -9], f, 143, 64, { from: { r: 36, h: 22, yaw: -30, lookUp: 0 }, to: { r: 16, h: 4.2, yaw: 8, lookUp: 1.3 }, fov: 44 });
  if (inS(f, 'eclate')) return crane([POND(0)[0] + 4, 0, POND(0)[1] - 2], f, 809, 92, { from: { r: 12, h: 7, yaw: -22, lookUp: 0.8 }, to: { r: 30, h: 24, yaw: 16, lookUp: 0 }, fov: 44 });
  if (inS(f, 'camion')) { const T = truckAt(f); return track(() => [T.x + 5, 0, T.z], f, [-3, 2.2, 13], { lag: 12, fov: 52, lookUp: 1.0 }); }
  if (inS(f, 'tireur')) { const pos = (g) => truckSeats(truckAt(Math.max(901, g))).gunner; return follow(pos, f, { headW: 0.4, yaw: 24, low: 4, lag: 10, lead: 0 }); }
  return calm(CAMS, f);
};
const TRS = [[70, 'whip', 1], [143, 'whip', -1], [313, 'whip', 1], [376, 'whip', 1], [430, 'whip', 1], [207, 'whip', 1], [553, 'push', 1], [1036, 'whip', 1], [1134, 'whip', 1], [1181, 'whip', 1], [1221, 'push', 1], [1489, 'whip', 1], [1586, 'whip', 1], [717, 'push', 1], [809, 'whip', 1], [901, 'whip', -1], 
  [1073, 'whip', 1], [1111, 'whip', -1], [1305, 'whip', 1], [1363, 'whip', 1], [1727, 'whip', 1], [1786, 'whip', 1], [1851, 'push', 1]];
export const camAt = (f) => {
  for (const [b, type, dir] of TRS) if (f >= b - 5 && f < b + 5 && b > 0) return transition(type, base(b - 6), base(b + 5), f, b - 5, 10, { dir });
  let c = base(f);
  if (f >= 724 && f < 744) c = shake(c, f, 724, 0.05, 20);
  if (f >= 777 && f < 790) c = shake(c, f, 777, 0.06, 13);
  if (inS(f, 'tireur')) c = shake(c, f, 962, 0.015, 70);
  if (f >= 1413 && f < 1425) c = shake(c, f, 1413, 0.1, 12);
  return c;
};
export const dofAt = (f) => { const C = camAt(f); const d = C.dist ?? Math.hypot(C.pos[0] - C.look[0], C.pos[1] - C.look[1], C.pos[2] - C.look[2]); const id = shotAt(f).id;
  return { focus: d, cinf: ['decor', 'eclate', 'dix', 'accroche', 'arrivent', 'repart'].includes(id) ? 1 : 3 }; };

// ---------- effets 3D ----------
export const envAt = (f) => {
  const E_ = { motes: 0.04 }, sm = [], sp = [];
  const dust = (at, f0, f1, rate = 16, size = 0.9) => sm.push({ at, f0, f1, rate, size, col: '#d8b888', rise: 0.25 });
  if (f < 70 || f >= 1851) { const k = f >= 1851 ? f - 1851 : f; dust([0.5, 0.2, -4], f - 30, f + 1, 24, 1.3); dust([-5, 0.2, -10], f - 30, f + 1, 20, 1.3); dust([6, 0.2, -12], f - 30, f + 1, 20, 1.3); void k; }
  if (f >= 70 && f < 143) { dust([-4, 0.2, -6], f - 30, f + 1, 22, 1.2); dust([5, 0.2, -8], f - 30, f + 1, 22, 1.2); }
  const T = truckAt(f);
  if (T && (f < 143 || (f >= 901 && f < 1036) || (f >= 1111 && f < 1134) || (f >= 1181 && f < 1221) || (f >= 1221 && f < 1363) || (f >= 1586 && f < 1663))) dust([T.x - 3.6, 0.3, T.z], f - 40, f + 1, 18, 0.9);
  if (f >= 635 && f < 809) { const k = f - 635; dust([RES[0] - 16 + Math.min(k, 100) * 0.1, 0.2, RES[2] - 6], f - 30, f + 1, 18, 1.6); }
  if (f >= 809 && f < 901) for (const a of [0.3, 1.5, 2.9, 4.1, 5.3]) { const t = (f - 809) / 30; dust([POND(0)[0] + 4 + Math.cos(a) * 12 * t, 0.2, POND(0)[1] - 2 + Math.sin(a) * 12 * t], f - 20, f + 1, 14, 1.2); }
  if (f >= 1413 && f < 1489) for (const a of [0.25, 0.9, 1.5, 2.1, 2.8, 3.4, 4.0, 4.7, 5.4, 6.0]) { const t = (f - 1413) / 30; dust([C0[0] + Math.cos(a) * 12 * t, 0.2, C0[2] + Math.sin(a) * 12 * t], f - 20, f + 1, 14, 1.2); }
  if (f >= 1222 && f < 1363) { const t = (f - 1221); dust([4 + 0.4 * Math.min(t, 91) - 3, 0.2, -2.6], f - 25, f + 1, 16, 0.9); }
  // mitrailleuse : tir (étincelles à la bouche), enrayement (fumée grise)
  if (f >= 717 && f < 762) sp.push({ at: [RES_GUN[0] - 1.3, 1.5, RES_GUN[2] - 0.3], f0: 717, f1: 762, rate: 30, col: '#ffe08a', speed: 2.6, size: 0.14 });
  if (f >= 762 && f < 809) sm.push({ at: [RES_GUN[0] - 0.1, 1.55, RES_GUN[2]], f0: 764, f1: 809, rate: 12, size: 0.5, col: '#6a6470', rise: 0.8 });
  if (f >= 771 && f < 800) sp.push({ at: [RES_GUN[0] - 0.1, 1.5, RES_GUN[2]], f0: 771, f1: 786, rate: 26, col: '#ff9a3a', speed: 2.2, size: 0.12 });
  if (f >= 930 && f < 1020 && f % 4 < 2) { const T2 = truckAt(f); sp.push({ at: [T2.x - 0.3, 2.2, T2.z], f0: f, f1: f + 2, rate: 24, col: '#ffe08a', speed: 2.0, size: 0.12 }); }
  if (f >= 1368 && f < 1376) sp.push({ at: [GUN2[0] + 1.5, 1.2, GUN2[2] - 0.4], f0: 1368, f1: 1376, rate: 30, col: '#ffe08a', speed: 2.2, size: 0.12 });
  if (f >= 1384 && f < 1404) { const [cx, cz] = clusterPos(TIC); sp.push({ at: [cx, 1.2, cz], f0: 1384, f1: 1402, rate: 40, col: '#fff2d8', speed: 2.4, size: 0.16 }); }
  if (f >= 1489 && f < 1586) E_.rain = 0.85;
  if (sm.length) E_.smoke = sm; if (sp.length) E_.sparks = sp;
  return E_;
};

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.major = { tunic: '#b09a52', skin: '#e8b48a', hat: 'colonial', moustache: '#a8481e', brows: '#8a3a18', medals: 2, belt: '#e8c04a', epaulettes: true, buttons: true, head: 1.04 };
  O.sergent = { tunic: '#b09a52', skin: '#a8714a', hair: '#1c1412', brows: '#1c1412', mop: 'spiky', scarf: '#e8742a', buttons: true, thin: true, legs: 1.1, head: 1.02 };
  O.artilleur = { tunic: '#a8924a', skin: '#f0c8a0', hair: '#c8581e', brows: '#a8481e', mop: 'quiff', scarf: '#2fa0a0', stout: true, head: 1.1, legs: 0.92 };
  O.ministre = { tunic: '#3d4a7a', skin: '#f0c8a0', hair: '#c8c4c0', brows: '#8a8480', mop: 'mop', moustache: '#c8c4c0', lapels: '#f4f1e6', buttons: true, cuffs: '#f4f1e6', stout: true, head: 1.06 };
  O.journaliste = { tunic: '#d8a52a', skin: '#c98b62', hair: '#1a1210', brows: '#1a1210', mop: 'quiff', pattern: 'checks', patternCol: '#8a5a1a', lapels: '#3a2a22', thin: true, legs: 1.1, head: 1.06 };
  O.fermierA = { tunic: '#c8412c', skin: '#e0a880', hat: 'paille', moustache: '#6a4a2a', brows: '#6a4a2a', apron: '#3a5a9a', medals: 1, thin: true, legs: 1.08 };
  O.fermierB = { tunic: '#2fa0a0', skin: '#b07a4a', hat: 'paille', brows: '#1a1210', apron: '#7a5a3a', stout: true, head: 1.08, legs: 0.9 };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), tilt: q(I.tilt, 0), headTilt: q(I.headTilt, 0), ...o }; };
const laugh = (f) => ({ dy: Math.abs(Math.sin(f * 0.5)) * 0.03, roll: Math.sin(f * 0.5) * 0.04, marks: false });

export const actorsAt = (f, T) => {
  const out = [], Tr = truckAt(f), jo = Tr && Tr.jolt ? { dy: Math.abs(Math.sin(f * 1.7)) * 0.04 * Tr.jolt } : {};
  const push = (who, o, pos, ex = {}, seed = 3) => out.push(R_(T, who, life(f, seed, o), pos, { s: 1.0, ground: pos[1], ...ex }));

  // ---------- 70-143 : la charge, les soldats sur le plateau du camion ----------
  if (f >= 70 && f < 143) { const sT = truckSeats(Tr);
    push('major', { expr: f < 100 ? 'determined' : 'shock', L: 'reach', R: 'reach', look: 0.7, facing: 1 }, sT.major, { ...jo }, 3);
    push('sergent', { expr: 'shock', L: 'head', R: 'head', look: 0.6 }, sT.sergent, { ...jo }, 5);
    push('artilleur', { expr: 'nervous', L: 'flail', R: 'flail', wv: q(f * 0.5, 1), look: 0.5 }, sT.gunner, { ...jo }, 7); }

  // ---------- 207-312 : les fermiers, le blé mangé, l'émeu aussi grand qu'un homme ----------
  if (f >= 207 && f < 269) { push('fermierA', { expr: 'pained', L: 'head', R: 'head', look: -0.6 }, FARM_A, {}, 11); push('fermierB', { expr: 'shock', L: 'up', R: 'up', look: -0.7 }, FARM_B, tremble(f, 0.01, 2), 13); }
  if (f >= 269 && f < 313) { push('fermierA', { expr: 'shock', L: 'hang', R: 'point', look: 0.7 }, [-1.8, 0, -0.9], tremble(f, 0.01, 4), 11); }
  if (f >= 1134 && f < 1181) { push('fermierA', { expr: 'pained', L: 'up', R: 'up', look: 0.6 }, FARM_A, { dy: Math.abs(Math.sin(f * 0.3)) * 0.02 }, 11); push('fermierB', { expr: 'pained', L: 'up', R: 'up', look: 0.6 }, FARM_B, { dy: Math.abs(Math.sin(f * 0.3 + 1)) * 0.02 }, 13); }
  if (f >= 1181 && f < 1221) { const c = Math.abs(Math.sin(f * 0.35)) * 0.06; push('fermierA', { expr: 'grin', L: 'up', R: 'up', look: -0.6 }, [-4.8, 0, 1.0], { dy: c }, 11); push('fermierB', { expr: 'laugh', L: 'up', R: 'wave', wv: q(f * 0.4, 1), look: -0.6 }, [-3.4, 0, 1.4], { dy: c * 0.8 }, 13); }
  if (f >= 1663 && f < 1727) { const b = BASE[2]; push('fermierA', { expr: 'pained', L: 'head', R: 'head', look: 0.4 }, [-2.6, 0, -3.6], tremble(f, 0.008, 5), 11); }

  // ---------- 313-375 et 1073-1110 : le ministre ----------
  if (f >= 313 && f < 376) push('ministre', { expr: f < 345 ? 'stubborn' : 'smug', ...posesAt([[313, 'hip', 'up'], [340, 'hip', 'hip'], [343, 'hip', 'up'], [350, 'hip', 'hip']], f), holdL: 'paper', look: -0.2 }, MIN_P, {}, 17);
  if (f >= 1073 && f < 1111) push('ministre', { expr: f < 1095 ? 'stubborn' : 'deadpan', L: 'hip', R: 'show', holdR: 'phone', look: -0.3 }, MIN_P, {}, 17);

  // ---------- 376-429 : les cartouches, le chargement ----------
  if (f >= 376 && f < 430) { const k = f - 376;
    push('sergent', { expr: 'determined', L: 'carry', R: 'carry', look: 0.6 }, [CAMP[0] - 2.6 - (k > 30 ? (k - 30) * 0.02 : 0), 0, 1.4], {}, 5);
    push('artilleur', { expr: 'grin', L: 'carry', R: 'carry', look: 0.6 }, [CAMP[0] - 4.2, 0, 1.1], { dy: Math.abs(Math.sin(f * 0.25)) * 0.02 }, 7); }

  // ---------- 430-552 : le journaliste (moqueur) ----------
  if (f >= 430 && f < 460) push('journaliste', { expr: 'smug', L: 'hip', R: 'hip', look: -0.5 }, JOUR_P, {}, 19);
  else if (f >= 460 && f < 553) push('journaliste', { expr: f < 495 ? 'smug' : 'laugh', L: 'belly', R: 'show', holdR: 'paper', look: -0.6, headTilt: 4 }, JOUR_P, f >= 495 ? laugh(f) : {}, 19);
  if (f >= 1727 && f < 1786) push('journaliste', { expr: f < 1748 ? 'smug' : 'shock', L: f < 1748 ? 'belly' : 'head', R: f < 1748 ? 'show' : 'head', holdR: f < 1748 ? 'paper' : undefined, look: -0.2 }, JOUR_P, f >= 1748 ? tremble(f, 0.012, 3) : {}, 19);

  // ---------- 553-808 : le major, le réservoir, la mitrailleuse ----------
  if (f >= 553 && f < 809) {
    let ex = 'determined', L = 'hip', R = 'reach', hold; const m = { look: 0.2 };
    if (f < 635) { ex = 'determined'; L = 'hip'; R = 'point'; }
    else if (f < 681) { ex = 'suspicious'; L = 'reach'; R = 'reach'; }
    else if (f < 717) { ex = 'squint'; L = 'reach'; R = 'reach'; }
    else if (f < 765) { ex = 'determined'; L = 'reach'; R = 'reach'; }
    else { ex = f < 785 ? 'shock' : 'pained'; L = 'head'; R = 'head'; }
    push('major', { expr: ex, L, R, holdR: hold, look: 0.7, facing: -1, ...m }, RES_MAJ, f >= 724 && f < 765 ? tremble(f, 0.012, 3) : {}, 3);
    if (f >= 553 && f < 635) push('sergent', { expr: 'deadpan', L: 'hip', R: 'show', holdR: 'binocs', look: -0.2 }, [RES_MAJ[0] - 1.9, 0, RES_MAJ[2] + 1.0], {}, 5);
  }

  // ---------- 958-1035 : l'artilleur secoué (sur le camion) ----------
  if (f >= 901 && f < 1036) { const sT = truckSeats(Tr), j = { ...jo, roll: Math.sin(f * 1.3) * 0.05 };
    push('artilleur', { expr: f < 958 ? 'determined' : 'shock', L: 'flail', R: 'flail', wv: q(f * 0.7, 1), look: 0.5 }, sT.gunner, j, 7);
    push('major', { expr: 'stubborn', L: 'reach', R: 'reach', look: 0.5 }, sT.major, jo, 3);
    push('sergent', { expr: 'nervous', L: 'hang', R: 'hang', look: 0.4 }, sT.sergent, jo, 5); }

  // ---------- 1036-1072 : quelques jours plus tard ----------
  if (f >= 1036 && f < 1073) { push('major', { expr: 'pained', L: 'hang', R: 'head', look: 0.4 }, [38.5, 0, 1.4], {}, 3); push('artilleur', { expr: 'nervous', L: 'hang', R: 'hang', look: 0.4 }, [40.3, 0, 1.0], { dy: 0 }, 7); }

  // ---------- 1181-1220 et 1221-1362 : les soldats reviennent, l'explication ----------
  if ((f >= 1181 && f < 1221) || (f >= 1221 && f < 1363)) { const sT = truckSeats(Tr);
    push('major', { expr: f < 1221 ? 'deadpan' : 'determined', L: 'hip', R: 'hip', look: 0.4 }, sT.major, jo, 3);
    push('sergent', { expr: f < 1221 ? 'deadpan' : 'nervous', L: 'hang', R: 'hang', look: 0.4 }, sT.sergent, jo, 5);
    push('artilleur', { expr: f >= 1237 && f < 1300 ? 'shock' : 'nervous', L: 'hang', R: 'hang', look: 0.6 }, sT.gunner, jo, 7); }

  // ---------- 1363-1412 : une balle, un oiseau ----------
  if (f >= 1363 && f < 1413) push('major', { expr: f < 1384 ? 'determined' : f < 1400 ? 'shock' : 'nervous', L: 'reach', R: 'reach', look: 0.8, facing: 1 }, [GUN2[0] - 1.0, 0, GUN2[2] + 0.5], f >= 1368 && f < 1380 ? tremble(f, 0.02, 3) : {}, 3);

  // ---------- 1489-1585 : des gouttes de pluie avec un seul doigt ----------
  if (f >= 1489 && f < 1586) push('artilleur', { expr: f < 1540 ? 'squint' : 'pained', L: 'hip', R: f < 1540 ? 'up' : 'point', look: -0.3, headTilt: 4 }, [56, 0, 0], {}, 7);

  // ---------- 1586-1662 : l'armée repart ----------
  if (f >= 1586 && f < 1663) { const sT = truckSeats(Tr);
    push('major', { expr: 'deadpan', L: 'hang', R: 'hang', look: -0.5 }, sT.major, jo, 3);
    push('sergent', { expr: 'pained', L: 'hang', R: 'hang', look: -0.5 }, sT.sergent, jo, 5);
    push('artilleur', { expr: 'nervous', L: 'hang', R: 'hang', look: -0.5 }, sT.gunner, jo, 7); }

  // ---------- 1786-1850 : retraite à pied, drapeau blanc ----------
  if (f >= 1786 && f < 1851) { const t = (f - 1786) / 30, z = 0.8 + 0.9 * t, st = (t * 2.0) % 1, wk = { step: q(st, 2), bob: Math.abs(Math.sin(st * Math.PI * 2)) * 0.025 };
    push('major', { expr: 'deadpan', L: 'hang', R: 'show', holdR: 'flag', look: 0.4, step: wk.step }, [-0.1, 0, z], { dy: wk.bob }, 3);
    push('sergent', { expr: 'pained', L: 'hang', R: 'hang', look: 0.4, step: wk.step }, [-1.5, 0, z + 0.4], { dy: wk.bob }, 5);
    push('artilleur', { expr: 'nervous', L: 'hang', R: 'head', look: 0.4, step: wk.step }, [1.3, 0, z - 0.2], { dy: wk.bob }, 7); }
  return out;
};
export const fxAt = (f, T) => [];
