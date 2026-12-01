// Monde de « Lina et les lanternes » (fiction du quotidien) : sentier de terre derrière la maison, sept arbres d'automne, lampadaire cassé,
// maisons du quartier (fenêtres qui s'éteignent), but de foot au bout du sentier. Lanternes : une par arbre (accrochée, ruban, caillou, allumée).
// Positions : sentier le long de x (z ≈ -1,4), arbres i = 0..6 à x = -5,2 + 2,6 i (z = -3,4), lanternes à (x - 0,7 ; 2,15 ; -2,1), maison de Lina à gauche (x = -8,5).
import { loadModels } from '../models.js';
import { propKit } from '../library/props.js';
export const TREE_X = (i) => -5.2 + 2.6 * i, TREE_Z = -3.4;
export const LANT = (i) => [TREE_X(i) - 0.7, 2.15, -2.1];
export const LADDER = [TREE_X(3) - 1.5, 0, -1.4];
export async function buildWorld(ctx) {
  const { THREE, P, world, add, box, toon } = ctx;
  const MK = await loadModels(ctx), K = propKit(ctx, { seed: 1201 }), r = P.rng(1201);
  const M = (c) => toon({ color: c }), NC = { cast: false }, BASIC = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, fog: false, ...o });
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  // ---------- sol : herbe sèche dorée + sentier de terre ----------
  const grassT = cv(256, 256, (x, w, h) => { x.fillStyle = '#d9b46c'; x.fillRect(0, 0, w, h); for (let k = 0; k < 1100; k++) { x.fillStyle = ['rgba(150,100,40,0.22)', 'rgba(250,215,140,0.3)', 'rgba(190,120,50,0.2)'][k % 3]; x.fillRect(r() * w, r() * h, 2, 5 + r() * 4); } });
  const pathT = cv(256, 256, (x, w, h) => { x.fillStyle = '#c28a58'; x.fillRect(0, 0, w, h); for (let k = 0; k < 700; k++) { x.fillStyle = ['rgba(120,70,35,0.25)', 'rgba(235,190,130,0.3)', 'rgba(90,55,30,0.2)'][k % 3]; x.fillRect(r() * w, r() * h, 3 + r() * 6, 2 + r() * 3); } });
  const fl = add(new THREE.PlaneGeometry(120, 80), toon({ map: P.tex(grassT, 60, 40) }), 4, 0.001, -6, world, NC); fl.rotation.x = -Math.PI / 2;
  const pa = add(new THREE.PlaneGeometry(60, 2.4), toon({ map: P.tex(pathT, 30, 1.2) }), 2, 0.012, -1.3, world, NC); pa.rotation.x = -Math.PI / 2;
  // ---------- fond : maisons du quartier (fenêtres éclairées qui s'éteignent), clôture, rochers ----------
  const houses = [['building_home_B_blue', -8.5, -8.2, 1.35, '#ffd7b0'], ['building_home_A_blue', -3.0, -9.6, 1.3, '#ffc8a0'], ['building_home_B_blue', 3.0, -9.4, 1.3, '#f6e0a8'], ['building_home_A_blue', 8.6, -9.0, 1.35, '#ffb8a0'], ['building_home_B_blue', 14.0, -9.8, 1.3, '#ffe0b8']];
  const wins = [];
  for (const [n, x, z, s, tint] of houses) {
    MK.put('campagne/' + n, x, 0, z, { s, tint, yaw: 0 });
    for (const dx of [-0.9, 0.9]) { const w = add(box(0.55, 0.7, 0.06), BASIC('#ffcf6a'), x + dx * s, 1.8 * s, z + (n.includes('_B') ? 2.47 : 1.92) * s + 0.04, world, NC); wins.push(w); }
  }
  for (let i = 0; i < 12; i++) MK.put('campagne/fence_wood_straight', -12 + i * 2.6, 0, -5.8, { yaw: 90, s: 0.5 });
  for (const [x, z, n] of [[-1.0, -5.0, 'rock_single_A'], [6.0, -4.6, 'rock_single_C'], [12.6, -4.5, 'rock_single_B'], [-10.6, -3.2, 'rock_single_D']]) MK.put('campagne/' + n, x, 0, z, { s: 0.9 });
  MK.put('campagne/crate_A_big', -6.8, 0, -2.4, { s: 0.7, yaw: 20 }); MK.put('campagne/barrel', -7.5, 0, -2.0, { s: 0.8 }); MK.put('campagne/wheelbarrow', -4.4, 0, -2.6, { s: 0.7, yaw: -30 }); MK.put('campagne/sack', -6.4, 0, -1.8, { s: 0.8, yaw: 40 });
  // la porte de la maison de Lina (à x = -8,5) : plaque lumineuse + marche
  add(box(1.0, 1.9, 0.08), M('#7a3a2a'), -8.5, 0.95, -4.82, world, NC); add(box(1.8, 0.15, 0.9), M('#c8b8a0'), -8.5, 0.07, -4.4, world, NC);
  // ---------- arbres d'automne (orange, jamais tout vert) + touches de végétation ----------
  const autumn = ['#ffb070', '#ffa050', '#ffc080', '#f09050', '#ffb878', '#ffa860', '#ffc890'];
  for (let i = 0; i < 7; i++) K.tree(TREE_X(i), TREE_Z, { s: 1.15, leaf: autumn[i] });
  for (const [x, z] of [[-9.8, -4.2], [13.8, -4.0], [16.5, -5.5]]) K.tree(x, z, { s: 1.2, leaf: '#ffa050' });
  for (const [x, z] of [[-4.5, -4.4], [0.6, -4.6], [5.6, -4.4], [9.6, -4.5]]) K.bush(x, z, { s: 0.7, flowers: true });
  K.verge(-11, 17, -3.2, 0.8);
  // lampadaire cassé (penché, lampe éteinte) au bout du sentier
  const lamp = new THREE.Group(); lamp.position.set(7.6, 0, -1.9); lamp.rotation.z = -0.32; world.add(lamp);
  add(new THREE.CylinderGeometry(0.07, 0.1, 3.4, 8), M('#3a3a46'), 0, 1.7, 0, lamp, NC); add(box(0.5, 0.5, 0.5), M('#6a6458'), 0, 3.55, 0, lamp, NC); add(new THREE.ConeGeometry(0.42, 0.35, 4), M('#3a3a46'), 0, 3.95, 0, lamp, NC).rotation.y = Math.PI / 4;
  // but de foot (poteaux blancs) : le terrain est au bout du sentier
  for (const z of [-3.0, -0.4]) add(new THREE.CylinderGeometry(0.07, 0.07, 2.2, 8), M('#f4f1e6'), 15.4, 1.1, z, world, NC);
  add(new THREE.CylinderGeometry(0.07, 0.07, 2.6, 8), M('#f4f1e6'), 15.4, 2.2, -1.7, world, NC).rotation.x = Math.PI / 2;
  // ---------- escabeau ----------
  const lad = new THREE.Group(); lad.position.set(LADDER[0], 0, LADDER[2]); world.add(lad);
  const wood = M('#c8844a'), woodD = M('#8a5230');
  for (const s of [-1, 1]) { const rail = add(box(0.07, 1.25, 0.07), woodD, s * 0.34, 0.6, -0.12, lad, NC); rail.rotation.x = 0.16; const rail2 = add(box(0.07, 1.25, 0.07), woodD, s * 0.34, 0.6, 0.3, lad, NC); rail2.rotation.x = -0.16; }
  for (let i = 0; i < 3; i++) add(box(0.78, 0.05, 0.32), wood, 0, 0.3 + i * 0.3, -0.12 + 0.0, lad, NC);
  add(box(0.86, 0.06, 0.4), wood, 0, 1.22, 0.0, lad, NC);
  // ---------- lanternes ----------
  const COLS = ['#e8483a', '#ff9a2e', '#ffd23a', '#ff7fa8', '#2fb8c8', '#b86be8', '#ff6a3a'];
  const lan = [];
  for (let i = 0; i < 7; i++) {
    const p = LANT(i), root = new THREE.Group(); root.position.set(TREE_X(i) - 0.05, 3.2, p[2]); world.add(root);
    const sw = new THREE.Group(); sw.position.set(0, 0, 0); root.add(sw);                   // pivot : la lanterne se balance
    const dy = 3.2 - p[1];
    add(new THREE.CylinderGeometry(0.012, 0.012, dy - 0.28, 4), M('#271925'), p[0] - root.position.x, -(dy - 0.28) / 2, 0, sw, NC);
    const body = new THREE.Group(); body.position.set(p[0] - root.position.x, -dy + 0.28, 0); sw.add(body);
    add(new THREE.CylinderGeometry(0.1, 0.2, 0.06, 10), M('#3a2a22'), 0, 0.28, 0, body, NC);
    const col = BASIC(COLS[i]); const paper = add(new THREE.CylinderGeometry(0.2, 0.2, 0.46, 12), col, 0, 0, 0, body, NC);
    const glow = add(new THREE.CylinderGeometry(0.2, 0.2, 0.46, 12), BASIC('#ffd070'), 0, 0, 0, body, NC); glow.visible = false;
    add(new THREE.CylinderGeometry(0.21, 0.13, 0.05, 12), M('#3a2a22'), 0, -0.25, 0, body, NC);
    const halo = add(new THREE.CircleGeometry(0.85, 18), new THREE.MeshBasicMaterial({ color: '#ffc060', transparent: true, opacity: 0, fog: false, depthWrite: false }), 0, 0, 0.05, body, NC); halo.userData.billboard = true;
    const rib = add(box(0.1, 0.5, 0.03), M('#e8203a'), 0.0, -0.58, 0.22, body, NC); rib.visible = false; const rib2 = add(box(0.1, 0.34, 0.03), M('#e8203a'), 0.1, -0.5, 0.2, body, NC); rib2.rotation.z = 0.35; rib2.visible = false;
    const ring = add(box(0.46, 0.08, 0.46), M('#e8203a'), 0, -0.2, 0, body, NC); ring.visible = false;
    const stone = add(new THREE.DodecahedronGeometry(0.17, 0), M('#fbfaf4'), TREE_X(i) + 0.55, 0.1, -2.6 + 0.2, world, NC); stone.scale.set(1.3, 0.8, 1); stone.visible = false;
    lan.push({ root, sw, body, paper, glow, halo, rib, rib2, ring, stone });
  }
  const ball = add(new THREE.SphereGeometry(0.16, 12, 8), M('#f6f4ee'), 0, 0.16, 0, world); for (let k = 0; k < 5; k++) { const a = k * 1.256; add(new THREE.CircleGeometry(0.06, 5), M('#271925'), Math.cos(a) * 0.14, Math.sin(a * 1.3) * 0.1, Math.sin(a) * 0.14 + 0.05, ball, NC); }
  const state = (S, f) => {
    ball.visible = !!S.ball; if (S.ball) ball.position.set(...S.ball);
    const hung = S.hung ?? 7, ribbons = S.ribbons ?? 0, stones = S.stones ?? 0, lit = S.lit ?? [], sway = S.sway ?? 0.05;
    lan.forEach((L, i) => {
      const h = Array.isArray(hung) ? clamp(hung[i]) : clamp(hung - i); L.root.visible = h > 0.001; L.body.scale.setScalar(h < 1 ? 0.2 + 0.8 * Math.sin(h * Math.PI / 2) * (1 + 0.1 * Math.sin(h * Math.PI)) : 1);
      L.sw.rotation.z = Math.sin(f * 0.11 + i * 1.7) * sway + (S.big && i === (S.bigI ?? 3) ? Math.sin(f * 0.16) * 0.1 : 0); L.sw.rotation.x = Math.cos(f * 0.09 + i) * sway * 0.4;
      const on = clamp(lit[i] ?? 0), rb = ribbons > i + 0.5 ? 1 : 0;
      L.glow.visible = on > 0.02; L.paper.visible = on < 0.98; L.halo.material.opacity = 0.34 * on * (0.9 + 0.1 * Math.sin(f * 0.7 + i)); L.halo.scale.setScalar(0.6 + 0.5 * on);
      L.rib.visible = L.rib2.visible = L.ring.visible = rb > 0; L.stone.visible = stones > i + 0.5;
    });
    const w = S.win ?? 1; wins.forEach((m) => { m.material.color.set(w > 0.5 ? '#ffcf6a' : '#2a2f4a'); });
  };
  return { DECK: 0, clouds: [], state, onLight: () => {} };
}
