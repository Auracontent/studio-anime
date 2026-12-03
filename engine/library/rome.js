// Library set : ROME ANTIQUE (Pourkoipa original) : rue pavée à arcades, boutiques à auvents, colonnes, grande jarre au coin (le « dolium » de rue),
// palais en fond, + salle du trésor (coffres, piles de pièces) en x + 100, + foulon (cuve et laine tendue) près de la jarre.
//   const R = buildRome(ctx, MK, { seed });  R.state(S, f)  S = { coin: { pos, rotY, s }, tresor: 0..1 }
// Renvoie { DECK, clouds, state, onLight, JAR, TRESOR }.  Rue : façades du fond en z = -9, caméra vers -z.
export function buildRome(ctx, MK, o = {}) {
  const { THREE, P, world, add, box, toon } = ctx;
  const r = P.rng(o.seed ?? 4242), M = (c) => toon({ color: c }), NC = { cast: false };
  const pick = (a) => a[Math.floor(r() * a.length)];
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const put = (n, x, z, op = {}) => MK.put(n, x, op.y || 0, z, op);
  const JAR = [-2.6, 0, -3.2], TRESOR = [100, 0, 0];

  const colonne = (x, z, h = 3.8, parent = world) => { const G = new THREE.Group(); G.position.set(x, 0, z); parent.add(G);
    add(box(1.0, 0.22, 1.0), M('#e8dcc0'), 0, 0.11, 0, G); add(new THREE.CylinderGeometry(0.4, 0.46, h, 14), M('#f6ecd2'), 0, 0.22 + h / 2, 0, G);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; add(box(0.05, h - 0.2, 0.05), M('#d8c8a6'), Math.cos(a) * 0.43, 0.22 + h / 2, Math.sin(a) * 0.43, G, NC); }
    add(box(1.0, 0.25, 1.0), M('#e8dcc0'), 0, h + 0.35, 0, G); add(box(1.15, 0.12, 1.15), M('#d8c8a6'), 0, h + 0.54, 0, G); return G; };
  // ---------- sol : pavés de pierre claire ----------
  const pav = cv(256, 256, (x, w, h) => { x.fillStyle = '#9a8a76'; x.fillRect(0, 0, w, h); for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { x.fillStyle = pick(['#d8c8a8', '#cbb894', '#e2d2b0', '#bfae8a']); x.fillRect(i * 32 + (j % 2) * 16 + 2, j * 32 + 2, 28, 28); } });
  const fl = add(new THREE.PlaneGeometry(120, 80), toon({ map: P.tex(pav, 60, 40) }), 0, 0.002, 4, world, NC); fl.rotation.x = -Math.PI / 2;
  // bande de dalles plus sombres (caniveau central) pour casser le sol
  add(box(60, 0.02, 0.5), M('#a8977e'), 0, 0.012, -1.9, world, NC);

  // ---------- bâtiments à arcades et boutiques ----------
  const COLS = ['#e8a24a', '#d8704a', '#f2d49a', '#c8523f', '#e6c27a', '#b8705a'];
  const wall = (col) => toon({ map: P.tex(cv(128, 128, (x, w, h) => { x.fillStyle = col; x.fillRect(0, 0, w, h); for (let k = 0; k < 160; k++) { x.fillStyle = `rgba(${r() > 0.5 ? '255,245,220' : '90,50,30'},${0.05 + r() * 0.07})`; x.fillRect(r() * w, r() * h, 4 + r() * 12, 3 + r() * 8); } }), 3, 3) });
  const AW = [['#c8312c', '#fff4e0'], ['#2f6f8f', '#fff4e0'], ['#e8b030', '#fff4e0'], ['#3f8a5a', '#fff4e0']];
  const awning = (G, x, w, cols) => { const t = cv(128, 64, (c, ww, hh) => { for (let i = 0; i < 8; i++) { c.fillStyle = cols[i % 2]; c.fillRect(i * 16, 0, 16, hh); } });
    const a = add(box(w, 0.07, 1.3), toon({ map: P.tex(t) }), x, 2.55, 0.65, G); a.rotation.x = 0.3; add(box(w, 0.18, 0.05), M(cols[0]), x, 2.2, 1.25, G, NC); };
  const arch = (G, x, y, w, h, col = '#2a1c26') => { add(box(w, h, 0.1), M(col), x, y + h / 2, 0.02, G, NC); const a = add(new THREE.CylinderGeometry(w / 2, w / 2, 0.1, 14, 1, false, 0, Math.PI), M(col), x, y + h, 0.02, G, NC); a.rotation.x = Math.PI / 2; a.rotation.y = Math.PI; };
  const bat = (x, z, yaw, o2 = {}) => {
    const w = o2.w ?? 5.2, n = o2.n ?? 2, fh = 3.1, H = n * fh, col = o2.col || pick(COLS);
    const G = new THREE.Group(); G.position.set(x, 0, z); G.rotation.y = (yaw * Math.PI) / 180; world.add(G);
    add(box(w, H, 1.2), wall(col), 0, H / 2, -0.6, G, NC);
    add(box(w + 0.3, 0.3, 1.5), M('#f4ead2'), 0, H + 0.1, -0.5, G, NC);                       // corniche
    add(box(w + 0.2, 0.25, 1.3), M('#d8c8a4'), 0, 0.12, -0.55, G, NC);                        // socle
    const rt = toon({ map: P.tex(P.roof(9), w / 2, 1), color: '#c8643a' }), roof = add(box(w + 0.6, 0.3, 3.0), rt, 0, H + 0.75, -1.0, G, NC); roof.rotation.x = -0.35;
    // rez-de-chaussée : boutique à auvent (étal) ou porte voûtée
    if (o2.shop !== false) { arch(G, -0.6, 0.0, 2.0, 1.8); const A = pick(AW); awning(G, -0.6, 2.4, A); add(box(2.0, 0.8, 0.5), M('#8a5a34'), -0.6, 0.4, 0.4, G); add(box(2.1, 0.07, 0.6), M('#c89a60'), -0.6, 0.84, 0.4, G, NC);
      for (let i = 0; i < 5; i++) add(new THREE.SphereGeometry(0.11, 8, 6), M(pick(['#e8483a', '#ffd23a', '#9ac04a', '#e8883a'])), -1.3 + i * 0.35, 0.98, 0.42, G, NC); }
    arch(G, w / 2 - 1.0, 0.0, 1.2, 2.1, '#5a3a24');
    for (let e = 1; e < n; e++) { add(box(w + 0.1, 0.14, 1.28), M('#e8d8b8'), 0, e * fh, -0.56, G, NC);
      const nw = Math.max(2, Math.floor(w / 1.8)); for (let i = 0; i < nw; i++) { const wx = -w / 2 + (i + 0.5) * (w / nw); arch(G, wx, e * fh + 0.5, 0.8, 1.2); add(box(1.0, 0.1, 0.22), M('#e8d8b8'), wx, e * fh + 0.45, 0.1, G, NC);
        if (r() > 0.5) { add(box(0.9, 0.2, 0.22), M('#8a4a2a'), wx, e * fh + 0.62, 0.22, G, NC); for (let k = 0; k < 3; k++) add(new THREE.SphereGeometry(0.09, 6, 5), M(pick(['#e8483a', '#ff8fb8', '#ffd23a'])), wx - 0.3 + k * 0.3, e * fh + 0.76, 0.24, G, NC); } } }
    return G;
  };
  [-10.4, -5.2, 0, 5.2, 10.4].forEach((x, i) => bat(x, -9, 0, { n: 2 + (i % 2), col: COLS[i % COLS.length] }));
  for (const [z, s] of [[-4.2, -1], [0.8, -1], [-4.2, 1], [0.8, 1]]) bat(s * 13.4, z, s * -90, { n: 2, col: pick(COLS) });

  // ---------- palais en fond (grands toits, fronton, escalier) ----------
  { const px = 0, pz = -26, G = new THREE.Group(); G.position.set(px, 0, pz); world.add(G);
    add(box(26, 10, 6), wall('#f0e2c4'), 0, 5, 0, G, NC); add(box(28, 0.8, 7), M('#e8d8b8'), 0, 10.4, 0, G, NC);
    add(new THREE.ConeGeometry(11, 3, 3), M('#d8c8a4'), 0, 12.2, 0.5, G, NC).rotation.y = Math.PI / 2;
    for (let i = -5; i <= 5; i++) add(new THREE.CylinderGeometry(0.55, 0.6, 9, 12), M('#f6ecd2'), i * 2.3, 4.5, 3.6, G, NC);
    for (let k = 0; k < 6; k++) add(box(24 - k * 0.6, 0.3, 1), M('#e6d8b6'), 0, 0.15 + k * 0.3, 5.4 - k * 0.5, G, NC);
    for (const x of [-8, 8]) add(new THREE.SphereGeometry(3, 14, 8), M('#d8c090'), x, 10.6, 0, G, NC); }
  for (let i = 0; i < 9; i++) { const w = 6 + r() * 4, h = 6 + r() * 5, x = -44 + i * 11 + r() * 3; add(box(w, h, 6), M(pick(COLS)), x, h / 2, -34 - r() * 6, world, NC); add(box(w + 0.6, 0.6, 6.6), M('#c8643a'), x, h + 0.3, -34, world, NC); }

  // ---------- la grande jarre (le PLANT) : jarre de rue en terre cuite, large goulot ----------
  const jar = (x, z, s = 1, col = '#c4693a') => {
    const prof = [[0.0, 0], [0.26, 0], [0.42, 0.14], [0.55, 0.45], [0.58, 0.75], [0.46, 1.0], [0.5, 1.08], [0.52, 1.16], [0.44, 1.18], [0.4, 1.06]].map(([a, b]) => new THREE.Vector2(a, b));
    const G = new THREE.Group(); G.position.set(x, 0, z); G.scale.setScalar(s); world.add(G);
    add(new THREE.LatheGeometry(prof, 20), M(col), 0, 0, 0, G);
    add(new THREE.TorusGeometry(0.575, 0.035, 6, 24), M('#7a3a1e'), 0, 0.62, 0, G, NC).rotation.x = Math.PI / 2;
    add(new THREE.TorusGeometry(0.5, 0.03, 6, 24), M('#7a3a1e'), 0, 0.2, 0, G, NC).rotation.x = Math.PI / 2;
    const liq = add(new THREE.CircleGeometry(0.4, 18), M('#d8c060'), 0, 1.04, 0, G, NC); liq.rotation.x = -Math.PI / 2;
    return G;
  };
  jar(JAR[0], JAR[2], 1.35);
  for (const [x, z, s] of [[-8.6, -2.8, 1.1], [6.2, -3.6, 1.2], [9.8, 2.6, 1.0]]) jar(x, z, s, pick(['#c4693a', '#b85a32', '#d27a44']));
  // à côté de la jarre : bassine de foulon, perche de laine, panneau de bois
  add(new THREE.CylinderGeometry(0.55, 0.45, 0.4, 14), M('#8a5a34'), JAR[0] + 1.5, 0.2, JAR[2] + 0.6, world); add(new THREE.CircleGeometry(0.5, 14), M('#e8e0b0'), JAR[0] + 1.5, 0.41, JAR[2] + 0.6, world, NC).rotation.x = -Math.PI / 2;
  for (const dx of [-1.6, 1.6]) add(box(0.1, 2.0, 0.1), M('#6a4428'), JAR[0] - 3.2 + dx * 0.0 + (dx > 0 ? 2.2 : 0), 1.0, JAR[2] - 0.6, world, NC);
  add(box(2.4, 0.08, 0.08), M('#6a4428'), JAR[0] - 2.1, 1.9, JAR[2] - 0.6, world, NC);
  for (let i = 0; i < 4; i++) add(box(0.34, 0.8, 0.06), M(['#f4f1e6', '#e8c8a0', '#c85a4a', '#f4f1e6'][i]), JAR[0] - 3.0 + i * 0.5, 1.45, JAR[2] - 0.55, world, NC);   // laines qui sèchent

  // ---------- rue : colonnes, étals, caisses, tonneaux, lampes à huile, statue ----------
  for (const x of [-7.4, 7.4]) { colonne(x, -5.2); colonne(x, 3.4); }
  put('donjon/barrel_large', 4.0, -6.2, { s: 0.7 }); put('donjon/barrel_small', 4.9, -6.4, { s: 0.9 }); put('donjon/crates_stacked', -6.2, -6.4, { s: 0.7 });
  put('donjon/box_large', 8.6, -6.4, { s: 0.7 }); put('cuisine/crate_onions', 1.4, -6.5, { s: 0.45 }); put('cuisine/crate_carrots', 2.2, -6.5, { s: 0.45 }); put('cuisine/crate_tomatoes', -3.6, -6.5, { s: 0.45 });
  put('donjon/trunk_medium_A', -9.6, -6.0, { s: 0.8 }); put('donjon/stool', 3.2, -5.4, { s: 0.9 }); put('donjon/table_small', 3.2, -4.4, { s: 1.0 });
  put('donjon/barrel_small_stack', 10.4, -5.0, { s: 0.8 }); put('donjon/barrel_large', -10.8, -4.4, { s: 0.7 });
  for (const [x, z] of [[-9.4, 4.8], [5.8, 5.2], [-11.2, 3.6], [11.4, 4.2]]) { put('donjon/barrel_small', x, z, { s: 0.95 }); }
  for (const [x, c] of [[-6.2, '#c8312c'], [-1.6, '#3f6aa8'], [2.8, '#e8b030'], [6.6, '#c8312c']]) put(`donjon/banner_patternA_${c === '#c8312c' ? 'red' : c === '#3f6aa8' ? 'blue' : 'yellow'}`, x, -8.2, { y: 4.4, s: 0.9 });
  for (const x of [-4.6, 4.6]) { add(new THREE.CylinderGeometry(0.08, 0.1, 2.6, 8), M('#4a3a30'), x, 1.3, -4.4, world); add(new THREE.SphereGeometry(0.22, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffd878' }), x, 2.8, -4.4, world, NC); }
  // statue sur socle (marbre blanc)
  add(box(1.0, 1.0, 1.0), M('#e8e0d0'), 8.2, 0.5, 1.6, world); add(new THREE.CylinderGeometry(0.28, 0.4, 1.6, 10), M('#f4eee2'), 8.2, 1.8, 1.6, world); add(new THREE.SphereGeometry(0.3, 12, 8), M('#f4eee2'), 8.2, 2.85, 1.6, world);
  // chantier de route (x -8..-4) : pavés en tas, pavés posés, outils
  add(box(3.2, 0.02, 1.8), M('#7a5a3e'), -6.2, 0.02, 0.4, world, NC);
  for (let i = 0; i < 9; i++) add(box(0.38, 0.14, 0.3), M(pick(['#d8c8a8', '#cbb894', '#bfae8a'])), -7.4 + (i % 5) * 0.46, 0.09, 0.0 + Math.floor(i / 5) * 0.4, world, NC);
  for (let i = 0; i < 6; i++) add(box(0.4, 0.2, 0.32), M(pick(['#d8c8a8', '#cbb894'])), -4.4 + (i % 3) * 0.44, 0.1 + Math.floor(i / 3) * 0.2, 1.4, world, NC);
  // verdure en touches, jamais dominante
  for (const [x, z, s] of [[-12.4, -6, 1.3], [12.6, -6.4, 1.4]]) { add(new THREE.CylinderGeometry(0.12, 0.16, 3, 6), M('#5a4030'), x, 1.5, z, world); add(new THREE.SphereGeometry(1.1 * s, 10, 8), M('#6a9a4a'), x, 3.4, z, world); add(new THREE.SphereGeometry(0.8 * s, 10, 8), M('#7aaa56'), x + 0.7, 3.0, z + 0.3, world); }

  // ---------- trésor (x = 100) ----------
  const T = (x, z) => [TRESOR[0] + x, z];
  const tf = add(box(40, 0.1, 30), toon({ map: P.tex(cv(128, 128, (x, w, h) => { x.fillStyle = '#8a7a68'; x.fillRect(0, 0, w, h); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { x.fillStyle = pick(['#b8a88e', '#a89878', '#c4b498']); x.fillRect(i * 32 + 2, j * 32 + 2, 28, 28); } }), 16, 12) }), TRESOR[0], -0.05, 0, world, NC);
  add(box(24, 7, 0.6), wall('#d8c8a4'), TRESOR[0], 3.5, -8, world, NC); add(box(0.6, 7, 16), wall('#d0bf9a'), TRESOR[0] - 12, 3.5, -1, world, NC); add(box(0.6, 7, 16), wall('#d0bf9a'), TRESOR[0] + 12, 3.5, -1, world, NC);
  add(box(24.4, 0.5, 1.0), M('#b8723a'), TRESOR[0], 7.2, -7.8, world, NC);
  for (const dx of [-8, -4, 0, 4, 8]) { colonne(TRESOR[0] + dx, -7.0, 5); }
  for (const [dx, c] of [[-6, 'red'], [-2, 'yellow'], [2, 'red'], [6, 'blue']]) put(`donjon/banner_patternA_${c}`, TRESOR[0] + dx, -7.6, { y: 3.2, s: 1.0 });
  for (const dx of [-10, 10]) { put('donjon/torch_mounted', TRESOR[0] + dx, -7.6, { y: 2.2 }); }
  put('donjon/barrel_small', TRESOR[0] - 9.5, -5.6, { s: 0.9 }); put('donjon/crates_stacked', TRESOR[0] + 9.6, -5.8, { s: 0.7 }); put('donjon/box_large', TRESOR[0] + 8.2, -6.2, { s: 0.7 });
  add(box(5.0, 0.06, 2.6), M('#8a2a2a'), TRESOR[0], 0.03, -2.4, world, NC);                      // tapis
  const chests = [], gold = [];
  [[-3.2, -3.6], [-1.1, -4.2], [1.1, -4.2], [3.2, -3.6]].forEach(([dx, dz], i) => {
    const [x, z] = T(dx, dz), yaw = -dx * 6;
    const em = put('donjon/chest', x, z, { s: 0.95, yaw }), fu = put('donjon/chest_gold', x, z, { s: 0.95, yaw });
    const cs = []; for (let k = 0; k < 2; k++) cs.push(put(['donjon/coin_stack_large', 'donjon/coin_stack_medium'][k], x + (k ? 0.55 : -0.55), z + 0.5, { s: 0.5 }));
    chests.push(em); gold.push({ fu, cs, i });
  });
  const pile = []; for (let i = 0; i < 8; i++) pile.push(put(['donjon/coin_stack_large', 'donjon/coin_stack_medium', 'donjon/coin_stack_small'][i % 3], TRESOR[0] - 4.2 + i * 1.2, -1.2 + (i % 2) * 0.7, { s: 0.55, yaw: i * 40 }));
  // pièce géante (3D) pour l'accroche et la fin
  const coin = put('donjon/coin', 0, 0, { s: 3, raw: false }); coin.rotation.order = 'YXZ'; coin.visible = false;

  const state = (S = {}) => {
    const k = S.tresor ?? 1;
    chests.forEach((c, i) => { c.visible = k < 0.25 + 0.18 * i; });
    gold.forEach(({ fu, cs, i }) => { fu.visible = k >= 0.25 + 0.18 * i; cs.forEach((c, j) => { c.visible = k >= 0.35 + 0.15 * i + 0.1 * j; }); });
    pile.forEach((p, i) => { p.visible = k > 0.5 + 0.06 * i; });
    if (S.coin) { coin.visible = true; coin.position.set(...S.coin.pos); coin.rotation.set(S.coin.tilt ?? 0, S.coin.rotY ?? 0, 0); coin.scale.setScalar(S.coin.s ?? 5); } else coin.visible = false;
  };
  return { DECK: 0, clouds: [], state, onLight: () => {}, JAR, TRESOR };
}
