// Monde de « La fissure de l'Atlantique » (Marie Tharp) : labo de New York (bureau meublé + planche à dessin), quai d'un port,
// plateau d'explication (coupe de l'écorce qui s'écarte), four et miche de pain, fond de l'océan (copie 3D du dessin), globe.
// Origines : labo (0), plateau (+200), pain (+240), fond marin (+400), globe (+600), port (+800).
// Animé par S : sheet { mode: 'profile' | 'ocean', p, raw }, pins { n, k }, rift (0..1), magma (0..1), quakes [f0...], bread { grow, gap },
//   globe { rot, ring }, pencil { on, p }, ship (flottement), lampes.
import { loadModels } from '../models.js';
import { buildInterieur } from '../library/interieur.js';
import { buildExterieur } from '../library/exterieur.js';
export const DECK = 0;
export const OX = { lab: 0, stage: 200, bread: 240, sea: 400, globe: 600, port: 800 };
// planche à dessin (monde) : accrochée au mur du fond du labo
export const BOARD = { x: 0, y: 1.8, z: -3.8, w: 3.4, h: 2.125 };
// profil de la crête (fraction de la hauteur du dessin, 0 = haut) : montagnes + entaille en V au centre (le plant)
export const ridgeV = (u) => {
  const base = 0.5 - 0.075 * Math.sin(u * 14 + 0.6) * Math.sin(u * 5.3 + 1) - 0.05 * Math.sin(u * 31 + 2);
  const d = Math.max(0, 1 - Math.abs(u - 0.5) / 0.085);
  return base + 0.36 * d;
};
// la faille sur la carte de l'océan (u, v en fractions du dessin)
export const riftU = (t) => 0.5 + 0.075 * Math.sin(t * 5.2 + 0.4) + 0.012 * Math.sin(t * 37);
export const riftVv = (t) => 0.07 + 0.86 * t;
export const sheetXY = (u, v, dz = 0.05) => [BOARD.x + (u - 0.5) * BOARD.w, BOARD.y + (0.5 - v) * BOARD.h, BOARD.z + dz];
export const NPINS = 16;
export const pinSpec = (i) => { const t = 0.06 + 0.88 * ((i * 7 % NPINS) + 0.5) / NPINS, side = ((i * 5) % 7) / 7 - 0.5; return { t, du: side * 0.34, dv: (((i * 3) % 5) / 5 - 0.4) * 0.06 }; };
export const SEA_K = 12 / BOARD.w;   // le fond marin est le dessin agrandi 3,53 fois

