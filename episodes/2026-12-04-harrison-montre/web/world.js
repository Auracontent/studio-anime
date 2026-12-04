// Monde de « La montre qui trouve la longitude » : cinq lieux.
//  1. ATELIER   (x = 0)   : l'horloger (bureau chaud + établi), des montres 3D (S.watches), la caisse (S.caisse).
//  2. PARLEMENT (x = 200) : salle rouge et or, coffre de pièces, affiche « 20 000 ».
//  3. MER       (x = 500) : la mer (envAt.sea), le bateau (S.ship, qui se brise sur les rochers : S.ship.wreck), rochers et phare.
//  4. PORT      (x = 700) : port de la Jamaïque (palmiers), la caisse ouverte sur le quai.
//  5. GLOBE     (x = 900) : le globe qui tourne, le soleil, deux horloges (Londres / bateau) et le quartier de 15 degrés.
import { loadModels } from '../models.js';
import { buildInterieur } from '../library/interieur.js';
import { buildExterieur } from '../library/exterieur.js';
import { propKit } from '../library/props.js';
export const ATE = [0, 0, 0], PAR = [200, 0, 0], MER = [500, 0, 0], POR = [700, 0, 0], GLO = [900, 0, 0];
export const BENCH_Y = 0.95;
export async function buildWorld(ctx) {
  const { THREE, P, world, add, box, toon } = ctx;
  const MK = await loadModels(ctx), K = propKit(ctx, { seed: 1204 });
  const M = (c) => toon({ color: c }), NC = { cast: false }, BASIC = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, fog: false, ...o });
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const grp = (x, y, z, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const cyl = (rt, rb, h, mat, x, y, z, parent, seg = 16) => add(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z, parent, NC);
  const ball = (rad, mat, x, y, z, parent, sx = 1, sy = 1, sz = 1) => { const m = add(new THREE.SphereGeometry(rad, 14, 10), mat, x, y, z, parent, NC); m.scale.set(sx, sy, sz); return m; };
  const BRASS = M('#e0a82a'), BRASS2 = M('#b8801e'), CREAM = M('#fff6dc'), INK = M('#271925'), RED = M('#d8322a');

  // =====================================================================================  1. ATELIER
  const A = buildInterieur(ctx, MK, { style: 'bureau', at: ATE, seed: 52, dehors: 'jour', murs: { haut: '#f2d49a', bas: '#8a4a2a', liseré: '#fff0cc' }, sol: 'planches', solCol: ['#c89a62', '#8a5e38'] });
  A.group.children.forEach((c) => { if (c.position.z > -3.6 && c.position.z < -1.5 && Math.abs(c.position.x) < 1.7 && c.position.y < 0.3) c.visible = false; });   // on libère l'avant : le bureau cède la place à l'établi
  { const b = grp(0, 0, -1.55);   // établi
    add(box(2.6, 0.12, 0.95), M('#b07a40'), 0, BENCH_Y - 0.06, 0, b, NC); add(box(2.5, 0.08, 0.85), M('#8a5a30'), 0, 0.45, 0, b, NC);
    for (const sx of [-1.2, 1.2]) add(box(0.12, BENCH_Y - 0.1, 0.8), M('#7a4a28'), sx, (BENCH_Y - 0.1) / 2, 0, b, NC);
    for (const [x, c] of [[-1.0, '#d8322a'], [-0.7, '#2f8fb0']]) add(box(0.16, 0.12, 0.22), M(c), x, BENCH_Y + 0.06, 0.15, b, NC);   // petites boîtes d'outils
    cyl(0.07, 0.07, 0.4, M('#f4f1e6'), 1.05, BENCH_Y + 0.2, -0.1, b, 8);   // pot d'outils
    for (let i = 0; i < 4; i++) { const t = add(box(0.02, 0.3, 0.02), M(['#c0c4cc', '#f2c230', '#d8322a', '#c0c4cc'][i]), 1.05 + (i - 1.5) * 0.025, BENCH_Y + 0.5, -0.1, b, NC); t.rotation.z = (i - 1.5) * 0.18; }
    for (const [x, y, s] of [[-0.95, 0.22, 0.6], [-0.7, 0.25, 0.5]]) { const gg = new THREE.Group(); gg.position.set(x, BENCH_Y + 0.02, -0.18); b.add(gg); void y; void s; }
  }
  // étagère de pendules au mur du fond
  for (const [x, y, s] of [[-2.6, 2.3, 0.7], [-1.5, 2.45, 0.55], [1.6, 2.4, 0.6], [2.7, 2.2, 0.75]]) { const c = grp(ATE[0] + x, y, -3.85); cyl(0.3 * s, 0.3 * s, 0.1, BRASS, 0, 0, 0, c, 20).rotation.x = Math.PI / 2; cyl(0.25 * s, 0.25 * s, 0.11, CREAM, 0, 0, 0.01, c, 20).rotation.x = Math.PI / 2; add(box(0.02, 0.2 * s, 0.02), INK, 0, 0.08 * s, 0.07, c, NC); add(box(0.15 * s, 0.02, 0.02), INK, 0.05 * s, 0, 0.07, c, NC); }

  // ---------- une montre (ouverte : on voit le balancier battre) ----------
  const mkGear = (r, n, mat, parent, x, y, z) => { const g = grp(x, y, z, parent); cyl(r, r, 0.02, mat, 0, 0, 0, g, 18).rotation.x = Math.PI / 2; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, t = add(box(r * 0.28, r * 0.3, 0.02), mat, Math.cos(a) * r, Math.sin(a) * r, 0, g, NC); t.rotation.z = a; } return g; };
  const mkWatch = () => {
    const G = grp(0, 0, 0); G.visible = false;
    const S = grp(0, 0, 0, G);
    cyl(0.3, 0.3, 0.11, BRASS, 0, 0, 0, S, 28).rotation.x = Math.PI / 2;
    add(new THREE.TorusGeometry(0.3, 0.035, 8, 32), BRASS2, 0, 0, 0.05, S, NC);
    cyl(0.255, 0.255, 0.02, CREAM, 0, 0, 0.056, S, 28).rotation.x = Math.PI / 2;
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; const t = add(box(i % 3 ? 0.014 : 0.026, i % 3 ? 0.04 : 0.06, 0.012), INK, Math.sin(a) * 0.215, Math.cos(a) * 0.215, 0.07, S, NC); t.rotation.z = -a; }
    const hh = grp(0, 0.0, 0.08, S); G.userData.hourH = add(box(0.022, 0.12, 0.012), INK, 0, 0.06, 0, grp(0, 0.04, 0.0, hh), NC); G.userData.minH = add(box(0.014, 0.19, 0.012), RED, 0, 0.095, 0.004, grp(0, 0.04, 0.0, hh), NC);
    G.userData.hh = hh; G.userData.hhs = hh.children;
    // fenêtre du balancier (en bas du cadran) : disque sombre + balancier doré qui oscille + spiral
    cyl(0.1, 0.1, 0.012, M('#3a2a3a'), 0, -0.1, 0.069, S, 20).rotation.x = Math.PI / 2;
    const bal = grp(0, -0.1, 0.085, S); add(new THREE.TorusGeometry(0.075, 0.014, 8, 24), M('#f2c230'), 0, 0, 0, bal, NC);
    for (let i = 0; i < 3; i++) { const sp = add(box(0.15, 0.012, 0.012), M('#f2c230'), 0, 0, 0, bal, NC); sp.rotation.z = (i / 3) * Math.PI; }
    add(new THREE.TorusGeometry(0.035, 0.005, 6, 16), M('#d8d0c0'), 0, 0, 0.004, bal, NC);
    G.userData.bal = bal;
    mkGear(0.06, 8, M('#e8e0d0'), S, -0.12, -0.06, 0.082); mkGear(0.045, 7, M('#c0c4cc'), S, 0.11, -0.04, 0.082);
    for (const [x, y] of [[0.0, -0.205], [-0.14, -0.15], [0.14, -0.15]]) ball(0.012, M('#d8322a'), x, y, 0.085, S);
    cyl(0.04, 0.04, 0.08, BRASS2, 0, 0.35, 0, S, 10); add(new THREE.TorusGeometry(0.075, 0.014, 6, 16), BRASS, 0, 0.42, 0, S, NC);   // couronne et anneau
    G.userData.S = S;
    return G;
  };
  const WATCHES = [mkWatch(), mkWatch(), mkWatch(), mkWatch()];
  // petit coussin rouge sous la montre en vitrine
  // ---------- la caisse en bois (S.caisse = { x, y, z, lid, s, ry }) ----------
  const caisse = grp(0, 0, 0); caisse.visible = false;
  add(box(1.5, 0.7, 1.0), M('#b8803e'), 0, 0.35, 0, caisse, NC);
  for (const z of [-0.45, 0.45]) add(box(1.56, 0.12, 0.08), M('#7a4a22'), 0, 0.5, z, caisse, NC);
  for (const x of [-0.6, 0.6]) add(box(0.1, 0.74, 1.04), M('#7a4a22'), x, 0.35, 0, caisse, NC);
  const cushion = add(box(1.3, 0.06, 0.8), M('#c8322a'), 0, 0.7, 0, caisse, NC);
  const lidPivot = grp(0, 0.72, -0.5, caisse); add(box(1.56, 0.1, 1.04), M('#9a6a30'), 0, 0.05, 0.5, lidPivot, NC); add(box(1.4, 0.04, 0.12), M('#7a4a22'), 0, 0.12, 0.5, lidPivot, NC);
  void cushion;
  // ficelles / sceau de cire
  ball(0.07, M('#c8322a'), 0.0, 0.58, 0.51, caisse, 1, 1, 0.5);

  // =====================================================================================  2. PARLEMENT
  const B = buildInterieur(ctx, MK, { style: 'bureau', at: PAR, seed: 63, dehors: 'jour', w: 12, murs: { haut: '#9a2a3a', bas: '#3a2a4a', liseré: '#e8c050' }, sol: 'damier', solCol: ['#f2ead8', '#8a7a6a'] });
  B.group.children.forEach((c) => { if (c.position.z > -3.6 && c.position.z < -1.0 && Math.abs(c.position.x) < 2.6 && c.position.y < 0.3) c.visible = false; });
  { const t = grp(PAR[0], 0, -2.3);   // grande table et le coffre ouvert de pièces
    add(box(3.4, 0.1, 1.2), M('#6a3a22'), 0, 0.85, 0, t, NC); for (const sx of [-1.5, 1.5]) add(box(0.14, 0.85, 1.0), M('#4a2a1a'), sx, 0.42, 0, t, NC);
    MK.put('donjon/chest_gold', PAR[0] - 0.9, 0.9, -2.3, { s: 1.0, yaw: 0 }); MK.put('donjon/coin_stack_large', PAR[0] + 0.1, 0.9, -2.0, { s: 0.8 }); MK.put('donjon/coin_stack_large', PAR[0] + 0.5, 0.9, -2.4, { s: 0.7 }); MK.put('donjon/coin_stack_medium', PAR[0] + 0.9, 0.9, -2.1, { s: 0.8 });
    MK.put('campagne/sack', PAR[0] + 1.3, 0.9, -2.4, { s: 1.0 });
  }
  for (const x of [-3.6, -1.2, 1.2, 3.6]) MK.put('donjon/banner_shield_red', PAR[0] + x, 2.2, -3.9, { s: 1.0 });
  // affiche « 20 000 »
  { const aff = add(new THREE.PlaneGeometry(2.0, 1.2), toon({ map: P.tex(cv(512, 300, (x, w, h) => { x.fillStyle = '#f6ecc8'; x.fillRect(0, 0, w, h); x.strokeStyle = '#8a1a2a'; x.lineWidth = 12; x.strokeRect(10, 10, w - 20, h - 20); x.fillStyle = '#8a1a2a'; x.font = '900 120px Montserrat, "DejaVu Sans", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('20 000', w / 2, h * 0.42); x.font = '900 70px Montserrat, "DejaVu Sans", sans-serif'; x.fillText('LIVRES', w / 2, h * 0.76); }), 1, 1) }), PAR[0], 2.3, -3.85, world, NC); void aff; }

  // =====================================================================================  3. MER
  const ship = new THREE.Group(); world.add(ship); ship.visible = false;
  { const sh = new THREE.Shape(); [[-7, 1.1], [-7.2, 0.2], [-6.5, -0.45], [-4, -0.7], [4, -0.7], [7.2, -0.1], [8.3, 1.9], [7.4, 1.6], [-7, 1.1]].forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y)));
    const hg = new THREE.ExtrudeGeometry(sh, { depth: 3.6, bevelEnabled: false }); hg.translate(0, 0, -1.8); add(hg, M('#8a4a2a'), 0, 0, 0, ship); }
  add(box(15, 0.14, 3.7), M('#f2e6c8'), 0.4, 0.55, 0, ship); add(box(15, 0.14, 3.7), M('#f2e6c8'), 0.4, 0.15, 0, ship); add(box(14, 0.12, 3.5), M('#b8864a'), 0.2, 1.12, 0, ship);
  add(box(4.2, 0.8, 3.5), M('#a8683a'), -4.9, 1.5, 0, ship); add(box(4.3, 0.12, 3.6), M('#f2e6c8'), -4.9, 1.95, 0, ship);
  for (const z of [-1.75, 1.75]) for (let i = 0; i < 5; i++) add(box(0.08, 0.5, 0.08), M('#f2e6c8'), -6.7 + i * 1.0, 2.25, z, ship);
  const sails = [];
  for (const [mx, mh, sw, sh2] of [[3.0, 9.5, 5.2, 6], [-3.2, 8, 3.8, 5]]) { add(new THREE.CylinderGeometry(0.11, 0.17, mh, 8), M('#5a3b22'), mx, mh / 2 + 1, 0, ship);
    const sg = new THREE.PlaneGeometry(sw, sh2, 8, 8), pp = sg.attributes.position; for (let i = 0; i < pp.count; i++) pp.setZ(i, 0.55 * Math.cos((pp.getX(i) / sw) * Math.PI) * (1 - (pp.getY(i) / sh2 + 0.5) * 0.3)); sg.computeVertexNormals();
    sails.push(add(sg, toon({ color: '#f6efdc', side: THREE.DoubleSide }), mx, mh * 0.55 + 1.3, 0.18, ship));
    add(box(0.1, 0.1, sw + 0.3), M('#5a3b22'), mx, mh * 0.55 + 1.3 - sh2 / 2 - 0.1, 0, ship); add(box(sw + 0.4, 0.12, 0.12), M('#5a3b22'), mx, mh * 0.55 + 1.3 + sh2 / 2, 0, ship); }
  add(new THREE.CylinderGeometry(0.08, 0.12, 4, 6), M('#5a3b22'), 8.3, 2.3, 0, ship).rotation.z = -1.1; add(box(0.15, 1.8, 0.7), M('#5a3b22'), -7.3, 0.3, 0, ship);
  for (const [fx, fz, c] of [[0, 0.6, '#d9822b'], [-1.0, -0.5, '#6a4a2a'], [4.6, 0.8, '#c0a070']]) add(box(0.8, 0.8, 0.8), M(c), fx, 1.55, fz, ship);
  // rochers (sortent de la mer) et un phare au loin
  const rocks = grp(MER[0], 0, 0);
  for (const [x, z, s, n, yaw] of [[14, -11.5, 6, 'A', 20], [19, -13.5, 5.5, 'C', 70], [11.5, -15, 4.5, 'B', 140], [25, -10, 8, 'D', 10], [8, -6, 3, 'E', 300], [-10, -26, 8, 'B', 90]]) MK.put('campagne/rock_single_' + n, MER[0] + x, -0.8, z, { s, yaw, tint: '#c8b8aa' });
  void rocks;
  { const ph = grp(MER[0] + 36, -0.5, -30); cyl(1.6, 2.4, 14, M('#f4f1e6'), 0, 7, 0, ph, 14); cyl(1.75, 1.75, 1.6, M('#d8322a'), 0, 4.0, 0, ph, 14); cyl(1.75, 1.75, 1.6, M('#d8322a'), 0, 9.0, 0, ph, 14); cyl(2.0, 2.0, 0.3, M('#2f3440'), 0, 14.1, 0, ph, 14); ball(0.9, BASIC('#fff0a0'), 0, 15.0, 0, ph); cyl(0.2, 1.1, 1.2, M('#d8322a'), 0, 16.2, 0, ph, 10); }
  const wreck = grp(0, 0, 0);   // planches qui flottent après le naufrage
  for (let i = 0; i < 7; i++) { const p = add(box(1.6 - i * 0.12, 0.1, 0.35), M(['#8a4a2a', '#b8864a', '#5a3b22'][i % 3]), 0, 0, 0, wreck, NC); p.userData.k = i; }
  wreck.visible = false;

  // =====================================================================================  4. PORT (Jamaïque)
  const V = buildExterieur(ctx, MK, { style: 'port', at: POR, seed: 71, enseignes: ['DOUANE', 'RHUM', 'AUBERGE'], couleurs: ['#f2c14e', '#e8483a', '#2f8fb0', '#f4f1e6', '#e88a3a', '#6ac0a8'] });
  for (const [x, z, s] of [[-7.5, -5.6, 1.3], [-4.0, -6.0, 1.1], [5.5, -5.8, 1.2], [8.6, -5.5, 1.4]]) { const p = grp(POR[0] + x, 0, z); cyl(0.14 * s, 0.2 * s, 3.4 * s, M('#a8743e'), 0, 1.7 * s, 0, p, 8).rotation.z = 0.12; for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2, lf = add(box(0.12 * s, 0.05, 1.9 * s), M(['#3f9a3a', '#5ab04a'][i % 2]), Math.cos(a) * 0.9 * s + 0.3, 3.5 * s - 0.15, Math.sin(a) * 0.9 * s, p, NC); lf.rotation.y = -a; lf.rotation.z = -0.35; lf.position.x += Math.cos(a) * 0.1; } }

  // =====================================================================================  5. GLOBE
  const gx = GLO[0];
  { const floor = add(new THREE.CircleGeometry(60, 36), M('#c89860'), gx, -0.02, -6, world, NC); floor.rotation.x = -Math.PI / 2; }
  for (let i = 0; i < 9; i++) { const x = -8 + i * 2; MK.put(i % 2 ? 'donjon/barrel_large' : 'donjon/crates_stacked', gx + x, 0, -8.2, { s: 1.0, yaw: i * 40 }); MK.put('donjon/banner_' + ['red', 'yellow', 'blue'][i % 3], gx + x + 1, 2.6, -8.6, { s: 1.2 }); }
  for (const [x, z] of [[-4.5, -1.0], [4.8, -1.2], [-5.5, -5], [5.8, -5.5]]) { MK.put('donjon/barrel_small', gx + x, 0, z, { s: 1.0 }); MK.put('donjon/chest', gx + x * 0.8, 0, z - 1.5, { s: 1.0 }); }
  const globeT = cv(1024, 512, (x, w, h) => {
    x.fillStyle = '#2f86d8'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#4ab058';
    for (const [cx, cy, rx, ry] of [[250, 170, 110, 80], [330, 330, 60, 110], [560, 150, 70, 60], [610, 270, 70, 110], [800, 160, 140, 80], [880, 360, 60, 40]]) { x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 7); x.fill(); }
    x.strokeStyle = 'rgba(255,255,255,0.8)'; x.lineWidth = 3; for (let i = 0; i < 24; i++) { x.beginPath(); x.moveTo((i / 24) * w, 0); x.lineTo((i / 24) * w, h); x.stroke(); }
    x.fillStyle = 'rgba(255,224,60,0.8)'; x.fillRect(0, 0, w / 24, h);   // le quartier de 15 degrés
    x.strokeStyle = '#271925'; x.lineWidth = 6; x.strokeRect(0, 0, w, h);
  });
  const globe = add(new THREE.SphereGeometry(1.5, 36, 24), toon({ map: P.tex(globeT, 1, 1) }), gx, 1.8, -4.5, world, NC);
  cyl(0.06, 0.06, 3.9, M('#8a8e98'), gx, 1.8, -4.5, world, 8).rotation.z = 0.41; cyl(0.5, 0.7, 0.2, M('#7a4a28'), gx, 0.1, -4.5, world, 14);
  const sun = grp(gx + 5.2, 2.6, -4.5); ball(0.9, BASIC('#ffe060'), 0, 0, 0, sun); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, r = add(box(0.16, 0.7, 0.04), BASIC('#ffd040'), Math.cos(a) * 1.35, Math.sin(a) * 1.35, 0, sun, NC); r.rotation.z = a - Math.PI / 2; }
  const rays = [0, 1, 2].map((i) => { const r = add(box(3.6, 0.05, 0.05), BASIC('#fff0a0', { transparent: true, opacity: 0.7 }), gx + 3.1, 2.1 + i * 0.7, -4.5, world, NC); return r; });
  const mkClock = (cx, label) => { const c = grp(cx, 1.6, -2.2); cyl(0.55, 0.55, 0.1, BRASS, 0, 0, 0, c, 28).rotation.x = Math.PI / 2; cyl(0.48, 0.48, 0.02, CREAM, 0, 0, 0.06, c, 28).rotation.x = Math.PI / 2;
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; add(box(0.03, 0.08, 0.012), INK, Math.sin(a) * 0.4, Math.cos(a) * 0.4, 0.075, c, NC).rotation.z = -a; }
    const h = grp(0, 0, 0.09, c); const hand = grp(0, 0, 0, h); add(box(0.04, 0.3, 0.015), INK, 0, 0.15, 0, hand, NC); add(box(0.025, 0.42, 0.015), RED, 0, 0.21, 0.004, grp(0, 0, 0, h), NC);
    const lb = add(new THREE.PlaneGeometry(1.1, 0.4), toon({ map: P.tex(cv(256, 96, (x, w, hh) => { x.fillStyle = '#fff6dc'; x.fillRect(0, 0, w, hh); x.strokeStyle = '#271925'; x.lineWidth = 8; x.strokeRect(4, 4, w - 8, hh - 8); x.fillStyle = '#271925'; x.font = '900 46px Montserrat, "DejaVu Sans", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(label, w / 2, hh / 2 + 2); }), 1, 1) }), 0, -0.85, 0.05, c, NC); void lb;
    c.userData.hands = h.children; return c; };
  const clockL = mkClock(gx - 2.4, 'LONDRES'), clockB = mkClock(gx + 2.4, 'BATEAU');
  const sign15 = add(new THREE.PlaneGeometry(2.6, 1.3), toon({ map: P.tex(cv(512, 256, (x, w, h) => { x.fillStyle = '#fff6dc'; x.fillRect(0, 0, w, h); x.strokeStyle = '#271925'; x.lineWidth = 12; x.strokeRect(8, 8, w - 16, h - 16); x.fillStyle = '#271925'; x.font = '900 100px Montserrat, "DejaVu Sans", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('1 h = 15°', w / 2, h / 2 + 4); }), 1, 1) }), gx, 4.4, -4.6, world, NC);
  const gs = grp(0, 0, 0); gs.visible = false; sign15.visible = false;

  // =====================================================================================  état
  const place = (G, w) => { G.visible = !!w; if (!w) return; const S = G.userData.S; G.position.set(w.p[0], w.p[1], w.p[2]); G.scale.setScalar(w.s ?? 1); G.rotation.set(w.rx ?? 0, w.ry ?? 0, w.rz ?? 0);
    G.userData.bal.rotation.z = (w.swing ?? 0); G.userData.hhs[0].rotation.z = -(w.t ?? 0) * 0.5; G.userData.hhs[1].rotation.z = -(w.t ?? 0) * 6; void S; };
  const ST = (S, f) => {
    A.state(S, f); B.state(S, f); V.state(S, f);
    WATCHES.forEach((G, i) => place(G, S.watches?.[i]));
    caisse.visible = !!S.caisse; if (S.caisse) { const c = S.caisse; caisse.position.set(c.x, c.y ?? 0, c.z); caisse.scale.setScalar(c.s ?? 1); caisse.rotation.y = c.ry ?? 0; lidPivot.rotation.x = -(c.lid ?? 0) * 1.9; }
    ship.visible = !!S.ship; if (S.ship) { const s = S.ship, w = s.wreck ?? 0; ship.position.set(s.x, s.y - 2.4 * w, s.z); ship.rotation.set(0.04 * Math.sin(f * 0.07) + 0.5 * w, s.yaw ?? 0, 0.04 * Math.sin(f * 0.09 + 1) + 0.6 * w * (s.dir ?? 1)); sails.forEach((m) => { m.visible = w < 0.7; }); }
    wreck.visible = !!S.wreck; if (S.wreck) wreck.children.forEach((p, i) => { p.position.set(S.wreck[0] + (i - 3) * 1.1 + Math.sin(i * 2.1) * 0.7, -0.45 + 0.12 * Math.sin(f * 0.1 + i), S.wreck[2] + Math.cos(i * 1.7) * 1.6); p.rotation.set(0.1 * Math.sin(f * 0.07 + i), i * 0.8, 0.12 * Math.sin(f * 0.09 + i)); });
    // globe + horloges
    const gl = S.globe; globe.visible = true; if (gl) { globe.rotation.y = gl.rot; clockL.userData.hands[0].rotation.z = -gl.tl / 12 * Math.PI * 2; clockL.userData.hands[1].rotation.z = -gl.tl * Math.PI * 2; clockB.userData.hands[0].rotation.z = -gl.tb / 12 * Math.PI * 2; clockB.userData.hands[1].rotation.z = -gl.tb * Math.PI * 2; }
    sign15.visible = !!S.sign15; rays.forEach((r, i) => { r.visible = !!S.rays; r.scale.x = 0.9 + 0.1 * Math.sin(f * 0.2 + i); });
    void gs;
  };
  return { DECK: 0, clouds: [], state: ST, onLight: () => {}, SPOTS: { A: A.SPOTS, B: B.SPOTS, V: V.SPOTS } };
}
