// Monde de « La tour de Pise » (Histoire vraie) : la tour penchée en 3D sur sa place, plomb et tuyaux côté haut (-x), barrière « FERMÉ »,
// vue en coupe du sol (x = 300) et table bancale (x = -300) pour l'explication.
// Repère : la tour est à l'origine, elle penche vers +x (le côté bas, « sud »), le côté haut est à -x (« nord »). Face aux caméras : +z.
// Animé par S : tilt (rad), lead 0..1 (blocs de plomb), pipes 0..1, dirt 0..1, chunks 0..1 (terre qui sort), flag (repère de l'ancien sommet),
//   sec 0..1 (coupe : trou + tour qui se redresse), table 0..1 (la cale sort), queue 0..1, lampes.
import { loadModels } from '../models.js';
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const TOWER_H = 16.2, TILT_A = 0.17, TILT_B = 0.145;
export const SEC = [300, 0, 0], TAB = [-300, 0, 0];
export const topAt = (tilt, h = TOWER_H) => [h * Math.sin(tilt), h * Math.cos(tilt), 0];

export async function buildWorld(ctx) {
  const { THREE, P, world, add, box, toon } = ctx;
  const MK = await loadModels(ctx), NC = { cast: false };
  const M = (c, o = {}) => toon({ color: c, ...o }), BAS = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
  const grp = (x, y, z, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const cyl = (rt, rb, h, mat, x, y, z, parent = world, seg = 24, o = {}) => add(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z, parent, o);
  const ball = (r, mat, x, y, z, parent = world, o = {}) => add(new THREE.SphereGeometry(r, 12, 9), mat, x, y, z, parent, o);
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const r = P.rng(2312);
  const MARB = '#f3ecd8', MARB2 = '#e4d9bc';

  // ---------- sol : dallage clair de la place + bandes de pelouse ----------
  const paving = P.tex(cv(128, 128, (g, w, h) => { g.fillStyle = '#e8dab6'; g.fillRect(0, 0, w, h); for (let k = 0; k < 90; k++) { g.fillStyle = `rgba(150,120,80,${0.05 + r() * 0.08})`; g.fillRect(r() * w, r() * h, 3 + r() * 10, 3 + r() * 6); } }), 700, 700);
  const ground = add(new THREE.PlaneGeometry(3000, 3000), toon({ map: paving }), 0, -0.02, 0, world, NC); ground.rotation.x = -Math.PI / 2; ground.userData.ndSkip = true;
  const lawn = P.tex(cv(128, 128, (g, w, h) => { g.fillStyle = '#9cc064'; g.fillRect(0, 0, w, h); for (let k = 0; k < 160; k++) { g.fillStyle = r() < 0.5 ? 'rgba(70,120,40,0.35)' : 'rgba(200,230,110,0.35)'; g.fillRect(r() * w, r() * h, 2, 5 + r() * 6); } }), 16, 3);
  add(box(46, 0.08, 9), toon({ map: lawn }), 3, 0.03, -3.5, world, NC).userData.ndSkip = true;                          // pelouse autour de la tour
  add(box(60, 0.08, 6), toon({ map: lawn }), 6, 0.03, -22, world, NC).userData.ndSkip = true;                           // pelouse devant la cathédrale
  add(box(11, 0.1, 9), M('#cdb78a'), -4.4, 0.05, 3.6, world, NC).userData.ndSkip = true;                                // terre battue du chantier (côté haut)

  // ---------- la tour (groupe qui penche autour du pied) ----------
  const tw = grp(0, 0, 0);
  const arcTex = (n, dark) => P.tex(cv(1024, 128, (g, w, h) => {
    g.fillStyle = MARB; g.fillRect(0, 0, w, h); const cw = w / n;
    for (let i = 0; i < n; i++) { const x = i * cw; g.fillStyle = dark; g.beginPath(); g.moveTo(x + cw * 0.16, h); g.lineTo(x + cw * 0.16, h * 0.46); g.arc(x + cw * 0.5, h * 0.46, cw * 0.34, Math.PI, 0); g.lineTo(x + cw * 0.84, h); g.fill();
      g.fillStyle = MARB2; g.fillRect(x + cw * 0.02, 0, cw * 0.1, h); g.fillRect(x + cw * 0.88, 0, cw * 0.1, h); g.strokeStyle = 'rgba(70,50,60,0.55)'; g.lineWidth = 2; g.strokeRect(x + cw * 0.02, 0, cw * 0.1, h); g.strokeRect(x + cw * 0.88, 0, cw * 0.1, h); }
    g.fillStyle = 'rgba(120,100,70,0.35)'; g.fillRect(0, 0, w, 4); g.fillRect(0, h - 4, w, 4); }), 1, 1);
  const blindTex = P.tex(cv(1024, 128, (g, w, h) => { g.fillStyle = MARB; g.fillRect(0, 0, w, h); const n = 16, cw = w / n;
    for (let i = 0; i < n; i++) { const x = i * cw; g.strokeStyle = 'rgba(90,70,60,0.7)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + cw * 0.12, h); g.lineTo(x + cw * 0.12, h * 0.5); g.arc(x + cw * 0.5, h * 0.5, cw * 0.38, Math.PI, 0); g.lineTo(x + cw * 0.88, h); g.stroke(); g.fillStyle = 'rgba(200,185,150,0.45)'; g.fillRect(x + cw * 0.12, h * 0.5, cw * 0.76, h * 0.5); } }), 1, 1);
  const LV = [{ y: 0, h: 2.4, rad: 2.62, tex: blindTex }];
  for (let i = 0; i < 6; i++) LV.push({ y: 2.4 + i * 1.9, h: 1.9, rad: 2.55, tex: arcTex(16, i % 2 ? '#4f4656' : '#3f3a4c') });
  LV.push({ y: 2.4 + 6 * 1.9, h: 2.4, rad: 1.8, tex: arcTex(10, '#3a3140') });
  for (const L of LV) { cyl(L.rad, L.rad * 1.01, L.h, toon({ map: L.tex }), 0, L.y + L.h / 2, 0, tw, 32); cyl(L.rad + 0.22, L.rad + 0.22, 0.14, M(MARB2), 0, L.y + L.h, 0, tw, 32); }
  cyl(1.2, 1.8, 0.8, M('#c8402e'), 0, TOWER_H - 0.4 + 0.4, 0, tw, 24);                            // toit rouge de la cloche
  cyl(0.05, 0.05, 1.0, M('#4a4150'), 0, TOWER_H + 0.7, 0, tw, 6, NC);
  const door = add(box(1.1, 1.6, 0.3), M('#5a3a2a'), 0, 0.8, 2.6, tw, NC); door.rotation.y = 0;   // porte du pied (la queue y mène)
  add(box(1.5, 0.12, 0.5), M(MARB2), 0, 1.65, 2.62, tw, NC);
  const tower = tw;

  // ---------- cathédrale et baptistère (fond) ----------
  const cathTex = P.tex(cv(1024, 256, (g, w, h) => { g.fillStyle = MARB; g.fillRect(0, 0, w, h);
    for (let row = 0; row < 3; row++) { const n = 22 - row * 2, cw = w / n, y0 = 20 + row * 62; for (let i = 0; i < n; i++) { g.fillStyle = '#4a4252'; g.beginPath(); g.moveTo(i * cw + cw * 0.2, y0 + 44); g.lineTo(i * cw + cw * 0.2, y0 + 20); g.arc(i * cw + cw * 0.5, y0 + 20, cw * 0.3, Math.PI, 0); g.lineTo(i * cw + cw * 0.8, y0 + 44); g.fill(); } }
    g.fillStyle = '#c8b894'; g.fillRect(0, 0, w, 14); g.fillRect(0, h - 14, w, 14); for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(160,140,100,0.18)'; g.fillRect(0, 14 + i * 6, w, 2); } }), 1, 1);
  const cath = grp(8, 0, -30);
  add(box(40, 8, 12), toon({ map: cathTex }), 0, 4, 0, cath); add(box(26, 5, 11), toon({ map: cathTex }), 0, 10.5, 0, cath);
  cyl(5, 5.6, 6, M('#e8dfc8'), -6, 12, 0, cath, 24); cyl(4.2, 5.2, 3, M('#b8503a'), -6, 16.4, 0, cath, 24); ball(1.6, M('#d8b45a'), -6, 18.7, 0, cath);
  const bapt = grp(-24, 0, -22);
  cyl(6, 6.2, 8, toon({ map: arcTex(18, '#4a4252') }), 0, 4, 0, bapt, 32); cyl(5.4, 6.0, 4, M('#d8d0b8'), 0, 10, 0, bapt, 32); cyl(2.6, 5.2, 4, M('#b8503a'), 0, 14, 0, bapt, 32);
  MK.put('campagne/hills_B_trees', -40, 0, -60, { s: 4, tint: '#e8c890' }); MK.put('campagne/hills_B_trees', 20, 0, -70, { s: 4, tint: '#f0d09a' });

  // ---------- place : arbres, bancs, lampadaires, visiteurs (haies basses), cônes de chantier ----------
  for (let i = 0; i < 9; i++) MK.put(i % 3 ? 'campagne/tree_single_A' : 'campagne/tree_single_B', -26 + i * 8 + (i % 2) * 2, 0, -12 - (i % 3) * 2.5, { s: 1.5, tint: ['#e8b860', '#d89a48', '#ffcf80', '#c8a050'][i % 4] });
  for (let i = 0; i < 6; i++) MK.put('campagne/rock_single_' + 'ABCDE'[i % 5], -16 + i * 7, 0, 14 + (i % 2) * 3, { s: 0.9, tint: '#e8d8b8' });
  const bench = (x, z, yaw) => { const g = grp(x, 0, z); g.rotation.y = yaw; add(box(2.2, 0.14, 0.6), M('#a0683a'), 0, 0.55, 0, g); add(box(2.2, 0.5, 0.12), M('#8a5430'), 0, 0.9, -0.25, g, NC); for (const px of [-0.9, 0.9]) add(box(0.14, 0.55, 0.5), M('#3a3640'), px, 0.27, 0, g, NC); };
  bench(-10, 9.5, 0.1); bench(9, 10, -0.1); bench(14, 4, -1.4);
  const lamp = (x, z) => { const g = grp(x, 0, z); cyl(0.07, 0.1, 3.6, M('#2f3440'), 0, 1.8, 0, g, 8); ball(0.28, BAS('#fff0b8'), 0, 3.7, 0, g, NC); };
  lamp(-12, 5); lamp(12, 6); lamp(7, -6); lamp(-9, -7);
  for (const [x, z] of [[-7.8, 5.6], [-1.2, 5.8], [-8.2, 0.8]]) { const g = grp(x, 0, z); cyl(0.04, 0.34, 0.85, M('#f27a1a'), 0, 0.43, 0, g, 10, NC); cyl(0.2, 0.2, 0.1, M('#f4f1e6'), 0, 0.5, 0, g, 10, NC); }  // cônes
  MK.put('campagne/wheelbarrow', -9.4, 0, 2.6, { s: 1.3, yaw: 40 }); MK.put('campagne/crate_A_big', -9.2, 0, 4.6, { s: 1.2 }); MK.put('campagne/crate_B_small', -8.4, 0, 5.2, { s: 1.2, yaw: 20 }); MK.put('campagne/sack', -9.6, 0, 6.0, { s: 1.2, yaw: 60 }); MK.put('campagne/building_scaffolding', -12.5, 0, -2.5, { s: 1.0 });
  MK.put('campagne/barrel', -10.4, 0, 3.4, { s: 1.2 });
  MK.put('campagne/building_home_A_blue', 24, 0, -4, { s: 1.5, tint: '#ffd8b0' }); MK.put('campagne/building_home_B_blue', -26, 0, 2, { s: 1.5, tint: '#ffe0b8' });

  // ---------- barrière + panneau FERMÉ ----------
  const fence = grp(0, 0, 7.2);
  for (let i = 2; i <= 9; i++) { cyl(0.07, 0.07, 1.1, M('#f4f1e6'), i * 1.3, 0.55, 0, fence, 8, NC); }
  add(box(9.1, 0.1, 0.1), M('#d8321f'), 8.45, 0.95, 0, fence, NC); add(box(9.1, 0.1, 0.1), M('#f4f1e6'), 8.45, 0.62, 0, fence, NC);
  const signTex = P.tex(cv(256, 128, (g, w, h) => { g.fillStyle = '#d8321f'; g.fillRect(0, 0, w, h); g.fillStyle = '#f4f1e6'; g.fillRect(8, 8, w - 16, h - 16); g.fillStyle = '#d8321f'; g.fillRect(14, 14, w - 28, h - 28); g.fillStyle = '#ffffff'; g.font = 'bold 66px Montserrat, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('FERMÉ', w / 2, h / 2 + 4); }), 1, 1);
  const sg = grp(4.95, 0, 7.4, world); cyl(0.06, 0.06, 1.9, M('#3a3640'), -0.9, 0.95, 0, sg, 6, NC); cyl(0.06, 0.06, 1.9, M('#3a3640'), 0.9, 0.95, 0, sg, 6, NC); add(box(2.2, 1.1, 0.1), toon({ map: signTex }), 0, 1.5, 0.02, sg);

  // ---------- plomb : blocs gris empilés côté haut (x < 0) ----------
  const leadG = grp(0, 0, 0); const leadBlocks = [];
  const leadTex = P.tex(cv(128, 64, (g, w, h) => { g.fillStyle = '#8c92a2'; g.fillRect(0, 0, w, h); g.fillStyle = '#a8aebe'; g.fillRect(0, 0, w, 10); g.fillStyle = 'rgba(40,40,60,0.4)'; g.fillRect(0, h - 8, w, 8); for (let k = 0; k < 30; k++) { g.fillStyle = `rgba(255,255,255,${0.04 + r() * 0.08})`; g.fillRect(r() * w, r() * h, 6, 2); } }), 1, 1);
  const LEAD_N = 18;
  for (let k = 0; k < LEAD_N; k++) { const lay = Math.floor(k / 9), c = k % 9, col = c % 3, row = Math.floor(c / 3);
    const b = add(box(1.2, 0.62, 0.85), toon({ map: leadTex }), -3.35 - col * 1.28 - lay * 0.1, 0.32 + lay * 0.64, -1.7 + row * 0.9 + (lay ? 0.05 : 0), leadG); b.rotation.y = (r() - 0.5) * 0.08; leadBlocks.push(b); }
  for (let k = 0; k < 4; k++) { const b = add(box(1.2, 0.62, 0.85), toon({ map: leadTex }), -3.4 - k * 1.3, 0.32, 2.3 + (k % 2) * 0.1, leadG); b.rotation.y = 0.05 * k; leadBlocks.push(b); }   // blocs apportés à la main (visibles en plan rapproché)

  // ---------- tuyaux inclinés + terre qui sort + tas ----------
  const pipeG = grp(0, 0, 0); const pipes = [];
  for (let k = 0; k < 4; k++) { const g = grp(-3.7, 0, 1.6 + k * 1.0, pipeG); const t = cyl(0.2, 0.2, 2.2, M('#8a8f9c'), 0, 0.9, 0, g, 12); t.rotation.z = 0.9; cyl(0.34, 0.2, 0.32, M('#d8321f'), -0.74, 1.62, 0, g, 12, NC).rotation.z = 0.9; g.userData.k = k; pipes.push(g); }
  const dirt = grp(-7.4, 0, 3.0); const dirtMesh = ball(1.3, M('#8a5a3a'), 0, 0.2, 0, dirt); dirtMesh.scale.set(1.5, 0.55, 1.1); const dirt2 = ball(0.8, M('#9a6a44'), 1.3, 0.1, 0.8, dirt); dirt2.scale.set(1.3, 0.5, 1);
  const chunks = []; for (let k = 0; k < 10; k++) { const m = ball(0.13 + (k % 3) * 0.04, M(k % 2 ? '#7a4a2e' : '#a06c46'), 0, 0, 0, world, NC); m.visible = false; chunks.push(m); }

  // ---------- repère de l'ancien sommet (drapeau rouge) + queue de visiteurs ----------
  const flagG = grp(...topAt(TILT_A, TOWER_H + 1.4)); flagG.visible = false;
  cyl(0.05, 0.05, 2.2, M('#f4f1e6'), 0, 0, 0, flagG, 6, NC); add(box(1.0, 0.55, 0.05), M('#d8321f'), 0.5, 0.75, 0, flagG, NC);
  const plumb = add(box(0.05, 1, 0.05), BAS('#f2c230'), 0, 0, 0, world, NC); plumb.userData.ndSkip = true; plumb.visible = false;
  const queueRope = grp(5.5, 0, 2.5); for (let i = 0; i < 4; i++) cyl(0.06, 0.06, 1.0, M('#3a3640'), i * 1.2, 0.5, 0, queueRope, 6, NC); add(box(3.6, 0.07, 0.07), M('#d8321f'), 1.8, 0.95, 0, queueRope, NC);

  // ================= coupe du sol (x = 300) =================
  const sec = grp(...SEC);
  add(box(46, 30, 0.6), M('#cfe4f4'), 0, 5, -2.2, sec, NC);                                             // fond bleu pâle
  add(box(28, 2.2, 1.6), M('#c8a064'), 0, -1.1, 0, sec); add(box(28, 0.14, 1.64), M('#9ec060'), 0, 0.07, 0, sec, NC);   // terre + herbe
  const soft = add(box(28, 3.8, 1.6), M('#7a9aa8'), 0, -4.1, 0, sec);                                       // le sol mou (bleu-gris)
  add(box(28, 3.0, 1.6), M('#6a4a3e'), 0, -7.5, 0, sec);                                                   // le sol dur
  for (let k = 0; k < 14; k++) add(box(0.5 + (k % 3) * 0.3, 0.1, 0.05), M('#5e8290'), -11 + k * 1.7, -2.7 - (k % 4) * 0.8, 0.82, sec, NC);
  const secTilt = grp(0, 0, 0.0, sec);
  add(box(5.6, 1.0, 1.7), M('#d8cfb4'), 0, -0.2, 0, secTilt);
  const stexture = P.tex(cv(256, 512, (g, w, h) => { g.fillStyle = MARB; g.fillRect(0, 0, w, h); for (let row = 0; row < 8; row++) for (let i = 0; i < 4; i++) { g.fillStyle = '#3f3a4c'; g.beginPath(); g.moveTo(10 + i * 62, row * 64 + 60); g.lineTo(10 + i * 62, row * 64 + 30); g.arc(10 + i * 62 + 21, row * 64 + 30, 21, Math.PI, 0); g.lineTo(10 + i * 62 + 42, row * 64 + 60); g.fill(); } g.fillStyle = 'rgba(130,110,80,0.5)'; for (let row = 0; row < 8; row++) g.fillRect(0, row * 64, w, 4); }), 1, 1);
  add(box(4.4, 14.5, 1.5), toon({ map: stexture }), 0, 7.8, 0, secTilt); add(box(5.0, 0.3, 1.6), M('#c8402e'), 0, 15.2, 0, secTilt, NC);
  const hole = add(box(3.0, 1.5, 1.62), M('#2a1f2b'), -2.4, -1.5, 0.02, sec, NC); hole.visible = false;
  const arrowMat = (c) => BAS(c);
  const mkArrow = (c) => { const g = grp(0, 0, 1.4, sec); const m = arrowMat(c); const sh = add(box(0.34, 1.6, 0.2), m, 0, 0.8, 0, g, NC), hd = add(new THREE.ConeGeometry(0.62, 0.9, 4), m, 0, -0.1, 0, g, NC); sh.userData.ndSkip = hd.userData.ndSkip = true; g.visible = false; return g; };
  const arrBlueR = mkArrow('#2f8ff0'), arrBlueL = mkArrow('#2f8ff0'), arrYelR = mkArrow('#f2c230'), arrYelL = mkArrow('#f2c230');
  const rulerSec = add(box(0.16, 5, 0.1), M('#f2c230'), -3.1, 1.0, 1.2, sec, NC);  // (repère jaune) : reste caché
  rulerSec.visible = false;

  // ================= table bancale (x = -300) =================
  const tab = grp(...TAB);
  add(box(40, 26, 0.5), M('#f0b050'), 0, 8, -3, tab, NC); add(box(40, 0.4, 14), M('#d8a868'), 0, -0.2, 2, tab, NC).userData.ndSkip = true;
  ball(4.5, BAS('#ffd98a'), 0, 5.6, -2.6, tab, NC).scale.set(1.3, 1, 0.1);
  const tableG = grp(1.7, 0, 0, tab);
  const topM = M('#c8402e'); add(box(5.2, 0.28, 2.6), topM, -1.7, 2.6, 0, tableG); add(box(5.2, 0.12, 2.64), M('#8a2a20'), -1.7, 2.44, 0, tableG, NC);
  for (const [lx, lz] of [[-4.0, 0.9], [-4.0, -0.9], [0.6, 0.9], [0.6, -0.9]]) add(box(0.28, 2.5, 0.28), M('#8a5430'), lx, 1.25, lz, tableG, NC);
  const mug = cyl(0.3, 0.3, 0.5, M('#2f7fd8'), -3.2, 3.0, 0.3, tableG, 12, NC); const pot = ball(0.4, M('#f2c230'), -0.8, 3.0, -0.2, tableG, NC);
  const wedge = add(box(0.9, 0.55, 1.8), M('#d8a040'), -2.3, 0.28, 0, tab, NC);
  const tcol = add(box(0.1, 0.1, 0.1), M('#fff'), 0, 0, 0, tab, NC); tcol.visible = false;

  // ================= état =================
  const state = (S = {}, f = 0) => {
    // tour qui penche (léger grincement à la demande : S.sway)
    tower.rotation.z = -(S.tilt ?? TILT_A) - (S.sway ?? 0);
    // plomb
    const nl = Math.round(cl(S.lead ?? 0) * leadBlocks.length); leadBlocks.forEach((b, i) => { b.visible = i < nl && !(S.leadHand === false && i >= LEAD_N); });
    if (S.leadN !== undefined) leadBlocks.forEach((b, i) => { b.visible = i < S.leadN; });
    // tuyaux
    const np = cl(S.pipes ?? 0); pipes.forEach((g, k) => { const t = cl(np * 4 - k); g.visible = t > 0.01; g.scale.setScalar(0.4 + 0.6 * t); g.position.y = (1 - t) * 0.6; });
    const dr = cl(S.dirt ?? 0); dirt.visible = dr > 0.02; dirt.scale.set(0.3 + 0.9 * dr, 0.3 + 0.9 * dr, 0.3 + 0.9 * dr);
    // morceaux de terre qui jaillissent des tuyaux (parabole)
    const ch = cl(S.chunks ?? 0); chunks.forEach((m, k) => { m.visible = ch > 0.02; if (!m.visible) return; const t = ((f * 0.045 + k * 0.1) % 1), p = pipes[k % 4]; const px = -4.5 - t * 1.8, pz = 1.6 + (k % 4) * 1.0 + 0.2 * Math.sin(k * 2); m.position.set(px, 1.7 + 2.6 * t * (1 - t) * 2.4, pz); m.scale.setScalar(ch); });
    // repère de l'ancien sommet
    flagG.visible = !!S.flag; plumb.visible = !!S.flag; if (S.flag) { const a = topAt(TILT_A, TOWER_H + 1.4), b = topAt(S.tilt ?? TILT_B, TOWER_H + 1.4); plumb.position.set((a[0] + b[0]) / 2, a[1] * 0.5 + 1, 0.05); plumb.scale.y = 0.001; plumb.visible = false; }
    ground.visible = !S.showSec; queueRope.visible = false; sec.visible = !!S.showSec; tab.visible = !!S.showTab;
    // coupe
    const s = cl(S.sec ?? 0), tA = TILT_A, tB = 0.11;
    secTilt.rotation.z = -(tA + (tB - tA) * E(s)) - (S.secShake ?? 0); hole.visible = s > 0.02; hole.scale.set(Math.max(0.01, s), 0.4 + 0.6 * s, 1); hole.position.x = -2.4 + 1.5 * (1 - s) * 0;
    const ar = cl(S.arrows ?? 0), pulse = 1 + 0.07 * Math.sin(f * 0.3);
    [arrBlueR, arrBlueL, arrYelR, arrYelL].forEach((g) => { g.visible = ar > 0.02; });
    if (ar > 0.02) { arrBlueR.position.set(2.5, 2.4 + 0.2 * Math.sin(f * 0.3), 1.4); arrBlueR.rotation.z = 0; arrBlueR.scale.set(pulse * 1.3, 1.5 * ar, 1);
      arrBlueL.position.set(-2.5, 2.2, 1.4); arrBlueL.rotation.z = 0; arrBlueL.scale.set(0.8, 0.8 * ar, 1); arrBlueL.visible = ar > 0.02 && s < 0.5;
      arrYelR.rotation.z = Math.PI; arrYelL.rotation.z = Math.PI; arrYelR.position.set(2.5, -3.6, 1.4); arrYelR.scale.set(0.9 * pulse, 0.8 * ar, 1); arrYelL.position.set(-2.5, -3.6, 1.4); arrYelL.scale.set(0.9, 1.1 * ar, 1); arrYelL.visible = ar > 0.02 && s < 0.5; }
    // table : la cale sort, la table se met à niveau avec un petit rebond
    const t = cl(S.table ?? 0); const lev = t < 0.5 ? 0 : cl((t - 0.5) / 0.5); const bounce = lev > 0 ? -0.02 * Math.sin(lev * 9) * (1 - lev) : 0;
    tableG.rotation.z = -0.12 * (1 - (lev < 1 ? 1 - Math.pow(1 - lev, 3) : 1)) + bounce;
    const slide = cl(t * 2); wedge.position.set(-2.3 - slide * 1.8, 0.28, 0); wedge.rotation.z = -Math.max(0, slide - 0.7) * 0.9; wedge.visible = !(S.table > 0.95);
  };
  function E(x) { return x * x * (3 - 2 * x); }
  return { DECK: 0, clouds: [], state, onLight: () => {} };
}
