// Monde de « Elle laisse couler le robinet toute la nuit » (Vie quotidienne, chalet de montagne en hiver).
// Cuisine de chalet (buildInterieur 'cuisine', bois chaud) + deux éviers côte à côte sur un long plan de travail :
//   Clara (x = PC, placard turquoise, robinet qui coule, placard qu'elle ouvre) et Gaspard (x = PG, placard moutarde toujours fermé, seau + « Facture », glaçon, tuyau qui éclate).
// État (S) : strm (filet de Clara), dC / dG (portes), th (thermomètre), bk (seau), fact, cr (croissant), ch (fauteuil), ice (glace de Gaspard),
//   heat (flèches de chaleur dans le placard de Clara), burst (jet du tuyau éclaté), pud (flaque), ket (bouilloire), wind (neige / vent), frost (givre vitre), bub (bulle de pensée).
import { loadModels } from '../models.js';
import { buildInterieur } from '../library/interieur.js';
const hash = (i, k = 0) => { const z = Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453; return z - Math.floor(z); };
export const PC = -2.0, PG = 2.0, ZC = -2.0, FRONT = ZC + 0.4, CTOP = 0.93, ZK = -1.1, TH = 0.0, BX = 400;
export const SPOUT = 1.2;   // hauteur du bec

export async function buildWorld(ctx) {
  const { THREE, P, world, add, box, toon } = ctx;
  const MK = await loadModels(ctx), NC = { cast: false };
  const M = (c, o = {}) => toon({ color: c, ...o }), BAS = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, fog: false, ...o });
  const grp = (x, y, z, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const cyl = (rt, rb, h, mat, x, y, z, parent, seg = 14) => add(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z, parent, NC);
  const sph = (r, mat, x, y, z, parent) => add(new THREE.SphereGeometry(r, 12, 8), mat, x, y, z, parent, NC);
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const A = buildInterieur(ctx, MK, { style: 'cuisine', at: [0, 0, 0], w: 12, d: 9, seed: 3012, sol: 'planches', solCol: ['#c08a52', '#9a6a3e'], dehors: 'nuit', murs: { haut: '#ecdcb8', bas: '#4a7f8c', liseré: '#c4452f' } });
  const STEEL = M('#b4c0cc'), STEEL2 = M('#8e98a4'), COP = M('#c9753a'), WOOD = M('#a8743c'), DARK = M('#3a2a2a');
  const CAB_C = '#2fb0a6', CAB_G = '#e3a92c';

  // ---------- fenêtre de chalet : nuit, pins sous la neige, flocons, givre ----------
  const wz = -4.5 + 0.16;
  const winT = cv(256, 220, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#16205a'); gr.addColorStop(1, '#4d63b0'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.fillStyle = '#fff6d8'; c.beginPath(); c.arc(200, 40, 16, 0, 7); c.fill();
    c.fillStyle = '#e9f0ff'; c.beginPath(); c.moveTo(0, h); c.lineTo(0, 150); c.quadraticCurveTo(80, 120, 150, 150); c.quadraticCurveTo(210, 130, w, 150); c.lineTo(w, h); c.fill();
    for (const [px, py, s] of [[40, 150, 1], [95, 140, 1.3], [170, 142, 1.1], [225, 150, 0.9]]) { c.fillStyle = '#1d4a40'; for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(px, py - 50 * s + k * 16 * s); c.lineTo(px - (18 + k * 6) * s, py - 22 * s + k * 16 * s); c.lineTo(px + (18 + k * 6) * s, py - 22 * s + k * 16 * s); c.fill(); } c.fillStyle = '#f4f8ff'; for (let k = 0; k < 4; k++) c.fillRect(px - (10 + k * 4) * s, py - 36 * s + k * 16 * s, (20 + k * 8) * s, 3); }
    c.fillStyle = '#ffd86a'; c.fillRect(120, 168, 12, 10);   // une lueur de chalet au loin
  });
  const winMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(winT), fog: false });
  add(new THREE.PlaneGeometry(1.5, 1.2), winMat, -0.65, 2.15, wz, world, NC);
  const frostT = cv(256, 220, (c, w, h) => { const g1 = c.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, 170); g1.addColorStop(0, 'rgba(235,245,255,0)'); g1.addColorStop(1, 'rgba(235,245,255,0.95)'); c.fillStyle = g1; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 2; for (let i = 0; i < 26; i++) { const a = hash(i) * 6.28, x0 = w / 2 + Math.cos(a) * 170, y0 = h / 2 + Math.sin(a) * 140; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 - Math.cos(a) * (30 + 40 * hash(i, 2)), y0 - Math.sin(a) * (30 + 40 * hash(i, 2))); c.stroke(); } });
  const frost = add(new THREE.PlaneGeometry(1.5, 1.2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(frostT), transparent: true, opacity: 0, fog: false, depthWrite: false }), -0.65, 2.15, wz + 0.01, world, NC);
  const flakes = Array.from({ length: 22 }, (_, i) => sph(0.016, BAS('#ffffff'), 0, 0, wz + 0.03, world));

  // ---------- long plan de travail de chalet ----------
  const cab = (cx, w, col, hollow) => {
    cyl(0, 0, 0, STEEL, 0, -9, 0, world);
    add(box(w, 0.06, 0.7), M('#5a3a24'), cx, 0.03, ZC, world, NC);   // plinthe
    add(box(0.04, CTOP - 0.1, 0.7), M(col), cx - w / 2 + 0.02, (CTOP - 0.04) / 2, ZC, world, NC);
    add(box(0.04, CTOP - 0.1, 0.7), M(col), cx + w / 2 - 0.02, (CTOP - 0.04) / 2, ZC, world, NC);
    add(box(w, CTOP - 0.1, 0.04), M('#e6d6b4'), cx, (CTOP - 0.04) / 2, ZC - 0.33, world, NC);   // fond (clair : on voit les tuyaux)
    if (hollow) { add(box(w - 0.1, 0.03, 0.66), M('#e6d6b4'), cx, 0.09, ZC, world, NC); add(box(w - 0.08, 0.1, 0.04), M(col), cx, CTOP - 0.1, FRONT - 0.03, world, NC); }
    else add(box(w - 0.08, CTOP - 0.1, 0.04), M(col), cx, (CTOP - 0.04) / 2, FRONT - 0.02, world, NC);
  };
  cab(0, 2.7, '#8a5a34', false); cab(-2.95 + 0.2, 0.5, '#8a5a34', false); cab(2.95 - 0.2, 0.5, '#8a5a34', false);
  cab(PC, 1.3, CAB_C, true); cab(PG, 1.3, CAB_G, true);
  add(box(6.2, 0.07, 0.86), M('#d9c29a'), 0, CTOP + 0.005, ZC + 0.03, world, NC);   // plan de travail bois clair
  add(box(6.2, 0.2, 0.05), M('#6a4a2e'), 0, CTOP + 0.15, ZC - 0.42, world, NC);      // dosseret
  for (const x of [-2.7, 2.7]) { cyl(0.1, 0.09, 0.26, M('#c8432f'), x, CTOP + 0.16, ZC - 0.2, world, 12); cyl(0.09, 0.09, 0.2, M('#f0e6c8'), x + 0.35 * Math.sign(-x) * 0.0, CTOP + 0.14, ZC + 0.18, world, 12); }
  MK.put('cuisine/pot_B', 0.0 - 1.0, CTOP + 0.035, ZC - 0.15, { s: 0.45 }); MK.put('cuisine/bowl_small', 1.0, CTOP + 0.035, ZC - 0.15, { s: 0.5 });

  // ---------- un évier + robinet + placard ----------
  const mkUnit = (cx, col, isC) => {
    const R = {};
    // cuve (acier) : rebord + fond sombre
    add(box(0.74, 0.012, 0.5), STEEL2, cx, CTOP + 0.045, ZC + 0.06, world, NC);
    for (const [dx, dz, w, d] of [[0, -0.25, 0.78, 0.05], [0, 0.25, 0.78, 0.05], [-0.38, 0, 0.05, 0.55], [0.38, 0, 0.05, 0.55]]) add(box(w, 0.035, d), STEEL, cx + dx, CTOP + 0.06, ZC + 0.06 + dz, world, NC);
    add(box(0.6, 0.008, 0.4), M('#5f6b78'), cx, CTOP + 0.052, ZC + 0.06, world, NC);
    cyl(0.03, 0.03, 0.012, DARK, cx, CTOP + 0.06, ZC + 0.06, world, 10);
    // robinet : base, col, bec, manette
    cyl(0.05, 0.06, 0.05, STEEL, cx, CTOP + 0.085, ZC - 0.2, world, 12);
    cyl(0.026, 0.03, 0.27, STEEL, cx, CTOP + 0.22, ZC - 0.2, world, 12);
    const bec = add(box(0.05, 0.05, 0.3), STEEL, cx, SPOUT - 0.005, ZC - 0.07, world, NC); bec.position.y = SPOUT - 0.005;
    sph(0.035, STEEL, cx, SPOUT - 0.005, ZC - 0.2, world);
    add(box(0.16, 0.03, 0.03), STEEL, cx, SPOUT - 0.1, ZC - 0.2, world, NC); sph(0.03, M(isC ? '#e84a3a' : '#3a6ad0'), cx + 0.1, SPOUT - 0.1, ZC - 0.2, world);
    R.nozzleZ = ZC + 0.06; R.tipY = SPOUT - 0.03;
    // tuyaux sous l'évier (visibles quand la porte est ouverte)
    cyl(0.035, 0.035, CTOP - 0.25, COP, cx + 0.12, (CTOP - 0.04 + 0.2) / 2, ZC - 0.12, world, 10);
    cyl(0.03, 0.03, 0.3, COP, cx + 0.12, 0.38, ZC - 0.24, world, 10).rotation.x = Math.PI / 2;
    cyl(0.04, 0.04, 0.4, M('#c9ccd4'), cx - 0.15, 0.55, ZC - 0.12, world, 10);   // siphon
    add(new THREE.TorusGeometry(0.1, 0.03, 8, 14, Math.PI), M('#c9ccd4'), cx - 0.05, 0.36, ZC - 0.12, world, NC).rotation.z = Math.PI;
    sph(0.04, M('#3a6ad0'), cx + 0.12, 0.62, ZC - 0.05, world);   // robinet d'arrêt
    // produits d'entretien dans le placard
    for (const [dx, dz, c2, h] of [[-0.45, 0.1, '#e84a3a', 0.26], [-0.36, 0.2, '#f0c030', 0.22], [0.42, 0.12, '#3a8ad0', 0.3], [0.5, 0.0, '#58b05a', 0.2]]) cyl(0.05, 0.05, h, M(c2), cx + dx, 0.1 + h / 2, ZC + dz - 0.1, world, 10);
    // portes (charnières aux bords extérieurs)
    R.dL = grp(cx - 0.65, CTOP / 2 - 0.09, FRONT - 0.01); R.dR = grp(cx + 0.65, CTOP / 2 - 0.09, FRONT - 0.01);
    for (const [g, sx] of [[R.dL, 1], [R.dR, -1]]) { add(box(0.63, CTOP - 0.18, 0.04), M(col), sx * 0.325, 0, 0, g, NC); add(box(0.5, CTOP - 0.32, 0.01), M(isC ? '#25948b' : '#c48f1a'), sx * 0.325, 0, 0.026, g, NC); sph(0.03, M('#f4e6c0'), sx * 0.58, 0.05, 0.05, g); }
    return R;
  };
  const uC = mkUnit(PC, CAB_C, true), uG = mkUnit(PG, CAB_G, false);

  // filet d'eau de Clara : colonne + éclaboussure + gouttes ; filet de Gaspard : gouttes du seau
  const waterMat = BAS('#8fd4ff');
  const stream = cyl(0.014, 0.011, 1, waterMat, PC, 1, uC.nozzleZ, world, 8);
  const splash = cyl(0.07, 0.05, 0.014, BAS('#d8f0ff'), PC, CTOP + 0.062, uC.nozzleZ, world, 12);
  const dropsC = Array.from({ length: 5 }, () => sph(0.016, waterMat, PC, 0, uC.nozzleZ, world));
  // glaçon sur le bec de Gaspard + givre sur le robinet
  const icicle = add(new THREE.ConeGeometry(0.03, 1, 8), BAS('#e8f6ff'), PG, SPOUT - 0.04, uG.nozzleZ, world, NC); icicle.rotation.x = Math.PI;
  const iceCol = cyl(0.045, 0.045, 0.3, BAS('#e8f6ff', { transparent: true, opacity: 0.85 }), PG, CTOP + 0.22, ZC - 0.2, world, 10);
  const iceBec = add(box(0.075, 0.075, 0.32), BAS('#e8f6ff', { transparent: true, opacity: 0.8 }), PG, SPOUT - 0.005, ZC - 0.07, world, NC);
  const iceBowl = add(box(0.58, 0.02, 0.4), BAS('#cfeaff', { transparent: true, opacity: 0.8 }), PG, CTOP + 0.058, ZC + 0.06, world, NC);

  // seau + papier « Facture » dans la cuve de Gaspard
  const bucket = MK.put('campagne/bucket_empty', PG, CTOP + 0.06, ZC + 0.06, { s: 0.42 });
  const facT = cv(160, 110, (c, w, h) => { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#271925'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6); c.fillStyle = '#c8302a'; c.font = 'bold 30px Montserrat, Arial Black, sans-serif'; c.textAlign = 'center'; c.fillText('FACTURE', w / 2, 52); c.fillStyle = '#271925'; for (let i = 0; i < 3; i++) c.fillRect(20, 68 + i * 14, w - 40 - i * 20, 5); c.fillStyle = '#c8302a'; c.font = 'bold 20px Arial'; c.fillText('€€€', w / 2, 100); });
  const fact = add(new THREE.PlaneGeometry(0.24, 0.165), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(facT), fog: false, side: THREE.DoubleSide }), PG, CTOP + 0.2, ZC + 0.06 + 0.15, world, NC);
  const tape = add(box(0.07, 0.025, 0.004), BAS('#e8d070'), PG, CTOP + 0.28, ZC + 0.06 + 0.155, world, NC);

  // croissant (le pari) sur une assiette, entre les deux éviers
  const cro = grp(0.05, CTOP + 0.04, ZC + 0.2); cyl(0.14, 0.12, 0.02, M('#f4f0e6'), 0, 0, 0, cro, 16);
  for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.42; const s_ = sph(0.05 - Math.abs(i - 2) * 0.008, M('#e0a040'), Math.sin(a) * 0.12, 0.05, 0.03 - Math.cos(a) * 0.03, cro); s_.scale.set(1.3, 0.9, 1); }
  cro.visible = false;

  // thermomètre mural posé sur le plan de travail
  const thG = grp(TH, CTOP + 0.04, ZC - 0.1);
  add(box(0.24, 0.92, 0.04), M('#f2e6c8'), 0, 0.46, 0, thG, NC);
  add(box(0.28, 0.06, 0.07), M('#8a4e2a'), 0, 0.03, 0, thG, NC);
  const thT = cv(96, 360, (c, w, h) => { c.fillStyle = '#f2e6c8'; c.fillRect(0, 0, w, h); c.fillStyle = '#271925'; c.font = 'bold 30px Arial'; c.textAlign = 'left';
    for (const [t, y] of [[0, 0.78], [-10, 0.57], [-20, 0.36]]) { c.fillRect(34, y * h, 34, 4); c.fillText(String(t), 2, y * h + 10); c.font = 'bold 14px Arial'; } });
  add(new THREE.PlaneGeometry(0.22, 0.82), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(thT), fog: false }), 0, 0.5, 0.025, thG, NC);
  add(box(0.05, 0.7, 0.012), BAS('#ffffff'), 0.05, 0.5, 0.03, thG, NC);
  const merc = add(box(0.03, 1, 0.014), BAS('#e8302a'), 0.05, 0.3, 0.04, thG, NC);
  sph(0.045, BAS('#e8302a'), 0.05, 0.12, 0.04, thG);

  // fauteuil + plaid
  const chair = MK.put('meubles/armchair_pillows', 3.4, 0, -0.5, { s: 0.6, yaw: 180, tint: '#8fa8d8' });

  // bouilloire (fin) sous le robinet de Clara
  const ket = grp(PC, CTOP + 0.06, uC.nozzleZ); { cyl(0.11, 0.13, 0.2, M('#d8433a'), 0, 0.1, 0, ket, 14); cyl(0.09, 0.11, 0.05, M('#d8433a'), 0, 0.22, 0, ket, 14); add(new THREE.TorusGeometry(0.1, 0.014, 6, 12, Math.PI), M('#271925'), 0, 0.24, 0, ket, NC); add(box(0.15, 0.04, 0.04), M('#d8433a'), 0.16, 0.14, 0, ket, NC); sph(0.03, M('#271925'), 0, 0.27, 0, ket); }
  ket.visible = false;

  // flèches de chaleur (jaunes) qui entrent dans le placard de Clara
  const heatM = BAS('#ffd23a');
  const heat = Array.from({ length: 6 }, (_, i) => { const g = grp(PC, 0.5, FRONT + 0.05, world); cyl(0.014, 0.014, 0.2, heatM, 0.0, 0, 0, g, 6).rotation.z = Math.PI / 2; add(new THREE.ConeGeometry(0.045, 0.1, 8), heatM, -0.14, 0, 0, g, NC).rotation.z = Math.PI / 2; return g; });
  // gouttes d'eau dans le tuyau de Clara (points bleus qui descendent)
  const pdots = Array.from({ length: 7 }, () => sph(0.02, BAS('#8fd4ff'), 0, 0, 0, world));

  // jet du tuyau éclaté de Gaspard : particules + flaque
  const jet = Array.from({ length: 16 }, () => sph(0.03, BAS('#9ad8ff'), PG, 0.3, FRONT, world));
  const pud = cyl(1, 1, 0.012, BAS('#8fd0f0', { transparent: true, opacity: 0.85 }), PG, 0.012, FRONT + 0.2, world, 24);
  const pudC = cyl(1, 1, 0.012, BAS('#8fd0f0', { transparent: true, opacity: 0.7 }), PC, 0.012, FRONT + 0.3, world, 24);

  // ---------- bulle de pensée : rivière libre / étang gelé ----------
  const bub = grp(BX, 3.0, 0); bub.visible = false;
  add(new THREE.CircleGeometry(1.7, 40), new THREE.MeshBasicMaterial({ color: '#fff8ec', transparent: true, opacity: 0.98, depthWrite: false }), 0, 0, -0.02, bub, NC);
  add(new THREE.RingGeometry(1.65, 1.78, 48), BAS('#271925'), 0, 0, -0.01, bub, NC);
  for (const [x, y, s] of [[-1.45, -1.85, 0.24], [-1.1, -2.25, 0.13]]) { add(new THREE.CircleGeometry(s, 16), BAS('#fff8ec'), x, y, 0, bub, NC); add(new THREE.RingGeometry(s * 0.9, s * 1.12, 16), BAS('#271925'), x, y, 0.001, bub, NC); }
  add(box(1.3, 1.5, 0.02), BAS('#3b9ae0'), -0.72, 0, 0, bub, NC);   // rivière
  add(box(1.3, 1.5, 0.02), BAS('#dff1ff'), 0.72, 0, 0, bub, NC);    // étang gelé
  add(box(0.04, 1.6, 0.03), BAS('#271925'), 0, 0, 0.01, bub, NC);
  const rv = Array.from({ length: 8 }, (_, i) => add(box(0.34, 0.05, 0.02), BAS('#d8f0ff'), 0, 0, 0.02, bub, NC));
  for (const [x0, y0, x1, y1] of [[0.3, 0.5, 0.9, 0.1], [0.9, 0.1, 1.2, -0.3], [0.9, 0.1, 0.7, 0.6], [0.5, -0.4, 1.0, -0.6]]) { const l = add(box(Math.hypot(x1 - x0, y1 - y0), 0.03, 0.02), BAS('#7fa8c8'), (x0 + x1) / 2, (y0 + y1) / 2, 0.02, bub, NC); l.rotation.z = Math.atan2(y1 - y0, x1 - x0); }
  const flesh = add(box(0.7, 0.07, 0.02), BAS('#2a6ab0'), 0, 0, 0.03, bub, NC);
  add(box(16, 16, 0.1), BAS('#c8d8ea'), BX, 3, -0.45, world, NC);

  return {
    DECK: 0, clouds: [], lights: A.lights,
    state(S, f) {
      A.state(S, f);
      // portes
      const dc = S.dC ?? 0, dg = S.dG ?? 0;
      uC.dL.rotation.y = -dc * 1.75; uC.dR.rotation.y = dc * 1.75;
      const rat = S.rat ?? 0; uG.dL.rotation.y = -dg * 1.75 - rat * 0.025 * Math.sin(f * 2.1); uG.dR.rotation.y = dg * 1.75 + rat * 0.025 * Math.sin(f * 2.7);
      // filet de Clara
      const kon = (S.ket ?? 0) > 0.02 && (S.ketUp ?? 0) < 0.02, st = S.strm ?? 1, ty = uC.tipY, by = CTOP + 0.075;
      stream.visible = st > 0.02; const thick = 0.35 + 0.65 * st; const top = ty, bot = kon ? CTOP + 0.28 : by;
      stream.scale.set(thick * (1 + 0.1 * Math.sin(f * 1.3)), top - bot, thick); stream.position.set(PC, (top + bot) / 2, uC.nozzleZ);
      splash.visible = st > 0.02; splash.scale.set((0.8 + 0.25 * Math.sin(f * 1.7)) * (0.5 + 0.5 * st), 1, (0.7 + 0.2 * Math.cos(f * 1.9)) * (0.5 + 0.5 * st)); splash.position.y = kon ? CTOP + 0.28 : CTOP + 0.062; splash.position.z = uC.nozzleZ;
      dropsC.forEach((d, i) => { const t = (f * 0.09 + i * 0.2) % 1; d.visible = st > 0.02 && st < 0.6 ? true : (st >= 0.6 && t < 0.0); d.position.set(PC + (hash(i, 1) - 0.5) * 0.02, ty - 0.02 - t * (ty - by), uC.nozzleZ); d.scale.setScalar(0.9 + 0.5 * t); });
      // gouttes d'eau dans le tuyau (explication)
      const fl = S.flow ?? 0; pdots.forEach((p, i) => { p.visible = fl > 0.02; const t = (f * 0.03 + i / pdots.length) % 1; p.position.set(PC + 0.12, 0.85 - t * 0.55, ZC - 0.12 + 0.036); p.scale.setScalar(0.6 + 0.8 * fl); });
      // seau, papier
      const bk = S.bk ?? 0; bucket.visible = bk > 0.001; { const e = Math.min(1, bk); const drop = e < 1 ? (1 - e) * (1 - e) * 1.0 : 0; bucket.position.set(PG, CTOP + 0.06 + drop + (e < 1 ? 0 : 0), ZC + 0.06); bucket.rotation.y = e < 1 ? e * 1.2 : 0; }
      const fc = S.fact ?? 0; fact.visible = fc > 0.01; tape.visible = fc > 0.01; fact.scale.setScalar(fc > 0 ? Math.min(1.15, 0.2 + 1.0 * fc) : 0.01); fact.position.y = CTOP + 0.2 + (1 - Math.min(1, fc)) * 0.2;
      // glace sur le robinet de Gaspard
      const ic = S.ice ?? 0; icicle.visible = ic > 0.05; icicle.scale.set(0.8 + 1.4 * ic, Math.max(0.01, 0.5 * ic), 0.8 + 1.4 * ic); icicle.position.y = SPOUT - 0.04 - 0.25 * ic;
      iceCol.visible = iceBec.visible = ic > 0.15; iceCol.scale.setScalar(0.6 + 0.8 * ic); iceBec.scale.setScalar(0.7 + 0.7 * ic); iceBowl.visible = ic > 0.4; iceBowl.material.opacity = 0.8 * Math.min(1, (ic - 0.4) * 2);
      // thermomètre
      const th = S.th ?? 0.375, h = 0.7 * th; merc.scale.set(1, Math.max(0.01, h), 1); merc.position.y = 0.15 + h / 2;
      // croissant
      const cr = S.cr ?? 0; cro.visible = cr > 0.01; cro.scale.setScalar(Math.min(1, cr * 1.2)); cro.position.y = CTOP + 0.04 + (cr < 1 ? 0.2 * (1 - cr) : 0);
      // fauteuil
      const ch = S.ch ?? 0, e = ch * ch * (3 - 2 * ch); chair.position.set(3.4 + (0.62 - 3.4) * e, 0, -0.5 + (-0.55 + 0.5) * e + (ch > 0 && ch < 1 ? 0.12 * Math.sin(ch * 30) : 0)); chair.rotation.y = (180 - 204 * e) * Math.PI / 180 + (ch > 0 && ch < 1 ? 0.04 * Math.sin(ch * 40) : 0);
      // bouilloire
      const kt = S.ket ?? 0; ket.visible = kt > 0.01; ket.position.set(PC, CTOP + 0.06 + 0.0 + (kt < 1 ? (1 - kt) * 0.5 : 0), uC.nozzleZ); ket.position.y = CTOP + 0.06 + (kt < 1 ? (1 - kt) * 0.4 : 0) + (S.ketUp ?? 0) * 1.6;
      // chaleur dans le placard de Clara
      const ht = S.heat ?? 0; heat.forEach((g, i) => { g.visible = ht > 0.02; const t = (f * 0.016 + i / heat.length) % 1; g.position.set(PC + 1.3 - t * 1.25 + (i % 2) * 0.1, 0.4 + 0.17 * (i % 3) + 0.03 * Math.sin(f * 0.2 + i), FRONT + 0.08 + 0.05 * (i % 2)); g.scale.setScalar(1.6 * ht); });
      // jet et flaque (tuyau éclaté)
      const bu = S.burst ?? 0; jet.forEach((p, i) => { const t = ((f * 0.08 + i * 0.37) % 1); p.visible = bu > 0.05; const sp = 0.7 + 0.8 * hash(i, 4), a = (hash(i, 5) - 0.5) * 1.4; p.position.set(PG + Math.sin(a) * sp * t * 1.1 + (hash(i, 6) - 0.5) * 0.5, 0.12 + (0.55 + 0.6 * hash(i, 7)) * Math.sin(Math.PI * Math.min(1, t * 1.1)) * bu + (t > 0.9 ? 0 : 0), FRONT + 0.15 + t * (0.35 + 0.8 * sp) * bu); p.scale.setScalar((0.6 + 1.0 * hash(i, 8)) * bu); });
      const pu = S.pud ?? 0; pud.visible = pu > 0.01; pud.scale.set(0.1 + 1.25 * pu, 1, 0.1 + 0.9 * pu); const pc2 = S.pudC ?? 0; pudC.visible = pc2 > 0.01; pudC.scale.set(0.05 + 0.25 * pc2, 1, 0.05 + 0.15 * pc2);
      // fenêtre : flocons (plus rapides avec le vent), givre
      const wd = S.wind ?? 0.2; flakes.forEach((p, i) => { const t = ((f * (0.006 + 0.012 * wd) + hash(i, 1)) % 1); p.position.set(-0.65 - 0.7 + ((hash(i, 2) * 1.4 + t * wd * 1.0) % 1.4), 2.7 - t * 1.1, wz + 0.03); p.scale.setScalar(0.8 + hash(i, 3)); });
      frost.material.opacity = S.frost ?? 0;
      // bulle de pensée
      const B = S.bub; bub.visible = !!B;
      if (B) { bub.scale.setScalar(B.s * (B.pop ?? 1)); rv.forEach((r_, i) => { const t = ((f * 0.025 + i * 0.37) % 1); r_.position.set(-1.3 + 1.2 * ((t * 1.0 + i * 0.13) % 1), -0.6 + (i % 4) * 0.4 + 0.06 * Math.sin(f * 0.2 + i), 0.02); r_.scale.set(1, 1, 1); });
        flesh.position.set(-0.72 + 0.3 * Math.sin(f * 0.05), -0.7, 0.03); }
    },
    onLight() {},
  };
}
