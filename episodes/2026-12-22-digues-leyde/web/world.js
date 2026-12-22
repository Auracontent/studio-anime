// Monde de « Leyde » (Histoire vraie, 1574) : une digue (z ≈ 0) qui retient la mer (z > 2, niveau 1 m), une plaine basse (z < 0, sol à y = 0) qui s'inonde (mer animée de fx3d dans une ellipse),
// 4 forts espagnols (buttes + palissades), 3 moulins, la ville de Leyde (murs, tours, quai) à z ≈ -61, 5 barges plates, et une baignoire (x = 300) pour l'explication.
// Animé par S : breach 0..1 (la digue s'ouvre), jet 0..1 (jet d'eau), plug 0..1 (bottes de foin dans la brèche), mill (angle des ailes), fire (feu du camp), pot (marmite),
//   boats (true : barges posées selon layout.boatPose), bread 0..1, arrows [{ at, dir 'up'|'down', col 'blue'|'yellow', k }], tub 0..1, feet 0..1, tubW (niveau d'eau), gauge (règle).
import { loadModels } from '../models.js';
import { waveHeight } from '../fx3d.js';
import { DIKE_H, BEYOND_Y, GATE_Z, QUAY_Y, TUB, FORTS, FORT_H, MILLS, seaY, seaAmp, boatPose } from './layout.js';
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

