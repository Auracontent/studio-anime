// Monde de « Cette fille attache des chaussettes à son cerf-volant » (Vie quotidienne) : la dune de la fête des cerfs-volants, mer au fond, jour chaud.
// Objets de l'histoire : cerf-volant de Maëlle (S.kA = { x, y, z, roll, yaw, tail 0..4, amp, ground, hand }), cerf-volant brillant de Bastien (S.kB = { x, y, z, spin, hand }),
// la chaussette trouée tenue en gros plan (S.hs = { x, y, z, roll, s }), le panneau (S.sign = { x, z, yaw, u }), la casquette (S.cap = { x, y, z, roll }), flèches (S.arr).
import { loadModels } from '../models.js';
import { propKit } from '../library/props.js';
export const DECK = 0;
export const SIGN_AT = [0.9, -0.9];
export async function buildWorld(ctx) {
  const { THREE, P, world, add, box, toon } = ctx;
  const NC = { cast: false };
  const MK = await loadModels(ctx);
  const K = propKit(ctx, { seed: 20 });
  const M = (c) => toon({ color: c });
  const M2 = (c) => toon({ color: c, side: THREE.DoubleSide });
  const BAS = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
  const UP = new THREE.Vector3(0, 1, 0);
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const grp = (x, y, z, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const rr = P.rng(2020);
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), k = (v, d = 0) => (v === undefined || v === null ? d : v);
  const ndFlat = (d) => new THREE.ShaderMaterial({ vertexShader: 'varying vec3 vN; void main(){ vN = normalize(normalMatrix*normal); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 vN; void main(){ vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; gl_FragColor = vec4(n*.5+.5, ${d.toFixed(1)}); }`, side: THREE.DoubleSide });

  // ---------------- sable, dunes et mer ----------------
  const sandT = cv(256, 256, (g, w, h) => { g.fillStyle = '#ecc884'; g.fillRect(0, 0, w, h);
    for (let n = 0; n < 220; n++) { g.fillStyle = `rgba(${190 + rr() * 40 | 0},${140 + rr() * 40 | 0},${80 + rr() * 30 | 0},0.18)`; g.beginPath(); g.ellipse(rr() * w, rr() * h, 4 + rr() * 16, 1 + rr() * 3, rr() * 0.4, 0, 7); g.fill(); }
    for (let n = 0; n < 120; n++) { g.fillStyle = 'rgba(255,244,214,0.8)'; g.fillRect(rr() * w, rr() * h, 2, 2); } });
  const gsh = new THREE.Shape(); gsh.moveTo(-160, 90); gsh.lineTo(160, 90); gsh.lineTo(160, -40); gsh.lineTo(-160, -40); gsh.lineTo(-160, 90);
  const ground = add(new THREE.ShapeGeometry(gsh), toon({ map: P.tex(sandT, 1 / 7, 1 / 7) }), 0, 0, 0, world, NC); ground.rotation.x = -Math.PI / 2; ground.userData.nd = ndFlat(48);
  const sea = add(new THREE.PlaneGeometry(900, 500), toon({ color: '#2fa6c0' }), 0, -0.3, -290, world, NC); sea.rotation.x = -Math.PI / 2; sea.userData.nd = ndFlat(60);
  const surf = add(new THREE.PlaneGeometry(900, 500), toon({ color: '#1f86a8' }), 0, -0.28, -420, world, NC); surf.rotation.x = -Math.PI / 2; surf.userData.nd = ndFlat(80);
  const foam = add(box(320, 0.04, 1.6), BAS('#f6fbff'), 0, -0.2, -41.6, world, NC); foam.userData.ndSkip = true;
  for (let i = 0; i < 9; i++) { const f2 = add(box(26 + rr() * 30, 0.04, 0.5), BAS('#e8f6fb'), -120 + i * 30 + rr() * 8, -0.22, -52 - rr() * 40, world, NC); f2.userData.ndSkip = true; }
  const wet = add(box(320, 0.03, 4), BAS('#d2a864'), 0, 0.01, -38.6, world, NC); wet.userData.ndSkip = true;
  // dunes : bosses de sable sur les côtés et au loin
  const dune = (x, z, sx, sy, sz, c) => { const d = add(new THREE.SphereGeometry(1, 16, 10), M(c), x, 0, z, world, NC); d.scale.set(sx, sy, sz); d.userData.nd = ndFlat(40); return d; };
  for (const [x, z, sx, sy, sz, c] of [[-26, -24, 16, 2.4, 8, '#e9c27c'], [27, -26, 18, 2.8, 9, '#e5bc72'], [-48, -8, 14, 3, 10, '#e0b56a'], [50, -10, 15, 3.4, 11, '#e6bf78'], [-12, -34, 20, 1.6, 5, '#efcf90'], [14, -35, 20, 1.8, 5, '#ebc884']]) dune(x, z, sx, sy, sz, c);
  // herbe de dune (touches seulement)
  for (let i = 0; i < 24; i++) { const x = (rr() - 0.5) * 80, z = -4 - rr() * 26; if (Math.abs(x) < 4 && z > -9) continue; K.verge(x - 1.2, x + 1.2, z - 1, z + 1); }

  // ---------------- village sur les bords et fanions ----------------
  const H = ['building_home_A_blue', 'building_home_B_blue', 'building_church_blue', 'building_market_blue', 'building_home_A_blue', 'building_home_B_blue'];
  const HT = ['#ffe0c0', '#fff2e0', '#ffd0b0', '#e8f4ff', '#fff0d0', '#ffd8c8'];
  [[-38, 6], [-44, -4], [-36, -14], [-52, 14], [40, 4], [46, -6], [38, -15], [54, 12], [-30, 22], [32, 22], [-60, -2], [62, 0]].forEach(([x, z], i) =>
    MK.put('campagne/' + (i === 3 ? 'building_church_blue' : H[i % H.length]), x, 0, z, { yaw: ((Math.atan2(-x, -z) * 180) / Math.PI) | 0, s: 1.7, tint: HT[i % HT.length] }));
  for (const [x, z, s] of [[-80, -30, 3.2], [80, -30, 3.4], [0, -36, 0.001]]) if (s > 0.01) MK.put('campagne/mountain_B', x, 0, z, { s, tint: '#e8d4b8' });
  // bateaux à l'horizon (voiles)
  for (const [x, z, c] of [[-30, -70, '#ffffff'], [24, -88, '#fff2d8'], [60, -64, '#ffffff']]) { const g = grp(x, 0, z); add(box(3, 0.5, 1), M('#7a4a2a'), 0, 0.1, 0, g); const s = add(new THREE.ConeGeometry(1.1, 3, 3), M2(c), 0, 1.9, 0, g); s.scale.set(1, 1, 0.1); }

  const flagPole = (x, z, cols, h = 6) => { const g = grp(x, 0, z); add(new THREE.CylinderGeometry(0.06, 0.09, h, 6), M('#f4f1e6'), 0, h / 2, 0, g);
    cols.forEach((c, i) => { const p = add(new THREE.ConeGeometry(0.34, 1.1, 3), M2(c), 0.62, h - 0.5 - i * 0.62, 0, g); p.rotation.z = -Math.PI / 2; }); return g; };
  flagPole(-9.5, -7.5, ['#e8483a', '#f2c230', '#2f8aa8', '#ff8ab0', '#f2c230'], 7); flagPole(11, -9, ['#2f8aa8', '#e8483a', '#f2c230', '#ffffff', '#e8483a'], 8); flagPole(-17, -15, ['#f2c230', '#2fc4b8', '#e8483a'], 6);
  // étals, parasols, serviettes, château de sable
  K.stall(-7.2, -9.5, 0.15, { awning: ['#e8483a', '#ffffff'] }); K.stall(8.2, -11, -0.2, { awning: ['#2f8aa8', '#ffffff'] }); K.stall(-13.5, -12, 0.3, { awning: ['#f2c230', '#ffffff'] });
  for (const [x, z, y] of [[-8.5, -8.5, 0.15], [9.6, -9.5, -0.2]]) { K.barrel(x - 1.7, z + 0.7, { s: 1.0 }); K.crate(x + 1.8, z + 0.5, { s: 0.7 }); void y; }
  const parasol = (x, z, c, c2) => { const g = grp(x, 0, z); add(new THREE.CylinderGeometry(0.04, 0.04, 2.3, 6), M('#f4f1e6'), 0, 1.15, 0, g); for (let i = 0; i < 8; i++) { const w = add(new THREE.ConeGeometry(1.5, 0.62, 4, 1, false, (i / 8) * 6.283, 0.785), M2(i % 2 ? c : c2), 0, 2.3, 0, g); w.scale.set(1, 1, 1); } g.rotation.z = 0.12; return g; };
  parasol(-4.8, -6.4, '#e8483a', '#ffffff'); parasol(6.4, -6.0, '#2f8aa8', '#ffffff'); parasol(-15, -5, '#f2c230', '#ffffff'); parasol(14.5, -6, '#ff8ab0', '#ffffff'); parasol(-2.0, -13, '#2fc4b8', '#ffffff');
  for (const [x, z, c, c2, r] of [[-3.6, -4.2, '#e8483a', '#ffffff', 0.2], [4.6, -3.6, '#2f8aa8', '#f2c230', -0.3], [-10.5, -3.5, '#f2c230', '#ff8ab0', 0.1], [9.6, -2.6, '#2fc4b8', '#ffffff', 0.4]]) { const t = add(box(1.7, 0.04, 0.95), M(c), x, 0.03, z, world, NC); t.rotation.y = r; const s2 = add(box(0.3, 0.045, 0.95), M(c2), x, 0.04, z, world, NC); s2.rotation.y = r; }
  const castle = (x, z, s) => { const g = grp(x, 0, z); add(new THREE.CylinderGeometry(0.9 * s, 1.1 * s, 0.7 * s, 10), M('#e0b468'), 0, 0.35 * s, 0, g); for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.7; add(new THREE.CylinderGeometry(0.22 * s, 0.26 * s, 0.9 * s, 8), M('#dcae60'), Math.cos(a) * 0.9 * s, 0.5 * s, Math.sin(a) * 0.9 * s, g); add(new THREE.ConeGeometry(0.28 * s, 0.34 * s, 8), M('#e8483a'), Math.cos(a) * 0.9 * s, 1.1 * s, Math.sin(a) * 0.9 * s, g); } add(new THREE.CylinderGeometry(0.4 * s, 0.5 * s, 1.0 * s, 8), M('#e4b86c'), 0, 1.0 * s, 0, g); add(new THREE.ConeGeometry(0.5 * s, 0.5 * s, 8), M('#f2c230'), 0, 1.75 * s, 0, g); };
  castle(5.4, -1.8, 0.8); castle(-7.6, -2.4, 0.6); castle(12, -4, 0.9);
  const bucket = (x, z, c) => { const b = add(new THREE.CylinderGeometry(0.2, 0.15, 0.3, 8), M(c), x, 0.15, z, world, NC); return b; };
  bucket(3.6, -2.6, '#e8483a'); bucket(-5.6, -1.6, '#2f8aa8'); bucket(7.4, -5.2, '#f2c230');
  for (const [x, z] of [[-6, -3], [6.4, -4.5], [-11, -7], [11.5, -2], [0.6, -8.5]]) K.rock(x, z, { s: 0.28 });
  for (let i = 0; i < 8; i++) { const x = -16 + i * 4.6 + (i % 2) * 1.2; K.crate(x, -16 - (i % 3) * 3, { s: 0.8 }); K.barrel(x + 1.4, -17 - (i % 2) * 2, { s: 0.9 }); }

  // ---------------- cerfs-volants en fond (la fête) ----------------
  const mkKite = (cols, s = 1) => { const g = new THREE.Group(); const T = [0, 0.75], R = [0.5, 0.15], B = [0, -0.6], L = [-0.5, 0.15], C = [0, 0.15];
    [[C, T, R], [C, R, B], [C, B, L], [C, L, T]].forEach((tri, i) => { const sh = new THREE.Shape(); sh.moveTo(tri[0][0], tri[0][1]); sh.lineTo(tri[1][0], tri[1][1]); sh.lineTo(tri[2][0], tri[2][1]); sh.closePath(); add(new THREE.ShapeGeometry(sh), M2(cols[i % cols.length]), 0, 0, 0, g, NC); });
    add(box(0.035, 1.38, 0.03), M('#3a2a22'), 0, 0.07, 0.015, g, NC); add(box(1.02, 0.035, 0.03), M('#3a2a22'), 0, 0.15, 0.015, g, NC); g.scale.setScalar(s); return g; };
  const PAL = [['#e8483a', '#f2c230'], ['#2f8aa8', '#ffffff'], ['#ff8ab0', '#8a3ac8'], ['#2fc4b8', '#f2c230'], ['#f2802a', '#ffffff'], ['#6a5ae0', '#ffd23a'], ['#e8483a', '#ffffff'], ['#4ac84a', '#ffffff']];
  const decor = [];
  for (let i = 0; i < 22; i++) { const x = -42 + i * 3.9 + (rr() - 0.5) * 3, z = -12 - (i % 4) * 7 - rr() * 4, y = 7 + ((i * 5) % 11) + rr() * 3; if (Math.abs(x + 2.5) < 5.5 && z > -22) continue;
    const g = grp(x, y, z), kg = mkKite(PAL[i % PAL.length], 1.2 + rr() * 0.9); g.add(kg);
    const rib = []; for (let j = 0; j < 5; j++) { const b = add(box(0.3, 0.16, 0.03), M(PAL[(i + j) % PAL.length][j % 2]), 0, 0, 0, g, NC); rib.push(b); }
    decor.push({ g, kg, rib, x, y, z, ph: rr() * 6.28, sc: kg.scale.x }); }
  // les grands cerfs-volants près de l'action : un poisson, un dragon, un cœur (silhouettes simples)
  {
    const fish = grp(-18, 11, -18); add(new THREE.SphereGeometry(1, 12, 8), M('#f2802a'), 0, 0, 0, fish, NC).scale.set(2.2, 1, 0.3); add(new THREE.ConeGeometry(0.8, 1.6, 3), M2('#e8483a'), -2.5, 0, 0, fish, NC).rotation.z = Math.PI / 2; decor.push({ g: fish, kg: fish, rib: [], x: -18, y: 11, z: -18, ph: 1, sc: 1, fish: true });
    const drag = grp(20, 13, -20); for (let i = 0; i < 7; i++) add(new THREE.SphereGeometry(0.75 - i * 0.06, 10, 8), M(i % 2 ? '#4ac84a' : '#f2c230'), i * 1.05, 0, 0, drag, NC); decor.push({ g: drag, kg: drag, rib: [], x: 20, y: 13, z: -20, ph: 2, sc: 1, fish: true });
  }

  // ================= objets de l'histoire =================
  // ---- une chaussette (pivot en haut) ----
  const mkSock = (base, cuff, stripe, hole, s = 1) => { const g = new THREE.Group(); const inner = grp(0, 0, 0, g); inner.scale.setScalar(s);
    add(new THREE.CylinderGeometry(0.1, 0.11, 0.4, 10), M(base), 0, -0.2, 0, inner, NC); add(new THREE.CylinderGeometry(0.118, 0.118, 0.1, 10), M(cuff), 0, -0.02, 0, inner, NC);
    if (stripe) { add(new THREE.CylinderGeometry(0.113, 0.113, 0.05, 10), M(stripe), 0, -0.2, 0, inner, NC); add(new THREE.CylinderGeometry(0.113, 0.113, 0.05, 10), M(stripe), 0, -0.31, 0, inner, NC); }
    add(new THREE.SphereGeometry(0.115, 10, 8), M(base), 0, -0.4, 0, inner, NC); add(box(0.3, 0.115, 0.2), M(base), 0.14, -0.43, 0, inner, NC); add(new THREE.SphereGeometry(0.1, 10, 8), M(stripe || cuff), 0.3, -0.43, 0, inner, NC);
    if (hole) { const ring = add(new THREE.CircleGeometry(0.075, 14), M('#c9b99a'), 0, -0.2, 0.112, inner, NC); ring.scale.set(1, 1.25, 1); ring.userData.ndSkip = true; const hl = add(new THREE.CircleGeometry(0.05, 14), BAS('#271925'), 0, -0.2, 0.116, inner, NC); hl.scale.set(1, 1.25, 1); hl.userData.ndSkip = true;
      const fr = add(new THREE.CircleGeometry(0.1, 14), M('#a89c8c'), 0, -0.2, -0.112, inner, NC); fr.rotation.y = Math.PI; }
    return { g, inner }; };
  const SOCKS = [['#efe6d2', '#c83a3a', '#9a8a6a', true], ['#e8483a', '#ffffff', '#ffffff', false], ['#2f8aa8', '#f2c230', '#ffffff', false], ['#f2c230', '#2fc4b8', '#e8483a', false]];
  // ---- le cerf-volant de Maëlle : rapiécé, queue de chaussettes ----
  const KA = grp(0, 0, 0); const kaBody = mkKite(['#f2802a', '#2fc4b8', '#f2c230', '#e8483a'], 1.5); KA.add(kaBody);
  const patch = add(box(0.26, 0.26, 0.03), M('#8a3ac8'), 0.18, 0.0, 0.03, kaBody, NC); patch.rotation.z = 0.5;
  const tailSocks = SOCKS.map((c, i) => { const s = mkSock(c[0], c[1], c[2], c[3], 1.5); world.add(s.g); return s; });
  const NT = 14, tseg = Array.from({ length: NT }, () => add(new THREE.CylinderGeometry(0.018, 0.018, 1, 5), M('#f4f1e6'), 0, 0, 0, world, NC));
  // ---- le cerf-volant brillant de Bastien : neuf, sans queue ----
  const KB = grp(0, 0, 0); const kbBody = mkKite(['#3a6ae8', '#e8f0ff', '#3a6ae8', '#e8f0ff'], 1.5); KB.add(kbBody);
  add(new THREE.CircleGeometry(0.1, 5), M('#ffd23a'), 0, 0.15, 0.03, kbBody, NC);
  for (const sgn of [-1, 1]) add(box(0.04, 1.1, 0.02), BAS('#ffffff'), sgn * 0.17, 0.05, 0.02, kbBody, NC);
  // ---- les lignes (une par cerf-volant) ----
  const NL = 16; const mkLine = (c) => Array.from({ length: NL }, () => { const m = add(new THREE.CylinderGeometry(0.013, 0.013, 1, 4), BAS(c), 0, 0, 0, world, NC); m.userData.ndSkip = true; return m; });
  const lnA = mkLine('#f4f1e6'), lnB = mkLine('#ffd23a');
  const setLine = (segs, A, B, slack) => { segs.forEach((s) => { s.visible = !!A; }); if (!A) return; let prev = null;
    for (let i = 0; i <= NL; i++) { const t = i / NL, p = [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t - slack * Math.sin(t * Math.PI), A[2] + (B[2] - A[2]) * t];
      if (prev) { const s = segs[i - 1], d = new THREE.Vector3(p[0] - prev[0], p[1] - prev[1], p[2] - prev[2]), l = d.length(); s.position.set((p[0] + prev[0]) / 2, (p[1] + prev[1]) / 2, (p[2] + prev[2]) / 2); s.quaternion.setFromUnitVectors(UP, d.normalize()); s.scale.set(1, Math.max(0.001, l), 1); } prev = p; } };
  // ---- la chaussette trouée tenue en gros plan (le plant) ----
  const HS = mkSock(...SOCKS[0], 2.0); world.add(HS.g);
  // ---- le panneau planté dans le sable ----
  const SG = grp(SIGN_AT[0], 0, SIGN_AT[1]);
  add(box(0.13, 2.4, 0.13), M('#7a5130'), 0, 1.2, 0, SG);
  const signT = cv(768, 320, (g, w, h) => { g.fillStyle = '#fff6e0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c8312c'; g.lineWidth = 22; g.strokeRect(11, 11, w - 22, h - 22);
    g.fillStyle = '#c8312c'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 96px Montserrat, Arial, sans-serif'; g.fillText('ZONE DES VRAIS', w / 2, 100); g.fillStyle = '#271925'; g.font = '900 92px Montserrat, Arial, sans-serif'; g.fillText('CERFS-VOLANTS', w / 2, 220); });
  add(box(2.1, 0.88, 0.06), M('#7a5130'), 0, 2.28, 0, SG); add(new THREE.PlaneGeometry(2.0, 0.8), toon({ map: P.tex(signT, 1, 1) }), 0, 2.28, 0.04, SG, NC);
  // ---- la casquette de Bastien ----
  const CAP = grp(0, 0, 0); add(new THREE.SphereGeometry(0.24, 12, 8, 0, 6.283, 0, 1.45), M('#f4f1e6'), 0, 0, 0, CAP, NC); add(box(0.3, 0.035, 0.2), M('#e8483a'), 0, 0.01, 0.28, CAP, NC); add(new THREE.SphereGeometry(0.035, 6, 5), M('#e8483a'), 0, 0.24, 0, CAP, NC);
  // ---- flèches de l'explication ----
  const mkArrow = (col, w = 0.06) => { const g = grp(0, 0, 0), sh = add(new THREE.CylinderGeometry(w, w, 1, 8), BAS(col), 0, 0.5, 0, g, NC), hd = add(new THREE.ConeGeometry(w * 2.6, w * 5, 10), BAS(col), 0, 1, 0, g, NC); sh.userData.ndSkip = hd.userData.ndSkip = true;
    const set = (a, b, v = 1) => { g.visible = v > 0.01 && !!a; if (!a) return; const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length() * v; g.position.set(...a); g.quaternion.setFromUnitVectors(UP, d.normalize());
      const l = Math.max(0.01, L - w * 4); sh.scale.set(1, l, 1); sh.position.y = l / 2; hd.position.y = l + w * 2.2; }; g.visible = false; return { g, set }; };
  const arrB = Array.from({ length: 10 }, () => mkArrow('#3aa8ff', 0.07)), arrY = Array.from({ length: 6 }, () => mkArrow('#ffd23a', 0.07));

  const state = (S, f) => {
    // décor : les cerfs-volants de la fête dansent
    for (const d of decor) { const t = f * 0.045 + d.ph; d.g.position.set(d.x + Math.sin(t * 0.7) * 0.9, d.y + Math.sin(t) * 0.7, d.z); if (d.fish) { d.g.rotation.y = Math.sin(t * 0.6) * 0.25; continue; } d.kg.rotation.z = Math.sin(t * 0.9) * 0.28; d.kg.rotation.y = Math.sin(t * 0.5) * 0.3;
      d.rib.forEach((b, j) => { const u = j + 1; b.position.set(Math.sin(t * 1.6 - j * 0.9) * 0.28 * u * 0.5 + 0.1 * u, -0.7 * d.sc - u * 0.34 * d.sc, 0); b.rotation.z = Math.sin(t * 1.6 - j * 0.9) * 0.6; b.scale.setScalar(d.sc * 0.9); }); }
    // cerf-volant de Maëlle
    const A = S.kA; KA.visible = !!A; tailSocks.forEach((s) => { s.g.visible = false; }); tseg.forEach((s) => { s.visible = false; });
    if (A) { KA.position.set(A.x, A.y, A.z); KA.rotation.set(0, k(A.yaw), k(A.roll)); const amp = k(A.amp, 1), gr = k(A.ground), n = k(A.tail, 4);
      const base = [A.x - Math.sin(k(A.roll)) * -0.9 * 1.0, A.y - 0.9 * Math.cos(k(A.roll)), A.z]; let prev = base, ly = 0;
      for (let i = 0; i < NT; i++) tseg[i].visible = false;
      for (let i = 0; i < 4; i++) { const sk = tailSocks[i], pop = i === 3 ? cl(k(A.pop4, 1)) : 1; if (i >= n || pop <= 0.01) continue;
        const depth = 0.55 + i * 0.78, sw = Math.sin(f * 0.17 - i * 0.85) * amp * (0.12 + 0.17 * i), lie = gr > 0.5 ? 1 : 0;
        let px = base[0] + 0.12 * depth + sw, py = base[1] - depth * Math.cos(sw * 0.4), pz = base[2] + 0.1;
        if (lie) { const over = Math.max(0, depth - (base[1] - 0.15)); py = Math.max(0.16, base[1] - depth); px = base[0] + 0.12 * depth + over * 1.0; }
        sk.g.visible = true; sk.g.position.set(px, py + 0.02, pz); sk.g.rotation.set(0, 0, lie && py <= 0.17 ? -1.45 : sw * 0.9); sk.g.scale.setScalar(0.4 + 0.6 * (1 + Math.max(0, Math.sin(pop * 3.14) * 0.4)) * pop);
        // ficelle entre la chaussette précédente et celle-ci
        if (prev) { const sg = tseg[i], d = new THREE.Vector3(px - prev[0], py - prev[1], pz - prev[2]), l = d.length(); if (l > 0.02) { sg.visible = true; sg.position.set((px + prev[0]) / 2, (py + prev[1]) / 2, (pz + prev[2]) / 2); sg.quaternion.setFromUnitVectors(UP, d.normalize()); sg.scale.set(1, l, 1); } }
        prev = [px, py + 0.02, pz]; ly = py; }
      void ly;
      setLine(lnA, A.hand, [A.x, A.y - 0.5, A.z], k(A.slack, 0.5)); } else setLine(lnA, null);
    // cerf-volant de Bastien
    const B = S.kB; KB.visible = !!B;
    if (B) { KB.position.set(B.x, B.y, B.z); KB.rotation.set(k(B.pitch), k(B.yaw), k(B.spin)); setLine(lnB, B.hand, [B.x, B.y - 0.3, B.z], k(B.slack, 0.4)); } else setLine(lnB, null);
    // chaussette en gros plan
    const h = S.hs; HS.g.visible = !!h; if (h) { HS.g.position.set(h.x, h.y, h.z); HS.g.rotation.set(0, k(h.yaw), k(h.roll)); HS.g.scale.setScalar(k(h.s, 1)); }
    // panneau et casquette
    const sg = S.sign; SG.visible = !!sg && cl(k(sg.u)) > 0; if (sg) { const u = cl(k(sg.u)); SG.position.set(sg.x ?? SIGN_AT[0], 3.2 * (1 - u) * (1 - u) * (u < 0.98 ? 1 : 0), sg.z ?? SIGN_AT[1]); SG.rotation.set(0, k(sg.yaw), 0.08 * (1 - u)); }
    const c = S.cap; CAP.visible = !!c; if (c) { CAP.position.set(c.x, c.y, c.z); CAP.rotation.set(k(c.pitch), k(c.yaw), k(c.roll)); }
    // flèches
    arrB.concat(arrY).forEach((a) => a.set(null)); let ib = 0, iy = 0;
    for (const [col, a, b, v] of S.arr || []) { const pool = col === 'b' ? arrB : arrY, i = col === 'b' ? ib++ : iy++; if (pool[i]) pool[i].set(a, b, v ?? 1); }
  };
  return { DECK: 0, clouds: [], state, onLight: () => {}, SPOTS: {} };
}
