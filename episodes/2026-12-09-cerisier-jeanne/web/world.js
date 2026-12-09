// Monde de « Jeanne et les disques dans le cerisier » (Vie quotidienne, été) : deux jardins séparés par une clôture blanche (x = 3,2).
// Jardin de Jeanne à gauche : cerisier T1 en (-2.6, 0, -1.6), chaises, table, paniers. Verger de Raymond à droite : cerisier T2 en (9, 0, -2), épouvantail géant en (9, 0, 2.6).
// Animé par S : cds (nombre de disques), shine 0..1, spin (rad), line (bool), chair, sign, speaker, ladder, scare 0..1, rch (0..1 cerises restantes chez Raymond),
//   birds = [{ p:[x,y,z], yaw, flap, on }], baskets (bool), flash 0..1 (éclats), sway.
import { loadModels } from '../models.js';
import { propKit } from '../library/props.js';
export const DECK = 0;
export const T1 = [-2.6, 0, -1.6], T2 = [9, 0, -2], FENCE_X = 3.2, SCARE = [9, 0, 2.6];
export const NCD = 26;
export async function buildWorld(ctx) {
  const { THREE, P, world, add, box, toon } = ctx;
  const NC = { cast: false };
  const MK = await loadModels(ctx);
  const K = propKit(ctx, { seed: 1209 });
  const r = P.rng(1209);
  const M = (c) => toon({ color: c });
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const grp = (x, y, z, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const cyl = (rt, rb, h, mat, x, y, z, parent, seg = 10, o = {}) => add(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z, parent, o);
  const ball = (rad, mat, x, y, z, parent, sx = 1, sy = 1, sz = 1, o = {}) => { const m = add(new THREE.SphereGeometry(rad, 10, 8), mat, x, y, z, parent, o); m.scale.set(sx, sy, sz); return m; };

  // ================================================================= sol : paille dorée, chemin de terre, pas de vert dominant
  const ground = cv(512, 512, (g, w, h) => { g.fillStyle = '#d6b868'; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 520; k++) { g.fillStyle = `rgba(${170 + r() * 60 | 0},${130 + r() * 60 | 0},${60 + r() * 40 | 0},${0.25 + r() * 0.35})`; g.beginPath(); g.ellipse(r() * w, r() * h, 5 + r() * 26, 2 + r() * 7, r() * 3, 0, 6.283); g.fill(); }
    for (let k = 0; k < 70; k++) { g.fillStyle = 'rgba(120,160,70,0.4)'; g.beginPath(); g.ellipse(r() * w, r() * h, 4 + r() * 10, 2 + r() * 4, r() * 3, 0, 6.283); g.fill(); } });
  const gp = add(new THREE.PlaneGeometry(240, 240), toon({ map: P.tex(ground, 30, 30) }), 0, 0, -20, world, NC); gp.rotation.x = -Math.PI / 2; gp.userData.ndSkip = true;
  const dirt = cv(256, 256, (g, w, h) => { g.fillStyle = '#b8864e'; g.fillRect(0, 0, w, h); for (let k = 0; k < 200; k++) { g.fillStyle = `rgba(${120 + r() * 60 | 0},${80 + r() * 40 | 0},${40 + r() * 30 | 0},0.4)`; g.fillRect(r() * w, r() * h, 3 + r() * 12, 2 + r() * 5); } });
  const path = add(new THREE.PlaneGeometry(2.6, 40), toon({ map: P.tex(dirt, 1, 8) }), FENCE_X, 0.01, 10, world, NC); path.rotation.x = -Math.PI / 2; path.userData.ndSkip = true;

  // ================================================================= cerisiers : tronc, branches, feuillage chaud, cerises rouges
  const BARK = M('#6b4a38'), LEAFM = ['#9ab84a', '#b0c458', '#86aa40', '#a4be52'].map(M), CH = M('#e0203a'), CH2 = M('#b8122c');
  const cherryTree = (c, n, seed) => {
    const g = grp(c[0], 0, c[2]), rr = P.rng(seed), cherries = [], blobs = [];
    cyl(0.26, 0.42, 3.0, BARK, 0, 1.5, 0, g, 9);
    for (let i = 0; i < 5; i++) { const a = i * 1.26 + 0.4; const b = cyl(0.07, 0.15, 1.7, BARK, Math.cos(a) * 0.6, 3.2, Math.sin(a) * 0.6, g, 6); b.rotation.set(Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7); }
    for (let i = 0; i < 16; i++) { const a = i * 0.8 + seed, rad = i < 2 ? 0.3 : 0.9 + (i % 4) * 0.45, R = 0.85 + (i % 3) * 0.12, y = 4.3 + (i % 5) * 0.34 - rad * 0.12;
      const m = ball(R, LEAFM[i % 4], Math.cos(a) * rad, y, Math.sin(a) * rad, g, 1, 0.85, 1); m.rotation.set(i, i * 2, 0); blobs.push({ x: Math.cos(a) * rad, y, z: Math.sin(a) * rad, R }); }
    for (let i = 0; i < n; i++) { const b = blobs[Math.floor(rr() * blobs.length)], th = rr() * 6.283, ph = 0.35 + rr() * 1.25, R = b.R * 1.02;
      const m = ball(0.14, i % 3 ? CH : CH2, b.x + R * Math.sin(ph) * Math.cos(th), b.y - R * 0.85 * Math.cos(ph) + 0.1, b.z + R * Math.sin(ph) * Math.sin(th), g, 1, 1, 1, NC); cherries.push(m); }
    return { g, cherries };
  };
  const t1 = cherryTree(T1, 230, 3), t2 = cherryTree(T2, 200, 5);

  // ================================================================= disques : anneaux brillants à l'arc-en-ciel, pendus à des ficelles ; éclats (sprites)
  const discTex = new THREE.CanvasTexture(cv(128, 128, (g, w, h) => { const gr = g.createRadialGradient(64, 64, 8, 64, 64, 62); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.35, '#dfe8f4'); gr.addColorStop(0.7, '#b8c8e0'); gr.addColorStop(1, '#f0f4fa'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 6; k++) { const a = k * 1.05; g.fillStyle = ['rgba(255,120,200,0.45)', 'rgba(120,200,255,0.45)', 'rgba(255,240,120,0.4)'][k % 3]; g.beginPath(); g.moveTo(64, 64); g.arc(64, 64, 62, a, a + 0.5); g.fill(); } }));
  discTex.colorSpace = THREE.SRGBColorSpace;
  const discMat = new THREE.MeshBasicMaterial({ map: discTex, side: THREE.DoubleSide, fog: false });
  const discBack = new THREE.MeshBasicMaterial({ color: '#8fa0c0', side: THREE.DoubleSide, fog: false });
  const starTex = new THREE.CanvasTexture(cv(128, 128, (g, w, h) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.18, 'rgba(255,250,210,0.9)'); gr.addColorStop(1, 'rgba(255,240,180,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,0.95)'; g.beginPath(); g.moveTo(64, 2); g.lineTo(70, 58); g.lineTo(126, 64); g.lineTo(70, 70); g.lineTo(64, 126); g.lineTo(58, 70); g.lineTo(2, 64); g.lineTo(58, 58); g.fill(); }));
  const discs = [];
  const dr = P.rng(77);
  for (let i = 0; i < NCD; i++) {
    const x = T1[0] + (((i * 0.618) % 1) - 0.5) * 4.2, y = 3.1 + (i % 4) * 0.38 + dr() * 0.25, z = T1[2] + 1.5 + ((i * 0.37) % 1) * 1.0 - Math.abs(x - T1[0]) * 0.12;   // devant l'arbre, côté caméra
    const pivot = grp(x, y, z);
    const s = 0.9 + dr() * 0.3;
    const string = cyl(0.008, 0.008, 0.5, M('#f4f0e8'), 0, 0.25, 0, pivot, 4, NC);
    const body = grp(0, 0, 0, pivot);
    const ring = add(new THREE.RingGeometry(0.045 * s, 0.22 * s, 28), discMat, 0, -0.22, 0, body, NC); ring.userData.ndSkip = false;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: starTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    sp.position.set(0, -0.22, 0.12); sp.userData.ndSkip = true; pivot.add(sp);
    discs.push({ pivot, body, sp, ph: dr() * 6.283, x, y, z, s });
  }
  // la ficelle (fil de pêche) : un cylindre fin entre le poignet de Jeanne et les branches
  const line = add(new THREE.CylinderGeometry(0.006, 0.006, 1, 4), new THREE.MeshBasicMaterial({ color: '#f4f8ff', fog: false }), 0, 0, 0, world, NC);
  line.visible = false;

  // ================================================================= décor du jardin de Jeanne
  const fenceG = K.fence(FENCE_X, -9, FENCE_X, 0.8, { color: '#f2ead6' }); K.fence(FENCE_X, 2.8, FENCE_X, 9, { color: '#f2ead6' });
  MK.put('campagne/building_home_A_blue', -9.5, 0, -8, { s: 1.9, yaw: 25, tint: '#f0c890' });
  MK.put('campagne/building_home_B_blue', -16, 0, -4, { s: 1.7, yaw: 70, tint: '#e8a878' });
  MK.put('campagne/building_windmill_blue', 6, 0, -34, { s: 2.4, yaw: 0, tint: '#e8c8a0' });
  MK.put('campagne/building_church_blue', -26, 0, -30, { s: 2.2, yaw: 20, tint: '#e8d0b0' });
  for (const [x, z, n, s] of [[-14, 8, 'tree_single_A', 1.7], [-18, 0, 'trees_A_large', 1.6], [22, -10, 'trees_B_large', 1.6], [18, 8, 'tree_single_B', 1.7], [-22, -14, 'trees_B_medium', 1.5], [28, 4, 'trees_A_large', 1.6]])
    MK.put('campagne/' + n, x, 0, z, { s, yaw: x * 7, tint: '#c8a850' });
  for (const [x, z, n, s] of [[-40, -44, 'hills_A_trees', 3.4], [30, -50, 'hills_B_trees', 3.6], [-8, -62, 'hills_C_trees', 3.8], [60, -30, 'hills_A_trees', 3.4], [-62, -20, 'hills_B_trees', 3.4], [0, -80, 'hills_A_trees', 4.2]])
    MK.put('campagne/' + n, x, 0, z, { s, yaw: x * 5, tint: '#d8b868' });
  // grand-mère : table, chaises (quarante voisins), paniers
  const chairs = [];
  for (let row = 0; row < 3; row++) for (let i = 0; i < 6; i++) { const x = -7.6 + i * 1.15, z = 1.8 + row * 1.5; chairs.push(MK.put('meubles/chair_A_wood', x, 0, z, { s: 1.15, yaw: 180 + (i - 2.5) * 4, tint: ['#e8a838', '#c8442a', '#3a8fb0'][(i + row) % 3] })); }
  for (const x of [-6.8, -4.2]) MK.put('meubles/table_medium_long', x, 0, -3.6, { s: 1.3, yaw: 0, tint: '#f4ead0' });
  const mkBasket = (x, z, o = {}) => { const g = grp(x, 0, z); const bm = M('#b8843c');
    add(new THREE.CylinderGeometry(0.34, 0.26, 0.3, 12, 1, true), Object.assign(bm.clone(), { side: THREE.DoubleSide }), 0, 0.2, 0, g, NC); add(new THREE.CylinderGeometry(0.26, 0.26, 0.04, 12), bm, 0, 0.06, 0, g, NC);
    for (let i = 0; i < 7; i++) ball(0.09, i % 2 ? CH : CH2, (i % 3 - 1) * 0.14, 0.34 + (i > 4 ? 0.1 : 0), ((i / 3) | 0) % 2 * 0.15 - 0.07, g, 1, 1, 1, NC);
    const h = add(new THREE.TorusGeometry(0.3, 0.025, 6, 14, Math.PI), bm, 0, 0.32, 0, g, NC); return g; };
  const baskets = [[-0.2, 2.4], [0.5, 2.9], [-5.8, -2.4], [-4.6, -2.6], [-7.0, -2.8], [-3.6, 3.5]].map(([x, z]) => mkBasket(x, z));
  // quelques objets du jardin : tonneau d'eau, seau, brouette, sacs, pots, buissons
  MK.put('campagne/wheelbarrow', -5.0, 0, 6.2, { s: 1.3, yaw: 20, tint: '#c8a070' });
  MK.put('campagne/bucket_water', -1.2, 0, -4.2, { s: 1.3 }); MK.put('campagne/barrel', -9.4, 0, -1.6, { s: 1.2, tint: '#d8a060' }); MK.put('campagne/sack', -9, 0, 3, { s: 1.3, tint: '#e8d8b8' });
  K.pot(-1.0, -3.0); K.pot(-8.6, -4.6); K.pot(0.6, -3.6);
  for (const [x, z] of [[-10, -3], [-0.8, -6], [-12, 4], [1.8, -4.6]]) K.bush(x, z, { s: 1.0, flowers: true, flowerCol: ['#ff6fa1', '#ffd23f', '#ffffff'][Math.abs(x) % 3 | 0] });
  const ladder = MK.put('campagne/ladder', -1.0, 0, -0.4, { s: 1.5, yaw: 12, tint: '#c8984c' });
  const chairF = grp(-0.6, 0, 1.9);   // la chaise pliante de Raymond, devant l'arbre
  { const fc = M('#2f7ab8'), fm = M('#6a6a70'); add(box(0.55, 0.05, 0.5), fc, 0, 0.5, 0, chairF); add(box(0.55, 0.5, 0.05), fc, 0, 0.8, -0.24, chairF);
    for (const sx of [-0.25, 0.25]) { const l = add(box(0.04, 0.55, 0.04), fm, sx, 0.25, 0.12, chairF); l.rotation.x = 0.25; const l2 = add(box(0.04, 0.55, 0.04), fm, sx, 0.25, -0.12, chairF); l2.rotation.x = -0.25; } chairF.scale.setScalar(1.3); chairF.rotation.y = -0.2; }
  const signG = K.sign(0.7, 2.4, 'SÉANCE 15H', -0.3, { bg: '#ffe9a8' });
  const bowl = grp(-0.1, 0, 2.2);

  // ================================================================= côté Raymond : étal de cerises, haut-parleur, épouvantail géant
  K.stall(6.8, 0.2, -0.3, { awning: ['#2fa05a', '#f8f4e8'], fruits: ['#d8203a', '#d8203a', '#e84a2e'] });
  K.crate(5.4, -0.2, { s: 0.7, fruit: '#d8203a' }); K.crate(5.8, 3.4, { s: 0.7, fruit: '#d8203a' }); K.crate(7.8, 2.2, { s: 0.6, fruit: '#e84a2e' });
  MK.put('campagne/sack', 11.5, 0, 0.5, { s: 1.3, tint: '#e8d8b8' }); MK.put('campagne/wheelbarrow', 12, 0, 4, { s: 1.3, yaw: -50, tint: '#c8a070' });
  MK.put('campagne/building_barracks_blue', 15, 0, -9, { s: 1.4, yaw: -20, tint: '#e0b080' });
  K.bush(5.2, -4.5, { s: 1.0, flowers: false }); K.bush(13.5, -4, { s: 1.0, flowers: true });
  const speaker = grp(FENCE_X, 1.05, -0.5);
  { const sb = M('#2a2630'), sc = M('#d8d4cc'); add(box(0.55, 0.8, 0.5), sb, 0, 0, 0, speaker); cyl(0.2, 0.2, 0.06, sc, 0, 0.12, 0.27, speaker, 14, NC).rotation.x = Math.PI / 2; cyl(0.1, 0.1, 0.06, sc, 0, -0.22, 0.27, speaker, 12, NC).rotation.x = Math.PI / 2; speaker.scale.setScalar(1.4); speaker.rotation.y = -0.5; }
  const scare = grp(SCARE[0], 0, SCARE[2]);
  { const wd = M('#7a5638'), straw = M('#e8c860'), shirt = M('#c8362a'), shirt2 = M('#f4eadc'), sack = M('#dcc08a');
    cyl(0.12, 0.16, 5.2, wd, 0, 2.6, 0, scare, 8); const cb = cyl(0.1, 0.1, 4.0, wd, 0, 4.0, 0, scare, 8); cb.rotation.z = Math.PI / 2;
    add(box(1.6, 1.7, 0.7), shirt, 0, 3.6, 0, scare); for (let i = 0; i < 4; i++) add(box(1.62, 0.2, 0.72), shirt2, 0, 3.05 + i * 0.4, 0, scare, NC);
    ball(0.75, sack, 0, 5.0, 0, scare, 1, 1.05, 0.95); ball(0.1, M('#2a1a18'), -0.25, 5.1, 0.7, scare, 1, 1, 0.5, NC); ball(0.1, M('#2a1a18'), 0.25, 5.1, 0.7, scare, 1, 1, 0.5, NC);
    const mo = add(box(0.5, 0.07, 0.05), M('#2a1a18'), 0, 4.8, 0.72, scare, NC);
    const hat = add(new THREE.CylinderGeometry(1.3, 1.3, 0.08, 16), M('#a8743a'), 0, 5.65, 0, scare); add(new THREE.CylinderGeometry(0.62, 0.7, 0.55, 14), M('#a8743a'), 0, 5.95, 0, scare);
    for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) { const tuft = cyl(0.03, 0.06, 0.7, straw, sx * (1.95 + i * 0.05), 4.0 + (i - 1.5) * 0.12, 0, scare, 5, NC); tuft.rotation.z = Math.PI / 2 + (i - 1.5) * 0.25; }
    for (const sx of [-0.5, 0.5]) for (let i = 0; i < 3; i++) cyl(0.03, 0.06, 0.6, straw, sx + (i - 1) * 0.12, 2.7, 0, scare, 5, NC); }
  scare.visible = false;

  // ================================================================= les merles
  const birds = [], bm = M('#1c1a24'), bb = M('#f2a420');
  for (let i = 0; i < 9; i++) {
    const g = grp(0, -50, 0), body = grp(0, 0, 0, g);
    ball(0.2, bm, 0, 0, 0, body, 1.5, 0.95, 0.9); ball(0.13, bm, 0.27, 0.12, 0, body); const bk = add(new THREE.ConeGeometry(0.05, 0.16, 5), bb, 0.42, 0.11, 0, body, NC); bk.rotation.z = -Math.PI / 2;
    add(box(0.3, 0.03, 0.12), bm, -0.36, 0.0, 0, body, NC).rotation.z = 0.2;
    const wL = grp(0, 0.08, 0.1, body), wR = grp(0, 0.08, -0.1, body);
    add(box(0.28, 0.025, 0.4), bm, 0, 0, 0.2, wL, NC); add(box(0.28, 0.025, 0.4), bm, 0, 0, -0.2, wR, NC);
    g.scale.setScalar(2.4); g.visible = false; birds.push({ g, wL, wR });
  }

  // ================================================================= état animé
  const state = (S = {}, f = 0) => {
    const n = S.cds ?? NCD, shine = S.shine ?? 0.4, spin = S.spin ?? 0.4, fl = S.flash ?? 0.4, sway = S.sway ?? 1;
    discs.forEach((d, i) => { const on = i < n; d.pivot.visible = on; if (!on) return;
      const rot = f * (0.03 + 0.5 * spin) + d.ph; d.body.rotation.y = rot; d.body.rotation.z = 0.12 * Math.sin(f * 0.07 + d.ph) * sway;
      d.pivot.position.set(d.x + 0.02 * Math.sin(f * 0.05 + d.ph) * sway, d.y, d.z);
      const k = Math.pow(Math.max(0, Math.sin(rot * 2 + d.ph)), 6);
      const a = Math.min(1, fl * (0.35 + 0.65 * k) + (S.big ? 0.4 * k : 0)); d.sp.material.opacity = a; d.sp.scale.setScalar(0.2 + (0.25 + 0.55 * shine) * k * (1 + fl * 0.5)); d.sp.visible = a > 0.05; });
    // l'arbre de Jeanne : toutes les cerises ; celui de Raymond : elles disparaissent
    const rch = S.rch ?? 1; t2.cherries.forEach((c, i) => { c.visible = i / t2.cherries.length < rch; });
    line.visible = !!S.line;
    if (S.line) { const a = new THREE.Vector3(...S.line.a), b = new THREE.Vector3(...S.line.b), d = b.clone().sub(a), len = d.length();
      line.position.copy(a).add(b).multiplyScalar(0.5); line.scale.set(1, len, 1); line.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); }
    ladder.visible = !!S.ladder; chairF.visible = !!S.chair; signG.visible = !!S.sign; speaker.visible = !!S.speaker; baskets.forEach((b, i) => { b.visible = S.baskets ? true : i < 2 ? false : false; });
    const sc = S.scare ?? 0; scare.visible = sc > 0.01; scare.scale.set(Math.max(0.01, sc), Math.max(0.01, sc), Math.max(0.01, sc)); scare.rotation.z = sc < 1 ? 0.15 * Math.sin(f * 0.4) : 0;
    const B = S.birds || []; birds.forEach((b, i) => { const s = B[i]; b.g.visible = !!s; if (!s) return; b.g.position.set(...s.p); b.g.rotation.y = s.yaw;
      const fl2 = s.on ? 0.1 : 0.9 * Math.sin(f * 0.9 + i); b.wL.rotation.x = fl2; b.wR.rotation.x = -fl2; });
  };
  return { DECK: 0, clouds: [], state, onLight: () => {} };
}
