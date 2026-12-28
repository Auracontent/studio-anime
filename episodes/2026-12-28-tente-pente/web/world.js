// Monde de « La tente en pente » (Vie quotidienne) : une colline de camping qui descend vers +x (pente 0,3), un creux plat au pied (x > 4) avec la tente de Hugo,
// une rivière tout en bas (x > 11), trente tentes derrière, des lanternes. La tente d'Inès (x = 0) a un sillon creusé à la cuillère (S.dig 0..1).
// Quand il pleut (S.flow 0..1), des filets d'eau descendent la pente ; une fois le sillon creusé ils contournent la tente (S.dug) ; la mare (S.pond 0..1) grossit autour de Hugo.
// Pilotage par S : flow, dug (0/1), dig, flap, sign (0..1), chair [x,z] | null, pond, mat (0..1), spoon { at } | null, stage { on, tilt, soup, drip }.
import { loadModels } from '../models.js';
export const DECK = 0;
export const SLOPE = 0.3;
export const gy = (x) => -SLOPE * Math.max(-8, Math.min(4, x)) - 0.6 * Math.max(0, Math.min(1, (x - 10) / 2));
export const TENT = [0, 0], HTENT = [5.7, -0.9], POND = [6.2, 0.4], RIVER_X = 11;
export const STAGE = [200, 0, 0];
export async function buildWorld(ctx) {
  const { THREE, P, world, add, box, toon } = ctx;
  const NC = { cast: false };
  const MK = await loadModels(ctx);
  const M = (c, o = {}) => toon({ color: c, ...o }), BAS = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const grp = (x, y, z, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const cyl = (rt, rb, h, mat, x, y, z, parent, seg = 16, o = {}) => add(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z, parent, o);
  const sph = (r, mat, x, y, z, parent, o = {}) => add(new THREE.SphereGeometry(r, 14, 10), mat, x, y, z, parent, o);
  const k = (v, d = 0) => (v === undefined ? d : v);
  const smooth = (t) => t * t * (3 - 2 * t);
  const r = P.rng(2812), ANG = -Math.atan(SLOPE);

  // ---------- sol : pente d'herbe sèche, creux plat, berge ----------
  const grassT = cv(256, 256, (g, w, h) => { g.fillStyle = '#cfb468'; g.fillRect(0, 0, w, h);
    for (let n = 0; n < 900; n++) { g.fillStyle = ['rgba(150,160,70,0.35)', 'rgba(230,200,110,0.4)', 'rgba(180,130,60,0.25)', 'rgba(120,150,60,0.3)'][n % 4]; g.beginPath(); g.ellipse(r() * w, r() * h, 1.5 + r() * 5, 1 + r() * 2.5, r() * 3, 0, 7); g.fill(); } });
  const gg = new THREE.PlaneGeometry(90, 70, 180, 1); gg.rotateX(-Math.PI / 2);
  { const p = gg.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, gy(p.getX(i) + 10)); gg.computeVertexNormals(); }
  // le plan est centré en x = 10 : il couvre x de -35 à 55
  const ground = add(gg, toon({ map: P.tex(grassT, 14, 11) }), 10, 0, -10, world, NC);
  const river = add(new THREE.PlaneGeometry(40, 70), M('#4aa4cc'), RIVER_X + 20, gy(13) + 0.05 + 0.0, -10, world, NC); river.rotation.x = -Math.PI / 2;
  river.position.y = -1.55;
  for (let i = 0; i < 14; i++) { const l = add(box(1.2, 0.01, 0.06), BAS('#d8f0fa'), RIVER_X + 3 + r() * 14, -1.53, -8 + r() * 14, world, NC); l.userData.ndSkip = true; }

  // ---------- une tente ----------
  const tentAt = (x, z, o = {}) => {
    const w = o.w ?? 0.85, h = o.h ?? 1.25, len = o.len ?? 2.0, col = o.col ?? '#e8602c', yaw = o.yaw ?? 0;
    const g = grp(x, gy(x) + 0.12, z); g.rotation.y = yaw;
    const body = new THREE.Group(); g.add(body); body.scale.set(w / 0.7071, h / 0.7071, len);
    const d = add(box(1, 1, 1), M(col), 0, 0, 0, body); d.rotation.z = Math.PI / 4;
    const ridge = add(box(0.04, 0.04, 1.02), M(o.stripe ?? '#f4ecd8'), 0, 0.7071, 0, body, NC); ridge.rotation.z = 0;
    add(box(w * 1.9, 0.9, len * 0.98), M(col), 0, -0.5, 0, g, NC);                     // jupe : cache le vide sous le côté aval
    const doorM = BAS(o.glow ?? '#ffcf70');
    const sh = new THREE.Shape(); sh.moveTo(-w * 0.42, -0.1); sh.lineTo(w * 0.42, -0.1); sh.lineTo(0, h * 0.72); sh.lineTo(-w * 0.42, -0.1);
    const door = add(new THREE.ShapeGeometry(sh), doorM, 0, 0, len / 2 + 0.012, g, NC); door.userData.ndSkip = true;
    const flap = add(new THREE.ShapeGeometry(sh), M(col), 0, 0, len / 2 + 0.03, g, NC); flap.scale.set(0.35, 0.95, 1); flap.position.x = -w * 0.34;
    g.userData = { body, door };
    return g;
  };
  // trente tentes derrière (couleurs vives, pas de vert), leur porte éclairée
  const COLS = ['#e8602c', '#2fa8c8', '#e8b820', '#c83a6a', '#7a4ab8', '#f08a3a', '#3a78d8', '#d84a3a', '#f0c040', '#b84ab8'];
  let n = 0;
  for (const zr of [-4.4, -6.6, -8.8, -11.2, -13.6, -16]) for (let i = 0; i < 6 && n < 31; i++) {
    const x = -7.5 + i * 3.1 + r() * 1.6 + (zr % 2 ? 1 : 0), z = zr + r() * 0.8;
    if (Math.abs(x - TENT[0]) < 2.4 && z > -5.2) continue;
    if (x > 3.6 && x < 9) continue;
    tentAt(x, z, { col: COLS[n % COLS.length], w: 0.7 + r() * 0.25, h: 1.0 + r() * 0.35, len: 1.7 + r() * 0.6, yaw: (r() - 0.5) * 0.5, glow: ['#ffcf70', '#ffd890', '#ffbe60'][n % 3] }); n++;
  }
  // tente d'Inès (turquoise) et de Hugo (violette)
  const T1 = tentAt(TENT[0], TENT[1], { col: '#1fb6c8', stripe: '#f4ecd8', w: 0.85, h: 1.3, len: 2.1, glow: '#2a2038' });
  const T2 = tentAt(HTENT[0], HTENT[1], { col: '#8a4ac8', w: 0.9, h: 1.3, len: 2.1, glow: '#2a2038', yaw: 0.2 });
  // cordes et piquets de la tente d'Inès
  for (const sz of [-1, 1]) for (const sx of [-1, 1]) { add(box(0.025, 0.018, 0.9), M('#f4ecd8'), sx * 1.05, gy(sx * 1.05) + 0.3, sz * 1.5, world, NC).rotation.x = 0; cyl(0.025, 0.025, 0.22, M('#8a5a30'), sx * 1.3, gy(sx * 1.3) + 0.08, sz * 1.65, world, 6, NC); }

  // ---------- le sillon (plant) : une barre en amont (x = -1,1) et deux bras qui descendent (z = ±1,5) ----------
  const DUG = M('#3a2314'), RIM = M('#d8b070');
  const segs = [
    { // bras proche (z = +1,5), du haut vers le bas
      from: [-1.1, 1.5], to: [1.9, 1.5], t0: 0.0, t1: 0.4 },
    { from: [-1.1, 1.5], to: [-1.1, -1.5], t0: 0.4, t1: 0.7 },
    { from: [-1.1, -1.5], to: [1.9, -1.5], t0: 0.7, t1: 1.0 }];
  const gro = segs.map((s) => { const m = add(box(1, 0.05, 0.16), DUG, 0, 0, 0, world, NC); const m2 = add(box(1, 0.02, 0.3), RIM, 0, 0, 0, world, NC); return { s, m, m2 }; });
  const placeSeg = (gm, p) => {
    const { s, m, m2 } = gm, e = Math.max(0.001, Math.min(1, p));
    const a = s.from, b = [a[0] + (s.to[0] - a[0]) * e, a[1] + (s.to[1] - a[1]) * e], dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz), mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2;
    for (const [mm, dy] of [[m, 0.012], [m2, 0.004]]) { mm.visible = p > 0.01; mm.scale.x = len; mm.position.set(mx, gy(mx) + dy, mz); mm.rotation.set(0, 0, 0);
      if (Math.abs(dz) < 0.01) mm.rotation.z = ANG; else mm.rotation.y = Math.PI / 2; }
  };

  // ---------- filets d'eau (dashes qui descendent la pente) ----------
  const LANES = 15, PER = 9, L = 12;
  const dashes = [];
  for (let j = 0; j < LANES; j++) for (let i = 0; i < PER; i++) { const d = add(box(0.6, 0.012, 0.075), BAS('#8ad0f4'), 0, 0, 0, world, NC); d.userData.ndSkip = true; dashes.push({ d, j, i }); }
  // la mare au pied de la pente
  const pond = add(new THREE.CircleGeometry(1, 40), BAS('#4aa8d8'), POND[0], gy(POND[0]) + 0.09, POND[1], world, NC); pond.rotation.x = -Math.PI / 2; pond.userData.ndSkip = true; pond.visible = false;
  const rings = []; for (let i = 0; i < 3; i++) { const rg = add(new THREE.RingGeometry(0.9, 1, 40), BAS('#d8f0fa'), POND[0], gy(POND[0]) + 0.1, POND[1], world, NC); rg.rotation.x = -Math.PI / 2; rg.userData.ndSkip = true; rings.push(rg); }
  // matelas gonflable de Hugo
  const MAT = grp(POND[0] + 0.5, gy(POND[0]) + 0.13, POND[1] + 0.5); MAT.visible = false;
  add(box(1.5, 0.2, 0.95), M('#3a8fd8'), 0, 0.1, 0, MAT); add(box(0.2, 0.22, 0.97), M('#f4ecd8'), -0.3, 0.1, 0, MAT, NC); add(box(0.2, 0.22, 0.97), M('#f4ecd8'), 0.3, 0.1, 0, MAT, NC);
  // pancarte « PISTE DE LUGE »
  const signT = P.tex(cv(512, 192, (g, w, h) => { g.fillStyle = '#f4e4b0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#7a4a22'; g.lineWidth = 14; g.strokeRect(7, 7, w - 14, h - 14);
    g.fillStyle = '#c8321f'; g.font = '900 64px Montserrat, "DejaVu Sans", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('PISTE', w / 2, 62); g.fillStyle = '#1f6fb8'; g.fillText('DE LUGE', w / 2, 130); }), 1, 1);
  const SIGN = grp(1.9, gy(1.9), 1.8); SIGN.rotation.y = -0.2; SIGN.visible = false;
  cyl(0.03, 0.03, 0.8, M('#7a4a22'), 0, 0.4, 0, SIGN, 6); cyl(0.03, 0.03, 0.8, M('#7a4a22'), 0.85, 0.4, 0, SIGN, 6);
  const sb = add(box(0.95, 0.36, 0.04), M('#f4e4b0'), 0.42, 0.78, 0, SIGN); add(new THREE.PlaneGeometry(0.9, 0.34), new THREE.MeshBasicMaterial({ map: signT }), 0.42, 0.78, 0.025, SIGN, NC);
  // caisse sur laquelle Hugo s'installe, en bas
  MK.put('campagne/crate_B_small', 4.9, gy(4.9), 1.3, { s: 1.0, yaw: 10 });
  // chaise de Hugo, cuillère d'Inès
  const CH = MK.put('meubles/chair_stool_wood', 0, 0, 0, { s: 1.0 }); CH.visible = false;
  const SPOON = grp(0, 0, 0); SPOON.visible = false;
  cyl(0.012, 0.012, 0.22, M('#c8ccd4'), 0, 0.11, 0, SPOON, 6, NC); const bowl = sph(0.045, M('#c8ccd4'), 0, 0, 0, SPOON, NC); bowl.scale.set(1, 0.4, 1.4);

  // ---------- décor : arbres, rochers, lanternes, collines ----------
  const treeAt = (name, x, z, s, tint) => MK.put(name, x, gy(x), z, { s, yaw: r() * 360, tint });
  for (const [x, z] of [[-7, -3], [-9, -8], [-6.5, -12], [-10, -16], [-8, 2.5], [-11, -4], [-5, -19], [8.5, -9], [12, -6], [14, -12], [9.5, 4], [13, 3]]) treeAt(r() > 0.5 ? 'campagne/tree_single_A' : 'campagne/tree_single_B', x, z, 1.2 + r() * 0.7, '#e0a860');
  for (const [x, z, nm] of [[-3.3, 2.7, 'rock_single_A'], [2.6, 3.2, 'rock_single_C'], [-5, 5.5, 'rock_single_B'], [7.8, 3.4, 'rock_single_D'], [3.4, -3.2, 'rock_single_E'], [9.5, -2.5, 'rock_single_A']]) MK.put('campagne/' + nm, x, gy(x), z, { s: 0.5 + r() * 0.3, yaw: r() * 360 });
  for (const [x, z] of [[-2.6, 3.8], [3.4, 2.4], [-4, -3], [2.3, -4], [8, -4], [-1.5, -3.2]]) { const g = grp(x, gy(x), z); cyl(0.03, 0.04, 1.5, M('#4a3a30'), 0, 0.75, 0, g, 6); const b = sph(0.17, BAS('#ffd27a'), 0, 1.6, 0, g, NC); b.userData.ndSkip = true; add(box(0.3, 0.05, 0.3), M('#3a2a30'), 0, 1.8, 0, g, NC); }
  for (const x of [-30, -12, 10, 34]) MK.put('campagne/hills_A_trees', x, -1.5, -48, { s: 4.5, yaw: x * 7, tint: '#e0a868' });
  for (let i = 0; i < 70; i++) { const x = -9 + r() * 22, z = -5 + r() * 12; if (Math.abs(x) < 1.6 && Math.abs(z) < 2.4) continue; const t = add(box(0.03, 0.2 + r() * 0.15, 0.03), M(['#b0a050', '#e8c860', '#d08a3a'][i % 3]), x, gy(x) + 0.1, z, world, NC); t.rotation.z = (r() - 0.5) * 0.5; }
  // fleurs
  for (let i = 0; i < 26; i++) { const x = -8 + r() * 18, z = -2 + r() * 8; sph(0.045, M(['#f4f0e0', '#f0a0c0', '#f8d848'][i % 3]), x, gy(x) + 0.07, z, world, NC); }

  // ---------- scène d'explication (x = 30) : une assiette de soupe penchée ----------
  const D = grp(STAGE[0], 0, STAGE[2]);
  add(new THREE.PlaneGeometry(44, 18), M('#5a78e8'), 0, 6, -4.2, D, NC);
  const gT = P.tex(cv(128, 128, (g, w, h) => { g.fillStyle = '#243a78'; g.fillRect(0, 0, w, h); g.fillStyle = '#2c4690'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) g.fillRect(i * 32, j * 32, 32, 32); }), 4, 2);
  add(new THREE.PlaneGeometry(60, 30), toon({ map: gT }), 0, -0.02, 0, D, NC).rotation.x = -Math.PI / 2;
  const PL = grp(0, 1.05, 0, D);
  add(box(0.05, 1.05, 0.05), M('#7a4a22'), 0, -0.5, 0, PL, NC);                         // un pied de table pour la lire
  const PT = grp(0, 0, 0, PL);
  cyl(0.62, 0.45, 0.07, M('#f6f2e8'), 0, 0, 0, PT, 32); cyl(0.5, 0.5, 0.02, M('#ffb028'), 0, 0.05, 0, PT, 32, NC); cyl(0.58, 0.58, 0.012, M('#3a78d8'), 0, 0.045, 0, PT, 32, NC);
  const soupD = cyl(0.46, 0.46, 0.04, BAS('#f08a28'), 0, 0.06, 0, PT, 32, NC); soupD.userData.ndSkip = true;
  const drips = []; for (let i = 0; i < 6; i++) { const d = sph(0.06, BAS('#f08a28'), 0, 0, 0, D, NC); d.userData.ndSkip = true; drips.push(d); }
  const flowArrow = grp(0, 0, 0, D); { const sh = add(box(0.9, 0.05, 0.05), BAS('#3a8af8'), 0, 0, 0, flowArrow, NC); const hd = add(new THREE.ConeGeometry(0.1, 0.22, 10), BAS('#3a8af8'), 0.55, 0, 0, flowArrow, NC); hd.rotation.z = -Math.PI / 2; sh.userData.ndSkip = hd.userData.ndSkip = true; }
  D.visible = true;

  // ================= état =================
  const state = (S, f) => {
    // tentes
    const fl = k(S.flap);
    T1.userData.body.scale.x = 0.85 / 0.7071 * (1 + 0.025 * fl * Math.sin(f * 0.9)); T1.rotation.z = 0.02 * fl * Math.sin(f * 0.7 + 1);
    // sillon
    const dg = k(S.dig); gro.forEach((g, i) => placeSeg(g, (dg - g.s.t0) / (g.s.t1 - g.s.t0)));
    // pancarte, chaise, cuillère
    const sg = k(S.sign); SIGN.visible = sg > 0.01; SIGN.scale.setScalar(Math.max(0.01, sg));
    CH.visible = !!S.chair; if (S.chair) CH.position.set(S.chair[0], gy(S.chair[0]), S.chair[1]), CH.rotation.y = k(S.chairYaw, -1.2);
    SPOON.visible = !!S.spoon; if (S.spoon) SPOON.position.set(S.spoon[0], S.spoon[1], S.spoon[2]), SPOON.rotation.z = 0.5 + 0.3 * Math.sin(f * 0.8);
    // filets d'eau
    const flow = k(S.flow), dug = k(S.dug);
    for (const { d, j, i } of dashes) {
      const z0 = -3.4 + j * 0.49 + 0.17 * Math.sin(j * 2.3 + i), ph = (((f * 0.07 * (0.8 + 0.4 * ((j * 7) % 5) / 5) + (i * L) / PER + j * 0.83) % L) + L) % L, x = -6.5 + ph;
      let z = z0;
      if (dug > 0.5 && Math.abs(z0) < 1.5 && x > -1.15) { const e = smooth(Math.min(1, (x + 1.15) / 0.8)); z = z0 + (Math.sign(z0 || 1) * 1.5 - z0) * e; }
      const inTent = Math.abs(z) < 1.3 && x > -1.0 && x < 1.0;
      d.visible = flow * (0.35 + 0.65 * ((j * 5 + i) % 7) / 7) > 0.3 && x < 4.2 && !inTent;
      d.position.set(x, gy(x) + 0.03, z); d.rotation.set(0, 0, ANG);
      if (dug > 0.5 && Math.abs(z0) < 1.5 && x > -1.15 && x < -0.35) d.rotation.y = Math.sign(z0 || 1) * -0.9;
      else d.rotation.y = 0;
    }
    // mare
    const pd = k(S.pond); pond.visible = pd > 0.02; pond.scale.set(0.2 + 3.1 * pd, 0.2 + 2.5 * pd, 1);
    rings.forEach((rg, i) => { const t = ((f * 0.012 + i / 3) % 1); rg.visible = pd > 0.05; rg.position.set(POND[0] + 0.6, gy(POND[0]) + 0.1, POND[1] + 0.2); rg.scale.set((0.3 + t * 1.6) * Math.min(1, pd + 0.3), (0.3 + t * 1.3) * Math.min(1, pd + 0.3), 1); rg.material.opacity = 1 - t; rg.material.transparent = true; });
    const mt = k(S.mat); MAT.visible = mt > 0.01; MAT.scale.setScalar(Math.max(0.01, mt)); MAT.position.y = gy(POND[0]) + 0.13 + 0.025 * Math.sin(f * 0.18); MAT.rotation.z = 0.03 * Math.sin(f * 0.13);
    // explication : assiette penchée, soupe qui coule
    const st = S.stage || {};
    D.visible = true; PT.rotation.z = -k(st.tilt);
    const so = k(st.soup); soupD.position.set(0.0 + 0.1 * so, 0.06, 0); soupD.rotation.z = 0;
    drips.forEach((d, i) => { const t = (((f - 1107) * 0.045 + i / 6) % 1), on = k(st.drip) > 0.01; d.visible = on; const x0 = Math.cos(k(st.tilt)) * 0.55; d.position.set(x0 + 0.04 * i, 0.98 - 0.95 * t * t, 0.05 * (i % 3 - 1)); d.scale.setScalar(0.7 + 0.3 * (1 - t)); });
    flowArrow.visible = k(st.tilt) > 0.05; flowArrow.position.set(0.2 + 0.1 * Math.sin(f * 0.3), 1.55, 0.4); flowArrow.rotation.z = -k(st.tilt) * 0.8;
  };
  return { DECK: 0, clouds: [], state, onLight: () => {}, SPOTS: {} };
}
