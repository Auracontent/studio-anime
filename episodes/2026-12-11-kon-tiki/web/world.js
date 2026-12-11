// Monde de « Kon-Tiki » : un port du Pérou (quai, entrepôts, grues), la haute mer (mer animée de fx3d), un récif de Polynésie et un musée à Oslo.
// Le radeau (9 troncs de balsa, cordes, cabane de bambou, mât et voile) est construit une fois (mkRaft) et posé deux fois : en mer et au musée.
// Repères : mer y = SEA_Y ; quai z <= -2.4 (dessus y = 0) ; radeau au port (0, 0) ; île x ~ 2000 ; musée x ~ 3000.
// Animé par S : raft [x, z, yaw, amp, sink], ropes (0..9 cordes posées), tight (0..1 cordes serrées), sunk (0..1 cordes enfoncées), wet (0..1 anneau d'eau de la tranche),
// tug [x, z] le remorqueur (null = absent), towLen, sail (0..1), logCarry [x, y, z]|null (le tronc porté), sign (0..1).
import { loadModels } from '../models.js';
import { waveHeight } from '../fx3d.js';
export const DECK = 0;
export const SEA_Y = -0.5;
export const IX_ISLE = 2000, IX_MUSEE = 3000;
export const RAFT_L = 6.4, RAFT_W = 3.8, LOGR = 0.22, DECK_UP = 0.3;
export const raftPose = (x, z, f, amp, sink = 0) => {
  const y = SEA_Y + waveHeight(x, z, f, amp) + 0.08 - sink * 0.3;
  const pz = waveHeight(x, z + 1.6, f, amp) - waveHeight(x, z - 1.6, f, amp), px = waveHeight(x + 2.4, z, f, amp) - waveHeight(x - 2.4, z, f, amp);
  return { y, pitch: Math.atan2(pz, 3.2) * 0.7, roll: -Math.atan2(px, 4.8) * 0.7 };
};
export async function buildWorld(ctx) {
  const { THREE, P, world, add, box, toon } = ctx;
  const NC = { cast: false };
  const MK = await loadModels(ctx);
  const r = P.rng(1947);
  const M = (c, o = {}) => toon({ color: c, ...o });
  const BAS = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const grp = (x, y, z, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const cyl = (rt, rb, h, mat, x, y, z, parent, seg = 12, o = {}) => add(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z, parent, o);
  const FONT = '900 SZpx Montserrat, "DejaVu Sans", sans-serif';

  // ================= le radeau =================
  const balsa = P.tex(cv(128, 128, (g, w, h) => { g.fillStyle = '#e8c88a'; g.fillRect(0, 0, w, h); for (let k = 0; k < 90; k++) { g.fillStyle = `rgba(150,100,50,${0.05 + r() * 0.1})`; g.fillRect(r() * w, r() * h, 18 + r() * 40, 2); } }), 3, 1);
  const wetBalsa = P.tex(cv(128, 128, (g, w, h) => { g.fillStyle = '#9a7448'; g.fillRect(0, 0, w, h); for (let k = 0; k < 90; k++) { g.fillStyle = `rgba(60,40,20,${0.08 + r() * 0.1})`; g.fillRect(r() * w, r() * h, 18 + r() * 40, 2); } }), 3, 1);
  const bamboo = P.tex(cv(128, 128, (g, w, h) => { g.fillStyle = '#c8b050'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(80,60,20,0.5)'; for (let i = 0; i < 8; i++) g.fillRect(0, i * 16 + 6, w, 3); }), 4, 2);
  const sailTex = P.tex(cv(256, 320, (g, w, h) => { g.fillStyle = '#f6ecd0'; g.fillRect(0, 0, w, h); g.fillStyle = '#d8321f'; g.beginPath(); g.arc(w / 2, h * 0.42, 70, 0, 7); g.fill();
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.strokeStyle = '#d8321f'; g.lineWidth = 12; g.beginPath(); g.moveTo(w / 2 + Math.cos(a) * 88, h * 0.42 + Math.sin(a) * 88); g.lineTo(w / 2 + Math.cos(a) * 118, h * 0.42 + Math.sin(a) * 118); g.stroke(); }
    g.fillStyle = '#271925'; g.beginPath(); g.arc(w / 2 - 24, h * 0.4, 8, 0, 7); g.arc(w / 2 + 24, h * 0.4, 8, 0, 7); g.fill(); g.fillRect(w / 2 - 22, h * 0.5, 44, 8);
    g.strokeStyle = '#7a5a30'; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, h - 12); }), 1, 1);
  const ROPE_X = [-2.4, -0.9, 0.6, 2.1];          // 4 ligatures par tronc
  const mkRaft = (parent, o = {}) => {
    const g = grp(0, 0, 0, parent), logs = [], ropes = [], grooves = [];
    const bm = toon({ map: balsa }), wm = toon({ map: wetBalsa });
    for (let i = 0; i < 9; i++) { const z = (i - 4) * (RAFT_W / 9) + 0.02, mid = Math.abs(i - 4), len = RAFT_L + (4 - mid) * 0.36;
      const L = cyl(LOGR, LOGR, len, bm, (4 - mid) * 0.18 + 0.2, 0, z, g, 12); L.rotation.z = Math.PI / 2; L.userData.wet = wm; logs.push({ m: L, bm, wm, tip: null, i });
      const tip = add(new THREE.CircleGeometry(LOGR, 12), M('#f0d8a0'), (4 - mid) * 0.18 + 0.2 + len / 2 + 0.005, 0, z, g, NC); tip.rotation.y = Math.PI / 2; logs[logs.length - 1].tip = tip;
      for (let k = 0; k < 4; k++) { const rp = add(new THREE.TorusGeometry(LOGR + 0.012, 0.06, 6, 14), M('#7a4a22'), ROPE_X[k], 0, z, g, NC); rp.rotation.y = Math.PI / 2; rp.visible = false; ropes.push({ m: rp, i, k, z });
        const gr = add(new THREE.TorusGeometry(LOGR - 0.0, 0.04, 5, 14), M('#2a1a0c'), ROPE_X[k], 0, z, g, NC); gr.rotation.y = Math.PI / 2; gr.visible = false; grooves.push({ m: gr, i, k }); } }
    // pont de bambou + cabane
    const deck = add(box(2.2, 0.07, RAFT_W - 0.5), toon({ map: bamboo }), -2.0, DECK_UP - 0.05, 0, g, NC);
    const cab = grp(-2.4, DECK_UP, 0.4, g); add(box(1.5, 1.1, 1.5), toon({ map: bamboo }), 0, 0.55, 0, cab); const roof = add(new THREE.ConeGeometry(1.35, 0.7, 4), M('#c89a3a'), 0, 1.4, 0, cab); roof.rotation.y = Math.PI / 4;
    add(box(0.5, 0.7, 0.04), M('#4a3018'), 0.4, 0.5, 0.77, cab, NC);
    // mât en bipède + voile + vergue
    const mast = grp(0.6, DECK_UP, 0, g);
    for (const s of [-1, 1]) { const p = cyl(0.07, 0.09, 4.4, M('#8a6a3a'), 0, 2.1, s * 0.5, mast, 8); p.rotation.x = -s * 0.2; }
    add(box(0.12, 0.12, 3.2), M('#8a6a3a'), 0, 4.0, 0, mast, NC);
    const sail = add(new THREE.PlaneGeometry(2.7, 2.3), toon({ map: sailTex, side: THREE.DoubleSide }), 0.06, 2.8, 0, mast, NC); sail.rotation.y = Math.PI / 2;
    // caisses d'eau et vivres sur le pont
    for (const [x, z] of [[-1.0, -1.2], [-0.3, 1.2]]) cyl(0.2, 0.2, 0.5, M('#d8a050'), x, DECK_UP + 0.28, z, g, 10, NC);
    add(box(0.5, 0.4, 0.4), M('#b0803e'), 0.9, DECK_UP + 0.22, -1.0, g, NC);
    // eau sur le pont quand le radeau est noyé
    const awash = add(box(RAFT_L + 0.3, 0.02, RAFT_W + 0.1), new THREE.MeshBasicMaterial({ color: '#4ab4d8', transparent: true, opacity: 0.55 }), 0.2, 0.1, 0, g, NC); awash.visible = false; awash.userData.ndSkip = true;
    return { g, logs, ropes, grooves, sail, awash, deck, mast };
  };
  const RF = mkRaft(world);
  const RM = mkRaft(world);   // au musée (statique)
  // le tronc porté (phrase 2) : un 10e tronc qu'on pose
  const carryLog = cyl(LOGR, LOGR, 3.6, toon({ map: balsa }), 0, 0, 0, world, 12, NC); carryLog.rotation.z = Math.PI / 2; carryLog.visible = false;
  // la tranche de tronc (explication) : posée sur le pont, elle suit le radeau
  const SL = grp(2.3, DECK_UP + 0.62, 0.9, RF.g);
  const slice = grp(0, 0, 0, SL);
  const SLR = 0.55;
  { const disc = cyl(SLR, SLR, 0.24, M('#f0d8a0'), 0, 0, 0, slice, 28); disc.rotation.x = Math.PI / 2;
    const bark = cyl(SLR + 0.01, SLR + 0.01, 0.26, M('#9a6a38'), 0, 0, 0, slice, 28, NC); bark.rotation.x = Math.PI / 2; bark.scale.set(1, 1, 1); bark.material = M('#9a6a38', { side: THREE.BackSide });
    for (let k = 1; k < 5; k++) { const ring = add(new THREE.TorusGeometry(SLR * k / 5.4, 0.008, 4, 28), M('#c8a060'), 0, 0, 0.125, slice, NC); }
    add(box(1.4, 0.06, 0.6), M('#8a6a3a'), 0, -SLR - 0.05, 0, slice, NC); add(box(0.1, 0.5, 0.3), M('#8a6a3a'), 0.5, -SLR - 0.3, 0, slice, NC); add(box(0.1, 0.5, 0.3), M('#8a6a3a'), -0.5, -SLR - 0.3, 0, slice, NC); }
  // anneau d'eau : 3 anneaux bleus qui grandissent vers le centre, de plus en plus lentement
  const wetRings = []; for (let k = 0; k < 4; k++) { const rm = add(new THREE.RingGeometry(SLR * 0.6, SLR * 0.99, 28), new THREE.MeshBasicMaterial({ color: '#2a88c8', transparent: true, opacity: 0.55 }), 0, 0, 0.131 + k * 0.001, slice, NC); wetRings.push(rm); rm.userData.ndSkip = true; }
  // la corde autour de la tranche + sa rainure
  const sRope = add(new THREE.TorusGeometry(SLR + 0.02, 0.07, 6, 28), M('#7a4a22'), 0, 0, 0, slice, NC);
  const sGroove = add(new THREE.TorusGeometry(SLR + 0.0, 0.04, 5, 28), M('#4a3018'), 0, 0, 0, slice, NC); sGroove.visible = false;
  slice.rotation.y = -0.35; SL.visible = false;

  // remorqueur
  const tug = grp(0, 0, 0); { add(box(5.2, 0.9, 1.9), M('#2f6fa8'), 0, 0.4, 0, tug); add(box(5.4, 0.12, 2.1), M('#f4ecd8'), 0, 0.88, 0, tug, NC); add(box(1.8, 1.4, 1.4), M('#f4ecd8'), -0.6, 1.6, 0, tug); add(box(1.9, 0.18, 1.5), M('#d8321f'), -0.6, 2.35, 0, tug, NC); cyl(0.2, 0.26, 1.1, M('#d8321f'), -1.4, 2.7, 0, tug, 10); add(box(0.3, 0.3, 1.9), BAS('#fff0b0'), 1.2, 1.1, 0, tug, NC); }
  tug.visible = false;
  const towRope = cyl(0.035, 0.035, 1, M('#7a4a22'), 0, 0, 0, world, 5, NC); towRope.visible = false;

  // ================= le port du Pérou =================
  const QZ = -2.4;
  const stone = P.tex(cv(256, 256, (g, w, h) => { g.fillStyle = '#a9b0b6'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(80,50,30,0.55)'; g.lineWidth = 3; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) g.strokeRect(i * 43 + (j % 2) * 20, j * 43, 43, 43); for (let k = 0; k < 90; k++) { g.fillStyle = `rgba(90,60,40,${r() * 0.1})`; g.fillRect(r() * w, r() * h, 6, 4); } }), 14, 4);
  add(box(80, 0.7, 14), toon({ map: stone }), 0, -0.35, QZ - 7, world, NC);                 // quai
  add(box(80, 0.25, 0.4), M('#6a4a32'), 0, 0.12, QZ - 0.3, world, NC);                      // bord en bois
  // entrepôts colorés + toits
  const WH = [['#d8584a', -16], ['#f2c230', -7], ['#2f9ab8', 5], ['#8a4ab8', 15], ['#ff8a30', -25]];
  for (const [c, x] of WH) { const w = 7 + r() * 2, h = 4.4 + r() * 1.4; add(box(w, h, 5), M(c), x, h / 2, QZ - 11.5, world); add(box(w + 0.4, 0.3, 5.4), M('#4a3a30'), x, h + 0.1, QZ - 11.5, world, NC);
    add(box(2, 2.6, 0.12), M('#6a4a32'), x, 1.3, QZ - 8.95, world, NC); for (const s of [-2.4, 2.4]) add(box(0.9, 1.0, 0.1), BAS('#bfe6ff'), x + s, 3.3, QZ - 8.95, world, NC); }
  // grue de port : mât, bras, câble
  { const g = grp(10.5, 0, QZ - 5); add(box(0.5, 8, 0.5), M('#2f3440'), 0, 4, 0, g); const arm = add(box(7, 0.4, 0.4), M('#d8321f'), -3.0, 7.6, 0, g); add(box(0.04, 4.2, 0.04), M('#2a2630'), -5.6, 5.4, 0, g, NC); add(box(0.5, 0.3, 0.5), M('#f2c230'), -5.6, 3.2, 0, g, NC); }
  // caisses, tonneaux, bittes, filets, cordages, voiles roulées
  for (const [x, z] of [[-5, -4], [-3.2, -5], [4.5, -3.6], [6.2, -5.4], [-9, -4.2], [9, -7], [-12, -5.5], [13, -3.6]]) { const c = MK.put('donjon/crates_stacked', x, 0, QZ + z + 1.6, { s: 1.0, yaw: r() * 60, paint: ['#d8a050', '#c0803a', '#e0b868'][Math.floor(r() * 3)] }); }
  for (const [x, z] of [[-2.6, -3.4], [2.2, -3.8], [7.8, -4.0], [-7.6, -3.0], [11, -5], [-14, -4]]) MK.put('donjon/barrel_large', x, 0, QZ + z + 0.6, { s: 0.85, paint: ['#2f7ae0', '#e8483a', '#f2c230'][Math.floor(r() * 3)] });
  for (let i = -6; i <= 6; i++) cyl(0.14, 0.18, 0.4, M('#2f3440'), i * 3.2, 0.2, QZ - 0.7, world, 8, NC);            // bittes d'amarrage
  // panneau à flèche (Polynésie) : apparaît à la phrase du but
  const signG = grp(3.0, 0, QZ - 2.2); cyl(0.07, 0.07, 3.2, M('#6a4a32'), 0, 1.6, 0, signG, 8);
  { const t = cv(512, 160, (g, w, h) => { g.fillStyle = '#fff4e0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#271925'; g.lineWidth = 10; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = '#d8321f'; g.font = FONT.replace('SZ', '78'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('POLYNÉSIE →', w / 2, h / 2 + 4); });
    add(new THREE.PlaneGeometry(2.6, 0.82), new THREE.MeshBasicMaterial({ map: P.tex(t), fog: false, side: THREE.DoubleSide }), 0, 3.0, 0.02, signG, NC); add(box(2.7, 0.9, 0.06), M('#fff4e0'), 0, 3.0, -0.03, signG, NC); }
  signG.visible = false;
  // fanions de port + drapeau du Pérou (rouge-blanc-rouge, sans emblème : tout le monde le reconnaît)
  { const fg = grp(-1.2, 0, QZ - 1.5); cyl(0.05, 0.06, 5.2, M('#cfd8e0'), 0, 2.6, 0, fg, 8); for (const [dy, c] of [[0, '#d8321f'], [0.3, '#fff4e0'], [0.6, '#d8321f']]) add(box(0.04, 0.3, 1.4), M(c), 0, 4.8 - dy, 0.75, fg, NC); }
  // montagnes lointaines (les Andes) et collines
  for (const [x, z, s, c] of [[-60, -70, 28, '#a8704a'], [20, -90, 36, '#b08058'], [75, -75, 24, '#9a6a48'], [-20, -100, 30, '#c09068']]) { const m = add(new THREE.ConeGeometry(s, s * 0.8, 7), M(c), x, s * 0.35 - 4, z, world, NC); m.scale.set(1.5, 1, 1); }

  // ================= l'île et son récif (Polynésie) =================
  const IX = IX_ISLE;
  const sand = add(new THREE.CylinderGeometry(22, 26, 0.9, 28), M('#f2dca0'), IX + 14, -0.5, -6, world, NC); sand.scale.set(1.0, 1, 0.7);
  const sandTop = add(new THREE.CylinderGeometry(15, 20, 0.4, 28), M('#f6e4b0'), IX + 15, -0.1, -7, world, NC); sandTop.scale.set(1.1, 1, 0.7);
  const palm = (x, z, s = 1, lean = 0.25) => { const g = grp(x, 0, z); g.rotation.y = r() * 6.28;
    for (let i = 0; i < 5; i++) { const t = cyl(0.14 * s * (1 - i * 0.1), 0.17 * s * (1 - i * 0.08), 1.0 * s, M(i % 2 ? '#8a6038' : '#9a6c40'), i * lean * 0.25 * s, 0.5 * s + i * 0.95 * s, 0, g, 7); t.rotation.z = -lean * 0.4 * i * 0.3; }
    const top = [lean * 1.0 * s, 5.0 * s, 0];
    for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; const lf = add(new THREE.ConeGeometry(0.28 * s, 2.6 * s, 4), M(['#3a9a4a', '#4aaa50', '#2f8a42'][i % 3]), top[0] + Math.cos(a) * 1.0 * s, top[1] - 0.2 * s, Math.sin(a) * 1.0 * s, g, NC); lf.rotation.set(Math.sin(a) * 1.2, 0, -Math.cos(a) * 1.2); lf.scale.set(1, 1, 0.35); }
    for (let i = 0; i < 3; i++) add(new THREE.SphereGeometry(0.17 * s, 6, 5), M('#7a5a2a'), top[0] + (i - 1) * 0.2 * s, top[1] - 0.4 * s, (i % 2) * 0.2, g, NC); return g; };
  for (const [x, z, s] of [[8, -4, 1.1], [12, -9, 1.3], [18, -6, 1.0], [22, -11, 1.2], [26, -5, 0.95], [15, -13, 1.15], [6, -9, 0.9]]) palm(IX + x, z, s, r() * 0.4 - 0.2);
  for (const [x, z, s] of [[5, -2.4], [9.5, -1.2], [20, -2], [24, -2.4], [2.6, -5.6]]) MK.put('campagne/rock_single_B', IX + x, -0.6, z, { s: 1.0 + (s || 0) * 0 });
  for (const [x, z] of [[-3, 3], [-1, 6], [1.5, 3.6], [3, 7], [-5, 6], [-7, 2]]) MK.put('campagne/rock_single_C', IX + x, -0.9, z, { s: 1.2 + r() * 0.6 });   // le récif : cailloux sous la surface
  for (const [x, z, c] of [[11, -2.4, '#ff8a30'], [14, -1.8, '#f07ab0'], [17, -2.6, '#f2c230'], [21, -1.6, '#2f9ab8']]) { add(box(1.8, 0.1, 0.9), M(c), IX + x, 0.1, z, world, NC); }   // nattes de plage colorées
  MK.put('donjon/barrel_small', IX + 10.5, 0, -3.4, { s: 1.0, paint: '#f2c230' }); MK.put('donjon/crates_stacked', IX + 19, 0, -3.6, { s: 1.0, paint: '#d8a050' });

  // ================= le musée d'Oslo =================
  const MX = IX_MUSEE;
  const wood = P.tex(cv(256, 256, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#b8885a' : '#c8986a'; g.fillRect(0, i * 32, w, 32); g.fillStyle = 'rgba(60,30,10,0.35)'; g.fillRect(0, i * 32, w, 2); } }), 10, 10);
  add(box(30, 0.3, 24), toon({ map: wood }), MX, -0.15, 0, world, NC);
  const mWall = M('#2f7a8a'), mWall2 = M('#f4ead0');
  add(box(30, 4.2, 0.3), mWall, MX, 2.1, -11, world, NC); add(box(30, 3.5, 0.3), mWall2, MX, 5.95, -11, world, NC); add(box(30, 0.2, 0.34), M('#d8a050'), MX, 4.2, -11, world, NC);
  add(box(0.3, 9, 24), mWall, MX - 15, 4.5, 0, world, NC); add(box(0.3, 9, 24), mWall, MX + 15, 4.5, 0, world, NC);
  add(box(30, 0.3, 24), M('#f2ead8'), MX, 9, 0, world, NC);
  for (const x of [-9, 9]) { const wg = grp(MX + x, 4.8, -10.8); add(new THREE.PlaneGeometry(3.4, 3.4), new THREE.MeshBasicMaterial({ color: '#cfeaff', fog: false }), 0, 0, 0.02, wg, NC); for (const [w, h, px, py] of [[3.7, 0.16, 0, 1.78], [3.7, 0.16, 0, -1.78], [0.16, 3.7, -1.78, 0], [0.16, 3.7, 1.78, 0], [0.1, 3.4, 0, 0]]) add(box(w, h, 0.2), M('#fff4e0'), px, py, 0.1, wg, NC); }
  // socle, barrière de cordon, spots
  add(box(9.6, 0.5, 5.6), M('#6a4a32'), MX, 0.25, -3, world); add(box(9.8, 0.1, 5.8), M('#d8a050'), MX, 0.52, -3, world, NC);
  for (const [x, z] of [[-5.4, 0.2], [5.4, 0.2], [-5.4, -6.2], [5.4, -6.2]]) cyl(0.07, 0.09, 1.1, M('#d8a050'), MX + x, 0.55, z, world, 8, NC);
  add(box(10.8, 0.04, 0.04), M('#d8321f'), MX, 1.0, 0.2, world, NC);
  for (let i = -2; i <= 2; i++) { const s = add(new THREE.ConeGeometry(0.4, 0.8, 8, 1, true), BAS('#fff6d0', { side: THREE.DoubleSide, transparent: true, opacity: 0.18 }), MX + i * 3.4, 6.4, -2, world, NC); s.userData.ndSkip = true; }
  // grands panneaux au mur (cartes, photos : des aplats sans texte compliqué)
  const banner = (x, c, t) => { const tx = cv(256, 512, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); g.fillStyle = '#fff4e0'; g.font = FONT.replace('SZ', '54'); g.textAlign = 'center'; g.textBaseline = 'middle'; t.forEach((s, i) => g.fillText(s, w / 2, 170 + i * 90)); g.strokeStyle = '#fff4e0'; g.lineWidth = 8; g.strokeRect(14, 14, w - 28, h - 28); });
    add(new THREE.PlaneGeometry(2.2, 4.4), new THREE.MeshBasicMaterial({ map: P.tex(tx), fog: false }), MX + x, 5.2, -10.8, world, NC); };
  banner(-4.8, '#d8321f', ['101', 'JOURS']); banner(4.8, '#f2c230', ['6900', 'KM']);
  MK.put('donjon/barrel_small', MX - 12, 0, -9, { s: 1.0, paint: '#d8a050' }); MK.put('donjon/crates_stacked', MX + 12, 0, -9, { s: 1.0, paint: '#d8a050' });
  for (const x of [-12, 12]) MK.put('meubles/chair_stool', MX + x, 0, 3, { s: 1.0, paint: '#f2c230' });
  RM.g.position.set(MX, 0.52 + 0.3, -3); RM.g.rotation.y = 0.0; RM.ropes.forEach((p) => { p.m.visible = true; p.m.scale.set(1, 1, 1); }); RM.grooves.forEach((p) => { p.m.visible = true; });
  RM.awash.visible = false;

  // ================= état =================
  const setLogs = (R, wet) => R.logs.forEach(({ m, bm, wm }) => { m.material = wet > 0.5 ? wm : bm; });
  const state = (S = {}, f = 0) => {
    // radeau en mer / au port / sur le récif
    const R = S.raft; RF.g.visible = !!R;
    if (R) { const [x, z, yaw, amp, sink] = R, P_ = raftPose(x, z, f, amp, sink || 0);
      RF.g.position.set(x, P_.y + (S.raftY ?? 0), z); RF.g.rotation.set(P_.roll, yaw || 0, P_.pitch); RF.g.rotation.order = 'YXZ';
      RF.awash.visible = (sink || 0) > 0.55; setLogs(RF, (sink || 0) > 0.25 ? 1 : 0); }
    // cordes posées, serrées, enfoncées
    const nRopes = S.ropes ?? 0, tight = S.tight ?? 0, sunk = S.sunk ?? 0;
    RF.ropes.forEach((p) => { const on = p.i * 4 + p.k < nRopes; p.m.visible = on; const rad = (LOGR + 0.03 - 0.03 * tight - 0.05 * sunk) / (LOGR + 0.012); p.m.scale.set(rad, rad, 1 + sunk * 0.4); });
    RF.grooves.forEach((p) => { p.m.visible = sunk > 0.05 && p.i * 4 + p.k < nRopes; });
    { const nl = S.nlogs ?? 9; const L9 = RF.logs[8]; L9.m.visible = L9.tip.visible = nl >= 9; }
    RF.sail.visible = (S.sail ?? 1) > 0.5; RF.mast.visible = (S.sail ?? 1) > 0.5;
    // le tronc porté
    carryLog.visible = !!S.logCarry; if (S.logCarry) carryLog.position.set(...S.logCarry);
    // tranche de tronc
    SL.visible = !!S.slice;
    if (S.slice) { const w = S.wet ?? 0; wetRings.forEach((rm, k) => { const t = Math.min(1, w * (1.0 - k * 0.2)); rm.visible = t > 0.02; rm.scale.setScalar(1 - 0.0); const inner = 1 - 0.78 * t * (1 - k * 0.1); rm.geometry.dispose(); rm.geometry = new THREE.RingGeometry(SLR * Math.max(0.05, 1 - inner * 0.9 - (k * 0.04)), SLR * 0.99, 28); rm.material.opacity = 0.5 - k * 0.1; });
      const sk = S.sunkSlice ?? 0; const rr = 1 - 0.1 * sk; sRope.scale.set(rr, rr, 1); sGroove.visible = sk > 0.05; sGroove.scale.set(1.0, 1.0, 1); sRope.material.color.set(sk > 0.5 ? '#5a3416' : '#7a4a22'); }
    // remorqueur et sa corde
    tug.visible = !!S.tug; if (S.tug) { const [tx, tz] = S.tug, y = SEA_Y + waveHeight(tx, tz, f, S.tugAmp ?? 0.2) + 0.1; tug.position.set(tx, y, tz); tug.rotation.y = 0;
      const a = [tx - 2.7, y + 0.9, tz], b = S.raft ? [S.raft[0] + 3.2, RF.g.position.y + 0.2, S.raft[1]] : a, len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      const slack = S.towSlack ?? 0; towRope.visible = len > 0.2 && (S.towLen ?? 1) > 0.02;
      if (towRope.visible) { towRope.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - slack * 0.4, (a[2] + b[2]) / 2); towRope.scale.set(1, len, 1); towRope.rotation.set(0, 0, Math.atan2(-(b[0] - a[0]), b[1] - a[1])); } }
    else towRope.visible = false;
    signG.visible = (S.sign ?? 0) > 0.01; signG.scale.setScalar(0.4 + 0.6 * Math.min(1, S.sign ?? 0));
  };
  return { DECK: 0, clouds: [], state, onLight: () => {} };
}
