// Monde de « La vache et le vaccin » (Histoire vraie) :
//  A1 (x = 0)   étable (interieur.js « reserve ») : foin, vache peinte, seau de lait, tabouret ;
//  A2 (x = 30)  salle de malades (« hopital ») + carton « 1 sur 3 » ;
//  A3 (x = 60)  salle des collègues (« bureau ») + panneau « DOCTEUR VEAU » + rapport tamponné REFUSÉ ;
//  STAGE (x = 100) plateau bleu d'explication : deux visages (vache / variole), portrait « variole », deux feuilles (test / examen).
// La MAIN CLOQUÉE (plant) est un seul objet, déplacé par S.hand : même cadrage à l'accroche, à l'explication et au résultat.
// Pilotage par S : hand { at, rot, s, bl (0..1 cloques), arm }, lancet (0..1), bucketOn, cowHead (angle), sign (0..1), signFall (0..1), rapport (0..1), stamp (0..1),
// st { a, b, mug, test, exam, flash }.
import { loadModels } from '../models.js';
import { buildInterieur } from '../library/interieur.js';
export const DECK = 0;
export const A1 = [0, 0, 0], A2 = [30, 0, 0], A3 = [60, 0, 0], ST = [100, 0, 0];
export const COW_AT = [-0.9, 0, -0.9], COW_YAW = -0.5;
export const BUCKET = [0.1, 0, 1.25];
export async function buildWorld(ctx) {
  const { THREE, P, world, add, box, toon } = ctx;
  const NC = { cast: false };
  const MK = await loadModels(ctx);
  const M = (c, o = {}) => toon({ color: c, ...o }), BAS = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const grp = (x, y, z, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const sph = (r, mat, x, y, z, parent, o = {}, sx = 1, sy = 1, sz = 1) => { const m = add(new THREE.SphereGeometry(r, 16, 12), mat, x, y, z, parent, o); m.scale.set(sx, sy, sz); return m; };
  const cyl = (rt, rb, h, mat, x, y, z, parent, seg = 16, o = {}) => add(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z, parent, o);
  const k = (v, d = 0) => (v === undefined ? d : v);
  const smooth = (t) => t * t * (3 - 2 * t);
  const font = (g, px) => { g.font = `900 ${px}px Montserrat, "DejaVu Sans", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; };

  // ================= A1 : l'étable =================
  const A = buildInterieur(ctx, MK, { style: 'reserve', at: A1, seed: 2712, murs: { haut: '#e8c07a', bas: '#a8683a', liseré: '#5a3520' }, sol: 'planches', solCol: ['#c8a070', '#8a6a44'], dehors: 'jour' });
  const K = A.K;
  // balles de foin (boîtes dorées + ficelle) et paille au sol
  const hayM = M('#e0b84e'), hayM2 = M('#c99a3a'), rope = M('#7a5a2a');
  const bale = (x, y, z, yaw = 0, parent = A.group) => { const g = grp(x, y, z, parent); g.rotation.y = yaw; add(box(0.9, 0.45, 0.5), hayM, 0, 0.225, 0, g); add(box(0.92, 0.04, 0.52), rope, -0.22, 0.225, 0, g, NC); add(box(0.92, 0.04, 0.52), rope, 0.22, 0.225, 0, g, NC); add(box(0.9, 0.03, 0.5), hayM2, 0, 0.46, 0, g, NC); return g; };
  bale(-3.6, 0, -2.6, 0.2); bale(-3.6, 0.46, -2.6, -0.1); bale(-2.8, 0, -3.2, 0); bale(3.4, 0, -3.0, -0.2); bale(3.4, 0.46, -3.0, 0.1); bale(2.6, 0, -3.3, 0.1); bale(4.2, 0, -1.2, 1.4);
  for (let i = 0; i < 26; i++) { const r = P.rng(900 + i); const s = add(box(0.5 + r() * 0.4, 0.015, 0.05), i % 2 ? hayM : hayM2, -4 + r() * 8, 0.02, -2 + r() * 4.2, A.group, NC); s.rotation.y = r() * 3; }
  K.put('cuisine/crate_potatoes', 3.8, 0.4, { s: 0.6, yaw: 20 }); K.put('donjon/barrel_large', -4.3, -0.8, { s: 0.8 }); K.put('donjon/crates_stacked', 4.4, 1.0, { s: 0.7, yaw: -70 });
  K.put('donjon/torch_lit', -1.6, -3.5, { y: 1.5, s: 1 }); K.put('donjon/torch_lit', 2.2, -3.5, { y: 1.5, s: 1 }); K.put('donjon/stool', 2.3, 0.6, { yaw: 30, s: 0.9 });
  // vache peinte
  const COW = grp(COW_AT[0], 0, COW_AT[2]); COW.rotation.y = COW_YAW;
  { const W = M('#f6f1e6'), D = M('#34262a'), PK = M('#f2a6a0');
    sph(0.62, W, 0, 0.98, 0, COW, {}, 1.55, 0.95, 0.85);                                 // corps
    sph(0.2, D, -0.25, 1.28, 0.36, COW, NC, 1.4, 1.1, 0.5); sph(0.17, D, 0.35, 0.95, 0.42, COW, NC, 1.2, 1.2, 0.5); sph(0.22, D, -0.1, 1.5, -0.1, COW, NC, 1.3, 0.5, 1.1); sph(0.18, D, -0.45, 0.85, -0.42, COW, NC, 1.3, 1.2, 0.5);
    for (const [x, z] of [[-0.62, 0.28], [-0.62, -0.28], [0.55, 0.28], [0.55, -0.28]]) { cyl(0.075, 0.07, 0.62, W, x, 0.4, z, COW); cyl(0.082, 0.082, 0.1, D, x, 0.05, z, COW); }
    sph(0.14, PK, -0.28, 0.58, 0, COW, NC, 1.2, 0.8, 1);                                  // pis
    const tail = grp(-0.98, 1.35, 0, COW); cyl(0.022, 0.022, 0.75, W, 0, -0.35, 0, tail, 8, NC); sph(0.07, D, 0, -0.75, 0, tail, NC, 1, 1.5, 1); tail.rotation.z = 0.12;
    var HEAD = grp(0.92, 1.2, 0, COW);                                                   // pivot du cou
    add(box(0.62, 0.34, 0.34), W, 0.22, -0.05, 0, HEAD); add(box(0.2, 0.2, 0.3), PK, 0.55, -0.12, 0, HEAD); add(box(0.2, 0.05, 0.06), D, 0.62, -0.1, 0.09, HEAD, NC);
    sph(0.05, BAS('#271925'), 0.4, 0.04, 0.18, HEAD, NC); sph(0.05, BAS('#271925'), 0.4, 0.04, -0.18, HEAD, NC); sph(0.022, BAS('#ffffff'), 0.43, 0.06, 0.2, HEAD, NC); sph(0.022, BAS('#ffffff'), 0.43, 0.06, -0.2, HEAD, NC);
    for (const z of [0.16, -0.16]) { const h = cyl(0.025, 0.04, 0.2, M('#efe3c4'), 0.16, 0.2, z * 1.2, HEAD, 8, NC); h.rotation.x = z > 0 ? -0.5 : 0.5; const e = add(box(0.16, 0.05, 0.14), D, 0.12, 0.08, z * 2, HEAD, NC); e.rotation.x = z > 0 ? -0.2 : 0.2; }
    sph(0.12, D, 0.15, 0.1, 0, HEAD, NC, 1, 0.6, 1.3);
  }
  // seau de lait (sur un tabouret : visible dans le cadre de l'accroche), flaque de lait
  const BK = grp(BUCKET[0], 0, BUCKET[2]);
  cyl(0.16, 0.12, 0.28, M('#8a8f98'), 0, 0.62, 0, BK, 18); cyl(0.17, 0.17, 0.03, M('#6a6f78'), 0, 0.77, 0, BK, 18, NC);
  const milk = cyl(0.15, 0.15, 0.01, BAS('#fffaf0'), 0, 0.75, 0, BK, 18, NC); milk.userData.ndSkip = true;
  add(new THREE.CylinderGeometry(0.2, 0.22, 0.04, 14), M('#a8683a'), 0, 0.46, 0, BK, NC); for (const x of [-0.14, 0.14]) for (const z of [-0.1, 0.1]) cyl(0.025, 0.025, 0.46, M('#8a5a30'), x, 0.23, z, BK, 6, NC);
  const bail = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.01, 6, 20, Math.PI), M('#6a6f78')); bail.position.set(0, 0.76, 0); BK.add(bail);

  // ================= A2 : salle de malades =================
  const B = buildInterieur(ctx, MK, { style: 'hopital', at: A2, seed: 2713, dehors: 'jour' });
  const cardT = P.tex(cv(512, 256, (g, w, h) => {
    g.fillStyle = '#fff6dc'; g.fillRect(0, 0, w, h); g.strokeStyle = '#271925'; g.lineWidth = 12; g.strokeRect(6, 6, w - 12, h - 12);
    const x0 = 100; for (let i = 0; i < 3; i++) { const cx = x0 + i * 156, bad = i === 2; g.fillStyle = bad ? '#d8342e' : '#5aa0d8'; g.strokeStyle = '#271925'; g.lineWidth = 8;
      g.beginPath(); g.ellipse(cx, 70, 38, 44, 0, 0, 6.283); g.fill(); g.stroke(); g.beginPath(); g.moveTo(cx - 52, 200); g.quadraticCurveTo(cx, 80, cx + 52, 200); g.closePath(); g.fill(); g.stroke();
      if (bad) { g.fillStyle = '#ffe0a0'; for (const [dx, dy] of [[-14, 60], [10, 52], [0, 84], [-22, 86], [18, 80]]) { g.beginPath(); g.arc(cx + dx, dy, 6, 0, 6.283); g.fill(); } } }
  }), 1, 1);
  const CARD = add(new THREE.PlaneGeometry(1.5, 0.75), new THREE.MeshBasicMaterial({ map: cardT, side: THREE.DoubleSide }), A2[0] + 0.1, 2.15, -1.9, world, NC);

  // ================= A3 : les collègues =================
  const C = buildInterieur(ctx, MK, { style: 'bureau', at: A3, seed: 2714, dehors: 'jour' });
  const signT = P.tex(cv(384, 512, (g, w, h) => {
    g.fillStyle = '#fff3d0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#271925'; g.lineWidth = 14; g.strokeRect(7, 7, w - 14, h - 14);
    g.fillStyle = '#e8b890'; g.strokeStyle = '#271925'; g.lineWidth = 10;                                   // tête de veau
    g.beginPath(); g.ellipse(192, 240, 86, 98, 0, 0, 6.283); g.fill(); g.stroke();
    for (const s of [-1, 1]) { g.beginPath(); g.ellipse(192 + s * 108, 170, 46, 24, s * -0.4, 0, 6.283); g.fill(); g.stroke(); g.fillStyle = '#f2a6a0'; g.beginPath(); g.ellipse(192 + s * 108, 170, 26, 10, s * -0.4, 0, 6.283); g.fill(); g.fillStyle = '#e8b890'; }
    g.fillStyle = '#f2a6a0'; g.beginPath(); g.ellipse(192, 290, 52, 38, 0, 0, 6.283); g.fill(); g.stroke();
    g.fillStyle = '#271925'; for (const s of [-1, 1]) { g.beginPath(); g.arc(192 + s * 40, 215, 12, 0, 6.283); g.fill(); g.beginPath(); g.arc(192 + s * 14, 292, 7, 0, 6.283); g.fill(); }
    font(g, 54); g.fillStyle = '#c8321f'; g.fillText('DOCTEUR', 192, 400); g.fillText('VEAU', 192, 456);
  }), 1, 1);
  const SIGN = grp(A3[0] + 0.75, 0, A3[2] + 0.7); const signPivot = grp(0, 1.55, 0, SIGN);
  cyl(0.02, 0.02, 1.0, M('#7a5230'), 0, -0.55, -0.01, signPivot, 6, NC);
  add(new THREE.PlaneGeometry(0.62, 0.83), new THREE.MeshBasicMaterial({ map: signT, side: THREE.DoubleSide }), 0, 0.2, 0, signPivot, NC);
  const rapT = P.tex(cv(256, 340, (g, w, h) => {
    g.fillStyle = '#fffaf0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#271925'; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8);
    font(g, 34); g.fillStyle = '#271925'; g.fillText('RAPPORT', w / 2, 52); for (let i = 0; i < 8; i++) g.fillRect(34, 96 + i * 26, 188 - (i % 3) * 30, 8);
  }), 1, 1);
  const stampT = P.tex(cv(256, 128, (g, w, h) => { g.strokeStyle = '#c8321f'; g.fillStyle = '#c8321f'; g.lineWidth = 12; g.strokeRect(8, 8, w - 16, h - 16); font(g, 52); g.fillText('REFUSÉ', w / 2, h / 2 + 3); }), 1, 1);
  const RAP = grp(A3[0] + 0.35, 1.42, A3[2] - 0.3); const rapSheet = add(new THREE.PlaneGeometry(0.4, 0.53), new THREE.MeshBasicMaterial({ map: rapT, side: THREE.DoubleSide }), 0, 0, 0, RAP, NC);
  const stamp = add(new THREE.PlaneGeometry(0.34, 0.17), new THREE.MeshBasicMaterial({ map: stampT, transparent: true, side: THREE.DoubleSide }), 0, -0.06, 0.006, RAP, NC); stamp.rotation.z = 0.35;
  rapSheet.userData.ndSkip = stamp.userData.ndSkip = true;

  // ================= STAGE : plateau d'explication =================
  const STG = grp(ST[0], 0, ST[2]);
  { const fl = add(new THREE.PlaneGeometry(40, 40), M('#cfe2fa'), 0, 0, 0, STG, NC); fl.rotation.x = -Math.PI / 2;
    const wallT = P.tex(cv(256, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2c4f98'); gr.addColorStop(1, '#7aa8e8'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(255,255,255,0.12)'; g.lineWidth = 3; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(0, i * 32); g.lineTo(w, i * 32); g.stroke(); } }), 1, 1);
    add(new THREE.PlaneGeometry(14, 6), new THREE.MeshBasicMaterial({ map: wallT }), 0, 3, -2.6, STG, NC);
    for (const x of [-3.6, 3.6]) add(box(0.5, 3.6, 0.5), M('#5a82c8'), x, 1.8, -2.4, STG);
    add(box(2.6, 0.12, 1.4), M('#e8efff'), 0, 0.06, -0.4, STG); }
  const faceMat = (n, label, bad) => P.tex(cv(512, 600, (g, w, h) => {
    g.fillStyle = '#fff8e6'; g.strokeStyle = '#271925'; g.lineWidth = 16; g.beginPath(); g.arc(256, 270, 230, 0, 6.283); g.fill(); g.stroke();
    const r = P.rng(n + 7); g.fillStyle = bad ? '#c8321f' : '#e4605a'; g.strokeStyle = '#271925'; g.lineWidth = 4;
    for (let i = 0; i < n; i++) { const a = r() * 6.283, d = 40 + r() * 150, x = 256 + Math.cos(a) * d, y = 270 + Math.sin(a) * d * 0.95 - 20, rr = bad ? 14 + r() * 8 : 20 + r() * 8; g.beginPath(); g.arc(x, y, rr, 0, 6.283); g.fill(); g.stroke(); g.fillStyle = '#ffe9a8'; g.beginPath(); g.arc(x - 3, y - 3, rr * 0.35, 0, 6.283); g.fill(); g.fillStyle = bad ? '#c8321f' : '#e4605a'; }
    g.fillStyle = '#271925'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(256 + s * 78, 230, 22, bad ? 12 : 26, 0, 0, 6.283); g.fill(); }
    g.lineWidth = 14; g.strokeStyle = '#271925'; g.beginPath(); if (bad) { g.moveTo(190, 360); g.quadraticCurveTo(256, 300, 322, 360); } else { g.moveTo(196, 330); g.quadraticCurveTo(256, 380, 316, 330); } g.stroke();
    if (bad) { g.lineWidth = 16; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(256 + s * 120, 168); g.lineTo(256 + s * 40, 202); g.stroke(); } }
    g.fillStyle = '#271925'; font(g, 62); g.fillText(label, 256, 568);
  }), 1, 1);
  const mkFace = (n, label, bad, x) => { const g = grp(x, 3.0, -0.9, STG); add(new THREE.PlaneGeometry(1.0, 1.17), new THREE.MeshBasicMaterial({ map: faceMat(n, label, bad), transparent: true, side: THREE.DoubleSide }), 0, 0, 0, g, NC); g.visible = false; return g; };
  const FV = mkFace(3, 'VACHE', false, -0.65), FM = mkFace(34, 'VARIOLE', true, 0.65);
  const MUG = grp(1.0, 2.55, 0.0, STG); add(new THREE.PlaneGeometry(0.62, 0.72), new THREE.MeshBasicMaterial({ map: faceMat(34, 'VARIOLE', true), transparent: true, side: THREE.DoubleSide }), 0, 0, 0, MUG, NC); MUG.visible = false;
  const paperMat = (txt, sub, col, big) => P.tex(cv(384, 512, (g, w, h) => { g.fillStyle = '#fffaf0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#271925'; g.lineWidth = 12; g.strokeRect(6, 6, w - 12, h - 12);
    font(g, big ? 66 : 76); g.fillStyle = '#271925'; g.fillText(txt, w / 2, 90); const n = big ? 11 : 3; for (let i = 0; i < n; i++) g.fillRect(40, 170 + i * (big ? 26 : 40), 304 - (i % 3) * 50, 9);
    g.fillStyle = col; g.lineWidth = 18; g.strokeStyle = col; g.beginPath(); g.moveTo(230, 420); g.lineTo(270, 462); g.lineTo(340, 378); g.stroke(); font(g, 40); g.fillText(sub, 120, 440); }), 1, 1);
  const mkPaper = (txt, sub, col, big, x, s) => { const g = grp(x, 3.0, -0.7, STG); const p = add(new THREE.PlaneGeometry(0.62 * s, 0.82 * s), new THREE.MeshBasicMaterial({ map: paperMat(txt, sub, col, big), side: THREE.DoubleSide }), 0, 0, 0, g, NC); p.userData.ndSkip = true; g.visible = false; return g; };
  const PT = mkPaper('TEST', '✓', '#2a9a4a', false, -0.7, 0.8), PE = mkPaper('EXAMEN', '20/20', '#2a9a4a', true, 0.75, 1.25);
  const flash = add(new THREE.SphereGeometry(0.7, 16, 12), BAS('#9ad0ff', { transparent: true, opacity: 0.0, depthWrite: false }), 0, 1.3, 0, STG, NC); flash.userData.ndSkip = true;

  // ================= la main cloquée (plant) =================
  const HAND = grp(0, 0, 0); const handG = grp(0, 0, 0, HAND);
  const SK = M('#e9b88e'), SK2 = M('#d9a074'), BL = M('#d85a50'), YE = BAS('#f6dc90');
  sph(0.052, SK, 0, 0, 0, handG, {}, 1, 1.12, 0.45);
  for (const [x, ln, a] of [[-0.036, 0.062, 0.1], [-0.012, 0.074, 0.02], [0.013, 0.07, -0.04], [0.036, 0.056, -0.14]]) { const f = grp(x, 0.05, 0, handG); f.rotation.z = a; cyl(0.0115, 0.0105, ln, SK, 0, ln / 2, 0, f, 10); sph(0.0115, SK, 0, ln, 0, f, NC); }
  { const t = grp(-0.05, -0.012, 0.004, handG); t.rotation.z = 0.95; cyl(0.0125, 0.012, 0.055, SK, 0, 0.027, 0, t, 10); sph(0.0125, SK, 0, 0.055, 0, t, NC); }
  const cuff = cyl(0.04, 0.045, 0.2, M('#e8e0cc'), 0, -0.17, 0, handG, 14); cyl(0.034, 0.034, 0.12, SK2, 0, -0.07, 0, handG, 12, NC);
  const blist = [];
  for (const [x, y, rr] of [[-0.02, 0.012, 0.0125], [0.022, 0.03, 0.01], [0.0, -0.025, 0.014], [-0.034, 0.075, 0.009], [0.014, 0.1, 0.008], [0.034, -0.012, 0.0095], [-0.01, 0.062, 0.0085], [0.037, 0.082, 0.0075]]) {
    const b = grp(x, y, 0.024, handG); sph(rr, BL, 0, 0, 0, b, NC, 1, 1, 0.7); sph(rr * 0.5, YE, 0, 0, rr * 0.6, b, NC, 1, 1, 0.5).userData.ndSkip = true; blist.push(b); }
  const LANC = grp(0, 0, 0, HAND); { cyl(0.004, 0.004, 0.16, M('#c8ccd4'), 0, 0.08, 0, LANC, 6, NC); const tip = cyl(0.0, 0.004, 0.018, M('#e8ecf4'), 0, -0.009, 0, LANC, 6, NC); cyl(0.009, 0.009, 0.1, M('#7a5230'), 0, 0.2, 0, LANC, 8, NC); }
  const drop = sph(0.007, BAS('#fff0b0'), 0, 0, 0, HAND, NC); drop.visible = false;

  // ================= état =================
  const state = (S, f) => {
    A.state(S, f); B.state(S, f); C.state(S, f);
    HEAD.rotation.z = k(S.cowHead); HEAD.rotation.y = k(S.cowTurn);
    milk.position.y = 0.75 + 0.004 * Math.sin(f * 0.8);
    BK.visible = S.bucketOn !== false;
    // main
    const h = S.hand; HAND.visible = !!h;
    if (h) { HAND.position.set(h.at[0], h.at[1], h.at[2]); HAND.rotation.set(0, k(h.rotY), k(h.rot)); HAND.scale.setScalar(k(h.s, 1.8));
      blist.forEach((b, i) => { const t = smooth(Math.max(0, Math.min(1, k(h.bl, 1) * 1.4 - i * 0.05))); b.scale.setScalar(Math.max(0.001, t)); b.visible = t > 0.01; }); }
    const l = k(S.lancet); LANC.visible = l > 0.001 && !!h;
    if (LANC.visible) { LANC.position.set(0.1 - 0.082 * smooth(l), 0.07 - 0.05 * smooth(l), 0.07 - 0.04 * smooth(l)); LANC.rotation.set(0, 0, 0.9 - 0.5 * smooth(l)); }
    drop.visible = k(S.drop) > 0.01 && !!h; if (drop.visible) { drop.position.set(-0.02, 0.012 - 0.02 * k(S.drop), 0.036); drop.scale.setScalar(0.6 + k(S.drop)); }
    // panneau, rapport
    const sg = k(S.sign); SIGN.visible = sg > 0.01; SIGN.scale.setScalar(Math.max(0.01, sg)); const fall = smooth(k(S.signFall)); signPivot.rotation.x = -1.35 * fall; SIGN.position.y = -0.55 * fall * 0.0;
    const rp = k(S.rapport); RAP.visible = rp > 0.01; RAP.scale.setScalar(Math.max(0.01, Math.min(1, rp))); const st = k(S.stamp); stamp.visible = st > 0.01; stamp.scale.setScalar(0.4 + 0.6 * Math.min(1, st));
    if (S.rapFly) { RAP.position.set(A3[0] + 0.35 + 0.9 * S.rapFly, 1.42 - 1.0 * S.rapFly * S.rapFly, A3[2] - 0.3 + 0.5 * S.rapFly); RAP.rotation.z = 2.6 * S.rapFly; } else { RAP.position.set(A3[0] + 0.35, 1.42, A3[2] - 0.3); RAP.rotation.z = 0; }
    // plateau
    const s = S.st || {}; FV.visible = k(s.a) > 0.01; FV.scale.setScalar(Math.max(0.01, smooth(k(s.a)))); FM.visible = k(s.b) > 0.01; FM.scale.setScalar(Math.max(0.01, smooth(k(s.b))) * (1 + 0.04 * Math.sin(f * 0.3)));
    MUG.visible = k(s.mug) > 0.01; MUG.scale.setScalar(Math.max(0.01, smooth(k(s.mug)))); MUG.position.y = 2.55 + 0.03 * Math.sin(f * 0.2);
    PT.visible = k(s.test) > 0.01; PT.scale.setScalar(Math.max(0.01, smooth(k(s.test)))); PE.visible = k(s.exam) > 0.01; PE.scale.setScalar(Math.max(0.01, smooth(k(s.exam))));
    flash.material.opacity = 0.35 * k(s.flash); flash.visible = k(s.flash) > 0.01;
  };
  return { DECK: 0, clouds: [], state, onLight: () => {}, SPOTS: A.SPOTS };
}
