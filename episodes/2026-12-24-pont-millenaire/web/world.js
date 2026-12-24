// Monde de « Ce pont tangue… parce qu'on marche dessus » (Histoire vraie, passerelle suspendue sur un fleuve, Londres, juin 2000).
// Le pont suit l'axe x (de -60 à +60), le fleuve coule le long de z (eau à y = -7), le tablier (dessus à y = 0.15, large de 6 m, z de -3 à 3) oscille en z.
// Côté +x au fond : la cathédrale à dôme. Côté -x : l'entrée de l'ouverture (banderole, fanions). Caméra sur l'axe : yaw -90 (au bout -x, vers +x).
// Le tablier est coupé en 30 tronçons de 4 m qui bougent en z selon un mode de vibration (amplitude 0 aux rives, max au milieu) : swayZ(S, x).
// Animé par S : amp (m), ph (phase), barrier 0..1, boardX (0|1 croix rouge sur le titre), damp 0..1 (amortisseurs visibles qui travaillent),
//   arrows { k: 0..1 (flèches bleues : la foule pousse), y: 0..1 (flèches jaunes : le pont repousse), dir: ±1 }, bus (0|1 : bulle bus en x = 300), strap (rad), boatZ.
import { loadModels } from '../models.js';
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const DECK = 0.15, XL = 60, NS = 30, SW = 4;
export const BUS = [300, 0, 0], BOARD = [-6.5, 0.15, -0.6], BARR = [-14, 0.15, 0];
export const swayZ = (S, x) => (S.amp || 0) * Math.sin(Math.PI * cl((x + XL) / (2 * XL))) * Math.sin(S.ph || 0);
const cableY = (x) => { const a = Math.abs(x); if (a <= 30) return -1.6 + 2.8 * (a / 30) ** 2; const t = (a - 30) / 30; return 1.2 - 0.7 * t - 1.0 * Math.sin(Math.PI * t); };

