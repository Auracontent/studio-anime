// Monde de « Goddard et la fusée » : champ de choux (ferme, grange rouge avec le journal punaisé = le plant, cadre de tuyaux et fusée),
// bureau du rédacteur (x = 60, buildInterieur 'bureau' + calendrier 1920 / 1969), plateau d'explication bleu (x = 30), espace (x = 100).
// S : rk {rkx, rky, rkz, rkr (inclinaison), rkv (1 = visible), fl (flamme 0..1), shk}, corr (0 = journal de 1920, 1 = correction 1969),
//     cal (0 = 1920, 1 = 1969), demo {mr (montée de la mini-fusée), gas, up, bal (ballon 0..1), jp (journal volant), sp (espace 0..1), spy},
//     frost (givre du matin).
import { loadModels } from '../models.js';
import { buildInterieur } from '../library/interieur.js';
export const DECK = 0;
export const RP = [1.9, 0, -2.4];            // pied de la fusée sur son cadre
export const LAND = [10.6, 0, -3.2];         // atterrissage dans les choux
export const BARN = [-6, -9];
export const JP = [-3.5, 1.75, -5.93];       // le journal punaisé sur la grange
export const OFF = [60, 0, 0];               // bureau du rédacteur
export const DEMO = [30, 0, 0];
export const SPACE = [100, 0, 0];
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
  const cone = (r, h, mat, x, y, z, parent, seg = 12, o = {}) => add(new THREE.ConeGeometry(r, h, seg), mat, x, y, z, parent, o);
  const FONT = '900 SZpx Montserrat, "DejaVu Sans", sans-serif';
  const font = (s) => FONT.replace('SZ', s);
  const smooth = (t) => t * t * (3 - 2 * t);
  const put = (n, x, y, z, o) => MK.put(n, x, y, z, o);
  const k = (v, d = 0) => (v === undefined ? d : v);
  const rr = P.rng(1926);

  // ---------- le champ : terre labourée, sillons, choux ----------
  const soil = cv(256, 256, (x, w, h) => { x.fillStyle = '#9a6a40'; x.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? '#a8774a' : '#8a5c36'; x.fillRect(0, i * 16, w, 8); }
    for (let n = 0; n < 420; n++) { x.fillStyle = `rgba(${n % 2 ? '70,40,20' : '200,150,100'},${0.05 + (n % 5) * 0.015})`; x.fillRect((n * 53) % w, (n * 97) % h, 3 + n % 4, 3); } });
  const gr = add(new THREE.PlaneGeometry(240, 160), toon({ map: P.tex(soil, 70, 46) }), 0, 0, -20, world, NC); gr.rotation.x = -Math.PI / 2;
  // chemin de terre claire devant la grange
  const path = add(new THREE.PlaneGeometry(26, 3.2), M('#d8b884'), -2, 0.012, -4.6, world, NC); path.rotation.x = -Math.PI / 2;
  const cab = (x, z, s = 1, c = 0) => { const col = ['#7fb08a', '#9a5a8a', '#a8c878', '#6aa0a8'][c % 4]; const g = grp(x, 0, z);
    sph(0.26 * s, M(col), 0, 0.2 * s, 0, g).scale.set(1, 0.8, 1); sph(0.19 * s, M('#d6ecb8'), 0, 0.3 * s, 0, g, NC).scale.set(1, 0.7, 1);
    const l = add(new THREE.TorusGeometry(0.27 * s, 0.045 * s, 6, 14), M(col), 0, 0.11 * s, 0, g, NC); l.rotation.x = Math.PI / 2; return g; };
  let n = 0;
  for (let row = 0; row < 7; row++) { const z = -7.2 + row * 0.95; if (z > -3.6 && z < -0.6) continue;
    for (let i = 0; i < 24; i++) { const x = -13 + i * 1.1 + (row % 2) * 0.5; if (x > -6.5 && x < 6.5 && z > -4.2 && z < 4.2) continue; if (z > -5.8 && z < -4.2 && x > -12 && x < 3) continue; cab(x, z + ((i * 7) % 5) * 0.03, 0.9 + (i % 3) * 0.1, n++); } }
  for (let row = 0; row < 3; row++) for (let i = 0; i < 24; i++) { const x = -13 + i * 1.1 + (row % 2) * 0.5, z = 4.4 + row * 0.95; if (x > -6.5 && x < 6.5 && z < 4.4) continue; cab(x, z, 0.95, n++); }
  for (let i = 0; i < 26; i++) { const x = 5 + (i % 7) * 1.1 + rr() * 0.3, z = -5.5 + Math.floor(i / 7) * 1.0; cab(x, z, 1.0, n++); }   // le carré où elle retombe

  // ---------- la grange rouge + le journal punaisé (le plant) ----------
  const bg = grp(BARN[0], 0, BARN[1]);
  const planksT = P.tex(cv(256, 256, (x, w, h) => { x.fillStyle = '#b8452f'; x.fillRect(0, 0, w, h); for (let i = 0; i < 12; i++) { x.fillStyle = i % 2 ? '#c24f36' : '#a83f2a'; x.fillRect(i * 21, 0, 18, h); x.fillStyle = 'rgba(40,12,10,0.55)'; x.fillRect(i * 21 + 18, 0, 3, h); } for (let m = 0; m < 160; m++) { x.fillStyle = 'rgba(40,10,10,0.07)'; x.fillRect((m * 71) % w, (m * 37) % h, 6, 2); } }), 4, 1.4);
  add(box(8.2, 4.4, 6), toon({ map: planksT }), 0, 2.2, 0, bg);
  const sh = new THREE.Shape(); sh.moveTo(-3.3, 0); sh.lineTo(3.3, 0); sh.lineTo(0, 2.2); sh.closePath();
  const roof = add(new THREE.ExtrudeGeometry(sh, { depth: 8.8, bevelEnabled: false }), M('#5a4a58'), -4.4, 4.4, 0, bg); roof.rotation.y = Math.PI / 2;
  for (const sx of [-1, 1]) add(box(0.28, 4.4, 0.3), M('#fff4e0'), sx * 4.05, 2.2, 3.05, bg, NC);
  add(box(8.4, 0.28, 0.3), M('#fff4e0'), 0, 4.45, 3.05, bg, NC); add(box(8.4, 0.22, 0.3), M('#fff4e0'), 0, 0.15, 3.05, bg, NC);
  for (const s of [-1, 1]) { add(box(1.15, 3.1, 0.16), M('#fff4e0'), s * 0.62 - 1.2, 1.55, 3.05, bg, NC); for (const kk of [-1, 1]) { const b = add(box(0.14, 3.3, 0.06), M('#fff4e0'), s * 0.62 - 1.2, 1.55, 3.15, bg, NC); b.rotation.z = kk * 0.38; } }
  add(box(1.8, 0.9, 0.16), M('#2a1820'), -3.0, 3.5, 3.05, bg, NC); add(box(1.9, 0.12, 0.2), M('#fff4e0'), -3.0, 3.98, 3.08, bg, NC);
  add(box(1.5, 0.9, 0.16), M('#2a1820'), 1.8, 3.4, 3.05, bg, NC);
  // le journal : 1920 (accroche moqueuse) et 1969 (la même page, avec l'encadré de correction)
  const paper = (corr) => P.tex(cv(512, 640, (x, w, h) => {
    x.fillStyle = '#efe6cd'; x.fillRect(0, 0, w, h); x.fillStyle = '#271925'; x.fillRect(14, 14, w - 28, 8);
    x.textAlign = 'center'; x.fillStyle = '#271925'; x.font = font(42); x.fillText('LE GRAND JOURNAL', w / 2, 82); x.font = font(26); x.fillText(corr ? '1969' : '1920', w / 2, 116);
    x.fillRect(14, 128, w - 28, 5);
    x.font = font(40); x.fillText('UNE FUSÉE', w / 2, 188); x.fillText('SUR LA LUNE ?', w / 2, 234); x.fillStyle = '#b8301f'; x.font = font(44); x.fillText('ABSURDE !', w / 2, 284);
    x.fillStyle = '#271925';
    for (let c = 0; c < 2; c++) for (let l = 0; l < 14; l++) { x.fillStyle = 'rgba(39,25,37,0.55)'; x.fillRect(30 + c * 240, 320 + l * 20, 190 - ((l * 37) % 50), 7); }
    x.strokeStyle = '#271925'; x.lineWidth = 6; x.strokeRect(32, 318, 200, 150); x.fillStyle = '#c9b88a'; x.fillRect(35, 321, 194, 144);
    x.fillStyle = '#6a5a4a'; x.fillRect(120, 345, 18, 90); x.beginPath(); x.moveTo(110, 435); x.lineTo(148, 435); x.lineTo(129, 455); x.fill();
    if (corr) { x.fillStyle = '#fff8e0'; x.fillRect(40, 380, w - 80, 190); x.strokeStyle = '#b8301f'; x.lineWidth = 10; x.strokeRect(40, 380, w - 80, 190);
      x.fillStyle = '#b8301f'; x.font = font(34); x.fillText('NOUS REGRETTONS', w / 2, 440); x.fillText("L'ERREUR", w / 2, 486); x.fillStyle = '#271925'; x.font = font(28); x.fillText('Elle avait raison.', w / 2, 540); }
  }), 1, 1);
  const jMats = [new THREE.MeshBasicMaterial({ map: paper(false) }), new THREE.MeshBasicMaterial({ map: paper(true) })];
  const jA = add(new THREE.PlaneGeometry(1.1, 1.375), jMats[0], JP[0], JP[1], JP[2], world, NC), jB = add(new THREE.PlaneGeometry(1.1, 1.375), jMats[1], JP[0], JP[1], JP[2], world, NC);
  add(box(1.18, 1.45, 0.03), M('#271925'), JP[0], JP[1], JP[2] - 0.02, world, NC);
  for (const [dx, dy] of [[-0.5, 0.62], [0.5, 0.62]]) sph(0.045, M('#d8321f'), JP[0] + dx, JP[1] + dy, JP[2] + 0.04, world, NC);

  // ---------- décor de ferme : maison, moulin, meules, clôtures, caisses, arbres, collines ----------
  put('campagne/building_home_A_blue', 15, 0, -10, { s: 1.5, yaw: -20 }); put('campagne/building_windmill_blue', 24, 0, -17, { s: 1.6, yaw: -10 });
  put('campagne/building_home_B_blue', -20, 0, -9, { s: 1.4, yaw: 25 }); put('campagne/building_well_blue', 5.5, 0, -6.6, { s: 1.3 });
  for (let i = 0; i < 5; i++) put('campagne/fence_wood_straight', 14.5, 0, -6 + i * 2.1, { s: 1.0, yaw: 90 });
  put('campagne/wheelbarrow', -4.2, 0, -0.2, { s: 1.5, yaw: 40 }); put('campagne/sack', -5.2, 0, -3.9, { s: 1.5 }); put('campagne/sack', -5.7, 0, -3.5, { s: 1.4, yaw: 40 });
  put('campagne/crate_A_big', 4.4, 0, -4.6, { s: 1.2 }); put('campagne/crate_B_small', 4.4, 1.05, -4.6, { s: 1.3 }); put('campagne/barrel', 4.9, 0, -3.3, { s: 1.4 }); put('campagne/barrel', 3.7, 0, -5.0, { s: 1.4 });
  put('campagne/bucket_water', -1.6, 0, -4.1, { s: 1.6 }); put('campagne/ladder', -8.6, 0, -5.4, { s: 1.0 });
  put('campagne/tree_single_A', 8.0, 0, -8.5, { s: 2.2, tint: '#ffb070' }); put('campagne/tree_single_B', -13, 0, -5.5, { s: 2.2, tint: '#ffc880' }); put('campagne/tree_single_A', -10.4, 0, 3.4, { s: 2.0, tint: '#ff9a60' });
  put('campagne/trees_A_large', 30, 0, -22, { s: 2.2, tint: '#ffb070' }); put('campagne/hills_B_trees', -34, 0, -34, { s: 3.5, tint: '#ffc080' }); put('campagne/hills_A_trees', 8, 0, -48, { s: 3.8, tint: '#ffd090' }); put('campagne/hills_C', 50, 0, -40, { s: 3.2, tint: '#e8c8a0' });
  put('campagne/rock_single_C', 8.6, 0, 3.6, { s: 1.6 }); put('campagne/rock_single_A', -7.6, 0, 1.0, { s: 1.2 });
  const hay = (x, z, s = 1) => { sph(1.2 * s, M('#e0b84a'), x, 0.3 * s, z, world).scale.set(1, 0.9, 1); cone(0.2 * s, 0.6 * s, M('#c99a3a'), x, 1.45 * s, z, world, 6, NC); };
  hay(-9.5, -5.2, 1.0); hay(-11.3, -4.4, 0.8); hay(14, -8.5, 1.1);
  // la lune du matin (pâle) et deux nuages peints
  const moon = add(new THREE.CircleGeometry(5, 32), BAS('#f4f1e6'), -26, 44, -90, world, NC); moon.lookAt(0, 3, 0);

  // ---------- la fusée (moteur en haut, réservoir dessous) ----------
  const makeRocket = (parent) => {
    const g = grp(0, 0, 0, parent);
    // tuyaux d'acier (le cadre est séparé), réservoir à l'arrière, moteur de laiton en haut
    cyl(0.27, 0.27, 1.9, M('#cfd6de'), 0, 1.65, -0.4, g, 18); for (const y of [0.9, 2.4]) cyl(0.285, 0.285, 0.12, M('#d8321f'), 0, y, -0.4, g, 18, NC);
    cone(0.27, 0.35, M('#cfd6de'), 0, 2.78, -0.4, g, 18); cone(0.27, 0.3, M('#8a929c'), 0, 0.5, -0.4, g, 18, NC).rotation.x = Math.PI;
    cyl(0.17, 0.2, 0.6, M('#d8a838'), 0, 3.5, 0, g, 16); cone(0.34, 0.8, M('#b8842a'), 0, 3.0, 0, g, 18);
    cyl(0.04, 0.04, 1.2, M('#8a929c'), 0, 3.1, -0.2, g, 8, NC).rotation.x = 0.0; cyl(0.04, 0.04, 2.5, M('#8a929c'), 0.3, 2.0, -0.2, g, 8, NC);
    cyl(0.04, 0.04, 2.5, M('#8a929c'), -0.3, 2.0, -0.2, g, 8, NC); cyl(0.03, 0.03, 0.8, M('#d8321f'), 0, 3.8, 0, g, 8, NC);
    const fl = grp(0, 2.55, 0, g);                      // flamme : cône orange + cœur jaune, pointe vers le bas
    const f1 = add(new THREE.ConeGeometry(0.28, 1.5, 14), BAS('#ff7a1a', { transparent: true, opacity: 0.88 }), 0, -0.8, 0, fl, NC); f1.rotation.x = Math.PI;
    const f2 = add(new THREE.ConeGeometry(0.2, 1.1, 12), BAS('#ffe27a', { transparent: true, opacity: 0.95 }), 0, -0.55, 0, fl, NC); f2.rotation.x = Math.PI;
    const f3 = add(new THREE.ConeGeometry(0.1, 0.6, 10), BAS('#ffffff'), 0, -0.3, 0, fl, NC); f3.rotation.x = Math.PI;
    const light = new THREE.PointLight('#ff9a40', 0, 9); light.position.set(0, 2.2, 0.6); g.add(light);
    return { g, fl, light, set(v, f) { fl.visible = v > 0.01; const fk = v * (0.85 + 0.15 * Math.sin(f * 1.9) + 0.08 * Math.sin(f * 4.3)); fl.scale.set(0.7 + 0.5 * v, 0.2 + 1.1 * fk, 0.7 + 0.5 * v); light.intensity = 3.2 * v; } };
  };
  const R1 = makeRocket(world);
  // le cadre de tuyaux (reste au sol)
  const fr = grp(RP[0], 0, RP[2]);
  for (const sx of [-1, 1]) cyl(0.07, 0.07, 3.6, M('#4a4f5a'), sx * 0.75, 1.8, 0, fr, 8);
  for (const y of [0.6, 1.9, 3.2]) { const b = add(box(1.6, 0.09, 0.09), M('#4a4f5a'), 0, y, 0, fr, NC); }
  const dg1 = add(box(0.07, 3.4, 0.07), M('#4a4f5a'), -0.35, 1.7, 0, fr, NC); dg1.rotation.z = 0.0; for (const sx of [-1, 1]) { const st = add(box(0.07, 3.6, 0.07), M('#4a4f5a'), sx * 0.85, 1.7, -0.7, fr, NC); st.rotation.x = 0.2; }
  add(box(2.4, 0.12, 1.8), M('#6a4a30'), 0, 0.06, -0.2, fr, NC);
  const burnM = add(new THREE.CircleGeometry(0.9, 20), BAS('#2a1c18', { transparent: true, opacity: 0.6 }), RP[0], 0.02, RP[2], world, NC); burnM.rotation.x = -Math.PI / 2; burnM.visible = false;

  // ---------- bureau du rédacteur (x = 60) ----------
  const A = buildInterieur(ctx, MK, { style: 'bureau', at: OFF, seed: 21, dehors: 'jour', murs: { haut: '#f0dcae', bas: '#7a2f34', liseré: '#f6e8c8' }, sol: 'parquet', solCol: ['#b98550', '#8a5a34'] });
  const calT = (yr) => P.tex(cv(256, 320, (x, w, h) => { x.fillStyle = '#fff4e0'; x.fillRect(0, 0, w, h); x.fillStyle = '#b8301f'; x.fillRect(0, 0, w, 90); x.fillStyle = '#fff4e0'; x.textAlign = 'center'; x.font = font(64); x.fillText(yr, w / 2, 66);
    x.fillStyle = '#271925'; for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) x.fillRect(24 + i * 44, 118 + j * 44, 30, 8); x.strokeStyle = '#271925'; x.lineWidth = 8; x.strokeRect(4, 4, w - 8, h - 8); }), 1, 1);
  const cal = [0, 1].map((i) => { const m = add(new THREE.PlaneGeometry(0.7, 0.88), new THREE.MeshBasicMaterial({ map: calT(i ? '1969' : '1920') }), OFF[0] + 0.1, 2.35, OFF[2] - 3.85, world, NC); return m; });
  const clk = add(new THREE.CircleGeometry(0.0001, 4), BAS('#000'), 0, -50, 0, world, NC); clk.visible = false;
  // une fusée-modèle sur le bureau du rédacteur (il se moque d'elle) : petit cylindre
  const calB = grp(OFF[0] - 1.6, 1.05, OFF[2] - 2.0); cyl(0.05, 0.05, 0.4, M('#cfd6de'), 0, 0.2, 0, calB, 8, NC); cone(0.05, 0.12, M('#d8321f'), 0, 0.46, 0, calB, 8, NC);

  // ---------- plateau d'explication (x = 30) : mur bleu clair, sol crème, mini-fusée, flèches, ballon, journal ----------
  const DX = DEMO[0], dg = grp(DX, 0, 0);
  const df = add(new THREE.PlaneGeometry(16, 10), M('#e0b884'), 0, 0.004, -0.5, dg, NC); df.rotation.x = -Math.PI / 2;
  add(box(16, 6, 0.2), M('#f8e2a8'), 0, 3, -3.6, dg, NC); add(box(16, 0.9, 0.26), M('#2f7ad0'), 0, 0.45, -3.6, dg, NC); add(box(16, 0.08, 0.3), M('#fff4e0'), 0, 0.92, -3.6, dg, NC);
  put('meubles/pictureframe_large_A', DX - 3.4, 2.4, -3.4); put('meubles/pictureframe_medium', DX + 3.6, 2.5, -3.4); put('meubles/shelf_B_large_decorated', DX - 5.0, 0, -3.2); put('meubles/shelf_B_large_decorated', DX + 5.0, 0, -3.2);
  put('meubles/lamp_standing', DX - 3.2, 0, -3.0); put('meubles/lamp_standing', DX + 3.2, 0, -3.0); put('meubles/cactus_medium_A', DX - 6.4, 0, -2.8, { s: 1.2 }); put('meubles/cactus_medium_B', DX + 6.4, 0, -2.8, { s: 1.2 });
  put('meubles/armchair', DX - 4.0, 0, -1.4, { yaw: 25 }); put('cuisine/crate', DX + 4.2, 0, -1.2, { s: 0.7 }); put('donjon/barrel_small', DX + 5.0, 0, -0.8, { s: 0.9, paint: '#d8a838' });
  const R2 = makeRocket(dg); R2.g.scale.setScalar(0.62); R2.g.position.set(0, 0.1, -0.3);
  add(box(1.0, 0.1, 1.0), M('#6a4a30'), 0, 0.05, -0.3, dg, NC);
  const arrow = (col, dir) => { const a = grp(0, 0, 0, dg); const sh = cyl(0.08, 0.08, 0.9, M(col), 0, 0, 0, a, 8, NC); const hd = cone(0.22, 0.38, M(col), 0, dir * 0.6, 0, a, 10, NC); if (dir < 0) hd.rotation.x = Math.PI; return a; };
  const arDown = arrow('#ff7a1a', -1), arUp = arrow('#3bbf6a', 1);
  const gasG = []; for (let i = 0; i < 10; i++) { const s = sph(0.07, BAS('#ffd8a0'), 0, 0, 0, dg, NC); s.visible = false; gasG.push(s); }
  const bal = grp(0, 1.4, 1.0, dg); sph(0.3, M('#e8302a'), 0, 0, 0, bal).scale.set(1, 1.2, 1); cone(0.06, 0.12, M('#e8302a'), 0, -0.4, 0, bal, 6, NC).rotation.x = Math.PI;
  const bst = add(new THREE.TorusGeometry(0.14, 0.012, 6, 14), BAS('#ffffff'), 0, 0, 0, bal, NC); const strg = add(box(0.012, 0.5, 0.012), BAS('#271925'), 0, -0.7, 0, bal, NC);
  const air = []; for (let i = 0; i < 6; i++) { const s = sph(0.05, BAS('#ffffff', { transparent: true, opacity: 0.7 }), 0, 0, 0, dg, NC); s.visible = false; air.push(s); }
  const jf = add(new THREE.PlaneGeometry(1.1, 1.375), jMats[0], DX + 2.6, 1.9, -1.0, dg, NC); jf.visible = false;
  const crossM = add(new THREE.PlaneGeometry(0.5, 0.5), new THREE.MeshBasicMaterial({ map: P.tex(cv(128, 128, (x, w, h) => { x.strokeStyle = '#d8321f'; x.lineWidth = 18; x.beginPath(); x.moveTo(14, 14); x.lineTo(114, 114); x.moveTo(114, 14); x.lineTo(14, 114); x.stroke(); }), 1, 1), transparent: true }), 0, 0, 0, dg, NC); crossM.visible = false;
  const dlight = new THREE.PointLight('#ffe8c0', 2.6, 16); dlight.position.set(DX, 3.4, 3); world.add(dlight);

  // ---------- l'espace (x = 100) : fond bleu nuit, étoiles, Lune, mini-fusée sans air ----------
  const SX = SPACE[0], sg = grp(SX, 0, 0);
  const sky = add(new THREE.BoxGeometry(40, 30, 1), BAS('#0f1a4a'), 0, 4, -8, sg, NC); const sky2 = add(new THREE.BoxGeometry(40, 1, 40), BAS('#0f1a4a'), 0, 20, -8, sg, NC);
  for (let i = 0; i < 160; i++) { const s = sph(0.03 + rr() * 0.05, BAS(i % 5 ? '#ffffff' : '#ffe8a0'), (rr() - 0.5) * 30, -4 + rr() * 22, -7.4 + rr() * 0.3, sg, NC); }
  const moonS = sph(2.2, BAS('#f4f1e6'), 6, 8, -6, sg, NC); for (const [dx, dy, r] of [[-0.6, 0.5, 0.5], [0.9, -0.6, 0.35], [0.3, 1.1, 0.3]]) sph(r, BAS('#d8d2c4'), 6 + dx, 8 + dy, -3.9, sg, NC).scale.set(1, 1, 0.1);
  const earth = sph(1.4, BAS('#3a7ad8'), -7, 14, -6.5, sg, NC); sph(0.6, BAS('#7cc043'), -7.4, 14.3, -5.2, sg, NC).scale.set(1, 0.8, 0.2);
  const R3 = makeRocket(sg); R3.g.scale.setScalar(0.7);
  const sfloor = add(new THREE.PlaneGeometry(40, 30), BAS('#162466'), 0, -3, 0, sg, NC); sfloor.rotation.x = -Math.PI / 2;

  // ================= état =================
  const state = (S, f) => {
    // fusée principale
    const rv = k(S.rkv, 1) > 0; R1.g.visible = rv;
    R1.g.position.set(k(S.rkx, RP[0]), k(S.rky, 0.12), k(S.rkz, RP[2])); R1.g.rotation.set(0, 0, k(S.rkr, 0));
    R1.g.position.x += k(S.shk, 0) * Math.sin(f * 2.7) * 0.02; R1.g.position.z += k(S.shk, 0) * Math.cos(f * 3.1) * 0.02;
    R1.set(rv ? k(S.fl, 0) : 0, f); burnM.visible = k(S.burn, 0) > 0.5;
    jA.visible = k(S.corr, 0) < 0.5; jB.visible = k(S.corr, 0) >= 0.5;
    cal[0].visible = k(S.cal, 0) < 0.5; cal[1].visible = k(S.cal, 0) >= 0.5;
    A.state(S, f);
    // plateau
    const mr = k(S.mr, 0); R2.g.visible = k(S.mrv, 0) > 0.5; R2.g.position.y = 0.1 + mr; R2.g.rotation.z = k(S.mrr, 0); R2.set(k(S.mfl, 0), f);
    const ad = k(S.gas, 0); arDown.visible = ad > 0.01; arDown.position.set(0.9, 0.7 + 0.1 * Math.sin(f * 0.3), -0.3); arDown.scale.setScalar(0.4 + 0.8 * smooth(ad));
    const au = k(S.up, 0); arUp.visible = au > 0.01; arUp.position.set(-0.9, 1.5 + mr * 0.8, -0.3); arUp.scale.setScalar(0.4 + 0.8 * smooth(au));
    gasG.forEach((s, i) => { s.visible = ad > 0.01; if (!s.visible) return; const t = ((f * 0.03 + i * 0.173) % 1); s.position.set(((i * 0.37) % 1 - 0.5) * 0.5, 0.9 * (1 - t) + 0.1, -0.3 + ((i * 0.53) % 1 - 0.5) * 0.4); s.scale.setScalar(0.6 + t); });
    const bl = k(S.bal, -1); bal.visible = bl >= 0 && bl <= 1.05; if (bal.visible) { const u = Math.min(1, bl); bal.position.set(1.8 - u * 5.0, 1.1 + 0.9 * Math.sin(u * 5.0) + u * 0.5, 1.0 + 0.4 * Math.sin(u * 9)); bal.rotation.z = Math.sin(u * 22) * 0.6; bal.scale.setScalar(Math.max(0.5, 1.1 - u * 0.6)); }
    air.forEach((s, i) => { s.visible = bal.visible && bl > 0.02; if (!s.visible) return; const t = i / air.length; const u = Math.max(0, Math.min(1, bl) - t * 0.14); s.position.set(1.8 - u * 5.0 + 0.45, 1.1 + 0.9 * Math.sin(u * 5.0) + u * 0.5 - 0.1, 1.0 + 0.4 * Math.sin(u * 9)); s.scale.setScalar(1 - t * 0.6); });
    jf.visible = k(S.jp, 0) > 0.5; crossM.visible = k(S.xx, 0) > 0.5; crossM.position.set(2.6, 1.9, -0.95);
    // espace
    const sp = k(S.sp, 0); R3.g.visible = sp > 0.01; R3.g.position.set(-1.5 + 2.0 * Math.min(1, sp), -1 + 4.0 * Math.min(1, sp) * Math.min(1, sp * 1.2), -1.0); R3.g.rotation.z = -0.1 * Math.min(1, sp); R3.set(sp > 0.01 ? 0.9 : 0, f);
  };
  return { DECK: 0, clouds: [], state, onLight: () => {}, SPOTS: A.SPOTS, A };
}
