// Monde de « Le saut à l'envers » : trois stades (lycée, université, finale) + un plateau bleu pour l'explication.
// Chaque stade : barre le long de z en x = 0 (montants z = ±2,4), tapis de mousse bleu (x 0,5..4,5), piste terre cuite, tribunes derrière (z < -10).
// Origines : lycée (0), université (+120), finale (-120), plateau d'explication (+240).
// Animé par S : barA / barC (hauteur de barre), barW (vibration), matA (0..1 : tapis), score (0|1), paper {id, pos, yaw, roll, s}, dg {mode, u, glow, show}, limbo.
import { loadModels } from '../models.js';
import { propKit } from '../library/props.js';
export const DECK = 0;
export const OX = { A: 0, B: 120, C: -120, D: 240 };
export const BAR0 = 2.6;
export async function buildWorld(ctx) {
  const { THREE, P, world, add, box, toon } = ctx;
  const NC = { cast: false };
  const MK = await loadModels(ctx);
  const K = propKit(ctx, { seed: 1968 });
  const r = P.rng(1968);
  const M = (c, o = {}) => toon({ color: c, ...o });
  const BAS = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const grp = (x, y, z, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const cyl = (rt, rb, h, mat, x, y, z, parent, seg = 12, o = {}) => add(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z, parent, o);
  const FONT = '900 SZpx Montserrat, "DejaVu Sans", sans-serif';
  const pick = (a) => a[Math.floor(r() * a.length)];
  const SKIN = ['#f0c8a0', '#e0b088', '#a8714a', '#7a4a2e', '#f4d4b0'];
  const sign = (g, w, h, bg, fg, lines, x, y, z, yaw = 0) => {
    const t = cv(512, Math.round(512 * h / w), (c, cw, ch) => { c.fillStyle = bg; c.fillRect(0, 0, cw, ch); c.strokeStyle = fg; c.lineWidth = 10; c.strokeRect(8, 8, cw - 16, ch - 16); c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle';
      lines.forEach(([s, sz, yy]) => { c.font = FONT.replace('SZ', sz); c.fillText(s, cw / 2, yy * ch); }); });
    const m = add(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: P.tex(t), fog: false }), x, y, z, g, NC); m.rotation.y = yaw; return m;
  };

  // ============ un stade ============
  const flags = [];
  const arena = (ox, o) => {
    const g = grp(ox, 0, 0), out = { g };
    // sol : terre battue claire, piste terre cuite, lignes blanches
    add(box(110, 0.3, 90), M(o.ground), 0, -0.15, -10, g, NC);
    add(box(80, 0.03, 3.6), M(o.track), 0, 0.02, -7.6, g, NC);
    for (const zz of [-8.9, -7.6, -6.3]) add(box(80, 0.035, 0.07), M('#ffffff'), 0, 0.04, zz, g, NC);
    add(box(80, 0.04, 0.5), M('#ffffff'), 0, 0.03, -5.7, g, NC);
    // couloir d'élan : bande + arc de cercle (traits blancs)
    add(box(14, 0.025, 2.6), M(o.track), -7.0, 0.025, 0, g, NC);
    for (let i = 0; i < 16; i++) { const t = i / 15, x = -9 + t * 6.4, z = 4.4 * (1 - t) * (1 - t); add(box(0.5, 0.03, 0.14), M('#ffffff'), x, 0.04, z, g, NC); }
    // tapis de mousse : gros bloc bleu, dessus clair, coutures, liseré jaune
    const mat = grp(2.5, 0, 0, g); out.mat = mat;
    add(box(4.1, 0.9, 4.7), M(o.mat), 0, 0.45, 0, mat);
    add(box(3.8, 0.04, 4.4), M(o.matTop), 0, 0.92, 0, mat, NC);
    add(box(4.2, 0.16, 4.8), M('#f2c230'), 0, 0.08, 0, mat, NC);
    for (const dz of [-1.5, -0.5, 0.5, 1.5]) add(box(3.8, 0.02, 0.07), M('#1d4f9a'), 0, 0.955, dz, mat, NC);
    for (const dx of [-1.3, 0, 1.3]) add(box(0.07, 0.02, 4.4), M('#1d4f9a'), dx, 0.955, 0, mat, NC);
    // montants + barre
    for (const z of [-2.4, 2.4]) { add(box(0.14, 3.7, 0.14), M('#f4f4f4'), 0, 1.85, z, g); add(box(0.5, 0.2, 0.5), M('#e8362a'), 0, 0.1, z, g, NC); add(box(0.3, 0.1, 0.1), M('#e8362a'), 0, 0.0, z, g, NC);
      for (let k = 0; k < 6; k++) add(box(0.12, 0.05, 0.16), M('#2a2630'), 0, 1.0 + k * 0.5, z, g, NC); }
    const bar = grp(0, BAR0, 0, g); out.bar = bar;
    for (let i = 0; i < 6; i++) cyl(0.05, 0.05, 0.8, M(i % 2 ? '#e8362a' : '#ffffff'), 0, 0, -2.0 + i * 0.8, bar, 8, NC).rotation.x = Math.PI / 2;
    // tribunes : 5 gradins, spectateurs, panneaux
    const rows = o.rows ?? 5;
    for (let i = 0; i < rows; i++) {
      add(box(o.w, 0.9 * (i + 1), 1.4), M(i % 2 ? o.stand : o.stand2), 0, 0.45 * (i + 1), -12 - i * 1.4, g, NC);
      const n = Math.round(o.w / 1.5); const dens = o.dens;
      for (let j = 0; j < n; j++) { if (r() > dens) continue; const x = -o.w / 2 + 0.8 + j * 1.5 + (r() - 0.5) * 0.4, y = 0.9 * (i + 1), c = pick(o.cols);
        add(box(0.55, 0.65, 0.4), M(c), x, y + 0.33, -12 - i * 1.4, g, NC); add(new THREE.SphereGeometry(0.23, 7, 6), M(pick(SKIN)), x, y + 0.9, -12 - i * 1.4, g, NC); }
    }
    add(box(o.w, 6.4, 0.5), M(o.back), 0, 3.2, -12 - rows * 1.4 - 0.4, g, NC);
    add(box(o.w + 0.6, 0.3, rows * 1.4 + 1.6), M(o.roof), 0, 6.7, -12 - rows * 0.7 - 0.2, g, NC);
    // panneaux devant les tribunes
    o.boards.forEach(([t, bg, fg], i) => sign(g, 3.4, 0.95, bg, fg, [[t, 112, 0.52]], -o.w / 2 + 2.6 + i * 4.2, 0.62, -10.6, 0));
    // drapeaux sur mâts
    (o.flagCols || []).forEach((c, i) => { const x = -o.w / 2 + 1.5 + i * (o.w - 3) / Math.max(1, o.flagCols.length - 1), z = -9.4;
      cyl(0.05, 0.05, 6.2, M('#e8e8e8'), x, 3.1, z, g, 6, NC); const fl = grp(x, 5.5, z, g); const fm = add(box(1.7, 1.0, 0.04), M(c), 0.9, 0, 0, fl, NC); if (i % 3 === 1) add(box(1.7, 0.33, 0.05), M('#ffffff'), 0.9, 0, 0, fl, NC); flags.push(fl); });
    // projecteurs
    if (o.lights) for (const x of [-o.w / 2 + 2, o.w / 2 - 2, 0]) { cyl(0.12, 0.2, 11, M('#4a4a58'), x, 5.5, -9.2, g, 8, NC); add(box(2.6, 1.2, 0.3), M('#4a4a58'), x, 11.2, -9.2, g, NC); add(box(2.3, 0.9, 0.05), BAS('#fff6c8'), x, 11.2, -9.05, g, NC); }
    // équipement : banc, sacs, cônes, bidon d'eau
    K.bench(-6.5, 5.2, 0.2, { color: o.bench }).position.x += ox; K.bench(8.0, 5.0, -0.2, { color: o.bench }).position.x += ox;
    for (const [x, z, c] of [[-7.2, 6.2, '#e8362a'], [-6.0, 6.4, '#2f7ae0'], [7.4, 6.0, '#f2c230']]) { const s = K.sack(x, z, { color: c }); s.position.x += ox; s.scale.setScalar(1.4); }
    for (const [x, z] of [[-3.4, 3.2], [-4.4, -2.6], [6.4, -3.6], [6.8, 3.4]]) cyl(0.0, 0.22, 0.5, M('#ff8a30'), ox + x, 0.25, z, world, 8, NC);
    const barl = K.barrel(ox - 8.4, 3.4, { s: 0.9 }); barl.position.x = ox - 8.4;
    for (const [x, z] of [[-10, 8]]) { const c = K.crate(ox + x, z, { s: 0.8 }); }
    return out;
  };

  const A = arena(OX.A, { ground: '#e6c48c', track: '#d2693f', mat: '#2f7ae0', matTop: '#4f9af0', stand: '#b07a48', stand2: '#c8905a', back: '#8a5a38', roof: '#d8321f', w: 40, rows: 4, dens: 0.55,
    cols: ['#e8483a', '#f2c230', '#2f9ae0', '#f07ab0', '#ffffff', '#ff8a30', '#8a4ab8'], boards: [['LYCÉE', '#2f7ae0', '#ffffff'], ['SAUT', '#f2c230', '#2a2630'], ['EN HAUTEUR', '#e8483a', '#ffffff'], ['LYCÉE', '#2f7ae0', '#ffffff']],
    flagCols: ['#e8483a', '#2f7ae0', '#f2c230', '#e8483a', '#2f7ae0'], bench: '#2f7ae0', lights: false });
  const B = arena(OX.B, { ground: '#ecd2a0', track: '#c8452c', mat: '#1d6fd0', matTop: '#4a9aea', stand: '#3a6ab0', stand2: '#f4f4f4', back: '#2a4a8a', roof: '#fff4e0', w: 52, rows: 5, dens: 0.8,
    cols: ['#ffffff', '#2f7ae0', '#f2c230', '#e8483a', '#f4a0c0'], boards: [['CAMPUS', '#fff4e0', '#2a4a8a'], ['ATHLÉTISME', '#2a4a8a', '#fff4e0'], ['CAMPUS', '#fff4e0', '#2a4a8a'], ['ATHLÉTISME', '#2a4a8a', '#fff4e0']],
    flagCols: ['#2a4a8a', '#fff4e0', '#2a4a8a', '#fff4e0', '#2a4a8a', '#fff4e0'], bench: '#f2c230', lights: true });
  const C = arena(OX.C, { ground: '#e0b878', track: '#e0502a', mat: '#e8483a', matTop: '#ff7a5a', stand: '#f2c230', stand2: '#e8483a', back: '#2f7ae0', roof: '#ffffff', w: 58, rows: 5, dens: 0.95,
    cols: ['#e8483a', '#f2c230', '#2f9ae0', '#f07ab0', '#ffffff', '#ff8a30', '#8a4ab8', '#2fb0a8'], boards: [['MÉXICO', '#e8483a', '#fff4e0'], ['ÉTAPE FINALE', '#2f7ae0', '#fff4e0'], ['MÉXICO', '#f2c230', '#2a2630'], ['SAUT EN HAUTEUR', '#2fb0a8', '#fff4e0']],
    flagCols: ['#e8483a', '#f2c230', '#2f7ae0', '#ffffff', '#2fb0a8', '#ff8a30', '#8a4ab8', '#e8483a', '#f2c230'], bench: '#e8483a', lights: true });
  // tableau de score du stade final (tribune du fond)
  const scoreT = (txt) => cv(512, 220, (c, w, h) => { c.fillStyle = '#16203a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#ffd23f'; c.lineWidth = 12; c.strokeRect(10, 10, w - 20, h - 20); c.fillStyle = '#ffd23f'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = FONT.replace('SZ', txt.length > 4 ? 110 : 150); c.fillText(txt, w / 2, h / 2 + 6); });
  const scoreM = add(new THREE.PlaneGeometry(6.6, 2.84), new THREE.MeshBasicMaterial({ map: P.tex(scoreT('2,16')), fog: false }), OX.C + 0, 8.8, -9.6 - 1.4 * 0, world, NC);
  const scoreOld = P.tex(scoreT('2,16')), scoreNew = P.tex(scoreT('2,24'));
  scoreM.position.set(OX.C + 0, 9.2, -10.2); scoreM.position.z = -10.6;
  // décor végétal du lycée : quelques arbres d'automne derrière les tribunes + haies en touches
  for (const [x, z] of [[-14, -22], [4, -23], [18, -22]]) MK.put('campagne/rock_single_B', OX.A + x, 0, z, { s: 2.2 });
  // seconde fosse (sciure) au lycée : on y saute « face au sol »
  const P2 = grp(OX.A, 0, 11);
  add(box(5, 0.5, 5.2), M('#f0d890'), 3.0, 0.25, 0, P2); add(box(5.2, 0.12, 5.4), M('#a8743c'), 3.0, 0.06, 0, P2, NC);
  for (const z of [-2.4, 2.4]) add(box(0.12, 3.0, 0.12), M('#f4f4f4'), 0, 1.5, z, P2, NC);
  for (let i = 0; i < 6; i++) cyl(0.045, 0.045, 0.8, M(i % 2 ? '#2a2630' : '#ffffff'), 0, 1.9, -2.0 + i * 0.8, P2, 8, NC).rotation.x = Math.PI / 2;
  for (let i = 0; i < 12; i++) add(new THREE.SphereGeometry(0.2, 5, 4), M('#e6c070'), 1.2 + r() * 3.6, 0.55 + r() * 0.04, -2 + r() * 4, P2, NC);

  // ============ plateau d'explication (bleu) ============
  const D = grp(OX.D, 0, 0);
  add(box(40, 0.3, 30), M('#3a6ad0'), 0, -0.15, -4, D, NC);
  const backT = cv(256, 512, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1d3a8a'); gr.addColorStop(1, '#5a8aea'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(255,255,255,0.18)'; c.lineWidth = 3; for (let i = 0; i <= 8; i++) { c.beginPath(); c.moveTo(i * 32, 0); c.lineTo(i * 32, h); c.stroke(); } for (let i = 0; i <= 16; i++) { c.beginPath(); c.moveTo(0, i * 32); c.lineTo(w, i * 32); c.stroke(); } });
  add(new THREE.PlaneGeometry(26, 11), new THREE.MeshBasicMaterial({ map: P.tex(backT), fog: false }), 0, 5.2, -4.4, D, NC);
  add(box(24, 0.05, 0.12), M('#ffffff'), 0, 0.04, -0.6, D, NC);
  // barre vue de côté : un rond rouge/blanc, un montant derrière, tapis en coupe
  const dBar = add(new THREE.CylinderGeometry(0.1, 0.1, 0.5, 14), M('#ffffff'), 0, 2.6, 0, D, NC); dBar.rotation.x = Math.PI / 2;
  add(box(0.14, 3.7, 0.14), M('#f4f4f4'), 0, 1.85, -0.5, D, NC);
  add(box(4.0, 0.9, 1.4), M('#2f7ae0'), 2.7, 0.45, -0.3, D, NC); add(box(4.1, 0.14, 1.5), M('#f2c230'), 2.7, 0.07, -0.3, D, NC);
  const tube = (pts, rad, col) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0))), 24, rad, 8, false), M(col));
  const mkBody = (curve, cgY) => { const gg = grp(0, 0, 0, D); gg.visible = false;
    const t = tube(curve, 0.11, '#e0302a'); gg.add(t);
    const [hx, hy] = curve[curve.length - 1]; const [fx, fy] = curve[0];
    add(new THREE.SphereGeometry(0.25, 12, 10), M('#f0c8a0'), hx + 0.12, hy + 0.05, 0.05, gg, NC); add(new THREE.SphereGeometry(0.2, 8, 6), M('#5a3a22'), hx + 0.06, hy + 0.18, 0.0, gg, NC);
    add(box(0.34, 0.14, 0.2), M('#2a2630'), fx - 0.12, fy, 0, gg, NC);
    const cg = add(new THREE.SphereGeometry(0.17, 12, 10), BAS('#ff2a2a'), 0, cgY, 0.12, gg, NC);
    const halo = add(new THREE.SphereGeometry(0.3, 12, 10), BAS('#ffc0c0', { transparent: true, opacity: 0.45 }), 0, cgY, 0.1, gg, NC);
    return { g: gg, cg, halo }; };
  const ARC = []; for (let i = 0; i <= 8; i++) { const x = -1.5 + i * 0.375; ARC.push([x, -0.7 * (x / 1.5) * (x / 1.5)]); }
  const FLAT = []; for (let i = 0; i <= 4; i++) FLAT.push([-1.5 + i * 0.75, 0]);
  const arc = mkBody(ARC, -0.48), flat = mkBody(FLAT, 0.0);
  const glow = add(new THREE.SphereGeometry(0.32, 14, 10), BAS('#ffe84a', { transparent: true, opacity: 0.75 }), 0, 0, 0.2, D, NC); glow.visible = false;
  const gap = cyl(0.025, 0.025, 1, BAS('#ffe84a'), 0, 0, 0.1, D, 6, NC); gap.visible = false;
  // le fil du limbo
  const lim = grp(0, 0, 0, D); lim.visible = false;
  for (const x of [-2.9, 2.9]) { cyl(0.07, 0.09, 1.9, M('#f4f4f4'), x, 0.95, 0, lim, 8, NC); add(new THREE.SphereGeometry(0.14, 8, 6), M('#e8362a'), x, 1.95, 0, lim, NC); }
  const thread = cyl(0.03, 0.03, 5.8, M('#ffd23f'), 0, 1.75, 0, lim, 6, NC); thread.rotation.z = Math.PI / 2;

  // ============ journaux ============
  const paperTex = (id) => cv(640, 860, (c, w, h) => {
    c.fillStyle = '#f4ead0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#2a2630'; c.lineWidth = 8; c.strokeRect(14, 14, w - 28, h - 28);
    c.fillStyle = '#2a2630'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = FONT.replace('SZ', 62); c.fillText('LA GAZETTE', w / 2, 80); c.fillRect(40, 130, w - 80, 6);
    const lines = id === 1 ? ['LE SAUTEUR', 'LE PLUS', 'PARESSEUX', 'DU MONDE'] : ['UN POISSON', 'DANS UNE', 'BARQUE'];
    c.font = FONT.replace('SZ', 84); lines.forEach((s, i) => c.fillText(s, w / 2, 215 + i * 92));
    const y0 = id === 1 ? 600 : 560; c.fillStyle = '#9fd8ff'; c.fillRect(60, y0, w - 120, 210); c.strokeRect(60, y0, w - 120, 210);
    if (id === 1) { c.fillStyle = '#2f7ae0'; c.fillRect(150, y0 + 130, 340, 70); c.fillStyle = '#e0302a'; c.save(); c.translate(320, y0 + 100); c.rotate(-0.12); c.fillRect(-110, -26, 220, 52); c.restore(); c.fillStyle = '#f0c8a0'; c.beginPath(); c.arc(450, y0 + 82, 30, 0, 7); c.fill(); c.fillStyle = '#2a2630'; c.fillRect(250, y0 + 20, 140, 8); }
    else { c.fillStyle = '#8a5a38'; c.beginPath(); c.moveTo(130, y0 + 120); c.lineTo(510, y0 + 120); c.lineTo(450, y0 + 190); c.lineTo(190, y0 + 190); c.fill(); c.fillStyle = '#ff8a30'; c.beginPath(); c.ellipse(320, y0 + 90, 70, 30, -0.3, 0, 7); c.fill(); c.beginPath(); c.moveTo(385, y0 + 70); c.lineTo(440, y0 + 40); c.lineTo(430, y0 + 110); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(280, y0 + 80, 10, 0, 7); c.fill(); c.fillStyle = '#2a2630'; c.beginPath(); c.arc(282, y0 + 80, 4, 0, 7); c.fill(); }
  });
  const papers = [1, 2].map((id) => { const g = grp(0, -50, 0); add(new THREE.PlaneGeometry(1.5, 2.0), new THREE.MeshBasicMaterial({ map: P.tex(paperTex(id)), fog: false, side: THREE.DoubleSide }), 0, 0, 0, g, NC); add(box(1.62, 2.12, 0.02), M('#2a2630'), 0, 0, -0.02, g, NC); g.visible = false; return g; });

  // ============ état ============
  const state = (S = {}, f = 0) => {
    A.bar.position.y = S.barA ?? BAR0; C.bar.position.y = (S.barC ?? BAR0 + 0.4) + (S.barW ?? 0); B.bar.position.y = BAR0 + 0.2;
    A.bar.position.y += S.barWA ?? 0;
    const m = S.matA ?? 1; A.mat.scale.set(1 + (1 - m) * 0.3, Math.max(0.001, m), 1 + (1 - m) * 0.3); A.mat.visible = m > 0.01;
    flags.forEach((fl, i) => { fl.rotation.y = Math.sin(f * 0.12 + i * 1.7) * 0.28; fl.rotation.z = Math.sin(f * 0.09 + i) * 0.04; });
    scoreM.material.map = S.score ? scoreNew : scoreOld;
    // journaux
    papers.forEach((g, i) => { const p = S.paper && S.paper.id === i + 1 ? S.paper : null; g.visible = !!p; if (p) { g.position.set(...p.pos); g.rotation.set(0, p.yaw, p.roll || 0); g.scale.setScalar(p.s ?? 1); } });
    // diagramme
    const dg = S.dg; arc.g.visible = flat.g.visible = glow.visible = gap.visible = false; lim.visible = !!S.limbo;
    if (dg) {
      const body = dg.mode === 'arc' ? arc : flat, gx = (dg.u - 0.5) * 8, gy = (dg.mode === 'arc' ? 2.6 + 0.2 : 2.6 + 0.5) - 0.085 * gx * gx;
      body.g.visible = dg.show !== false; body.g.position.set(gx, gy, 0); body.g.scale.setScalar(dg.pop ?? 1);
      body.cg.visible = body.halo.visible = (dg.cg ?? 1) > 0; body.halo.scale.setScalar(1 + 0.25 * Math.sin(f * 0.5));
      if (dg.glow) { const loc = dg.mode === 'arc' ? [[1.5, -0.7], [0, 0], [-1.5, -0.7]][dg.glow - 1] : [[1.5, 0], [0, 0], [-1.5, 0]][dg.glow - 1]; glow.visible = true; glow.position.set(gx + loc[0], gy + loc[1], 0.2); glow.scale.setScalar(1 + 0.2 * Math.sin(f * 0.6)); }
      if (dg.gap && dg.mode === 'arc') { const cy = gy - 0.48, by = 2.6 + 0.09, hh = Math.max(0.05, by - cy); gap.visible = true; gap.scale.set(1, hh, 1); gap.position.set(gx + 0.4, cy + hh / 2, 0.15); }
    }
  };
  return { DECK: 0, clouds: [], state, onLight: () => {} };
}