export async function buildWorld(ctx) {
  const { THREE, P, world, add, box, toon } = ctx;
  const MK = await loadModels(ctx), NC = { cast: false };
  const M = (c, o = {}) => toon({ color: c, ...o }), BAS = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, fog: false, ...o });
  const grp = (x, y, z, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const cyl = (rt, rb, h, mat, x, y, z, parent = world, seg = 18, o = {}) => add(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z, parent, o);
  const ball = (r, mat, x, y, z, parent = world, o = {}) => add(new THREE.SphereGeometry(r, 16, 12), mat, x, y, z, parent, o);
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const r = P.rng(2000);
  const skipNd = (m) => { m.userData.ndSkip = true; return m; };
  const txt = (w, h, bg, fg, t, size = 70, border = true) => cv(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); if (border) { g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(10, 10, w - 20, h - 20); } g.fillStyle = fg; g.font = `900 ${size}px Montserrat, "DejaVu Sans", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; const L = t.split('|'); L.forEach((s, i) => g.fillText(s, w / 2, h / 2 + (i - (L.length - 1) / 2) * size * 1.05 + 4)); });
  const STEEL = '#aab4c0', STEEL2 = '#7d8896', YEL = '#f2c230';

  // ---------- fleuve : eau peinte qui défile ----------
  const waterT = P.tex(cv(256, 256, (g, w, h) => { g.fillStyle = '#4f9bbd'; g.fillRect(0, 0, w, h); for (let k = 0; k < 90; k++) { g.strokeStyle = r() < 0.5 ? 'rgba(255,255,255,0.55)' : 'rgba(30,80,130,0.35)'; g.lineWidth = 3; const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 14, y - 6, x + 28, y); g.stroke(); } }), 26, 26);
  const water = add(new THREE.PlaneGeometry(400, 400), toon({ map: waterT }), 0, -7, 0, world, NC); water.rotation.x = -Math.PI / 2; skipNd(water);
  // quais en pierre (x = ±60) et esplanades
  const quayT = P.tex(cv(256, 256, (g, w, h) => { g.fillStyle = '#c9b99a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8f8068'; g.lineWidth = 4; for (let j = 0; j < 8; j++) { g.beginPath(); g.moveTo(0, j * 32); g.lineTo(w, j * 32); g.stroke(); for (let i = 0; i < 4; i++) { const x = i * 64 + (j % 2) * 32; g.beginPath(); g.moveTo(x, j * 32); g.lineTo(x, j * 32 + 32); g.stroke(); } } }), 8, 3);
  const paveT = P.tex(cv(256, 256, (g, w, h) => { g.fillStyle = '#d7c9ae'; g.fillRect(0, 0, w, h); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { g.fillStyle = (i + j) % 2 ? '#cbbb9d' : '#e0d3ba'; g.fillRect(i * 64 + 2, j * 64 + 2, 60, 60); } }), 30, 30);
  for (const s of [-1, 1]) {
    add(box(2, 7.2, 400), toon({ map: quayT }), s * 61, -3.5, 0, world, NC);
    add(box(120, 0.3, 400), toon({ map: paveT }), s * 121, 0, 0, world, NC);                  // esplanade (dessus à y = 0.15)
  }
  // ---------- piliers dans le fleuve (x = ±30) : lames d'acier + chapiteau, câbles porteurs ----------
  for (const px of [-30, 30]) {
    add(box(5, 2.2, 10.5), M('#7c8696'), px, -6.4, 0, world, NC);
    for (const s of [-1, 1]) { add(box(1.1, 8.6, 1.0), M(STEEL2), px, -3.1, s * 3.7, world, NC); add(box(1.5, 0.5, 1.5), M('#5a6372'), px, 1.35, s * 3.7, world, NC); }
    add(box(1.0, 0.5, 8.4), M('#5a6372'), px, -0.9, 0, world, NC);                              // traverse sous le tablier
  }
  // ---------- tronçons du pont (30 x 4 m) ----------
  const segs = [], flagsAll = [];
  const deckT = P.tex(cv(256, 128, (g, w, h) => { g.fillStyle = '#d3dae2'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8c96a6'; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke(); } g.beginPath(); g.moveTo(0, 64); g.lineTo(w, 64); g.stroke(); g.fillStyle = 'rgba(255,255,255,0.5)'; for (let k = 0; k < 40; k++) g.fillRect(r() * w, r() * h, 8 + r() * 14, 2); }), 1, 1);
  const FLAGC = ['#d8321f', '#f2c230', '#1fa0b0', '#f07a10', '#e0509a', '#3a6ad8'];
  for (let i = 0; i < NS; i++) {
    const xc = -XL + SW / 2 + i * SW, g = grp(xc, 0, 0);
    g.userData = { xc }; segs.push(g);
    add(box(SW + 0.12, 0.3, 6.0), toon({ map: deckT }), 0, 0, 0, g, NC);
    for (const s of [-1, 1]) {
      add(box(SW + 0.12, 0.1, 0.16), BAS('#fff2b0'), 0, -0.12, s * 3.02, g, NC);                      // liseré lumineux
      add(box(SW + 0.1, 0.07, 0.07), M('#e8edf2'), 0, 1.15, s * 3.0, g, NC); add(box(SW + 0.1, 0.05, 0.05), M('#e8edf2'), 0, 0.65, s * 3.0, g, NC);
      for (const px of [-1.5, 0.5]) add(box(0.06, 1.1, 0.06), M('#e8edf2'), px, 0.65, s * 3.0, g, NC);
      // câble porteur (segment incliné) et bras de suspension
      const xa = xc - SW / 2, xb = xc + SW / 2, ya = cableY(xa), yb = cableY(xb), len = Math.hypot(SW, yb - ya);
      const c = add(box(len + 0.05, 0.13, 0.13), M(STEEL2), 0, (ya + yb) / 2, s * 3.6, g, NC); c.rotation.z = Math.atan2(yb - ya, SW);
      const ym = cableY(xc), top = Math.max(ym, 0), bot = Math.min(ym, 0);
      add(box(0.08, top - bot, 0.08), M(STEEL), 0, (top + bot) / 2, s * 3.6, g, NC);
      if (Math.abs(ym) > 0.05) { const b = add(box(0.07, 0.07, 0.65), M(STEEL), 0, 0, s * 3.3, g, NC); b.position.y = 0; }
    }
    if (i % 3 === 1) { const f = grp(0.5, 0, 3.0, g); cyl(0.03, 0.03, 2.6, M('#e8edf2'), 0, 1.4, 0, f, 6, NC); const fl = add(box(0.9, 0.5, 0.03), M(FLAGC[i % 6]), 0.5, 2.45, 0, f, NC); flagsAll.push([fl, i]); }
    if (i % 3 === 2) { const f = grp(-0.5, 0, -3.0, g); cyl(0.03, 0.03, 2.6, M('#e8edf2'), 0, 1.4, 0, f, 6, NC); const fl = add(box(0.9, 0.5, 0.03), M(FLAGC[(i + 3) % 6]), 0.5, 2.45, 0, f, NC); flagsAll.push([fl, i]); }
  }
  const segOf = (x) => segs[Math.max(0, Math.min(NS - 1, Math.floor((x + XL) / SW)))];
  const inSeg = (x, y, z) => { const sg = segOf(x); return { g: sg, x: x - sg.userData.xc, y, z }; };
  // banderole d'ouverture (x = -48)
  { const a = inSeg(48, 0, 0), g = a.g; for (const s of [-1, 1]) add(box(0.14, 4.2, 0.14), M('#e8edf2'), a.x, 2.1, s * 3.0, g, NC);
    const bn = add(box(0.1, 1.5, 6.2), toon({ map: P.tex(cv(512, 128, (c, w, h) => { c.fillStyle = '#d8321f'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '900 56px Montserrat, "DejaVu Sans", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('OUVERTURE DU PONT', w / 2, h / 2); }), 1, 1) }), a.x, 4.1, 0, g, NC); bn.geometry.dispose(); bn.geometry = new THREE.BoxGeometry(0.1, 1.5, 6.2); }
  // le titre du journal : panneau « LE PONT QUI FLAGEOLE » (face vers -x), croix rouge à la fin
  const board = (() => { const a = inSeg(BOARD[0], 0, BOARD[2]), g = grp(a.x, 0.15, BOARD[2], a.g);
    for (const z of [-0.9, 0.9]) add(box(0.12, 1.6, 0.12), M('#3a2a22'), 0, 0.8, z, g, NC);
    const tex = P.tex(cv(512, 330, (c, w, h) => { c.fillStyle = '#f4efe0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#271925'; c.lineWidth = 8; c.strokeRect(8, 8, w - 16, h - 16); c.fillStyle = '#271925'; c.font = '900 40px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('LE JOURNAL', w / 2, 52); c.fillRect(30, 84, w - 60, 4);
      c.fillStyle = '#c8201c'; c.font = '900 64px Montserrat, "DejaVu Sans", sans-serif'; c.fillText('LE PONT', w / 2, 150); c.fillText('QUI FLAGEOLE', w / 2, 222); c.fillStyle = '#9aa0ac'; for (let k = 0; k < 3; k++) c.fillRect(60, 262 + k * 16, w - 120 - k * 50, 6); }), 1, 1);
    const pn = add(box(0.1, 1.5, 2.3), M('#fff'), 0, 2.2, 0, g, NC); pn.geometry.dispose(); pn.geometry = new THREE.BoxGeometry(0.1, 1.5, 2.3); pn.material = toon({ map: tex });
    const cross = grp(0, 2.2, 0, g); for (const sg of [-1, 1]) for (const sx of [-1, 1]) { const b = add(box(0.05, 0.22, 2.7), BAS('#d8101c'), sx * 0.09, 0, 0, cross, NC); b.rotation.x = sg * 0.5; }
    return { g, cross }; })();
  // barrière « PONT FERMÉ » (x = -14)
  const barr = (() => { const a = inSeg(BARR[0], 0, 0), g = grp(a.x, 0.15, 0, a.g);
    for (const s of [-1, 1]) add(box(0.14, 1.3, 0.14), M('#e8edf2'), 0, 0.65, s * 3.0, g, NC);
    const bt = P.tex(cv(128, 32, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#fff' : '#d8321f'; c.fillRect(i * 16, 0, 16, h); } }), 6, 1);
    const bar = add(box(0.16, 0.34, 6.0), toon({ map: bt }), 0, 1.0, 0, g, NC); bar.geometry.dispose(); bar.geometry = new THREE.BoxGeometry(0.16, 0.34, 6.0);
    const sg = add(box(0.1, 1.1, 2.6), M('#fff'), 0, 1.9, 0, g, NC); sg.geometry.dispose(); sg.geometry = new THREE.BoxGeometry(0.1, 1.1, 2.6); sg.material = toon({ map: P.tex(txt(512, 220, '#d8321f', '#ffffff', 'PONT|FERMÉ', 84), 1, 1) });
    sg.rotation.y = 0; return g; })();
  // amortisseurs sous le tablier (x = -4..4) : gros cylindres rouges et tiges d'acier, glaçage jaune quand ils travaillent
  const damps = [];
  for (const dx of [-6, -2, 2, 6]) { const a = inSeg(dx, 0, 0), g = grp(a.x, -0.95, 0, a.g);
    add(box(2.6, 0.3, 4.6), M('#4a5260'), 0, 0.5, 0, g, NC);                                      // poutre sous le tablier
    const body = cyl(0.42, 0.42, 2.2, M('#d8321f'), 0, 0, 0, g, 20, NC); body.rotation.x = Math.PI / 2;
    const rod = grp(0, 0, 0, g); const rd = cyl(0.14, 0.14, 3.6, M('#dfe4ea'), 0, 0, 0, rod, 12, NC); rd.rotation.x = Math.PI / 2;
    const hl = ball(0.32, BAS(YEL), 0, 0, 1.9, rod, NC); const hl2 = ball(0.32, BAS(YEL), 0, 0, -1.9, rod, NC);
    const ring = skipNd(cyl(0.62, 0.62, 2.0, BAS(YEL, { transparent: true, opacity: 0.0 }), 0, 0, 0, g, 20, NC)); ring.rotation.x = Math.PI / 2;
    damps.push({ rod, ring }); }
  // ---------- cathédrale à dôme au bout du pont (x = 110) ----------
  { const cx = 112, st = M('#efe6d2'), grey = M('#8fa0b6');
    add(box(36, 14, 26), st, cx, 7, 0, world, NC); add(box(36.6, 1, 26.6), M('#cdbf9f'), cx, 14.4, 0, world, NC);
    for (let k = -4; k <= 4; k++) add(box(1.2, 11, 1.2), M('#f6efdc'), cx - 18.4, 6.3, k * 2.8, world, NC);
    add(box(22, 3.6, 22), st, cx + 2, 16.4, 0, world, NC);
    cyl(10, 11, 7, st, cx + 2, 19.5, 0, world, 28, NC); for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; add(box(0.8, 5.6, 0.8), M('#f6efdc'), cx + 2 + Math.cos(a) * 10.6, 19.5, Math.sin(a) * 10.6, world, NC); }
    const dome = add(new THREE.SphereGeometry(10, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), grey, cx + 2, 23, 0, world, NC);
    cyl(1.8, 2.2, 4, st, cx + 2, 33.8, 0, world, 14, NC); ball(1.6, M('#e8c050'), cx + 2, 36.4, 0, world, NC); add(box(0.3, 3, 0.3), M('#e8c050'), cx + 2, 38.4, 0, world, NC); add(box(1.6, 0.3, 0.3), M('#e8c050'), cx + 2, 38.4, 0, world, NC);
    for (const z of [-11, 11]) { add(box(6, 26, 6), st, cx - 17, 13, z, world, NC); add(box(5, 6, 5), M('#d8d0bc'), cx - 17, 28.5, z, world, NC); add(new THREE.ConeGeometry(2.8, 4, 4), grey, cx - 17, 33.5, z, world, NC); } }
  // ---------- immeubles des deux rives, cheminée de brique ----------
  const bT = (c1, c2) => P.tex(cv(128, 128, (g, w, h) => { g.fillStyle = c1; g.fillRect(0, 0, w, h); g.fillStyle = c2; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) g.fillRect(8 + i * 30, 10 + j * 30, 16, 20); }), 3, 3);
  const PAL = [['#e0b27a', '#5a7a9a'], ['#c8604a', '#f4e4c0'], ['#e8d8a8', '#7a5a4a'], ['#9ab0c8', '#f4f0e0'], ['#d89a6a', '#3a5a7a'], ['#c8c0b0', '#6a5a50']];
  for (const s of [-1, 1]) for (let i = 0; i < 11; i++) { const z = -105 + i * 21 + r() * 4, h = 14 + r() * 16, [a, b] = PAL[(i + (s > 0 ? 2 : 0)) % 6], x = s * (74 + r() * 8);
    if (s > 0 && Math.abs(z) < 24) continue; add(box(16, h, 16), toon({ map: bT(a, b) }), x, h / 2, z, world, NC); add(box(17, 1, 17), M('#6a4a3a'), x, h + 0.5, z, world, NC); }
  cyl(3.2, 4, 62, M('#a0503e'), -92, 31, -38, world, 16, NC); cyl(3.7, 3.7, 4, M('#e8e0cc'), -92, 60, -38, world, 16, NC);
  for (let i = 0; i < 12; i++) MK.put('campagne/tree_single_' + 'AB'[i % 2], (i % 2 ? 66 : -66) + r() * 3, 0.15, -55 + i * 9, { s: 2.4 + r(), tint: '#9bb36a' });
  // tente et étals de fête à l'entrée sud
  for (let i = 0; i < 3; i++) { const g = grp(-68, 0.15, -10 + i * 9); add(box(3, 1.1, 1.6), M(['#d8321f', '#f2c230', '#1fa0b0'][i]), 0, 0.55, 0, g, NC); add(box(3.4, 0.12, 2.2), M('#fff'), 0, 2.4, 0, g, NC); for (const sx of [-1, 1]) add(box(0.1, 2.4, 0.1), M('#3a2a22'), sx * 1.6, 1.2, 0.8, g, NC); }
  for (let i = 0; i < 4; i++) MK.put(i % 2 ? 'campagne/crate_A_small' : 'campagne/sack', -64 + (i % 2) * 2, 0.15, 6 + i * 1.2, { s: 1.3, yaw: i * 40 });
  // bateau de promenade sur le fleuve
  const boat = grp(14, -6.4, 0); add(box(2.8, 1.2, 9), M('#f4f1e6'), 0, 0.5, 0, boat, NC); add(box(2.9, 0.4, 9.1), M('#d8321f'), 0, 0, 0, boat, NC); add(box(2.2, 1.2, 4), M('#e8edf2'), 0, 1.7, -0.5, boat, NC); add(box(2.3, 0.5, 3.4), BAS('#8cc8e8'), 0, 1.9, -0.5, boat, NC); add(box(2.4, 0.15, 4.4), M('#3a6ad8'), 0, 2.4, -0.5, boat, NC);
  // ---------- bulle « bus » (x = 300) : un bus qui freine ----------
  const bus = grp(...BUS);
  add(box(14, 0.3, 5), M('#5a5f6e'), 0, -0.15, 0, bus, NC); add(box(14, 4.2, 0.3), M('#e9eef4'), 0, 2.0, -2.4, bus, NC); add(box(14, 1.2, 0.2), M('#2f6fb8'), 0, 0.7, -2.2, bus, NC);
  for (let i = 0; i < 4; i++) add(box(2.6, 1.6, 0.1), BAS('#a8d8f0'), -5 + i * 3.3, 2.7, -2.22, bus, NC);
  add(box(14, 0.3, 5), M('#f4f4f8'), 0, 4.2, 0, bus, NC);
  for (const x of [-3.6, 0, 3.6]) cyl(0.07, 0.07, 4.2, M(YEL), x, 2.1, 0.2, bus, 8, NC);
  cyl(0.06, 0.06, 14, M(YEL), 0, 3.9, 0.2, bus, 8, NC).rotation.z = Math.PI / 2;
  for (const x of [-5.2, 5.2]) { add(box(2.4, 0.5, 1.2), M('#2f6fb8'), x, 1.0, -1.6, bus, NC); add(box(2.4, 1.2, 0.3), M('#2f6fb8'), x, 1.7, -2.0, bus, NC); }
  const strap = grp(2.0, 3.9, 0.2, bus); cyl(0.03, 0.03, 0.9, M('#2f3440'), 0, -0.45, 0, strap, 6, NC); const hd = add(new THREE.TorusGeometry(0.2, 0.05, 8, 14), M('#e8483a'), 0, -1.0, 0, strap, NC);
  const strap2 = grp(-2.0, 3.9, 0.2, bus); cyl(0.03, 0.03, 0.9, M('#2f3440'), 0, -0.45, 0, strap2, 6, NC); add(new THREE.TorusGeometry(0.2, 0.05, 8, 14), M('#e8483a'), 0, -1.0, 0, strap2, NC);
  // flèche de freinage jaune (dans le bus)
  const mkArrow = (col, len = 2.4) => { const a = new THREE.Group(); add(box(len, 0.28, 0.12), BAS(col), 0, 0, 0, a, NC); const hd = add(new THREE.ConeGeometry(0.42, 0.7, 4), BAS(col), len / 2 + 0.3, 0, 0, a, NC); hd.rotation.z = -Math.PI / 2; return a; };
  const busArr = mkArrow('#f2c230', 2.6); busArr.position.set(300 - 2.4, 1.2, 1.6); busArr.rotation.y = Math.PI; world.add(busArr);
  // flèches de force sur le pont (bleu : la foule pousse ; jaune : le pont repousse)
  const aBlue = [], aYel = [];
  for (let i = 0; i < 5; i++) { const a = mkArrow('#2f8cff', 2.2); a.rotation.y = -Math.PI / 2; a.position.set(0 + i * 2.5, 1.3, 0); world.add(a); aBlue.push(a); }
  for (let i = 0; i < 3; i++) { const a = mkArrow('#ffd21a', 3.4); a.rotation.y = Math.PI / 2; a.position.set(-5 + i * 5, 3.0, 0); world.add(a); aYel.push(a); }
  skipNd(busArr); [...aBlue, ...aYel].forEach((a) => a.traverse(skipNd));

  // ================= état =================
  const state = (S = {}, f = 0) => {
    const ph = S.ph || 0;
    segs.forEach((g) => { const z = swayZ(S, g.userData.xc); g.position.z = z; g.rotation.x = -0.012 * (S.amp || 0) * Math.cos(ph) * 1.0; });
    flagsAll.forEach(([fl, i]) => { fl.rotation.y = 0.35 * Math.sin(f * 0.17 + i); });
    board.cross.visible = !!S.boardX; board.g.visible = !!S.board;
    barr.visible = (S.barrier || 0) > 0.02; barr.position.y = 0.15 + 1.6 * (1 - cl(S.barrier || 0)) ** 2; barr.scale.z = 1;
    damps.forEach((d, k) => { d.rod.position.z = 0.55 * Math.sin(ph + k * 0.4) * cl((S.amp || 0) * 1.2 + 0.1) * (S.damp ? 1 : 0.2); d.ring.material.opacity = 0.35 * cl(S.damp || 0) * (0.5 + 0.5 * Math.sin(f * 0.5)); });
    boat.position.z = (S.boatZ ?? 0); boat.rotation.z = 0.02 * Math.sin(f * 0.1);
    water.material.map.offset.set(0, -f * 0.0006);
    const a = S.arrows || { k: 0, y: 0, dir: 1 }, zc = swayZ(S, 0);
    aBlue.forEach((m, i) => { m.visible = a.k > 0.03; m.scale.setScalar(Math.max(0.01, 0.7 * a.k)); m.rotation.y = -Math.PI / 2 * (a.dir || 1); m.position.set(0 + i * 2.5, 1.3, swayZ(S, i * 2.5) + (i % 2 ? 1.3 : -1.3)); });
    aYel.forEach((m, i) => { m.visible = a.y > 0.03; m.scale.setScalar(Math.max(0.01, 0.8 * a.y)); m.rotation.y = Math.PI / 2 * (a.dir || 1); m.position.set(2 + i * 4, 2.8, swayZ(S, 2 + i * 4)); });
    bus.visible = !!S.bus; busArr.visible = !!S.bus && (S.brakeArrow || 0) > 0.02; busArr.scale.setScalar(Math.max(0.01, S.brakeArrow || 0));
    strap.rotation.z = S.strap || 0; strap2.rotation.z = (S.strap || 0) * 0.8; water.visible = !S.bus;
  };
  return { DECK, clouds: [], state, onLight: () => {} };
}
