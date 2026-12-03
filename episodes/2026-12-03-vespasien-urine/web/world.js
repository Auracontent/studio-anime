// Monde de « L'impôt sur les toilettes de Vespasien » : Rome (rue, jarre, palais) en x = 0 ; salle du trésor en x = 100.
import { loadModels } from '../models.js';
import { buildRome } from '../library/rome.js';
export async function buildWorld(ctx) {
  const MK = await loadModels(ctx);
  const R = buildRome(ctx, MK, { seed: 12 });
  return { DECK: 0, clouds: R.clouds, state: (S, f) => R.state(S, f), onLight: () => {} };
}
