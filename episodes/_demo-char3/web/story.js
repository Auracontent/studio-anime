export const CHAR3 = true;   // personnages 3D v6 (engine/char3.js)
// Court exemple complet du style « référence » (14 s, sans voix) : les 6 temps du script, la caméra calme (calm + punch),
// la lumière qui suit les temps (beatMood) et le casting v3. Pas un épisode publié.
// Rendu : SIZE=540x960 node tools/render.mjs episodes/_demo-reference /tmp/ref "0-419"
import { frameOn, frameTwo, idle, blinkAt, q, calm, ramp, M as E, shake, posesAt, crowd } from '../motion.js';
import { beatMood } from '../moods.js';
export const TOTAL = 420, DECK = 0;
export const BEATS = [['accroche', 0], ['decor', 70], ['moqueur', 140], ['montees', 210], ['explication', 300], ['resultat', 360]];
export const SHOTS = BEATS.map(([id, a], i) => ({ id, a, b: (BEATS[i + 1]?.[1] ?? TOTAL) - 1 }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
export const lightFor = (S, f) => beatMood(BEATS, f, TOTAL);
const HERO = [-1.4, 0, -1.0], MOQ = [1.6, 0, -0.4];
const barrelAt = (f) => { const k = E.smooth(ramp(f, 10, 260)); return [HERO[0] + 0.9 + k * 1.2, 0, HERO[2] - 0.3]; };
const heroAt = (f) => { const b = barrelAt(f); return [b[0] - 0.9, 0, b[2] + 0.3]; };
const CAMS = [
  { f: 0, ...frameOn(heroAt(0), { headW: 0.36, yaw: 18, low: 14 }) },                                   // accroche : le héros pousse un tonneau
  { f: 70, pos: [0.5, 2.0, 9.5], look: [0.5, 2.4, -5], fov: 50, dist: 10, move: 14 },              // décor : toute la place
  { f: 140, ...frameOn(MOQ, { headW: 0.42, yaw: -16, low: 8 }), move: 8, punch: [158] },           // moqueur : gros plan, réplique
  { f: 160, ...frameOn(MOQ, { headW: 0.62, yaw: -10, low: 4, frameY: 0.42 }), move: 6 },                  // très gros plan : il éclate de rire
  { f: 210, ...frameTwo(heroAt(250), MOQ, { headW: 0.23, yaw: 6, low: 6 }), move: 10, punch: [240, 272] }, // montées
  { f: 300, ...frameOn(heroAt(300), { headW: 0.38, yaw: 24 }), move: 8 },                                  // « Tu vois, »
  { f: 360, ...frameTwo(heroAt(400), MOQ, { headW: 0.22, yaw: -6, low: 10 }), move: 12, punch: [372] },  // résultat : retombe sur le moqueur
];
export const camAt = (f) => shake(calm(CAMS, f), f, 372, 0.05, 10);
export const dofAt = (f) => ({ focus: calm(CAMS, f).dist ?? 5, cinf: shotAt(f).id === 'decor' ? 0 : 3 });
export const worldAt = (f) => ({ lampes: 1, barrel: barrelAt(f), roll: -E.smooth(ramp(f, 10, 260)) * 12 });
export const setupCast = (T) => { const O = T.OUTFITS;
  O.refHero = { tunic: '#e8483a', skin: '#e8b48a', hair: '#d8642a', mop: 'quiff', lapels: '#f4f1e6', belt: '#3a2a22' };
  O.refBad = { tunic: '#2a9d8f', skin: '#b5835a', cap: '#e9c46a', belt: true, stout: true };
  O.refMoq = { tunic: '#7a3aa8', skin: '#c98b62', hat: 'tophat', moustache: '#2b211c', lapels: true, buttons: true, thin: true, legs: 1.15 }; };
const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), tilt: q(I.tilt, 0), headTilt: q(I.headTilt, 0), ...o }; };
export const actorsAt = (f, T) => {
  const S = shotAt(f).id, pushing = f < 260;
  const hero = R(T, 'refHero', life(f, 3, { expr: S === 'resultat' ? 'proud' : S === 'explication' ? 'grin' : 'determined', L: pushing ? 'push' : S === 'explication' ? 'show' : 'hip', R: pushing ? 'push' : 'point', holdL: S === 'explication' ? 'tool' : undefined, look: 0.6 }), heroAt(f));
  const moqExpr = S === 'resultat' ? (f < 372 ? 'smug' : 'shock') : S === 'moqueur' ? (f < 158 ? 'smug' : 'laugh') : S === 'montees' ? (f < 272 ? 'sly' : 'laugh') : 'smug';
  const moq = R(T, 'refMoq', life(f, 7, { expr: moqExpr, ...posesAt([[0, 'hip', 'point'], [158, 'belly', 'point'], [210, 'hip', 'point'], [272, 'belly', 'point'], [300, 'hip', 'point'], [372, 'hip', 'head']], f), look: -0.7, talk: S === 'moqueur' }), MOQ);
  // démo v6 : badaud assis sur une caisse avec une tasse, et une petite foule au fond
  const badaud = R(T, 'refBad', life(f, 11, { expr: S === 'resultat' ? 'laugh' : 'deadpan', sit: true, R: 'lift', holdR: 'mug', look: 0.4 }), [MOQ[0] + 1.6, 0, MOQ[2] - 1.2]);
  return [hero, moq, badaud, ...crowd(T, f, { center: [MOQ[0] - 0.5, 0, MOQ[2] - 4.5], n: 5, w: 5, d: 1.5, outfits: ['refBad', 'refHero'], seed: 4 })];
};
export const fxAt = () => [];
