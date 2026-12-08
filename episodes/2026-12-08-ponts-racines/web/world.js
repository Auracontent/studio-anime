// Monde de « Les ponts de racines » (Histoire vraie, Meghalaya) : une gorge de mousson, la rivière dans le creux (x entre -3 et 3, elle coule le long de z),
// deux figuiers (x = ±4,6), le pont de racines du héros (z = 0), le pont de bambou du voisin (z = +2,6), deux gros plans à x = 3000 et 3200.
// Animé par S : reach 0..1 (la racine guidée traverse), slide 0..1 (la racine glisse dans le tronc), palm 0..1 (le tronc creux disparaît, 1 = là),
//   stage 0|1|2 (racines fines / moyennes / épaisses), bamb = { build, rot, wash }, grow, fuse, swallow (gros plans), mac1 / mac2 (bool).
import { loadModels } from '../models.js';
import { propKit } from '../library/props.js';
export const BANK = 3.0, TREE_X = 4.6, BAMBZ = 2.6, MAC1 = [3000, 0, 0], MAC2 = [3200, 0, 0];
export const DECK = 0.4;   // dessus des racines du pont, là où marchent les personnages
export async function buildWorld(ctx) {
  const { THREE, P, world, add, box, toon } = ctx;
  const NC = { cast: false };
  const MK = await loadModels(ctx);
  const K = propKit(ctx, { seed: 1209 });
  const r = P.rng(1209);
  const M = (c) => toon({ color: c });
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const grp = (x, y, z, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const cyl = (rt, rb, h, mat, x, y, z, parent, seg = 10, o = {}) => add(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z, parent, o);
  const ball = (rad, mat, x, y, z, parent, sx = 1, sy = 1, sz = 1) => { const m = add(new THREE.SphereGeometry(rad, 12, 9), mat, x, y, z, parent); m.scale.set(sx, sy, sz); return m; };
  const tube = (pts, rad, mat, parent, seg = 44, rs = 7) => { const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], p[2]))); const g = new THREE.TubeGeometry(c, seg, rad, rs, false); const m = add(g, mat, 0, 0, 0, parent); m.userData.n = g.index.count; m.userData.seg = seg; m.userData.rs = rs; return m; };

  // ================================================================= rives : terre ocre-rouge, strates, rivière entre les deux
  const earth = cv(512, 512, (g, w, h) => { g.fillStyle = '#c0824e'; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 420; k++) { g.fillStyle = `rgba(${120 + r() * 70 | 0},${70 + r() * 50 | 0},${40 + r() * 30 | 0},${0.25 + r() * 0.35})`; g.beginPath(); g.ellipse(r() * w, r() * h, 6 + r() * 30, 3 + r() * 9, r() * 3, 0, 6.283); g.fill(); }
    for (let k = 0; k < 60; k++) { g.fillStyle = 'rgba(88,150,70,0.45)'; g.beginPath(); g.ellipse(r() * w, r() * h, 5 + r() * 12, 3 + r() * 5, r() * 3, 0, 6.283); g.fill(); } });
  const strata = cv(512, 256, (g, w, h) => { g.fillStyle = '#9a5e3a'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 14) { g.fillStyle = `rgba(${70 + r() * 80 | 0},${40 + r() * 40 | 0},${20 + r() * 30 | 0},0.5)`; g.fillRect(0, y + r() * 6, w, 5 + r() * 6); }
    for (let k = 0; k < 90; k++) { g.fillStyle = 'rgba(70,110,50,0.5)'; g.fillRect(r() * w, r() * h, 3 + r() * 6, 14 + r() * 40); } });
  for (const sx of [-1, 1]) {
    add(box(34, 8, 130), toon({ map: P.tex(strata, 14, 1) }), sx * (BANK + 17), -4.02, -25, world);
    const top = add(new THREE.PlaneGeometry(34, 130), toon({ map: P.tex(earth, 8, 30) }), sx * (BANK + 17), 0, -25, world, NC); top.rotation.x = -Math.PI / 2; top.userData.ndSkip = true;
  }
  // rochers dans la rivière et au pied des falaises
  for (const [x, z, n, s] of [[-2.4, -3.5, 'rock_single_C', 2.0], [2.3, -6, 'rock_single_B', 2.4], [-2.2, 5.5, 'rock_single_D', 1.8], [2.1, 8, 'rock_single_A', 2.0], [-1.6, -10, 'rock_single_E', 2.6], [1.8, -14, 'rock_single_C', 2.6]])
    MK.put('campagne/' + n, x, -2.9, z, { s, yaw: x * 17, tint: '#9a8470' });

  // ================================================================= figuiers (un par rive) : tronc, contreforts, canopée, racines pendantes
  const BARK = M('#8a6a4c'), BARK2 = M('#a07e58'), LEAFS = ['#2f7a4a', '#3c8c52', '#276a48', '#4a9a58'].map(M);
  const ficus = (sx) => { const x = sx * TREE_X, g = grp(x, 0, -0.3);
    cyl(0.55, 0.78, 3.2, BARK, 0, 1.6, 0, g, 12);
    for (let i = 0; i < 6; i++) { const a = i * 1.05 + sx, rt = cyl(0.04, 0.3, 1.5, i % 2 ? BARK : BARK2, Math.cos(a) * 0.75, 0.62, Math.sin(a) * 0.75, g, 6, NC); rt.rotation.set(Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7); }
    for (let i = 0; i < 7; i++) { const a = i * 0.9, b = ball(1.5 + (i % 3) * 0.35, LEAFS[i % 4], Math.cos(a) * 1.5, 4.0 + (i % 3) * 0.55, Math.sin(a) * 1.4, g); b.rotation.set(i, i * 2, 0); }
    for (let i = 0; i < 5; i++) { const a = i * 1.3 + 0.4, hx = Math.cos(a) * 1.3, hz = Math.sin(a) * 1.2; tube([[hx, 3.6, hz], [hx * 1.05, 2.4, hz * 1.05 + 0.05], [hx * 1.1, 1.2, hz * 1.1], [hx * 1.1, 0.0, hz * 1.1 + 0.05]], 0.035, BARK2, g, 14, 5); }
    return g; };
  ficus(-1); ficus(1);

  // ================================================================= les ponts de racines : 3 niveaux (fin, moyen, épais), mêmes courbes
  const ROOTM = M('#a8825a'), ROOTD = M('#8a6845'), ROOTL = M('#c0a070');
  const path = (z, y, sag, seed, x0 = -4.0, x1 = 4.0, n = 10) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1); return [x0 + (x1 - x0) * t, y - sag * Math.sin(Math.PI * t) + 0.04 * Math.sin(t * 9 + seed) + (t < 0.08 || t > 0.92 ? 0.22 : 0), z + 0.05 * Math.sin(t * 6 + seed * 2)]; });
  const set0 = grp(0, 0, 0), set1 = grp(0, 0, 0), set2 = grp(0, 0, 0);
  const guide = tube(path(0, 0.5, 0.2, 1), 0.04, ROOTL, set0, 44, 6);   // la racine guidée
  const root2 = tube(path(0.05, 0.46, 0.18, 2), 0.03, ROOTL, set0, 44, 6);
  // niveau moyen : deux racines de passage, deux rampes fines
  for (const z of [-0.28, 0.28]) tube(path(z, 0.45, 0.2, z * 5 + 3), 0.1, ROOTM, set1);
  for (const z of [-0.8, 0.8]) tube(path(z, 1.45, 0.25, z * 3, -3.9, 3.9, 8), 0.04, ROOTL, set1, 36, 6);
  // niveau épais : racines de passage (0.17), rampes (0.08), deuxième rampe, nombreux liens
  for (const z of [-0.28, 0.28]) { tube(path(z, 0.22 + 0.2, 0.22, z * 5 + 3), 0.17, ROOTM, set2); tube(path(z + (z > 0 ? 0.1 : -0.1), 0.5, 0.2, z * 2), 0.07, ROOTD, set2, 40, 6); }
  for (const z of [-0.8, 0.8]) { tube(path(z, 1.45, 0.25, z * 3, -3.9, 3.9, 8), 0.085, ROOTM, set2, 40, 7); tube(path(z, 0.95, 0.2, z * 4 + 1, -3.9, 3.9, 8), 0.05, ROOTD, set2, 36, 6); }
  for (let i = 0; i < 9; i++) for (const z of [-0.8, 0.8]) { const x = -3.2 + i * 0.8, yb = 0.5 - 0.2 * Math.sin(Math.PI * (x + 4) / 8); tube([[x, yb, z * 0.35], [x + 0.08, 0.9, z * 0.8], [x - 0.05, 1.42 - 0.2 * Math.sin(Math.PI * (x + 3.9) / 7.8), z]], 0.03, ROOTL, set2, 8, 5); }
  // pavage de pierres plates sur le passage (niveau épais)
  for (let i = 0; i < 12; i++) { const x = -3.0 + i * 0.52; add(box(0.4, 0.05, 0.36), M(i % 2 ? '#9a948a' : '#b0aa9e'), x, 0.4 + 0.0 - 0.2 * Math.sin(Math.PI * (x + 4) / 8) * 0.0 - 0.01 - 0.18 + 0.02, (i % 3 - 1) * 0.16, set2, NC); }
  const sets = [set0, set1, set2];

  // le tronc de palmier creux (le plant) : anneaux, bouche sombre, la racine en sort
  const palm = grp(-2.4, 0.4, 0);
  { const PM = M('#7a5638'), PD = M('#5a3c26');
    const tr = add(new THREE.CylinderGeometry(0.24, 0.26, 3.2, 16, 1, true, 1.92, 4.01), PM, 0, 0, 0, palm); tr.rotation.z = Math.PI / 2 - 0.06; tr.material.side = THREE.DoubleSide;
    for (let i = 0; i < 9; i++) { const rg = add(new THREE.TorusGeometry(0.235, 0.025, 6, 16), PD, -1.5 + i * 0.37, 0.015 * (4 - i) * 0.3, 0, palm, NC); rg.rotation.y = Math.PI / 2; }
    for (const [x, sc] of [[-1.62, 1], [1.62, 1]]) { const lip = add(new THREE.TorusGeometry(0.22, 0.035, 6, 16), PD, x, 0, 0, palm, NC); lip.rotation.y = Math.PI / 2; } }

  // ================================================================= le pont de bambou du voisin (pivot à gauche : scale.x = construction)
  const bamb = grp(-3.4, 0, BAMBZ), BP = M('#cdb35a'), BR = M('#d4b455'), BDARK = '#40301c';
  const bmats = [BP, BR];
  { const L = 6.8;
    for (const z of [-0.32, 0, 0.32]) { const p = cyl(0.065, 0.065, L, BP, L / 2, 0.3, z, bamb, 8); p.rotation.z = Math.PI / 2; }
    for (let i = 0; i < 18; i++) add(box(0.14, 0.05, 0.9), BR, 0.3 + i * 0.37, 0.4, 0, bamb, NC);
    for (let i = 0; i < 7; i++) { const p = cyl(0.04, 0.04, 1.1, BP, 0.3 + i * 1.1, 0.95, -0.5, bamb, 6, NC); }
    for (const [z, y] of [[-0.5, 0.85], [-0.5, 1.4], [0.5, 0.62]]) { const p = cyl(0.04, 0.04, L, BR, L / 2, y, z, bamb, 6, NC); p.rotation.z = Math.PI / 2; }
    for (const x of [2.2, 4.5]) for (const z of [-0.3, 0.3]) cyl(0.07, 0.07, 3.2, BP, x, -1.2, z, bamb, 8, NC); }

  // ================================================================= jungle et village sur les rives (décor rempli, sans dominante verte)
  const WARM = ['#e8b070', '#d89060', '#f0d080', '#c8a070'];
  for (const [x, z, s, yaw] of [[-13, -4, 1.6, 90], [-14, 3.5, 1.5, 100], [-12.5, 9, 1.6, 80], [-16, -10, 1.5, 100], [13, -5, 1.6, 270], [14, 3, 1.5, 260], [13, 9.5, 1.6, 280], [16, -11, 1.5, 270]])
    MK.put('campagne/building_' + (Math.abs(x + z) % 3 < 1 ? 'home_A_blue' : Math.abs(x + z) % 3 < 2 ? 'home_B_blue' : 'tavern_blue'), x, 0, z, { s, yaw, tint: WARM[Math.abs(Math.round(x + z)) % 4] });
  for (const [x, z, n, s] of [[-9, -9, 'tree_single_A', 1.6], [-9.5, 6.5, 'tree_single_B', 1.6], [9, -8, 'tree_single_B', 1.6], [9.5, 7, 'tree_single_A', 1.7], [-22, -2, 'trees_A_large', 1.6], [22, 0, 'trees_B_large', 1.6], [-20, 14, 'trees_B_medium', 1.5], [20, 16, 'trees_A_medium', 1.5], [-19, -16, 'trees_B_large', 1.6], [19, -16, 'trees_A_large', 1.6]])
    MK.put('campagne/' + n, x, 0, z, { s, yaw: x * 7, tint: '#7fa86a' });
  for (const [x, z, n, s] of [[-34, -34, 'hills_A_trees', 3.2], [34, -36, 'hills_B_trees', 3.4], [-40, 10, 'hills_C_trees', 3.2], [40, 14, 'hills_A_trees', 3.2], [0, -78, 'hills_B_trees', 4.0], [-12, -62, 'hills_C_trees', 3.4], [14, -66, 'hills_A_trees', 3.4], [-50, -20, 'mountain_A_grass_trees', 3.0], [52, -24, 'mountain_B_grass_trees', 3.0]])
    MK.put('campagne/' + n, x, 0, z, { s, yaw: x * 5, tint: '#8aa878' });
  for (const [x, z, n] of [[-6.2, 3.6, 'crate_A_big'], [-5.6, 4.4, 'barrel'], [-7.4, 1.8, 'sack'], [5.6, 4.2, 'crate_B_small'], [6.6, 3.2, 'sack'], [7.2, 5.0, 'barrel'], [-5.4, -3.8, 'crate_long_A'], [6.0, -3.6, 'sack'], [-8.6, 5.4, 'crate_A_small'], [8.4, -2.4, 'barrel'], [-4.1, 3.0, 'sack'], [4.2, 2.6, 'crate_A_small']])
    MK.put('campagne/' + n, x, 0, z, { s: 1.1, yaw: x * 13, tint: '#e8d8c0' });
  K.verge(-12, -3.2, -10, 10); K.verge(3.2, 12, -10, 10);
  for (const [x, z] of [[-6.5, 6.5], [-7, -6], [6.8, 6], [7.2, -6], [-10, 0.6], [10, 0.6]]) K.bush(x, z, { s: 0.9, flowers: true });
  // touffes de bambou (hautes tiges jaune pâle) le long des rives
  const bambooClump = (x, z, h) => { const g = grp(x, 0, z); for (let i = 0; i < 7; i++) { const a = i * 0.9; const c = cyl(0.05, 0.06, h + (i % 3) * 0.8, i % 2 ? BP : BR, Math.cos(a) * 0.35, (h + (i % 3) * 0.8) / 2, Math.sin(a) * 0.3, g, 6); c.rotation.z = Math.cos(a) * 0.1; c.rotation.x = Math.sin(a) * 0.1; for (let k = 1; k < 4; k++) add(new THREE.TorusGeometry(0.058, 0.012, 4, 8), M('#b09040'), Math.cos(a) * 0.35, k * (h + 0.8) / 4, Math.sin(a) * 0.3, g, NC).rotation.x = Math.PI / 2; } return g; };
  for (const [x, z, h] of [[-5.5, 7.2, 4.2], [-6.2, -7.2, 5], [5.6, 7.6, 4.5], [6.4, -7.0, 5.2], [-9, 2.4, 4], [9.5, 2.0, 4.4], [-4.4, 5.2, 3.2], [4.4, 5.6, 3.4]]) bambooClump(x, z, h);
  // un panier de bambou tressé et une cabane à toit de chaume sur la rive gauche (côté héros)
  { const h = grp(-8.2, 0, -5.6); add(box(3.0, 1.8, 2.4), M('#b08a58'), 0, 0.9, 0, h); const rf = add(new THREE.CylinderGeometry(0, 2.3, 1.5, 4), M('#c8a45a'), 0, 2.5, 0, h); rf.rotation.y = Math.PI / 4; rf.scale.set(1.1, 1, 0.9); add(box(0.7, 1.3, 0.1), M('#5a3a22'), 0, 0.65, 1.22, h, NC); }
  { const h = grp(8.0, 0, -5.4); add(box(3.0, 1.8, 2.4), M('#c89a60'), 0, 0.9, 0, h); const rf = add(new THREE.CylinderGeometry(0, 2.3, 1.5, 4), M('#b8944a'), 0, 2.5, 0, h); rf.rotation.y = Math.PI / 4; rf.scale.set(1.1, 1, 0.9); add(box(0.7, 1.3, 0.1), M('#5a3a22'), 0, 0.65, 1.22, h, NC); }

  // ================================================================= gros plans (x = 3000 : deux racines qui se soudent ; x = 3200 : l'arbre avale la clôture)
  const barkTex = cv(256, 256, (g, w, h) => { g.fillStyle = '#9a7650'; g.fillRect(0, 0, w, h); for (let k = 0; k < 90; k++) { g.fillStyle = `rgba(${60 + r() * 40 | 0},${40 + r() * 30 | 0},${25 + r() * 20 | 0},${0.3 + r() * 0.3})`; g.fillRect(r() * w, r() * h, 3 + r() * 5, 20 + r() * 80); } for (let k = 0; k < 40; k++) { g.fillStyle = 'rgba(200,170,120,0.3)'; g.fillRect(r() * w, r() * h, 2, 10 + r() * 40); } });
  const BM = toon({ map: P.tex(barkTex, 4, 1) }), BM2 = toon({ map: P.tex(barkTex, 1, 2) });
  const back = (cx) => { const bg = cv(256, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#d8b070'); gr.addColorStop(1, '#6a8a58'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let k = 0; k < 50; k++) { g.fillStyle = 'rgba(255,240,200,0.22)'; g.beginPath(); g.arc(r() * w, r() * h, 3 + r() * 9, 0, 6.283); g.fill(); } });
    const b = add(new THREE.PlaneGeometry(40, 24), new THREE.MeshBasicMaterial({ map: P.tex(bg), fog: false }), cx, 4, -6, world, NC); b.userData.ndSkip = true; };
  const m1 = grp(MAC1[0], 0, 0), m2 = grp(MAC2[0], 0, 0);
  back(MAC1[0]); back(MAC2[0]);
  const rA = grp(0, 0, 0, m1), rB = grp(0, 0, 0, m1);
  const cA = cyl(0.22, 0.22, 7, BM, 0, 0, 0, rA, 16); cA.rotation.z = Math.PI / 2;
  const cB = cyl(0.22, 0.22, 7, BM, 0, 0, 0, rB, 16); cB.rotation.z = Math.PI / 2;
  const weld = ball(0.34, BM2, 0, 0, 0, m1, 1.4, 1, 1.0);
  const leaves = []; for (let i = 0; i < 8; i++) { const l = ball(0.1, M('#58a850'), -2.8 + i * 0.8, 0.3, 0.1, m1, 1.6, 0.6, 0.8); l.rotation.z = 0.5; leaves.push(l); }
  // fond de feuillage (lisible sans dominante verte)
  for (let i = 0; i < 6; i++) ball(0.7, M(['#e8c070', '#d89a5a', '#c8a050'][i % 3]), -3 + i * 1.2, -0.9, -2.2 - (i % 2), m1, 1.2, 0.8, 1);
  // m2 : tronc vertical, poteau de clôture, deux lisses, bourrelets d'écorce
  cyl(0.9, 1.05, 6, BM2, 0.9, 2.4, -0.3, m2, 20);
  const fp = add(box(0.26, 2.4, 0.26), M('#a08058'), -1.2, 1.2, 0, m2);
  const rails = []; for (const y of [0.8, 1.6]) { const rl = add(box(1.0, 0.2, 0.16), M('#b89468'), -0.5, y, 0, m2); rails.push(rl); }
  const lips = []; for (const y of [0.8, 1.6]) { const lp = add(new THREE.TorusGeometry(0.22, 0.12, 8, 18), BM2, 0.12, y, 0.0, m2); lp.rotation.y = Math.PI / 2; lp.scale.setScalar(0.05); lips.push(lp); }

  // ================================================================= état animé
  const setDraw = (mesh, fr) => { const per = mesh.userData.rs * 6, nseg = mesh.userData.seg; mesh.geometry.setDrawRange(0, Math.max(0, Math.floor(Math.min(1, fr) * nseg)) * per); };
  const stateAll = (S = {}, f = 0) => {
    const st = S.stage ?? 0;
    sets.forEach((g, i) => { g.visible = i === st; });
    const reach = S.reach ?? 1; setDraw(guide, reach); setDraw(root2, Math.max(0, reach - 0.06));
    // la racine bouge : légère ondulation quand elle est tendue
    set0.rotation.z = st === 0 && reach < 1 ? 0.012 * Math.sin(f * 0.28) : 0; set0.rotation.y = st === 0 && reach < 1 ? 0.01 * Math.sin(f * 0.21) : 0;
    set2.position.y = 0; set1.position.y = 0;
    const pl = S.palm ?? 0; palm.visible = pl > 0.02; palm.scale.set(1, Math.max(0.01, pl), Math.max(0.01, pl)); palm.children.forEach((c) => { if (c.material && c.material.color && c.geometry.type === 'CylinderGeometry') c.material.color.set('#7a5638').lerp(new THREE.Color('#4a3a2a'), S.palmRot ?? 0); });
    const B = S.bamb; bamb.visible = !!B && (B.build ?? 0) > 0.01 && (B.wash ?? 0) < 1;
    if (B) { const w = B.wash ?? 0, ee = w * w; bamb.scale.set(Math.max(0.01, B.build ?? 1), 1, 1); bamb.position.set(-3.4, -2.4 * ee, BAMBZ + 3.8 * ee); bamb.rotation.set(0.35 * w, 0.4 * w, 0.8 * w);
      const col = new THREE.Color('#cdb35a').lerp(new THREE.Color(BDARK), B.rot ?? 0); for (const m of bmats) m.color.copy(col); }
    m1.visible = !!S.mac1; m2.visible = !!S.mac2;
    if (S.mac1) { const gr = S.grow ?? 1, fu = S.fuse ?? 0;
      rA.rotation.z = 0.22; rB.rotation.z = -0.22; rA.scale.set(1, gr, gr); rB.scale.set(1, gr, gr); rB.position.y = 0.8 * (1 - fu); rA.position.y = -0.0;
      weld.visible = fu > 0.55; const wk = Math.max(0.01, (fu - 0.55) / 0.45); weld.scale.set(1.5 * wk * gr, 1.1 * wk * gr, 0.9 * wk * gr);
      leaves.forEach((l, i) => { const k = Math.min(1, Math.max(0, (gr - 0.7) * 3 - i * 0.12)); l.scale.set(1.6 * k + 0.001, 0.6 * k + 0.001, 0.8 * k + 0.001); l.position.y = 0.34 * gr + (i % 2) * 0.06; }); }
    if (S.mac2) { const sw = S.swallow ?? 0; rails.forEach((rl) => { rl.scale.x = 1 - 0.28 * sw; rl.position.x = -0.5 + 0.36 * sw * 0.9; }); lips.forEach((lp) => { const k = Math.max(0.05, sw * 1.3); lp.scale.setScalar(k); lp.position.x = 0.06 - 0.2 * sw * 0.0 + 0.0; }); }
  };
  return { DECK: 0, clouds: [], state: stateAll, onLight: () => {} };
}
