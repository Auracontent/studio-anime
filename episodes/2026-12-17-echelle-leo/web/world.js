// Monde de « L'échelle de Léo » (Vie quotidienne) : un étang de village gelé, un dimanche de gel, soleil clair.
// Glace bleu pâle (ellipse rx 16, rz 10, centre 0,0,0), berges de neige, village coloré et sapins autour, étal de chocolat chaud.
// Objets de l'histoire : l'échelle (S.ladder = { x, z, yaw, y }), la corde orange (S.rope = { a, b, slack }), les fissures en étoile (S.star 0..1),
// le trou d'eau (S.hole 0..1) et les patins qui dépassent (S.skates 0..1), les flèches de l'explication (S.arr, comme les autres épisodes).
import { loadModels } from '../models.js';
import { propKit } from '../library/props.js';
export const DECK = 0;
export const RX = 16, RZ = 10;
export const HOLE = [3.5, 0, -1.5];
export async function buildWorld(ctx) {
  const { THREE, P, world, add, box, toon } = ctx;
  const NC = { cast: false };
  const MK = await loadModels(ctx);
  const K = propKit(ctx, { seed: 17 });
  const M = (c) => toon({ color: c });
  const BAS = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
  const UP = new THREE.Vector3(0, 1, 0);
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const grp = (x, y, z, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const rr = P.rng(1217);
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), sm = (t) => t * t * (3 - 2 * t), k = (v, d = 0) => (v === undefined || v === null ? d : v);

  // Caméra très basse + grand plan : l'encre du moteur (saut de profondeur) noircirait tout le sol. La glace et la neige écrivent donc une profondeur fixe dans la passe d'encre.
  const ndFlat = (d) => new THREE.ShaderMaterial({ vertexShader: 'varying vec3 vN; void main(){ vN = normalize(normalMatrix*normal); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 vN; void main(){ vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; gl_FragColor = vec4(n*.5+.5, ${d.toFixed(1)}); }`, side: THREE.DoubleSide });
  // ---------------- sol : neige, et la glace ----------------
  const snowT = cv(256, 256, (g, w, h) => { g.fillStyle = '#f0f5fb'; g.fillRect(0, 0, w, h);
    for (let n = 0; n < 260; n++) { g.fillStyle = `rgba(${150 + rr() * 40 | 0},${175 + rr() * 40 | 0},${215 + rr() * 30 | 0},0.16)`; g.beginPath(); g.ellipse(rr() * w, rr() * h, 3 + rr() * 14, 1 + rr() * 4, rr() * 3, 0, 7); g.fill(); }
    for (let n = 0; n < 90; n++) { g.fillStyle = 'rgba(255,255,255,0.9)'; g.fillRect(rr() * w, rr() * h, 2, 2); } });
  const gsh = new THREE.Shape(); gsh.moveTo(-130, 130); gsh.lineTo(130, 130); gsh.lineTo(130, -130); gsh.lineTo(-130, -130); gsh.lineTo(-130, 130);
  const ghole = new THREE.Path(); ghole.absellipse(0, 0, RX - 0.05, RZ - 0.05, 0, Math.PI * 2, true, 0); gsh.holes.push(ghole);
  const ground = add(new THREE.ShapeGeometry(gsh, 56), toon({ map: P.tex(snowT, 1 / 6, 1 / 6) }), 0, 0, 0, world, NC); ground.rotation.x = -Math.PI / 2; ground.userData.nd = ndFlat(48);
  const iceT = cv(1024, 640, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#9fd2e8'); gr.addColorStop(0.5, '#b9e2f1'); gr.addColorStop(1, '#8cc4de'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let n = 0; n < 40; n++) { g.fillStyle = `rgba(255,255,255,${0.1 + rr() * 0.14})`; g.beginPath(); g.ellipse(rr() * w, rr() * h, 30 + rr() * 90, 8 + rr() * 22, rr() * 3, 0, 7); g.fill(); }
    g.lineCap = 'round'; for (let n = 0; n < 70; n++) { g.strokeStyle = `rgba(255,255,255,${0.35 + rr() * 0.4})`; g.lineWidth = 1.5 + rr() * 2.5; g.beginPath(); const x = rr() * w, y = rr() * h, a = rr() * 6.28, L = 80 + rr() * 260; g.moveTo(x, y); g.bezierCurveTo(x + Math.cos(a) * L * 0.4, y + Math.sin(a + 0.6) * L * 0.4, x + Math.cos(a) * L * 0.7, y + Math.sin(a - 0.5) * L * 0.7, x + Math.cos(a) * L, y + Math.sin(a) * L * 0.5); g.stroke(); }
    for (let n = 0; n < 16; n++) { g.strokeStyle = 'rgba(70,130,170,0.28)'; g.lineWidth = 2; g.beginPath(); const x = rr() * w, y = rr() * h; g.moveTo(x, y); for (let j = 0; j < 4; j++) g.lineTo(x + (j + 1) * 24 + rr() * 18, y + (rr() - 0.5) * 40); g.stroke(); } });
  const ice = add(new THREE.CircleGeometry(1, 56), toon({ map: P.tex(iceT, 1, 1) }), 0, 0.0, 0, world, NC); ice.rotation.x = -Math.PI / 2; ice.scale.set(RX, RZ, 1); ice.userData.nd = ndFlat(18);
  // reflet doux du soleil sur la glace
  const shine = add(new THREE.CircleGeometry(1, 40), BAS('#ffffff', { transparent: true, opacity: 0.16 }), -2, 0.03, 1, world, NC); shine.rotation.x = -Math.PI / 2; shine.scale.set(7, 3.2, 1); shine.userData.ndSkip = true;
  // bord de neige autour de l'étang
  for (let i = 0; i < 70; i++) { const a = (i / 70) * 6.283, x = Math.cos(a) * (RX + 0.4), z = Math.sin(a) * (RZ + 0.4), s = 0.9 + rr() * 0.8;
    const b = add(new THREE.SphereGeometry(1, 10, 7), M(i % 3 ? '#f8fbff' : '#e6eef8'), x, 0.05, z, world, NC); b.scale.set(1.5 * s, 0.34 * s, 1.0 * s); b.rotation.y = -a; }

  // ---------------- village et arbres autour (tout le tour : toutes les caméras voient quelque chose) ----------------
  const H = ['building_home_A_blue', 'building_home_B_blue', 'building_church_blue', 'building_home_A_blue', 'building_home_B_blue', 'building_market_blue', 'building_home_B_blue', 'building_home_A_blue'];
  const HT = ['#fff2e0', '#ffe0c0', '#ffffff', '#ffd8b0', '#fff0d0', '#ffe8d8'];
  for (let i = 0; i < 18; i++) { const a = (i / 18) * 6.283 + 0.1, x = Math.cos(a) * (RX + 11 + (i % 3) * 2.5), z = Math.sin(a) * (RZ + 11 + (i % 3) * 2.5);
    const nm = i === 0 ? 'building_church_blue' : H[i % H.length]; MK.put('campagne/' + nm, x, 0, z, { yaw: ((Math.atan2(-x, -z) * 180) / Math.PI) | 0, s: 1.7, tint: HT[i % HT.length] });
    // toit et chemin enneigés : une calotte blanche posée sur chaque maison
    const cap = add(new THREE.SphereGeometry(1, 10, 6), M('#f6f9fd'), x, 4.1, z, world, NC); cap.scale.set(2.6, 0.5, 2.3); cap.rotation.y = Math.atan2(-x, -z); }
  const pine = (x, z, s) => { const g = grp(x, 0, z); add(new THREE.CylinderGeometry(0.14 * s, 0.2 * s, 1.2 * s, 6), M('#5a3a28'), 0, 0.6 * s, 0, g);
    for (let j = 0; j < 4; j++) { add(new THREE.ConeGeometry((1.3 - j * 0.28) * s, 1.3 * s, 8), M(j % 2 ? '#2f6f78' : '#3a8088'), 0, (1.4 + j * 0.8) * s, 0, g); add(new THREE.ConeGeometry((1.0 - j * 0.24) * s, 0.7 * s, 8), M('#f6f9fd'), 0, (1.85 + j * 0.8) * s, 0, g); } return g; };
  const bare = (x, z, s) => { const g = grp(x, 0, z); add(new THREE.CylinderGeometry(0.1 * s, 0.22 * s, 3.2 * s, 6), M('#4a3228'), 0, 1.6 * s, 0, g);
    for (const [dx, a] of [[-1, 0.8], [1, -0.8], [0, 0.2], [-0.5, 0.5]]) { const b = add(new THREE.CylinderGeometry(0.04 * s, 0.09 * s, 1.8 * s, 5), M('#4a3228'), dx * 0.5 * s, (2.8 + Math.abs(dx)) * s, 0, g); b.rotation.z = a; add(new THREE.SphereGeometry(0.28 * s, 7, 5), M('#f6f9fd'), dx * 1.1 * s, (3.4 + Math.abs(dx) * 0.2) * s, 0, g, NC).scale.set(1.4, 0.45, 1); }
    return g; };
  for (let i = 0; i < 46; i++) { const a = (i / 46) * 6.283 + 0.07 * i, rad = 1 + (i % 4) * 0.045, x = Math.cos(a) * (RX + 5.5) * rad, z = Math.sin(a) * (RZ + 5.5) * rad; if (i % 3 === 0) bare(x, z, 1.0 + (i % 5) * 0.12); else pine(x, z, 0.9 + (i % 4) * 0.18); }
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283 + 0.4; MK.put('campagne/trees_A_large', Math.cos(a) * 62, 0, Math.sin(a) * 52, { s: 2.4, tint: '#c8e0e8' }); }
  for (const [x, z, s] of [[-48, -60, 3.2], [8, -72, 3.6], [52, -52, 3.0], [-68, 10, 3.0], [70, 24, 3.2], [-30, 66, 3.2], [30, 70, 3.4]]) MK.put('campagne/mountain_B', x, 0, z, { s, tint: '#e4eef8' });

  // ---------------- mobilier de la berge : étal de chocolat chaud, bancs, braseros, bonhomme de neige, luges ----------------
  const ringAt = (a, d = 2.3) => [Math.cos(a) * (RX + d), Math.sin(a) * (RZ + d), a];
  const stall = (a) => { const [x, z] = ringAt(a, 2.6); K.stall(x, z, -a + Math.PI / 2, { awning: ['#d23a32', '#ffffff'] }); K.sign(x * 1.02, z * 1.02 + 0.6, 'CHOCOLAT CHAUD', -a + Math.PI / 2); MK.put('donjon/barrel_small', x + 1.1, 0, z + 0.5, { s: 1.1 }); MK.put('donjon/table_small', x - 1.2, 0, z - 0.3, { s: 1.2 }); };
  stall(-1.6); stall(1.9); stall(0.5);
  for (const a of [0.9, 2.6, -2.4, 3.8, -0.6, 1.4, -1.2, 2.2, -2.9, 0.1]) { const [x, z] = ringAt(a, 1.7); K.bench(x, z, -a + Math.PI / 2, { color: '#c0603a' }); }
  for (const a of [-0.2, 1.2, 2.9, -1.9, 3.5, 0.65, -0.9]) { const [x, z] = ringAt(a, 3.4); MK.put('donjon/torch_lit', x, 0, z, { s: 2.0 }); K.barrel(x + 0.6, z + 0.2, { s: 1.1 }); K.crate(x - 0.7, z + 0.4, { s: 0.7 }); }
  for (const a of [-0.4, 1.0, 2.4, -2.0, 3.0, 4.2, 0.3]) { const [x, z] = ringAt(a, 2.0); K.lamp(x, z, {}); MK.put('campagne/flag_' + ['red', 'yellow', 'blue', 'green'][Math.abs(Math.round(a * 3)) % 4], x * 1.05, 2.6, z * 1.05, { s: 1.3 }); }
  const snowman = (x, z, s = 1) => { const g = grp(x, 0, z); add(new THREE.SphereGeometry(0.6 * s, 10, 8), M('#f8fbff'), 0, 0.5 * s, 0, g); add(new THREE.SphereGeometry(0.44 * s, 10, 8), M('#f8fbff'), 0, 1.25 * s, 0, g); add(new THREE.SphereGeometry(0.32 * s, 10, 8), M('#f8fbff'), 0, 1.8 * s, 0, g);
    add(new THREE.ConeGeometry(0.06 * s, 0.4 * s, 6), M('#f08a2a'), 0, 1.8 * s, 0.32 * s, g).rotation.x = Math.PI / 2; add(new THREE.CylinderGeometry(0.3 * s, 0.34 * s, 0.34 * s, 8), M('#271925'), 0, 2.12 * s, 0, g); add(new THREE.TorusGeometry(0.34 * s, 0.07 * s, 6, 12), M('#d23a32'), 0, 1.58 * s, 0, g).rotation.x = Math.PI / 2; return g; };
  const [sx1, sz1] = ringAt(2.05, 1.4); snowman(sx1, sz1, 1.1); const [sx2, sz2] = ringAt(-2.6, 1.4); snowman(sx2, sz2, 0.9);
  const sled = (x, z, ry) => { const g = grp(x, 0, z); g.rotation.y = ry; add(box(1.4, 0.07, 0.5), M('#d23a32'), 0, 0.22, 0, g); for (const s of [-0.22, 0.22]) add(box(1.6, 0.05, 0.05), M('#5a5a66'), 0, 0.08, s, g); };
  { const [x, z] = ringAt(0.2, 1.3); sled(x, z, 0.5); const [x2, z2] = ringAt(3.3, 1.2); sled(x2, z2, 2.1); }
  for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283 + 0.3; K.verge(Math.cos(a) * (RX + 3) - 1.2, Math.cos(a) * (RX + 3) + 1.2, Math.sin(a) * (RZ + 3) - 1, Math.sin(a) * (RZ + 3) + 1); }
  // guirlande de fanions au-dessus de la berge nord
  const fan = ['#d23a32', '#f2c230', '#2f8aa8', '#e8483a', '#2f9a5a'];
  for (let i = 0; i < 22; i++) { const t = (i / 22), a = -0.6 + t * 1.8, x = Math.cos(a) * (RX + 1.5), z = Math.sin(a) * (RZ + 1.5); const f = add(new THREE.ConeGeometry(0.2, 0.42, 3), M(fan[i % 5]), x, 3.3 - 0.35 * Math.sin(t * 3.14), z, world, NC); f.rotation.z = Math.PI; f.rotation.y = -a; }

  // ================= objets de l'histoire =================
  // l'échelle : deux montants, neuf barreaux, bois clair (3,4 m)
  const LAD = grp(0, 0.04, 0), LW = 3.4, LH = 0.54;
  for (const s of [-1, 1]) add(box(LW, 0.08, 0.07), M('#c8904e'), 0, 0.04, s * LH / 2, LAD);
  for (let i = 0; i < 9; i++) add(box(0.07, 0.07, LH + 0.04), M(i % 2 ? '#a8723a' : '#b8803f'), -LW / 2 + 0.22 + i * ((LW - 0.44) / 8), 0.075, 0, LAD);
  const knot = add(new THREE.SphereGeometry(0.075, 8, 6), M('#f08a2a'), LW / 2 - 0.22, 0.15, LH / 2, LAD);
  // la corde orange : 18 segments qui suivent une courbe (S.rope = { a, b, slack })
  const NSEG = 18, segs = Array.from({ length: NSEG }, () => add(new THREE.CylinderGeometry(0.036, 0.036, 1, 6), M('#f0802a'), 0, 0, 0, world, NC));
  // les fissures en étoile et le trou
  const rays = Array.from({ length: 9 }, (_, i) => { const m = add(box(1, 0.02, 0.05 + (i % 3) * 0.015), BAS('#3f7494'), HOLE[0], 0.045, HOLE[2], world, NC); m.userData.ndSkip = true; return { m, a: (i / 9) * 6.283 + (i % 2) * 0.22, L: 1.6 + (i % 4) * 0.7 }; });
  const rim = add(new THREE.CircleGeometry(1, 11), BAS('#f4fbff'), HOLE[0], 0.04, HOLE[2], world, NC); rim.rotation.x = -Math.PI / 2; rim.userData.ndSkip = true;
  const water = add(new THREE.CircleGeometry(1, 11), BAS('#1d5a86'), HOLE[0], 0.055, HOLE[2], world, NC); water.rotation.x = -Math.PI / 2; water.userData.ndSkip = true;
  const waterIn = add(new THREE.CircleGeometry(1, 11), BAS('#12406a'), HOLE[0], 0.058, HOLE[2], world, NC); waterIn.rotation.x = -Math.PI / 2; waterIn.userData.ndSkip = true;
  // patins qui dépassent de l'eau
  const SK = grp(HOLE[0], 0, HOLE[2] + 0.55), skl = [];
  for (const s of [-1, 1]) { const lg = grp(s * 0.32, 0.02, 0, SK); add(new THREE.CylinderGeometry(0.1, 0.1, 0.62, 8), M('#2f3a5a'), 0, 0.31, 0, lg); add(box(0.24, 0.3, 0.48), M('#f0e6d8'), 0, 0.72, 0.1, lg); add(box(0.25, 0.08, 0.2), M('#d23a32'), 0, 0.82, 0.02, lg); add(box(0.04, 0.09, 0.62), M('#cfd6de'), 0, 0.9, 0.12, lg); skl.push(lg); }
  // flèches (explication)
  const mkArrow = (col, w = 0.06) => { const g = grp(0, 0, 0), sh = add(new THREE.CylinderGeometry(w, w, 1, 8), BAS(col), 0, 0.5, 0, g, NC), hd = add(new THREE.ConeGeometry(w * 2.6, w * 5, 10), BAS(col), 0, 1, 0, g, NC); sh.userData.ndSkip = hd.userData.ndSkip = true;
    const set = (a, b, v = 1) => { g.visible = v > 0.01 && !!a; if (!a) return; const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length() * v; g.position.set(...a); g.quaternion.setFromUnitVectors(UP, d.normalize());
      const l = Math.max(0.01, L - w * 4); sh.scale.set(1, l, 1); sh.position.y = l / 2; hd.position.y = l + w * 2.2; }; g.visible = false; return { g, set }; };
  const arrB = Array.from({ length: 12 }, () => mkArrow('#3aa8ff', 0.05)), arrY = Array.from({ length: 6 }, () => mkArrow('#ffd23a', 0.05));
  // empreintes de lames au sol (explication : deux traits fins dans la glace) : S.blades = [x, z]
  const bl = [-1, 1].map(() => add(box(0.5, 0.02, 0.035), BAS('#ffffff'), 0, 0.05, 0, world, NC)); bl.forEach((b) => { b.userData.ndSkip = true; });

  const state = (S, f) => {
    // échelle
    const L = S.ladder; LAD.visible = !!L; if (L) { LAD.position.set(L.x, 0.04 + k(L.y), L.z); LAD.rotation.set(0, k(L.yaw), 0); }
    // corde
    const R = S.rope, show = !!R; segs.forEach((s) => { s.visible = show; });
    if (R) { const A = R.a, B = R.b, sag = k(R.slack, 0.25); let prev = null;
      for (let i = 0; i <= NSEG; i++) { const t = i / NSEG, wob = Math.sin(t * 9 + f * 0.25) * 0.05 * k(R.wob, 0), p = [A[0] + (B[0] - A[0]) * t, Math.max(0.05, A[1] + (B[1] - A[1]) * t - sag * Math.sin(t * Math.PI)) + Math.abs(wob), A[2] + (B[2] - A[2]) * t + wob];
        if (prev) { const s = segs[i - 1], d = new THREE.Vector3(p[0] - prev[0], p[1] - prev[1], p[2] - prev[2]), l = d.length(); s.position.set((p[0] + prev[0]) / 2, (p[1] + prev[1]) / 2, (p[2] + prev[2]) / 2); s.quaternion.setFromUnitVectors(UP, d.normalize()); s.scale.set(1, l * 1.05, 1); }
        prev = p; } }
    // étoile et trou
    const st = k(S.star); rays.forEach((r, i) => { const l = cl(st * 1.25 - i * 0.07) * r.L; r.m.visible = l > 0.02; r.m.scale.x = Math.max(0.01, l); r.m.position.set(HOLE[0] + Math.cos(r.a) * l / 2, 0.045, HOLE[2] + Math.sin(r.a) * l / 2); r.m.rotation.y = -r.a; });
    const h = sm(cl(k(S.hole))); [rim, water, waterIn].forEach((m, i) => { m.visible = h > 0.01; const sc = Math.max(0.01, h * (1.25 - i * 0.18)); m.scale.set(sc, sc, 1); m.rotation.z = i * 0.5; });
    SK.visible = k(S.skates) > 0.01; skl.forEach((lg, i) => { const u = sm(cl(k(S.skates))); lg.scale.setScalar(Math.max(0.01, u)); lg.rotation.z = (i ? -1 : 1) * (0.22 + 0.2 * Math.sin(f * 0.45 + i * 2.1)); lg.rotation.x = 0.1 * Math.sin(f * 0.37 + i); });
    // lames
    bl.forEach((b, i) => { b.visible = !!S.blades; if (S.blades) { b.position.set(S.blades[0], 0.05, S.blades[1] + (i ? 0.16 : -0.16)); } });
    // flèches
    let ib = 0, iy = 0; arrB.concat(arrY).forEach((a) => a.set(null)); const list = S.arr || [];
    for (const [c, a, b, v] of list) { const pool = c === 'b' ? arrB : arrY, i = c === 'b' ? ib++ : iy++; if (pool[i]) pool[i].set(a, b, v ?? 1); }
    void knot;
  };
  return { DECK: 0, clouds: [], state, onLight: () => {}, SPOTS: {} };
}
