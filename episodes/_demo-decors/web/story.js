// Démo des intérieurs meublés : pour chaque style, un plan large (toute la pièce) puis un plan à deux personnages.
// Pas un épisode. Planche : node tools/render.mjs episodes/_demo-decors /tmp/decors "15,45,75,105,135,165,195,225,255,285,315,345,375,405,435,465"
import { frameOn, frameTwo, idle, blinkAt, q, ramp, M as E } from '../motion.js';
import { mood } from '../moods.js';
export const ROOMS = ['salon', 'cuisine', 'taverne', 'cachot', 'boutique', 'bureau', 'chambre', 'reserve'];
const N = 60;   // frames per room: 0-29 wide, 30-59 two-shot
export const TOTAL = ROOMS.length * N, DECK = 0;
export const SHOTS = ROOMS.flatMap((r, i) => [{ id: r + '-large', room: i, a: i * N, b: i * N + 29, wide: true }, { id: r + '-deux', room: i, a: i * N + 30, b: i * N + 59 }]);
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
export const lightFor = (S) => { const r = ROOMS[S.room]; return r === 'cachot' || r === 'taverne' ? mood('lampe', { shadowExt: 10 }) : mood('jour', { shadowExt: 10, az: 110, el: 50 }); };
const A = (S) => [S.room * 100 - 0.9, 0, 1.0], B = (S) => [S.room * 100 + 0.9, 0, 1.0];
export const camAt = (f) => {
  const S = shotAt(f), k = E.smooth(ramp(f, S.a, S.b));
  if (S.wide) { const x = S.room * 100; return { pos: [x + 0.8 - 1.4 * k, 1.9, 6.4], look: [x, 1.35, -1.5], fov: 52, roll: 0 }; }
  return frameTwo(A(S), B(S), { headW: 0.22, yaw: 14 - 8 * k, low: 6 });
};
export const dofAt = (f) => { const S = shotAt(f); return S.wide ? { focus: 9, cinf: 0 } : { focus: frameTwo(A(S), B(S), { headW: 0.22 }).dist, cinf: 4 }; };
export const worldAt = () => ({ lampes: 1 });
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.dcA = { tunic: '#e8483a', skin: '#e8b48a', hair: '#4a3222', cap: '#2f4f7f' };
  O.dcB = { tunic: '#18a8b8', skin: '#a8704a', hair: '#2b211c', moustache: '#2b211c', stout: true };
};
const R = (T, who, o, pos) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2] });
const life = (f, seed, o = {}) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), tilt: q(I.tilt, 0), headTilt: q(I.headTilt, 0), ...o }; };
export const actorsAt = (f, T) => { const S = shotAt(f);
  return [R(T, 'dcA', life(f, 3, { expr: 'smug', L: 'hip', R: 'point', look: 0.5 }), A(S)), R(T, 'dcB', life(f, 5, { expr: 'shock', L: 'up', R: 'up', look: -0.5 }), B(S))]; };
export const fxAt = () => [];
