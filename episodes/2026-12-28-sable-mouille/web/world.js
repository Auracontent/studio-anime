// Monde de « Pourquoi arroser le désert devant ce colosse ? » (Histoire vraie, Égypte, peinture de Djehutihotep, expérience de 2014).
// Désert : sol de sable, dunes, pyramides au loin, palmiers ; un colosse assis sur un traîneau (S.sl : z de l'avant du traîneau) tiré par quatre cordes,
// un homme debout à l'avant verse un seau (S.pour 0..1) sur le sable devant les patins (piste mouillée sombre qui s'allonge).
// Laboratoire (x = LX) : table, bac de sable, mini traîneau (S.lab), bulle de pensée (grains + ponts d'eau ; châteaux de sable).
// Caméras côté +z (regard vers -z) ; le traîneau avance vers +z (vers la caméra). Sol y = 0.
import { loadModels } from '../models.js';
import { propKit } from '../library/props.js';
const hash = (i, k = 0) => { const z = Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453; return z - Math.floor(z); };
export const LX = 400;                    // laboratoire
export const V = 0.03;                    // m par image
export const ZF = (f) => (f < 1140 ? f * V : (f - 1283) * V);   // avant du traîneau ; l'image 1283 = l'image 0 (boucle)
export const DECK_Y = 0.42;               // dessus du pont du traîneau
export const BIN = { x: LX, y: 1.1, z: -1.2, len: 3.4 };          // bac : centre, surface du sable
export const ROPES = [[-0.38, -1], [-0.7, -1], [0.38, 1], [0.7, 1]];   // [angle (rad), côté]
export const NMEN = 5, NFAR = 38, D0 = 3.2, DN = 1.5;
export const ropeDir = (k) => { const a = ROPES[k][0]; return [Math.sin(a), Math.cos(a)]; };
export const ropeStart = (k) => [ROPES[k][1] * 1.15, 0];
export const menPos = (k, i, z) => { const d = ropeDir(k), s = ropeStart(k), t = D0 + DN * i; return [s[0] + d[0] * t, z + s[1] + d[1] * t]; };