export async function buildWorld(ctx) {
  const { THREE, P, world, add, box, toon } = ctx;
  const NC = { cast: false };
  const MK = await loadModels(ctx);
  const M = (c, o = {}) => toon({ color: c, ...o });
  const BAS = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
  const grp = (x, y, z, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const cyl = (rt, rb, h, mat, x, y, z, parent, seg = 12, o = {}) => add(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z, parent, o);
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };

  // ============ labo de New York ============
  const lab = buildInterieur(ctx, MK, { style: 'bureau', at: [OX.lab, 0, 0], seed: 1952,
    murs: { haut: '#d9ead6', bas: '#2a5a7a', liseré: '#fff4d8' }, sol: 'parquet', dehors: 'jour' });
  // on dégage le milieu de la pièce (bureau, chaise, objets dessus) : la planche et les personnages restent lisibles
  for (const c of [...lab.group.children]) { const p = c.position; if ((Math.abs(p.x) < 1.6 && p.z < -1.4 && p.z > -3.5) || (Math.abs(p.x) < 2.0 && p.z < -3.3 && p.y > 0.4) || (Math.abs(p.x) < 0.05 && Math.abs(p.z + 0.4) < 0.05)) c.visible = false; }
  lab.put('meubles/table_medium_long', -3.7, -2.6, { yaw: 90, s: 0.9 }); lab.put('meubles/lamp_table', -3.7, -2.9, { y: 0.78, s: 0.7 }); lab.put('meubles/chair_B', -2.7, -2.6, { yaw: 90 });
  lab.put('meubles/table_medium_long', 3.7, -2.6, { yaw: -90, s: 0.9 }); lab.put('meubles/book_set', 3.7, -2.4, { y: 0.78, s: 0.9 });
  // planche à dessin
  const bd = grp(BOARD.x, BOARD.y, BOARD.z);
  add(box(BOARD.w + 0.3, BOARD.h + 0.3, 0.08), M('#6a4428'), 0, 0, 0, bd);
  const SW = 1024, SH = 640;
  const sheetCv = document.createElement('canvas'); sheetCv.width = SW; sheetCv.height = SH;
  const sheetTex = P.tex(sheetCv);
  const paper = add(new THREE.PlaneGeometry(BOARD.w, BOARD.h), new THREE.MeshBasicMaterial({ map: sheetTex, fog: false }), 0, 0, 0.05, bd, NC);
  for (const [sx, sy] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) add(box(0.22, 0.09, 0.02), BAS('#f2e2a8'), sx * (BOARD.w / 2 - 0.06), sy * (BOARD.h / 2 - 0.04), 0.07, bd, NC);
  // table à dessin devant la planche : feuilles de sondages, règle, crayons (le bureau meublé a déjà sa table)
  lab.put('meubles/book_set', -2.6, -3.3, { y: 0.9, s: 0.8 });
  const GR = '#3a3340';
  const drawSheet = (g, mode, p, raw) => {
    g.fillStyle = '#f6ecd0'; g.fillRect(0, 0, SW, SH);
    g.strokeStyle = '#e2d3a6'; g.lineWidth = 2; for (let x = 0; x <= SW; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, SH); g.stroke(); } for (let y = 0; y <= SH; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(SW, y); g.stroke(); }
    if (mode === 'profile') {
      const N = 240, X = (i) => (i / N) * p * SW, Y = (i) => ridgeV((i / N) * p) * SH;
      // eau
      g.fillStyle = '#b5dcee'; g.beginPath(); g.moveTo(0, 0.12 * SH); g.lineTo(p * SW, 0.12 * SH); for (let i = N; i >= 0; i--) g.lineTo(X(i), Y(i)); g.closePath(); g.fill();
      g.strokeStyle = '#79b4d0'; g.lineWidth = 4; for (let k = 0; k < 3; k++) { g.beginPath(); for (let x = 0; x <= p * SW; x += 8) { const y = (0.16 + k * 0.035) * SH + Math.sin(x * 0.05 + k) * 5; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
      if (raw > 0) { g.globalAlpha = raw; g.strokeStyle = '#6a6a88'; g.lineWidth = 3; for (let k = 0; k < 5; k++) { g.beginPath(); for (let x = 0; x <= SW; x += 6) { const y = (0.22 + k * 0.05) * SH + Math.sin(x * 0.09 + k * 2) * 7 + Math.sin(x * 0.31 + k) * 4; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } g.globalAlpha = 1; }
      // terre (montagnes)
      g.fillStyle = '#c29458'; g.beginPath(); g.moveTo(0, 0.97 * SH); for (let i = 0; i <= N; i++) g.lineTo(X(i), Y(i)); g.lineTo(p * SW, 0.97 * SH); g.closePath(); g.fill();
      g.save(); g.beginPath(); g.moveTo(0, 0.97 * SH); for (let i = 0; i <= N; i++) g.lineTo(X(i), Y(i)); g.lineTo(p * SW, 0.97 * SH); g.closePath(); g.clip();
      g.strokeStyle = '#8f6a38'; g.lineWidth = 3; for (let x = -SH; x < SW; x += 18) { g.beginPath(); g.moveTo(x, SH); g.lineTo(x + SH * 0.7, 0.35 * SH); g.stroke(); } g.restore();
      g.strokeStyle = GR; g.lineWidth = 9; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i <= N; i++) i ? g.lineTo(X(i), Y(i)) : g.moveTo(X(i), Y(i)); g.stroke();
    } else {   // carte de l'océan entier : rivages, crête médiane, faille
      g.fillStyle = '#a9d6ea'; g.fillRect(0.12 * SW, 0, 0.76 * SW, SH);
      g.fillStyle = '#e0c48e'; g.beginPath(); g.moveTo(0, 0); g.lineTo(0.16 * SW, 0); for (let v = 0; v <= 1.001; v += 0.05) g.lineTo((0.15 + 0.045 * Math.sin(v * 9)) * SW, v * SH); g.lineTo(0, SH); g.fill();
      g.beginPath(); g.moveTo(SW, 0); g.lineTo(0.84 * SW, 0); for (let v = 0; v <= 1.001; v += 0.05) g.lineTo((0.85 - 0.05 * Math.sin(v * 7 + 1)) * SW, v * SH); g.lineTo(SW, SH); g.fill();
      g.strokeStyle = '#6aa6c4'; g.lineWidth = 3; for (const off of [-0.22, -0.13, 0.13, 0.22]) { g.beginPath(); for (let i = 0; i <= 60; i++) { const t = i / 60; const x = (riftU(t) + off) * SW, y = riftVv(t) * SH; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
      const trace = (lw, col, alpha) => { g.globalAlpha = alpha; g.strokeStyle = col; g.lineWidth = lw; g.lineJoin = 'round'; g.lineCap = 'round'; g.beginPath(); const n = Math.max(2, Math.round(80 * p)); for (let i = 0; i <= n; i++) { const t = (i / n) * p; const x = riftU(t) * SW, y = riftVv(t) * SH; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.globalAlpha = 1; };
      trace(44, '#c29458', 0.85); trace(10, GR, 1);
    }
    g.strokeStyle = GR; g.lineWidth = 6; g.strokeRect(10, 10, SW - 20, SH - 20);
  };
  let sheetKey = '';
  const setSheet = (sh) => { const s = sh || { mode: 'profile', p: 1, raw: 0 }; const key = s.mode + Math.round(s.p * 200) + ':' + Math.round((s.raw || 0) * 10); if (key === sheetKey) return; sheetKey = key; drawSheet(sheetCv.getContext('2d'), s.mode, s.p, s.raw || 0); sheetTex.needsUpdate = true; };
  // crayon (géant, lisible) : suit l'extrémité du trait
  const pencil = grp(0, -50, 0);
  { const body = cyl(0.045, 0.045, 0.7, M('#f2c230'), 0, 0.35, 0, pencil, 6, NC); cyl(0.0, 0.045, 0.16, M('#e8c89a'), 0, -0.08, 0, pencil, 6, NC); cyl(0.047, 0.047, 0.08, M('#d8453a'), 0, 0.74, 0, pencil, 6, NC); void body; pencil.rotation.z = -0.55; }
  // punaises
  const pinsG = grp(0, 0, 0); const pinM = []; for (let i = 0; i < NPINS; i++) { const m = add(new THREE.SphereGeometry(0.065, 10, 8), M('#e0302a'), 0, -50, 0, pinsG, NC); add(box(0.012, 0.01, 0.07), M('#d8d8d8'), 0, 0, -0.06, m, NC); pinM.push(m); }

  // ============ plateau d'explication : coupe de l'écorce (x = 200) ============
  const ST = grp(OX.stage, 0, 0);
  add(new THREE.PlaneGeometry(40, 20), new THREE.MeshBasicMaterial({ map: P.tex(cv(8, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9fe0ff'); gr.addColorStop(0.5, '#3a8ad0'); gr.addColorStop(1, '#16306a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); })), fog: false }), 0, 3, -3.5, ST, NC);
  add(box(40, 0.4, 5), M('#c8321e'), 0, -3.4, -0.8, ST, NC);
  const slabShape = (sgn) => { const s = new THREE.Shape(); const pts = [[0, -2.4], [7, -2.4], [7, 0.4], [3.6, 0.8], [1.5, 1.7], [0.45, 2.1], [0, 1.0]]; pts.forEach(([x, y], i) => i ? s.lineTo(sgn * x, y) : s.moveTo(sgn * x, y)); return s; };
  const mkSlab = (sgn, col) => { const g = new THREE.Group(); const geo = new THREE.ExtrudeGeometry(slabShape(sgn), { depth: 3.6, bevelEnabled: false }); const m = add(geo, M(col), 0, 0, -1.8, g); ST.add(g); // couche claire sur le dessus
    return g; };
  const slabL = mkSlab(-1, '#e0b070'), slabR = mkSlab(1, '#d49a5a');
  // mantelet : sous les plaques, la roche chaude
  add(box(18, 2.2, 3.6), M('#c8321e'), 0, -2.6 + 0.0, 0, ST, NC).position.y = -2.6;
  const mag = grp(0, -1.6, 0); ST.add(mag);
  const magBody = add(new THREE.CylinderGeometry(0.5, 0.9, 1, 8), M('#ff7a2a'), 0, 0.5, 0, mag, NC);
  const magTop = add(new THREE.SphereGeometry(0.5, 10, 8), BAS('#ffb050'), 0, 1.0, 0, mag, NC);
  const arrowG = (sgn) => { const a = grp(sgn * 4.2, 3.2, 0.6, ST); add(box(1.6, 0.34, 0.2), BAS('#ffffff'), 0, 0, 0, a, NC); const c = add(new THREE.ConeGeometry(0.46, 0.8, 3), BAS('#ffffff'), sgn * 1.0, 0, 0, a, NC); c.rotation.z = -sgn * Math.PI / 2; return a; };
  const arrL = arrowG(-1), arrR = arrowG(1);
  const quakeM = []; for (let i = 0; i < 6; i++) { const m = add(new THREE.SphereGeometry(0.3, 12, 8), BAS('#ff2a2a'), 0, -50, 0.9, ST, NC); const ring = add(new THREE.TorusGeometry(0.5, 0.05, 6, 20), BAS('#ffd0d0'), 0, 0, 0, m, NC); quakeM.push({ m, ring }); }
  // ============ four + miche (x = 240) ============
  const BR = grp(OX.bread, 0, 0);
  add(box(14, 7, 0.4), M('#4a3a38'), 0, 3.5, -2.4, BR); add(box(7, 3.4, 0.3), BAS('#e8601e'), 0, 2.6, -2.15, BR, NC); add(box(7.6, 3.8, 0.2), M('#2a2228'), 0, 2.6, -2.25, BR, NC);
  add(box(12, 0.5, 4), M('#6a5a58'), 0, 0.25, -0.2, BR); add(box(5.6, 0.12, 2.2), M('#3a3a44'), 0, 0.56, 0, BR, NC);
  const loaf = grp(0, 0.62, 0, BR);
  const lobe = (sgn) => { const g = grp(0, 0, 0, loaf); const m = add(new THREE.SphereGeometry(1, 20, 14), M('#e8a050'), sgn * 0.0, 0.3, 0, g); m.scale.set(1.35, 0.9, 1.0); const t = add(new THREE.SphereGeometry(1, 20, 8), M('#f4c477'), 0, 0.5, 0, g, NC); t.scale.set(1.0, 0.45, 0.72); return g; };
  const lobeL = lobe(-1), lobeR = lobe(1);
  const crumb = add(box(1, 1, 1.3), M('#f6dc9c'), 0, 0.5, 0, loaf, NC);
  // ============ fond de l'océan (x = 400) : le dessin en vrai ============
  const SE = grp(OX.sea, 0, 0);
  add(new THREE.PlaneGeometry(120, 60), new THREE.MeshBasicMaterial({ map: P.tex(cv(8, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#6cd0f0'); gr.addColorStop(0.45, '#2a8ac8'); gr.addColorStop(1, '#10285a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); })), fog: false }), 0, 4, -14, SE, NC);
  const SEA_H = BOARD.h * SEA_K;
  const ySea = (u) => (0.5 - ridgeV(u)) * SEA_H;
  { const s = new THREE.Shape(); s.moveTo(-40, -12); s.lineTo(-40, ySea(0)); for (let i = 0; i <= 120; i++) { const u = i / 120; s.lineTo((u - 0.5) * 12, ySea(u)); } s.lineTo(40, ySea(1)); s.lineTo(40, -12); s.closePath();
    add(new THREE.ExtrudeGeometry(s, { depth: 10, bevelEnabled: false }), M('#b88a50'), 0, 0, -9, SE); }
  // rochers et algues sur le fond (touches, pas de vert dominant)
  for (let i = 0; i < 14; i++) { const u = 0.04 + i * 0.07 + ((i * 7) % 3) * 0.01; if (Math.abs(u - 0.5) < 0.1) continue; const x = (u - 0.5) * 12, y = ySea(u); MK.put(i % 3 ? 'campagne/rock_single_B' : 'campagne/rock_single_D', OX.sea + x, y - 0.1, -0.2 - (i % 3) * 0.6, { s: 0.5 + (i % 4) * 0.12, tint: '#c8a070' }); }
  const surf = add(box(120, 0.2, 40), BAS('#b8f0ff', { transparent: true, opacity: 0.55 }), 0, 4.0, -4, SE, NC);
  const shipG = grp(-1.5, 4.0, 1.2, SE);
  add(box(7, 1.0, 2.3), M('#2a3a5a'), 0, 0.2, 0, shipG); add(box(7.2, 0.18, 2.5), M('#f4ecd8'), 0, 0.78, 0, shipG, NC); add(box(2.4, 1.3, 1.7), M('#f4f1e6'), -1.2, 1.5, 0, shipG); add(box(2.6, 0.2, 1.9), M('#e8483a'), -1.2, 2.2, 0, shipG, NC); cyl(0.3, 0.36, 1.1, M('#e8483a'), 0.4, 1.7, 0, shipG, 10);
  const cone = add(new THREE.ConeGeometry(1.15, 1.8, 4), M('#2a3a5a'), 4.1, 0.2, 0, shipG); cone.rotation.z = -Math.PI / 2; cone.rotation.y = Math.PI / 4;
  const cable = cyl(0.04, 0.04, 1, BAS('#2a2a2a'), 0, 0, 0, SE, 6, NC);
  const camDev = grp(0, 0, 0, SE); add(box(0.9, 0.6, 0.6), M('#f2c230'), 0, 0, 0, camDev); add(new THREE.CylinderGeometry(0.2, 0.2, 0.3, 12), BAS('#fffbe0'), 0, 0, 0.45, camDev, NC).rotation.x = Math.PI / 2; add(box(0.5, 0.12, 0.5), M('#2a2a2a'), 0, 0.36, 0, camDev, NC);
  // ============ globe (x = 600) ============
  const GL = grp(OX.globe, 2.6, 0); const globeSpin = grp(0, 0, 0, GL);
  add(new THREE.PlaneGeometry(60, 40), new THREE.MeshBasicMaterial({ map: P.tex(cv(8, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#fff0c8'); gr.addColorStop(1, '#f2a864'); g.fillStyle = gr; g.fillRect(0, 0, w, h); })), fog: false }), 0, 0, -8, GL, NC);
  add(new THREE.SphereGeometry(3, 40, 28), M('#2f86d8'), 0, 0, 0, globeSpin);
  for (const [la, lo, sx, sy] of [[0.5, 0.4, 1.4, 1.0], [-0.3, 2.4, 1.0, 1.3], [0.2, 4.1, 1.5, 0.9], [-0.9, 5.4, 0.9, 0.7], [1.0, 3.2, 0.8, 0.5]]) { const m = add(new THREE.SphereGeometry(1, 12, 8), M('#d9b070'), 3.0 * Math.cos(la) * Math.cos(lo), 3.0 * Math.sin(la), 3.0 * Math.cos(la) * Math.sin(lo), globeSpin, NC); m.scale.set(sx, sy, 0.3); m.lookAt(globeSpin.position); m.lookAt(new THREE.Vector3(0, 0, 0)); }
  const ringPts = []; for (let i = 0; i <= 300; i++) { const th = (i / 300) * Math.PI * 3, ph = 0.42 * Math.sin(th * 1.0 + 0.5); ringPts.push(new THREE.Vector3(3.08 * Math.cos(ph) * Math.cos(th), 3.08 * Math.sin(ph), 3.08 * Math.cos(ph) * Math.sin(th))); }
  const ringGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ringPts), 300, 0.07, 6, false); const ring = add(ringGeo, BAS('#ffe14a'), 0, 0, 0, globeSpin, NC); const ringIdx = ringGeo.index.count;
  // ============ port (x = 800) ============
  const PT = buildExterieur(ctx, MK, { style: 'port', at: [OX.port, 0, 0], seed: 1953, enseignes: ['LABO', 'POISSONS', 'AUBERGE'] });

  { const b = grp(OX.port - 6.5, 0, 8.6); add(box(5, 1.2, 2.2), M('#e8483a'), 0, 0.1, 0, b); add(box(5.2, 0.15, 2.4), M('#f4ecd8'), 0, 0.75, 0, b, NC); add(box(0.14, 3.6, 0.14), M('#5a3b22'), 0.4, 2.5, 0, b); add(box(1.6, 0.9, 1.4), M('#f4f1e6'), -1.4, 1.25, 0, b); }
  const state = (S = {}, f = 0) => {
    lab.state(S, f); PT.state(S, f);
    setSheet(S.sheet);
    // crayon
    const pc = S.pencil; pencil.visible = !!pc;
    if (pc) { const [x, y, z] = pc.at; pencil.position.set(x + 0.06, y - 0.02, z + 0.12); pencil.rotation.z = -0.6 + Math.sin(f * 0.9) * 0.05; }
    // punaises
    const pn = S.pins; pinM.forEach((m, i) => { const sp = pinSpec(i); let vis = !!pn && pn.n > i; if (!vis) { m.position.y = -50; return; }
      const t0 = sp.t, u0 = riftU(t0) + sp.du, v0 = riftVv(t0) + sp.dv, u1 = riftU(t0), v1 = riftVv(t0);
      const k = Math.max(0, Math.min(1, ((pn.k || 0) * 1.0 - i * 0.02 - 0) * 1)); const kk = Math.max(0, Math.min(1, ((pn.k || 0) * (1 + NPINS * 0.05) - i * 0.05) )); const e = kk * kk * (3 - 2 * kk);
      const [x, y, z] = sheetXY(u0 + (u1 - u0) * e, v0 + (v1 - v0) * e + Math.sin(kk * Math.PI) * -0.05 * 0, 0.1 + Math.sin(kk * Math.PI) * 0.25); m.position.set(x, y - (1 - Math.abs(2 * kk - 1)) * 0.0, z); m.scale.setScalar(1 + (pn.pop && pn.pop[i] != null ? 0.0 : 0)); void k; });
    // plateau
    const rift = S.rift ?? 0, mg = S.magma ?? 0, gap = 0.12 + rift * 1.7;
    slabL.position.x = -gap; slabR.position.x = gap;
    mag.scale.set(Math.max(0.2, gap * 1.9), 1, 1); mag.position.y = -1.6 + 0.0; magBody.scale.set(1, 0.4 + mg * 3.2, 1); magBody.position.y = 0.2 + mg * 1.6; magTop.position.y = 0.4 + mg * 3.3; magTop.scale.set(1 + 0.1 * Math.sin(f * 0.3), 0.6 + 0.4 * mg, 1);
    mag.visible = true; arrL.visible = arrR.visible = rift > 0.12; arrL.position.x = -4.6 - rift * 1.6; arrR.position.x = 4.6 + rift * 1.6; arrL.scale.setScalar(0.9 + 0.1 * Math.sin(f * 0.4)); arrR.scale.setScalar(0.9 + 0.1 * Math.sin(f * 0.4));
    quakeM.forEach(({ m, ring: rg }, i) => { const f0 = S.quakes?.[i], d = f0 == null ? -1 : f - f0; if (d < 0 || d > 26) { m.position.y = -50; return; } m.position.set(-2.4 + i * 0.95, 2.6 + 0.0, 0.9); m.scale.setScalar(Math.min(1, d / 5) * (1 - d / 40)); rg.scale.setScalar(1 + d * 0.12); rg.material.opacity = 1; });
    // pain
    const b = S.bread || { grow: 0, gap: 0 }; loaf.scale.setScalar(0.8 + 0.3 * b.grow); const gp = b.gap * 0.9; lobeL.position.x = -gp * 0.55 - 0.0; lobeR.position.x = gp * 0.55; crumb.scale.set(Math.max(0.01, gp * 1.1), 0.5 + b.gap * 0.1, 1); crumb.visible = b.gap > 0.02; lobeL.rotation.z = b.gap * 0.12; lobeR.rotation.z = -b.gap * 0.12;
    // fond marin
    shipG.position.y = 4.0 + Math.sin(f * 0.09) * 0.08; shipG.rotation.z = Math.sin(f * 0.07) * 0.02;
    const cd = S.camdev || { x: -3.6, y: -0.6 }; camDev.position.set(cd.x, cd.y, 1.2); camDev.rotation.y = 0.45; const top = 4.0, h = top - cd.y; cable.scale.set(1, h, 1); cable.position.set(cd.x, cd.y + h / 2, 1.2);
    // globe
    const gl = S.globe || { rot: 0, ring: 1 }; globeSpin.rotation.y = gl.rot; ringGeo.setDrawRange(0, Math.floor((ringIdx / 6 * Math.max(0.001, gl.ring))) * 6);
  };
  return { DECK: 0, clouds: PT.clouds || [], state, onLight: () => {}, SPOTS: { lab: lab.SPOTS, port: PT.SPOTS } };
}
