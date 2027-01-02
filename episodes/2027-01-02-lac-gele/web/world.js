// Monde de « Le lac gelé » (Vie quotidienne) : grand lac gelé entouré de neige, sapins, chalet, plaque de glace noire au centre.
// Caméra côté +z (regarde vers -z). Glace : x de -10 à 48, z de -17 à 12. Glace noire et trou en H.
// state : S.sled [x,z,yaw] | S.coil (corde enroulée visible) | S.rope {a:[x,z], b:[x,z], k} (corde lancée) | S.chair [x,z,open] | S.crack 0..1 | S.hole 0..1
//         S.arr 0..1 (flèches du schéma) | S.tab 0..1 (tableau de l'explication : bloc de neige, botte, raquette) | S.sink 0..1
import { propKit } from '../library/props.js';
import { loadModels } from '../models.js';
export const H = [14.5, -4.6];      // le centre du lac (glace noire) : le trou s'ouvre ici
export const TAB = [30, -1];      // tableau de l'explication
export async function buildWorld(ctx) {
  const { THREE, P, world, add, box, toon } = ctx;
  const NC = { cast: false }, M = (c) => toon({ color: c }), BAS = (c) => new THREE.MeshBasicMaterial({ color: c, fog: false });
  const MK = await loadModels(ctx);
  const K = propKit(ctx, { seed: 2027 });
  const r = P.rng(2027);
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const grp = (x, y, z, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const flat = (geo, m, x, y, z) => { const o = add(geo, m, x, y, z, world, NC); o.rotation.x = -Math.PI / 2; return o; };

  // ---------- neige + glace ----------
  const snowC = cv(512, 512, (g, w, h) => { g.fillStyle = '#eef3fa'; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 500; k++) { g.fillStyle = `rgba(${190 + r() * 40 | 0},${205 + r() * 35 | 0},${235 + r() * 20 | 0},0.3)`; g.beginPath(); g.ellipse(r() * w, r() * h, 4 + r() * 14, 2 + r() * 5, r() * 3, 0, 6.3); g.fill(); } });
  flat(new THREE.PlaneGeometry(500, 400), toon({ map: P.tex(snowC, 60, 48) }), 20, -0.04, -40);
  const iceC = cv(1024, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#a6e2f6'); gr.addColorStop(0.5, '#8fd6f0'); gr.addColorStop(1, '#b4e8f8'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 420; k++) { g.fillStyle = k % 2 ? `rgba(70,150,195,${0.16 + r() * 0.18})` : `rgba(240,252,255,${0.22 + r() * 0.3})`; g.beginPath(); g.ellipse(r() * w, r() * h, 6 + r() * 40, 2 + r() * 12, r() * 3, 0, 6.3); g.fill(); }
    g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineWidth = 2.5; for (let k = 0; k < 160; k++) { const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 40, y + (r() - 0.5) * 30, x + 90 + r() * 80, y + (r() - 0.5) * 20); g.stroke(); }
    g.strokeStyle = 'rgba(90,140,170,0.3)'; g.lineWidth = 1.5; for (let k = 0; k < 30; k++) { const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 120, y + (r() - 0.5) * 60); g.stroke(); } });
  { const sh = new THREE.Shape(); sh.moveTo(-10, -12); sh.lineTo(48, -12); sh.lineTo(48, 17); sh.lineTo(-10, 17); sh.closePath();
    const ho = new THREE.Path(); ho.absarc(H[0], -H[1], 1.3, 0, Math.PI * 2, true); sh.holes.push(ho);   // y de la forme = -z du monde
    const geo = new THREE.ShapeGeometry(sh, 24); const uv = geo.attributes.uv, ps = geo.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (ps.getX(i) + 10) / 58, (ps.getY(i) + 12) / 29);
    const ice = add(geo, toon({ map: P.tex(iceC, 1, 1) }), 0, 0.01, 0, world, NC); ice.rotation.x = -Math.PI / 2; }
  // glace noire au centre (plus sombre, plus fine), anneaux pour laisser le trou
  const ring_ = (ri, ro, col, y) => { const o = flat(new THREE.RingGeometry(ri, ro, 40), M(col), H[0], y, H[1]); return o; };
  ring_(1.3, 5.6, '#2f5a78', 0.02); ring_(1.3, 3.8, '#244a66', 0.025);
  const cover = flat(new THREE.CircleGeometry(1.33, 28), M('#244a66'), H[0], 0.03, H[1]);
  // plaques de neige sur la glace + traces du traîneau
  for (let i = 0; i < 90; i++) { const p_ = flat(new THREE.CircleGeometry(0.2 + r() * 0.6, 12), M('#f4fbff'), -8 + r() * 50, 0.015, -8 + r() * 19); p_.scale.set(1.6 + r(), 1, 1); if (Math.hypot(p_.position.x - H[0], p_.position.z - H[1]) < 6.5) p_.visible = false; }
  for (const z of [-0.3, 0.3]) { const t_ = add(box(26, 0.01, 0.05), BAS('#ffffff'), 4, 0.02, z, world, NC); }
  // fissures : rayons autour de H (S.crack)
  const cracks = [];
  for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.2, len = 3.4 + (i % 3) * 1.6, g = grp(H[0], 0.035, H[1]); g.rotation.y = a;
    const seg = add(box(1, 0.012, 0.06 + (i % 2) * 0.03), BAS('#eefaff'), 0.5, 0, 0, g, NC); seg.scale.x = 0.01; cracks.push({ seg, len }); }
  // trou dans la glace : eau noire + bords éclatés
  const hole = grp(H[0], 0.04, H[1]); hole.visible = false;
  const wat = add(new THREE.CircleGeometry(1.32, 28), M('#0b3a55'), H[0], -0.3, H[1], world, NC); wat.rotation.x = -Math.PI / 2;
  for (let i = 0; i < 9; i++) { const a = i * 0.7, sh = add(box(0.5, 0.09, 0.3), M('#f4fbff'), Math.cos(a) * 1.05, 0.02, Math.sin(a) * 1.05, hole, NC); sh.rotation.y = -a + (i % 3) * 0.3; sh.rotation.z = (i % 2 ? 0.25 : -0.2); }

  // ---------- rive : sapins, chalet, talus, rochers ----------
  const fir = (x, z, sc = 1) => { const g = grp(x, 0, z);
    add(new THREE.CylinderGeometry(0.16 * sc, 0.22 * sc, 0.8 * sc, 7), M('#5a3a22'), 0, 0.4 * sc, 0, g);
    for (let i = 0; i < 4; i++) { const rr = (1.5 - i * 0.32) * sc, y = (0.7 + i * 0.95) * sc;
      add(new THREE.ConeGeometry(rr, 1.5 * sc, 9), M(i % 2 ? '#1f7a84' : '#1a6a78'), 0, y + 0.75 * sc, 0, g);
      add(new THREE.ConeGeometry(rr * 0.8, 0.7 * sc, 9), M('#f4f8ff'), 0, y + 1.15 * sc, 0, g, NC); } return g; };
  for (let i = 0; i < 20; i++) fir(-12 + i * 3.9 + r() * 1.5, -19 - r() * 3.5, 0.9 + r() * 0.8);
  for (let i = 0; i < 10; i++) fir(-12 + i * 6.5 + r() * 2, -30 - r() * 6, 1.6 + r() * 1.2);
  for (let i = 0; i < 9; i++) { const b = add(new THREE.SphereGeometry(16 + r() * 8, 14, 10), M(i % 2 ? '#f4f8ff' : '#e2ecf8'), -20 + i * 13, -6, -56, world, NC); b.scale.set(1.6, 0.8, 1); }
  for (let i = 0; i < 6; i++) fir(-13 - r() * 3, -13 + i * 3.6 + r(), 0.9 + r() * 0.8);       // rive de gauche
  for (let i = 0; i < 5; i++) fir(51 + r() * 3, -14 + i * 4 + r() * 1.5, 0.9 + r() * 0.8);       // rive de droite
    // talus de neige au bord de la glace
  for (let i = 0; i < 20; i++) { const b = add(new THREE.SphereGeometry(1.6 + r() * 1.4, 10, 8), M('#f6f9ff'), -10 + i * 3.1, -0.3, -16.2 - r() * 0.6, world, NC); b.scale.set(1.5, 0.55, 0.8); }
  for (let i = 0; i < 6; i++) { const b = add(new THREE.SphereGeometry(1.6 + r() * 1.0, 10, 8), M('#f6f9ff'), -10.6, -0.3, -13 + i * 5, world, NC); b.scale.set(0.8, 0.55, 1.4); }
  MK.put('campagne/building_home_A_blue', -5, 0, -19.5, { yaw: 0, s: 2.0, tint: '#ffd2a0' });
  MK.put('campagne/building_home_B_blue', 36, 0, -20, { yaw: 0, s: 2.0, tint: '#c0dcff' });
  for (const [x, z, s] of [[-8, -14.5, 1.3], [4, -15.4, 1.0], [22, -15.6, 1.6], [42, -15, 1.2], [46, -9, 1.0]]) MK.put(`campagne/rock_single_${'ABCDE'[(x | 0) % 5 < 0 ? 0 : Math.abs(x | 0) % 5]}`, x, 0, z, { s, tint: '#dfe6ee' });
  for (const [x, z] of [[-7, -14], [2, -15], [14, -15.4], [28, -15.5], [40, -14.4]]) { MK.put('campagne/crate_A_small', x, 0, z, { yaw: x * 13 }); }
  MK.put('campagne/barrel', -8.4, 0, -13.6, {}); MK.put('campagne/wheelbarrow', 0.6, 0, -14.6, { yaw: 30 });
  // lanterne sur piquet à la rive
  for (const x of [-3, 24]) { add(box(0.1, 1.6, 0.1), M('#5a3a22'), x, 0.8, -15.6, world, NC); add(box(0.3, 0.3, 0.3), BAS('#ffd98a'), x, 1.7, -15.6, world, NC); }
  // piquets et corde au bord de la glace
  for (let i = 0; i < 6; i++) add(box(0.08, 0.8, 0.08), M('#c8463a'), -9 + i * 1.6, 0.4, 11, world, NC);
  // bancs de neige devant (pour cadrer le bas)
  K.bench && K.bench(-8, 12.4, {});

  // ---------- le traîneau (l'objet clé) : planches, patins, corde enroulée ----------
  const sled = grp(0, 0, 0); sled.visible = false;
  add(box(1.5, 0.08, 0.7), M('#d24a3a'), 0, 0.2, 0, sled); add(box(1.5, 0.04, 0.72), M('#f0c24a'), 0, 0.245, 0, sled, NC);
  for (const z of [-0.3, 0.3]) { add(box(1.7, 0.05, 0.06), M('#3b3f48'), 0, 0.1, z, sled, NC); add(box(0.06, 0.13, 0.06), M('#3b3f48'), -0.6, 0.16, z, sled, NC); add(box(0.06, 0.13, 0.06), M('#3b3f48'), 0.6, 0.16, z, sled, NC);
    const cu = add(new THREE.TorusGeometry(0.1, 0.03, 6, 10, Math.PI), M('#3b3f48'), 0.85, 0.2, z, sled, NC); cu.rotation.z = -Math.PI / 2; }
  const coil = grp(-0.1, 0.3, 0, sled);
  for (let i = 0; i < 4; i++) { const t = add(new THREE.TorusGeometry(0.2 - i * 0.02, 0.05, 8, 20), M(i % 2 ? '#d8b070' : '#c89c58'), 0, i * 0.07, 0, coil, NC); t.rotation.x = Math.PI / 2; }
  add(box(0.3, 0.12, 0.1), M('#d8b070'), 0.25, 0.02, 0.1, coil, NC);
  // corde lancée : segments le long d'un arc
  const rope = []; for (let i = 0; i < 22; i++) rope.push(add(box(0.3, 0.05, 0.05), M('#f0d49a'), 0, 0, 0, world, NC));

  // ---------- la chaise pliante de Théo ----------
  const chair = grp(0, 0, 0); chair.visible = false;
  const seat = add(box(0.55, 0.05, 0.5), M('#e8843a'), 0, 0.45, 0, chair, NC), back = add(box(0.55, 0.5, 0.05), M('#e8843a'), 0, 0.72, -0.24, chair, NC);
  const legs_ = []; for (const [x, z] of [[-0.24, -0.22], [0.24, -0.22], [-0.24, 0.22], [0.24, 0.22]]) legs_.push(add(box(0.04, 0.46, 0.04), M('#c8ccd4'), x, 0.22, z, chair, NC));

  // ---------- tableau d'explication : blocs de neige, botte vs raquette, flèches ----------
  const tab = grp(TAB[0], 0, TAB[1]); tab.visible = false;
  const blkL = add(box(1.0, 0.5, 1.3), M('#f4f8ff'), -0.6, 0.25, 1.6, tab), blkR = add(box(1.0, 0.5, 1.3), M('#f4f8ff'), 0.6, 0.25, 1.6, tab);
  const boot = grp(-0.6, 0.5, 1.6, tab); add(box(0.32, 0.4, 0.5), M('#3b2f2a'), 0, 0.2, 0, boot); add(box(0.34, 0.08, 0.56), M('#5a4a42'), 0, 0.02, 0.02, boot, NC);
  const shoe = grp(0.6, 0.5, 1.6, tab); const fr = add(new THREE.TorusGeometry(0.34, 0.04, 6, 24), M('#8a5a32'), 0, 0.02, 0, shoe, NC); fr.rotation.x = Math.PI / 2; fr.scale.set(1, 1.5, 1);
  const net = add(new THREE.CircleGeometry(0.33, 20), M('#c8a468'), 0, 0.03, 0, shoe, NC); net.rotation.x = -Math.PI / 2; net.scale.set(1, 1.5, 1);
  add(box(0.3, 0.38, 0.45), M('#3b2f2a'), 0, 0.22, 0, shoe);
  const arrow = (col, s = 1) => { const g = new THREE.Group(); add(box(0.1 * s, 0.6 * s, 0.1 * s), BAS(col), 0, 0.3 * s, 0, g, NC); const c = add(new THREE.ConeGeometry(0.2 * s, 0.34 * s, 8), BAS(col), 0, -0.05 * s, 0, g, NC); c.rotation.x = Math.PI; world.add(g); g.visible = false; return g; };
  const arrBig = [arrow('#2a72ff', 1.0), arrow('#2a72ff', 1.0)], arrSm = []; for (let i = 0; i < 9; i++) arrSm.push(arrow('#4f9bff', 0.75));
  // ---------- clouds ----------
  const clouds = [];
  const state = (S, f) => {
    sled.visible = !!S.sled; if (S.sled) { sled.position.set(S.sled[0], 0.02, S.sled[1]); sled.rotation.y = S.sled[2] || 0; } coil.visible = !!S.coil || true;
    chair.visible = !!S.chair; if (S.chair) { const o = Math.max(0.05, S.chair[2] ?? 1); chair.position.set(S.chair[0], 0.02, S.chair[1]); chair.rotation.y = 0.3; chair.scale.set(1, o, 1); }
    const c = S.crack ?? 0; cracks.forEach((k, i) => { const u = Math.max(0, Math.min(1, c * 1.15 - i * 0.04)); k.seg.scale.x = Math.max(0.01, k.len * u); k.seg.position.x = k.seg.scale.x / 2; });
    const h = S.hole ?? 0; hole.visible = h > 0.01; cover.visible = h < 0.01; hole.children.forEach((m) => { m.visible = h > 0.2; });
    // corde lancée
    const R = S.rope; rope.forEach((s, i) => { s.visible = !!R; if (!R) return; const n = rope.length, t0 = i / n, t1 = (i + 1) / n, k = R.k;
      const P_ = (t) => { const u = Math.min(t, k), x = R.a[0] + (R.b[0] - R.a[0]) * u / Math.max(k, 0.001) * (k >= 1 ? 1 : k), z = R.a[1] + (R.b[1] - R.a[1]) * u, yy = 0.5 * Math.sin(Math.min(1, u * 1.0) * Math.PI) * (1 - (R.down ?? 0)) + 0.06; return [R.a[0] + (R.b[0] - R.a[0]) * u, yy, R.a[1] + (R.b[1] - R.a[1]) * u]; };
      const A = P_(t0 * k), B = P_(t1 * k); s.position.set((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2); const dx = B[0] - A[0], dy = B[1] - A[1], dz = B[2] - A[2]; const L = Math.hypot(dx, dy, dz) || 0.001;
      s.scale.x = L / 0.3; s.rotation.set(0, -Math.atan2(dz, dx), Math.atan2(dy, Math.hypot(dx, dz)), 'YZX'); });
    // tableau d'explication
    const T = S.tab ?? 0; tab.visible = T > 0; blkL.visible = blkR.visible = boot.visible = shoe.visible = !!S.blocks; const sink = S.sink ?? 0;
    boot.position.y = 0.5 - 0.34 * sink; shoe.position.y = 0.5 - 0.04 * sink;
    const a = S.arr ?? 0, pul = 1 + 0.06 * Math.sin(f * 0.5), sm_ = S.arrSm ?? 1;
    arrBig.forEach((g, i) => { g.visible = a > 0.01; g.position.set(TAB[0] - 1.3 - 0.17 + i * 0.34, 0.22 * a + 0.08, TAB[1] - 0.3); g.scale.setScalar(a * pul); });
    arrSm.forEach((g, i) => { g.visible = a > 0.01 && sm_ > 0.01; g.position.set(TAB[0] + 0.3 + i * 0.2, 0.17 * a + 0.5, TAB[1] + 0.05); g.scale.setScalar(a * sm_); });
  };
  return { DECK: 0, clouds, state, onLight() {} };
}
