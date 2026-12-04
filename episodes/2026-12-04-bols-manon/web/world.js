// Monde de « Les bols de Manon » (fiction du quotidien) : deux lieux.
//  1. ABRI (x = 0)    : abri de jardin meublé (interieur.js 'reserve', murs de planches claires) : 6 pots de tomates, 12 bols d'eau (S.bols),
//                       banc + vieille couverture rayée (S.cov), seau d'eau (S.seau), bouillotte sous un édredon (S.bouil), halos de chaleur (S.halo, S.heat).
//  2. JARDIN (x = 100): jardin partagé : planches de terre avec les 5 plants de Lucien (S.plants : 0 vert, 1 givré, 2 noir mou), clôture, façade de l'abri avec porte (S.door),
//                       piquet à chapeau (S.hat), givre au sol (S.frost), foule de voisins derrière la clôture.
import { loadModels } from '../models.js';
import { buildInterieur } from '../library/interieur.js';
import { propKit } from '../library/props.js';
export const ABRI = [0, 0, 0], JAR = [100, 0, 0];
export const POTS = [-3.0, -1.8, -0.6, 0.6, 1.8, 3.0].map((x) => [x, 0, -2.3]);
export const BOLS = [[0.6, -0.9], [0, -1.55], [-0.6, -0.9], [1.2, -1.55], [-1.2, -1.55], [1.8, -0.9], [-1.8, -0.9], [2.4, -1.55], [-2.4, -1.55], [3.0, -0.9], [-3.0, -0.9], [-3.6, -1.55]];
export const PLANTS = [-5, -3, -1, 1, 3].map((dx) => [JAR[0] + dx - 0.5, 0, JAR[2] - 2.6]);
export async function buildWorld(ctx) {
  const { THREE, P, world, add, box, toon } = ctx;
  const MK = await loadModels(ctx), K = propKit(ctx, { seed: 1204 }), r = P.rng(1204);
  const M = (c) => toon({ color: c }), NC = { cast: false }, BASIC = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, fog: false, ...o });
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const grp = (x, y, z, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const cyl = (rt, rb, h, mat, x, y, z, parent, seg = 14) => add(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z, parent, NC);
  const ball = (rad, mat, x, y, z, parent, sx = 1, sy = 1, sz = 1) => { const m = add(new THREE.SphereGeometry(rad, 12, 9), mat, x, y, z, parent, NC); m.scale.set(sx, sy, sz); return m; };

  // =====================================================================================  1. ABRI
  const A = buildInterieur(ctx, MK, { style: 'reserve', at: ABRI, seed: 41, dehors: 'jour', murs: { haut: '#f0cf8a', bas: '#b9733f', liseré: '#6a3c22' }, sol: 'planches', solCol: ['#c89a62', '#8a5e38'] });
  // on libère le devant : les caisses et tonneaux de gauche/droite restent, mais pas les objets de la scène centrale
  A.group.children.forEach((c) => { if (c.position.z > -1.6 && c.position.z < 2.6 && Math.abs(c.position.x) < 2.8 && c.position.y < 0.3) c.visible = false; });
  const TERRA = M('#d2693c'), TERRA2 = M('#b04e2a'), SOIL = M('#4a3224'), STEM = M('#5ea03a'), LEAF = ['#4f9a3e', '#69b04a', '#3f8a38'].map(M), TOM = M('#e8321e'), WOOD = M('#a8743e');
  // pots de tomates
  POTS.forEach((p, i) => {
    const g = grp(p[0], 0, p[2]);
    cyl(0.34, 0.26, 0.44, TERRA, 0, 0.22, 0, g); cyl(0.37, 0.37, 0.07, TERRA2, 0, 0.45, 0, g); cyl(0.31, 0.31, 0.03, SOIL, 0, 0.46, 0, g);
    cyl(0.025, 0.025, 1.5, WOOD, 0.18, 1.0, 0, g, 6);
    cyl(0.03, 0.04, 1.1, STEM, 0, 1.0, 0, g, 6);
    for (let k = 0; k < 5; k++) { const a = k * 1.3 + i; ball(0.2, LEAF[k % 3], Math.cos(a) * 0.2, 0.75 + k * 0.17, Math.sin(a) * 0.2, g, 1.3, 0.55, 1); }
    for (let k = 0; k < 3; k++) { const a = k * 2.1 + i * 0.7; ball(0.1, TOM, Math.cos(a) * 0.3, 0.95 + k * 0.2, Math.sin(a) * 0.3, g); }
  });
  // bols d'eau (S.bols = nombre visible, le dernier « pop »)
  const waterM = BASIC('#7cc8f0'), bowlM = [M('#f4f0e6'), M('#e8483a'), M('#3f9ad8'), M('#ffd23a')];
  const bols = BOLS.map((b, i) => { const g = grp(b[0], 0, b[1]); cyl(0.3, 0.2, 0.2, bowlM[i % 4], 0, 0.1, 0, g, 16); cyl(0.255, 0.255, 0.02, waterM, 0, 0.19, 0, g, 16); g.visible = false; return g; });
  // banc et vieille couverture rayée
  const bancG = grp(-3.4, 0, 0.7);
  add(box(1.9, 0.09, 0.55), M('#c8884a'), 0, 0.5, 0, bancG, NC); for (const sx of [-0.8, 0.8]) add(box(0.1, 0.5, 0.45), M('#7a4a2a'), sx, 0.25, 0, bancG, NC);
  const covT = cv(256, 160, (x, w, h) => { x.fillStyle = '#c8402e'; x.fillRect(0, 0, w, h); for (let i = 0; i < 6; i++) { x.fillStyle = i % 2 ? '#f2d8a0' : '#2f6f8f'; x.fillRect(0, 14 + i * 24, w, 10); } x.fillStyle = '#f2d8a0'; for (let i = 0; i < 8; i++) x.fillRect(i * 32 + 4, 0, 4, h); x.strokeStyle = '#271925'; x.lineWidth = 6; x.strokeRect(3, 3, w - 6, h - 6); });
  const covM = toon({ map: P.tex(covT, 1, 1) });
  const cov = grp(0, 0, 0), covFold = add(box(0.9, 0.2, 0.62), covM, 0, 0.1, 0, cov, NC);
  const covWrap = cyl(0.5, 0.42, 0.95, covM, 0, 0.5, 0, cov, 14); covWrap.visible = false;
  const covTie = cyl(0.46, 0.46, 0.08, M('#f2c230'), 0, 0.62, 0, cov, 14); covTie.visible = false;
  // seau d'eau
  const seau = grp(0, 0, 0); cyl(0.36, 0.28, 0.6, M('#6a8aa8'), 0, 0.3, 0, seau, 16); cyl(0.31, 0.31, 0.02, waterM, 0, 0.58, 0, seau, 16); cyl(0.38, 0.38, 0.05, M('#4a6a88'), 0, 0.6, 0, seau, 16);
  const anse = add(new THREE.TorusGeometry(0.33, 0.025, 6, 16, Math.PI), M('#2f3440'), 0, 0.6, 0, seau, NC); anse.rotation.z = 0; seau.visible = false;
  // bouillotte sous l'édredon (explication)
  const bouil = grp(0.4, 0, 0.0);
  add(box(2.0, 0.35, 1.1), toon({ map: P.tex(cv(128, 128, (x, w, h) => { x.fillStyle = '#9ac8f0'; x.fillRect(0, 0, w, h); x.fillStyle = '#e8f4ff'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) x.fillRect(i * 32 + 4, j * 32 + 4, 24, 24); x.strokeStyle = '#271925'; x.lineWidth = 4; x.strokeRect(2, 2, w - 4, h - 4); }), 2, 1) }), 0, 0.2, -0.3, bouil, NC);
  add(box(2.1, 0.5, 0.18), M('#f4f0e6'), 0, 0.45, -0.88, bouil, NC);   // oreiller
  const bot = ball(0.45, M('#e8483a'), 0.3, 0.55, 0.55, bouil, 1.0, 0.45, 0.7); cyl(0.09, 0.11, 0.15, M('#f2c230'), 0.25, 0.8, 0.5, bouil, 8);
  bouil.visible = false;
  // halos de chaleur (additifs)
  const haloM = new THREE.MeshBasicMaterial({ color: '#ffb060', transparent: true, opacity: 0, depthWrite: false, fog: false, blending: THREE.AdditiveBlending });
  const halos = POTS.map((p) => { const h = ball(1.0, haloM, p[0], 1.2, p[2], world, 1, 1.1, 1); h.visible = false; return h; });
  const bowHalos = BOLS.map((b) => { const h = ball(0.6, haloM, b[0], 0.3, b[1], world, 1, 0.6, 1); h.visible = false; return h; });

  // =====================================================================================  2. JARDIN
  const J = (x, y, z) => [JAR[0] + x, y, JAR[2] + z];
  const soilT = cv(256, 256, (x, w, h) => { x.fillStyle = '#7a5a3e'; x.fillRect(0, 0, w, h); for (let k = 0; k < 900; k++) { x.fillStyle = ['rgba(60,35,20,0.25)', 'rgba(230,200,150,0.2)', 'rgba(140,100,60,0.22)'][k % 3]; x.beginPath(); x.arc(r() * w, r() * h, 1 + r() * 4, 0, 7); x.fill(); } x.fillStyle = 'rgba(240,220,170,0.4)'; x.fillRect(0, h * 0.6, w, 38); });
  const gnd = add(new THREE.PlaneGeometry(90, 70), toon({ map: P.tex(soilT, 24, 18) }), JAR[0], 0.002, JAR[2] - 5, world, NC); gnd.rotation.x = -Math.PI / 2;
  const frostM = new THREE.MeshBasicMaterial({ color: '#eaf4ff', transparent: true, opacity: 0, depthWrite: false, fog: false });
  const frost = add(new THREE.PlaneGeometry(90, 70), frostM, JAR[0], 0.02, JAR[2] - 5, world, NC); frost.rotation.x = -Math.PI / 2;
  // clôture du fond + arbres d'automne, brouette, sacs, seaux
  for (let i = -9; i <= 9; i++) MK.put('campagne/fence_wood_straight', JAR[0] + i * 2.34, 0, JAR[2] - 5.6, { s: 0.45, yaw: 90 });
  K.verge(JAR[0] - 14, JAR[0] + 14, JAR[2] - 5.2, JAR[2] + 3); for (const [x, z] of [[-12, -4.6], [-9, -4.8], [11, -4.7], [13.5, -4.4], [3, -4.8]]) K.bush(JAR[0] + x, JAR[2] + z, { s: 0.9, flowers: true }); for (const [x, z] of [[-2.5, 3.2], [3.5, 3.0], [9, 2.4], [-9, 2.6]]) K.rock(JAR[0] + x, JAR[2] + z, { s: 0.35 });
  for (const [x, z, c] of [[-14, -9, '#e0803a'], [-7, -10, '#d89a3a'], [8, -10, '#e8a24a'], [15, -9, '#e0803a'], [-18, -3, '#d8a040']]) K.tree(JAR[0] + x, JAR[2] + z, { s: 1.4, leaf: c });
  MK.put('campagne/wheelbarrow', JAR[0] - 8.2, 0, JAR[2] - 0.8, { yaw: 30, s: 0.8 }); MK.put('campagne/sack', JAR[0] - 7.4, 0, JAR[2] - 1.6, { s: 1.2 }); MK.put('campagne/bucket_water', JAR[0] - 6.7, 0, JAR[2] + 0.3, { s: 1.2 });
  MK.put('campagne/crate_open', JAR[0] + 9.0, 0, JAR[2] + 0.6, { yaw: 20, s: 0.8 });
  // planche de Lucien : 5 plants (S.plants 0 vert / 1 givré / 2 noir mou)
  const bedA = add(box(12.4, 0.3, 1.9), M('#5a3a26'), JAR[0] - 3.4, 0.15, JAR[2] - 2.6, world, NC); add(box(12.0, 0.04, 1.5), SOIL, JAR[0] - 3.4, 0.31, JAR[2] - 2.6, world, NC);
  const pl = PLANTS.map((p, i) => {
    const g = grp(p[0], 0.3, p[2]); const mats = { v: [STEM, LEAF[0], LEAF[1]], g: [M('#d8e8f0'), M('#eaf4ff'), M('#c8dcee')], n: [M('#2a2430'), M('#1e1a24'), M('#322a38')] };
    const sets = {};
    for (const k of ['v', 'g', 'n']) {
      const s = grp(0, 0, 0, g); sets[k] = s; const m = mats[k];
      cyl(0.03, 0.04, 1.0, m[0], 0, 0.5, 0, s, 6);
      for (let j = 0; j < 4; j++) { const a = j * 1.6 + i; ball(0.2, m[1 + (j % 2)], Math.cos(a) * 0.22, 0.4 + j * 0.2, Math.sin(a) * 0.22, s, 1.3, 0.55, 1); }
      for (let j = 0; j < 2; j++) ball(0.09, k === 'v' ? M('#8ac040') : k === 'g' ? M('#c8e0d8') : M('#2a1a20'), (j - 0.5) * 0.4, 0.45 + j * 0.2, 0.2, s);
    }
    cyl(0.02, 0.02, 1.3, WOOD, 0.2, 0.65, 0, g, 6);
    return { g, sets };
  });
  // façade de l'abri (porte qui s'ouvre) : x 104..110, devant z = -1.6
  const SX = JAR[0] + 7.0, SZ = JAR[2] - 1.9, sh = grp(SX, 0, SZ);
  const plank = toon({ map: P.tex(cv(256, 256, (x, w, h) => { x.fillStyle = '#e8c27a'; x.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#d8b068' : '#e8c880'; x.fillRect(i * 32, 0, 30, h); x.fillStyle = 'rgba(60,30,20,0.55)'; x.fillRect(i * 32 + 30, 0, 3, h); } }), 2, 1) });
  add(box(1.9, 2.6, 0.2), plank, -2.05, 1.3, 0, sh, NC); add(box(1.9, 2.6, 0.2), plank, 2.05, 1.3, 0, sh, NC); add(box(2.2, 0.6, 0.2), plank, 0, 2.3, 0, sh, NC);
  add(box(6.4, 0.45, 5.2), M('#a8442f'), 0, 2.85, -2.0, sh, NC);                                   // toit
  add(box(6.2, 2.6, 0.2), plank, 0, 1.3, -4.0, sh, NC); for (const sx of [-1, 1]) add(box(0.2, 2.6, 4.0), plank, sx * 3.0, 1.3, -2.0, sh, NC);
  add(box(5.8, 0.05, 4.0), BASIC('#f6dc9a'), 0, 0.03, -2.0, sh, NC);                                // intérieur éclairé
  add(box(5.6, 2.4, 0.05), BASIC('#fbe4a8'), 0, 1.3, -3.85, sh, NC);
  for (const sx of [-1.8, 0, 1.8]) { cyl(0.2, 0.15, 0.3, TERRA, sx, 0.15, -3.0, sh, 10); ball(0.1, TOM, sx, 0.55, -3.0, sh); ball(0.1, TOM, sx + 0.12, 0.7, -3.0, sh); cyl(0.03, 0.03, 0.9, STEM, sx, 0.6, -3.0, sh, 6); }
  const doorG = grp(-1.0, 0, 0.15, sh);                                                              // pivot à gauche
  add(box(2.0, 2.1, 0.12), M('#2f8f94'), 1.0, 1.05, 0, doorG, NC); add(box(1.6, 1.7, 0.04), M('#3fb8b0'), 1.0, 1.05, 0.07, doorG, NC); ball(0.07, M('#f2c230'), 1.7, 1.0, 0.12, doorG);
  add(box(1.3, 0.3, 0.1), M('#f6e6d0'), 0, 3.3, 0.1, sh, NC);
  const lampG = ball(0.15, BASIC('#fff0b8'), 3.4, 2.2, 0.2, sh);
  // piquet à chapeau (le pari) : chapeau de paille qui apparaît à S.hat
  const stake = grp(JAR[0] - 3.6, 0, JAR[2] + 0.4); cyl(0.04, 0.05, 1.7, WOOD, 0, 0.85, 0, stake, 6);
  const hat = grp(0, 1.72, 0, stake); cyl(0.5, 0.5, 0.04, M('#e0b85a'), 0, 0, 0, hat, 20); cyl(0.26, 0.3, 0.2, M('#d8a848'), 0, 0.12, 0, hat, 16); cyl(0.3, 0.3, 0.05, M('#c8402e'), 0, 0.06, 0, hat, 16); hat.visible = false;
  // jardin : petits plus (planches des voisins, arrosoir)
  for (const [dx, c] of [[8.2, '#e8483a'], [10.0, '#ffd23a'], [-12, '#c86bff']]) { add(box(1.6, 0.25, 1.2), M('#6a4a32'), JAR[0] + dx, 0.12, JAR[2] - 4.0, world, NC); for (let i = 0; i < 4; i++) ball(0.14, M(c), JAR[0] + dx - 0.5 + i * 0.35, 0.4, JAR[2] - 4.0, world); }
  K.bench(JAR[0] - 10, JAR[2] - 2, 0); K.lamp(JAR[0] + 11, JAR[2] + 1); K.lamp(JAR[0] - 13, JAR[2] - 3);

  const ST = (S = {}, f = 0) => {
    A.state(S, f);
    const nB = S.bols ?? 0;
    bols.forEach((g, i) => { const k = clamp(nB - i); g.visible = k > 0; if (k > 0) { const pop = k < 1 ? k : 1, s = 0.2 + 0.8 * pop * (1 + 0.15 * Math.sin(pop * Math.PI)); g.scale.set(s, 0.2 + 0.8 * pop, s); g.position.y = k < 1 ? 0.5 * (1 - k) : 0; } });
    waterM.color.set(S.heat > 0.5 ? '#ffb668' : '#7cc8f0'); if (S.heat !== undefined) waterM.color.lerpColors(new THREE.Color('#7cc8f0'), new THREE.Color('#ff9a50'), clamp(S.heat));
    haloM.opacity = 0; halos.forEach((h, i) => { h.visible = false; h.scale.set(1 + 0.08 * Math.sin(f * 0.2 + i), 1.1, 1 + 0.08 * Math.sin(f * 0.2 + i)); });
    bowHalos.forEach((h) => { h.visible = false; });
    bouil.visible = !!S.bouil; if (S.bouil) bouil.position.set(S.bouil[0], S.bouil[1], S.bouil[2]);
    const c = S.cov; cov.visible = !!c;
    if (c) { cov.position.set(c.pos[0], c.pos[1], c.pos[2]); cov.rotation.y = c.yaw ?? 0; covFold.visible = (c.wrap ?? 0) < 0.5; covWrap.visible = (c.wrap ?? 0) >= 0.5; covTie.visible = (c.wrap ?? 0) >= 0.9; covFold.scale.set(1, 1 + 0.6 * Math.sin(clamp(c.fold ?? 0) * Math.PI) , 1); }
    seau.visible = !!S.seau; if (S.seau) { seau.position.set(S.seau[0], S.seau[1], S.seau[2]); seau.rotation.z = S.seau[3] ?? 0; }
    // jardin
    frostM.opacity = clamp(S.frost ?? 0) * 0.8;
    doorG.rotation.y = -1.9 * clamp(S.door ?? 0);
    hat.visible = !!S.hat;
    const ps = S.plants ?? 0, gone = S.gone || [];
    pl.forEach((p, i) => { p.g.visible = !gone.includes(i); const k = ps >= 2 ? 'n' : ps >= 1 ? 'g' : 'v'; for (const kk of ['v', 'g', 'n']) p.sets[kk].visible = kk === k; p.g.rotation.z = ps >= 2 ? 0.25 * ((i % 2) ? 1 : -0.8) : 0; p.g.scale.y = ps >= 2 ? 0.7 : 1; });
    lampG.visible = true;
  };
  return { DECK: 0, clouds: [], state: ST, onLight: () => {}, SPOTS: A.SPOTS };
}
