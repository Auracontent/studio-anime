// Monde de « La coupole de Florence » (Histoire vraie). Un seul monde, plusieurs plateaux :
//  - le tambour de la cathédrale (origine) : chemin de ronde octogonal à y = 0, trou central (rayon RIN), dôme qui se bâtit anneau par anneau, ville de Florence tout en bas (y = -40) ;
//  - plateaux : forêt rasée (x=300), mur d'épi (x=500, plant + explication), cabestan à bœufs (x=700), place des enfants (x=900), intérieur du dôme (x=1100), anneaux empilés (x=1300).
// Animé par S : rings (0..NR, anneaux posés), lantern, scaf, bird, brick, lock, block, ox, stack, chairs, pile, arr (flèches), kidsRing.
import { loadModels } from '../models.js';
export const DECK = 0;
export const NR = 14, RIN = 7.5, ROUT = 11.8, HD = 11, TH = 1.25;
export const domeAt = (t) => { const a = Math.max(0, Math.min(1, t)) * TH; return { y: HD * Math.sin(a), r: RIN * Math.cos(a) }; };
export const PL = { forest: [300, 0, 0], wall: [500, 0, 0], mach: [700, 0, 0], ronde: [900, 0, 0], inter: [1100, 0, 0], stack: [1300, 0, 0] };
export const INT_Y = 12, DEPTH = 24;   // le dôme intérieur est posé à 12 m au-dessus du sol de la nef
export async function buildWorld(ctx) {
  const { THREE, P, scene, world, add, box, toon } = ctx;
  const NC = { cast: false };
  const MK = await loadModels(ctx);
  const M = (c, o = {}) => toon({ color: c, ...o });
  const BAS = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
  const DS = THREE.DoubleSide, UP = new THREE.Vector3(0, 1, 0);
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const grp = (x, y, z, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const cyl = (rt, rb, h, mat, x, y, z, parent, seg = 14, o = {}) => add(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z, parent, o);
  const sph = (r, mat, x, y, z, parent, o = {}) => add(new THREE.SphereGeometry(r, 12, 9), mat, x, y, z, parent, o);
  const rr = P.rng(1420);
  const sm = (t) => t * t * (3 - 2 * t), cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), k = (v, d = 0) => (v === undefined || v === null ? d : v);
  const vis = (o, on) => { o.visible = !!on; };

  // ---------------- textures ----------------
  const BR = ['#d9683a', '#c8512e', '#e07a45', '#b8452a', '#e58a50', '#cf5c36', '#a63c26'];
  const herring = cv(256, 256, (g) => {   // briques en épi : motif de 4 x 4 unités, brique = 2 x 1
    const u = 64; g.fillStyle = '#4a2a24'; g.fillRect(0, 0, 256, 256);
    const brick = (x, y, w, h, i) => { for (const [dx, dy] of [[0, 0], [-256, 0], [256, 0], [0, -256], [0, 256], [-256, -256], [256, 256], [-256, 256], [256, -256]]) {
      const X = x * u + dx, Y = y * u + dy; if (X > 256 || Y > 256 || X + w * u < 0 || Y + h * u < 0) continue;
      g.fillStyle = BR[i % BR.length]; g.beginPath(); g.roundRect(X + 3, Y + 3, w * u - 6, h * u - 6, 6); g.fill();
      g.fillStyle = 'rgba(255,230,190,0.28)'; g.fillRect(X + 6, Y + 6, w * u - 12, 7); g.fillStyle = 'rgba(60,20,10,0.22)'; g.fillRect(X + 6, Y + h * u - 12, w * u - 12, 6); } };
    let n = 0; for (let a = -8; a <= 8; a++) for (let b = -8; b <= 8; b++) { const i = a + 2 * b, j = a - 2 * b; if (((i % 4) + 4) % 4 !== 0 && false) continue;
      const hx = a + 2 * b, hy = a - 2 * b; if (((hx - hy) % 4 + 4) % 4 !== 0) continue; if (((hx + hy) % 2 + 2) % 2) continue;
      brick(((hx % 4) + 4) % 4, ((hy % 4) + 4) % 4, 2, 1, n++); brick((((hx + 2) % 4) + 4) % 4, (((hy - 1) % 4) + 4) % 4, 1, 2, n++); }
  });
  const plain = cv(256, 256, (g) => {   // appareil en rangs réguliers (le tambour intérieur)
    g.fillStyle = '#5a3a30'; g.fillRect(0, 0, 256, 256);
    for (let r_ = 0; r_ < 8; r_++) for (let c = 0; c < 4; c++) { g.fillStyle = BR[(r_ * 3 + c) % BR.length]; g.fillRect(c * 64 + (r_ % 2) * 32 + 2, r_ * 32 + 2, 60, 28); }
  });
  const plaster = cv(256, 256, (g) => {
    g.fillStyle = '#efe2c4'; g.fillRect(0, 0, 256, 256);
    for (let r_ = 0; r_ < 8; r_++) { g.fillStyle = r_ % 2 ? '#e6d6b2' : '#f4e9d0'; g.fillRect(0, r_ * 32, 256, 30); g.fillStyle = 'rgba(140,110,70,0.35)'; g.fillRect(0, r_ * 32 + 30, 256, 2); }
    for (let n = 0; n < 90; n++) { g.fillStyle = 'rgba(150,120,80,0.14)'; g.fillRect(rr() * 256, rr() * 256, 4 + rr() * 26, 2 + rr() * 3); }
  });
  const slabs = cv(256, 256, (g) => {
    g.fillStyle = '#b9ab92'; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#cbbd9f' : '#d6c8aa'; g.fillRect(i * 64 + 2, j * 64 + 2, 60, 60); }
    for (let n = 0; n < 120; n++) { g.fillStyle = 'rgba(90,70,50,0.12)'; g.fillRect(rr() * 256, rr() * 256, 3 + rr() * 14, 2); }
  });
  const checker = cv(256, 256, (g) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#c4573f' : '#f1e7d2'; g.fillRect(i * 64, j * 64, 64, 64); } });
  const wood = cv(128, 128, (g) => { g.fillStyle = '#b07c4c'; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#a06f42' : '#bb8856'; g.fillRect(0, i * 32, 128, 30); g.fillStyle = 'rgba(70,40,20,0.5)'; g.fillRect(0, i * 32 + 30, 128, 2); } for (let n = 0; n < 40; n++) { g.fillStyle = 'rgba(80,50,25,0.25)'; g.fillRect(rr() * 128, rr() * 128, 10 + rr() * 30, 1.5); } });
  const ochre = cv(256, 256, (g) => { g.fillStyle = '#d8b27a'; g.fillRect(0, 0, 256, 256); for (let n = 0; n < 500; n++) { g.fillStyle = `rgba(${150 + rr() * 60 | 0},${100 + rr() * 50 | 0},${50 + rr() * 30 | 0},0.18)`; g.fillRect(rr() * 256, rr() * 256, 4 + rr() * 20, 2 + rr() * 4); } });
  const terra = cv(256, 256, (g) => { g.fillStyle = '#c98a5e'; g.fillRect(0, 0, 256, 256); for (let n = 0; n < 500; n++) { g.fillStyle = `rgba(${170 + rr() * 50 | 0},${100 + rr() * 50 | 0},${60 + rr() * 30 | 0},0.2)`; g.fillRect(rr() * 256, rr() * 256, 4 + rr() * 22, 2 + rr() * 4); } });
  const tex = (c, rx, ry) => P.tex(c, rx, ry);
  const stripesC = cv(64, 256, (g) => { for (let j = 0; j < 8; j++) { g.fillStyle = j % 2 ? '#f1e7d2' : '#4f9a6a'; g.fillRect(0, j * 32, 64, 32); } });   // campanile : marbre blanc et vert (touche)
  const lockC = cv(512, 512, (g) => { g.strokeStyle = '#ffd23a'; g.lineWidth = 16; g.lineJoin = 'round'; g.lineCap = 'round'; for (let r_ = 0; r_ < 5; r_++) { g.beginPath(); for (let i = 0; i <= 6; i++) { const x = i * 85, y = 40 + r_ * 100 + (i % 2 ? 40 : -10); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } });

  // ---------------- géométries utiles ----------------
  const octPts = (r, y) => Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2; return [r * Math.sin(a), y, r * Math.cos(a)]; });
  const flatRing = (rIn, rOut, y, uvS = 0.16) => { const A = octPts(rIn, y), B = octPts(rOut, y), pos = [], uv = [], idx = [];
    for (let i = 0; i < 8; i++) { const j = (i + 1) % 8, q = [A[i], A[j], B[j], B[i]], b = pos.length / 3; for (const p of q) { pos.push(...p); uv.push(p[0] * uvS, p[2] * uvS); } idx.push(b, b + 1, b + 2, b, b + 2, b + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; };
  const oct = (rt, rb, h) => new THREE.CylinderGeometry(rt, rb, h, 8, 1, true);

  // ================= le tambour (chemin de ronde, parapet, murs, trou) =================
  const walk = add(flatRing(RIN, ROUT, 0), toon({ map: tex(slabs, 1, 1), side: DS }), 0, 0, 0, world, NC);
  add(flatRing(RIN - 0.05, RIN + 0.9, 0.02, 0.5), toon({ color: '#e6dcc4', side: DS }), 0, 0, 0, world, NC);                          // liseré clair au bord du vide
  const apo = ROUT * Math.cos(Math.PI / 8);
  add(oct(ROUT, ROUT, 0.3), toon({ map: tex(plaster, 22, 1), side: DS }), 0, 0.15, 0, world);
  add(flatRing(ROUT - 0.5, ROUT, 0.3), toon({ color: '#f1e7d2', side: DS }), 0, 0, 0, world, NC);
  add(oct(ROUT, ROUT, DEPTH), toon({ map: tex(plaster, 20, 6), side: DS }), 0, -DEPTH / 2, 0, world);
  for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * Math.PI * 2; for (const dy of []) { const w = add(new THREE.CircleGeometry(1.5, 20), M('#27304a'), (apo + 0.05) * Math.sin(a), dy, (apo + 0.05) * Math.cos(a), world, NC); w.rotation.y = a; add(new THREE.RingGeometry(1.5, 1.9, 20), M('#f4ecd8'), (apo + 0.06) * Math.sin(a), dy, (apo + 0.06) * Math.cos(a), world, NC).rotation.y = a; } }
  add(oct(RIN, RIN, DEPTH), toon({ map: tex(plain, 10, 6), color: '#a08878', side: DS }), 0, -DEPTH / 2, 0, world, NC);
  add(flatRing(0, RIN, -DEPTH, 0.2), toon({ map: tex(checker, 3, 3), side: DS }), 0, 0, 0, world, NC);
  // l'en-dessous : la nef, le campanile, la ville (tout en bas)
  const ground = add(new THREE.PlaneGeometry(1400, 1400), toon({ map: tex(terra, 70, 70) }), 0, -DEPTH - 0.2, 0, world, NC); ground.rotation.x = -Math.PI / 2;
  const river = add(new THREE.PlaneGeometry(900, 26), M('#5d9ec0'), 0, -DEPTH - 0.1, -85, world, NC); river.rotation.x = -Math.PI / 2;
  add(box(18, 11, 54), toon({ map: tex(plaster, 6, 2) }), 0, -DEPTH + 5.5, 33, world);                                                       // nef
  const roof = add(box(20, 1.2, 56), M('#c4503a'), 0, -DEPTH + 12, 33, world); const roof2 = roof.clone(); roof.rotation.z = 0.25; roof.position.set(-4.7, -DEPTH + 10.6, 33);
  roof2.rotation.z = -0.25; roof2.position.set(4.7, -DEPTH + 10.6, 33); world.add(roof2);
  add(box(20, 9, 20), toon({ map: tex(plaster, 6, 2) }), 0, -DEPTH + 4.5, 8, world);
  add(new THREE.BoxGeometry(5, 26, 5), toon({ map: tex(stripesC, 1, 4) }), -26, -DEPTH + 13, 14, world);                                     // campanile
  add(box(5.4, 1, 5.4), M('#c4503a'), -26, -DEPTH + 26.4, 14, world);
  const houses = ['building_home_A_blue', 'building_home_B_blue', 'building_tavern_blue', 'building_market_blue', 'building_church_blue', 'building_tower_A_blue'];
  for (let i = 0; i < 70; i++) { const a = rr() * Math.PI * 2, d = 38 + rr() * 150, x = d * Math.sin(a), z = d * Math.cos(a) + 10; if (Math.abs(x) < 26 && z > -4 && z < 72) continue; if (z < -70 && z > -100) continue;
    MK.put('campagne/' + houses[Math.floor(rr() * houses.length)], x, -DEPTH, z, { yaw: Math.floor(rr() * 4) * 90, s: 4 + rr() * 3, tint: ['#e8a070', '#f0c890', '#e08a5a', '#f2dcb0'][i % 4] }); }
  for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.28 + 0.3; MK.put('campagne/hills_' + 'ABC'[i % 3] + '_trees', 330 * Math.sin(a), -DEPTH, 330 * Math.cos(a), { s: 22, tint: '#d9b274' }); }

  // ================= le dôme : anneaux de briques en épi =================
  function buildDome(parent, { inside = false } = {}) {
    const R = [];
    for (let i = 0; i < NR; i++) {
      const a = domeAt(i / NR), b = domeAt((i + 1) / NR), h = b.y - a.y, g = grp(0, a.y, 0, parent), sl = Math.hypot(h, a.r - b.r), rm = (a.r + b.r) / 2;
      const rep = (c, ru, rv) => tex(c, ru, rv);
      const out = add(oct(b.r, a.r, h), toon({ map: rep(herring, (rm * 6.12) / 1.5, sl / 1.5), side: DS }), 0, h / 2, 0, g, NC);
      const inn = add(oct(b.r - 0.8, a.r - 0.8, h), toon({ map: rep(plain, (rm * 6.12) / 2.2, sl / 2.2), color: '#ffe8d0', side: DS }), 0, h / 2, 0, g, NC);
      const cap = add(flatRing(b.r - 0.8, b.r, h), toon({ color: '#f0e6d0', side: DS }), 0, 0, 0, g, NC);
      const ribs = [];
      for (let c = 0; c < 8; c++) { const th = (c / 8) * Math.PI * 2, v = new THREE.Vector3((b.r - a.r) * Math.sin(th), h, (b.r - a.r) * Math.cos(th)); const L = v.length();
        const rb = add(box(0.34, L, 0.34), M('#f4ecda'), ((a.r + b.r) / 2) * Math.sin(th), h / 2, ((a.r + b.r) / 2) * Math.cos(th), g, NC); rb.quaternion.setFromUnitVectors(UP, v.normalize()); ribs.push(rb); }
      R.push({ g, h, a, b });
    }
    // la lanterne
    const top = domeAt(1), L = grp(0, top.y, 0, parent);
    add(oct(top.r + 0.1, top.r + 0.1, 0.5), toon({ color: '#f1e7d2', side: DS }), 0, 0.2, 0, L, NC);
    add(flatRing(0, top.r + 0.1, 0.45), toon({ color: '#f1e7d2', side: DS }), 0, 0, 0, L, NC);
    for (let c = 0; c < 8; c++) { const th = (c / 8) * 6.28; cyl(0.12, 0.12, 2.2, M('#f4ecda'), 1.45 * Math.sin(th), 1.5, 1.45 * Math.cos(th), L, 8); }
    cyl(1.55, 1.55, 0.25, M('#f1e7d2'), 0, 2.7, 0, L, 8); cyl(0.05, 1.5, 1.6, M('#c4503a'), 0, 3.6, 0, L, 8);
    sph(0.45, M('#f2c230'), 0, 4.6, 0, L); cyl(0.05, 0.05, 1.0, M('#f2c230'), 0, 5.2, 0, L, 6);
    L.visible = false;
    return { R, L };
  }
  const D = buildDome(world);
  // la planche de travail qui suit l'anneau du dessus, avec ses poteaux, des briques, une auge, un seau
  const plank = grp(0, 0, 0);
  add(box(2.3, 0.16, 3.6), toon({ map: tex(wood, 2, 3) }), 0.9, 0, 0, plank);
  const posts = [-1.3, 1.3].map((z) => cyl(0.07, 0.07, 1, M('#7a5130'), 1.4, -0.5, z, plank, 6));
  add(box(0.5, 0.18, 0.3), M('#d9683a'), 1.5, 0.17, 1.3, plank); add(box(0.5, 0.18, 0.3), M('#c8512e'), 1.5, 0.35, 1.3, plank);
  cyl(0.28, 0.22, 0.4, M('#8a6a4a'), 1.5, 0.28, -1.2, plank, 10);
  // la planche d'accès : un chemin incliné le long du dôme (les ouvriers qui grimpent)
  const ladder = grp(0, 0, 0), rails = [-0.35, 0.35].map((z) => cyl(0.05, 0.05, 1, M('#8a5e38'), 0, 0, z, ladder, 6, NC)), rungs = Array.from({ length: 12 }, () => add(box(0.06, 0.06, 0.8), M('#a8764a'), 0, 0, 0, ladder, NC));
  // 45 m
  const lab = add(new THREE.PlaneGeometry(7, 2.6), new THREE.MeshBasicMaterial({ map: tex(cv(512, 190, (g, w, h) => { g.font = '900 150px Montserrat, "DejaVu Sans", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 16; g.strokeStyle = '#271925'; g.strokeText('45 m', w / 2, h / 2); g.fillStyle = '#ffd23a'; g.fillText('45 m', w / 2, h / 2); }), 1, 1), transparent: true, depthWrite: false }), 0, 0.8, 0, world, NC); lab.rotation.x = -Math.PI / 2; lab.userData.ndSkip = true; lab.visible = false;

  // ================= décor du chemin de ronde =================
  const SP = (a, r) => [r * Math.sin((a * Math.PI) / 180), r * Math.cos((a * Math.PI) / 180)];
  const dress = [['donjon/barrel_large', 150, 10, 1.2], ['donjon/barrel_large', 155, 10.4, 1.2], ['campagne/crate_A_big', 190, 10.2, 1.5], ['campagne/crate_B_big', 200, 9.6, 1.5], ['campagne/sack', 210, 10.6, 1.4],
    ['donjon/crates_stacked', 235, 10.2, 1.4], ['donjon/barrel_small', 245, 10, 1.3], ['campagne/sack', 250, 9.5, 1.5], ['donjon/box_stacked', 20, 10.2, 1.4], ['campagne/crate_A_small', 35, 10.6, 1.6], ['donjon/barrel_large', 40, 10, 1.2],
    ['campagne/sack', 125, 9.8, 1.4], ['campagne/crate_long_A', 60, 10.4, 1.3], ['donjon/barrel_small', 350, 10, 1.3], ['donjon/crates_stacked', 5, 10.2, 1.3], ['donjon/torch_lit', 75, 11.2, 2.2], ['donjon/torch_lit', 105, 11.2, 2.2]];
  dress.forEach(([n, a, r, s], i) => { const [x, z] = SP(a, r); MK.put(n, x, 0, z, { yaw: i * 47, s }); });
  for (const [a, c] of [[270, 'yellow'], [180, 'red'], [0, 'yellow']]) { const [x, z] = SP(a, 11.3); cyl(0.07, 0.07, 3.6, M('#7a5130'), x, 1.8, z, world, 6, NC); MK.put('campagne/flag_' + c, x, 2.0, z, { s: 1.6 }); }
  // grue à bras : le mât, le bras qui dépasse du tambour, la poulie, la corde et le bloc
  const HOIST = [-11.0, 0, 0];
  cyl(0.18, 0.22, 7, M('#7a5130'), -10.2, 3.5, 0, world, 7); add(box(5.2, 0.28, 0.28), M('#7a5130'), -12.3, 6.7, 0, world); add(box(0.2, 3.2, 0.2), M('#7a5130'), -11.0, 5.2, 0).rotation.z = 0.7;
  const pulley = cyl(0.4, 0.4, 0.2, M('#6b5a48'), -14.5, 6.5, 0, world, 12, NC); pulley.rotation.x = Math.PI / 2;
  const rope = cyl(0.045, 0.045, 1, M('#d8c08a'), -14.5, 3, 0, world, 5, NC);
  const block = grp(-14.5, -DEPTH, 0); add(box(1.5, 1.2, 1.4), toon({ map: tex(plaster, 1, 1), color: '#b8aa94' }), 0, -0.9, 0, block); add(box(0.1, 0.5, 0.1), M('#d8c08a'), 0, -0.1, 0, block);
  // tas de briques : « des millions »
  const heap = new THREE.InstancedMesh(new THREE.BoxGeometry(0.5, 0.25, 0.26), toon({ color: '#ffffff' }), 1800); heap.castShadow = true; heap.receiveShadow = true;
  { const m4 = new THREE.Matrix4(), col = new THREE.Color(); const q = new THREE.Quaternion(), e = new THREE.Euler();
    for (let i = 0; i < 1800; i++) { const ang = rr() * 6.28, rad = Math.pow(rr(), 0.55) * 4.4, h = Math.max(0, 3.2 * (1 - rad / 4.4)) * (0.4 + rr() * 0.6);
      e.set((rr() - 0.5) * 0.4, rr() * 6.28, (rr() - 0.5) * 0.4); q.setFromEuler(e); m4.compose(new THREE.Vector3(rad * Math.cos(ang), h + 0.13, rad * Math.sin(ang)), q, new THREE.Vector3(1, 1, 1)); heap.setMatrixAt(i, m4); heap.setColorAt(i, col.set(BR[i % BR.length])); }
    heap.position.set(-3.2, 0, 7.0); heap.scale.set(0.8, 0.8, 0.8); world.add(heap); heap.visible = false; }
  // échafaudage qui s'écroule : tour de poutres qui penche et tombe dans le trou
  const scaf = grp(RIN + 0.9, 0, -3.2);
  for (const [x, z] of [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]]) add(box(0.14, 8, 0.14), M('#8a5e38'), x, 4, z, scaf);
  for (let y = 1; y <= 7; y += 2) { add(box(1.2, 0.12, 0.12), M('#a8764a'), 0, y, 0.5, scaf); add(box(1.2, 0.12, 0.12), M('#a8764a'), 0, y, -0.5, scaf); const d = add(box(0.1, 1.5, 0.1), M('#7a5130'), 0, y + 1, 0.55, scaf); d.rotation.z = 0.7; }
  add(box(1.6, 0.14, 1.6), toon({ map: tex(wood, 2, 2) }), 0, 8, 0, scaf);
  // un oiseau
  const bird = grp(0, 0, 0); sph(0.22, M('#f2c230'), 0, 0, 0, bird, NC); sph(0.14, M('#f2c230'), 0.2, 0.1, 0, bird, NC); add(new THREE.ConeGeometry(0.06, 0.16, 6), M('#e8803a'), 0.36, 0.08, 0, bird, NC).rotation.z = -Math.PI / 2;
  const wingL = add(box(0.3, 0.03, 0.4), M('#e8a82a'), -0.02, 0.1, 0.25, bird, NC), wingR = add(box(0.3, 0.03, 0.4), M('#e8a82a'), -0.02, 0.1, -0.25, bird, NC); bird.visible = false;
  // chaises des experts (modèles 3D)
  const CHAIRS = [[8.6, 3.6, -75], [9.6, 1.4, -85], [9.4, -2.0, -95]], chairs = CHAIRS.map(([x, z, yw]) => { const g = grp(x, 0, z); g.rotation.y = (yw * Math.PI) / 180; const m = MK.put('donjon/chair', 0, 0, 0, { s: 1.5, yaw: 0 }); try { g.add(m); } catch (e) { /* put l'a déjà posé */ } return { g, m }; });

  // ================= plateau : forêt rasée =================
  const FO = PL.forest;
  const fg = add(new THREE.CircleGeometry(60, 28), toon({ map: tex(ochre, 12, 12) }), FO[0], 0, FO[2], world, NC); fg.rotation.x = -Math.PI / 2;
  for (let i = 0; i < 46; i++) { const a = rr() * 6.28, d = 2 + rr() * 38, x = FO[0] + d * Math.cos(a), z = FO[2] - 3 - Math.abs(d * Math.sin(a)) * 0.9, h = 0.3 + rr() * 0.4; cyl(0.45 + rr() * 0.3, 0.55 + rr() * 0.3, h, M('#9a6a3e'), x, h / 2, z, world, 9); cyl(0.4, 0.4, 0.04, M('#d8b27a'), x, h + 0.01, z, world, 9, NC); }
  for (const [x, z, ry] of [[-2.6, -3, 0.3], [2.4, -4, -0.5], [0.2, -6.5, 0.1]]) { const l = cyl(0.5, 0.5, 4.2, M('#8a5e38'), FO[0] + x, 0.5, FO[2] + z, world, 9); l.rotation.z = Math.PI / 2; l.rotation.y = ry; cyl(0.42, 0.42, 0.05, M('#d8b27a'), FO[0] + x + 2.1 * Math.cos(ry), 0.5, FO[2] + z - 2.1 * Math.sin(ry), world, 9, NC).rotation.z = Math.PI / 2; }
  for (const [x, z] of [[14, -22], [-17, -26], [24, -34]]) MK.put('campagne/tree_single_A_cut', FO[0] + x, 0, FO[2] + z, { s: 3.4, tint: '#e8c27a' });
  for (const [x, z, p] of [[-9, -16, 'A'], [12, -12, 'B']]) MK.put('campagne/tree_single_' + p, FO[0] + x, 0, FO[2] + z, { s: 3, tint: '#e0b060' });
  MK.put('campagne/hills_A', FO[0] - 20, 0, FO[2] - 70, { s: 18, tint: '#d9b274' }); MK.put('campagne/hills_B', FO[0] + 40, 0, FO[2] - 80, { s: 18, tint: '#d9b274' });
  for (const [x, z] of [[-5, -1], [5, 0.5]]) MK.put('campagne/sack', FO[0] + x, 0, FO[2] + z, { s: 1.4 }); MK.put('campagne/wheelbarrow', FO[0] + 8, 0, FO[2] - 4, { s: 1.6, yaw: 30 });

  // ================= plateau : mur d'épi (le plant) =================
  const WA = PL.wall;
  const wg = add(new THREE.PlaneGeometry(80, 60), toon({ map: tex(terra, 16, 12) }), WA[0], -0.02, WA[2] - 10, world, NC); wg.rotation.x = -Math.PI / 2;
  add(box(8, 3.0, 0.9), toon({ map: tex(herring, 8 / 1.2 * 0.8, 3.0 / 1.2 * 0.8) }), WA[0], 1.5, WA[2] - 0.55, world, NC);      // le mur
  const lockMat = new THREE.MeshBasicMaterial({ map: tex(lockC, 3, 3), transparent: true, opacity: 0, depthWrite: false }); lockMat.map.wrapS = lockMat.map.wrapT = THREE.RepeatWrapping;
  const lockPlane = add(new THREE.PlaneGeometry(8, 3.0), lockMat, WA[0], 1.5, WA[2] - 0.08, world, NC); lockPlane.userData.ndSkip = true; lockPlane.renderOrder = 4;
  const nb = grp(WA[0] + 1.2, 5.4, WA[2] - 0.2); add(box(0.9, 0.34, 0.34), M('#e07a45'), 0, 0, 0, nb); add(box(0.8, 0.07, 0.3), M('#ffd7b0'), 0, 0.14, 0, nb); nb.visible = false;
  const hand = grp(0, 0, 0); add(box(1.3, 0.34, 0.34), M('#d63a2e'), 0.9, 0.05, 0, hand); sph(0.2, M('#e8b890'), 0.1, 0, 0, hand); hand.visible = false;
  for (const [x, z] of [[-2.8, 1.4], [3.2, 1.8]]) { cyl(0.4, 0.32, 0.55, M('#8a6a4a'), WA[0] + x, 0.28, WA[2] + z, world, 10); }
  for (let i = 0; i < 5; i++) add(box(0.9, 0.34, 0.34), M(BR[i]), WA[0] - 3.2 + (i % 3) * 0.95, 0.17 + Math.floor(i / 3) * 0.35, WA[2] + 2.0, world);
  MK.put('donjon/barrel_large', WA[0] + 5.2, 0, WA[2] + 0.6, { s: 1.3 }); MK.put('campagne/crate_A_big', WA[0] - 5.4, 0, WA[2] + 0.8, { s: 1.5 }); MK.put('campagne/sack', WA[0] - 4.6, 0, WA[2] + 1.8, { s: 1.4 });
  for (const [x, z] of [[-14, -14], [-8, -18], [9, -16], [15, -12], [0, -24]]) MK.put('campagne/building_home_A_blue', WA[0] + x, 0, WA[2] + z, { s: 4, tint: '#e8a070', yaw: x * 7 });

  // ================= plateau : cabestan à bœufs =================
  const MA = PL.mach, MG = add(new THREE.CircleGeometry(40, 26), toon({ map: tex(ochre, 10, 10) }), MA[0], 0, MA[2], world, NC); MG.rotation.x = -Math.PI / 2;
  cyl(0.3, 0.38, 6, M('#7a5130'), MA[0], 3, MA[2], world, 8); const drum = cyl(0.8, 0.8, 1.2, toon({ map: tex(wood, 2, 1) }), MA[0], 3.6, MA[2], world, 12);
  const arm = grp(MA[0], 1.5, MA[2]); add(box(8.6, 0.3, 0.34), M('#8a5e38'), 0, 0, 0, arm); add(box(0.3, 0.4, 0.4), M('#4a4a52'), 3.6, -0.1, 0, arm); add(box(0.3, 0.4, 0.4), M('#4a4a52'), -3.6, -0.1, 0, arm);
  const mastX = MA[0] + 7; for (const z of [-0.9, 0.9]) { const p = cyl(0.18, 0.22, 11, M('#7a5130'), mastX, 5.5, MA[2] + z, world, 7); p.rotation.z = 0.12; }
  add(box(0.2, 0.2, 2.2), M('#7a5130'), mastX - 0.6, 10.9, MA[2], world); const mp = cyl(0.5, 0.5, 0.25, M('#6b5a48'), mastX - 0.65, 10.6, MA[2], world, 12, NC); mp.rotation.x = Math.PI / 2;
  const mrope1 = cyl(0.05, 0.05, 1, M('#d8c08a'), 0, 0, 0, world, 5, NC), mrope2 = cyl(0.05, 0.05, 1, M('#d8c08a'), 0, 0, 0, world, 5, NC);
  const mblock = grp(mastX - 1.25, 1, MA[2]); add(box(1.4, 1.1, 1.3), toon({ map: tex(plaster, 1, 1), color: '#b8aa94' }), 0, -0.55, 0, mblock);
  const mkOx = (c, c2) => { const g = new THREE.Group(); world.add(g); const body = add(box(1.9, 1.0, 0.8), M(c), 0, 1.35, 0, g); add(box(0.5, 0.5, 0.44), M(c), 1.2, 1.55, 0, g); add(box(0.3, 0.28, 0.36), M(c2), 1.5, 1.4, 0, g);
    add(box(0.9, 0.6, 0.82), M(c2), -0.2, 1.4, 0, g); for (const z of [-0.26, 0.26]) { const h = add(new THREE.ConeGeometry(0.07, 0.4, 6), M('#f1e7d2'), 1.2, 1.9, z * 1.4, g, NC); h.rotation.x = z > 0 ? -0.8 : 0.8; }
    const legs = [[0.65, 0.3], [0.65, -0.3], [-0.65, 0.3], [-0.65, -0.3]].map(([x, z]) => { const l = grp(x, 0.9, z, g); add(box(0.2, 0.9, 0.2), M(c), 0, -0.45, 0, l); return l; });
    add(box(0.08, 0.7, 0.08), M('#3a2a22'), -1.0, 1.1, 0, g).rotation.z = 0.3; g.userData.legs = legs; return g; };
  const oxen = [mkOx('#a8643a', '#f1e7d2'), mkOx('#8a4a2a', '#e8d8b8')];
  for (const [x, z] of [[-6, 4], [-4, 7], [6, 6], [10, -4]]) MK.put('donjon/barrel_large', MA[0] + x, 0, MA[2] + z, { s: 1.3 });
  for (const [x, z] of [[-14, -12], [-6, -18], [12, -16]]) MK.put('campagne/building_home_B_blue', MA[0] + x, 0, MA[2] + z, { s: 4, tint: '#f0c890', yaw: x * 5 });

  // ================= plateau : place des enfants =================
  const RO = PL.ronde, RG = add(new THREE.CircleGeometry(36, 26), toon({ map: tex(ochre, 9, 9) }), RO[0], 0, RO[2], world, NC); RG.rotation.x = -Math.PI / 2;
  add(new THREE.CircleGeometry(5.2, 28), M('#e6d2a4'), RO[0], 0.03, RO[2] - 1, world, NC).rotation.x = -Math.PI / 2;
  for (const [x, z, c] of [[-8, -10, 'red'], [8, -10, 'blue'], [0, -13, 'yellow']]) MK.put('campagne/flag_' + c, RO[0] + x, 0, RO[2] + z, { s: 2.2 });
  for (const [x, z, p] of [[-12, -14, 'A'], [13, -12, 'B'], [-16, -4, 'B']]) MK.put('campagne/tree_single_' + p, RO[0] + x, 0, RO[2] + z, { s: 3, tint: '#e0b060' });
  for (const [x, z] of [[-6, -16], [6, -17], [-14, -18], [15, -18]]) MK.put('campagne/building_home_A_blue', RO[0] + x, 0, RO[2] + z, { s: 4, tint: '#f2c8a0', yaw: x * 9 });
  MK.put('campagne/building_well_blue', RO[0] - 7, 0, RO[2] - 7, { s: 2.6 }); MK.put('donjon/barrel_large', RO[0] + 7, 0, RO[2] - 6, { s: 1.4 }); MK.put('campagne/crate_A_big', RO[0] + 8.5, 0, RO[2] - 5, { s: 1.6 });

  // ================= plateau : intérieur du dôme (le résultat vu d'en dessous) =================
  const IN = PL.inter, IG = grp(IN[0], 0, IN[2]);
  add(flatRing(0, 14, 0, 0.12), toon({ map: tex(checker, 4, 4), side: DS }), 0, 0, 0, IG, NC);
  add(oct(RIN + 1.2, RIN + 1.2, INT_Y), toon({ map: tex(plaster, 8, 3), side: DS }), 0, INT_Y / 2, 0, IG, NC);
  for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * Math.PI * 2, rd = (RIN + 1.2) * Math.cos(Math.PI / 8) - 0.05; const w = add(new THREE.PlaneGeometry(1.8, 3.6), BAS('#fff1c0'), rd * Math.sin(a), 6, rd * Math.cos(a), IG, NC); w.rotation.y = a + Math.PI; w.userData.ndSkip = true; }
  const ID = buildDome(IG.add ? IG : world, { inside: true }); ID.R.forEach((r) => { r.g.position.y += INT_Y; r.g.visible = true; }); ID.L.position.y += INT_Y; ID.L.visible = true;
  for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.28 + 0.4; MK.put('donjon/banner_red', IN[0] + 6.4 * Math.sin(a + 0.4), 2.5, 6.4 * Math.cos(a + 0.4), { s: 1.4, yaw: (a * 180) / Math.PI + 180 }); }

  // ================= plateau : anneaux empilés =================
  const ST = PL.stack, SG = add(new THREE.CircleGeometry(30, 24), M('#2a3a78'), ST[0], -0.02, ST[2], world, NC); SG.rotation.x = -Math.PI / 2;
  const stackR = [0, 1, 2, 3].map((i) => add(new THREE.CylinderGeometry(1.5, 1.7, 0.9, 8, 1, true), toon({ map: tex(herring, 5, 1), side: DS }), ST[0], 0.45 + i * 0.9, ST[2], world, NC));
  add(flatRing(1.2, 1.7, 0.02), M('#cfcfd8'), ST[0], 0, ST[2], world, NC);

  // ================= flèches (explication) =================
  const mkArrow = (col, w = 0.06) => { const g = grp(0, 0, 0), sh = add(new THREE.CylinderGeometry(w, w, 1, 8), BAS(col), 0, 0.5, 0, g, NC), hd = add(new THREE.ConeGeometry(w * 2.6, w * 5, 10), BAS(col), 0, 1, 0, g, NC); sh.userData.ndSkip = hd.userData.ndSkip = true;
    const set = (a, b, v = 1) => { g.visible = v > 0.01 && !!a; if (!a) return; const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length() * v; g.position.set(...a); g.quaternion.setFromUnitVectors(UP, d.normalize());
      const l = Math.max(0.01, L - w * 4); sh.scale.set(1, l, 1); sh.position.y = l / 2; hd.position.y = l + w * 2.2; }; g.visible = false; return { g, set }; };
  const arrB = Array.from({ length: 6 }, () => mkArrow('#3aa8ff', 0.07)), arrY = Array.from({ length: 6 }, () => mkArrow('#ffd23a', 0.07));

  // ================= état =================
  const state = (S, f) => {
    // dôme : anneaux posés (le dernier pousse) + planche qui suit
    const rings = k(S.rings, 0);
    D.R.forEach((r, i) => { const s = cl(rings - i); r.g.visible = s > 0.001; r.g.scale.set(1, Math.max(0.001, s), 1); });
    D.L.visible = k(S.lantern) > 0.01; D.L.scale.setScalar(Math.max(0.01, sm(k(S.lantern)))); D.L.position.y = domeAt(1).y;
    const t = domeAt(cl(rings / NR)), onP = !!S.plank && rings > 0.2 && rings < NR - 0.01;
    plank.visible = onP; if (onP) { plank.position.set(t.r * 0 + t.r, t.y, 0); posts.forEach((p, i) => { const x = t.r + 0.5, yw = x >= RIN ? 0 : HD * Math.sin(Math.acos(x / RIN)), hh = Math.max(0.1, t.y - yw); p.scale.y = hh; p.position.y = -hh / 2; p.position.x = 0.5; }); }
    ladder.visible = !!S.ladder; if (S.ladder) { const A = [9.7, 0, 0.1], B = [t.r + 1.5, t.y, 0.1], d = new THREE.Vector3(B[0] - A[0], B[1] - A[1], 0), L = d.length();
      ladder.position.set(A[0], A[1], A[2]); ladder.quaternion.setFromUnitVectors(UP, d.clone().normalize()); rails.forEach((r) => { r.scale.y = L; r.position.set(0, L / 2, r.position.z); }); rungs.forEach((g, i) => { g.position.set(0, ((i + 0.5) / rungs.length) * L, 0); g.rotation.set(0, 0, 0); }); }
    lab.visible = !!S.label;
    // grue : la corde et le bloc
    const by = k(S.block, -20); block.position.y = by; block.visible = S.block !== undefined; vis(rope, S.block !== undefined);
    const rt = 6.5, rl = Math.max(0.1, rt - by - 0.3); rope.scale.y = rl; rope.position.y = by + 0.5 + rl / 2 - 0.2;
    heap.visible = !!S.pile;
    // échafaudage qui tombe
    const sc = k(S.scaf, -1); scaf.visible = sc > -0.5 && sc < 1; if (scaf.visible) { const a = sm(cl(sc * 1.6)); scaf.rotation.z = a * 1.45 * -1 - 0.05 * Math.sin(f * 0.9) * (1 - a) * (sc > 0 ? 1 : 0); scaf.position.y = -Math.pow(cl((sc - 0.5) * 2), 2) * 36; scaf.position.x = RIN + 0.9 - cl(sc) * 2; scaf.rotation.x = cl(sc) * 0.6; }
    // oiseau
    bird.visible = !!S.bird; if (S.bird) { bird.position.set(...S.bird); bird.rotation.y = Math.PI; const fl = Math.sin(f * 1.3) * 0.6; wingL.rotation.x = fl; wingR.rotation.x = -fl; }
    // chaises
    chairs.forEach(({ g }, i) => { const s = sm(cl(k(S.chairs) * 1.4 - i * 0.2)); g.visible = s > 0.01; g.scale.setScalar(Math.max(0.01, s)); });
    // mur d'épi : brique qui se pose, chevrons du verrouillage
    nb.visible = S.brick !== undefined && S.brick < 1.001; if (S.brick !== undefined) { const b = sm(cl(S.brick)); nb.position.set(WA[0] + 0.7 + (1 - b) * 1.6, 3.2 + (1 - b) * 1.5, WA[2] - 0.5); nb.rotation.z = -0.78 * b + (1 - b) * 0.5; nb.visible = true; hand.visible = true; hand.position.set(nb.position.x + 0.55, nb.position.y + 0.15, nb.position.z + 0.1); }
    else hand.visible = false;
    lockMat.opacity = 0.9 * sm(cl(k(S.lock))) * (0.65 + 0.35 * Math.sin(f * 0.25));
    // bœufs
    const ox = k(S.ox);
    arm.rotation.y = -ox; oxen.forEach((o, i) => { const ph = ox + i * Math.PI, R = 3.7; o.position.set(MA[0] + R * Math.cos(ph), 0, MA[2] + R * Math.sin(ph)); o.rotation.y = -(ph + Math.PI / 2); o.userData.legs.forEach((l, j) => { l.rotation.z = Math.sin(ox * 9 + j * (j % 2 ? 3.14 : 0) + (j > 1 ? 3.14 : 0)) * 0.5; }); });
    drum.rotation.y = -ox;
    const mb = k(S.mblock, 1); mblock.position.y = mb;
    const a1 = [MA[0] + 0.6, 4.2, MA[2]], a2 = [mastX - 0.65, 10.6, MA[2]]; const setRope = (r, a, b) => { const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(); r.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); r.scale.y = L; r.quaternion.setFromUnitVectors(UP, d.normalize()); };
    setRope(mrope1, a1, a2); setRope(mrope2, [mastX - 1.25, mb + 0.1, MA[2]], [mastX - 1.25, 10.6, MA[2]]);
    // anneaux empilés
    stackR.forEach((m, i) => { const s = sm(cl(k(S.stack) - i)); m.visible = s > 0.01; m.position.y = 0.45 + i * 0.9 + (1 - s) * 3; });
    // flèches : S.arr = [['b'|'y', [x,y,z], [x,y,z], vis], ...]
    let ib = 0, iy = 0; arrB.concat(arrY).forEach((a) => a.set(null)); const list = S.arr || [];
    for (const [c, a, b, v] of list) { const pool = c === 'b' ? arrB : arrY, i = c === 'b' ? ib++ : iy++; if (pool[i]) pool[i].set(a, b, v ?? 1); }
  };
  return { DECK: 0, clouds: [], state, onLight: () => {}, SPOTS: {} };
}
