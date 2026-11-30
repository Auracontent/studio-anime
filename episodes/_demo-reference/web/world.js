// Court exemple complet du style « référence » (pas un épisode) : place de village (exterieur.js) avec ses vrais modèles 3D.
import { loadModels } from '../models.js';
import { buildExterieur } from '../library/exterieur.js';
export async function buildWorld(ctx) {
  const MK = await loadModels(ctx);
  const V = buildExterieur(ctx, MK, { style: 'village', seed: 11, enseignes: ['BOULANGERIE', 'CAFÉ', 'QUINCAILLERIE', 'MAIRIE'] });
  // l'objet de l'histoire : un tonneau que le héros roule vers la fontaine
  const barrel = MK.put('donjon/barrel_small', 0, 0, 0, { s: 0.9 });
  return { DECK: 0, clouds: [], state: (S, f) => { V.state(S, f); barrel.position.set(...S.barrel); barrel.rotation.z = S.roll || 0; }, onLight: () => {} };
}
