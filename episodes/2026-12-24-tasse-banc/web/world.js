// Monde de « Une tasse sur un banc vide » (Vie quotidienne, petite gare de province sous la neige).
// Plate-forme de neige (y = 0), banc au centre (x = 0), kiosque à gauche (x = -9), hall vitré + machine à café à droite (x = 12),
// deux voies au fond (z = -8 et z = -13, le train attend sur la voie du fond), aiguillage avec levier en x = -13, bulle « veste » en x = 300.
// Animé par S : cupY (tasse qui se pose), cup1 / cup2 (visibles), plaid 0..1, gloves 0|1, mach 0..1 (machine allumée), lever 0..1, frost 0..1,
//   trainX (décalage du train), trainLit 0..1, bub (bulle visible), zip 0..1 (fermeture éclair), shake (mains qui tremblent), mug3 (tasse dans la main de Gérard : pas ici).
import { loadModels } from '../models.js';
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const BENCH = [0, 0, 0], SEAT = 0.95, CUP = [0.65, SEAT, 0.05], GLOVES = [1.3, SEAT, 0.12], MACH = [11.2, 0, -2.2], LEVER = [-18, 0, -5.4];
export const BUB = [300, 0, 0];

export async function buildWorld(ctx) {
  const { THREE, P, world, add, box, toon } = ctx;
  const MK = await loadModels(ctx), NC = { cast: false };
  const M = (c, o = {}) => toon({ color: c, ...o }), BAS = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, fog: false, ...o });
  const grp = (x, y, z, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const cyl = (rt, rb, h, mat, x, y, z, parent = world, seg = 20, o = {}) => add(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z, parent, o);
  const ball = (r, mat, x, y, z, parent = world, o = {}) => add(new THREE.SphereGeometry(r, 14, 10), mat, x, y, z, parent, o);
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const r = P.rng(2424);
  const skipNd = (m) => { m.userData.ndSkip = true; return m; };
  const txt = (w, h, bg, fg, t, size = 70, border = true) => cv(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); if (border) { g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(10, 10, w - 20, h - 20); } g.fillStyle = fg; g.font = `900 ${size}px Montserrat, "DejaVu Sans", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, w / 2, h / 2 + 4); });
  const SNOW = '#f2f6ff', SNOW2 = '#dfe8f6';

  // ---------- sol : neige + quai ----------
  const snowT = P.tex(cv(256, 256, (g, w, h) => { g.fillStyle = '#e8eef8'; g.fillRect(0, 0, w, h); for (let k = 0; k < 300; k++) { g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.8)' : 'rgba(140,160,210,0.2)'; g.beginPath(); g.ellipse(r() * w, r() * h, 6 + r() * 16, 2 + r() * 5, 0, 0, 7); g.fill(); } }), 60, 60);
  const ground = add(new THREE.PlaneGeometry(500, 500), toon({ map: snowT }), 0, -0.02, -40, world, NC); ground.rotation.x = -Math.PI / 2; skipNd(ground);
  const platT = P.tex(cv(256, 256, (g, w, h) => { g.fillStyle = '#c9cfdc'; g.fillRect(0, 0, w, h); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { g.fillStyle = (i + j) % 2 ? '#bcc3d2' : '#d3d9e6'; g.fillRect(i * 64 + 2, j * 64 + 2, 60, 60); } for (let k = 0; k < 90; k++) { g.fillStyle = 'rgba(255,255,255,0.75)'; g.beginPath(); g.ellipse(r() * w, r() * h, 3 + r() * 12, 2 + r() * 4, 0, 0, 7); g.fill(); } }), 22, 4);
  add(box(60, 0.3, 10), toon({ map: platT }), 0, 0.0, 1.5, world, NC);                  // dalle du quai (z de -3.5 à 6.5), dessus à y = 0.15
  add(box(60, 0.08, 0.35), M('#f2c230'), 0, 0.16, -3.2, world, NC);                      // ligne jaune de sécurité
  add(box(60, 0.4, 0.6), M(SNOW), 0, 0.2, -3.6, world, NC);                              // bourrelet de neige au bord
  // ---------- voies : gravier, traverses, rails ----------
  const track = (z) => { add(box(120, 0.16, 3.4), M('#7a7a86'), 0, 0.04, z, world, NC); for (let i = 0; i < 80; i++) add(box(0.4, 0.12, 2.5), M('#5a4636'), -60 + i * 1.5, 0.2, z, world, NC); for (const dz of [-0.7, 0.7]) add(box(120, 0.14, 0.14), M('#9aa0ae'), 0, 0.3, z + dz, world, NC); add(box(120, 0.05, 3.0), M(SNOW), 0, 0.17, z + 1.25, world, NC); };
  track(-7.2); track(-12.8);
  // ---------- banc de gare (l'objet de l'histoire, grand, enneigé) ----------
  const bench = grp(BENCH[0], 0, BENCH[2]);
  const wood = M('#3f7a9a'), iron = M('#2f3440');
  add(box(3.4, 0.14, 1.0), wood, 0, SEAT - 0.07 + 0.15, 0, bench, { cast: true });
  for (let k = 0; k < 2; k++) add(box(3.4, 0.26, 0.06), wood, 0, SEAT + 0.42 + k * 0.3, -0.46 - k * 0.05, bench);
  for (const x of [-1.5, 1.5]) { add(box(0.12, SEAT, 0.9), iron, x, SEAT / 2 + 0.15, 0, bench, NC); add(box(0.12, 1.0, 0.1), iron, x, SEAT + 0.4, -0.46, bench, NC); }
  add(box(3.0, 0.1, 0.8), M(SNOW), 0, SEAT + 0.06 + 0.15, -0.05, bench, NC);             // neige sur le banc : cachée par plaid / tasses (petit liseré)
  bench.children[bench.children.length - 1].scale.set(1, 1, 0.3); bench.children[bench.children.length - 1].position.z = -0.4;
  // ---------- tasses (grandes, lisibles) ----------
  const mkCup = (col, rim) => { const g = new THREE.Group(); cyl(0.26, 0.2, 0.46, M(col), 0, 0.23, 0, g, 22); cyl(0.255, 0.255, 0.04, BAS(rim), 0, 0.47, 0, g, 22, NC);
    const h = add(new THREE.TorusGeometry(0.13, 0.04, 8, 14, Math.PI), M(col), 0.3, 0.24, 0, g, NC); h.rotation.z = -Math.PI / 2; cyl(0.2, 0.2, 0.02, BAS('#5a2a14'), 0, 0.46, 0, g, 18, NC); return g; };
  const cup1 = mkCup('#f7efdc', '#fffaf0'); cup1.position.set(CUP[0], CUP[1] + 0.15, CUP[2]); world.add(cup1);
  const cup2 = mkCup('#f2c230', '#fff0d8'); cup2.position.set(-0.95, SEAT + 0.15 + 0.04, 0.12); world.add(cup2);
  // plaid écossais qui se déplie sur le banc
  const plaidT = P.tex(cv(128, 128, (g, w, h) => { g.fillStyle = '#c8302a'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,0.8)'; for (let i = 0; i < 4; i++) { g.fillRect(i * 32 + 12, 0, 8, h); g.fillRect(0, i * 32 + 12, w, 8); } g.fillStyle = 'rgba(40,20,60,0.35)'; g.fillRect(0, 60, w, 8); g.fillRect(60, 0, 8, h); }), 3, 1);
  const plaid = add(box(1.9, 0.05, 0.9), toon({ map: plaidT }), -1.0, SEAT + 0.15 + 0.025, 0.02, world, NC);
  // gants épais (le plant) : deux moufles orange bien visibles
  const gloves = grp(GLOVES[0], GLOVES[1] + 0.15, GLOVES[2]);
  for (const k of [0, 1]) { const m = grp(k * 0.42, 0, k * 0.08, gloves); m.rotation.y = k ? -0.3 : 0.2; add(box(0.3, 0.1, 0.4), M('#ff8a1a'), 0, 0.05, 0, m, NC); ball(0.17, M('#ff8a1a'), 0, 0.1, 0.22, m, NC).scale.set(1, 0.6, 1.1); ball(0.08, M('#ff8a1a'), 0.17, 0.1, 0.1, m, NC); add(box(0.32, 0.06, 0.1), M('#3a2a4a'), 0, 0.07, -0.18, m, NC); }

  // ---------- kiosque (x = -9) : comptoir, auvent rayé, étagères, lumière chaude ----------
  const ki = grp(-9.5, 0.15, -1.2);
  add(box(5.6, 3.4, 0.2), M('#3a6a8a'), 0, 1.7, -1.5, ki); for (const sx of [-1, 1]) add(box(0.2, 3.4, 3.1), M('#2f5a78'), sx * 2.8, 1.7, 0, ki);
  add(box(5.8, 0.5, 3.6), M('#2a4a66'), 0, 3.6, 0, ki); add(box(6.0, 0.35, 3.8), M(SNOW), 0, 3.97, 0, ki, NC);
  add(box(5.4, 2.2, 0.12), BAS('#ffbe62'), 0, 1.6, -1.3, ki, NC);                              // fond éclairé
  add(box(5.4, 1.0, 0.7), M('#8a5430'), 0, 0.5, 1.2, ki); add(box(5.7, 0.14, 0.9), M('#c8a070'), 0, 1.05, 1.2, ki, NC);   // comptoir
  const awT = P.tex(cv(128, 64, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#d8321f'; g.fillRect(i * 16, 0, 16, h); } }), 3, 1);
  const aw = add(box(6.2, 0.14, 1.6), toon({ map: awT }), 0, 3.0, 1.7, ki, NC); aw.rotation.x = 0.28;
  add(box(0.1, 3.0, 0.1), M('#2f3440'), -2.9, 1.5, 2.3, ki, NC); add(box(0.1, 3.0, 0.1), M('#2f3440'), 2.9, 1.5, 2.3, ki, NC);
  add(box(4.6, 0.7, 0.1), toon({ map: P.tex(txt(512, 96, '#fff0d0', '#a0301c', 'KIOSQUE · CAFÉ CHAUD', 44), 1, 1) }), 0, 3.5, 2.5, ki, NC);
  for (let i = 0; i < 4; i++) { const sh = add(box(4.4, 0.1, 0.5), M('#c8a070'), 0, 1.4 + i * 0.5, -1.0, ki, NC); for (let k = 0; k < 5; k++) { const jar = cyl(0.14, 0.14, 0.3, M(['#e8483a', '#f2c230', '#3a8ad8', '#f4f1e6', '#d8721f'][(i + k) % 5]), -1.8 + k * 0.9, 1.6 + i * 0.5, -1.0, ki, 10, NC); } }
  cyl(0.2, 0.2, 0.6, M('#9aa0ae'), -1.9, 1.4, 1.2, ki, 12, NC); cyl(0.24, 0.24, 0.5, M('#d8321f'), 1.7, 1.35, 1.2, ki, 12, NC);    // thermos et bouilloire sur le comptoir
  const kl = BAS('#fff0b8'); ball(0.3, kl, -2.3, 3.3, 2.0, ki, NC);
  // présentoir de journaux
  for (let k = 0; k < 4; k++) add(box(0.5, 0.7, 0.05), M(['#f2c230', '#3a8ad8', '#d8321f', '#f4f1e6'][k]), -3.7 + k * 0.1, 1.2 - k * 0.0, 0.5 + k * 0.5, ki, NC).rotation.y = 0.5;

  // ---------- hall vitré (x = 12) + machine à café ----------
  const hall = grp(12.5, 0.15, -1.2);
  add(box(10, 4.4, 0.2), M('#c8a070'), 0, 2.2, -2.0, hall); add(box(0.2, 4.4, 4.2), M('#c8a070'), 5.0, 2.2, 0, hall); add(box(0.2, 4.4, 4.2), M('#c8a070'), -5.0, 2.2, 0, hall);
  add(box(10.4, 0.5, 4.6), M('#7a3a2a'), 0, 4.6, 0, hall); add(box(10.8, 0.4, 5.0), M(SNOW), 0, 5.05, 0, hall, NC);
  add(box(9.6, 0.1, 3.8), M('#e8dfd0'), 0, 0.03, 0, hall, NC);
  add(box(9.8, 1.1, 0.12), M('#2f5a78'), 0, 3.75, 2.1, hall, NC); add(box(5.6, 0.8, 0.1), toon({ map: P.tex(txt(512, 96, '#f4f1e6', '#2f5a78', 'SAINT-AUBIN', 52), 1, 1) }), 0, 3.75, 2.2, hall, NC);
  for (const px of [-4.9, -1.6, 1.6, 4.9]) add(box(0.2, 3.4, 0.2), M('#5a3a2a'), px, 1.7, 2.1, hall, NC);
  add(box(9.6, 2.2, 0.08), BAS('#fff0c8', { transparent: true, opacity: 0.0 }), 0, 1.6, -1.85, hall, NC);
  add(box(4, 1.6, 0.1), M('#e0c898'), -2.8, 2.0, -1.85, hall, NC); add(box(3.4, 1.3, 0.05), toon({ map: P.tex(txt(256, 128, '#3a5a8a', '#ffffff', 'DÉPARTS', 40), 1, 1) }), -2.8, 2.0, -1.78, hall, NC);
  const hl = BAS('#fff0b8'); for (const x of [-2.5, 2.5]) cyl(0.5, 0.4, 0.2, hl, x, 4.2, 0.4, hall, 12, NC);
  for (const x of [3.3, 4.2]) MK.put('meubles/chair_B', hall.position.x + x, 0.15, hall.position.z + 0.2, { s: 1.5, yaw: 180 });
  for (const [dx, dy] of [[-4.4, 2.4], [0.9, 2.5], [2.3, 2.2], [3.6, 2.5]]) MK.put('meubles/pictureframe_' + (dx > 2 ? 'medium' : 'large_A'), hall.position.x + dx, hall.position.y + dy, hall.position.z - 1.7, { s: 1.6, raw: false });
  MK.put('meubles/lamp_standing', hall.position.x + 4.5, 0.15, hall.position.z - 1.0, { s: 1.5 });
  MK.put('meubles/cactus_medium_A', hall.position.x + 2.3, 0.15, hall.position.z + 0.3, { s: 1.4 });
  // la machine (rouge, écran qui s'éteint)
  const mach = grp(MACH[0], 0.15, MACH[2]);
  const machMat = M('#d8321f'); add(box(2.0, 3.1, 1.3), machMat, 0, 1.55, 0, mach); add(box(2.04, 0.3, 1.34), M('#2a2a30'), 0, 3.15, 0, mach, NC); add(box(1.5, 0.12, 0.3), M('#2a2a30'), 0, 1.0, 0.7, mach, NC);
  add(box(1.5, 0.9, 0.1), M('#3a3a44'), 0, 1.7, 0.68, mach, NC);                              // fenêtre du gobelet
  const scrMat = BAS('#7affc8'); const scr = add(box(1.1, 0.5, 0.06), scrMat, 0, 2.5, 0.68, mach, NC); skipNd(scr);
  const bulbMat = BAS('#ffd040'); const bulbs = [-0.6, 0, 0.6].map((x) => skipNd(ball(0.1, bulbMat, x, 2.0, 0.69, mach, NC)));
  const machGlow = skipNd(add(new THREE.PlaneGeometry(6, 5), new THREE.MeshBasicMaterial({ color: '#ff5a3a', transparent: true, opacity: 0.0, depthWrite: false, fog: false }), 0, 1.8, 1.2, mach, NC));
  add(box(1.9, 0.4, 0.06), toon({ map: P.tex(txt(256, 64, '#f4f1e6', '#d8321f', 'CAFÉ', 38, false), 1, 1) }), 0, 2.95, 0.68, mach, NC);

  // ---------- aiguillage : poteau gelé et levier ----------
  const lev = grp(LEVER[0], 0.15, LEVER[2]);
  add(box(0.9, 0.5, 0.9), M('#4a4a56'), 0, 0.25, 0, lev, NC); add(box(0.3, 1.3, 0.3), M('#8a8f9c'), 0, 0.9, 0, lev, NC);
  const lpiv = grp(0, 1.4, 0, lev); const lhand = add(box(0.14, 1.9, 0.14), M('#d8321f'), 0, 0.95, 0, lpiv, NC); ball(0.17, M('#d8321f'), 0, 1.9, 0, lpiv, NC);
  const frost = skipNd(add(box(0.22, 2.0, 0.22), BAS('#dff4ff', { transparent: true, opacity: 0.0 }), 0, 0.95, 0, lpiv, NC));
  for (const k of [0, 1, 2, 3]) add(new THREE.ConeGeometry(0.1, 0.4, 5), M('#dff4ff'), -0.45 + k * 0.3, 0.55, 0.45, lev, NC).rotation.x = Math.PI;      // glaçons
  add(box(0.9, 0.1, 0.9), M(SNOW), 0, 0.55, 0, lev, NC);
  add(box(0.08, 3.2, 0.08), M('#2f3440'), -1.4, 1.6, 0.4, lev, NC); add(box(1.0, 0.7, 0.08), BAS('#d8321f'), -1.4, 3.2, 0.4, lev, NC);        // fanal rouge
  // ---------- train à l'arrêt (voie du fond) : locomotive + 2 voitures, s'éclaire puis part vers +x ----------
  const train = grp(0, 0.2, -12.8), trainLights = [];
  const car = (x, col, loco) => { const c = grp(x, 0, 0, train); add(box(12, 1.0, 2.9), M('#3a3a46'), 0, 0.7, 0, c, NC); add(box(12.4, loco ? 2.8 : 2.4, 3.0), M(col), 0, 2.4, 0, c); add(box(12.6, 0.3, 3.2), M('#2a2a34'), 0, loco ? 3.9 : 3.7, 0, c, NC); add(box(12.6, 0.3, 3.2), M(SNOW), 0, loco ? 4.15 : 3.95, 0, c, NC);
    for (let i = 0; i < 6; i++) { const wm = BAS('#fff0b8', { transparent: true, opacity: 0.35 }); add(box(1.3, 0.9, 0.1), wm, -4.6 + i * 1.85, 2.6, 1.55, c, NC); trainLights.push(wm); }
    add(box(12.4, 0.45, 3.04), M('#c8453a'), 0, 1.7, 0, c, NC); return c; };
  car(-30, '#e6d6b2', false); car(-17.4, '#e6d6b2', false); car(-4.6, '#d8721f', true);
  const hlight = skipNd(ball(0.3, BAS('#fff0b8'), 1.6, 2.2, 0, train.children[2], NC)); hlight.position.set(6.3, 1.6, 0.9);

  // ---------- décor du quai : réverbères, horloge, panneaux, bagages, sapins, collines ----------
  const lampPost = (x, z) => { const g = grp(x, 0.15, z); cyl(0.07, 0.1, 4.6, M('#2f3440'), 0, 2.3, 0, g, 8, NC); add(box(0.7, 0.35, 0.7), M('#2f3440'), 0, 4.7, 0, g, NC); ball(0.32, BAS('#fff0b8'), 0, 4.45, 0, g, NC); add(box(0.9, 0.12, 0.9), M(SNOW), 0, 4.95, 0, g, NC); };
  lampPost(-6.0, -2.2); lampPost(5.2, -2.2); lampPost(-22, -2.2); lampPost(21, -2.2);
  const clock = grp(4.0, 0.15, -2.6); cyl(0.07, 0.07, 4.2, M('#2f3440'), 0, 2.1, 0, clock, 8, NC); cyl(0.7, 0.7, 0.2, M('#f4f1e6'), 0, 4.3, 0, clock, 24, NC).rotation.x = Math.PI / 2; cyl(0.78, 0.78, 0.16, M('#2f3440'), 0, 4.3, -0.02, clock, 24, NC).rotation.x = Math.PI / 2;
  add(box(0.06, 0.5, 0.04), M('#2a2a30'), 0, 4.5, 0.12, clock, NC); add(box(0.4, 0.06, 0.04), M('#2a2a30'), 0.15, 4.3, 0.12, clock, NC);
  const board = grp(21, 0.15, -2.6); add(box(2.2, 1.5, 0.1), M('#2f5a78'), 0, 2.3, 0, board, NC); add(box(2.0, 1.3, 0.05), toon({ map: P.tex(txt(256, 192, '#f4f1e6', '#2f5a78', 'HORAIRES', 34), 1, 1) }), 0, 2.3, 0.07, board, NC);
  add(box(0.1, 1.6, 0.1), M('#2f3440'), -0.9, 0.8, 0, board, NC); add(box(0.1, 1.6, 0.1), M('#2f3440'), 0.9, 0.8, 0, board, NC);
  for (let i = 0; i < 4; i++) MK.put(i % 2 ? 'campagne/crate_A_small' : 'campagne/sack', 15 + i * 0.9, 0.15, 3.4 + (i % 2) * 0.6, { s: 1.3, yaw: i * 40 });
  MK.put('campagne/barrel', 5.2, 0.15, -1.6, { s: 1.4 }); MK.put('campagne/crate_B_big', 18.5, 0.15, 1.8, { s: 1.3, yaw: 20 }); MK.put('campagne/wheelbarrow', -1.8, 0.15, -2.2, { s: 1.6, yaw: 150 });
  for (let i = 0; i < 6; i++) MK.put('campagne/crate_A_big', -30 + i * 1.6, 0.15, -2.4 - (i % 2) * 0.1, { s: 1.0, yaw: i * 33, tint: '#d8c8b0' });
  for (let i = 0; i < 12; i++) MK.put('campagne/tree_single_' + 'AB'[i % 2], -34 + i * 9 + r() * 3, 0, -22 - r() * 8, { s: 2.6 + r() * 1.4, paint: '#aac2d6' });
  for (let i = 0; i < 6; i++) MK.put('campagne/trees_' + 'AB'[i % 2] + '_large', -50 + i * 20, 0, -34, { s: 3, paint: '#9fb6ca' });
  for (let i = 0; i < 4; i++) { const h = MK.put('campagne/hills_' + 'ABC'[i % 3] + '_trees', -60 + i * 40, 0, -60, { s: 6, paint: '#dfe9f4' }); }
  for (let i = 0; i < 22; i++) { const m = ball(1, M(i % 2 ? SNOW : SNOW2), -30 + i * 3.6 + r() * 2, 0.05, 7.5 + r() * 3, world, NC); m.scale.set(1.0 + r() * 0.8, 0.3 + r() * 0.2, 0.8 + r() * 0.5); }     // congères
  for (let i = 0; i < 8; i++) { const m = ball(1, M(SNOW), -8 + i * 4.5, 0.4, -3.9, world, NC); m.scale.set(1.8, 0.5, 0.8); }
  for (let i = 0; i < 6; i++) { const p = cyl(0.1, 0.1, 1.4, M('#7a5130'), -26 + i * 2.4, 0.9, 6.3, world, 6, NC); add(box(0.12, 0.12, 2.3), M('#7a5130'), -26 + i * 2.4 + 1.2, 1.4, 6.3, world, NC); }

  // ================= bulle « veste » (x = 300) : une veste dont la fermeture éclair ne se ferme pas =================
  const bub = grp(...BUB);
  add(box(46, 30, 0.5), M('#f4d2b4'), 0, 8, -4, bub, NC); add(box(46, 0.4, 16), M('#b8764a'), 0, -0.2, 2, bub, NC);
  for (let i = 0; i < 9; i++) add(box(1.6, 30, 0.1), M('#dc9a68'), -18 + i * 4.5, 8, -3.7, bub, NC);
  add(box(2.8, 2.8, 0.3), M('#6a4a3a'), 3.0, 6.0, -3.6, bub, NC); add(box(2.4, 2.4, 0.2), BAS('#9ac8f0'), 3.0, 6.0, -3.4, bub, NC); add(box(0.15, 2.4, 0.25), M('#6a4a3a'), 3.0, 6.0, -3.3, bub, NC);
  for (let k = 0; k < 6; k++) ball(0.12, BAS('#ffffff'), 2.4 + (k % 3) * 0.6, 5.5 + Math.floor(k / 3) * 0.9, -3.2, bub, NC);
  add(box(0.3, 7, 0.3), M('#6a4a3a'), -3.4, 3.5, -3, bub, NC); for (const [hy, hc] of [[6, '#d8321f'], [4.6, '#2a8a6a'], [3.2, '#f2c230']]) { add(box(1.2, 0.15, 0.2), M('#4a3a30'), -3.9, hy, -2.9, bub, NC); add(box(0.8, 0.9, 0.25), M(hc), -4.0, hy - 0.5, -2.8, bub, NC); }
  add(box(7, 0.1, 5), M('#c8352a'), 0, 0.0, 3.0, bub, NC);
  const jk = grp(0, 0, 0, bub);
  const OR = M('#f07a10');
  add(box(2.6, 3.0, 0.9), OR, 0, 2.6, 0, jk); add(box(0.9, 2.6, 0.8), OR, -1.75, 2.5, 0.1, jk).rotation.z = 0.12; add(box(0.9, 2.6, 0.8), OR, 1.75, 2.5, 0.1, jk).rotation.z = -0.12;
  add(box(1.5, 0.45, 0.95), M('#c85a0a'), 0, 4.2, 0, jk, NC);                                  // col
  add(box(0.05, 3.0, 0.05), M('#3a3a44'), 0, 2.6, 0.5, jk, NC);                                // rail central
  const teeth = []; for (let k = 0; k < 14; k++) { const t = add(box(0.26, 0.07, 0.06), M('#e8e8f0'), 0, 1.15 + k * 0.22, 0.5, jk, NC); teeth.push(t); }
  const slider = grp(0, 2.0, 0.55, jk); add(box(0.3, 0.45, 0.14), M('#ffd040'), 0, 0, 0, slider, NC); add(box(0.14, 0.4, 0.1), M('#f2f2f8'), 0, -0.4, 0.04, slider, NC);
  const hands = [-1, 1].map((s) => { const h = grp(s * 0.7, 1.6, 0.9, bub); ball(0.42, M('#f0c8a0'), 0, 0, 0, h, NC); const fr = skipNd(ball(0.5, BAS('#cfeeff', { transparent: true, opacity: 0.22 }), 0, 0, 0, h, NC)); return h; });
  const snowflake = []; for (let k = 0; k < 6; k++) { const m = skipNd(ball(0.1, BAS('#ffffff'), 0, 0, 0, bub, NC)); snowflake.push(m); }

  // ================= état =================
  const wob = (f, ph, a = 1) => a * (Math.sin(f * 0.37 + ph) * 0.5 + Math.sin(f * 0.91 + ph * 2.3) * 0.3);
  const state = (S = {}, f = 0) => {
    const cy = S.cupY ?? 0; cup1.visible = S.cup1 !== false; cup1.position.set(CUP[0], CUP[1] + 0.15 + cy, CUP[2]); cup1.rotation.z = 0.03 * cy;
    cup2.visible = !!S.cup2; plaid.visible = (S.plaid ?? 0) > 0.02; plaid.scale.set(Math.max(0.05, S.plaid ?? 0), 1, 1); plaid.position.x = -0.05 - 0.95 * (S.plaid ?? 0);
    gloves.visible = S.gloves !== 0; gloves.position.y = GLOVES[1] + 0.15 + (S.glovesY ?? 0); gloves.position.x = GLOVES[0] - (S.glovesX ?? 0);
    const m = cl(S.mach ?? 1); scrMat.color.set('#7affc8').multiplyScalar(0.1 + 0.9 * m); bulbMat.color.set('#ffd040').multiplyScalar(0.05 + 0.95 * m); machGlow.material.opacity = 0.0;
    machMat.color.set('#d8321f').lerp(new THREE.Color('#6a2a28'), 1 - m);
    const lv = cl(S.lever ?? 0); lpiv.rotation.z = -0.7 * lv + 0.35 * (1 - lv) + (S.leverWob ? 0.04 * Math.sin(f * 1.7) : 0); frost.material.opacity = 0.7 * cl(S.frost ?? 1) * (1 - lv * 0.8);
    train.position.x = S.trainX ?? 0; trainLights.forEach((w) => { w.opacity = 0.18 + 0.82 * cl(S.trainLit ?? 0); }); hlight.visible = (S.trainLit ?? 0) > 0.4;
    ground.visible = !S.bub; bub.visible = !!S.bub;
    const z = cl(S.zip ?? 0); slider.position.y = 2.0 + 0.0 * z + 0.12 * Math.sin(f * 0.8) * (1 - z); slider.position.x = 0.05 * Math.sin(f * 1.1);
    hands.forEach((h, i) => { h.position.set((i ? 1 : -1) * (0.7 + 0.12 * Math.sin(f * 1.3 + i)), 1.6 + 0.35 * Math.sin(f * 0.5 + i) + 0.6 * z, 0.95); h.rotation.z = 0.3 * Math.sin(f * 1.6 + i); });
    snowflake.forEach((s, k) => { s.position.set(-3 + k * 1.2 + Math.sin(f * 0.2 + k), 3 + ((f * 0.05 + k * 0.7) % 4), 1.2); });
  };
  return { DECK: 0.15, clouds: [], state, onLight: () => {} };
}
