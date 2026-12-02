// Monde de « Les tulipes de Joseph » (fiction du quotidien) : trois lieux.
//  1. KITCHEN (x = 0)   : cuisine meublée (interieur.js) + frigo à porte qui s'ouvre (le pot entre dedans), calendrier, dessin d'Inès, évier.
//  2. BAL (x = 100)     : immeuble en U autour d'une cour ; balcons du 3e étage (y = 8,4) de Joseph (x -2,4..0) et de Gaston (x 0..2,4), voisins, linge.
//  3. CUT (x = 300)     : « coupe » d'un pot de terre (oignons de tulipe, sol, soleil) pour l'explication.
// Objets d'état : le pot de Joseph (déplaçable, tulipes qui poussent, couverture, neige), un 2e pot vide (Gaston), un arrosoir, un filet d'eau.
import { loadModels } from '../models.js';
import { buildInterieur } from '../library/interieur.js';
import { propKit } from '../library/props.js';
export const KIT = [0, 0, 0], BAL = [100, 0, 0], CUT = [300, 0, 0];
export const FR = [-4.05, 0, -2.9];            // frigo : pied du devant, centre (le fond est à z = -3,9)
export const DECK_Y = 8.4;                     // balcons du 3e étage
export async function buildWorld(ctx) {
  const { THREE, P, world, add, box, toon } = ctx;
  const MK = await loadModels(ctx), K = propKit(ctx, { seed: 1202 }), r = P.rng(1202);
  const M = (c) => toon({ color: c }), NC = { cast: false }, BASIC = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, fog: false, ...o });
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const grp = (x, y, z, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const cyl = (rt, rb, h, mat, x, y, z, parent, seg = 12) => add(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z, parent, NC);
  const ball = (rad, mat, x, y, z, parent, sx = 1, sy = 1, sz = 1) => { const m = add(new THREE.SphereGeometry(rad, 12, 9), mat, x, y, z, parent, NC); m.scale.set(sx, sy, sz); return m; };

  // =====================================================================================  1. CUISINE
  const A = buildInterieur(ctx, MK, { style: 'cuisine', at: KIT, seed: 55, dehors: 'jour' });
  // on cache le frigo-modèle (statique) : le nôtre a une porte qui s'ouvre
  A.group.children.forEach((c) => { if (Math.abs(c.position.x - FR[0]) < 0.06 && c.position.z < -2.5 && c.position.z > -3.4 && c.position.y < 0.2) c.visible = false; });
  // on retire la table, les chaises et le plat du milieu (ils bouchent les cadrages) : une petite table ronde porte le réveil
  A.group.children.forEach((c) => { if (c.position.x < -2.2 && c.position.x > -4.6 && c.position.z > 0.2 && c.position.z < 2.4) c.visible = false; });
  cyl(0.45, 0.45, 0.06, M('#c8844a'), -0.9, 0.78, 0.5, world, 16); cyl(0.07, 0.07, 0.75, M('#7a4a2a'), -0.9, 0.4, 0.5, world, 8); cyl(0.3, 0.3, 0.05, M('#7a4a2a'), -0.9, 0.03, 0.5, world, 12);
  const fr = grp(FR[0], 0, FR[2], world);
  const FC = '#3fb8b0', FI = '#f6fbff';
  add(box(1.5, 2.15, 0.06), BASIC('#f4fbff'), 0, 1.075, -0.97, fr, NC);                                 // fond éclairé
  for (const sx of [-1, 1]) add(box(0.08, 2.15, 1.05), M(FC), sx * 0.71, 1.075, -0.47, fr, NC);          // côtés
  add(box(1.5, 0.1, 1.05), M(FC), 0, 2.15, -0.47, fr, NC); add(box(1.5, 0.12, 1.05), M(FC), 0, 0.06, -0.47, fr, NC);
  add(box(1.34, 0.04, 0.95), BASIC('#dff2ff'), 0, 0.4, -0.47, fr, NC); add(box(1.34, 0.04, 0.95), BASIC('#dff2ff'), 0, 1.05, -0.47, fr, NC); add(box(1.34, 0.04, 0.95), BASIC('#dff2ff'), 0, 1.7, -0.47, fr, NC);
  // contenu : lait, œufs, fromage, tomates, carottes (le pot arrive sur l'étagère du milieu)
  cyl(0.07, 0.07, 0.3, M('#fbfaf4'), 0.5, 0.57, -0.4, fr); cyl(0.07, 0.07, 0.04, M('#3f9ad8'), 0.5, 0.74, -0.4, fr, 8);
  add(box(0.34, 0.1, 0.22), M('#f4d89a'), -0.45, 0.47, -0.4, fr, NC); for (let i = 0; i < 3; i++) ball(0.07, M('#e8483a'), -0.1 + i * 0.16, 0.5, -0.55, fr);
  add(box(0.3, 0.16, 0.2), M('#ffd23a'), 0.45, 1.15, -0.5, fr, NC); for (let i = 0; i < 4; i++) cyl(0.04, 0.03, 0.22, M('#ff8a2a'), -0.55 + i * 0.07, 1.84, -0.5, fr, 6);
  for (let i = 0; i < 3; i++) ball(0.08, M('#7cc043'), 0.25 + i * 0.17, 1.8, -0.45, fr);
  const door = grp(-0.75, 0, 0, fr);                                                                    // pivot à gauche
  add(box(1.5, 2.15, 0.1), M(FC), 0.75, 1.075, 0.05, door, NC);
  add(box(0.08, 0.7, 0.1), M('#271925'), 1.32, 1.2, 0.14, door, NC);                                   // poignée
  add(box(1.3, 0.04, 0.2), M('#f6e6d0'), 0.75, 0.4, -0.05, door, NC); add(box(1.3, 0.04, 0.2), M('#f6e6d0'), 0.75, 1.0, -0.05, door, NC);   // balconnets intérieurs
  const dessin = cv(256, 200, (x, w, h) => {                                                           // dessin d'Inès aimanté sur la porte
    x.fillStyle = '#fffbea'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#ffd23a'; x.beginPath(); x.arc(200, 45, 26, 0, 7); x.fill();
    x.fillStyle = '#e8483a'; x.fillRect(60, 95, 90, 70); x.beginPath(); x.moveTo(50, 95); x.lineTo(105, 50); x.lineTo(160, 95); x.fill();
    x.fillStyle = '#3f9ad8'; x.fillRect(90, 120, 25, 45); x.strokeStyle = '#271925'; x.lineWidth = 4; x.strokeRect(2, 2, w - 4, h - 4);
    x.fillStyle = '#7cc043'; for (let i = 0; i < 5; i++) { x.fillRect(176 + i * 14, 150, 4, 28); x.fillStyle = '#e8203a'; x.beginPath(); x.arc(178 + i * 14, 145, 7, 0, 7); x.fill(); x.fillStyle = '#7cc043'; }
  });
  const dmat = toon({ map: P.tex(dessin, 1, 1) }); add(box(0.5, 0.4, 0.02), dmat, 0.75, 1.55, 0.12, door, NC);
  for (const mx of [0.52, 0.98]) ball(0.035, M('#e8203a'), mx, 1.75, 0.14, door);
  // calendrier (avril entouré) sur le mur du fond, au-dessus du plan de travail
  const cal = cv(256, 320, (x, w, h) => {
    x.fillStyle = '#fffdf4'; x.fillRect(0, 0, w, h); x.fillStyle = '#e8483a'; x.fillRect(0, 0, w, 62);
    x.fillStyle = '#fff'; x.font = '900 40px Montserrat, "DejaVu Sans", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('AVRIL', w / 2, 33);
    x.fillStyle = '#271925'; x.font = '700 22px Montserrat, "DejaVu Sans", sans-serif';
    for (let j = 0; j < 5; j++) for (let i = 0; i < 6; i++) x.fillText(String(1 + j * 6 + i), 28 + i * 40, 92 + j * 44);
    x.strokeStyle = '#e8203a'; x.lineWidth = 7; x.beginPath(); x.arc(28 + 3 * 40, 92 + 1 * 44, 22, 0, 7); x.stroke();
    x.fillStyle = '#e8203a'; x.beginPath(); x.arc(28 + 3 * 40 + 24, 92 + 1 * 44 - 22, 9, 0, 7); x.fill();
    x.strokeStyle = '#271925'; x.lineWidth = 5; x.strokeRect(2, 2, w - 4, h - 4);
  });
  add(box(0.72, 0.9, 0.04), toon({ map: P.tex(cal, 1, 1) }), -2.35, 1.6, -3.86, world, NC);
  // frigo : état (porte, pot sur l'étagère)
  // =====================================================================================  2. BALCONS
  const B = (x, y, z) => [BAL[0] + x, y, BAL[2] + z];
  const bw = grp(BAL[0], 0, BAL[2]);
  const plaster = (col, w, h) => cv(256, 256, (x, W, H) => { x.fillStyle = col; x.fillRect(0, 0, W, H); for (let k = 0; k < 520; k++) { x.fillStyle = `rgba(${r() > 0.5 ? '255,255,255' : '120,80,50'},${0.03 + r() * 0.05})`; x.fillRect(r() * W, r() * H, 6 + r() * 14, 5 + r() * 12); } });
  const FY = -1.4;                                                            // le devant du mur de l'immeuble
  // cour : sol pavé
  const pav = cv(256, 256, (x, w, h) => { x.fillStyle = '#8a7260'; x.fillRect(0, 0, w, h); for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { x.fillStyle = ['#c8aa86', '#b89a76', '#d4b890', '#a88a68'][(i * 3 + j * 5) % 4]; x.beginPath(); x.ellipse(i * 32 + (j % 2) * 16 + 16, j * 32 + 16, 14, 13, 0, 0, 7); x.fill(); } });
  const gf = add(new THREE.PlaneGeometry(100, 90), toon({ map: P.tex(pav, 40, 36) }), 0, 0.002, 19, bw, NC); gf.rotation.x = -Math.PI / 2;
  // l'aile du fond (celle de Joseph et Gaston) : 3 étages + mansarde
  const wallM = (col, w, h) => toon({ map: P.tex(plaster(col), w / 3, h / 3) });
  const wing = (x0, x1, col, trim, yaw = 0, zf = FY) => {
    const w = x1 - x0, H = 11.6, g = grp((x0 + x1) / 2, 0, zf, bw); g.rotation.y = yaw;
    add(box(w, H, 1.2), wallM(col, w, H), 0, H / 2, -0.6, g, NC);
    for (let e = 0; e <= 4; e++) add(box(w + 0.2, 0.2, 1.4), M(trim), 0, e * 2.8 + 0.05, -0.55, g, NC);
    const roof = add(box(w + 0.8, 1.6, 2.6), toon({ map: P.tex(P.roof(9), w / 2, 1), color: '#6a5a78' }), 0, H + 0.6, -0.9, g, NC); roof.rotation.x = -0.45;
    for (let e = 0; e < 4; e++) for (let i = -Math.floor(w / 4); i <= Math.floor(w / 4); i++) {
      const wx = i * 3.2 + 0.4; if (Math.abs(wx) > w / 2 - 1.2) continue;
      const wy = e * 2.8 + 1.7;
      add(box(1.1, 1.5, 0.12), M(e % 2 ? '#3a5a8a' : '#2a4a7a'), wx, wy, 0.04, g, NC); add(box(1.34, 0.12, 0.24), M(trim), wx, wy - 0.78, 0.1, g, NC);
      add(box(0.06, 1.5, 0.14), M(trim), wx, wy, 0.06, g, NC);
      for (const sx of [-1, 1]) add(box(0.5, 1.5, 0.08), M(['#2f8f94', '#e8483a', '#f2c14e', '#7cc043'][(i + e + 8) % 4]), wx + sx * 0.8, wy, 0.03, g, NC);   // volets colorés
      if ((i + e) % 2 === 0) { add(box(1.0, 0.18, 0.28), M('#7a4a2a'), wx, wy - 0.95, 0.2, g, NC); for (let k = 0; k < 4; k++) ball(0.1, M(['#e8483a', '#ff7fa8', '#ffd23a', '#e8483a'][k]), wx - 0.36 + k * 0.24, wy - 0.78, 0.22, g); }
    }
    return g;
  };
  wing(-24, 24, '#f2d9a6', '#fbf3df');
  // porte de l'immeuble et de la façade latérale (fond de cour)
  add(box(1.5, 2.4, 0.16), M('#7a3a2a'), 5.5, 1.2, FY + 0.06, bw, NC); add(box(1.8, 0.2, 0.4), M('#fbf3df'), 5.5, 2.5, FY + 0.12, bw, NC);
  // ailes latérales et aile d'en face (vues en plongée / en panoramique)
  wing(-24, 24, '#f0b090', '#fbf3df', Math.PI, 40);          // en face (regarde vers -z)
  const sideW = (x, yaw, col) => { const g = grp(x, 0, 19, bw); g.rotation.y = yaw; add(box(40, 11.6, 1.2), wallM(col, 40, 11.6), 0, 5.8, -0.6, g, NC); for (let e = 0; e < 4; e++) for (let i = -5; i <= 5; i++) { add(box(1.1, 1.5, 0.12), M('#2a4a7a'), i * 3.0, e * 2.8 + 1.7, 0.04, g, NC); add(box(0.5, 1.5, 0.08), M(['#e8483a', '#2f8f94', '#f2c14e'][(i + e + 6) % 3]), i * 3.0 + 0.8, e * 2.8 + 1.7, 0.03, g, NC); } return g; };
  sideW(-24, Math.PI / 2, '#d8e8c0'); sideW(24, -Math.PI / 2, '#e8c8d8');
  // ----- balcons du 3e étage
  const balcony = (cx, w, col) => {
    const g = grp(cx, DECK_Y, 0, bw);
    add(box(w, 0.2, 1.8), M('#c8b8a0'), 0, -0.1, -0.5, g, NC); add(box(w + 0.1, 0.1, 0.12), M('#8a7a68'), 0, 0.02, 0.4, g, NC);
    add(box(w, 0.1, 0.1), M(col), 0, 1.15, 0.4, g, NC);                                               // lisse haute
    for (let i = 0; i <= Math.round(w / 0.4); i++) add(box(0.03, 1.1, 0.03), M('#271925'), -w / 2 + i * (w / Math.round(w / 0.4)), 0.58, 0.4, g, NC);
    for (const sx of [-1, 1]) { add(box(0.1, 1.15, 1.8), M(col), sx * w / 2, 0.58, -0.5, g, NC); }   // côtés pleins
    // porte-fenêtre vitrée (lumineuse) derrière
    add(box(1.3, 2.5, 0.12), BASIC('#ffe2a0'), 0, 1.35, FY + 0.12, g, NC); add(box(1.46, 0.12, 0.2), M('#fbf3df'), 0, 2.64, FY + 0.15, g, NC);
    for (const sx of [-1, 1]) add(box(0.3, 2.5, 0.1), M(col), sx * 0.8, 1.35, FY + 0.1, g, NC);
    add(box(0.05, 2.5, 0.14), M('#271925'), 0, 1.35, FY + 0.17, g, NC);
    return g;
  };
  balcony(-1.2, 2.4, '#2f8f94'); balcony(1.2, 2.4, '#d6322e');
  balcony(-3.9, 2.6, '#7a5aa0'); balcony(3.9, 2.6, '#f2a21c');          // voisins du 3e
  for (const cx of [-1.2, 1.2, -3.9, 3.9, -7, 7]) { const g = balcony(cx, 2.4, '#e8483a'); g.position.y = 5.6; }   // 2e étage
  for (const cx of [-7.2, 7.2]) { const g = balcony(cx, 2.4, '#7cc043'); g.position.y = DECK_Y; }
  // cloison pleine entre les balcons de Joseph et de Gaston (+ plantes)
  add(box(0.1, 1.9, 1.5), M('#e8dcc4'), BAL[0], DECK_Y + 0.95, -0.7, world, NC);
  // bacs à fleurs aux rambardes (touches de couleur, pas de vert dominant)
  for (const [cx, cols] of [[-1.2, ['#e8483a', '#ff7fa8']], [1.2, ['#ffd23a', '#ff9a2e']], [-3.9, ['#b86be8', '#ff7fa8']], [3.9, ['#e8483a', '#ffd23a']]])
    for (let i = 0; i < 5; i++) { if (cx === -1.2 && i > 1) continue; ball(0.07, M(cols[i % 2]), BAL[0] + cx - 0.9 + i * 0.45, DECK_Y + 1.25, 0.47, world); }
  // fil à linge de Gaston : draps et chaussettes
  for (const [x, c] of [[1.6, '#f6f4ee'], [2.1, '#7cc8e8'], [2.6, '#ffd23a'], [3.0, '#ff7fa8']]) { add(box(0.38, 0.55, 0.03), M(c), BAL[0] + x, DECK_Y + 1.9, 0.0, world, NC); }
  add(box(5.5, 0.025, 0.025), M('#271925'), BAL[0] + 2.2, DECK_Y + 2.2, 0.0, world, NC);
  // lampe murale allumée chez Joseph, escabeau de Gaston, chaise longue
  add(box(0.18, 0.28, 0.18), BASIC('#ffd070'), BAL[0] - 2.2, DECK_Y + 2.1, FY + 0.22, world, NC);
  MK.put('meubles/lamp_standing', BAL[0] + 0.75, DECK_Y, -1.05, { s: 0.7 });
  // petite table / caisse sous le pot de Joseph (le pot se pose dessus)
  add(box(0.7, 0.45, 0.6), M('#a8693a'), BAL[0] - 0.65, DECK_Y + 0.225, -0.5, world, NC); add(box(0.74, 0.06, 0.64), M('#c8844a'), BAL[0] - 0.65, DECK_Y + 0.47, -0.5, world, NC);
  // table basse chez Gaston pour la bouteille + son balcon vide (pas de plantes)
  add(box(0.5, 0.45, 0.5), M('#7a4a2a'), BAL[0] + 2.0, DECK_Y + 0.225, -0.5, world, NC);
  const bottle = grp(BAL[0] + 2.0, DECK_Y + 0.5, -0.5, world);
  cyl(0.07, 0.08, 0.34, M('#5a1e28'), 0, 0.17, 0, bottle, 10); cyl(0.03, 0.05, 0.14, M('#5a1e28'), 0, 0.4, 0, bottle, 8); cyl(0.035, 0.035, 0.05, M('#e8c05a'), 0, 0.5, 0, bottle, 8); add(box(0.11, 0.12, 0.012), M('#f6e6d0'), 0, 0.17, 0.08, bottle, NC);
  // ----- cour : arbre, bancs, vélos, poubelles, caisses, lampadaires (8+ objets lisibles depuis les balcons)
  K.tree(100 - 26, 8, { s: 1.8, leaf: '#d8a040' }); K.tree(100 + 13, 10, { s: 1.6, leaf: '#e8884a' }); K.tree(100 - 25, 16, { s: 1.4, leaf: '#e0b050' }); K.tree(100 + 19, 17, { s: 1.5, leaf: '#d8a040' });
  for (const [x, z, ry] of [[-1.0, 8, 0], [5, 12, 3.14], [-8, 5, 1.2]]) K.bench(100 + x, z, ry);
  for (const [x, z] of [[2.5, 3], [-7.5, 3]]) K.lamp(100 + x, z);
  for (const [x, z] of [[8, 3.5], [10, 4.2], [-9.5, 4], [4.5, 1.8]]) { K.barrel(100 + x, z); }
  for (const [x, z] of [[6, 2.6], [-5.5, 2.2], [-10, 8]]) K.crate(100 + x, z);
  for (const [x, z, c] of [[-3.2, 2.2, '#3f9ad8'], [-2.4, 2.0, '#e8483a'], [1.2, 2.2, '#ffd23a']]) { cyl(0.34, 0.3, 0.8, M(c), 100 + x, 0.4, z, world); }
  for (let i = 0; i < 6; i++) K.bush(100 - 14 + i * 5.6, 15.5, { s: 0.9, flowers: true });
  K.verge(100 - 14, 100 + 14, 0.5, 14);
  const bal = { pot: null };
  // =====================================================================================  POTS, TULIPES, COUVERTURE, ARROSOIR
  const TERRA = M('#c8643a'), TERRA2 = M('#e0784a'), SOIL = M('#4a3022');
  const makePot = (n = 11) => {
    const g = new THREE.Group(); world.add(g);
    cyl(0.4, 0.27, 0.46, TERRA, 0, 0.23, 0, g, 16); cyl(0.46, 0.46, 0.1, TERRA2, 0, 0.5, 0, g, 16); cyl(0.4, 0.4, 0.02, SOIL, 0, 0.545, 0, g, 16);
    const T = [];
    for (let i = 0; i < n; i++) {
      const a = i * 2.4 + 0.3, rr = i === 0 ? 0 : 0.1 + 0.22 * Math.sqrt((i % 11) / 11) + 0.04, root = grp(Math.cos(a) * rr, 0.55, Math.sin(a) * rr, g);
      const lean = 0.08 + 0.3 * (rr / 0.32); root.rotation.set(Math.sin(a) * lean, 0, -Math.cos(a) * lean);
      const stem = cyl(0.016, 0.02, 1, M('#4f9a3a'), 0, 0.5, 0, root, 6);
      const leaf1 = add(box(0.07, 0.5, 0.012), M('#5ea83e'), 0.05, 0.25, 0, root, NC); leaf1.rotation.z = -0.35; const leaf2 = add(box(0.06, 0.4, 0.012), M('#4f9a3a'), -0.05, 0.2, 0.03, root, NC); leaf2.rotation.z = 0.4;
      const cup = grp(0, 1, 0, root); const col = ['#e0262e', '#ec3a2c', '#d81e3a'][i % 3];
      ball(0.075, M(col), 0, 0.09, 0, cup, 1, 1.35, 1); for (const k of [0, 1, 2]) { const t = add(new THREE.ConeGeometry(0.035, 0.1, 5), M(col), Math.cos(k * 2.1) * 0.055, 0.2, Math.sin(k * 2.1) * 0.055, cup, NC); t.rotation.set(Math.sin(k * 2.1) * 0.25, 0, -Math.cos(k * 2.1) * 0.25); }
      T.push({ root, stem, leaf1, leaf2, cup, H: 0.62 + 0.38 * ((i * 37) % 10) / 10 });
    }
    return { g, T };
  };
  const potA = makePot(11);
  const potB = makePot(0);                                      // 2e pot : celui de Gaston (vide)
  const blanket = grp(0, 0, 0, world);
  const plaid = cv(128, 128, (x, w, h) => { x.fillStyle = '#9a4a3a'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(255,225,150,0.5)'; for (let i = 0; i < 4; i++) { x.fillRect(i * 32 + 12, 0, 8, h); x.fillRect(0, i * 32 + 12, w, 8); } x.fillStyle = 'rgba(30,20,40,0.35)'; for (let i = 0; i < 4; i++) x.fillRect(i * 32 + 2, 0, 5, h); });
  const dome = add(new THREE.SphereGeometry(0.62, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), toon({ map: P.tex(plaid, 3, 2) }), 0, 0, 0, blanket, NC); dome.scale.set(1, 0.9, 1);
  add(new THREE.CylinderGeometry(0.63, 0.7, 0.16, 16, 1, true), toon({ map: P.tex(plaid, 4, 1), side: THREE.DoubleSide }), 0, 0.03, 0, blanket, NC);
  const snowcap = ball(0.5, M('#fbfdff'), 0, 0.46, 0, blanket, 1, 0.38, 1);
  // arrosoir
  const can = grp(0, 0, 0, world), CAN = M('#3f9ad8'), CAN2 = M('#2a7ab8');
  cyl(0.15, 0.17, 0.3, CAN, 0, 0.15, 0, can, 14); cyl(0.15, 0.15, 0.03, CAN2, 0, 0.31, 0, can, 14);
  const spout = cyl(0.025, 0.04, 0.42, CAN, 0.3, 0.3, 0, can, 8); spout.rotation.z = -0.9; const rose = add(new THREE.ConeGeometry(0.07, 0.1, 10), CAN2, 0.46, 0.46, 0, can, NC); rose.rotation.z = -1.5;
  const hand = add(new THREE.TorusGeometry(0.1, 0.017, 6, 12), CAN2, -0.2, 0.2, 0, can, NC); hand.rotation.set(0, 0, 0);
  const stream = add(new THREE.CylinderGeometry(0.02, 0.025, 1, 6), BASIC('#8ad8ff', { transparent: true, opacity: 0.85 }), 0, 0, 0, world, NC);
  const tapw = add(new THREE.CylinderGeometry(0.022, 0.03, 1, 6), BASIC('#8ad8ff', { transparent: true, opacity: 0.85 }), -0.65, 1.0, -3.45, world, NC);
  // réveil (explication) sur la table de la cuisine
  const clk = grp(-0.9, 0.84, 0.5, world);
  cyl(0.2, 0.2, 0.14, M('#e8203a'), 0, 0.2, 0, clk, 14).rotation.x = Math.PI / 2; cyl(0.15, 0.15, 0.02, BASIC('#fffbea'), 0, 0.2, 0.08, clk, 14).rotation.x = Math.PI / 2;
  add(box(0.02, 0.1, 0.01), M('#271925'), 0, 0.23, 0.1, clk, NC); add(box(0.07, 0.02, 0.01), M('#271925'), 0.03, 0.2, 0.1, clk, NC);
  for (const sx of [-1, 1]) { ball(0.06, M('#ffd23a'), sx * 0.15, 0.4, 0, clk, 1, 0.7, 0.5); } cyl(0.015, 0.015, 0.1, M('#271925'), -0.13, 0.04, 0, clk, 5); cyl(0.015, 0.015, 0.1, M('#271925'), 0.13, 0.04, 0, clk, 5);
  // =====================================================================================  3. COUPE DU POT (explication)
  const C0 = CUT, cw = grp(C0[0], 0, C0[2]);
  const sky = cv(256, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#5a7ab8'); g.addColorStop(1, '#a8c8e8'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
  add(new THREE.PlaneGeometry(16, 14), new THREE.MeshBasicMaterial({ map: P.tex(sky, 1, 1), fog: false }), 0, 3, -2.2, cw, NC);
  const soilT = cv(256, 256, (x, w, h) => { x.fillStyle = '#6a4630'; x.fillRect(0, 0, w, h); for (let k = 0; k < 900; k++) { x.fillStyle = ['rgba(40,25,15,0.35)', 'rgba(150,100,60,0.3)', 'rgba(200,150,100,0.18)'][k % 3]; x.beginPath(); x.arc(r() * w, r() * h, 1 + r() * 3.5, 0, 7); x.fill(); } });
  add(box(1.7, 1.3, 0.5), toon({ map: P.tex(soilT, 2, 1.5) }), 0, 1.15, 0, cw, NC);                // terre (coupe)
  add(box(1.9, 0.16, 0.6), TERRA2, 0, 1.88, 0, cw, NC); add(box(0.1, 1.3, 0.55), TERRA, -0.9, 1.15, 0, cw, NC); add(box(0.1, 1.3, 0.55), TERRA, 0.9, 1.15, 0, cw, NC); add(box(1.5, 0.12, 0.55), TERRA, 0, 0.45, 0, cw, NC);
  const bulbs = [];
  for (const [bx, by] of [[-0.45, 1.25], [0.0, 1.05], [0.45, 1.3]]) {
    const g = grp(bx, by, 0.3, cw), bl = ball(0.19, BASIC('#ffe0a0'), 0, 0, 0, g, 1, 1.15, 1), tip = add(new THREE.ConeGeometry(0.07, 0.16, 8), BASIC('#e8b868'), 0, 0.26, 0, g, NC);
    for (const k of [-1, 0, 1]) cyl(0.012, 0.01, 0.15, M('#a8825a'), k * 0.07, -0.2, 0, g, 4);   // racines
    const shoot = grp(0, 0.2, 0, g), sstem = cyl(0.03, 0.04, 1, M('#5ea83e'), 0, 0.5, 0, shoot, 6), bud = ball(0.07, M('#e0262e'), 0, 1, 0, shoot, 1, 1.4, 1);
    const eyes = grp(0, 0.05, 0.19, g); for (const sx of [-1, 1]) ball(0.035, BASIC('#fff'), sx * 0.07, 0.04, 0, eyes); for (const sx of [-1, 1]) ball(0.018, BASIC('#271925'), sx * 0.07, 0.04, 0.025, eyes);
    bulbs.push({ g, bl, tip, shoot, sstem, bud, eyes, bx, by });
  }
  const frost = add(box(1.6, 1.2, 0.04), new THREE.MeshBasicMaterial({ color: '#9fd0ff', transparent: true, opacity: 0, fog: false, depthWrite: false }), 0, 1.15, 0.6, cw, NC);
  const sun = grp(1.4, 3.5, 0.2, cw); add(new THREE.CircleGeometry(0.55, 24), BASIC('#ffd23a'), 0, 0, 0, sun, NC);
  const rays = []; for (let i = 0; i < 10; i++) { const rg = grp(0, 0, 0, sun); rg.rotation.z = i * 0.628; const rb = add(box(0.1, 0.4, 0.01), BASIC('#ffe27a'), 0, 0.9, 0, rg, NC); rays.push(rb); }
  // =====================================================================================  état
  const ST = (S = {}, f = 0) => {
    A.state(S, f);
    // frigo
    const o = clamp(S.fridge ?? 0); door.rotation.y = -o * 1.75;
    // pots
    const pp = S.pot, g = potA.g; g.visible = !!pp; if (pp) { g.position.set(pp[0], pp[1], pp[2]); g.rotation.set(S.potTilt ?? 0, 0, 0); g.scale.setScalar((S.potS ?? 1) * 0.62); }
    const tg = S.tulip ?? 0;
    potA.T.forEach((t, i) => {
      const gi = clamp((tg * 1.35 - i * 0.03) / 0.65), H = t.H * gi, sway = Math.sin(f * 0.07 + i * 1.3) * 0.03 * gi;
      t.stem.scale.set(1, Math.max(0.001, H), 1); t.stem.position.y = H / 2; t.cup.position.y = H; t.cup.scale.setScalar(clamp((gi - 0.5) / 0.4)); t.cup.visible = gi > 0.55; t.root.visible = gi > 0.01;
      t.leaf1.scale.y = t.leaf2.scale.y = clamp(gi * 1.2); t.leaf1.position.y = 0.25 * clamp(gi * 1.2); t.leaf2.position.y = 0.2 * clamp(gi * 1.2); t.root.rotation.z += 0; t.root.children[0].rotation.z = sway;
    });
    const cvr = clamp(S.cover ?? 0); blanket.visible = cvr > 0.01 && !!pp; if (pp) { blanket.position.set(pp[0], pp[1] + (1 - cvr) * 0.9, pp[2]); blanket.scale.setScalar(cvr * 0.62); }
    snowcap.visible = (S.snowcap ?? 0) > 0.02; snowcap.scale.set(1, 0.38 * clamp(S.snowcap ?? 0), 1);
    const p2 = S.pot2; potB.g.visible = !!p2; if (p2) { potB.g.position.set(p2[0], p2[1], p2[2]); potB.g.rotation.set(S.pot2Tilt ?? 0, 0, 0); }
    bottle.visible = !!S.bottle; if (Array.isArray(S.bottle)) bottle.position.set(S.bottle[0], S.bottle[1], S.bottle[2]);
    // arrosoir + filet d'eau
    const cn = S.can; can.visible = !!cn; if (cn) { can.position.set(cn[0], cn[1], cn[2]); can.rotation.set(0, S.canYaw ?? 0, S.canTilt ?? 0); }
    const tp = clamp(S.tap ?? 0); tapw.visible = tp > 0.02; if (tp > 0.02) { tapw.scale.set(1, 0.55, 1); tapw.position.y = 0.95; tapw.position.x = -0.65 + 0.0; }
    stream.visible = false;
    clk.visible = S.clock !== undefined; clk.rotation.z = S.clock ? Math.sin(f * 2.3) * 0.12 : 0; clk.position.y = 0.84 + (S.clock ? Math.abs(Math.sin(f * 2.3)) * 0.02 : 0);
    // coupe
    const bb = S.bulb ?? 0, cold = clamp(S.cold ?? 0), spr = clamp(S.sprout ?? 0), sunA = clamp(S.sun ?? 0);
    bulbs.forEach((b, i) => {
      const v = clamp(bb * 1.5 - i * 0.25); b.g.visible = v > 0.01; b.g.scale.setScalar(0.4 + 0.6 * Math.sin(v * Math.PI / 2) * (1 + 0.12 * Math.sin(v * Math.PI)));
      b.bl.material.color.set(cold > 0.5 ? '#b8d4f0' : '#ffe0a0'); b.tip.material.color.set(cold > 0.5 ? '#9ab8d8' : '#e8b868');
      const sh = cold > 0.5 && spr < 0.05 ? Math.sin(f * 1.7 + i * 2) * 0.05 : 0; b.g.rotation.z = sh;
      const sp = clamp((spr * 1.4 - i * 0.12) / 0.7); b.shoot.visible = sp > 0.02; b.sstem.scale.y = Math.max(0.001, sp * 1.0); b.sstem.position.y = sp * 0.5; b.bud.position.y = sp * 1.0; b.bud.visible = sp > 0.5; b.bud.scale.setScalar(clamp((sp - 0.5) / 0.4));
      b.eyes.visible = cold > 0.5 && spr < 0.05 ? true : false;
    });
    frost.material.opacity = 0.32 * cold * (1 - spr);
    sun.visible = sunA > 0.02; sun.scale.setScalar(0.4 + 0.6 * sunA); rays.forEach((rb, i) => { rb.parent.rotation.z = i * 0.628 + f * 0.012; });
  };
  return { DECK: 0, clouds: [], state: ST, onLight: () => {}, SPOTS: A.SPOTS };
}
