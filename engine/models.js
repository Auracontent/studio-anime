// Vrais modèles 3D (packs KayKit, CC0) pour habiller les décors : meubles, cuisine/restaurant, donjon/taverne.
// Les packs sont dans engine/models/<pack>.glb (un nœud par modèle, nommé comme le fichier d'origine), leurs tailles dans <pack>.json.
// Liste des modèles : engine/models/CATALOGUE.md. Licence : engine/models/LICENSES.md.
//
//   import { loadModels } from '../models.js';
//   const MK = await loadModels(ctx);                          // dans buildWorld (async) ou dans une bibliothèque async
//   MK.put('meubles/couch', x, y, z, { yaw: 180, tint: '#ffd0d0' });
//   MK.put('donjon/barrel_large', x, 0, z, { s: 0.8, paint: '#b0703a' });
//
// put(nom, x, y, z, opts) pose un modèle : posé sur le sol à y (bas du modèle = y), centré en x/z, et renvoie l'objet three.js.
//   nom    : 'pack/modele' ou 'modele' (premier pack qui l'a, dans l'ordre meubles, cuisine, donjon)
//   yaw    : rotation en degrés autour de la verticale (0 = la face avant regarde vers +z, donc vers une caméra placée côté +z)
//   s      : échelle (1 = taille du pack, déjà à l'échelle des personnages : une porte fait ~2,4 m, une table ~0,85 m)
//   tint   : multiplie les couleurs d'origine (garde les détails ; ex. '#ffd0b0' plus chaud)
//   paint  : remplace tout par une couleur unie (mur, tapis, étagère à repeindre dans la palette de l'épisode)
//   parent : groupe three.js (défaut : ctx.world)   cast : projette une ombre (défaut true)   raw : garde l'origine du modèle (pas de recentrage)
// Le moteur encre et ombre ces modèles comme le reste du monde (contours, occlusion, ombres violettes) : rien d'autre à faire.
import { GLTFLoader } from './lib/GLTFLoader.js';

export const PACKS = ['meubles', 'cuisine', 'donjon'];
const cache = {};

async function loadPack(THREE, name) {
  if (cache[name]) return cache[name];
  cache[name] = (async () => {
    const [gltf, sizes] = await Promise.all([
      new GLTFLoader().loadAsync(`/models/${name}.glb`),
      fetch(`/models/${name}.json`).then((r) => r.json()).catch(() => ({})),
    ]);
    const models = {};
    for (const n of gltf.scene.children) models[n.name] = n;
    return { models, sizes };
  })();
  return cache[name];
}

export async function loadModels(ctx, packs = PACKS) {
  const { THREE, world, toon } = ctx;
  const loaded = {};
  for (const p of packs) loaded[p] = await loadPack(THREE, p);
  const matCache = new Map();
  // glTF (PBR) -> toon material of the engine, same look as the hand-built sets
  const toToon = (m, opts) => {
    const key = `${m.uuid}|${opts.tint || ''}|${opts.paint || ''}`;
    if (matCache.has(key)) return matCache.get(key);
    let out;
    if (opts.paint) out = toon({ color: opts.paint });
    else {
      if (m.map) { m.map.colorSpace = THREE.SRGBColorSpace; m.map.anisotropy = 4; }
      out = toon({ map: m.map || null, color: m.map ? '#ffffff' : m.color });
      if (opts.tint) out.color.set(opts.tint);
    }
    out.side = m.side; out.transparent = m.transparent; out.alphaTest = m.alphaTest;
    matCache.set(key, out); return out;
  };
  const find = (name) => {
    if (name.includes('/')) { const [p, n] = name.split('/'); const L = loaded[p]; if (L && L.models[n]) return { node: L.models[n], size: L.sizes[n] }; }
    else for (const p of packs) { const L = loaded[p]; if (L.models[name]) return { node: L.models[name], size: L.sizes[name] }; }
    throw new Error(`modèle inconnu : ${name} (voir engine/models/CATALOGUE.md)`);
  };
  const box3 = new THREE.Box3();
  const put = (name, x = 0, y = 0, z = 0, opts = {}) => {
    const { node } = find(name);
    const inner = node.clone(true);
    inner.traverse((o) => { if (o.isMesh) { o.material = Array.isArray(o.material) ? o.material.map((m) => toToon(m, opts)) : toToon(o.material, opts); o.castShadow = opts.cast ?? true; o.receiveShadow = true; } });
    inner.position.set(0, 0, 0); inner.rotation.set(0, 0, 0); inner.updateMatrixWorld(true);
    if (!opts.raw) {   // bottom on the floor, centred in x/z
      box3.setFromObject(inner);
      inner.position.set(-(box3.min.x + box3.max.x) / 2, -box3.min.y, -(box3.min.z + box3.max.z) / 2);
    }
    const g = new THREE.Group(); g.add(inner);
    g.position.set(x, y, z); g.rotation.y = ((opts.yaw || 0) * Math.PI) / 180; g.scale.setScalar(opts.s ?? 1);
    g.name = name; (opts.parent || world).add(g);
    return g;
  };
  /** size [w, h, d] in metres (before yaw and s) */
  const size = (name) => find(name).size || [1, 1, 1];
  /** top of a model posed at y (to put an object on a table, a shelf, a counter) */
  const top = (name, y = 0, s = 1) => y + size(name)[1] * s;
  const has = (name) => { try { find(name); return true; } catch { return false; } };
  const names = (pack) => Object.keys(loaded[pack]?.models || {});
  return { put, size, top, has, names, packs };
}
