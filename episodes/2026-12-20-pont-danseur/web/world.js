// Monde du « Pont danseur » (Histoire vraie) : un pont suspendu, tablier plein (poutres crème), deux tours d'acier, câbles et suspentes,
// la mer à 30 m en dessous (envAt.sea), la terre de chaque côté (automne ocre, sapins), le mont enneigé au loin.
// Le pont suit l'axe x. Le tablier est fait de segments de 3 m qui ondulent (A) et se tordent (R), puis tombent (fall).
// Objets de l'histoire : S.collar (collier d'acier du câble central, glisse), S.stay (câbles ajoutés), S.fall (image de la rupture),
// S.cars [{ x, z, dir, col }], S.dog (le chien dans la voiture 0), S.arr (flèches de l'explication), S.boats, S.wind (drapeau).
import { loadModels } from '../models.js';
import { waveHeight } from '../fx3d.js';
export const DECK = 0;
export const SEA_Y = -30, HALF = 80, END = 135, SL = 3, W = 11, LANE = 1.9;
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
// ---------- pose du tablier à l'abscisse x (pure : sert aussi à placer les personnages et les voitures) ----------
export const poseAt = (x, S, f) => {
  const A = S.A || 0, R = S.R || 0, inside = Math.abs(x) < HALF;
  const env = inside ? Math.cos((Math.PI * x) / (2 * HALF)) : 0;
  let y = A * env * Math.sin((2 * Math.PI * x) / 40 - f * 0.17);
  let roll = inside ? R * Math.sin((2 * Math.PI * x) / (2 * HALF)) * Math.cos(f * 0.105) : 0;
  let slope = A * env * Math.cos((2 * Math.PI * x) / 40 - f * 0.17) * ((2 * Math.PI) / 40);
  let gone = false, pitch = 0;
  if (S.fall != null && Math.abs(x) < 60) {
    const tt = (f - S.fall - Math.abs(x) * 0.35) / 30;
    if (tt > 0) { const sg = Math.sin(x * 12.9898) > 0 ? 1 : -1; y -= 0.5 * 9.8 * tt * tt; roll += sg * tt * 2.0; pitch = -sg * tt * 0.7; if (y < SEA_Y + 1) gone = true; }
  }
  return { y, roll, slope: Math.atan(slope), pitch, gone };
};
/** hauteur de la surface de la route à (x, z) */
export const surf = (x, z, S, f) => { const p = poseAt(x, S, f); return p.y + z * Math.sin(p.roll); };
export const cableY = (x) => { const a = Math.abs(x); return a <= HALF ? 3 + 27 * (a / HALF) ** 2 : 30 - (27 * (a - HALF)) / (END - HALF); };

