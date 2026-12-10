// Monde de « Le bateau de Rémi » (Vie quotidienne) : la piscine municipale le jour de la course de bateaux en carton.
// Halle : x -12..12, mur du fond z = -10 (fenêtres, fanions), bassin x -9..9 / z -9..-2.2 (eau y = -0.25), plage carrelée z -2.2..14.
// Table de Rémi (-2.4, 0, -0.2), table de Mathis (3.2, 0, -0.2), table d'essai (-5.0, 0, 1.6), podium + trophée (9.8, 0, -4.0),
// porte du vestiaire (mur gauche x = -12, z = 5), entrée de la piscine (mur droit x = 12, z = 2).
// Animé par S : rb / mb ([x, y, z], yaw, pli) les bateaux, candle ([x,y,z]|null), wax (0..1), beads, pour, soak, buoy, poster1/poster2 (0..1), mathisPut, trophyUp.
import { loadModels } from '../models.js';
export const DECK = 0;
export const WATER_Y = -0.25;
export async function buildWorld(ctx) {
  const { THREE, P, world, add, box, toon } = ctx;
  const NC = { cast: false };
  const MK = await loadModels(ctx);
  const r = P.rng(1210);
  const M = (c, o = {}) => toon({ color: c, ...o });
  const BAS = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const grp = (x, y, z, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const cyl = (rt, rb, h, mat, x, y, z, parent, seg = 14, o = {}) => add(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z, parent, o);
  const FONT = '900 SZpx Montserrat, "DejaVu Sans", sans-serif';

  // ===== sol : plage carrelée terre cuite / crème =====
  const tileT = cv(256, 256, (g, w, h) => { const n = 4, s = w / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? '#e8a06a' : '#f0c090'; g.fillRect(i * s, j * s, s, s); }
    g.strokeStyle = 'rgba(70,40,40,0.4)'; g.lineWidth = 3; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, h); g.moveTo(0, i * s); g.lineTo(w, i * s); g.stroke(); }
    for (let k = 0; k < 200; k++) { g.fillStyle = `rgba(80,50,40,${0.03 + r() * 0.05})`; g.fillRect(r() * w, r() * h, 2 + r() * 4, 2 + r() * 4); } });
  const deckMat = toon({ map: P.tex(tileT, 12, 12) });
  const slab = (x0, x1, z0, z1) => add(box(x1 - x0, 0.3, z1 - z0), deckMat, (x0 + x1) / 2, -0.15, (z0 + z1) / 2, world, NC);
  slab(-12, 12, -2.2, 16);            // plage avant
  slab(-12, -9, -10, -2.2); slab(9, 12, -10, -2.2);   // bords gauche et droit du bassin
  // bassin : parois carrelées bleues, fond clair, eau
  const poolT = cv(256, 256, (g, w, h) => { g.fillStyle = '#3a9ae0'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,0.45)'; g.lineWidth = 3; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, h); g.moveTo(0, i * 32); g.lineTo(w, i * 32); g.stroke(); } });
  const poolMat = toon({ map: P.tex(poolT, 8, 2) });
  add(box(18, 0.2, 7.8), toon({ map: P.tex(poolT, 9, 4) }), 0, -2.6, -6.1, world, NC);
  add(box(18, 2.6, 0.2), poolMat, 0, -1.3, -9.9, world, NC); add(box(0.2, 2.6, 7.8), poolMat, -9, -1.3, -6.1, world, NC); add(box(0.2, 2.6, 7.8), poolMat, 9, -1.3, -6.1, world, NC); add(box(18, 2.6, 0.2), poolMat, 0, -1.3, -2.3, world, NC);
  add(box(18.2, 0.12, 0.3), M('#fff4e0'), 0, 0.03, -2.2, world, NC);   // margelle claire
  const waterT = cv(256, 256, (g, w, h) => { g.fillStyle = '#36c4ea'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 4;
    for (let k = 0; k < 16; k++) { const y = (k + 0.5) * h / 16; g.beginPath(); for (let x = 0; x <= w; x += 8) g.lineTo(x, y + Math.sin(x * 0.06 + k) * 5); g.stroke(); } });
  const waterTex = P.tex(waterT, 6, 3);
  const water = add(new THREE.PlaneGeometry(18, 7.8), toon({ map: waterTex }), 0, WATER_Y, -6.1, world, NC); water.rotation.x = -Math.PI / 2; water.userData.ndSkip = true;
  // lignes d'eau : cordes rouges et blanches avec flotteurs
  for (const z of [-4.2, -6.0, -7.8]) { add(box(18, 0.03, 0.03), M('#ffffff'), 0, WATER_Y + 0.02, z, world, NC);
    for (let i = 0; i < 24; i++) cyl(0.09, 0.09, 0.22, M(i % 2 ? '#e8362a' : '#ffffff'), -8.6 + i * 0.75, WATER_Y + 0.04, z, world, 8, NC).rotation.z = Math.PI / 2; }
  // plots de départ numérotés au fond de la plage droite (bord du bassin côté bords)
  for (let i = 0; i < 3; i++) { const bx = -7 + i * 1.8; add(box(1.0, 0.55, 0.7), M(['#f2c230', '#2f7ae0', '#e8483a'][i]), bx, 0.2, -9.6, world, NC); }
  // échelles chromées
  for (const x of [-8.4, 8.4]) { for (const dx of [-0.25, 0.25]) cyl(0.04, 0.04, 1.6, M('#cfd8e0'), x + dx, 0.45, -2.6, world, 8, NC); for (let k = 0; k < 4; k++) add(box(0.6, 0.04, 0.04), M('#cfd8e0'), x, -0.2 - k * 0.3, -2.6, world, NC); }

  // ===== murs : crème en haut, carrelage bleu en bas, fenêtres lumineuses =====
  const wallT = cv(256, 256, (g, w, h) => { g.fillStyle = '#f6dca0'; g.fillRect(0, 0, w, h); for (let k = 0; k < 120; k++) { g.fillStyle = `rgba(150,100,60,${0.03 + r() * 0.04})`; g.fillRect(r() * w, r() * h, 3 + r() * 8, 2 + r() * 3); } });
  const lowT = cv(256, 256, (g, w, h) => { g.fillStyle = '#2f86d0'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } });
  const WH = 8;
  const wallM = toon({ map: P.tex(wallT, 8, 3) }), lowM = toon({ map: P.tex(lowT, 10, 1.5) });
  const mkWall = (x, z, w, yaw, inW) => { const g = grp(x, 0, z); g.rotation.y = yaw; add(box(w, WH, 0.3), wallM, 0, WH / 2, 0, g, NC); add(box(w, 1.8, 0.1), lowM, 0, 0.9, 0.18, g, NC); add(box(w, 0.1, 0.16), M('#fff4e0'), 0, 1.84, 0.2, g, NC); return g; };
  const back = mkWall(0, -10.2, 24.6, 0);
  const lw = mkWall(-12.15, 2, 28, Math.PI / 2), rw = mkWall(12.15, 2, 28, -Math.PI / 2);
  // fenêtres lumineuses (fond)
  const skyT = cv(128, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9fd8ff'); gr.addColorStop(1, '#fff4c8'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  for (let i = 0; i < 6; i++) { const x = -10 + i * 4; const wg = grp(x, 3.2, -10.0, world);
    add(new THREE.PlaneGeometry(2.6, 3.0), new THREE.MeshBasicMaterial({ map: P.tex(skyT), fog: false }), 0, 0, 0.02, wg, NC);
    const fm = M('#fff4e0'); add(box(2.9, 0.14, 0.2), fm, 0, 1.56, 0.1, wg, NC); add(box(2.9, 0.14, 0.2), fm, 0, -1.56, 0.1, wg, NC); add(box(0.14, 3.2, 0.2), fm, -1.4, 0, 0.1, wg, NC); add(box(0.14, 3.2, 0.2), fm, 1.4, 0, 0.1, wg, NC); add(box(0.08, 3.0, 0.1), fm, 0, 0, 0.1, wg, NC); add(box(2.6, 0.08, 0.1), fm, 0, 0.2, 0.1, wg, NC); }
  // fenêtres sur le mur droit (au-dessus de l'entrée)
  for (const z of [-5, 8]) { const wg = grp(11.95, 3.4, z, world); wg.rotation.y = -Math.PI / 2;
    add(new THREE.PlaneGeometry(2.4, 2.6), new THREE.MeshBasicMaterial({ map: P.tex(skyT), fog: false }), 0, 0, 0.02, wg, NC);
    const fm = M('#fff4e0'); add(box(2.7, 0.14, 0.2), fm, 0, 1.36, 0.1, wg, NC); add(box(2.7, 0.14, 0.2), fm, 0, -1.36, 0.1, wg, NC); add(box(0.14, 2.8, 0.2), fm, -1.3, 0, 0.1, wg, NC); add(box(0.14, 2.8, 0.2), fm, 1.3, 0, 0.1, wg, NC); add(box(0.08, 2.6, 0.1), fm, 0, 0, 0.1, wg, NC); }
  // plafond clair + poutres + panneaux lumineux
  const ceil = add(box(24.6, 0.3, 28), M('#f2ead8'), 0, 7.2, 2, world, NC);
  for (let x = -10; x <= 10; x += 5) add(box(0.4, 0.5, 28), M('#e8483a'), x, 6.9, 2, world, NC);
  for (let x = -7.5; x <= 7.5; x += 5) for (const z of [-3, 4, 11]) add(box(2.2, 0.06, 0.9), BAS('#fffbe8'), x, 7.0, z, world, NC);

  // ===== fanions en guirlande au-dessus du bassin =====
  const FL = ['#e8483a', '#f2c230', '#2f7ae0', '#f07ab0', '#ffffff', '#ff9a30'];
  for (const z of [-3.2, -8.4]) for (let i = 0; i < 28; i++) { const x = -10.5 + i * 0.78, y = 5.7 - 0.9 * Math.sin((i / 27) * Math.PI);
    const t = add(new THREE.ConeGeometry(0.3, 0.55, 3), M(FL[i % 6]), x, y - 0.25, z, world, NC); t.rotation.set(0, 0, Math.PI); t.rotation.order = 'ZYX'; }
  // grande banderole sur le mur du fond
  const banT = cv(1024, 200, (g, w, h) => { g.fillStyle = '#e8483a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff4e0'; g.lineWidth = 10; g.strokeRect(12, 12, w - 24, h - 24);
    g.fillStyle = '#fff4e0'; g.font = FONT.replace('SZ', '104'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('COURSE DE BATEAUX', w / 2, h / 2 + 4); });
  add(new THREE.PlaneGeometry(8, 1.56), new THREE.MeshBasicMaterial({ map: P.tex(banT), fog: false }), 0, 5.6, -10.0, world, NC);

  // ===== bouées au mur, plantes, bancs, serviettes, tabourets =====
  const buoyMesh = (parent) => { const t = add(new THREE.TorusGeometry(0.42, 0.13, 8, 22), M('#f2f2f2'), 0, 0, 0, parent, NC);
    for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2; const s = add(new THREE.TorusGeometry(0.42, 0.135, 8, 6, Math.PI / 4), M('#e8362a'), 0, 0, 0, parent, NC); s.rotation.z = a + 0.2; } return t; };
  for (const [x, z, side] of [[-6, -9.95, 0], [6.5, -9.95, 0]]) { const g = grp(x, 3.4, z, world); buoyMesh(g); }
  { const g = grp(-11.9, 3.2, -4, world); g.rotation.y = Math.PI / 2; buoyMesh(g); }
  { const g = grp(11.9, 3.0, 9.5, world); g.rotation.y = -Math.PI / 2; buoyMesh(g); }
  for (const [x, z] of [[-10.6, -1.2], [10.8, 0.4], [10.6, 8.6], [-10.6, 9.4], [-6.5, -1.1]]) MK.put('meubles/cactus_medium_A', x, 0, z, { s: 1.4 });
  MK.put('meubles/cactus_small_A', 9.2, 0, 1.5, { s: 1.4 }); MK.put('meubles/cactus_small_B', -9.2, 0, 1.2, { s: 1.4 });
  const bench = (x, z, yaw = 0, col = '#2f7ae0') => { const g = grp(x, 0, z); g.rotation.y = yaw; add(box(2.4, 0.08, 0.6), M('#e0b070'), 0, 0.62, 0, g); for (const sx of [-1, 1]) add(box(0.1, 0.62, 0.5), M(col), sx * 1.0, 0.31, 0, g, NC); add(box(2.4, 0.5, 0.06), M(col), 0, 1.0, -0.3, g, NC); return g; };
  bench(-9.0, 8.5, Math.PI / 2); bench(10.0, 6.0, -Math.PI / 2, '#e8483a'); bench(-7.5, -0.6, 0, '#f2c230'); bench(7.6, 7.2, 0.2, '#2f7ae0');
  const towel = (g, x, y, z, col) => add(box(0.7, 0.07, 0.4), M(col), x, y, z, g, NC);
  for (const [x, z, col] of [[-9.0, 7.8, '#e8483a'], [-9.0, 9.0, '#f2c230'], [10.0, 5.4, '#2f9ae0'], [10.0, 6.6, '#f07ab0']]) towel(world, x, 0.69, z, col);
  for (const [x, z] of [[-7.5, 5.5], [8.5, 3.6], [-3.5, 6.5], [5.2, 6.0]]) MK.put('meubles/chair_stool', x, 0, z, { s: 1.0, paint: '#f2c230' });
  MK.put('donjon/barrel_small', 6.2, 0, -1.2, { s: 1.1, paint: '#2f7ae0' }); MK.put('donjon/barrel_small', -9.6, 0, 0.9, { s: 1.1, paint: '#e8483a' }); MK.put('donjon/crates_stacked', 9.6, 0, 9.6, { s: 1.0, paint: '#d8a050' });
  MK.put('donjon/crates_stacked', -9.9, 0, -1.4, { s: 1.0, paint: '#d8a050' });
  // tour du maître-nageur (fond gauche)
  { const g = grp(-5.6, 0, -1.3, world); for (const [sx, sz] of [[-0.5, -0.4], [0.5, -0.4], [-0.5, 0.4], [0.5, 0.4]]) add(box(0.1, 2.0, 0.1), M('#f2f2f2'), sx, 1.0, sz, g, NC); add(box(1.4, 0.1, 1.2), M('#e8483a'), 0, 2.0, 0, g, NC); add(box(1.4, 0.7, 0.08), M('#e8483a'), 0, 2.4, -0.55, g, NC); add(box(0.9, 0.1, 0.6), M('#ffffff'), 0, 1.5, 0.1, g, NC); }
  // tableau des scores / panneau
  { const g = grp(-8.2, 0, -1.4, world); add(box(0.08, 1.7, 0.08), M('#2a2630'), -0.9, 0.85, 0, g, NC); add(box(0.08, 1.7, 0.08), M('#2a2630'), 0.9, 0.85, 0, g, NC); add(box(2.0, 1.0, 0.1), M('#fff4e0'), 0, 1.6, 0, g, NC);
    const t = cv(512, 256, (c, w, h) => { c.fillStyle = '#fff4e0'; c.fillRect(0, 0, w, h); c.fillStyle = '#2f7ae0'; c.font = FONT.replace('SZ', '84'); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('PISCINE', w / 2, 92); c.fillStyle = '#e8483a'; c.font = FONT.replace('SZ', '64'); c.fillText('SAMEDI 15 H', w / 2, 188); });
    add(new THREE.PlaneGeometry(1.9, 0.95), new THREE.MeshBasicMaterial({ map: P.tex(t), fog: false }), 0, 1.6, 0.07, g, NC); }

  // ===== tables =====
  const table = (x, z, w, d, col = '#f4e6c8', parent = world) => { const g = grp(x, 0, z, parent); add(box(w, 0.08, d), M(col), 0, 0.82, 0, g); for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(box(0.09, 0.8, 0.09), M('#7a5a3a'), sx * (w / 2 - 0.12), 0.4, sz * (d / 2 - 0.12), g, NC); return g; };
  table(-2.4, -0.2, 2.8, 1.2, '#fff0cc'); table(3.2, -0.2, 2.8, 1.2, '#fff0cc'); table(-5.0, 1.6, 2.2, 1.0, '#fff0cc');
  // tapis / fond de table : nappes colorées
  add(box(2.9, 0.04, 1.3), M('#2fb0a8'), -2.4, 0.87, -0.2, world, NC); add(box(2.9, 0.04, 1.3), M('#f2c230'), 3.2, 0.87, -0.2, world, NC);
  // petits objets sur les tables : pinceaux, pots de peinture, ciseaux, rouleau de ruban, bocaux
  for (const [x, z, c] of [[-3.5, 0.15, '#f2c230'], [-3.3, 0.3, '#e8483a'], [4.3, 0.2, '#e8483a'], [4.5, 0.05, '#ffffff']]) cyl(0.12, 0.1, 0.18, M(c), x, 0.99, z, world, 10, NC);
  for (const [x, z] of [[-1.3, 0.28], [2.1, 0.3]]) { add(box(0.3, 0.03, 0.2), M('#ffffff'), x, 0.9, z, world, NC); }
  // trophée : coupe dorée sur un podium
  const troph = grp(9.8, 0, -4.0, world);
  add(box(1.5, 0.6, 1.3), M('#e8483a'), 0, 0.3, 0, troph); add(box(1.1, 0.5, 1.0), M('#fff4e0'), 0, 0.85, 0, troph, NC);
  const gold = M('#ffcc2a');
  const cup = grp(0, 1.1, 0, troph); cyl(0.3, 0.15, 0.1, gold, 0, 0.05, 0, cup, 14, NC); cyl(0.07, 0.07, 0.4, gold, 0, 0.3, 0, cup, 10, NC); cyl(0.42, 0.18, 0.6, gold, 0, 0.8, 0, cup, 16, NC);
  for (const s of [-1, 1]) { const h = add(new THREE.TorusGeometry(0.2, 0.05, 6, 12, Math.PI), gold, s * 0.42, 0.85, 0, cup, NC); h.rotation.z = s > 0 ? -Math.PI / 2 : Math.PI / 2; }
  const star = add(new THREE.OctahedronGeometry(0.18), gold, 0, 1.32, 0, cup, NC);
  // petit trophée d'exposition aussi sur la table de Rémi (plan « trophée » de la phrase 2)
  const troph2 = cup.clone(); troph2.position.set(0, 0, 0); world.add(troph2); troph2.position.set(0.7, 0.88, 0.1); troph2.scale.setScalar(0.5); troph2.visible = false;

  // ===== bateaux en carton =====
  const mkBoat = (cols) => {
    const g = new THREE.Group(); world.add(g);
    const sideShape = (rear) => { const s = new THREE.Shape(); if (rear) { s.moveTo(-0.95, 0); s.lineTo(0, 0); s.lineTo(0, 0.55); s.lineTo(-0.95, 0.55); } else { s.moveTo(0, 0); s.lineTo(0.7, 0); s.lineTo(1.15, 0.32); s.lineTo(1.2, 0.55); s.lineTo(0, 0.55); } s.closePath(); return s; };
    const half = (rear) => { const h = new THREE.Group(); g.add(h);
      const geo = new THREE.ExtrudeGeometry(sideShape(rear), { depth: 0.95, bevelEnabled: false }); geo.translate(0, 0, -0.475);
      const m = new THREE.Mesh(geo, toon({ color: cols.hull })); m.castShadow = true; m.receiveShadow = true; h.add(m);
      add(box(rear ? 0.92 : 1.0, 0.02, 0.78), M(cols.inner), rear ? -0.47 : 0.5, 0.56, 0, h, NC);                      // intérieur (ouverture)
      for (const sz of [-0.482, 0.482]) { add(box(rear ? 0.94 : 1.0, 0.1, 0.02), M(cols.stripe), rear ? -0.47 : 0.5, 0.38, sz, h, NC); }   // bande de couleur
      return h; };
    const rear = half(true), front = half(false);
    return { g, rear, front };
  };
  const RB = mkBoat({ hull: '#c99a5e', inner: '#8a6234', stripe: '#1fb0a8' });
  const MB = mkBoat({ hull: '#d8321f', inner: '#8a1c12', stripe: '#fff4e0' });
  // reflets de la peinture brillante : bande blanche sur le bateau rouge
  for (const sz of [-0.484, 0.484]) { add(box(1.3, 0.05, 0.02), BAS('#ffd0c0'), -0.1, 0.5, sz, MB.g, NC); }
  // le drapeau de Rémi (petit fanion turquoise sur un mât) + nom
  add(box(0.04, 0.9, 0.04), M('#7a5a3a'), -0.7, 1.0, 0, RB.rear, NC); add(box(0.34, 0.22, 0.02), M('#f2c230'), -0.55, 1.3, 0, RB.rear, NC);
  // traits de cire sur la coque (apparaissent un à un) : lignes claires et brillantes, deux côtés
  const waxStreaks = [];
  for (let i = 0; i < 10; i++) for (const sz of [-1, 1]) { const m = add(box(0.55, 0.045, 0.012), BAS('#fff2c0'), -0.8 + (i % 5) * 0.4 + (i > 4 ? 0.2 : 0), 0.14 + Math.floor(i / 5) * 0.2 + (i % 5) * 0.015, sz * 0.489, i < 5 ? RB.rear : RB.front, NC); m.rotation.z = 0.12; m.visible = false; waxStreaks.push({ m, i, sz }); }
  // le bout de bougie qui frotte la coque
  const candle = grp(0, 0, 0); { cyl(0.05, 0.05, 0.28, M('#fff4d0'), 0, 0, 0, candle, 10, NC); cyl(0.008, 0.008, 0.06, M('#3a2a22'), 0, 0.17, 0, candle, 5, NC); } candle.visible = false;
  // bouée jetée à Mathis
  const buoy = grp(0, 0, 0); buoyMesh(buoy); buoy.rotation.x = Math.PI / 2 - 0.2; buoy.scale.setScalar(1.0); buoy.visible = false;

  // ===== démonstration : carton ciré (perles) contre carton peint (qui boit) =====
  const DEMO = [-5.0, 0.9, 1.6];
  const waxed = grp(DEMO[0] - 0.8, DEMO[1] + 0.02, DEMO[2]); const wx = add(box(1.0, 0.04, 0.8), M('#e0b878'), 0, 0, 0, waxed, NC); waxed.rotation.z = 0.0;
  add(box(0.96, 0.012, 0.76), BAS('#fff2c8', { transparent: true, opacity: 0.45 }), 0, 0.026, 0, waxed, NC);
  const painted = grp(DEMO[0] + 0.75, DEMO[1] + 0.02, DEMO[2]); const pm = M('#d8321f'); add(box(1.0, 0.04, 0.8), pm, 0, 0, 0, painted, NC);
  const puddle = add(new THREE.CylinderGeometry(0.5, 0.5, 0.02, 20), new THREE.MeshBasicMaterial({ color: '#2a78b8', transparent: true, opacity: 0.55 }), DEMO[0] + 0.75, DEMO[1] + 0.045, DEMO[2], world, NC); puddle.visible = false;
  const beads = []; for (let i = 0; i < 7; i++) beads.push(add(new THREE.SphereGeometry(0.055, 8, 6), BAS('#aee6ff'), 0, 0.06, 0, waxed, NC));
  const stream = cyl(0.022, 0.022, 1, BAS('#aee6ff'), DEMO[0], DEMO[1] + 1.3, DEMO[2], world, 6, NC); stream.visible = false;
  const stream2 = cyl(0.022, 0.022, 1, BAS('#aee6ff'), DEMO[0], DEMO[1] + 1.3, DEMO[2], world, 6, NC); stream2.visible = false;
  const sags = [];
  // ===== affiches =====
  const posterT = (lines, bg, fg) => cv(512, 700, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = fg; g.lineWidth = 14; g.strokeRect(16, 16, w - 32, h - 32); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    lines.forEach(([t, sz, y]) => { g.font = FONT.replace('SZ', sz); g.fillText(t, w / 2, y); }); });
  const mkPoster = (tex, x, y, z, yaw, w = 1.3, h = 1.78) => { const g = grp(x, y, z); g.rotation.y = yaw; add(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: P.tex(tex), fog: false, side: THREE.DoubleSide }), 0, 0, 0.0, g, NC); add(box(w + 0.1, h + 0.1, 0.02), M('#fff4e0'), 0, 0, -0.02, g, NC); return g; };
  const P1 = mkPoster(posterT([['ICI,', 96, 120], ['ON FAIT', 96, 230], ['FONDRE', 100, 350], ['LES', 96, 470], ['BATEAUX !', 92, 580]], '#fff4e0', '#e8362a'), -11.72, 2.2, 5.0, Math.PI / 2);
  const P2 = mkPoster(posterT([['ATELIER', 100, 150], ['CIRE', 150, 300], ['avec', 70, 410], ['MATHIS', 100, 520]], '#f2c230', '#2a2630'), 11.72, 2.3, 2.0, -Math.PI / 2, 1.5, 2.0);
  // porte du vestiaire (gauche) et entrée de la piscine (droite)
  { const g = grp(-11.95, 0, 5.0, world); g.rotation.y = Math.PI / 2; add(box(2.4, 3.6, 0.12), M('#2f86d0'), 0, 1.8, 0.05, g, NC); add(box(2.6, 0.15, 0.2), M('#fff4e0'), 0, 3.65, 0.1, g, NC); cyl(0.08, 0.08, 0.1, M('#f2c230'), 0.9, 1.6, 0.14, g, 10, NC).rotation.x = Math.PI / 2;
    const t = cv(512, 128, (c, w, h) => { c.fillStyle = '#fff4e0'; c.fillRect(0, 0, w, h); c.fillStyle = '#2f86d0'; c.font = FONT.replace('SZ', '80'); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('VESTIAIRE', w / 2, h / 2 + 4); });
    add(new THREE.PlaneGeometry(2.0, 0.5), new THREE.MeshBasicMaterial({ map: P.tex(t), fog: false }), 0, 3.3, 0.14, g, NC); }
  { const g = grp(11.95, 0, 2.0, world); g.rotation.y = -Math.PI / 2; add(box(3.6, 3.8, 0.12), M('#e8483a'), 0, 1.9, 0.05, g, NC); add(box(3.8, 0.15, 0.2), M('#fff4e0'), 0, 3.85, 0.1, g, NC); add(box(3.0, 3.4, 0.05), new THREE.MeshBasicMaterial({ color: '#bfe6ff' }), 0, 1.75, 0.1, g, NC); }

  // ===== état =====
  const state = (S = {}, f = 0) => {
    waterTex.offset.set((f * 0.0016) % 1, (f * 0.0008) % 1);
    // bateaux
    const place = (B, p, k) => { const [x, y, z, yaw, fold] = p || [0, -50, 0, 0, 0]; B.g.visible = !!p; B.g.position.set(x, y, z); B.g.rotation.set(0, yaw || 0, 0); B.rear.rotation.z = -(fold || 0); B.front.rotation.z = fold || 0; B.g.userData.k = k; };
    place(RB, S.rb); place(MB, S.mb);
    if (S.mbRoll) MB.g.rotation.z = S.mbRoll;
    // cire
    const wax = S.wax ?? 0; waxStreaks.forEach(({ m, i }) => { m.visible = wax > (i + 0.5) / 11; });
    candle.visible = !!S.candle; if (S.candle) { candle.position.set(...S.candle); candle.rotation.set(0, 0, S.candleRot ?? 1.2); }
    // trophée de la table
    troph2.visible = !!S.trophyTable;
    // démonstration
    const pour = S.pour ?? 0; stream.visible = pour > 0.02; stream2.visible = (S.pour2 ?? 0) > 0.02;
    if (stream.visible) { stream.scale.set(1, 1.15, 1); stream.position.set(DEMO[0] - 0.8, DEMO[1] + 0.75, DEMO[2]); }
    if (stream2.visible) { stream2.scale.set(1, 1.15, 1); stream2.position.set(DEMO[0] + 0.75, DEMO[1] + 0.75, DEMO[2]); }
    waxed.rotation.z = -0.22 * Math.min(1, S.beadsOn ?? 0);
    beads.forEach((b, i) => { const on = (S.beadsOn ?? 0) > 0.05; b.visible = on; if (on) { const u = ((f * 0.022 + i / beads.length) % 1); const lz = ((i * 37) % 7) / 7 - 0.45; b.position.set(0.45 - u * 0.95, 0.06 + 0.0 * u, lz * 0.8); b.scale.setScalar(0.7 + 0.5 * ((i * 13) % 5) / 5); } });
    const so = S.soak ?? 0; pm.color.set(so < 0.01 ? '#d8321f' : `#${[0xd8 - Math.round(so * 0x60), 0x32 - Math.round(so * 0x14), 0x1f + Math.round(so * 0x08)].map((v) => Math.max(0, v).toString(16).padStart(2, '0')).join('')}`);
    painted.rotation.set(so * 0.38, 0, 0); painted.position.y = DEMO[1] + 0.02 - so * 0.06; painted.scale.set(1, 1 + so * 2.4, 1 - so * 0.06);
    puddle.visible = so > 0.02; puddle.scale.set(0.4 + so * 0.9, 1, 0.4 + so * 0.75);
    // affiches (apparaissent d'un coup)
    P1.visible = (S.poster1 ?? 0) > 0.01; P1.scale.setScalar(0.4 + 0.6 * Math.min(1, S.poster1 ?? 0) + Math.max(0, Math.sin(Math.min(1, S.poster1 ?? 0) * Math.PI)) * 0.1);
    P2.visible = (S.poster2 ?? 0) > 0.01; P2.scale.setScalar(0.4 + 0.6 * Math.min(1, S.poster2 ?? 0) + Math.max(0, Math.sin(Math.min(1, S.poster2 ?? 0) * Math.PI)) * 0.1);
    // bouée
    buoy.visible = !!S.buoy; if (S.buoy) { buoy.position.set(...S.buoy); }
    cup.rotation.y = f * 0.03; cup.position.y = 1.1 + (S.trophyUp ? 0.12 + 0.04 * Math.sin(f * 0.2) : 0);
  };
  return { DECK: 0, clouds: [], state, onLight: () => {} };
}
