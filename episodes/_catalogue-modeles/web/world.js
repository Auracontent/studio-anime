// Catalogue des modèles 3D (engine/models) : chaque modèle posé seul sur un sol neutre, un par image.
// Pas un épisode. Planche : node tools/render.mjs episodes/_catalogue-modeles /tmp/cat "0-400" puis tools/sheet.py.
import { loadModels } from '../models.js';
import { LIST, STEP } from './story.js';
export async function buildWorld(ctx) {
  const { THREE, world, add, toon } = ctx;
  const MK = await loadModels(ctx);
  const fl = add(new THREE.PlaneGeometry(LIST.length * STEP + 40, 40), toon({ color: '#e9dcc4' }), LIST.length * STEP / 2, 0, 0, world, { cast: false }); fl.rotation.x = -Math.PI / 2;
  LIST.forEach((n, i) => MK.put(n, i * STEP, 0, 0));
  return { DECK: 0, clouds: [], state: () => {}, onLight: () => {} };
}
