// Monde de « Le fort de Mina » (Vie quotidienne, fiction) : un quartier sous la neige, plein hiver.
// Cour : fort de Mina en MF [-3, 0, 0], château de Basile en BC [4.4, 0, -1.2], maison de Mina derrière (porte en HOUSE), cercle de maisons autour.
// Plant : le thermomètre (THERMO). Gros plan de la neige (grains, eau, glace) à x = 3000.
// Animé par S : can = [x, y, z, tilt, pour 0..1], thermo 0..1 (hauteur de la colonne), ice 0..1 (le mur de Mina durcit), crash 0..1 (le château s'écroule),
//   sign 0..1 (la pancarte), balls = [[x, y, z], ...], macro = { water, freeze }, cookie (bool), bucket (le seau de Basile).
import { loadModels } from '../models.js';
import { propKit } from '../library/props.js';
export const MF = [-3, 0, 0], BC = [4.4, 0, -1.2], THERMO = [-4.6, 0, 2.3], SIGN = [2.2, 0, 1.0], HOUSE = [-8.2, 0, -5.2], MAC = [3000, 0, 0];
export const NBALL = 26;
export async function buildWorld(ctx) {
  const { THREE, P, world, add, box, toon } = ctx;
  const NC = { cast: false };
  const MK = await loadModels(ctx);
  const K = propKit(ctx, { seed: 1208 });
  const r = P.rng(1208);
  const M = (c) => toon({ color: c });
  const BASIC = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, fog: false, ...o });
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const grp = (x, y, z, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const cyl = (rt, rb, h, mat, x, y, z, parent, seg = 12, o = {}) => add(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z, parent, o);
  const ball = (rad, mat, x, y, z, parent, sx = 1, sy = 1, sz = 1) => { const m = add(new THREE.SphereGeometry(rad, 14, 10), mat, x, y, z, parent); m.scale.set(sx, sy, sz); return m; };

  // ================================================================= sol : neige bleutée, piste de pas, ombres
  const snowTex = cv(512, 512, (g, w, h) => { g.fillStyle = '#eef3fb'; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 520; k++) { g.fillStyle = `rgba(${170 + r() * 40 | 0},${190 + r() * 40 | 0},${225 + r() * 30 | 0},${0.22 + r() * 0.3})`; g.beginPath(); g.ellipse(r() * w, r() * h, 6 + r() * 26, 2 + r() * 7, r() * 3, 0, 6.283); g.fill(); }
    for (let k = 0; k < 160; k++) { g.fillStyle = 'rgba(255,255,255,0.8)'; g.fillRect(r() * w, r() * h, 3, 3); } });
  const ground = add(new THREE.PlaneGeometry(4000, 4000), toon({ map: P.tex(snowTex, 300, 300) }), 0, -0.03, 0, world, NC); ground.rotation.x = -Math.PI / 2; ground.userData.ndSkip = true;
  // la rue (terre gelée et neige tassée) derrière les clôtures, un sentier brun jusqu'à la porte de Mina
  const path = cv(512, 256, (g, w, h) => { g.fillStyle = '#c9b8a8'; g.fillRect(0, 0, w, h); for (let k = 0; k < 400; k++) { g.fillStyle = `rgba(${130 + r() * 60 | 0},${105 + r() * 40 | 0},${90 + r() * 30 | 0},0.4)`; g.fillRect(r() * w, r() * h, 10 + r() * 20, 3); } });
  { const m = add(new THREE.PlaneGeometry(60, 3.2), toon({ map: P.tex(path, 12, 1) }), 0, 0.02, -9.2, world, NC); m.rotation.x = -Math.PI / 2; m.userData.ndSkip = true;
    const m2 = add(new THREE.PlaneGeometry(1.8, 6.5), toon({ map: P.tex(path, 1, 3) }), HOUSE[0] + 0.3, 0.025, HOUSE[2] + 3.4, world, NC); m2.rotation.x = -Math.PI / 2; m2.userData.ndSkip = true; }

  // ================================================================= cercle de maisons, arbres, clôtures, lampadaires
  const WARM = ['#ffd0a0', '#ffb8a8', '#f4e4a0', '#b8d8f0', '#e8b0c8', '#c8e0b0'];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * 6.283 + 0.1, rr = 17 + (i % 3) * 3.2, x = 1 + Math.cos(a) * rr * 1.25, z = -1 + Math.sin(a) * rr;
    if (Math.abs(x - HOUSE[0]) < 5.5 && Math.abs(z - HOUSE[2]) < 5) continue;
    const yaw = (-a * 180 / Math.PI) + 90 + 180;
    MK.put('campagne/building_' + (i % 3 === 0 ? 'home_B_blue' : i % 3 === 1 ? 'home_A_blue' : 'tavern_blue'), x, 0, z, { s: 1.5, yaw, tint: WARM[i % WARM.length] });
  }
  MK.put('campagne/building_church_blue', 18, 0, -30, { s: 1.5, yaw: 200, tint: '#e8d8c8' });
  MK.put('campagne/building_windmill_blue', -26, 0, -28, { s: 1.5, yaw: 20, tint: '#e8c8a8' });
  for (const [x, z, n, s] of [[-24, -14, 'trees_A_large', 1.4], [26, -12, 'trees_B_large', 1.4], [-30, 8, 'trees_A_medium', 1.4], [32, 8, 'trees_B_medium', 1.3], [-14, 24, 'trees_B_large', 1.4], [12, 26, 'trees_A_large', 1.4], [-34, -30, 'hills_A_trees', 3.0], [30, -40, 'hills_B_trees', 3.2], [-4, -48, 'hills_C_trees', 3.4], [44, 22, 'hills_A_trees', 3.0], [-48, 20, 'hills_B_trees', 3.0], [0, 52, 'hills_C_trees', 3.4]])
    MK.put('campagne/' + n, x, 0, z, { s, yaw: x * 7, tint: '#dfe9f4' });
  for (const [x, z, n, s] of [[-12.5, -2.5, 'tree_single_A', 1.5], [11, -4, 'tree_single_B', 1.6], [-6.6, -9, 'tree_single_A', 1.4], [9.5, -8, 'tree_single_B', 1.5], [15, 5, 'tree_single_A', 1.5], [-14, 6, 'tree_single_B', 1.5]])
    MK.put('campagne/' + n, x, 0, z, { s, yaw: x * 11, tint: '#e4eef8' });
  // clôtures en bois autour de la cour (la caméra voit toujours une clôture derrière)
  for (let i = -5; i <= 5; i++) { MK.put('campagne/fence_wood_straight', i * 3.6 + 1, 0, -6.6, { s: 1.5, yaw: 0, tint: '#e8dccc' }); }
  for (let i = -3; i <= 3; i++) { MK.put('campagne/fence_wood_straight', -14.5, 0, i * 3.6 + 0.6, { s: 1.5, yaw: 90, tint: '#e8dccc' }); MK.put('campagne/fence_wood_straight', 16.5, 0, i * 3.6 + 0.6, { s: 1.5, yaw: 90, tint: '#e8dccc' }); }
  for (const [x, z] of [[-9.5, -6.0], [-1, -6.2], [8.5, -6.0], [14, 3], [-13, 4], [-6, 10.5], [6, 10.5]]) K.lamp(x, z, { h: 3.4 });
  for (const [x, z, n] of [[-6.2, -5.4, 'crate_A_big'], [-5.4, -5.3, 'barrel'], [-7.0, -5.2, 'sack'], [3.8, -5.6, 'wheelbarrow'], [5.2, -5.5, 'crate_B_small'], [11.5, -2.4, 'barrel'], [12.4, -2.0, 'crate_A_small'], [-11.4, 1.6, 'sack'], [-11.0, 2.8, 'crate_B_big'], [8.2, 8, 'barrel'], [-9, 8.4, 'crate_long_A']])
    MK.put('campagne/' + n, x, 0, z, { s: 1.1, yaw: x * 13, tint: '#f0e6dc' });
  K.bench(0.5, -5.6, 0, { color: '#3b6fb0' }); K.bench(10, 6, -0.6, { color: '#c8412c' });
  // traîneaux, bonhommes de neige, tas de neige (de la couleur et des formes dans le fond)
  const sled = (x, z, yaw, col) => { const g = grp(x, 0, z); g.rotation.y = yaw; add(box(1.5, 0.08, 0.5), M(col), 0, 0.24, 0, g); for (const dz of [-0.24, 0.24]) { add(box(1.7, 0.05, 0.05), M('#5a4a3a'), 0, 0.1, dz, g, NC); add(box(0.05, 0.16, 0.05), M('#5a4a3a'), -0.5, 0.17, dz, g, NC); add(box(0.05, 0.16, 0.05), M('#5a4a3a'), 0.5, 0.17, dz, g, NC); } return g; };
  sled(9.4, 3.4, 0.5, '#d8362c'); sled(-10.2, 5.2, -0.4, '#2a8ad8'); sled(13, -0.5, 1.2, '#f2c230');
  const snowman = (x, z, s, hat) => { const g = grp(x, 0, z), W = M('#f6f9ff'); g.scale.setScalar(s); ball(0.55, W, 0, 0.5, 0, g); ball(0.4, W, 0, 1.25, 0, g); ball(0.28, W, 0, 1.78, 0, g);
    const nose = cyl(0, 0.045, 0.28, M('#e8742a'), 0, 1.78, 0.3, g, 6, NC); nose.rotation.x = Math.PI / 2; for (const dx of [-0.1, 0.1]) ball(0.035, M('#271925'), dx, 1.86, 0.25, g, 1, 1, 1);
    cyl(0.2, 0.28, 0.12, M(hat), 0, 2.05, 0, g, 10, NC); cyl(0.16, 0.2, 0.26, M(hat), 0, 2.2, 0, g, 10, NC);
    add(box(0.9, 0.12, 0.3), M('#c8412c'), 0, 1.5, 0.02, g, NC); return g; };
  snowman(7.6, 5.6, 1.1, '#2b3a5a'); snowman(-12, -0.2, 0.9, '#8a3a2a'); snowman(1.6, 9, 1.0, '#3a3a46');
  for (const [x, z, s] of [[-7.6, 3.4, 1.0], [-5.6, -3.0, 0.8], [7.4, -4.4, 1.1], [9, 0.3, 0.8], [-0.2, 5.8, 0.6], [-8, -2.4, 0.9], [13, 8, 1.2], [-12.5, 11, 1.3]]) { const m = ball(1.0, M('#f2f6fc'), x, 0.2 * s, z, world, 1.5 * s, 0.38 * s, 1.1 * s); m.rotation.y = x; }
  for (const [x, z, c] of [[-4.6, 6.0, '#d8362c'], [-3.8, 6.4, '#2a62c8'], [0.6, 7.2, '#f2c230']]) { ball(0.22, M('#f6f9ff'), x, 0.2, z, world); } // boules de neige prêtes

  // ================================================================= le fort de Mina (U de neige, devient glace) et le château de Basile (écroulé par S.crash)
  const SNOWM = M('#f6f9ff'), ICEM = toon({ color: '#f6f9ff' });
  const fort = grp(MF[0], 0, MF[2]), icy = [];
  { const seg = (x, z, w, d, h, yaw = 0) => { const g = grp(x, 0, z, fort); g.rotation.y = yaw; const m = add(box(w, h, d), ICEM, 0, h / 2, 0, g); const top = ball(Math.max(w, d) * 0.5, ICEM, 0, h, 0, g, w / Math.max(w, d), 0.32, d / Math.max(w, d)); icy.push(m, top); return g; };
    seg(0, -0.9, 3.6, 0.6, 1.25); seg(-1.9, -0.2, 0.6, 1.5, 1.1); seg(1.9, -0.2, 0.6, 1.5, 1.1);
    for (let i = 0; i < 5; i++) { const b = ball(0.26, ICEM, -1.5 + i * 0.75, 1.42, -0.9, fort); icy.push(b); }
    // fenêtre-meurtrière et petite tour
    add(box(0.3, 0.45, 0.2), M('#8fa8c8'), 0.4, 0.8, -0.58, fort, NC); const t = cyl(0.42, 0.5, 1.9, ICEM, -1.9, 0.95, -0.9, fort, 14); icy.push(t); icy.push(cyl(0.0, 0.5, 0.6, M('#d8362c'), -1.9, 2.15, -0.9, fort, 12)); }
  const castle = grp(BC[0], 0, BC[2]), pieces = [];
  { const P_ = (m, hx, hy, hz, dx, dz, k) => { pieces.push({ m, hx, hy, hz, dx, dz, k, sy: m.scale.y }); return m; };
    const W = M('#f8faff'), W2 = M('#e6edf8');
    // 4 tours + murs + donjon + créneaux : grand, haut, imposant
    for (const [x, z, h, k] of [[-2.2, 0.6, 2.6, 0], [2.2, 0.6, 2.6, 1], [-2.2, -2.2, 3.0, 2], [2.2, -2.2, 3.0, 3]]) { const t = cyl(0.62, 0.72, h, W, x, h / 2, z, castle, 14); P_(t, x, h / 2, z, x * 0.7, z * 0.5 + 0.4, k);
      const cap = cyl(0.0, 0.8, 0.8, M(k % 2 ? '#2a62c8' : '#d8362c'), x, h + 0.4, z, castle, 12); P_(cap, x, h + 0.4, z, x * 1.2, z * 0.5 + 1, k + 1); }
    P_(add(box(4.0, 1.7, 0.7), W2, 0, 0.85, 0.6, castle), 0, 0.85, 0.6, 0.5, 1.2, 4);
    P_(add(box(4.0, 2.1, 0.7), W2, 0, 1.05, -2.2, castle), 0, 1.05, -2.2, -0.4, -1.2, 5);
    P_(add(box(0.7, 1.9, 2.8), W2, -2.2, 0.95, -0.8, castle), -2.2, 0.95, -0.8, -1.2, 0, 6);
    P_(add(box(0.7, 1.9, 2.8), W2, 2.2, 0.95, -0.8, castle), 2.2, 0.95, -0.8, 1.2, 0, 7);
    P_(add(box(1.7, 3.4, 1.7), W, 0, 1.7, -1.0, castle), 0, 1.7, -1.0, 0.2, -0.4, 8);
    P_(cyl(0, 1.2, 1.1, M('#f2c230'), 0, 3.95, -1.0, castle, 4), 0, 3.95, -1.0, 0, -1.2, 9);
    for (let i = 0; i < 7; i++) P_(add(box(0.4, 0.4, 0.4), W, -1.5 + i * 0.5, 1.9, 0.6, castle), -1.5 + i * 0.5, 1.9, 0.6, -1 + i * 0.4, 1.4, 10 + i % 3);
    for (const dx of [-0.5, 0.5]) add(box(0.5, 1.0, 0.1), M('#4a3a30'), dx * 0.9, 0.5, 0.97, castle, NC);   // la porte, qui reste
    for (let i = 0; i < 3; i++) P_(ball(0.5, W, -3.0 + i * 0.4, 0.5, 1.2 - i * 0.4, castle), -3.0 + i * 0.4, 0.5, 1.2 - i * 0.4, -0.5, 0.8, 11 + i); }
  // la pancarte de Basile : planche sur piquet, texte lisible
  const sign = grp(SIGN[0], 0, SIGN[2]);
  { cyl(0.05, 0.06, 1.5, M('#6a4a2a'), 0, 0.75, 0, sign, 6);
    const t = cv(768, 512, (c, w, h) => { c.fillStyle = '#f6efe0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#7a4a2a'; c.lineWidth = 22; c.strokeRect(11, 11, w - 22, h - 22);
      c.fillStyle = '#271925'; c.textAlign = 'center'; c.font = '900 92px Montserrat, Impact, sans-serif'; c.fillText('ICI, LA NEIGE', w / 2, 170); c.fillText('RESTE BIEN', w / 2, 290); c.fillStyle = '#c8312c'; c.fillText('SÈCHE !', w / 2, 410); });
    add(new THREE.PlaneGeometry(1.5, 1.0), new THREE.MeshBasicMaterial({ map: P.tex(t), side: THREE.DoubleSide, fog: false }), 0, 1.65, 0.05, sign, NC); add(box(1.56, 1.06, 0.06), M('#7a4a2a'), 0, 1.65, 0, sign, NC); sign.visible = false; }

  // ================================================================= le thermomètre (le plant) : planche, tube, colonne rouge, repère du zéro
  const thermo = grp(THERMO[0], 0, THERMO[2]); let col;
  { const t = cv(256, 1024, (c, w, h) => { c.fillStyle = '#f6efe0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#7a4a2a'; c.lineWidth = 14; c.strokeRect(7, 7, w - 14, h - 14);
      c.fillStyle = '#271925'; c.font = '900 52px Montserrat, sans-serif'; c.textAlign = 'left';
      for (let k = 0; k <= 10; k++) { const y = 880 - k * 74, big = k % 5 === 0; c.fillRect(150, y, big ? 70 : 40, 8); if (big) c.fillText(String((k - 5) * 5 > 0 ? '+' + (k - 5) * 5 : (k - 5) * 5), 18, y + 18); }
      c.fillStyle = '#2a62c8'; c.fillRect(120, 880 - 5 * 74 - 3, 120, 12); });
    const bw = 0.34, bh = 1.3; add(new THREE.PlaneGeometry(bw, bh), new THREE.MeshBasicMaterial({ map: P.tex(t), fog: false }), 0, 0.95, 0.045, thermo, NC); add(box(bw + 0.04, bh + 0.04, 0.06), M('#7a4a2a'), 0, 0.95, 0, thermo, NC);
    cyl(0.05, 0.05, bh * 0.82, M('#cfe6f2'), 0.05, 0.95, 0.08, thermo, 8, NC); ball(0.1, M('#d8362c'), 0.05, 0.38, 0.09, thermo, 1, 1, 0.8);
    col = add(box(0.05, 1, 0.05), M('#d8362c'), 0.05, 0.38, 0.1, thermo, NC);   // hauteur réglée dans state()
    cyl(0.05, 0.0, 0.6, M('#7a4a2a'), 0, -0.1, 0, thermo, 6, NC); }

  // ================================================================= l'arrosoir (3D) + le filet d'eau
  const can = grp(0, 0, 0), drops = [];
  { const B = M('#4f9bd8'), D = M('#2a6aa8');
    cyl(0.2, 0.22, 0.34, B, 0, 0, 0, can, 16); cyl(0.205, 0.205, 0.05, D, 0, 0.17, 0, can, 16, NC); cyl(0.225, 0.225, 0.05, D, 0, -0.17, 0, can, 16, NC);
    const sp = cyl(0.025, 0.045, 0.5, B, -0.38, 0.1, 0, can, 8, NC); sp.rotation.z = 0.95;
    const rose = cyl(0.1, 0.045, 0.1, D, -0.62, 0.34, 0, can, 12, NC); rose.rotation.z = 0.95;
    const hd = add(new THREE.TorusGeometry(0.2, 0.025, 6, 16, Math.PI * 1.1), D, 0.2, 0.1, 0, can, NC); hd.rotation.z = -0.5;
    can.visible = false;
    const wm = BASIC('#9fd8f6', { transparent: true, opacity: 0.85 }); for (let i = 0; i < 16; i++) { const d = add(new THREE.SphereGeometry(0.03, 6, 5), wm, 0, 0, 0, world, NC); d.visible = false; d.userData.ndSkip = true; drops.push(d); } }
  // la maison de Mina : murs, toit, porte, fenêtre allumée, cheminée (derrière la cour, x = HOUSE)
  const house = grp(HOUSE[0], 0, HOUSE[2]);
  { add(box(5.4, 3.0, 3.6), M('#e8b878'), 0, 1.5, 0, house); add(box(5.7, 0.2, 0.3), M('#c8412c'), 0, 3.0, 1.9, house, NC);
    const roof = add(new THREE.CylinderGeometry(0, 3.7, 1.9, 4), M('#b8c8dc'), 0, 3.95, 0, house); roof.rotation.y = Math.PI / 4; roof.scale.set(1.0, 1, 0.78);
    add(box(0.6, 1.2, 0.6), M('#9a5a3a'), 1.6, 4.3, -0.4, house); add(box(0.7, 0.18, 0.7), M('#f6f9ff'), 1.6, 4.95, -0.4, house, NC);
    add(box(1.1, 2.0, 0.12), M('#2a62c8'), 0.4, 1.0, 1.86, house, NC); ball(0.07, BASIC('#f2c230'), 0.8, 1.0, 1.95, house); add(box(1.5, 0.12, 0.7), M('#f6f9ff'), 0.4, 2.15, 2.1, house, NC);
    add(box(1.0, 1.0, 0.1), BASIC('#ffd890'), -1.7, 1.7, 1.86, house, NC); add(box(1.2, 0.1, 0.2), M('#f6f9ff'), -1.7, 1.12, 1.92, house, NC);
    add(box(0.12, 1.0, 0.12), M('#7a4a2a'), -1.7, 1.7, 1.9, house, NC); add(box(1.0, 0.12, 0.12), M('#7a4a2a'), -1.7, 1.7, 1.9, house, NC);
    cyl(0.5, 0.5, 0.06, M('#f6efe0'), 1.2, 0.04, 2.7, house, 16, NC);   // paillasson
  }

  // ================================================================= boules de neige en vol
  const balls = []; { const bm = M('#ffffff'); for (let i = 0; i < NBALL; i++) { const b = ball(0.16, bm, 0, 0, 0, world); b.visible = false; balls.push(b); } }

  // ================================================================= gros plan de la neige (x = 3000) : grains, eau, glace, biscuit
  const mac = grp(MAC[0], 0, MAC[2]), GR = [], WT = [], BR = [];
  { const bg = cv(256, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#7fa8e0'); gr.addColorStop(1, '#2a3f78'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let k = 0; k < 60; k++) { g.fillStyle = 'rgba(255,255,255,0.25)'; g.beginPath(); g.arc(r() * w, r() * h, 2 + r() * 5, 0, 6.283); g.fill(); } });
    const back = add(new THREE.PlaneGeometry(40, 24), new THREE.MeshBasicMaterial({ map: P.tex(bg), fog: false }), 0, 4, -6, mac, NC); back.userData.ndSkip = true;
    const fl = add(box(14, 0.3, 8), M('#e8f0fa'), 0, -0.15, 0, mac);
    const gm = [M('#f8fbff'), M('#e4eefc'), M('#d4e4f8')];
    const rr = P.rng(77), pts = [];
    for (let i = 0; i < 90 && pts.length < 70; i++) { const x = (rr() - 0.5) * 2.4, y = 0.15 + rr() * 1.2, z = (rr() - 0.5) * 0.9; if (pts.every((q) => Math.hypot(q[0] - x, q[1] - y, q[2] - z) > 0.27)) pts.push([x, y, z]); }
    pts.forEach(([x, y, z], i) => { const m = ball(0.17 + (i % 3) * 0.02, gm[i % 3], x, y, z, mac, 1, 0.9, 1); m.userData.base = gm[i % 3].color.clone(); m.material = gm[i % 3].clone(); m.material.emissive = new THREE.Color('#5a6a98'); m.rotation.set(i, i * 2, 0); GR.push(m); });
    pts.forEach(([x, y, z], i) => { for (let j = i + 1; j < pts.length; j++) { const q = pts[j], d = Math.hypot(q[0] - x, q[1] - y, q[2] - z); if (d < 0.42 && BR.length < 90) { const b = cyl(0.05, 0.05, d, BASIC('#bfe8ff'), (x + q[0]) / 2, (y + q[1]) / 2, (z + q[2]) / 2, mac, 6, NC); b.lookAt(new THREE.Vector3(MAC[0] + q[0], q[1], MAC[2] + q[2])); b.rotateX(Math.PI / 2); b.visible = false; BR.push(b); } } });
    const wmat = new THREE.MeshBasicMaterial({ color: '#4fb0f0', transparent: true, opacity: 0.55, fog: false });
    for (let i = 0; i < 60; i++) { const x = (rr() - 0.5) * 2.4, y = 0.1 + rr() * 1.2, z = (rr() - 0.5) * 0.9; const w = add(new THREE.SphereGeometry(0.16, 8, 6), wmat, x, y, z, mac, NC); w.userData.ndSkip = true; w.scale.setScalar(0.001); w.userData.k = rr(); WT.push(w); }
    // le biscuit sec, à droite des grains : disque doré, trous et miettes
    const cookie = grp(2.8, 0.35, 0.3, mac); const bm2 = M('#d8a860'), bd = M('#8a5a2a');
    cyl(0.62, 0.62, 0.16, bm2, 0, 0, 0, cookie, 22); cyl(0.5, 0.5, 0.18, M('#e8bc70'), 0, 0.01, 0, cookie, 18, NC);
    for (let i = 0; i < 14; i++) { const a = i * 2.4, rad = 0.12 + (i % 4) * 0.12; ball(0.045 + (i % 3) * 0.015, bd, Math.cos(a) * rad, 0.09, Math.sin(a) * rad, cookie, 1, 0.5, 1); }
    for (let i = 0; i < 9; i++) ball(0.03, bm2, 0.7 + (i % 3) * 0.12, 0.05, -0.3 + (i % 5) * 0.18, cookie, 1, 0.7, 1);
    cookie.userData.isCookie = true; mac.userData.cookie = cookie; cookie.visible = false; mac.userData.GR = GR; }

  // ================================================================= état animé
  const stateAll = (S = {}, f = 0) => {
    const ice = S.ice || 0; for (const m of icy) m.material.color.set('#f6f9ff').lerp(new THREE.Color('#9fd0f0'), ice * 0.85);
    // le fort de Mina : la glace brille un peu
    // le château : chaque pièce chute à son tour (écrasement, glissade, poussière)
    const cr = S.crash || 0;
    for (const p of pieces) { const e = Math.min(1, Math.max(0, (cr * 1.5 - p.k * 0.05) / 0.5)), ee = e * e * (3 - 2 * e); p.m.position.set(p.hx + p.dx * ee * 0.7, p.hy * (1 - 0.8 * ee) - (ee > 0 ? 0 : 0), p.hz + p.dz * ee * 0.7); p.m.scale.y = p.sy * (1 - 0.7 * ee); p.m.rotation.z = (p.k % 2 ? 1 : -1) * 0.7 * ee * (1 - ee * 0.3); p.m.rotation.x = ((p.k * 3) % 3 - 1) * 0.5 * ee; }
    sign.visible = (S.sign || 0) > 0; sign.scale.setScalar(Math.min(1, Math.max(0.01, (S.sign || 0))));
    const th = S.thermo ?? 0.62; col.scale.y = Math.max(0.05, th * 0.82); col.position.y = 0.38 + col.scale.y / 2;
    const C = S.can; can.visible = !!C;
    if (C) { can.position.set(C[0], C[1], C[2]); can.rotation.set(0, C[4] || 0, C[3]);
      const pour = C[5] ?? 0;   // 0..1 : l'eau coule de la pomme
      const tip = new THREE.Vector3(-0.62, 0.34, 0).applyEuler(new THREE.Euler(0, C[4] || 0, C[3])).add(can.position);
      drops.forEach((d, i) => { if (pour <= 0) { d.visible = false; return; } const t = ((f * 0.075 + i / drops.length) % 1), spr = ((i * 7) % 5 - 2) * 0.05; d.visible = true;
        d.position.set(tip.x - Math.cos(C[4] || 0) * t * 0.25 + spr, tip.y - t * t * Math.max(0.1, tip.y - 0.5), tip.z + Math.sin(C[4] || 0) * t * 0.25 + spr * 0.6); d.scale.set(1, 1.6 - t * 0.6, 1); }); }
    else drops.forEach((d) => { d.visible = false; });
    const B = S.balls || []; balls.forEach((b, i) => { const q = B[i]; b.visible = !!q; if (q) b.position.set(q[0], q[1], q[2]); });
    const mc = S.macro; mac.visible = true;
    const wa = mc ? mc.water : 0, fr = mc ? mc.freeze : 0;
    GR.forEach((g, i) => { g.material = g.material; });
    WT.forEach((w, i) => { const k = Math.min(1, Math.max(0, (wa * 1.4 - w.userData.k * 0.4) / 0.6)); w.scale.setScalar(Math.max(0.001, k * 1.3) * (fr > 0 ? 1 - 0.0 * fr : 1)); w.material.opacity = 0.55; });
    BR.forEach((b) => { b.visible = fr > 0.05; b.scale.set(fr, 1, fr); });
    mac.userData.cookie.visible = !!S.cookie;
    // la glace : les grains virent au bleu clair quand ça gèle
    for (const g of GR) g.material.color.copy(g.userData.base).lerp(new THREE.Color('#9fd8ff'), fr * 0.9);
  };
  // les grains partagent 3 matériaux : on les sépare pour pouvoir les teinter
  GR.forEach((g) => { g.material = g.material.clone(); });
  return { DECK: 0, clouds: [], state: stateAll, onLight: () => {} };
}
