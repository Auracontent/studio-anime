// Monde de « Le phare qui marche » (Cape Hatteras, Histoire vraie) : plage et dune d'une île, phare rayé noir et blanc sur poutres d'acier + petits rouleaux + rails.
// Mer à gauche (x < -7,5, vagues animées par envAt().sea avec `within`), le phare avance vers +x (S.tx = position en x de son axe).
// Le phare (z = TZ) repose sur 3 poutres d'acier orange ; sous les poutres, des rouleaux (LE PLANT) sur deux rails ; vérin de poussée derrière (S.ram 0..1),
// petits vérins de levage sous les poutres (S.lift 0..0.5 m). Caméra côté +z (regarde vers -z).
// state : S.tx, S.lift, S.ram, S.crack (toujours 0 : aucune fissure).
import { propKit } from '../library/props.js';
export const TZ = -7, SHORE = -5, X0 = -1.0;
export async function buildWorld(ctx) {
  const { THREE, P, world, add, box, toon } = ctx;
  const NC = { cast: false }, M = (c) => toon({ color: c }), BAS = (c) => new THREE.MeshBasicMaterial({ color: c, fog: false });
  const K = propKit(ctx, { seed: 1999 });
  const r = P.rng(1999);
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const grp = (x, y, z, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };

  // ---------- sol : sable doré, bande de sable mouillé, dunes ----------
  const sandC = cv(512, 512, (g, w, h) => { g.fillStyle = '#e6c88a'; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(${200 + r() * 40 | 0},${160 + r() * 40 | 0},${96 + r() * 40 | 0},0.35)`; g.beginPath(); g.ellipse(r() * w, r() * h, 3 + r() * 12, 1.5 + r() * 4, r() * 3, 0, 6.3); g.fill(); }
    g.strokeStyle = 'rgba(170,130,80,0.25)'; g.lineWidth = 2; for (let k = 0; k < 40; k++) { const y = r() * h, x = r() * w; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 40, y - 6, x + 90, y); g.stroke(); } });
  const gnd = add(new THREE.PlaneGeometry(400, 260), toon({ map: P.tex(sandC, 66, 44) }), SHORE + 200, 0, -40, world, NC); gnd.rotation.x = -Math.PI / 2;
  const wet = add(new THREE.PlaneGeometry(2.4, 120), M('#b99a64'), SHORE + 1.2, 0.012, -10, world, NC); wet.rotation.x = -Math.PI / 2;
  const dune = (x, z, s, h = 0.28) => { const m = add(new THREE.SphereGeometry(s, 14, 10), M('#e9cd92'), x, 0, z, world, NC); m.scale.set(1.6, h, 1); return m; };
  for (let i = 0; i < 16; i++) dune(-2 + i * 5.6 + r() * 2, -17 - r() * 6, 7 + r() * 5, 0.3 + r() * 0.2);
  for (let i = 0; i < 12; i++) dune(0 + i * 7 + r() * 3, -31 - r() * 8, 11 + r() * 6, 0.32);
  const grass = (x, z, s = 1) => { const g = grp(x, 0, z); for (let i = 0; i < 6; i++) { const b = add(new THREE.ConeGeometry(0.05 * s, 0.9 * s, 4), M(i % 2 ? '#a8a04a' : '#8f9a44'), (r() - 0.5) * 0.3, 0.4 * s, (r() - 0.5) * 0.3, g, NC); b.rotation.z = (r() - 0.5) * 0.9; b.rotation.x = (r() - 0.5) * 0.6; } return g; };
  for (let i = 0; i < 70; i++) { const x = -2 + r() * 60, z = -13 - r() * 7; grass(x, z, 0.9 + r() * 0.8); }
  for (let i = 0; i < 26; i++) grass(-3 + r() * 60, -4 + r() * 6 - (r() > 0.5 ? 8 : 0), 0.7 + r() * 0.5);

  // ---------- rails, rouleaux, poutres ----------
  const steel = M('#40454f'), orange = M('#e0832a'), yellow = M('#f2c230'), chrome = M('#cfd6de'), timber = M('#8a5d38');
  for (const dz of [-2.4, 2.4]) { add(box(86, 0.16, 0.34), steel, 14, 0.08, TZ + dz, world, NC); for (let i = 0; i < 43; i++) add(box(0.3, 0.1, 1.0), timber, -28 + i * 2, 0.05, TZ + dz, world, NC); }
  const ring = add(new THREE.CylinderGeometry(3.9, 3.9, 0.06, 36), M('#a8603e'), X0, 0.03, TZ, world, NC);
  const gravelC = add(new THREE.CylinderGeometry(3.3, 3.3, 0.08, 36), M('#8a4a36'), X0, 0.05, TZ, world, NC);
  // ligne de chantier (corde jaune et piquets) du bord de mer au pied du phare
  for (let i = 0; i < 5; i++) add(box(0.06, 0.7, 0.06), M('#d8262c'), SHORE + 0.8 + i * 0.5, 0.35, TZ + 5.2, world, NC);
  add(box(2.4, 0.03, 0.03), yellow, SHORE + 1.8, 0.62, TZ + 5.2, world, NC);

  // ---------- le phare (groupe mobile) ----------
  const tw = grp(X0, 0, TZ);
  const brickC = cv(256, 256, (g, w, h) => { g.fillStyle = '#9a4a34'; g.fillRect(0, 0, w, h); for (let j = 0; j < 8; j++) for (let i = -1; i < 5; i++) { g.fillStyle = ['#a8543a', '#8c4030', '#b25e42'][(i + j * 2 + 9) % 3]; g.fillRect(i * 64 + (j % 2) * 32 + 2, j * 32 + 2, 60, 28); } });
  const spiralC = cv(256, 512, (g, w, h) => { g.fillStyle = '#f6f2e6'; g.fillRect(0, 0, w, h); g.fillStyle = '#231f28';
    for (let k = -2; k < 7; k++) { g.beginPath(); g.moveTo(0, k * 128); g.lineTo(w, k * 128 - 128); g.lineTo(w, k * 128 - 64); g.lineTo(0, k * 128 + 64); g.closePath(); g.fill(); } });
  const mBrick = toon({ map: P.tex(brickC, 3, 1.2) }), mSpiral = toon({ map: P.tex(spiralC, 1, 1) });
  const base = add(new THREE.CylinderGeometry(3.3, 3.6, 1.7, 24), mBrick, 0, 1.55, 0, tw);
  add(new THREE.CylinderGeometry(3.45, 3.45, 0.18, 24), M('#d8cdb8'), 0, 2.45, 0, tw);
  add(new THREE.CylinderGeometry(1.95, 3.0, 24, 28), mSpiral, 0, 14.5, 0, tw);
  add(new THREE.CylinderGeometry(2.6, 2.6, 0.22, 24), M('#231f28'), 0, 26.6, 0, tw);
  add(new THREE.CylinderGeometry(2.6, 2.6, 0.08, 24), M('#efe6cf'), 0, 26.75, 0, tw);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; add(box(0.07, 0.9, 0.07), M('#231f28'), Math.sin(a) * 2.5, 27.25, Math.cos(a) * 2.5, tw, NC); }
  add(new THREE.CylinderGeometry(1.45, 1.55, 2.6, 16), M('#b8e4ea'), 0, 27.9, 0, tw);
  add(new THREE.SphereGeometry(0.8, 10, 8), BAS('#fff3b0'), 0, 27.9, 0, tw, NC);
  add(new THREE.ConeGeometry(1.85, 1.7, 16), M('#231f28'), 0, 30.0, 0, tw); add(new THREE.SphereGeometry(0.22, 8, 6), M('#231f28'), 0, 31.0, 0, tw, NC);
  // poutre libre portée par les ouvriers (S.beam = [x, y, z])
  const loose = grp(0, 0, 0); add(box(4.6, 0.36, 0.4), orange, 0, 0, 0, loose); add(box(4.6, 0.08, 0.5), yellow, 0, 0.2, 0, loose, NC); loose.visible = false;
  // petite porte et fenêtres sur la face avant (+z)
  add(box(1.0, 1.4, 0.2), M('#4a2a1e'), 0, 1.15, 3.4, tw, NC);
  for (const y of [8, 15, 21]) { const rr = 3.0 - (y / 24) * 1.05; add(box(0.5, 0.8, 0.2), M('#2f3440'), 0, y, rr - 0.05, tw, NC); }
  // châssis de poutres d'acier sous la tour
  const frame = grp(0, 0, 0, tw);
  for (const dz of [-2.8, 0, 2.8]) add(box(9.6, 0.5, 0.55), orange, 0, 0.6, dz, frame);
  for (const dx of [-4, -1.4, 1.4, 4]) add(box(0.5, 0.42, 6.4), yellow, dx, 1.05, 0, frame);
  add(box(8.6, 0.16, 6.2), M('#c9803a'), 0, 1.37, 0, frame, NC);
  // rouleaux (le PLANT) : 2 rangées sous les poutres avant et arrière, ils tournent avec l'avance
  const rollers = [];
  for (const dz of [-2.4, 2.4]) for (let i = 0; i < 9; i++) { const c = add(new THREE.CylinderGeometry(0.2, 0.2, 0.62, 12), chrome, 0, 0.3, TZ + dz, world); c.rotation.x = Math.PI / 2; add(new THREE.CylinderGeometry(0.06, 0.06, 0.66, 6), M('#40454f'), 0, 0, 0, c, NC); rollers.push({ m: c, k: i }); }
  // vérin de poussée (derrière, côté -x) et vérins de levage
  const jack = grp(0, 0.8, TZ + 0.0);
  add(box(1.6, 0.7, 0.8), M('#d8262c'), 0, 0, 0, jack); add(box(0.3, 1.0, 1.2), steel, -0.95, 0.1, 0, jack);
  const ram = add(new THREE.CylinderGeometry(0.12, 0.12, 1.6, 10), chrome, 0.8, 0, 0, jack, NC); ram.rotation.z = Math.PI / 2;
  const lifts = [];
  for (const [dx, dz] of [[-4, -2.8], [4, -2.8], [-4, 2.8], [4, 2.8]]) { const j = add(new THREE.CylinderGeometry(0.2, 0.2, 0.9, 10), M('#d8262c'), 0, 0.3, 0, world, NC); j.userData.o = [dx, dz]; lifts.push(j); }

  // ---------- chantier et décor ----------
  const cabin = (x, z, col, ry = 0) => { const g = grp(x, 0, z); g.rotation.y = ry; add(box(4.4, 2.3, 2.2), M(col), 0, 1.3, 0, g); add(box(4.6, 0.15, 2.4), M('#dadde2'), 0, 2.5, 0, g, NC); add(box(0.9, 1.6, 0.1), M('#3a4a6a'), 1.2, 1.0, 1.11, g, NC); add(box(1.1, 0.7, 0.1), BAS('#bfe2f2'), -1.0, 1.5, 1.11, g, NC); return g; };
  cabin(14, TZ - 6, '#2f7fb0', 0.15); cabin(38, TZ - 6, '#e2a82a', -0.1);
  for (const [x, z] of [[-2, 5], [-3.2, 6], [30, 2], [34, 3.4], [50, 3]]) K.crate(x, z, { s: 0.9 + r() * 0.4 });
  for (const [x, z] of [[-3.5, 4.5], [18, 2.4], [32, 5]]) K.barrel(x, z, {});
  for (const [x, z] of [[-2.4, 6.8], [12, 6], [26, 5.5], [40, 4]]) K.sack(x, z, {});
  for (const [x, z] of [[-2, -13], [2, -15], [14, -14], [26, -16], [38, -14], [50, -15]]) K.bush(x, z, { s: 1.2 + r() * 0.6, flowers: false });
  for (const [x, z] of [[22, 0], [36, -1], [48, 0]]) K.rock(x, z, { s: 0.4 + r() * 0.4 });
  const cone = (x, z) => { const g = grp(x, 0, z); add(new THREE.ConeGeometry(0.25, 0.7, 10), M('#f06a1e'), 0, 0.35, 0, g, NC); add(box(0.6, 0.06, 0.6), M('#f06a1e'), 0, 0.03, 0, g, NC); add(new THREE.CylinderGeometry(0.17, 0.2, 0.1, 10), M('#f6f6f0'), 0, 0.33, 0, g, NC); };
  const cottage = (x, z, col, roof) => { const g = grp(x, 0, z); add(box(5, 3, 4), M(col), 0, 1.5, 0, g); const rf = add(new THREE.ConeGeometry(3.9, 2, 4), M(roof), 0, 4, 0, g); rf.rotation.y = Math.PI / 4; add(box(0.9, 1.7, 0.1), M('#ffffff'), 0, 0.9, 2.02, g, NC); add(box(1, 0.9, 0.1), BAS('#bfe2f2'), 1.6, 1.8, 2.02, g, NC); return g; };
  cottage(4, -19, '#7ec4d6', '#d8543a'); cottage(18, -21, '#f4d06a', '#3a6a9a'); cottage(34, -22, '#f0a08a', '#4a4a58'); cottage(52, -20, '#9ad0a6', '#c8502e');
  // mât de drapeau sur la dune
  add(new THREE.CylinderGeometry(0.06, 0.08, 7, 6), M('#e8e8ee'), 2, 3.5, -14, world, NC); const flag = add(box(1.5, 0.9, 0.04), M('#d8262c'), 2.8, 6.4, -14, world, NC);

  // piano à roulettes (l'explication) : x = S.px, z = PZ ; clavier tourné vers +z
  const PZ = -1, pg = grp(19, 0, PZ), blk = M('#231f28');
  add(box(1.9, 1.05, 0.8), blk, 0, 0.85, 0, pg); add(box(2.0, 0.09, 0.9), M('#3a3340'), 0, 1.4, 0, pg); add(box(1.9, 0.08, 0.5), M('#f6f2e6'), 0, 1.02, 0.6, pg, NC);
  for (let i = 0; i < 9; i++) add(box(0.08, 0.05, 0.24), blk, -0.8 + i * 0.2, 1.08, 0.66, pg, NC);
  for (const x of [-0.85, 0.85]) add(box(0.14, 0.5, 0.14), blk, x, 0.55, 0.3, pg, NC);
  add(box(1.9, 0.5, 0.1), blk, 0, 0.55, -0.3, pg, NC); add(box(0.6, 0.35, 0.05), M('#3a3340'), 0, 1.7, -0.3, pg, NC);
  const wheels = []; for (const [x, z] of [[-0.85, 0.3], [0.85, 0.3], [-0.85, -0.3], [0.85, -0.3]]) { const w = add(new THREE.CylinderGeometry(0.16, 0.16, 0.12, 10), M('#c9ccd4'), x, 0.16, z, pg, NC); w.rotation.z = Math.PI / 2; wheels.push(w); }
  for (const [x, z, k] of [[21, -3.5, 'crate'], [23, -4.2, 'barrel'], [25.5, -3.6, 'crate'], [28, -3.8, 'sack'], [20, -4.6, 'barrel'], [30, -2.6, 'crate']]) K[k](x, z, {});
  for (let i = 0; i < 5; i++) cone(16 + i * 3.4, -5.6);
  const clouds = [];
  const base_ = (S, f) => {
    const tx = S.tx ?? X0;
    tw.position.x = tx; base.position.y = 1.55; tw.position.y = 0.18 + (S.lift ?? 0); ring.visible = gravelC.visible = true;
    for (const { m, k } of rollers) { let x = tx - 4.2 + ((k * 1.05 + tx * 0.5 + 400) % 9.45); m.position.x = x; m.rotation.y = -(tx * 5); m.position.y = 0.3; }
    jack.position.x = tx - 4.9 - 0.7 * (S.ram ?? 0); ram.scale.y = 0.5 + (S.ram ?? 0); ram.position.x = 0.45 + 0.7 * (S.ram ?? 0);
    const L = S.lift ?? 0; lifts.forEach((j) => { j.position.x = tx + j.userData.o[0]; j.position.z = TZ + j.userData.o[1]; const H = 0.48 + L; j.scale.y = H / 0.9; j.position.y = 0.05 + H / 2; j.visible = L > 0.01; });
    pg.position.x = S.px ?? 19; pg.visible = S.px != null; wheels.forEach((w) => { w.rotation.x = -(S.px ?? 0) * 6; });
    loose.visible = !!S.beam; if (S.beam) loose.position.set(...S.beam);
    flag.rotation.y = 0.4 * Math.sin(f * 0.15); flag.position.x = 2.8 + 0.08 * Math.sin(f * 0.15);
  };
  return { DECK: 0, clouds, state: base_, onLight() {} };
}
