// Monde de « Yanis et les pierres » (fiction du quotidien) : trois lieux.
//  1. ECOLE (x = 0)   : cour d'école (library/ecole.js) + gradins de pierre (x 12..18, jusqu'à 2,4 m) + haie de pierres, grille.
//  2. TRAIL (x = 200) : colline ocre d'automne : pied plat (x < 200), pente de 0,3 (x 200..220, monte à 6 m), sommet plat (x 220..238) avec fanion.
//  3. GYM (x = 400)   : salle de sport bleu clair pour « Tu vois, » : bras (biceps qui gonfle), haltères, tableau « JOUR 1 / JOUR 30 ».
// Objets d'état : le sac à dos jaune (sangle rouge cousue sur le côté), 14 pierres, un caillou qui roule, la sangle (anneau) autour de deux élèves, un goûter.
import { loadModels } from '../models.js';
import { buildEcole } from '../library/ecole.js';
import { propKit } from '../library/props.js';
export const TR = [200, 0, 0], GYM = [400, 0, 0], SLOPE = 0.3, TOP = 6;
export const trailY = (x) => (x < 200 ? 0 : x < 220 ? SLOPE * (x - 200) : TOP);
export const stairY = (x) => (x < 12 ? 0 : x < 18.4 ? 0.3 * Math.ceil((x - 12) / 0.8) : 2.4);
export async function buildWorld(ctx) {
  const { THREE, P, world, add, box, toon } = ctx;
  const MK = await loadModels(ctx), K = propKit(ctx, { seed: 1203 }), r = P.rng(1203);
  const M = (c) => toon({ color: c }), NC = { cast: false }, BASIC = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, fog: false, ...o });
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const grp = (x, y, z, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const cyl = (rt, rb, h, mat, x, y, z, parent, seg = 12) => add(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z, parent, NC);
  const ball = (rad, mat, x, y, z, parent, sx = 1, sy = 1, sz = 1) => { const m = add(new THREE.SphereGeometry(rad, 12, 9), mat, x, y, z, parent, NC); m.scale.set(sx, sy, sz); return m; };
  const onSlope = (g, x) => { g.position.y += trailY(x); return g; };

  // =====================================================================================  1. ÉCOLE
  const E = buildEcole(ctx, { seed: 77 });
  for (const [tx, tz] of [[17, 6], [20, -2], [21, 5]]) world.children.forEach((c) => { if (Math.abs(c.position.x - tx) < 0.01 && Math.abs(c.position.z - tz) < 0.01) c.visible = false; });   // arbres de la library qui masquent les gradins
  { const t = add(box(34, 0.05, 20), toon({ map: P.tex(cv(256, 256, (x, W, H) => { x.fillStyle = '#c8bca4'; x.fillRect(0, 0, W, H); for (let k = 0; k < 400; k++) { x.fillStyle = `rgba(${r() > 0.5 ? '255,250,235' : '110,95,80'},0.1)`; x.fillRect(r() * W, r() * H, 6 + r() * 12, 4 + r() * 8); } }), 8, 5) }), 20, 0.015, 0, world, NC); }
  // gradins : 8 marches de pierre claire, rampe rouge, mur de brique derrière (x 11..24, z 0..)
  const stoneT = cv(256, 256, (x, w, h) => { x.fillStyle = '#d8ccb4'; x.fillRect(0, 0, w, h); for (let k = 0; k < 500; k++) { x.fillStyle = `rgba(${r() > 0.5 ? '255,250,235' : '120,100,80'},${0.05 + r() * 0.08})`; x.fillRect(r() * w, r() * h, 5 + r() * 16, 3 + r() * 8); } });
  const stairM = toon({ map: P.tex(stoneT, 1.5, 0.5) });
  for (let i = 0; i < 8; i++) { const top = 0.3 * (i + 1); add(box(0.8, top, 3.6), stairM, 12.4 + i * 0.8, top / 2, -0.6, world); add(box(0.82, 0.05, 3.62), M('#f0e6d0'), 12.4 + i * 0.8, top, -0.6, world, NC); }
  add(box(6.6, 0.1, 3.6), stairM, 21.7, 2.35, -0.6, world); add(box(2.0, 2.3, 3.6), stairM, 19.2, 1.2, -0.6, world, NC);
  for (const z of [-2.45]) { const rail = add(box(8.2, 0.1, 0.1), M('#c8312c'), 16.0, 2.3, z, world, NC); rail.rotation.z = Math.atan2(2.4, 6.4); for (let i = 0; i <= 8; i++) add(box(0.07, 1.0, 0.07), M('#c8312c'), 12.2 + i * 0.75, 0.3 * Math.ceil(i * 0.75 / 0.8) + 0.55, z, world, NC); }
  const brick = cv(256, 256, (x, w, h) => { x.fillStyle = '#c8715a'; x.fillRect(0, 0, w, h); for (let j = 0; j < 8; j++) for (let i = 0; i < 5; i++) { x.fillStyle = ['#c0644e', '#d07a62', '#b85a46'][(i + j * 2) % 3]; x.fillRect(i * 64 + (j % 2 ? 32 : 0) - 32, j * 32 + 1, 62, 30); } });
  add(box(14, 6.5, 0.4), toon({ map: P.tex(brick, 5, 2.4) }), 18, 3.25, -3.6, world);
  for (const x of [13, 17, 21, 25]) { add(box(1.5, 1.7, 0.1), M('#4a6a9a'), x, 4.6, -3.36, world, NC); add(box(1.7, 0.12, 0.2), M('#f0e6d0'), x, 3.7, -3.3, world, NC); }
  add(box(14.6, 0.3, 0.8), M('#7a3a2a'), 18, 6.6, -3.5, world, NC);
  for (const [x, c] of [[12.3, '#e8483a'], [14, '#ffd23a'], [15.7, '#2fb8c8'], [24.2, '#e8483a']]) { add(box(0.6, 0.9, 0.05), M(c), x, 2.2 + (x > 20 ? 0.2 : 0), -3.3, world, NC); }
  for (const [x, z] of [[10, -6], [23, -6], [26, -5], [8, -6]]) K.bush(x, z, { s: 1.0, flowers: true });
  K.tree(30, -6, { s: 1.6, leaf: '#d89a3a' }); K.tree(9, -7, { s: 1.5, leaf: '#e0803a' }); K.tree(-14, 6, { s: 1.5, leaf: '#d8a040' });
  for (const [x, z] of [[2, -5], [-9, -4], [15, -3]]) K.lamp(x, z);
  K.bench(-12, -4, 0); K.bench(7, -5, 0);
  // gros plan de la grille : petite haie de pierres du matin (devant les marches) : rangée qui grandit (état S.row)
  // mur d'angle de la cour (fond de la scène d'accroche) : muret + vélos déjà présents dans la library
  // muret du fond de cour
  add(box(7, 1.0, 0.4), M('#c8b898'), -6, 0.5, -5.2, world); add(box(7.2, 0.14, 0.6), M('#e8dcc4'), -6, 1.05, -5.2, world, NC);

  // =====================================================================================  2. SENTIER
  const dirtT = cv(256, 256, (x, w, h) => { x.fillStyle = '#c8975a'; x.fillRect(0, 0, w, h); for (let k = 0; k < 900; k++) { x.fillStyle = ['rgba(100,60,30,0.22)', 'rgba(240,200,140,0.22)', 'rgba(150,110,70,0.2)'][k % 3]; x.beginPath(); x.arc(r() * w, r() * h, 1 + r() * 4, 0, 7); x.fill(); } });
  const pathT = cv(256, 256, (x, w, h) => { x.fillStyle = '#ead2a6'; x.fillRect(0, 0, w, h); for (let k = 0; k < 700; k++) { x.fillStyle = ['rgba(120,80,40,0.2)', 'rgba(255,240,210,0.3)'][k % 2]; x.beginPath(); x.arc(r() * w, r() * h, 1 + r() * 3, 0, 7); x.fill(); } });
  const ang = Math.atan(SLOPE), slen = 20 / Math.cos(ang);
  const hill = grp(210, 3, 0); hill.rotation.z = ang;
  add(box(slen, 1, 34), toon({ map: P.tex(dirtT, 6, 8) }), 0, -0.5, 0, hill, NC);
  add(box(slen, 0.04, 5.6), toon({ map: P.tex(pathT, 8, 1.5) }), 0, 0.02, 0.4, hill, NC);        // le sentier clair
  add(box(18, 1, 34), toon({ map: P.tex(dirtT, 6, 8) }), 229, TOP - 0.5, 0, world, NC);
  add(box(14, 0.04, 6), toon({ map: P.tex(pathT, 6, 1.5) }), 227, TOP + 0.02, 0.4, world, NC);
  // rochers et arbres d'automne le long de la pente
  for (let i = 0; i < 26; i++) { const x = 193 + r() * 44, z = (r() > 0.5 ? 1 : -1) * (2.6 + r() * 9); onSlope(K.rock(x, z, { s: 0.35 + r() * 0.8 }), x); }
  for (let i = 0; i < 12; i++) { const x = 195 + i * 3.6, z = -4.5 - r() * 5; onSlope(K.bush(x, z, { s: 0.9 + r() * 0.6, flowers: false }), x); }
  for (const [x, z, c] of [[196, -6, '#e0803a'], [203, -9, '#d89a3a'], [210, -10, '#e8a24a'], [214, -7.5, '#e0803a'], [224, -9, '#d8a040'], [233, -6, '#e0803a'], [190, 8, '#d89a3a'], [206, 8.5, '#e8a24a'], [232, 8, '#e0803a']]) onSlope(K.tree(x, z, { s: 1.3 + r() * 0.5, leaf: c }), x);
  for (const [x, z] of [[201, 3.2], [205, -3.4], [209, 3.5], [213, -3.3], [217, 3.4]]) onSlope(K.rock(x, z, { s: 0.55 }), x);
  // collines lointaines ocres / roses
  for (const [x, z, rad, c] of [[170, -50, 30, '#d8a868'], [240, -60, 38, '#c8845a'], [300, -55, 34, '#e0b078'], [200, -70, 46, '#b86a4a'], [140, -40, 22, '#d8b078']]) { const h = ball(rad, M(c), x, -rad * 0.35, z, world); }
  // fanion au sommet (poteau + drapeau rouge qui flotte)
  const flagPole = grp(233.5, TOP, -0.5); cyl(0.05, 0.06, 3.4, M('#e8e0d0'), 0, 1.7, 0, flagPole, 8);
  const flagCloth = add(box(1.2, 0.75, 0.03), M('#e8483a'), 0.62, 3.0, 0, flagPole, NC); ball(0.09, M('#ffd23a'), 0, 3.45, 0, flagPole);
  // le caillou qui roule (phrase 10) : gros galet pâle
  const pebble = ball(0.22, M('#a89a88'), 0, 0.2, 0, world, 1.2, 0.8, 1); pebble.visible = false;
  // =====================================================================================  LE SAC À DOS
  const SAC = '#e0a21c', SAC2 = '#b8801a', RED = '#d6322e';
  const bag = grp(0, 0, 0), bagIn = grp(0, 0, 0, bag);
  const body = ball(0.5, M(SAC), 0, 0.62, 0, bagIn, 0.98, 1.15, 0.62);
  const lid = ball(0.5, M(SAC2), 0, 1.0, 0.0, bagIn, 0.95, 0.35, 0.6);
  add(box(0.62, 0.5, 0.2), M(SAC2), 0, 0.42, 0.3, bagIn, NC);                                        // poche avant
  add(box(0.64, 0.06, 0.22), M('#fff0c0'), 0, 0.68, 0.31, bagIn, NC);
  const sh1 = add(box(0.1, 0.9, 0.12), M('#5a3a22'), -0.28, 0.66, -0.28, bagIn, NC), sh2 = add(box(0.1, 0.9, 0.12), M('#5a3a22'), 0.28, 0.66, -0.28, bagIn, NC);
  const sacTop = grp(0, 1.1, 0.0, bagIn), tops = [];
  for (const [x, z, s] of [[-0.2, 0.0, 0.2], [0.12, 0.05, 0.24], [0.0, -0.1, 0.18]]) { const st = add(new THREE.DodecahedronGeometry(s, 0), M('#9a948a'), x, 0, z, sacTop, NC); tops.push(st); }
  // sangle rouge cousue sur le côté (pivot en haut à droite, pend vers le bas)
  const strap = grp(0.47, 0.82, 0.05, bagIn);
  add(box(0.05, 0.12, 0.16), M('#8a1a1a'), 0, 0, 0, strap, NC);                                      // couture
  const bandG = new THREE.BoxGeometry(0.13, 1, 0.04); bandG.translate(0, -0.5, 0);
  const band = add(bandG, M(RED), 0, 0, 0.04, strap, NC); band.scale.y = 0.7;
  const tail = grp(0, -0.7, 0.05, strap);
  add(box(0.18, 0.1, 0.07), M('#f2c14e'), 0, 0, 0.02, tail, NC);                                      // boucle dorée
  add(box(0.15, 0.2, 0.05), M(RED), 0, -0.12, 0, tail, NC);
  // =====================================================================================  PIERRES
  const stones = []; for (let i = 0; i < 14; i++) { const s = 0.15 + (i % 4) * 0.035, m = add(new THREE.DodecahedronGeometry(s, 0), M(['#9a948a', '#b0aa9e', '#868077', '#a89a88'][i % 4]), 0, 0, 0, world, NC); m.rotation.set(i, i * 2, 0); m.visible = false; stones.push(m); }
  // anneau de sangle autour de deux élèves (phrase 12)
  const ring = add(new THREE.TorusGeometry(0.5, 0.05, 6, 28), M(RED), 0, 0, 0, world, NC); ring.rotation.x = Math.PI / 2; ring.scale.set(1.3, 1, 0.45); ring.visible = false;
  // goûter (miche de pain posée sur une serviette) pour le pari
  // =====================================================================================  3. SALLE DE SPORT
  const g0 = grp(GYM[0], 0, GYM[2]);
  const wallT = cv(256, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#bfe0f4'); g.addColorStop(1, '#8cc4e8'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(255,255,255,0.18)'; for (let i = 0; i < 6; i++) x.fillRect(i * 44, 0, 3, h); });
  add(box(34, 9, 0.4), toon({ map: P.tex(wallT, 3, 1) }), 0, 4.5, -5, g0, NC);
  add(box(34, 0.2, 14), M('#d8a060'), 0, -0.1, 2, g0, NC);                                           // parquet
  for (let i = 0; i < 12; i++) add(box(0.04, 0.02, 14), M('#a87a44'), -16 + i * 3, 0.02, 2, g0, NC);
  add(box(34, 1.2, 0.5), M('#e8483a'), 0, 0.6, -4.7, g0, NC);                                       // plinthe rouge
  const board = cv(512, 300, (x, w, h) => { x.fillStyle = '#2a3a5a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#d8a060'; x.lineWidth = 14; x.strokeRect(7, 7, w - 14, h - 14); x.fillStyle = '#fff4d0'; x.font = '900 64px Montserrat, "DejaVu Sans", sans-serif'; x.textAlign = 'center'; x.fillText('JOUR 1', 135, 130); x.fillText('JOUR 30', 370, 130); x.fillStyle = '#ffd23a'; x.font = '900 90px sans-serif'; x.fillText('→', 252, 250); });
  add(box(6, 3.5, 0.1), toon({ map: P.tex(board, 1, 1) }), 3.6, 4.4, -4.7, g0, NC);
  for (const [x, c] of [[-9, '#e8483a'], [-7.6, '#ffd23a'], [-6.2, '#7a5aa0'], [-4.8, '#2fb8c8']]) { add(box(1.2, 2.4, 0.2), M(c), x, 1.8, -4.55, g0, NC); }  // tapis roulés debout
  const dumb = (x, z, c) => { const g = grp(x, 0.18, z, g0); cyl(0.05, 0.05, 1.0, M('#555'), 0, 0, 0, g, 8).rotation.z = Math.PI / 2; for (const sx of [-0.5, 0.5]) { ball(0.2, M(c), sx, 0, 0, g); } };
  dumb(-3, -2.6, '#2a2a3a'); dumb(-1.6, -3.2, '#e8483a'); dumb(8, -2.8, '#ffd23a'); dumb(10, -3.3, '#2fb8c8');
  for (const [x, z] of [[-11, -2.5], [12.5, -2.4]]) { add(box(1.8, 0.4, 0.8), M('#5a3a22'), x, 0.5, z, g0, NC); add(box(1.7, 0.18, 0.7), M('#c8312c'), x, 0.78, z, g0, NC); for (const sx of [-0.7, 0.7]) add(box(0.1, 0.5, 0.6), M('#333'), x + sx, 0.25, z, g0, NC); }
  for (const x of [-13, 14]) K.barrel(GYM[0] + x, -3.5);
  for (const [x, z] of [[-6, 3.5], [6.5, 4.4]]) K.crate(GYM[0] + x, z);
  // fenêtre lumineuse
  add(box(3, 2.4, 0.1), BASIC('#fff4c8'), -3.5, 4.6, -4.7, g0, NC); add(box(0.08, 2.4, 0.14), M('#6a4a32'), -3.5, 4.6, -4.66, g0, NC); add(box(3.2, 0.1, 0.14), M('#6a4a32'), -3.5, 4.6, -4.66, g0, NC);
  // le bras (biceps) : bras en équerre couleur peau, le biceps gonfle avec S.arm
  const arm = grp(GYM[0] + 0.9, 1.8, 0.2), SK = '#f0c8a0';
  add(box(0.6, 0.3, 0.3), M('#2fb8c8'), -0.55, 0.0, 0, arm, NC);                                    // manche de maillot
  const SKIN = '#ffd2aa'; const up = cyl(0.17, 0.18, 1.1, BASIC(SKIN), 0.0, 0, 0, arm, 12); up.rotation.z = Math.PI / 2; up.position.x = 0.2;
  const bic = ball(0.3, BASIC(SKIN), 0.22, 0.25, 0.05, arm, 1.1, 1, 0.95);
  const fore = cyl(0.14, 0.17, 1.0, BASIC(SKIN), 0.8, 0.5, 0, arm, 12); fore.rotation.z = -0.3;
  const fist = ball(0.2, BASIC(SKIN), 1.0, 1.02, 0, arm);
  const arrow = add(new THREE.ConeGeometry(0.25, 0.5, 4), BASIC('#ffd23a'), 0.2, 1.3, 0, arm, NC); arrow.visible = false;

  const ST = (S = {}, f = 0) => {
    E.state(S, f);
    // sac
    const b = S.bag; bag.visible = !!b;
    if (b) {
      bag.position.set(b.pos[0], b.pos[1], b.pos[2]); bag.rotation.set(0, b.yaw ?? 0, b.roll ?? 0); bag.scale.setScalar(b.s ?? 1);
      const fl = clamp(b.fill ?? 0); body.scale.set(0.98 + 0.1 * fl, 1.15 - 0.2 * fl, 0.62 + 0.15 * fl); body.position.y = 0.62 - 0.1 * fl; lid.position.y = 1.0 - 0.22 * fl;
      sacTop.visible = (b.open ?? 0) > 0.2; tops.forEach((t, i) => { t.visible = fl > 0.1 + i * 0.2; });
      strap.rotation.z = (b.swing ?? 0) * 0.5; strap.rotation.x = (b.swing ?? 0) * 0.15; band.scale.y = 0.7 * (b.strapLen ?? 1); tail.position.y = -0.7 * (b.strapLen ?? 1);
      sh1.visible = sh2.visible = b.straps ?? true;
    }
    const L = S.stones || []; stones.forEach((m, i) => { const o = L[i]; m.visible = !!o; if (o) { m.position.set(o[0], o[1], o[2]); m.scale.setScalar(o[3] ?? 1); m.rotation.x = (o[4] ?? 0) + i; m.rotation.z = (o[4] ?? 0) * 0.7; } });
    ring.visible = !!S.ring; if (S.ring) { ring.position.set(S.ring[0], S.ring[1], S.ring[2]); ring.scale.set(S.ring[3] ?? 1.3, 1, 0.45); }
    pebble.visible = !!S.pebble; if (S.pebble) { pebble.position.set(S.pebble[0], S.pebble[1], S.pebble[2]); pebble.rotation.z = S.pebble[3] ?? 0; }
    flagCloth.rotation.y = Math.sin(f * 0.15) * 0.25; flagCloth.position.x = 0.62 + Math.sin(f * 0.15) * 0.05;
    // bras
    const a = clamp(S.arm ?? 0); bic.scale.set(1.1 * (0.5 + 0.9 * a), 0.55 + 1.1 * a, 0.95 * (0.5 + 0.9 * a)); bic.position.y = 0.17 + 0.18 * a; arrow.visible = a > 0.05 && a < 0.98; arrow.position.y = 1.35 + 0.15 * Math.sin(f * 0.3);
    arm.visible = S.arm !== undefined;
  };
  return { DECK: 0, clouds: E.clouds, state: ST, onLight: () => {}, SPOTS: E.SPOTS };
}
