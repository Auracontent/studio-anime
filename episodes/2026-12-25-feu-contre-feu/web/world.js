// Monde de « Face au feu, il en allume un autre » (Histoire vraie, colline sèche du Montana) : champ d'herbe paille, un mur de flammes qui avance,
// un cercle brûlé (le contre-feu) au centre (0,0,0) où se tient le chef. Caméras côté +z, regard vers -z ; le feu vient de -z.
// Piloté par S : zf (z du front du grand feu), fire 0..1 (hauteur du mur), R (rayon du cercle brûlé), rf 0..1 (flammes du petit feu), ash (sol noirci derrière le front),
//   match { x, y, z, on } (allumette), blockR (rayon qui arrête le grand feu : le cercle).
import { loadModels } from '../models.js';
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const hash = (i, k = 0) => { const z = Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453; return z - Math.floor(z); };
export const WALL_X = [-52, 52];

export async function buildWorld(ctx) {
  const { THREE, P, world, add, box, toon } = ctx;
  const MK = await loadModels(ctx), NC = { cast: false };
  const M = (c, o = {}) => toon({ color: c, ...o }), BAS = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, fog: false, ...o });
  const grp = (x, y, z, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const ball = (r, mat, x, y, z, parent = world, o = {}) => add(new THREE.SphereGeometry(r, 14, 10), mat, x, y, z, parent, o);
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const skipNd = (m) => { m.userData.ndSkip = true; return m; };
  const r = P.rng(2512);

  // ---------- sol : herbe sèche couleur paille ----------
  const straw = P.tex(cv(256, 256, (g, w, h) => { g.fillStyle = '#d9b560'; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 700; k++) { g.strokeStyle = ['rgba(190,140,60,0.5)', 'rgba(245,215,130,0.55)', 'rgba(160,110,50,0.4)'][k % 3]; g.lineWidth = 1 + r() * 1.5; const x = r() * w, y = r() * h, a = -1.2 + r() * 0.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * (6 + r() * 10), y + Math.sin(a) * (6 + r() * 10)); g.stroke(); } }), 500, 500);
  const ground = add(new THREE.PlaneGeometry(3000, 3000), toon({ map: straw }), 0, -0.02, 0, world, NC); ground.rotation.x = -Math.PI / 2; skipNd(ground);
  // collines lointaines (ocre, rouille, olive) : la colline du Montana
  const hillCols = ['#c9a24e', '#b8843c', '#9a7a48', '#a8703a', '#b89a58'];
  for (let i = 0; i < 18; i++) { const a = -2.9 + (i / 17) * 2.65, d = 170 + hash(i, 3) * 120, s = 50 + hash(i, 4) * 60;
    const m = ball(1, M(hillCols[i % 5]), Math.cos(a) * d * 1.2, 0, Math.sin(a) * d - 40, world, NC); m.scale.set(s * 1.4, s * (0.28 + hash(i, 5) * 0.2), s); skipNd(m); }
  // sol noirci (derrière le front du grand feu) + cercle brûlé
  const ash = skipNd(add(new THREE.BoxGeometry(260, 0.02, 200), M('#4a3a2e'), 0, 0.012, -100, world, NC)); ash.visible = false;
  const burn = skipNd(add(new THREE.CircleGeometry(1, 48), M('#33261f'), 0, 0.035, 0, world, NC)); burn.rotation.x = -Math.PI / 2; burn.visible = false;
  const burn2 = skipNd(add(new THREE.CircleGeometry(1, 40), M('#4a382c'), 0, 0.03, 0, world, NC)); burn2.rotation.x = -Math.PI / 2; burn2.visible = false;
  const edge = skipNd(add(new THREE.TorusGeometry(1, 0.06, 6, 56), BAS('#ff7a1a', { transparent: true, opacity: 0.9, depthWrite: false }), 0, 0.1, 0, world, NC)); edge.rotation.x = Math.PI / 2; edge.visible = false;

  // ---------- touffes d'herbe sèche (instancées, masquées dans le cercle et derrière le front) ----------
  const TUFT = [];
  const tg = new THREE.ConeGeometry(0.035, 0.3, 4);
  const sets = ['#d6a845', '#e8c878', '#c28a38'].map((c) => ({ mat: M(c), pts: [] }));
  for (let i = 0; i < 9000; i++) { const x = -34 + hash(i, 1) * 68, z = -10 + hash(i, 2) * 20; TUFT.push([x, z, 0.6 + hash(i, 6) * 0.7, hash(i, 7) * 6, i % 3]); sets[i % 3].pts.push(TUFT.length - 1); }
  const inst = sets.map((s) => { const im = new THREE.InstancedMesh(tg, s.mat, s.pts.length); im.castShadow = false; im.receiveShadow = true; im.userData.ndSkip = true; world.add(im); return im; });
  const m4 = new THREE.Matrix4(), qq = new THREE.Quaternion(), ee = new THREE.Euler(), sc = new THREE.Vector3(), pp = new THREE.Vector3();
  const lastVis = new Int8Array(TUFT.length).fill(-1);
  const tIdx = TUFT.map((t, i) => sets[t[4]].pts.indexOf(i));   // rang de chaque touffe dans son InstancedMesh
  const updTufts = (R, zBlack) => {
    for (let i = 0; i < TUFT.length; i++) { const [x, z, k, a, set] = TUFT[i]; const vis = (x * x + z * z < (R + 0.15) * (R + 0.15)) || z < zBlack ? 0 : 1;
      if (vis === lastVis[i]) continue; lastVis[i] = vis;
      pp.set(x, vis ? 0.15 * k : -2, z); ee.set((hash(i, 8) - 0.5) * 0.3, a, (hash(i, 9) - 0.5) * 0.3); qq.setFromEuler(ee); sc.set(k * 1.2, k, k * 1.2); m4.compose(pp, qq, sc); inst[set].setMatrixAt(tIdx[i], m4); inst[set].instanceMatrix.needsUpdate = true; }
  };
  updTufts(0, -1e9);

  // ---------- arbres secs, rochers ----------
  const treeCols = ['#c8a860', '#b89850', '#a89a50', '#caa058'];
  [[-14, -9, 1.3], [-20, -5, 1.5], [-26, -9, 1.6], [20, -7, 1.2], [26, -9, 1.5], [32, -4, 1.4], [-32, -3, 1.3], [-11, -9.5, 1.1]]
    .forEach(([x, z, s], i) => MK.put('campagne/tree_single_' + 'AB'[i % 2], x, 0, z, { s, yaw: i * 70, tint: treeCols[i % 4] }));
  for (let i = 0; i < 14; i++) MK.put('campagne/rock_single_' + 'ABCDE'[i % 5], (hash(i, 11) < 0.5 ? -1 : 1) * (7 + hash(i, 11) * 18), 0, -9 + hash(i, 12) * 6, { s: 0.9 + hash(i, 13) * 1.6, tint: '#d8b890', yaw: i * 50 });

  // ---------- flammes : langues en lathe (hors encrage) ----------
  const lathe = () => { const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16; pts.push(new THREE.Vector2(Math.max(0.001, Math.pow(t, 0.4) * Math.pow(1 - t, 0.9) * 2.2), t)); } return new THREE.LatheGeometry(pts, 12); };
  const LG = lathe();
  const LAY = [['#ff3e10', 1.0, 1.0], ['#ff8f1c', 0.8, 0.78], ['#ffe98a', 0.52, 0.5]];
  const tongue = (parent, big = false) => { const g = new THREE.Group(); parent.add(g); const ms = LAY.map(([c, hk, wk], j) => { const m = new THREE.Mesh(LG, BAS(c)); m.position.z = j * (big ? 0.5 : 0.08); g.add(m); return { m, hk, wk }; }); return { g, ms }; };
  const wallG = grp(0, 0, 0), NW = 36, W = [];
  for (let row = 0; row < 2; row++) for (let i = 0; i < NW; i++) { const t = tongue(wallG, true); W.push({ ...t, x: WALL_X[0] + (i + (row ? 0.5 : 0) + hash(i, row) * 0.4) * ((WALL_X[1] - WALL_X[0]) / NW), dz: -row * 3.2 - hash(i, 20 + row) * 1.6, h: (row ? 5.5 : 7.5) + hash(i, 21 + row) * 4.5, w: 1.2 + hash(i, 22 + row) * 0.9, ph: hash(i, 23) * 6.28 }); }
  const ringG = grp(0, 0, 0), RN = 30, RF = [];
  for (let i = 0; i < RN; i++) RF.push({ ...tongue(ringG), a: (i / RN) * 6.283 + hash(i, 30) * 0.2, h: 0.6 + hash(i, 31) * 0.8, w: 0.3 + hash(i, 32) * 0.25, ph: hash(i, 33) * 6.28 });
  // lueur orange au pied du mur
  const haze = skipNd(add(new THREE.PlaneGeometry(130, 26), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv(8, 128, (g, w, h) => { const gr = g.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, 'rgba(255,120,30,0.75)'); gr.addColorStop(0.5, 'rgba(255,90,20,0.3)'); gr.addColorStop(1, 'rgba(255,90,20,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); })), transparent: true, depthWrite: false, fog: false }), 0, 13, -10, world, NC));
  // allumette : bâtonnet, tête rouge, petite flamme
  const mt = grp(0, 0, 0), mtFlame = new THREE.Mesh(LG, BAS('#ffd23a')); skipNd(mtFlame); mtFlame.scale.set(0.05, 0.14, 0.05); mtFlame.position.y = 0.08; mt.add(mtFlame);
  add(box(0.02, 0.18, 0.02), M('#d8b070'), 0, 0, 0, mt, NC); add(new THREE.SphereGeometry(0.02, 8, 6), M('#d8321f'), 0, 0.09, 0, mt, NC); mt.visible = false;

  // ================= état =================
  const wob = (f, ph, a = 1) => a * (Math.sin(f * 0.37 + ph) * 0.5 + Math.sin(f * 0.91 + ph * 2.3) * 0.3);
  const state = (S = {}, f = 0) => {
    const zf = S.zf ?? -14, fire = cl(S.fire ?? 1), R = S.R ?? 0, blockR = S.blockR ?? 0, ashOn = !!S.ash;
    wallG.visible = fire > 0.01;
    W.forEach((t, i) => {
      let z = zf + t.dz, k = 1, x = t.x;
      if (blockR > 0 && Math.abs(x) < blockR + 1.4) { const edgeZ = -Math.sqrt(Math.max(0, blockR * blockR - Math.min(x * x, blockR * blockR))) - 0.5; k = 1 - cl((z - (edgeZ - 1.8)) / 3.2); z = Math.min(z, edgeZ); }
      const out = 1 - cl((z - 6) / 8);                                  // le front passé, la flamme retombe
      const kk = fire * k * out, h = t.h * kk * (1 + 0.1 * wob(f, t.ph)), w = t.w * (0.3 + 0.7 * Math.sqrt(kk)) * (1 + 0.1 * wob(f, t.ph + 1));
      t.g.visible = kk > 0.02; t.g.position.set(x + 0.4 * wob(f, t.ph + 4), 0, z);
      t.ms.forEach(({ m, hk, wk }, j) => { m.scale.set(w * wk, h * hk, w * wk); m.rotation.z = 0.08 * wob(f, t.ph + j + 2); m.rotation.x = 0.06 * wob(f, t.ph + j + 3); });
    });
    haze.visible = fire > 0.01; haze.position.z = zf - 2.5; haze.material.opacity = fire;
    ash.visible = ashOn; ash.position.z = zf - 0.5 - 100;
    const rf = cl(S.rf ?? 0);
    ringG.visible = R > 0.05 && rf > 0.01;
    RF.forEach((t, i) => { const h = t.h * rf * (1 + 0.2 * wob(f, t.ph)) * (R < 2 ? 1 : 1.2), w = t.w * (0.3 + 0.7 * Math.sqrt(rf));
      t.g.visible = rf > 0.03; t.g.position.set(Math.cos(t.a) * R, 0, Math.sin(t.a) * R);
      t.ms.forEach(({ m, hk, wk }, j) => { m.scale.set(w * wk, h * hk, w * wk); m.rotation.z = 0.12 * wob(f, t.ph + j); }); });
    burn.visible = burn2.visible = R > 0.05; burn.scale.setScalar(Math.max(0.01, R)); burn2.scale.setScalar(Math.max(0.01, R * 1.1));
    edge.visible = R > 0.05 && rf > 0.05; edge.scale.setScalar(Math.max(0.01, R)); edge.material.opacity = 0.9 * rf;
    const mm = S.match; mt.visible = !!(mm && mm.on); if (mm) { mt.position.set(mm.x, mm.y, mm.z); mtFlame.scale.set(0.05, 0.13 + 0.03 * Math.sin(f * 1.7), 0.05); mt.rotation.z = 0.3; }
    updTufts(R, ashOn ? zf - 0.5 : -1e9);
  };
  return { DECK: 0, clouds: [], state, onLight: () => {} };
}
