// Library set: la fausse façade du 145 rue La Fayette (Paris 10e), puits d'aération du RER B.
// DECK = 0. Les caméras regardent depuis +z vers -z. Rue le long de x : façade en z = 0 (x -7..7), trottoir z 0..4.5, chaussée z 4.5..16.
//  - La fausse façade (haussmannienne, 4 étages, fenêtres = vrais trous) cache un puits de 17 m (x ±6.9, z -12..-0.6) qui descend au tunnel du RER B.
//    Quand S.fac = 0 la façade est couchée sur la rue et le puits montre sa paroi de béton nue (« cheminée »).
//  - Vue en coupe (coupe.js) loin à x = 5000 : rue, couches du sol, tunnel avec un train (S.ctrain), puits peint sur la face, façade miniature.
//  - Ciel de Paris vu d'en haut en x = 3000 : toits, tour Eiffel, 10 épingles dorées (S.pins 0..10 : les fausses façades).
//  - Rue Quincampoix en x = 4000 : cheminée de briques, échafaudage en z = +1.2 (planche y = 6.2), fausses fenêtres peintes (S.paint 0..1).
// state(S, f) : S.fac 0..1 (façade qui se rabat, > 1 = petit rebond), S.scratch 0..1 (peinture grattée sur la porte), S.train (x du train au fond du puits),
//   S.ctrain (x du train dans la coupe), S.pins 0..10, S.paint 0..1, S.breath 0..1 (la façade « respire »), S.glow 0..1 (lueur au fond).
import { propKit } from './props.js';
import { buildCoupe } from './coupe.js';
export const DECK = 0, CX = 5000, SKX = 3000, QX = 4000;
export const SPOTS = { rue: [0, 0, 3], porte: [0, 0, 1.6], coupe: [CX, 0, 7], ciel: [SKX, 0, 0], quincampoix: [QX, 0, 3] };
const FL = [{ y0: 0, y1: 4.4, wy0: 0.9, wy1: 3.3 }, { y0: 4.4, y1: 8.6, wy0: 5.3, wy1: 8.0 }, { y0: 8.6, y1: 12.8, wy0: 9.5, wy1: 12.2 }, { y0: 12.8, y1: 15.6, wy0: 13.5, wy1: 15.1 }];
const COLS = [-5.6, -2.8, 0, 2.8, 5.6], WW = 1.3, SHAFT = { x: 6.9, z0: -12, bottom: -17, top: 16.2 };

