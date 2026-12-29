// Monde de « Il fonce dans la banquise… pour s'y laisser piéger » (Histoire vraie : un navire à coque ronde pris dans la glace).
// Quatre lieux : la banquise (x = 0, le navire rond, mer animée + floes + plaques de glace qui se referment), le bureau de l'explorateur (x = HX : table, carte
// de l'Arctique qui se dessine, fragment d'épave = le plant), le chantier naval (x = YX : le navire se construit) et le musée (x = MX : le navire à terre).
// État (S) : ship [x, z], yaw, roll, lift 0..1 (le navire monte sur la glace), gap (écart entre les plaques, > 90 = pas de plaques), press 0..1 (blocs de glace
// contre la coque), prop 0..1 (hélice remontée), build 0..1 (chantier), yardBuild, route 0..1 (carte), deb 0..1 (débris sur la carte), aurora 0..1, snow.
import { loadModels } from '../models.js';
import { buildInterieur } from '../library/interieur.js';
export const DECK = 0, SEA_Y = -1.6, ICE_Y = -1.35, HX = 800, YX = -800, MX = 1600, TABLE_Y = 0.95, YARD_DECK = 3.2, MUS_DECK = 3.4, BXM = 400;
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const hash = (i, k = 0) => { const z = Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453; return z - Math.floor(z); };
// carte : points de la route des débris (coordonnées de la texture 1000 x 600), du lieu du naufrage au Groenland
export const ROUTE = [[250, 150], [390, 120], [520, 200], [590, 300], [680, 390], [790, 330]];
export const MAPW = 2.1, MAPH = 1.26, MAPZ = -0.15;
export const mapPoint = (u) => { const n = ROUTE.length - 1, k = cl(u) * n, i = Math.min(n - 1, Math.floor(k)), t = k - i; return [ROUTE[i][0] + (ROUTE[i + 1][0] - ROUTE[i][0]) * t, ROUTE[i][1] + (ROUTE[i + 1][1] - ROUTE[i][1]) * t]; };
export const mapToWorld = (px, py) => [HX + (px / 1000 - 0.5) * MAPW, TABLE_Y + 0.05, MAPZ + (py / 600 - 0.5) * MAPH];

