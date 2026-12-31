// Library set : INTÉRIEURS MEUBLÉS en une ligne, avec de vrais modèles 3D (engine/models.js, packs KayKit CC0).
// Le but : des pièces REMPLIES comme dans la référence (20 à 40 objets, murs colorés, fenêtre lumineuse, lampe allumée),
// jamais un mur vide derrière un personnage.
//
//   import { loadModels } from '../models.js';
//   import { buildInterieur } from '../library/interieur.js';
//   export async function buildWorld(ctx) {
//     const MK = await loadModels(ctx);
//     const A = buildInterieur(ctx, MK, { style: 'cuisine', at: [0, 0, 0] });
//     const B = buildInterieur(ctx, MK, { style: 'taverne', at: [100, 0, 0], murs: { haut: '#2f6f8f' } });   // une 2e pièce, ailleurs
//     return { DECK: 0, clouds: [], state: (S, f) => { A.state(S, f); B.state(S, f); }, onLight: () => {} };
//   }
//
// Styles : 'salon', 'cuisine', 'taverne' (auberge, saloon, bar), 'cachot' (prison, cellule), 'boutique' (épicerie, magasin),
//          'bureau', 'chambre', 'reserve' (cave, entrepôt, grenier).
// Pièce : centrée sur `at`, x de -w/2 à w/2, mur du fond en z = -d/2, ouverte côté +z (la caméra regarde vers -z, yaw ~ -35..35).
// Options : w (10), d (8), h (3.4), seed, murs { haut, bas, liseré } (couleurs), sol ('parquet' | 'planches' | 'damier' | 'carreaux' | 'pierre'),
//           solCol [c1, c2], fenetre (true), plafond (true), lampe (true : suspension allumée au centre), dehors ('jour' | 'nuit' : ce qu'on voit par la fenêtre),
//           vide : [[x, z, r], ...] zones à garder libres en plus de la scène centrale.
// Renvoie { SPOTS, group, lights, state(S, f), put(nom, x, z, opts) } :
//   SPOTS (coordonnées monde, pieds des personnages) : centre, gauche, droite, fond (devant les meubles du fond), + selon le style
//   (comptoir = derrière le comptoir, table, lit, cellule, bureau...). La scène centrale (|x| < 1.8, z > -d/2 + 2.2) reste libre pour les personnages.
//   state(S, f) : S.lampes (0..1, défaut 1) allume / éteint les lampes, flammes qui vacillent toutes seules.
//   put(nom, x, z, opts) : ajoute un modèle dans la pièce (coordonnées locales, opts comme MK.put, + y).
export function buildInterieur(ctx, MK, o = {}) {
  const { THREE, P, world, add, box, toon } = ctx;
  const style = o.style || 'salon', seed = o.seed ?? 4242, r = P.rng(seed);
  const ST = STYLES[style]; if (!ST) throw new Error(`style d'intérieur inconnu : ${style} (${Object.keys(STYLES).join(', ')})`);
  const W = o.w ?? ST.w ?? 10, D = o.d ?? ST.d ?? 8, H = o.h ?? ST.h ?? 3.4, at = o.at || [0, 0, 0];
  const murs = { ...ST.murs, ...(o.murs || {}) }, solK = o.sol || ST.sol, solCol = o.solCol || ST.solCol;
  const g = new THREE.Group(); g.position.set(at[0], at[1] || 0, at[2]); world.add(g);
  const Z0 = -D / 2, XL = -W / 2, XR = W / 2, NC = { cast: false };
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const M = (c) => toon({ color: c });
  const lights = [], flames = [];

  // ---------- sol ----------
  const solT = cv(256, 256, (x, w, h) => {
    const [a, b] = solCol;
    if (solK === 'damier' || solK === 'carreaux') {
      const n = solK === 'damier' ? 4 : 8, s = w / n;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { x.fillStyle = (i + j) % 2 ? a : b; x.fillRect(i * s, j * s, s, s); }
      x.strokeStyle = 'rgba(40,25,35,0.35)'; x.lineWidth = 3; for (let i = 0; i <= n; i++) { x.beginPath(); x.moveTo(i * s, 0); x.lineTo(i * s, h); x.moveTo(0, i * s); x.lineTo(w, i * s); x.stroke(); }
    } else if (solK === 'pierre') {
      x.fillStyle = b; x.fillRect(0, 0, w, h);
      for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { x.fillStyle = r() > 0.5 ? a : shade(a, -12); x.fillRect(i * 64 + (j % 2) * 32 + 3, j * 64 + 3, 58, 58); }
    } else {   // parquet / planches
      const n = solK === 'parquet' ? 8 : 5, s = w / n;
      for (let i = 0; i < n; i++) { x.fillStyle = i % 2 ? a : shade(a, -10); x.fillRect(i * s, 0, s, h); const cut = r() * h; x.fillStyle = 'rgba(40,25,20,0.45)'; x.fillRect(i * s, cut, s, 3); }
      x.fillStyle = 'rgba(40,25,20,0.5)'; for (let i = 0; i <= n; i++) x.fillRect(i * s - 1.5, 0, 3, h);
    }
    for (let k = 0; k < 260; k++) { x.fillStyle = `rgba(60,40,30,${0.04 + r() * 0.06})`; x.fillRect(r() * w, r() * h, 2 + r() * 4, 2 + r() * 4); }
  });
  const FD = D + 6;   // the floor goes 6 m past the open side: wide shots never see the void
  const fl = add(new THREE.PlaneGeometry(W, FD), toon({ map: P.tex(solT, W / 2.2, FD / 2.2) }), 0, 0.003, Z0 + FD / 2, g, NC); fl.rotation.x = -Math.PI / 2;

  // ---------- murs : papier peint en haut, lambris en bas, liseré, plinthe ----------
  const paperT = cv(256, 256, (x, w, h) => {
    x.fillStyle = murs.haut; x.fillRect(0, 0, w, h);
    const p = ST.motif || 'rayures';
    if (p === 'rayures') { x.fillStyle = shade(murs.haut, 9); for (let i = 0; i < 4; i++) x.fillRect(i * 64, 0, 26, h); }
    else if (p === 'pois') { x.fillStyle = shade(murs.haut, 14); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(i * 64 + (j % 2) * 32 + 16, j * 64 + 16, 7, 0, 7); x.fill(); } }
    else if (p === 'briques') { x.strokeStyle = shade(murs.haut, -22); x.lineWidth = 4; for (let j = 0; j < 8; j++) { x.beginPath(); x.moveTo(0, j * 32); x.lineTo(w, j * 32); x.stroke(); for (let i = 0; i < 4; i++) { const xx = i * 64 + (j % 2) * 32; x.beginPath(); x.moveTo(xx, j * 32); x.lineTo(xx, j * 32 + 32); x.stroke(); } } }
    else if (p === 'pierre') { x.fillStyle = shade(murs.haut, -18); x.fillRect(0, 0, w, h); for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) { x.fillStyle = shade(murs.haut, (r() - 0.5) * 16); x.fillRect(i * 86 + (j % 2) * 43 + 3, j * 52 + 3, 80, 46); } }
    for (let k = 0; k < 300; k++) { x.fillStyle = `rgba(255,255,255,${r() * 0.05})`; x.fillRect(r() * w, r() * h, 3 + r() * 6, 3 + r() * 6); }
  });
  const bas = ST.lambris ?? 1.05;
  const mPaper = toon({ map: P.tex(paperT, W / 2, (H - bas) / 2) }), mPaperS = toon({ map: P.tex(paperT, D / 2, (H - bas) / 2) });
  const mBas = M(murs.bas), mLis = M(murs.liseré), mPl = M(shade(murs.bas, -25));
  const wall = (len, rotY, x, z, mp) => {
    const w0 = new THREE.Group(); w0.position.set(x, 0, z); w0.rotation.y = rotY; g.add(w0);
    add(box(len, H - bas, 0.2), mp, 0, bas + (H - bas) / 2, 0, w0, NC);
    if (bas > 0) { add(box(len, bas, 0.26), mBas, 0, bas / 2, 0, w0, NC); for (let i = -len / 2 + 0.6; i < len / 2 - 0.3; i += 1.2) add(box(0.06, bas - 0.3, 0.3), mPl, i, bas / 2, 0.01, w0, NC); }
    add(box(len, 0.09, 0.32), mLis, 0, bas, 0, w0, NC); add(box(len, 0.14, 0.32), mPl, 0, 0.07, 0, w0, NC);
    add(box(len, 0.16, 0.3), mLis, 0, H - 0.08, 0, w0, NC);
  };
  const EXT = 3;   // side walls and ceiling run 3 m past the open side: wide and angled shots never see the sky or the outside
  wall(W, 0, 0, Z0 - 0.1, mPaper); wall(D + EXT, Math.PI / 2, XL - 0.1, EXT / 2, mPaperS); wall(D + EXT, -Math.PI / 2, XR + 0.1, EXT / 2, mPaperS);
  if (o.plafond ?? ST.plafond ?? true) {
    const ce = add(new THREE.PlaneGeometry(W + 0.4, D + EXT + 0.2), M(shade(murs.liseré, -8)), 0, H, EXT / 2, g, NC); ce.rotation.x = Math.PI / 2;
    for (let x = XL + 1.6; x < XR - 0.5; x += 2.6) add(box(0.22, 0.22, D + EXT), M(shade(murs.bas, -15)), x, H - 0.11, EXT / 2, g, NC);
  }

  // ---------- fenêtre lumineuse (on voit dehors) + tache de soleil au sol ----------
  const dehors = o.dehors || 'jour';
  const window_ = (x, y0 = 1.05, w = 1.7, h = 1.5, side = 'fond', zc = 0) => {
    const wg = new THREE.Group(); g.add(wg);
    if (side === 'fond') wg.position.set(x, 0, Z0 + 0.02); else { wg.position.set(side === 'gauche' ? XL + 0.02 : XR - 0.02, 0, zc); wg.rotation.y = side === 'gauche' ? Math.PI / 2 : -Math.PI / 2; }
    const skyT = cv(256, 256, (c, w_, h_) => {
      const gr = c.createLinearGradient(0, 0, 0, h_); if (dehors === 'aurore') { gr.addColorStop(0, '#1a1650'); gr.addColorStop(1, '#4a2f78'); } else if (dehors === 'nuit') { gr.addColorStop(0, '#1a2460'); gr.addColorStop(1, '#4a5aa8'); } else { gr.addColorStop(0, '#5aa8f0'); gr.addColorStop(1, '#d8f0ff'); }
      c.fillStyle = gr; c.fillRect(0, 0, w_, h_);
      if (dehors === 'aurore') {   // aurore boréale : rideaux verts et rouges, étoiles
        c.fillStyle = '#fff'; for (let k = 0; k < 24; k++) c.fillRect(r() * w_, r() * h_ * 0.5, 2, 2);
        for (let i = 0; i < 16; i++) { const x0 = i * 17 + r() * 8, hh = 90 + r() * 110, gg = c.createLinearGradient(0, 0, 0, hh); gg.addColorStop(0, 'rgba(255,60,90,0.95)'); gg.addColorStop(0.45, 'rgba(255,90,140,0.7)'); gg.addColorStop(1, 'rgba(60,255,140,0.0)'); c.fillStyle = gg; c.fillRect(x0, 10 + r() * 20, 15, hh); }
        for (let i = 0; i < 12; i++) { const x0 = i * 23 + r() * 10, gg = c.createLinearGradient(0, 80, 0, 230); gg.addColorStop(0, 'rgba(70,255,150,0.0)'); gg.addColorStop(0.5, 'rgba(70,255,150,0.85)'); gg.addColorStop(1, 'rgba(70,255,150,0.2)'); c.fillStyle = gg; c.fillRect(x0, 80, 16, 150); }
      } else if (dehors === 'nuit') { c.fillStyle = '#fff6d8'; c.beginPath(); c.arc(190, 60, 22, 0, 7); c.fill(); for (let k = 0; k < 30; k++) { c.fillRect(r() * w_, r() * h_ * 0.6, 2, 2); } }
      else { c.fillStyle = 'rgba(255,255,255,0.95)'; for (const [cx, cy, s] of [[60, 60, 26], [95, 52, 30], [130, 64, 22], [200, 110, 18], [228, 104, 22]]) { c.beginPath(); c.arc(cx, cy, s, 0, 7); c.fill(); } }
      c.fillStyle = dehors === 'aurore' ? '#1c1838' : dehors === 'nuit' ? '#2a2f5a' : '#7aa0c8'; for (let i = 0; i < 6; i++) { const bw = 30 + r() * 30, bh = 40 + r() * 70, bx = i * 46 - 10; c.fillRect(bx, h_ - bh, bw, bh); }
      c.fillStyle = (dehors === 'nuit' || dehors === 'aurore') ? '#ffd86a' : '#e8f4ff'; for (let k = 0; k < 14; k++) c.fillRect(r() * w_, h_ - 20 - r() * 70, 6, 8);
    });
    const pane = add(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: P.tex(skyT), fog: false }), 0, y0 + h / 2, 0.12, wg, NC);
    const fr = M(murs.liseré), t = 0.12;
    add(box(w + 0.3, t, 0.2), fr, 0, y0 - t / 2, 0.16, wg, NC); add(box(w + 0.3, t, 0.2), fr, 0, y0 + h + t / 2, 0.16, wg, NC);
    add(box(t, h + 0.2, 0.2), fr, -w / 2 - t / 2, y0 + h / 2, 0.16, wg, NC); add(box(t, h + 0.2, 0.2), fr, w / 2 + t / 2, y0 + h / 2, 0.16, wg, NC);
    add(box(0.06, h, 0.1), fr, 0, y0 + h / 2, 0.15, wg, NC); add(box(w, 0.06, 0.1), fr, 0, y0 + h * 0.55, 0.15, wg, NC);
    add(box(w + 0.5, 0.08, 0.36), fr, 0, y0 - 0.12, 0.26, wg, NC);   // appui
    // rideaux
    const cur = M(ST.rideaux || '#e8483a'); for (const k of [-1, 1]) add(box(0.34, h + 0.5, 0.06), cur, k * (w / 2 + 0.3), y0 + h / 2 + 0.05, 0.3, wg, NC);
    if (dehors !== 'nuit' && dehors !== 'aurore') {   // tache de soleil sur le sol (lumière qui entre)
      const pT = cv(128, 128, (c) => { const gr = c.createRadialGradient(64, 64, 8, 64, 64, 64); gr.addColorStop(0, 'rgba(255,240,190,0.55)'); gr.addColorStop(1, 'rgba(255,240,190,0)'); c.fillStyle = gr; c.fillRect(0, 0, 128, 128); });
      const pm = new THREE.MeshBasicMaterial({ map: P.tex(pT), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
      const patch = add(new THREE.PlaneGeometry(w * 1.6, 2.4), pm, 0.4, 0.02, 1.6, wg, NC); patch.rotation.x = -Math.PI / 2; patch.userData.ndSkip = true; patch.renderOrder = 1;
    }
    pane.userData.window = true; return wg;
  };

  // ---------- lumières pratiques (on voit la lampe ET sa lumière) ----------
  const pointLight = (x, y, z, col = '#ffc070', I = 7, dist = 9) => { const L = new THREE.PointLight(col, I, dist, 2); L.position.set(x, y, z); g.add(L); lights.push({ L, I0: I }); return L; };
  const suspension = (x, z, col = ST.abatJour || '#2f8f7a') => {
    const len = 0.9, y = H - len;
    add(new THREE.CylinderGeometry(0.015, 0.015, len, 5), M('#271925'), x, H - len / 2, z, g, NC);
    const sh = add(new THREE.ConeGeometry(0.42, 0.36, 14, 1, true), toon({ color: col, side: THREE.DoubleSide }), x, y - 0.1, z, g, NC);
    add(new THREE.SphereGeometry(0.13, 10, 8), new THREE.MeshBasicMaterial({ color: '#fff2b8' }), x, y - 0.24, z, g, NC);
    pointLight(x, y - 0.45, z, '#ffd890', 9, 10); return sh;
  };
  const flame = (L) => { flames.push(L); return L; };

  // ---------- pose des modèles ----------
  const S = (n) => MK.size(n);
  const put = (n, x, z, op = {}) => { const m = MK.put(n, x, op.y || 0, z, { parent: g, ...op }); const s = op.s ?? 1; m.userData.top = (op.y || 0) + S(n)[1] * s; m.userData.yaw = op.yaw || 0; return m; };
  /** against the back wall (front towards the camera) */
  const fond = (n, x, op = {}) => put(n, x, Z0 + 0.12 + S(n)[2] * (op.s ?? 1) / 2, op);
  /** against the left / right wall, facing the room */
  const gauche = (n, z, op = {}) => put(n, XL + 0.12 + S(n)[2] * (op.s ?? 1) / 2, z, { yaw: 90, ...op });
  const droite = (n, z, op = {}) => put(n, XR - 0.12 - S(n)[2] * (op.s ?? 1) / 2, z, { yaw: -90, ...op });
  /** on top of another model (table, counter, shelf): dx / dz in the base's own axes */
  const sur = (n, base, dx = 0, dz = 0, op = {}) => {
    const a = (base.userData.yaw * Math.PI) / 180, x = base.position.x + dx * Math.cos(a) + dz * Math.sin(a), z = base.position.z - dx * Math.sin(a) + dz * Math.cos(a);
    return put(n, x, z, { yaw: base.userData.yaw, ...op, y: base.userData.top - 0.01 });
  };
  const pick = (a) => a[Math.floor(r() * a.length)];
  const K = { toon, P, put, fond, gauche, droite, sur, pick, r, window: window_, suspension, pointLight, flame, add, box, M, g, W, D, H, Z0, XL, XR, THREE };
  const spots = ST.build(K, MK) || {};
  if ((o.lampe ?? ST.lampe ?? true) && (o.plafond ?? ST.plafond ?? true)) suspension(0, -0.4);
  const L = (p) => [at[0] + p[0], (at[1] || 0) + (p[1] || 0), at[2] + p[2]];
  const SPOTS = { centre: L([0, 0, 0.6]), gauche: L([-1.1, 0, 0.9]), droite: L([1.1, 0, 0.9]), fond: L([0, 0, Z0 + 2.4]) };
  for (const [k, v] of Object.entries(spots)) SPOTS[k] = L(v);
  const state = (St = {}, f = 0) => {
    const on = St.lampes ?? 1;
    lights.forEach(({ L: li, I0 }, i) => { const fl_ = flames.includes(li) ? 1 + 0.12 * Math.sin(f * 0.9 + i * 2) + 0.06 * Math.sin(f * 2.3 + i) : 1; li.intensity = I0 * on * fl_; });
  };
  return { SPOTS, group: g, lights, state, put: (n, x, z, op) => put(n, x, z, op), K };
}

