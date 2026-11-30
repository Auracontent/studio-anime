// Pack a folder of glTF models (.gltf / .glb) into ONE .glb for the engine: one top-level node per model, named after the file,
// shared texture and materials, quantized vertices (KHR_mesh_quantization: read by three.js GLTFLoader with no decoder).
// Also writes <out>.json: { model: [width, height, depth] in metres, after the pack scale }.
//   node tools/models_pack.mjs <srcDir> <out.glb> [scale=1]
// Used once per pack (sources: KayKit, CC0, see engine/models/LICENSES.md). Needs the dev dependencies (npm install).
import fs from 'fs'; import path from 'path';
import { NodeIO } from '@gltf-transform/core';
import { KHRONOS_EXTENSIONS } from '@gltf-transform/extensions';
import { mergeDocuments, dedup, prune, quantize, unpartition } from '@gltf-transform/functions';

const [,, src, out, scaleArg = '1'] = process.argv;
if (!src || !out) { console.log('usage: node tools/models_pack.mjs <srcDir> <out.glb> [scale]'); process.exit(1); }
const S = +scaleArg;
const io = new NodeIO().registerExtensions(KHRONOS_EXTENSIONS);
const files = fs.readdirSync(src).filter((f) => /\.(gltf|glb)$/i.test(f)).sort();
const nameOf = (f) => f.replace(/(\.gltf)?\.glb$|\.gltf$/i, '');

const doc = await io.read(path.join(src, files[0]));
const root = doc.getRoot();
const main = root.listScenes()[0];
// wrap the first model
const wrap = (scene, name) => {
  const n = doc.createNode(name).setScale([S, S, S]);
  for (const c of scene.listChildren()) { scene.removeChild(c); n.addChild(c); }
  return n;
};
const firstNode = wrap(main, nameOf(files[0]));
main.addChild(firstNode);
for (const f of files.slice(1)) {
  const d = await io.read(path.join(src, f));
  const before = new Set(root.listScenes());
  mergeDocuments(doc, d);
  for (const sc of root.listScenes()) {
    if (before.has(sc)) continue;
    main.addChild(wrap(sc, nameOf(f))); sc.dispose();
  }
}
await doc.transform(dedup(), prune(), unpartition(), quantize());

// sizes (metres, after scale): from accessor bounds of each model's meshes, with node transforms
const sizes = {};
const mul = (a, b) => { const o = new Array(16).fill(0); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) o[j * 4 + i] += a[k * 4 + i] * b[j * 4 + k]; return o; };
for (const top of main.listChildren()) {
  const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
  const walk = (node, M) => {
    const W = mul(M, node.getMatrix());
    const mesh = node.getMesh();
    if (mesh) for (const p of mesh.listPrimitives()) {
      const a = p.getAttribute('POSITION'); const v = [];
      for (let i = 0; i < a.getCount(); i++) {
        a.getElement(i, v);
        const x = W[0] * v[0] + W[4] * v[1] + W[8] * v[2] + W[12], y = W[1] * v[0] + W[5] * v[1] + W[9] * v[2] + W[13], z = W[2] * v[0] + W[6] * v[1] + W[10] * v[2] + W[14];
        mn[0] = Math.min(mn[0], x); mn[1] = Math.min(mn[1], y); mn[2] = Math.min(mn[2], z); mx[0] = Math.max(mx[0], x); mx[1] = Math.max(mx[1], y); mx[2] = Math.max(mx[2], z);
      }
    }
    for (const c of node.listChildren()) walk(c, W);
  };
  walk(top, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  sizes[top.getName()] = mx[0] > mn[0] ? [mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]].map((x) => +x.toFixed(2)) : [0, 0, 0];
}
await io.write(out, doc);
fs.writeFileSync(out.replace(/\.glb$/, '.json'), JSON.stringify(sizes, null, 0).replace(/\],/g, '],\n') + '\n');
console.log(`${files.length} models -> ${out} (${(fs.statSync(out).size / 1024).toFixed(0)} KB)`);
