// Monde de « La guerre des émeus » (histoire vraie, Australie-Occidentale 1932).
// Zones : champ x -70..80 (piste de terre z -4..4, blé derrière z < -4, réservoir en [22, -8]), camp x = 100, bureau du ministre x = 2000, salle de presse x = 2500.
// Animé par S : em = [[x, z, cap, phase, gait(0 arrêt/1 course), peck 0..1, roll, vis], ...] (émeus),
//   truck = [x, z, cap, rot, jolt], gun = [x, y, z, cap, jam 0..1], bullets = [[x,y,z], ...], paper (journal tenu), flag.
import { buildInterieur } from '../library/interieur.js';
import { loadModels } from '../models.js';
export const NEMU = 40;
export const RES = [22, 0, -8];           // le réservoir d'eau (plant)
export const CAMP = [100, 0, 0];
export const IX = { bureau: 2000, presse: 2500 };
export async function buildWorld(ctx) {
  const { THREE, P, world, add, box, toon } = ctx;
  const NC = { cast: false };
  const MK = await loadModels(ctx);
  const r = P.rng(1932);
  const M = (c) => toon({ color: c }), BASIC = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, fog: false, ...o });
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const grp = (x, y, z, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const cyl = (rt, rb, h, mat, x, y, z, parent, seg = 10) => add(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z, parent, NC);

  // ================================================================= sol : terre ocre + piste + blé
  const dirt = cv(512, 512, (g, w, h) => { g.fillStyle = '#d9b068'; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 700; k++) { g.fillStyle = `rgba(${170 + r() * 60 | 0},${120 + r() * 50 | 0},${60 + r() * 30 | 0},0.45)`; g.beginPath(); g.ellipse(r() * w, r() * h, 2 + r() * 10, 1 + r() * 3, r() * 3, 0, 6.283); g.fill(); }
    for (let k = 0; k < 14; k++) { g.fillStyle = 'rgba(160,110,50,0.3)'; g.fillRect(0, k * 36 + 6, w, 6); } });
  const ground = add(new THREE.PlaneGeometry(4000, 4000), toon({ map: P.tex(dirt, 400, 400) }), 0, -0.03, 0, world, NC); ground.rotation.x = -Math.PI / 2; ground.userData.ndSkip = true;
  const track = cv(512, 256, (g, w, h) => { g.fillStyle = '#c99a5c'; g.fillRect(0, 0, w, h); for (let k = 0; k < 500; k++) { g.fillStyle = `rgba(${150 + r() * 70 | 0},${100 + r() * 50 | 0},${60 + r() * 30 | 0},0.5)`; g.beginPath(); g.ellipse(r() * w, r() * h, 2 + r() * 8, 1 + r() * 3, 0, 0, 6.283); g.fill(); }
    for (const y of [0.3, 0.7]) { g.strokeStyle = 'rgba(110,70,40,0.45)'; g.lineWidth = 8; g.beginPath(); g.moveTo(0, y * h); g.lineTo(w, y * h + 3); g.stroke(); } });
  { const m = add(new THREE.PlaneGeometry(260, 8), toon({ map: P.tex(track, 26, 1) }), 20, 0.03, 0, world, NC); m.rotation.x = -Math.PI / 2; m.userData.ndSkip = true; }
  // blé : touffes de cônes dorés (instancié), sauf la piste, la zone brouté et le camp
  const BARE = [-12, 6, -12.5, -5];   // x0, x1, z0, z1 : blé mangé
  { const geo = new THREE.SphereGeometry(0.5, 6, 4); geo.translate(0, 0.35, 0);
    const cols = ['#e8b83a', '#d9a02e', '#f0c850', '#c98f2a'].map((c) => new THREE.Color(c));
    const N = 480, ims = cols.map((c, j) => new THREE.InstancedMesh(geo, toon({ color: '#' + c.getHexString() }), N / 4)), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(), p = new THREE.Vector3();
    for (let i = 0; i < N; i++) { let x, z, tries = 0;
      do { x = -75 + r() * 160; z = -5.5 - Math.pow(r(), 0.9) * 55; tries++; } while (tries < 4 && x > BARE[0] && x < BARE[1] && z > BARE[2] - 1 && z < BARE[3] + 1);
      const bare = x > BARE[0] && x < BARE[1] && z > BARE[2] && z < BARE[3], k = bare ? 0.15 : 1.5 + r() * 1.0;
      p.set(x, 0, z); e.set((r() - 0.5) * 0.3, r() * 6, (r() - 0.5) * 0.3); q.setFromEuler(e); sc.set(k * 1.6, k * 0.9, k * 1.6); m4.compose(p, q, sc); ims[i % 4].setMatrixAt(i >> 2, m4); }
    for (const im of ims) { im.castShadow = false; world.add(im); }
    // l'ocre du sol sous le blé, plus doré qu'ailleurs
    const gold = cv(256, 256, (g, w, h) => { g.fillStyle = '#dcaa40'; g.fillRect(0, 0, w, h); for (let k = 0; k < 18; k++) { g.fillStyle = k % 2 ? 'rgba(244,206,96,0.55)' : 'rgba(176,114,40,0.35)'; g.fillRect(0, k * 14, w, 8); } });
    const fm = add(new THREE.PlaneGeometry(160, 66), toon({ map: P.tex(gold, 14, 6) }), 5, 0.02, -37.5, world, NC); fm.rotation.x = -Math.PI / 2; fm.userData.ndSkip = true;
    const bare2 = cv(128, 128, (g, w, h) => { g.fillStyle = '#9a6a3a'; g.fillRect(0, 0, w, h); for (let k = 0; k < 90; k++) { g.fillStyle = 'rgba(70,40,20,0.35)'; g.fillRect(r() * w, r() * h, 8, 2); } });
    const bm = add(new THREE.PlaneGeometry(BARE[1] - BARE[0], BARE[3] - BARE[2]), toon({ map: P.tex(bare2, 3, 1.4) }), (BARE[0] + BARE[1]) / 2, 0.05, (BARE[2] + BARE[3]) / 2, world, NC); bm.rotation.x = -Math.PI / 2; bm.userData.ndSkip = true; }

  // ================================================================= décor : collines, fermes, arbres, clôtures
  for (const [x, s, tc] of [[-60, 3.2, '#e8a860'], [10, 3.6, '#e0b070'], [80, 3.2, '#e8a860'], [150, 3.0, '#e0b070']]) MK.put('campagne/hills_B', x, 0, -70, { s, yaw: x, tint: tc });
  MK.put('campagne/hills_A', 40, 0, -60, { s: 3.4, yaw: 1, tint: '#e0a860' });
  // la ferme : maison, silo à grain, moulin, clôture en bois, caisses
  MK.put('campagne/building_home_A_blue', -26, 0, -30, { s: 2.0, yaw: 20, tint: '#f0c890' });
  MK.put('campagne/building_grain', -18, 0, -34, { s: 2.0, yaw: -10, tint: '#e8c890' });
  MK.put('campagne/building_windmill_blue', 38, 0, -28, { s: 1.8, yaw: 10 });
  
  for (const [x, z, n] of [[-9.2, -1.6, 'crate_A_big'], [-8.2, -1.4, 'barrel'], [-10.4, -1.2, 'sack'], [3.8, -2.4, 'wheelbarrow'], [5.0, -2.0, 'crate_B_small'], [-12.5, -2.2, 'sack']]) MK.put('campagne/' + n, x, 0, z, { s: 1.0, yaw: x });
  for (const [x, z, n, s] of [[-14, -16, 'tree_single_A', 1.6], [12, -22, 'tree_single_B', 1.7], [30, -18, 'tree_single_A', 1.5], [-40, -24, 'tree_single_B', 1.8], [52, -14, 'tree_single_A', 1.6], [64, -26, 'tree_single_B', 1.7]]) MK.put('campagne/' + n, x, 0, z, { s, yaw: x, tint: '#a8a65a' });
  for (const [x, z, n, s] of [[-30, -12, 'rock_single_B', 1.4], [26, -3, 'rock_single_D', 1.2], [8, 3.4, 'rock_single_A', 1.0], [-5, 3.8, 'rock_single_C', 0.9], [44, -4, 'rock_single_E', 1.3], [-22, 4, 'rock_single_B', 1.1]]) MK.put('campagne/' + n, x, 0, z, { s, yaw: x * 3, tint: '#c8905a' });
  // poteaux de clôture et panneau du district
  { const g = grp(-16, 0, 2.2); cyl(0.07, 0.09, 2.2, M('#6a4a2a'), 0, 1.1, 0, g); const t = cv(512, 160, (c, w, h) => { c.fillStyle = '#f6efe0'; c.fillRect(0, 0, w, h); c.fillStyle = '#c8312c'; c.fillRect(0, 0, w, 12); c.fillRect(0, h - 12, w, 12); c.fillStyle = '#271925'; c.font = '900 64px Montserrat, Impact, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CAMPION', w / 2, h / 2 + 4); });
    add(new THREE.PlaneGeometry(1.6, 0.5), new THREE.MeshBasicMaterial({ map: P.tex(t), side: THREE.DoubleSide, fog: false }), 0, 2.0, 0.04, g, NC); }

  // ================================================================= le réservoir d'eau (le plant) : bassin de terre, remblai, eau, pompe
  { const g = grp(RES[0], 0, RES[2]);
    const bank = add(new THREE.CylinderGeometry(5.6, 6.4, 0.5, 28), M('#a8743c'), 0, 0.2, 0, g, NC); bank.scale.set(1, 1, 0.7);
    const wt = add(new THREE.CylinderGeometry(4.7, 4.7, 0.06, 28), toon({ color: '#5fb4d8' }), 0, 0.5, 0, g, NC); wt.scale.set(1, 1, 0.7);
    const sh = add(new THREE.RingGeometry(3.2, 4.5, 28), new THREE.MeshBasicMaterial({ color: '#c8ecf6', transparent: true, opacity: 0.45, side: THREE.DoubleSide, fog: false }), 0, 0.54, 0, g, NC); sh.rotation.x = -Math.PI / 2; sh.scale.set(1, 0.7, 1);
    for (let i = 0; i < 9; i++) { const a = i * 0.7; K_rock(g, Math.cos(a) * 5.3, Math.sin(a) * 3.7, 0.35 + (i % 3) * 0.12); }
    // réservoir en tôle ondulée sur pylône + abreuvoir, côté +x
    const tk = grp(7.0, 0, 1.0, g); cyl(1.2, 1.2, 1.7, M('#7aa0b8'), 0, 2.4, 0, tk, 16); cyl(1.28, 1.28, 0.12, M('#4a6a80'), 0, 3.3, 0, tk, 16); cyl(1.28, 1.28, 0.12, M('#4a6a80'), 0, 1.6, 0, tk, 16);
    for (const [dx, dz] of [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]]) cyl(0.07, 0.07, 1.6, M('#6a4a2a'), dx, 0.8, dz, tk, 6);
    add(box(2.0, 0.5, 0.7), M('#8a8a96'), -2.8, 0.25, 1.2, g, NC); add(box(1.8, 0.12, 0.5), toon({ color: '#5fb4d8' }), -2.8, 0.47, 1.2, g, NC); }
  function K_rock(g, x, z, s) { const m = add(new THREE.DodecahedronGeometry(s, 0), M('#9a8a78'), x, s * 0.3, z, g, NC); m.scale.set(1.3, 0.6, 1); m.rotation.y = x * 3; }

  // ================================================================= le camp : tentes, caisses de cartouches, pile de caisses
  { const g = grp(CAMP[0], 0, CAMP[2]);
    MK.put('campagne/tent', CAMP[0] - 9, 0, -8, { s: 1.6, yaw: 20, tint: '#d8c89a' }); MK.put('campagne/tent', CAMP[0] + 9, 0, -9, { s: 1.6, yaw: -25, tint: '#d8c89a' }); MK.put('campagne/tent', CAMP[0] + 1, 0, -14, { s: 1.8, yaw: 0, tint: '#c8b888' });
    for (const [x, z, n] of [[-5, -3, 'crate_A_big'], [-4, -3.2, 'crate_A_big'], [-4.5, -3.1, 'crate_B_big'], [-6.2, -2.6, 'crate_A_small'], [5.6, -3.2, 'crate_long_A'], [6.6, -3.0, 'crate_B_big'], [5.2, -4.2, 'barrel'], [-7.6, -3.6, 'sack'], [8.2, -2.6, 'sack']]) MK.put('campagne/' + n, CAMP[0] + x, 0, z, { s: 1.0, yaw: x });
    MK.put('campagne/flag_red', CAMP[0] - 12, 0, -3, { s: 1.4, yaw: 0, tint: '#2f56a8' });
    for (let i = 0; i < 6; i++) MK.put('campagne/rock_single_' + 'ABCDE'[i % 5], CAMP[0] - 20 + i * 8, 0, -22 + (i % 2) * 6, { s: 1.5, yaw: i, tint: '#c8905a' });
    MK.put('campagne/hills_C', CAMP[0], 0, -46, { s: 3.4, tint: '#e0b070' }); }
  // boîte de cartouches ouverte (gros plan du plan « dix mille cartouches ») : 16 douilles de laiton
  const ammo = grp(0, 0, 0); { add(box(1.1, 0.4, 0.7), M('#a8743c'), 0, 0.2, 0, ammo, NC); for (let i = 0; i < 20; i++) { const x = -0.45 + (i % 10) * 0.1, z = -0.12 + Math.floor(i / 10) * 0.24; cyl(0.04, 0.04, 0.22, M('#e8c24a'), x, 0.5, z, ammo, 8); cyl(0.03, 0.04, 0.08, M('#b87a2a'), x, 0.64, z, ammo, 8); }
    add(box(1.14, 0.06, 0.74), M('#3a4a2a'), 0, 0.42, 0, ammo, NC); ammo.visible = false; }

  // ================================================================= le camion militaire (kaki), plateau, mitrailleuse montée
  const truck = grp(0, 0, 0), tbody = grp(0, 0, 0, truck);
  { const KH = M('#8a8a4a'), KD = M('#5a5a32'), WH = M('#2f2a30');
    add(box(2.0, 0.28, 1.9), M('#4a4a34'), 0.0, 0.62, 0, tbody);                       // châssis
    add(box(1.5, 1.2, 1.9), KH, 1.55, 1.35, 0, tbody); add(box(0.7, 0.6, 1.7), BASIC('#a8d8e8'), 2.1, 1.65, 0, tbody, NC); add(box(0.5, 0.5, 1.94), KD, 2.15, 0.95, 0, tbody);   // cabine, pare-brise, capot
    add(box(0.12, 0.3, 1.5), M('#f6efe0'), 2.45, 0.95, 0, tbody, NC);                   // calandre
    for (const z of [-0.65, 0.65]) add(new THREE.SphereGeometry(0.14, 8, 6), BASIC('#ffe8a0'), 2.46, 1.0, z, tbody, NC);
    add(box(2.6, 0.16, 1.9), M('#7a5a32'), -0.7, 0.88, 0, tbody);                       // plateau en bois
    for (const z of [-0.95, 0.95]) add(box(2.6, 0.5, 0.1), M('#7a5a32'), -0.7, 1.2, z, tbody, NC); add(box(0.1, 0.5, 1.9), M('#7a5a32'), -2.0, 1.2, 0, tbody, NC);
    tbody.userData.wheels = [];
    for (const [x, z] of [[1.6, -0.98], [1.6, 0.98], [-1.3, -0.98], [-1.3, 0.98]]) { const w = grp(x, 0.45, z, tbody); const t = add(new THREE.CylinderGeometry(0.45, 0.45, 0.3, 14), M('#2f2a30'), 0, 0, 0, w, NC); t.rotation.x = Math.PI / 2; cyl(0.2, 0.2, 0.32, M('#d8d0b8'), 0, 0, 0, w, 8).rotation.x = Math.PI / 2; add(box(0.08, 0.7, 0.34), M('#d8d0b8'), 0, 0, 0, w, NC); tbody.userData.wheels.push(w); } }
  // la mitrailleuse Lewis : trépied, canon avec manchon, chargeur plat sur le dessus. Origine au pied du trépied, canon vers +x.
  function makeGun() { const g = grp(0, 0, 0), top = grp(0, 1.05, 0, g);
    for (const a of [0, 2.1, 4.2]) { const l = cyl(0.025, 0.03, 0.95, M('#2f2f38'), Math.cos(a) * 0.22, 0.5, Math.sin(a) * 0.22, g, 5); l.rotation.set(Math.sin(a) * 0.22, 0, -Math.cos(a) * 0.22); }
    add(box(0.5, 0.2, 0.16), M('#3a3a46'), 0, 0, 0, top, NC);
    const jk = cyl(0.075, 0.075, 0.95, M('#5a5a66'), 0.55, 0.04, 0, top, 10); jk.rotation.z = Math.PI / 2;
    const br = cyl(0.03, 0.03, 0.5, M('#2a2a34'), 1.2, 0.04, 0, top, 8); br.rotation.z = Math.PI / 2;
    const mag = cyl(0.19, 0.19, 0.07, M('#7a7a86'), 0.1, 0.17, 0, top, 14); add(box(0.14, 0.14, 0.12), M('#2f2f38'), -0.28, -0.06, 0, top, NC); add(box(0.08, 0.3, 0.1), M('#2f2f38'), -0.1, -0.2, 0, top, NC);
    const flash = add(new THREE.SphereGeometry(0.2, 8, 6), BASIC('#ffe06a'), 1.5, 0.04, 0, top, NC); flash.scale.set(1.8, 1, 1); flash.visible = false;
    const jam = add(new THREE.SphereGeometry(0.2, 8, 6), toon({ color: '#9a9aa4' }), 0.1, 0.4, 0, top, NC); jam.visible = false;
    g.userData = { flash, jam, top }; return g; }
  truck.scale.setScalar(1.35);
  const gun = makeGun(), tgun = makeGun(); gun.scale.setScalar(1.25); tgun.scale.setScalar(0.9); tbody.add(tgun); tgun.position.set(-1.0, 0.96, 0); tgun.visible = true;

  // ================================================================= émeus : 40, bipèdes en plumes brunes, cou bleuté, pattes qui courent
  const FEA = ['#6b4f3a', '#7a5a42', '#5c4332'].map(M), FEA2 = M('#9a7a58'), NECK = M('#6f8ea6'), LEG = M('#3a3238'), SHADOW = new THREE.MeshBasicMaterial({ color: '#3a2a20', transparent: true, opacity: 0.32, depthWrite: false, fog: false });
  const emus = [];
  for (let i = 0; i < NEMU; i++) {
    const root = grp(0, 0, 0), g = grp(0, 0, 0, root), tone = FEA[i % 3];
    const body = add(new THREE.SphereGeometry(0.5, 12, 9), tone, 0, 1.0, 0, g, NC); body.scale.set(1.35, 0.95, 0.85);
    const rump = add(new THREE.SphereGeometry(0.34, 10, 8), FEA2, -0.5, 1.06, 0, g, NC); rump.scale.set(1.0, 0.9, 0.9);
    const tuft = add(new THREE.SphereGeometry(0.3, 8, 6), tone, 0.05, 1.28, 0, g, NC); tuft.scale.set(1.4, 0.6, 0.8);
    const neckG = grp(0.5, 1.15, 0, g);
    const neck = cyl(0.055, 0.09, 0.78, NECK, 0.17, 0.33, 0, neckG, 8); neck.rotation.z = -0.38;
    const head = grp(0.36, 0.7, 0, neckG), hd = add(new THREE.SphereGeometry(0.1, 10, 8), NECK, 0, 0, 0, head, NC); hd.scale.set(1.2, 1, 0.9);
    const bk = add(new THREE.ConeGeometry(0.045, 0.2, 6), M('#3a3238'), 0.18, -0.02, 0, head, NC); bk.rotation.z = -Math.PI / 2;
    for (const z of [-0.07, 0.07]) { add(new THREE.SphereGeometry(0.04, 6, 5), BASIC('#f6e8a0'), 0.07, 0.04, z, head, NC); add(new THREE.SphereGeometry(0.02, 5, 4), BASIC('#1a1018'), 0.1, 0.04, z * 1.15, head, NC); }
    const legs = [];
    for (const z of [-0.2, 0.2]) { const hip = grp(-0.05, 0.62, z, g); const th = cyl(0.075, 0.06, 0.55, tone, 0, -0.25, 0, hip, 6); const sh = cyl(0.04, 0.04, 0.5, LEG, 0.05, -0.5, 0, hip, 6); sh.rotation.z = 0.0; add(box(0.3, 0.06, 0.14), M('#3a3238'), 0.14, -0.77, 0, hip, NC); legs.push(hip); }
    const sh = add(new THREE.CircleGeometry(0.75, 14), SHADOW, 0, 0.03, 0, root, NC); sh.rotation.x = -Math.PI / 2; sh.scale.set(1.4, 0.8, 1); sh.renderOrder = 1; sh.userData.ndSkip = true;
    root.visible = false; emus.push({ root, g, neckG, head, legs, sh });
  }

  // ================================================================= intérieurs : bureau du ministre (x 2000) et salle de presse (x 2500)
  const AM = buildInterieur(ctx, MK, { style: 'bureau', at: [IX.bureau, 0, 0], seed: 1932, murs: { haut: '#d8c8a0', bas: '#7a3a2a', liseré: '#e8c24a' } });
  const AP = buildInterieur(ctx, MK, { style: 'bureau', at: [IX.presse, 0, 0], seed: 1933, murs: { haut: '#cfe0d0', bas: '#3a5a7a', liseré: '#f2d040' } });
  // la une du journal, affichée sur le mur de la salle de presse (diegétique, lisible)
  { const t = cv(768, 512, (c, w, h) => { c.fillStyle = '#efe6cc'; c.fillRect(0, 0, w, h); c.fillStyle = '#271925'; c.font = '900 56px Montserrat, Impact, sans-serif'; c.textAlign = 'center'; c.fillText('LE JOURNAL', w / 2, 70); c.fillRect(30, 90, w - 60, 6);
      c.font = '900 64px Montserrat, Impact, sans-serif'; c.fillStyle = '#c8312c'; c.fillText("L'ARMÉE", w / 2, 190); c.fillStyle = '#271925'; c.fillText('CONTRE DES', w / 2, 270); c.fillText('VOLAILLES ?', w / 2, 350);
      c.fillStyle = '#b8ad90'; for (let i = 0; i < 4; i++) c.fillRect(60, 400 + i * 24, w - 120, 10); });
    const sheet = add(new THREE.PlaneGeometry(1.5, 1.0), new THREE.MeshBasicMaterial({ map: P.tex(t), side: THREE.DoubleSide, fog: false }), IX.presse + 1.3, 1.9, -3.85, world, NC); sheet.userData.paper = true; }

  // ================================================================= état animé
  const stateAll = (S = {}, f = 0) => {
    AM.state(S, f); AP.state(S, f);
    const em = S.em || [];
    for (let i = 0; i < NEMU; i++) { const E = emus[i], d = em[i];
      if (!d || !(d[7] ?? 1)) { E.root.visible = false; continue; }
      const [x, z, cap, ph, gait, peck, roll, vis] = d; E.root.visible = true; E.root.position.set(x, 0, z); E.g.rotation.y = -cap; E.root.scale.setScalar((0.92 + (i % 5) * 0.035) * 1.12);
      const run = gait >= 0.5, sw = run ? 0.95 : 0.0, st = Math.sin(ph * 6.283);
      E.legs[0].rotation.z = st * sw; E.legs[1].rotation.z = -st * sw;
      E.g.position.y = run ? Math.abs(Math.cos(ph * 6.283)) * 0.09 : 0; E.g.rotation.z = (roll || 0) + (run ? -0.08 : 0);
      E.neckG.rotation.z = run ? -0.25 + 0.1 * st : (peck > 0 ? 0.25 + peck * 1.35 : 0.18 * Math.sin(ph * 6.283 * 0.5)); E.head.rotation.z = peck > 0 ? -peck * 0.5 : 0; }
    const T = S.truck; truck.visible = !!T;
    if (T) { truck.position.set(T[0], 0, T[1]); truck.rotation.y = -T[2]; tbody.position.y = T[4] ? Math.abs(Math.sin(f * 1.7)) * 0.05 * T[4] : 0; tbody.userData.wheels.forEach((w) => { w.rotation.z = -T[3]; }); }
    tgun.visible = !!(T && S.tgun); if (T && S.tgun) { const a = S.tgun; tgun.userData.flash.visible = a[0] > 0; tgun.rotation.y = a[1] || 0; }
    const G = S.gun; gun.visible = !!G; if (G) { gun.position.set(G[0], G[1], G[2]); gun.rotation.y = -G[3]; gun.userData.jam.visible = G[4] > 0.5; gun.userData.flash.visible = G[5] > 0; gun.userData.flash.scale.set(1.4 + 0.8 * Math.sin(f * 9), 0.8 + 0.5 * Math.cos(f * 7), 1); }
    ammo.visible = !!S.ammo; if (S.ammo) ammo.position.set(...S.ammo);
  };
  return { DECK: 0, clouds: [], state: stateAll, onLight: () => {}, SPOTS: { bureau: AM.SPOTS, presse: AP.SPOTS } };
}