// ---------- helpers ----------
const toonMat = (K, canvas, rx = 1, ry = 1) => K.toon({ map: K.P.tex(canvas, rx, ry) });
function shade(hex, pct) {
  let c = String(hex).replace('#', ''); if (c.length === 3) c = c.split('').map((x) => x + x).join('');
  const n = parseInt(c, 16), f = (v) => Math.max(0, Math.min(255, Math.round(v + (pct / 100) * 255)));
  return '#' + [f((n >> 16) & 255), f((n >> 8) & 255), f(n & 255)].map((v) => v.toString(16).padStart(2, '0')).join('');
}
const torche = (K, x, y, z, side) => {   // torch on a wall, lit, with its flickering light
  const yaw = side === 'gauche' ? 90 : side === 'droite' ? -90 : 0;
  const m = side === 'gauche' ? K.put('donjon/torch_mounted', K.XL + 0.35, z, { y, yaw }) : side === 'droite' ? K.put('donjon/torch_mounted', K.XR - 0.35, z, { y, yaw }) : K.put('donjon/torch_mounted', x, K.Z0 + 0.35, { y, yaw });
  const p = m.position; K.flame(K.pointLight(p.x + (side === 'gauche' ? 0.3 : side === 'droite' ? -0.3 : 0), y + 0.9, p.z + (side ? 0 : 0.3), '#ff9a40', 6, 8));
  return m;
};

