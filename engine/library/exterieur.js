// Library set : EXTÉRIEURS REMPLIS en une ligne : place de village, rue du Far West, port, cour de château.
// Comme les intérieurs (interieur.js) : des façades détaillées (fenêtres, volets, enseignes, auvents, balcons, porches), des objets
// devant chaque façade (vrais modèles 3D + propKit), un sol texturé, un fond de toits / collines, et une scène centrale libre.
// Jamais une façade nue qui remplit l'image, jamais une rue d'immeubles-cubes vides.
//
//   import { loadModels } from '../models.js';
//   import { buildExterieur } from '../library/exterieur.js';
//   export async function buildWorld(ctx) {
//     const MK = await loadModels(ctx);
//     const V = buildExterieur(ctx, MK, { style: 'village', at: [0, 0, 0], enseignes: ['BOULANGERIE', 'CAFÉ', 'MAIRIE'] });
//     return { DECK: 0, clouds: V.clouds, state: (S, f) => V.state(S, f), onLight: () => {} };
//   }
//
// Styles : 'village' (place française : façades colorées, volets, auvents rayés, terrasse de café, fontaine, étals),
//          'western' (rue en terre : façades en bois à fronton, porches, saloon, tonneaux, abreuvoir, cactus, mesas au loin),
//          'port' (quai en pierre, maisons de port colorées, bateaux, caisses, cordages, bittes d'amarrage, eau),
//          'noel' (marché de Noël enneigé : façades aux toits blancs, sapins, grand sapin illuminé, guirlandes ; sol 'neige'),
//          'rue' (rue de ville : trottoirs, commerces des deux côtés, route au milieu),
//          'chateau' (cour de château : remparts de pierre, bannières, torches, puits, charrette, râteliers d'armes).
// Place : centrée sur `at`, façades du fond en z = -9 (tournées vers +z), deux rangées de côté en x = ±13 ; la caméra regarde vers -z.
// Options : seed, enseignes [textes en français, un par façade du fond], couleurs [couleurs des façades], sol ('paves' | 'terre' | 'pierre' | 'herbe').
// Renvoie { SPOTS, group, clouds, state(S, f), put(nom, x, z, opts), facade(x, z, yaw, o) } :
//   SPOTS (monde) : centre, gauche, droite, fond (devant les façades), + selon le style (terrasse, fontaine, saloon, quai, puits...).
export function buildExterieur(ctx, MK, o = {}) {
  const { THREE, P, world, add, box, toon } = ctx;
  const style = o.style || 'village', r = P.rng(o.seed ?? 777), at = o.at || [0, 0, 0];
  const ST = STYLES[style]; if (!ST) throw new Error(`style d'extérieur inconnu : ${style} (${Object.keys(STYLES).join(', ')})`);
  const g = new THREE.Group(); g.position.set(at[0], at[1] || 0, at[2]); world.add(g);
  const M = (c) => toon({ color: c }), NC = { cast: false };
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const pick = (a) => a[Math.floor(r() * a.length)];
  const shade = (hex, pct) => { let c = String(hex).replace('#', ''); if (c.length === 3) c = c.split('').map((x) => x + x).join(''); const n = parseInt(c, 16), f = (v) => Math.max(0, Math.min(255, Math.round(v + (pct / 100) * 255))); return '#' + [f((n >> 16) & 255), f((n >> 8) & 255), f(n & 255)].map((v) => v.toString(16).padStart(2, '0')).join(''); };
  const lights = [], flames = [];

  // ---------- sol ----------
  const solK = o.sol || ST.sol;
  const solT = cv(256, 256, (x, w, h) => {
    if (solK === 'paves') { x.fillStyle = '#7a6a5a'; x.fillRect(0, 0, w, h); for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { x.fillStyle = pick(['#b8a48a', '#a8947a', '#c4b094', '#9c8a72']); x.beginPath(); x.ellipse(i * 32 + (j % 2) * 16 + 16, j * 32 + 16, 14, 13, 0, 0, 7); x.fill(); } }
    else if (solK === 'terre') { x.fillStyle = '#e4cc98'; x.fillRect(0, 0, w, h); for (let k = 0; k < 900; k++) { x.fillStyle = pick(['rgba(160,100,50,0.18)', 'rgba(240,200,140,0.25)', 'rgba(120,80,40,0.15)']); x.fillRect(r() * w, r() * h, 2 + r() * 6, 1 + r() * 3); } }
    else if (solK === 'neige') { x.fillStyle = '#e6edf8'; x.fillRect(0, 0, w, h); for (let k = 0; k < 260; k++) { x.fillStyle = pick(['rgba(255,255,255,0.7)', 'rgba(150,170,210,0.22)', 'rgba(120,140,190,0.15)']); x.beginPath(); x.ellipse(r() * w, r() * h, 6 + r() * 22, 3 + r() * 9, 0, 0, 7); x.fill(); }
      for (let k = 0; k < 40; k++) { x.fillStyle = 'rgba(150,120,100,0.2)'; x.fillRect(r() * w, r() * h, 4 + r() * 10, 2 + r() * 3); } }
    else if (solK === 'pierre') { x.fillStyle = '#6a6460'; x.fillRect(0, 0, w, h); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { x.fillStyle = pick(['#a89e92', '#988e84', '#b4aa9c']); x.fillRect(i * 64 + (j % 2) * 32 + 3, j * 64 + 3, 58, 58); } }
    else { x.fillStyle = '#8cb85a'; x.fillRect(0, 0, w, h); for (let k = 0; k < 1200; k++) { x.fillStyle = pick(['rgba(60,110,40,0.25)', 'rgba(180,210,110,0.3)']); x.fillRect(r() * w, r() * h, 2, 4); } }
  });
  const fl = add(new THREE.PlaneGeometry(90, 70), toon({ map: P.tex(solT, 45, 35) }), 0, 0.002, 6, g, NC); fl.rotation.x = -Math.PI / 2;

  // ---------- façade détaillée ----------
  const signT = (txt, bg, fg) => cv(512, 128, (x, w, h) => { x.fillStyle = bg; x.fillRect(0, 0, w, h); x.strokeStyle = fg; x.lineWidth = 8; x.strokeRect(10, 10, w - 20, h - 20);
    x.fillStyle = fg; x.font = `900 ${txt.length > 10 ? 56 : 70}px Montserrat, "DejaVu Sans", sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, w / 2, h / 2 + 4); });
  const wallTex = (col, kind) => cv(256, 256, (x, w, h) => {
    x.fillStyle = col; x.fillRect(0, 0, w, h);
    if (kind === 'bois') { for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? shade(col, -6) : col; x.fillRect(0, i * 32, w, 32); x.fillStyle = shade(col, -28); x.fillRect(0, i * 32, w, 3); } }
    else if (kind === 'pierre') { x.fillStyle = shade(col, -20); x.fillRect(0, 0, w, h); for (let j = 0; j < 6; j++) for (let i = 0; i < 4; i++) { x.fillStyle = shade(col, (r() - 0.5) * 14); x.fillRect(i * 64 + (j % 2) * 32 + 3, j * 43 + 3, 58, 37); } }
    else for (let k = 0; k < 400; k++) { x.fillStyle = `rgba(${r() > 0.5 ? '255,255,255' : '80,50,30'},${r() * 0.06})`; x.fillRect(r() * w, r() * h, 4 + r() * 10, 4 + r() * 10); }
  });
  const glass = M('#3a5a8a'), glassD = M('#2a3a5a');
  const facade = (x, z, yaw, f = {}) => {
    const w = f.w ?? 5, fh = f.etage ?? 3, n = f.etages ?? 2, col = f.col || pick(ST.couleurs), trim = f.liseré || ST.liseré, kind = f.mur || ST.mur;
    const G = new THREE.Group(); G.position.set(x, 0, z); G.rotation.y = (yaw * Math.PI) / 180; g.add(G);
    const H = n * fh, mw = toon({ map: P.tex(wallTex(col, kind), w / 2.5, H / 2.5) }), mt = M(trim);
    add(box(w, H, 1.2), mw, 0, H / 2, -0.6, G, NC);
    add(box(w + 0.2, 0.25, 1.3), mt, 0, 0.12, -0.55, G, NC);                                // socle
    for (let e = 1; e < n; e++) add(box(w + 0.1, 0.16, 1.28), mt, 0, e * fh, -0.56, G, NC); // bandeaux
    // toit
    if (f.toit === 'fronton' || ST.toit === 'fronton') {   // western false front
      add(box(w + 0.1, 2.2, 0.3), mw, 0, H + 1.1, -0.05, G, NC); add(box(w + 0.4, 0.2, 0.5), mt, 0, H + 2.25, -0.05, G, NC);
    } else if (ST.toit === 'creneaux') {
      for (let i = -w / 2 + 0.4; i < w / 2; i += 1.0) add(box(0.6, 0.7, 1.3), mw, i, H + 0.35, -0.55, G, NC);
    } else {
      const rc = f.toitCol || ST.toitCol, rt = toon({ map: P.tex(P.roof(9), w / 2, 1), color: rc });
      const roof = add(box(w + 0.6, 0.3, 2.6), rt, 0, H + 0.55, -0.9, G, NC); roof.rotation.x = -0.5;
      if (r() > 0.4) add(box(0.5, 1.2, 0.5), M('#a8584a'), w * 0.25, H + 1.3, -1.2, G);    // cheminée
    }
    // rez-de-chaussée : porte + vitrine ou fenêtre
    const door = M(f.porte || pick(ST.portes)), dx = f.porteX ?? (r() > 0.5 ? -w / 2 + 1.0 : w / 2 - 1.0);
    add(box(1.2, 2.3, 0.15), door, dx, 1.15 + 0.25, 0.02, G); add(box(1.4, 0.14, 0.25), mt, dx, 2.62, 0.05, G);
    add(box(0.9, 0.05, 0.06), M('#271925'), dx, 1.9, 0.1, G); add(new THREE.SphereGeometry(0.06, 8, 6), M('#e8c05a'), dx + 0.4, 1.3, 0.12, G);
    const vx = dx < 0 ? 0.8 : -0.8, vw = Math.min(2.4, w - 2.6);
    if (f.vitrine ?? ST.vitrines) {
      add(box(vw, 1.5, 0.1), glass, vx, 1.4, 0.0, G); add(box(vw + 0.2, 0.16, 0.3), mt, vx, 0.6, 0.06, G); add(box(vw + 0.2, 0.14, 0.2), mt, vx, 2.2, 0.04, G);
      for (let i = 0; i < 4; i++) add(box(0.22, 0.3 + r() * 0.3, 0.2), M(pick(['#e8483a', '#ffd23a', '#3f9ad8', '#f4f1e6', '#7cc043'])), vx - vw / 2 + 0.35 + i * (vw - 0.5) / 3, 0.85, 0.1, G);
    } else win(G, vx, 1.0, 1.1, 1.3, trim);
    // étages : fenêtres avec volets, jardinières, balcon
    for (let e = 1; e < n; e++) {
      const y = e * fh + 0.55, nw = Math.max(1, Math.floor(w / 1.9));
      for (let i = 0; i < nw; i++) { const wx = -w / 2 + (i + 0.5) * (w / nw); win(G, wx, y, 0.95, 1.45, trim, true); }
      if (f.balcon ?? r() > 0.55) { add(box(w * 0.6, 0.1, 0.7), mt, 0, y - 0.05, 0.35, G); for (let k = -w * 0.3; k <= w * 0.3 + 0.01; k += 0.22) add(box(0.04, 0.8, 0.04), M('#271925'), k, y + 0.35, 0.68, G); add(box(w * 0.6, 0.06, 0.06), M('#271925'), 0, y + 0.75, 0.68, G); }
    }
    // enseigne + auvent
    if (f.enseigne) { const st = new THREE.MeshBasicMaterial({ map: P.tex(signT(f.enseigne, f.enseigneFond || ST.enseigneFond, f.enseigneTexte || '#271925')) });
      const sw = Math.min(w - 0.6, 0.38 * f.enseigne.length + 1.4); add(box(sw + 0.16, 0.86, 0.12), M('#271925'), 0, 2.95, 0.05, G); add(new THREE.PlaneGeometry(sw, 0.72), st, 0, 2.95, 0.12, G, NC); }
    if (f.auvent ?? ST.auvents) { const aT = cv(128, 64, (x, ww, hh) => { const [c1, c2] = f.auventCol || pick(ST.auventsCol); for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? c1 : c2; x.fillRect(i * 16, 0, 16, hh); } });
      const aw = add(box(vw + 0.6, 0.06, 1.2), toon({ map: P.tex(aT) }), vx, 2.45, 0.6, G); aw.rotation.x = 0.35;
      for (let i = 0; i < 6; i++) add(box((vw + 0.6) / 6 - 0.02, 0.16, 0.04), M((f.auventCol || ST.auventsCol[0])[i % 2]), vx - (vw + 0.6) / 2 + (i + 0.5) * (vw + 0.6) / 6, 2.17, 1.15, G, NC); }
    if (f.porche ?? ST.porches) {   // western porch: roof on posts + plank floor
      add(box(w, 0.12, 2.0), M('#8a5a34'), 0, 0.18, 1.0, G); add(box(w + 0.2, 0.12, 2.2), M('#7a4a2a'), 0, 2.9, 1.05, G);
      for (const px of [-w / 2 + 0.15, 0, w / 2 - 0.15]) add(box(0.16, 2.8, 0.16), M('#6a4428'), px, 1.5, 1.95, G);
      add(box(w, 0.08, 0.08), M('#5a3420'), 0, 1.0, 1.95, G);
    }
    return G;
  };
  function win(G, x, y, w, h, trim, volets = false) {
    const mt = M(trim); add(box(w, h, 0.08), glassD, x, y + h / 2, 0.0, G); add(box(0.06, h, 0.1), mt, x, y + h / 2, 0.04, G); add(box(w, 0.06, 0.1), mt, x, y + h * 0.6, 0.04, G);
    add(box(w + 0.2, 0.12, 0.2), mt, x, y + h + 0.06, 0.06, G); add(box(w + 0.3, 0.1, 0.3), mt, x, y - 0.05, 0.12, G);
    if (volets) { const vc = M(ST.volets ? pick(ST.volets) : trim); for (const s of [-1, 1]) { const v = add(box(w * 0.5, h, 0.06), vc, x + s * (w * 0.75 + 0.02), y + h / 2, 0.06, G); }
      if (ST.jardinieres) { add(box(w + 0.1, 0.22, 0.26), M('#8a4a2a'), x, y + 0.06, 0.2, G); for (let i = 0; i < 4; i++) add(new THREE.SphereGeometry(0.09, 6, 5), M(pick(['#e8483a', '#ff8fb8', '#ffd23a', '#ffffff'])), x - w / 2 + 0.15 + i * (w - 0.3) / 3, y + 0.26, 0.24, G, NC); } }
  }

  // ---------- pose de modèles ----------
  const put = (n, x, z, op = {}) => MK.put(n, x, op.y || 0, z, { parent: g, ...op });
  const flame = (x, y, z, col = '#ffb060', I = 5) => { const L = new THREE.PointLight(col, I, 8, 2); L.position.set(x, y, z); g.add(L); lights.push({ L, I0: I }); flames.push(L); };
  const lampadaire = (x, z, col = '#271925') => { add(new THREE.CylinderGeometry(0.07, 0.1, 3.4, 8), M(col), x, 1.7, z, g); add(box(0.5, 0.5, 0.5), M('#f6e6a0'), x, 3.55, z, g); add(new THREE.ConeGeometry(0.42, 0.35, 4), M(col), x, 3.95, z, g).rotation.y = Math.PI / 4; };
  const fanions = (x0, x1, y, z, cols) => { const n = Math.round(Math.abs(x1 - x0) / 0.6); add(new THREE.CylinderGeometry(0.012, 0.012, Math.abs(x1 - x0), 4), M('#271925'), (x0 + x1) / 2, y, z, g, NC).rotation.z = Math.PI / 2;
    for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, xx = x0 + (x1 - x0) * t, sag = -0.5 * Math.sin(Math.PI * t), m = add(new THREE.ConeGeometry(0.2, 0.42, 3), M(cols[i % cols.length]), xx, y + sag - 0.2, z, g, NC); m.rotation.x = Math.PI; } };
  // background: distant rooftops / hills so the sky above the facades is never empty
  const fond = (kind) => {
    if (kind === 'mesas') { for (let i = 0; i < 9; i++) { const w = 10 + r() * 14, h = 12 + r() * 10; add(box(w, h, 8), M(pick(['#c8743a', '#b8643a', '#d88a4a', '#a8543a'])), -52 + i * 13 + r() * 4, h / 2 - 1, -34 - r() * 10, g, NC); add(box(w + 1.5, 1.2, 9), M('#8a4a2a'), -52 + i * 13 + 0.5, h - 1.2, -34 - 1, g, NC); } }
    else if (kind === 'mer') { const sea = add(new THREE.PlaneGeometry(200, 120), M('#3a8ac8'), 0, -0.4, 50, g, NC); sea.rotation.x = -Math.PI / 2; }
    else { for (let i = 0; i < 14; i++) { const w = 5 + r() * 4, h = 8 + r() * 7; const b = add(box(w, h, 5), M(pick(ST.couleurs)), -36 + i * 5.6, h / 2, -22 - r() * 6, g, NC); add(box(w + 0.4, 0.6, 5.4), M(ST.toitCol || '#b8584a'), b.position.x, h + 0.3, b.position.z, g, NC); }
      for (let i = 0; i < 6; i++) add(new THREE.SphereGeometry(10 + r() * 6, 10, 8), M(pick(['#7aa64c', '#86ad60'])), -60 + i * 24, -4, -45, g, NC); }
  };
  /** fill the frame edges near the camera (wide shots never show a bare ground): props on both sides at z 2..7, |x| 5..10 */
  const bords = (kinds) => { for (const [x, z] of [[-6.5, 3.2], [-8.6, 5.6], [6.8, 3.6], [8.8, 6.2], [-9.8, 1.0], [10.0, 1.4]]) { const n = pick(kinds), op = { yaw: r() * 360, s: n.includes('barrel_large') || n.includes('crates') ? 0.6 : n.includes('crate_') ? 0.45 : 0.85 }; put(n, x + (r() - 0.5), z + (r() - 0.5), op); } };
  const K = { facade, put, flame, lampadaire, fanions, fond, bords, add, box, M, r, pick, g, THREE, P, ctx };
  const spots = ST.build(K, MK, o) || {};
  const L = (p) => [at[0] + p[0], (at[1] || 0) + (p[1] || 0), at[2] + p[2]];
  const SPOTS = { centre: L([0, 0, 0]), gauche: L([-1.1, 0, 0.4]), droite: L([1.1, 0, 0.4]), fond: L([0, 0, -4.5]) };
  for (const [k, v] of Object.entries(spots)) SPOTS[k] = L(v);
  const state = (S = {}, f = 0) => { const on = S.lampes ?? 1; lights.forEach(({ L: li, I0 }, i) => { li.intensity = I0 * on * (flames.includes(li) ? 1 + 0.12 * Math.sin(f * 0.9 + i * 2) : 1); }); };
  return { SPOTS, group: g, clouds: [], state, put, facade };
}

// ---------- styles ----------
const STYLES = {
  village: {
    sol: 'paves', mur: 'enduit', liseré: '#fff4e0', toitCol: '#c8644a', vitrines: true, auvents: true, jardinieres: true,
    couleurs: ['#f2c14e', '#f4a6a0', '#8fd3c7', '#a8c8f0', '#f6d8a8', '#e8846a'], volets: ['#2f6f8f', '#3f9a6a', '#2c8c86', '#c8463a'],
    portes: ['#2f4f7f', '#7a3a2a', '#2c6a5a'], auventsCol: [['#e8483a', '#fff4e0'], ['#2f6f8f', '#fff4e0'], ['#3f9a6a', '#fff4e0']], enseigneFond: '#fff4e0',
    build(K, MK, o) {
      const E = o.enseignes || ['BOULANGERIE', 'CAFÉ', 'ÉPICERIE', 'MAIRIE'];
      [-10.2, -5.1, 0, 5.1, 10.2].forEach((x, i) => K.facade(x, -9, 0, { w: 5.0, etages: i === 2 ? 3 : 2 + (i % 2), enseigne: E[i % E.length] }));
      for (const [z, s] of [[-4.5, -1], [0.6, -1], [-4.5, 1], [0.6, 1]]) K.facade(s * 13, z, s * -90, { w: 5.0, etages: 2 });
      K.fond('toits');
      // terrasse de café (gauche), fontaine (droite), étals, tonneaux
      for (const [x, z] of [[-6.2, -5.8], [-4.2, -5.6]]) { const t = K.put('donjon/table_small', x, z, { paint: '#2f6f8f' }); K.put('meubles/chair_C', x - 0.6, z + 0.2, { yaw: 60 }); K.put('meubles/chair_C', x + 0.6, z + 0.2, { yaw: -60 }); K.put('cuisine/bowl_small', x, z, { y: 0.84, s: 0.6 });
        K.add(new K.THREE.CylinderGeometry(0.04, 0.04, 2.4, 6), K.M('#f4f1e6'), x, 1.2, z, K.g); K.add(new K.THREE.ConeGeometry(1.1, 0.5, 8), K.M(x < -5 ? '#e8483a' : '#ffd23a'), x, 2.45, z, K.g); }
      const fx = 6.0, fz = -5.4; K.add(new K.THREE.CylinderGeometry(1.4, 1.5, 0.6, 16), K.M('#c8b8a0'), fx, 0.3, fz, K.g); K.add(new K.THREE.CylinderGeometry(1.25, 1.25, 0.05, 16), K.M('#5aa8e0'), fx, 0.58, fz, K.g, { cast: false });
      K.add(new K.THREE.CylinderGeometry(0.22, 0.3, 1.6, 10), K.M('#b8a890'), fx, 1.2, fz, K.g); K.add(new K.THREE.SphereGeometry(0.45, 12, 8), K.M('#c8b8a0'), fx, 2.1, fz, K.g);
      K.put('cuisine/crate_tomatoes', 2.6, -6.4, { s: 0.45 }); K.put('cuisine/crate_carrots', 3.5, -6.4, { s: 0.45 }); K.put('cuisine/crate_lettuce', 3.05, -6.4, { s: 0.45, y: 0.38 });
      K.put('donjon/barrel_small', -2.6, -6.6, { s: 0.9 }); K.put('donjon/barrel_small', -1.9, -6.9, { s: 0.8 }); K.put('donjon/box_small', 9.6, -6.6, { s: 0.8 });
      for (const x of [-8.6, 8.6]) K.lampadaire(x, -4.2);
      K.fanions(-10, 10, 5.6, -5.2, ['#e8483a', '#ffd23a', '#2f6f8f', '#3f9a6a', '#ffffff']);
      K.put('meubles/cactus_medium_B', -11.4, -6.6, { s: 1.4 }); K.put('meubles/cactus_medium_A', 11.4, -6.6, { s: 1.4 });
      K.bords(['donjon/barrel_small', 'cuisine/crate_tomatoes', 'donjon/box_small', 'cuisine/crate_carrots', 'meubles/cactus_medium_A']); K.lampadaire(-7.4, 4.6); K.lampadaire(7.6, 4.8);
      return { terrasse: [-5.2, 0, -4.2], fontaine: [6.0, 0, -3.4], marche: [3.0, 0, -4.8] };
    },
  },
  noel: {   // marché de Noël : place enneigée, façades colorées aux toits blancs, sapins, grand sapin illuminé, guirlandes, tonneaux, caisses (Pourkoipa original)
    sol: 'neige', mur: 'enduit', liseré: '#fff4e0', toitCol: '#f0f4fb', vitrines: true, auvents: false, jardinieres: false,
    couleurs: ['#e8846a', '#f2c14e', '#8fd3c7', '#f4a6a0', '#a8c8f0', '#f6d8a8'], volets: ['#2f6f8f', '#c8463a', '#2c8c86'],
    portes: ['#7a3a2a', '#2f4f7f', '#2c6a5a'], enseigneFond: '#fff4e0',
    build(K, MK, o) {
      const E = o.enseignes || ['BOULANGERIE', 'LIBRAIRIE', 'MAIRIE', 'FLEURISTE', 'CAFÉ'];
      [-10.2, -5.1, 0, 5.1, 10.2].forEach((x, i) => K.facade(x, -9, 0, { w: 5.0, etages: i === 2 ? 3 : 2 + (i % 2), enseigne: E[i % E.length] }));
      for (const [z, s] of [[-4.5, -1], [0.6, -1], [-4.5, 1], [0.6, 1]]) K.facade(s * 13, z, s * -90, { w: 5.0, etages: 2 });
      // collines blanches au loin
      for (let i = 0; i < 6; i++) K.add(new K.THREE.SphereGeometry(12 + K.r() * 6, 12, 8), K.M(i % 2 ? '#f2f6fc' : '#dfe8f6'), -62 + i * 25, -4, -48, K.g, { cast: false });
      const fir = (x, z, sc = 1, bauble = true) => { const h = 2.4 * sc;
        K.add(new K.THREE.CylinderGeometry(0.16 * sc, 0.2 * sc, 0.7 * sc, 7), K.M('#5a3a22'), x, 0.35 * sc, z, K.g);
        for (let i = 0; i < 3; i++) { const rr = (1.25 - i * 0.32) * sc, y = (0.7 + i * 0.85) * sc;
          K.add(new K.THREE.ConeGeometry(rr, 1.35 * sc, 9), K.M('#2f6a4a'), x, y + 0.65 * sc, z, K.g);
          K.add(new K.THREE.ConeGeometry(rr * 0.78, 0.62 * sc, 9), K.M('#f4f8ff'), x, y + 1.0 * sc, z, K.g, { cast: false }); }
        if (bauble) for (let i = 0; i < 7; i++) { const a = i * 2.4, y = (0.9 + (i % 4) * 0.55) * sc, rr = (1.0 - (i % 4) * 0.25) * sc * 0.7;
          K.add(new K.THREE.SphereGeometry(0.1 * sc, 6, 5), new K.THREE.MeshBasicMaterial({ color: ['#e8483a', '#ffd23a', '#ffffff'][i % 3] }), x + Math.cos(a) * rr, y, z + Math.sin(a) * rr + 0.1 * sc, K.g, { cast: false }); } };
      // le grand sapin illuminé au milieu du fond
      fir(0, -6.6, 2.5); K.add(new K.THREE.OctahedronGeometry(0.4, 0), new K.THREE.MeshBasicMaterial({ color: '#ffe27a' }), 0, 8.7, -6.6, K.g, { cast: false });
      for (const [x, z, sc] of [[-8.6, -6.4, 1.3], [8.8, -6.2, 1.5], [-12, -2, 1.6], [12.2, -1, 1.4], [-7.4, 5.4, 1.0], [7.8, 5.8, 1.1], [-10.6, 3.2, 1.2], [10.8, 3.8, 1.3]]) fir(x, z, sc);
      // petits chalets au loin, de chaque côté du sapin
      for (const x of [-5.4, -3.0, 3.0, 5.4]) { K.add(K.box(1.8, 1.0, 1.0), K.M('#a8683a'), x, 0.5, -5.2, K.g); K.add(K.box(2.1, 0.12, 1.5), K.M(x < 0 ? '#d8321f' : '#2f6f8f'), x, 2.0, -5.3, K.g); K.add(K.box(0.1, 1.0, 0.1), K.M('#6a4428'), x - 0.85, 1.5, -4.8, K.g); K.add(K.box(0.1, 1.0, 0.1), K.M('#6a4428'), x + 0.85, 1.5, -4.8, K.g);
        K.put('donjon/barrel_small', x + 0.3, -4.6, { s: 0.6 }); K.add(K.box(2.1, 0.1, 1.5), K.M('#f4f8ff'), x, 2.1, -5.3, K.g, { cast: false }); }
      for (const x of [-8.6, 8.6]) K.lampadaire(x, -4.2);
      K.put('donjon/barrel_small', -2.6, -6.6, { s: 0.9 }); K.put('donjon/crates_stacked', 2.6, -6.9, { s: 0.7 }); K.put('donjon/barrel_large', -9.8, -6.6, { s: 0.6 }); K.put('donjon/box_small', 9.8, -6.6, { s: 0.8 });
      const bulbs = (x0, x1, y, z, n = 18) => { for (let i = 0; i < n; i++) { const t = i / (n - 1), sag = -0.7 * Math.sin(Math.PI * t); K.add(new K.THREE.SphereGeometry(0.08, 6, 5), new K.THREE.MeshBasicMaterial({ color: ['#ffe08a', '#ffb060', '#fff2c0'][i % 3] }), x0 + (x1 - x0) * t, y + sag, z, K.g, { cast: false }); } };
      bulbs(-9, 9, 5.4, -5.0, 30); bulbs(-9, 0, 4.4, -8.0, 16); bulbs(0, 9, 4.4, -8.0, 16);
      K.bords(['donjon/barrel_small', 'cuisine/crate_potatoes', 'donjon/box_small', 'donjon/crates_stacked']);
      return { sapin: [0, 0, -6.6], marche: [3.0, 0, -4.8] };
    },
  },
  rue: {   // rue de ville avec trottoirs : façades de commerces au fond (z = -9) et en face (z = +1,2, tournées vers -z), lampadaires, bancs, pots, tonneaux (Pourkoipa original)
    sol: 'paves', mur: 'enduit', liseré: '#fff4e0', toitCol: '#b8584a', vitrines: true, auvents: true, jardinieres: true,
    couleurs: ['#f2c14e', '#f4a6a0', '#8fd3c7', '#a8c8f0', '#f6d8a8', '#e8846a'], volets: ['#2f6f8f', '#3f9a6a', '#2c8c86', '#c8463a'],
    portes: ['#2f4f7f', '#7a3a2a', '#2c6a5a'], auventsCol: [['#e8483a', '#fff4e0'], ['#2f6f8f', '#fff4e0']], enseigneFond: '#fff4e0',
    build(K, MK, o) {
      const E = o.enseignes || ['CAFÉ', 'BOULANGERIE', 'FLEURISTE', 'PHARMACIE'], C = o.couleurs || [];
      [[-9.8, 5.0], [-3.4, 6.2], [2.9, 5.0], [8.2, 5.4]].forEach(([x, w], i) => K.facade(x, -9, 0, { w, etages: 2 + (i % 2), enseigne: E[i % E.length], col: C[i], porteX: o.portes?.[i] }));
      [[-8.0, 5.0, 'LIBRAIRIE'], [-1.5, 6.0, o.enseigneFace || 'LIVRAISONS'], [5.0, 5.0, 'ÉPICERIE']].forEach(([x, w, e], i) => K.facade(x, 1.2, 180, { w, etages: 2, enseigne: e, col: o.couleursFace?.[i], porteX: i === 1 ? (o.porteFace ?? -1.6) : undefined }));
      K.fond('toits');
      for (const x of [-11.5, -0.6, 7.2]) K.lampadaire(x, -6.6);
      K.put('donjon/barrel_small', -6.9, -8.0, { y: 0.14, s: 0.8 }); K.put('donjon/barrel_small', 0.4, -8.0, { y: 0.14, s: 0.7 }); K.put('donjon/crates_stacked', 6.4, -7.8, { y: 0.14, s: 0.6 });
      K.put('meubles/chair_stool', -8.2, -7.6, { y: 0.14 }); K.put('meubles/cactus_medium_A', -12.2, -7.8, { y: 0.14, s: 1.2 }); K.put('meubles/cactus_small_A', 10.4, -7.8, { y: 0.14, s: 1.2 });
      K.put('donjon/barrel_large', -12.0, 0.2, { y: 0.14, s: 0.55 }); K.put('donjon/box_small', 8.8, 0.2, { y: 0.14, s: 0.8 }); K.put('meubles/chair_stool', -4.6, 0.0, { y: 0.14 });
      K.lampadaire(-5.4, -0.6); K.lampadaire(3.0, -0.6);
      K.fanions(-10, 6, 5.4, -4.2, ['#e8483a', '#ffd23a', '#2f6f8f', '#3f9a6a', '#ffffff']);
      return { trottoir: [-3.4, 0.14, -7.2], route: [0, 0, -3.7], face: [-1.5, 0.14, 0.2] };
    },
  },
  western: {
    sol: 'terre', mur: 'bois', liseré: '#f4e2b8', toit: 'fronton', vitrines: true, porches: true,
    couleurs: ['#b8403a', '#ece4cc', '#4a8ab0', '#f2c14e', '#5a9a7a', '#8a5a34'], portes: ['#5a3420', '#2f4f7f'], enseigneFond: '#f4e2b8',
    build(K, MK, o) {
      const E = o.enseignes || ['SALOON', 'BANQUE', 'SHÉRIF', 'HÔTEL', 'BAZAR'];
      [-10.4, -5.2, 0, 5.2, 10.4].forEach((x, i) => K.facade(x, -9, 0, { w: 5.1, etages: i === 1 ? 1 : 2, etage: 3.4, enseigne: E[i % E.length] }));
      for (const [z, s] of [[-3.6, -1], [1.8, -1], [-3.6, 1], [1.8, 1]]) K.facade(s * 13.4, z, s * -90, { w: 5.2, etages: 2, etage: 3.2 });
      K.fond('mesas');
      for (const x of [-7.0, -2.8, 3.4, 8.2]) { K.put('donjon/barrel_large', x, -6.2, { s: 0.55 }); }
      K.put('donjon/barrel_small_stack', 6.6, -6.4, { s: 0.8 }); K.put('donjon/crates_stacked', -9.6, -6.3, { s: 0.7 }); K.put('donjon/box_small', 1.2, -6.4, { s: 0.7 });
      // abreuvoir + barre d'attache
      K.add(K.box(2.4, 0.6, 0.7), K.M('#7a4a2a'), -4.8, 0.3, -5.3, K.g); K.add(K.box(2.2, 0.05, 0.5), K.M('#5aa8e0'), -4.8, 0.58, -5.3, K.g, { cast: false });
      K.add(K.box(3.2, 0.12, 0.12), K.M('#6a4428'), 5.4, 1.0, -5.0, K.g); for (const x of [3.9, 6.9]) K.add(K.box(0.14, 1.0, 0.14), K.M('#6a4428'), x, 0.5, -5.0, K.g);
      for (const [x, z, s] of [[-11.6, -5.8, 2.2], [11.4, -4.2, 2.6], [-12.0, 4.0, 2.0], [12.2, 5.0, 2.4]]) K.put('meubles/cactus_medium_A', x, z, { s });
      K.put('donjon/table_small', 9.6, -6.2, { s: 0.9 }); K.put('donjon/bottle_A_labeled_brown', 9.6, -6.2, { y: 0.77, s: 0.8 });
      K.bords(['donjon/barrel_small', 'donjon/barrel_large', 'donjon/box_small', 'meubles/cactus_medium_A', 'donjon/crates_stacked']); for (const [x, z, sc] of [[-7.6, 4.4, 2.4], [8.2, 5.2, 2.8]]) K.put('meubles/cactus_medium_B', x, z, { s: sc });
      return { saloon: [-10.4, 0, -6.0], rue: [0, 0, 1.0], porche: [0, 0, -6.6] };
    },
  },
  port: {
    sol: 'pierre', mur: 'enduit', liseré: '#ffffff', toitCol: '#3a4a6a', vitrines: false, auvents: false, jardinieres: false,
    couleurs: ['#e8483a', '#f2c14e', '#2f8fb0', '#3f9a6a', '#f4f1e6', '#e88a3a'], volets: ['#2f4f7f', '#ffffff'], portes: ['#2f4f7f', '#7a3a2a'], enseigneFond: '#ffffff',
    build(K, MK, o) {
      const E = o.enseignes || ['CAPITAINERIE', 'POISSONS', 'AUBERGE'];
      [-10.2, -5.1, 0, 5.1, 10.2].forEach((x, i) => K.facade(x, -9, 0, { w: 5.0, etages: 2 + (i % 2), enseigne: i % 2 ? E[(i >> 1) % E.length] : undefined, auvent: i === 2, auventCol: ['#2f6f8f', '#ffffff'] }));
      K.fond('mer');
      // quai : bord de pierre vers l'eau à z = +6, bittes, bateaux
      K.add(K.box(60, 0.5, 0.8), K.M('#9a8e80'), 0, 0.0, 6.2, K.g, { cast: false });
      for (const x of [-8, -3, 3, 8]) { K.add(new K.THREE.CylinderGeometry(0.22, 0.26, 0.6, 10), K.M('#2f3440'), x, 0.3, 5.4, K.g); K.add(new K.THREE.SphereGeometry(0.26, 10, 6), K.M('#2f3440'), x, 0.62, 5.4, K.g); }
      for (const [x, c] of [[-6, '#e8483a'], [5, '#2f8fb0']]) { const b = new K.THREE.Group(); b.position.set(x, -0.3, 9); K.g.add(b);
        K.add(K.box(4.4, 0.8, 1.6), K.M(c), 0, 0.2, 0, b); K.add(K.box(4.6, 0.12, 1.8), K.M('#f4ecd8'), 0, 0.64, 0, b); K.add(K.box(0.12, 3.4, 0.12), K.M('#5a3b22'), 0.4, 2.3, 0, b);
        K.add(new K.THREE.PlaneGeometry(1.7, 2.4), K.toonSide ? K.toonSide : K.M('#f4ecd8'), 1.3, 2.4, 0, b).rotation.y = 0.2; }
      for (const [x, z] of [[-9.6, -6.4], [-8.2, -6.6], [9.4, -6.4]]) K.put('donjon/barrel_large', x, z, { s: 0.55 });
      K.put('donjon/crates_stacked', -3.0, -6.4, { s: 0.75 }); K.put('donjon/box_large', 3.4, -6.6, { s: 0.8 }); K.put('donjon/box_small', 4.4, -6.3, { s: 0.7 });
      K.put('donjon/barrel_small_stack', 7.0, -6.6, { s: 0.85 }); K.put('donjon/trunk_large_B', -6.0, -6.6, { s: 0.8 });
      for (const x of [-7.6, 7.6]) K.lampadaire(x, -4.4, '#2f4f7f');
      K.fanions(-10, 10, 5.4, -5.4, ['#2f6f8f', '#ffffff', '#e8483a']);
      K.bords(['donjon/barrel_small', 'donjon/box_small', 'donjon/barrel_large', 'donjon/crates_stacked', 'donjon/trunk_small_A']);
      return { quai: [0, 0, 3.8], bateau: [-6, 0, 5.2] };
    },
  },
  quartier: {   // rue d'un quartier ouvrier au bord d'un port (1900-1920) : briques, ocres, bleu ardoise ; centre libre (x -9..9), façades au fond écartées (x = ±15, ±20)
    sol: 'paves', mur: 'enduit', liseré: '#f1e6cc', toitCol: '#5a4a5a', vitrines: false, auvents: true, jardinieres: false, balcons: true,
    couleurs: ['#b4553a', '#d9a45a', '#5a7aa0', '#e8d8b0', '#4a9a90', '#c8743a'], volets: ['#2f4f7f', '#2c6a5a', '#7a3a2a'], portes: ['#2f4f7f', '#7a3a2a', '#2c6a5a'],
    auventsCol: [['#2f6f8f', '#fff4e0'], ['#b8403a', '#fff4e0']], enseigneFond: '#f4e8c8',
    build(K, MK, o) {
      const E = o.enseignes || ['ÉPICERIE', 'BARBIER', 'LAITERIE', 'TAVERNE'];
      [-20.4, -15.3, 15.3, 20.4].forEach((x, i) => K.facade(x, -9, 0, { w: 5.0, etages: 2 + (i % 3), enseigne: E[i % E.length] }));
      for (const z of [-3, 3, 9]) K.facade(-17, z, 90, { w: 5.0, etages: 3 - (z > 5 ? 1 : 0), enseigne: z === 3 ? E[1] : undefined });
      K.facade(14.5, -3, -90, { w: 5.0, etages: 3, enseigne: E[0] });
      K.fond('toits');
      for (const [x, z] of [[-6.4, -4.6], [6.2, -5.0], [-3.2, 7.4], [8.2, 8.2]]) K.lampadaire(x, z);
      K.put('donjon/barrel_large', -7.4, -5.2, { s: 0.6 }); K.put('donjon/barrel_small_stack', 7.4, -4.8, { s: 0.8 }); K.put('donjon/crates_stacked', -8.4, -2.0, { s: 0.7 });
      K.put('donjon/box_large', 9.0, -1.6, { s: 0.8 }); K.put('donjon/box_small', 9.8, -1.2, { s: 0.7 }); K.put('donjon/barrel_small', -8.6, 4.2, { s: 0.9 });
      K.fanions(-15, -12, 5.6, -5.6, ['#e8483a', '#ffd23a', '#2f6f8f']);
      K.bords(['donjon/barrel_small', 'donjon/box_small', 'donjon/barrel_large', 'donjon/crates_stacked', 'cuisine/crate_potatoes']);
      return { rue: [0, 0, 2] };
    },
  },
  chateau: {
    sol: 'pierre', mur: 'pierre', liseré: '#6a6a7a', toit: 'creneaux', vitrines: false, auvents: false, jardinieres: false,
    couleurs: ['#a8aab8', '#9a9cac', '#b4b4c2'], volets: ['#2f4f7f', '#b8322f'], portes: ['#6a4428'], enseigneFond: '#e8d8b0',
    build(K, MK, o) {
      [-10.2, -5.1, 0, 5.1, 10.2].forEach((x, i) => K.facade(x, -9, 0, { w: 5.0, etages: i === 2 ? 4 : 3, etage: 2.6 }));
      for (const [z, s] of [[-4.5, -1], [0.6, -1], [-4.5, 1], [0.6, 1]]) K.facade(s * 13, z, s * -90, { w: 5.0, etages: 2, etage: 2.6 });
      K.fond('toits');
      for (const [x, c] of [[-7.6, 'red'], [-2.6, 'blue'], [2.6, 'yellow'], [7.6, 'red']]) K.put(`donjon/banner_patternA_${c}`, x, -8.2, { y: 3.4, s: 0.9 });
      for (const x of [-5.1, 0, 5.1]) { K.put('donjon/torch_mounted', x, -8.4, { y: 2.0 }); K.flame(x, 2.9, -8.0, '#ff9a40', 5); }
      // puits, charrette (faite main), râtelier, tonneaux, caisses
      const px = 5.6, pz = -5.0; K.add(new K.THREE.CylinderGeometry(1.0, 1.0, 0.9, 14), K.M('#a8a090'), px, 0.45, pz, K.g); K.add(new K.THREE.CylinderGeometry(0.85, 0.85, 0.05, 14), K.M('#2a3a5a'), px, 0.9, pz, K.g, { cast: false });
      for (const s of [-1, 1]) K.add(K.box(0.12, 1.8, 0.12), K.M('#6a4428'), px + s * 0.9, 1.4, pz, K.g); K.add(K.box(2.0, 0.12, 0.14), K.M('#6a4428'), px, 2.3, pz, K.g); K.add(new K.THREE.ConeGeometry(1.4, 0.8, 4), K.M('#8a4a2a'), px, 2.8, pz, K.g).rotation.y = Math.PI / 4;
      const cart = new K.THREE.Group(); cart.position.set(-6.2, 0, -5.4); K.g.add(cart); K.add(K.box(2.4, 0.5, 1.4), K.M('#9a6a3e'), 0, 0.9, 0, cart);
      for (const s of [-1, 1]) { const w = K.add(new K.THREE.CylinderGeometry(0.55, 0.55, 0.12, 14), K.M('#5a3420'), 0.4, 0.55, s * 0.78, cart); w.rotation.x = Math.PI / 2; }
      K.put('cuisine/crate_potatoes', -6.6, -5.4, { s: 0.4, y: 1.15 }); K.put('donjon/sword_shield', 0, -8.3, { y: 1.2, s: 0.9 });
      K.put('donjon/barrel_large', 9.4, -6.6, { s: 0.6 }); K.put('donjon/box_stacked', -10.0, -6.8, { s: 0.55 }); K.put('donjon/keg', 2.6, -6.8, { s: 0.6 });
      K.bords(['donjon/barrel_small', 'donjon/box_small', 'donjon/barrel_large', 'donjon/keg', 'donjon/crates_stacked']); for (const [x, z] of [[-7.0, 4.2], [7.2, 4.6]]) { K.put('donjon/column', x, z, { s: 1.6 }); K.put('donjon/torch_lit', x, z, { y: 1.85 }); K.flame(x, 3.0, z, '#ff9a40', 4); }
      return { puits: [5.6, 0, -3.4], charrette: [-6.2, 0, -3.8], porte: [0, 0, -6.6] };
    },
  },
};
export const STYLES_EXTERIEUR = Object.keys(STYLES);
