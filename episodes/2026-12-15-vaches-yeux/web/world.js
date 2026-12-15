// Monde de « Des yeux peints sur des vaches » : la savane de l'Okavango (Botswana), enclos d'épineux, huttes, acacias, hautes herbes, lagune et palmiers au loin.
// Vaches 3D en formes simples (un « troupeau » de 30 vaches réutilisées, placées par S.layout), croupe avec yeux peints (formes vectorielles, encrées), croix, ou rien.
// Lion 3D à visages interchangeables (neutral, smug, laugh, shock, pained). Pinceau 3D. Panneaux de chiffres.
// Les vaches regardent vers -z (têtes côté -z, croupes côté +z : la caméra voit les croupes depuis +z). Le lion regarde aussi vers -z à yaw 0.
// Zone A (x = 0) : camp + troupeau. Zone B (x = 60) : coin d'herbe haute pour l'explication.
// État S : layout, e0L, e0R, e1L, e1R (yeux peints des vaches 0 et 1, 0..1), brush {p, on}, down (vache couchée), hop {i, y}, lion {x, z, yaw, crouch, y, ph, face, ears, tail},
//   sign (0..3 lignes), tally [0|1|2 ...], t3 (0 : 683, 1 : 0).
import { loadModels } from '../models.js';
import { propKit } from '../library/props.js';
export const DECK = 0;

const pr = (n) => (Math.sin(n * 127.1 + 311.7) * 43758.5453) % 1;
const rnd = (n) => Math.abs(pr(n));
// ---------- dispositions du troupeau : [x, z, marque, yaw] ----------
const E = 'eyes', X = 'cross', N = 'none';
export const LAYOUTS = {
  paint: [[0, 0, E], [-2.7, -0.3, N], [2.8, -0.7, N], [-5.2, -2.4, N], [5.6, -2.6, N], [0.4, -3.2, N]],
  herd: [[-4.6, -0.6, N], [-2.9, 0.4, N], [-1.2, -0.8, N], [0.6, 0.3, N], [2.4, -0.5, N], [4.2, 0.4, N], [-3.8, -2.4, N], [-1.7, -2.9, N], [0.2, -2.2, N], [2.2, -3.0, N], [4.4, -2.4, N], [-0.4, -4.4, N]],
  three: [[-4.9, 0.2, E], [-3.6, -0.1, E], [-4.25, -1.2, E], [-0.65, 0.2, X], [0.65, -0.1, X], [0, -1.2, X], [3.55, 0.2, N], [4.85, -0.1, N], [4.2, -1.2, N]],
  stare: [[-2.2, 0, E], [-0.9, -0.3, E], [0.5, 0.1, E], [1.8, -0.2, E], [-1.5, -1.5, E], [1.0, -1.6, E]],
  lone: [[60, 0, N]],
  duo: [[60, 0, E], [65.5, -4, N]],
};
// troupeau « many » : 30 vaches en tiers
LAYOUTS.many = Array.from({ length: 30 }, (_, i) => [-9 + (i % 6) * 3.6 + rnd(i + 1) * 1.6 - 0.8, 2 - Math.floor(i / 6) * 3.0 + rnd(i + 9) * 1.2, [E, X, N][i % 3]]);

