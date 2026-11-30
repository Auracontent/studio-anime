// Démo des intérieurs meublés (engine/library/interieur.js + vrais modèles 3D engine/models.js) : les 8 styles, une pièce tous les 100 m.
import { loadModels } from '../models.js';
import { buildInterieur } from '../library/interieur.js';
import { ROOMS } from './story.js';
export async function buildWorld(ctx) {
  const MK = await loadModels(ctx);
  const R = ROOMS.map((st, i) => buildInterieur(ctx, MK, { style: st, at: [i * 100, 0, 0], seed: 100 + i, dehors: st === 'cachot' || st === 'taverne' ? 'nuit' : 'jour' }));
  return { DECK: 0, clouds: [], state: (S, f) => R.forEach((r) => r.state(S, f)), onLight: () => {} };
}
