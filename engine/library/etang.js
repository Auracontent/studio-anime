// Library set : ÉTANG D'AUTOMNE (parc d'un village anglais, XVIIIe) : un grand étang elliptique bordé de pierres, rive de terre ocre, arbres roux qui plient
// sous le vent, roseaux, ponton avec barque, pavillon de jardin, table des savants avec bouteilles, tonneaux, bancs, collines au loin.
// L'eau est celle de fx3d (envAt().sea) : le décor cache l'eau plate et creuse un trou dans le sol à la forme de l'étang.
//
//   const E = buildEtang(ctx, MK, { at: [0, 0, 0], seed: 5 });
//   E.state(S, f)    S.wind (0..1) : force du vent (arbres et roseaux qui plient)
//   E.POND = { c: [x, z], rx, rz, y }   centre, rayons et niveau de l'eau (envAt: sea.y = POND.y)
//   E.SPOTS : bank (rive où se tiennent les personnages, z = -1.8), far (rive d'en face), jetty
// Caméra vers -z : devant, la rive (sol à y = 0, bord de pierre en z = -2.5) ; l'étang s'étend de z = -2.5 à z = -15.5 ; derrière, arbres, pavillon, collines.
export const POND = { c: [0, -9], rx: 12, rz: 6.5, y: -0.3 };
export function buildEtang(ctx, MK, o = {}) {
  const { THREE, P, world, add, box, toon } = ctx;
  const r = P.rng(o.seed ?? 5), at = o.at || [0, 0, 0], M = (c) => toon({ color: c });
  const g = new THREE.Group(); g.position.set(at[0], at[1] || 0, at[2]); world.add(g);
  const pick = (a) => a[Math.floor(r() * a.length)];
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const { c: [pcx, pcz], rx, rz } = POND;
  const NC = { cast: false };

  // ---------- sol : terre ocre + feuilles mortes, avec un trou en forme d'étang ----------
  const solT = cv(256, 256, (x, w, h) => {
    x.fillStyle = '#d4b06a'; x.fillRect(0, 0, w, h);
    for (let k = 0; k < 700; k++) { x.fillStyle = pick(['rgba(190,110,40,0.28)', 'rgba(230,190,110,0.35)', 'rgba(150,80,40,0.22)', 'rgba(210,150,60,0.3)', 'rgba(120,130,60,0.14)']); x.beginPath(); x.ellipse(r() * w, r() * h, 2 + r() * 5, 1 + r() * 3, r() * 3, 0, 7); x.fill(); }
  });
  const sh = new THREE.Shape(); sh.moveTo(-90, 90); sh.lineTo(90, 90); sh.lineTo(90, -90); sh.lineTo(-90, -90); sh.lineTo(-90, 90);
  const hole = new THREE.Path(); hole.absellipse(pcx, -pcz, rx, rz, 0, Math.PI * 2, true, 0); sh.holes.push(hole);
  const ground = add(new THREE.ShapeGeometry(sh, 64), toon({ map: P.tex(solT, 1 / 7, 1 / 7) }), 0, 0, 0, g, NC); ground.rotation.x = -Math.PI / 2;
  // chemin de gravier clair devant l'étang
  const path = add(new THREE.PlaneGeometry(40, 2.2), M('#e9d9ae'), 0, 0.01, 1.6, g, NC); path.rotation.x = -Math.PI / 2;
  // fond de l'étang (si l'eau animée est coupée)
  const bed = add(new THREE.CircleGeometry(1, 40), M('#3a6a78'), pcx, POND.y - 0.9, pcz, g, NC); bed.rotation.x = -Math.PI / 2; bed.scale.set(rx + 1, rz + 1, 1);

  // ---------- bord de pierre ----------
  const stones = ['#b8aa94', '#a39683', '#c8baa2', '#968a78'].map(M);
  const N = 64;
  for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2, x = pcx + Math.cos(a) * (rx + 0.2), z = pcz + Math.sin(a) * (rz + 0.2), tx = -Math.sin(a) * rx, tz = Math.cos(a) * rz, len = Math.hypot(tx, tz) * (Math.PI * 2 / N) * 1.08;
    const b = add(box(len, 0.34 + (i % 3) * 0.03, 0.55), stones[i % 4], x, 0.0, z, g); b.rotation.y = -Math.atan2(tz, tx); }

  // ---------- arbres roux, qui plient ----------
  const K = [], leafCols = ['#d9822b', '#e0a030', '#b8472a', '#c8782a', '#e8b84a'];
  const tree = (x, z, s) => { const t = new THREE.Group(); t.position.set(x, 0, z); g.add(t);
    const h = 2.6 * s; add(new THREE.CylinderGeometry(0.16 * s, 0.3 * s, h, 7), M('#6b4a32'), 0, h / 2, 0, t);
    for (const k of [-1, 1]) { const b = add(new THREE.CylinderGeometry(0.06 * s, 0.11 * s, 1.3 * s, 5), M('#6b4a32'), k * 0.35 * s, h * 0.82, 0, t); b.rotation.z = -k * 0.7; }
    const n = 6; for (let i = 0; i < n; i++) { const a = (i / n) * 6.28 + r(), rr = i === 0 ? 0 : (0.7 + r() * 0.5) * s; const m = add(new THREE.IcosahedronGeometry((1.05 + r() * 0.45) * s, 1), M(pick(leafCols)), Math.cos(a) * rr, h + (0.6 + r() * 0.9) * s, Math.sin(a) * rr, t); m.scale.y = 0.82; m.rotation.set(r() * 3, r() * 3, r() * 3); }
    K.push({ t, ph: r() * 6, amp: 0.035 + r() * 0.02 }); return t; };
  const TR = [[-19, -17, 1.5], [-13, -19, 1.3], [-6, -21, 1.6], [3, -20, 1.4], [10, -18.5, 1.5], [17, -17, 1.3], [22, -14, 1.5], [-23, -12, 1.4], [-17, -6, 1.2], [16, -6.5, 1.4], [22, -5, 1.6], [-22, -3, 1.3], [-9, -25, 1.8], [8, -25, 1.7], [14, 1.5, 1.3], [-14, 2, 1.2], [-4, 9, 1.4], [5, 11, 1.6], [-13, 14, 1.5], [13, 16, 1.5], [-22, 8, 1.7], [22, 10, 1.5], [0, 22, 1.8], [-8, 26, 1.6], [9, 28, 1.8]];
  for (const [x, z, s] of TR) tree(x, z, s);
  // arbres isolés devant, pour cadrer (hors champ des gros plans)
  tree(-8.5, 1.5, 1.5); tree(9.5, 2.5, 1.7);

  // ---------- roseaux dans l'eau, le long du bord ----------
  const reeds = [], reedM = [M('#a88a3e'), M('#c0a050'), M('#8a7a38')];
  for (let i = 0; i < 70; i++) { const a = r() * Math.PI * 2; if (Math.sin(a) > 0.7 && Math.abs(Math.cos(a)) < 0.7) continue;   // pas devant la rive des personnages
    const k = 0.94 + r() * 0.04, x = pcx + Math.cos(a) * rx * k, z = pcz + Math.sin(a) * rz * k, h = 0.9 + r() * 0.7;
    const m = add(new THREE.CylinderGeometry(0.02, 0.035, h, 5), pick(reedM), x, POND.y + h / 2 - 0.1, z, g, NC); m.geometry.translate(0, 0, 0); reeds.push({ m, ph: r() * 6, y0: m.position.y });
    if (r() > 0.5) add(new THREE.CylinderGeometry(0.05, 0.05, 0.22, 6), M('#6a4a2a'), 0, h / 2 + 0.05, 0, m, NC); }

  // ---------- ponton central (x = -1.2..1.2, de la rive z = -2.3 jusqu'à z = -6.1) + barque amarrée ----------
  const jx = 0, jz0 = -2.3, jz1 = -6.1;
  for (let i = 0; i < 11; i++) add(box(2.5, 0.07, 0.34), M(i % 2 ? '#8a5a34' : '#7a4c2a'), jx, 0.12, jz0 - 0.2 - i * 0.355, g);
  for (const sx of [-1.15, 1.15]) for (let i = 0; i < 4; i++) { add(new THREE.CylinderGeometry(0.07, 0.07, 1.3, 6), M('#4a3220'), jx + sx, -0.4, jz0 - 0.4 - i * 1.15, g); if (i % 2 === 0) add(new THREE.CylinderGeometry(0.09, 0.09, 0.5, 6), M('#4a3220'), jx + sx, 0.3, jz0 - 0.4 - i * 1.15, g); }
  const boat = new THREE.Group(); boat.position.set(3.6, POND.y + 0.42, -4.6); boat.rotation.y = 1.6; g.add(boat);
  add(box(2.6, 0.35, 1.0), M('#9a4a2a'), 0, 0, 0, boat); add(box(2.7, 0.07, 1.1), M('#f0e6d0'), 0, 0.2, 0, boat); add(box(0.9, 0.3, 0.7), M('#9a4a2a'), 1.5, 0.08, 0, boat).rotation.z = 0.5; add(box(0.5, 0.05, 0.9), M('#c0a070'), 0.1, 0.12, 0, boat);
  add(box(1.6, 0.05, 0.08), M('#6a4a2a'), -0.2, 0.36, 0.2, boat).rotation.z = 0.2;
  const jetty = [jx, 0.155, jz0];

  // ---------- pavillon de jardin (rive d'en face) ----------
  const px = -8, pz = -16.2;
  for (const [dx, dz] of [[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]]) add(new THREE.CylinderGeometry(0.1, 0.12, 2.6, 8), M('#f4efe4'), px + dx, 1.3, pz + dz, g);
  add(box(3.2, 0.2, 3.2), M('#e8dcc4'), px, 0.1, pz, g); add(new THREE.ConeGeometry(2.7, 1.5, 8), M('#b8483a'), px, 3.4, pz, g); add(new THREE.CylinderGeometry(0.05, 0.05, 0.6, 5), M('#2f3440'), px, 4.4, pz, g);
  add(box(3.0, 0.1, 0.1), M('#f4efe4'), px, 2.6, pz + 1.3, g);

  // ---------- bancs, table des savants, tonneaux, caisses ----------
  const bench = (x, z, ry) => { const b = new THREE.Group(); b.position.set(x, 0, z); b.rotation.y = ry; g.add(b);
    for (let i = 0; i < 3; i++) add(box(1.8, 0.06, 0.13), M('#7a4a2a'), 0, 0.48, -0.16 + i * 0.16, b); for (let i = 0; i < 2; i++) add(box(1.8, 0.12, 0.05), M('#7a4a2a'), 0, 0.72 + i * 0.17, -0.27, b);
    for (const sx of [-0.78, 0.78]) { add(box(0.07, 0.48, 0.5), M('#2f3440'), sx, 0.24, 0, b); add(box(0.07, 0.5, 0.06), M('#2f3440'), sx, 0.75, -0.28, b); } };
  bench(5.5, -17.2, 0); bench(-1.5, -17.8, 0); bench(14.5, -9, -1.57);
  if (MK) {
    MK.put('donjon/table_medium_tablecloth_decorated_B', -6.4, 0, -0.4, { yaw: 12, s: 1.25, tint: '#fff0d8' });
    MK.put('donjon/bottle_A_brown', -6.0, 1.0, -0.5, { s: 1.2 }); MK.put('donjon/bottle_C_green', -6.8, 1.0, -0.2, { s: 1.2 });
    MK.put('meubles/chair_A_wood', -7.9, 0, -0.9, { yaw: 50, s: 1.1 }); MK.put('meubles/chair_A_wood', -4.9, 0, -0.8, { yaw: -40, s: 1.1 });
    MK.put('donjon/barrel_small_stack', 6.6, 0, -1.6, { s: 1.1 }); MK.put('donjon/crates_stacked', 8.2, 0, -2.4, { s: 1.0, yaw: -20 }); MK.put('donjon/barrel_large', 9.6, 0, -1.2, { s: 0.9 });
    MK.put('donjon/box_small', 7.4, 0, -0.4, { s: 1.0, yaw: 15 });
    MK.put('donjon/stool', 5.4, 0, -0.5, { s: 1.0 }); MK.put('donjon/barrel_small', -9.8, 0, -1.5, { s: 1.0 }); MK.put('donjon/box_stacked', -11.4, 0, -0.5, { s: 1.0, yaw: 25 });
  }
  // vrais modèles de campagne (pack « campagne ») : village au loin, arbres d'automne, rochers, plantes d'eau, muret de pierre
  if (MK && MK.has('campagne/tree_single_A')) {
    const AUT = ['#ffb070', '#ffc488', '#ff9a60'], put = (n, x, y, z, op = {}) => MK.put('campagne/' + n, x, y, z, { parent: g, ...op });
    for (const [n, x, z, yaw] of [['building_home_A_blue', -19, -26, 15], ['building_home_B_blue', -12, -28, -10], ['building_church_blue', 1, -30, 0],
      ['building_tavern_blue', 10, -26, -20], ['building_windmill_blue', 21, -29, 30], ['building_well_blue', 17, -20.5, 0], ['building_market_blue', -26, -20, 60]]) put(n, x, 0, z, { yaw, tint: '#fff2e0' });
    for (const [n, x, z, s] of [['tree_single_A', -15, -20.5, 1], ['tree_single_B', 13.5, -21.5, 1.1], ['tree_single_A', -25.5, -9, 1.2], ['tree_single_B', 25, -11, 1], ['tree_single_A', 6, -23, 0.9],
      ['trees_B_medium', -33, -30, 1.3], ['trees_A_medium', 33, -27, 1.3], ['trees_B_large', 0, -40, 1.6]]) {
      const t = put(n, x, 0, z, { s, yaw: x * 37 % 360, tint: AUT[Math.abs(Math.round(x)) % 3] }); K.push({ t, ph: r() * 6, amp: 0.02 + r() * 0.015 }); }
    for (const [n, x, z, s] of [['hills_B_trees', -40, -52, 2.2], ['hills_C_trees', 38, -50, 2.2], ['hills_A_trees', -5, -62, 2.6]]) put(n, x, 0, z, { s, tint: '#ffbf80' });
    for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2 + 0.2; if (Math.sin(a) > 0.55) continue;   // rochers sur la rive (pas devant les personnages)
      put('rock_single_' + 'ABCDE'[i % 5], pcx + Math.cos(a) * (rx + 1.4), 0, pcz + Math.sin(a) * (rz + 1.4), { yaw: i * 47, s: 0.8 + (i % 3) * 0.2 }); }
    for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 + 0.5; if (Math.sin(a) > 0.5) continue;
      put('waterplant_' + 'ABC'[i % 3], pcx + Math.cos(a) * (rx - 0.6), POND.y - 0.25, pcz + Math.sin(a) * (rz - 0.5), { yaw: i * 61, tint: '#ffd090' }); }
    for (let i = 0; i < 7; i++) put('fence_stone_straight', -18 + i * 5.2 + 2.6, 0, -19.6, { yaw: 90 });   // muret derrière la rive d'en face
    put('wheelbarrow', 11.2, 0, -18.3, { yaw: 40 }); put('sack', 10.4, 0, -18.6, {}); put('crate_A_big', -13.5, 0, -18.4, { yaw: 20 }); put('bucket_water', -12.6, 0, -18.0, {});
  }
  // lanterne sur piquet (rive d'en face) et panneau
  for (const x of [-3, 12]) { add(new THREE.CylinderGeometry(0.05, 0.07, 2.4, 6), M('#2f3440'), x, 1.2, -17, g); add(box(0.32, 0.4, 0.32), new THREE.MeshBasicMaterial({ color: '#ffe8a0' }), x, 2.6, -17, g, NC); }
  // collines et maisons lointaines
  for (const [x, z, s, c] of [[-40, 62, 22, '#c89a58'], [10, 70, 28, '#b8844a'], [55, 60, 24, '#d0a060'], [-45, -60, 22, '#c89a58'], [-10, -70, 28, '#b8844a'], [30, -64, 24, '#d0a060'], [60, -55, 20, '#b8844a'], [-70, -40, 18, '#c8944e']]) { const m = add(new THREE.SphereGeometry(s, 16, 10), M(c), x, -s * 0.55, z, g, NC); m.scale.set(1.6, 0.8, 1); }
  for (const [x, z, c] of [[-16, 40, '#e8d4a8'], [-9, 42, '#e0c898'], [18, 38, '#e8d4a8'], [-26, -34, '#e8d4a8'], [-20, -36, '#e0c898'], [26, -36, '#e8d4a8'], [32, -33, '#d8b888']]) { add(box(3.4, 2.4, 3), M(c), x, 1.2, z, g, NC); const rf = add(new THREE.ConeGeometry(2.9, 1.5, 4), M('#b8483a'), x, 3.1, z, g, NC); rf.rotation.y = Math.PI / 4; }
  add(box(2.4, 6, 2.4), M('#e8d4a8'), 4, 3, -40, g, NC); add(new THREE.ConeGeometry(1.9, 3, 4), M('#7a6a6a'), 4, 7.5, -40, g, NC).rotation.y = Math.PI / 4;   // clocher

  const state = (S, f) => {
    const w = S.wind ?? 1;
    for (const k of K) { k.t.rotation.z = w * k.amp * (1.6 + Math.sin(f * 0.13 + k.ph)); k.t.rotation.x = w * k.amp * 0.4 * Math.sin(f * 0.1 + k.ph * 2); }
    for (const q of reeds) { q.m.rotation.z = w * (0.22 + 0.1 * Math.sin(f * 0.17 + q.ph)); q.m.rotation.x = 0.04 * Math.sin(f * 0.11 + q.ph); }
    boat.rotation.z = 0.04 * Math.sin(f * 0.1) * (0.3 + w * 0.7);
  };
  return { group: g, clouds: [], state, POND, SPOTS: { bank: [0, 0, -1.8], far: [0, 0, -17], jetty: [0, 0.155, -4.4] } };
}
