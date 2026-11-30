// Library set : fournil de village + rue du matin (Pourkoipa original). Four à pain en briques (gueule + porte + braises), pétrin en bois avec pâte,
// banc près du four, horloge murale, étagères de farine, fenêtre givrée, râtelier de pains ; et, à part (zone STREET, x = 40), la rue :
// façade de la boulangerie (porte qui s'ouvre, vitrine, enseigne), maisons voisines aux volets, pavés, réverbère.
// Fournil : x de -7 à 7, mur du fond z = -4.2, mur avant z = 8, plafond 3.4. Caméra côté +z (yaw ~0). DECK = 0.
// SPOTS : oven (devant le four), table (pétrin), bench (banc près du four), clock, door (porte de la rue, côté fournil), street (centre devant la boulangerie).
// state(S, f) :
//   S.oven  : porte du four (0 fermée .. 1 grande ouverte)     S.fire : intensité du feu (0 éteint .. 1 vif)
//   S.dough : { at: 'table' | 'bench' | 'none', rise: 0 plate .. 1 gonflée, cover: 0/1 (écharpe dessus) }
//   S.loaves: { at: 'oven' | 'none', gold: 0 pâles .. 1 dorés }
//   S.win   : lumière de la fenêtre (0 nuit .. 1 jour)     S.frost : givre sur la vitre (0..1)     S.clock : heure (ex. 4.0 = quatre heures)
//   S.door  : porte de la boulangerie dans la rue (0 fermée .. 1 ouverte)     S.shut : volets des maisons (0 fermés .. 1 ouverts)
import { propKit } from './props.js';
export const DECK = 0;
export const STREET = [40, 0, 0];
export const SPOTS = { oven: [-3.6, 0, -2.4], table: [0.8, 0, -2.9], bench: [-1.4, 0, -3.3], clock: [-0.6, 2.3, -4.0], door: [5.5, 0, -3.5], street: [40, 0, -1.2] };

