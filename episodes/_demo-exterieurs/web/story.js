// Démo des extérieurs remplis + caméra calme (calm) : pour chaque lieu, un plan large puis un plan à deux personnages (impulsion + punch).
// Pas un épisode. Planche : node tools/render.mjs episodes/_demo-exterieurs /tmp/ext "20,50,80,110,140,170,200,230"
import { frameTwo, idle, blinkAt, q, calm } from '../motion.js';
import { mood } from '../moods.js';
export const PLACES = ['village', 'western', 'port', 'chateau'];
const N = 60;
export const TOTAL = PLACES.length * N, DECK = 0;
export const SHOTS = PLACES.flatMap((p, i) => [{ id: p + '-large', room: i, a: i * N, b: i * N + 29, wide: true }, { id: p + '-deux', room: i, a: i * N + 30, b: i * N + 59 }]);
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
export const lightFor = (S) => PLACES[S.room] === 'western' ? mood('jour', { az: 60, el: 35 }) : PLACES[S.room] === 'chateau' ? mood('jour', { el: 40 }) : mood('jour');
const A = (i) => [i * 200 - 0.9, 0, 0.6], B = (i) => [i * 200 + 0.9, 0, 0.6];
const CAMS = PLACES.flatMap((p, i) => [
  { f: i * N, pos: [i * 200 + 1.5, 2.4, 13], look: [i * 200, 2.6, -6], fov: 50, cut: true },
  { f: i * N + 30, ...frameTwo(A(i), B(i), { headW: 0.22, yaw: 10, low: 8 }), move: 10, punch: [i * N + 45] },
]);
export const camAt = (f) => calm(CAMS, f);
export const dofAt = (f) => ({ focus: shotAt(f).wide ? 12 : 5, cinf: shotAt(f).wide ? 0 : 3 });
export const worldAt = () => ({ lampes: 1 });
export const setupCast = (T) => { const O = T.OUTFITS;
  O.exA = { tunic: '#e8483a', skin: '#e8b48a', hat: 'tophat', pattern: 'vstripes', buttons: true };
  O.exB = { tunic: '#18a8b8', skin: '#a8704a', hair: '#2b211c', moustache: '#2b211c', stout: true, belt: true }; };
const R = (T, who, o, pos) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2] });
const life = (f, seed, o = {}) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), tilt: q(I.tilt, 0), headTilt: q(I.headTilt, 0), ...o }; };
export const actorsAt = (f, T) => { const S = shotAt(f);
  return [R(T, 'exA', life(f, 3, { expr: 'smug', L: 'hip', R: 'point', look: 0.5 }), A(S.room)), R(T, 'exB', life(f, 5, { expr: 'laugh', L: 'belly', R: 'point', look: -0.5 }), B(S.room))]; };
export const fxAt = () => [];
