// Monde de « La chaussette du bus » (Vie quotidienne, fiction) : un car de sortie scolaire jaune en panne sur une route de campagne en plein été.
// Le car (axe x de -8 à 8, côté fenêtres à z = +2,2, banquettes le long des murs, sol à y = 0,5) : fenêtres tous les 2,2 m (x = 0, ±2,2, ±4,4, ±6,6), capot qui fume à x ≈ -9.
// La fenêtre d'Inès est en x = 0 : deux chaussettes mouillées y pendent dehors (A en x = -0,1, B en x = 0,6), la bouteille dans la chaussette. Le sac noir de Yanis est sur la banquette en x = -2,9.
// Une piscine (x = 300) pour la comparaison du quotidien (sortie de l'eau + ventilateur). Un manche à air au bord de la route montre le vent.
// Animé par S : wind 0..1, ext (murs du fond affichés), wetA/wetB (gouttes), xray, cool 0..1, vapor 0..1, heat 0..1, buee 0..1, sockB, yan 0..1 (chaussette de Yanis dans le sac),
//   bigBottle, pour 0..1, pool, fan.
import { loadModels } from '../models.js';
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const WIN_X = [-6.6, -4.4, -2.2, 0, 2.2, 4.4, 6.6];
export const BENCH_Y = 0.8, BENCH_Z = 1.45;
export const SOCK_AT = { A: [0.15, 2.4, 2.42], B: [0.7, 2.4, 2.42] };
export const BAG_AT = [-2.95, BENCH_Y, 1.35];
export const POOL = [300, 0, 0];

