// « Il a sauvé des mères… avec une bassine » (Histoire vraie, Semmelweis, Vienne 1847) — 68,0 s, 30 fps, 2041 images. Cadres calés sur phrases.json (whisper).
// Monde : web/world.js (salle d'hôpital à l'origine, bassine BASIN, planche des chiffres au fond, autopsie à x = 60).
// Héros : Semmelweis (jeune, favoris, blouse bleue, tablier). Moqueur : le collègue au gilet orange. Secondaires : le chef (grand maigre, barbe blanche).
import { M as E, frameOn, frameTwo, clamp, lerp, ramp, idle, blinkAt, q, calm, crane, transition, shake, tremble, posesAt, fgCard } from '../motion.js';
import { mood, blendMood } from '../moods.js';
const BASIN = [0.0, 0, 0.5], BIN = [2.3, 0, -0.3], SCOPE = [-4.6, 0.77, 1.5], AUT = [60, 0, 0];   // = world.js
export const FPS = 30, TOTAL = 2041, DECK = 0;
export const SHOTS = [
  { id: 'accroche', a: 0, b: 104 },       // Ce médecin force tout le monde à plonger ses mains dans une bassine. (gros plan bassine, éclaboussures)
  { id: 'decor', a: 105, b: 230 },        // Vienne, il y a près de deux cents ans, un immense hôpital : la caméra survole la salle.
  { id: 'meres', a: 231, b: 332 },        // Dans la salle des médecins, des mères meurent : une mère malade au lit, la sage-femme.
  { id: 'chiffres', a: 333, b: 486 },     // Dix-huit sur cent ; chez les sages-femmes beaucoup moins : deux barres.
  { id: 'cherche', a: 487, b: 584 },      // Il cherche pourquoi, remarque un détail.
  { id: 'autopsie', a: 585, b: 679 },     // Les médecins arrivent tout droit de la salle d'autopsie.
  { id: 'bassine', a: 680, b: 810 },      // Il pose une bassine à l'entrée : pas de bassine, pas d'examen.
  { id: 'moqueur', a: 811, b: 970 },      // Un collègue ricane : « Des mains de gentleman... » ; lui ne discute pas.
  { id: 'defile', a: 971, b: 1071 },      // Tous les médecins défilent devant la bassine.
  { id: 'chef', a: 1072, b: 1175 },       // Leur chef refuse d'y croire : le mauvais air.
  { id: 'baisse', a: 1176, b: 1276 },     // Les décès tombent à deux sur cent.
  { id: 'hasard', a: 1277, b: 1365 },     // « Un hasard, rien de plus. »
  { id: 'explication', a: 1366, b: 1705 },// Tu vois, ... microbes, poubelle, eau chlorée.
  { id: 'pasteur', a: 1706, b: 1785 },    // Pasteur prouve que ces microbes existent (microscope).
  { id: 'rire', a: 1786, b: 1875 },       // Ceux qui riaient se lavent les mains dans la même bassine.
  { id: 'fin', a: 1876, b: 2040 },        // Aujourd'hui, tous les chirurgiens refont son geste : les mains plongent dans la bassine.
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

// ---------- lumière : doré (accroche) -> jour -> froid (les mères) -> lampe (autopsie) -> jour -> froid -> doré (ça baisse) -> bleu (Tu vois) -> doré ----------
const DORE = mood('dore'), JOUR = mood('jour'), FROID = mood('froid'), LAMPE = mood('lampe'), EXPL = mood('explication');
export const lightFor = (S, f) => {
  if (f < 90) return DORE;
  if (f < 231) return blendMood(DORE, JOUR, ramp(f, 90, 150));
  if (f < 585) return blendMood(JOUR, FROID, ramp(f, 231, 262));
  if (f < 680) return blendMood(FROID, LAMPE, ramp(f, 585, 600));
  if (f < 1176) return blendMood(LAMPE, JOUR, ramp(f, 680, 700));
  if (f < 1277) return blendMood(FROID, DORE, ramp(f, 1176, 1250));
  if (f < 1366) return blendMood(DORE, JOUR, ramp(f, 1277, 1300));
  if (f < 1706) return blendMood(JOUR, EXPL, ramp(f, 1366, 1390));
  if (f < 1786) return blendMood(EXPL, DORE, ramp(f, 1706, 1730));
  return DORE;
};
const TINT = (f) => (f >= 585 && f < 680 ? '#ffd8b0' : f >= 1366 && f < 1706 ? '#e4ecff' : '#fff4e4');

// ---------- positions ----------
const HOOK = [-0.1, 0, -0.2], H0 = [-1.0, 0, 0.3], MOQ = [1.3, 0, 0.3], MERE = [-2.3, 0, -3.25], SAGE = [-1.3, 0, -2.3];
const dipPos = [0.9, 0, 0.45];
const walk = (a, b, k) => [lerp(a[0], b[0], k), 0, lerp(a[2], b[2], k)];
const heroPos = (f) => {
  if (f < 105) return { pos: HOOK, mode: 'dip' };
  if (f < 231) return { pos: H0, mode: 'stand' };
  if (f < 333) return { pos: [-1.3, 0, -1.9], mode: 'chin' };
  if (f < 487) return { pos: [-0.5, 0, -2.5], mode: 'point' };
  if (f < 585) return { pos: H0, mode: 'squint' };
  if (f < 680) return null;
  if (f < 753) return { pos: H0, mode: 'place' };
  if (f < 971) return { pos: [-0.8, 0, 0.3], mode: f < 849 ? 'block' : f < 924 ? 'calm' : 'calm2' };
  if (f < 1072) return { pos: [-0.9, 0, 0.15], mode: 'hip' };
  if (f < 1176) return { pos: H0, mode: 'hip' };
  if (f < 1277) return { pos: [-0.5, 0, -2.5], mode: 'proud' };
  if (f < 1366) return { pos: H0, mode: 'calm2' };
  if (f < 1706) return f < 1668 ? { pos: [-1.3, 0, 0.0], mode: 'teach' } : { pos: [1.2, 0, 0.2], mode: 'proud' };
  if (f < 1786) return { pos: [-3.3, 0, 2.2], mode: 'chin' };
  if (f < 1876) return { pos: [-1.1, 0, 0.4], mode: 'proud' };
  if (f < 1963) return null;
  return { pos: HOOK, mode: 'dip' };
};
const moqPos = (f) => {
  if (f >= 811 && f < 971) return { pos: MOQ, mode: f < 849 ? 'sly' : f < 925 ? 'laugh' : 'smug' };
  if (f >= 971 && f < 1072) return { pos: [2.5, 0, -0.6], mode: 'smug' };
  if (f >= 1072 && f < 1176) return { pos: [2.7, 0, -0.5], mode: 'sly' };
  if (f >= 1277 && f < 1366) return { pos: MOQ, mode: f < 1322 ? 'sly' : 'shrug' };
  if (f >= 1786 && f < 1876) return { pos: [0.9, 0, 0.3], mode: f < 1840 ? 'nervous' : 'dip' };
  return null;
};
const chefPos = (f) => (f >= 1072 && f < 1176 ? { pos: [1.2, 0, 0.3], mode: 'stern' } : f >= 1786 && f < 1876 ? { pos: [2.4, 0, -0.1], mode: f < 1840 ? 'nervous' : 'dip' } : null);
// médecins figurants : docA (violet, trapu), docB (moutarde), docC (le célèbre, turquoise, haut-de-forme)
const queue = (f, t0, t1, t2, t3, who) => {
  if (f < t0 || f >= t3) return null;
  if (f < t1) return { pos: walk([4.6, 0, 0.5], dipPos, E.smooth(ramp(f, t0, t1))), mode: 'walk' };
  if (f < t2) return { pos: dipPos, mode: 'dip' };
  return { pos: walk(dipPos, [-3.4, 0, 1.8], E.smooth(ramp(f, t2, t3))), mode: 'walk' };
};
const docPos = (f, who) => {
  if (f >= 585 && f < 680) {   // sortie de l'autopsie : ils marchent de la table vers la porte (à gauche)
    const a = who === 'docA' ? 590 : 604, k = E.smooth(ramp(f, a, 668)); return { pos: walk(who === 'docA' ? [AUT[0] + 1.6, 0, -1.4] : [AUT[0] + 2.6, 0, -1.0], who === 'docA' ? [AUT[0] - 2.2, 0, 1.0] : [AUT[0] - 1.2, 0, 1.4], k), mode: 'walkgerm' };
  }
  if (who === 'docA') {
    if (f >= 971 && f < 1072) return queue(f, 971, 1000, 1020, 1050);
    if (f >= 1277 && f < 1366) return { pos: [2.6, 0, -0.5], mode: 'shrug' };
    if (f >= 1366 && f < 1508) return { pos: [1.2, 0, 0.4], mode: 'touch' };
    if (f >= 1508 && f < 1600) return { pos: walk([1.2, 0, 0.4], [-1.7, 0, -2.2], E.smooth(ramp(f, 1508, 1560))), mode: f < 1560 ? 'walkgerm' : 'bed' };
    if (f >= 1786 && f < 1876) return { pos: [-0.4, 0, 0.9], mode: 'dip' };
  }
  if (who === 'docB') {
    if (f >= 971 && f < 1072) return queue(f, 985, 1015, 1035, 1062);
    if (f >= 1277 && f < 1366) return { pos: [3.4, 0, -0.3], mode: 'shrug' };
    if (f >= 1542 && f < 1607) return { pos: [1.8, 0, 0.5], mode: 'bin' };
    if (f >= 1607 && f < 1706) return { pos: walk([1.8, 0, 0.5], dipPos, E.smooth(ramp(f, 1607, 1625))), mode: f < 1625 ? 'walk' : 'dip' };
  }
  if (who === 'docC' && f >= 971 && f < 1072) return queue(f, 1010, 1040, 1060, 1090);
  return null;
};
const surg = (f, i) => {
  if (f < 1876 || f >= 1963) return null;
  const P = [[-0.95, 0, 0.35], [0.95, 0, 0.35], [0.0, 0, -0.7]][i];
  return { pos: P, mode: i === 2 ? 'wait' : 'dip' };
};

export const worldAt = (f) => {
  const hookWin = f < 105 || f >= 1963;
  let germ = null;
  const dA = docPos(f, 'docA'), dB = docPos(f, 'docB');
  if (f >= 585 && f < 680) { const a = docPos(f, 'docA'); germ = { c: [a.pos[0] + 0.5, 1.15, a.pos[2] + 0.3], n: 9, r: 0.35, sc: 1.1 }; }
  else if (f >= 1446 && f < 1508) germ = { c: [1.55, 1.25, 0.7], n: Math.round(lerp(0, 14, ramp(f, 1446, 1490))), r: 0.42, sc: 1.2 };
  else if (f >= 1508 && f < 1560) { const k = E.smooth(ramp(f, 1508, 1560)); germ = { c: [lerp(1.55, -2.3, k), lerp(1.25, 1.2, k), lerp(0.7, -2.7, k)], n: 14, r: 0.4, sc: 1.8 }; }
  else if (f >= 1560 && f < 1600) germ = { c: [-2.3, 1.3, -2.7], n: 14, r: 0.5, sc: 1.8 };
  else if (f >= 1542 && f < 1607) germ = { c: [2.15, 1.25, 0.4], n: 12, r: 0.3, sc: 1.8 };
  else if (f >= 1607 && f < 1690) germ = { c: [0.9, 1.35, 0.8], n: 12, r: 0.3, sc: 1.8, k: 1 - ramp(f, 1625, 1680) };
  else if (f >= 1706 && f < 1786) germ = { c: [SCOPE[0] + 0.1, SCOPE[1] + 1.35, SCOPE[2] + 0.3], n: 20, r: 0.22, sc: 1.0 };
  if (f >= 1542 && f < 1607 && f >= 1560) germ = { c: [2.15, 1.25, 0.4], n: 12, r: 0.3, sc: 1.8 };
  const dipWin = (f >= 1000 && f < 1020) || (f >= 1015 && f < 1035) || (f >= 1040 && f < 1060) || (f >= 1625 && f < 1706) || (f >= 1840 && f < 1876) || hookWin || (f >= 1900 && f < 1960);
  return {
    lampes: 1, basin: f < 680 ? (f < 105 || f >= 1963 ? 1 : 1) : 1, splash: dipWin ? 1 : 0.0,
    barA: f < 346 ? 0 : f < 1210 ? 18 : lerp(18, 2, E.smooth(ramp(f, 1210, 1277))), bars: f < 346 ? 0 : clamp(ramp(f, 346, 366)), barB: 3, barBon: f < 474 ? 0 : clamp(ramp(f, 474, 490)),
    germ,
  };
};

// ---------- caméras ----------
const HOOK_CAM = { pos: [0.25, 1.55, 2.5], look: [0, 1.15, 0.35], fov: 40, dist: 2.3 };
const CR = (f) => crane([0, 0, -0.6], f, 105, 100, { from: { r: 15, h: 6.5, yaw: -24, lookUp: 1.4 }, to: { r: 8.5, h: 1.8, yaw: 10, lookUp: 1.5 }, fov: 44 });
const BOARD = { pos: [1.1, 2.1, 3.0], look: [1.1, 2.1, -3.7], fov: 40, dist: 6.7 };
const HF = (at, o) => frameOn(at, { s: 1.0, frameY: 0.42, ...o });
const AUTCAM1 = { pos: [AUT[0] + 1.2, 1.7, 4.8], look: [AUT[0] + 1.8, 1.2, -1.2], fov: 46, dist: 6.2 };
const AUTCAM2 = { pos: [AUT[0] - 1.0, 1.4, 3.2], look: [AUT[0] - 1.2, 1.3, 0.3], fov: 42, dist: 3.6 };
const CAMS = [
  { f: 0, ...HOOK_CAM, punch: [20] },
  { f: 55, ...frameTwo(HOOK, [1.5, 0, 0.2], { headW: 0.26, yaw: -10, low: 8, s: 1.0 }), move: 12 },
  { f: 100, ...CR(105), move: 10 },
  { f: 231, ...HF(MERE, { headW: 0.4, yaw: 14, low: 4, frameY: 0.44 }), cut: true },
  { f: 285, ...frameTwo(MERE, SAGE, { headW: 0.2, yaw: -4, low: 6, s: 1.0 }), move: 10 },
  { f: 333, ...BOARD, move: 14 },
  { f: 487, ...HF(H0, { headW: 0.4, yaw: -14, low: 10, dutch: 3 }), move: 8 },
  { f: 543, ...HF(H0, { headW: 0.58, yaw: -8, low: 4, frameY: 0.44 }), move: 6, punch: [549] },
  { f: 585, ...AUTCAM1, cut: true },
  { f: 628, ...AUTCAM2, move: 14 },
  { f: 680, ...HF([-0.2, 0, 0.4], { headW: 0.3, yaw: 12, low: 8 }), cut: true },
  { f: 753, ...HF(H0, { headW: 0.44, yaw: -10, low: 14, dutch: 3 }), move: 6, punch: [779] },
  { f: 811, ...HF(MOQ, { headW: 0.42, yaw: -16, low: 14, dutch: -3 }), move: 6 },
  { f: 849, ...HF(MOQ, { headW: 0.62, yaw: -8, low: 4, frameY: 0.44 }), move: 6, punch: [870] },
  { f: 924, ...HF([-0.8, 0, 0.3], { headW: 0.42, yaw: 14, low: 10 }), move: 6 },
  { f: 971, ...frameTwo(H0, dipPos, { headW: 0.22, yaw: -10, low: 8, s: 1.0 }), move: 10 },
  { f: 1036, ...HF(dipPos, { headW: 0.36, yaw: 12, low: 8 }), move: 8 },
  { f: 1072, ...HF([1.2, 0, 0.3], { headW: 0.42, yaw: -14, low: 20, dutch: 4 }), move: 8 },
  { f: 1115, ...HF([1.2, 0, 0.3], { headW: 0.44, yaw: -6, low: 12, frameY: 0.4, dutch: 4 }), move: 6 },
  { f: 1176, ...BOARD, move: 10 },
  { f: 1236, ...frameTwo([-0.5, 0, -2.5], MERE, { headW: 0.24, yaw: 10, low: 6, s: 1.0 }), move: 10 },
  { f: 1277, ...frameTwo(H0, MOQ, { headW: 0.22, yaw: 6, low: 8 }), move: 8 },
  { f: 1322, ...HF(MOQ, { headW: 0.62, yaw: -10, low: 4, frameY: 0.44, dutch: -4 }), move: 6, punch: [1328] },
  { f: 1366, ...HF([1.2, 0, 0.4], { headW: 0.34, yaw: 16, low: 6 }), move: 8 },
  { f: 1446, pos: [1.7, 1.55, 3.7], look: [1.3, 1.25, 0.5], fov: 40, dist: 3.4, move: 8 },
  { f: 1508, pos: [3.2, 1.9, 4.2], look: [-0.5, 1.0, -1.2], fov: 46, dist: 7, move: 10 },
  { f: 1542, ...HF([1.9, 0, 0.5], { headW: 0.38, yaw: -16, low: 6 }), move: 6 },
  { f: 1607, pos: [0.6, 1.7, 3.4], look: [0.5, 1.2, 0.5], fov: 40, dist: 3.1, move: 8 },
  { f: 1670, ...HF(MERE, { headW: 0.38, yaw: 12, low: 4, frameY: 0.44 }), move: 8 },
  { f: 1706, pos: [-3.8, 1.7, 3.6], look: [-4.5, 1.7, 1.5], fov: 38, dist: 2.6, move: 8 },
  { f: 1750, pos: [-4.1, 1.65, 3.2], look: [-4.5, 1.8, 1.6], fov: 34, dist: 1.9, move: 8 },
  { f: 1786, ...HF([0.9, 0, 0.3], { headW: 0.44, yaw: -14, low: 6 }), cut: true },
  { f: 1840, ...frameTwo([0.9, 0, 0.3], H0, { headW: 0.24, yaw: -6, low: 10 }), move: 8 },
  { f: 1876, ...frameTwo([-0.95, 0, 0.35], [0.95, 0, 0.35], { headW: 0.27, yaw: 8, low: 10 }), cut: true },
  { f: 1930, ...HF([-0.95, 0, 0.35], { headW: 0.4, yaw: 14, low: 6 }), move: 10 },
  { f: 1963, ...HOOK_CAM, move: 8, punch: [1980] },
];
const TRANS = [[105, 'push', 99, (f) => calm(CAMS, f, { move: 12 }), (f) => CR(f)], [231, 'whip', 225, (f) => CR(f), (f) => calm(CAMS, f, { move: 12 })], [585, 'whip', 579, (f) => calm(CAMS, f, { move: 12 }), (f) => calm(CAMS, f, { move: 12 })],
  [680, 'whip', 672, (f) => calm(CAMS, f, { move: 12 }), (f) => calm(CAMS, f, { move: 12 })], [1786, 'push', 1780, (f) => calm(CAMS, f, { move: 12 }), (f) => calm(CAMS, f, { move: 12 })], [1876, 'push', 1870, (f) => calm(CAMS, f, { move: 12 }), (f) => calm(CAMS, f, { move: 12 })]];
export const camAt = (f) => {
  for (const [, type, a, A_, B_] of TRANS) if (f >= a && f < a + 12) return transition(type, A_(a), B_(a + 12), f, a, 12, type === 'whip' ? { dir: -1 } : undefined);
  if (f >= 105 && f < 231) return CR(f);
  return calm(CAMS, f, { move: 12 });
};
export const dofAt = (f) => { const C = camAt(f); const d = C.dist ?? Math.hypot(C.pos[0] - C.look[0], C.pos[1] - C.look[1], C.pos[2] - C.look[2]); return { focus: d, cinf: shotAt(f).id === 'decor' ? 0 : 3 }; };

// ---------- effets 3D ----------
const bursts = (f0, f1, every, at) => { const a = []; for (let t = f0; t < f1; t += every) a.push({ at, f0: t, n: 40, power: 1.8, col: '#dff6ff' }); return a; };
export const envAt = (f) => {
  const top = [0.1, 1.2, 0.5];
  if (f < 105) return { motes: 0.2, spray: bursts(0, 105, 9, top), beams: [{ at: [-4, 6, 3], yaw: 0.4, pitch: 0.7, len: 12, r: 1.6, col: '#ffe2a0', a: 0.14 }] };
  if (f < 231) return { motes: 0.25, beams: [{ at: [-4, 7, 3], yaw: 0.4, pitch: 0.7, len: 14, r: 2, col: '#ffe2a0', a: 0.16 }] };
  if (f >= 585 && f < 680) return { motes: 0.12 };
  if (f >= 971 && f < 1072) return { motes: 0.1, spray: [...bursts(1000, 1020, 8, top), ...bursts(1015, 1035, 8, top), ...bursts(1042, 1062, 8, top)] };
  if (f >= 1072 && f < 1176) return { wind: [0.5, 0.1], motes: 0.1 };
  if (f >= 1607 && f < 1706) return { motes: 0.1, sparks: [{ at: [0.4, 1.3, 0.8], f0: 1625, f1: 1690, rate: 14, speed: 1.8, col: '#bff6ff' }], spray: bursts(1625, 1650, 9, top) };
  if (f >= 1786 && f < 1876) return { motes: 0.15, spray: bursts(1845, 1876, 8, [0.8, 1.2, 0.5]) };
  if (f >= 1876 && f < 1963) return { motes: 0.2, spray: bursts(1900, 1960, 9, [-0.1, 1.2, 0.5]) };
  if (f >= 1963) return { motes: 0.2, spray: bursts(1963, 2041, 9, top), beams: [{ at: [-4, 6, 3], yaw: 0.4, pitch: 0.7, len: 12, r: 1.6, col: '#ffe2a0', a: 0.14 }] };
  return { motes: 0.1 };
};

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.sem = { tunic: '#2f6fa8', skin: '#f0c8a0', hair: '#5a3a22', brows: '#4a2a18', mop: 'quiff', moustache: '#5a3a22', apron: '#f4f1e6', lapels: '#f4f1e6', buttons: true, cuffs: '#f4f1e6' };
  O.rival = { tunic: '#e8602a', skin: '#e8b48a', hair: '#2b211c', brows: '#2b211c', mop: 'spiky', moustache: '#2b211c', glasses: true, thin: true, legs: 1.15, lapels: '#f4f1e6', buttons: true, pattern: 'vstripes', patternCol: '#c8431a', bowtie: '#2b211c' };
  O.chef = { tunic: '#2f2a3a', skin: '#f0d0b0', hair: '#f0eee6', brows: '#f0eee6', beard: '#f0eee6', hat: 'tophat', thin: true, legs: 1.2, head: 1.0, medals: 3, sash: '#a82838', epaulettes: '#c8a02a', lapels: '#4a3f5a' };
  O.docA = { tunic: '#7a3aa8', skin: '#e0a878', hair: '#3a2a22', brows: '#3a2a22', beard: '#3a2a22', stout: true, buttons: true, lapels: '#d8c8f0' };
  O.docB = { tunic: '#d8a020', skin: '#c98b62', hair: '#1e1714', brows: '#1e1714', moustache: '#1e1714', thin: true, legs: 1.1, lapels: '#fff4d0', buttons: true };
  O.docC = { tunic: '#1f8f8f', skin: '#f0c8a0', hair: '#9a9a9a', brows: '#9a9a9a', moustache: '#9a9a9a', hat: 'tophat', medals: 2, epaulettes: '#c8a02a', sash: '#d8b030', stout: true, buttons: true };
  O.sage = { dress: '#7ab0d8', tunic: '#7ab0d8', skin: '#c98b62', hair: '#3a2214', brows: '#3a2214', bun: '#3a2214', apron: '#f4f1e6' };
  O.mere = { dress: '#f2a0b8', tunic: '#f2a0b8', skin: '#f0c8a0', hair: '#7a4a22', brows: '#7a4a22', braids: '#7a4a22', ribbon: '#fff4e0' };
  O.chir1 = { tunic: '#38b0d8', skin: '#e8b48a', hair: '#4a2a18', brows: '#4a2a18', mop: 'quiff', glasses: true, apron: '#e8f4f8', cuffs: '#e8f4f8' };
  O.chir2 = { tunic: '#e8607a', skin: '#c98b62', hair: '#1e1714', brows: '#1e1714', mop: 'mop', thin: true, apron: '#e8f4f8', cuffs: '#e8f4f8' };
  O.chir3 = { tunic: '#ffb830', skin: '#f5d0b0', hair: '#c8a060', brows: '#a07840', bun: '#c8a060', dress: '#ffb830', apron: '#e8f4f8' };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), tilt: q(I.tilt, 0), headTilt: q(I.headTilt, 0), ...o }; };
