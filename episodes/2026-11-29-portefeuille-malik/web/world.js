// Monde de « Malik et le portefeuille » (fiction du quotidien) : bus de ville (intérieur en x = 0) + rue avec arrêt, boutique de vélos et maison de Malik (x = 100..180), library/bus.js.
import { buildBus } from '../library/bus.js';
export async function buildWorld(ctx) {
  const A = buildBus(ctx, { seed: 2911 });
  return { DECK: 0, SPOTS: A.SPOTS, clouds: A.clouds, state: (S, f) => A.state(S, f), onLight: () => {} };
}
