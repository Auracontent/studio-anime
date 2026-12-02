// Monde de « Le télégraphe qui marchait sans pile » (tempête solaire de 1859). Cinq lieux :
//  1. BOS (x = 0)     : bureau télégraphique de Boston (interieur.js 'bureau', fenêtre sur l'aurore) + télégraphe, piles en verre, fil, carte, horloge.
//  2. POR (x = 100)   : bureau de Portland, même télégraphe (l'aiguille bouge).
//  3. EXT (x = 200)   : rue de nuit sous l'aurore : poteaux télégraphiques, fils qui crachent des étincelles, façades éclairées.
//  4. SPA (x = 300)   : le Soleil, la Terre, le nuage qui voyage, lignes de champ magnétique.
//  5. COI (x = 500)   : bobine de cuivre + aimant + ampoule ; BIK (x = 560) : roue de vélo avec sa dynamo.
import { loadModels } from '../models.js';
import { buildInterieur } from '../library/interieur.js';
import { propKit } from '../library/props.js';
export const BOS = [0, 0, 0], POR = [100, 0, 0], EXT = [200, 0, 0], SPA = [300, 0, 0], COI = [500, 0, 0], BIK = [560, 0, 0];
export async function buildWorld(ctx) {
  const { THREE, P, world, add, box, toon } = ctx;
  const MK = await loadModels(ctx), K = propKit(ctx, { seed: 1859 }), r = P.rng(1859);
  const M = (c) => toon({ color: c }), NC = { cast: false }, BASIC = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, fog: false, ...o });
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const grp = (x, y, z, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const cyl = (rt, rb, h, mat, x, y, z, parent, seg = 12) => add(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z, parent, NC);
  const ball = (rad, mat, x, y, z, parent, sx = 1, sy = 1, sz = 1) => { const m = add(new THREE.SphereGeometry(rad, 14, 10), mat, x, y, z, parent, NC); m.scale.set(sx, sy, sz); return m; };
  const glowT = P.tex(cv(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,0.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }));
  const glow = (col, size, x, y, z, parent = world, a = 1) => { const m = add(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: glowT, color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, opacity: a }), x, y, z, parent, NC); m.userData.ndSkip = true; m.renderOrder = 6; return m; };
  const COPPER = M('#e0803a');

  // ---------- fil de cuivre : suite de petits cylindres qui suit des points ----------
  const Y = new THREE.Vector3(0, 1, 0), v0 = new THREE.Vector3(), v1 = new THREE.Vector3();
  const makeWire = (n = 12, rad = 0.014, col = '#e0803a') => {
    const mat = toon({ color: col }), segs = [];
    for (let i = 0; i < n; i++) { const m = add(new THREE.CylinderGeometry(rad, rad, 1, 6), mat, 0, 0, 0, world, NC); segs.push(m); }
    const set = (a, b, sag = 0, visible = true) => segs.forEach((m, i) => {
      m.visible = visible; if (!visible) return;
      const t0 = i / n, t1 = (i + 1) / n, p = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t];
      const A = p(t0), B = p(t1); v0.set(...A); v1.set(...B); const d = v1.clone().sub(v0), len = d.length();
      m.position.set((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2); m.scale.set(1, len + 0.005, 1); m.quaternion.setFromUnitVectors(Y, d.normalize());
    });
    return { set, segs };
  };

  // ---------- télégraphe : socle de bois, manipulateur en laiton, bobines de cuivre, cadran à aiguille, bande de papier ----------
  const morse = cv(256, 32, (c, w, h) => { c.fillStyle = '#fbf6e4'; c.fillRect(0, 0, w, h); c.fillStyle = '#271925'; let x = 6; for (let i = 0; i < 14; i++) { const L = i % 3 === 0 ? 26 : 8; c.fillRect(x, 12, L, 7); x += L + 10; } });
  const makeTele = (parent, x, y, z) => {
    const g = grp(x, y, z, parent), WD = M('#6a3a1e'), WD2 = M('#8a5a30'), BR = M('#e8b838'), BR2 = M('#c89828');
    add(box(0.74, 0.07, 0.42), WD, 0, 0.035, 0, g, NC); add(box(0.68, 0.025, 0.36), WD2, 0, 0.085, 0, g, NC);
    // manipulateur (clé) : levier pivotant, devant à gauche
    const keyP = grp(-0.12, 0.13, 0.12, g); add(box(0.2, 0.05, 0.1), BR2, 0.0, -0.01, 0, keyP, NC);
    const lever = grp(-0.1, 0.05, 0, keyP); add(box(0.3, 0.018, 0.05), BR, 0.12, 0, 0, lever, NC); ball(0.04, M('#2a1a14'), 0.26, 0.03, 0, lever, 1, 0.8, 1);
    // bobines (électro-aimant) : deux cylindres de cuivre + armature qui bascule
    for (const sx of [-1, 1]) { cyl(0.05, 0.05, 0.14, COPPER, 0.2 + sx * 0.07, 0.17, -0.06, g, 12); cyl(0.058, 0.058, 0.02, BR2, 0.2 + sx * 0.07, 0.25, -0.06, g, 12); }
    const arm = grp(0.2, 0.3, -0.06, g); add(box(0.24, 0.025, 0.06), BR, 0, 0, 0, arm, NC); add(box(0.02, 0.1, 0.02), BR2, -0.1, -0.04, 0, arm, NC);
    // cadran à aiguille (rond, blanc) sur un pied, tourné vers la caméra
    const dialG = grp(-0.16, 0.34, -0.07, g); cyl(0.03, 0.04, 0.2, WD2, 0, -0.1, -0.02, dialG, 8);
    const face = cv(256, 256, (c, w, h) => { c.fillStyle = '#fffbea'; c.beginPath(); c.arc(128, 128, 120, 0, 7); c.fill(); c.strokeStyle = '#271925'; c.lineWidth = 8; c.stroke(); for (let i = -6; i <= 6; i++) { const a = -Math.PI / 2 + i * 0.22, L = i % 3 === 0 ? 34 : 20; c.lineWidth = i % 3 === 0 ? 8 : 5; c.beginPath(); c.moveTo(128 + Math.cos(a) * 98, 128 + Math.sin(a) * 98); c.lineTo(128 + Math.cos(a) * (98 - L), 128 + Math.sin(a) * (98 - L)); c.stroke(); } c.fillStyle = '#c8302a'; c.fillRect(120, 186, 16, 26); });
    const disc = cyl(0.17, 0.17, 0.04, toon({ map: P.tex(face, 1, 1) }), 0, 0.12, 0, dialG, 28); disc.rotation.x = Math.PI / 2; disc.rotation.y = Math.PI;  // face vers +z
    cyl(0.18, 0.18, 0.03, BR, 0, 0.12, -0.025, dialG, 28).rotation.x = Math.PI / 2;
    const needle = grp(0, 0.12, 0.03, dialG); add(box(0.016, 0.26, 0.012), M('#c8202a'), 0, 0.08, 0, needle, NC); ball(0.025, M('#271925'), 0, 0, 0.005, needle);
    // bande de papier : une bobine à gauche, la bande défile vers l'avant
    const roll = cyl(0.07, 0.07, 0.07, M('#f4ecd4'), -0.3, 0.17, -0.05, g, 14); roll.rotation.z = Math.PI / 2; cyl(0.015, 0.015, 0.12, M('#271925'), -0.3, 0.17, -0.05, g, 6).rotation.z = Math.PI / 2;
    const mt = P.tex(morse, 1, 1); const strip = add(new THREE.PlaneGeometry(0.34, 0.045), new THREE.MeshBasicMaterial({ map: mt, side: THREE.DoubleSide, fog: false }), -0.32, 0.12, 0.17, g, NC); strip.rotation.x = -Math.PI / 2 + 0.25;
    const charred = add(new THREE.PlaneGeometry(0.34, 0.045), new THREE.MeshBasicMaterial({ color: '#241a14', transparent: true, opacity: 0, fog: false, side: THREE.DoubleSide }), -0.32, 0.123, 0.17, g, NC); charred.rotation.x = -Math.PI / 2 + 0.25;
    // bornes de laiton à l'arrière droit
    const termP = []; for (const sx of [0, 1]) { cyl(0.025, 0.03, 0.06, BR, 0.3 + sx * 0.0, 0.13, -0.12 + sx * 0.1, g, 8); ball(0.03, BR, 0.3, 0.17, -0.12 + sx * 0.1, g); termP.push([x + 0.3, y + 0.17, z - 0.12 + sx * 0.1]); }
    const a = (n) => n;
    return { g, lever, arm, needle, mt, charred, termP, set(S, k) {
      lever.rotation.z = -0.22 * clamp(S.key ?? 0); arm.rotation.z = 0.12 * clamp(S.key ?? 0) * (k ? 1 : 1);
      needle.rotation.z = S.needle ?? 0; mt.offset.x = S.strip ?? 0; charred.material.opacity = clamp(S.burn ?? 0) * 0.95;
    } };
  };

  // pile en verre (Grove) : bocal, liquide, zinc, borne ; touche jaune pour le laiton
  const makePile = (parent, x, y, z) => {
    const g = grp(x, y, z, parent);
    cyl(0.085, 0.085, 0.2, BASIC('#a8e4f4', { transparent: true, opacity: 0.55, depthWrite: false }), 0, 0.1, 0, g, 18); cyl(0.08, 0.08, 0.14, BASIC('#5ec8d8', { transparent: true, opacity: 0.6, depthWrite: false }), 0, 0.08, 0, g, 18);
    cyl(0.07, 0.07, 0.03, M('#8a5a30'), 0, 0.215, 0, g, 18); cyl(0.022, 0.022, 0.2, M('#c8c8d0'), 0.02, 0.12, 0, g, 6); cyl(0.018, 0.018, 0.06, M('#e8b838'), 0.02, 0.26, 0, g, 6); ball(0.026, M('#e8b838'), 0.02, 0.3, 0, g);
    cyl(0.01, 0.01, 0.16, COPPER, -0.04, 0.12, 0.03, g, 6);
    return { g, top: [x + 0.02, y + 0.3, z] };
  };

  // =====================================================================================  1. BUREAU DE BOSTON
  const A = buildInterieur(ctx, MK, { style: 'bureau', at: BOS, seed: 18, dehors: 'aurore', murs: { haut: '#f0dcae', bas: '#8a2f34', liseré: '#f6e8c8' }, sol: 'parquet', solCol: ['#c28a52', '#8a5a34'] });
  // on dégage le dessus du bureau pour le télégraphe (garde livres et lampe)
  let deskTop = 0.9;
  A.group.children.forEach((c) => { if (Math.abs(c.position.x) < 0.45 && Math.abs(c.position.z + 2.1) < 0.5 && c.position.y > 0.5) c.visible = false; if (c.userData.top && Math.abs(c.position.x) < 0.05 && Math.abs(c.position.z + 2.1) < 0.05) deskTop = c.userData.top; });
  A.group.children.forEach((c) => { if (Math.abs(c.position.x) < 0.5 && Math.abs(c.position.z + 3.1) < 0.4 && c.position.y < 0.2) c.visible = false; });   // la chaise derrière le bureau
  const DT = deskTop; console.log("DT=" + DT);
  const T1 = makeTele(world, BOS[0] + 0.05, DT, -2.1);
  const piles1 = [makePile(world, -0.5, DT, -2.2), makePile(world, -0.72, DT, -2.1), makePile(world, -0.94, DT, -2.2)];
  const BAT = piles1[0].top, TERM = T1.termP[0];
  const wA = makeWire(14, 0.016), wB = makeWire(8, 0.016), wC = makeWire(8, 0.016), wLine = makeWire(18, 0.014);
  // carte de la ligne Boston-Portland sur le mur du fond (texte lisible)
  const carte = cv(384, 256, (c, w, h) => {
    c.fillStyle = '#f6e8c0'; c.fillRect(0, 0, w, h); c.fillStyle = '#7ab8d8'; c.fillRect(0, 150, w, 106); c.fillStyle = '#d8b878'; c.beginPath(); c.moveTo(0, 150); c.lineTo(90, 120); c.lineTo(200, 130); c.lineTo(300, 100); c.lineTo(384, 110); c.lineTo(384, 160); c.lineTo(250, 190); c.lineTo(120, 170); c.lineTo(0, 190); c.fill();
    c.strokeStyle = '#c8302a'; c.lineWidth = 7; c.setLineDash([16, 10]); c.beginPath(); c.moveTo(250, 160); c.lineTo(110, 120); c.stroke(); c.setLineDash([]);
    c.fillStyle = '#271925'; for (const [x, y] of [[250, 160], [110, 120]]) { c.beginPath(); c.arc(x, y, 11, 0, 7); c.fill(); }
    c.font = '900 34px Montserrat, "DejaVu Sans", sans-serif'; c.textAlign = 'center'; c.fillText('BOSTON', 275, 210); c.fillText('PORTLAND', 105, 98);
    c.strokeStyle = '#271925'; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10);
  });
  const mp = add(new THREE.PlaneGeometry(1.5, 1.0), toon({ map: P.tex(carte, 1, 1) }), 4.88, 2.0, -2.3, world, NC); mp.rotation.y = -Math.PI / 2;
  // horloge murale (explication : « deux heures »)
  const clockG = grp(1.7, 2.2, -3.84, world); cyl(0.36, 0.36, 0.05, M('#f6f0dc'), 0, 0, 0, clockG, 24).rotation.x = Math.PI / 2; cyl(0.4, 0.4, 0.03, M('#6a3a1e'), 0, 0, -0.02, clockG, 24).rotation.x = Math.PI / 2;
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; add(box(0.03, i % 3 ? 0.05 : 0.09, 0.01), M('#271925'), Math.sin(a) * 0.29, Math.cos(a) * 0.29, 0.03, clockG, NC).rotation.z = -a; }
  const hHour = grp(0, 0, 0.04, clockG); add(box(0.035, 0.18, 0.012), M('#271925'), 0, 0.08, 0, hHour, NC); const hMin = grp(0, 0, 0.05, clockG); add(box(0.025, 0.28, 0.012), M('#c8302a'), 0, 0.12, 0, hMin, NC);
  // sceau d'étincelles : poteau de fil à la fenêtre (isolateur)
  const iso = ball(0.05, M('#2fb8c8'), -2.7, 2.3, -3.8, world); cyl(0.02, 0.02, 0.2, M('#6a3a1e'), -2.7, 2.2, -3.83, world, 6);
  // sol / détails : caisses de piles et de fil (touches de couleur), seau

  MK.put('cuisine/crate_carrots', 3.4, 0, -3.2, { s: 0.45, parent: A.group }); MK.put('donjon/barrel_small', -4.2, 0, -3.3, { s: 0.7, parent: A.group });
  // soleil dans la fenêtre pour la dernière image (disque orange + halo)
  const sunWin = grp(2.7, 1.9, -3.8, world); const sunWd = add(new THREE.CircleGeometry(0.5, 28), BASIC('#ffb12a', { transparent: true, opacity: 0 }), 0, 0, 0, sunWin, NC); const sunWh = glow('#ff8a2a', 2.8, 0, 0, 0.01, sunWin, 0);
  sunWd.userData.ndSkip = true; sunWd.renderOrder = 7;

  // =====================================================================================  2. BUREAU DE PORTLAND
  const B = buildInterieur(ctx, MK, { style: 'bureau', at: POR, seed: 77, dehors: 'aurore', murs: { haut: '#cfe6f0', bas: '#2f6f8f', liseré: '#fff6e0' }, sol: 'planches', solCol: ['#a8744a', '#6a4428'] });
  B.group.children.forEach((c) => { if (Math.abs(c.position.x) < 0.45 && Math.abs(c.position.z + 2.1) < 0.5 && c.position.y > 0.5) c.visible = false; if (Math.abs(c.position.x) < 0.5 && Math.abs(c.position.z + 3.1) < 0.4 && c.position.y < 0.2) c.visible = false; });
  const T2 = makeTele(world, POR[0] + 0.05, DT, -2.1);
  const pile2 = makePile(world, POR[0] - 0.55, DT, -2.2);
  const wP = makeWire(10, 0.016);
  add(box(1.5, 1.0, 0.04), toon({ map: P.tex(carte, 1, 1) }), POR[0] + 1.6, 2.1, -3.86, world, NC);

  // =====================================================================================  3. LA RUE SOUS L'AURORE (x = 200)
  const aur = cv(1024, 512, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#120e44'); g.addColorStop(0.5, '#2a1f78'); g.addColorStop(1, '#6a3a98'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = '#fff'; for (let k = 0; k < 140; k++) c.fillRect(r() * w, r() * h * 0.7, 2 + (k % 3 === 0 ? 1 : 0), 2);
    for (let i = 0; i < 46; i++) { const x0 = i * 22 + r() * 14, y0 = 30 + r() * 70, hh = 150 + r() * 170, gg = c.createLinearGradient(0, y0, 0, y0 + hh); gg.addColorStop(0, 'rgba(255,40,90,0.0)'); gg.addColorStop(0.18, 'rgba(255,50,100,0.9)'); gg.addColorStop(0.6, 'rgba(255,100,150,0.55)'); gg.addColorStop(1, 'rgba(255,100,150,0)'); c.fillStyle = gg; c.fillRect(x0, y0, 18 + r() * 10, hh); }
    for (let i = 0; i < 52; i++) { const x0 = i * 20 + r() * 12, y0 = 200 + r() * 40, hh = 160 + r() * 90, gg = c.createLinearGradient(0, y0, 0, y0 + hh); gg.addColorStop(0, 'rgba(70,255,150,0.0)'); gg.addColorStop(0.35, 'rgba(70,255,150,0.9)'); gg.addColorStop(1, 'rgba(70,255,150,0.12)'); c.fillStyle = gg; c.fillRect(x0, y0, 16 + r() * 10, hh); }
  });
  const sky = add(new THREE.PlaneGeometry(260, 130), new THREE.MeshBasicMaterial({ map: P.tex(aur, 1, 1), fog: false }), EXT[0], 42, -70, world, NC);
  const sky2 = add(new THREE.PlaneGeometry(260, 130), new THREE.MeshBasicMaterial({ map: P.tex(aur, 1, 1), fog: false }), EXT[0], 42, 70, world, NC); sky2.rotation.y = Math.PI;
  const gr = add(new THREE.PlaneGeometry(300, 300), M('#6a5a58'), EXT[0], 0.001, -30, world, NC); gr.rotation.x = -Math.PI / 2;
  const pav = cv(256, 256, (x, w, h) => { x.fillStyle = '#7a6a68'; x.fillRect(0, 0, w, h); for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { x.fillStyle = ['#8f7f78', '#6f605e', '#9a8a80', '#7a6a66'][(i * 3 + j * 5) % 4]; x.beginPath(); x.ellipse(i * 32 + (j % 2) * 16 + 16, j * 32 + 16, 14, 13, 0, 0, 7); x.fill(); } });
  const street = add(new THREE.PlaneGeometry(9, 120), toon({ map: P.tex(pav, 4, 50) }), EXT[0], 0.004, -35, world, NC); street.rotation.x = -Math.PI / 2;
  const WALL = ['#d85a4a', '#e8b838', '#3f9ad8', '#a86ac8', '#f08a3a'];
  const house = (x, z, side, col, w = 7, h = 7.4) => {
    const g = grp(x, 0, z); g.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;   // façade vers la rue
    add(box(w, h, 5), M(col), 0, h / 2, -2.5, g, NC); add(box(w + 0.4, 0.3, 5.4), M('#fbf3df'), 0, h, -2.5, g, NC);
    const roof = add(box(w + 0.6, 1.6, 3.2), M('#5a4a68'), 0, h + 0.9, -1.6, g, NC); roof.rotation.x = -0.4;
    for (let e = 0; e < 3; e++) for (const wx of [-2.1, 0, 2.1]) { const lit = (e + Math.round(wx * 5)) % 3 !== 0; add(box(1.0, 1.4, 0.1), lit ? BASIC('#ffd070') : M('#2a3a6a'), wx, 1.5 + e * 2.3, 0.04, g, NC); add(box(1.3, 0.12, 0.2), M('#fbf3df'), wx, 0.75 + 1.5 + e * 2.3 - 0.75 - 0.12, 0.1, g, NC); }
    add(box(1.3, 2.3, 0.12), M('#5a2a24'), 0, 1.15, 0.05, g, NC); add(box(1.8, 0.2, 0.34), M('#fbf3df'), 0, 2.4, 0.1, g, NC);
    return g;
  };
  [0, -14, -28, -42].forEach((z, i) => { house(EXT[0] - 8.5, z, -1, WALL[i % 5]); house(EXT[0] + 8.5, z - 6, 1, WALL[(i + 2) % 5]); });
  house(EXT[0] - 8.5, 14, -1, WALL[3]); house(EXT[0] + 8.5, 8, 1, WALL[4]);
  // poteaux télégraphiques : fût, traverse, isolateurs ; fils tendus entre eux
  const polesZ = [6, -8, -22, -36, -50], poleP = [];
  const poles = polesZ.map((z) => { const g = grp(EXT[0] + 3.4, 0, z); cyl(0.12, 0.17, 7.2, M('#6a4428'), 0, 3.6, 0, g, 8); add(box(0.12, 0.12, 2.0), M('#5a3a22'), 0, 6.8, 0, g, NC); add(box(0.12, 0.12, 1.6), M('#5a3a22'), 0, 6.2, 0, g, NC);
    for (const dz of [-0.8, 0, 0.8]) { ball(0.07, M('#2fb8c8'), 0, 6.95, dz, g); poleP.push([EXT[0] + 3.4, 6.95, z + dz]); } return g; });
  const wires3 = []; for (let i = 0; i < polesZ.length - 1; i++) for (const dz of [-0.8, 0, 0.8]) { const w = makeWire(10, 0.02, '#2a2a30'); w.set([EXT[0] + 3.4, 6.95, polesZ[i] + dz], [EXT[0] + 3.4, 6.95, polesZ[i + 1] + dz], 0.55); wires3.push(w); }
  // habillage de rue (8+ objets lisibles)
  for (const z of [4, -10, -24, -38]) { K.lamp(EXT[0] - 4.3, z); }
  for (const [x, z] of [[-5.4, 6], [-5.2, -4], [5.6, 1], [5.5, -16], [-5.6, -20]]) K.barrel(EXT[0] + x, z);
  for (const [x, z] of [[-5.6, 2], [5.7, -6], [-5.4, -12], [5.8, -26]]) K.crate(EXT[0] + x, z);
  K.bench(EXT[0] - 5.2, -7, Math.PI / 2); K.bench(EXT[0] + 5.5, -19, -Math.PI / 2);
  for (const [x, z] of [[-6.4, -2], [6.6, -12], [-6.4, -30]]) K.tree(EXT[0] + x, z, { s: 1.2, leaf: '#e0a040' });
  // chariot à cheval (dessiné simple) pour un peu de vie
  const cart = grp(EXT[0] - 2.4, 0, -14); add(box(1.6, 0.5, 1.0), M('#8a4a2a'), 0, 0.8, 0, cart, NC); for (const sz of [-0.55, 0.55]) { const wh = cyl(0.42, 0.42, 0.1, M('#4a2a1a'), 0, 0.42, sz, cart, 14); wh.rotation.x = Math.PI / 2; }
  add(box(1.4, 0.6, 0.9), M('#e8b838'), 0, 1.3, 0, cart, NC);

  // =====================================================================================  4. L'ESPACE : SOLEIL, NUAGE, TERRE (x = 300)
  const stars = cv(512, 768, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0e1450'); g.addColorStop(1, '#2a2a88'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; for (let k = 0; k < 160; k++) { const s = 1 + (k % 4 === 0 ? 2 : 0); c.fillRect(r() * w, r() * h, s, s); } });
  add(new THREE.PlaneGeometry(90, 135), new THREE.MeshBasicMaterial({ map: P.tex(stars, 1, 1), fog: false }), SPA[0], 23, -24, world, NC);
  const sunG = grp(SPA[0], 28.2, -10);
  glow('#ff7a1a', 17, 0, 0, -0.2, sunG, 0.95); ball(3.1, BASIC('#ffb41e'), 0, 0, 0, sunG); ball(2.6, BASIC('#ffd860'), 0, 0.2, 0.5, sunG, 1, 1, 0.8);
  const rays = []; for (let i = 0; i < 16; i++) { const rg = grp(0, 0, -0.1, sunG); rg.rotation.z = i * Math.PI / 8; const rb = add(box(0.35, 1.6, 0.02), BASIC('#ffcf50'), 0, 4.1, 0, rg, NC); rays.push(rb); }
  const eMap = cv(512, 256, (c, w, h) => { c.fillStyle = '#2f6fd0'; c.fillRect(0, 0, w, h); c.fillStyle = '#e8c070'; for (const [x, y, rw, rh] of [[60, 70, 90, 60], [190, 110, 70, 90], [330, 60, 100, 50], [420, 140, 60, 60], [120, 190, 60, 40]]) { c.beginPath(); c.ellipse(x, y, rw / 2, rh / 2, 0, 0, 7); c.fill(); } c.fillStyle = '#4aa860'; for (const [x, y] of [[70, 76], [200, 120], [340, 64]]) { c.beginPath(); c.ellipse(x, y, 20, 14, 0, 0, 7); c.fill(); } c.fillStyle = 'rgba(255,255,255,0.7)'; for (let k = 0; k < 14; k++) { c.beginPath(); c.ellipse(r() * w, r() * h, 26, 7, 0, 0, 7); c.fill(); } });
  const earthG = grp(SPA[0], 18.2, -9); const earth = add(new THREE.SphereGeometry(1.7, 28, 20), toon({ map: P.tex(eMap, 1, 1) }), 0, 0, 0, earthG, NC); earth.rotation.y = 0.5;
  const pin = ball(0.12, BASIC('#ff2a4a'), -0.25, 1.15, 1.15, earthG);   // Boston
  const fieldMat = new THREE.MeshBasicMaterial({ color: '#7ae0ff', transparent: true, opacity: 0.85, fog: false, depthWrite: false }); const fields = [];
  for (const [rx, ry, ya] of [[2.6, 4.2, 0], [3.4, 5.2, 0], [2.6, 4.2, 1.1], [3.4, 5.2, 1.1], [2.6, 4.2, -1.1], [3.4, 5.2, -1.1]]) { const fg = grp(0, 0, 0, earthG); fg.rotation.y = ya; const t = add(new THREE.TorusGeometry(1, 0.035, 6, 56), fieldMat, 0, 0, 0, fg, NC); t.scale.set(rx, ry, 1); t.userData.ndSkip = true; fields.push({ fg, t, rx, ry }); }
  const cloudG = grp(SPA[0], 28, -9); const blobs = [];
  for (let i = 0; i < 9; i++) { const m = ball(0.7 + (i % 3) * 0.25, new THREE.MeshBasicMaterial({ color: ['#ff7a2a', '#ff4a1a', '#ffa83a'][i % 3], transparent: true, opacity: 0.8, fog: false, depthWrite: false }), 0, 0, 0, cloudG); m.userData.ndSkip = true; blobs.push({ m, a: i * 2.1, k: 0.4 + (i % 4) * 0.25 }); }
  glow('#ff8a3a', 5.5, 0, 0, 0.3, cloudG, 0.8);

  // =====================================================================================  5. BOBINE, AIMANT, AMPOULE (x = 500) ; VÉLO (x = 560)
  const blu = cv(256, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1a2a88'); g.addColorStop(1, '#4a5ac8'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,0.35)'; for (let k = 0; k < 40; k++) c.fillRect(r() * w, r() * h, 3, 3); });
  const backdrop = (cx) => { add(new THREE.PlaneGeometry(40, 60), new THREE.MeshBasicMaterial({ map: P.tex(blu, 1, 1), fog: false }), cx, 4, -4.5, world, NC); const fl = add(new THREE.PlaneGeometry(40, 20), toon({ color: '#3a4a9a' }), cx, 0, 4, world, NC); fl.rotation.x = -Math.PI / 2; };
  backdrop(COI[0]); backdrop(BIK[0]);
  const coilG = grp(COI[0], 1.5, 0); const rings = []; for (let i = 0; i < 16; i++) { const t = add(new THREE.TorusGeometry(0.42, 0.045, 8, 28), COPPER, -0.9 + i * 0.12, 0, 0, coilG, NC); t.rotation.y = Math.PI / 2; rings.push(t); }
  const magG = grp(COI[0], 1.5, 0); add(box(0.5, 0.3, 0.3), BASIC('#e8302a'), -0.25, 0, 0, magG, NC); add(box(0.5, 0.3, 0.3), BASIC('#2a60e8'), 0.25, 0, 0, magG, NC);
  const lab = cv(64, 64, (c) => { c.fillStyle = '#fff'; c.font = '900 52px Montserrat, "DejaVu Sans", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; });
  const bulbBase = cyl(0.12, 0.16, 0.2, M('#8a8a98'), COI[0] + 2.2, 0.1, 0, world, 12); const bulbG = grp(COI[0] + 2.2, 0.42, 0); const bulb = ball(0.2, BASIC('#9a9a8a'), 0, 0, 0, bulbG, 1, 1.15, 1); cyl(0.07, 0.07, 0.12, M('#8a8a98'), 0, -0.22, 0, bulbG, 8); const bulbGlow = glow('#ffe27a', 2.4, 0, 0, 0.1, bulbG, 0);
  const wc1 = makeWire(10, 0.02), wc2 = makeWire(10, 0.02); wc1.set([COI[0] - 1.0, 1.5, 0.3], [COI[0] + 2.1, 0.3, 0.1], 0.5); wc2.set([COI[0] + 1.0, 1.5, 0.3], [COI[0] + 2.3, 0.3, -0.1], 0.3);
  const lampLight = new THREE.PointLight('#ffe2a0', 0, 7, 2); lampLight.position.set(COI[0] + 2.2, 1.0, 1.0); world.add(lampLight);
  // vélo : roue, rayons, fourche, dynamo qui frotte le pneu, phare
  const wheelG = grp(BIK[0], 1.0, 0); const wheel = grp(0, 0, 0, wheelG); const tire = add(new THREE.TorusGeometry(0.95, 0.07, 10, 40), M('#241a2a'), 0, 0, 0, wheel, NC); add(new THREE.TorusGeometry(0.88, 0.02, 6, 40), M('#d8dce8'), 0, 0, 0, wheel, NC);
  for (let i = 0; i < 18; i++) { const sp = add(box(0.014, 0.88, 0.014), M('#e8ecf4'), 0, 0.44, 0, wheel, NC); sp.geometry.translate(0, 0, 0); const gp = new THREE.Group(); wheel.add(gp); gp.rotation.z = i * Math.PI / 9; gp.add(sp); sp.position.set(0, 0.44, 0); }
  ball(0.09, M('#e8b838'), 0, 0, 0, wheel); add(box(0.08, 1.9, 0.08), M('#e8302a'), -0.95, 1.1, 0, wheelG, NC).rotation.z = 0.12; add(box(0.08, 0.9, 0.08), M('#e8302a'), 0, 0.5, 0, wheelG, NC).rotation.z = -0.1;
  const dyn = grp(BIK[0] + 0.45, 2.0, 0); cyl(0.12, 0.12, 0.32, M('#c8c8d4'), 0, 0, 0, dyn, 14).rotation.z = Math.PI / 2; const dynRoll = cyl(0.07, 0.07, 0.12, M('#8a8a98'), 0.0, -0.1, 0, dyn, 10); dynRoll.rotation.z = Math.PI / 2;
  const lampG = grp(BIK[0] + 1.4, 2.35, 0.2); add(box(0.5, 0.36, 0.4), M('#e8302a'), 0, 0, 0, lampG, NC); const lampLens = ball(0.2, BASIC('#9a9a8a'), 0.3, 0, 0, lampG); const lampGlow = glow('#ffe27a', 2.8, 0.4, 0, 0.2, lampG, 0);
  const wb = makeWire(10, 0.02); wb.set([BIK[0] + 0.6, 2.0, 0.1], [BIK[0] + 1.3, 2.3, 0.2], 0.2);
  const lampLight2 = new THREE.PointLight('#ffe2a0', 0, 7, 2); lampLight2.position.set(BIK[0] + 1.6, 2.5, 1.2); world.add(lampLight2);

  // =====================================================================================  état
  const ST = (S = {}, f = 0) => {
    A.state(S, f); B.state(S, f);
    // télégraphes
    T1.set({ key: S.key1, needle: S.needle1, strip: S.strip1, burn: S.burn1 }, 1); T2.set({ key: S.key2, needle: S.needle2, strip: S.strip2 }, 1);
    // fil de Boston : borne -> pile (ou bout libre S.wA), fil de ligne -> mur -> fenêtre
    const wa = S.wA === undefined ? BAT : S.wA;
    wA.set(TERM, wa, S.wA === undefined ? 0.1 : 0.22);
    wB.set(piles1[0].top, piles1[1].top, 0.06); wC.set(piles1[1].top, piles1[2].top, 0.06);
    wLine.set(T1.termP[1], [0.55, 2.3, -3.8], 0.0); wLine.segs.forEach((m, i) => { if (i > 11) m.visible = false; });
    piles1.forEach((p) => { p.g.visible = true; });
    // Portland
    wP.set(T2.termP[0], [POR[0] + 0.35, 1.6, -3.8], 0.1);
    // horloge murale
    hMin.rotation.z = -(S.clk ?? 0) * Math.PI * 2 * 12; hHour.rotation.z = -(S.clk ?? 0) * Math.PI * 2;
    // soleil dans la fenêtre (fin)
    const sw = clamp(S.sunwin ?? 0); sunWd.material.opacity = sw; sunWd.visible = sw > 0.01; sunWh.material.opacity = 0.9 * sw; sunWh.visible = sw > 0.01; sunWin.scale.setScalar(0.6 + 0.4 * sw);
    // espace : nuage, rayons, champ
    const cl = clamp(S.cloud ?? 0), hit = S.hit ?? 0;
    cloudG.visible = (S.cloud ?? -1) > 0.0 && cl < 0.999;
    const cy = 27.4 - cl * 8.2; cloudG.position.y = cy; cloudG.position.z = -9.2 + cl * 0.0; cloudG.scale.setScalar(0.5 + 0.9 * Math.sin(Math.min(1, cl * 1.2) * Math.PI * 0.6));
    blobs.forEach((b, i) => { const a = f * 0.2 + b.a; b.m.position.set(Math.cos(a) * 0.7 * b.k, Math.sin(a * 1.3) * 0.7 + (i % 2 ? 0.8 : -0.6) * cl * 1.4, Math.sin(a) * 0.4); });
    rays.forEach((rb, i) => { rb.scale.y = 0.8 + 0.5 * Math.sin(f * 0.25 + i * 1.7) + (S.flare ?? 0) * 1.0; });
    fields.forEach((fl, i) => { const w = 1 + hit * 0.14 * Math.sin(f * 1.1 + i), v = (1 + hit * 0.1 * Math.sin(f * 0.9 + i * 2)); fl.t.scale.set(fl.rx * w, fl.ry * v, 1); fl.t.material.opacity = 0.85; });
    earthG.position.x = SPA[0] + hit * 0.14 * Math.sin(f * 1.7); earthG.position.y = 18.2 + hit * 0.08 * Math.sin(f * 2.3); pin.visible = (f >> 3) % 2 === 0 || !hit;
    earthG.visible = S.earth !== false; fields.forEach((fl) => { fl.fg.visible = (S.field ?? 0) > 0.02; });
    // bobine
    const mg = S.mag ?? 0; magG.position.x = COI[0] + Math.sin(f * 0.22) * 0.8 * mg; const bu = clamp(S.bulb ?? 0) * (0.6 + 0.4 * Math.abs(Math.sin(f * 0.22)) * mg + 0.0 * 1);
    bulb.material.color.set(bu > 0.05 ? '#fff4b0' : '#9a9a8a'); bulbGlow.material.opacity = bu; bulbGlow.scale.setScalar(0.6 + bu * 0.6); lampLight.intensity = 14 * bu;
    // vélo
    wheel.rotation.z = -f * 0.18 * clamp(S.pedal ?? 0); dynRoll.rotation.x = f * 0.5 * clamp(S.pedal ?? 0);
    const lu = clamp(S.lamp ?? 0); lampLens.material.color.set(lu > 0.05 ? '#fff4b0' : '#9a9a8a'); lampGlow.material.opacity = lu; lampLight2.intensity = 16 * lu;
  };
  return { DECK: 0, clouds: [], state: ST, onLight: () => {}, SPOTS: A.SPOTS, DT };
}