export function buildFacade(ctx, { seed = 145 } = {}) {
  const { THREE, P, scene, world, add, box, tbox, toon, M: MT } = ctx;
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const r = P.rng(seed), M = (c) => toon({ color: c }), K = propKit(ctx, { seed });
  const stoneM = toon({ map: P.tex(P.stone(31, 40, 24, 80, 128, 64), 1, 1) }), stoneD = toon({ map: P.tex(P.stone(32, 38, 18, 68, 128, 64), 1, 1) });
  const white = M('#f6f1e4'), iron = M('#2b2f3a'), slate = M('#5d6676'), glassM = M('#27324d'), zinc = M('#8d95a3');
  const grp = (x, y, z, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const plane = (x, z, w, d, m, y = 0.01) => { const p = add(new THREE.PlaneGeometry(w, d), m, x, y, z, world, { cast: false }); p.rotation.x = -Math.PI / 2; return p; };
  // ---------- textures ----------
  const ironC = cv(256, 64, (g, w, h) => { g.strokeStyle = '#1d2029'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 5); g.lineTo(w, 5); g.moveTo(0, h - 4); g.lineTo(w, h - 4); g.stroke();
    g.lineWidth = 4; for (let x = 8; x < w; x += 16) { g.beginPath(); g.moveTo(x, 5); g.lineTo(x, h - 4); g.stroke(); g.fillStyle = '#1d2029'; g.beginPath(); g.arc(x, 18, 4, 0, 7); g.fill(); } });
  const ironM = toon({ map: P.tex(ironC, 1, 1), transparent: true, alphaTest: 0.4, side: THREE.DoubleSide });
  const railing = (parent, x, y, z, w, h = 0.95) => { const t = P.tex(ironC, Math.max(1, Math.round(w / 1.6)), 1), m = toon({ map: t, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide }); return add(new THREE.PlaneGeometry(w, h), m, x, y, z, parent, { cast: false }); };
  const woodC = cv(256, 512, (g, w, h) => { g.fillStyle = '#7a4a2a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { g.strokeStyle = `rgba(${60 + r() * 40 | 0},${30 + r() * 20 | 0},15,0.35)`; g.lineWidth = 1 + r() * 2; g.beginPath(); const x = r() * w; g.moveTo(x, 0); g.bezierCurveTo(x + 8, h * 0.3, x - 8, h * 0.6, x + 3, h); g.stroke(); }
    g.strokeStyle = '#3f2314'; g.lineWidth = 8; for (const [x, y, ww, hh] of [[26, 24, 90, 190], [140, 24, 90, 190], [26, 236, 90, 250], [140, 236, 90, 250]]) { g.strokeRect(x, y, ww, hh); g.fillStyle = 'rgba(255,220,170,0.13)'; g.fillRect(x + 4, y + 4, ww - 8, 16); }
    g.fillStyle = '#c9a15a'; for (const [x, y] of [[20, 20], [236, 20], [20, 490], [236, 490], [128, 256]]) { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); } });
  const metalC = cv(256, 256, (g, w, h) => { g.fillStyle = '#8b929c'; g.beginPath(); g.moveTo(30, 40); g.bezierCurveTo(90, 0, 170, 20, 226, 34); g.bezierCurveTo(250, 100, 236, 170, 220, 230); g.bezierCurveTo(150, 250, 80, 246, 24, 222); g.bezierCurveTo(8, 150, 14, 90, 30, 40); g.fill();
    g.strokeStyle = '#4a4f5a'; g.lineWidth = 6; g.stroke(); g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 3; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(40 + i * 18, 50); g.lineTo(30 + i * 18, 210); g.stroke(); } g.fillStyle = '#5a606a'; for (const [x, y] of [[50, 60], [200, 60], [50, 200], [200, 200]]) { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); } });
  const plateC = cv(256, 128, (g, w, h) => { g.fillStyle = '#d33a2c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 8; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 46px Montserrat, Arial, sans-serif'; g.fillText('ACCÈS', w / 2, 44); g.fillText('POMPIERS', w / 2, 90); });
  const streetC = cv(512, 128, (g, w, h) => { g.fillStyle = '#1b4f9c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 8; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 52px Montserrat, Arial, sans-serif'; g.fillText('RUE LA FAYETTE', w / 2, h / 2 + 4); });
  const concC = cv(256, 256, (g, w, h) => { g.fillStyle = '#a9a39d'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(40,36,44,0.55)'; g.lineWidth = 4; for (let i = 0; i <= 2; i++) { g.beginPath(); g.moveTo(0, i * 128); g.lineTo(w, i * 128); g.stroke(); } for (let i = 0; i <= 2; i++) { g.beginPath(); g.moveTo(i * 128 + (i % 2 ? 40 : 0), 0); g.lineTo(i * 128 + (i % 2 ? 40 : 0), h); g.stroke(); }
    for (let k = 0; k < 120; k++) { g.fillStyle = `rgba(${60 + r() * 50 | 0},${56 + r() * 40 | 0},${60 + r() * 40 | 0},0.18)`; g.beginPath(); g.ellipse(r() * w, r() * h, 3 + r() * 14, 2 + r() * 5, r() * 3, 0, 7); g.fill(); } });
  const concM = toon({ map: P.tex(concC, 1, 1) });
  // dark depth gradient for the shaft walls: light at the top, near black at the bottom, warm glow at the very bottom
  const shaftT = (tw, th) => { const c = cv(256, 1024, (g, w, h) => { g.drawImage(concC, 0, 0, w, h); const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(20,24,44,0)'); gr.addColorStop(0.45, 'rgba(20,24,44,0.45)'); gr.addColorStop(0.85, 'rgba(10,12,30,0.86)'); gr.addColorStop(1, 'rgba(255,170,70,0.5)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    return toon({ map: P.tex(c, tw, 1) }); };
  const windowsC = (cols, rows, hue = '#e9dcc0') => cv(64 * cols, 96 * rows, (g, w, h) => { g.fillStyle = hue; g.fillRect(0, 0, w, h); for (let j = 0; j < rows; j++) { g.fillStyle = 'rgba(120,100,70,0.35)'; g.fillRect(0, j * 96 + 88, w, 5);
    for (let i = 0; i < cols; i++) { const x = i * 64 + 14, y = j * 96 + 18; g.fillStyle = '#2d3a58'; g.fillRect(x, y, 36, 56); g.fillStyle = '#7f9a8a'; g.fillRect(x - 8, y - 2, 8, 60); g.fillRect(x + 36, y - 2, 8, 60); g.fillStyle = '#f6f1e4'; g.fillRect(x - 3, y + 56, 42, 5); g.fillStyle = 'rgba(255,255,255,0.22)'; g.fillRect(x + 3, y + 3, 10, 50); } } });

  const winCache = {}; const winMat = (c, r_, h) => (winCache[c + '_' + r_ + h] ||= toon({ map: P.tex(windowsC(c, r_, h), 1, 1) }));
  // ---------- a block of flats (textured box) ----------
  const block = (parent, x, w, h, d, ci, o = {}) => { const cols = Math.max(2, Math.round(w / 2.8)), rows = Math.max(2, Math.round(h / 3.8)), hue = ['#e9dcc0', '#efe3cc', '#e4d2b0', '#f1e8d6'][ci % 4];
    const front = winMat(cols, rows, hue), side = M(hue), g = grp(x, 0, o.z ?? 0, parent);
    add(box(w, h, d), [side, side, M('#8d95a3'), side, front, side], 0, h / 2, -d / 2, g);
    add(box(w + 0.4, 0.3, 0.6), white, 0, h + 0.1, 0.1, g, { cast: false }); add(box(w, 0.25, 0.5), white, 0, 4.4, 0.18, g, { cast: false });
    const roof = add(box(w + 0.3, 0.3, 3.4), slate, 0, h + 1.35, -1.45, g); roof.rotation.x = 0.5;
    for (let i = 0; i < Math.max(1, Math.round(w / 6)); i++) add(box(0.7, 1.8, 0.7), M('#b5654b'), -w / 2 + 1.6 + i * 5.2, h + 2.4, -4, g, { cast: false });
    if (o.balcony !== false) { add(box(w + 0.2, 0.15, 0.9), white, 0, 4.5, 0.45, g, { cast: false }); railing(g, 0, 5.0, 0.88, w); }
    return g; };

  // ---------- the façade (holes = windows open onto the shaft) ----------
  const mkFacade = (parent, { holes = true } = {}) => { const g = grp(0, 0, 0, parent), D = 0.6; const parts = { door: null, scratch: null };
    const slab = (x0, x1, y0, y1, m = stoneM) => { if (x1 - x0 < 0.01 || y1 - y0 < 0.01) return; add(tbox(x1 - x0, y1 - y0, D, 3), m, (x0 + x1) / 2, (y0 + y1) / 2, -D / 2, g); };
    FL.forEach((F, i) => { const op = COLS.filter((c) => !(i === 0 && c === 0));
      slab(-7, 7, F.y0, F.wy0); slab(-7, 7, F.wy1, F.y1);
      const edges = [-7, ...op.flatMap((c) => [c - WW / 2, c + WW / 2]), 7]; for (let k = 0; k < edges.length; k += 2) slab(edges[k], edges[k + 1], F.wy0, F.wy1, stoneM);
      for (const c of op) { const h = F.wy1 - F.wy0, t = 0.12; if (!holes) add(box(WW, h, 0.1), glassM, c, (F.wy0 + F.wy1) / 2, -0.3, g, { cast: false });
        for (const [bw, bh, bx, by] of [[WW + 0.3, t, c, F.wy1 + t / 2], [WW + 0.4, t * 1.3, c, F.wy0 - t / 2], [t, h, c - WW / 2 - t / 2 + 0.02, (F.wy0 + F.wy1) / 2], [t, h, c + WW / 2 + t / 2 - 0.02, (F.wy0 + F.wy1) / 2]]) add(box(bw, bh, 0.22), white, bx, by, 0.02, g, { cast: false });
        if (i === 0) railing(g, c, (F.wy0 + F.wy1) / 2, 0.06, WW, F.wy1 - F.wy0);
        if (i === 2) { add(box(2.0, 0.14, 0.5), white, c, F.wy0 + 0.02, 0.25, g, { cast: false }); railing(g, c, F.wy0 + 0.5, 0.48, 2.0, 0.8); }
        if (i === 3) add(box(WW + 0.5, 0.35, 0.3), slate, c, F.wy1 + 0.35, 0.05, g, { cast: false }); } });
    for (const y of [4.4, 8.6, 12.8]) add(box(14.6, 0.26, 0.95), white, 0, y, 0.2, g, { cast: false });
    add(box(14.9, 0.5, 1.4), white, 0, 15.75, 0.35, g, { cast: false }); add(box(14.4, 0.35, 0.5), stoneD, 0, 0.18, 0.1, g, { cast: false });
    add(box(14.6, 0.14, 1.0), white, 0, 4.55, 0.5, g, { cast: false }); railing(g, 0, 5.05, 0.98, 14.6);
    const roof = add(box(15, 0.3, 3.6), slate, 0, 17.05, -1.6, g); roof.rotation.x = 0.55;
    for (const x of [-4.8, 0.2, 4.6]) add(box(0.8, 1.9, 0.8), M('#b5654b'), x, 17.9, -2.8, g, { cast: false });
    // la porte : en fer, peinte façon bois, sans poignée ni digicode
    const door = grp(0, 0, 0, g); parts.door = door;
    add(box(2.5, 3.4, 0.18), white, 0, 1.7, 0.08, door, { cast: false });
    add(new THREE.PlaneGeometry(2.1, 3.1), toon({ map: P.tex(woodC) }), 0, 1.55, 0.2, door, { cast: false });
    add(box(2.9, 0.2, 0.5), white, 0, 3.55, 0.2, door, { cast: false }); add(box(2.2, 0.16, 0.7), stoneD, 0, 0.08, 0.35, door, { cast: false });
    const sc = add(new THREE.PlaneGeometry(1.15, 1.15), toon({ map: P.tex(metalC) , transparent: true, alphaTest: 0.1 }), -0.35, 1.45, 0.215, door, { cast: false }); parts.scratch = sc;
    add(new THREE.PlaneGeometry(0.8, 0.4), toon({ map: P.tex(plateC) }), 2.0, 1.5, 0.2, g, { cast: false });
    add(box(0.88, 0.48, 0.05), M('#fff'), 2.0, 1.5, 0.17, g, { cast: false });
    return { g, ...parts }; };

  // ---------- ground ----------
  const sidewalkC = cv(256, 256, (g, w, h) => { g.fillStyle = '#c9c0b0'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(80,70,60,0.5)'; g.lineWidth = 3; for (let i = 0; i <= 2; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, h); g.moveTo(0, i * 128); g.lineTo(w, i * 128); g.stroke(); } });
  const asphaltC = cv(256, 256, (g, w, h) => { g.fillStyle = '#6a6672'; g.fillRect(0, 0, w, h); for (let k = 0; k < 500; k++) { const v = 90 + r() * 40 | 0; g.fillStyle = `rgba(${v},${v - 4},${v + 6},0.5)`; g.fillRect(r() * w, r() * h, 2, 2); } });
  const dirtM = toon({ map: P.tex(P.dirt(7), 20, 20) });
  const ground = (x0, x1, z0, z1, m) => plane((x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, m, 0);
  ground(-600, 600, 4.5, 600, toon({ map: P.tex(asphaltC, 200, 50) }));              // chaussée (+ tout le sud)
  ground(-600, 600, -0.3, 4.5, toon({ map: P.tex(sidewalkC, 150, 9) }));              // trottoir
  ground(-600, 600, -600, -12, dirtM); ground(-600, -SHAFT.x, -12, -0.3, dirtM); ground(SHAFT.x, 600, -12, -0.3, dirtM);
  for (let x = -60; x < 60; x += 6) add(box(2.4, 0.02, 0.2), M('#f4e9c8'), x, 0.03, 10.2, world, { cast: false });
  add(box(300, 0.18, 0.25), M('#9a9488'), 0, 0.09, 4.55, world, { cast: false });
  // ---------- neighbours ----------
  [[-40, 24, 15.6], [-23, 12, 16.4], [-13.5, 7, 15.2]].forEach(([x, w, h], i) => block(world, x, w, h, 12, i + 1));
  [[13.5, 7, 16], [24.5, 15, 15], [44, 24, 16.8]].forEach(([x, w, h], i) => block(world, x, w, h, 12, i + 2));
  [[-34, 30, 17.5], [-4, 34, 16.2], [30, 36, 17], [68, 36, 15.6]].forEach(([x, w, h], i) => { const b = block(world, x, w, h, 12, i, { z: 34, balcony: false }); b.rotation.y = Math.PI; b.position.x = x; });
  add(new THREE.PlaneGeometry(1.1, 0.28), toon({ map: P.tex(streetC) }), -7.6, 3.4, 0.03, world, { cast: false });
  // ---------- le puits ----------
  const SH = grp(0, 0, 0), sx = SHAFT.x, sz0 = SHAFT.z0, H = SHAFT.top - SHAFT.bottom, cy = (SHAFT.top + SHAFT.bottom) / 2;
  const shM = shaftT(1, 1);
  add(box(0.3, H, 11.4), shM, -sx - 0.15, cy, -6.3, SH, { cast: false }); add(box(0.3, H, 11.4), shM, sx + 0.15, cy, -6.3, SH, { cast: false });
  add(box(2 * sx + 0.6, H, 0.3), shM, 0, cy, sz0 - 0.15, SH, { cast: false });
  add(box(2 * sx, 0.3, 11.4), M('#2c2a36'), 0, SHAFT.bottom - 0.15, -6.3, SH, { cast: false });
  // inner face (so the side walls read as lit concrete from inside): lamps, cage ladder, grating, ducts
  const lampM = new THREE.MeshBasicMaterial({ color: '#ffe9a8', fog: false });
  for (let y = 14; y > -17; y -= 4.5) { for (const sxp of [-1, 1]) { add(new THREE.SphereGeometry(0.2, 8, 6), lampM, sxp * (sx - 0.3), y, -3.2, SH, { cast: false }); add(new THREE.SphereGeometry(0.2, 8, 6), lampM, sxp * (sx - 0.3), y, -9, SH, { cast: false }); }
    if ((y + 17) % 9 < 4.6) { add(box(2.4, 0.12, 11.2), M('#3a3f4c'), -sx + 1.2, y - 1.4, -6.3, SH, { cast: false }); add(box(2.4, 0.12, 11.2), M('#3a3f4c'), sx - 1.2, y - 1.4, -6.3, SH, { cast: false });
      railing(SH, -sx + 2.35, y - 0.9, -6.3, 11.2, 1.0).rotation.y = Math.PI / 2; railing(SH, sx - 2.35, y - 0.9, -6.3, 11.2, 1.0).rotation.y = Math.PI / 2; } }
  for (const dx of [-2.6, 2.8]) { const duct = add(new THREE.CylinderGeometry(0.55, 0.55, H, 12), M('#7b8190'), dx, cy, sz0 + 0.8, SH, { cast: false }); for (let y = -16; y < 15; y += 3) add(new THREE.CylinderGeometry(0.62, 0.62, 0.18, 12), M('#4b5160'), dx, y, sz0 + 0.8, SH, { cast: false }); }
  // concrete front wall seen when the façade is gone (la « cheminée » nue), with louvres
  const chimF = grp(0, 0, 0, SH), louver = M('#4a4650');
  add(tbox(2 * sx + 0.6, 16.2, 0.4, 3), concM, 0, 8.1, -0.5, chimF); add(tbox(2 * sx + 0.6, 1.2, 1.2, 3), concM, 0, 16.7, -0.9, chimF);
  for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { add(box(1.6, 0.9, 0.12), louver, -5.2 + i * 2.1, 3.5 + j * 3.4, -0.25, chimF, { cast: false }); for (let k = 0; k < 4; k++) add(box(1.6, 0.06, 0.16), M('#2a2830'), -5.2 + i * 2.1, 3.2 + j * 3.4 + k * 0.2, -0.2, chimF, { cast: false }); }
  // tunnel + rails + glow at the bottom
  for (const s of [-1, 1]) { add(box(40, 5.4, 0.4), M('#6f6c78'), s * (sx + 20), SHAFT.bottom + 2.7, -9.6, SH, { cast: false }); add(box(40, 5.4, 0.4), M('#6f6c78'), s * (sx + 20), SHAFT.bottom + 2.7, -2.8, SH, { cast: false }); add(box(40, 0.4, 7.2), M('#58545e'), s * (sx + 20), SHAFT.bottom + 5.6, -6.2, SH, { cast: false }); }
  for (const z of [-5.4, -7.0]) add(box(80, 0.1, 0.12), M('#c9ccd4'), 0, SHAFT.bottom + 0.2, z, SH, { cast: false });
  for (let x = -38; x < 38; x += 1.4) add(box(0.28, 0.08, 2.8), M('#4a3a30'), x, SHAFT.bottom + 0.12, -6.2, SH, { cast: false });
  const glow = new THREE.PointLight('#ffb35a', 0, 40, 1.6); glow.position.set(0, SHAFT.bottom + 3, -6); world.add(glow);
  const cap = grp(0, 0, 0, SH); add(box(2 * sx + 0.8, 0.4, 0.4), concM, 0, SHAFT.top + 0.2, sz0 - 0.1, cap, { cast: false });
  // ---------- train (white / blue, no logo) ----------
  const mkTrain = (parent, len = 16, y = 0, z = 0) => { const g = grp(0, y, z, parent); const body = M('#f1f3f7'), blue = M('#2f6fc4'), dark = M('#1f2433');
    for (const k of [0, 1]) { const x0 = (k ? 1 : -1) * (len / 4 + 0.15), L = len / 2 - 0.3;
      add(box(L, 2.5, 2.3), body, x0, 1.55, 0, g, { cast: false }); add(box(L + 0.02, 0.55, 2.34), blue, x0, 0.8, 0, g, { cast: false });
      for (let i = 0; i < 5; i++) add(box(L / 7, 0.8, 2.34), dark, x0 - L / 2 + (i + 0.8) * (L / 5.4), 1.9, 0, g, { cast: false });
      add(box(L, 0.2, 2.0), M('#8d95a3'), x0, 2.9, 0, g, { cast: false }); for (const s of [-1, 1]) add(box(1.4, 0.5, 1.9), dark, x0 + s * L * 0.32, 0.3, 0, g, { cast: false }); }
    add(box(0.25, 1.1, 1.8), dark, len / 2, 1.9, 0, g, { cast: false }); for (const zz of [-0.7, 0.7]) add(new THREE.SphereGeometry(0.2, 8, 6), new THREE.MeshBasicMaterial({ color: '#fff7c8', fog: false }), len / 2 + 0.12, 0.9, zz, g, { cast: false });
    return g; };
  const trainS = mkTrain(world, 16, SHAFT.bottom + 0.25, -6.2);
  // ---------- tree / lamps / café : habillage de la rue ----------
  for (const x of [-11, 10.6]) K.tree(x, 3.4, { s: 1.15 });
  for (const x of [-20, -9.8, 10.2, 20, 31, -32]) K.lamp(x, 4.1, { h: 3.9 });
  K.bench(-9.2, 3.2, 0); K.bench(9, 3.2, 0, { color: '#2f5a8a' }); K.cafe(-15.5, 2.8); K.cafe(-17.2, 3.4); K.cafe(16.2, 2.8, { chair: '#2f8a6a' }); K.pot(-12.6, 1.0); K.pot(12.8, 1.0); K.pot(-5.8, 1.1, { color: '#b85a3a' });
  K.scatter(['pot', 'bush', 'crate'], { x0: -45, x1: 55, z0: 0.8, z1: 1.6, n: 14, avoid: (x) => Math.abs(x) < 7.5 });
  K.sign(20, 3.8, 'MÉTRO', 0.0);
  // ---------- coupe : rue, sol, tunnel + train, puits ----------
  const C = buildCoupe(ctx, { at: [CX, 0, 0], w: 36, d: 14, top: 'cobble', seed: 8,
    layers: [{ h: 0.8, col: '#9a8f86', dots: '#6a6058' }, { h: 2.4, col: '#d8b27a', dots: '#b08850' }, { h: 3, col: '#c9a06a', dots: '#8a6a40' }, { h: 3.6, col: '#a98a6a', dots: '#6a5030' }, { h: 4, col: '#8a7a78', dots: '#5a4e4e' }, { h: 5, col: '#6f6a7a', dots: '#4a4658' }],
    rooms: [{ x0: -16, x1: 16, y0: -9.6, y1: -5.5, depth: 6, wall: '#d9d2e6', floor: '#6a6676', ceil: '#a9a3b8', light: '#ffe2b0' }] });
  const cg = grp(CX, 0, 0);
  { const f = C.front + 0.04, shaftC = cv(256, 512, (g, w, h) => { g.drawImage(concC, 0, 0, w, h); const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,0.08)'); gr.addColorStop(1, 'rgba(20,16,40,0.55)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(30,26,44,0.5)'; g.lineWidth = 3; for (let y = 40; y < h; y += 90) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } });
    add(new THREE.PlaneGeometry(7, 5.5), toon({ map: P.tex(shaftC) }), 5, -2.78, f, cg, { cast: false });
    const ink = M('#271925'); for (const [bw, bh, bx, by] of [[7.14, 0.12, 5, -0.03], [0.12, 5.6, 1.5, -2.78], [0.12, 5.6, 8.5, -2.78]]) add(box(bw, bh, 0.06), ink, bx, by, f + 0.02, cg, { cast: false });
    for (const y of [-1.2, -3.0, -4.8]) { add(new THREE.SphereGeometry(0.16, 8, 6), lampM, 1.9, y, f + 0.1, cg, { cast: false }); add(new THREE.SphereGeometry(0.16, 8, 6), lampM, 8.1, y, f + 0.1, cg, { cast: false }); }
    const fm = grp(5, 0.03, 4.8, cg); fm.scale.setScalar(0.5); mkFacade(fm, { holes: false });
    block(cg, -4.2, 8, 9, 6, 1, { z: 4.6 }).scale.setScalar(0.5); block(cg, 14.2, 8, 8.4, 6, 2, { z: 4.6 }).scale.setScalar(0.5);
    for (const x of [-14, -9, 11.5, 16]) K.lamp(CX + x, 6.2, { h: 3.4 }); K.tree(CX - 15, 5.6, { s: 0.8 }); K.tree(CX + 15.5, 5.6, { s: 0.8 }); }
  const trainC = mkTrain(cg, 16, -9.5, 3.0);
  // ---------- ciel de Paris (x = 3000) ----------
  const SK = grp(SKX, 0, 0);
  plane(SKX, 0, 1600, 1600, toon({ map: P.tex(sidewalkC, 160, 160) }), -0.02);
  const roofCols = ['#5d6676', '#6a7080', '#4f5868'], pinPos = [];
  for (let i = -6; i <= 6; i++) for (let j = -5; j <= 4; j++) { const x = i * 26 + (j % 2) * 4, z = j * 26, h = 14 + ((i * 7 + j * 13) % 5 + 5) * 1.4, w = 20, d = 20, hue = ['#e9dcc0', '#efe3cc', '#e4d2b0', '#f1e8d6'][(i + j + 20) % 4];
    if (Math.abs(i) < 1 && j >= -1 && j <= 0) continue;
    const t = winMat(6, 3, hue); const b = add(box(w, h, d), [M(hue), M(hue), M(roofCols[(i + j + 20) % 3]), M(hue), t, t], x, h / 2, z, SK); b.userData.big = h;
    const rf = add(box(w + 0.6, 1.0, d + 0.6), M(roofCols[(i + j + 21) % 3]), x, h + 0.5, z, SK, { cast: false }); rf.scale.set(1, 1, 1); }
  for (let i = 0; i < 10; i++) { const a = i * 0.63 + 0.5, rr = 30 + (i % 3) * 24 + (i % 2) * 8; pinPos.push([SKX * 0 + Math.cos(a) * rr * 1.2, 26, Math.sin(a) * rr * 0.9]); }
  const pins = pinPos.slice(0, 10).map(([x, y, z]) => { const p = grp(x, y, z, SK); p.userData.s = 1.8; add(new THREE.ConeGeometry(2.2, 7, 8), M('#ffb320'), 0, 4.3, 0, p).rotation.x = Math.PI; add(new THREE.SphereGeometry(3.3, 14, 10), M('#ffd34a'), 0, 10.4, 0, p); add(new THREE.SphereGeometry(1.2, 10, 8), M('#fff6d8'), 0, 10.8, 3.0, p, { cast: false }); p.scale.setScalar(0.001); return p; });
  { const e = grp(SKX + 10, 0, -30, SK), em = M('#6a5a4a'); [[18, 22, 20, 0], [10, 16, 22, 20], [5, 7, 42, 42], [1.6, 4, 40, 84]].forEach(([r0, r1, h, y]) => add(new THREE.CylinderGeometry(r0, r1, h, 4), em, 0, y + h / 2, 0, e)); e.scale.setScalar(1.3); e.rotation.y = 0.8; }
  // ---------- rue Quincampoix (x = 4000) ----------
  const QS = grp(QX, 0, 0), brickT = toon({ map: P.tex(P.stone(41, 12, 38, 56, 64, 32), 1, 1) });
  plane(QX, 4, 80, 40, toon({ map: P.tex(sidewalkC, 30, 14) }), 0.01);
  block(QS, -12, 18, 16, 10, 0, { z: 0 }); block(QS, 12, 18, 15.4, 10, 2, { z: 0 });
  add(tbox(6, 19, 7, 3), [brickT, brickT, M('#6a7080'), brickT, brickT, brickT], 0, 9.5, -3.5, QS); add(box(6.6, 0.5, 7.6), M('#7a7684'), 0, 19.25, -3.5, QS);
  const painted = []; { const winT = cv(256, 320, (g, w, h) => { g.fillStyle = 'rgba(0,0,0,0)'; g.fillRect(0, 0, w, h); g.fillStyle = '#efe3cc'; g.fillRect(8, 8, w - 16, h - 16); g.fillStyle = '#2d3a58'; g.fillRect(52, 50, 152, 190); g.fillStyle = '#3f8a7a'; g.fillRect(24, 44, 28, 202); g.fillRect(204, 44, 28, 202);
      g.fillStyle = '#7fa8d8'; g.fillRect(60, 58, 60, 70); g.fillStyle = '#f6f1e4'; g.fillRect(44, 246, 168, 16); g.strokeStyle = '#271925'; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16); g.strokeRect(52, 50, 152, 190); g.fillStyle = '#d8573e'; g.fillRect(70, 262, 120, 36); });
    for (let row = 0; row < 3; row++) for (const x of [-1.5, 1.5]) { const m = add(new THREE.PlaneGeometry(2.0, 2.5), toon({ map: P.tex(winT), transparent: true }), x, [9.7, 5.3, 14.1][row], 0.03, QS, { cast: false }); m.userData.row = row; m.visible = false; painted.push(m); } }
  const scaf = grp(0, 0, 0, QS), pole = M('#a8adb8');
  for (const x of [-3.4, 3.4]) for (const z of [1.6, 1.0]) add(box(0.12, 12, 0.12), pole, x, 6, z, scaf);
  for (const y of [6.1, 9.1, 12.1]) { add(box(7.4, 0.14, 1.1), M('#a8743c'), 0, y, 1.3, scaf); add(box(7.4, 0.1, 0.1), pole, 0, y + 1.0, 0.72, scaf); add(box(7.4, 0.1, 0.1), pole, 0, y + 0.5, 0.72, scaf); }
  K.lamp(QX - 5.5, 4.2, { h: 4 }); K.barrel(QX + 5.4, 3.6); K.crate(QX + 6.2, 3.4); K.bench(QX - 6.5, 6, 0); K.tree(QX - 8.6, 5.6); K.cafe(QX + 8, 5.4);
  add(new THREE.PlaneGeometry(1.1, 0.28), toon({ map: P.tex(cv(512, 128, (g, w, h) => { g.fillStyle = '#1b4f9c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 8; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 50px Montserrat, Arial, sans-serif'; g.fillText('RUE QUINCAMPOIX', w / 2, h / 2 + 4); })) }), -4.2, 3.4, 0.03, QS, { cast: false });
  // ---------- the real façade, placed last ----------
  const F = mkFacade(world, { holes: true }), pivot = F.g;
  // ---------- ciel ----------
  const clouds = [];
  { const rr = P.rng(91); for (let i = 0; i < 12; i++) { const c = cv(600, 400, () => {}); const pen = new ctx.T.Pen(c.getContext('2d')); pen.ol = 0; pen.g.translate(300, 200); pen.g.scale(1.4, 1.2); pen.g.translate(-300, -200); ctx.T.fxCloud(pen, i + 1);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: P.tex(c), transparent: true, fog: false, depthWrite: false }));
    const a = rr() * 6.283, d = 650 + rr() * 250; m.position.set(Math.cos(a) * d, 140 + rr() * 140, Math.sin(a) * d); m.scale.setScalar(170 + rr() * 140); m.userData.ndSkip = true; m.renderOrder = -1; scene.add(m); clouds.push(m); } }
  const back = (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
  function state(S) {
    const fac = S.fac ?? 1, k = Math.min(1, Math.max(0, fac)), e = fac >= 1 ? 1 : back(k);
    pivot.rotation.x = (1 - e) * (Math.PI / 2) * 0.98; pivot.visible = fac > 0.001; chimF.visible = fac < 0.4;
    pivot.scale.y = 1 + (S.breath ?? 0) * 0.008; F.scratch.visible = (S.scratch ?? 0) > 0.01; F.scratch.scale.setScalar(0.12 + 0.88 * (S.scratch ?? 0));
    trainS.position.x = S.train ?? -80; trainC.position.x = S.ctrain ?? -60;
    pins.forEach((p, i) => { const t = Math.max(0, Math.min(1, (S.pins ?? 0) - i)), s = t <= 0 ? 0.001 : back(t); p.scale.setScalar(Math.max(0.001, s) * 1.8); });
    painted.forEach((m) => { m.visible = (S.paint ?? 0) > m.userData.row / 3 + 0.02; });
    glow.intensity = 6 * (S.glow ?? 0);
  }
  return { DECK, K, C, clouds, state, onLight: () => {} };
}
