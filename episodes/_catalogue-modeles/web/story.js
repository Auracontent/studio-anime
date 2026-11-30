// Catalogue des modèles 3D : image i = modèle LIST[i] (ordre : packs meubles, cuisine, donjon, noms triés).
import { mood } from '../moods.js';
const packs = ['meubles', 'cuisine', 'donjon'];
const SZ = {};
for (const p of packs) { const j = await (await fetch(`/models/${p}.json`)).json(); for (const [k, v] of Object.entries(j)) SZ[`${p}/${k}`] = v; }
export const LIST = Object.keys(SZ), STEP = 12;
export const TOTAL = LIST.length, DECK = 0;
export const SHOTS = [{ id: 'cat', a: 0, b: TOTAL - 1 }];
export const shotAt = () => SHOTS[0];
export const lightFor = () => mood('jour', { shadowExt: 8 });
export const camAt = (f) => {
  const [w, h, d] = SZ[LIST[f]] || [1, 1, 1], r = Math.max(w, h, d, 0.4) * 1.9 + 0.8, x = f * STEP;
  return { pos: [x + r * 0.45, h * 0.6 + r * 0.55, r], look: [x, h * 0.45, 0], fov: 40, roll: 0 };
};
export const dofAt = () => ({ focus: 5, cinf: 0 });
export const worldAt = () => ({});
export const setupCast = () => {};
export const actorsAt = () => [];
export const fxAt = () => [];
