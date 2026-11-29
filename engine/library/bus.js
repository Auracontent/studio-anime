// Library set : bus de ville (intérieur) + rue avec arrêt, trottoir, boutique de vélos et maison (Pourkoipa original).
// INTÉRIEUR (centré en x = 0, coupe sans mur avant) : sol z -1.6..1.9, paroi du fond z = -1.7 avec 6 fenêtres (le paysage défile derrière),
//   banquettes bleues le long de la paroi (assise y = 0.45, z = -1.2), barres jaunes verticales, poste de conduite en x = +4.6, bout du bus x = ±6.2.
//   Caméra côté +z (yaw ~0). SPOTS.bench (banquette), bag (sac d'école posé sur la banquette).
// RUE (centrée en x = 100, z : route -4..0.3, trottoir proche 0.3..3.2 à y = 0.12, boutiques et maisons face à la route à z = 3.5, immeubles de l'autre côté à z = -8) :
//   le bus extérieur (porte sur le côté +z, vers l'avant +x), arrêt de bus (poteau + abri) en x = 98..102, boutique de vélos en x = 135 (deux vélos en vitrine),
//   maison de Malik en x = 165 (porte, marche, boîte aux lettres) avec le vélo rouge cadeau.
// buildBus(ctx, { seed }) retourne { DECK, SPOTS, clouds, state(S, f), onLight }.
// state(S, f) :
//   S.scroll    : vitesse du paysage derrière les fenêtres (m/image, ~0.09 le bus roule, 0 à l'arrêt)     S.shake : tremblement du bus (m)
//   S.wallet    : null | { p: [x, y, z], ry, open (0..1) }   le portefeuille 3D        S.bills : null | { o: [x, y, z], t (images depuis l'envol) }  les billets qui s'envolent
//   S.bag       : 1 montre le sac d'école sur la banquette      S.bus : null | { x, pitch (rad), brake (0..1), door (0..1), z }  le bus extérieur
//   S.bikeRed   : null | { x, z, ry, rot }   le vélo rouge du cadeau (en x = 165 par défaut)       S.note : 1 montre le mot sur le guidon
//   S.shopBike  : 0..1  le vélo rouge est dans la vitrine de la boutique (1) ou parti (0)
import { propKit } from './props.js';
import { makeBike } from './route.js';
export const DECK = 0;
export const SX = 100;
export const SPOTS = { bench: [0.9, 0.45, -1.15], bag: [0.95, 0.62, -1.1], cab: [4.6, 0, 0], stop: [SX, 0, 1.6], door: [SX + 3.1, 0.12, 0.3], shop: [SX + 35, 0, 3.4], home: [SX + 65, 0, 3.4], bikeHome: [SX + 66.5, 0, 2.3] };

