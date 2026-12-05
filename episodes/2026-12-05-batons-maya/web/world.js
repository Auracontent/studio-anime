// Monde de « Les bâtons rouges de Maya » (fiction du quotidien) : deux lieux.
//  1. VILLAGE (x -40..75, route le long de x à z ~ 0, fossé côté fond z ~ -2.6) sous la neige :
//     bâtons rouges (S.sticks = nombre planté, le dernier pousse), ferme de Maya (x = -16, porte S.fdoor), maison de Gaston + terrasse (x = 12),
//     place avec lampadaires (x = 24..40), pont (x = 50), tracteur (S.tractor), fagot peint (S.bundle), thermos (S.thermos), bâton d'accroche (S.hit).
//  2. CUISINE de la ferme (x = 300) : table, sac ouvert, thermos (plant).
import { loadModels } from '../models.js';
import { buildInterieur } from '../library/interieur.js';
import { propKit } from '../library/props.js';
export const FARM = [-16, 0, -5], GAST = [12, 0, -6.2], KIT = [300, 0, 0], BRIDGE_X = 50;
export const STICK_X = (i) => -9 + i * 2.4, STICK_Z = -1.9, NSTICK = 26;
export async function buildWorld(ctx) {
  const { THREE, P, world, add, box, toon } = ctx;
  const MK = await loadModels(ctx), K = propKit(ctx, { seed: 1205 }), r = P.rng(1205);
  const M = (c) => toon({ color: c }), NC = { cast: false }, BASIC = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, fog: false, ...o });
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const grp = (x, y, z, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const cyl = (rt, rb, h, mat, x, y, z, parent, seg = 14) => add(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z, parent, NC);
  const ball = (rad, mat, x, y, z, parent, sx = 1, sy = 1, sz = 1) => { const m = add(new THREE.SphereGeometry(rad, 12, 9), mat, x, y, z, parent, NC); m.scale.set(sx, sy, sz); return m; };

  // =====================================================================================  1. VILLAGE
  const snowT = cv(256, 256, (x, w, h) => { x.fillStyle = '#f2f6fc'; x.fillRect(0, 0, w, h); for (let k = 0; k < 700; k++) { x.fillStyle = ['rgba(150,180,225,0.20)', 'rgba(255,255,255,0.7)', 'rgba(190,205,235,0.16)'][k % 3]; x.beginPath(); x.arc(r() * w, r() * h, 1 + r() * 5, 0, 7); x.fill(); } });
  const gnd = add(new THREE.PlaneGeometry(240, 120), toon({ map: P.tex(snowT, 30, 15) }), 20, 0.03, -20, world, NC); gnd.rotation.x = -Math.PI / 2;
  const roadT = cv(256, 128, (x, w, h) => { x.fillStyle = '#e6e3ea'; x.fillRect(0, 0, w, h); for (let k = 0; k < 400; k++) { x.fillStyle = ['rgba(120,100,100,0.18)', 'rgba(255,255,255,0.4)', 'rgba(170,150,150,0.2)'][k % 3]; x.beginPath(); x.arc(r() * w, r() * h, 1 + r() * 4, 0, 7); x.fill(); } x.fillStyle = 'rgba(110,100,110,0.3)'; x.fillRect(0, h * 0.28, w, 6); x.fillRect(0, h * 0.7, w, 6); });
  const road = add(new THREE.PlaneGeometry(190, 4.2), toon({ map: P.tex(roadT, 38, 1) }), 20, 0.045, 0.2, world, NC); road.rotation.x = -Math.PI / 2;
  const ditch = add(new THREE.PlaneGeometry(190, 1.5), toon({ color: '#a9bddb' }), 20, 0.05, -2.55, world, NC); ditch.rotation.x = -Math.PI / 2;
  const ditchIn = add(new THREE.PlaneGeometry(190, 0.55), toon({ color: '#8fa8cc' }), 20, 0.055, -2.55, world, NC); ditchIn.rotation.x = -Math.PI / 2;

  for (const m of [gnd, road, ditch, ditchIn]) m.userData.ndSkip = true;
  // congères (amas de neige) le long du fossé, bords de route
  for (let i = -6; i < 40; i++) { const x = i * 2.9 + r() * 1.2; ball(0.55 + r() * 0.3, M('#fbfdff'), x, 0.0, -3.7 - r() * 0.6, world, 2.2, 0.55, 1.1); }
  for (let i = -6; i < 40; i++) { const x = i * 3.4 + r() * 1.5; ball(0.4 + r() * 0.3, M('#f4f8fe'), x, 0, 3.3 + r() * 0.6, world, 2.0, 0.5, 1.0); }
  // fond : collines enneigées
  for (const [x, z, s] of [[-40, -34, 3.2], [-10, -40, 3.8], [25, -38, 3.4], [60, -36, 3.6], [95, -34, 3.0]]) MK.put('campagne/hills_A_trees', x, 0, z, { s, tint: '#f0f6ff', cast: false });
  // rangée de maisons derrière (échelle 1.7), teintes variées
  const homes = [['home_A_blue', -34, '#ffd7b0'], ['home_B_blue', -27, '#d8e8ff'], ['home_A_blue', -3, '#ffc8c0'], ['home_B_blue', 4.5, '#f6e6a8'], ['tavern_blue', 27, '#ffe0c0'], ['home_A_blue', 34, '#d8f0e8'], ['home_B_blue', 41, '#ffd0d8'], ['home_A_blue', 60, '#ffe6b8'], ['church_blue', 68, '#f6f0ff']];
  for (const [n, x, t] of homes) MK.put(`campagne/building_${n}`, x, 0, -10.5 - (r() * 1.5), { s: 1.75, yaw: (r() - 0.5) * 8, tint: t });
  // arbres (neige sur les branches), sapins
  for (const [x, z, s] of [[-24, -7.5, 1.5], [-20, -9, 1.3], [-6, -8, 1.7], [18, -8.5, 1.5], [22, -9.5, 1.2], [44, -7, 1.6], [56, -8, 1.4], [-38, -7, 1.6]]) K.tree(x, z, { s, leaf: r() > 0.5 ? '#e4eef4' : '#d4e6e8' });
  for (const [x, z] of [[-12, -7], [8, -8.5], [30, -7], [47, -8.5], [64, -8]]) MK.put('campagne/trees_A_medium', x, 0, z, { s: 0.75, tint: '#e0eef2' });
  // clôtures, tonneaux, caisses, bancs, lampadaires, traîneau
  for (let i = 0; i < 18; i++) MK.put('campagne/fence_wood_straight', 18 + i * 1.15, 0, -4.8, { s: 0.5, yaw: 90, tint: '#fff4e6' });
  for (const [x, z] of [[1.2, -4.2], [2.0, -4.0], [20.5, -5.5], [31, -4.5]]) K.barrel(x, z, { s: 1 });
  for (const [x, z] of [[2.9, -4.1], [21.5, -5.2], [30, -4.2], [37.3, -4.6]]) K.crate(x, z, { s: 0.65 });
  for (const [x, z] of [[26.5, -4.6]]) K.stall(x, z, 0, { awning: ['#d23a32', '#f6f6f6'] });
  K.bench(36, -4.2, 0, { color: '#8a5a3a' }); K.bench(22.5, -4.6, 0, { color: '#4a7a8a' });
  for (const x of [20, 32, 44]) K.lamp(x, -3.4, { h: 3.4 });
  for (const [x, z, c] of [[-1.5, -4.4, '#e8483a'], [24.4, -4.6, '#3f9ad8'], [35, -5.2, '#f2c230']]) MK.put('campagne/flag_red', x, 0, z, { s: 1.1, tint: c });
  MK.put('campagne/wheelbarrow', -22.5, 0, -4.6, { s: 1.1, yaw: 25 }); MK.put('campagne/sack', -21.4, 0, -4.3, { s: 1.3 });
  MK.put('campagne/crate_A_big', -13.0, 0, -3.1, { s: 0.8 }); MK.put('campagne/barrel', -12.2, 0, -3.3, { s: 0.85 });
  MK.put('campagne/building_well_blue', 42.5, 0, -5.2, { s: 1.4 });
  // bonhomme de neige
  { const g = grp(8.4, 0, 3.4); ball(0.5, M('#fbfdff'), 0, 0.45, 0, g); ball(0.37, M('#fbfdff'), 0, 1.05, 0, g); ball(0.27, M('#fbfdff'), 0, 1.5, 0, g); cyl(0.03, 0.03, 0.4, M('#e87a2a'), 0, 1.5, 0.3, g, 6).rotation.x = Math.PI / 2; ball(0.04, M('#271925'), -0.09, 1.57, 0.24, g); ball(0.04, M('#271925'), 0.09, 1.57, 0.24, g); cyl(0.2, 0.2, 0.04, M('#3a3a4a'), 0, 1.75, 0, g, 12); cyl(0.14, 0.14, 0.22, M('#3a3a4a'), 0, 1.86, 0, g, 12); }
  // pont (x = BRIDGE_X) : rivière gelée + tablier de bois + garde-corps
  const riv = add(new THREE.PlaneGeometry(7, 80), toon({ color: '#bcd6ee' }), BRIDGE_X, 0.02, -20, world, NC); riv.rotation.x = -Math.PI / 2;
  { const g = grp(BRIDGE_X, 0, 0.2); add(box(7.4, 0.3, 4.2), M('#a8743e'), 0, 0.35, 0, g, NC); add(box(7.0, 0.1, 3.8), M('#fbfdff'), 0, 0.55, 0, g, NC);
    for (const sz of [-1, 1]) { add(box(7.4, 0.12, 0.14), M('#7a4a2a'), 0, 1.35, sz * 2.0, g, NC); add(box(7.4, 0.12, 0.14), M('#7a4a2a'), 0, 0.95, sz * 2.0, g, NC); for (let i = -3; i <= 3; i++) add(box(0.14, 1.1, 0.14), M('#7a4a2a'), i * 1.1, 0.9, sz * 2.0, g, NC); }
    add(box(1.0, 0.7, 4.2), M('#b8c2d0'), -3.9, 0.35, 0, g, NC); add(box(1.0, 0.7, 4.2), M('#b8c2d0'), 3.9, 0.35, 0, g, NC); }

  // ---- ferme de Maya (porte S.fdoor) : façade x = FARM[0]
  const plank = toon({ map: P.tex(cv(256, 256, (x, w, h) => { x.fillStyle = '#e4b26a'; x.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#d49e58' : '#ecc07a'; x.fillRect(i * 32, 0, 30, h); x.fillStyle = 'rgba(60,30,20,0.5)'; x.fillRect(i * 32 + 30, 0, 3, h); } }), 3, 1.2) });
  const SNOW = M('#fbfdff'), WIN = BASIC('#ffe29a');
  const fg = grp(FARM[0], 0, FARM[2]);
  add(box(2.6, 3.2, 0.3), plank, -2.7, 1.6, 0, fg, NC); add(box(2.6, 3.2, 0.3), plank, 2.7, 1.6, 0, fg, NC); add(box(2.8, 1.1, 0.3), plank, 0, 2.65, 0, fg, NC);
  add(box(7.2, 3.2, 0.3), M('#c8884a'), 0, 1.6, -3.4, fg, NC); for (const sx of [-1, 1]) add(box(0.3, 3.2, 3.6), plank, sx * 3.5, 1.6, -1.7, fg, NC);
  add(box(7.9, 0.4, 4.4), M('#b04830'), 0, 3.4, -1.7, fg, NC).rotation.x = 0; add(box(8.0, 0.35, 4.5), SNOW, 0, 3.7, -1.7, fg, NC);
  add(box(5.8, 0.04, 3.2), BASIC('#f6dc9a'), 0, 0.03, -1.7, fg, NC); add(box(5.6, 2.6, 0.05), BASIC('#fbe4a8'), 0, 1.4, -3.2, fg, NC);
  for (const sx of [-2.5, 2.5]) { add(box(1.3, 1.1, 0.12), WIN, sx, 1.9, 0.12, fg, NC); add(box(1.5, 1.3, 0.1), M('#6a3c22'), sx, 1.9, 0.08, fg, NC); add(box(1.6, 0.18, 0.4), SNOW, sx, 1.2, 0.2, fg, NC); }
  const fdoor = grp(-0.8, 0, 0.15, fg); add(box(1.6, 2.2, 0.12), M('#2f8f94'), 0.8, 1.1, 0, fdoor, NC); add(box(1.2, 1.7, 0.04), M('#3fb8b0'), 0.8, 1.1, 0.07, fdoor, NC); ball(0.07, M('#f2c230'), 1.4, 1.0, 0.12, fdoor);
  add(box(2.2, 0.35, 0.5), M('#f6e6d0'), 0, 0.17, 0.5, fg, NC);                 // seuil
  K.pot(-3.3, FARM[2] + 0.9, {}); K.pot(3.4, FARM[2] + 0.9, {}); ball(0.16, BASIC('#fff0b8'), 1.7, 2.6, 0.3, fg);
  for (let i = 0; i < 3; i++) for (let j = 0; j <= i; j++) cyl(0.17, 0.17, 1.0, M('#a8743e'), 3.1 + i * 0.0, 0.2 + i * 0.34, 0.6 + j * 0.34 - i * 0.17 + 0.4, fg, 8).rotation.z = Math.PI / 2;   // pile de bûches
  MK.put('campagne/building_grain', FARM[0] - 12, 0, FARM[2] - 3, { s: 0.85, tint: '#ffe0c0' });
  // ---- maison de Gaston + terrasse
  const gg = grp(GAST[0], 0, GAST[2]);
  add(box(8, 3.4, 0.3), M('#8aa8c8'), 0, 1.7, -0.5, gg, NC); add(box(8.6, 0.4, 4.0), M('#8a3a2a'), 0, 3.6, 1.2, gg, NC); add(box(8.8, 0.35, 4.2), SNOW, 0, 3.9, 1.2, gg, NC);
  for (const sx of [-2.4, 2.4]) { add(box(1.2, 1.2, 0.1), WIN, sx, 2.0, -0.3, gg, NC); add(box(1.4, 1.4, 0.1), M('#f6e6d0'), sx, 2.0, -0.35, gg, NC); }
  add(box(1.4, 2.4, 0.1), M('#a8442f'), 0, 1.2, -0.3, gg, NC);
  const TZ = GAST[2] + 2.4;   // terrasse
  add(box(6.2, 0.25, 2.8), M('#a8743e'), GAST[0], 0.125, TZ - 0.7, world, NC);
  for (const sx of [-3.0, -1.5, 0, 1.5, 3.0]) add(box(0.12, 1.0, 0.12), M('#6a3c22'), GAST[0] + sx, 0.75, TZ + 0.6, world, NC);
  add(box(6.2, 0.1, 0.1), M('#6a3c22'), GAST[0], 1.25, TZ + 0.6, world, NC);
  for (const sx of [-3.0, 3.0]) add(box(0.12, 3.2, 0.12), M('#6a3c22'), GAST[0] + sx, 1.8, TZ + 0.6, world, NC);
  add(box(6.6, 0.15, 3.0), M('#d8442f'), GAST[0], 3.35, TZ - 0.6, world, NC).rotation.x = 0.0;
  cyl(0.4, 0.4, 0.06, M('#f0ece2'), GAST[0] + 1.7, 0.95, TZ - 0.9, world, 14); cyl(0.05, 0.05, 0.7, M('#4a3a2a'), GAST[0] + 1.7, 0.6, TZ - 0.9, world, 8);
  cyl(0.07, 0.06, 0.12, M('#e8e0d0'), GAST[0] + 1.6, 1.04, TZ - 0.9, world, 10);
  add(box(0.7, 0.08, 0.7), M('#7a4a2a'), GAST[0] - 1.8, 0.55, TZ - 0.8, world, NC); add(box(0.7, 0.7, 0.08), M('#7a4a2a'), GAST[0] - 1.8, 0.9, TZ - 1.15, world, NC);
  K.pot(GAST[0] + 2.8, TZ + 0.2, { y: 0.25 });
  K.verge(-40, 70, -6.2, -3.6);

  // ---- bâtons rouges : S.sticks (flottant) = nombre de bâtons plantés ; le dernier pousse
  const stickMat = M('#e0242a'), tapeMat = M('#fbfbfb');
  const sticks = [];
  for (let i = 0; i < NSTICK; i++) { const g = grp(STICK_X(i), 0, STICK_Z + (i % 3 - 1) * 0.04); const b = cyl(0.07, 0.065, 1.7, stickMat, 0, 0.8, 0, g, 8); cyl(0.078, 0.078, 0.2, tapeMat, 0, 1.2, 0, g, 8); cyl(0.078, 0.078, 0.2, tapeMat, 0, 0.85, 0, g, 8); add(box(0.45, 0.28, 0.03), stickMat, 0.24, 1.58, 0, g, NC); g.visible = false; sticks.push(g); }
  // le bâton de l'accroche : enfoncé à coups de mitaine (S.hit = { x, z, top })
  const hitG = grp(0, 0, 0); cyl(0.06, 0.055, 1.6, stickMat, 0, 0.8, 0, hitG, 10); for (const y of [1.1, 0.8]) cyl(0.066, 0.066, 0.16, tapeMat, 0, y, 0, hitG, 10); hitG.visible = false;
  const mound = ball(0.22, M('#fbfdff'), 0, 0.02, 0, world, 1.4, 0.4, 1.4); mound.visible = false;
  // fagot de bâtons peints en rouge (S.bundle = [x, y, z, tilt])
  const bundle = grp(0, 0, 0), paint = M('#d81e24'), paint2 = M('#ff3a3a');
  for (let i = 0; i < 6; i++) { const a = i * 1.05; const s = cyl(0.05, 0.045, 1.3, i % 2 ? paint : paint2, Math.cos(a) * 0.08, 0.6, Math.sin(a) * 0.08, bundle, 8); s.rotation.z = (i - 2.5) * 0.045; }
  cyl(0.12, 0.12, 0.08, M('#c8884a'), 0, 0.25, 0, bundle, 10);
  for (let i = 0; i < 3; i++) ball(0.035, paint, 0.1 + i * 0.03, 0.05 + i * 0.13, 0.04, bundle, 0.8, 1.6, 0.8);   // gouttes
  bundle.visible = false;
  // thermos rouge (S.thermos = [x, y, z, tilt])
  const therm = grp(0, 0, 0);
  cyl(0.13, 0.13, 0.5, M('#d8242a'), 0, 0.25, 0, therm, 16); cyl(0.135, 0.135, 0.08, M('#e8e8ee'), 0, 0.02, 0, therm, 16); cyl(0.138, 0.138, 0.07, tapeMat, 0, 0.3, 0, therm, 16);
  cyl(0.11, 0.12, 0.11, M('#ece8d8'), 0, 0.555, 0, therm, 16); cyl(0.09, 0.1, 0.05, M('#2a2a34'), 0, 0.62, 0, therm, 16);
  add(new THREE.TorusGeometry(0.1, 0.018, 6, 14, Math.PI), M('#2a2a34'), 0.0, 0.64, 0, therm, NC).rotation.z = 0; therm.visible = false;
  // tracteur (S.tractor = { x, y, z, yaw, roll, pitch, spin })
  const trac = grp(0, 0, 0), tb = grp(0, 0, 0, trac), RED = M('#c9402a'), BLK = M('#2a2630'), YEL = M('#f2c230');
  add(box(2.4, 0.8, 1.2), RED, 0.1, 1.1, 0, tb, NC); add(box(1.4, 0.7, 1.0), M('#e0542f'), 1.3, 1.25, 0, tb, NC); cyl(0.07, 0.07, 0.9, BLK, 1.7, 2.0, 0.3, tb, 8);
  for (const [px, pz] of [[-0.7, 0.55], [-0.7, -0.55], [0.5, 0.55], [0.5, -0.55]]) add(box(0.08, 2.2, 0.08), BLK, px, 2.4, pz, tb, NC);
  add(box(1.5, 0.1, 1.3), YEL, -0.1, 3.5, 0, tb, NC); add(box(0.5, 0.12, 0.5), M('#3a3a4a'), -0.1, 1.65, 0, tb, NC);
  add(box(0.3, 0.3, 1.3), M('#e8e8ee'), 2.05, 1.05, 0, tb, NC); ball(0.14, BASIC('#fff0b8'), 2.1, 1.3, 0.38, tb); ball(0.14, BASIC('#fff0b8'), 2.1, 1.3, -0.38, tb);
  const wheels = [];
  for (const [x, z, rad, wd] of [[-0.85, 0.85, 0.8, 0.35], [-0.85, -0.85, 0.8, 0.35], [1.5, 0.7, 0.48, 0.25], [1.5, -0.7, 0.48, 0.25]]) {
    const w = grp(x, rad, z, tb); const t = cyl(rad, rad, wd, BLK, 0, 0, 0, w, 20); t.rotation.x = Math.PI / 2; const h = cyl(rad * 0.5, rad * 0.5, wd + 0.04, YEL, 0, 0, 0, w, 16); h.rotation.x = Math.PI / 2;
    for (let k = 0; k < 5; k++) { const a = k * 1.2566; const l = add(box(rad * 0.22, rad * 0.25, wd + 0.06), BLK, Math.cos(a) * rad * 0.95, Math.sin(a) * rad * 0.95, 0, w, NC); l.rotation.z = a; }
    wheels.push(w);
  }
  trac.visible = false;

  // =====================================================================================  2. CUISINE
  const A = buildInterieur(ctx, MK, { style: 'cuisine', at: KIT, seed: 71, dehors: 'jour', murs: { haut: '#f2d28a', bas: '#2f8f94', liseré: '#f6efe0' }, sol: 'carreaux', solCol: ['#f2e6d0', '#c8643a'] });
  A.group.children.forEach((c) => { if (c.position.z > KIT[2] - 1.4 && c.position.z < KIT[2] + 3.4 && Math.abs(c.position.x - KIT[0]) < 3.2 && c.position.y < 0.3) c.visible = false; });
  const kt = grp(KIT[0], 0, KIT[2]);
  add(box(2.2, 0.12, 1.0), M('#b0743e'), 0, 0.9, 0, kt, NC); for (const sx of [-0.95, 0.95]) for (const sz of [-0.4, 0.4]) add(box(0.12, 0.88, 0.12), M('#7a4a2a'), sx, 0.44, sz, kt, NC);
  add(box(2.3, 0.04, 1.1), M('#f6efe0'), 0, 0.97, 0, kt, NC);                       // nappe
  const bag = grp(KIT[0] + 0.55, 0.96, KIT[2] + 0.05); const bagM = M('#3f8a4a');
  add(box(0.6, 0.55, 0.35), bagM, 0, 0.27, 0, bag, NC); add(box(0.62, 0.08, 0.37), M('#2a6a38'), 0, 0.52, 0, bag, NC); add(box(0.5, 0.24, 0.05), M('#e8c85a'), 0, 0.22, 0.2, bag, NC);
  K.pot(KIT[0] - 0.7, KIT[2] - 0.1, { y: 0.97 });

  const ST = (S = {}, f = 0) => {
    A.state(S, f);
    // bâtons
    const n = S.sticks ?? 0;
    sticks.forEach((g, i) => { const k = clamp(n - i); g.visible = k > 0 && S.skip !== i; if (k > 0) { g.position.y = k < 1 ? -1.3 * (1 - k) : 0; } });
    if (S.hit) { hitG.visible = true; hitG.position.set(S.hit[0], S.hit[2] - 1.6 + 0.0, S.hit[1]); mound.visible = true; mound.position.set(S.hit[0], 0.03, S.hit[1]); mound.scale.set(1.6, 0.4 + (S.hitK ?? 0) * 0.3, 1.6); } else { hitG.visible = false; mound.visible = false; }
    // fagot
    bundle.visible = !!S.bundle; if (S.bundle) { bundle.position.set(S.bundle[0], S.bundle[1], S.bundle[2]); bundle.rotation.z = S.bundle[3] ?? 0; }
    // thermos
    therm.visible = !!S.thermos; if (S.thermos) { therm.position.set(S.thermos[0], S.thermos[1], S.thermos[2]); therm.rotation.z = S.thermos[3] ?? 0; therm.rotation.y = S.thermos[4] ?? 0; }
    // tracteur
    const T = S.tractor; trac.visible = !!T;
    if (T) { trac.position.set(T.x, T.y ?? 0, T.z); trac.rotation.set(0, T.yaw ?? 0, 0); tb.rotation.set(T.roll ?? 0, 0, T.pitch ?? 0); wheels.forEach((w, i) => { w.rotation.z = -(T.spin ?? 0) / (i < 2 ? 0.8 : 0.48); }); }
    // porte de la ferme
    fdoor.rotation.y = -1.7 * clamp(S.fdoor ?? 0);
  };
  return { DECK: 0, clouds: [], state: ST, onLight: () => {}, SPOTS: A.SPOTS };
}