export async function buildWorld(ctx) {
  const { THREE, P, world, add, box, toon } = ctx;
  const MK = await loadModels(ctx), NC = { cast: false };
  const M = (c, o = {}) => toon({ color: c, ...o }), BAS = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, fog: false, ...o });
  const grp = (x, y, z, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const skipNd = (m) => { m.userData.ndSkip = true; return m; };
  const cyl = (rt, rb, h, mat, x, y, z, parent, seg = 14) => add(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z, parent, NC);
  const sph = (r, mat, x, y, z, parent) => add(new THREE.SphereGeometry(r, 12, 8), mat, x, y, z, parent, NC);
  const r = P.rng(2812);

  // ---------- sable du désert ----------
  const sand = P.tex(cv(256, 256, (g, w, h) => { g.fillStyle = '#e6c488'; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 900; k++) { g.fillStyle = ['rgba(190,140,70,0.35)', 'rgba(255,230,160,0.5)', 'rgba(150,100,50,0.25)'][k % 3]; const x = r() * w, y = r() * h; g.fillRect(x, y, 2 + r() * 5, 1 + r() * 1.5); } }), 140, 140);
  const ground = add(new THREE.PlaneGeometry(900, 900), toon({ map: sand }), 0, -0.02, 0, world, NC); ground.rotation.x = -Math.PI / 2; skipNd(ground);
  // dunes (sphères aplaties) tout autour, plus hautes au loin
  const dune = (x, z, sx, sy, sz, c) => { const m = add(new THREE.SphereGeometry(1, 20, 12), M(c), x, -sy * 0.35, z, world, NC); m.scale.set(sx, sy, sz); skipNd(m); };
  const DC = ['#e8c488', '#dcae6c', '#f0d49a', '#d49a5c'];
  for (let i = 0; i < 26; i++) { const a = (i / 26) * 6.283 + hash(i, 3) * 0.2, d = 60 + hash(i, 4) * 90; dune(Math.cos(a) * d, Math.sin(a) * d - 20, 22 + hash(i, 5) * 30, 5 + hash(i, 6) * 9, 14 + hash(i, 7) * 20, DC[i % 4]); }
  for (const [x, z, s, c] of [[-14, -22, 1.0, '#dcae6c'], [16, -30, 1.2, '#f0d49a'], [-30, 12, 0.9, '#d49a5c'], [32, 6, 1.0, '#e8c488'], [-9, 48, 1, '#f0d49a'], [14, 40, 0.8, '#dcae6c']]) dune(x, z, 14 * s, 2.2 * s, 9 * s, c);
  // pyramides au loin
  const pyr = (x, z, s, c) => { const m = add(new THREE.ConeGeometry(1, 1, 4), M(c), x, s * 0.5 - 0.5, z, world, NC); m.scale.set(s * 1.25, s, s * 1.25); m.rotation.y = Math.PI / 4; skipNd(m); };
  pyr(-70, -230, 80, '#e2b66c'); pyr(30, -260, 100, '#d9a85c'); pyr(120, -210, 56, '#e8c07a'); pyr(150, 190, 70, '#e2b66c'); pyr(-160, 160, 60, '#d9a85c');
  // palmiers (tronc courbe + palmes)
  const palm = (x, z, s = 1, ry = 0) => { const g = grp(x, 0, z); g.rotation.y = ry;
    for (let j = 0; j < 5; j++) { const t = cyl(0.17 * s, 0.24 * s, 1.1 * s, M('#8a5e38'), 0.04 * j * s, (0.5 + j * 1.0) * s, 0.06 * j * j * s, g, 7); t.rotation.x = 0.06 * j; }
    for (let j = 0; j < 8; j++) { const a = (j / 8) * 6.283, lf = box(0.28 * s, 0.05 * s, 2.6 * s); const m = add(lf, M(j % 2 ? '#3f8a3a' : '#559a42'), Math.cos(a) * 0.9 * s, 5.2 * s, 0.4 * s + Math.sin(a) * 0.9 * s, g, NC); m.rotation.y = -a + Math.PI / 2; m.rotation.x = 0.0; m.rotation.z = 0; m.position.y = 5.1 * s; m.rotation.set(0.5, -a + Math.PI / 2 - Math.PI / 2, 0); }
    return g; };
  for (const [x, z, s] of [[-9, -6, 1.0], [-11, -7.5, 0.8], [12, -12, 1.1], [-16, 14, 0.9], [18, 20, 1.0], [10, 34, 0.9], [-12, 44, 1.1], [24, -26, 0.9], [-22, -30, 1.0], [26, 8, 0.8]]) palm(x, z, s, hash(x, 9) * 6);
  // rochers, sacs, jarres, caisses : le chantier
  for (let i = 0; i < 22; i++) { const x = (hash(i, 11) - 0.5) * 70, z = -40 + hash(i, 12) * 110; if (Math.abs(x) < 3.2) continue; MK.put('campagne/rock_single_' + 'ABCDE'[i % 5], x, 0, z, { s: 0.6 + hash(i, 13) * 1.4, tint: '#e0bd88', yaw: i * 50 }); }
  for (const [x, z, y] of [[-6, 3, 0], [-6.8, 3.6, 0], [7, 10, 20], [-7.5, 14, 70], [7.4, 4, 120], [-5.5, 22, 10]]) MK.put('campagne/' + (y % 3 ? 'sack' : 'crate_A_big'), x, 0, z, { s: 1.0, yaw: y, tint: '#e8c890' });
  const K = propKit(ctx, { seed: 288 });
  { const tg = new THREE.ConeGeometry(0.05, 0.3, 4), m4 = new THREE.Matrix4(), qq = new THREE.Quaternion(), ee = new THREE.Euler(), sc = new THREE.Vector3(), pp = new THREE.Vector3();
    ['#b88a44', '#cfa860', '#a8803c'].forEach((c, j) => { const n = 1800, im = new THREE.InstancedMesh(tg, M(c), n); im.castShadow = false; im.receiveShadow = true; im.userData.ndSkip = true;
      for (let i = 0; i < n; i++) { const x = -34 + hash(i, 31 + j) * 68, z = -40 + hash(i, 41 + j) * 120, k = 0.7 + hash(i, 51 + j) * 0.9; pp.set(x, 0.1 * k, z); ee.set((hash(i, 61) - 0.5) * 0.4, hash(i, 71) * 6, (hash(i, 81) - 0.5) * 0.4); qq.setFromEuler(ee); sc.set(k, k, k); m4.compose(pp, qq, sc); im.setMatrixAt(i, m4); }
      world.add(im); }); }

  // ---------- piste mouillée : deux bandes sombres sous les patins, qui suivent le traîneau ----------
  const wet = [0, 0].map((sx, i) => skipNd(add(box(i ? 0.01 : 3.4, 0.025, 60), M('#8a6430'), 0, 0.012, 0, world, NC)));
  const sheen = [0, 0].map((sx, i) => skipNd(add(box(i ? 0.01 : 3.0, 0.012, 60), BAS('#a07c48', { transparent: true, opacity: 0.5 }), 0, 0.03, 0, world, NC)));
  // ---------- le traîneau et le colosse ----------
  const sl = grp(0, 0, 0);
  const WOOD = M('#a8743c'), WOOD2 = M('#7a5130'), STONE = M('#dcb98a'), STONE2 = M('#b8946a'), STONE3 = M('#ecd2a6'), BLUE = M('#2f6fb0'), GOLD = M('#e8c44a'), DARK = M('#3a2a22');
  for (const sx of [-1, 1]) { add(box(0.5, 0.3, 6.4), WOOD2, sx * 1.15, 0.15, -3.1, sl, NC); const up = add(box(0.5, 0.3, 0.7), WOOD2, sx * 1.15, 0.28, 0.05, sl, NC); up.rotation.x = -0.35; }
  for (let i = 0; i < 6; i++) add(box(3.1, 0.12, 0.42), WOOD, 0, 0.3, -0.3 - i * 1.0, sl, NC);
  add(box(2.9, 0.1, 6.0), WOOD, 0, 0.37, -3.1, sl, NC);
  for (const sx of [-1, 1]) cyl(0.09, 0.09, 0.5, M('#6a4a2a'), sx * 1.25, 0.62, 0.0, sl, 8);
  const st = grp(0, DECK_Y, -4.3, sl);
  add(box(2.3, 1.5, 2.8), STONE, 0, 0.75, 0, st, NC); add(box(2.4, 0.12, 2.9), STONE3, 0, 1.5, 0, st, NC);
  for (const sx of [-1, 1]) { add(box(0.95, 0.85, 1.3), STONE, sx * 0.58, 1.9, 1.0, st, NC); add(box(0.8, 1.1, 0.7), STONE2, sx * 0.58, 0.55, 1.75, st, NC); add(box(0.82, 0.2, 0.95), STONE3, sx * 0.58, 0.1, 2.0, st, NC); }
  add(box(1.65, 1.9, 1.0), STONE, 0, 2.85, -0.2, st, NC); add(box(1.7, 0.18, 1.04), BLUE, 0, 2.1, -0.2, st, NC);
  for (const sx of [-1, 1]) { add(box(0.42, 1.7, 0.5), STONE2, sx * 1.02, 2.95, -0.15, st, NC); add(box(0.42, 0.42, 1.3), STONE2, sx * 0.78, 2.15, 0.55, st, NC); }
  add(box(0.5, 0.3, 0.5), STONE2, 0, 3.9, -0.05, st, NC);
  const hd = grp(0, 4.15, -0.05, st);
  add(box(1.0, 1.15, 0.95), STONE, 0, 0.35, 0.05, hd, NC);                                      // visage
  add(box(1.5, 0.32, 1.2), GOLD, 0, 1.0, -0.05, hd, NC);                                        // dessus du némès
  for (const sx of [-1, 1]) { for (let j = 0; j < 5; j++) add(box(0.38, 0.26, 0.9), j % 2 ? BLUE : GOLD, sx * 0.72, 0.65 - j * 0.28, -0.05, hd, NC); }   // pans rayés
  add(box(1.3, 1.3, 0.3), BLUE, 0, 0.2, -0.55, hd, NC);                                         // arrière du némès
  add(box(0.16, 0.5, 0.2), STONE3, 0, 0.3, 0.58, hd, NC);                                       // nez
  for (const sx of [-1, 1]) { add(box(0.2, 0.1, 0.1), DARK, sx * 0.27, 0.55, 0.53, hd, NC); add(box(0.28, 0.05, 0.08), DARK, sx * 0.27, 0.66, 0.54, hd, NC); }
  add(box(0.44, 0.07, 0.1), DARK, 0, 0.0, 0.53, hd, NC);
  add(box(0.22, 0.75, 0.2), BLUE, 0, -0.45, 0.5, hd, NC);                                       // barbe postiche
  cyl(0.2, 0.42, 0.95, M('#f2eadb'), 0, 1.55, -0.1, hd, 10);                                    // couronne blanche
  sph(0.22, M('#f2eadb'), 0, 2.05, -0.1, hd);
  // ---------- cordes : quatre, du traîneau vers les équipes ----------
  const seg = (m, a, b) => { const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(); m.position.set(a[0] + d.x / 2, a[1] + d.y / 2, a[2] + d.z / 2); m.lookAt(b[0], b[1], b[2]); m.scale.set(1, 1, Math.max(0.01, L)); };
  const ropes = ROPES.map(() => add(box(0.07, 0.07, 1), M('#d8b878'), 0, 0, 0, world, NC));
  // ---------- les 130 autres tireurs : silhouettes instanciées le long des cordes ----------
  const nFar = ROPES.length * NFAR;
  const bodyG = new THREE.CylinderGeometry(0.2, 0.26, 0.8, 8), headG = new THREE.SphereGeometry(0.17, 8, 6), legG = new THREE.BoxGeometry(0.16, 0.65, 0.2);
  const farBody = new THREE.InstancedMesh(bodyG, M('#f3ead4'), nFar), farHead = new THREE.InstancedMesh(headG, M('#a8714a'), nFar), farLeg = new THREE.InstancedMesh(legG, M('#a8714a'), nFar * 2);
  for (const im of [farBody, farHead, farLeg]) { im.castShadow = false; im.receiveShadow = false; im.userData.ndSkip = true; world.add(im); }
  const m4 = new THREE.Matrix4(), qq = new THREE.Quaternion(), ee = new THREE.Euler(), sc = new THREE.Vector3(1, 1, 1), pp = new THREE.Vector3();
  const place = (im, idx, x, y, z, ry, rx = 0.18, s = 1) => { pp.set(x, y, z); ee.set(rx, ry, 0); qq.setFromEuler(ee); sc.set(s, s, s); m4.compose(pp, qq, sc); im.setMatrixAt(idx, m4); };
  const GOLDEN = ['#8a5a38', '#a8714a', '#c89060', '#b8824e'];
  // ---------- seau + eau ----------
  const bk = grp(0, 0, 0);
  cyl(0.25, 0.19, 0.34, M('#8a5a30'), 0, 0.17, 0, bk, 12); cyl(0.255, 0.255, 0.04, M('#3a2a22'), 0, 0.33, 0, bk, 12); cyl(0.2, 0.2, 0.02, M('#5ab0e8'), 0, 0.31, 0, bk, 12);
  add(new THREE.TorusGeometry(0.2, 0.015, 5, 14, Math.PI), M('#3a2a22'), 0, 0.34, 0, bk, NC);
  const water = add(box(0.045, 1, 0.045), BAS('#8ad0ff', { transparent: true, opacity: 0.75 }), 0, 0, 0, world, NC);
  const drops = [0, 1, 2, 3, 4, 5].map(() => add(new THREE.SphereGeometry(0.045, 6, 5), BAS('#8ad0ff'), 0, -3, 0, world, NC));
  const splash = add(new THREE.CylinderGeometry(0.34, 0.34, 0.015, 14), M('#7a5a30'), 0, 0.03, 0, world, NC);
  // ---------- LABORATOIRE ----------
  const lab = grp(LX, 0, 0);
  const floorT = P.tex(cv(256, 256, (g, w, h) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#d8b88a' : '#c9a574'; g.fillRect(i * 64, j * 64, 64, 64); } }), 12, 8);
  const fl = add(new THREE.PlaneGeometry(36, 20), toon({ map: floorT }), 0, 0.004, 4, lab, NC); fl.rotation.x = -Math.PI / 2;
  add(box(36, 4.6, 0.4), M('#6fb0b8'), 0, 2.3, -4.4, lab); add(box(36, 1.2, 0.2), M('#c98a52'), 0, 0.6, -4.15, lab); add(box(36, 0.1, 0.26), M('#7a4a2c'), 0, 1.25, -4.12, lab);
  add(box(0.4, 4.6, 20), M('#6fb0b8'), -13, 2.3, 4, lab, NC); add(box(0.4, 4.6, 20), M('#6fb0b8'), 13, 2.3, 4, lab, NC);
  // fenêtre lumineuse + étagères et objets sur le mur du fond
  add(box(2.6, 1.8, 0.12), BAS('#fff1c8'), -5.2, 2.7, -4.12, lab, NC); add(box(2.8, 0.14, 0.2), M('#7a4a2c'), -5.2, 1.76, -4.08, lab, NC); add(box(0.1, 1.9, 0.18), M('#7a4a2c'), -5.2, 2.7, -4.08, lab, NC);
  for (const [x, nm] of [[4.6, 'meubles/shelf_B_large_decorated'], [8.6, 'meubles/shelf_A_big'], [-9.4, 'meubles/shelf_B_large']]) MK.put(nm, LX + x, 0, -3.7, { s: 1.0, yaw: 0 });
  MK.put('meubles/lamp_standing', LX + 6.6, 0, -3.3, { s: 1.0 }); MK.put('meubles/lamp_standing', LX - 2.9, 0, -3.3, { s: 1.0 });
  MK.put('meubles/cabinet_small_decorated', LX - 8.4, 0, -3.5, { s: 1.0 }); MK.put('meubles/pictureframe_large_A', LX + 0.2, 3.3, -4.15, { s: 1.0 });
  MK.put('cuisine/crate', LX - 7.2, 0, -1.6, { s: 1.0 }); MK.put('cuisine/jar_A_large', LX + 8.4, 0, 0.2, { s: 1.1 });
  const tbl = grp(BIN.x - LX, 0, BIN.z, lab);
  add(box(4.6, 0.1, 1.7), M('#a8743c'), 0, 0.82, 0, tbl); for (const [x, z] of [[-2.1, -0.7], [2.1, -0.7], [-2.1, 0.7], [2.1, 0.7]]) add(box(0.14, 0.8, 0.14), M('#7a5130'), x, 0.4, z, tbl, NC);
  // bac : fond de sable (hauteur 1.1), bords en bois
  const BW = 1.1, BL = BIN.len, SY = BIN.y - 0.87;
  add(box(BL + 0.2, 0.06, BW + 0.2), M('#8a5a30'), 0, 0.9, 0, tbl, NC);
  for (const sz of [-1, 1]) add(box(BL + 0.2, 0.34, 0.1), M('#8a5a30'), 0, 1.05, sz * (BW / 2 + 0.05), tbl, NC);
  for (const sx of [-1, 1]) add(box(0.1, 0.34, BW + 0.2), M('#8a5a30'), sx * (BL / 2 + 0.05), 1.05, 0, tbl, NC);
  const sandMat = toon({ color: '#e6c27a' }), sandTop = add(box(BL, 0.2, BW), sandMat, 0, 0.98, 0, tbl, NC);
  const puddle = add(box(BL * 0.9, 0.012, BW * 0.9), BAS('#5aa0d8', { transparent: true, opacity: 0.0 }), 0, 1.085, 0, tbl, NC);
  // mini traîneau + mini colosse
  const ms = grp(0, 1.085, 0, tbl);
  for (const sz of [-1, 1]) add(box(0.9, 0.07, 0.14), M('#7a5130'), 0, 0.035, sz * 0.2, ms, NC);
  add(box(0.86, 0.04, 0.52), M('#a8743c'), 0, 0.09, 0, ms, NC); add(box(0.5, 0.36, 0.36), STONE, -0.06, 0.29, 0, ms, NC); add(box(0.24, 0.26, 0.24), STONE, -0.06, 0.6, 0, ms, NC); add(box(0.28, 0.1, 0.26), GOLD, -0.06, 0.74, 0, ms, NC);
  add(box(0.08, 0.1, 0.2), STONE3, 0.12, 0.62, 0, ms, NC);
  const strg = add(box(0.02, 0.02, 1), M('#2a2a30'), 0, 0, 0, world, NC);
  // tas devant le traîneau (bourrelet) + grumeaux qui collent
  const pile = add(new THREE.SphereGeometry(1, 14, 8), sandMat, 0, 1.08, 0, tbl, NC); pile.scale.set(0.01, 0.01, 0.01);
  const clumps = [0, 1, 2, 3, 4, 5].map((i) => add(new THREE.IcosahedronGeometry(0.07, 0), M('#8a6a3a'), 0, -3, 0, tbl, NC));
  const can = grp(0, 0, 0, tbl); cyl(0.14, 0.14, 0.22, M('#4a9ad8'), 0, 0.11, 0, can, 12); const sp = add(box(0.05, 0.05, 0.4), M('#4a9ad8'), 0.0, 0.2, 0.24, can, NC); sp.rotation.x = -0.5; add(new THREE.TorusGeometry(0.1, 0.014, 5, 12, Math.PI), M('#2a2a30'), 0, 0.24, 0, can, NC);
  const spray = [0, 1, 2, 3, 4].map(() => add(new THREE.SphereGeometry(0.03, 6, 5), BAS('#8ad0ff'), 0, -3, 0, tbl, NC));
  // ---------- bulle de pensée (grains / châteaux) ----------
  const bub = grp(0, 0, 0, lab); bub.visible = false;
  add(new THREE.CircleGeometry(1.35, 36), new THREE.MeshBasicMaterial({ color: '#fff8ec', transparent: true, opacity: 0.98, depthWrite: false }), 0, 0, -0.02, bub, NC);
  add(new THREE.RingGeometry(1.31, 1.42, 44), BAS('#271925'), 0, 0, -0.01, bub, NC);
  for (const [x, y, s] of [[-1.15, -1.5, 0.2], [-0.85, -1.85, 0.11]]) { add(new THREE.CircleGeometry(s, 16), BAS('#fff8ec'), x, y, 0, bub, NC); add(new THREE.RingGeometry(s * 0.9, s * 1.12, 16), BAS('#271925'), x, y, 0.001, bub, NC); }
  // (a) grains et ponts
  const gr = grp(0, 0, 0.05, bub);
  const GP = [], GCOL = ['#e6b85a', '#d9a444', '#f0c870', '#c8923a'];
  for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) { const x = (i - 2) * 0.46 + (j % 2) * 0.23 - 0.1, y = (j - 1.5) * 0.4 - 0.05; GP.push([x, y]); add(new THREE.SphereGeometry(0.2, 12, 8), BAS(GCOL[(i + j) % 4]), x, y, 0, gr, NC); }
  const bridges = [];
  for (let a = 0; a < GP.length; a++) for (let b = a + 1; b < GP.length; b++) { const dx = GP[b][0] - GP[a][0], dy = GP[b][1] - GP[a][1], d = Math.hypot(dx, dy); if (d < 0.5) { const m = add(new THREE.CylinderGeometry(0.05, 0.05, d, 6), BAS('#4aa0f0'), (GP[a][0] + GP[b][0]) / 2, (GP[a][1] + GP[b][1]) / 2, 0.12, gr, NC); m.rotation.z = Math.atan2(dx, -dy) + Math.PI; m.userData.base = bridges.length; bridges.push(m); } }
  // (b) deux châteaux de sable : sec (gauche, s'écroule) et mouillé (droite, tient)
  const ca = grp(0, 0, 0.05, bub);
  const castle = (x, col) => { const g = grp(x, -1.0, 0, ca); const parts = [];
    [[0, 0.12, 0.42, 0.42, 0.26], [0, 0.46, 0.34, 0.34, 0.28], [0, 0.78, 0.26, 0.26, 0.3]].forEach(([px, py, rb, rt, h]) => parts.push(cyl(rt * 0.9, rb, h * 1.2, BAS(col), px, py, 0, g, 12)));
    [-0.3, 0.3].forEach((px) => parts.push(cyl(0.12, 0.17, 0.45, BAS(col), px, 0.3, 0, g, 10))); parts.push(add(new THREE.ConeGeometry(0.15, 0.3, 10), BAS(col), 0, 1.1, 0, g, NC));
    parts.forEach((p) => { p.userData.o = p.position.clone(); }); return { g, parts }; };
  const cDry = castle(-0.62, '#ecc880'), cWet = castle(0.62, '#b88a4a');
  add(box(2.4, 0.1, 0.1), M('#e6c488'), 0, -1.08, 0, ca, NC); add(box(0.9, 0.03, 0.4), BAS('#5ab0e8'), 0, -1.0, 0.2, ca, NC);
  return {
    DECK: 0, clouds: [],
    state(S, f) {
      const z = S.sl ?? ZF(f), D = S.desert !== false;
      sl.visible = D; sl.position.set(0, 0, z);
      // piste mouillée : de loin derrière jusqu'à 0,9 m devant le traîneau (pas de piste si S.nowet)
      wet.forEach((m, i) => { m.visible = D; m.scale.set(1, 1, 1); m.position.z = z - 29 + 0.5 + (S.wetAhead ?? 1.5); sheen[i].visible = D; sheen[i].position.z = m.position.z; });
      ROPES.forEach((_, k) => { const s = ropeStart(k), a = [s[0], 0.62, z + 0.0], last = menPos(k, NMEN - 1 + NFAR, z), tens = S.tens ? S.tens[k] : 1;
        const b = [last[0], 1.0 + 0.2 * (1 - tens), last[1]]; ropes[k].visible = D; seg(ropes[k], a, b); });
      // silhouettes instanciées
      let n = 0;
      for (let k = 0; k < ROPES.length; k++) for (let i = 0; i < NFAR; i++) {
        const p = menPos(k, NMEN + i, z), side = ROPES[k][1], ph = (z * 0.9 + i * 0.7 + k) % 1, bob = 0.04 * Math.sin(ph * 6.283 * 2), ry = Math.atan2(ropeDir(k)[0], ropeDir(k)[1]);
        place(farBody, n, p[0], 1.0 + bob, p[1], ry, 0.2); place(farHead, n, p[0] + Math.sin(ry) * 0.12, 1.55 + bob, p[1] + Math.cos(ry) * 0.12, ry, 0);
        const col = GOLDEN[(n * 7) % 4]; farHead.setColorAt && farHead.setColorAt(n, new THREE.Color(col));
        for (const sg of [-1, 1]) place(farLeg, n * 2 + (sg > 0 ? 1 : 0), p[0] + Math.cos(ry) * 0.1 * sg, 0.33, p[1] - Math.sin(ry) * 0.1 * sg + Math.sin(ph * 6.283 + (sg > 0 ? 3.14 : 0)) * 0.18, ry, 0);
        n++;
      }
      farBody.instanceMatrix.needsUpdate = farHead.instanceMatrix.needsUpdate = farLeg.instanceMatrix.needsUpdate = true; if (farHead.instanceColor) farHead.instanceColor.needsUpdate = true;
      farBody.visible = farHead.visible = farLeg.visible = D && !S.noFar;
      // seau : tenu par l'homme, penché en rythme ; l'eau tombe devant les patins
      const hz = z - 0.85, pour = S.pour ?? 0, tilt = pour * 1.15;
      bk.visible = D && S.bucket !== false; bk.position.set(S.bx ?? 0.0, DECK_Y + (S.by ?? 0.78) + 0.05 * pour, hz + 0.8); bk.rotation.set(tilt, 0, 0);
      const lip = [bk.position.x, bk.position.y + 0.3 * Math.cos(tilt) - 0.05, bk.position.z + 0.34 * Math.sin(tilt) + 0.2];
      const wv = D && pour > 0.25, fz = z + 1.0 + 0.6 * pour, h = Math.max(0.05, lip[1]);
      water.visible = wv; if (wv) { water.scale.set(1, h, 1); water.position.set(lip[0], h / 2, lip[2] + 0.18 + 0.15 * pour); water.rotation.x = -0.1; }
      splash.visible = wv; splash.position.set(lip[0], 0.035, lip[2] + 0.22 + 0.15 * pour); splash.scale.set(1 + 0.2 * Math.sin(f * 0.9), 1, 1 + 0.2 * Math.sin(f * 0.9));
      drops.forEach((d, i) => { d.visible = wv; if (!wv) return; const t = (f * 0.09 + i * 0.17) % 1; d.position.set(lip[0] + Math.cos(i * 2.1) * 0.25 * t, 0.05 + Math.sin(t * 3.14) * 0.3, lip[2] + 0.2 + Math.sin(i * 2.1) * 0.25 * t); });
      // ---------- laboratoire ----------
      const L = S.lab; lab.visible = !!L;
      if (L) {
        const x = L.sx;
        ms.position.set(x, 1.085, 0); ms.rotation.set(0, Math.PI, L.stuck ? 0.05 * Math.sin(f * 1.3) : 0);
        sandMat.color.set(L.col);
        puddle.material.opacity = (L.puddle || 0) * 0.7;
        { const a = [LX + x - 0.45, 1.2, BIN.z], b = [LX - BIN.len / 2 - 0.1, 1.42 - 0.05 * (1 - (L.taut ?? 1)), -2.2]; seg(strg, a, b); }
        const ph = L.pile || 0; pile.visible = ph > 0.01; pile.position.set(x - 0.5 - 0.2 * ph, 1.06, 0); pile.scale.set(0.12 + 0.4 * ph, 0.02 + 0.3 * ph, 0.42);
        clumps.forEach((c, i) => { c.visible = !!L.clump; if (L.clump) c.position.set(x - 0.5 - (i % 3) * 0.1, 1.15 + (i % 2) * 0.16 + 0.05 * Math.sin(f * 0.4 + i), (i < 3 ? -1 : 1) * 0.2); });
        can.visible = !!L.can; if (L.can) { can.position.set(L.can[0], L.can[1], L.can[2]); can.rotation.set(0, 0, -0.6 * (L.can[3] || 0)); }
        spray.forEach((d, i) => { d.visible = !!L.spray; if (!L.spray) return; const t = (f * 0.1 + i * 0.2) % 1; d.position.set((L.can ? L.can[0] : 0) - 0.15 - 0.1 * t, 1.62 - 0.45 * t * t - 0.05 * i, 0.3 + 0.2 * t); });
      }
      // ---------- bulle ----------
      const B = S.bub; bub.visible = !!B && !!L;
      if (bub.visible) { bub.position.set(B.x - LX, B.y, B.z ?? -3.4); bub.scale.setScalar(B.s * (B.pop ?? 1));
        gr.visible = B.kind === 'grains'; ca.visible = B.kind === 'castles';
        if (gr.visible) bridges.forEach((m, i) => { const k = Math.max(0, Math.min(1, (B.t - i * 0.012) * 3)); m.visible = k > 0.02; m.scale.set(k, 1, k); });
        if (ca.visible) { const c = B.crumble || 0; cDry.parts.forEach((p, i) => { const o = p.userData.o, k = Math.max(0, Math.min(1, c * 1.4 - i * 0.12)); p.position.set(o.x + (i % 2 ? 1 : -1) * (0.25 + 0.2 * i) * k, o.y * (1 - 0.7 * k) - 0.0, o.z + 0.15 * k); p.scale.set(1 + 0.4 * k, 1 - 0.55 * k, 1 + 0.4 * k); p.rotation.z = (i % 2 ? -1 : 1) * 0.9 * k; });
          cWet.g.rotation.z = (B.shake || 0) * 0.03 * Math.sin(f * 1.4); }
      }
    },
    onLight() {},
  };
}
