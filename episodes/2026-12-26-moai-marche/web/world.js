// Monde de « Cette statue de pierre marche debout » (Histoire vraie, île de Pâques, essai de 2012) : plateau d'herbe sèche au bord d'une falaise,
// mer en contrebas (envAt sea), pente de la carrière avec des moai debout, une réplique de moai (S.moai) qui avance, trois cordes colorées au cou,
// frigo dans une bulle (S.frigo), anneau jaune sur la base (S.ring), flèche de penchement (S.lean), chapeau de l'archéologue (S.hat).
// Caméras côté +z, regard vers -z ; la statue marche vers +z (vers la caméra). Sol y = 0.
import { loadModels } from '../models.js';
import { propKit } from '../library/props.js';
const hash = (i, k = 0) => { const z = Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453; return z - Math.floor(z); };
export const ROPE_COL = { L: '#e8483a', R: '#2f7ad8', B: '#f2c230' };
export const NECK_H = 2.3;
export async function buildWorld(ctx) {
  const { THREE, P, world, add, box, toon } = ctx;
  const MK = await loadModels(ctx), NC = { cast: false };
  const M = (c, o = {}) => toon({ color: c, ...o }), BAS = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, fog: false, ...o });
  const grp = (x, y, z, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const skipNd = (m) => { m.userData.ndSkip = true; return m; };
  const r = P.rng(2612);
  // ---------- plateau d'herbe sèche (z de -34 à 220), falaise au nord ----------
  const straw = P.tex(cv(256, 256, (g, w, h) => { g.fillStyle = '#cdb064'; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 800; k++) { g.strokeStyle = ['rgba(170,130,60,0.5)', 'rgba(235,210,130,0.55)', 'rgba(120,150,60,0.35)'][k % 3]; g.lineWidth = 1 + r() * 1.5; const x = r() * w, y = r() * h, a = -1.2 + r() * 0.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * (6 + r() * 10), y + Math.sin(a) * (6 + r() * 10)); g.stroke(); } }), 120, 120);
  const ground = add(new THREE.PlaneGeometry(500, 254), toon({ map: straw }), 0, -0.02, 93, world, NC); ground.rotation.x = -Math.PI / 2; skipNd(ground);
  const cliff = add(box(500, 14, 3), M('#6a5444'), 0, -7.02, -35.5, world, NC); skipNd(cliff);
  for (let i = 0; i < 5; i++) skipNd(add(box(500, 0.5, 0.2), M(['#8a6a50', '#4a3a30', '#9a7a5a'][i % 3]), 0, -1.2 - i * 2.4, -33.95, world, NC));
  // ---------- sentier de terre rouge (la piste de la statue, vers +z) ----------
  const track = add(box(5.2, 0.02, 260), M('#a8764e'), 0, 0.005, 95, world, NC); skipNd(track);
  for (let i = 0; i < 40; i++) skipNd(add(box(0.5 + hash(i, 1) * 0.6, 0.02, 0.3), M('#8a5e3e'), (hash(i, 2) - 0.5) * 4.6, 0.02, -12 + i * 4.6, world, NC));
  // piquets tous les 10 m le long de la piste + portique d'arrivée à 100 m
  for (let i = 1; i <= 10; i++) { const z = i * 10 - 0.0; skipNd(add(box(0.12, 1.2, 0.12), M('#f4f1e6'), -2.9, 0.6, z, world, NC)); skipNd(add(box(0.14, 0.3, 0.14), M('#e8483a'), -2.9, 1.25, z, world, NC)); skipNd(add(box(0.12, 1.2, 0.12), M('#f4f1e6'), 2.9, 0.6, z, world, NC)); skipNd(add(box(0.14, 0.3, 0.14), M('#e8483a'), 2.9, 1.25, z, world, NC)); }
  { const z = 108; for (const sx of [-1, 1]) skipNd(add(box(0.2, 4.4, 0.2), M('#f4f1e6'), sx * 3.3, 2.2, z, world, NC));
    for (let i = 0; i < 12; i++) skipNd(add(box(0.55, 0.5, 0.06), M(i % 2 ? '#271925' : '#ffffff'), -3.0 + i * 0.55, 4.35, z, world, NC)); }
  // ---------- la statue ----------
  const STONE = ['#8d7d6c', '#7c6d5e', '#a09080'];
  const makeMoai = (parent, s = 1, o = {}) => {
    const g = new THREE.Group(); parent.add(g); g.scale.setScalar(s);
    const c = STONE[o.c ?? 0], d = STONE[1], l = STONE[2], dark = '#3a2e28';
    const body = add(new THREE.CylinderGeometry(0.5, 0.66, 2.1, 12), M(c), 0, 1.05, 0, g, NC); body.scale.set(1, 1, 0.62);
    add(new THREE.SphereGeometry(0.66, 12, 8), M(c), 0, 0.12, 0, g, NC).scale.set(1, 0.34, 0.62);          // base arrondie
    for (const sx of [-1, 1]) { add(box(0.17, 1.3, 0.3), M(d), sx * 0.57, 1.3, 0.06, g, NC); add(box(0.26, 0.18, 0.12), M(l), sx * 0.34, 0.95, 0.33, g, NC); }
    add(box(0.3, 0.18, 0.08), M(l), 0, 0.92, 0.3, g, NC);                                                   // mains jointes sur le ventre
    add(box(0.26, 0.5, 0.26), M(d), 0, 2.1, 0, g, NC);                                                      // cou
    const hd = grp(0, 2.2, 0, g);
    add(box(0.86, 1.18, 0.62), M(c), 0, 0.6, 0, hd, NC);
    add(box(0.9, 0.2, 0.7), M(l), 0, 1.22, 0, hd, NC);                                                      // dessus plat
    add(box(0.9, 0.2, 0.3), M(d), 0, 0.88, 0.32, hd, NC);                                                   // arcade
    add(box(0.17, 0.62, 0.22), M(l), 0, 0.54, 0.34, hd, NC);                                                // nez long
    add(box(0.1, 0.1, 0.12), M(dark), -0.19, 0.76, 0.34, hd, NC); add(box(0.1, 0.1, 0.12), M(dark), 0.19, 0.76, 0.34, hd, NC);   // orbites
    add(box(0.46, 0.07, 0.1), M(dark), 0, 0.22, 0.32, hd, NC);                                              // bouche
    add(box(0.5, 0.26, 0.34), M(d), 0, 0.02, 0.2, hd, NC);                                                  // menton
    for (const sx of [-1, 1]) add(box(0.1, 0.7, 0.16), M(d), sx * 0.5, 0.52, 0.04, hd, NC);                  // oreilles longues
    if (o.hair) add(new THREE.CylinderGeometry(0.28, 0.34, 0.3, 10), M('#a8452e'), 0, 1.45, 0, hd, NC);       // pukao rouge
    return g;
  };
  const mo = grp(0, 0, 0), pv = grp(0, 0, 0, mo), moai = makeMoai(pv, 1, { c: 0, hair: false });
  // statues debout dans la pente de la carrière (fond), à moitié enterrées pour certaines
  const bg = [];
  for (let i = 0; i < 16; i++) { const x = -26 + i * 3.7 + hash(i, 5) * 2, z = -26 - (i % 3) * 3.5, s = 0.9 + hash(i, 6) * 0.6;
    const g = grp(x, -0.9 * (i % 4 === 1) , z); g.rotation.y = (hash(i, 7) - 0.5) * 0.8; makeMoai(g, s, { c: i % 3, hair: i % 5 === 0 }); g.rotation.x = (hash(i, 8) - 0.5) * 0.08; bg.push(g); }
  // pente de la carrière : collines ocre derrière les statues
  const hill = (x, z, sx, sy, sz, c) => { const m = add(new THREE.SphereGeometry(1, 16, 10), M(c), x, -0.5, z, world, NC); m.scale.set(sx, sy, sz); skipNd(m); };
  hill(-12, -33, 24, 5.5, 8, '#c4a05a'); hill(16, -34, 28, 7, 9, '#b88a4a'); hill(48, -32, 22, 4.5, 8, '#c8aa68'); hill(-46, -33, 22, 5.5, 8, '#b89458');
  // ---------- décor du plateau ----------
  for (let i = 0; i < 18; i++) { const side = i % 2 ? 1 : -1, x = side * (5 + hash(i, 11) * 24), z = -18 + hash(i, 12) * 90; MK.put('campagne/rock_single_' + 'ABCDE'[i % 5], x, 0, z, { s: 0.7 + hash(i, 13) * 1.3, tint: '#cdb89a', yaw: i * 50 }); }
  const K = propKit(ctx, { seed: 262 });
  { const tg = new THREE.ConeGeometry(0.05, 0.34, 4), cols = ['#c9a24a', '#e2c878', '#b08a3c', '#a8a050'], m4 = new THREE.Matrix4(), qq = new THREE.Quaternion(), ee = new THREE.Euler(), sc = new THREE.Vector3(), pp = new THREE.Vector3();
    cols.forEach((c, j) => { const n = 2200, im = new THREE.InstancedMesh(tg, M(c), n); im.castShadow = false; im.receiveShadow = true; im.userData.ndSkip = true;
      for (let i = 0; i < n; i++) { const x = -24 + hash(i, 31 + j) * 48, z = -22 + hash(i, 41 + j) * 130, k = 0.7 + hash(i, 51 + j) * 0.9; pp.set(x, 0.12 * k, z); ee.set((hash(i, 61) - 0.5) * 0.4, hash(i, 71) * 6, (hash(i, 81) - 0.5) * 0.4); qq.setFromEuler(ee); sc.set(k, k, k); m4.compose(pp, qq, sc); im.setMatrixAt(i, m4); }
      world.add(im); }); }
  for (let i = 0; i < 9; i++) K.bush((hash(i, 21) < 0.5 ? -1 : 1) * (9 + hash(i, 22) * 16), -16 + hash(i, 23) * 80, { s: 0.6 + hash(i, 24) * 0.4, flowers: false, });
  // un camion de chantier et des caisses de matériel sur le côté
  K.crate && [[-9, 18], [-9.8, 19], [-9.4, 17.4]].forEach(([x, z]) => K.crate(x, z));
  // ---------- cordes ----------
  const ropes = ['L', 'R', 'B'].map((k) => [0, 1].map(() => add(box(0.06, 0.06, 1), M(ROPE_COL[k]), 0, 0, 0, world, NC)));
  const knots = ['L', 'R', 'B'].map((k) => add(new THREE.SphereGeometry(0.1, 8, 6), M(ROPE_COL[k]), 0, 0, 0, world, NC));
  const seg = (m, a, b) => { const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(); m.position.set(a[0] + d.x / 2, a[1] + d.y / 2, a[2] + d.z / 2); m.lookAt(b[0], b[1], b[2]); m.scale.set(1, 1, Math.max(0.01, L)); };
  // ---------- frigo dans une bulle ----------
  const fr = grp(0, 0, 0); fr.visible = false;
  add(new THREE.CircleGeometry(1.15, 32), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.97, depthWrite: false }), 0, 0.2, -0.02, fr, NC);
  const ringB = add(new THREE.RingGeometry(1.1, 1.2, 40), BAS('#271925'), 0, 0.2, -0.01, fr, NC);
  for (const [x, y, s] of [[-0.9, -1.2, 0.18], [-0.6, -1.5, 0.1]]) add(new THREE.CircleGeometry(s, 16), BAS('#ffffff'), x, y, 0, fr, NC);
  const fp = grp(0, -0.55, 0, fr);
  add(box(0.8, 1.45, 0.6), M('#f1f3f6'), 0, 0.72, 0, fp, NC); add(box(0.82, 0.04, 0.62), M('#9aa3ae'), 0, 1.0, 0, fp, NC);
  add(box(0.05, 0.28, 0.06), M('#5a6270'), -0.28, 1.2, 0.33, fp, NC); add(box(0.05, 0.4, 0.06), M('#5a6270'), -0.28, 0.6, 0.33, fp, NC);
  const arrF = [0, 1].map((i) => { const a = grp(0, 0, 0, fr); add(new THREE.ConeGeometry(0.13, 0.28, 8), BAS(i ? '#ffd23a' : '#4aa0f0'), 0, 0, 0, a, NC); a.visible = false; return a; });
  // ---------- anneau jaune sur la base + flèche de penchement ----------
  const ring = add(new THREE.TorusGeometry(0.72, 0.045, 6, 40), BAS('#ffd23a', { transparent: true, opacity: 0.95, depthWrite: false }), 0, 0.2, 0, world, NC); ring.rotation.x = Math.PI / 2; ring.visible = false;
  const lean = grp(0, 0, 0); lean.visible = false;
  add(box(0.09, 0.09, 0.9), BAS('#4aa0f0'), 0, 0, 0, lean, NC); add(new THREE.ConeGeometry(0.22, 0.4, 10), BAS('#4aa0f0'), 0, 0, 0.62, lean, NC).rotation.x = Math.PI / 2;
  // ---------- chapeau de l'archéologue ----------
  const hat = grp(0, 0, 0); hat.visible = false;
  add(new THREE.CylinderGeometry(0.33, 0.33, 0.04, 16), M('#d8c08a'), 0, 0, 0, hat, NC); add(new THREE.CylinderGeometry(0.17, 0.2, 0.2, 14), M('#c8a868'), 0, 0.12, 0, hat, NC); add(new THREE.CylinderGeometry(0.205, 0.205, 0.05, 14), M('#7a4a2a'), 0, 0.06, 0, hat, NC);
  // ---------- poussière sous la base : petits cailloux qui sautent ----------
  const dust = [0, 1, 2, 3, 4, 5].map((i) => add(new THREE.IcosahedronGeometry(0.08, 0), M('#c8a070'), 0, -2, 0, world, NC));
  return {
    DECK: 0, clouds: [],
    state(S, f) {
      const m = S.moai || { x: 0, z: 0, roll: 0, yaw: 0, lean: 0, dy: 0 };
      mo.position.set(m.x, m.dy || 0, m.z); mo.rotation.y = m.yaw || 0; pv.rotation.set(m.lean || 0, 0, m.roll || 0);
      const N = (dx, dz) => [m.x + dx, NECK_H, m.z + dz];
      const T = S.rope;   // { t (0 mou .. 1 tendu), L: [mainX, mainZ, hautX, hautZ], R: [...], B: [...] }
      ['L', 'R', 'B'].forEach((k, i) => {
        const vis = !!T && !!T[k]; ropes[i][0].visible = ropes[i][1].visible = knots[i].visible = vis; if (!vis) return;
        const neck = N(k === 'L' ? -0.46 : k === 'R' ? 0.46 : 0, k === 'B' ? -0.2 : 0.18), tt = T.t[k], a = [T[k][0], 1.15 - 0.45 * (1 - tt), T[k][1]], b = [T[k][2], 1.12 - 0.35 * (1 - tt), T[k][3]];
        seg(ropes[i][0], neck, a); seg(ropes[i][1], a, b); knots[i].position.set(neck[0], neck[1], neck[2]);
      });
      const F = S.frigo; fr.visible = !!F; if (F) { fr.position.set(F.x, F.y, F.z); fr.scale.setScalar(F.s || 1); fp.rotation.z = F.roll || 0; fp.position.x = -(F.roll || 0) * 0.6;
        arrF.forEach((a, i) => { const on = F.arr && F.arr[i]; a.visible = !!on; if (on) { a.position.set(i ? 0.95 * Math.sign(F.roll || 1) : -0.95 * Math.sign(F.roll || 1), 0.9, 0.1); a.rotation.z = (i ? -1 : 1) * Math.sign(F.roll || 1) * 1.57; } }); }
      ring.visible = !!S.ring; if (S.ring) { ring.position.set(m.x, 0.22 + (m.dy || 0), m.z); ring.scale.setScalar(1 + 0.06 * Math.sin(f * 0.5)); }
      lean.visible = !!S.lean; if (S.lean) { lean.position.set(m.x, 1.9, m.z + 0.9 + 0.1 * Math.sin(f * 0.4)); lean.rotation.set(-0.25, 0, 0); }
      const h = S.hat; hat.visible = !!h; if (h) { hat.position.set(h.x, h.y, h.z); hat.rotation.set(h.rx || 0, h.ry || 0, h.rz || 0); hat.scale.setScalar(h.s || 1); }
      dust.forEach((d, i) => { const D = S.dust; d.visible = !!D; if (!D) return; const t = ((f * 0.07 + i * 0.17) % 1), a = i * 1.7 + (D.seed || 0); d.position.set(D.x + Math.cos(a) * (0.5 + t * 0.9), 0.05 + Math.sin(t * Math.PI) * 0.45, D.z + Math.sin(a) * (0.35 + t * 0.7) + 0.4); d.scale.setScalar(1 - t * 0.7); });
    },
    onLight() {},
  };
}
