// Monde de « Un puits en feu : on l'éteint avec une bombe » (Histoire vraie, Sahara) : désert ocre, puits en torche à l'origine (flamme le long de +y),
// bulldozer à long bras qui avance le long de +x (fût rouge + bouclier au bout), canons à eau, camp, abri de sable à x = -41,
// bulle « bougie » (x = 300) pour l'explication.
// Animé par S : bx (position x du bulldozer), hot 0..1 (bouclier qui rougit), jets 0..1, flame 0..1 (hauteur), air 0..1 + airDir (1 vers la flamme, -1 chassé),
//   ring 0..1 (onde bleue du schéma), boom 0..1 (explosion), drum (fût visible), bub (bulle bougie visible), candle 0..1, blow 0..1, smokeOut.
import { loadModels } from '../models.js';
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const FH = 34;                       // hauteur de la flamme (m, stylisée)
export const ARM = 11;                    // x du fût par rapport au bulldozer
export const BUB = [300, 0, 0];

export async function buildWorld(ctx) {
  const { THREE, P, world, add, box, toon } = ctx;
  const MK = await loadModels(ctx), NC = { cast: false };
  const M = (c, o = {}) => toon({ color: c, ...o }), BAS = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, fog: false, ...o });
  const grp = (x, y, z, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const cyl = (rt, rb, h, mat, x, y, z, parent = world, seg = 20, o = {}) => add(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z, parent, o);
  const ball = (r, mat, x, y, z, parent = world, o = {}) => add(new THREE.SphereGeometry(r, 14, 10), mat, x, y, z, parent, o);
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const r = P.rng(2412);
  const skipNd = (m) => { m.userData.ndSkip = true; return m; };

  // ---------- sol de sable + dunes ----------
  const sand = P.tex(cv(128, 128, (g, w, h) => { g.fillStyle = '#e8c07a'; g.fillRect(0, 0, w, h); for (let k = 0; k < 220; k++) { g.fillStyle = r() < 0.5 ? 'rgba(180,120,60,0.18)' : 'rgba(255,230,160,0.3)'; g.fillRect(r() * w, r() * h, 6 + r() * 14, 1 + r() * 2); } }), 600, 600);
  const ground = add(new THREE.PlaneGeometry(3000, 3000), toon({ map: sand }), 0, -0.02, 0, world, NC); ground.rotation.x = -Math.PI / 2; skipNd(ground);
  const duneCols = ['#dcae62', '#e8c07a', '#cf9a52', '#f0cf8e', '#d7a45a'];
  for (let i = 0; i < 26; i++) { const a = (i / 26) * 6.283 + r() * 0.2, d = 110 + r() * 160, s = 30 + r() * 50;
    const m = ball(1, M(duneCols[i % 5]), Math.cos(a) * d, 0, Math.sin(a) * d - 20, world, NC); m.scale.set(s, s * (0.16 + r() * 0.1), s * 0.8); skipNd(m); }
  for (let i = 0; i < 9; i++) { const a = 2.6 + i * 0.4, d = 60 + r() * 20, s = 14 + r() * 8;       // dunes proches du fond
    const m = ball(1, M(duneCols[(i + 2) % 5]), Math.cos(a) * d * 0.4 - 18, 0, -Math.abs(Math.sin(a)) * d - 20, world, NC); m.scale.set(s, s * 0.2, s * 0.7); }

  // ---------- cratère noirci + lueur de la flamme ----------
  const crater = cyl(11, 11.4, 0.06, M('#4a3328'), 0, 0.03, 0, world, 40, NC); skipNd(crater);
  cyl(6, 6.4, 0.08, M('#2a1c16'), 0, 0.06, 0, world, 36, NC);
  const glowTex = new THREE.CanvasTexture(cv(128, 128, (g, w, h) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,190,80,0.85)'); gr.addColorStop(0.5, 'rgba(255,120,30,0.35)'); gr.addColorStop(1, 'rgba(255,100,20,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }));
  const glow = add(new THREE.PlaneGeometry(50, 50), new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false, fog: false }), 0, 0.12, 0, world, NC); glow.rotation.x = -Math.PI / 2; skipNd(glow);
  for (let i = 0; i < 14; i++) { const a = i * 0.9, d = 9 + r() * 4; MK.put('campagne/rock_single_' + 'ABCDE'[i % 5], Math.cos(a) * d, 0, Math.sin(a) * d, { s: 0.7 + r() * 0.8, tint: '#c8a070' }); }

  // ---------- tête de puits : tuyaux, vannes rouges ----------
  const wh = grp(0, 0, 0);
  cyl(1.2, 1.5, 0.6, M('#3a3a44'), 0, 0.3, 0, wh, 16); cyl(0.7, 0.7, 2.4, M('#5a5f6c'), 0, 1.6, 0, wh, 14); cyl(1.0, 1.0, 0.35, M('#3a3a44'), 0, 1.0, 0, wh, 14);
  cyl(0.5, 0.5, 1.2, M('#5a5f6c'), 0, 3.4, 0, wh, 14);
  for (const sx of [-1, 1]) { const a = cyl(0.22, 0.22, 2.6, M('#5a5f6c'), sx * 1.5, 1.6, 0, wh, 10); a.rotation.z = Math.PI / 2; cyl(0.5, 0.5, 0.2, M('#d8321f'), sx * 2.6, 1.6, 0, wh, 12, NC).rotation.z = Math.PI / 2; }
  // ---------- la flamme : langues en lathe, cœur blanc, orange, rouge (hors encrage) ----------
  const lathe = (R) => { const pts = []; for (let i = 0; i <= 18; i++) { const t = i / 18; pts.push(new THREE.Vector2(Math.max(0.001, R * Math.pow(t, 0.4) * Math.pow(1 - t, 0.9) * 2.2), t)); } return new THREE.LatheGeometry(pts, 14); };
  const flameG = grp(0, 3.6, 0), tongues = [];
  const LAYERS = [['#ff4a12', 1.0, 3.8, 1.0], ['#ff9a1c', 0.82, 3.0, 0.82], ['#fff0a8', 0.52, 1.9, 0.55]];
  LAYERS.forEach(([col, hk, rad, wk], li) => { const m = BAS(col); const m1 = new THREE.Mesh(lathe(rad), m); skipNd(m1); flameG.add(m1); m1.position.z = li * 1.5; tongues.push({ m: m1, hk, wk, ph: li * 0.9, ox: 0, oz: li * 1.5 }); });
  for (let j = 0; j < 7; j++) { const a = j * 0.9, m = new THREE.Mesh(lathe(1.7 + (j % 3) * 0.5), BAS(j % 2 ? '#ff8a1a' : '#ff5a14')); skipNd(m); m.position.set(Math.cos(a) * 2.6, 0, Math.sin(a) * 1.2 + 0.8); flameG.add(m); tongues.push({ m, hk: 0.45 + (j % 4) * 0.12, wk: 1, ph: 2 + j * 1.3, ox: m.position.x, oz: m.position.z }); }

  // ---------- bulldozer à long bras ----------
  const bull = grp(-50, 0, 0), drumG = grp(ARM, 0, 0, bull);
  const YEL = '#f2b81c', DK = '#2f2f38';
  for (const z of [-1.15, 1.15]) { add(box(5.6, 1.3, 0.95), M(DK), 0, 0.65, z, bull); for (let k = 0; k < 8; k++) add(box(0.28, 0.1, 1.0), M('#5a5a66'), -2.4 + k * 0.7, 1.33, z, bull, NC); cyl(0.6, 0.6, 1.0, M('#5a5a66'), 2.6, 0.7, z, bull, 12, NC).rotation.x = Math.PI / 2; }
  add(box(4.6, 0.8, 2.5), M(YEL), 0, 1.7, 0, bull); add(box(2.2, 1.3, 2.1), M(YEL), 1.5, 2.45, 0, bull); add(box(0.3, 0.8, 1.6), M('#2a2a30'), 2.7, 2.2, 0, bull, NC);
  cyl(0.18, 0.18, 1.1, M('#2a2a30'), 0.9, 3.6, 0.7, bull, 8, NC);                                       // échappement
  add(box(2.2, 0.12, 2.3), M('#6a6a74'), -1.3, 2.12, 0, bull, NC);                                          // plateforme du conducteur
  for (const [px, pz] of [[-2.2, -1.0], [-2.2, 1.0], [0.2, -1.0], [0.2, 1.0]]) add(box(0.14, 2.4, 0.14), M(YEL), px, 3.2, pz, bull, NC);
  add(box(2.7, 0.14, 2.4), M(YEL), -1.0, 4.45, 0, bull);                                                     // toit de protection
  add(box(0.5, 2.0, 2.4), M('#2a2a30'), -2.55, 1.3, 0, bull, NC);                                           // arrière
  for (const z of [-0.5, 0.5]) add(box(ARM - 2.6, 0.32, 0.3), M(YEL), 2.6 + (ARM - 2.6) / 2, 3.6 + z * 0.0, z, bull);   // bras (deux poutres)
  for (let k = 0; k < 3; k++) { const d = add(box(3.6, 0.14, 0.14), M('#d89a14'), 4.2 + k * 2.7, 3.2, 0, bull, NC); d.rotation.z = k % 2 ? 0.55 : -0.55; }
  add(box(0.4, 2.2, 0.4), M(YEL), 2.8, 4.1, 0, bull, NC);                                                    // mât
  const cab = cyl(0.04, 0.04, ARM - 3, M('#2a2a30'), 2.8 + (ARM - 3) / 2, 4.9, 0, bull, 6, NC); cab.rotation.z = Math.PI / 2 - 0.13;   // câble
  cyl(0.04, 0.04, 1.6, M('#2a2a30'), ARM, 2.9, 0.55, drumG, 6, NC); cyl(0.04, 0.04, 1.6, M('#2a2a30'), ARM - ARM, 2.9, -0.55, drumG, 6, NC).visible = false;
  // le fût d'explosifs : rouge, bandes blanches, plaque de danger
  const hazard = P.tex(cv(128, 128, (g, w, h) => { g.fillStyle = '#f2c230'; g.fillRect(0, 0, w, h); g.fillStyle = '#1c1c22'; for (let i = -2; i < 6; i++) { g.beginPath(); g.moveTo(i * 28, 0); g.lineTo(i * 28 + 14, 0); g.lineTo(i * 28 + 14 + 128, 128); g.lineTo(i * 28 + 128, 128); g.fill(); } g.fillStyle = '#d8321f'; g.beginPath(); g.arc(64, 64, 34, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(58, 40, 12, 30); g.fillRect(58, 76, 12, 12); }), 1, 1);
  const drum = grp(0, 2.0, 0, drumG);
  cyl(1.05, 1.05, 2.0, M('#d8321f'), 0, 0, 0, drum, 22); cyl(1.1, 1.1, 0.18, M('#f4f1e6'), 0, 0.55, 0, drum, 22, NC); cyl(1.1, 1.1, 0.18, M('#f4f1e6'), 0, -0.55, 0, drum, 22, NC);
  cyl(1.0, 1.0, 0.12, M('#3a3a44'), 0, 1.05, 0, drum, 22, NC); add(box(0.08, 1.0, 1.0), toon({ map: hazard }), 1.07, 0.0, 0, drum, NC);
  const hang = add(box(0.1, 1.3, 0.1), M('#2a2a30'), 0, 1.7, 0, drum, NC);
  // bouclier de métal devant le fût (rougit avec la chaleur) + auvent
  const shieldMat = M('#8a8f9c'), shield = grp(2.1, 2.2, 0, drumG); shield.rotation.y = 0.5;
  add(box(0.3, 4.8, 5.4), shieldMat, 0, 0, 0, shield); for (const dz of [-2.0, 0, 2.0]) add(box(0.14, 4.6, 0.12), M('#5a5f6c'), 0.2, 0, dz, shield, NC); for (const dy of [-1.6, 0, 1.6]) add(box(0.14, 0.12, 5.2), M('#5a5f6c'), 0.2, dy, 0, shield, NC);
  const canopy = add(box(2.6, 0.2, 2.6), shieldMat, -1.2, 2.5, 0, drumG, NC);
  const hotG = add(box(0.2, 4.8, 5.4), BAS('#ff5a1a', { transparent: true, opacity: 0 }), 0.12, 0, 0, shield, NC); skipNd(hotG);

  // ---------- canons à eau + camion citerne ----------
  for (const z of [-3.2, 3.2]) { cyl(0.12, 0.12, 2.2, M('#3a6ac0'), ARM - 3.5, 1.2, z, bull, 8, NC); cyl(0.2, 0.28, 0.9, M('#d8d8e0'), ARM - 3.2, 2.4, z, bull, 10, NC).rotation.z = -0.9; }   // lances à eau sur le bras
  const tanker = grp(-22, 0, -19); add(box(7, 1.1, 2.6), M('#3a3a44'), 0, 0.8, 0, tanker); const tank = cyl(1.3, 1.3, 5.2, M('#e8e6e0'), -0.6, 2.3, 0, tanker, 18); tank.rotation.z = Math.PI / 2; cyl(1.32, 1.32, 0.3, M('#d8321f'), -0.6, 2.3, 0, tanker, 18, NC).rotation.z = Math.PI / 2; add(box(2.0, 1.8, 2.5), M('#d8321f'), 3.1, 1.9, 0, tanker); add(box(0.1, 0.8, 2.1), M('#9ad8f0'), 4.1, 2.3, 0, tanker, NC);
  for (const x of [-2.4, 0, 3.0]) cyl(0.55, 0.55, 0.5, M(DK), x, 0.5, 1.3, tanker, 12, NC).rotation.x = Math.PI / 2;
  const JN = 16, jets = [];
  for (let c = 0; c < 2; c++) for (let k = 0; k < JN; k++) { const m = ball(0.2, BAS('#d6f0ff'), 0, 0, 0, world, NC); skipNd(m); m.visible = false; jets.push({ m, c, k }); }

  // ---------- camp : baraques, tentes, abri de sable, fûts, caisses, antenne ----------
  const barrack = (x, z, yaw, col) => { const g = grp(x, 0, z); g.rotation.y = yaw; add(box(8, 3.2, 4), M(col), 0, 1.6, 0, g); add(box(8.8, 0.3, 4.8), M('#f4f1e6'), 0, 3.35, 0, g, NC); add(box(1.2, 2.2, 0.15), M('#4a3a30'), -1.5, 1.1, 2.05, g, NC); for (const wx of [1.0, 2.8]) add(box(1.1, 0.9, 0.15), M('#9ad8f0'), wx, 1.9, 2.05, g, NC); add(box(2.6, 0.12, 1.2), M('#3a7ad8'), -1.5, 2.5, 2.6, g, NC); return g; };
  barrack(-52, -14, 0.1, '#d8321f'); barrack(-62, -4, -0.3, '#3a7ad8'); barrack(-34, -22, 0.2, '#f2c230'); barrack(-70, -16, 0.5, '#e8e0d0');
  const tent = (x, z, col) => { const g = grp(x, 0, z); cyl(0.05, 3.0, 3.4, M(col), 0, 1.7, 0, g, 4); g.rotation.y = 0.8; add(box(1.0, 1.7, 0.1), M('#3a2a20'), 0, 0.85, 1.6, g, NC); };
  tent(-46, 12, '#e8e0d0'); tent(-56, 14, '#f2c230'); tent(-30, -14, '#3a7ad8');
  // abri de sable (le moqueur et les équipes) : mur de sacs en U, bâche, poutres
  const shel = grp(-41, 0, -9);
  const bag = P.tex(cv(64, 32, (g, w, h) => { g.fillStyle = '#d8b078'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8a6a3a'; g.lineWidth = 3; g.strokeRect(2, 2, w - 4, h - 4); g.beginPath(); g.moveTo(w / 2, 4); g.lineTo(w / 2, h - 4); g.stroke(); }), 1, 1);
  for (let row = 0; row < 3; row++) for (let i = 0; i < 9; i++) { const b = add(box(1.1, 0.5, 0.7), toon({ map: bag }), -5 + i * 1.15 + (row % 2) * 0.5, 0.27 + row * 0.5, -3.4, shel, NC); b.rotation.y = (r() - 0.5) * 0.08; }
  for (const sx of [-5.4, 5.6]) for (let row = 0; row < 3; row++) for (let i = 0; i < 4; i++) add(box(0.7, 0.5, 1.1), toon({ map: bag }), sx, 0.27 + row * 0.5, -2.6 + i * 1.15 + (row % 2) * 0.5, shel, NC);
  for (const px of [-5.2, 5.4]) cyl(0.12, 0.12, 3.4, M('#8a5430'), px, 1.7, 0.2, shel, 8, NC); add(box(11.8, 0.18, 6.4), M('#3a7ad8'), 0.1, 3.4, -1.6, shel);   // bâche bleue
  add(box(1.6, 1.0, 1.0), M('#5a6a3a'), 3.4, 0.5, -2.2, shel, NC); add(box(0.7, 0.5, 0.5), M('#c8402e'), 3.4, 1.2, -2.2, shel, NC);   // radio / caisse
  cyl(0.45, 0.45, 0.9, M('#e8e0d0'), -3.6, 0.45, -2.4, shel, 12, NC);
  // fûts, caisses, tuyaux, rochers tout autour du chemin
  const DRUM = ['#3a7ad8', '#d8321f', '#f2c230', '#8a8f9c'];
  for (let i = 0; i < 26; i++) { const x = -75 + i * 3.1 + r() * 1.5, z = (i % 2 ? 1 : -1) * (6 + r() * 3.5) + (i % 5 === 0 ? 6 : 0); cyl(0.5, 0.5, 1.0, M(DRUM[i % 4]), x, 0.5, z, world, 12, NC); if (i % 4 === 0) cyl(0.5, 0.5, 1.0, M(DRUM[(i + 1) % 4]), x + 0.9, 0.5, z + 0.3, world, 12, NC); }
  for (let i = 0; i < 12; i++) MK.put(i % 2 ? 'campagne/crate_A_big' : 'campagne/crate_B_small', -70 + i * 6, 0, -14 - (i % 3) * 2.2, { s: 1.3, yaw: i * 40, tint: '#e0b070' });
  for (let i = 0; i < 6; i++) MK.put('campagne/sack', -44 + i * 1.1, 0, 7.3 + (i % 2) * 0.5, { s: 1.2, yaw: i * 50 });
  for (let i = 0; i < 4; i++) { const p = cyl(0.3, 0.3, 9, M('#7a808c'), -30 - i * 11, 0.3 + (i % 2) * 0.35, 5.2 + i * 0.6, world, 10, NC); p.rotation.z = Math.PI / 2; p.rotation.y = 0.12 * i; }
  for (let i = 0; i < 16; i++) MK.put('campagne/rock_single_' + 'ABCDE'[i % 5], -80 + i * 7, 0, (i % 2 ? -13 - (i % 4) * 4 : 17 + (i % 3) * 4), { s: 0.7 + (i % 3) * 0.35, tint: '#d8b078' });
  const mast = grp(-58, 0, -10); cyl(0.12, 0.2, 14, M('#8a8f9c'), 0, 7, 0, mast, 8, NC); add(box(2.4, 0.15, 0.15), M('#d8321f'), 0, 12, 0, mast, NC); add(box(0.9, 0.5, 0.1), M('#f4f1e6'), 1.6, 10.6, 0, mast, NC);
  const lamp = (x, z) => { const g = grp(x, 0, z); cyl(0.06, 0.1, 4, M('#2f3440'), 0, 2, 0, g, 6, NC); ball(0.3, BAS('#fff0b8'), 0, 4.1, 0, g, NC); };
  lamp(-36, 6); lamp(-48, -7); lamp(-60, 6);
  const sign = grp(-30, 0, 9.5); cyl(0.07, 0.07, 2, M('#3a3640'), -0.8, 1, 0, sign, 6, NC); cyl(0.07, 0.07, 2, M('#3a3640'), 0.8, 1, 0, sign, 6, NC);
  add(box(2.4, 1.2, 0.1), toon({ map: P.tex(cv(256, 128, (g, w, h) => { g.fillStyle = '#d8321f'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.fillRect(8, 8, w - 16, h - 16); g.fillStyle = '#d8321f'; g.font = 'bold 54px Montserrat, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('DANGER', w / 2, h / 2 + 3); }), 1, 1) }), 0, 1.6, 0, sign, NC);

  // ---------- semis de détails sur le sable : cailloux, touffes sèches, traces de chenilles, os de pierre ----------
  const tuft = M('#9a7a3a'), stone = [M('#c8a070'), M('#b88a58'), M('#d8b888')];
  for (let i = 0; i < 150; i++) { const x = -78 + r() * 90, z = -34 + r() * 66; if (Math.abs(z) < 3.2 && x < -2) continue; if (Math.hypot(x, z) < 12) continue;
    if (i % 3 === 0) { const g = grp(x, 0, z); for (let k = 0; k < 5; k++) { const b = cyl(0.02, 0.07, 0.7 + r() * 0.4, tuft, (r() - 0.5) * 0.5, 0.3, (r() - 0.5) * 0.5, g, 4, NC); b.rotation.z = (r() - 0.5) * 0.9; b.rotation.x = (r() - 0.5) * 0.9; } }
    else { const m = ball(0.25 + r() * 0.45, stone[i % 3], x, 0.05, z, world, NC); m.scale.set(1.3, 0.55, 1); } }
  for (const z of [-1.3, 1.3]) { const tr = add(box(70, 0.03, 0.5), M('#c49a5a'), -40, 0.02, z, world, NC); skipNd(tr); }       // traces de chenilles
  for (let i = 0; i < 10; i++) { const s = add(box(0.5, 0.5, 0.5), M('#8a5a3a'), -66 + i * 7.2, 0.25, 4 + (i % 3) * 1.5 - (i % 2) * 9, world, NC); s.rotation.y = i; }   // blocs
  // ---------- flèches d'air (schéma) + onde bleue ----------
  const ARR = [], mkArrow = () => { const g = grp(0, 0, 0); const m = BAS('#46b4ff'); skipNd(add(box(2.6, 0.5, 0.5), m, -0.5, 0, 0, g, NC)); const h = skipNd(add(new THREE.ConeGeometry(0.9, 1.5, 4), m, 1.4, 0, 0, g, NC)); h.rotation.z = -Math.PI / 2; g.visible = false; return g; };
  for (let k = 0; k < 8; k++) ARR.push(mkArrow());
  const airLabel = add(new THREE.PlaneGeometry(7, 2.6), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv(256, 96, (g, w, h) => { g.fillStyle = 'rgba(20,40,120,0.85)'; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 28); g.fill(); g.fillStyle = '#bfe8ff'; g.font = '900 64px Montserrat, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('AIR', w / 2, h / 2 + 4); })), transparent: true, fog: false }), -9, 7, 3, world, NC); skipNd(airLabel); airLabel.visible = false;
  const ring = skipNd(add(new THREE.TorusGeometry(1, 0.07, 8, 48), BAS('#46b4ff', { transparent: true, opacity: 0.8, depthWrite: false }), 0, 3, 0, world, NC)); ring.visible = false;
  const boomM = skipNd(add(new THREE.SphereGeometry(1, 20, 14), BAS('#ffe0a0', { transparent: true, opacity: 0.8, depthWrite: false }), 0, 4, 0, world, NC)); boomM.visible = false;
  const boomM2 = skipNd(add(new THREE.SphereGeometry(1, 20, 14), BAS('#ff8a20', { transparent: true, opacity: 0.7, depthWrite: false }), 0, 4, 0, world, NC)); boomM2.visible = false;

  // ================= bulle « bougie » (x = 300) =================
  const bub = grp(...BUB);
  add(box(46, 30, 0.5), M('#cfe4f4'), 0, 8, -4, bub, NC); add(box(46, 0.4, 16), M('#e8d8b8'), 0, -0.2, 2, bub, NC);
  ball(5, BAS('#e8f4ff'), 0, 6, -3.6, bub, NC).scale.set(1.6, 1.1, 0.05);
  const table = grp(1.0, 0, 0, bub); add(box(1.8, 0.2, 1.8), M('#8a5430'), 0, 0.8, 0, table); for (const [lx, lz] of [[-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]]) add(box(0.16, 0.8, 0.16), M('#6a3a22'), lx, 0.4, lz, table, NC);
  cyl(0.34, 0.36, 1.5, M('#f4ecd6'), 0, 1.65, 0, table, 18); cyl(0.04, 0.04, 0.2, M('#2a2a30'), 0, 2.5, 0, table, 6, NC);
  add(box(0.5, 0.06, 0.5), M('#d8321f'), 0, 0.93, 0, table, NC).scale.set(1.5, 1, 1.5);
  const candleFl = grp(0, 2.6, 0, table); const cf1 = skipNd(new THREE.Mesh(lathe(0.55), BAS('#ff9a1c'))); cf1.scale.set(0.7, 1.0, 0.7); candleFl.add(cf1); const cf2 = skipNd(new THREE.Mesh(lathe(0.3), BAS('#fff0a8'))); cf2.scale.set(0.7, 0.62, 0.7); candleFl.add(cf2);
  const wisp = []; for (let k = 0; k < 6; k++) { const m = skipNd(ball(0.16, BAS('#d8dce8', { transparent: true, opacity: 0.6 }), 0, 0, 0, table, NC)); m.visible = false; wisp.push(m); }
  const swoosh = []; for (let k = 0; k < 3; k++) { const g = grp(0, 0, 0, bub); const m = BAS('#46b4ff'); skipNd(add(box(1.3, 0.14, 0.14), m, -0.4, 0, 0, g, NC)); skipNd(add(new THREE.ConeGeometry(0.3, 0.55, 4), m, 0.5, 0, 0, g, NC)).rotation.z = -Math.PI / 2; g.visible = false; swoosh.push(g); }

  // ================= état =================
  const wob = (f, ph, a = 1) => a * (Math.sin(f * 0.37 + ph) * 0.5 + Math.sin(f * 0.91 + ph * 2.3) * 0.3);
  const state = (S = {}, f = 0) => {
    // flamme
    const fl = cl(S.flame ?? 1), fa = f * 1;
    flameG.visible = fl > 0.01; flameG.rotation.z = -0.05 + 0.03 * Math.sin(f * 0.11);
    tongues.forEach((t, i) => { const h = FH * t.hk * fl * (1 + 0.1 * wob(fa, t.ph)), w = t.wk * (0.25 + 0.75 * Math.sqrt(fl)) * (1 + 0.1 * wob(fa, t.ph + 1)); t.m.scale.set(w * (S.thin ? 0.8 : 1), h, w); t.m.rotation.z = 0.07 * wob(fa, t.ph + 2); t.m.rotation.x = 0.05 * wob(fa, t.ph + 3); t.m.position.x = t.ox + 0.3 * wob(fa, t.ph + 4); });
    glow.visible = fl > 0.01; glow.scale.setScalar(0.6 + 0.4 * fl);
    // bulldozer
    bull.position.x = S.bx ?? -50; bull.position.y = 0.04 * Math.sin(f * 1.9); drumG.visible = true; drum.visible = S.drum !== false; hang.visible = drum.visible;
    drumG.rotation.z = 0.012 * Math.sin(f * 0.21); drum.rotation.z = 0.04 * Math.sin(f * 0.33);
    const hot = cl(S.hot ?? 0); hotG.material.opacity = hot * 0.85; shieldMat.color.set('#8a8f9c').lerp(new THREE.Color('#e0502a'), hot * 0.65);
    // jets d'eau
    const j = cl(S.jets ?? 0), bx = S.bx ?? -50;
    jets.forEach(({ m, c, k }) => { m.visible = j > 0.02; if (!m.visible) return; const u = (f * 0.05 + k / JN + c * 0.5) % 1, sz = c ? -3.2 : 3.2, tz = c ? -0.9 : 0.9, sx = bx + ARM - 2.9, tx = bx + ARM + 2.0;
      m.position.set(sx + (tx - sx) * u, 2.7 + (3.3 - 2.7) * u + 3.4 * u * (1 - u), sz + (tz - sz) * u); m.scale.setScalar((0.55 + 0.8 * u) * j); });
    // flèches d'air
    const air = cl(S.air ?? 0), dir = S.airDir ?? 1;
    ARR.forEach((g, k) => { g.visible = air > 0.02; if (!g.visible) return; const a = (k / ARR.length) * 6.283 + 0.4, ph = (f * 0.035 + k * 0.37) % 1, rr = dir > 0 ? 12 - 7 * ph : 5 + 7 * ph;
      g.position.set(Math.cos(a) * rr, 3 + (k % 3) * 2.2, Math.sin(a) * rr * 0.7); g.rotation.y = -a + (dir > 0 ? Math.PI : 0); g.scale.setScalar(air * 1.5 * (0.85 + 0.15 * Math.sin(f * 0.3 + k))); });
    airLabel.visible = air > 0.02; airLabel.position.set(dir > 0 ? -4.5 : -5.5, 9.5, 7); airLabel.scale.setScalar(air);
    const rg = cl(S.ring ?? 0); ring.visible = rg > 0.01 && rg < 0.999; ring.scale.setScalar(1 + rg * 11); ring.position.set(bx + ARM + 0.5, 3.4, 1.2); ring.material.opacity = 0.9 * (1 - rg);
    const bm = cl(S.boom ?? 0); boomM.visible = bm > 0.001 && bm < 0.99; boomM.scale.setScalar(1 + bm * 18); boomM.material.opacity = 0.9 * Math.pow(1 - bm, 2); boomM.position.set(bx + ARM + 0.5, 4, 0);
    boomM2.visible = boomM.visible; boomM2.scale.setScalar(1 + bm * 11); boomM2.material.opacity = 0.7 * Math.pow(1 - bm, 2); boomM2.position.set(bx + ARM + 0.5, 4, 0);
    // bulle bougie
    ground.visible = !S.bub; bub.visible = !!S.bub;
    const cd = cl(S.candle ?? 1); candleFl.visible = cd > 0.02; candleFl.scale.set(cd, cd * (1 + 0.1 * Math.sin(f * 0.6)), cd); candleFl.rotation.z = -S.blow * 0.5 * (cd > 0.02 ? 1 : 0) * (0.6 + 0.4 * Math.sin(f * 0.8)) || 0;
    const wp = cl(S.smokeOut ?? 0); wisp.forEach((m, k) => { m.visible = wp > 0.02 && wp < 1; if (!m.visible) return; const t = cl(wp * 1.4 - k * 0.12); m.position.set(0.15 * Math.sin(k + f * 0.2) + t * 0.2, 2.65 + t * 1.8, 0); m.scale.setScalar(0.6 + t * 1.6); m.material.opacity = 0.55 * (1 - t); });
    const bl = cl(S.blow ?? 0); swoosh.forEach((g, k) => { g.visible = bl > 0.02; if (!g.visible) return; const ph = (f * 0.07 + k / 3) % 1; g.position.set(-1.4 + ph * 2.0, 2.0 + k * 0.25 + 0.5 * ph, 0.2); g.scale.setScalar(bl * (1.1 - 0.4 * ph)); g.rotation.z = 0.12 + 0.05 * k; });
  };
  return { DECK: 0, clouds: [], state, onLight: () => {} };
}