const step = (f) => q((f * 0.08) % 1, 2);
const bounce = (f) => ({ dy: Math.abs(Math.sin(f * 0.35)) * 0.025 });
const docActor = (T, f, who, D, tint, seed) => {
  if (!D) return;
  let o = { expr: 'deadpan', L: 'hip', R: 'hang', look: -0.3 }, ex = {};
  switch (D.mode) {
    case 'walk': o = { ...o, step: step(f), L: 'hang', R: 'hang', expr: 'deadpan', look: -0.2 }; ex = bounce(f); break;
    case 'walkgerm': o = { ...o, step: step(f), L: 'show', R: 'show', expr: 'deadpan', look: -0.3 }; ex = bounce(f); break;
    case 'dip': o = { ...o, L: 'reach', R: 'reach', expr: f % 90 < 45 ? 'pained' : 'squint', look: 0.3 }; break;
    case 'touch': o = { ...o, L: 'show', R: 'show', expr: 'deadpan', look: 0.5, headTilt: 3 }; break;
    case 'bed': o = { ...o, L: 'show', R: 'reach', expr: 'deadpan', look: -0.6 }; break;
    case 'bin': o = { ...o, L: 'hang', R: 'reach', expr: 'squint', look: 0.7 }; break;
    case 'shrug': o = { ...o, L: 'shrug', R: 'shrug', expr: 'smug', look: -0.6 }; break;
  }
  return R_(T, who, life(f, seed, o), D.pos, { tint, s: who === 'docA' ? 1.05 : 1.1, ...ex });
};
export const actorsAt = (f, T) => {
  const out = [], tint = TINT(f), push = (a) => a && out.push(a);
  const Hh = heroPos(f), Mq = moqPos(f), Ch = chefPos(f);
  if (Hh) {
    let o = { expr: 'determined', L: 'hip', R: 'hip', look: 0.2 }, ex = {};
    switch (Hh.mode) {
      case 'dip': o = { ...o, L: 'reach', R: 'reach', expr: f < 60 || f >= 1990 ? 'determined' : 'proud', look: 0.1 }; ex = { dy: Math.abs(Math.sin(f * 0.3)) * 0.015 }; break;
      case 'stand': o = { ...o, L: 'hang', R: 'hip', expr: 'determined', look: 0.4 }; break;
      case 'chin': o = { ...o, L: 'hang', R: 'chin', expr: f < 600 ? 'pained' : 'determined', look: -0.6 }; break;
      case 'point': o = { ...o, L: 'hip', R: 'point', expr: 'determined', look: 0.7 }; break;
      case 'squint': o = { ...o, L: 'hang', R: 'chin', expr: f < 543 ? 'squint' : 'determined', look: 0.8, headTilt: 4 }; break;
      case 'place': o = { ...o, L: 'carry', R: 'carry', expr: 'determined', look: 0.5 }; ex = { dx: 0 }; break;
      case 'block': o = { ...o, L: 'cross', R: 'cross', expr: 'stubborn', look: 0.3 }; break;
      case 'calm': o = { ...o, L: 'cross', R: 'cross', expr: 'determined', look: 0.7 }; break;
      case 'calm2': o = { ...o, L: 'cross', R: 'cross', expr: 'determined', look: 0.7, headTilt: 3 }; break;
      case 'hip': o = { ...o, L: 'hip', R: 'hip', expr: 'determined', look: 0.5 }; break;
      case 'proud': o = { ...o, L: 'hip', R: 'hip', expr: 'proud', look: 0.3, headTilt: -5 }; break;
      case 'teach': o = { ...o, L: 'hip', R: 'show', expr: 'determined', look: 0.6 }; break;
    }
    push(R_(T, 'sem', life(f, 21, o), Hh.pos, { tint, s: 1.05, ...ex }));
  }
  if (Mq) {
    let o = { expr: 'smug', L: 'cross', R: 'cross', look: -0.6 }, ex = {};
    switch (Mq.mode) {
      case 'sly': o = { ...o, L: 'belly', R: 'hip', expr: 'sly' }; break;
      case 'laugh': o = { ...o, L: 'belly', R: 'point', expr: f < 880 ? 'laugh' : 'grin' }; ex = { dy: Math.abs(Math.sin(f * 0.5)) * 0.03, roll: Math.sin(f * 0.5) * 0.04, marks: false }; break;
      case 'smug': o = { ...o, L: 'cross', R: 'cross', expr: 'smug' }; break;
      case 'shrug': o = { ...o, L: 'shrug', R: 'shrug', expr: 'smug', headTilt: 5 }; break;
      case 'nervous': o = { ...o, L: 'hang', R: 'hang', expr: 'nervous', look: 0.6 }; ex = tremble(f, 0.006, 4); break;
      case 'dip': o = { ...o, L: 'reach', R: 'reach', expr: f < 1860 ? 'shock' : 'dazed', look: 0.4 }; break;
    }
    push(R_(T, 'rival', life(f, 11, o), Mq.pos, { tint, s: 1.1, ...ex }));
  }
  if (Ch) {
    let o = { expr: 'stern', L: 'cross', R: 'cross', look: -0.3 }, ex = {};
    if (Ch.mode === 'stern') { o = { ...o, L: 'cross', R: 'point', expr: f < 1150 ? 'stern' : 'stubborn' }; }
    if (Ch.mode === 'nervous') { o = { ...o, L: 'hang', R: 'hang', expr: 'nervous', look: 0.5 }; ex = tremble(f, 0.005, 2); }
    if (Ch.mode === 'dip') { o = { ...o, L: 'reach', R: 'reach', expr: 'dazed', look: 0.4 }; }
    push(R_(T, 'chef', life(f, 31, o), Ch.pos, { tint, s: 1.15, ...ex }));
  }
  for (const [who, seed] of [['docA', 41], ['docB', 43], ['docC', 47]]) {
    const D = who === 'docC' ? (f >= 971 && f < 1072 ? queue(f, 1010, 1040, 1060, 1090) : null) : docPos(f, who);
    push(docActor(T, f, who, D, tint, seed));
  }
  if (f >= 105 && f < 585 || f >= 1176 && f < 1786) {
    const sick = f < 1176 || f >= 1607 && f < 0;
    push(R_(T, 'mere', life(f, 51, { expr: f < 1176 ? 'pained' : 'proud', L: 'hang', R: f < 1176 ? 'temple' : 'hang', look: 0.4, headTilt: f < 1176 ? 5 : -3 }), MERE, { tint, s: 0.95, ground: 0.3 }));
    if (f >= 231 && f < 487) push(R_(T, 'sage', life(f, 53, { expr: 'nervous', L: 'hang', R: 'hip', look: -0.6 }), SAGE, { tint, s: 1.0 }));
  }
  for (let i = 0; i < 3; i++) { const S3 = surg(f, i); if (S3) push(R_(T, ['chir1', 'chir2', 'chir3'][i], life(f, 61 + i, { expr: i === 0 ? 'determined' : 'proud', L: S3.mode === 'dip' ? 'reach' : 'hip', R: S3.mode === 'dip' ? 'reach' : 'hip', look: 0.3 }), S3.pos, { tint, s: 1.1 })); }
  // le docteur qui regarde (accroche) : choc, tourné vers la bassine
  if (f < 105) push(R_(T, 'docB', life(f, 43, { expr: 'shock', L: 'hang', R: 'hang', look: -0.8 }), [1.5, 0, 0.0], { tint, s: 1.1 }));
  if (f >= 1963) push(R_(T, 'chir2', life(f, 62, { expr: 'shock', L: 'hang', R: 'hang', look: -0.8 }), [1.5, 0, 0.0], { tint, s: 1.1 }));
  return out;
};
export const fxAt = (f, T) => [];