export function buildFournil(ctx, { seed = 3011 } = {}) {
  const { THREE, P, world, add, box, tbox, toon } = ctx;
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const r = P.rng(seed), M = (c) => toon({ color: c }), K = propKit(ctx, { seed });
  const BASIC = (c) => new THREE.MeshBasicMaterial({ color: c, fog: false });
  const lerpC = (m, a, b, t) => m.color.set(a).lerp(new THREE.Color(b), Math.max(0, Math.min(1, t)));
  const T = { cast: false };
  // ---------- textures ----------
  const brickT = cv(256, 256, (g, w, h) => { g.fillStyle = '#6a3a2a'; g.fillRect(0, 0, w, h); for (let j = 0; j < 8; j++) for (let i = -1; i < 5; i++) { const x = i * 64 + (j % 2) * 32 + 2, y = j * 32 + 2; g.fillStyle = ['#b8583a', '#c96a44', '#a84c32', '#d27a50'][(i * 3 + j * 5 + 8) % 4]; g.fillRect(x, y, 60, 28); } });
  const flagT = cv(256, 256, (g, w, h) => { g.fillStyle = '#7a6a5a'; g.fillRect(0, 0, w, h); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { g.fillStyle = ['#b8a58c', '#a89578', '#c4b298', '#9e8b70'][(i + j * 2) % 4]; g.fillRect(i * 64 + 3, j * 64 + 3, 58, 58); } });
  const wallT = cv(256, 256, (g, w, h) => { g.fillStyle = '#f2e0b4'; g.fillRect(0, 0, w, h); for (let k = 0; k < 500; k++) { g.fillStyle = `rgba(${215 + r() * 30 | 0},${180 + r() * 40 | 0},${110 + r() * 40 | 0},0.22)`; g.fillRect(r() * w, r() * h, 3 + r() * 7, 3 + r() * 7); } });
  const stoneT = cv(256, 256, (g, w, h) => { g.fillStyle = '#8c8272'; g.fillRect(0, 0, w, h); for (let j = 0; j < 8; j++) for (let i = 0; i < 6; i++) { g.fillStyle = ['#a39886', '#968b7a', '#b0a590'][(i + j * 2) % 3]; g.beginPath(); g.ellipse(i * 44 + (j % 2) * 22 + 20, j * 32 + 16, 19, 13, 0, 0, 7); g.fill(); } });
  const houseT = (c1) => cv(256, 256, (g, w, h) => { g.fillStyle = c1; g.fillRect(0, 0, w, h); for (let k = 0; k < 400; k++) { g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(r() * w, r() * h, 4 + r() * 8, 3 + r() * 5); } });
  const signT = cv(1024, 192, (g, w, h) => { g.fillStyle = '#7a2a22'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e8c05a'; g.lineWidth = 10; g.strokeRect(10, 10, w - 20, h - 20);
    g.fillStyle = '#f6e2a0'; g.font = '800 112px Montserrat, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BOULANGERIE', w / 2, h / 2 + 6); });
  const mBrick = toon({ map: P.tex(brickT, 3, 3) }), mFlag = toon({ map: P.tex(flagT, 7, 4) }), mWall = toon({ map: P.tex(wallT, 5, 1.2) }), mStone = toon({ map: P.tex(stoneT, 12, 4) });
  const mWood = M('#b07a46'), mWoodD = M('#7a5130'), mIron = M('#4a505e'), mFlour = M('#fbf6ea'), mCream = M('#efe3c8');
  // ---------- fournil ----------
  const fl = add(new THREE.PlaneGeometry(14, 13), mFlag, 0, 0.004, 1.5, world, T); fl.rotation.x = -Math.PI / 2;
  const WZ = -4.2, WH = 3.4;
  add(box(14, WH, 0.3), mWall, 0, WH / 2, WZ, world, T); add(box(0.3, WH, 13), mWall, -7, WH / 2, 1.5, world, T); add(box(0.3, WH, 13), mWall, 7, WH / 2, 1.5, world, T); add(box(14, WH, 0.3), mWall, 0, WH / 2, 8, world, T);
  const ce = add(new THREE.PlaneGeometry(14, 13), M('#e8d4a8'), 0, WH, 1.5, world, T); ce.rotation.x = Math.PI / 2;
  for (const bx of [-4.5, 0, 4.5]) add(box(0.3, 0.28, 13), mWoodD, bx, WH - 0.14, 1.5, world, T);
  add(box(14, 0.9, 0.1), M('#c98a5a'), 0, 0.45, WZ + 0.2, world, T); add(box(14, 0.07, 0.14), mCream, 0, 0.9, WZ + 0.2, world, T);   // soubassement
  // ---------- le four à pain ----------
  const OV = { x: -3.6, w: 3.0 };
  add(box(OV.w, 2.2, 1.6), mBrick, OV.x, 1.1, -3.4, world, T); add(box(OV.w + 0.3, 0.16, 1.8), mIron, OV.x, 2.26, -3.4, world, T); add(box(1.0, 1.6, 1.0), mBrick, OV.x, 3.0, -3.8, world, T);   // corps, bandeau, cheminée
  add(box(OV.w + 0.2, 0.2, 1.7), M('#6a3a2a'), OV.x, 0.1, -3.4, world, T);
  const cav = add(box(1.5, 1.02, 0.02), BASIC('#1c0c06'), OV.x, 1.0, -2.595, world, T);
  const glowM = BASIC('#ff9a3a'); const glow = add(box(1.34, 0.86, 0.02), glowM, OV.x, 0.98, -2.58, world, T);
  const flame = add(new THREE.ConeGeometry(0.24, 0.62, 7), BASIC('#ffd25a'), OV.x - 0.1, 0.78, -2.5, world, T); const flame2 = add(new THREE.ConeGeometry(0.17, 0.5, 7), BASIC('#ff7a2a'), OV.x + 0.25, 0.7, -2.45, world, T);
  add(box(1.3, 0.05, 0.5), mIron, OV.x, 0.5, -2.4, world, T);                                                          // sole du four
  const arch = add(new THREE.TorusGeometry(0.78, 0.09, 6, 14, Math.PI), M('#4a2418'), OV.x, 1.5, -2.58, world, T);      // arc de la gueule
  for (const sx of [-0.78, 0.78]) add(box(0.18, 1.0, 0.18), M('#4a2418'), OV.x + sx, 1.0, -2.58, world, T);
  const door = new THREE.Group(); door.position.set(OV.x, 0.5, -2.52); world.add(door);
  add(box(1.5, 1.45, 0.1), mIron, 0, 0.72, 0.04, door); add(box(0.9, 0.08, 0.1), M('#c9ced6'), 0, 1.15, 0.12, door, T); add(box(0.08, 0.4, 0.1), M('#c9ced6'), 0.5, 0.72, 0.12, door, T);
  // pains dans le four
  const loafM = M('#efe0bc'), loaves = [];
  for (let i = 0; i < 4; i++) { const l = add(new THREE.SphereGeometry(0.2, 10, 8), loafM, OV.x - 0.45 + i * 0.3, 0.64, -2.45 + (i % 2) * 0.1, world, T); l.scale.set(1.15, 0.7, 0.9); loaves.push(l); }
  const smokeSpot = new THREE.Group(); smokeSpot.position.set(OV.x, 3.8, -3.8); world.add(smokeSpot);
  // ---------- banc près du four (la pâte lève au chaud) ----------
  add(box(1.5, 0.08, 0.6), mWood, SPOTS.bench[0], 0.55, SPOTS.bench[2], world); for (const sx of [-0.6, 0.6]) add(box(0.08, 0.52, 0.5), mWoodD, SPOTS.bench[0] + sx, 0.26, SPOTS.bench[2], world, T);
  // ---------- pétrin (table de travail) ----------
  const TB = SPOTS.table; add(box(2.6, 0.12, 1.2), mWood, TB[0], 0.9, TB[2], world); add(box(2.5, 0.04, 1.1), mFlour, TB[0], 0.97, TB[2], world, T);
  for (const sx of [-1.15, 1.15]) for (const sz of [-0.45, 0.45]) add(box(0.14, 0.85, 0.14), mWoodD, TB[0] + sx, 0.43, TB[2] + sz, world, T);
  add(box(2.4, 0.06, 1.0), mWoodD, TB[0], 0.3, TB[2], world, T);
  // pâte (boule qui gonfle) + écharpe qui la couvre
  const dough = new THREE.Group(); world.add(dough);
  const doughM = M('#f6ecd0'); const dMesh = add(new THREE.SphereGeometry(0.36, 14, 10), doughM, 0, 0, 0, dough, T);
  const cover = new THREE.Group(); dough.add(cover); const cloth = add(new THREE.SphereGeometry(0.4, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.58), M('#d6322e'), 0, 0.01, 0, cover, T); cloth.scale.set(1, 1, 1);
  for (let i = 0; i < 3; i++) add(box(0.5, 0.05, 0.05), M('#fff4e0'), 0, 0.16 + i * 0.04, 0.2 - i * 0.18, cover, T);
  // ---------- horloge murale ----------
  const CK = SPOTS.clock, ckT = cv(256, 256, (g) => { g.fillStyle = '#271925'; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill(); g.fillStyle = '#fbf6ea'; g.beginPath(); g.arc(128, 128, 112, 0, 7); g.fill(); g.fillStyle = '#271925';
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.fillRect(128 + Math.sin(a) * 94 - 5, 128 - Math.cos(a) * 94 - 5, 10, 10); } });
  add(new THREE.CircleGeometry(0.5, 24), toon({ map: P.tex(ckT) }), CK[0], CK[1], CK[2] + 0.2, world, T);
  const hHand = new THREE.Group(), mHand = new THREE.Group(); hHand.position.set(CK[0], CK[1], CK[2] + 0.23); mHand.position.set(CK[0], CK[1], CK[2] + 0.24); world.add(hHand, mHand);
  add(box(0.07, 0.28, 0.02), mIron, 0, 0.12, 0, hHand, T); add(box(0.05, 0.4, 0.02), mIron, 0, 0.18, 0, mHand, T);
  // ---------- fenêtre givrée ----------
  const WIN = [3.0, 1.9, WZ + 0.2], winM = BASIC('#2c3a7a');
  add(box(1.9, 1.4, 0.05), winM, WIN[0], WIN[1], WIN[2], world, T);
  const frostM = new THREE.MeshBasicMaterial({ color: '#f4fbff', transparent: true, opacity: 0, fog: false }); add(new THREE.PlaneGeometry(1.9, 1.4), frostM, WIN[0], WIN[1], WIN[2] + 0.04, world, T);
  for (const [dx, dy, w, h] of [[0, 0, 2.1, 0.1], [0, 0.7, 2.1, 0.12], [0, -0.7, 2.1, 0.12], [-0.95, 0, 0.12, 1.4], [0.95, 0, 0.12, 1.4], [0, 0, 0.07, 1.4]]) add(box(w, h, 0.1), M('#6a4a30'), WIN[0] + dx, WIN[1] + dy, WIN[2] + 0.06, world, T);
  // ---------- étagères de farine, râtelier, outils ----------
  add(box(3.0, 0.06, 0.4), mWoodD, 5.0, 1.4, WZ + 0.35, world, T); add(box(3.0, 0.06, 0.4), mWoodD, 5.0, 2.3, WZ + 0.35, world, T);
  for (let i = 0; i < 5; i++) { const s = add(new THREE.SphereGeometry(0.26, 8, 6), M(i % 2 ? '#f3ead2' : '#e6d8b8'), 3.9 + i * 0.5, 1.7, WZ + 0.35, world, T); s.scale.set(1, 1.1, 0.8); add(box(0.4, 0.2, 0.08), M('#c9433a'), 3.9 + i * 0.5, 1.7, WZ + 0.58, world, T); }
  for (let i = 0; i < 6; i++) { const l = add(new THREE.SphereGeometry(0.18, 8, 6), M('#d89a4a'), 3.9 + i * 0.4, 2.5, WZ + 0.35, world, T); l.scale.set(1.4, 0.7, 0.8); }
  K.sack(5.8, -3.4, { color: '#f3ead2' }); K.sack(6.3, -3.0, { color: '#ece0c0' }); K.barrel(2.0, -3.7, { s: 0.9 }); K.crate(-6.2, -2.2, { s: 0.6 }); K.pot(6.3, 2.0, {}); K.pot(-6.4, 3.0, {});
  add(new THREE.PlaneGeometry(2.8, 1.2), M('#8a3a2a'), 0.8, 0.013, -1.4, world, T).rotation.x = -Math.PI / 2; add(new THREE.PlaneGeometry(2.2, 0.8), M('#e8c05a'), 0.8, 0.015, -1.4, world, T).rotation.x = -Math.PI / 2;   // tapis devant le pétrin
  // ---------- rue (zone STREET) ----------
  const SX = STREET[0], SZ = -4.5, st = new THREE.Group(); st.position.set(SX, 0, 0); world.add(st);
  add(new THREE.PlaneGeometry(36, 30), mStone, 0, 0.004, 4, st, T).rotation.x = -Math.PI / 2;
  add(box(36, 0.12, 2.2), M('#b8ad98'), 0, 0.06, -3.4, st, T);                                      // trottoir
  const shutters = [];
  const house = (cx, w, h, col, door) => { add(box(w, h, 1.6), toon({ map: P.tex(houseT(col), w / 2.5, h / 2.5) }), cx, h / 2, SZ - 0.8, st); add(box(w + 0.3, 0.9, 1.9), M('#8a4a3a'), cx, h + 0.35, SZ - 0.8, st, T);
    const nw = Math.max(1, Math.floor(w / 2.6)); for (let i = 0; i < nw; i++) { const wx = cx - w / 2 + (i + 0.5) * w / nw; if (door && Math.abs(wx - cx) < 1.2) continue;
      for (const wy of [2.0, 4.4].filter((y) => y < h - 0.6)) { add(box(1.0, 1.3, 0.1), BASIC('#6a8aa8'), wx, wy, SZ + 0.02, st, T);
        for (const s of [-1, 1]) { const pv = new THREE.Group(); pv.position.set(wx + s * 0.5, wy, SZ + 0.08); st.add(pv); add(box(0.5, 1.34, 0.06), M(['#3f6f9a', '#5a8a5a', '#a8503a'][(i + (wy > 3 ? 1 : 0)) % 3]), -s * 0.25, 0, 0, pv, T); shutters.push({ pv, s }); } } } };
  house(-12, 6.5, 6.2, '#e8cfa0'); house(-6.6, 4.6, 5.2, '#d8b890'); house(7.0, 5.2, 6.0, '#ecd8b0'); house(12.5, 6.0, 5.4, '#d6bca0');
  // la boulangerie (façade centrale) : x de -2.2 à 2.2 autour de SX, porte au centre
  add(box(5.0, 5.6, 1.6), M('#f0d9a8'), 0, 2.8, SZ - 0.8, st); add(box(5.4, 0.8, 1.9), M('#8a4a3a'), 0, 5.9, SZ - 0.8, st, T);
  add(box(5.0, 1.0, 0.1), M('#3a2a22'), 0, 3.3, SZ + 0.06, st, T);
  const sign = add(new THREE.PlaneGeometry(3.6, 0.68), toon({ map: P.tex(signT) }), 0, 3.3, SZ + 0.14, st, T);
  add(box(1.5, 2.4, 0.12), BASIC('#ffdca0'), 0, 1.2, SZ + 0.04, st, T);                              // l'intérieur lumineux vu par la porte
  const dg = new THREE.Group(); dg.position.set(-0.75, 0, SZ + 0.12); st.add(dg); add(box(1.5, 2.4, 0.08), M('#3f7a5a'), 0.75, 1.2, 0, dg); add(box(1.1, 1.3, 0.06), BASIC('#bfe4ff'), 0.75, 1.6, 0.05, dg, T); add(new THREE.SphereGeometry(0.06, 6, 5), M('#e8c05a'), 1.3, 1.2, 0.08, dg, T);
  add(box(1.9, 1.4, 0.1), BASIC('#ffdca0'), -1.9, 1.5, SZ + 0.05, st, T); add(box(1.9, 1.4, 0.1), BASIC('#ffdca0'), 1.9, 1.5, SZ + 0.05, st, T);   // vitrines
  for (const sx of [-1.9, 1.9]) { add(box(2.1, 0.08, 0.5), mWoodD, sx, 0.8, SZ + 0.3, st, T); for (let i = 0; i < 3; i++) { const l = add(new THREE.SphereGeometry(0.2, 8, 6), M('#d89a4a'), sx - 0.55 + i * 0.55, 1.0, SZ + 0.3, st, T); l.scale.set(1.3, 0.7, 0.8); } }
  const awn = []; for (let i = 0; i < 8; i++) { const a = add(box(0.62, 0.05, 1.1), M(i % 2 ? '#fbf6ea' : '#d23a32'), -2.2 + i * 0.63, 2.7, SZ + 0.55, st, T); a.rotation.x = 0.3; awn.push(a); }
  add(box(0.7, 0.5, 0.7), mWood, 3.0, 0.25, SZ + 1.0, st, T);                                          // caisse devant
  // habillage de la rue : réverbères, bancs, tonneaux, pots, arbres au loin
  K.lamp(SX - 6.5, -1.6, {}); K.lamp(SX + 6.5, -1.6, {}); K.barrel(SX + 3.6, -2.7, { s: 0.9 }); K.pot(SX - 3.4, -2.9, {}); K.pot(SX + 3.4, -3.0, {}); K.bench(SX - 8.2, -2.4, 0, {}); K.bench(SX + 9.0, -2.4, 0, {});
  for (const x of [-16, -10, 10, 16]) K.tree(SX + x, -9.5, { s: 1.3 });
  for (let i = 0; i < 6; i++) K.bush(SX - 15 + i * 6.2, -7.2, {});
  K.crate(SX - 4.2, -2.9, { s: 0.5 }); K.sack(SX + 5.0, -2.8, {}); K.sign(SX - 7.4, -2.8, 'PAIN', 0, {});
  const clouds = [];
  function state(S, f) {
    door.rotation.x = (S.oven ?? 0) * 1.5;
    const fire = S.fire ?? 1, fl_ = fire * (0.82 + 0.18 * Math.sin(f * 0.9) * Math.cos(f * 0.37));
    glow.visible = fire > 0.02 || (S.oven ?? 0) > 0.05; lerpC(glowM, '#3a1c10', '#ff9a3a', fl_);
    for (const [m, k] of [[flame, 1], [flame2, 0.8]]) { m.visible = fire > 0.05; m.scale.set(1, (0.12 + 0.95 * fl_) * k * (1 + 0.15 * Math.sin(f * 1.7 + k * 3)), 1); }
    const lv = S.loaves || { at: 'none', gold: 0 }; loaves.forEach((m) => { m.visible = lv.at === 'oven'; }); lerpC(loafM, '#efe0bc', '#c9803a', lv.gold ?? 0);
    const d = S.dough || { at: 'table', rise: 0, cover: 0 }, rise = Math.max(0, Math.min(1, d.rise ?? 0));
    dough.visible = d.at !== 'none'; if (d.at === 'table') dough.position.set(TB[0] - 0.05, 1.0, TB[2] + 0.15); else dough.position.set(SPOTS.bench[0], 0.59, SPOTS.bench[2]);
    dMesh.scale.set(1 + 0.25 * rise, 0.25 + 0.95 * rise, 1 + 0.25 * rise); dMesh.position.y = 0.36 * (0.25 + 0.95 * rise);
    cover.visible = !!d.cover; cover.scale.set(1 + 0.25 * rise, 0.3 + 0.9 * rise, 1 + 0.25 * rise);
    lerpC(winM, '#2c3a7a', '#bfe4ff', S.win ?? 0); frostM.opacity = (S.frost ?? 0) * 0.7;
    const h = S.clock ?? 4; hHand.rotation.z = -(h % 12) / 12 * Math.PI * 2; mHand.rotation.z = -(h % 1) * Math.PI * 2;
    dg.rotation.y = -(S.door ?? 0) * 1.7;
    shutters.forEach(({ pv, s }, i) => { const k = Math.max(0, Math.min(1, (S.shut ?? 0) * 1.4 - (i % 5) * 0.08)); pv.rotation.y = s * k * 1.9; });
  }
  return { DECK, SPOTS, STREET, clouds, state, onLight: () => {} };
}
