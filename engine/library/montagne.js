// Library set : MONTAGNE ET VILLAGE DE TERRE (Inde du nord, ocres et rose-brun) : une falaise immense (x = -70..70, face en z = -7.5, 9 m de haut, 110 m de profondeur)
// avec une fente centrale de 2,6 m remplie d'un « bouchon » de roche que le héros creuse, un village de maisons en terre devant (à gauche et à droite),
// puits, lits de corde, jarres, meules de paille, arbres en touches, éboulis. Une carte vue d'en haut (x = 300) montre le chemin qui contourne la montagne.
//
//   const V = buildMontagne(ctx, MK, { at: [0, 0, 0], seed: 3 });
//   V.state(S, f)   S.dig 0..1 (niche pâle puis sombre qui s'agrandit, tas de gravats), S.open 0..1 (le bouchon s'effondre : passage de 110 m ouvert),
//                   S.tool { x, y, swing 0..1 } (burin planté dans la roche + marteau qui frappe), S.route 0..1 (chemin de la carte), S.direct 0..1 (ligne droite)
//   V.GAP : { w, h, z0, len }   V.MAP : { at, V, H } (village et hôpital sur la carte)
// Caméra vers -z : devant, la place de terre (z = 6..-6) ; la falaise commence en z = -7.5.
export const GAP = { w: 3.4, h: 9, z0: -7.5, len: 110 };
export const NICHE = { y: 1.3 };
export const MAP = { at: [300, 0, 0], V: [-10, 8], H: [-10, -24] };
export function buildMontagne(ctx, MK, o = {}) {
  const { THREE, P, world, add, box, tbox, toon } = ctx;
  const r = P.rng(o.seed ?? 3), at = o.at || [0, 0, 0], NC = { cast: false };
  const M = (c) => toon({ color: c });
  const pick = (a) => a[Math.floor(r() * a.length)];
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const g = new THREE.Group(); g.position.set(at[0], at[1] || 0, at[2]); world.add(g);

  // ---------- textures ----------
  const solT = cv(256, 256, (x, w, h) => { x.fillStyle = '#e2c088'; x.fillRect(0, 0, w, h);
    for (let k = 0; k < 900; k++) { x.fillStyle = pick(['rgba(190,130,70,0.25)', 'rgba(250,220,160,0.35)', 'rgba(150,100,60,0.2)', 'rgba(255,235,190,0.3)']); x.beginPath(); x.ellipse(r() * w, r() * h, 2 + r() * 7, 1 + r() * 3, r() * 3, 0, 7); x.fill(); } });
  const rockT = cv(256, 256, (x, w, h) => { x.fillStyle = '#c98a64'; x.fillRect(0, 0, w, h);
    const bands = ['#d49a70', '#bf7c58', '#e0ac80', '#b06e4e', '#cf9068', '#e6b890'];
    let y = 0; while (y < h) { const bh = 14 + r() * 30; x.fillStyle = pick(bands); x.fillRect(0, y, w, bh); x.fillStyle = 'rgba(70,35,40,0.35)'; x.fillRect(0, y, w, 3); y += bh; }
    for (let k = 0; k < 26; k++) { const cx = r() * w, cy = r() * h; x.strokeStyle = 'rgba(70,35,40,0.55)'; x.lineWidth = 2 + r() * 2; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + (r() - 0.5) * 24, cy + 14 + r() * 40); x.stroke(); }
    for (let k = 0; k < 160; k++) { x.fillStyle = pick(['rgba(255,225,180,0.28)', 'rgba(90,50,50,0.2)']); x.fillRect(r() * w, r() * h, 3 + r() * 9, 2 + r() * 5); } });
  const wallT = (col) => cv(128, 128, (x, w, h) => { x.fillStyle = col; x.fillRect(0, 0, w, h); for (let k = 0; k < 260; k++) { x.fillStyle = r() > 0.5 ? 'rgba(255,240,210,0.16)' : 'rgba(90,50,30,0.14)'; x.fillRect(r() * w, r() * h, 3 + r() * 10, 3 + r() * 8); } });
  const rockM = toon({ map: P.tex(rockT, 1, 1) });

  // ---------- sol ----------
  const gr = add(new THREE.PlaneGeometry(420, 420), toon({ map: P.tex(solT, 80, 80) }), 0, 0, 0, g, NC); gr.rotation.x = -Math.PI / 2;
  const road = add(new THREE.PlaneGeometry(120, 3.4), M('#efd7a2'), 0, 0.012, 1.4, g, NC); road.rotation.x = -Math.PI / 2;
  const sq = add(new THREE.CircleGeometry(5.2, 28), M('#ecd29c'), 0, 0.013, -3.6, g, NC); sq.rotation.x = -Math.PI / 2;

  // ---------- la montagne : deux blocs de chaque côté de la fente, étagés, avec des rochers collés à la face ----------
  const G = GAP, hw = G.w / 2, L = 68;
  const block = (x0, x1, y0, y1, z0, z1) => add(tbox(x1 - x0, y1 - y0, z1 - z0, 3.2), rockM, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, g);
  block(-L, -hw, 0, G.h, G.z0 - G.len, G.z0); block(hw, L, 0, G.h, G.z0 - G.len, G.z0);
  block(-L, -9, G.h, G.h + 7, G.z0 - 80, G.z0 - 14); block(9, L, G.h, G.h + 8, G.z0 - 80, G.z0 - 18);     // étages en retrait (hors de la fente)
  block(-L, -22, G.h + 7, G.h + 17, G.z0 - 90, G.z0 - 40); block(22, L, G.h + 8, G.h + 20, G.z0 - 90, G.z0 - 44);
  for (const s of [-1, 1]) for (let i = 0; i < 16; i++) {   // rochers arrondis collés au pied et à la face (relief)
    const x = s * (hw + 7 + r() * 50), rr = 1.2 + r() * 2.6, b = add(new THREE.DodecahedronGeometry(rr, 0), rockM, x, rr * (0.3 + r() * 1.2), G.z0 + 0.2 - r() * 0.6, g);
    b.scale.set(1.2 + r() * 0.6, 0.9 + r() * 0.8, 0.55); b.rotation.set(r() * 0.4, r() * 6, r() * 0.4); }
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const x = s * (hw + 3 + r() * 50), rr = 2 + r() * 3.5, b = add(new THREE.DodecahedronGeometry(rr, 0), rockM, x, G.h + rr * 0.5, G.z0 - 3 - r() * 30, g); b.scale.set(1.5, 0.8, 1.2); b.rotation.set(r(), r() * 6, r()); }
  // fond : le bout du passage (lumière) + collines lointaines
  const far = add(new THREE.PlaneGeometry(60, 40), new THREE.MeshBasicMaterial({ color: '#fff0c0' }), 0, 8, G.z0 - G.len - 0.3, g, NC);
  for (const [x, z, s] of [[-60, -170, 40], [10, -190, 55], [80, -175, 38]]) { const h = add(new THREE.SphereGeometry(s, 14, 8), M('#c79a78'), x, -s * 0.55, z, g, NC); h.scale.set(1.5, 1, 1); }

  // ---------- le bouchon de la fente, la niche et le burin ----------
  const plug = new THREE.Group(); g.add(plug);
  add(tbox(G.w - 0.04, G.h, G.len, 3.2), rockM, 0, G.h / 2, G.z0 - G.len / 2, plug);
  const decal = (sx, sy, col, z) => { const m = add(new THREE.CircleGeometry(0.5, 28), new THREE.MeshBasicMaterial({ color: col }), 0, NICHE.y, G.z0 + z, plug, NC); m.userData.ndSkip = false; m.scale.set(sx, sy, 1); return m; };
  const rim = decal(1, 1, '#f2d8aa', 0.012), dark = decal(1, 1, '#4a2c3a', 0.02), deep = decal(1, 1, '#1e1226', 0.028);
  const tool = new THREE.Group(); g.add(tool); tool.visible = false;
  { const ch = add(new THREE.CylinderGeometry(0.028, 0.04, 0.5, 8), M('#7a8794'), 0, 0, -0.25, tool); ch.rotation.x = Math.PI / 2; const hd = add(new THREE.CylinderGeometry(0.055, 0.045, 0.05, 8), M('#aab4c0'), 0, 0, 0.02, tool); hd.rotation.x = Math.PI / 2; }   // burin : bout arrière en z = 0, pointe plantée vers -z
  const ham = new THREE.Group(); tool.add(ham); ham.position.set(0, 0, 0.7);
  { const hs = new THREE.Group(); hs.rotation.x = -Math.PI / 2; ham.add(hs); add(new THREE.CylinderGeometry(0.035, 0.035, 0.7, 8), M('#7a4a2a'), 0, 0.35, 0, hs); add(box(0.34, 0.17, 0.17), M('#5e6a76'), 0, 0.74, 0, hs); }
  // gravats : petits éclats pâles au pied de la niche
  const rub = []; for (let i = 0; i < 30; i++) { const s = 0.06 + r() * 0.16, m = add(new THREE.DodecahedronGeometry(s, 0), M(pick(['#f0d6a6', '#d9b688', '#c89a74', '#e8c898'])), (r() - 0.5) * 3.4, s * 0.5, G.z0 + 0.3 + r() * 1.7, g, NC); m.scale.y = 0.7; m.visible = false; rub.push(m); }

  // ---------- village : maisons de terre ----------
  const house = (x, z, yaw, h = {}) => {
    const w = h.w ?? 4.4, d = h.d ?? 3.6, ht = h.h ?? 2.9, col = h.col || pick(['#d9a066', '#e6b27a', '#cf8a58', '#f0d4a0']), G2 = new THREE.Group(); G2.position.set(x, 0, z); G2.rotation.y = (yaw * Math.PI) / 180; g.add(G2);
    add(tbox(w, ht, d, 2.2), toon({ map: P.tex(wallT(col), 1, 1) }), 0, ht / 2, 0, G2);
    add(box(w + 0.35, 0.22, d + 0.35), M(pick(['#f2e6d0', '#e8c890'])), 0, ht + 0.1, 0, G2);                           // toit plat, rebord clair
    add(box(w * 0.55, 0.9, d * 0.5), M(col), -w * 0.18, ht + 0.65, -d * 0.1, G2);                                      // petit étage
    add(box(0.95, 1.9, 0.12), M(pick(['#2fa6a0', '#d2503a', '#3a6ab0', '#e8a82a'])), 0.5, 0.95, d / 2 + 0.03, G2);       // porte colorée
    add(box(0.7, 0.6, 0.1), M('#3a2a30'), -1.3, 1.75, d / 2 + 0.03, G2); add(box(0.9, 0.12, 0.2), M('#f4ead2'), -1.3, 1.4, d / 2 + 0.1, G2);   // fenêtre + appui
    add(box(w * 0.7, 0.16, 0.6), M(pick(['#c8452e', '#e8a82a', '#2fa6a0'])), 0, 2.45, d / 2 + 0.35, G2).rotation.x = 0.25;   // auvent de tissu
    if (h.paille) { const hs = add(new THREE.ConeGeometry(0.9, 1.4, 8), M('#d8b050'), w / 2 + 1.0, 0.7, 0.4, G2); hs.scale.set(1, 1, 1); }
    return G2; };
  const H = [[-12.5, 0.5, 8], [-19.5, -1.5, 14], [-27.5, 1.5, 4], [-34, -3, 18], [-13, -4.6, -6], [-24, -6.2, 0], [12.5, -0.5, -10], [20, 1.8, -6], [28, -1.2, -16], [35, -4, -12], [14, -5.4, 8], [25, -6.4, -2]];
  H.forEach(([x, z, yaw], i) => house(x, z, yaw, { paille: i % 3 === 0, w: 3.8 + (i % 4) * 0.5 }));
  // puits, lits de corde, jarres, meules, arbres en touches, rochers, clôtures, brouette
  if (MK) {
    MK.put('campagne/building_well_blue', -7.5, 0, 2.4, { s: 1.15, tint: '#ffd8a0' });
    for (const [n, x, z, yaw] of [['wheelbarrow', 9.5, 3.2, 30], ['sack', 8.0, 1.2, 0], ['sack', 8.6, 0.8, 40], ['crate_A_big', 16, 2.6, 15], ['barrel', 17.2, 2.2, 0], ['fence_wood_straight', -16, 3.6, 0], ['fence_wood_straight', -22, 3.4, 4], ['fence_wood_straight', 18, 4.2, 0]]) MK.put('campagne/' + n, x, 0, z, { yaw, s: 1.1 });
    for (const [n, x, z] of [['rock_single_A', -9.5, -6.4], ['rock_single_C', 9.8, -6.4], ['rock_single_B', -14, -7], ['rock_single_D', 15, -7]]) MK.put('campagne/' + n, x, 0, z, { yaw: r() * 360, s: 1.0 + r() * 0.5, tint: '#e8b890' });
  }
  const bed = (x, z, yaw) => { const b = new THREE.Group(); b.position.set(x, 0, z); b.rotation.y = (yaw * Math.PI) / 180; g.add(b); add(box(1.9, 0.1, 1.0), M('#c8452e'), 0, 0.5, 0, b); for (const [dx, dz] of [[-0.85, -0.42], [0.85, -0.42], [-0.85, 0.42], [0.85, 0.42]]) add(box(0.1, 0.5, 0.1), M('#7a4a2a'), dx, 0.25, dz, b); };
  bed(-10, 4.4, 8); bed(11.5, 4.8, -10); bed(-30, 5, 4);
  const pot = (x, z, s = 1, c = '#c8643a') => { add(new THREE.SphereGeometry(0.3 * s, 10, 8), M(c), x, 0.3 * s, z, g).scale.set(1, 1.05, 1); add(new THREE.CylinderGeometry(0.14 * s, 0.2 * s, 0.14 * s, 8), M(c), x, 0.62 * s, z, g); };
  for (const [x, z, s, c] of [[-8.6, 5.4, 1, '#c8643a'], [-9.2, 5.8, 0.8, '#d98a4a'], [-2.4, -5.6, 1.2, '#2fa6a0'], [3.4, -5.4, 1.1, '#c8643a'], [10.5, 6, 1, '#e8a82a'], [-17, 5, 1, '#c8643a'], [22, 5, 1.1, '#d98a4a'], [5.4, 3.4, 0.9, '#c8643a']]) pot(x, z, s, c);
  const hay = (x, z, s = 1) => { add(new THREE.ConeGeometry(1.0 * s, 1.9 * s, 9), M('#dcb458'), x, 0.95 * s, z, g); add(new THREE.SphereGeometry(0.4 * s, 8, 6), M('#e8c870'), x, 1.9 * s, z, g); };
  hay(-5.8, -1.4, 1); hay(6, -2.6, 1.15); hay(24, 4.4, 1.1); hay(-30, 3.6, 1);
  const tree = (x, z, s, col) => { add(new THREE.CylinderGeometry(0.2 * s, 0.34 * s, 3.4 * s, 7), M('#6b4a32'), x, 1.7 * s, z, g); for (let i = 0; i < 5; i++) { const a = r() * 6.28, m = add(new THREE.IcosahedronGeometry((1.2 + r() * 0.6) * s, 1), M(pick([col, '#7ea84a', '#9ab85a'])), x + Math.cos(a) * 0.9 * s, (3.9 + r()) * s, z + Math.sin(a) * 0.9 * s, g); m.scale.y = 0.8; } };
  tree(-24, -3.4, 1.2, '#6f9a3e'); tree(23, -3.8, 1.3, '#6f9a3e'); tree(-38, 1, 1.5, '#6f9a3e'); tree(34, 0.5, 1.3, '#6f9a3e');
  for (let i = 0; i < 26; i++) { const x = (r() - 0.5) * 70, z = -2 + r() * 10; if (Math.abs(x) < 3.5 && z < 4) continue; add(new THREE.DodecahedronGeometry(0.16 + r() * 0.2, 0), M(pick(['#d4aa78', '#c4986a'])), x, 0.08, z, g, NC); }
  for (let i = 0; i < 20; i++) { const x = (r() - 0.5) * 80, z = -6.6 + r() * 1.0; if (Math.abs(x) < 3) continue; const b = add(new THREE.IcosahedronGeometry(0.3 + r() * 0.3, 0), M(pick(['#b08a3a', '#c09a48', '#8a9a40'])), x, 0.25, z, g); b.scale.y = 0.7; }   // buissons secs au pied de la falaise
  // chemin de la montagne (accès) : une piste pâle qui part vers la droite, au-delà du village
  for (let i = 0; i < 14; i++) { const t = i / 13, p = add(box(2.4, 0.02, 3.4), M('#efd7a2'), 18 + t * 52, 0.014, 1.4 - 28 * Math.pow(t, 1.4) , g, NC); p.rotation.y = -0.25 * (0.2 + t); }

  // ---------- la carte (vue d'en haut, x = 300) : village, hôpital, montagne, chemin qui fait le tour ----------
  const mp = new THREE.Group(); mp.position.set(MAP.at[0], 0, 0); world.add(mp);
  const mg = add(new THREE.PlaneGeometry(220, 160), toon({ map: P.tex(solT, 44, 32) }), 0, -0.01, -8, mp, NC); mg.rotation.x = -Math.PI / 2;
  const ridge = add(tbox(66, 4, 12, 3.2), rockM, -10, 2, -8, mp); add(tbox(46, 4, 7, 3.2), rockM, -12, 5.5, -9, mp);
  for (let i = 0; i < 9; i++) { const rr = 3 + r() * 3, m = add(new THREE.DodecahedronGeometry(rr, 0), rockM, -40 + i * 8.5, 4 + r() * 2, -8 + (r() - 0.5) * 6, mp); m.scale.set(1.2, 0.8, 1.1); m.rotation.set(r(), r() * 6, r()); }
  const vh = (x, z, yaw, c) => { const b = new THREE.Group(); b.position.set(x, 0, z); b.rotation.y = yaw; mp.add(b); add(box(4.2, 2.6, 3.4), M(c), 0, 1.3, 0, b); add(box(4.6, 0.3, 3.8), M('#f2e6d0'), 0, 2.7, 0, b); add(box(0.9, 1.5, 0.1), M('#2fa6a0'), 0.5, 0.75, 1.72, b); };
  for (const [x, z, y, c] of [[-14, 11, 0.1, '#d9a066'], [-6, 12, -0.1, '#e6b27a'], [-18, 6, 0.3, '#cf8a58'], [-2, 7, 0, '#f0d4a0'], [-22, 12, 0, '#d9a066']]) vh(x, z, y, c);
  const hos = new THREE.Group(); hos.position.set(MAP.H[0], 0, MAP.H[1]); mp.add(hos);
  add(box(10, 4.4, 6), M('#f6f2ea'), 0, 2.2, 0, hos); add(box(10.6, 0.4, 6.6), M('#e8e2d4'), 0, 4.5, 0, hos);
  add(box(3.4, 0.5, 0.12), M('#d8303a'), 0, 3.4, 3.07, hos); add(box(0.5, 3.4, 0.12), M('#d8303a'), 0, 3.4, 3.07, hos);       // croix rouge sur la façade
  add(box(3.4, 0.12, 0.5), M('#d8303a'), 0, 4.72, 0, hos); add(box(0.5, 0.12, 3.4), M('#d8303a'), 0, 4.72, 0, hos);              // croix rouge sur le toit (vue d'en haut)
  add(box(1.6, 2.4, 0.12), M('#3a6ab0'), 0, 1.2, 3.07, hos);
  for (const [x, z] of [[8, 12], [22, 4], [26, -16], [-40, 4], [-46, -18], [14, -30], [-30, -30], [38, 10]]) tree(x, z, 0.9, '#6f9a3e');
  // chemin qui fait le tour (boucle 112 m) et ligne directe (32 m) : segments qui s'allument
  const LOOP = [[-10, 8], [30, 8], [30, -24], [-10, -24]], pathSegs = [];
  { let acc = 0; for (let i = 0; i < LOOP.length - 1; i++) { const [x0, z0] = LOOP[i], [x1, z1] = LOOP[i + 1], len = Math.hypot(x1 - x0, z1 - z0), n = Math.round(len / 1.6);
      for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, m = add(box(Math.abs(x1 - x0) > 0.1 ? 1.1 : 0.55, 0.05, Math.abs(x1 - x0) > 0.1 ? 0.55 : 1.1), M('#fff6d2'), x0 + (x1 - x0) * t, 0.04, z0 + (z1 - z0) * t, mp, NC); m.visible = false; pathSegs.push({ m, u: (acc + len * t) / 112 }); } acc += len; } }
  const directSegs = []; for (let k = 0; k < 20; k++) { const m = add(box(0.55, 0.05, 1.1), M('#7fe0ff'), MAP.V[0], 0.05, 8 - (k + 0.5) * 1.6, mp, NC); m.visible = false; directSegs.push({ m, u: (k + 0.5) / 20 }); }
  const mark = add(new THREE.SphereGeometry(0.9, 10, 8), M('#e8483a'), 0, 1, 0, mp, NC); mark.visible = false;

  const state = (S, f) => {
    const u = S.dig ?? 0, k = Math.min(1, u / 0.85), kk = k * k * (3 - 2 * k);
    const w = 0.28 + 2.1 * kk, h = 0.3 + 2.0 * kk, show = u > 0.003 && !(S.open > 0);
    for (const m of [rim, dark, deep]) m.visible = show;
    rim.scale.set(w * 1.1 + 0.06, h * 1.1 + 0.06, 1); dark.scale.set(w, h, 1); deep.scale.set(w * 0.62, h * 0.66, 1);
    for (const m of [rim, dark, deep]) m.position.y = NICHE.y + (m === deep ? -0.04 : 0);
    const nShow = Math.floor(rub.length * Math.min(1, 0.08 + u * 2.4));
    rub.forEach((m, i) => { m.visible = i < nShow; m.scale.setScalar(0.8 + 0.8 * Math.min(1, u * 1.5)); });
    const op = S.open ?? 0, dropk = op * op * (3 - 2 * op);
    plug.position.y = -(G.h + 0.4) * dropk; plug.position.x = 0.04 * Math.sin(f * 2.3) * (op > 0 && op < 1 ? 1 : 0);
    tool.visible = !!S.tool;
    if (S.tool) { const T = S.tool; if (T.side) { tool.rotation.y = (T.side * Math.PI) / 2; tool.position.set(T.x, T.y, T.z); } else { tool.rotation.y = 0; tool.position.set(T.x, T.y, G.z0 + 0.2); }
      ham.visible = T.ham !== false; ham.rotation.x = 1.25 * (T.swing ?? 0); }
    const R = S.route ?? 0, D = S.direct ?? 0; mp.visible = true;
    pathSegs.forEach((s) => { s.m.visible = R > 0 && s.u <= R; });
    directSegs.forEach((s) => { s.m.visible = D > 0 && s.u <= D; });
    mark.visible = R > 0 && R < 1; if (mark.visible) { const t = R * 112; let a = t, p = LOOP[0]; for (let i = 0; i < LOOP.length - 1; i++) { const [x0, z0] = LOOP[i], [x1, z1] = LOOP[i + 1], len = Math.hypot(x1 - x0, z1 - z0); if (a <= len) { p = [x0 + ((x1 - x0) * a) / len, z0 + ((z1 - z0) * a) / len]; break; } a -= len; p = [x1, z1]; } mark.position.set(p[0], 1.1, p[1]); }
  };
  return { group: g, GAP, MAP, clouds: [], state, onLight: () => {}, DECK: 0 };
}
