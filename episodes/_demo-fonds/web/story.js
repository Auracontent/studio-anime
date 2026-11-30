// Test « fonds peints » : le même plan à deux (Franklin et le savant moqueur sur le ponton), d'abord avec le décor 3D du moteur (0-59),
// puis avec un fond peint par IA (60-119, tools/fonds.py). Pas un épisode publié. Rendu : node tools/render.mjs episodes/_demo-fonds /tmp/f "30,90"
import { frameTwo, idle, blinkAt, q, calm } from '../motion.js';
import { mood } from '../moods.js';
export const TOTAL = 120, DECK = 0, LOOP = false;
export const SHOTS = [{ id: '3d', a: 0, b: 59 }, { id: 'plate', a: 60, b: 119 }];
export const shotAt = (f) => (f < 60 ? SHOTS[0] : SHOTS[1]);
export const lightFor = () => mood('jour');
const JY = 0.155, FR = [0.2, JY, -5.55], SV1 = [1.05, JY, -4.45];
const CAMS = [{ f: 0, ...frameTwo(FR, SV1, { headW: 0.24, yaw: 4, low: 4 }) }];
export const camAt = (f) => calm(CAMS, f % 60);
export const dofAt = (f) => ({ focus: camAt(f).dist ?? 5, cinf: 2 });
export const PLATES = ['fonds/etang_a.jpg', 'fonds/etang_b.jpg'];
export const plateAt = (f) => (f >= 60 ? { src: 'fonds/etang_a.jpg', zoom: 1 + 0.0006 * (f - 60) } : null);
export const worldAt = () => ({ wind: 1, lampes: 1 });
export const envAt = (f) => (f >= 60 ? { motes: 0.1 } : { motes: 0.1, sea: { y: -0.3, size: 52, amp: 0.2, chop: 0.6, col: '#3f98ae', deep: '#1f5a7a', foam: '#f2fafc', foamAmt: 0.1, within: { c: [0, -9], rx: 12.4, rz: 6.9 } } });
export const setupCast = (T) => { const O = T.OUTFITS;
  O.dfra = { tunic: '#2f66b8', skin: '#f0c8a0', hair: '#dcd8d2', mop: 'mop', glasses: true, lapels: true, buttons: true, cuffs: '#f4f1ea', stout: true, belt: '#d8aa38' };
  O.dsv1 = { tunic: '#c8312c', skin: '#f6dcc2', hat: 'bicorne', cocarde: false, hatCol: '#241c22', moustache: '#6a5a50', thin: true, legs: 1.12, lapels: true, buttons: true, plume: '#ffffff', pattern: 'stripes', patternCol: '#e0605a' }; };
const life = (f, seed, o) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), tilt: q(I.tilt, 0), headTilt: q(I.headTilt, 0), ...o }; };
const R = (T, who, o, p) => ({ key: who + JSON.stringify(o), draw: (pn) => T.romanFront(pn, who, o), x: p[0], y: p[1], z: p[2] });
export const actorsAt = (f, T) => [R(T, 'dfra', life(f, 5, { expr: 'determined', L: 'hip', R: 'show', holdR: 'flask', look: 0.6 }), FR),
  R(T, 'dsv1', life(f, 14, { expr: 'laugh', L: 'belly', R: 'point', look: -0.7 }), SV1)];
export const fxAt = () => [];