export async function buildWorld(ctx) {
  const { THREE, P, world, add, box, toon } = ctx;
  const MK = await loadModels(ctx), NC = { cast: false };
  const M = (c, o = {}) => toon({ color: c, ...o }), BAS = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
  const grp = (x, y, z, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const cyl = (rt, rb, h, mat, x, y, z, parent = world, seg = 14, o = {}) => add(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z, parent, o);
  const ball = (r, mat, x, y, z, parent = world, o = {}) => add(new THREE.SphereGeometry(r, 12, 9), mat, x, y, z, parent, o);
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const r = P.rng(2312);
  const YEL = '#f2b21a', YEL2 = '#e09a10';

  // ---------- campagne d'été : champs ocre, route grise, collines, arbres ----------
  const field = P.tex(cv(256, 256, (g, w, h) => { const C = ['#d8b868', '#c9a458', '#e0c078', '#bf9a4e']; for (let i = 0; i < 8; i++) { g.fillStyle = C[i % 4]; g.fillRect(0, i * 32, w, 32); g.fillStyle = 'rgba(90,60,20,0.15)'; g.fillRect(0, i * 32, w, 2); }
    for (let k = 0; k < 200; k++) { g.fillStyle = `rgba(110,80,30,${0.05 + r() * 0.1})`; g.fillRect(r() * w, r() * h, 3 + r() * 10, 2); } }), 60, 60);
  add(box(500, 1, 500), toon({ map: field }), 0, -0.5, 0, world, NC);
  const asphalt = P.tex(cv(256, 128, (g, w, h) => { g.fillStyle = '#8a8c94'; g.fillRect(0, 0, w, h); for (let k = 0; k < 220; k++) { g.fillStyle = `rgba(${r() < 0.5 ? '40,40,50' : '200,200,210'},${0.05 + r() * 0.1})`; g.fillRect(r() * w, r() * h, 2 + r() * 4, 2); } }), 40, 1);
  add(box(500, 0.06, 7.4), toon({ map: asphalt }), 0, 0.03, 0.4, world, NC);
  for (let i = -24; i < 24; i++) add(box(2.2, 0.02, 0.18), BAS('#f4f1e6'), i * 4.2, 0.07, 3.6, world, NC);   // ligne blanche de bord
  add(box(500, 0.04, 2.2), M('#c8a860'), 0, 0.02, 5.6, world, NC);                                         // accotement poussiéreux
  for (let i = 0; i < 10; i++) MK.put('campagne/hills_B_trees', -150 + i * 40, 0, -60, { s: 4, tint: '#f0c880' });
  for (let i = 0; i < 18; i++) { const x = -110 + i * 13 + (i % 3) * 3, z = 12 + (i * 7) % 22; MK.put(i % 3 ? 'campagne/tree_single_A' : 'campagne/tree_single_B', x, 0, z, { s: 1.4, tint: ['#f0b860', '#e8a850', '#ffcf80', '#d89a48'][i % 4] }); }
  for (let i = 0; i < 9; i++) MK.put('campagne/rock_single_' + 'ABCDE'[i % 5], -30 + i * 8, 0, 8.5 + (i % 3) * 1.6, { s: 1.1, tint: '#e8d0a8' });
    MK.put('campagne/building_windmill_blue', 38, 0, 40, { s: 1.6, tint: '#ffe0b8' });
  MK.put('campagne/building_home_A_blue', -34, 0, 44, { s: 1.5, tint: '#ffd8b0' });
  for (let i = 0; i < 6; i++) MK.put('campagne/sack', 18 + i * 1.3, 0, 12.5 + (i % 2) * 0.8, { s: 1.1, yaw: i * 40 });
  MK.put('campagne/wheelbarrow', 14, 0, 13.5, { s: 1.2, yaw: 30 });

  // manche à air (le vent tombe, le vent revient)
  const wsG = grp(0.9, 0, 4.9); cyl(0.07, 0.09, 3.6, M('#c8ccd0'), 0, 1.8, 0, wsG, 8); ball(0.13, M('#d8321f'), 0, 3.65, 0, wsG);
  const wsHinge = grp(0, 3.55, 0, wsG); const wsFlag = []; for (let k = 0; k < 4; k++) { const g = grp(0.3 + k * 0.62, 0, 0, wsHinge); add(box(0.62, 0.8 - k * 0.12, 0.06), M(k % 2 ? '#f4f1e6' : '#e8481e'), 0.0, 0, 0, g, NC); wsFlag.push(g); }

  // ---------- le car ----------
  const bus = grp(0, 0, 0);
  const W0 = 8, ZN = 2.2, YB = 0.3, YS = 1.55, YT = 2.45, YR = 2.9;
  const farWall = grp(0, 0, 0, bus), endWalls = grp(0, 0, 0, bus);
  const wall = (sgn, parent) => {
    const z = sgn * (ZN - 0.06);
    add(box(2 * W0, YS - YB, 0.12), M(YEL), 0, (YS + YB) / 2, z, parent);
    add(box(2 * W0, 0.18, 0.14), M('#27202a'), 0, YB + 0.2, z + sgn * 0.01, parent, NC);
    add(box(2 * W0, YR - YT, 0.12), M(YEL), 0, (YR + YT) / 2, z, parent);
    for (let i = 0; i <= WIN_X.length; i++) { const x = i === 0 ? -W0 + 0.25 : i === WIN_X.length ? W0 - 0.25 : (WIN_X[i - 1] + WIN_X[i]) / 2; const w = i === 0 || i === WIN_X.length ? 1.4 : 0.5; add(box(w, YT - YS, 0.12), M(YEL), x + (i === 0 ? 0.2 : i === WIN_X.length ? -0.2 : 0), (YS + YT) / 2, z, parent); }
    for (const x of WIN_X) { add(box(1.76, 0.08, 0.2), M('#4a4150'), x, YS + 0.02, z + sgn * 0.02, parent, NC); add(box(1.76, 0.06, 0.2), M('#4a4150'), x, YT - 0.02, z + sgn * 0.02, parent, NC); }
    // rideaux (bandes de couleur au bord de chaque fenêtre, côté intérieur)
    WIN_X.forEach((x, i) => add(box(0.22, 0.85, 0.05), M(['#d8321f', '#2f7fd8', '#e8742a', '#8a5aa8'][i % 4]), x + 0.82, YT - 0.45, sgn * (ZN - 0.17), parent, NC));
  };
  wall(1, bus); wall(-1, farWall);
  // inner lining (cream) under the windows on the near side, so the inside is not all yellow
  add(box(2 * W0 - 0.4, YS - YB - 0.25, 0.05), M('#e8dcc0'), 0, (YS + YB) / 2 + 0.1, ZN - 0.16, bus, NC);
  add(box(2 * W0, 0.22, 4.4), M('#3a3640'), 0, 0.4, 0, bus);                                       // plancher
  add(box(2 * W0 - 0.6, 0.02, 1.0), M('#5a5660'), 0, 0.515, 0, bus, NC);                           // allée
  for (let i = -7; i <= 7; i++) add(box(0.06, 0.02, 1.0), M('#e8c230'), i * 1.0, 0.525, 0, bus, NC);
  add(box(2 * W0 + 0.4, 0.1, 4.7), M('#f4f1e6'), 0, YR + 0.06, 0, bus);                             // toit
  add(box(2 * W0, 0.06, 4.3), M('#efe6d0'), 0, YR - 0.04, 0, bus, NC);                              // plafond intérieur
  for (const x of [-5.5, 0, 5.5]) { add(box(0.9, 0.06, 0.28), M('#fff8d8'), x, YR - 0.09, 0, bus, NC); }
  // bancs le long des murs (la banquette où se tiennent les enfants), dossier = le mur
  for (const sgn of [1, -1]) { const g = sgn > 0 ? bus : farWall; add(box(2 * W0 - 0.5, 0.26, 1.0), M('#2f6fd0'), 0, 0.67, sgn * BENCH_Z, g); add(box(2 * W0 - 0.5, 0.12, 1.0), M('#2558a8'), 0, 0.5, sgn * BENCH_Z, g, NC); }
  for (const x of [-3.4, 2.9, 5.0]) { cyl(0.04, 0.04, 2.4, M('#d0d4da'), x, 1.7, 0.0, bus, 8, NC); }  // barres chromées
  add(box(2 * W0 - 1, 0.05, 0.05), M('#d0d4da'), 0, 2.7, 0.2, bus, NC);
  // sacs à dos sur les bancs
  [[-5.4, '#d8321f'], [-4.3, '#2f9a5a'], [3.2, '#8a5aa8'], [5.4, '#e8742a'], [1.8, '#2f7fd8']].forEach(([x, c], i) => { add(box(0.5, 0.55, 0.28), M(c), x, 0.8 + 0.28, 1.15 + (i % 2) * 0.1, bus, NC); add(box(0.4, 0.2, 0.08), M('#f4f1e6'), x, 0.95, 1.0 + (i % 2) * 0.1, bus, NC); });
  [[-5.0, '#f2c230'], [1.0, '#2f7fd8'], [4.6, '#d8321f']].forEach(([x, c]) => add(box(0.5, 0.5, 0.28), M(c), x, 1.05, -1.2, farWall, NC));
  // extérieur : avant (capot, pare-brise, phares), arrière, roues
  add(box(0.15, 2.0, 4.3), M(YEL2), W0, 1.45, 0, endWalls); add(box(0.15, 2.0, 4.3), M(YEL2), -W0, 1.45, 0, endWalls);
  add(box(0.12, 1.0, 3.2), M('#2a4a6a'), -W0 - 0.02, 2.15, 0, endWalls, NC);
  add(box(2.6, 1.3, 3.6), M(YEL), -W0 - 1.35, 1.15, 0, bus); add(box(0.2, 0.8, 2.6), M('#27202a'), -W0 - 2.7, 1.1, 0, bus, NC);
  for (const z of [-1.2, 1.2]) { ball(0.3, BAS('#fff6c0'), -W0 - 2.72, 1.35, z, bus, NC).userData.ndSkip = true; }
  add(box(0.3, 0.3, 4.4), M('#c8ccd0'), -W0 - 2.6, 0.55, 0, bus);
  add(box(0.3, 0.3, 4.4), M('#c8ccd0'), W0 + 0.1, 0.55, 0, bus);
  for (const x of [-5.4, 5.4]) for (const z of [-1.95, 1.95]) { const w = cyl(0.62, 0.62, 0.42, M('#26232a'), x, 0.62, z, bus, 20); w.rotation.x = Math.PI / 2; const h = cyl(0.28, 0.28, 0.45, M('#c8ccd0'), x, 0.62, z, bus, 12, NC); h.rotation.x = Math.PI / 2; }
  add(box(1.0, 1.7, 0.1), M('#2a4a6a'), -6.9, 1.4, ZN - 0.04, bus, NC);                              // porte
  add(box(2.0, 0.3, 0.06), M('#d8321f'), 0, 3.0, ZN - 0.02, bus, NC);                               // bandeau rouge sur le toit
  // fumée de capot : deux nuages gris animés par S (fx3d fait aussi de la fumée)

  // ---------- sac noir de Yanis, chaussette + bouteille qui y entrent ----------
  const bag = grp(...BAG_AT, bus); bag.scale.setScalar(1.25);
  add(box(0.8, 0.55, 0.42), M('#6a7aa8'), 0, 0.28, 0, bag); add(box(0.7, 0.2, 0.36), M('#7a8ab8'), 0, 0.6, 0, bag, NC); add(box(0.5, 0.2, 0.06), M('#3a3a46'), 0, 0.3, 0.23, bag, NC);
  add(box(0.06, 0.4, 0.06), M('#f2c230'), 0.3, 0.3, 0.23, bag, NC);
  const yan = grp(0, 0.9, 0, bag);
  cyl(0.1, 0.1, 0.45, M('#d6eef8'), 0, 0, 0, yan, 12, NC); cyl(0.045, 0.06, 0.1, M('#d6eef8'), 0, 0.27, 0, yan, 8, NC); add(box(0.1, 0.06, 0.1), M('#2f7fd8'), 0, 0.34, 0, yan, NC);
  const yanSock = add(new THREE.CylinderGeometry(0.15, 0.14, 0.5, 12), M('#f6f2e8'), 0, 0, 0, yan, NC);

  // ---------- chaussettes mouillées accrochées dehors ----------
  const makeSock = (at) => {
    const g = grp(...at, bus), tilt = grp(0, 0, 0, g), s = grp(0, 0, 0, tilt); s.scale.setScalar(1.15);
    cyl(0.012, 0.012, 0.3, M('#3a2a22'), 0, -0.15, 0, s, 5, NC);                                     // ficelle
    const body = grp(0, -0.3, 0, s);
    const tube = cyl(0.14, 0.125, 0.66, M('#58a4ec'), 0, -0.36, 0, body, 14, NC);
    const foot = add(box(0.36, 0.22, 0.3), M('#58a4ec'), 0.13, -0.78, 0, body, NC); const toe = ball(0.15, M('#58a4ec'), 0.3, -0.78, 0, body, NC); toe.scale.set(1, 0.8, 0.95);
    const heel = ball(0.17, M('#3f8ad8'), -0.03, -0.72, 0, body, NC);
    const cuff = cyl(0.185, 0.185, 0.14, M('#d8321f'), 0, -0.02, 0, body, 14, NC); const stripe = cyl(0.172, 0.168, 0.05, M('#f4f1e6'), 0, -0.36, 0, body, 14, NC);
    const cap = add(box(0.1, 0.06, 0.1), M('#2f7fd8'), 0, 0.15, 0, body, NC); const neck = cyl(0.05, 0.065, 0.12, M('#d6eef8'), 0, 0.08, 0, body, 8, NC);
    // radiographie : bouteille visible à travers la chaussette
    const ghost = grp(0, 0, 0, body); ghost.visible = false;
    const gt = add(new THREE.CylinderGeometry(0.19, 0.17, 0.72, 14), BAS('#c8e4f4', { transparent: true, opacity: 0.5, depthWrite: false }), 0, -0.36, 0, ghost, NC); gt.userData.ndSkip = true;
    const bottle = cyl(0.12, 0.12, 0.54, M('#e8f6fc'), 0, -0.34, 0, ghost, 14, NC);
    const liquid = cyl(0.105, 0.105, 0.44, M('#e8a040'), 0, -0.4, 0, ghost, 14, NC);
    const dr = [0, 1].map((k) => { const d = ball(0.045, BAS('#4ab4e0'), 0, 0, 0, s, NC); d.userData.ndSkip = true; d.visible = false; return d; });
    const buee = []; for (let k = 0; k < 9; k++) { const d = ball(0.02, BAS('#ffffff'), Math.cos(k * 2.4) * 0.12, -0.2 - (k % 5) * 0.1, Math.sin(k * 2.4) * 0.11, body, NC); d.userData.ndSkip = true; d.visible = false; buee.push(d); }
    return { g, tilt, s, body, tube, foot, toe, heel, cuff, stripe, ghost, liquid, dr, buee };
  };
  const sockA = makeSock(SOCK_AT.A), sockB = makeSock(SOCK_AT.B);

  // vapeur qui monte de la chaussette A, flèches de chaleur
  const wisps = []; for (let k = 0; k < 10; k++) { const m = ball(0.1, BAS('#f4fbff', { transparent: true, opacity: 0.5, depthWrite: false }), 0, 0, 0, world, NC); m.userData.ndSkip = true; m.visible = false; wisps.push(m); }
  const heatArrows = [0, 1, 2].map(() => { const g = grp(0, 0, 0); g.visible = false; const m = BAS('#f2c230'); const sh = add(box(0.07, 0.4, 0.07), m, 0, 0, 0, g, NC), hd = add(new THREE.ConeGeometry(0.13, 0.22, 4), m, 0, 0.3, 0, g, NC); sh.userData.ndSkip = hd.userData.ndSkip = true; g.rotation.x = Math.PI / 2; return g; });

  // grosse bouteille couverte de buée (gros plan du résultat)
  const bigB = grp(0, 0, 0); bigB.visible = false;
  cyl(0.15, 0.15, 0.62, BAS('#bfe6f6'), 0, 0, 0, bigB, 14, NC); cyl(0.06, 0.15, 0.14, BAS('#bfe6f6'), 0, 0.36, 0, bigB, 14, NC); cyl(0.06, 0.06, 0.16, BAS('#bfe6f6'), 0, 0.5, 0, bigB, 10, NC); add(box(0.14, 0.07, 0.14), M('#2f7fd8'), 0, 0.6, 0, bigB, NC);
  cyl(0.142, 0.142, 0.42, BAS('#4ab4e8'), 0, -0.08, 0, bigB, 14, NC);
  const drops = []; for (let k = 0; k < 22; k++) { const a = k * 2.4, d = ball(0.022 + (k % 3) * 0.008, BAS('#ffffff'), Math.sin(a) * 0.15, -0.24 + (k % 9) * 0.065, Math.cos(a) * 0.15, bigB, NC); d.userData.ndSkip = true; drops.push(d); }

  // ---------- piscine (comparaison du quotidien) ----------
  const pg = grp(...POOL); pg.visible = false;
  const tile = P.tex(cv(128, 128, (g) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#f4f1e6' : '#8ac8d0'; g.fillRect(i * 32, j * 32, 32, 32); } }), 10, 10);
  add(box(24, 0.3, 16), toon({ map: tile }), 0, -0.15, 0, pg, NC); add(box(24, 7, 0.3), M('#f2d6a0'), 0, 3.5, -6, pg, NC);
  add(box(24, 3.5, 0.3), M('#4ab4c8'), 0, 1.75, -5.85, pg, NC);
  add(box(14, 0.12, 6), BAS('#4ab4e0'), -9.5, 0.0, -2.5, pg, NC).userData.ndSkip = true;          // le bassin, à gauche
  add(box(14.4, 0.3, 0.4), M('#fbfbf6'), -9.5, 0.05, 0.6, pg, NC);
  for (const z of [-0.9, 0.9]) cyl(0.05, 0.05, 1.6, M('#d0d4da'), -3.5, 0.8, z, pg, 8, NC);
  const lad = add(new THREE.TorusGeometry(0.9, 0.05, 6, 16, Math.PI), M('#d0d4da'), -3.5, 1.6, 0, pg, NC); lad.rotation.set(0, Math.PI / 2, 0);
  const ring = add(new THREE.TorusGeometry(0.55, 0.2, 8, 18), M('#e8321f'), -7, 0.25, -2.2, pg, NC); ring.rotation.x = -Math.PI / 2;
  add(box(1.3, 0.5, 0.5), M('#e8742a'), 5.5, 0.25, -4.5, pg); add(box(1.3, 0.15, 0.6), M('#fbfbf6'), 5.5, 0.58, -4.5, pg, NC);
  add(box(0.9, 0.2, 2.2), M('#f2c230'), 4.0, 0.1, -2.6, pg, NC); add(box(0.9, 0.2, 2.2), M('#d8321f'), 2.5, 0.1, -3.8, pg, NC);
  const fan = grp(-0.9, 0, 0.9, pg); cyl(0.07, 0.07, 1.5, M('#c8ccd0'), 0, 0.75, 0, fan, 8, NC); cyl(0.3, 0.3, 0.16, M('#c8ccd0'), 0, 0.2, 0, fan, 12, NC);
  const fanHead = grp(0, 1.55, 0, fan); add(box(0.7, 0.7, 0.08), M('#f2c230'), 0, 0, -0.1, fanHead, NC);
  const blades = grp(0, 0, 0.0, fanHead); for (let k = 0; k < 4; k++) { const b = add(box(0.12, 0.62, 0.03), M('#27202a'), 0, 0, 0, blades, NC); b.position.set(0, 0, 0); b.rotation.z = k * Math.PI / 4; b.scale.set(1, 1, 1); }
  fanHead.rotation.y = Math.PI / 2;
  const streaks = []; for (let k = 0; k < 7; k++) { const m = add(box(1.1, 0.05, 0.05), BAS('#5ab4f0'), 0, 0, 0, pg, NC); m.userData.ndSkip = true; streaks.push(m); }
  const poolDrops = []; for (let k = 0; k < 5; k++) { const m = ball(0.05, BAS('#4ab4e0'), 0, 0, 0, pg, NC); m.userData.ndSkip = true; poolDrops.push(m); }

  // ---------- jet d'eau (Inès verse de l'eau sur la 2e chaussette) ----------
  const stream = add(box(0.05, 1, 0.05), BAS('#4ab4e0'), 0, 0, 0, world, NC); stream.userData.ndSkip = true; stream.visible = false;

  // ================= état =================
  const windSway = (k, f, ph) => { const w = k.wind; const base = -0.85 * w, fl = (0.08 + 0.13 * w) * Math.sin(f * (0.2 + 0.18 * w) + ph) + 0.05 * w * Math.sin(f * 0.61 + ph * 2); return base + fl + 0.012 * Math.sin(f * 0.07 + ph); };
  const state = (S = {}, f = 0) => {
    const wind = cl(S.wind ?? 0), ext = S.ext ?? true;
    farWall.visible = ext; endWalls.visible = ext;
    // manche à air
    wsFlag.forEach((g, k) => { g.rotation.z = -(1 - wind) * (1.5 + k * 0.05) + 0.06 * Math.sin(f * 0.3 + k) * wind; g.position.x = 0.3 + k * 0.62; });
    wsHinge.rotation.y = -0.2;
    // chaussettes
    const wetA = cl(S.wetA ?? 1), wetB = cl(S.wetB ?? 1);
    const setSock = (sk, vis, wet, ph, drip) => {
      sk.g.visible = vis; if (!vis) return;
      sk.tilt.rotation.z = windSway({ wind }, f, ph); sk.tilt.rotation.x = 0.03 * Math.sin(f * 0.13 + ph) + 0.1 * wind * Math.sin(f * 0.37 + ph);
      const colW = wet > 0.5 ? '#58a4ec' : '#e8e2d2';
      for (const m of [sk.tube.material, sk.foot.material, sk.toe.material]) m.color.set(colW);
      sk.heel.material.color.set(wet > 0.5 ? '#3f8ad8' : '#d8d0be');
      const xr = !!S.xray; sk.ghost.visible = xr && sk === sockA; sk.tube.visible = sk.foot.visible = sk.toe.visible = sk.heel.visible = sk.stripe.visible = !(xr && sk === sockA);
      const cool = cl(S.cool ?? 0); sk.liquid.material.color.setRGB(0.91 + (0.2 - 0.91) * cool, 0.63 + (0.7 - 0.63) * cool, 0.25 + (0.92 - 0.25) * cool);
      sk.dr.forEach((d, i) => { const t = ((f + i * 12) % 24) / 24; d.visible = drip > 0 && wind < 1.5; d.position.set(0.28 + i * 0.02, -1.42 - t * t * 1.0, 0.01); d.scale.setScalar(0.5 + 0.5 * (1 - t) * drip); });
      const bu = cl(S.buee ?? 0); sk.buee.forEach((d, i) => { d.visible = false; });
    };
    setSock(sockA, !S.noSockA, wetA, 0, S.dripA ?? 1);
    setSock(sockB, !!S.sockB, wetB, 2.1, S.dripB ?? 1);
    if (S.sockB) sockB.g.scale.setScalar(S.sockB === true ? 1 : cl(S.sockB));
    // vapeur et flèches de chaleur près de la chaussette A
    const vap = cl(S.vapor ?? 0); wisps.forEach((m, k) => { m.visible = vap > 0.02; if (!m.visible) return; const t = ((f * 0.9 + k * 7) % 56) / 56; m.position.set(-0.02 - 0.45 * wind + 0.14 * Math.sin(t * 9 + k) + t * 0.08, 1.7 + t * 1.15, 2.62 + 0.1 * Math.cos(k)); m.scale.setScalar((0.25 + t * 0.6) * vap); m.material.opacity = 0.55 * (1 - t) * vap; });
    const heat = cl(S.heat ?? 0); heatArrows.forEach((g, k) => { g.visible = heat > 0.02; if (!g.visible) return; const t = ((f * 0.7 + k * 12) % 36) / 36; g.position.set(-0.1 + (k - 1) * 0.34, 1.95 - 0.1 * k, 2.55 + t * 0.7); g.scale.set(0.6, 0.6 * heat * (1 - 0.3 * t), 0.6); });
    // sac de Yanis : la chaussette + la bouteille descendent dedans
    const yi = cl(S.yan ?? 0); yan.visible = S.yan !== undefined && yi < 0.999; yan.position.set(0.0, 0.95 - 0.55 * yi, 0.0); yan.rotation.z = 0.2 * (1 - yi);
    // grosse bouteille (buée)
    bigB.visible = !!S.bigBottle; if (S.bigBottle) { bigB.position.set(...S.bigBottle); bigB.rotation.z = 0.12; const b = cl(S.buee ?? 1); drops.forEach((d, i) => { d.visible = i < 22 * b; }); }
    // versement
    stream.visible = !!S.pour; if (S.pour) { const [x, y, z, len] = S.pour; stream.scale.y = len; stream.position.set(x, y - len / 2, z); }
    // piscine
    pg.visible = !!S.pool;
    if (S.pool) { blades.rotation.z = f * 0.9; const w = cl(S.fan ?? 1); streaks.forEach((m, k) => { const t = ((f * 0.06 + k * 0.31) % 1); m.position.set(-1.0 + t * 2.9, 1.0 + ((k * 0.37) % 1) * 1.6 - 0.3, 0.9 + 0.2 * Math.sin(k)); m.scale.x = 0.7 + 0.5 * Math.sin(k); m.visible = w > 0.1; });
      poolDrops.forEach((m, k) => { const t = ((f * 0.045 + k * 0.23) % 1); m.position.set(0.15 + 0.5 * Math.sin(k * 2), 2.3 - t * 2.2, 0.3 + 0.2 * Math.cos(k * 3)); }); }
  };
  return { DECK: 0, clouds: [], state, onLight: () => {} };
}