export async function buildWorld(ctx) {
  const { THREE, world, add, box, toon } = ctx;
  const NC = { cast: false };
  const MK = await loadModels(ctx);
  const M = (c) => toon({ color: c });
  const BAS = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
  const UP = new THREE.Vector3(0, 1, 0);
  const grp = (x, y, z, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const seg3 = (m, a, b, r) => { const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(); m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); m.quaternion.setFromUnitVectors(UP, d.normalize()); m.scale.set(r, L, r); };
  const cyl = (col, parent = world, o = {}) => add(new THREE.CylinderGeometry(1, 1, 1, o.n || 6), M(col), 0, 0, 0, parent, { cast: o.cast ?? false });

  // ---------------- terre, falaises, route d'accès ----------------
  const LAND = '#c08a4a', LAND2 = '#a8703c';
  for (const s of [-1, 1]) {
    add(box(330, 70, 700), M(LAND), s * (END + 165), -1.0 - 35, 0, world, NC);
    add(box(330, 3, 700), M(LAND2), s * (END + 165), -1.6, 0, world, NC);
    add(box(165, 0.5, W - 1), M('#4a4f5a'), s * (END + 82), -0.25, 0, world, NC);                       // route d'accès
    for (let i = 0; i < 9; i++) add(box(2.2, 0.02, 0.2), M('#f2d03a'), s * (END + 8 + i * 8), 0.02, 0, world, NC);
    add(box(18, 6, 16), M('#c9ccd2'), s * (END + 3), -3.2, 0, world, NC);                                  // massif d'ancrage
    for (const z of [-1, 1]) add(box(165, 0.9, 0.5), M('#e8dcc0'), s * (END + 82), 0.2, z * (W / 2 + 0.3), world, NC);
    for (let i = 0; i < 9; i++) for (const z of [-1, 1]) add(box(0.3, 1.8, 0.3), M('#6a6a72'), s * (END + 10 + i * 18), 0.9, z * (W / 2 + 0.3), world, NC);
    // arbres et collines (touches de vert, dominante ocre / orange d'automne)
    const TT = ['#ffb070', '#e89a4a', '#ffc080', '#d8863a'];
    for (let i = 0; i < 16; i++) { const x = s * (END + 24 + (i % 8) * 24 + (i * 7) % 11), z = (i < 8 ? -1 : 1) * (14 + (i * 13) % 50); MK.put('campagne/trees_A_large', x, -1, z, { s: 2.6 + (i % 3) * 0.6, tint: TT[i % 4], yaw: i * 40 }); }
    for (let i = 0; i < 9; i++) MK.put('campagne/tree_single_B', s * (END + 26 + i * 16), -1, (i % 2 ? 1 : -1) * (9 + (i % 3) * 3), { s: 2.2, tint: TT[i % 4], yaw: i * 70 });
    for (let i = 0; i < 6; i++) MK.put('campagne/rock_single_' + 'ABCDE'[i % 5], s * (END + 14 + i * 21), -1, (i % 2 ? 1 : -1) * (22 + i * 3), { s: 2.4, yaw: i * 50 });
  }
  // piliers de la travée d'accès
  for (const s of [-1, 1]) for (const x of [96, 112, 126]) for (const z of [-1, 1]) add(box(1.4, 40, 1.4), M('#c9ccd2'), s * x, -21.5, z * 3.6, world, NC);

  // ---------------- tours ----------------
  const STEEL = '#8aa0b0', STEEL2 = '#6a7f90';
  for (const s of [-1, 1]) {
    const T = grp(s * HALF, 0, 0);
    for (const z of [-1, 1]) {
      add(box(1.6, 74, 1.2), M(STEEL), 0, -5.5, z * 6.4, T);
      add(box(2.0, 1.2, 1.6), M(STEEL2), 0, 31.2, z * 6.4, T);
      for (const y of [12, 22]) add(box(1.1, 0.5, 1.1), M(STEEL2), 0, y, z * 6.4, T);
    }
    for (const y of [11, 21, 30]) add(box(1.2, 1.0, 12.8), M(STEEL), 0, y, 0, T);
    for (const [y0, y1] of [[1.6, 10.5], [11.5, 20.5], [21.5, 29.5]]) for (const z of [-1, 1]) { const d = cyl(STEEL2, T, { n: 4 }); seg3(d, [0, y0, z * 6.4], [0, y1, -z * 6.4], 0.25); }
    add(box(2.6, 2.6, 5), M('#c9ccd2'), 0, -34, 0, T, NC);      // pied dans l'eau
  }
  // ---------------- câbles principaux (fixes) ----------------
  const CAB = '#2a3040', CR = 0.34;
  for (const z of [-1, 1]) {
    const pts = []; for (let i = -END; i <= END; i += i > -HALF && i < HALF ? 5 : 11.25) pts.push(i);
    pts.push(END); const uniq = [...new Set(pts.map((v) => +v.toFixed(2)))].sort((a, b) => a - b);
    for (let i = 0; i < uniq.length - 1; i++) { const m = cyl(CAB, world, { n: 6 }); seg3(m, [uniq[i], cableY(uniq[i]), z * 6.4], [uniq[i + 1], cableY(uniq[i + 1]), z * 6.4], CR); }
  }
  // ---------------- tablier : segments de 3 m (route, deux poutres pleines, deux trottoirs, tirets) ----------------
  const NS = Math.round((2 * END) / SL), SEG = [];
  const GIRDER = '#efe3c4', RAIL = '#5a6a78';
  for (let i = 0; i < NS; i++) {
    const x = -END + SL / 2 + i * SL, g = grp(x, 0, 0);
    add(box(SL, 0.5, W - 0.5), M('#4a4f5a'), 0, -0.25, 0, g);
    for (const z of [-1, 1]) {
      add(box(SL, 2.2, 0.36), M(GIRDER), 0, -0.4, z * (W / 2), g);
      add(box(SL, 0.16, 0.5), M(RAIL), 0, 0.78, z * (W / 2), g);
      add(box(SL, 0.16, 1.3), M('#d6d0c0'), 0, 0.07, z * (W / 2 - 0.9), g);
    }
    if (i % 2) add(box(1.4, 0.02, 0.18), M('#f2d03a'), 0, 0.01, 0, g, NC);
    SEG.push({ g, x, hang: Math.abs(x) < HALF && Math.abs(x) > 4 && Math.round((x + END) / SL) % 2 === 0 });
  }
  // ---------------- suspentes (dynamiques) ----------------
  const HG = [];
  for (const sg of SEG) if (sg.hang) for (const z of [-1, 1]) HG.push({ sg, z, m: cyl('#3a4252', world, { n: 5 }) });
  // ---------------- câbles ajoutés par les ingénieurs (stays) ----------------
  const STAYS = [];
  for (const s of [-1, 1]) for (const z of [-1, 1]) for (let k = 1; k <= 6; k++) { const m = cyl('#f0b030', world, { n: 6 }); m.visible = false; STAYS.push({ m, s, z, k }); }
  // ---------------- le collier d'acier du câble central ----------------
  const COLL = grp(0, 0, 0), collars = [];
  for (const z of [-1, 1]) {
    const g = grp(0, 0, z * 6.4, COLL);
    const body = add(new THREE.CylinderGeometry(0.62, 0.62, 1.1, 14), M('#e4e9ee'), 0, 0, 0, g); body.rotation.z = Math.PI / 2;
    for (const dx of [-0.45, 0.45]) { const b = add(new THREE.CylinderGeometry(0.7, 0.7, 0.16, 14), M('#5a6a78'), dx, 0, 0, g); b.rotation.z = Math.PI / 2; }
    for (let i = 0; i < 4; i++) add(new THREE.SphereGeometry(0.1, 6, 5), M('#2a3040'), 0, 0.5 * Math.cos(i * 1.6 + 0.4), 0.5 * Math.sin(i * 1.6 + 0.4), g);
    add(box(0.5, 0.5, 0.5), M('#c9d0d6'), 0, -0.55, 0, g);
    collars.push({ g, z, tie: cyl('#3a4252', world, { n: 6 }) });
  }
  // ---------------- voitures (6) et le chien Tubby ----------------
  const mkCar = (col, open) => {
    const c = new THREE.Group(); world.add(c); const FEN = '#2b2230';
    add(box(4.7, 0.7, 2.0), M(col), 0, 0.78, 0, c);
    add(box(1.8, 0.14, 1.8), M(col), 1.5, 1.2, 0, c);
    add(box(0.5, 0.5, 1.4), M('#3a3340'), 2.42, 0.8, 0, c);
    for (const z of [-1, 1]) { add(box(4.9, 0.12, 0.3), M('#dfe4ea'), 0, 0.5, z * 1.0, c); add(box(0.3, 0.3, 1.2), M('#dfe4ea'), z * 0, 0.52, 0, c, NC); }
    for (const x of [-1.65, 1.65]) for (const z of [-1, 1]) {
      const w = add(new THREE.CylinderGeometry(0.5, 0.5, 0.34, 12), M('#241c28'), x, 0.5, z * 1.0, c); w.rotation.x = Math.PI / 2;
      const h = add(new THREE.CylinderGeometry(0.28, 0.28, 0.36, 10), M('#e9e6dc'), x, 0.5, z * 1.0, c); h.rotation.x = Math.PI / 2;
      const f = add(new THREE.SphereGeometry(0.75, 10, 7), M(FEN), x, 0.78, z * 0.98, c); f.scale.set(1, 0.55, 0.45);
    }
    for (const z of [-0.65, 0.65]) add(new THREE.SphereGeometry(0.2, 8, 6), BAS('#fff6c0'), 2.55, 1.0, z, c, NC);
    add(box(0.2, 0.2, 2.1), M('#dfe4ea'), 2.62, 0.45, 0, c);
    add(box(0.2, 0.2, 2.1), M('#dfe4ea'), -2.4, 0.45, 0, c);
    // habitacle : sièges, pare-brise
    add(box(0.6, 0.35, 1.7), M('#8a3a2a'), -0.1, 1.15, 0, c, NC);
    add(box(0.18, 0.7, 1.7), M('#8a3a2a'), -0.45, 1.5, 0, c, NC);
    add(box(0.6, 0.35, 1.7), M('#8a3a2a'), -1.5, 1.15, 0, c, NC);
    add(box(0.18, 0.7, 1.7), M('#8a3a2a'), -1.85, 1.5, 0, c, NC);
    const ws = add(box(0.08, 0.8, 1.75), M('#bfe4f2'), 0.85, 1.6, 0, c, NC); ws.rotation.z = -0.35;
    for (const z of [-0.88, 0.88]) { const p = add(box(0.1, 0.9, 0.1), M('#dfe4ea'), 0.82, 1.58, z, c, NC); p.rotation.z = -0.35; }
    if (!open) { add(box(2.0, 0.14, 1.9), M(col), -0.9, 2.55, 0, c); for (const [x, z] of [[0.05, -0.9], [0.05, 0.9], [-1.9, -0.9], [-1.9, 0.9]]) add(box(0.14, 1.4, 0.14), M('#dfe4ea'), x, 1.85, z, c, NC); }
    return c;
  };
  const CARCOL = ['#f2c230', '#d6302c', '#2f7ae0', '#f4f1e6', '#2f9a8a', '#8a3ac8'];
  const CARS = CARCOL.map((c, i) => mkCar(c, i === 0 || i === 2));
  // Tubby : épagneul noir, assis sur la banquette arrière de la voiture 0 (visible au-dessus de la portière)
  const dog = new THREE.Group(); CARS[0].add(dog); dog.position.set(-1.55, 1.3, 0.1); dog.scale.setScalar(0.75);
  { const D = '#1e1a22';
    add(new THREE.SphereGeometry(0.46, 10, 8), M(D), 0, 0.42, 0, dog).scale.set(1.1, 1.0, 0.9);
    add(new THREE.SphereGeometry(0.4, 10, 8), M(D), 0.12, 1.05, 0, dog);
    add(new THREE.SphereGeometry(0.22, 8, 6), M('#ece0d0'), 0.45, 0.98, 0, dog).scale.set(1.2, 0.8, 0.9);
    add(new THREE.SphereGeometry(0.1, 6, 5), M('#14101a'), 0.66, 1.02, 0, dog);
    for (const z of [-1, 1]) { const e = add(new THREE.SphereGeometry(0.22, 8, 6), M('#2a2430'), 0.08, 0.92, z * 0.4, dog); e.scale.set(0.7, 1.7, 0.45); e.rotation.x = -z * 0.25;
      add(new THREE.SphereGeometry(0.075, 6, 5), BAS('#ffffff'), 0.42, 1.17, z * 0.17, dog, NC); add(new THREE.SphereGeometry(0.04, 6, 5), BAS('#0a0810'), 0.48, 1.17, z * 0.17, dog, NC); }
    const tail = add(new THREE.SphereGeometry(0.12, 6, 5), M(D), -0.5, 0.5, 0, dog); tail.scale.set(1.8, 0.6, 0.6); dog.userData.tail = tail; dog.userData.head = dog.children[1]; }
  // ---------------- bateaux (deux remorqueurs sur la mer) ----------------
  const mkBoat = (col) => { const b = new THREE.Group(); world.add(b);
    add(box(9, 1.6, 3), M(col), 0, 0.8, 0, b); add(box(3, 1.6, 2.4), M('#f4f1e6'), -1, 2.4, 0, b); add(box(0.9, 1.6, 0.9), M('#2b2230'), -1.6, 4, 0, b); add(box(2, 0.7, 2.4), M('#d6302c'), 3.2, 1.9, 0, b); return b; };
  const BOATS = [mkBoat('#2f7ae0'), mkBoat('#d6302c')];
  // ---------------- drapeau sur un mât (le vent se lève) ----------------
  const FLAG = grp(-128, 0, 9); add(new THREE.CylinderGeometry(0.1, 0.12, 9, 6), M('#e8e4d8'), 0, 4.5, 0, FLAG);
  const cloth = []; for (let i = 0; i < 7; i++) cloth.push(add(box(0.5, 1.6, 0.05), M(i % 2 ? '#d6302c' : '#f4f1e6'), 0, 8, 0, FLAG, NC));
  // ---------------- flèches (explication) ----------------
  const mkArrow = (col, w = 0.18) => { const g = grp(0, 0, 0), sh = add(new THREE.CylinderGeometry(w, w, 1, 8), BAS(col), 0, 0.5, 0, g, NC), hd = add(new THREE.ConeGeometry(w * 2.6, w * 5, 10), BAS(col), 0, 1, 0, g, NC); sh.userData.ndSkip = hd.userData.ndSkip = true;
    const set = (a, b, v = 1) => { g.visible = v > 0.01 && !!a; if (!a) return; const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length() * v; g.position.set(...a); g.quaternion.setFromUnitVectors(UP, d.normalize());
      const l = Math.max(0.01, L - w * 4); sh.scale.set(1, l, 1); sh.position.y = l / 2; hd.position.y = l + w * 2.2; }; g.visible = false; return { g, set }; };
  const arrB = Array.from({ length: 16 }, () => mkArrow('#3aa8ff')), arrY = Array.from({ length: 10 }, () => mkArrow('#ffd23a'));

  const state = (S, f) => {
    // tablier
    SEG.forEach((sg) => { const p = poseAt(sg.x, S, f); sg.g.visible = !p.gone; sg.g.position.y = p.y; sg.g.rotation.set(-p.roll, 0, p.slope + p.pitch); });
    // suspentes
    HG.forEach((h) => { const p = poseAt(h.sg.x, S, f); h.m.visible = !p.gone && !(S.fall != null && Math.abs(h.sg.x) < 60 && p.y < -0.01 - 0.1 && false); if (p.gone) return;
      const ey = p.y + h.z * (W / 2) * Math.sin(p.roll) + 0.7; seg3(h.m, [h.sg.x, cableY(h.sg.x) - 0.2, h.z * 6.4], [h.sg.x, ey, h.z * (W / 2 - 0.1)], 0.07); });
    // câbles ajoutés
    const st = cl(S.stay || 0);
    STAYS.forEach((s, i) => { const v = cl(st * 6.5 - ((i % 6) * 0.9)); s.m.visible = v > 0.02; if (v <= 0.02) return; const x1 = s.s * HALF, x2 = s.s * (HALF - 11 * s.k), y2 = (poseAt(x2, S, f).y || 0) + 0.7 + s.z * 5.5 * Math.sin(poseAt(x2, S, f).roll);
      const a = [x1, 29.5, s.z * 6.4], b = [x2, y2, s.z * 5.6]; const t = v; seg3(s.m, a, [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], 0.14); });
    // collier : glisse le long du câble vers +x
    const xc = cl(S.collar || 0) * 9, slide = xc;
    collars.forEach((c) => { const y = cableY(xc), t = Math.atan(((cableY(xc + 0.5) - cableY(xc - 0.5)) / 1)); c.g.position.set(xc, y, c.z * 6.4); c.g.rotation.z = t; const p = poseAt(0, S, f); const ey = p.y + c.z * (W / 2) * Math.sin(p.roll) + 0.7;
      seg3(c.tie, [xc, y - 0.6, c.z * 6.4], [0, ey, c.z * (W / 2 - 0.1)], 0.16); });
    void slide;
    // voitures
    const cars = S.cars || [];
    CARS.forEach((c, i) => { const o = cars[i]; c.visible = !!o; if (!o) return; const p = poseAt(o.x, S, f); if (p.gone) { c.visible = false; return; }
      const y = p.y + o.z * Math.sin(p.roll); const q1 = new THREE.Quaternion().setFromEuler(new THREE.Euler(-p.roll, 0, p.slope + p.pitch)), q2 = new THREE.Quaternion().setFromAxisAngle(UP, o.dir < 0 ? Math.PI : 0);
      c.quaternion.copy(q1).multiply(q2); c.position.set(o.x, y, o.z); if (o.lean) c.rotateX(o.lean); });
    dog.visible = !!S.dog; if (S.dog) { dog.userData.tail.rotation.y = Math.sin(f * 0.5) * 0.6; dog.userData.head.position.y = 1.05 + 0.04 * Math.sin(f * 0.4); dog.position.z = S.dog.z ?? 0.1; dog.position.y = S.dog.y ?? 1.3; }
    // bateaux
    (S.boats || []).forEach((b, i) => { const m = BOATS[i]; m.visible = !!b; if (!b) return; m.position.set(b.x, SEA_Y - 0.4 + waveHeight(b.x, b.z, f, S.seaAmp || 0.25), b.z); m.rotation.y = b.yaw || 0; m.rotation.z = Math.sin(f * 0.05 + i) * 0.04; });
    // drapeau
    const wd = cl(S.wind ?? 0.2); cloth.forEach((m, i) => { const k = i + 1; m.position.set(0.25 + k * 0.5 * (0.35 + 0.65 * wd) * 0.5, 8.1 - (1 - wd) * k * 0.28, Math.sin(f * (0.25 + 0.2 * wd) - k * 0.9) * (0.08 + 0.35 * wd) * k * 0.35); m.rotation.y = Math.cos(f * 0.3 - k) * 0.3 * wd; m.scale.set(1, 1 - k * 0.05, 1); });
    // flèches
    let ib = 0, iy = 0; arrB.concat(arrY).forEach((a) => a.set(null)); const list = S.arr || [];
    for (const [c, a, b, v] of list) { const pool = c === 'b' ? arrB : arrY, i = c === 'b' ? ib++ : iy++; if (pool[i]) pool[i].set(a, b, v ?? 1); }
  };
  return { DECK: 0, clouds: [], state, onLight: () => {}, SPOTS: {} };
}
