// Monde de « Le planeur de Gimli » (Histoire vraie). Un seul monde, plusieurs scènes :
//  - l'aérodrome (origine) : prairie dorée, piste de course (x de -500 à 1700), tentes, familles, voitures, bannières ; les avions volent et atterrissent vers +x ;
//  - des plateaux loin dans le ciel (z = 3000, y = 400, hors de portée de la caméra de l'aérodrome) : cockpit (x=100), cabine (200), jauges de carburant (300),
//    carte (400), schéma d'explication (500), voiture + main à la fenêtre (600). Nuages peints autour de chaque zone.
// Animé par S : plane {x,y,z,yaw,pitch,roll,fan,gear,nose,vis}, plane2 (maquette d'explication), alarm, eng (voyants moteur), screens, dials, fuel L/R, route1/route2, hand, arrows...
import { loadModels } from '../models.js';
import { makeAvion } from '../library/avion.js';
export const DECK = 0;
export const Y0 = 400, Z0 = 3000;
export const COCK = [100, Y0, Z0], CAB = [200, Y0, Z0], FUEL = [300, Y0, Z0], MAPS = [400, Y0, Z0], EXPL = [500, Y0, Z0], CARS = [600, Y0, Z0];
export const SEAT_L = [COCK[0] - 0.75, Y0, Z0 - 0.9], SEAT_R = [COCK[0] + 0.75, Y0, Z0 - 0.9];
export const MAPW = { plane: [0.55, 1.0], win: [-0.8, -1.2], gim: [0.3, 0.1] };   // positions sur la carte (repère local, plan z = 0)
export const GLIDER = [COCK[0], Y0 + 1.5, Z0 - 1.5];                                  // la maquette de planeur collée en haut du tableau de bord
export async function buildWorld(ctx) {
  const { THREE, P, T, scene, world, add, box, toon } = ctx;
  const NC = { cast: false };
  const MK = await loadModels(ctx);
  const M = (c, o = {}) => toon({ color: c, ...o });
  const BAS = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const grp = (x, y, z, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const cyl = (rt, rb, h, mat, x, y, z, parent, seg = 16, o = {}) => add(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z, parent, o);
  const sph = (r, mat, x, y, z, parent, o = {}) => add(new THREE.SphereGeometry(r, 14, 10), mat, x, y, z, parent, o);
  const FONT = '900 SZpx Montserrat, "DejaVu Sans", sans-serif';
  const font = (s) => FONT.replace('SZ', s);
  const smooth = (t) => t * t * (3 - 2 * t);
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const k = (v, d = 0) => (v === undefined || v === null ? d : v);
  const rr = P.rng(1983);

  // ================= l'aérodrome =================
  const fields = cv(512, 512, (g, w, h) => {
    const cols = ['#dcb865', '#e3c378', '#d2a955', '#c9b566', '#e0cc88', '#d6ad62', '#bfb465', '#dfbd70'];
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = cols[(i * 3 + j * 5 + (i * j) % 3) % cols.length]; g.fillRect(i * 64, j * 64, 64, 64); }
    g.strokeStyle = 'rgba(120,80,30,0.25)'; g.lineWidth = 2; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); }
    for (let n = 0; n < 700; n++) { g.fillStyle = `rgba(${150 + rr() * 60 | 0},${110 + rr() * 50 | 0},${50 + rr() * 30 | 0},0.18)`; g.fillRect(rr() * w, rr() * h, 3 + rr() * 22, 2 + rr() * 4); }
  });
  const ground = add(new THREE.PlaneGeometry(6000, 6000), toon({ map: P.tex(fields, 60, 60) }), 600, -0.06, 0, world, NC); ground.rotation.x = -Math.PI / 2;
  const tarmac = cv(1024, 128, (g, w, h) => {
    g.fillStyle = '#585d68'; g.fillRect(0, 0, w, h);
    for (let n = 0; n < 500; n++) { g.fillStyle = `rgba(${70 + rr() * 50 | 0},${74 + rr() * 50 | 0},${84 + rr() * 50 | 0},0.35)`; g.fillRect(rr() * w, rr() * h, 4 + rr() * 30, 1 + rr() * 3); }
    g.fillStyle = '#f4f1e6'; for (let x = 0; x < w; x += 128) g.fillRect(x + 20, h / 2 - 4, 70, 8);
    g.fillRect(0, 6, w, 5); g.fillRect(0, h - 11, w, 5);
  });
  const RW0 = -500, RW1 = 1700, RWW = 46;
  const strip = add(new THREE.PlaneGeometry(RW1 - RW0, RWW), toon({ map: P.tex(tarmac, (RW1 - RW0) / 48, 1) }), (RW0 + RW1) / 2, 0.01, 0, world, NC); strip.rotation.x = -Math.PI / 2;
  // la ligne d'arrivée à damier + portique « COURSE »
  const chk = P.tex(cv(256, 64, (g) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#1c1a22' : '#f6f4ee'; g.fillRect(i * 16, j * 16, 16, 16); } }), 1, 1);
  const FIN_X = 760;
  const line = add(new THREE.PlaneGeometry(4, RWW - 6), new THREE.MeshBasicMaterial({ map: chk }), FIN_X, 0.03, 0, world, NC); line.rotation.x = -Math.PI / 2; line.rotation.z = Math.PI / 2; line.userData.ndSkip = true;
  const arch = grp(FIN_X + 40, 0, 0);
  for (const z of [-21, 21]) add(box(0.9, 8, 0.9), M('#e8483a'), 0, 4, z, arch);
  add(box(1.1, 2.2, 44), M('#2f7ae0'), 0, 8.3, 0, arch);
  const archT = P.tex(cv(1024, 200, (g, w, h) => { g.fillStyle = '#f2c230'; g.fillRect(0, 0, w, h); g.fillStyle = '#1c1a22'; g.font = font(130); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('COURSE', w / 2, h / 2 + 6); }), 1, 1);
  for (const sg of [1, -1]) { const p = add(new THREE.PlaneGeometry(9, 1.8), new THREE.MeshBasicMaterial({ map: archT }), 0.62 * sg, 8.3, 0, arch, NC); p.rotation.y = sg > 0 ? Math.PI / 2 : -Math.PI / 2; p.userData.ndSkip = true; }
  // pneus empilés, plots, fanions le long de la piste
  const tyre = M('#26262c'), tyreW = M('#f4f1e6');
  const tyreStack = (x, z) => { for (let i = 0; i < 3; i++) { const t = add(new THREE.TorusGeometry(0.5, 0.2, 8, 16), i % 2 ? tyreW : tyre, x, 0.22 + i * 0.4, z, world); t.rotation.x = Math.PI / 2; } };
  for (let x = -300; x <= 1500; x += 90) for (const z of [-24.5, 24.5]) tyreStack(x + (z > 0 ? 20 : 0), z);
  const cone = (x, z) => { cyl(0.05, 0.28, 0.7, M('#ff7a1a'), x, 0.35, z, world, 10); cyl(0.17, 0.2, 0.12, M('#fff4e0'), x, 0.3, z, world, 10, NC); };
  for (let x = 520; x < 1000; x += 24) { cone(x, -17); cone(x, 17); }
  for (let x = -400; x < 1600; x += 60) for (const z of [-27, 27]) { const fl = ['#e8483a', '#2f7ae0', '#f2c230', '#ff8ab0'][(x / 60 + (z > 0 ? 1 : 0) | 0) & 3]; cyl(0.04, 0.04, 3.2, M('#e4e0d4'), x, 1.6, z, world, 6, NC); const f = add(new THREE.PlaneGeometry(1.4, 0.9), new THREE.MeshBasicMaterial({ color: fl, side: THREE.DoubleSide }), x + 0.7, 2.7, z, world, NC); f.userData.ndSkip = true; }
  // tribune de bois, tentes rayées, tables de pique-nique, parasols : la fête de famille (autour de x = 940-1010)
  const blanket = (x, z, c1, c2, w = 2.6, d = 2.0) => { const t = P.tex(cv(128, 128, (g) => { g.fillStyle = c1; g.fillRect(0, 0, 128, 128); g.fillStyle = c2; for (let i = 0; i < 4; i++) g.fillRect(i * 32, 0, 16, 128); for (let j = 0; j < 4; j++) g.fillRect(0, j * 32, 128, 8); }), w, d);
    const b = add(new THREE.PlaneGeometry(w, d), toon({ map: t }), x, 0.04, z, world, NC); b.rotation.x = -Math.PI / 2; return b; };
  for (const [x, z, a, b] of [[944, -9, '#e8483a', '#fff4d0'], [955, 8, '#2f7ae0', '#fff4d0'], [972, -3, '#f2c230', '#e8483a'], [988, 10, '#ff8ab0', '#fff4d0'], [996, -10, '#4ac8c0', '#fff4d0'], [1010, 1, '#e8483a', '#f2c230']]) blanket(x, z, a, b);
  const parasol = (x, z, c) => { cyl(0.04, 0.04, 2.6, M('#e4e0d4'), x, 1.3, z, world, 6, NC); const t = cyl(0.05, 1.5, 0.55, M(c), x, 2.7, z, world, 12); const t2 = cyl(0.05, 1.5, 0.55, M('#fff4e0'), x, 2.7, z, world, 12, { cast: false }); t2.scale.set(1.001, 1.0, 1.001); t2.visible = false; };
  parasol(947, -7, '#e8483a'); parasol(958, 10, '#2f7ae0'); parasol(990, 12, '#f2c230'); parasol(1000, -8, '#ff8ab0');
  for (const [x, z, c, yaw] of [[975, -22, '#e8483a', 0], [1004, 19, '#2f7ae0', 180], [930, 20, '#f2c230', 180]]) MK.put('campagne/tent', x, 0, z, { yaw, s: 2.2, paint: c });
  for (const [x, z] of [[966, 13], [1020, -6], [938, -14]]) { MK.put('donjon/table_long_tablecloth_decorated_A', x, 0, z, { yaw: 90, s: 1.0 }); }
  for (const [x, z, c] of [[1030, 20, 'blue'], [1030, -20, 'red'], [915, 23, 'yellow'], [915, -23, 'red']]) MK.put('campagne/flag_' + c, x, 0, z, { s: 2.4 });
  for (const [x, z] of [[1035, 5], [1032, -12], [1040, 14]]) MK.put('donjon/barrel_large', x, 0, z, { s: 1.0, paint: '#c9742e' });
  for (const [x, z, p] of [[1060, -30, 'A'], [1090, 38, 'B'], [880, -42, 'A'], [840, 46, 'B'], [1120, 10, 'A']]) MK.put('campagne/tree_single_' + p, x, 0, z, { s: 3, tint: '#f0b860' });
  MK.put('campagne/tent', 962, 0, -10, { yaw: 0, s: 2.6, paint: '#f2c230' }); MK.put('campagne/tent', 948, 0, -11, { yaw: 0, s: 2.4, paint: '#2f7ae0' }); parasol(953, -5, '#ff8ab0'); parasol(967, -6, '#4ac8c0');
  for (const [x, z] of [[958, -3], [946, -6]]) MK.put('donjon/table_long_tablecloth_decorated_A', x, 0, z, { yaw: 90, s: 1.0 });
  for (const x of [950, 955, 960, 965, 970]) { MK.put('campagne/flag_' + ['red', 'blue', 'yellow', 'green', 'red'][(x / 5) % 5 | 0], x, 0, -14, { s: 2.2 }); }
  // ballons de fête
  const balloons = []; for (let i = 0; i < 12; i++) { const c = ['#e8483a', '#2f7ae0', '#f2c230', '#ff8ab0', '#4ac8c0', '#9a5ad8'][i % 6], x = 940 + rr() * 80, z = -10 + rr() * 22, y = 3 + rr() * 2.5;
    const b = sph(0.38, M(c), x, y, z, world, NC); b.scale.set(1, 1.2, 1); balloons.push([b, y, i]); cyl(0.01, 0.01, y, BAS('#f4ecd8'), x, y / 2, z, world, 3, NC); }
  // voitures de course (jouets colorés, numéros) : certaines roulent
  const mkCar = (col, num) => { const g = grp(0, 0, 0);
    add(box(4.4, 0.7, 1.9), M(col), 0, 0.6, 0, g); add(box(2.0, 0.55, 1.5), M(col), -0.3, 1.15, 0, g); add(box(1.6, 0.4, 1.4), BAS('#2a3a5a'), -0.2, 1.18, 0, g, NC);
    add(box(0.5, 0.5, 2.8), M('#1c1a22'), -2.1, 1.05, 0, g); add(box(0.6, 0.1, 2.6), M('#f4f1e6'), -2.1, 1.35, 0, g, NC);
    const numT = P.tex(cv(128, 128, (c) => { c.fillStyle = '#fff4e0'; c.beginPath(); c.arc(64, 64, 58, 0, 7); c.fill(); c.fillStyle = '#1c1a22'; c.font = font(76); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(num), 64, 68); }), 1, 1);
    for (const sz of [1, -1]) { const p = add(new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshBasicMaterial({ map: numT, transparent: true }), 0.7, 0.65, sz * 0.96, g, NC); if (sz < 0) p.rotation.y = Math.PI; }
    const ws = []; for (const [x, z] of [[1.4, 0.95], [1.4, -0.95], [-1.4, 0.95], [-1.4, -0.95]]) { const w = add(new THREE.CylinderGeometry(0.42, 0.42, 0.4, 14), tyre, x, 0.42, z, g); w.rotation.x = Math.PI / 2; ws.push(w); }
    return { g, ws }; };
  const cars = [[mkCar('#e8483a', 7), 892, -9], [mkCar('#2f7ae0', 23), 889, 8], [mkCar('#f2c230', 3), 900, 14]];
  for (const [c, x, z] of cars) c.g.position.set(x, 0, z);
  const racer = mkCar('#ff7a1a', 12); racer.g.visible = false;

  // nuages peints autour d'une zone (billboards)
  const clouds = [];
  const cloudRing = (cx, cy, cz, n, seed, rmin, rmax, dy = [-60, 80]) => { const r = P.rng(seed);
    for (let i = 0; i < n; i++) { const c = cv(600, 400, () => {}); const pen = new T.Pen(c.getContext('2d')); pen.ol = 0; pen.g.translate(300, 200); pen.g.scale(1.4, 1.2); pen.g.translate(-300, -200); T.fxCloud(pen, i + 1 + seed);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: P.tex(c), transparent: true, fog: false, depthWrite: false }));
      const a = r() * 6.283, d = rmin + r() * (rmax - rmin); m.position.set(cx + Math.cos(a) * d, cy + dy[0] + r() * (dy[1] - dy[0]), cz + Math.sin(a) * d); m.scale.setScalar(120 + r() * 160); m.userData.ndSkip = true; m.renderOrder = -1; scene.add(m); clouds.push(m); } };
  cloudRing(600, 0, 0, 10, 11, 600, 1000, [160, 420]);         // aérodrome : cumulus à l'horizon
  cloudRing(300, Y0, Z0, 14, 21, 380, 800, [-120, 90]);        // plateaux : mer de nuages tout autour
  // les nuages du vol à haute altitude (plateau de l'avion en altitude, au-dessus de l'aérodrome)
  const HIGH = [-900, 400, 0];
  cloudRing(HIGH[0], HIGH[1], HIGH[2], 18, 31, 90, 520, [-140, -30]);

  // ================= avions =================
  const A1 = makeAvion(ctx, { scale: 1 });
  const A2 = makeAvion(ctx, { scale: 0.045 });   // la maquette d'explication (2 m)
  A2.set({ x: EXPL[0], y: EXPL[1] + 1.6, z: EXPL[2] });

  // ================= le cockpit =================
  const C = grp(COCK[0], COCK[1], COCK[2]);
  const mWall = M('#8795ad'), mFloor = M('#4a5163'), mDash = M('#2f3547'), mPanel = M('#3d4560'), mTrim = M('#c9ced8');
  add(box(3.6, 0.1, 9), mFloor, 0, -0.05, 2.5, C);
  add(box(0.1, 2.6, 9), mWall, -1.8, 1.3, 2.5, C); add(box(0.1, 2.6, 9), mWall, 1.8, 1.3, 2.5, C);
  add(box(3.6, 0.1, 9), M('#aab4c6'), 0, 2.55, 2.5, C); add(box(3.6, 2.6, 0.1), mWall, 0, 1.3, 7.0, C);
  // façade avant : soubassement, montants, linteau (le ciel se voit entre les montants)
  add(box(3.6, 1.15, 0.5), mDash, 0, 0.58, -1.95, C);
  add(box(3.6, 0.4, 0.4), mWall, 0, 2.35, -2.0, C);
  for (const x of [-1.78, -0.62, 0.0, 0.62, 1.78]) add(box(0.14, 1.3, 0.2), M('#aab0bd'), x, 1.8, -2.0, C);
  // planche de bord incliné : écrans, voyants, cadrans de secours
  const glare = add(box(3.2, 0.14, 0.55), M('#232838'), 0, 1.22, -1.7, C);
  const dashFace = grp(0, 0.82, -1.64, C); dashFace.rotation.x = -0.25;
  add(box(3.3, 0.7, 0.12), mPanel, 0, 0, 0, dashFace);
  const scrCols = ['#27c4ff', '#35e08a', '#27c4ff'];
  const screens = [];
  const scr = (x, y, w, h, c) => { const m = add(new THREE.PlaneGeometry(w, h), BAS(c), x, y, 0.07, dashFace, NC); m.userData.ndSkip = true; m.userData.on = c; screens.push(m); add(box(w + 0.05, h + 0.05, 0.04), M('#14171f'), x, y, 0.045, dashFace, NC); return m; };
  scr(-0.46, 0.1, 0.42, 0.36, scrCols[0]); scr(0.0, 0.1, 0.42, 0.36, scrCols[1]); scr(0.46, 0.1, 0.42, 0.36, scrCols[2]);
  const lampMat = (c) => new THREE.MeshBasicMaterial({ color: c });
  const lamps = [];
  const lamp = (x, y, c) => { const l = add(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 12), lampMat(c), x, y, 0.07, dashFace, NC); l.rotation.x = Math.PI / 2; l.userData.ndSkip = true; l.userData.c = c; lamps.push(l); return l; };
  const alarmLamps = [lamp(-0.5, 0.31, '#ff2a2a'), lamp(0.5, 0.31, '#ff2a2a'), lamp(-0.25, 0.31, '#ffb02a'), lamp(0.25, 0.31, '#ffb02a')];
  const engLamps = [lamp(-0.1, -0.3, '#ff2a2a'), lamp(0.1, -0.3, '#ff2a2a')];
  // gros voyants rouges d'alarme au-dessus de la planche de bord (flashent)
  const beacons = [-1, 1].map((s) => { const b = add(new THREE.BoxGeometry(0.34, 0.2, 0.1), lampMat('#ff2a2a'), s * 0.62, 1.4, -1.55, C, NC); b.userData.ndSkip = true; return b; });
  // les cadrans de secours (petits cadrans ronds, restent allumés)
  const dialT = P.tex(cv(256, 256, (g) => { g.fillStyle = '#f4f1e6'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.strokeStyle = '#1c1a22'; g.lineWidth = 8; g.stroke();
    g.lineWidth = 6; for (let i = 0; i < 11; i++) { const a = Math.PI * (0.75 + i * 0.15); g.beginPath(); g.moveTo(128 + Math.cos(a) * 92, 128 + Math.sin(a) * 92); g.lineTo(128 + Math.cos(a) * 112, 128 + Math.sin(a) * 112); g.stroke(); }
    g.fillStyle = '#e8483a'; g.beginPath(); g.arc(128, 128, 112, Math.PI * 1.75, Math.PI * 2.25); g.arc(128, 128, 96, Math.PI * 2.25, Math.PI * 1.75, true); g.fill(); }), 1, 1);
  const needles = [];
  const mkDial = (x, y, r, parent) => { const d = add(new THREE.CircleGeometry(r, 24), new THREE.MeshBasicMaterial({ map: dialT }), x, y, 0.075, parent, NC); d.userData.ndSkip = true;
    const nd = add(box(r * 0.08, r * 0.85, 0.02), BAS('#1c1a22'), 0, r * 0.4, 0.01, new THREE.Group(), NC); const pivot = new THREE.Group(); pivot.position.set(x, y, 0.09); parent.add(pivot); pivot.add(nd); nd.position.set(0, r * 0.4, 0); needles.push(pivot); return d; };
  const stby = grp(0, -0.2, 0, dashFace); stby.position.set(0, -0.0, 0); dashFace.add(stby);
  mkDial(-0.46, -0.2, 0.13, dashFace); mkDial(0.46, -0.2, 0.13, dashFace); mkDial(0, -0.2, 0.13, dashFace);
  needles.length = 3;
  // pédale + manettes de poussée (levier) au centre
  const quad = grp(0, 0, -0.55, C);
  add(box(0.4, 0.55, 0.9), mDash, 0, 0.28, 0, quad);
  const thr = [-0.1, 0.1].map((x) => { const t = grp(x, 0.58, 0.15, quad); add(box(0.07, 0.07, 0.4), M('#e8483a'), 0, 0, -0.2, t); add(new THREE.SphereGeometry(0.075, 10, 8), M('#f2c230'), 0, 0, -0.42, t); return t; });
  // manches (volants) + palonniers
  const yokes = [-1, 1].map((s) => { const y = grp(s * 0.75, 0.85, -0.3, C); add(box(0.07, 0.5, 0.07), mTrim, 0, -0.3, -0.05, y); const wheel = grp(0, 0, 0.1, y); add(new THREE.TorusGeometry(0.18, 0.03, 8, 20), M('#1c1a22'), 0, 0, 0, wheel); add(box(0.4, 0.05, 0.05), M('#1c1a22'), 0, 0, 0, wheel); y.userData.wheel = wheel; return y; });
  const pedals = [-1, 1].map((s) => [-0.12, 0.12].map((dx) => { const p = add(box(0.16, 0.3, 0.05), M('#2a2e3a'), s * 0.75 + dx, 0.2, -0.25, C); p.rotation.x = -0.3; return p; })).flat();
  // sièges : assise et dossier bas
  for (const s of [-1, 1]) { add(box(0.62, 0.14, 0.62), M('#e8883a'), s * 0.75, 0.55, -0.9, C); add(box(0.66, 0.9, 0.14), M('#e8883a'), s * 0.75, 1.0, -1.25, C); }
  // panneau de plafond
  add(box(1.6, 0.18, 0.8), mPanel, 0, 2.38, -1.4, C); for (let i = 0; i < 12; i++) add(box(0.06, 0.04, 0.06), BAS(i % 3 ? '#ffd04a' : '#4ac8ff'), -0.7 + i * 0.13, 2.28, -1.4, C, NC).userData.ndSkip = true;
  // la maquette de planeur collée en haut du planche de bord (le plant) : ailes longues, queue en T
  const gl = grp(0, 1.31, -1.62, C); gl.rotation.y = 0.15;
  add(box(0.13, 0.05, 0.62), M('#f4f1e6'), 0, 0.02, 0, gl).rotation.y = 1.5708;
  add(box(0.8, 0.012, 0.09), M('#e8483a'), 0, 0.06, 0, gl, NC); add(box(0.015, 0.1, 0.1), M('#e8483a'), -0.3, 0.09, 0, gl, NC); add(box(0.015, 0.012, 0.16), M('#f4f1e6'), -0.32, 0.14, 0, gl, NC);
  const base = add(box(0.18, 0.04, 0.12), M('#8a5a32'), 0, -0.0, 0, gl);
  // une photo du planeur collée au tableau (rectangle sur la face de la planche de bord)
  // grain de décor : sac de sport + casquette sur le siège
  // ================= la cabine =================
  const B = grp(CAB[0], CAB[1], CAB[2]);
  add(box(4.4, 0.1, 9), M('#6a6f80'), 0, -0.05, 0, B); add(box(0.1, 2.5, 9), M('#e8e0cf'), -2.2, 1.25, 0, B); add(box(0.1, 2.5, 9), M('#e8e0cf'), 2.2, 1.25, 0, B);
  add(box(4.4, 0.1, 9), M('#f4f0e6'), 0, 2.55, 0, B); add(box(4.4, 2.5, 0.1), M('#e8e0cf'), 0, 1.25, -4.5, B); add(box(4.4, 2.5, 0.1), M('#e8e0cf'), 0, 1.25, 4.5, B);
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const w = add(new THREE.PlaneGeometry(0.32, 0.45), BAS('#8fd0ff'), s * 2.14, 1.4, -3.6 + i * 1.5, B, NC); w.rotation.y = -s * Math.PI / 2; w.userData.ndSkip = true;
    add(box(0.5, 0.35, 1.2), M('#d8d0bf'), s * 1.95, 2.3, -3.6 + i * 1.5, B, NC); }
  const seatCols = ['#2f7ae0', '#2f7ae0'];
  for (let i = 0; i < 6; i++) for (const x of [-1.55, -0.95, 0.95, 1.55]) { add(box(0.5, 0.12, 0.55), M('#2f6fc0'), x, 0.5, -3.6 + i * 1.5 + 0.4, B); add(box(0.5, 0.75, 0.12), M('#2f6fc0'), x, 0.9, -3.6 + i * 1.5 - 0.35, B); }
  add(box(1.0, 0.04, 9), M('#e8483a'), 0, 0.02, 0, B, NC);

  // ================= les jauges de carburant (livres / kilos) =================
  const F = grp(FUEL[0], FUEL[1], FUEL[2]);
  add(box(12, 0.1, 9), M('#f0e4c8'), 0, -0.05, 0, F); add(box(12, 6, 0.1), M('#e8883a'), 0, 3, -2.4, F); add(box(12, 0.5, 0.2), M('#8a3a1c'), 0, 0.25, -2.3, F);
  const signT = (txt, bg, fg, w = 1024, h = 256, sz = 150) => P.tex(cv(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = fg; g.lineWidth = 10; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = fg; g.font = font(sz); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 8); }), 1, 1);
  const tank = (x, label, bg) => { const T_ = grp(x, 0, 0, F);
    add(box(1.3, 0.2, 1.3), M('#3a3f50'), 0, 0.1, 0, T_); const liq = add(new THREE.CylinderGeometry(0.5, 0.5, 2, 24), M('#ffb02a'), 0, 0.2, 0, T_, NC); liq.geometry.translate(0, 1, 0);
    const gl = add(new THREE.CylinderGeometry(0.58, 0.58, 2.2, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#bfe8ff', transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false }), 0, 1.3, 0, T_, NC); gl.userData.ndSkip = true;
    for (let i = 0; i <= 10; i++) add(box(0.22, 0.03, 0.03), BAS('#1c1a22'), 0.6, 0.3 + i * 0.2, 0.05, T_, NC);
    add(box(1.3, 0.2, 1.3), M('#3a3f50'), 0, 2.5, 0, T_);
    const pl = add(new THREE.PlaneGeometry(1.7, 0.5), new THREE.MeshBasicMaterial({ map: signT(label, bg, '#fff4e0', 768, 224, 96) }), 0, 3.0, 0.1, T_, NC); pl.userData.ndSkip = true;
    return liq; };
  const liqL = tank(-1.25, 'IL FALLAIT', '#2fa86a'), liqR = tank(1.25, 'IL Y AVAIT', '#d8321f');
  const bigSign = add(new THREE.PlaneGeometry(4.2, 1.1), new THREE.MeshBasicMaterial({ map: signT('LIVRES ≠ KILOS', '#fff4e0', '#1c1a22', 1024, 256, 130) }), 0, 4.15, -2.3, F, NC); bigSign.userData.ndSkip = true;
  const fuelNeedle = grp(0, 0, 0, F);   // jauge murale demi-pleine, ci-dessous
  const gaugeT = P.tex(cv(512, 512, (g) => { g.fillStyle = '#fff4e0'; g.beginPath(); g.arc(256, 256, 244, 0, 7); g.fill(); g.strokeStyle = '#1c1a22'; g.lineWidth = 16; g.stroke();
    for (let i = 0; i <= 10; i++) { const a = Math.PI * (1 + i * 0.1); g.lineWidth = 12; g.beginPath(); g.moveTo(256 + Math.cos(a) * 190, 256 + Math.sin(a) * 190); g.lineTo(256 + Math.cos(a) * 225, 256 + Math.sin(a) * 225); g.stroke(); }
    g.fillStyle = '#d8321f'; g.beginPath(); g.arc(256, 256, 226, Math.PI, Math.PI * 1.2); g.arc(256, 256, 180, Math.PI * 1.2, Math.PI, true); g.fill();
    g.fillStyle = '#1c1a22'; g.font = font(70); g.textAlign = 'center'; g.fillText('E', 70, 330); g.fillText('F', 442, 330); }), 1, 1);
  const gauge = add(new THREE.CircleGeometry(0.9, 32), new THREE.MeshBasicMaterial({ map: gaugeT }), 0, 3.0, -2.25, F, NC); gauge.visible = false; gauge.userData.ndSkip = true;
  const gNeedle = grp(0, 3.0, -2.2, F); gNeedle.visible = false; add(box(0.07, 0.7, 0.03), BAS('#1c1a22'), 0, 0.3, 0, gNeedle, NC);

  // ================= la carte (Winnipeg trop loin, Gimli tout près) =================
  const Mp = grp(MAPS[0], MAPS[1], MAPS[2]);
  add(box(8, 0.1, 6), M('#6a4a32'), 0, -0.05, 0, Mp); add(box(8, 5.5, 0.1), M('#2f6fc0'), 0, 2.7, -0.7, Mp);
  const mapT = P.tex(cv(704, 1024, (g, w, h) => {
    g.fillStyle = '#ecd9a0'; g.fillRect(0, 0, w, h);
    for (let n = 0; n < 600; n++) { g.fillStyle = `rgba(${170 + rr() * 50 | 0},${140 + rr() * 50 | 0},${80 + rr() * 30 | 0},0.18)`; g.fillRect(rr() * w, rr() * h, 6 + rr() * 30, 2 + rr() * 6); }
    const X = (x) => (x + 1.1) / 2.2 * w, Y = (y) => (1.6 - y) / 3.2 * h;
    g.fillStyle = '#6fb7e6'; g.beginPath(); g.moveTo(X(0.45), Y(1.6)); g.bezierCurveTo(X(0.15), Y(1.0), X(0.65), Y(0.5), X(0.3), Y(-0.25)); g.lineTo(X(0.75), Y(-0.45)); g.bezierCurveTo(X(1.0), Y(0.4), X(1.0), Y(1.0), X(1.1), Y(1.6)); g.closePath(); g.fill();
    g.strokeStyle = '#3a78b0'; g.lineWidth = 6; g.stroke();
    g.strokeStyle = '#d8b878'; g.lineWidth = 9; g.beginPath(); g.moveTo(0, Y(-0.7)); g.lineTo(X(-0.2), Y(-0.9)); g.lineTo(w, Y(-1.0)); g.stroke();
    const town = (p, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(X(p[0]), Y(p[1]), r, 0, 7); g.fill(); g.strokeStyle = '#1c1a22'; g.lineWidth = 7; g.stroke(); };
    // Winnipeg : grosse ville (immeubles)
    const wp = MAPW.win; g.fillStyle = '#c8c8d4'; for (const [dx, dh] of [[-50, 60], [-18, 100], [14, 80], [46, 52]]) { g.fillRect(X(wp[0]) + dx - 14, Y(wp[1]) - dh, 28, dh); g.strokeStyle = '#1c1a22'; g.lineWidth = 5; g.strokeRect(X(wp[0]) + dx - 14, Y(wp[1]) - dh, 28, dh); }
    town(MAPW.win, 20, '#e8483a'); town(MAPW.gim, 22, '#2fa86a');
    g.fillStyle = '#1c1a22'; g.font = font(54); g.textAlign = 'center'; g.fillText('WINNIPEG', X(wp[0]) + 10, Y(wp[1]) + 84); g.fillText('GIMLI', X(MAPW.gim[0]) - 74, Y(MAPW.gim[1]) + 12);
  }), 1, 1);
  const mapPl = add(new THREE.PlaneGeometry(2.2, 3.2), new THREE.MeshBasicMaterial({ map: mapT }), 0, 2.2, -0.6, Mp, NC); mapPl.userData.ndSkip = true;
  add(box(2.36, 0.08, 0.08), M('#5a3a22'), 0, 3.84, -0.62, Mp); add(box(2.36, 0.08, 0.08), M('#5a3a22'), 0, 0.56, -0.62, Mp);
  add(box(0.08, 3.3, 0.08), M('#5a3a22'), -1.14, 2.2, -0.62, Mp); add(box(0.08, 3.3, 0.08), M('#5a3a22'), 1.14, 2.2, -0.62, Mp);
  const mp = (p) => [p[0], 2.2 + p[1], -0.54];                                                  // repère carte -> repère plateau
  // l'avion sur la carte (petit avion blanc + traînée)
  const AP = grp(...mp(MAPW.plane), Mp); add(box(0.2, 0.05, 0.05), M('#f6f4ee'), 0, 0, 0.0, AP, NC); add(box(0.05, 0.05, 0.28), M('#f6f4ee'), 0.02, 0, 0, AP, NC); add(box(0.06, 0.12, 0.04), M('#d8321f'), -0.1, 0.05, 0, AP, NC); AP.rotation.z = 2.4;
  // pointillés : route 1 vers Winnipeg (trop loin, rouge), route 2 vers Gimli (verte)
  const dots = (a, b, col, n) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1), d = add(new THREE.SphereGeometry(0.035, 6, 5), BAS(col), ...mp([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]), Mp, NC); d.visible = false; d.userData.ndSkip = true; return d; });
  const route1 = dots(MAPW.plane, MAPW.win, '#d8321f', 26), route2 = dots(MAPW.plane, MAPW.gim, '#2fa86a', 12);
  const crossX = [add(box(0.4, 0.06, 0.03), BAS('#d8321f'), ...mp([MAPW.win[0] + 0.45, MAPW.win[1] + 0.55]), Mp, NC), add(box(0.4, 0.06, 0.03), BAS('#d8321f'), ...mp([MAPW.win[0] + 0.45, MAPW.win[1] + 0.55]), Mp, NC)];
  crossX[0].rotation.z = 0.7; crossX[1].rotation.z = -0.7; crossX.forEach((c) => { c.visible = false; c.userData.ndSkip = true; });
  // la main qui désigne
  const mkHand = (sleeve, skin) => { const G = grp(0, 0, 0, world); const arm = add(new THREE.CylinderGeometry(0.05, 0.065, 1, 10), M(sleeve), 0, 0, 0, G, NC), hand = sph(0.08, M(skin), 0, 0, 0, G, NC); hand.scale.set(0.9, 0.7, 0.9);
    const fing = add(new THREE.CylinderGeometry(0.02, 0.025, 0.14, 6), M(skin), 0.0, 0.08, 0.0, hand, NC); G.userData = { arm, hand, fing }; G.visible = false; return G; };
  const UP = new THREE.Vector3(0, 1, 0), tmp = new THREE.Vector3();
  const setHand = (G, p, from) => { G.visible = !!p; if (!p) return; const { arm, hand } = G.userData, a = new THREE.Vector3(...from), b = new THREE.Vector3(...p);
    hand.position.copy(b); tmp.copy(b).sub(a); const len = tmp.length(); arm.position.copy(a).add(b).multiplyScalar(0.5); arm.scale.set(1, len, 1); arm.quaternion.setFromUnitVectors(UP, tmp.normalize());
    hand.quaternion.copy(arm.quaternion); };
  const HP = mkHand('#3b6fb0', '#e8b890');
  const HC = mkHand('#2f7ae0', '#f0c8a0');

  // ================= le schéma d'explication : flèches =================
  const mkArrow = (col, parent, w = 0.05) => { const g = grp(0, 0, 0, world); const sh = add(new THREE.CylinderGeometry(w, w, 1, 8), BAS(col), 0, 0.5, 0, g, NC), hd = add(new THREE.ConeGeometry(w * 2.6, w * 5, 10), BAS(col), 0, 1, 0, g, NC);
    sh.userData.ndSkip = hd.userData.ndSkip = true; g.userData = { sh, hd, w };
    const set = (a, b, vis = 1) => { g.visible = vis > 0.01 && !!a; if (!a) return; const v = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = v.length() * vis; g.position.set(...a);
      g.quaternion.setFromUnitVectors(UP, v.clone().normalize()); sh.scale.set(1, Math.max(0.01, L - w * 4), 1); sh.position.y = Math.max(0.01, L - w * 4) / 2; hd.position.y = Math.max(0.01, L - w * 4) + w * 2.2; };
    g.visible = false; return { g, set }; };
  const E = grp(EXPL[0], EXPL[1], EXPL[2]);
  add(box(10, 0.1, 8), M('#243a78'), 0, -0.05, 0, E); add(box(10, 6, 0.1), M('#4f6fd0'), 0, 3, -3.6, E);
  const flowArrows = Array.from({ length: 5 }, () => mkArrow('#4ac8ff', E, 0.045));
  const mainArrows = [mkArrow('#f2c230', E, 0.07), mkArrow('#ff5a4a', E, 0.07), mkArrow('#f2c230', E, 0.05)];
  const noseLine = add(box(2.4, 0.012, 0.04), BAS('#ffffff'), 0, 1.6, 0, E, NC); noseLine.visible = false; noseLine.userData.ndSkip = true;

  // ================= la voiture + la main à la fenêtre =================
  const V = grp(CARS[0], CARS[1], CARS[2]);
  add(box(14, 0.1, 8), M('#4a4f5a'), 0, -0.05, 0, V); add(box(14, 6, 0.1), M('#7ab0ff'), 0, 3, -3.6, V);
  for (let i = 0; i < 7; i++) add(box(1.1, 0.04, 0.12), BAS('#f4f1e6'), -5.5 + i * 1.8, 0.0, 0.0, V, NC);
  const carG = grp(0, 0, 0, V);
  add(box(4.2, 0.8, 1.7), M('#e8483a'), 0, 0.75, 0, carG); add(box(1.9, 0.12, 1.5), M('#e8483a'), -0.4, 1.85, 0, carG);
  for (const [x, z] of [[-1.1, 0.78], [1.1, 0.78], [-1.1, -0.78], [1.1, -0.78]]) add(box(0.1, 0.5, 0.1), M('#b8321f'), x, 1.6, z, carG, NC);
  add(box(1.9, 0.05, 1.4), BAS('#9fd0ff'), -0.4, 1.35, -0.7, carG, NC); add(box(0.08, 0.5, 1.4), BAS('#9fd0ff'), 0.58, 1.55, 0, carG, NC);
  for (const x of [-1.3, 1.3]) for (const z of [0.85, -0.85]) { const w = add(new THREE.CylinderGeometry(0.4, 0.4, 0.3, 14), tyre, x, 0.4, z, carG); w.rotation.x = Math.PI / 2; }
  const bar = add(box(1.4, 0.18, 0.16), M('#4a2a1a'), 0.0, 1.26, 0.85, carG, NC);
  const palm = grp(0.0, 1.5, 1.35, carG);
  const palmMesh = add(box(0.26, 0.04, 0.24), M('#f0c8a0'), 0, 0, 0, palm, NC); const thumbM = add(box(0.08, 0.03, 0.12), M('#f0c8a0'), 0.0, 0, 0.16, palm, NC);
  const armC = add(box(0.7, 0.14, 0.14), M('#2f7ae0'), -0.5, 0, 0, palm, NC);
  const carFlow = Array.from({ length: 6 }, () => mkArrow('#4ac8ff', V, 0.04));
  const pushA = mkArrow('#f2c230', V, 0.06);

  // ================= état =================
  const state = (S, f) => {
    // avions
    ground.material.map.offset.x = k(S.scroll); ground.material.map.offset.y = 0;
    const p = S.plane; if (p) A1.set(p); else A1.set({ vis: false });
    A2.set({ x: EXPL[0] + k(S.p2x), y: EXPL[1] + k(S.p2y, 1.6), z: EXPL[2] + k(S.p2z), yaw: k(S.p2yaw), pitch: k(S.p2pitch), roll: k(S.p2roll), vis: !!S.p2, gear: 0, fan: f * 0.5 });
    A2.g.visible = !!S.p2;
    // aérodrome : ballons, voitures
    for (const [b, y, i] of balloons) b.position.y = y + 0.18 * Math.sin(f * 0.05 + i);
    cars.forEach(([c], i) => { c.ws.forEach((w) => { w.rotation.y = 0; }); });
    racer.g.visible = !!S.racer; if (S.racer) { racer.g.position.set(S.racer[0], 0, S.racer[1]); racer.g.rotation.y = k(S.racerYaw); racer.ws.forEach((w) => { w.rotation.y = -f * 0.8; }); }
    // cockpit : alarmes, écrans, cadrans, manettes, volants
    const al = k(S.alarm), fl = al * (0.5 + 0.5 * Math.sin(f * 1.1) > 0.3 ? 1 : 0.15);
    beacons.forEach((b) => { b.visible = al > 0.01 && Math.sin(f * 1.1) > -0.3; });
    alarmLamps.forEach((l) => { l.material.color.set(al > 0.01 ? (Math.sin(f * 1.1 + l.position.x) > -0.2 ? l.userData.c : '#5a1a1a') : '#3a2a2a'); });
    engLamps.forEach((l) => { l.material.color.set(k(S.eng) > 0.5 ? '#ff2a2a' : '#3a2a2a'); });
    const sc = k(S.screens, 1);
    screens.forEach((m, i) => { m.material.color.set(sc > 0.5 ? (sc > 0.85 || Math.sin(f * 2.3 + i * 5) > 0 ? m.userData.on : '#0f1a22') : '#10151c'); });
    needles.forEach((n, i) => { n.rotation.z = -(k(S.dials, 0.5) * 2.4 - 1.2) + 0.12 * Math.sin(f * 0.6 + i * 2) * (k(S.dialShake)); });
    thr.forEach((t, i) => { t.position.z = 0.15 + k(S.thr, 0) * -0.28; });
    yokes.forEach((y, i) => { y.userData.wheel.rotation.z = k(S.yoke) * (i ? 1 : 1);  });
    pedals.forEach((pd, i) => { pd.position.z = -0.25 + (i % 2 ? 0.1 * k(S.pedalR) : 0.1 * k(S.pedalL)); pd.position.y = 0.2 - 0.04 * ((i % 2 ? k(S.pedalR) : k(S.pedalL))); });
    gl.rotation.z = 0.04 * Math.sin(f * 0.05) * 0;
    // carburant
    liqL.scale.y = Math.max(0.02, k(S.fuelL, 1)); liqR.scale.y = Math.max(0.02, k(S.fuelR, 0.56));
    gauge.visible = gNeedle.visible = k(S.gauge) > 0; gNeedle.rotation.z = -(Math.PI * (k(S.gaugeV, 0.5) - 0.5) * 1.0) * 1; 
    // carte
    const r1 = k(S.route1), r2 = k(S.route2);
    route1.forEach((d, i) => { d.visible = i / 25 <= r1; }); route2.forEach((d, i) => { d.visible = i / 11 <= r2; }); crossX.forEach((c) => { c.visible = r1 >= 1; });
    setHand(HP, S.hp ? [MAPS[0] + S.hp[0], MAPS[1] + 2.2 + S.hp[1] - 0.04, MAPS[2] - 0.45] : null, [MAPS[0] + (S.hp ? S.hp[0] + 0.9 : 0), MAPS[1] + 2.2 + (S.hp ? S.hp[1] - 0.9 : 0), MAPS[2] + 0.6]);
    // explication : flèches
    const ar = S.arrows; flowArrows.forEach((a, i) => { const v = ar && ar.flow ? ar.flow : null; if (!v) { a.g.visible = false; return; } const t = ((f * 0.02 * (ar.speed || 1) + i / flowArrows.length) % 1);
      const o = ar.origin; const s0 = [o[0] + ar.dir[0] * (1 - t) * 2.6 + (i - 2) * 0.0 + ar.off[0] * (i - 2), o[1] + ar.off[1] * (i - 2) + ar.dir[1] * (1 - t) * 2.6, o[2] + ar.dir[2] * (1 - t) * 2.6 + ar.off[2] * (i - 2)];
      const e0 = [s0[0] - ar.dir[0] * 0.9, s0[1] - ar.dir[1] * 0.9, s0[2] - ar.dir[2] * 0.9]; a.set(s0.map((x, j) => x + EXPL[j]), e0.map((x, j) => x + EXPL[j]), smooth(cl(t * 5)) * smooth(cl((1 - t) * 5))); });
    mainArrows.forEach((a, i) => { const m = ar && ar.main && ar.main[i]; if (m) a.set(m[0].map((x, j) => x + EXPL[j]), m[1].map((x, j) => x + EXPL[j]), m[2] ?? 1); else a.g.visible = false; });
    noseLine.visible = false;
    // voiture
    const car = S.car; carG.visible = !!car; V.visible = !!car || true; carG.position.x = k(S.carX); carG.position.y = 0.0;
    const tl = smooth(k(S.handTilt)); palm.rotation.z = 0; palm.rotation.x = 0; palmMesh.rotation.z = tl * -1.45; palmMesh.scale.set(1, 1, 1 + 0.0); thumbM.visible = tl < 0.5; palm.position.x = 0.0 - 0.2 * k(S.handBack) + 0.03 * Math.sin(f * 0.8) * k(S.handBack);
    carFlow.forEach((a, i) => { const fl_ = S.carFlow; if (!fl_) { a.g.visible = false; return; } const t = ((f * 0.03 + i / carFlow.length) % 1); const x0 = 2.6 - 5.2 * t; const y0 = 1.25 + (i - 2.5) * 0.17;
      a.set([CARS[0] + x0 + 0.6, CARS[1] + y0, CARS[2] + 1.35], [CARS[0] + x0 - 0.4, CARS[1] + y0, CARS[2] + 1.35], smooth(cl(t * 6)) * smooth(cl((1 - t) * 6))); });
    if (S.carPush) pushA.set([CARS[0] + palm.position.x + 0.2, CARS[1] + 1.5, CARS[2] + 1.6], [CARS[0] + palm.position.x - 0.9, CARS[1] + 1.5, CARS[2] + 1.6], S.carPush); else pushA.g.visible = false;
  };
  return { DECK: 0, clouds, state, onLight: () => {}, SPOTS: {} };
}