export const TALLY = { 0: [4.2, 3.4], 1: [0, 3.4], 2: [-4.2, 3.4] };   // 0 : sans rien (15), 1 : croix (4), 2 : yeux (683 puis 0)
export const SIGN = [-2.5, 5.0];
export async function buildWorld(ctx) {
  const { THREE, P, world, add, box, toon } = ctx;
  const MK = await loadModels(ctx);
  const K = propKit(ctx, { seed: 29 });
  const M = (c) => toon({ color: c });
  const BAS = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
  const NC = { cast: false };
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const grp = (x, y, z, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const cyl = (rt, rb, h, mat, x, y, z, parent, seg = 10, o = {}) => add(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z, parent, o);
  const sph = (r, mat, x, y, z, parent, sc = [1, 1, 1], o = {}) => { const m = add(new THREE.SphereGeometry(r, 14, 10), mat, x, y, z, parent, o); m.scale.set(...sc); return m; };
  const disc = (parent, rx, ry, mat, x, y, z, o = {}) => { const m = add(new THREE.CircleGeometry(1, 24), mat, x, y, z, parent, { cast: false }); m.scale.set(rx, ry, 1); if (o.ry) m.rotation.y = o.ry; if (o.rz) m.rotation.z = o.rz; return m; };
  const arc = (parent, r, tube, a, mat, x, y, z, rz = 0) => { const m = add(new THREE.TorusGeometry(r, tube, 6, 18, a), mat, x, y, z, parent, NC); m.rotation.z = rz; return m; };
  const bar = (parent, w, h, mat, x, y, z, rz = 0) => { const m = add(box(w, h, 0.02), mat, x, y, z, parent, NC); m.rotation.z = rz; return m; };
  const INK = '#271925';

  // ================= sol : savane dorée =================
  const r = P.rng(77);
  const solT = cv(512, 512, (g, w, h) => {
    g.fillStyle = '#d8b265'; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 1100; k++) { g.fillStyle = `rgba(${170 + r() * 60 | 0},${120 + r() * 70 | 0},${50 + r() * 40 | 0},0.38)`; g.beginPath(); g.ellipse(r() * w, r() * h, 2 + r() * 10, 1 + r() * 4, r() * 3, 0, 6.283); g.fill(); }
    for (let k = 0; k < 500; k++) { g.strokeStyle = r() > 0.5 ? 'rgba(120,90,30,0.35)' : 'rgba(240,215,140,0.45)'; g.lineWidth = 1.5; const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 6, y - 5 - r() * 9); g.stroke(); }
  });
  const ground = add(new THREE.PlaneGeometry(3000, 3000), toon({ map: P.tex(solT, 230, 230) }), 0, -0.02, 0, world, NC); ground.rotation.x = -Math.PI / 2;
  const padT = cv(256, 256, (g, w, h) => { g.fillStyle = '#c99a58'; g.fillRect(0, 0, w, h); for (let k = 0; k < 500; k++) { g.fillStyle = `rgba(${130 + r() * 60 | 0},${90 + r() * 50 | 0},${50 + r() * 30 | 0},0.4)`; g.beginPath(); g.arc(r() * w, r() * h, 1 + r() * 4, 0, 6.283); g.fill(); } });
  for (const [cx, cz, w, d] of [[0, -1, 26, 18], [60, 2, 20, 16]]) { const p = add(new THREE.PlaneGeometry(w, d), toon({ map: P.tex(padT, 8, 6) }), cx, 0.01, cz, world, NC); p.rotation.x = -Math.PI / 2; }

  // ================= décor =================
  const acacia = (x, z, s = 1, ry = 0) => {
    const g = grp(x, 0, z); g.rotation.y = ry;
    const t1 = cyl(0.14 * s, 0.26 * s, 3.4 * s, M('#6a4a32'), 0, 1.6 * s, 0, g, 7); t1.rotation.z = 0.12;
    for (const k of [-1, 1]) { const b = cyl(0.07 * s, 0.12 * s, 1.5 * s, M('#6a4a32'), k * 0.5 * s, 3.5 * s, 0, g, 6); b.rotation.z = -k * 0.8; }
    sph(2.6 * s, M(r() > 0.5 ? '#7a9a3c' : '#8aa640'), 0, 4.45 * s, 0, g, [1, 0.26, 1]); sph(1.7 * s, M('#6a8a34'), 0.8 * s, 4.9 * s, 0.3 * s, g, [1, 0.28, 1]);
    return g;
  };
  const palm = (x, z, s = 1) => {
    const g = grp(x, 0, z);
    const t = cyl(0.14 * s, 0.22 * s, 4.8 * s, M('#8a6a44'), 0, 2.4 * s, 0, g, 7); t.rotation.z = 0.08;
    for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.283, l = add(box(0.35 * s, 0.05, 2.1 * s), M(i % 2 ? '#5a9a40' : '#4a8a38'), Math.sin(a) * 0.9 * s, 4.7 * s, Math.cos(a) * 0.9 * s, g, NC); l.rotation.y = a; l.rotation.x = 0.55; }
    return g;
  };
  const clump = (x, z, s = 1, col) => {
    const g = grp(x, 0, z), cols = col ? [col] : ['#c8a850', '#b89a40', '#d8b860', '#a88a38'];
    const n = 9;
    for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + rnd(x + i), h = (0.45 + rnd(z + i * 3) * 0.4) * s;
      const b = add(new THREE.ConeGeometry(0.028 * s, h, 3), M(cols[i % cols.length]), Math.cos(a) * 0.16 * s, h / 2, Math.sin(a) * 0.16 * s, g, NC); b.rotation.set(Math.sin(a) * 0.22, 0, -Math.cos(a) * 0.22); }
    return g;
  };
  const hut = (x, z, s = 1, ry = 0) => {
    const g = grp(x, 0, z); g.rotation.y = ry;
    cyl(1.7 * s, 1.75 * s, 1.7 * s, M('#e0b88a'), 0, 0.85 * s, 0, g, 14); const roof = add(new THREE.ConeGeometry(2.3 * s, 1.9 * s, 14), M('#b8923a'), 0, 2.6 * s, 0, g); roof.scale.y = 1;
    add(box(0.8 * s, 1.2 * s, 0.1), M('#4a2e1c'), 0, 0.6 * s, 1.72 * s, g, NC);
    for (const c of ['#c8421c', '#2f7ae0']) add(new THREE.TorusGeometry(1.74 * s, 0.05 * s, 5, 22), M(c), 0, c === '#c8421c' ? 0.25 * s : 1.45 * s, 0, g, NC).rotation.x = Math.PI / 2;
    return g;
  };
  const fenceLine = (x0, z0, x1, z1) => {
    const L = Math.hypot(x1 - x0, z1 - z0), n = Math.round(L / 1.3), ry = Math.atan2(x1 - x0, z1 - z0);
    for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n; cyl(0.07, 0.09, 1.3 + rnd(i) * 0.3, M('#7a5a38'), x, 0.65, z, world, 6); }
    for (const y of [0.5, 0.95]) { const rl = add(box(0.07, 0.07, L), M('#8a6a44'), (x0 + x1) / 2, y, (z0 + z1) / 2, world, NC); rl.rotation.y = ry; }
    for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; sph(0.45, M('#8a7a3c'), x0 + (x1 - x0) * t, 1.05, z0 + (z1 - z0) * t, world, [1.4, 0.7, 0.9]); }
  };

  const dress = (cx, cz) => {
    for (let i = 0; i < 16; i++) { const a = i * 0.39 + rnd(i + cx) * 0.3, d = 26 + rnd(i * 2 + cx) * 34; acacia(cx + Math.cos(a) * d, cz + Math.sin(a) * d, 0.9 + rnd(i + 5 + cx) * 0.7, rnd(i) * 6); }
    for (let i = 0; i < 12; i++) { const a = i * 0.53 + 0.2, d = 14 + rnd(i * 4 + cx) * 12; acacia(cx + Math.cos(a) * d, cz + Math.sin(a) * d - 3, 0.6 + rnd(i + 8) * 0.4, rnd(i + 3) * 6); }
    for (let i = 0; i < 14; i++) { const a = i * 0.47, d = 12 + rnd(i * 7 + cx) * 18; MK.put('campagne/rock_single_' + 'ABCDE'[i % 5], cx + Math.cos(a) * d, 0, cz + Math.sin(a) * d - 2, { yaw: i * 40, s: 1.2 + rnd(i) * 1.2, tint: '#d8b080' }); }
    for (let i = 0; i < 56; i++) { const a = i * 0.71 + rnd(i) , d = 7 + rnd(i * 3 + cx) * 26; clump(cx + Math.cos(a) * d, cz + Math.sin(a) * d, 1.0 + rnd(i + 2) * 0.5); }
  };
  dress(0, 0); dress(60, 0);
  for (const cx of [1.2, 60.3]) for (let z = 5; z < 17; z += 0.6) for (const sd of [-1, 1]) clump(cx + sd * (0.8 + rnd(z * 3 + sd) * 1.0), z + rnd(z) * 0.4, 1.5 + rnd(z + sd) * 0.4);
  // camp du troupeau : enclos d'épineux, huttes, termitière, rochers
  fenceLine(-12, -6.5, -3, -6.5); fenceLine(3, -6.5, 12, -6.5); fenceLine(-12, -6.5, -12, -1); fenceLine(12, -6.5, 12, -1);
  hut(-15, -5, 1.1, 0.4); hut(-12, -11, 0.95, -0.3); hut(14.5, -8, 1.0, -0.5);
  { const t = add(new THREE.ConeGeometry(0.8, 2.0, 8), M('#b9845a'), -7, 1.0, 5, world); sph(0.5, M('#b9845a'), -6.5, 0.4, 5.4, world, [1, 0.8, 1]); }
  { const t = add(new THREE.ConeGeometry(0.6, 1.5, 8), M('#b9845a'), 8.5, 0.75, 4.8, world); }
  // matériel des chercheurs : caisse, pots de peinture
  { MK.put('campagne/crate_A_small', 7.4, 0, 2.8, { yaw: 20, s: 1.2 }); cyl(0.15, 0.15, 0.2, M('#f4f1e6'), 7.3, 0.74, 2.8, world, 12); cyl(0.15, 0.15, 0.2, M('#271925'), 7.62, 0.74, 2.9, world, 12); cyl(0.15, 0.15, 0.16, M('#f4f1e6'), 7.8, 0.1, 3.6, world, 12); }
  for (const [x, z] of [[-9, 3], [9.5, 2.5], [-10, -2], [11, 5]]) K.bush(x, z, { s: 0.7, flowers: false });
  K.barrel(-8.4, -1.5, {}); K.sack(-8.0, -0.6, {}); K.crate(10.6, -2.5, {});
  MK.put('campagne/wheelbarrow', -9.2, 0, 2.2, { yaw: 60 }); MK.put('campagne/bucket_water', 6.5, 0, 3.2, {});
  MK.put('campagne/barrel', -7.7, 0, -4.6, {}); MK.put('campagne/crate_A_big', 9.2, 0, -4.4, { yaw: 25 });
  for (let i = 0; i < 90; i++) { const x = -20 + rnd(i * 5) * 40, z = -9 + rnd(i * 9 + 1) * 24; clump(x, z, 0.55 + rnd(i) * 0.3); }
  for (let i = 0; i < 70; i++) { const x = -20 + rnd(i * 7 + 3) * 40, z = -9 + rnd(i * 11 + 2) * 24; if (Math.abs(x) < 7 && z < 3) continue; const f = add(new THREE.SphereGeometry(0.12 + rnd(i) * 0.08, 5, 4), BAS(['#e8e0c8', '#d89a3a', '#e8c0a0'][i % 3]), x, 0.12, z, world, NC); f.scale.y = 0.6; }
  // lagune de l'Okavango + roseaux + palmiers
  { const w = add(new THREE.CircleGeometry(40, 40), BAS('#4a9ac8'), 0, 0.02, -62, world, NC); w.rotation.x = -Math.PI / 2; w.scale.set(1.5, 1, 0.5);
    for (let i = 0; i < 26; i++) { const x = -52 + i * 4 + rnd(i) * 3; const rd = cyl(0.05, 0.05, 1.8 + rnd(i + 3), M('#c8b050'), x, 0.9, -42 + rnd(i + 7) * 3, world, 4, NC); }
    for (let i = 0; i < 7; i++) palm(-40 + i * 13 + rnd(i) * 5, -38 - rnd(i + 4) * 8, 1 + rnd(i + 2) * 0.5); }
  // collines lointaines (ocre, mauve)
  for (let i = 0; i < 18; i++) { const a = (i / 18) * 6.283; add(new THREE.SphereGeometry(55 + rnd(i) * 40, 18, 10), M(i % 2 ? '#c9a070' : '#b8946e'), Math.cos(a) * 330, -22, Math.sin(a) * 330, world, NC); }
  const clouds = [];

  // ================= vaches =================
  const COATS = ['#b8703a', '#e8dcc0', '#7a4a2c', '#d6a46a', '#3a2a24', '#c98a52'];
  const eyeMats = { w: BAS('#fbfbf2'), iris: BAS('#e0922a'), pup: BAS('#14101a'), hi: BAS('#ffffff'), lid: BAS('#271925') };
  const paintedEye = (parent, x, y, z, flip) => {   // un grand œil peint, regard sévère et fixe
    const g = grp(x, y, z, parent), sx = flip;
    disc(g, 0.17, 0.2, eyeMats.w, 0, 0, 0); disc(g, 0.095, 0.115, eyeMats.iris, 0.012 * sx, -0.015, 0.012); disc(g, 0.05, 0.065, eyeMats.pup, 0.012 * sx, -0.015, 0.02); disc(g, 0.022, 0.026, eyeMats.hi, 0.04 * sx, 0.03, 0.028);
    const lid = bar(g, 0.4, 0.08, eyeMats.lid, 0, 0.17, 0.022, -0.35 * sx); lid.scale.x = 1;
    return g;
  };
  const makeCow = (i) => {
    const root = grp(0, 0, 0), g = grp(0, 0, 0, root), coat = COATS[i % COATS.length], mC = M(coat), dark = M('#2a1c18'), light = M('#f1e6cf');
    add(box(0.95, 0.8, 1.7), mC, 0, 1.0, 0, g); add(box(0.7, 0.2, 1.5), mC, 0, 1.5, 0.05, g);
    for (const sx of [-1, 1]) for (const sz of [-0.62, 0.62]) add(box(0.2, 0.62, 0.2), i % 3 === 0 ? dark : mC, sx * 0.3, 0.31, sz, g);
    sph(0.34, mC, 0, 1.55, -0.5, g, [1, 0.8, 1]);
    add(box(0.46, 0.46, 0.55), mC, 0, 1.28, -1.0, g).rotation.x = 0.35;
    add(box(0.5, 0.46, 0.55), mC, 0, 1.1, -1.38, g); add(box(0.4, 0.26, 0.22), light, 0, 1.0, -1.72, g);
    for (const sx of [-1, 1]) { const h = add(new THREE.ConeGeometry(0.06, 0.4, 6), light, sx * 0.24, 1.42, -1.3, g); h.rotation.z = -sx * 0.7; add(box(0.2, 0.08, 0.2), mC, sx * 0.34, 1.28, -1.28, g, NC).rotation.z = sx * 0.3;
      sph(0.045, dark, sx * 0.17, 1.2, -1.675, g, [1, 1.3, 0.4], NC); add(box(0.04, 0.06, 0.03), dark, sx * 0.1, 1.0, -1.835, g, NC); }
    const spots = i % 2 ? [[0.3, 1.1, 0.1, 0.22], [-0.2, 1.2, -0.5, 0.18]] : [[0.1, 1.15, 0.4, 0.2]];
    for (const [a, b, c, s] of spots) for (const sx of [-1, 1]) disc(g, s, s * 0.8, i % 2 ? dark : light, sx * 0.4765, b, c, { ry: sx * Math.PI / 2 });
    const tail = grp(0, 1.45, 0.86, g); cyl(0.025, 0.025, 0.9, dark, 0, -0.45, 0.04, tail, 5, NC); sph(0.09, dark, 0, -0.95, 0.04, tail, [1, 1.6, 1], NC);
    // marques peintes sur la croupe (z = +0.85)
    const eyes = grp(0, 0, 0.87, g), eL = paintedEye(eyes, -0.25, 1.12, 0.02, 1), eR = paintedEye(eyes, 0.25, 1.12, 0.02, -1);
    const cross = grp(0, 1.12, 0.87, g); for (const rz of [0.8, -0.8]) { const b = add(box(0.72, 0.1, 0.03), eyeMats.w, 0, 0, 0.02, cross, NC); b.rotation.z = rz; }
    const hero = i === 0;
    return { root, g, tail, eyes, eL, eR, cross, hero };
  };
  const cows = Array.from({ length: 30 }, (_, i) => makeCow(i));
  cows.forEach((c) => { c.root.visible = false; });

  // ================= lion =================
  const mFur = M('#dca24c'), mMane = M('#8a4a1e'), mManeD = M('#6a3416'), mCream = M('#f4dcaa');
  const lionRoot = grp(0, 0, 40), lionB = grp(0, 0, 0, lionRoot);
  const bodyG = grp(0, 0, 0, lionB);
  const lb = add(new THREE.CapsuleGeometry(0.38, 1.0, 6, 14), mFur, 0, 0.9, 0.1, bodyG); lb.rotation.x = Math.PI / 2; lb.scale.set(1, 1, 1);
  const legs = [];
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const lg = grp(sx * 0.27, 0.78, sz * 0.62 + 0.1, bodyG); cyl(0.11, 0.1, 0.78, mFur, 0, -0.39, 0, lg, 8); sph(0.14, mCream, 0, -0.78, -0.04, lg, [1, 0.6, 1.3], NC); legs.push({ lg, sx, sz }); }
  const tailG = grp(0, 1.0, 0.85, bodyG); { const t = cyl(0.05, 0.05, 1.0, mFur, 0, 0, 0.5, tailG, 6, NC); t.rotation.x = Math.PI / 2; t.position.set(0, 0.0, 0.5); sph(0.13, mManeD, 0, 0.0, 1.05, tailG, [1, 1, 1.4], NC); }
  const headG = grp(0, 1.05, -0.95, bodyG);
  sph(0.62, mMane, 0, -0.05, 0.12, headG, [1, 1, 0.75]); sph(0.52, mManeD, 0, -0.02, 0.28, headG, [1, 1, 0.6]);
  sph(0.38, mFur, 0, 0, -0.1, headG, [1, 0.95, 0.85]);
  const earsG = grp(0, 0, 0, headG), ears = [];
  for (const sx of [-1, 1]) { const e = grp(sx * 0.3, 0.38, -0.1, earsG); sph(0.12, mFur, 0, 0, 0, e, [1, 1, 0.5]); sph(0.07, mCream, 0, 0, -0.04, e, [1, 1, 0.4], NC); ears.push({ e, sx }); }
  const muz = grp(0, 0, -0.3, headG); sph(0.22, mCream, 0, -0.1, 0.03, muz, [1.1, 0.8, 0.7]);
  // visages (à z = -0.33, vers -z) : chaque visage est un groupe
  const face = (name, build) => { const fg = grp(0, 0, -0.43, headG); fg.rotation.y = Math.PI; build(fg); fg.visible = false; return [name, fg]; };
  const BK = BAS(INK), WH = BAS('#fbfbf2'), PINK = BAS('#e8607a'), MOUTH = BAS('#5a1a28'), FUR = BAS('#dca24c'), YEL = BAS('#f0b020');
  // NB : le groupe est tourné de PI autour de y : x local = -x monde ; z local positif = vers l'avant du lion (-z monde)
  const nose = (fg) => { const m = add(new THREE.CircleGeometry(0.075, 3), BK, 0, -0.01, 0.0, fg, NC); m.rotation.z = Math.PI / 2 * 3; m.scale.set(1.2, 0.8, 1); };
  const eyePair = (fg, o) => { for (const sx of [-1, 1]) { disc(fg, o.rx, o.ry, WH, sx * 0.17, 0.12, 0); disc(fg, o.px, o.py, YEL, sx * 0.17 + (o.dx || 0), 0.12 + (o.dy || 0), 0.004); disc(fg, o.px * 0.55, o.py * 0.7, BK, sx * 0.17 + (o.dx || 0), 0.12 + (o.dy || 0), 0.008); } };
  const faces = Object.fromEntries([
    face('neutral', (fg) => { nose(fg); eyePair(fg, { rx: 0.075, ry: 0.07, px: 0.05, py: 0.05 }); arc(fg, 0.07, 0.014, Math.PI, BK, 0, -0.08, 0.004, Math.PI); for (const sx of [-1, 1]) bar(fg, 0.17, 0.035, BK, sx * 0.17, 0.22, 0.01, -sx * 0.2); }),
    face('smug', (fg) => { nose(fg); eyePair(fg, { rx: 0.08, ry: 0.07, px: 0.05, py: 0.05, dy: -0.01 });
      for (const sx of [-1, 1]) { disc(fg, 0.095, 0.045, mFurB(), sx * 0.17, 0.155, 0.012); bar(fg, 0.2, 0.03, BK, sx * 0.17, 0.13, 0.014); bar(fg, 0.19, 0.04, BK, sx * 0.17, 0.25, 0.01, sx * 0.35); }
      arc(fg, 0.1, 0.016, Math.PI * 0.75, BK, 0.02, -0.1, 0.004, Math.PI + 0.4); disc(fg, 0.05, 0.085, PINK, 0.1, -0.19, 0.0); }),
    face('laugh', (fg) => { nose(fg);
      for (const sx of [-1, 1]) arc(fg, 0.065, 0.02, Math.PI, BK, sx * 0.17, 0.1, 0.01, 0);
      disc(fg, 0.13, 0.11, MOUTH, 0, -0.17, 0.003); disc(fg, 0.07, 0.04, PINK, 0, -0.23, 0.007); for (const sx of [-1, 1]) bar(fg, 0.17, 0.035, BK, sx * 0.17, 0.22, 0.01, sx * 0.25); }),
    face('shock', (fg) => { nose(fg); eyePair(fg, { rx: 0.1, ry: 0.11, px: 0.04, py: 0.05 }); disc(fg, 0.075, 0.1, MOUTH, 0, -0.17, 0.003); for (const sx of [-1, 1]) bar(fg, 0.17, 0.035, BK, sx * 0.17, 0.3, 0.01, -sx * 0.35); }),
    face('pained', (fg) => { nose(fg); eyePair(fg, { rx: 0.075, ry: 0.07, px: 0.05, py: 0.045, dy: -0.01 });
      for (const sx of [-1, 1]) { disc(fg, 0.095, 0.04, mFurB(), sx * 0.17, 0.16, 0.012); bar(fg, 0.19, 0.04, BK, sx * 0.17, 0.25, 0.01, sx * 0.55); }
      arc(fg, 0.085, 0.016, Math.PI * 0.85, BK, 0, -0.17, 0.004, 0.0); }),
  ]);
  function mFurB() { return BAS('#dca24c'); }
  lionRoot.visible = false;

  // ================= pinceau =================
  const brush = grp(0, 0, 0);
  { const hd = cyl(0.03, 0.025, 0.8, M('#8a5a34'), 0, 0.5, 0, brush, 6, NC); cyl(0.04, 0.04, 0.16, M('#c8c8d0'), 0, 0.14, 0, brush, 6, NC); cyl(0.05, 0.02, 0.18, BAS('#f4f1e6'), 0, 0.02, 0, brush, 6, NC); const dr = sph(0.04, BAS('#f4f1e6'), 0, 0.0, 0, brush, [1, 1, 1], NC); }
  brush.visible = false;

  // ================= panneaux =================
  const FONT = '900 SZpx Montserrat, "DejaVu Sans", Arial, sans-serif';
  const boardTex = (lines, w = 512, h = 384) => P.tex(cv(w, h, (g) => {
    g.fillStyle = '#2f2236'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f0c24a'; g.lineWidth = 10; g.strokeRect(14, 14, w - 28, h - 28);
    const tot = lines.reduce((a, l) => a + l.s * 1.15, 0); let y = (h - tot) / 2;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const l of lines) { g.font = FONT.replace('SZ', l.s); g.fillStyle = l.c || '#fff6e4'; g.fillText(l.t, w / 2, y + l.s * 0.58); y += l.s * 1.15; }
  }), 1, 1);
  const board = (x, z, w, h, tex, ry = 0, yb = 0.7) => {
    const g = grp(x, 0, z); g.rotation.y = ry; for (const sx of [-1, 1]) cyl(0.06, 0.07, h + yb, M('#6a4a2c'), sx * (w / 2 - 0.15), (h + yb) / 2, -0.05, g, 6);
    add(box(w + 0.1, h + 0.1, 0.1), M('#5a3a22'), 0, h / 2 + yb, 0, g);
    const face = add(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex }), 0, h / 2 + yb, 0.06, g, NC); g.userData.face = face; g.visible = false; return g;
  };
  const NB = ' ';
  const signTex = [
    boardTex([{ t: ' ', s: 40 }]),
    boardTex([{ t: '4', s: 170, c: '#ffd23a' }, { t: 'ANS', s: 100 }]),
    boardTex([{ t: '4 ANS', s: 84 }, { t: '14', s: 150, c: '#ffd23a' }, { t: 'TROUPEAUX', s: 58 }]),
    boardTex([{ t: '4 ANS', s: 64 }, { t: '14 TROUPEAUX', s: 56 }, { t: '2' + NB + '061', s: 130, c: '#ffd23a' }, { t: 'VACHES', s: 76 }]),
  ];
  const signB = board(SIGN[0], SIGN[1], 2.2, 1.65, signTex[1], 0.12);
  const tTex = [
    boardTex([{ t: '15', s: 210, c: '#ffd23a' }, { t: 'TUÉES', s: 76 }]),
    boardTex([{ t: '4', s: 210, c: '#ffd23a' }, { t: 'TUÉES', s: 76 }]),
    boardTex([{ t: '683', s: 180, c: '#ffd23a' }, { t: 'VACHES', s: 70 }]),
    boardTex([{ t: '0', s: 270, c: '#ffd23a' }, { t: 'TUÉE', s: 76 }]),
  ];
  const tallyB = [0, 1, 2].map((i) => board(TALLY[i][0], TALLY[i][1], 1.6, 1.2, tTex[i], 0, 0.25));
  const k = (v, d = 0) => (v === undefined ? d : v);
  const smooth = (t) => t * t * (3 - 2 * t);

  // ================= état =================
  const place = (lay, S, f) => {
    cows.forEach((c, i) => {
      const L = lay[i]; c.root.visible = !!L; if (!L) return;
      const [x, z, mark, yaw] = L, sw = Math.sin(f * 0.07 + i * 1.9);
      c.root.position.set(x, 0, z + k(S.herdDz)); c.root.rotation.y = yaw || 0; c.root.rotation.z = 0; c.g.position.y = 0;
      c.tail.rotation.x = 0.08 + 0.12 * sw; c.tail.rotation.z = 0.5 * Math.sin(f * 0.11 + i * 2.3);
      let eL = 1, eR = 1, ey = mark === 'eyes';
      if (c.hero && S.layout === 'paint') { eL = k(S.e0L, 1); eR = k(S.e0R, 1); }
      if (i === 1 && S.layout === 'paint' && S.e1L !== undefined) { ey = true; eL = S.e1L; eR = S.e1R; }
      c.eyes.visible = ey && (eL > 0.01 || eR > 0.01); c.cross.visible = mark === 'cross';
      c.eL.scale.setScalar(Math.max(0.001, smooth(eL))); c.eR.scale.setScalar(Math.max(0.001, smooth(eR)));
      if (S.down && i === 5 && S.layout === 'herd') { c.root.rotation.z = 1.45 * smooth(S.down); c.g.position.y = 0.0; c.root.position.y = 0.45 * smooth(S.down); c.tail.rotation.z = 0; }
      if (S.hop && S.hop.i === i) c.g.position.y = S.hop.y;
    });
  };
  const state = (S, f) => {
    place(LAYOUTS[S.layout] || LAYOUTS.herd, S, f);
    // lion
    const Ln = S.lion; lionRoot.visible = !!Ln;
    if (Ln) {
      lionRoot.position.set(Ln.x, 0, Ln.z); lionRoot.rotation.y = Ln.yaw || 0; const cr = k(Ln.crouch), ph = k(Ln.ph);
      lionB.position.y = -0.32 * cr + k(Ln.y); lionB.rotation.x = k(Ln.pitch);
      bodyG.scale.y = 1 - 0.15 * cr;
      legs.forEach(({ lg, sx, sz }, i) => { const sw = Math.sin(ph * 6.283 + (i === 1 || i === 2 ? Math.PI : 0)) * 0.5 * k(Ln.walk, 1); lg.rotation.x = sw; lg.scale.y = 1 - 0.4 * cr; lg.position.y = 0.78 - 0.1 * cr; });
      tailG.rotation.x = -0.3 + 0.25 * Math.sin(f * 0.1) - 0.8 * k(Ln.tailDown); tailG.rotation.y = 0.4 * Math.sin(f * 0.07);
      headG.rotation.y = k(Ln.look); headG.rotation.x = k(Ln.nod) + 0.06 * Math.sin(f * 0.09);
      headG.position.y = 1.05 - 0.25 * cr; ears.forEach(({ e, sx }) => { e.rotation.z = sx * 1.1 * k(Ln.ears); e.position.y = 0.38 - 0.25 * k(Ln.ears); });
      for (const [nm, fg] of Object.entries(faces)) fg.visible = nm === (Ln.face || 'neutral');
    }
    // pinceau
    const bs = S.brush; brush.visible = !!bs;
    if (bs) { brush.position.set(bs.p[0], bs.p[1], bs.p[2]); const d = new THREE.Vector3(1, -0.25, 0.2).normalize(); brush.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d); }
    // panneaux
    signB.visible = S.sign > 0; if (S.sign > 0) signB.userData.face.material.map = signTex[Math.min(3, Math.round(S.sign))];
    tallyB.forEach((b, i) => { b.visible = !!(S.tally && S.tally[i]); });
    if (S.tally && S.tally[2]) tallyB[2].userData.face.material.map = k(S.t3) ? tTex[3] : tTex[2];
    signB.userData.face.material.needsUpdate = true; tallyB[2].userData.face.material.needsUpdate = true;
  };
  return { DECK: 0, clouds, state, onLight: () => {}, SPOTS: {} };
}
