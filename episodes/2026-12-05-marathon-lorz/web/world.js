// Monde de « Le coureur qui monte en voiture » (marathon olympique, Saint-Louis 1904).
//  Une longue route poussiéreuse le long de x (z -3,75..3,75, caméras côté +z), platanes, bornes, banderole des Jeux (x = 108), panneau « 40 KM », point d'eau vide (x = 122),
//  portique « ARRIVÉE » (x = 60, le marathon de l'année suivante), et le stade en bois à x = 300 (gradins au fond z = -9..-14, portail x = 286, ligne d'arrivée x = 300).
//  Objets animés par S : car = [x, z, rot, door, jolt, ry] (l'automobile rouge), car2 = idem (voiture des juges, verte), sign (panneau BANNI), tape (ruban d'arrivée), flashes.
import { buildRoute } from '../library/route.js';
import { makeCar } from '../library/auto.js';
export const SX = 300, ARCH = 60, OLY = 96, WATER = 107;
export async function buildWorld(ctx) {
  const { THREE, P, world, add, box, toon } = ctx;
  const NC = { cast: false };
  const M = (c) => toon({ color: c }), BASIC = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, fog: false, ...o });
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const R = buildRoute(ctx, { seed: 1904, zones: [[-30, 270]], noNear: true, roads: [[-80, 700]], cxs: [0, 300] });
  const K = R.K;
  const txt = (w, h, bg, fg, lines, size = 90, stripe = null) => cv(w, h, (x) => { x.fillStyle = bg; x.fillRect(0, 0, w, h); if (stripe) { x.fillStyle = stripe; x.fillRect(0, 0, w, 14); x.fillRect(0, h - 14, w, 14); }
    x.fillStyle = fg; x.font = `900 ${size}px Montserrat, Impact, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; lines.forEach((l, i) => x.fillText(l, w / 2, h * (i + 1) / (lines.length + 1) + 4)); });
  const sheet = (cnv, w, h, x, y, z, ry = 0, parent = world) => add(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: P.tex(cnv), side: THREE.DoubleSide, fog: false }), x, y, z, parent, NC).rotation.set(0, ry, 0);

  // ---- la route : portique d'arrivée de l'année suivante, banderole des Jeux, panneau 40 KM, point d'eau vide ----
  R.finish(ARCH);
  const zB = -3.9;
  for (const dx of [-4.2, 4.2]) add(box(0.22, 4.4, 0.22), M('#8a5a32'), OLY + dx, 2.2, zB, world);
  sheet(txt(1024, 200, '#f6efe0', '#2b4a8c', ['JEUX OLYMPIQUES', 'SAINT-LOUIS'], 78, '#c8312c'), 8.2, 1.6, OLY, 3.7, zB + 0.1);
  for (let i = 0; i < 16; i++) { const fl = add(box(0.3, 0.3, 0.02), M(['#2f56a8', '#f6efe0', '#c8312c', '#e8c24a'][i % 4]), OLY - 4 + i * 0.52, 2.7 - 0.12 * Math.sin(i / 15 * Math.PI), zB + 0.1, world, NC); fl.rotation.z = Math.PI / 4; }
  add(box(0.12, 2.0, 0.12), M('#6a4a2a'), 98, 1.0, -3.3, world); sheet(txt(512, 300, '#f6efe0', '#271925', ['40', 'KM'], 120, '#c8312c'), 1.4, 0.82, 98, 2.0, -3.2);
  const wt = new THREE.Group(); wt.position.set(WATER, 0, -3.0); world.add(wt);   // point d'eau vide : table, seau renversé, gobelets, panneau
  add(box(2.2, 0.1, 0.8), M('#9a6a3e'), 0, 0.85, 0, wt); for (const sx of [-0.95, 0.95]) add(box(0.1, 0.85, 0.7), M('#7a5130'), sx, 0.42, 0, wt, NC);
  add(new THREE.CylinderGeometry(0.28, 0.22, 0.4, 14, 1, true), toon({ color: '#9aa4b0', side: THREE.DoubleSide }), -0.3, 1.1, 0.0, wt);
  add(new THREE.CylinderGeometry(0.24, 0.24, 0.02, 14), M('#3a3a42'), -0.3, 0.92, 0.0, wt, NC);
  for (const gx of [0.2, 0.5, 0.8]) { const c = add(new THREE.CylinderGeometry(0.07, 0.05, 0.12, 8), M('#d9d4c8'), gx, 0.96, 0.05, wt, NC); c.rotation.z = gx * 0.4; }
  add(box(0.08, 1.5, 0.08), M('#6a4a2a'), 1.2, 1.55, 0.35, wt); sheet(txt(512, 256, '#2f6fb8', '#f6efe0', ['EAU'], 130, '#f6efe0'), 1.1, 0.55, 1.2, 2.1, 0.42, 0, wt);
  K.crate(WATER + 1.9, -3.2); K.barrel(WATER - 1.9, -3.3);

  // ---- stade en bois : gradins au fond, portail, fanions, mâts ----
  const stands = new THREE.Group(); stands.position.set(SX, 0, 0); world.add(stands);
  const woodC = ['#b9803f', '#a56f33', '#c98f4a', '#8f5a2a'];
  for (let k = 0; k < 5; k++) {
    add(box(84, 0.6, 1.3), M(woodC[k % 4]), 0, 0.3 + 0.6 * k, -9.5 - 1.3 * k, stands, NC);
    add(box(84, 0.18, 0.06), M(['#c8312c', '#f6efe0', '#2f56a8'][k % 3]), 0, 0.25 + 0.6 * k, -8.86 - 1.3 * k, stands, NC);
  }
  for (let x = -40; x <= 40; x += 8) add(box(0.25, 5.4, 0.25), M('#6a4a2a'), x, 2.7, -16.5, stands);
  add(box(84, 0.3, 4.2), M('#a8442f'), 0, 5.5, -14.4, stands, NC);                                    // toit des gradins
  const bunt = ['#2f56a8', '#f6efe0', '#c8312c', '#e8c24a', '#3fa07a'];
  for (let i = 0; i < 70; i++) { const x = -40 + i * 1.2; const fl = add(box(0.34, 0.34, 0.02), M(bunt[i % 5]), x, 5.2 - 0.22 * Math.sin((i % 10) / 9 * Math.PI), -12.2, stands, NC); fl.rotation.z = Math.PI / 4; }
  for (const sx of [-18, 0, 18]) sheet(txt(640, 160, '#f6efe0', '#c8312c', ['JEUX OLYMPIQUES'], 62, '#2b4a8c'), 5.4, 1.35, sx, 3.4, -6.2, 0, stands);
  for (let x = -40; x <= 40; x += 2.5) add(box(0.1, 1.0, 0.1), M('#8a5a32'), x, 0.5, -6.6, stands, NC);
  add(box(84, 0.1, 0.1), M('#8a5a32'), 0, 1.0, -6.6, stands, NC);
  // portail de bois du stade (x = SX - 14)
  const gate = new THREE.Group(); gate.position.set(SX - 14, 0, 0); world.add(gate);
  for (const sz of [-1, 1]) { add(box(0.7, 4.6, 0.7), M('#8a5a32'), 0, 2.3, sz * 4.4, gate); add(box(1.6, 0.4, 1.0), M('#f2c230'), 0, 4.7, sz * 4.4, gate, NC); }
  add(box(0.5, 0.6, 9.6), M('#a8442f'), 0, 4.7, 0, gate);
  sheet(txt(900, 130, '#f6efe0', '#2b4a8c', ['STADE · ENTRÉE'], 70, '#c8312c'), 8.4, 1.1, 0.36, 4.7, 0, Math.PI / 2, gate);
  for (let i = 0; i < 12; i++) { const fl = add(box(0.3, 0.3, 0.02), M(bunt[i % 5]), -0.42, 4.2 - 0.1 * Math.sin(i / 11 * Math.PI), -4.2 + i * 0.76, gate, NC); fl.rotation.set(0, Math.PI / 2, Math.PI / 4); }
  K.verge(SX - 30, SX + 40, -8, -6.5, { density: 2 }); K.verge(SX - 30, SX + 40, 3.8, 7, { density: 1.6 });
  for (let x = SX - 28; x < SX + 36; x += 6) { K.rock(x + 1, 4.6, { s: 0.2 }); if ((x / 6) % 2 === 0) K.sack(x, 5.2); }
  // mâts à fanions au bord de la piste
  for (const dx of [-30, -8, 18, 32]) { add(box(0.1, 4.4, 0.1), M('#6a4a2a'), SX + dx, 2.2, -5.2, world, NC); const f = add(box(1.1, 0.7, 0.03), M(bunt[(dx + 40) % 5 | 0] || '#c8312c'), SX + dx + 0.55, 4.0, -5.2, world, NC); f.rotation.z = 0.05; }

  // ---- panneau « BANNI À VIE » ----
  const signG = new THREE.Group(); signG.visible = false; world.add(signG);
  add(box(0.14, 2.2, 0.14), M('#6a4a2a'), 0, 1.1, 0, signG);
  sheet(txt(640, 400, '#f6efe0', '#c8312c', ['BANNI', 'À VIE'], 130, '#271925'), 1.9, 1.2, 0, 2.2, 0.1, 0, signG);
  // ---- ruban d'arrivée (le marathon de l'année suivante) ----
  const tape = new THREE.Group(); world.add(tape);
  add(box(0.03, 0.07, 7.4), BASIC('#fff7e0'), ARCH, 1.1, 0, tape, NC); for (let i = 0; i < 9; i++) add(box(0.035, 0.075, 0.4), BASIC('#c8312c'), ARCH, 1.1, -3.2 + i * 0.8, tape, NC);
  // ---- automobiles ----
  const car = makeCar(ctx, { col: '#c8372a', trim: '#e0b030' }), car2 = makeCar(ctx, { col: '#2f6fb8', trim: '#d9b04a', seatCol: '#3a2a22' });
  const ST = (S = {}, f = 0) => {
    const c = S.car; if (c) car.set(c[0], c[1], { rot: c[2], door: c[3], jolt: c[4] ? f / 40 * c[4] : 0, ry: c[5] }); else car.set(0, 0, { vis: false });
    const d = S.car2; if (d) car2.set(d[0], d[1], { rot: d[2], door: d[3] || 0, jolt: d[4] ? f / 40 * d[4] : 0, ry: d[5] }); else car2.set(0, 0, { vis: false });
    const sg = S.sign; signG.visible = !!sg; if (sg) { signG.position.set(sg[0], sg[1], sg[2]); signG.rotation.y = sg[3] || 0; }
    tape.visible = !S.tapeBroken;
  };
  return { DECK: 0, clouds: R.clouds, state: ST, onLight: () => {} };
}