// ---------- les styles : chaque pièce est meublée sur ses murs, la scène centrale reste libre ----------
const STYLES = {
  salon: {
    murs: { haut: '#f2c14e', bas: '#2f8f94', liseré: '#fff4e0' }, sol: 'parquet', solCol: ['#c98a52', '#8a5a34'], motif: 'rayures', rideaux: '#e8483a',
    build(K) {
      K.window(-2.9, 1.15, 1.7, 1.45);
      const cab = K.fond('meubles/cabinet_medium', -2.9); K.sur('meubles/cactus_small_A', cab, -0.5, 0); K.sur('meubles/book_set', cab, 0.4, 0);
      K.fond('meubles/couch_pillows', 0.9); K.fond('meubles/shelf_B_large_decorated', 0.9, { y: 1.95 });
      K.fond('meubles/pictureframe_small_A', -0.2, { y: 1.35 }); K.fond('meubles/pictureframe_small_C', 2.1, { y: 1.4 });
      K.fond('meubles/lamp_standing', 3.4); K.flame(K.pointLight(3.4, 2.0, K.Z0 + 0.6, '#ffd890', 4, 6));
      K.gauche('meubles/armchair_pillows', -1.2); K.gauche('meubles/table_small', -2.7); K.put('meubles/lamp_table', K.XL + 0.55, -2.7, { y: 0.84, s: 0.8 });
      K.gauche('meubles/pictureframe_large_A', 0.7, { y: 1.3 }); K.gauche('meubles/shelf_A_big', -2.2, { y: 2.0 }); K.put('meubles/book_set', K.XL + 0.3, -2.2, { y: 2.33, yaw: 90, s: 0.8 });
      K.droite('meubles/cabinet_small_decorated', -2.6); K.droite('meubles/pictureframe_medium', -1.0, { y: 1.45 }); K.droite('meubles/cactus_medium_A', -0.6);
      K.droite('cuisine/door_B', 1.6); K.put('meubles/rug_oval_A', 0, 0.6, { s: 1.15 });
      const tl = K.put('meubles/table_low', -2.6, 0.9, { yaw: 90 }); K.sur('meubles/book_single', tl, 0.2, 0.3, { yaw: 30 }); K.sur('meubles/cactus_small_B', tl, -0.2, -0.4);
      K.put('meubles/pillow_A', 2.9, 1.4, { yaw: 25 });
      return { canape: [0.9, 0, K.Z0 + 2.0], fauteuil: [K.XL + 1.6, 0, -1.2] };
    },
  },
  cuisine: {
    murs: { haut: '#f6cf3a', bas: '#ffffff', liseré: '#2c8c86' }, sol: 'damier', solCol: ['#efe6d2', '#2f6f8f'], motif: 'pois', rideaux: '#e8483a', abatJour: '#e8483a', lambris: 1.15,
    build(K) {
      K.fond('cuisine/fridge_A_decorated', -4.05);
      const c1 = K.fond('cuisine/kitchencounter_straight_A', -2.35);
      K.sur('cuisine/jar_A_large', c1, -0.5, -0.4); K.sur('cuisine/jar_C_medium', c1, -0.05, -0.4); K.sur('cuisine/jar_D_medium', c1, 0.4, -0.35);
      const cb = K.sur('cuisine/cuttingboard', c1, 0, 0.3, { s: 0.8 }); K.sur('cuisine/food_ingredient_carrot', cb, -0.2, 0, { s: 0.8, yaw: 70 });
      K.fond('cuisine/kitchencounter_sink', -0.65); K.window(-0.65, 1.55, 1.5, 1.2);
      K.fond('cuisine/stove_multi_decorated', 1.1); K.fond('cuisine/extractorhood', 1.1, { y: 2.0, s: 0.85 });
      K.fond('cuisine/kitchencounter_straight_decorated', 2.85); K.fond('cuisine/shelf_papertowel_decorated', 2.85, { y: 2.0, s: 0.85 });
      K.fond('cuisine/kitchencabinet_half', -2.35, { y: 2.1, s: 0.9 });
      K.droite('cuisine/door_A', 0.2); K.droite('meubles/pictureframe_small_C', -2.0, { y: 1.6 }); K.droite('cuisine/towelrail', 1.8, { y: 1.3 });
      K.droite('cuisine/crate_tomatoes', -2.6, { s: 0.5 }); K.droite('cuisine/crate_carrots', -2.6, { s: 0.5, y: 0.4 });
      const tb = K.put('cuisine/table_round_A_small', -3.2, 1.0);
      K.sur('cuisine/food_dinner', tb, 0, 0); K.sur('cuisine/ketchup', tb, 0.35, -0.3); K.put('cuisine/chair_A', -3.2, 1.9, { yaw: 180 }); K.put('cuisine/chair_B', -4.0, 0.8, { yaw: 90 });
      K.gauche('cuisine/crate_potatoes', -1.6, { s: 0.5 }); K.gauche('cuisine/crate_onions', -1.6, { s: 0.5, y: 0.41 }); K.gauche('meubles/pictureframe_medium', -0.4, { y: 1.5 });
      return { fourneau: [1.1, 0, K.Z0 + 2.1], evier: [-0.65, 0, K.Z0 + 2.0], table: [-3.2, 0, 1.0] };
    },
  },
  taverne: {
    murs: { haut: '#b8322f', bas: '#5a3a24', liseré: '#e8c070' }, sol: 'planches', solCol: ['#9a6a3e', '#6a4428'], motif: 'rayures', rideaux: '#e8c070', abatJour: '#3a2a1e',
    build(K) {
      const { add, box, M } = K, wood = M('#7a4a2a'), top = M('#a8693a'), zb = K.Z0 + 2.0;
      // comptoir en bois (fait main) + tabourets devant
      add(box(5.2, 1.05, 0.7), wood, 0.9, 0.525, zb, K.g); add(box(5.5, 0.1, 0.95), top, 0.9, 1.1, zb + 0.05, K.g);
      for (let x = -1.3; x <= 3.1; x += 0.88) add(box(0.06, 0.9, 0.05), M('#5a3420'), x, 0.5, zb + 0.36, K.g);
      for (const x of [-0.8, 0.5, 1.8, 3.0]) K.put('donjon/stool', x, zb + 0.85, { s: 1.25 });
      for (const [n, x] of [['donjon/bottle_A_labeled_brown', -0.6], ['donjon/bottle_A_green', -0.35], ['cuisine/bowl_small', 1.2], ['donjon/candle_triple', 2.3]]) K.put(n, x, zb, { y: 1.15, s: 0.8 });
      K.flame(K.pointLight(2.3, 1.9, zb, '#ffb060', 3, 5));
      // derrière le comptoir : étagères de bouteilles, tonneaux
      for (const [y, x] of [[1.5, -0.4], [1.5, 2.2], [2.25, -0.4], [2.25, 2.2]]) { const sh = K.fond('donjon/shelf_large', x, { y });
        for (let i = 0; i < 4; i++) K.sur(K.pick(['donjon/bottle_A_brown', 'donjon/bottle_A_green', 'donjon/bottle_A_labeled_green', 'donjon/bottle_B_brown', 'donjon/bottle_C_green']), sh, -0.6 + i * 0.4, 0, { s: 0.75 }); }
      K.fond('donjon/keg_decorated', 0.9, { s: 0.55 }); K.fond('donjon/barrel_large_decorated', -3.6, { s: 0.85 }); K.fond('donjon/barrel_small_stack', 4.0, { s: 0.9 });
      K.fond('donjon/banner_patternA_yellow', -2.2, { y: 1.4, s: 0.7 }); K.fond('donjon/banner_patternB_red', 3.9, { y: 2.0, s: 0.55 });
      // salle : tables, chaises, torches
      const t1 = K.put('donjon/table_medium', -3.4, 1.4, { s: 0.9 }); K.sur('donjon/plate_food_A', t1, -0.2, 0.2, { s: 0.8 }); K.sur('donjon/candle_lit', t1, 0.4, -0.3, { s: 0.8 });
      K.put('donjon/chair', -3.4, 2.4, { yaw: 180 }); K.put('donjon/chair', -4.5, 1.4, { yaw: 90 }); K.put('donjon/stool', -2.3, 1.0);
      const t2 = K.put('donjon/table_small', 3.6, 1.6); K.sur('donjon/bottle_A_labeled_brown', t2, 0, 0, { s: 0.8 }); K.put('donjon/chair', 3.6, 2.4, { yaw: 180 });
      torche(K, 0, 1.5, -1.6, 'gauche'); torche(K, 0, 1.5, -1.6, 'droite');
      K.gauche('meubles/pictureframe_large_A', 0.8, { y: 1.5 }); K.droite('donjon/sword_shield', 0.6, { y: 1.6, s: 0.8 }); K.droite('donjon/keyring_hanging', -0.6, { y: 1.5 });
      return { comptoir: [0.9, 0, K.Z0 + 1.0], bar: [0.9, 0, zb + 1.1], table: [-3.4, 0, 1.4] };
    },
  },
  cachot: {
    w: 8, d: 7, h: 3.6, murs: { haut: '#8a8aa0', bas: '#5a5a70', liseré: '#3a3a4a' }, sol: 'pierre', solCol: ['#8a8278', '#4a4440'], motif: 'pierre', lambris: 0, plafond: true, lampe: false, abatJour: '#3a3a4a',
    build(K) {
      // fenêtre à barreaux haut placée + mur de barreaux à droite (vers le couloir)
      K.window(-1.2, 2.0, 1.1, 0.9); const { add, box, M } = K, bar = M('#2a2a34');
      for (let i = -2; i <= 2; i++) add(box(0.06, 0.9, 0.06), bar, -1.2 + i * 0.2, 2.45, K.Z0 + 0.3, K.g, { cast: true });
      for (const z of [-2.2, 1.2]) K.droite('donjon/wall_gated', z, { s: 1.0 });
      K.fond('donjon/bed_floor', 2.2);
      K.gauche('donjon/barrel_small', -2.4, { s: 0.7 }); K.put('donjon/plate_small', -2.6, 0.2, { s: 0.9 }); K.put('donjon/candle_melted', -3.2, -0.6, { s: 0.8 });
      K.gauche('donjon/keyring_hanging', 0.6, { y: 1.6 }); K.put('donjon/rubble_half', -3.3, K.Z0 + 0.6, { s: 0.35 });
      torche(K, 1.0, 1.7, 0, null); torche(K, 0, 1.7, 1.8, 'gauche');
      K.put('donjon/floor_tile_grate', 0.6, 0.6, { s: 0.6 }); K.put('donjon/stool', -3.0, 1.3, { yaw: 20 });
      const tb = K.gauche('donjon/table_small', 0.9); K.sur('donjon/plate_food_B', tb, 0, 0, { s: 0.7 }); K.sur('donjon/candle_lit', tb, 0.2, -0.2, { s: 0.7 });
      K.fond('donjon/shelf_small_candles', -2.8, { y: 1.5 }); K.fond('donjon/banner_thin_white', 0.2, { y: 1.3, s: 0.6 });
      K.put('donjon/bottle_A_brown', -2.0, -2.4, { s: 0.7 }); K.put('donjon/key', 1.4, 2.0, { s: 0.9, yaw: 40 }); K.put('meubles/pillow_A', 2.6, K.Z0 + 0.8, { y: 0.45, s: 0.8, paint: '#d8c8a0' });
      return { lit: [2.2, 0, K.Z0 + 1.6], cellule: [0, 0, 0], barreaux: [2.8, 0, 0] };
    },
  },
  boutique: {
    murs: { haut: '#8fd3c7', bas: '#f2a65a', liseré: '#ffffff' }, sol: 'carreaux', solCol: ['#f4ead6', '#e0b080'], motif: 'rayures', rideaux: '#ff8fb8', abatJour: '#ff8fb8',
    build(K) {
      // grandes étagères pleines au fond
      for (const x of [-2.6, -0.8, 1.0]) for (const y of [0.55, 1.25, 1.95, 2.65]) { const sh = K.fond('donjon/shelf_large', x, { y });
        for (let i = 0; i < 4; i++) K.sur(K.pick(['cuisine/jar_A_large', 'cuisine/jar_C_medium', 'cuisine/jar_D_large', 'cuisine/jar_D_medium', 'cuisine/ketchup', 'cuisine/mustard', 'donjon/bottle_A_labeled_green', 'meubles/book_set']), sh, -0.6 + i * 0.4, 0, { s: 0.72 }); }
      K.window(3.1, 1.1, 1.6, 1.4);
      // comptoir (3 éléments) avec la caisse
      const zc = K.Z0 + 2.3, cs = [];
      for (const x of [-1.8, -0.1, 1.6]) cs.push(K.put('cuisine/kitchencounter_straight_B', x, zc, { s: 1.0 }));
      K.sur('donjon/coin_stack_medium', cs[1], 0.2, 0.2, { s: 0.6 }); K.sur('cuisine/menu', cs[2], 0.3, 0.3); K.sur('donjon/chest_gold', cs[0], 0, 0, { s: 0.45 }); K.sur('cuisine/jar_C_large', cs[2], -0.4, -0.2, { s: 0.8 });
      // cageots de légumes à gauche, tonneaux
      const veg = ['cuisine/crate_tomatoes', 'cuisine/crate_carrots', 'cuisine/crate_potatoes', 'cuisine/crate_onions', 'cuisine/crate_lettuce', 'cuisine/crate_cheese'];
      veg.forEach((n, i) => K.gauche(n, -2.4 + (i % 3) * 1.0, { s: 0.55, y: i < 3 ? 0 : 0.46 }));
      K.gauche('donjon/barrel_small', 1.8, { s: 0.9 }); K.put('donjon/barrel_small', K.XL + 0.5, 2.6, { s: 0.8 });
      K.droite('cuisine/door_B', 1.4); K.droite('meubles/pictureframe_small_B', -0.6, { y: 1.7 }); K.droite('donjon/crates_stacked', -2.4, { s: 0.8 });
      return { comptoir: [-0.1, 0, K.Z0 + 1.4], client: [-0.1, 0, K.Z0 + 3.6], legumes: [K.XL + 1.8, 0, -1.4] };
    },
  },
  bureau: {
    murs: { haut: '#cfe3f5', bas: '#2f4f7f', liseré: '#ffffff' }, sol: 'parquet', solCol: ['#b9814e', '#8a5a34'], motif: 'rayures', rideaux: '#f2c14e', abatJour: '#2f4f7f',
    build(K) {
      K.window(-2.7, 1.1, 1.7, 1.5); K.window(2.7, 1.1, 1.7, 1.5);
      const desk = K.put('meubles/table_medium_long', 0, K.Z0 + 1.9, { s: 0.9 });
      K.sur('meubles/book_set', desk, -0.8, -0.3); K.sur('meubles/lamp_table', desk, 0.8, -0.3, { s: 0.7 }); K.sur('meubles/pictureframe_standing_A', desk, 0.2, -0.4); K.sur('meubles/cactus_small_A', desk, -0.2, 0.2, { s: 0.8 });
      K.flame(K.pointLight(0.8, 1.6, K.Z0 + 1.6, '#ffe0a0', 2.5, 4));
      K.put('meubles/chair_B', 0, K.Z0 + 0.9, { yaw: 0 });
      K.fond('meubles/cabinet_medium_decorated', -4.1, { s: 0.8 }); K.fond('meubles/shelf_B_large_decorated', 0, { y: 2.2 });
      K.fond('meubles/pictureframe_small_A', -1.0, { y: 1.5 }); K.fond('meubles/pictureframe_small_B', 1.0, { y: 1.55 });
      K.gauche('meubles/cabinet_medium', -1.5); K.gauche('meubles/shelf_A_big', -1.5, { y: 1.8 }); K.put('meubles/book_set', K.XL + 0.3, -1.9, { y: 2.13, yaw: 90 }); K.put('meubles/book_single', K.XL + 0.3, -1.2, { y: 2.13, yaw: 90 });
      K.gauche('meubles/lamp_standing', 0.8); K.gauche('meubles/pictureframe_large_B', 0.2, { y: 1.35, s: 0.8 });
      K.droite('meubles/armchair', -1.0); K.droite('meubles/cactus_medium_B', -2.7); K.droite('cuisine/door_A', 1.6); K.droite('meubles/pictureframe_medium', 0.2, { y: 1.5 });
      K.put('meubles/rug_rectangle_stripes_A', 0, 0.5, { s: 1.1 });
      return { bureau: [0, 0, K.Z0 + 0.9], visiteur: [0.4, 0, K.Z0 + 3.2] };
    },
  },
  classe: {   // salle de classe d'école primaire : tables et tabourets, étagères de livres, cartes au mur ; tableau, horloge, fenêtre et porte se posent dans l'épisode (mur du fond libre)
    w: 10, d: 8, h: 3.6, murs: { haut: '#f7e4b2', bas: '#2f78b0', liseré: '#ffffff' }, sol: 'parquet', solCol: ['#cf9358', '#b0733f'], motif: 'rayures', abatJour: '#e8872a', lambris: 1.0,
    build(K) {
      const rows = [[-3.4, -0.6], [-1.2, -0.6], [1.2, -0.6], [3.4, -0.6], [-3.4, 1.3], [3.4, 1.3]];
      rows.forEach(([x, z], i) => { const t = K.put('meubles/table_small', x, z, { s: 0.95, yaw: 0 }); K.put('meubles/chair_stool', x + (i % 2 ? 0.1 : -0.1), z + 0.75, { s: 0.9, yaw: i * 20 });
        if (i % 2 === 0) K.sur('meubles/book_set', t, 0, 0, { s: 0.55, yaw: 10 * i }); else K.sur('meubles/book_single', t, 0.1, 0, { s: 0.7, yaw: 30 }); });
      K.gauche('meubles/shelf_A_big', -1.2, { y: 1.5 }); K.gauche('meubles/cabinet_medium', -1.2); K.gauche('meubles/shelf_B_large_decorated', 1.4, { y: 1.5 }); K.gauche('meubles/cabinet_medium_decorated', 1.4);
      K.gauche('meubles/pictureframe_large_A', -0.1, { y: 1.7 }); K.gauche('meubles/cactus_medium_A', 3.0, { s: 0.9 });
      K.droite('meubles/shelf_A_big', -1.2, { y: 1.5 }); K.droite('meubles/cabinet_medium', -1.2); K.droite('meubles/pictureframe_medium', 0.5, { y: 1.8 }); K.droite('meubles/pictureframe_small_B', 1.4, { y: 1.9 });
      K.droite('meubles/lamp_standing', 2.4); K.droite('meubles/cactus_small_B', -2.6, { y: 1.5 });
      K.put('meubles/rug_rectangle_stripes_B', 0, 0.3, { s: 0.9 });
      return { tableau: [-3.0, 0, K.Z0 + 1.2], horloge: [-0.5, 0, K.Z0 + 1.1], porte: [3.9, 0, K.Z0 + 1.2] };
    },
  },
  salle: {   // salle des fêtes d'une école aménagée en théâtre : estrade, rideau rouge, rangées de chaises, affiche, sapin, lampes (décembre)
    w: 12, d: 9, h: 3.8, murs: { haut: '#f4dcae', bas: '#2f6f9a', liseré: '#fff0cc' }, sol: 'carreaux', solCol: ['#a8cce0', '#e8dcc0'], motif: 'pois', rideaux: '#d8342e', abatJour: '#e8872a', lambris: 1.1, lampe: false,
    build(K) {
      const { add, box, M, THREE } = K, z0 = K.Z0, g = K.g;
      const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
      // estrade (0,4 m) + 2 marches + rideau rouge à plis, lambrequin doré, pendrillons de chaque côté
      add(box(10.4, 0.4, 2.1), M('#9a6a8a'), 0, 0.2, z0 + 1.15, g, { cast: false }); add(box(10.5, 0.06, 2.2), M('#e8c8a0'), 0, 0.42, z0 + 1.15, g, { cast: false });
      add(box(2.6, 0.2, 0.5), M('#9a6a8a'), 0, 0.1, z0 + 2.45, g, { cast: false }); add(box(2.6, 0.04, 0.55), M('#e8c8a0'), 0, 0.21, z0 + 2.45, g, { cast: false });
      const curT = cv(256, 256, (x, w, h) => { x.fillStyle = '#c8302c'; x.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#a82424' : '#e0443c'; x.fillRect(i * 32, 0, 18, h); x.fillStyle = 'rgba(60,10,20,0.5)'; x.fillRect(i * 32 + 18, 0, 3, h); } });
      const curM = toonMat(K, curT, 4, 1);
      add(box(8.6, 3.2, 0.14), curM, 0, 1.95, z0 + 0.2, g, { cast: false });
      for (const sx of [-1, 1]) add(box(1.7, 3.4, 0.2), curM, sx * 5.1, 1.9, z0 + 1.35, g, { cast: false });
      add(box(10.6, 0.5, 0.3), M('#f2c230'), 0, 3.5, z0 + 0.5, g, { cast: false }); for (let i = -5; i <= 5; i++) add(box(0.22, 0.2, 0.3), M('#d9a020'), i * 0.9, 3.15, z0 + 0.5, g, { cast: false });
      // étoile en carton doré au-dessus du rideau
      { const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 0.28 : 0.7; sh[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr); }
        const m = add(new THREE.ExtrudeGeometry(sh, { depth: 0.08, bevelEnabled: false }), M('#ffd23a'), 0, 3.1, z0 + 0.62, g, { cast: false }); m.position.y = 2.6; }
      // chaises en rangées face à l'estrade, allée centrale
      for (const [z, n] of [[2.9, 4], [3.9, 4]]) for (const sg of [-1, 1]) for (let i = 0; i < n; i++) K.put('meubles/chair_B_wood', sg * (2.0 + i * 0.95), z, { yaw: 180, s: 1.0, tint: K.pick(['#e0a030', '#3f8ac8', '#d86a9a']) });
      // mur gauche : affiche de la pièce, étagère de livres, armoire, bannières ; mur droit : porte, sapin, banc, caisses
      const afT = cv(256, 360, (x, w, h) => { x.fillStyle = '#2f4f9a'; x.fillRect(0, 0, w, h); x.fillStyle = '#f2c230'; x.fillRect(8, 8, w - 16, 14); x.fillRect(8, h - 22, w - 16, 14); x.fillStyle = '#fff4d0'; x.font = 'bold 40px sans-serif'; x.textAlign = 'center'; x.fillText('LA PIÈCE', w / 2, 90); x.fillText('DE NOËL', w / 2, 140); x.fillStyle = '#ffd23a'; x.font = 'bold 30px sans-serif'; x.fillText('VENDREDI', w / 2, 330); x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 26 : 70; x[i ? 'lineTo' : 'moveTo'](w / 2 + Math.cos(a) * rr, 230 + Math.sin(a) * rr); } x.closePath(); x.fill(); x.strokeStyle = '#271925'; x.lineWidth = 6; x.stroke(); x.strokeRect(3, 3, w - 6, h - 6); });
      const af = add(box(1.1, 1.55, 0.05), toonMat(K, afT, 1, 1), K.XL + 0.15, 1.95, 0.0, g, { cast: false }); af.rotation.y = Math.PI / 2;
      K.gauche('meubles/shelf_A_big', -1.6, { y: 1.8 }); K.put('meubles/book_set', K.XL + 0.3, -1.6, { y: 2.13, yaw: 90 }); K.gauche('meubles/cabinet_medium_decorated', -1.6, { s: 0.9 });
      K.gauche('donjon/banner_patternA_yellow', 2.2, { y: 1.5, s: 0.6 }); K.gauche('meubles/pictureframe_medium', -0.2, { y: 1.4 });
      K.droite('cuisine/door_A', -0.8, { s: 0.95 }); K.droite('donjon/banner_patternB_red', 1.4, { y: 1.5, s: 0.6 }); K.droite('meubles/pictureframe_large_B', 3.0, { y: 1.5, s: 0.8 }); K.droite('donjon/crates_stacked', -2.6, { s: 0.8 }); K.droite('meubles/cactus_medium_B', 2.2);
      K.gauche('donjon/table_long', 3.4, { s: 0.8 }); K.gauche('donjon/box_small_decorated', -3.3, { s: 0.9 });
      // sapin de Noël décoré (à droite) : cônes, boules, étoile
      { const tg = new THREE.Group(); tg.position.set(K.XR - 0.9, 0, -1.2); g.add(tg); const gm = M('#2f8a4e');
        add(new THREE.CylinderGeometry(0.1, 0.12, 0.5, 8), M('#6a4428'), 0, 0.25, 0, tg, { cast: false });
        [[0.75, 0.9, 0.9], [0.58, 0.8, 1.55], [0.4, 0.7, 2.15]].forEach(([rr, hh, y]) => add(new THREE.ConeGeometry(rr, hh, 12), gm, 0, y, 0, tg, { cast: false }));
        for (let i = 0; i < 12; i++) { const a = i * 2.1, y = 0.9 + i * 0.11, rr = 0.62 - i * 0.04; add(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshBasicMaterial({ color: ['#e8322e', '#f2c230', '#3f9ad8', '#fff4d0'][i % 4] }), Math.cos(a) * rr, y, Math.sin(a) * rr, tg, { cast: false }); }
        add(new THREE.SphereGeometry(0.1, 8, 6), new THREE.MeshBasicMaterial({ color: '#fff08a' }), 0, 2.55, 0, tg, { cast: false }); }
      // lampes murales allumées
      K.pointLight(K.XL + 0.6, 2.5, 1.2, '#fff0d8', 2, 7); K.pointLight(K.XR - 0.6, 2.5, 1.2, '#fff0d8', 2, 7); K.pointLight(0, 2.8, 0.6, '#fff4e8', 3.5, 10);
      return { estrade: [0, 0.4, z0 + 1.2], marches: [0, 0, z0 + 2.9], allee: [0, 0, 2.6] };
    },
  },
  chambre: {
    murs: { haut: '#f4b6c2', bas: '#6a4a9a', liseré: '#fff6ee' }, sol: 'parquet', solCol: ['#d09a62', '#9a6a40'], motif: 'pois', rideaux: '#6a4a9a', abatJour: '#ffd23a',
    build(K) {
      K.fond('meubles/bed_double_A', 0.6); K.fond('meubles/pictureframe_large_B', 0.6, { y: 1.55 });
      for (const x of [-1.25, 2.45]) { const n = K.fond('meubles/cabinet_small', x); K.sur('meubles/lamp_table', n, 0, 0, { s: 0.75 }); }
      K.flame(K.pointLight(-1.25, 1.7, K.Z0 + 0.6, '#ffd890', 2.5, 4)); K.flame(K.pointLight(2.45, 1.7, K.Z0 + 0.6, '#ffd890', 2.5, 4));
      K.window(-3.2, 1.0, 1.5, 1.5); K.put('meubles/rug_oval_B', 0.6, 0.4, { s: 1.0 });
      K.gauche('meubles/armchair_pillows', 0.0); K.gauche('meubles/shelf_B_small_decorated', -1.6, { y: 1.7 });
      K.droite('meubles/cabinet_medium_decorated', -1.0); K.droite('meubles/pictureframe_medium', 0.7, { y: 1.5 }); K.droite('meubles/shelf_A_big', 1.4, { y: 2.0 }); K.put('meubles/book_set', K.XR - 0.3, 1.4, { y: 2.33, yaw: -90 });
      K.put('meubles/pillow_B', -2.3, 2.0, { yaw: 40 }); K.put('meubles/book_single', -1.8, 1.6, { yaw: 80 }); K.put('meubles/cactus_medium_B', 4.2, 1.9);
      return { lit: [0.6, 0, K.Z0 + 3.0] };
    },
  },
  hopital: {   // grande salle d'hôpital du XIXe : lits blancs, fenêtres hautes, armoires à fioles, lampes allumées
    w: 12, d: 8, h: 3.8, murs: { haut: '#d6ebe4', bas: '#2f7f9a', liseré: '#fff8ec' }, sol: 'damier', solCol: ['#f2ead8', '#c9b79a'], motif: 'rayures', rideaux: '#e0603a', abatJour: '#fff0c8',
    build(K) {
      K.window(-3.2, 1.2, 1.5, 1.7); K.window(3.2, 1.2, 1.5, 1.7);
      for (const x of [-4.9, -2.3, 2.3, 4.9]) { K.fond('donjon/bed_decorated', x, { s: 0.9, tint: '#ffe6dc' }); K.fond('meubles/pillow_A', x, { y: 0.55, s: 0.7 }); }
      for (const x of [-4.9, 4.9]) K.fond('donjon/banner_thin_red', x, { y: 2.0, s: 0.9 });
      const c1 = K.fond('meubles/cabinet_medium_decorated', -3.6, { y: 0 }); const c2 = K.fond('meubles/cabinet_small', 3.6);
      K.sur('donjon/bottle_A_labeled_green', c2, -0.2, 0, { s: 0.7 }); K.sur('donjon/bottle_B_brown', c2, 0.2, 0, { s: 0.7 });
      K.flame(K.pointLight(-3.6, 2.2, K.Z0 + 0.8, '#ffe0a0', 3, 6)); K.flame(K.pointLight(3.6, 2.2, K.Z0 + 0.8, '#ffe0a0', 3, 6));
      for (const z of [-2.4, -0.4, 1.6]) { K.gauche('donjon/bed_decorated', z, { s: 0.9, tint: '#fff0e8' }); K.droite('donjon/bed_decorated', z, { s: 0.9, tint: '#ffe0d0' }); }
      K.gauche('meubles/shelf_A_big', 3.0, { y: 1.9 }); K.droite('meubles/shelf_B_large_decorated', 3.0, { y: 1.9 });
      K.gauche('meubles/lamp_standing', 2.6); K.droite('meubles/lamp_standing', 2.4);
      K.gauche('donjon/pillar', -3.5, { s: 0.8 }); K.droite('donjon/pillar', -3.5, { s: 0.8 });
      const t = K.put('donjon/table_small', -4.6, 1.5, { s: 0.9 }); K.sur('donjon/candle_lit', t, 0, 0, { s: 0.7 }); K.sur('meubles/book_set', t, 0.2, 0.1, { s: 0.8 });
      K.put('meubles/chair_stool_wood', 2.6, 1.8, { yaw: -30 }); K.put('meubles/rug_oval_A', 0, 0.6, { s: 1.1, tint: '#ffd0c0' });
      K.put('cuisine/door_A', K.XL + 0.5, 3.8, { yaw: 90, s: 0.9 });
      return { lit: [-2.3, 0, K.Z0 + 1.8], bassine: [0, 0, 1.2], lits: [[-4.9, 0, K.Z0 + 1.8], [-2.3, 0, K.Z0 + 1.8], [2.3, 0, K.Z0 + 1.8], [4.9, 0, K.Z0 + 1.8]] };
    },
  },
  autopsie: {   // salle sombre aux voûtes de pierre : table longue, fioles, torches (sobre, rien de macabre à l'image)
    w: 9, d: 7, h: 3.6, murs: { haut: '#8a7aa0', bas: '#4a3f5a', liseré: '#2a2236' }, sol: 'pierre', solCol: ['#8a8498', '#4a4658'], motif: 'pierre', lambris: 0.9, lampe: false, rideaux: '#4a3f5a', abatJour: '#3a3a4a',
    build(K) {
      K.window(-2.6, 1.9, 1.0, 0.9);
      const tb = K.put('donjon/table_long', 2.2, K.Z0 + 2.0, { yaw: 0, s: 1.0 });
      const sheet = K.add(K.box(2.0, 0.22, 0.7), K.M('#f4f1e6'), 2.2, 0.98, K.Z0 + 2.0, K.g, { cast: true });
      K.add(K.box(0.4, 0.18, 0.32), K.M('#f4f1e6'), 3.0, 1.12, K.Z0 + 2.0, K.g, { cast: true });
      K.fond('donjon/shelf_large', -1.4, { y: 1.6 }); K.fond('donjon/shelf_small_candles', -3.4, { y: 1.8 }); K.fond('donjon/shelves', 0.5);
      const sh = K.fond('donjon/shelf_large', 0.5, { y: 2.3 }); for (let i = 0; i < 4; i++) K.sur(K.pick(['donjon/bottle_A_brown', 'cuisine/jar_C_large', 'donjon/bottle_C_green', 'cuisine/jar_D_medium']), sh, -0.6 + i * 0.4, 0, { s: 0.75 });
      K.gauche('donjon/barrel_small', -1.4, { s: 0.8 }); K.gauche('donjon/trunk_large_A', 0.6); K.droite('donjon/crates_stacked', -1.6, { s: 0.8 }); K.droite('donjon/chest', 1.2, { s: 0.8 });
      K.put('donjon/candle_triple', 0.4, K.Z0 + 1.0, { y: 0, s: 1.0 }); K.put('donjon/stool', -1.8, 0.2, { yaw: 30 });
      torche(K, -2.4, 1.8, 0, null); torche(K, 3.2, 1.8, 0, null); torche(K, 0, 1.7, 0.8, 'gauche');
      K.put('donjon/bottle_A_labeled_brown', -2.6, -0.6, { s: 0.7 }); K.fond('donjon/banner_thin_white', 3.8, { y: 1.5, s: 0.7 });
      return { table: [2.2, 0, K.Z0 + 3.1], porte: [0, 0, 1.4] };
    },
  },
  reserve: {
    murs: { haut: '#d9a066', bas: '#7a4a2a', liseré: '#4a2a1a' }, sol: 'pierre', solCol: ['#9a8a74', '#5a4a3a'], motif: 'briques', rideaux: '#7a4a2a', abatJour: '#3a2a1e',
    build(K) {
      K.fond('donjon/box_stacked', -3.0, { s: 0.75 }); K.fond('donjon/crates_stacked', -0.6); K.fond('donjon/shelves', 1.3); K.fond('donjon/barrel_large', 3.5, { s: 0.9 });
      const sh = K.fond('donjon/shelf_large', 1.3, { y: 2.4 }); for (let i = 0; i < 4; i++) K.sur(K.pick(['donjon/bottle_A_brown', 'donjon/candle', 'cuisine/jar_C_large', 'donjon/bottle_C_green']), sh, -0.6 + i * 0.4, 0, { s: 0.75 });
      K.window(-0.6, 2.1, 1.2, 0.8);
      K.gauche('donjon/barrel_small_stack', -2.2); K.gauche('donjon/trunk_large_A', -0.4); K.gauche('cuisine/crate_potatoes', 1.2, { s: 0.55 }); K.gauche('cuisine/crate_onions', 1.2, { s: 0.55, y: 0.46 });
      K.droite('donjon/stairs_wood', -1.6, { s: 0.7 }); K.droite('donjon/keg', 1.6, { s: 0.7 }); K.put('donjon/box_small', 3.6, 1.0, { yaw: 20 }); K.put('donjon/trunk_small_A', 3.0, 1.8, { yaw: -30 });
      torche(K, 0, 1.6, 0.4, 'gauche');
      return { caisses: [-0.6, 0, K.Z0 + 2.3] };
    },
  },
};
export const STYLES_INTERIEUR = Object.keys(STYLES);
