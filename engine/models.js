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

export const PACKS = ['meubles', 'cuisine', 'donjon', 'campagne'];   // campagne : village, arbres, rochers, moulin (KayKit Medieval Hexagon, CC0)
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
  // « peint » (default): softer 4-step shading and a light brush grain in world space, so the KayKit models look less like a video game.
  // opts.flat = true keeps the plain look.
  const PG = (() => { const d = new Uint8Array([118, 118, 118, 255, 172, 172, 172, 255, 222, 222, 222, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 4, 1); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; })();
  const painted = (mat) => { mat.gradientMap = PG; mat.customProgramCacheKey = () => 'painted';
    mat.onBeforeCompile = (sh) => {
      sh.vertexShader = 'varying vec3 vWP;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = 'varying vec3 vWP;\nfloat hP(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}\n'
        + 'float nP(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hP(i),hP(i+vec3(1,0,0)),f.x),mix(hP(i+vec3(0,1,0)),hP(i+vec3(1,1,0)),f.x),f.y),mix(mix(hP(i+vec3(0,0,1)),hP(i+vec3(1,0,1)),f.x),mix(hP(i+vec3(0,1,1)),hP(i+vec3(1,1,1)),f.x),f.y),f.z);}\n'
        + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n float pn = nP(vWP * 2.3) * .55 + nP(vWP * vec3(11., 2.6, 11.)) * .45; diffuseColor.rgb *= 0.9 + 0.18 * pn;');
    }; return mat; };
  // glTF (PBR) -> toon material of the engine, same look as the hand-built sets
  const toToon = (m, opts) => {
    const key = `${m.uuid}|${opts.tint || ''}|${opts.paint || ''}|${opts.flat ? 1 : 0}`;
    if (matCache.has(key)) return matCache.get(key);
    let out;
    if (opts.paint) out = toon({ color: opts.paint });
    else {
      if (m.map) { m.map.colorSpace = THREE.SRGBColorSpace; m.map.anisotropy = 4; }
      out = toon({ map: m.map || null, color: m.map ? '#ffffff' : m.color });
      if (opts.tint) out.color.set(opts.tint);
    }
    out.side = m.side; out.transparent = m.transparent; out.alphaTest = m.alphaTest; if (!opts.flat) painted(out);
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
