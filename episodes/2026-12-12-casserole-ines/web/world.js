// Monde de « La casserole d'Inès » (Vie quotidienne) : l'intérieur d'un refuge de montagne en bois (interieur.js, style taverne, nuit dehors)
// + une scène de démonstration bleue (x ~ 40) pour l'explication (chaleur qui fuit, seau percé, couvertures, thermos).
// Animé par S : blank (0..3 couvertures sur la casserole d'Inès), lift (0..1 la dernière couverture se soulève), hat (0..1 bonnet), lidUp (0..1), rice (riz visible),
// flameI / flameH (flammes d'Inès / d'Hugo), knobI / knobH (bouton tourné), gaugeI / gaugeH (niveau des bouteilles), stoveH (0..1 réchaud rouge posé),
// chrono (0..1), menu (0..1), rattle (couvercle qui tremble), lampes.
// Démo : dBlank (0..3), orbs {mode 'leak'|'trap'|'off', t}, bucket (0..1), flask (0..1), steam.
import { loadModels } from '../models.js';
import { buildInterieur } from '../library/interieur.js';
export const DECK = 0;
export const TABLE_Y = 1.0;
export const INES = [-0.9, 0.25], HUGO = [1.7, 0.25], DEMO = [40, 0, 0];
export const BLANKS = ['#e0642a', '#2f7ae0', '#f2c230'];   // orange, bleu, jaune moutarde
export async function buildWorld(ctx) {
  const { THREE, P, world, add, box, toon } = ctx;
  const NC = { cast: false };
  const MK = await loadModels(ctx);
  const M = (c, o = {}) => toon({ color: c, ...o });
  const BAS = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const grp = (x, y, z, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const cyl = (rt, rb, h, mat, x, y, z, parent, seg = 16, o = {}) => add(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z, parent, o);
  const sph = (r, mat, x, y, z, parent, o = {}) => add(new THREE.SphereGeometry(r, 14, 10), mat, x, y, z, parent, o);
  const FONT = '900 SZpx Montserrat, "DejaVu Sans", sans-serif';
  const font = (s) => FONT.replace('SZ', s);

  // ================= le refuge =================
  const R = buildInterieur(ctx, MK, { style: 'taverne', seed: 77, dehors: 'nuit', murs: { haut: '#7fb8c4', bas: '#6a4228', liseré: '#e8c070' } });
  const room = R.group;
  const put = (n, x, z, op) => R.put(n, x, z, op);
  // la grande table du refuge (fait main) où se passe toute la scène
  const wood = M('#8a5a32'), top = M('#b87a42');
  add(box(5.6, 0.1, 1.2), top, 0.2, TABLE_Y - 0.05, 0.25, room, NC);
  for (const [x, z] of [[-2.4, -0.25], [2.8, -0.25], [-2.4, 0.75], [2.8, 0.75]]) add(box(0.14, TABLE_Y - 0.1, 0.14), wood, x, (TABLE_Y - 0.1) / 2, z, room, NC);
  add(box(5.4, 0.12, 0.05), wood, 0.2, TABLE_Y - 0.16, 0.86, room, NC);
  // bancs, sacs, gamelles, lanternes : un refuge qui vit
  put('donjon/stool', -3.0, 1.9, { s: 1.1 }); put('donjon/stool', 3.6, 1.8, { s: 1.1 });
  put('donjon/candle_triple', 0.3, 0.8, { y: TABLE_Y, s: 0.3 });
  put('cuisine/bowl', 0.9, 0.7, { y: TABLE_Y, s: 0.8 }); put('cuisine/plate', -0.2, 0.75, { y: TABLE_Y, s: 0.9 }); put('donjon/candle_lit', 2.8, 0.7, { y: TABLE_Y, s: 0.8 });
  put('cuisine/crate_potatoes', -4.1, -0.5, { s: 0.6 }); put('cuisine/crate_onions', -4.1, -1.3, { s: 0.6 }); put('donjon/barrel_small', 4.5, 2.4, { s: 0.9 });
  put('meubles/rug_rectangle_stripes_A', 0.2, 2.3, { s: 1.6 });
  // la porte du refuge (mur de droite) et son menu
  const door = grp(4.88, 0, -0.9, room);
  add(box(0.12, 2.15, 1.2), M('#5a3a22'), 0, 1.07, 0, door); add(box(0.16, 0.08, 1.3), M('#3a2416'), 0, 2.18, 0, door, NC);
  for (const y of [0.5, 1.1, 1.7]) add(box(0.14, 0.05, 1.1), M('#6c4528'), -0.01, y, 0, door, NC);
  sph(0.05, M('#d8a838'), -0.1, 1.05, 0.45, door, NC);
  const menuT = P.tex(cv(256, 320, (g, w, h) => { g.fillStyle = '#f7f0dc'; g.fillRect(0, 0, w, h); g.strokeStyle = '#7a5a30'; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#271925'; g.textAlign = 'center'; g.font = font(30); g.fillText('CE SOIR', w / 2, 62); g.fillStyle = '#d8321f'; g.font = font(44); g.fillText('SOUPE', w / 2, 140); g.fillText('DE', w / 2, 192); g.fillText('COUETTE', w / 2, 244);
    g.fillStyle = '#271925'; g.font = font(40); g.fillText('☺', w / 2, 296); }), 1, 1);
  const menu = grp(-0.09, 1.35, 0, door); const sheet = add(new THREE.PlaneGeometry(0.62, 0.78), toon({ map: menuT, side: THREE.DoubleSide }), 0, 0, 0, menu, NC); sheet.rotation.y = -Math.PI / 2;
  sph(0.04, M('#d8321f'), -0.03, 0.33, 0, menu, NC);

  // ================= la casserole d'Inès =================
  const IX = INES[0], IZ = INES[1], TY = TABLE_Y;
  const stoveI = grp(IX, TY, IZ, room);
  cyl(0.3, 0.32, 0.12, M('#6a707a'), 0, 0.06, 0, stoveI); cyl(0.2, 0.2, 0.03, M('#2b2f36'), 0, 0.13, 0, stoveI);
  for (let i = 0; i < 3; i++) { const a = i * 2.094; add(box(0.28, 0.03, 0.04), M('#3a3f48'), Math.cos(a) * 0.1, 0.16, Math.sin(a) * 0.1, stoveI, NC).rotation.y = -a; }
  const knobI = grp(0.0, 0.07, 0.34, stoveI); add(box(0.05, 0.05, 0.05), M('#d8321f'), 0, 0, 0, knobI, NC); cyl(0.05, 0.05, 0.05, M('#d8321f'), 0, 0, 0.0, knobI, 12, NC).rotation.x = Math.PI / 2;
  add(box(0.012, 0.09, 0.012), M('#fff6e0'), 0, 0.05, 0.03, knobI, NC);
  const flameI = grp(0, 0.15, 0, stoveI); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; const c = add(new THREE.ConeGeometry(0.018, 0.075, 5), BAS(i % 2 ? '#7ad0ff' : '#3a8ae8'), Math.cos(a) * 0.12, 0.03, Math.sin(a) * 0.12, flameI, NC); c.userData.i = i; }
  // la bouteille de gaz d'Inès (minuscule) et sa jauge
  const bottleI = grp(IX - 0.55, TY, IZ + 0.1, room);
  cyl(0.085, 0.085, 0.2, M('#4a9a5a'), 0, 0.1, 0, bottleI); sph(0.085, M('#4a9a5a'), 0, 0.2, 0, bottleI, NC); cyl(0.025, 0.025, 0.05, M('#c8c8d0'), 0, 0.3, 0, bottleI, 8, NC);
  const gaugeBgI = add(box(0.05, 0.2, 0.012), M('#f4f0e6'), 0, 0.12, 0.088, bottleI, NC); const gaugeI = add(box(0.036, 0.19, 0.014), BAS('#e8a020'), 0, 0.12, 0.092, bottleI, NC);
  const potI = grp(IX, TY + 0.16, IZ, room);
  const steel = M('#c9ced6'), steelD = M('#8a909a');
  cyl(0.19, 0.19, 0.22, steel, 0, 0.11, 0, potI); add(box(0.12, 0.03, 0.03), steelD, 0.22, 0.17, 0, potI, NC); add(box(0.12, 0.03, 0.03), steelD, -0.22, 0.17, 0, potI, NC);
  const riceI = cyl(0.17, 0.17, 0.02, M('#fbf7ea'), 0, 0.2, 0, potI, 14, NC); riceI.visible = false;
  const lidI = grp(0, 0.22, 0, potI); cyl(0.2, 0.2, 0.025, steelD, 0, 0.01, 0, lidI); sph(0.04, M('#3a2a22'), 0, 0.06, 0, lidI, NC);
  // couvertures (3) + bonnet
  const wraps = BLANKS.map((c, i) => { const g = grp(0, 0.11 + i * 0.015, 0, potI); const rr = 0.26 + i * 0.055, hh = 0.3 + i * 0.07;
    const m = M(c); cyl(rr, rr + 0.02, hh, m, 0, 0, 0, g, 18); const band = cyl(rr + 0.005, rr + 0.025, 0.05, M(i === 1 ? '#c8dcff' : '#fff0d0'), 0, 0.05, 0, g, 18, NC);
    sph(rr * 0.82, m, 0, hh / 2 - 0.02, 0, g, NC).scale.y = 0.35; g.visible = false; return { g, hh, rr }; });
  const hat = grp(0, 0.75, 0, potI); const hm = M('#e8488a'); const dome = sph(0.3, hm, 0, 0.05, 0, hat); dome.scale.set(1, 0.78, 1);
  const cuff = add(new THREE.TorusGeometry(0.27, 0.07, 8, 20), M('#fff0f4'), 0, -0.08, 0, hat, NC); cuff.rotation.x = Math.PI / 2; sph(0.09, M('#fff0f4'), 0, 0.31, 0, hat, NC); hat.visible = false;

  // ================= le réchaud rouge d'Hugo =================
  const HX = HUGO[0], HZ = HUGO[1];
  const stoveH = grp(HX, TY, HZ, room);
  add(box(1.1, 0.3, 0.74), M('#d8321f'), 0, 0.15, 0, stoveH); add(box(1.14, 0.04, 0.78), M('#8a1a14'), 0, 0.32, 0, stoveH, NC);
  for (const x of [-0.27, 0.27]) { cyl(0.2, 0.2, 0.025, M('#2b2f36'), x, 0.35, 0, stoveH, 16, NC); add(box(0.42, 0.04, 0.05), M('#3a3f48'), x, 0.39, 0, stoveH, NC); add(box(0.05, 0.04, 0.42), M('#3a3f48'), x, 0.39, 0, stoveH, NC); }
  const knobH = grp(0.27, 0.17, 0.38, stoveH); cyl(0.07, 0.07, 0.06, M('#f2f2f2'), 0, 0, 0, knobH, 12, NC).rotation.x = Math.PI / 2; add(box(0.014, 0.1, 0.014), M('#271925'), 0, 0.05, 0.035, knobH, NC);
  cyl(0.06, 0.06, 0.06, M('#f2f2f2'), -0.27, 0.17, 0.38, stoveH, 12, NC).rotation.x = Math.PI / 2;
  const flameH = grp(0, 0.37, 0, stoveH); for (const x of [-0.27, 0.27]) for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; add(new THREE.ConeGeometry(0.03, 0.14, 5), BAS(i % 2 ? '#ffb020' : '#ff5a20'), x + Math.cos(a) * 0.14, 0.05, Math.sin(a) * 0.14, flameH, NC); }
  const potH = grp(0.27, 0.4, 0, stoveH); cyl(0.2, 0.2, 0.26, M('#d0d4da'), 0, 0.13, 0, potH); const lidH = grp(0, 0.27, 0, potH); cyl(0.21, 0.21, 0.03, M('#8a909a'), 0, 0.015, 0, lidH); sph(0.04, M('#3a2a22'), 0, 0.06, 0, lidH, NC);
  const rawH = cyl(0.18, 0.18, 0.02, M('#e8e0c0'), 0, 0.25, 0, potH, 14, NC); rawH.visible = false;
  for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 0.03 + (i % 5) * 0.028; const g = sph(0.018, M('#f7f0d4'), Math.cos(a) * r, 0.27, Math.sin(a) * r, potH, NC); g.scale.set(1.8, 0.8, 0.8); g.userData.raw = true; g.visible = false; }
  const bottleH = grp(HX + 0.95, TY, HZ + 0.1, room);
  cyl(0.15, 0.15, 0.5, M('#e8e8ee'), 0, 0.25, 0, bottleH); sph(0.15, M('#e8e8ee'), 0, 0.5, 0, bottleH, NC); cyl(0.045, 0.045, 0.1, M('#c8c8d0'), 0, 0.66, 0, bottleH, 8, NC); cyl(0.153, 0.153, 0.12, M('#d8321f'), 0, 0.1, 0, bottleH, 16, NC);
  add(box(0.07, 0.4, 0.012), M('#f4f0e6'), 0, 0.28, 0.15, bottleH, NC); const gaugeH = add(box(0.05, 0.38, 0.014), BAS('#e8a020'), 0, 0.28, 0.154, bottleH, NC);
  // le chronomètre (posé par Hugo)
  const chrT = P.tex(cv(256, 256, (g, w, h) => { g.fillStyle = '#fff8e8'; g.beginPath(); g.arc(128, 128, 118, 0, 7); g.fill(); g.strokeStyle = '#271925'; g.lineWidth = 10; g.stroke();
    g.fillStyle = '#271925'; g.font = font(70); g.textAlign = 'center'; g.fillText('10:00', 128, 150); g.fillStyle = '#d8321f'; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.beginPath(); g.arc(128 + Math.sin(a) * 100, 128 - Math.cos(a) * 100, 6, 0, 7); g.fill(); } }), 1, 1);
  const chrono = grp(0.55, TY, 0.55, room); cyl(0.2, 0.2, 0.06, M('#d8a838'), 0, 0.03, 0, chrono); const face = add(new THREE.CircleGeometry(0.17, 24), toon({ map: chrT }), 0, 0.064, 0, chrono, NC); face.rotation.x = -Math.PI / 2; cyl(0.03, 0.03, 0.06, M('#d8a838'), 0, 0.08, -0.2, chrono, 8, NC); chrono.visible = false;

  // ================= la scène de démonstration (bleue) =================
  const D = grp(DEMO[0], 0, DEMO[2]);
  const floorT = P.tex(cv(128, 128, (g, w, h) => { g.fillStyle = '#243a78'; g.fillRect(0, 0, w, h); g.fillStyle = '#2c4690'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) g.fillRect(i * 32, j * 32, 32, 32); }), 6, 6);
  add(new THREE.PlaneGeometry(40, 30), toon({ map: floorT }), 0, 0, 0, D, NC).rotation.x = -Math.PI / 2;
  add(new THREE.PlaneGeometry(40, 16), M('#7a9af0'), 0, 8, -4.2, D, NC);
  add(box(5.4, 0.16, 1.8), M('#d9a35e'), 0, 0.68, 0.3, D); for (const x of [-2.4, 2.4]) add(box(0.2, 0.6, 0.2), M('#8a5a32'), x, 0.3, 0.3, D, NC);
  const DY = 0.76;
  const dPot = grp(-1.0, DY, 0.3, D); const dpotBody = cyl(0.3, 0.3, 0.36, M('#e0e4ea'), 0, 0.18, 0, dPot); cyl(0.31, 0.31, 0.04, M('#8a909a'), 0, 0.37, 0, dPot, 16, NC); add(box(0.2, 0.04, 0.04), M('#8a909a'), 0.34, 0.3, 0, dPot, NC); add(box(0.2, 0.04, 0.04), M('#8a909a'), -0.34, 0.3, 0, dPot, NC);
  const dGlow = sph(0.3, BAS('#ff7a30', { transparent: true, opacity: 0.35 }), 0, 0.2, 0, dPot, NC); dGlow.scale.set(1.1, 0.9, 1.1); dGlow.userData.ndSkip = true;
  const dWraps = BLANKS.map((c, i) => { const g = grp(0, 0.17, 0, dPot); const rr = 0.38 + i * 0.07, hh = 0.42 + i * 0.07; cyl(rr, rr + 0.02, hh, M(c), 0, 0, 0, g, 18); sph(rr * 0.82, M(c), 0, hh / 2 - 0.02, 0, g, NC).scale.y = 0.35; g.visible = false; return g; });
  const orbs = []; for (let i = 0; i < 22; i++) { const o = sph(0.045, BAS('#ff8a30'), 0, 0, 0, D, NC); o.visible = false; o.userData.ndSkip = true; orbs.push(o); }
  const bucket = grp(1.9, DY, 0.3, D); cyl(0.4, 0.3, 0.55, M('#8a909a'), 0, 0.275, 0, bucket); cyl(0.36, 0.26, 0.02, M('#2a3a6a'), 0, 0.5, 0, bucket, 16, NC); const handle = add(new THREE.TorusGeometry(0.34, 0.025, 6, 20, Math.PI), M('#3a3f48'), 0, 0.55, 0, bucket, NC);
  for (let i = 0; i < 5; i++) { const a = -0.9 + i * 0.45; sph(0.045, M('#271925'), Math.sin(a) * 0.37, 0.1 + (i % 2) * 0.16, Math.cos(a) * 0.37, bucket, NC).scale.z = 0.4; }
  const drops = []; for (let i = 0; i < 30; i++) { const d = sph(0.035, BAS('#6ac8ff'), 0, 0, 0, D, NC); d.visible = false; d.userData.ndSkip = true; drops.push(d); }
  const flask = grp(1.0, DY, 0.5, D); cyl(0.2, 0.2, 0.7, M('#d8321f'), 0, 0.35, 0, flask); cyl(0.2, 0.2, 0.05, M('#c9ced6'), 0, 0.7, 0, flask, 16, NC); cyl(0.16, 0.2, 0.14, M('#3a3f48'), 0, 0.78, 0, flask, 16, NC); flask.visible = false;
  D.visible = true;

  // ================= état =================
  const smooth = (t) => t * t * (3 - 2 * t);
  const state = (S, f) => {
    R.state(S, f);
    const k = (v, d = 0) => (v === undefined ? d : v);
    // casserole d'Inès
    knobI.rotation.z = -k(S.knobI) * 1.6;
    flameI.visible = k(S.flameI) > 0.01; flameI.children.forEach((c, i) => { const fl = 1 + 0.25 * Math.sin(f * 1.3 + i * 1.7); c.scale.set(1, S.flameI * fl, 1); c.position.y = 0.03 + (S.flameI * fl * 0.0375) - 0.0375 + 0.0375; });
    const gI = Math.max(0.02, k(S.gaugeI, 1)); gaugeI.scale.y = gI; gaugeI.position.y = 0.12 - 0.095 * (1 - gI);
    wraps.forEach((w, i) => { const t = Math.max(0, Math.min(1, k(S.blank) - i)); w.g.visible = t > 0.01; const e = smooth(t), over = t > 0 && t < 1 ? 1 + 0.18 * Math.sin(t * 3.14) : 1;
      w.g.scale.set((1.5 - 0.5 * e) * over, Math.max(0.05, e), (1.5 - 0.5 * e) * over);
      let lift = 0; if (i === 2) lift = k(S.lift); w.g.position.y = 0.11 + i * 0.015 + lift * 0.25; w.g.rotation.z = lift * 0.6; w.g.position.x = lift * 0.75; if (i === 2 && lift > 0.99) w.g.visible = false; });
    hat.visible = k(S.hat) > 0.01; hat.scale.setScalar(Math.max(0.01, smooth(k(S.hat)))); hat.position.y = 0.75 + (1 - smooth(k(S.hat))) * 0.5;
    lidI.position.y = 0.22 + k(S.lidUp) * 0.28 + (k(S.rattle) ? 0.012 * Math.abs(Math.sin(f * 1.7)) : 0); lidI.rotation.z = k(S.lidUp) * 0.9 + (k(S.rattle) ? 0.05 * Math.sin(f * 2.1) : 0); lidI.position.x = k(S.lidUp) * 0.22;
    riceI.visible = !!S.rice;
    // Hugo
    stoveH.visible = k(S.stoveH) > 0.01; stoveH.scale.setScalar(Math.max(0.01, smooth(k(S.stoveH)))); stoveH.position.y = TY + (1 - smooth(k(S.stoveH))) * 0.3;
    knobH.rotation.z = -k(S.knobH) * 1.6;
    flameH.visible = k(S.flameH) > 0.01; flameH.children.forEach((c, i) => { const fl = 1 + 0.35 * Math.sin(f * 1.7 + i * 2.1); c.scale.set(1, S.flameH * fl, 1); });
    const gH = Math.max(0.01, k(S.gaugeH, 1)); gaugeH.scale.y = gH; gaugeH.position.y = 0.28 - 0.19 * (1 - gH);
    lidH.position.y = 0.27 + k(S.lidHUp) * 0.3; lidH.rotation.z = k(S.lidHUp) * 0.9; lidH.position.x = k(S.lidHUp) * 0.25;
    rawH.visible = !!S.rawH; potH.children.forEach((c) => { if (c.userData.raw) c.visible = !!S.rawH; });
    bottleH.visible = k(S.stoveH) > 0.01;
    chrono.visible = k(S.chrono) > 0.01; chrono.scale.setScalar(Math.max(0.01, smooth(k(S.chrono))));
    menu.visible = k(S.menu) > 0.01; menu.scale.setScalar(Math.max(0.01, smooth(k(S.menu))));
    // démo
    dWraps.forEach((g, i) => { const t = Math.max(0, Math.min(1, k(S.dBlank) - i)); g.visible = t > 0.01; const e = smooth(t); g.scale.set(1.4 - 0.4 * e, Math.max(0.05, e), 1.4 - 0.4 * e); });
    dGlow.visible = !!S.dGlow; dGlow.material.opacity = 0.3 + 0.1 * Math.sin(f * 0.3);
    const mode = S.orbs || 'off';
    orbs.forEach((o, i) => { o.visible = mode !== 'off'; if (mode === 'off') return;
      const a = i / orbs.length * 6.283 + (i % 3) * 0.2, ph = ((f * 0.022 + i * 0.137) % 1);
      if (mode === 'leak') { const rr = 0.3 + ph * 1.3; o.position.set(-1.0 + Math.cos(a) * rr, DY + 0.2 + Math.sin(a * 2) * 0.12 + ph * 0.5, 0.3 + Math.sin(a) * rr); o.material.color.set(ph < 0.5 ? '#ff8a30' : '#7ab8ff'); o.scale.setScalar(1 - ph * 0.5); }
      else { const rr = 0.46 + 0.1 * Math.abs(Math.sin(f * 0.17 + i)) * 0.0 + (ph < 0.5 ? ph : 1 - ph) * 0.14; o.position.set(-1.0 + Math.cos(a) * (0.3 + (ph < 0.5 ? ph : 1 - ph) * 0.12), DY + 0.1 + ((i * 0.37) % 1) * 0.35, 0.3 + Math.sin(a) * (0.3 + (ph < 0.5 ? ph : 1 - ph) * 0.12)); o.material.color.set('#ff8a30'); o.scale.setScalar(1); } });
    bucket.visible = k(S.bucket) > 0.01;
    drops.forEach((d, i) => { const on = S.bucket > 0.5; d.visible = on; if (!on) return; const hole = i % 5, a = -0.9 + hole * 0.45, ph = ((f * 0.03 + i * 0.173) % 1), y0 = 0.1 + (hole % 2) * 0.16;
      d.position.set(1.9 + Math.sin(a) * (0.37 + ph * 0.5), DY + y0 - ph * ph * 0.7 + 0.0, 0.3 + Math.cos(a) * (0.37 + ph * 0.5)); d.scale.setScalar(1 - ph * 0.3); });
    flask.visible = k(S.flask) > 0.01; flask.scale.setScalar(Math.max(0.01, smooth(k(S.flask))));
  };
  return { DECK: 0, clouds: [], state, onLight: () => {}, SPOTS: R.SPOTS };
}