export async function buildWorld(ctx) {
  const { THREE, P, world, add, box, toon } = ctx;
  const MK = await loadModels(ctx), NC = { cast: false };
  const M = (c, o = {}) => toon({ color: c, ...o }), BAS = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
  const grp = (x, y, z, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const cyl = (rt, rb, h, mat, x, y, z, parent = world, seg = 12, o = {}) => add(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z, parent, o);
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const r = P.rng(1574);

  // ---------- sol : champs en bandes ocre ----------
  const field = P.tex(cv(256, 256, (g, w, h) => { const C = ['#c4a862', '#b8984f', '#cdb26e', '#ad8f4c']; for (let i = 0; i < 8; i++) { g.fillStyle = C[i % 4]; g.fillRect(0, i * 32, w, 32); g.fillStyle = 'rgba(70,50,20,0.18)'; g.fillRect(0, i * 32, w, 2); }
    for (let k = 0; k < 160; k++) { g.fillStyle = `rgba(90,70,30,${0.05 + r() * 0.1})`; g.fillRect(r() * w, r() * h, 6 + r() * 14, 2); } }), 44, 44);
  add(box(420, 1, 330), toon({ map: field }), 0, -0.5, -125, world, NC);
  // la mer derrière la digue (niveau 1 m, plus haut que la plaine)
  const seaTex = P.tex(cv(256, 256, (g, w, h) => { g.fillStyle = '#3f86a8'; g.fillRect(0, 0, w, h); for (let k = 0; k < 40; k++) { g.strokeStyle = `rgba(230,246,255,${0.2 + r() * 0.3})`; g.lineWidth = 3; g.beginPath(); const x = r() * w, y = r() * h; g.moveTo(x, y); g.quadraticCurveTo(x + 20, y - 8, x + 44, y); g.stroke(); } }), 30, 30);
  add(box(2400, 2, 1400), toon({ map: seaTex }), 0, 0, 702, world, NC);

  // ---------- la digue : 7 tranches centrales qui s'abaissent (brèche) + 2 longues parties ----------
  const dikeShape = () => { const s = new THREE.Shape(); s.moveTo(-4, 0); s.lineTo(4, 0); s.lineTo(1.4, DIKE_H); s.lineTo(-1.4, DIKE_H); s.closePath(); return s; };
  const mDike = M('#a8965a', { side: THREE.DoubleSide }), mDikeTop = M('#97a45a', { side: THREE.DoubleSide });
  const dikeGeo = (len) => { const g = new THREE.ExtrudeGeometry(dikeShape(), { depth: len, bevelEnabled: false }); g.rotateY(Math.PI / 2); return g; };   // axe : x de 0 à len
  { const L = 100; for (const sgn of [-1, 1]) { const m = add(dikeGeo(L), [mDikeTop, mDike], sgn > 0 ? 3.0 : -3.0 - L, 0, 0, world); m.castShadow = true; } }
  const SL = [], NSL = 6, SW = 1.0;
  for (let i = 0; i < NSL; i++) { const m = add(dikeGeo(SW), [mDikeTop, mDike], (i - NSL / 2) * SW, 0, 0, world); SL.push(m); }
  // crevasses : un petit mur de terre sombre au bord de la brèche
  const mudM = M('#6a5030');
  // jet d'eau : rampe animée de la mer (y = 1) vers la plaine (y ≈ 0.1)
  const jetTex = P.tex(cv(64, 256, (g, w, h) => { g.fillStyle = '#4aa0c0'; g.fillRect(0, 0, w, h); for (let k = 0; k < 26; k++) { g.fillStyle = `rgba(245,252,255,${0.4 + r() * 0.5})`; g.fillRect(r() * w, r() * h, 3 + r() * 6, 14 + r() * 40); } }), 1, 1);
  const jetMat = BAS('#ffffff', { map: jetTex });
  const jet = add(box(1, 0.2, 1), jetMat, 0, 0.55, -2, world, NC); jet.userData.ndSkip = true;
  const JL = 9.5, JA = Math.atan2(0.95, JL); jet.scale.set(6.0, 1, JL); jet.rotation.x = -JA; jet.position.set(0, 0.62, -1.8);
  const splash = []; for (let k = 0; k < 9; k++) { const m = add(new THREE.SphereGeometry(0.3, 8, 6), BAS('#dff2fb'), 0, 0.3, -5, world, NC); m.userData.ndSkip = true; splash.push(m); }
  // foin et planches dans la brèche
  const plugs = [];
  [[-2.0, 0.9, 0.35], [-1.0, 0.9, 0.15], [0, 0.9, 0.4], [1.0, 0.9, 0.25], [2.0, 0.9, 0.3], [-1.5, 1.7, 0.3], [0, 1.7, 0.1], [1.5, 1.7, 0.3], [0.5, 2.4, 0.2]].forEach(([x, y, z], i) => {
    const g = grp(x, y, z); if (i % 3 === 2) { add(box(2.2, 0.3, 0.5), M('#8a5d38'), 0, 0, 0, g); add(box(2.0, 0.3, 0.5), M('#7a4f30'), 0.1, 0.32, 0.1, g); }
    else { add(box(0.95, 0.8, 0.9), M('#d8b84a'), 0, 0, 0, g); add(box(1.18, 0.07, 0.92), M('#8a6a2a'), 0, 0.15, 0, g); add(box(1.18, 0.07, 0.92), M('#8a6a2a'), 0, -0.15, 0, g); }
    g.visible = false; plugs.push(g); });

  // ---------- un moulin à vent (ailes qui tournent) ----------
  const mills = [];
  const makeMill = (x, z, h) => {
    const g = grp(x, 0, z); cyl(3.0, 3.6, h, M('#d0b48a'), 0, h / 2, 0, g, 5 + 3); cyl(1.9, 3.0, 0.6, M('#6a4a32'), 0, h + 0.2, 0, g, 8);
    add(new THREE.ConeGeometry(2.7, 2.4, 8), M('#8a4a30'), 0, h + 1.7, 0, g); add(box(1.0, 1.8, 0.2), M('#6a4a2a'), 0, 0.9, 3.5, g, NC);
    const hub = grp(0, h + 0.6, 3.3, g); add(box(0.5, 0.5, 0.9), M('#5a3a22'), 0, 0, 0, hub, NC);
    for (let k = 0; k < 4; k++) { const a = grp(0, 0, 0.5, hub); a.rotation.z = k * Math.PI / 2; add(box(0.28, 12, 0.2), M('#6a4a2a'), 0, 6, 0, a, NC); add(box(1.6, 5.2, 0.08), M('#f2ead2'), 0.95, 7.4, 0.08, a, NC); for (let j = 0; j < 4; j++) add(box(1.6, 0.08, 0.1), M('#8a6a3a'), 0.95, 5.1 + j * 1.3, 0.12, a, NC); }
    mills.push(hub); return g; };
  MILLS.forEach(([x, z, mh], i) => { cyl(5, 6.5, mh, M('#8a7a50'), x, mh / 2, z, world, 12); makeMill(x, z, 7.5).position.y = mh; });

  // ---------- forts espagnols : butte, palissade, tente, drapeau ----------
  FORTS.forEach(([x, z, rr], i) => {
    const g = grp(x, 0, z); cyl(rr * 0.82, rr, FORT_H, M('#9a8050'), 0, FORT_H / 2, 0, g, 16); cyl(rr * 0.78, rr * 0.82, 0.06, M('#a89060'), 0, FORT_H + 0.02, 0, g, 16, NC);
    const n = 22; for (let k = 0; k < n; k++) { const a = k / n * 6.283; if (Math.cos(a) > 0.45) continue;
      const sx = Math.sin(a) * rr * 0.74, sz = Math.cos(a) * rr * 0.74; add(box(0.2, 1.5, 0.2), M('#7a5530'), sx, FORT_H + 0.7, sz, g, NC); add(new THREE.ConeGeometry(0.15, 0.4, 5), M('#7a5530'), sx, FORT_H + 1.6, sz, g, NC); }
    if (i < 3) { MK.put('campagne/tent', -0.6, FORT_H, -1.5, { yaw: 20 + i * 30, s: 1.2, tint: ['#ffd0a0', '#ffe0b0', '#ffc8a0'][i], parent: g }); MK.put('campagne/flag_red', rr * 0.35, FORT_H, -rr * 0.35, { s: 2.2, parent: g });
      MK.put('campagne/crate_A_big', 1.6, FORT_H, -1.0, { yaw: 10, parent: g }); MK.put('campagne/barrel', 2.1, FORT_H, -0.4, { parent: g }); MK.put('campagne/sack', -2.2, FORT_H, -0.6, { yaw: 40, parent: g }); }
    else { MK.put('campagne/tent', -0.9, FORT_H, -1.3, { yaw: 40, s: 1.0, tint: '#ffd0a0', parent: g }); MK.put('campagne/flag_red', 1.2, FORT_H, -1.6, { s: 2.0, parent: g }); MK.put('campagne/crate_B_small', 1.3, FORT_H, -1.1, { parent: g }); }
  });
  // feu du camp abandonné + marmite (fort 3)
  const F3 = FORTS[3], campG = grp(F3[0] + 0.4, FORT_H, F3[1] + 0.6);
  const fireG = grp(0, 0, 0, campG); for (let k = 0; k < 5; k++) { const a = k * 1.26; const lg = add(box(0.12, 0.12, 0.8), M('#4a2a14'), Math.cos(a) * 0.28, 0.08, Math.sin(a) * 0.28, fireG, NC); lg.rotation.y = -a; }
  const flames = [0, 1, 2].map((k) => { const m = add(new THREE.ConeGeometry(0.28 - k * 0.06, 0.8 + k * 0.2, 7), BAS(['#e8481e', '#f2a020', '#ffe070'][k]), (k - 1) * 0.08, 0.5 + k * 0.05, 0, fireG, NC); m.userData.ndSkip = true; return m; });
  for (const a of [0, 2.1, 4.2]) { const lg = add(box(0.07, 1.1, 0.07), M('#5a3a1c'), Math.cos(a) * 0.2, 0.55, Math.sin(a) * 0.2, campG, NC); lg.rotation.set(Math.sin(a) * 0.2, 0, -Math.cos(a) * 0.2); }
  const pot = MK.put('cuisine/stew_pot', 0, 0.9, 0, { s: 1.6, parent: campG });
  for (let k = 0; k < 5; k++) add(new THREE.SphereGeometry(0.06, 6, 5), BAS('#c8a050'), (k - 2) * 0.1, 1.2, (k % 3 - 1) * 0.08, campG, NC);

  // ---------- Leyde : murs de brique, tours, porte, maisons, quai ----------
  const WZ = -61.8, WS = 1.3, WW = 9 * WS;
  for (let i = -2; i <= 2; i++) MK.put(i === 0 ? 'campagne/wall_straight_gate' : 'campagne/wall_straight', i * WW, 0, WZ, { s: WS, tint: '#f0b898' });
  for (const sx of [-1, 1]) { MK.put('campagne/building_tower_A_blue', sx * (2 * WW + 7), 0, WZ - 1, { s: 1.3, tint: '#f0b898' }); MK.put('campagne/wall_straight', sx * (2 * WW + 7), 0, WZ - 12, { yaw: 90, s: WS, tint: '#f0b898' }); }
  const HOUSES = ['building_home_A_blue', 'building_home_B_blue', 'building_church_blue', 'building_tavern_blue', 'building_home_B_blue', 'building_home_A_blue', 'building_market_blue', 'building_home_A_blue'];
  HOUSES.forEach((nm, i) => MK.put('campagne/' + nm, -33 + i * 9.5, 0, -70 - (i % 2) * 6, { yaw: (i - 3.5) * 6, s: 1.5, tint: ['#ffd8b0', '#ffe8c8', '#e8c8b8', '#ffd0a8'][i % 4] }));
  MK.put('campagne/building_windmill_blue', 20, 0, -80, { s: 1.6, tint: '#ffe0b8' });
  add(box(30, QUAY_Y, 5), M('#8a7e70'), 0, QUAY_Y / 2, GATE_Z + 1.2, world, NC);
  for (const x of [-12, -7, 7, 12]) MK.put('campagne/barrel', x, QUAY_Y, GATE_Z + 0.6, { s: 0.9 });
  for (const x of [-9, 9]) MK.put('campagne/crate_A_big', x, QUAY_Y, GATE_Z + 1.8, { s: 0.9, yaw: x * 3 });
  // arbres roux au loin et collines
  for (let i = 0; i < 16; i++) { const x = (i % 2 ? 1 : -1) * (45 + (i * 13) % 50), z = -6 - (i * 17) % 60; MK.put(i % 3 ? 'campagne/tree_single_A' : 'campagne/tree_single_B', x, 0, z, { s: 1.3, tint: ['#e8b060', '#d8a050', '#f0c070'][i % 3] }); }
  for (let i = 0; i < 6; i++) MK.put('campagne/hills_B_trees', -120 + i * 48, 0, -150, { s: 4, tint: '#e8c080' });
  // règle de profondeur (planté dans la plaine, repère pour « quelques dizaines de centimètres »)
  const gauge = grp(-1.4, 0, -16); add(box(0.14, 1.6, 0.14), M('#7a5530'), 0, 0.8, 0, gauge); for (let k = 0; k < 6; k++) add(box(0.4, 0.05, 0.16), M(k % 2 ? '#f4f1e6' : '#d8321f'), 0, 0.1 + k * 0.26, 0, gauge, NC);
  gauge.visible = false;

  // ---------- barges plates ----------
  const hullShape = () => { const s = new THREE.Shape(); [[-2.7, -0.95], [2.0, -1.0], [2.9, -0.4], [3.1, 0], [2.9, 0.4], [2.0, 1.0], [-2.7, 0.95]].forEach(([x, z], i) => (i ? s.lineTo(x, z) : s.moveTo(x, z))); s.closePath(); return s; };
  const hullGeo = new THREE.ExtrudeGeometry(hullShape(), { depth: 0.62, bevelEnabled: false }); hullGeo.rotateX(-Math.PI / 2);
  const mHullO = M('#e8742a'), mDeck = M('#b08a58');
  const boats = [0, 1, 2, 3, 4].map((i) => {
    const g = grp(0, 0, 0); g.visible = false;
    add(hullGeo, [mDeck, mHullO], 0, 0, 0, g); add(box(5.4, 0.1, 0.12), M('#f4f1e6'), -0.2, 0.55, 0.97, g, NC); add(box(5.4, 0.1, 0.12), M('#f4f1e6'), -0.2, 0.55, -0.97, g, NC);
    add(box(0.14, 3.2, 0.14), M('#6a4a2a'), 0.4, 2.1, 0, g); add(box(0.08, 0.08, 2.0), M('#6a4a2a'), 0.4, 3.0, 0, g, NC);
    const sail = add(box(0.04, 1.8, 1.9), M(i % 2 ? '#f2ead2' : '#e8742a'), 0.45, 2.0, 0, g, NC);
    const bread = grp(-1.7, 0.62, 0, g); bread.visible = false;
    for (let k = 0; k < 9; k++) { const l = add(new THREE.SphereGeometry(0.28, 8, 6), M('#d49a52'), (k % 3 - 1) * 0.55, 0.1 + Math.floor(k / 3) * 0.28, ((k * 5) % 3 - 1) * 0.5, bread, NC); l.scale.set(1.5, 0.8, 0.9); }
    for (let k = 0; k < 3; k++) add(box(0.7, 0.45, 0.5), M('#c8b890'), 1.2 + k * 0.1, 0.85, (k - 1) * 0.7, g, NC);
    return { g, bread, sail }; });

  // ---------- flèches (poussée de l'eau en bleu, poids en jaune) ----------
  const arrows = [0, 1, 2, 3].map(() => { const g = grp(0, -50, 0); g.visible = false; const mats = { blue: BAS('#2f8fe8'), yellow: BAS('#f2c230') };
    const sh = add(box(0.3, 1.0, 0.3), mats.blue, 0, 0.5, 0, g, NC), hd = add(new THREE.ConeGeometry(0.5, 0.7, 4), mats.blue, 0, 1.3, 0, g, NC); hd.rotation.y = Math.PI / 4; sh.userData.ndSkip = hd.userData.ndSkip = true; return { g, sh, hd, mats }; });

  // ---------- baignoire (explication) ----------
  const T0 = TUB, tubG = grp(T0[0], 0, T0[2]); tubG.visible = false;
  const tile = P.tex(cv(128, 128, (g, w, h) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#f4f1e6' : '#8ac8d0'; g.fillRect(i * 32, j * 32, 32, 32); } }), 8, 8);
  add(box(16, 0.3, 14), toon({ map: tile }), 0, -0.15, 0, tubG, NC); add(box(16, 8, 0.3), M('#9ad0d8'), 0, 4, -5, tubG, NC);
  add(box(3.8, 0.2, 1.9), M('#fbfbf6'), 0, 0.1, 0, tubG); add(box(3.8, 1.1, 0.2), M('#fbfbf6'), 0, 0.55, -0.85, tubG);
  add(box(0.2, 1.1, 1.9), M('#fbfbf6'), 1.8, 0.55, 0, tubG); add(box(0.2, 1.1, 1.9), M('#fbfbf6'), -1.8, 0.55, 0, tubG);
  for (const sx of [-1.5, 1.5]) for (const sz of [-0.7, 0.7]) cyl(0.12, 0.1, 0.2, M('#d8b040'), sx, -0.05, sz, tubG, 8, NC);
  const tubWater = add(box(3.4, 1, 1.5), BAS('#4ab4e0'), 0, 0.5, 0, tubG, NC); tubWater.userData.ndSkip = true;
  const toy = grp(-0.5, 1.0, 0, tubG); add(box(1.0, 0.22, 0.44), M('#d8321f'), 0, 0.11, 0, toy); add(box(0.04, 0.55, 0.36), M('#f4f1e6'), 0.1, 0.5, 0, toy, NC); add(box(0.04, 0.5, 0.04), M('#6a4a2a'), 0.08, 0.4, 0, toy, NC);
  add(box(0.25, 0.25, 0.9), M('#c8ccd0'), 0, 2.2, -4.5, tubG, NC); add(box(0.2, 0.7, 0.2), M('#c8ccd0'), 0, 1.9, -4.1, tubG, NC);
  const feet = grp(0.9, 3.5, 0, tubG);
  for (const sz of [-0.38, 0.38]) { cyl(0.3, 0.26, 1.7, M('#e8a070'), 0, 0.85, sz, feet, 10); add(box(1.0, 0.3, 0.55), M('#e8a070'), 0.25, 0, sz, feet); for (let k = 0; k < 4; k++) add(new THREE.SphereGeometry(0.1, 6, 5), M('#e8a070'), 0.72, 0.03, sz + (k - 1.5) * 0.12, feet, NC); }

  // ================= état =================
  const state = (S = {}, f = 0) => {
    const b = S.breach ?? 0;
    SL.forEach((m, i) => { const d = Math.abs(i - (NSL - 1) / 2), k = cl(b * 1.5 - d * 0.14); m.scale.y = Math.max(0.04, 1 - 0.95 * k); m.position.z = k * 0.3 * (i % 2 ? 1 : -1); });
    const jt = S.jet ?? 0; jet.visible = jt > 0.02; if (jet.visible) { jet.scale.x = Math.max(0.3, 6.0 * jt * (1 - 0.7 * (S.plug ?? 0))); jetTex.offset.y = -f * 0.09; jet.position.y = 0.62; }
    splash.forEach((m, k) => { m.visible = jt > 0.4 && (S.plug ?? 0) < 0.5; const ph = f * 0.35 + k * 1.9, z = -3.8 - (k % 4) * 1.5 - 0.5 * Math.sin(ph); m.position.set((k - 4) * 0.62 * (0.7 + 0.3 * Math.sin(ph * 0.5)), 0.25 + 0.35 * Math.abs(Math.sin(ph)), z); m.scale.setScalar(0.6 + 0.4 * Math.abs(Math.cos(ph * 0.8))); });
    plugs.forEach((g, i) => { g.visible = (S.plug ?? 0) * plugs.length > i + 0.2; });
    mills.forEach((h, i) => { h.rotation.z = (S.mill ?? 0) * (1 + i * 0.1); });
    // feu et marmite
    const fire = S.fire ?? 0; fireG.visible = fire > 0.01; flames.forEach((m, k) => { m.scale.set(1, 0.7 + 0.5 * Math.abs(Math.sin(f * 0.5 + k * 2)) * fire, 1); m.rotation.y = f * 0.2; });
    pot.visible = !!S.pot; campG.visible = !!S.pot || fire > 0.01;
    gauge.visible = !!S.gauge;
    // barges
    boats.forEach((bt, i) => { const P_ = boatPose(i, f); bt.g.visible = !!P_ && !!S.boats; if (!bt.g.visible) return;
      const y = seaY(f) + waveHeight(P_.x, P_.z, f, seaAmp(f)) + 0.06; bt.g.position.set(P_.x, Math.max(y, 0.1), P_.z); bt.g.rotation.set(0, P_.yaw, P_.roll, 'YXZ'); bt.bread.visible = (S.bread ?? 0) > 0.5; bt.sail.visible = false; });
    // flèches
    arrows.forEach((a, i) => { const A = S.arrows?.[i]; a.g.visible = !!A; if (!A) return; const k = cl(A.k ?? 1); a.g.position.set(...A.at); a.g.rotation.x = A.dir === 'down' ? Math.PI : 0; a.g.scale.set(1, 0.2 + 0.8 * k, 1);
      const m = a.mats[A.col || 'blue']; a.sh.material = a.hd.material = m; });
    // baignoire
    tubG.visible = !!S.tub;
    if (S.tub) { const lvl = S.tubW ?? 0.55; const H_ = 0.2 + lvl * 0.8; tubWater.scale.y = H_ - 0.2; tubWater.position.y = 0.2 + (H_ - 0.2) / 2; feet.position.y = 3.2 - 2.35 * cl(S.feet ?? 0); toy.position.y = H_ + 0.02 + 0.04 * Math.sin(f * 0.3); toy.rotation.z = 0.12 * Math.sin(f * 0.25) * (1 + (S.feet ?? 0)); toy.position.x = -0.6 - 0.5 * cl((S.feet ?? 0) * 1.4); }
  };
  return { DECK: 0, clouds: [], state, onLight: () => {} };
}
