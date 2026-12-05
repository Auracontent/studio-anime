// Monde de « La tarte de Rosalie » (fiction du quotidien) : une seule pièce, la halle-cuisine du concours (intérieur « cuisine » habillé en marché couvert).
//  x -5..5, mur du fond z = -4 (comptoir de Rosalie, fourneau, four), côté public z > 0 (chaises, piliers à affiches, estrade), façade z = 6.6.
//  Objets animés par S : tin (moule), plate (plat bleu libre), paper (une de journal), posters, slab (coupe de la tarte), pan (poêle d'oignons), oven (porte du four), flame, napkin.
import { loadModels } from '../models.js';
import { buildInterieur } from '../library/interieur.js';
export const TIN = [-2.35, 0.85, -2.5], STOVE_TIN = [1.1, 1.1, -2.45], OVEN_TIN = [2.85, 1.17, -2.7], SLAB = [-2.35, 1.13, -2.45];
export async function buildWorld(ctx) {
  const { THREE, P, world, add, box, toon } = ctx;
  const MK = await loadModels(ctx), NC = { cast: false };
  const M = (c) => toon({ color: c }), BASIC = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, fog: false, ...o });
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const grp = (x, y, z, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const cyl = (rt, rb, h, mat, x, y, z, parent, seg = 24) => add(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z, parent, NC);
  const ball = (rad, mat, x, y, z, parent, sx = 1, sy = 1, sz = 1) => { const m = add(new THREE.SphereGeometry(rad, 14, 10), mat, x, y, z, parent, NC); m.scale.set(sx, sy, sz); return m; };
  const mix = (a, b, t) => { const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16)); return '#' + pa.map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, '0')).join(''); };

  // =================================================================== la halle
  const A = buildInterieur(ctx, MK, { style: 'cuisine', at: [0, 0, 0], seed: 1205, dehors: 'jour', murs: { haut: '#f4dfae', bas: '#c8553a', liseré: '#fff4dc' }, sol: 'damier', solCol: ['#f2e6cf', '#d2763f'] });
  const put = (n, x, z, o) => A.put(n, x, z, o);
  // on dégage le comptoir de Rosalie (carotte, planche, bocaux), et on remplace le fourneau et le comptoir de droite « décorés » par des modèles nus
  A.group.children.forEach((c) => {
    const p = c.position, top = c.userData.top;
    if (p.x > -3.35 && p.x < -1.35 && p.z > -3.8 && p.z < -1.9 && p.y > 0.7 && p.y < 1.6 && top !== undefined) c.visible = false;
    if (top !== undefined && Math.abs(p.x - 1.1) < 0.06 && p.y < 0.1 && top > 1.4 && top < 1.5) c.visible = false;
    if (top !== undefined && Math.abs(p.x - 2.85) < 0.06 && p.y < 0.1 && top > 1.55 && top < 1.7) c.visible = false;
  });
  A.K.fond('cuisine/stove_multi', 1.1); A.K.fond('cuisine/kitchencounter_straight_A', 2.85);
  // l'enveloppe de la halle côté public : mur de façade, grandes baies lumineuses, porte
  add(box(10.4, 3.4, 0.25), M('#e9b87a'), 0, 1.7, 6.7, world, NC);
  for (const x of [-3.2, 0, 3.2]) { add(box(1.7, 1.9, 0.08), BASIC('#fff0c0'), x, 2.0, 6.55, world, NC); add(box(1.9, 0.12, 0.14), M('#a8442f'), x, 0.98, 6.5, world, NC); add(box(0.08, 1.9, 0.12), M('#a8442f'), x, 2.0, 6.5, world, NC); add(box(1.7, 0.08, 0.12), M('#a8442f'), x, 2.0, 6.5, world, NC); }
  for (const x of [-3.2, 0, 3.2]) put('donjon/crates_stacked', x, 6.0, { s: 0.7 });
  // piliers du marché (affiches) et guirlandes de fanions
  const pillars = [[-3.4, 2.1], [3.3, 2.1]];
  for (const [x, z] of pillars) { add(box(0.55, 3.4, 0.55), M('#d9c3a0'), x, 1.7, z, world, NC); add(box(0.7, 0.3, 0.7), M('#a8442f'), x, 0.15, z, world, NC); add(box(0.7, 0.2, 0.7), M('#a8442f'), x, 3.3, z, world, NC); }
  const cols = ['#e8483a', '#f2c230', '#2f8fd8', '#3fb890', '#d8579a', '#f6f0e0'];
  for (const [zz, y0] of [[-1.2, 3.1], [3.2, 3.1]]) for (let i = 0; i < 17; i++) { const x = -4.8 + i * 0.6, y = y0 - 0.34 * Math.sin((i / 16) * Math.PI); const fl = add(box(0.2, 0.2, 0.015), M(cols[(i + Math.round(zz)) % cols.length]), x, y, zz, world, NC); fl.rotation.z = Math.PI / 4; }
  // banderole
  const banT = cv(1024, 192, (x, w, h) => { x.fillStyle = '#c8301f'; x.fillRect(0, 0, w, h); x.fillStyle = '#f6c43a'; x.fillRect(0, 0, w, 12); x.fillRect(0, h - 12, w, 12); x.fillStyle = '#fff4dc'; x.font = '900 82px Montserrat, Impact, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('CONCOURS DE LA TARTE D’HIVER', w / 2, h / 2 + 4); });
  add(new THREE.PlaneGeometry(4.6, 0.86), new THREE.MeshBasicMaterial({ map: P.tex(banT), side: THREE.DoubleSide, fog: false }), 0.4, 3.0, 0.5, world, NC);
  for (const sx of [-1, 1]) add(box(0.04, 0.4, 0.04), M('#6a3c22'), 0.4 + sx * 2.3, 3.2, 0.5, world, NC);
  // public : rangée de chaises (celle d'Armand : x = -0.5), jury, caisses de pommes, tonneaux
  [-1.9, -1.2, 0.2, 0.9, 1.6].forEach((x, i) => put('cuisine/chair_A', x, 1.5, { yaw: 180, tint: ['#ffd0a0', '#e8c0c0', '#d0e0ff'][i % 3] }));
  put('cuisine/chair_A', -4.3, 3.4, { yaw: 160 }); put('cuisine/chair_A', 4.2, 3.2, { yaw: 200 });
  const jury = put('cuisine/kitchentable_A_large', 3.9, 0.3, { yaw: 90 });
  A.K.sur('cuisine/food_dinner', jury, 0, 0, { s: 0.8 }); A.K.sur('cuisine/menu', jury, 0.8, 0.1);
  for (const [n, x, z, y] of [['cuisine/crate_tomatoes', 4.2, 2.8, 0], ['cuisine/crate_potatoes', 4.2, 4.2, 0], ['cuisine/crate_carrots', -4.2, 5.2, 0], ['cuisine/crate_onions', -3.1, 5.6, 0], ['cuisine/crate_buns', 3.0, 5.7, 0]]) put(n, x, z, { s: 0.55, y, yaw: (x * 17) % 40 });
  for (const [x, z] of [[-4.5, 2.2], [4.5, 1.6]]) put('donjon/barrel_small', x, z, { s: 0.9 });
  // Les pommes du concours : cageots devant le comptoir de Rosalie
  put('cuisine/crate_tomatoes', -3.9, -1.2, { s: 0.45, tint: '#ffe08a' });
  // une plante, des bocaux supplémentaires sur le comptoir

  add(box(1.3, 0.12, 0.06), M('#1a1218'), -2.35, 0.5, -2.12, world, NC);      // la fente sous le comptoir de Rosalie (le plat bleu y glisse)
  // =================================================================== four (custom) sur le comptoir de droite
  const ov = grp(2.85, 0.85, -2.75);
  const OVM = M('#3a3a46'), OVR = M('#d8452a'), OVIN = M('#2a2028');
  add(box(1.35, 0.1, 1.0), OVM, 0, 0.05, 0, ov, NC); add(box(1.35, 0.1, 1.0), OVM, 0, 1.25, 0, ov, NC);
  add(box(0.1, 1.3, 1.0), OVR, -0.62, 0.65, 0, ov, NC); add(box(0.1, 1.3, 1.0), OVR, 0.62, 0.65, 0, ov, NC);
  add(box(1.3, 1.3, 0.08), OVIN, 0, 0.65, -0.46, ov, NC);
  add(box(1.14, 0.9, 0.04), BASIC('#ff8a2a'), 0, 0.62, -0.42, ov, NC);                       // fond rougeoyant
  for (const y of [0.2, 0.6, 1.0]) add(box(1.14, 0.03, 0.04), BASIC('#ffd070'), 0, y, -0.4, ov, NC);
  add(box(1.14, 0.04, 0.9), M('#6a6a78'), 0, 0.3, 0, ov, NC);                               // grille
  add(box(0.6, 0.04, 0.04), M('#2a2028'), 0, 1.35, 0.52, ov, NC);
  const ovDoor = grp(0, 0.1, 0.5, ov); add(box(1.14, 1.1, 0.07), M('#c8402a'), 0, 0.55, 0, ovDoor, NC); add(box(0.82, 0.55, 0.04), BASIC('#ffb060'), 0, 0.6, 0.05, ovDoor, NC); add(box(0.5, 0.05, 0.06), M('#e8e8ee'), 0, 1.0, 0.07, ovDoor, NC);
  const ovLight = new THREE.PointLight('#ff9a40', 6, 6, 2); ovLight.position.set(0, 0.7, 0.4); ov.add(ovLight);

  // =================================================================== flamme du fourneau (S.flame 0..1)
  const flameG = grp(STOVE_TIN[0], 1.02, STOVE_TIN[2]);
  const flameCones = [];
  for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2, r = 0.1; const c = add(new THREE.ConeGeometry(0.035, 0.14, 6), BASIC(i % 2 ? '#ffb028' : '#ff6a1a'), Math.cos(a) * r, 0.06, Math.sin(a) * r, flameG, NC); flameCones.push(c); }
  const flameL = new THREE.PointLight('#ff9a40', 4, 4, 2); flameL.position.set(0, 0.3, 0.1); flameG.add(flameL); flameG.visible = false;
  for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2; add(box(0.04, 0.05, 0.3), M('#2a2630'), Math.cos(a) * 0.14, 0.07, Math.sin(a) * 0.14, flameG, NC).rotation.y = -a + Math.PI / 2; }

  // =================================================================== le moule (S.tin = [x, y, z, flip, lift, plateOn])
  const R = 0.34, SC = 1.25;
  const tin = grp(0, 0, 0); tin.visible = false;
  const assy = grp(0, -0.06 * SC, 0, tin); assy.scale.setScalar(SC);
  const moldG = grp(0, 0, 0, assy);
  const MET = M('#9ea6b4');
  const wallM = add(new THREE.CylinderGeometry(R, R * 0.95, 0.11, 32, 1, true), toon({ color: '#a8b0be', side: THREE.DoubleSide }), 0, 0.055, 0, moldG, NC);
  cyl(R * 0.95, R * 0.95, 0.012, MET, 0, 0.006, 0, moldG, 32);
  add(new THREE.TorusGeometry(R, 0.012, 6, 36), M('#d8dce6'), 0, 0.11, 0, moldG, NC).rotation.x = Math.PI / 2;
  add(box(0.12, 0.03, 0.04), M('#d8dce6'), R + 0.05, 0.1, 0, moldG, NC);     // petite anse
  const caramel = cyl(R * 0.93, R * 0.93, 0.01, toon({ color: '#e0902a' }), 0, 0.017, 0, assy, 32);
  const caramelMat = caramel.material;
  const apples = [], appleMats = [];
  const AP = [[0, 0]]; for (let i = 0; i < 8; i++) AP.push([Math.cos((i / 8) * Math.PI * 2) * 0.21, Math.sin((i / 8) * Math.PI * 2) * 0.21]);
  AP.forEach(([x, z], i) => { const m = toon({ color: '#e8b04a' }); const b = ball(0.088, m, x, 0.06, z, assy, 1, 0.62, 1); appleMats.push(m); apples.push(b); ball(0.03, BASIC('#fff2c0', { transparent: true, opacity: 0.8 }), x - 0.03, 0.095, z - 0.03, b, 1, 0.7, 1).scale.set(1, 0.5, 1); });
  const bubs = []; for (let i = 0; i < 7; i++) { const a = i * 2.3; bubs.push(ball(0.028, BASIC('#ffd36a'), Math.cos(a) * (0.12 + 0.17 * ((i * 37) % 10) / 10), 0.045, Math.sin(a) * (0.12 + 0.17 * ((i * 53) % 10) / 10), assy)); }
  const pateG = grp(0, 0.125, 0, assy);
  const pateMat = toon({ color: '#ecc57a' });
  cyl(R * 0.99, R * 0.99, 0.035, pateMat, 0, 0, 0, pateG, 32); cyl(R * 0.9, R * 0.9, 0.012, toon({ color: '#f4d894' }), 0, 0.022, 0, pateG, 32);
  for (let i = 0; i < 4; i++) { const s = add(box(0.2, 0.012, 0.018), M('#b8782e'), (i - 1.5) * 0.14, 0.032, (i % 2 ? 0.07 : -0.07), pateG, NC); s.rotation.y = 0.5; }
  const plateOnG = grp(0, 0.152, 0, assy); // le plat bleu posé sur le moule
  const plateParts = (g, pr) => { cyl(pr, pr * 0.97, 0.03, M('#f2f6ff'), 0, 0, 0, g, 36); cyl(pr * 0.9, pr * 0.9, 0.034, M('#2a6fd8'), 0, 0.002, 0, g, 36); cyl(pr * 0.62, pr * 0.62, 0.037, M('#3f8ae8'), 0, 0.004, 0, g, 36); };
  plateParts(plateOnG, 0.52 / SC);

  // plat bleu libre (le plant) : S.plate = [x, y, z, tilt, yaw]
  const plateF = grp(0, 0, 0); const plateIn = grp(0, 0, 0, plateF); plateParts(plateIn, 0.52); plateF.visible = false;

  // =================================================================== coupe de la tarte (S.slab = [x, y, z, flip, sugar, cook, crisp])
  const slab = grp(0, 0, 0); slab.visible = false;
  const sp = grp(0, 0, 0, slab);                     // pivot au centre
  const SW = 1.15, SD = 0.5;
  const slCar = add(box(SW, 0.11, SD), toon({ color: '#f6efe0' }), 0, -0.2, 0, sp, NC);
  const slCarMat = slCar.material;
  const slApples = [], slAppleMats = [];
  for (let i = 0; i < 5; i++) { const m = toon({ color: '#e8b04a' }); const b = ball(0.115, m, -0.46 + i * 0.23, -0.05, 0.06, sp, 1, 1.0, 1.2); slApples.push(b); slAppleMats.push(m); }
  const slGap = add(box(SW, 0.05, SD * 0.96), M('#3a2a30'), 0, 0.075, 0, sp, NC);
  const slPateMat = toon({ color: '#f0d9a0' });
  add(box(SW, 0.15, SD), slPateMat, 0, 0.17, 0, sp, NC);
  const slCrust = []; for (let i = 0; i < 9; i++) { const m = ball(0.07, slPateMat, -0.5 + i * 0.125, 0.25, 0.1, sp, 1.4, 0.45, 1.7); slCrust.push(m); }
  const jus = []; for (let i = 0; i < 6; i++) jus.push(ball(0.03, BASIC('#ffc050'), -0.5 + i * 0.2, -0.13, 0.26, sp));
  add(box(SW + 0.06, 0.03, SD + 0.06), M('#c8c8d0'), 0, -0.27, 0, sp, NC);       // fond du moule en métal
  add(box(0.03, 0.54, SD + 0.06), M('#c8c8d0'), -SW / 2 - 0.02, 0, 0, sp, NC); add(box(0.03, 0.54, SD + 0.06), M('#c8c8d0'), SW / 2 + 0.02, 0, 0, sp, NC);

  // =================================================================== poêle d'oignons (S.pan = [x, y, z, cook])
  const pan = grp(0, 0, 0); pan.visible = false;
  cyl(0.27, 0.24, 0.05, M('#2a2630'), 0, 0.03, 0, pan, 28); add(box(0.4, 0.035, 0.06), M('#2a2630'), 0.46, 0.05, 0, pan, NC);
  const butter = cyl(0.23, 0.23, 0.01, toon({ color: '#f2d060' }), 0, 0.056, 0, pan, 28);
  const onionMats = [];
  for (let i = 0; i < 12; i++) { const a = i * 2.4, rr = 0.03 + 0.17 * (((i * 7) % 11) / 11); const m = toon({ color: '#f4ecd0' }); const t = add(new THREE.TorusGeometry(0.05 + (i % 3) * 0.012, 0.014, 6, 14), m, Math.cos(a) * rr, 0.075, Math.sin(a) * rr, pan, NC); t.rotation.x = Math.PI / 2; t.rotation.z = a; onionMats.push(m); }

  // =================================================================== une de journal (S.paper = [x, y, z, rot, scale, variant, tilt]) + affiches (S.posters)
  const drawTart = (x, cx, cy, r, flipped) => { x.fillStyle = '#c9ccd6'; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); x.strokeStyle = '#271925'; x.lineWidth = 5; x.stroke(); x.fillStyle = flipped ? '#e0932f' : '#ecc57a'; x.beginPath(); x.arc(cx, cy, r * 0.86, 0, 7); x.fill();
    if (flipped) { x.fillStyle = '#b8601a'; for (let i = 0; i < 8; i++) { x.beginPath(); x.arc(cx + Math.cos(i * 0.785) * r * 0.5, cy + Math.sin(i * 0.785) * r * 0.5, r * 0.22, 0, 7); x.fill(); } x.fillStyle = '#ffe9a8'; for (let i = 0; i < 8; i++) { x.beginPath(); x.arc(cx + Math.cos(i * 0.785) * r * 0.5 - 5, cy + Math.sin(i * 0.785) * r * 0.5 - 5, r * 0.06, 0, 7); x.fill(); } }
    else { x.strokeStyle = '#b8782e'; x.lineWidth = 6; for (let i = -1; i <= 1; i++) { x.beginPath(); x.moveTo(cx - r * 0.5, cy + i * r * 0.28); x.lineTo(cx + r * 0.5, cy + i * r * 0.28); x.stroke(); } } };
  const paperT = (variant) => cv(512, 760, (x, w, h) => {
    x.fillStyle = '#f6efd8'; x.fillRect(0, 0, w, h); x.strokeStyle = '#271925'; x.lineWidth = 8; x.strokeRect(6, 6, w - 12, h - 12);
    x.fillStyle = '#271925'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 54px Georgia, serif'; x.fillText('LA GAZETTE', w / 2, 58); x.fillRect(24, 96, w - 48, 5);
    x.font = '900 86px Montserrat, Impact, sans-serif';
    if (variant === 0) { x.fillStyle = '#c8301f'; x.fillText('LA TARTE', w / 2, 178); x.fillStyle = '#271925'; x.fillText('QUI DORT', w / 2, 262); x.fillText('SUR LE DOS', w / 2, 346); x.fillStyle = '#d9d2bc'; x.fillRect(60, 400, w - 120, 270); drawTart(x, w / 2, 535, 118, false); x.fillStyle = '#271925'; x.font = '700 28px Georgia, serif'; x.fillText('Photo : A. (gazette)', w / 2, 700); }
    else { x.fillStyle = '#271925'; x.fillText('Pardon,', w / 2, 200); x.fillStyle = '#c8301f'; x.fillText('Rosalie.', w / 2, 300); x.fillStyle = '#d9d2bc'; x.fillRect(60, 380, w - 120, 290); drawTart(x, w / 2, 525, 125, true); x.fillStyle = '#271925'; x.font = '700 28px Georgia, serif'; x.fillText('la meilleure tarte d’hiver', w / 2, 704); }
  });
  const papers = [0, 1].map((v) => { const g = grp(0, 0, 0); g.visible = false; add(new THREE.PlaneGeometry(0.62, 0.92), new THREE.MeshBasicMaterial({ map: P.tex(paperT(v)), side: THREE.DoubleSide, fog: false }), 0, 0, 0, g, NC); return g; });
  const posters = [];
  { const pt = cv(256, 380, (x, w, h) => { x.fillStyle = '#f6efd8'; x.fillRect(0, 0, w, h); x.strokeStyle = '#271925'; x.lineWidth = 6; x.strokeRect(4, 4, w - 8, h - 8); x.fillStyle = '#c8301f'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 46px Montserrat, Impact, sans-serif'; x.fillText('LA TARTE', w / 2, 52); x.fillStyle = '#271925'; x.fillText('QUI DORT', w / 2, 104); x.fillText('SUR LE DOS', w / 2, 156); drawTart(x, w / 2, 270, 70, false); });
    const pm = new THREE.MeshBasicMaterial({ map: P.tex(pt), fog: false });
    const PP = [[-3.4, 1.55, 2.38, 0.04], [3.3, 1.45, 2.38, -0.05], [-3.4, 1.0, 2.38, 0.0], [3.3, 2.0, 2.38, 0.06]];
    PP.forEach(([x, y, z, rz]) => { const m = add(new THREE.PlaneGeometry(0.5, 0.74), pm, x, y, z, world, NC); m.rotation.z = rz; m.visible = false; posters.push(m); }); }
  // la serviette qui glisse (S.napkin = [x, y, z, rotZ, rotX])
  const napkin = grp(0, 0, 0); add(box(0.5, 0.03, 0.4), M('#ffffff'), 0, 0, 0, napkin, NC); add(box(0.5, 0.032, 0.05), M('#c8301f'), 0, 0.002, 0.12, napkin, NC); napkin.visible = false;
  // des tartes et des pommes décoratives sur le comptoir de Rosalie
  { const ct = [-1.8, 0.85, -3.2]; for (let i = 0; i < 4; i++) { const m = toon({ color: ['#e0452a', '#e8b030', '#c8d84a', '#e0452a'][i] }); ball(0.075, m, ct[0] + 0.5 + i * 0.12, 0.93, -2.9 + (i % 2) * 0.1, world); }
    cyl(0.22, 0.2, 0.09, toon({ color: '#d8a050' }), -3.15, 0.9, -2.9, world, 20); cyl(0.2, 0.2, 0.012, toon({ color: '#b8601a' }), -3.15, 0.95, -2.9, world, 20); }

  const ST = (S = {}, f = 0) => {
    A.state(S, f);
    // moule
    const T = S.tin; tin.visible = !!T;
    if (T) {
      tin.position.set(T[0], T[1] + 0.06 * SC + (T[7] || 0) + 0.19 * (T[3] || 0), T[2]); assy.rotation.z = Math.PI * (T[3] || 0); moldG.position.y = -(T[4] || 0) * 0.75; plateOnG.visible = (T[5] || 0) > 0;
      const ap = S.apples ?? 0, cook = S.cook ?? 0, sug = S.sugar ?? 1, flipped = (T[3] || 0) > 0.5;
      apples.forEach((a, i) => { const k = clamp(ap - i); a.visible = k > 0; a.position.y = 0.06 + (1 - k) * 0.45; appleMats[i].color.set(mix('#f2e08a', '#d0781e', cook)); });
      const sugC = sug < 0.5 ? mix('#f6efe0', '#f0c860', sug * 2) : mix('#f0c860', '#c8761a', (sug - 0.5) * 2);
      caramelMat.color.set(sugC); caramel.visible = !flipped;
      const pa = S.pate ?? 0; pateG.visible = pa > 0; pateG.position.y = 0.125 + (1 - clamp(pa)) * 0.5;
      const bu = S.bub ?? 0; bubs.forEach((b, i) => { b.visible = bu > 0 && !flipped; const s = 0.5 + bu * (0.7 + 0.7 * Math.abs(Math.sin(f * 0.35 + i * 1.9))); b.scale.setScalar(s); b.position.y = 0.04 + 0.025 * s; });
      moldG.visible = (T[4] || 0) < 0.95;
    }
    // flamme
    const fl = S.flame ?? 0; flameG.visible = fl > 0; if (fl > 0) { flameCones.forEach((c, i) => { c.scale.set(1, fl * (0.8 + 0.4 * Math.sin(f * 0.9 + i * 1.7)), 1); c.position.y = 0.03 + 0.07 * fl; }); flameL.intensity = 4 * fl; }
    // plat libre
    const PF = S.plate; plateF.visible = !!PF; if (PF) { plateF.position.set(PF[0], PF[1], PF[2]); plateF.rotation.set(PF[3] || 0, PF[4] || 0, PF[5] || 0); }
    // coupe
    const SL = S.slab; slab.visible = !!SL;
    if (SL) {
      slab.position.set(SL[0], SL[1] + (SL[7] || 0), SL[2]); sp.rotation.z = Math.PI * (SL[3] || 0);
      const sug = SL[4] ?? 1, cook = SL[5] ?? 1, crisp = SL[6] ?? 1;
      slCarMat.color.set(sug < 0.5 ? mix('#f6efe0', '#f0c860', sug * 2) : mix('#f0c860', '#c8761a', (sug - 0.5) * 2));
      slAppleMats.forEach((m) => m.color.set(mix('#f2e08a', '#d0781e', cook))); slPateMat.color.set(mix('#f2dca6', '#d89a3e', crisp));
      jus.forEach((j, i) => { j.visible = (S.bub ?? 0) > 0; j.position.y = -0.14 + 0.03 * Math.abs(Math.sin(f * 0.3 + i * 2)); j.scale.setScalar(0.6 + 0.6 * Math.abs(Math.sin(f * 0.37 + i * 1.3))); });
    }
    // poêle
    const PN = S.pan; pan.visible = !!PN; if (PN) { pan.position.set(PN[0], PN[1], PN[2]); onionMats.forEach((m) => m.color.set(mix('#f4ecd0', '#c8861c', PN[3] ?? 0))); }
    // journaux et affiches
    papers.forEach((g, i) => { const P_ = S.paper; const on = P_ && (P_[5] || 0) === i; g.visible = !!on; if (on) { g.position.set(P_[0], P_[1], P_[2]); g.rotation.set(P_[6] || 0, 0, P_[3] || 0); g.scale.setScalar(P_[4] ?? 1); } });
    posters.forEach((m, i) => { m.visible = (S.posters ?? 0) > i; });
    // serviette
    const NP = S.napkin; napkin.visible = !!NP; if (NP) { napkin.position.set(NP[0], NP[1], NP[2]); napkin.rotation.set(NP[4] || 0, 0, NP[3] || 0); }
    // four
    ovDoor.rotation.x = Math.PI / 2 * clamp(S.oven ?? 0) * 0.98; ovLight.intensity = 6 * (0.6 + 0.4 * clamp(S.oven ?? 0));
  };
  return { DECK: 0, clouds: [], state: ST, onLight: () => {}, SPOTS: A.SPOTS };
}