export async function buildWorld(ctx) {
  const { THREE, P, scene, world, add, box, toon } = ctx;
  const MK = await loadModels(ctx);
  const NC = { cast: false };
  const M = (c, o = {}) => toon({ color: c, ...o });
  const BAS = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, fog: false, ...o });
  const grp = (x, y, z, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const cyl = (rt, rb, h, mat, x, y, z, parent, seg = 10) => add(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z, parent, NC);

  const deckTex = P.tex(cv(256, 256, (g) => { g.fillStyle = '#b08a5a'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? '#a57e50' : '#b8925f'; g.fillRect(0, i * 21.3, 256, 19); g.fillStyle = 'rgba(60,40,24,0.55)'; g.fillRect(0, i * 21.3 + 19, 256, 2.3); } }), 1, 1);
  const iceTex = P.tex(cv(512, 512, (g) => { g.fillStyle = '#eaf4fb'; g.fillRect(0, 0, 512, 512); const r = P.rng(5);
    for (let i = 0; i < 70; i++) { g.fillStyle = ['#dcecf7', '#f6fbff', '#cfe4f2'][i % 3]; g.beginPath(); g.ellipse(r() * 512, r() * 512, 20 + r() * 50, 8 + r() * 22, r() * 3, 0, 6.283); g.fill(); }
    g.strokeStyle = 'rgba(110,150,190,0.55)'; g.lineWidth = 3; for (let i = 0; i < 16; i++) { g.beginPath(); let x = r() * 512, y = r() * 512; g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (r() - 0.5) * 90; y += (r() - 0.5) * 90; g.lineTo(x, y); } g.stroke(); } }), 40, 12);
  const mDeck = toon({ map: deckTex }), mWood = M('#8a5a34'), mWood2 = M('#5a3b22'), mHull = M('#7a3f2a'), mHull2 = M('#2f2a2e'), mBand = M('#e8c24a'), mWhite = M('#f4f1e6'), mRed = M('#c0392b'), mDark = M('#2c303a');
  const mIce = M('#eef7fd'), mIce2 = M('#cfe6f4'), mIce3 = M('#a8cfe6'), mSnow = toon({ map: iceTex });
  const mBrass = M('#d8a830');

  // ---------- un navire rond (coque en bol, sans quille), à l'échelle réelle : 18 m x 7,2 m ----------
  const HA = 9, HB = 3.6, HD = 3.2, NB = 8;
  function makeShip(parent, { cradle = false } = {}) {
    const g = grp(0, 0, 0, parent), hull = grp(0, 0, 0, g), top = grp(0, 0, 0, g), masts = grp(0, 0, 0, g);
    const bands = [];
    for (let i = 0; i < NB; i++) { const th0 = Math.PI / 2 + (i * Math.PI / 2) / NB; const m = new THREE.Mesh(new THREE.SphereGeometry(1, 30, 2, 0, Math.PI * 2, th0, Math.PI / 2 / NB + 0.001), i >= NB - 2 ? mHull2 : mHull);
      m.scale.set(HA, HD, HB); m.castShadow = m.receiveShadow = true; hull.add(m); bands.push(m); }
    const bandRing = new THREE.Mesh(new THREE.CylinderGeometry(1.002, 1.002, 0.28, 30, 1, true), M('#e8c24a', { side: THREE.DoubleSide })); bandRing.scale.set(HA, 1, HB); bandRing.position.y = -0.3; hull.add(bandRing);
    const deck = new THREE.Mesh(new THREE.CircleGeometry(1, 30), mDeck); deck.rotation.x = -Math.PI / 2; deck.scale.set(HA, HB, 1); deck.position.y = 0.0; deck.receiveShadow = true; top.add(deck);
    const bul = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.95, 30, 1, true), M('#9a6a3e', { side: THREE.DoubleSide })); bul.scale.set(HA, 1, HB); bul.position.y = 0.47; bul.castShadow = true; top.add(bul);
    const rail = new THREE.Mesh(new THREE.RingGeometry(0.985, 1.012, 30), mWood2); rail.rotation.x = -Math.PI / 2; rail.scale.set(HA, HB, 1); rail.position.y = 0.96; top.add(rail);
    // roof of the deckhouse (poupe), cheminée, fenêtres
    add(box(4.2, 2.1, 3.2), M('#c8402f'), -5.4, 1.05, 0, top, NC); add(box(4.6, 0.25, 3.6), mWhite, -5.4, 2.2, 0, top, NC);
    for (const sz of [-1, 1]) for (const dx of [-1.2, 0, 1.2]) add(box(0.7, 0.6, 0.06), BAS('#ffe9a8'), -5.4 + dx, 1.25, 1.62 * sz, top, NC);
    add(box(0.06, 0.6, 0.9), BAS('#ffe9a8'), -3.28, 1.25, 0, top, NC);
    cyl(0.28, 0.34, 1.6, mDark, -6.2, 3.1, 0.6, top, 10); cyl(0.32, 0.32, 0.25, mRed, -6.2, 3.95, 0.6, top, 10);
    // mâts, vergues, voiles ferlées, nid-de-pie, haubans
    const mast = (x, h, r) => { cyl(r * 0.7, r, h, mWood2, x, h / 2, 0, masts, 8); add(box(0.2, 0.2, 0.2), mWood2, x, h, 0, masts, NC); };
    mast(-1.4, 11, 0.2); mast(2.8, 13.5, 0.24); mast(6.2, 9.5, 0.18);
    for (const [x, y, w] of [[2.8, 10.5, 5.6], [2.8, 7.2, 6.4], [-1.4, 8.2, 4.4], [6.2, 7.0, 3.6]]) { const v = add(new THREE.CylinderGeometry(0.07, 0.07, w, 6), mWood2, x, y, 0, masts, NC); v.rotation.x = Math.PI / 2; const s = add(new THREE.CylinderGeometry(0.2, 0.2, w * 0.94, 8), mWhite, x + 0.12, y - 0.22, 0, masts, NC); s.rotation.x = Math.PI / 2; s.scale.set(1, 1, 1.2); }
    cyl(0.62, 0.45, 0.7, mWood, 2.8, 12.4, 0, masts, 10);
    for (const sz of [-1, 1]) for (const [x, h] of [[2.8, 13], [-1.4, 10.5], [6.2, 9]]) { const hy = Math.hypot(h, 2.8), r = add(new THREE.CylinderGeometry(0.02, 0.02, hy, 4), mDark, x, h / 2, 2.8 * sz * 0.5, masts, NC); r.rotation.x = Math.atan2(2.8, h) * -sz; }
    // beaupré + drapeau (aux couleurs d'un pavillon neutre)
    const bs = add(new THREE.CylinderGeometry(0.1, 0.16, 3.4, 6), mWood2, 9.6, 1.3, 0, top, NC); bs.rotation.z = -1.25;
    add(box(0.05, 0.6, 0.95), BAS('#2a5aa8'), 2.8, 13.9, 0.5, masts, NC);
    // hélice dans son puits (à l'arrière) : montants, chaîne et hélice qui se remonte
    const pw = grp(-HA - 0.9, 0, 0, g);
    for (const sz of [-1, 1]) add(box(0.28, 4.6, 0.28), mWood2, 0, -1.4, 0.75 * sz, pw, NC);
    add(box(0.28, 0.28, 1.8), mWood2, 0, 0.8, 0, pw, NC); add(box(0.28, 0.28, 1.8), mWood2, 0, -3.7, 0, pw, NC);
    const prop = grp(0, -2.6, 0, pw); const hub = cyl(0.2, 0.2, 0.7, mBrass, 0, 0, 0, prop, 10); hub.rotation.z = Math.PI / 2;
    for (let i = 0; i < 3; i++) { const bl = grp(0, 0, 0, prop); bl.rotation.x = (i * Math.PI * 2) / 3; add(box(0.12, 0.95, 0.5), mBrass, 0.1, 0.55, 0, bl, NC).rotation.x = 0.3; }
    const chain = cyl(0.04, 0.04, 3, mDark, 0.0, 0, 0, pw, 4);
    const pwSh = add(new THREE.CylinderGeometry(0.05, 0.05, 1.7, 6), mDark, 0, -1.3, 0, prop, NC); pwSh.rotation.z = Math.PI / 2; pwSh.position.x = 0.7;
    let crad = null;
    if (cradle) { crad = grp(0, 0, 0, g); for (let i = -3; i <= 3; i++) { const x = i * 2.5, sx = HA > Math.abs(x) ? Math.sqrt(1 - (x / HA) ** 2) : 0.2; for (const sz of [-1, 1]) { const b = add(box(0.5, 3.2, 0.3), mWood, x, -1.6, (HB * sx + 0.7) * sz, crad, NC); b.rotation.x = 0.35 * sz; } add(box(0.6, 0.4, 7.4), mWood2, x, -3.0, 0, crad, NC); } }
    const api = { g, hull, top, masts, prop, chain, crad,
      build(b) { // 0..1 : la coque monte par anneaux (de la quille au pont), puis pont, puis mâts
        bands.forEach((m, i) => { m.visible = b > (i / NB) * 0.6 - 0.001; });
        const t = b > 0.62; top.visible = t; bandRing.visible = b > 0.55;
        masts.visible = b > 0.74; masts.scale.y = Math.max(0.01, cl((b - 0.74) / 0.22)); },
      setProp(k) { prop.position.y = -2.6 + 3.2 * k; prop.rotation.x = k < 1 ? 0 : 0; chain.position.y = prop.position.y + 1.6; chain.scale.y = 1; }, };
    api.build(1); api.setProp(0);
    return api;
  }

  // ---------- la banquise ----------
  const ship = makeShip(world);
  const sea = null; void sea;
  // floes de l'accroche
  const FL = [];
  for (let i = 0; i < 46; i++) { const m = new THREE.Mesh(box(1, 1, 1), i % 3 ? mIce : mIce2); m.castShadow = m.receiveShadow = true; world.add(m);
    const lane = i % 2 === 0, x = lane ? -6 + (i / 2) * 3.0 + hash(i, 1) * 2 : -40 + hash(i, 1) * 120, z = lane ? (hash(i, 2) - 0.5) * 6 : (hash(i, 2) - 0.5) * 50, w = 2.2 + hash(i, 3) * 4.2, d = 2.2 + hash(i, 4) * 4.2; FL.push({ m, x, z, w, d, ry: hash(i, 5) * 3 }); }
  // plaques (banquise qui se referme) : deux dalles + sol de neige/glace
  const plates = [-1, 1].map(() => { const m = new THREE.Mesh(box(500, 1.2, 160), mSnow); m.receiveShadow = true; m.castShadow = false; world.add(m); return m; });
  const far = new THREE.Mesh(box(2400, 1, 1200), mSnow); far.position.set(0, ICE_Y - 0.6, 0); far.receiveShadow = true; far.visible = false; world.add(far);
  // hummocks de glace (repères de la dérive) + icebergs lointains
  const hum = grp(0, 0, 0);
  for (let i = 0; i < 90; i++) { const x = -160 + hash(i, 11) * 420, z0 = 9 + hash(i, 12) * 90, z = (i % 2 ? 1 : -1) * z0, s = 0.7 + hash(i, 13) * 2.4; const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 0), i % 3 ? mIce : mIce3); m.scale.set(s * 1.3, s * 0.7, s); m.position.set(x, ICE_Y + s * 0.25, z); m.rotation.set(hash(i, 14) * 3, hash(i, 15) * 3, hash(i, 16) * 3); m.castShadow = true; hum.add(m); }
  for (let i = 0; i < 7; i++) { const x = -120 + i * 55 + hash(i, 21) * 20, z = -150 - hash(i, 22) * 120, s = 12 + hash(i, 23) * 22; const m = new THREE.Mesh(new THREE.ConeGeometry(s, s * 1.25, 5), i % 2 ? mIce : mIce3); m.position.set(x, s * 0.5, z); m.rotation.y = hash(i, 24) * 3; hum.add(m); }
  // blocs de glace contre la coque (pression)
  const ridge = grp(0, 0, 0); const RB = [];
  for (let i = 0; i < 20; i++) { const side = i % 2 ? 1 : -1, k = Math.floor(i / 2), x = -6.5 + k * 1.45 + (hash(i, 31) - 0.5) * 0.6; const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 0), i % 3 ? mIce : mIce3); m.castShadow = true; ridge.add(m); RB.push({ m, x, z: side * (3.6 * Math.sqrt(Math.max(0.05, 1 - (x / HA) ** 2)) + 0.5 + hash(i, 32) * 0.8), s: 0.7 + hash(i, 33) * 0.9, r: hash(i, 34) * 3 }); }
  // aurore boréale
  const aur = [0, 1, 2].map((i) => { const c = cv(256, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(120,255,190,0)'); gr.addColorStop(0.5, i === 1 ? 'rgba(90,255,200,0.75)' : 'rgba(120,255,160,0.7)'); gr.addColorStop(1, 'rgba(140,120,255,0.0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(260, 70, 24, 1), new THREE.MeshBasicMaterial({ map: P.tex(c), transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); m.userData.ndSkip = true; m.renderOrder = -1; scene.add(m); m.visible = false; return m; });
  // nuages : bandes basses
  const clouds = [];
  { const rr = P.rng(91); for (let i = 0; i < 10; i++) { const c = document.createElement('canvas'); c.width = 600; c.height = 400; const pen = new ctx.T.Pen(c.getContext('2d')); pen.ol = 0; pen.g.translate(300, 200); pen.g.scale(1.4, 1.2); pen.g.translate(-300, -200); ctx.T.fxCloud(pen, i + 1);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: P.tex(c), transparent: true, fog: false, depthWrite: false })); const a = rr() * 6.283, d = 650 + rr() * 250; m.position.set(Math.cos(a) * d, 120 + rr() * 120, Math.sin(a) * d); m.scale.setScalar(170 + rr() * 140); m.userData.ndSkip = true; m.renderOrder = -1; scene.add(m); clouds.push(m); } }

  // ---------- le bureau de l'explorateur (x = HX) : table, carte, fragment d'épave ----------
  const A = buildInterieur(ctx, MK, { style: 'bureau', at: [HX, 0, 0], w: 10, d: 8, seed: 2912, murs: { haut: '#e8d8b8', bas: '#2f4f7f', liseré: '#e8c24a' }, solCol: ['#b9814e', '#8a5a34'] });
  add(box(3.3, 0.1, 1.5), M('#7a5130'), HX, TABLE_Y - 0.05, MAPZ, world, NC);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(box(0.12, TABLE_Y - 0.1, 0.12), mWood2, HX + 1.5 * sx, (TABLE_Y - 0.1) / 2, MAPZ + 0.62 * sz, world, NC);
  const mapC = cv(1000, 600, () => {});
  const mapTex = P.tex(mapC); const mapMesh = add(new THREE.PlaneGeometry(MAPW, MAPH), toon({ map: mapTex }), HX, TABLE_Y + 0.005, MAPZ, world, NC); mapMesh.rotation.x = -Math.PI / 2;
  let lastRoute = -9;
  const drawMap = (route) => { const g = mapC.getContext('2d'); g.fillStyle = '#f0e0b8'; g.fillRect(0, 0, 1000, 600); g.fillStyle = '#9ccbe0'; g.beginPath(); g.arc(500, 300, 290, 0, 6.283); g.fill();
    g.strokeStyle = 'rgba(40,80,120,0.35)'; g.lineWidth = 3; for (const r of [100, 190, 280]) { g.beginPath(); g.arc(500, 300, r, 0, 6.283); g.stroke(); }
    g.fillStyle = '#e9f4f8'; g.beginPath(); g.arc(500, 300, 70, 0, 6.283); g.fill();                       // calotte glaciaire
    const land = (pts, col) => { g.fillStyle = col; g.strokeStyle = '#271925'; g.lineWidth = 6; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); g.stroke(); };
    land([[130, 120], [260, 70], [420, 60], [520, 110], [430, 150], [300, 170], [190, 200], [140, 180]], '#c8d890');     // Sibérie
    land([[640, 260], [740, 230], [840, 270], [880, 360], [790, 470], [700, 430], [660, 340]], '#e8ecd8');                // Groenland
    land([[360, 470], [470, 450], [520, 520], [440, 570], [350, 540]], '#c8d890');                                        // Norvège
    g.fillStyle = '#271925'; g.font = '900 34px Montserrat, Arial, sans-serif'; g.textAlign = 'center'; g.fillText('SIBÉRIE', 290, 120); g.fillText('GROENLAND', 770, 355); g.fillText('NORVÈGE', 430, 520);
    g.fillStyle = '#c8302a'; g.beginPath(); g.moveTo(250, 128); g.lineTo(262, 150); g.lineTo(238, 150); g.fill();
    if (route > 0.002) { const n = ROUTE.length - 1, k = route * n; g.strokeStyle = '#d8402f'; g.lineWidth = 12; g.lineCap = 'round'; g.setLineDash([26, 18]); g.beginPath(); g.moveTo(ROUTE[0][0], ROUTE[0][1]);
      for (let i = 0; i < n; i++) { const t = cl(k - i); if (t <= 0) break; g.lineTo(ROUTE[i][0] + (ROUTE[i + 1][0] - ROUTE[i][0]) * t, ROUTE[i][1] + (ROUTE[i + 1][1] - ROUTE[i][1]) * t); } g.stroke(); g.setLineDash([]); } };
  drawMap(0); mapTex.needsUpdate = true;
  // le fragment d'épave : trois planches brisées, un bout de corde, un anneau de laiton (le plant : posé sur la table, qu'on revoit à l'explication)
  const wreck = grp(HX, TABLE_Y + 0.02, MAPZ + 0.05);
  { const w1 = add(box(0.62, 0.06, 0.2), M('#4a3220'), 0, 0.03, 0, wreck, NC); w1.rotation.y = 0.35; const w2 = add(box(0.5, 0.06, 0.18), M('#5a3b22'), 0.1, 0.09, 0.05, wreck, NC); w2.rotation.y = -0.5; const w3 = add(box(0.36, 0.06, 0.16), M('#3a2616'), -0.05, 0.15, -0.03, wreck, NC); w3.rotation.y = 1.2;
    for (const [x, z, r] of [[0.34, 0.05, 0.4], [-0.2, 0.1, -0.3], [0.2, -0.08, 0.8]]) { const s = add(new THREE.ConeGeometry(0.035, 0.18, 4), M('#6a4a2c'), x, 0.1, z, wreck, NC); s.rotation.z = Math.PI / 2 * (x > 0 ? -1 : 1); s.rotation.y = r; }
    const rg = add(new THREE.TorusGeometry(0.07, 0.016, 6, 14), mBrass, -0.18, 0.2, 0.08, wreck, NC); rg.rotation.x = Math.PI / 2;
    const rope = add(new THREE.TorusGeometry(0.1, 0.02, 5, 12, Math.PI * 1.5), M('#c8a870'), 0.18, 0.2, 0.1, wreck, NC); rope.rotation.x = Math.PI / 2; }
  // des planches de débris qui glissent sur la carte (une petite épave)
  const deb = grp(HX, TABLE_Y + 0.05, MAPZ); add(box(0.2, 0.04, 0.07), M('#4a3220'), 0, 0, 0, deb, NC).rotation.y = 0.3; add(box(0.14, 0.04, 0.06), M('#5a3b22'), 0.06, 0.04, 0.03, deb, NC).rotation.y = -0.5; deb.visible = false;
  // une loupe-lampe sur la table pour la vie
  add(new THREE.CylinderGeometry(0.1, 0.12, 0.05, 12), mBrass, HX + 1.25, TABLE_Y + 0.025, MAPZ + 0.5, world, NC); add(new THREE.CylinderGeometry(0.02, 0.02, 0.35, 6), mBrass, HX + 1.25, TABLE_Y + 0.2, MAPZ + 0.5, world, NC);
  add(new THREE.SphereGeometry(0.09, 10, 8), BAS('#ffe9a8'), HX + 1.25, TABLE_Y + 0.42, MAPZ + 0.5, world, NC);
  // un globe, un compas et des livres posés sur la table, un sextant
  add(new THREE.SphereGeometry(0.22, 14, 10), M('#3f7ab8'), HX - 1.3, TABLE_Y + 0.33, MAPZ - 0.35, world, NC); cyl(0.03, 0.03, 0.2, mBrass, HX - 1.3, TABLE_Y + 0.1, MAPZ - 0.35, world, 6);
  MK.put('meubles/book_set', HX - 1.35, TABLE_Y, MAPZ + 0.45, { s: 0.7, yaw: 20 });

  // grande carte (vue de dessus, pour l'explication) : même texture que celle de la table
  add(box(16, 10, 0.2), BAS('#f2e6c8'), BXM, 3, -0.5, world, NC);
  const bigMap = add(new THREE.PlaneGeometry(6, 3.6), new THREE.MeshBasicMaterial({ map: mapTex, fog: false }), BXM, 3, 0, world, NC);
  const deb2 = grp(BXM, 3, 0.12); add(box(0.5, 0.14, 0.04), M('#4a3220'), 0, 0, 0, deb2, NC).rotation.z = 0.3; add(box(0.34, 0.12, 0.04), M('#5a3b22'), 0.15, 0.1, 0.01, deb2, NC).rotation.z = -0.5; add(new THREE.TorusGeometry(0.12, 0.03, 6, 12), mBrass, -0.2, 0.12, 0.02, deb2, NC); deb2.visible = false; void bigMap;
  // ---------- le chantier naval (x = YX) ----------
  const yard = grp(YX, 0, 0), yship = makeShip(yard, { cradle: true }); yship.g.position.y = YARD_DECK;
  { const gnd = new THREE.Mesh(box(300, 0.4, 200), mSnow); gnd.position.set(0, -0.2, -20); gnd.receiveShadow = true; yard.add(gnd);
    // plancher de chantier (planches) et tas de bois
    add(box(30, 0.12, 16), mDeck, 0, 0.04, 6, yard, NC);
    const put = (n, x, z, o = {}) => { try { MK.put('donjon/' + n, YX + x, 0.05, z, o); } catch (e) { void e; } };
    [[-13, -5], [-12, -8], [13, -5], [12.5, -8], [-17, -4], [17, -4], [-15, -3], [15, -3]].forEach(([x, z], i) => put(['barrel_large', 'crates_stacked', 'barrel_small', 'box_large', 'barrel_large_decorated', 'box_stacked', 'barrel_large', 'crates_stacked'][i], x, z, { yaw: i * 0.7, s: 1.5 }));
    // tas de planches, sciottes, cabane
    for (const [x, z] of [[-14, -2], [14, -1]]) for (let i = 0; i < 5; i++) add(box(3.2, 0.14, 0.5), i % 2 ? mWood : mWood2, x, 0.1 + i * 0.15, z + (i % 2) * 0.1, yard, NC);
    try { MK.put('campagne/building_home_B_blue', YX - 16, 0, -14, { yaw: 0.5, s: 3.2, tint: '#d8806a' }); MK.put('campagne/building_market_blue', YX + 17, 0, -16, { yaw: -0.4, s: 3.2, tint: '#e8c27a' }); } catch (e) { void e; }
    for (let i = 0; i < 14; i++) { const x = -60 + hash(i, 41) * 120, z = -40 - hash(i, 42) * 60, s = 1.5 + hash(i, 43) * 3; const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 0), i % 2 ? mIce : mIce3); m.scale.set(s * 1.3, s * 0.7, s); m.position.set(x, s * 0.2, z); yard.add(m); } }

  // ---------- le musée (x = MX) : le navire sur son socle, vitrines, visiteurs ----------
  const mus = grp(MX, 0, 0), mship = makeShip(mus); mship.g.position.y = MUS_DECK; mship.g.position.z = 0;
  { const fl = new THREE.Mesh(box(60, 0.3, 40), toon({ map: P.tex(cv(256, 256, (g) => { g.fillStyle = '#c8a070'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#b8905c' : '#d0a878'; g.fillRect(0, i * 32, 256, 29); g.fillStyle = 'rgba(70,45,25,0.5)'; g.fillRect(0, i * 32 + 29, 256, 3); } }), 12, 8) })); fl.position.set(0, -0.15, -2); fl.receiveShadow = true; mus.add(fl);
    const wall = new THREE.Mesh(box(60, 12, 0.5), M('#e9dfc8')); wall.position.set(0, 6, -14); mus.add(wall);
    const wallL = new THREE.Mesh(box(0.5, 12, 40), M('#d8cdb2')); wallL.position.set(-26, 6, -2); mus.add(wallL); const wallR = wallL.clone(); wallR.position.x = 26; mus.add(wallR);
    add(box(60, 0.4, 0.8), M('#2f4f7f'), 0, 1.0, -13.7, mus, NC); add(box(60, 0.3, 0.6), M('#e8c24a'), 0, 2.2, -13.7, mus, NC);
    for (const x of [-16, -8, 8, 16]) { add(box(3.4, 6.5, 0.3), BAS('#d9f0ff'), x, 6.2, -13.7, mus, NC); add(box(0.2, 6.5, 0.4), mWhite, x, 6.2, -13.65, mus, NC); add(box(3.6, 0.22, 0.4), mWhite, x, 6.2, -13.65, mus, NC); }
    for (const x of [-22, -12, 12, 22]) { add(box(1.4, 8, 1.4), M('#c9bfa6'), x, 4, -10, mus, NC); }
    add(box(26, 0.35, 8), M('#8a7a64'), 0, 0.1, 0, mus, NC);
    const put = (n, x, z, o = {}) => { try { MK.put(n, MX + x, 0, z, o); } catch (e) { void e; } };
    [[-18, -4], [-20, 4], [19, -5], [20, 3]].forEach(([x, z], i) => put(['meubles/cabinet_medium_decorated', 'meubles/shelf_A_big', 'meubles/cabinet_medium_decorated', 'meubles/shelf_A_big'][i], x, z, { s: 1.4, yaw: i < 2 ? 90 : -90 }));
    for (const x of [-12, -6, 0, 6, 12]) put('meubles/pictureframe_large_B', x, -13.2, { y: 3.4, s: 1.6 });
    put('meubles/rug_rectangle_stripes_A', 0, 9, { s: 3 }); put('meubles/lamp_standing', -9, 6, { s: 1.4 }); put('meubles/lamp_standing', 9, 6, { s: 1.4 }); put('donjon/barrel_large', -13, 8, { s: 1.4 }); put('donjon/crates_stacked', 14, 8, { s: 1.4 });
    for (const x of [-10, 0, 10]) { add(box(0.12, 3, 0.12), mDark, x, 10.5, -4, mus, NC); add(new THREE.ConeGeometry(0.5, 0.7, 8), BAS('#fff2c8'), x, 8.9, -4, mus, NC); }
    const rope = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), m = add(new THREE.CylinderGeometry(0.04, 0.04, L, 5), mRed, (x0 + x1) / 2, 0.9, (z0 + z1) / 2, mus, NC); m.rotation.z = Math.PI / 2; m.rotation.y = -Math.atan2(z1 - z0, x1 - x0); };
    rope(-16, 7, 16, 7); for (const x of [-16, -8, 0, 8, 16]) cyl(0.07, 0.07, 1, mBrass, x, 0.5, 7, mus, 6);
    }  // l'enseigne du musée : une carte dessinée par story.js

  // ---------- fond : étoiles absentes (ciel du moteur) ; états ----------
  function state(S, f) {
    A.state({ lampes: 1 }, f);
    // --- le navire de la banquise
    const sp = S.ship || [0, 0], bob = Math.sin(f * 0.06) * 0.04, lift = S.lift ?? 0;
    ship.g.visible = !S.hideShip; ship.g.position.set(sp[0], (S.shipY ?? 0) + bob + lift * 1.9, sp[1]); ship.g.rotation.set(S.pitch ?? 0, S.yaw ?? 0, (S.roll ?? 0) + Math.sin(f * 0.05) * 0.008);
    ship.setProp(S.prop ?? 0); ship.build(1); ship.masts.visible = true; ship.masts.scale.y = 1;
    ship.crad && (ship.crad.visible = false);
    // --- floes (accroche) : poussées par l'étrave
    const showF = (S.gap ?? 999) > 90; const bowX = sp[0] + HA;
    FL.forEach((o, i) => { const m = o.m; m.visible = showF && !S.yardOnly; if (!showF) return; let x = o.x, z = o.z, tilt = 0, y = SEA_Y + 0.05 + 0.04 * Math.sin(f * 0.05 + i);
      const lane = Math.abs(z) < 5.2; if (lane && bowX > x - 1.6) { const d = Math.min(7, bowX - x + 1.6); z += (z >= 0 ? 1 : -1) * d * 1.0 + (z === 0 ? d : 0); tilt = Math.min(0.9, d * 0.18) * (z >= 0 ? 1 : -1); y += 0.35 * Math.sin(Math.min(1, d / 3) * Math.PI); }
      if (lane && bowX <= x - 1.6) { x += 0; }
      m.position.set(x, y, z); m.scale.set(o.w, 0.55, o.d); m.rotation.set(tilt, o.ry + tilt * 0.6, tilt * 0.5); });
    // --- plaques : le chenal se referme
    const gap = S.gap ?? 999; plates.forEach((p, i) => { p.visible = gap < 90; const sg = i ? 1 : -1; p.position.set(sp[0] * 0 + 0, ICE_Y - 0.6, sg * (gap + 80)); });
    far.visible = gap < 90; hum.visible = gap < 90;
    // --- pression : blocs de glace contre la coque (suivent le navire)
    const pr = S.press ?? 0; ridge.visible = pr > 0.02 && !S.hideShip; ridge.position.set(sp[0], 0, sp[1]);
    RB.forEach((o, i) => { const k = cl(pr * 1.4 - (i % 5) * 0.08); o.m.visible = k > 0.01; const lf = lift * 1.4; o.m.scale.set(o.s * 1.1 * k, o.s * 0.85 * k, o.s * k); o.m.position.set(o.x, ICE_Y + o.s * 0.5 * k + pr * 0.5 * hash(i, 35) + lf * 0.3, o.z * (1 - 0.1 * pr)); o.m.rotation.set(o.r, o.r * 1.7, o.r * 0.5); });
    // --- aurore
    aur.forEach((m, i) => { m.visible = (S.aurora ?? 0) > 0.02; if (!m.visible) return; const cam = ctx.camera?.position; const cx = (cam ? cam.x : 0), cz = (cam ? cam.z : 0); m.position.set(cx + (i - 1) * 90, 52 + i * 6 + Math.sin(f * 0.02 + i) * 3, cz - 170 - i * 20); m.scale.set(1 + 0.3 * Math.sin(f * 0.013 + i), 1, 1); m.material.opacity = S.aurora; m.material.color.setScalar(1);
      const pa = m.geometry.attributes.position; for (let v = 0; v < pa.count; v++) { const x = pa.getX(v); pa.setY(v, (v < 25 ? 35 : -35) + Math.sin(x * 0.04 + f * 0.04 + i * 2) * 5); } pa.needsUpdate = true; });
    // --- chantier
    yard.visible = true; yship.crad && (yship.crad.visible = false); yship.build(S.yardBuild ?? 1); yship.setProp(S.yardProp ?? 0);
    // --- bureau : carte, route, débris
    const rt = Math.round((S.route ?? 0) * 60) / 60; if (rt !== lastRoute) { lastRoute = rt; drawMap(rt); mapTex.needsUpdate = true; }
    deb2.visible = !!S.debBig; if (S.debBig) { const [px, py] = mapPoint(S.deb ?? 0); deb2.position.set(BXM + (px / 1000 - 0.5) * 6, 3 + (0.5 - py / 600) * 3.6, 0.12); deb2.rotation.z = (S.deb ?? 0) * 5; }
    wreck.visible = !S.debMove; deb.visible = !!S.debMove; if (S.debMove) { const [px, py] = mapPoint(S.deb ?? 0), w = mapToWorld(px, py); deb.position.set(w[0], w[1], w[2]); deb.rotation.y = (S.deb ?? 0) * 6; }
    // --- musée : bobbing nul
    mship.g.rotation.set(0, 0, 0);
  }
  return { DECK, clouds, state, onLight: () => {}, ship, MK };
}
