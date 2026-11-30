// Démo des extérieurs remplis (engine/library/exterieur.js) : village, western, port, château, un tous les 200 m.
import { loadModels } from '../models.js';
import { buildExterieur } from '../library/exterieur.js';
import { PLACES } from './story.js';
export async function buildWorld(ctx) {
  const MK = await loadModels(ctx);
  const R = PLACES.map((st, i) => buildExterieur(ctx, MK, { style: st, at: [i * 200, 0, 0], seed: 300 + i }));
  return { DECK: 0, clouds: [], state: (S, f) => R.forEach((r) => r.state(S, f)), onLight: () => {} };
}
