// Monde de « Big Ben : le balancier réglé avec des pièces » (Histoire vraie) : la chambre du balancier, dans la tour.
// Pièce de pierre dorée (interieur.js 'reserve', h 5,6), balancier au centre (x 0, z -0,5, pivot y 4,6, tige 3,3 m, masse en bronze, plateau + pile de pièces),
// cadre en fer, escabeau à gauche, grand cadran au mur du fond (gauche), peinture de Londres au soleil couchant (droite).
// Animé par S : sw (angle du balancier), coins (nombre de pièces sur le plateau, 6..8), fly (0..1 pièce en vol), com (0..1 centre de masse monté),
//   comOn (point + ligne jaunes), arrow (flèche jaune), dia / swing (bulle balançoire), clk (angle trotteuse), plus (0..2 : cartes « +0,4 s » / « +24 s »), cal (0..2 : calendrier), lampes.
import { loadModels } from '../models.js';
import { buildInterieur } from '../library/interieur.js';
export const PX = 0, PZ = -0.5, PIV = 4.6, ROD = 3.3, BOBY = PIV - ROD;   // pivot, longueur de tige, centre de la masse
export const TRAY = BOBY + 0.45;                                          // dessus de la masse (plateau)
export const DIA = [1.0, 2.75, 1.2];
export const CLK = [-2.2, 3.55, -3.32];
export async function buildWorld(ctx) {
  const { THREE, P, world, add, box, toon } = ctx;
  const MK = await loadModels(ctx), NC = { cast: false };
  const M = (c) => toon({ color: c }), BASIC = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, fog: false, ...o });
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const grp = (x, y, z, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const cyl = (rt, rb, h, mat, x, y, z, parent, seg = 16) => add(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z, parent, NC);
  const font = (s) => `900 ${s}px Montserrat, "DejaVu Sans", sans-serif`;
  const label = (w, h, fn, pw, ph, x, y, z, parent = world, basic = true) => {
    const t = P.tex(cv(w, h, fn), 1, 1); const m = add(new THREE.PlaneGeometry(pw, ph), new THREE.MeshBasicMaterial({ map: t, transparent: true, fog: false }), x, y, z, parent, NC); m.renderOrder = 2; return m; };

  // =============================================================== la pièce de la tour
  const A = buildInterieur(ctx, MK, { style: 'reserve', at: [0, 0, 0], seed: 2121, w: 8.4, d: 7.4, h: 5.6, dehors: 'jour',
    murs: { haut: '#d9b27a', bas: '#8a5a32', liseré: '#4a2a1a' }, sol: 'pierre', solCol: ['#a89678', '#6a5a46'] });
  MK.put('donjon/torch_mounted', -3.9, 2.2, -1.0, { yaw: 90, s: 1.0 }); MK.put('donjon/torch_mounted', 3.9, 2.2, -1.0, { yaw: -90, s: 1.0 });
  MK.put('donjon/barrel_small', -3.2, 0, 1.6, { s: 0.9 }); MK.put('donjon/crates_stacked', 3.4, 0, 2.0, { s: 0.7, yaw: 20 });
  MK.put('donjon/keg', -3.4, 0, -2.4, { s: 0.8 }); MK.put('donjon/candle_triple', -2.6, 0, -2.6, { s: 1.0 });
  // cadre en fer autour du balancier (deux montants + traverse + support du pivot)
  const IRON = M('#2a2a34'), BRZ = M('#c4892e'), GOLD = M('#e6b040');
  for (const sx of [-1, 1]) { add(box(0.14, PIV + 0.4, 0.14), IRON, sx * 1.15, (PIV + 0.4) / 2, PZ - 0.05, world, NC); add(box(0.5, 0.06, 0.5), IRON, sx * 1.15, 0.03, PZ - 0.05, world, NC); }
  add(box(2.5, 0.14, 0.14), IRON, 0, PIV + 0.25, PZ - 0.05, world, NC);
  add(box(0.34, 0.12, 0.2), IRON, 0, PIV + 0.1, PZ - 0.05, world, NC);
  add(box(2.5, 0.08, 0.1), IRON, 0, 0.9, PZ - 0.05, world, NC);          // lisse basse
  // escabeau (3 marches) à gauche du balancier
  const step = grp(-0.95, 0, 0.45);
  add(box(0.7, 0.2, 0.55), M('#8a5a32'), 0, 0.1, 0, step, NC); add(box(0.7, 0.18, 0.4), M('#9a6a3a'), 0, 0.29, -0.06, step, NC);
  add(box(0.7, 0.04, 0.42), M('#a87a44'), 0, 0.395, -0.06, step, NC);

  // =============================================================== grand cadran + peinture de Londres au mur du fond
  const dial = grp(CLK[0], CLK[1], CLK[2]);
  { const t = P.tex(cv(512, 512, (g, w, h) => { g.fillStyle = '#271925'; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill(); g.fillStyle = '#e6b040'; g.beginPath(); g.arc(256, 256, 236, 0, 7); g.fill();
      g.fillStyle = '#fff6df'; g.beginPath(); g.arc(256, 256, 206, 0, 7); g.fill(); g.strokeStyle = '#271925'; g.lineWidth = 6; g.stroke();
      g.fillStyle = '#271925'; g.font = font(46); g.textAlign = 'center'; g.textBaseline = 'middle'; const R = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
      R.forEach((r, i) => { const a = (i / 12) * Math.PI * 2 - Math.PI / 2; g.fillText(r, 256 + Math.cos(a) * 160, 256 + Math.sin(a) * 160); });
      for (let i = 0; i < 60; i++) { const a = (i / 60) * Math.PI * 2; g.lineWidth = i % 5 ? 3 : 7; g.beginPath(); g.moveTo(256 + Math.cos(a) * 196, 256 + Math.sin(a) * 196); g.lineTo(256 + Math.cos(a) * 206, 256 + Math.sin(a) * 206); g.stroke(); } }), 1, 1);
    add(new THREE.PlaneGeometry(1.7, 1.7), new THREE.MeshBasicMaterial({ map: t, transparent: true }), 0, 0, 0, dial, NC); }
  const hHour = grp(0, 0, 0.03, dial), hMin = grp(0, 0, 0.04, dial), hSec = grp(0, 0, 0.05, dial);
  add(box(0.07, 0.42, 0.01), BASIC('#271925'), 0, 0.2, 0, hHour, NC); add(box(0.05, 0.62, 0.01), BASIC('#271925'), 0, 0.3, 0, hMin, NC);
  add(box(0.02, 0.7, 0.01), BASIC('#d8321f'), 0, 0.25, 0, hSec, NC); cyl(0.05, 0.05, 0.02, BASIC('#d8321f'), 0, 0, 0.06, dial, 12).rotation.x = Math.PI / 2;
  hHour.rotation.z = -1.0; hMin.rotation.z = -3.2;
  // cartes : « +0,4 s par jour » et « +24 s » sous le cadran, calendrier « 1 JOUR » / « 30 JOURS »
  const mkCard = (txt, sub, col) => label(640, 300, (g, w, h) => { g.fillStyle = '#271925'; g.beginPath(); g.roundRect(6, 6, w - 12, h - 12, 40); g.fill(); g.fillStyle = col; g.beginPath(); g.roundRect(20, 20, w - 40, h - 40, 30); g.fill();
    g.fillStyle = '#271925'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = font(150); g.fillText(txt, w / 2, h * 0.42); g.font = font(70); g.fillText(sub, w / 2, h * 0.8); }, 1.1, 0.52, -1.65, 2.65, 0.2);
  const plus = [mkCard('+0,4 s', 'PAR JOUR', '#ffd23a'), mkCard('+24 s', 'EN UN MOIS', '#ffd23a')]; plus.forEach((p) => { p.visible = false; });
  const mkCal = (n, sub, col) => label(512, 512, (g, w, h) => { g.fillStyle = '#271925'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff6df'; g.fillRect(14, 14, w - 28, h - 28); g.fillStyle = col; g.fillRect(14, 14, w - 28, 120);
    g.fillStyle = '#fff6df'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = font(80); g.fillText(sub, w / 2, 76); g.fillStyle = '#271925'; g.font = font(250); g.fillText(n, w / 2, 320); }, 1.3, 1.3, 1.3, 2.55, 0.9);
  const cals = [mkCal('1', 'JOUR', '#d8321f'), mkCal('30', 'JOURS', '#d8321f')]; cals.forEach((p) => { p.visible = false; });
  // peinture : Londres au soleil couchant, tour de l'horloge au centre (la ville)
  label(768, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5a78c0'); gr.addColorStop(0.7, '#ffc27e'); gr.addColorStop(1, '#ffe2a8'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff0c8'; g.beginPath(); g.arc(600, 300, 46, 0, 7); g.fill(); g.fillStyle = '#6a4a6a';
    [[30, 330, 90, 182], [130, 300, 70, 212], [210, 340, 110, 172], [520, 320, 80, 192], [610, 350, 90, 162], [700, 310, 60, 202]].forEach(([x, y, ww, hh]) => { g.fillRect(x, y, ww, hh); });
    g.fillStyle = '#4a2f4a'; g.fillRect(350, 120, 70, 392); g.beginPath(); g.moveTo(340, 130); g.lineTo(385, 30); g.lineTo(430, 130); g.fill(); g.fillRect(358, 100, 54, 30);
    g.fillStyle = '#fff6df'; g.beginPath(); g.arc(385, 190, 26, 0, 7); g.fill(); g.strokeStyle = '#271925'; g.lineWidth = 4; g.beginPath(); g.moveTo(385, 190); g.lineTo(385, 172); g.moveTo(385, 190); g.lineTo(398, 196); g.stroke();
    g.fillStyle = '#ffd890'; for (let i = 0; i < 26; i++) g.fillRect(40 + ((i * 97) % 700), 360 + ((i * 53) % 130), 9, 12);
    g.strokeStyle = '#271925'; g.lineWidth = 18; g.strokeRect(9, 9, w - 18, h - 18); }, 2.4, 1.6, 2.1, 3.4, -3.3);

  // =============================================================== le balancier
  const pend = grp(PX, PIV, PZ);
  add(box(0.05, ROD - 0.3, 0.05), M('#2a2a34'), 0, -(ROD - 0.3) / 2 - 0.15, 0, pend, NC);
  cyl(0.06, 0.06, 0.2, IRON, 0, 0, 0, pend, 10).rotation.x = Math.PI / 2;
  const bobG = grp(0, -ROD, 0, pend);
  cyl(0.32, 0.32, 0.9, BRZ, 0, 0, 0, bobG); cyl(0.36, 0.36, 0.08, GOLD, 0, 0.3, 0, bobG); cyl(0.36, 0.36, 0.08, GOLD, 0, -0.3, 0, bobG);
  cyl(0.18, 0.32, 0.18, BRZ, 0, 0.54, 0, bobG);                          // épaule vers le plateau
  cyl(0.3, 0.3, 0.035, M('#3a3a46'), 0, 0.64, 0, bobG);                  // le plateau
  cyl(0.3, 0.3, 0.02, BASIC('#271925'), 0, 0.615, 0, bobG);
  label(512, 160, (g, w, h) => { g.fillStyle = '#271925'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff1c0'; g.fillRect(10, 10, w - 20, h - 20); g.fillStyle = '#271925'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = font(70); g.fillText('+ 300 KG', w / 2, h / 2 + 4); }, 0.5, 0.16, 0, -0.02, 0.325, bobG);
  // les pièces : 4 petites piles sur le plateau (6 au départ, jusqu'à 8)
  const COIN = M('#b8642a'), COIN2 = M('#d98a44');
  const SLOTS = [[-0.17, 0.05, 0], [-0.17, 0.05, 1], [-0.17, 0.05, 2], [0.17, 0, 0], [0.17, 0, 1], [0.02, 0.17, 0], [0.17, 0, 2], [-0.17, 0.05, 3]];
  const STACK = SLOTS.map((s) => s[2]); const cy = [];
  SLOTS.forEach(([x, z], i) => { const c = cyl(0.075, 0.075, 0.02, i % 2 ? COIN : COIN2, x, 0.665 + STACK[i] * 0.021, z, bobG, 18); c.rotation.y = i; cy.push(c); });
  // pièce en vol (la 7e / 8e)
  const flyC = cyl(0.075, 0.075, 0.02, COIN2, 0, 0, 0, bobG, 18); flyC.visible = false;
  // centre de masse (point jaune) + ligne « longueur utile » du pivot jusqu'au point, flèche vers le haut
  const comDot = add(new THREE.SphereGeometry(0.07, 14, 10), BASIC('#ffd23a'), 0, 0, 0.34, bobG, NC); comDot.visible = false; comDot.renderOrder = 4;
  const comRing = add(new THREE.TorusGeometry(0.12, 0.015, 6, 24), BASIC('#271925'), 0, 0, 0.34, bobG, NC); comRing.visible = false;
  const Lline = add(box(0.02, 1, 0.02), BASIC('#ffd23a'), 0.12, 0, 0.1, pend, NC); Lline.visible = false;
  const arrow = grp(0, 0, 0.5, bobG);
  add(box(0.07, 0.5, 0.03), BASIC('#ffd23a'), 0, 0.25, 0, arrow, NC); const ah = add(new THREE.ConeGeometry(0.15, 0.24, 3), BASIC('#ffd23a'), 0, 0.6, 0, arrow, NC); arrow.visible = false;

  // =============================================================== bulle d'explication : la balançoire
  const dia = grp(DIA[0], DIA[1], DIA[2]);
  { const bt = P.tex(cv(512, 340, (g, w, h) => { g.fillStyle = '#f4f8ff'; g.beginPath(); g.ellipse(w / 2, h / 2, w / 2 - 8, h / 2 - 8, 0, 0, 7); g.fill(); g.strokeStyle = '#271925'; g.lineWidth = 14; g.stroke(); }), 1, 1);
    const bub = add(new THREE.PlaneGeometry(1.7, 1.12), new THREE.MeshBasicMaterial({ map: bt, transparent: true }), 0, 0, -0.02, dia, NC); bub.renderOrder = 1; }
  for (const [x, y, r] of [[-0.78, -0.62, 0.08], [-0.95, -0.78, 0.055], [-1.08, -0.9, 0.035]]) add(new THREE.CircleGeometry(r, 18), BASIC('#f4f8ff'), x, y, -0.02, dia, NC);
  const INK = BASIC('#271925');
  add(box(0.9, 0.05, 0.04), INK, 0, 0.38, 0, dia, NC); for (const sx of [-0.4, 0.4]) { const l = add(box(0.04, 0.8, 0.04), INK, sx, 0.0, 0, dia, NC); l.rotation.z = -sx * 0.25; }
  const swing = grp(0, 0.38, 0.02, dia);
  const ropeL = add(box(0.02, 1, 0.02), INK, -0.16, -0.5, 0, swing, NC), ropeR = add(box(0.02, 1, 0.02), INK, 0.16, -0.5, 0, swing, NC);
  const seat = add(box(0.46, 0.06, 0.1), BASIC('#d8321f'), 0, -1, 0, swing, NC);
  const kid = add(new THREE.SphereGeometry(0.09, 12, 9), BASIC('#e8b890'), 0, -0.88, 0.02, swing, NC); const kidB = add(box(0.14, 0.2, 0.06), BASIC('#2f6fd0'), 0, -0.9, 0.0, swing, NC);
  const rope = grp(0, 0, 0, swing); dia.visible = false;

  // =============================================================== état animé
  const ST = (S = {}, f = 0) => {
    A.state(S, f);
    pend.rotation.z = S.sw ?? 0;
    const n = S.coins ?? 6; cy.forEach((c, i) => { c.visible = i < n && !(S.fly > 0 && i === n - 1 && S.fly < 1); });
    const fl = S.fly ?? 0; flyC.visible = fl > 0 && fl < 1;
    if (flyC.visible) { const [sx, sz] = SLOTS[Math.min(7, n - 1)], t = fl * fl * (3 - 2 * fl), top = 0.665 + STACK[Math.min(7, n - 1)] * 0.021;
      flyC.position.set(-0.75 + (sx + 0.75) * t, 1.1 * (1 - t) + top * t + 0.35 * Math.sin(Math.PI * t), 0.1 * (1 - t) + sz * t); flyC.rotation.set(fl * 9, 0, fl * 5); }
    // centre de masse : au milieu de la masse (y 0) -> en haut (y 0.55) ; ligne jaune du pivot au point
    const c = clamp(S.com ?? 0), cy0 = 0.62 * c - 0.0;
    comDot.visible = comRing.visible = !!S.comOn; comDot.position.y = comRing.position.y = cy0; const pulse = 1 + 0.12 * Math.sin(f * 0.5); comDot.scale.setScalar(pulse);
    Lline.visible = !!S.line; const Ll = ROD - cy0; Lline.scale.y = Ll; Lline.position.y = -Ll / 2;
    arrow.visible = !!S.arrow; if (S.arrow) { arrow.position.y = 0.7 + 0.08 * Math.sin(f * 0.4); }
    // cadran
    hSec.rotation.z = -(S.clk ?? 0); hMin.rotation.z = -3.2 - (S.clk ?? 0) / 60; plus.forEach((p, i) => { p.visible = Math.round(S.plus ?? 0) === i + 1; if (p.visible) { const k = clamp(S.plusT ?? 1), s = 0.3 + 0.7 * Math.sin(k * Math.PI * 0.5); p.scale.setScalar(s); } });
    cals.forEach((p, i) => { p.visible = Math.round(S.cal ?? 0) === i + 1; });
    // balançoire
    dia.visible = !!S.dia; if (S.dia) { const k = clamp(S.dia), s = k < 1 ? 0.2 + 0.85 * Math.sin(k * Math.PI * 0.5) : 1; dia.scale.set(s, s, s);
      const L = 0.9 - 0.4 * clamp(S.swingShort ?? 0); ropeL.scale.y = L; ropeR.scale.y = L; ropeL.position.y = -L / 2; ropeR.position.y = -L / 2; seat.position.y = -L; kid.position.y = -L + 0.12; kidB.position.y = -L + 0.1;
      swing.rotation.z = (S.swingA ?? 0); }
  };
  return { DECK: 0, clouds: [], state: ST, onLight: () => {}, SPOTS: A.SPOTS };
}
