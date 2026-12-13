// Monde de « Le facteur qui n'a pas sonné » (Vie quotidienne) : le palier du 3e étage d'un vieil immeuble (portes d'Odette et de Gaston, boîtes aux lettres,
// escalier, fenêtre du matin), une coupe « derrière la porte » (x ~ 40) pour l'explication et une petite scène de la porte tenue (x ~ 60).
// Animé par S : door1 / door2 (0..1 portes d'Odette et de Gaston), tab (0 plié, 1 déplié), tabX / tabZ (position du tabouret), chair (0..1 chaise de Gaston),
// snack (biscuits), cast (plâtre de Gaston), phone (0..1 combiné décroché), ring (images depuis la sonnette de la coupe, -1 = silence), knock (toc-toc), pile (0..1 colis).
import { loadModels } from '../models.js';
export const DECK = 0;
export const DOOR1 = [-0.9, -2.3], DOOR2 = [2.9, -2.3];
export const SEC = [40, 0, 0];     // coupe derrière la porte
export const SEC_WALL = 42.4;
export const SCB = [60, 0, 0];     // scène de la porte tenue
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

  const H = 3.3, ZB = -2.4, XL = -7, XR = 7;
  const cHaut = '#f2cf86', cBas = '#2f8f9a', cLis = '#f4ecd8', cPl = '#1f6a74';
  // ---------- sol : damier terracotta / crème ----------
  const solT = cv(256, 256, (x, w, h) => { const n = 4, s = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { x.fillStyle = (i + j) % 2 ? '#c8643a' : '#ead7ae'; x.fillRect(i * s, j * s, s, s); }
    x.strokeStyle = 'rgba(60,35,30,0.4)'; x.lineWidth = 3; for (let i = 0; i <= n; i++) { x.beginPath(); x.moveTo(i * s, 0); x.lineTo(i * s, h); x.moveTo(0, i * s); x.lineTo(w, i * s); x.stroke(); }
    for (let k = 0; k < 200; k++) { x.fillStyle = `rgba(60,40,30,${0.03 + (k % 5) * 0.015})`; x.fillRect((k * 37) % w, (k * 91) % h, 3, 3); } });
  const fl = add(new THREE.PlaneGeometry(XR - XL, 14), toon({ map: P.tex(solT, (XR - XL) / 1.6, 14 / 1.6) }), 0, 0.003, ZB + 7, world, NC); fl.rotation.x = -Math.PI / 2;
  // ---------- murs ----------
  const mHaut = M(cHaut), mBas = M(cBas), mLis = M(cLis), mPl = M(cPl);
  const seg = (x0, x1, y0, y1, z = ZB, full = true) => {   // pan de mur du fond entre x0 et x1, de y0 à y1
    const w = x1 - x0, cx = (x0 + x1) / 2;
    if (y0 < 1.0 && full) { add(box(w, 1.0 - y0, 0.2), mBas, cx, (y0 + 1.0) / 2, z, world, NC); add(box(w, 0.07, 0.26), mLis, cx, 1.0, z, world, NC); }
    const ys = Math.max(y0, 1.0); if (y1 > ys) add(box(w, y1 - ys, 0.2), mHaut, cx, (ys + y1) / 2, z, world, NC);
  };
  seg(XL, DOOR1[0] - 0.5, 0, H); seg(DOOR1[0] + 0.5, DOOR2[0] - 0.5, 0, H); seg(DOOR2[0] + 0.5, XR, 0, H);
  seg(DOOR1[0] - 0.5, DOOR1[0] + 0.5, 2.2, H); seg(DOOR2[0] - 0.5, DOOR2[0] + 0.5, 2.2, H);
  add(box(XR - XL, 0.14, 0.3), mPl, 0, 0.07, ZB + 0.02, world, NC); add(box(XR - XL, 0.16, 0.3), mLis, 0, H - 0.08, ZB + 0.02, world, NC);
  for (const sx of [-1, 1]) { const wl = grp(sx * XR, 0, ZB + 7); add(box(0.2, 1.0, 14), mBas, 0, 0.5, 0, wl, NC); add(box(0.2, H - 1.0, 14), mHaut, 0, 1.0 + (H - 1.0) / 2, 0, wl, NC); add(box(0.26, 0.07, 14), mLis, 0, 1.0, 0, wl, NC); }
  const ce = add(new THREE.PlaneGeometry(XR - XL, 14), M('#ece0c4'), 0, H, ZB + 7, world, NC); ce.rotation.x = Math.PI / 2;
  for (const x of [-4.5, -0.9, 2.9]) add(box(0.22, 0.2, 14), M('#c8b58a'), x, H - 0.1, ZB + 7, world, NC);

  // ---------- les deux appartements derrière les portes ----------
  const flat = (cx, wall, warm, sofa) => {
    const g = grp(cx, 0, 0), W = 3.2, Zf = -4.9;
    const f = add(new THREE.PlaneGeometry(W, 2.6), M('#a8743e'), 0, 0.004, -3.7, g, NC); f.rotation.x = -Math.PI / 2;
    add(box(W, H, 0.12), M(wall), 0, H / 2, Zf, g, NC); for (const sx of [-1, 1]) add(box(0.12, H, 2.6), M(wall), sx * W / 2, H / 2, -3.7, g, NC);
    add(box(W, 0.1, 2.6), M('#e8dcc0'), 0, 2.45, -3.7, g, NC);
    sph(0.18, BAS(warm), 0, 2.15, -3.4, g, NC);
    const L = new THREE.PointLight(warm, 1.2, 6); L.position.set(cx, 2.0, -3.4); world.add(L);
    return g;
  };
  const fl1 = flat(DOOR1[0], '#efd3b0', '#ffd890'), fl2 = flat(DOOR2[0], '#d8c8e8', '#ffcf8a');
  put('meubles/armchair', DOOR1[0] - 0.85, 0, -4.2, { yaw: 25, s: 0.95 }); put('meubles/lamp_standing', DOOR1[0] + 0.95, 0, -4.5, { s: 0.9 }); put('meubles/pictureframe_medium', DOOR1[0] + 0.4, 1.6, -4.78);
  put('meubles/couch', DOOR2[0] + 0.6, 0, -4.4, { s: 0.9 }); put('meubles/cabinet_small_decorated', DOOR2[0] - 1.0, 0, -4.6, { s: 0.9 }); put('meubles/pictureframe_small_A', DOOR2[0] - 0.2, 1.7, -4.78);

  // ---------- portes ----------
  const mkDoor = (x, col, num) => {
    add(box(1.1, 0.12, 0.3), M('#f4ecd8'), x, 2.2, ZB + 0.02, world, NC);
    for (const sx of [-1, 1]) add(box(0.1, 2.2, 0.3), M('#f4ecd8'), x + sx * 0.52, 1.1, ZB + 0.02, world, NC);
    const piv = grp(x - 0.46, 0, ZB + 0.07);
    add(box(0.92, 2.12, 0.07), M(col), 0.46, 1.06, 0, piv);
    for (const [py, ph] of [[0.55, 0.7], [1.55, 0.7]]) add(box(0.6, ph, 0.03), M(col, { }), 0.46, py + 0.2, 0.05, piv, NC);
    sph(0.05, M('#d8a838'), 0.82, 1.0, 0.07, piv, NC); sph(0.05, M('#d8a838'), 0.82, 1.0, -0.07, piv, NC);
    const pl = add(new THREE.PlaneGeometry(0.2, 0.2), toon({ map: P.tex(cv(64, 64, (g, w, h) => { g.fillStyle = '#d8a838'; g.fillRect(0, 0, w, h); g.fillStyle = '#271925'; g.font = font(34); g.textAlign = 'center'; g.fillText(num, w / 2, 44); }), 1, 1) }), 0.46, 1.78, 0.045, piv, NC);
    const mat = add(box(0.9, 0.04, 0.6), M('#6a3a22'), x, 0.02, ZB + 0.55, world, NC);
    return piv;
  };
  const door1 = mkDoor(DOOR1[0], '#8a2f3a', '3A'), door2 = mkDoor(DOOR2[0], '#2f6fb0', '3B');
  // sonnette à droite de la porte d'Odette (le héros ne l'appuie jamais)
  const bell = grp(DOOR1[0] + 0.82, 1.32, ZB + 0.14);
  add(box(0.12, 0.2, 0.05), M('#f4ecd8'), 0, 0, 0, bell); cyl(0.04, 0.04, 0.04, M('#d8321f'), 0, 0.02, 0.04, bell, 12, NC).rotation.x = Math.PI / 2; cyl(0.03, 0.03, 0.02, M('#d8a838'), 0, -0.06, 0.03, bell, 10, NC).rotation.x = Math.PI / 2;

  // ---------- fenêtre du matin (lumière chaude) ----------
  const win = grp(-4.5, 0, ZB + 0.12);
  add(box(1.9, 1.7, 0.08), M('#f4ecd8'), 0, 1.75, 0, win, NC);
  const skyT = cv(64, 128, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#9ad8ff'); g.addColorStop(1, '#fff2c0'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  add(new THREE.PlaneGeometry(1.7, 1.5), new THREE.MeshBasicMaterial({ map: P.tex(skyT, 1, 1) }), 0, 1.75, 0.05, win, NC);
  add(box(0.06, 1.5, 0.06), M('#f4ecd8'), 0, 1.75, 0.07, win, NC); add(box(1.7, 0.06, 0.06), M('#f4ecd8'), 0, 1.75, 0.07, win, NC);
  const beam = add(new THREE.PlaneGeometry(1.4, 2.6), BAS('#fff0b0', { transparent: true, opacity: 0.2, depthWrite: false }), -4.0, 0.012, ZB + 1.7, world, NC); beam.rotation.x = -Math.PI / 2;
  const wl = new THREE.PointLight('#ffe4a0', 1.3, 10); wl.position.set(-4.4, 2.2, ZB + 1.2); world.add(wl);
  put('meubles/cactus_medium_A', -5.5, 0, ZB + 0.5, { s: 1.1 }); put('meubles/table_small', -3.3, 0, ZB + 0.55, { s: 1.0 });
  // grand « 3 » peint à la porte de l'escalier + lampes allumées
  const numT = P.tex(cv(128, 128, (g, w, h) => { g.fillStyle = '#d8321f'; g.beginPath(); g.arc(64, 64, 58, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = font(92); g.textAlign = 'center'; g.fillText('3', 64, 96); }), 1, 1);
  add(new THREE.PlaneGeometry(0.6, 0.6), toon({ map: numT }), -2.8, 2.45, ZB + 0.125, world, NC);
  for (const x of [-4.5, -0.9, 2.9]) { cyl(0.012, 0.012, 0.6, M('#3a2a22'), x, H - 0.3, ZB + 3.6, world, 6, NC); sph(0.2, BAS('#ffe2a0'), x, H - 0.68, ZB + 3.6, world, NC); }
  // sconces
  for (const x of [-2.0, 1.0, 4.4]) { add(box(0.1, 0.16, 0.08), M('#3a2a22'), x, 2.0, ZB + 0.15, world, NC); sph(0.1, BAS('#ffd890'), x, 2.22, ZB + 0.18, world, NC); }

  // ---------- horloge murale (le temps qui passe) ----------
  const clk = grp(0.9, 2.3, ZB + 0.14);
  cyl(0.3, 0.3, 0.06, M('#f4ecd8'), 0, 0, 0, clk, 24).rotation.x = Math.PI / 2; cyl(0.34, 0.34, 0.04, M('#3a2a22'), 0, 0, -0.02, clk, 24, NC).rotation.x = Math.PI / 2;
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; add(box(0.025, i % 3 ? 0.04 : 0.07, 0.02), M('#271925'), Math.sin(a) * 0.24, Math.cos(a) * 0.24, 0.04, clk, NC).rotation.z = -a; }
  const hHand = grp(0, 0, 0.06, clk), mHand = grp(0, 0, 0.075, clk);
  add(box(0.03, 0.15, 0.015), M('#271925'), 0, 0.07, 0, hHand, NC); add(box(0.02, 0.23, 0.012), M('#d8321f'), 0, 0.11, 0, mHand, NC);

  // ---------- boîtes aux lettres (mur de gauche, au 3e : la rangée de l'immeuble) ----------
  const mb = grp(XL + 0.14, 0, ZB + 3.0);
  for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) { const col = ['#e8c030', '#2f7ae0', '#d8321f', '#4a9a5a'][(i + j) % 4]; add(box(0.1, 0.34, 0.5), M(col), 0, 1.0 + j * 0.4, i * 0.56 - 0.8, mb, NC); add(box(0.04, 0.02, 0.3), M('#271925'), 0.06, 1.1 + j * 0.4, i * 0.56 - 0.8, mb, NC); }
  put('meubles/pictureframe_large_A', -2.1, 1.7, ZB + 0.12, { s: 1.0 }); put('meubles/pictureframe_medium', 5.0, 1.8, ZB + 0.12); put('meubles/pictureframe_small_B', 3.9, 1.7, ZB + 0.12);
  // porte-manteau, plantes, parapluies, colis
  put('donjon/barrel_small', 5.4, 0, ZB + 0.55, { s: 0.7 }); put('meubles/cactus_small_A', 4.2, 0, ZB + 0.45, { s: 1.0 }); put('meubles/cactus_medium_B', 5.9, 0, ZB + 0.6, { s: 1.0 });
  put('donjon/box_small', 1.9, 0, ZB + 0.5, { s: 0.7 }); put('donjon/box_stacked', 5.5, 0, ZB + 1.6, { s: 0.7 });
  put('meubles/rug_rectangle_stripes_A', 0.9, 0.01, ZB + 2.2, { s: 1.7 }); put('meubles/rug_oval_A', -3.9, 0.01, ZB + 2.0, { s: 1.5 });
  put('meubles/cabinet_small', 0.3, 0, ZB + 0.45, { s: 0.85 }); put('meubles/chair_B_wood', -5.6, 0, ZB + 1.4, { s: 1.0, yaw: 60 });
  // escalier qui monte à droite (rampe + marches), avec sa rampe
  const st = grp(0, 0, 0);
  for (let i = 0; i < 8; i++) add(box(0.5, 0.2 * (i + 1), 2.2), M(i % 2 ? '#a8743e' : '#b88450'), 6.35 - i * 0.0 + (i - 3.5) * 0.0 + 0.0, 0.1 * (i + 1), -1.2 - 0.0, st, NC).position.x = 4.95 + i * 0.3;
  const rail = add(box(2.8, 0.06, 0.06), M('#3a2a22'), 6.0, 1.45, 0.0, st, NC); rail.rotation.z = 0.5;
  for (let i = 0; i < 8; i++) add(box(0.04, 0.9 + i * 0.1, 0.04), M('#3a2a22'), 4.95 + i * 0.3, 0.55 + i * 0.1 + 0.2, 0.0, st, NC);
  add(box(0.06, 1.0, 2.2), M('#3a2a22'), 4.5, 0.5, -1.2, st, NC);

  // ---------- tabouret pliant (le plant) ----------
  const tab = grp(-2.1, 0, ZB + 0.55);
  const tabF = grp(0, 0, 0, tab), tabU = grp(0, 0, 0, tab);
  for (const sx of [-1, 1]) { const pl = add(box(0.04, 0.6, 0.3), M('#c89a5a'), sx * 0.025, 0.31, 0.0, tabF); pl.rotation.z = sx * 0.07; }
  add(box(0.34, 0.03, 0.3), M('#c89a5a'), 0, 0.6, 0, tabF, NC).rotation.z = 0.1; add(box(0.05, 0.05, 0.05), M('#d8321f'), 0.0, 0.56, 0.16, tabF, NC);
  add(box(0.4, 0.04, 0.32), M('#d8321f'), 0, 0.46, 0, tabU); for (const [x, z] of [[-0.16, -0.12], [0.16, -0.12], [-0.16, 0.12], [0.16, 0.12]]) add(box(0.03, 0.46, 0.03), M('#c89a5a'), x, 0.23, z, tabU, NC);
  add(box(0.3, 0.02, 0.02), M('#a87a42'), 0, 0.2, 0.12, tabU, NC);

  // ---------- chaise de Gaston + table de biscuits ----------
  const chair = grp(1.5, 0, -0.2);
  put('meubles/chair_A', 0, 0, -0.2, { s: 1.15, yaw: 10, parent: chair });
  const tblG = grp(2.55, 0, -0.1);
  put('meubles/table_small', 0, 0, 0, { s: 0.9, parent: tblG });
  const snack = grp(0, MK.top('meubles/table_small', 0, 0.9), 0, tblG);
  cyl(0.22, 0.2, 0.03, M('#f4ecd8'), 0, 0, 0, snack, 18); for (let i = 0; i < 7; i++) { const a = i * 0.9; cyl(0.05, 0.05, 0.018, M(i % 2 ? '#c8863a' : '#a8662a'), Math.cos(a) * 0.1, 0.03 + (i > 4 ? 0.02 : 0), Math.sin(a) * 0.1, snack, 10, NC); }
  const popc = grp(0, 0.78, 0, tblG); popc.visible = false;

  // ---------- plâtre de Gaston ----------
  const cast = grp(0, 0, 0); cast.visible = false;
  cyl(0.095, 0.1, 0.55, M('#f6f4ee'), 0, 0.3, 0, cast, 14); cyl(0.12, 0.12, 0.07, M('#e8e4d8'), 0, 0.58, 0, cast, 14, NC); add(box(0.2, 0.06, 0.34), M('#f6f4ee'), 0, 0.03, 0.08, cast, NC);
  for (const y of [0.18, 0.3, 0.42]) add(box(0.205, 0.012, 0.01), M('#9aa0a8'), 0, y, 0.095, cast, NC);

  // ---------- téléphone mural (à droite de la porte de Gaston) ----------
  const ph = grp(4.2, 1.45, ZB + 0.14);
  add(box(0.3, 0.42, 0.1), M('#d8321f'), 0, 0, 0, ph); cyl(0.07, 0.07, 0.04, M('#f4ecd8'), 0, -0.05, 0.06, ph, 16, NC).rotation.x = Math.PI / 2; add(box(0.06, 0.04, 0.03), M('#f4ecd8'), 0, 0.12, 0.06, ph, NC);
  const recv = grp(-0.2, 0.05, 0.05, ph); add(box(0.06, 0.34, 0.07), M('#271925'), 0, 0, 0, recv, NC); sph(0.06, M('#271925'), 0, 0.17, 0, recv, NC); sph(0.06, M('#271925'), 0, -0.17, 0, recv, NC);

  // ================= coupe « derrière la porte » (x = 40) =================
  const SX = SEC[0];
  const sg = grp(SX, 0, 0);
  const sfl = add(new THREE.PlaneGeometry(8.4, 4), M('#a8743e'), 0.0, 0.004, 0.2, sg, NC); sfl.rotation.x = -Math.PI / 2;
  add(box(4.8, 3.2, 0.2), M('#efd3b0'), -1.6, 1.6, -1.4, sg, NC); add(box(4.8, 0.9, 0.24), M('#c89a5a'), -1.6, 0.45, -1.4, sg, NC);
  add(box(3.0, 3.2, 0.2), M('#a8c8d8'), 3.4, 1.6, -1.4, sg, NC); add(box(3.0, 0.9, 0.24), M('#6a8fa8'), 3.4, 0.45, -1.4, sg, NC);
  const lan = add(new THREE.PlaneGeometry(3.4, 4), M('#d8c8a8'), 3.5, 0.002, 0.2, sg, NC); lan.rotation.x = -Math.PI / 2; lan.position.y = 0.006;
  add(box(0.14, 3.2, 3.2), M('#f4ecd8'), SEC_WALL - SX, 1.6, 0.0, sg);       // la cloison avec la porte
  add(box(0.09, 2.15, 0.96), M('#8a2f3a'), SEC_WALL - SX - 0.09, 1.07, -0.0, sg); sph(0.05, M('#d8a838'), SEC_WALL - SX - 0.15, 1.0, 0.36, sg, NC);
  add(box(0.16, 0.5, 3.2), M('#3a2a22'), SEC_WALL - SX, 3.0, 0.0, sg, NC);
  const sbell = grp(SEC_WALL - SX + 0.12, 1.35, 0.85, sg); add(box(0.06, 0.2, 0.12), M('#f4ecd8'), 0, 0, 0, sbell, NC); sph(0.04, M('#d8321f'), 0.04, 0, 0, sbell, NC);
  const ringsM = []; for (let i = 0; i < 3; i++) { const r = add(new THREE.TorusGeometry(0.2, 0.012, 6, 28), BAS('#ff5a30', { transparent: true }), SEC_WALL - SX - 0.35, 1.4, 0.85, sg, NC); r.rotation.y = Math.PI / 2; r.visible = false; ringsM.push(r); }
  const lampS = sph(0.2, BAS('#ffd890'), -1.8, 2.7, -0.4, sg, NC); put('meubles/armchair', 38.0 - 0.0, 0, -0.9, { s: 0.9, yaw: 20 }); put('meubles/lamp_standing', 36.8, 0, -1.05, { s: 0.9 });
  put('meubles/pictureframe_medium', 38.6, 1.7, -1.28); put('meubles/rug_oval_B', 40.6, 0.01, 0.5, { s: 1.7 }); put('meubles/cabinet_medium', 41.7, 0, -1.1, { s: 0.7 });
  put('meubles/pictureframe_small_C', 44.3, 1.8, -1.28); put('meubles/cactus_small_B', 45.0, 0, -1.0, { s: 1.0 });
  const SL = new THREE.PointLight('#ffe0a0', 1.4, 9); SL.position.set(39.5, 2.4, 1.0); world.add(SL);
  // cloche : la valeur « toc » : petites marques (anneaux) sous la canne
  const tocs = []; for (let i = 0; i < 3; i++) { const r = add(new THREE.TorusGeometry(0.1, 0.01, 6, 20), BAS('#ffffff', { transparent: true }), 0, 0.02, 0, sg, NC); r.rotation.x = Math.PI / 2; r.visible = false; tocs.push(r); }

  // ================= la porte tenue (x = 60) =================
  const BX = SCB[0], bg = grp(BX, 0, 0);
  const bfl = add(new THREE.PlaneGeometry(8.4, 5), M('#d8c8a8'), 0, 0.004, -0.4, bg, NC); bfl.rotation.x = -Math.PI / 2;
  add(box(3.0, 3.2, 0.2), M('#8fb8c8'), -2.05, 1.6, -0.9, bg, NC); add(box(3.0, 3.2, 0.2), M('#8fb8c8'), 2.05, 1.6, -0.9, bg, NC); add(box(1.1, 1.0, 0.2), M('#8fb8c8'), 0, 2.7, -0.9, bg, NC);
  add(box(6.0, 0.9, 0.24), M('#2f6a8f'), 0, 0.45, -0.9, bg, NC); add(box(1.2, 0.1, 0.3), M('#f4ecd8'), 0, 2.2, -0.9, bg, NC);
  for (const sx of [-1, 1]) add(box(0.09, 2.2, 0.3), M('#f4ecd8'), sx * 0.56, 1.1, -0.9, bg, NC);
  const inr = add(new THREE.PlaneGeometry(1.1, 2.2), BAS('#ffd890'), 0, 1.1, -1.5, bg, NC);
  const leaf = grp(-0.5, 0, -0.9, bg); add(box(0.07, 2.1, 0.92), M('#8a2f3a'), 0.0, 1.05, 0.46, leaf); leaf.rotation.y = -1.45; sph(0.05, M('#d8a838'), 0.04, 1.0, 0.8, leaf, NC);
  put('meubles/cactus_medium_B', BX - 2.2, 0, -0.5, { s: 1.0 }); put('meubles/lamp_standing', BX + 2.4, 0, -0.55, { s: 1.0 }); put('meubles/pictureframe_large_B', BX - 2.2, 1.7, -0.78); put('meubles/pictureframe_medium', BX + 2.2, 1.7, -0.78);
  put('meubles/rug_rectangle_B', BX, 0.01, 0.5, { s: 1.6 });
  const pile = grp(0, 0, 0, bg);
  for (const [x, y, s, c] of [[0, 0.0, 0.34, '#c89a5a'], [0.02, 0.34, 0.3, '#b8844a'], [-0.03, 0.64, 0.26, '#d8a868']]) { add(box(s * 1.3, s, s), M(c), x, 1.0 + y + s / 2, 0, pile); add(box(s * 1.31, 0.03, 0.04), M('#f4ecd8'), x, 1.0 + y + s / 2, s * 0.5, pile, NC); }
  pile.visible = false;
  const SBL = new THREE.PointLight('#ffe8b0', 1.3, 9); SBL.position.set(BX, 2.4, 1.6); world.add(SBL);

  // ================= état =================
  const k = (v, d = 0) => (v === undefined ? d : v);
  const state = (S, f) => {
    door1.rotation.y = smooth(k(S.door1)) * 1.45; door2.rotation.y = smooth(k(S.door2)) * 1.45;
    if (k(S.knock) > 0) door1.rotation.y += 0.012 * Math.sin(f * 2.4) * S.knock;
    const u = k(S.tab); tab.position.set(k(S.tabX, -2.1), 0, k(S.tabZ, ZB + 0.55));
    tabF.visible = u < 0.5 && u >= 0; tabU.visible = u >= 0.5; tabU.scale.setScalar(Math.max(0.01, smooth(Math.min(1, (u - 0.5) * 2)) * (u > 0.5 && u < 0.75 ? 1.08 : 1)));
    tab.scale.setScalar(Math.max(0.01, k(S.tabS, 1))); tab.visible = k(S.tabS, 1) > 0.01;
    chair.visible = k(S.chair) > 0.01; chair.scale.setScalar(Math.max(0.01, smooth(k(S.chair)))); tblG.visible = chair.visible; tblG.scale.setScalar(Math.max(0.01, smooth(k(S.chair))));
    snack.visible = k(S.snack) > 0.01;
    cast.visible = k(S.cast) > 0.01; cast.position.set(k(S.castX, 2.9) + 0.12, 0, k(S.castZ, -0.9) + 0.02);
    recv.rotation.z = k(S.phone) * 0.0; recv.visible = k(S.phone) < 0.5;
    clk.visible = true; mHand.rotation.z = -f * 0.035; hHand.rotation.z = -f * 0.035 / 12;
    // coupe
    sbell.children.forEach((c) => { c.scale.setScalar(1); });
    const rg = S.ring === undefined ? -1 : S.ring;
    ringsM.forEach((r, i) => { const t = rg < 0 ? -1 : ((rg * 0.04 + i * 0.33) % 1); r.visible = t >= 0; if (t < 0) return; r.scale.setScalar(0.5 + t * 2.2); r.material.opacity = 1 - t; });
    const tk = S.tocT === undefined ? -1 : S.tocT;
    tocs.forEach((r, i) => { r.visible = tk >= 0 && tk < 14 + i * 3; if (!r.visible) return; const t = tk / (14 + i * 3); r.position.set(k(S.tocX, 40.8) - SX + 0.1, 0.02, 0.2); r.scale.setScalar(0.4 + t * (1.4 + i * 0.4)); r.material.opacity = 1 - t; });
    // porte tenue
    pile.visible = k(S.pile) > 0.01; pile.position.set(k(S.pileX, 61.5) - BX, 0, k(S.pileZ, 0.3)); pile.rotation.y = 0;
    leaf.rotation.y = -1.45 + 0.0;
  };
  return { DECK: 0, clouds: [], state, onLight: () => {}, SPOTS: {} };
}