const SHOPX = 3.2;
export function buildBus(ctx, { seed = 2911 } = {}) {
  const { THREE, P, scene, world, add, box, tbox, toon } = ctx;
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const r = P.rng(seed), K = propKit(ctx, { seed }), M = (c) => toon({ color: c });
  const BASIC = (c) => new THREE.MeshBasicMaterial({ color: c, fog: false });
  const T = { cast: false };
  const hash = (i, k) => { const x = Math.sin((i + 1) * 12.9898 * (k + 1) + seed) * 43758.5453; return x - Math.floor(x); };
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  // ---------- textures ----------
  const floorT = cv(256, 256, (g, w, h) => { g.fillStyle = '#5a5f6e'; g.fillRect(0, 0, w, h); g.strokeStyle = '#7a8094'; g.lineWidth = 3; for (let i = 0; i < 256; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); }
    for (let k = 0; k < 160; k++) { g.fillStyle = `rgba(${150 + r() * 40 | 0},${150 + r() * 40 | 0},${160 + r() * 40 | 0},0.18)`; g.fillRect(r() * w, r() * h, 3 + r() * 8, 3 + r() * 5); } });
  const asphaltT = cv(512, 512, (g, w, h) => { g.fillStyle = '#7e7c88'; g.fillRect(0, 0, w, h); for (let k = 0; k < 1500; k++) { const v = 105 + r() * 60 | 0; g.fillStyle = `rgba(${v},${v - 4},${v + 8},0.5)`; g.fillRect(r() * w, r() * h, 2 + r() * 4, 2 + r() * 4); } });
  const paveT = cv(256, 256, (g, w, h) => { g.fillStyle = '#cfc3ae'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8f8472'; g.lineWidth = 4; for (let i = 0; i <= 256; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); }
    for (let k = 0; k < 120; k++) { g.fillStyle = `rgba(${170 + r() * 50 | 0},${150 + r() * 40 | 0},${120 + r() * 40 | 0},0.25)`; g.fillRect(r() * w, r() * h, 6 + r() * 12, 6 + r() * 8); } });
  const brickT = (hue) => cv(256, 256, (g, w, h) => { g.fillStyle = '#e0d2bc'; g.fillRect(0, 0, w, h); const bw = 64, bh = 32;
    for (let j = 0; j < 8; j++) for (let i = -1; i < 5; i++) { const x = i * bw + (j % 2 ? bw / 2 : 0), y = j * bh; g.fillStyle = `hsl(${hue + r() * 8},${50 + r() * 14}%,${46 + r() * 12}%)`; g.fillRect(x + 3, y + 3, bw - 6, bh - 6); } });
  const plasterT = (c1) => cv(256, 256, (g, w, h) => { g.fillStyle = c1; g.fillRect(0, 0, w, h); for (let k = 0; k < 300; k++) { g.fillStyle = 'rgba(255,255,255,0.10)'; g.fillRect(r() * w, r() * h, 3 + r() * 9, 3 + r() * 9); } });
  const textSign = (txt, bg, fg, w = 512, h = 160) => cv(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = '#271925'; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10); g.fillStyle = fg; g.font = '900 78px Montserrat, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 4); });
  const plane = (x, z, w, d, m, y = 0.012, par = world) => { const p = add(new THREE.PlaneGeometry(w, d), m, x, y, z, par, T); p.rotation.x = -Math.PI / 2; return p; };

  // sol : prairie à perte de vue (la rue et le bus la recouvrent)
  { const meadowT = cv(512, 512, (g, w, h) => { g.fillStyle = '#8db04a'; g.fillRect(0, 0, w, h); for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(${90 + r() * 70 | 0},${140 + r() * 60 | 0},${50 + r() * 30 | 0},0.55)`; g.beginPath(); g.ellipse(r() * w, r() * h, 2 + r() * 9, 1 + r() * 4, r() * 3, 0, 6.283); g.fill(); } });
    const gr = add(new THREE.PlaneGeometry(3000, 3000), toon({ map: P.tex(meadowT, 300, 300) }), 0, -0.03, 0, world, T); gr.rotation.x = -Math.PI / 2; }
  // =============================== INTÉRIEUR DU BUS ===============================
  const mBody = M('#e9eef4'), mBlue = M('#2f6fb8'), mBlueD = M('#244f88'), mYel = M('#f2c230'), mIron = M('#2f3440'), mGlass = M('#9ed0ee');
  plane(0, 0.15, 12.4, 3.6, toon({ map: P.tex(floorT, 6, 2) }), 0.0);
  add(box(12.4, 0.12, 3.6), M('#3a3d4a'), 0, -0.07, 0.15, world, T);                                    // dessous du plancher
  for (const sx of [-1, 1]) add(box(0.2, 2.6, 3.6), mBody, sx * 6.3, 1.3, 0.15, world, T);              // bouts du bus
  // paroi du fond avec 6 fenêtres : allège, linteau, montants
  const WZ = -1.75;
  add(box(12.6, 0.95, 0.16), mBlue, 0, 0.475, WZ, world, T); add(box(12.6, 0.5, 0.16), mBody, 0, 2.35, WZ, world, T); add(box(12.6, 0.07, 0.2), mYel, 0, 0.97, WZ + 0.04, world, T);
  for (let i = 0; i <= 6; i++) add(box(0.36, 1.2, 0.16), mBody, -6 + i * 2, 1.55, WZ, world, T);
  // fond derrière les fenêtres : ciel, bande de route et décor qui défile
  const sky = add(new THREE.PlaneGeometry(14, 1.9), BASIC('#bfe0f4'), 0, 1.55, WZ - 0.3, world, T);
  const scen = new THREE.Group(); world.add(scen); const scItems = [];
  const bldCols = ['#e8c89a', '#d89a7a', '#b8c8a0', '#a8c0d8', '#e0b0a0', '#d8d098'];
  for (let i = 0; i < 12; i++) { const h = 1.1 + hash(i, 1) * 1.4, w = 1.2 + hash(i, 2) * 1.0, m = M(bldCols[i % 6]); const g = new THREE.Group(); scen.add(g);
    add(box(w, h, 0.5), m, 0, 0.55 + h / 2, 0, g, T); add(box(w * 1.06, 0.12, 0.56), M('#8a4b3a'), 0, 0.55 + h + 0.06, 0, g, T);
    for (let k = 0; k < 2; k++) add(box(0.22, 0.3, 0.05), M('#5a7a9a'), -w * 0.25 + k * w * 0.5, 0.55 + h * 0.6, 0.27, g, T);
    scItems.push({ g, x: -9 + i * 2.2 + hash(i, 3) * 0.6, kind: 'b' }); }
  for (let i = 0; i < 6; i++) { const g = new THREE.Group(); scen.add(g); add(new THREE.CylinderGeometry(0.07, 0.1, 0.9, 6), M('#6b4a32'), 0, 0.5, 0, g, T);
    const c = add(new THREE.IcosahedronGeometry(0.5, 1), M(['#5e9e3e', '#6fae45', '#4f8a38'][i % 3]), 0, 1.2, 0, g, T); c.scale.set(1, 0.9, 1); scItems.push({ g, x: -9.5 + i * 4.1 + 1.1, kind: 't' }); }
  { const g = new THREE.Group(); scen.add(g); add(box(3.0, 1.9, 0.5), M('#f2c230'), 0, 1.5, 0, g, T); add(box(3.2, 0.14, 0.6), M('#d23a32'), 0, 2.5, 0, g, T);
    add(box(2.6, 1.25, 0.06), BASIC('#fff2c8'), 0, 1.2, 0.28, g, T); add(new THREE.PlaneGeometry(2.2, 0.36), toon({ map: P.tex(textSign('VÉLOS', '#d23a32', '#ffffff', 320, 100)) }), 0, 2.05, 0.3, g, T);
    add(box(2.9, 0.5, 0.7), M('#a8503a'), 0, 0.75, 0.55, g, T);
    for (const [dx, col] of [[-0.72, '#d6262e'], [0.72, '#2f7ad8']]) { const bk = makeBike(ctx, col); g.add(bk.g); bk.g.position.set(dx, 1.0, 0.6); bk.g.scale.setScalar(0.85); bk.g.rotation.y = 0; }
    scItems.push({ g, x: SHOPX, kind: 's' }); }
  scen.position.z = WZ - 0.7; const SL = 26.4;
  // banquettes bleues sous les fenêtres + dossier + montants
  for (const x0 of [-4.4, -1.4, 1.6, 4.0]) { const L = 2.4; add(box(L, 0.14, 0.62), mBlue, x0, 0.45, -1.35, world, T); add(box(L, 0.5, 0.12), mBlueD, x0, 0.8, -1.64, world, T); add(box(L, 0.26, 0.5), mBlueD, x0, 0.22, -1.38, world, T); }
  // barres jaunes verticales (loin des visages : en x = -3.2 et 2.9) + barre horizontale haute au fond
  for (const x of [-3.2, 3.0]) { add(new THREE.CylinderGeometry(0.035, 0.035, 2.5, 8), mYel, x, 1.25, 0.65, world, T); }
  add(new THREE.CylinderGeometry(0.03, 0.03, 12, 8), mYel, 0, 2.5, -1.3, world, T).rotation.z = Math.PI / 2;
  for (let i = 0; i < 8; i++) { const x = -5.2 + i * 1.5; add(new THREE.CylinderGeometry(0.012, 0.012, 0.3, 4), mIron, x, 2.35, -1.3, world, T); add(new THREE.TorusGeometry(0.1, 0.018, 6, 12), mIron, x, 2.14, -1.3, world, T); }
  // plan du réseau + panneau « STOP » + affiche
  add(new THREE.PlaneGeometry(1.3, 0.45), toon({ map: P.tex(textSign('LIGNE 12', '#ffd23a', '#271925', 512, 180)) }), -2.0, 2.28, WZ + 0.09, world, T);
  add(new THREE.PlaneGeometry(0.9, 0.34), toon({ map: P.tex(textSign('STOP', '#d23a32', '#ffffff', 384, 144)) }), 2.7, 2.28, WZ + 0.09, world, T);
  // poste de conduite : tableau de bord, volant, écran de ticket
  add(box(1.4, 0.9, 1.0), M('#3a3d4a'), 5.5, 0.45, -0.1, world, T); add(box(0.5, 0.06, 0.4), M('#c9ced6'), 5.2, 0.98, 0.2, world, T).rotation.x = -0.5;
  add(new THREE.TorusGeometry(0.22, 0.03, 6, 14), mIron, 5.0, 1.15, 0.28, world, T).rotation.x = -0.6;
  add(box(0.9, 0.5, 0.06), BASIC('#7ad6ff'), 5.6, 1.6, -1.2, world, T);
  // sac d'école sur la banquette (visible quand S.bag = 1)
  const bag = new THREE.Group(); bag.position.set(...SPOTS.bag); world.add(bag);
  add(box(0.42, 0.5, 0.2), M('#d23a32'), 0, 0.22, 0, bag, T); add(box(0.4, 0.2, 0.22), M('#a8281f'), 0, 0.4, 0.01, bag, T); add(box(0.16, 0.14, 0.04), M('#f2c230'), 0, 0.28, 0.12, bag, T);
  add(new THREE.TorusGeometry(0.12, 0.02, 6, 12, Math.PI), M('#5a3a22'), 0, 0.5, 0, bag, T);
  // portefeuille 3D
  const wal = new THREE.Group(); world.add(wal);
  const mLea = M('#8a4b22'), mLeaL = M('#a8662e');
  add(box(0.24, 0.034, 0.16), mLea, 0, 0.017, 0, wal, T);
  const flap = new THREE.Group(); flap.position.set(0, 0.034, -0.08); wal.add(flap); add(box(0.24, 0.024, 0.15), mLeaL, 0, 0.012, 0.075, flap, T); add(box(0.04, 0.03, 0.03), M('#e8c05a'), 0, 0.02, 0.15, flap, T);
  const cash = []; for (let i = 0; i < 4; i++) { const c = add(box(0.2, 0.012, 0.13), M(['#8fbf72', '#b9d9a0', '#e8a85a', '#8fbf72'][i]), (i - 1.5) * 0.01, 0.04 + i * 0.012, 0.01 * (i - 1.5), wal, T); cash.push(c); }
  // billets qui s'envolent
  const billM = [M('#8fbf72'), M('#e8a85a'), M('#b9d9a0')], bills = [];
  for (let i = 0; i < 9; i++) { const b = add(new THREE.PlaneGeometry(0.26, 0.14), billM[i % 3], 0, 0, 0, world, T); b.material = b.material.clone(); b.material.side = THREE.DoubleSide; bills.push(b); }

  // =============================== RUE (x = SX) ===============================
  const GX = SX;
  plane(GX + 40, -1.85, 200, 4.3, toon({ map: P.tex(asphaltT, 40, 1) }), 0.01);
  for (let i = 0; i < 26; i++) plane(GX - 20 + i * 4.8, -1.85, 2.0, 0.14, M('#f4f1e8'), 0.016);               // tirets de la ligne centrale
  plane(GX + 40, 4.65, 200, 8.7, toon({ map: P.tex(paveT, 80, 1.4) }), 0.125);                                // trottoir proche
  add(box(200, 0.14, 0.2), M('#a8a29a'), GX + 40, 0.07, 0.3, world, T);                                       // bordure
  plane(GX + 40, -6.0, 200, 3.0, toon({ map: P.tex(paveT, 80, 1.4) }), 0.125); add(box(200, 0.14, 0.2), M('#a8a29a'), GX + 40, 0.07, -4.1, world, T);
  // façades proches (face à la route, z = 3.5) : boutiques en brique / crépi colorés
  const shopCols = ['#d89a7a', '#a8c0d8', '#e8d08a', '#b8c8a0', '#d8a0a8', '#c8b8d8'];
  const FZ = 9.5;
  const facade = (x, w, h, i, depth = 3) => { const m = i % 2 ? toon({ map: P.tex(brickT(10 + i * 7), w / 2.5, h / 2.5) }) : toon({ map: P.tex(plasterT(shopCols[i % 6]), w / 2.5, h / 2.5) });
    add(tbox(w, h, depth, 3), m, x, h / 2, FZ + depth / 2, world); add(box(w + 0.3, 0.3, depth + 0.3), M('#6e6a76'), x, h + 0.15, FZ + depth / 2, world, T);
    for (let k = 0; k < Math.floor(w / 3); k++) { const wx = x - w / 2 + 1.5 + k * 3; add(box(1.2, 1.2, 0.1), M('#8fb6d8'), wx, h - 1.6, FZ - 0.04, world, T); add(box(1.4, 0.1, 0.18), M('#f4f1e8'), wx, h - 2.25, FZ - 0.08, world, T); } };
  const FAC = [[SX - 18, 8, 6.4], [SX - 9, 7, 5.6], [SX + 4, 10, 6.8], [SX + 15, 8, 5.8], [SX + 25, 9, 6.6], [SX + 90, 9, 6.0]];
  FAC.forEach(([x, w, h], i) => facade(x, w, h, i));
  // boutique de vélos (x = SX + 35) : vitrine, enseigne, deux vélos
  { const sx = SPOTS.shop[0], w = 12;
    add(tbox(w, 5.6, 3, 3), toon({ map: P.tex(plasterT('#e8c040'), 5, 2.2) }), sx, 2.8, 5.0, world); add(box(w + 0.3, 0.3, 3.3), M('#6e6a76'), sx, 5.75, 5.0, world, T);
    add(box(8, 2.4, 0.12), BASIC('#bfe0f4'), sx, 1.7, 3.43, world, T); add(box(8.3, 0.18, 0.2), M('#271925'), sx, 2.95, 3.42, world, T); add(box(8.3, 0.18, 0.2), M('#271925'), sx, 0.48, 3.42, world, T);
    for (const dx of [-4.1, 0, 4.1]) add(box(0.18, 2.6, 0.2), M('#271925'), sx + dx, 1.7, 3.42, world, T);
    add(new THREE.PlaneGeometry(6.4, 1.1), toon({ map: P.tex(textSign('VÉLOS & CIE', '#d23a32', '#ffffff', 640, 140)) }), sx, 4.3, 3.43, world, T);
    add(box(2.0, 2.1, 0.1), M('#7a4a2a'), sx + 5.2, 1.05, 3.42, world, T); }
  // maison de Malik (x = SX + 65) : façade crème, porte rouge, marche, boîte aux lettres, pot de fleurs
  { const hx = SPOTS.home[0];
    add(tbox(10, 6, 3, 3), toon({ map: P.tex(plasterT('#f0dcb4'), 4, 2.4) }), hx, 3, 5.0, world); add(box(10.4, 0.5, 3.4), M('#a8503a'), hx, 6.25, 5.0, world, T);
    add(box(1.6, 2.6, 0.14), M('#c8312c'), hx, 1.3, 3.45, world, T); add(new THREE.SphereGeometry(0.07, 8, 6), M('#e8c05a'), hx + 0.5, 1.2, 3.38, world, T);
    add(box(2.4, 0.18, 0.7), M('#a8a29a'), hx, 0.21, 3.1, world, T); add(box(2.0, 0.1, 0.5), M('#bdb7ae'), hx, 0.19, 2.85, world, T);
    for (const dx of [-3.2, 3.2]) { add(box(1.3, 1.4, 0.1), M('#8fb6d8'), hx + dx, 3.2, 3.46, world, T); add(box(1.5, 0.1, 0.2), M('#f4f1e8'), hx + dx, 2.45, 3.4, world, T); }
    K.pot(hx - 1.7, 3.1); K.pot(hx + 1.7, 3.1);
    add(box(0.4, 0.3, 0.2), M('#f2c230'), hx + 1.1, 1.3, 3.35, world, T); }
  // le vélo rouge cadeau + le mot
  const gift = makeBike(ctx, '#d6262e');
  const noteM = new THREE.MeshBasicMaterial({ map: P.tex(cv(256, 160, (g, w, h) => { g.fillStyle = '#fffaf0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d8a060'; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8); g.fillStyle = '#3b2a20'; g.font = '800 30px Montserrat, Arial, sans-serif'; g.textAlign = 'center'; g.fillText('Merci', w / 2, 56); g.fillText("d'être", w / 2, 92); g.fillText('redescendu.', w / 2, 128); })), fog: false, side: THREE.DoubleSide });
  const note = add(new THREE.PlaneGeometry(0.34, 0.21), noteM, 0, 0, 0, world, T); note.rotation.y = Math.PI;
  // arrêt de bus : poteau, panneau, abri vitré, banc
  { const ax = SX - 3.6; add(new THREE.CylinderGeometry(0.05, 0.05, 2.8, 8), mIron, ax, 1.4, 0.7, world, T); add(new THREE.PlaneGeometry(0.7, 0.55), toon({ map: P.tex(textSign('12', '#2f6fb8', '#ffffff', 256, 200)) }), ax, 2.6, 0.76, world, T);
    add(box(0.06, 2.3, 0.06), mIron, SX - 8, 1.2, 2.6, world, T); add(box(0.06, 2.3, 0.06), mIron, SX - 5, 1.2, 2.6, world, T); add(box(3.4, 0.08, 1.4), mIron, SX - 6.5, 2.35, 2.4, world, T);
    add(box(2.9, 1.5, 0.04), BASIC('#bfe0f4'), SX - 6.5, 1.5, 3.0, world, T); K.bench(SX - 6.5, 3.0, Math.PI); }
  // habillage de la rue : arbres, lampadaires, bancs, poubelles, pots
  for (const x of [SX - 14, SX - 2, SX + 10, SX + 20, SX + 30, SX + 45, SX + 58, SX + 72, SX + 82]) K.lamp(x, 8.6, { h: 3.2 });
  for (const x of [SX - 12, SX + 8, SX + 22, SX + 48, SX + 60, SX + 80]) K.tree(x, 8.0, { s: 0.9 });
  for (const x of [SX - 16, SX - 4, SX + 12, SX + 28, SX + 50, SX + 62, SX + 78]) K.tree(x, -7.0, { s: 1.0 });
  K.barrel(SX + 3, 8.4); K.barrel(SX + 26, 8.4, { s: 0.9 }); K.crate(SX + 48.4, 8.4); K.cafe(SX + 17, 7.5); K.cafe(SX + 78, 2.0); K.sign(SX + 33, 0.9, '12', 0.0);
  // immeubles de l'autre côté de la route (z = -8)
  for (let i = 0; i < 12; i++) { const x = SX - 24 + i * 11, h = 5 + hash(i, 5) * 3.5; add(tbox(9, h, 3, 3), toon({ map: P.tex(plasterT(shopCols[(i + 2) % 6]), 3.6, h / 2.5) }), x, h / 2, -9.5, world);
    add(box(9.3, 0.4, 3.3), M('#6e6a76'), x, h + 0.2, -9.5, world, T); for (let k = 0; k < 3; k++) for (let j = 0; j < 2; j++) add(box(1.1, 1.3, 0.1), M('#8fb6d8'), x - 2.8 + k * 2.8, 2.2 + j * 2.4, -7.95, world, T); }
  K.verge(SX - 30, SX + 100, -7.2, -6.6, { density: 1.5 });
  // =============================== BUS EXTÉRIEUR ===============================
  const bus = new THREE.Group(); world.add(bus);
  const mBus = M('#2f8fb8'), mBusC = M('#f4efe2'), mDark = M('#242a38');
  add(box(8.6, 1.5, 2.5), mBus, 0, 1.15, 0, bus); add(box(8.6, 0.8, 2.5), mBusC, 0, 2.3, 0, bus); add(box(8.7, 0.12, 2.6), mYel, 0, 2.72, 0, bus);
  add(box(8.65, 0.1, 2.55), mYel, 0, 1.52, 0, bus, T);
  for (let i = 0; i < 5; i++) add(box(1.2, 0.72, 0.06), toon({ color: '#6aa8d8' }), -3.1 + i * 1.5, 2.35, 1.27, bus, T);
  add(box(0.06, 0.72, 2.2), toon({ color: '#6aa8d8' }), 4.33, 2.3, 0, bus, T);                                 // pare-brise
  add(box(1.0, 1.9, 0.1), mDark, 3.1, 1.15, 1.26, bus, T); add(box(0.9, 0.26, 0.5), M('#c9ced6'), 3.1, 0.2, 1.5, bus, T);   // porte ouverte + marche
  const door = add(box(0.5, 1.8, 0.08), M('#a8c8e0'), 3.6, 1.15, 1.3, bus, T);
  add(new THREE.PlaneGeometry(1.6, 0.34), toon({ map: P.tex(textSign('12 CENTRE', '#111', '#ffb02e', 384, 96)) }), 3.3, 3.0, 1.31, bus, T);
  const brakeM = [BASIC('#5a1a1a'), BASIC('#5a1a1a')]; const bl1 = add(box(0.08, 0.3, 0.4), brakeM[0], -4.32, 0.9, 0.8, bus, T), bl2 = add(box(0.08, 0.3, 0.4), brakeM[1], -4.32, 0.9, -0.8, bus, T);
  for (const sz of [-0.8, 0.8]) add(box(0.08, 0.26, 0.4), BASIC('#fff0b0'), 4.32, 0.7, sz, bus, T);
  const wheels = [];
  for (const wx of [-2.8, 2.8]) for (const sz of [-1.25, 1.25]) { const w = new THREE.Group(); w.position.set(wx, 0.5, sz); bus.add(w); add(new THREE.CylinderGeometry(0.5, 0.5, 0.3, 14), mDark, 0, 0, 0, w, T).rotation.x = Math.PI / 2; add(new THREE.CylinderGeometry(0.26, 0.26, 0.32, 10), M('#b9bec6'), 0, 0, 0, w, T).rotation.x = Math.PI / 2; wheels.push(w); }
  // ---------- nuages ----------
  const clouds = [];
  { const rr = P.rng(91); for (let i = 0; i < 8; i++) { const c = cv(600, 400, () => {}); const pen = new ctx.T.Pen(c.getContext('2d')); pen.ol = 0; pen.g.translate(300, 200); pen.g.scale(1.4, 1.2); pen.g.translate(-300, -200); ctx.T.fxCloud(pen, i + 3);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: P.tex(c), transparent: true, fog: false, depthWrite: false }));
    const a = rr() * 6.283, d = 650 + rr() * 250; m.position.set(Math.cos(a) * d, 140 + rr() * 140, Math.sin(a) * d); m.scale.setScalar(170 + rr() * 140); m.userData.ndSkip = true; m.renderOrder = -1; scene.add(m); clouds.push(m); } }

  // =============================== ÉTAT ===============================
  const state = (S, f) => {
    // paysage derrière les fenêtres : défile vers la droite quand le bus avance vers la gauche... ici le bus roule vers +x : le décor file vers -x
    const off = (S.off ?? 0);
    for (const it of scItems) { let x = it.x - off; x = ((x + 13.2) % SL + SL) % SL - 13.2; it.g.position.set(x, it.kind === 't' ? 0 : 0, it.kind === 't' ? 0.2 : 0); it.g.position.y = 0.0; }
    const sh = S.shake || 0; scen.position.y = sh * Math.sin(f * 1.7);
    // portefeuille
    if (S.wallet) { wal.visible = true; wal.position.set(...S.wallet.p); wal.rotation.set(0, S.wallet.ry || 0, 0); flap.rotation.x = -(S.wallet.open ?? 0) * 2.1; cash.forEach((c, i) => { c.visible = (S.wallet.open ?? 0) > 0.2 || i < 1; c.position.y = 0.04 + i * 0.012 + (S.wallet.open ?? 0) * 0.02 * i; }); } else wal.visible = false;
    // billets qui s'envolent
    bills.forEach((b, i) => {
      if (!S.bills) { b.visible = false; return; }
      const t = Math.max(0, S.bills.t) / 30, o = S.bills.o, a = hash(i, 7) * 6.283, v = 0.6 + hash(i, 8) * 1.1, up = 1.8 + hash(i, 9) * 1.6;
      const air = 1.4 + hash(i, 10) * 1.6;   // durée de vol en secondes
      const u = Math.min(1, t / air), y = Math.max(0.02, o[1] + up * t - 2.2 * t * t * (0.35 + 0.1 * hash(i, 11)) * (1 + t * 0.4));
      const drift = u < 1 ? 1 - Math.pow(1 - u, 2) : 1;
      b.visible = true; b.position.set(o[0] + Math.cos(a) * v * drift * 0.9, y, o[2] + Math.sin(a) * v * drift * 0.5 + 0.1);
      const fl = u < 1 ? 1 : 0; b.rotation.set(-Math.PI / 2 + fl * Math.sin(t * 7 + i) * 0.9, fl * Math.sin(t * 5 + i * 2) * 0.8, a * (1 - fl) + fl * t * 3);
    });
    bag.visible = !!S.bag;
    // bus extérieur
    if (S.bus) { bus.visible = true; bus.position.set(S.bus.x, 0, S.bus.z ?? -1.7); bus.rotation.set(0, 0, S.bus.pitch || 0); bl1.material.color.set(S.bus.brake ? '#ff2a1a' : '#5a1a1a'); bl2.material.color.set(S.bus.brake ? '#ff2a1a' : '#5a1a1a'); door.position.z = 1.3 + 0.9 * (S.bus.door ?? 1) * 0 + 0.0;
      door.visible = (S.bus.door ?? 1) < 0.5; for (const w of wheels) w.rotation.z = -(S.bus.x * 2.0); } else bus.visible = false;
    // vélo rouge cadeau
    if (S.bikeRed) { gift.set(S.bikeRed.x, S.bikeRed.z, { ry: S.bikeRed.ry ?? 0, rot: S.bikeRed.rot ?? 0, y: S.bikeRed.y ?? 0.12, vis: true }); } else gift.set(0, 0, { vis: false });
    note.visible = !!(S.note && S.bikeRed); if (note.visible) note.position.set(S.bikeRed.x + 0.38 * Math.cos(S.bikeRed.ry ?? 0), (S.bikeRed.y ?? 0.12) + 1.08, S.bikeRed.z - 0.38 * Math.sin(S.bikeRed.ry ?? 0) + 0.06);
  };
  return { DECK, SPOTS, clouds, gift, state, onLight: () => {} };
}
