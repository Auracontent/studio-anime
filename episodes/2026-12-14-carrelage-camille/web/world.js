// Monde de « Carrelage de Camille » (Vie quotidienne) : la terrasse du café de madame Rossi en chantier (deux moitiés de carrelage,
// la grille d'évacuation au coin, façade du café, tables empilées, carreaux, seaux) + un petit plateau d'explication (x ~ 30 : planche penchée / assiette plate).
// Animé par S : ball (bx, bz, br), lv (niveau : lvX, lvZ, bub), sign (signX, signZ), chair, burger, lake (0..1), flow (0..1), door (0..1), drop (0..1), fill (0..1).
import { loadModels } from '../models.js';
export const DECK = 0;
export const G = [-2.9, 0.85];            // la grille d'évacuation (le plant)
export const DEMO = [30, 0, 0];
export const XL = -3.8, XR = 3.8, ZF = 1.6, ZB = -5.9;   // la terrasse
export const DOORP = [3.2, -5.95];
export async function buildWorld(ctx) {
  const { THREE, P, world, add, box, toon } = ctx;
  const NC = { cast: false };
  const MK = await loadModels(ctx);
  const M = (c, o = {}) => toon({ color: c, ...o });
  const BAS = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const grp = (x, y, z, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const cyl = (rt, rb, h, mat, x, y, z, parent, seg = 16, o = {}) => add(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z, parent, o);
  const sph = (r, mat, x, y, z, parent, o = {}) => add(new THREE.SphereGeometry(r, 14, 10), mat, x, y, z, parent, o);
  const FONT = '900 SZpx Montserrat, "DejaVu Sans", sans-serif';
  const font = (s) => FONT.replace('SZ', s);
  const smooth = (t) => t * t * (3 - 2 * t);
  const put = (n, x, y, z, o) => MK.put(n, x, y, z, o);
  const k = (v, d = 0) => (v === undefined ? d : v);

  // ---------- sol : pavés de la place ----------
  const pav = cv(256, 256, (x, w, h) => { x.fillStyle = '#8a7a6a'; x.fillRect(0, 0, w, h); for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { x.fillStyle = ['#c4b094', '#b8a48a', '#d0bc9e', '#a8947a'][(i * 3 + j * 5) % 4]; x.beginPath(); x.ellipse(i * 32 + (j % 2) * 16 + 16, j * 32 + 16, 14, 13, 0, 0, 7); x.fill(); } });
  const gr = add(new THREE.PlaneGeometry(120, 90), toon({ map: P.tex(pav, 60, 45) }), 0, 0, -10, world, NC); gr.rotation.x = -Math.PI / 2;
  // ---------- les deux moitiés du carrelage ----------
  const T1 = '#d8643a', T2 = '#f1e2bc';
  const half = (rot, wm) => cv(Math.round(wm * 200), Math.round((ZF - ZB) * 200), (x, w, h) => {
    x.fillStyle = '#6a5a4a'; x.fillRect(0, 0, w, h); x.save(); x.translate(w / 2, h / 2); x.rotate(rot); const s = 90, N = 22;
    for (let i = -N; i < N; i++) for (let j = -N; j < N; j++) { x.fillStyle = (i + j) & 1 ? T1 : T2; x.fillRect(i * s + 2, j * s + 2, s - 4, s - 4); x.fillStyle = 'rgba(255,255,255,0.18)'; x.fillRect(i * s + 2, j * s + 2, s - 4, 6); }
    x.restore(); for (let n = 0; n < 160; n++) { x.fillStyle = `rgba(60,40,30,${0.03 + (n % 5) * 0.012})`; x.fillRect((n * 37) % w, (n * 91) % h, 3, 3); } });
  const wL = -XL, wR = XR;
  const fL = add(new THREE.PlaneGeometry(wL, ZF - ZB), toon({ map: P.tex(half(0.11, wL), 1, 1) }), XL + wL / 2, 0.02, (ZF + ZB) / 2, world, NC); fL.rotation.x = -Math.PI / 2;
  const fR = add(new THREE.PlaneGeometry(wR, ZF - ZB), toon({ map: P.tex(half(0, wR), 1, 1) }), wR / 2, 0.02, (ZF + ZB) / 2, world, NC); fR.rotation.x = -Math.PI / 2;
  add(box(0.14, 0.1, ZF - ZB), M('#8a7e72'), XL - 0.07, 0.05, (ZF + ZB) / 2, world, NC); add(box(0.14, 0.1, ZF - ZB), M('#8a7e72'), XR + 0.07, 0.05, (ZF + ZB) / 2, world, NC);
  add(box(XR - XL + 0.3, 0.1, 0.14), M('#8a7e72'), 0, 0.05, ZF + 0.07, world, NC);
  add(box(0.05, 0.03, ZF - ZB), M('#4a3a30'), 0, 0.03, (ZF + ZB) / 2, world, NC);   // le joint entre les deux moitiés

  // ---------- la grille d'évacuation (le plant) ----------
  const gg = grp(G[0], 0.02, G[1]);
  add(box(1.0, 0.05, 0.7), M('#3a3a42'), 0, 0.02, 0, gg); add(box(0.86, 0.04, 0.56), M('#0e0e14'), 0, 0.045, 0, gg, NC);
  for (let i = -3; i <= 3; i++) add(box(0.05, 0.05, 0.6), M('#8c929c'), i * 0.12, 0.07, 0, gg, NC);
  add(box(1.0, 0.06, 0.05), M('#8c929c'), 0, 0.07, -0.33, gg, NC); add(box(1.0, 0.06, 0.05), M('#8c929c'), 0, 0.07, 0.33, gg, NC);
  // ---------- façade du café ----------
  const FZ = -6.4;
  const wallT = P.tex(cv(256, 256, (x, w, h) => { x.fillStyle = '#f2c14e'; x.fillRect(0, 0, w, h); for (let n = 0; n < 300; n++) { x.fillStyle = `rgba(${n % 2 ? '255,255,255' : '120,70,20'},${0.03 + (n % 4) * 0.012})`; x.fillRect((n * 53) % w, (n * 97) % h, 6, 6); } }), 8, 2);
  add(box(24, 5.4, 0.5), toon({ map: wallT }), 0, 2.7, FZ, world, NC);
  add(box(24.2, 1.1, 0.56), M('#2c8c86'), 0, 0.55, FZ, world, NC); add(box(24.3, 0.14, 0.62), M('#fff4e0'), 0, 1.12, FZ, world, NC);
  add(box(24.4, 0.3, 0.7), M('#c8644a'), 0, 5.5, FZ, world, NC);
  for (const x of [-9, -5.6, -2.2, 6.4, 9.6]) { add(box(2.4, 1.9, 0.12), M('#2a3f6a'), x, 2.35, FZ + 0.28, world, NC); add(box(2.6, 0.14, 0.2), M('#fff4e0'), x, 1.4, FZ + 0.32, world, NC); add(box(0.07, 1.9, 0.14), M('#fff4e0'), x, 2.35, FZ + 0.3, world, NC); add(box(2.4, 0.07, 0.14), M('#fff4e0'), x, 2.35, FZ + 0.3, world, NC);
    add(box(2.4, 1.2, 0.04), BAS('#ffd890', { transparent: true, opacity: 0.55 }), x, 2.0, FZ + 0.35, world, NC);
    for (let j = 0; j < 4; j++) add(box(0.22, 0.3 + (j % 2) * 0.1, 0.2), M(['#e8483a', '#fff4e0', '#3f9ad8', '#7cc043'][j]), x - 0.8 + j * 0.5, 1.58, FZ + 0.36, world, NC); }
  for (const x of [-9, -5.6, -2.2, 0.9, 4.2, 7.4, 10.4]) { add(box(1.1, 1.5, 0.1), M('#2a3f6a'), x, 4.3, FZ + 0.28, world, NC); for (const s of [-1, 1]) add(box(0.55, 1.5, 0.08), M('#2f6f8f'), x + s * 0.85, 4.3, FZ + 0.3, world, NC); add(box(1.4, 0.12, 0.3), M('#fff4e0'), x, 3.5, FZ + 0.34, world, NC); }
  // porte du café (s'ouvre pour madame Rossi)
  add(box(1.6, 0.12, 0.3), M('#fff4e0'), DOORP[0], 2.62, FZ + 0.3, world, NC); for (const s of [-1, 1]) add(box(0.12, 2.6, 0.3), M('#fff4e0'), DOORP[0] + s * 0.74, 1.3, FZ + 0.3, world, NC);
  add(box(1.4, 2.5, 0.1), M('#3a2018'), DOORP[0], 1.25, FZ + 0.25, world, NC); add(box(1.2, 2.2, 0.04), BAS('#ffcf80'), DOORP[0], 1.2, FZ + 0.27, world, NC);
  const doorP = grp(DOORP[0] - 0.68, 0, FZ + 0.36);
  add(box(1.36, 2.46, 0.07), M('#2c6a5a'), 0.68, 1.23, 0, doorP); add(box(0.9, 1.1, 0.04), BAS('#aee0f0'), 0.68, 1.65, 0.05, doorP, NC); sph(0.06, M('#d8a838'), 1.2, 1.1, 0.07, doorP, NC);
  const doorL = new THREE.PointLight('#ffd890', 0.9, 6); doorL.position.set(DOORP[0], 1.8, -5.0); world.add(doorL);
  // auvent rayé et enseigne
  const awT = P.tex(cv(256, 64, (x, w, h) => { for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? '#fff4e0' : '#d8321f'; x.fillRect(i * 16, 0, 16, h); } }), 1, 1);
  const aw = add(box(14, 0.08, 1.5), toon({ map: awT }), 0.5, 3.25, FZ + 1.0, world, NC); aw.rotation.x = 0.28;
  for (let i = 0; i < 28; i++) add(box(0.48, 0.2, 0.04), M(i % 2 ? '#fff4e0' : '#d8321f'), -6.25 + i * 0.5 + 0.5, 2.78, FZ + 1.72, world, NC);
  const signT = P.tex(cv(512, 128, (x, w, h) => { x.fillStyle = '#2a3f6a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#fff4e0'; x.lineWidth = 8; x.strokeRect(8, 8, w - 16, h - 16); x.fillStyle = '#fff4e0'; x.font = font(66); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('CAFÉ ROSSI', w / 2, h / 2 + 4); }), 1, 1);
  add(box(5.2, 1.0, 0.14), M('#271925'), 0.5, 4.7, FZ + 0.36, world, NC); add(new THREE.PlaneGeometry(5.0, 0.8), new THREE.MeshBasicMaterial({ map: signT }), 0.5, 4.7, FZ + 0.44, world, NC);
  // bâtiments voisins et fond
  for (const [x, z, w, d, h, c] of [[-14, -3.5, 7, 8, 9, '#f4a6a0'], [14.5, -3.5, 7, 8, 8, '#8fd3c7'], [-14, -10, 8, 8, 11, '#a8c8f0'], [14.5, -10, 8, 8, 10, '#f6d8a8'], [-22, -5, 8, 10, 8, '#e8846a'], [22, -5, 8, 10, 9, '#f2c14e']]) {
    add(box(w, h, d), M(c), x, h / 2, z, world); add(box(w + 0.4, 0.5, d + 0.4), M('#c8644a'), x, h + 0.25, z, world, NC);
    for (let r = 0; r < Math.floor(h / 3); r++) for (const s of [-1, 1]) add(box(0.9, 1.3, 0.1), M('#2a3f6a'), x + s * (w * 0.25), 2.0 + r * 3, z + d / 2 + 0.05, world, NC); }
  for (let i = 0; i < 12; i++) { const x = -52 + i * 9.5, h = 9 + (i * 7) % 6; add(box(7, h, 6), M(['#f2c14e', '#f4a6a0', '#8fd3c7', '#a8c8f0', '#f6d8a8', '#e8846a'][i % 6]), x, h / 2, -26 - (i % 3) * 3, world, NC); add(box(7.4, 0.6, 6.4), M('#b8584a'), x, h + 0.3, -26 - (i % 3) * 3, world, NC); }
  for (let i = 0; i < 6; i++) sph(10 + (i % 3) * 3, M(['#9ab868', '#86ad60'][i % 2]), -60 + i * 24, -6, -48, world, NC);

  // ---------- habillage : tables empilées, chaises, carreaux, seaux, plantes, lampadaires ----------
  const parasol = (x, z, col) => { cyl(0.04, 0.04, 2.4, M('#f4f1e6'), x, 1.2, z, world, 6, NC); add(new THREE.ConeGeometry(1.2, 0.55, 8), M(col), x, 2.55, z, world, NC); };
  for (const [x, z, col] of [[-6.2, -3.6, '#e8483a'], [-8.4, -2.2, '#ffd23a'], [6.4, -3.4, '#2f9ad8'], [8.6, -1.8, '#e8483a']]) {
    put('donjon/table_small', x, 0, z, { paint: '#2f6f8f' }); put('meubles/chair_C', x - 0.7, 0, z + 0.3, { yaw: 60 }); put('meubles/chair_C', x + 0.7, 0, z + 0.3, { yaw: -60 }); put('cuisine/bowl_small', x, 0.84, z, { s: 0.6 }); parasol(x, z, col); }
  for (const [x, z] of [[-5.0, -5.4], [-4.7, -5.5], [5.0, -5.5], [5.5, -5.2]]) put('meubles/chair_B_wood', x, 0, z, { yaw: 10 });
  for (const [x, z, y, s] of [[-3.3, -5.3, 0, 0.5], [-3.3, -5.3, 0.4, 0.5], [3.4, -5.2, 0, 0.5], [3.4, -5.2, 0.4, 0.5]]) put('cuisine/crate', x, y, z, { s });
  // piles de carreaux, seaux de colle, truelles
  const pile = (x, z, n, c1) => { for (let i = 0; i < n; i++) add(box(0.5, 0.06, 0.5), M(i % 2 ? c1 : T2), x + (i % 3) * 0.015, 0.06 + i * 0.065, z, world, NC); };
  pile(-3.2, -4.4, 9, T1); pile(-3.3, -3.6, 6, T1); pile(3.2, -4.4, 8, T1); pile(3.3, -3.5, 5, T1);
  for (const [x, z, c] of [[-3.5, -2.6, '#2f7ae0'], [3.5, -2.2, '#e8a818'], [-3.5, -1.2, '#e8a818'], [3.5, 0.9, '#2f7ae0']]) { cyl(0.2, 0.17, 0.36, M(c), x, 0.2, z, world, 14); add(new THREE.TorusGeometry(0.19, 0.015, 6, 16), M('#8a8f98'), x, 0.39, z, world, NC).rotation.x = Math.PI / 2; }
  for (const x of [-9.8, 9.8]) { cyl(0.07, 0.1, 3.4, M('#271925'), x, 1.7, -4.2, world, 8); add(box(0.5, 0.5, 0.5), M('#f6e6a0'), x, 3.55, -4.2, world, NC); }
  put('meubles/cactus_medium_B', -10.6, 0, -5.2, { s: 1.4 }); put('meubles/cactus_medium_A', 10.8, 0, -5.2, { s: 1.4 }); put('meubles/cactus_small_A', -4.4, 0, 1.8, { s: 1.2 }); put('meubles/cactus_small_B', 4.6, 0, 2.0, { s: 1.2 });
  put('donjon/barrel_small', -5.4, 0, 1.2, { s: 0.9 }); put('donjon/barrel_small', 5.6, 0, 0.8, { s: 0.9 }); put('donjon/box_small', 6.6, 0, 1.8, { s: 0.8 }); put('cuisine/crate_tomatoes', -6.8, 0, 0.6, { s: 0.5 });
  put('campagne/tree_single_A', -9.5, 0, -7.4, { s: 1.4 }); put('campagne/tree_single_B', 11.0, 0, -7.6, { s: 1.4, tint: '#ffb070' });
  // l'eau de la terrasse (reflets) : une flaque finale + les filets qui coulent vers la grille
  // ---------- le niveau à bulle (3D) ----------
  const lv = grp(1.3, 0.1, -0.8);
  add(box(1.5, 0.12, 0.3), M('#f2c230'), 0, 0.06, 0, lv); add(box(0.04, 0.13, 0.31), M('#271925'), -0.5, 0.06, 0, lv, NC); add(box(0.04, 0.13, 0.31), M('#271925'), 0.5, 0.06, 0, lv, NC);
  add(box(0.7, 0.04, 0.22), M('#e8fbd0'), 0, 0.14, 0, lv, NC); const bubble = sph(0.08, M('#7cd05a'), 0, 0.17, 0, lv, NC); bubble.scale.set(1.4, 0.5, 1); for (const sx of [-1, 1]) add(box(0.03, 0.1, 0.23), M('#271925'), sx * 0.13, 0.16, 0, lv, NC);
  // ---------- la bille ----------
  const ball = grp(-0.7, 0.1, -0.9);
  sph(0.1, M('#2f8fe8'), 0, 0, 0, ball); sph(0.035, BAS('#ffffff'), -0.04, 0.05, 0.07, ball, NC); const stripe = add(new THREE.TorusGeometry(0.095, 0.012, 6, 18), M('#fff4e0'), 0, 0, 0, ball, NC);
  // ---------- le panneau « Attention, toboggan » ----------
  const sg = grp(-0.4, 0, -1.6);
  cyl(0.025, 0.025, 2.2, M('#6a4426'), 0, 1.1, 0, sg, 6, NC);
  const sT = P.tex(cv(256, 192, (x, w, h) => { x.fillStyle = '#ffd23a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#271925'; x.lineWidth = 10; x.strokeRect(6, 6, w - 12, h - 12); x.fillStyle = '#271925'; x.textAlign = 'center'; x.font = font(30); x.fillText('ATTENTION', w / 2, 70); x.fillStyle = '#d8321f'; x.font = font(33); x.fillText('TOBOGGAN', w / 2, 130); x.fillStyle = '#271925'; x.beginPath(); x.moveTo(30, 168); x.lineTo(226, 150); x.lineWidth = 6; x.stroke(); }), 1, 1);
  add(new THREE.PlaneGeometry(0.9, 0.68), toon({ map: sT }), 0, 1.95, 0.03, sg, NC); add(box(0.92, 0.7, 0.03), M('#271925'), 0, 1.95, 0, sg, NC);
  // ---------- chaise pliante de Bruno + sandwich ----------
  const chair = grp(1.5, 0, -1.2);
  put('meubles/chair_A', 0, 0, -0.2, { s: 1.15, yaw: 0, parent: chair });
  const burger = grp(2.45, 0, -0.9); put('cuisine/crate', 0, 0, 0, { s: 0.35, parent: burger }); put('cuisine/food_burger', 0, 0.36, 0, { s: 0.9, parent: burger });
  // ---------- le lac autour de la chaise de Bruno ----------
  const lakeM = new THREE.MeshBasicMaterial({ color: '#5aa8e0', transparent: true, opacity: 0.72 });
  const lake = add(new THREE.CylinderGeometry(1, 1, 1, 28), lakeM, 1.6, 0.2, -1.2, world, NC); lake.visible = false;
  const lakeTop = add(new THREE.CircleGeometry(1, 28), new THREE.MeshBasicMaterial({ color: '#9ad8ff', transparent: true, opacity: 0.5 }), 1.6, 0.4, -1.2, world, NC); lakeTop.rotation.x = -Math.PI / 2; lakeTop.visible = false;
  // filets d'eau côté Camille (vers la grille)
  const FL = [], dirv = [G[0] - (-0.6), G[1] - (-3.6)], dl = Math.hypot(...dirv), ux = dirv[0] / dl, uz = dirv[1] / dl;
  for (let i = 0; i < 14; i++) { const m = add(box(0.07, 0.025, 0.55), BAS('#7cc8ff', { transparent: true, opacity: 0.8 }), 0, 0.04, 0, world, NC); m.rotation.y = Math.atan2(ux, uz); m.visible = false; FL.push(m); }
  const sheet = add(new THREE.PlaneGeometry(3.7, 6.9), new THREE.MeshBasicMaterial({ color: '#5aa8e0', transparent: true, opacity: 0.2 }), XL + 1.9, 0.035, (ZF + ZB) / 2, world, NC); sheet.rotation.x = -Math.PI / 2; sheet.visible = false;

  // ================= petit plateau d'explication (x = 30) =================
  const DX = DEMO[0], dg = grp(DX, 0, 0);
  const df = add(new THREE.PlaneGeometry(14, 9), M('#f4e6c0'), 0, 0.004, -0.5, dg, NC); df.rotation.x = -Math.PI / 2;
  add(box(14, 5, 0.2), M('#f6ecd0'), 0, 2.5, -3.4, dg, NC); add(box(14, 0.9, 0.26), M('#7ad0dc'), 0, 0.45, -3.4, dg, NC); add(box(14, 0.08, 0.3), M('#f4ecd8'), 0, 0.92, -3.4, dg, NC);
  put('meubles/pictureframe_large_A', DX - 3.2, 2.4, -3.2); put('meubles/pictureframe_medium', DX + 3.4, 2.5, -3.2); put('meubles/cactus_medium_A', DX - 5.6, 0, -3.0, { s: 1.2 }); put('meubles/cactus_medium_B', DX + 5.6, 0, -3.0, { s: 1.2 });
  put('meubles/table_medium_long', DX, 0, -0.6, { s: 1.1 }); put('meubles/shelf_B_large_decorated', DX - 4.6, 0, -3.0, { s: 1.0 }); put('meubles/shelf_B_large_decorated', DX + 4.6, 0, -3.0, { s: 1.0 }); put('meubles/lamp_standing', DX - 3.0, 0, -2.8, { s: 1.0 }); put('meubles/lamp_standing', DX + 3.0, 0, -2.8, { s: 1.0 });
  const TH = MK.top('meubles/table_medium_long', 0, 1.1);
  const tilt = grp(-1.7, TH + 0.12, -0.6, dg); tilt.rotation.z = 0.28;
  add(box(2.2, 0.1, 1.3), M(T2), 0, 0, 0, tilt); const tt = add(new THREE.PlaneGeometry(2.2, 1.3), toon({ map: P.tex(cv(440, 260, (x, w, h) => { for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { x.fillStyle = (i + j) & 1 ? T1 : T2; x.fillRect(i * 74 + 2, j * 66 + 2, 70, 62); } }), 1, 1) }), 0, 0.056, 0, tilt, NC); tt.rotation.x = -Math.PI / 2; add(box(0.5, 0.012, 1.0), M('#0e0e14'), -0.85, 0.058, 0, tilt, NC);
  const drop = sph(0.13, M('#5aa8e0'), 0, 0, 0, dg); drop.visible = false;
  const plate = grp(1.9, TH + 0.04, -0.6, dg); cyl(0.85, 0.7, 0.1, M('#f4ecd8'), 0, 0.04, 0, plate, 24); cyl(0.7, 0.7, 0.03, M('#e8e0cc'), 0, 0.1, 0, plate, 24, NC);
  const fillM = cyl(0.62, 0.62, 0.05, new THREE.MeshBasicMaterial({ color: '#5aa8e0', transparent: true, opacity: 0.85 }), 0, 0.15, 0, plate, 24, NC); fillM.visible = false;
  const dlight = new THREE.PointLight('#ffe8c0', 2.6, 14); dlight.position.set(DX, 3.2, 3); world.add(dlight);

  // ================= état =================
  const state = (S, f) => {
    ball.visible = k(S.br, 0) > 0; ball.position.set(k(S.bx, 0), 0.1, k(S.bz, 0)); ball.rotation.set(f * 0.5, 0, f * 0.3);
    lv.visible = k(S.lv) > 0; lv.position.set(k(S.lvX, 1.3), 0.1, k(S.lvZ, -0.8)); lv.rotation.y = k(S.lvYaw, 0); bubble.position.x = k(S.bub, 0) * 0.3;
    sg.visible = k(S.sign) > 0.01; sg.scale.setScalar(Math.max(0.01, smooth(k(S.sign)))); sg.position.set(k(S.signX, -0.4), 0, k(S.signZ, -1.7));
    chair.visible = k(S.chair) > 0.01; chair.scale.setScalar(Math.max(0.01, smooth(k(S.chair)))); burger.visible = k(S.burger) > 0.01; burger.scale.setScalar(Math.max(0.01, smooth(k(S.burger))));
    const lk = k(S.lake); lake.visible = lakeTop.visible = lk > 0.01;
    if (lk > 0.01) { const r = 0.4 + lk * 1.5, h = 0.02 + lk * 0.42; lake.scale.set(r, h, r * 0.8); lake.position.set(1.5, h / 2 + 0.02, -1.2); lakeTop.scale.set(r, r * 0.8, 1); lakeTop.position.set(1.5, h + 0.025, -1.2); }
    const fw = k(S.flow); sheet.visible = fw > 0.01; sheet.material.opacity = 0.05 + 0.2 * fw;
    FL.forEach((m, i) => { m.visible = fw > 0.01; if (!m.visible) return; const t = ((f * 0.022 + i * 0.37) % 1), lane = ((i * 0.61) % 1), sx = -0.6 + (lane - 0.5) * 2.6, sz = -3.6 + (lane - 0.5) * 0.8; const L = dl * (0.1 + t * 0.95); m.position.set(sx + ux * L + (lane - 0.5) * 0.0, 0.04, sz + uz * L); m.scale.set(1, 1, 0.6 + 0.9 * fw); m.visible = m.position.z < ZF && m.position.x > XL; });
    doorP.rotation.y = -smooth(k(S.door)) * 1.5; doorL.intensity = 0.5 + 0.6 * k(S.door);
    // plateau d'explication
    const dp = k(S.drop, -1); drop.visible = dp >= 0 && dp <= 1;
    if (drop.visible) { const u = smooth(dp), lx = 1.0 - u * 1.9; drop.position.set(-1.7 + lx * Math.cos(0.28) - 0.05, TH + 0.12 + 0.06 + lx * Math.sin(0.28) + 0.04, -0.6); }
    fillM.visible = k(S.fill) > 0.01; fillM.scale.set(0.4 + 0.6 * k(S.fill), 1, 0.4 + 0.6 * k(S.fill));
  };
  return { DECK: 0, clouds: [], state, onLight: () => {}, SPOTS: {} };
}
