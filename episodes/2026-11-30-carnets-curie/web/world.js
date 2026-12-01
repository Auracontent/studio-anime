// Monde de « Les carnets de Marie Curie » : bibliothèque (x = 0), hangar de la rue Lhomond (x = 100).
// Objets animés par worldAt : boîte de plomb (couvercle), carnet ouvert (page qui se tourne), compteur Geiger (aiguille),
// tubes et grains de radium lumineux, rayons, grains de poussière, disque « mille six cents ans ».
import { loadModels } from '../models.js';
import { buildInterieur } from '../library/interieur.js';
export const BX = 0, HX = 100;
export const DESK_Y = 0.765, NB = [-0.4, DESK_Y, -1.2], GEI = [0.5, DESK_Y, -1.25], TUBES = [HX - 2.5, 0.77, -3.5], DISH = [HX - 1.95, 0.77, -3.4];
export async function buildWorld(ctx) {
  const { THREE, P, world, add, box, toon } = ctx;
  const MK = await loadModels(ctx);
  const M = (c) => toon({ color: c });
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const glow = (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: o < 1, opacity: o, blending: o < 1 ? THREE.AdditiveBlending : THREE.NormalBlending, depthWrite: o >= 1 });

  // ---------- bibliothèque (bureau) ----------
  const A = buildInterieur(ctx, MK, { style: 'bureau', at: [BX, 0, 0], w: 11, d: 9, h: 3.8, seed: 31, dehors: 'jour',
    murs: { haut: '#f0dcae', bas: '#7a2a3a', liseré: '#d9a845' }, sol: 'parquet', solCol: ['#b9814e', '#8a5a34'] });
  for (const x of [-4.6, -3.4, 3.4, 4.6]) A.put('meubles/shelf_B_large_decorated', x, -4.1, { y: 1.2 + (x > 0 ? 0.5 : 0), s: 0.9 });
  A.put('meubles/book_set', -2.2, -4.3, { y: 2.3 }); A.put('meubles/book_set', 2.3, -4.3, { y: 2.3 }); A.put('meubles/cactus_medium_B', 4.4, -2.0);
  A.put('donjon/crates_stacked', -4.2, -0.2, { s: 0.7 }); A.put('meubles/lamp_standing', 3.6, -3.2); A.put('meubles/armchair', -3.2, -3.0, { yaw: 30 });
  A.put('meubles/rug_rectangle_stripes_A', 0.3, -1.0, { s: 1.4 }); A.put('meubles/table_medium_long', -0.4, -1.2, { s: 0.9 });

  // boîte de plomb
  const lead = new THREE.Group(); lead.position.set(NB[0], NB[1], NB[2]); world.add(lead);
  const mLead = M('#7f8894'), mLead2 = M('#5c636d'), mIn = M('#2e333b');
  const BW = 0.95, BD = 0.7, BH = 0.2, T = 0.045;
  add(box(BW, T, BD), mIn, 0, T / 2, 0, lead);
  add(box(BW, BH, T), mLead, 0, BH / 2, -BD / 2 + T / 2, lead); add(box(BW, BH, T), mLead, 0, BH / 2, BD / 2 - T / 2, lead);
  add(box(T, BH, BD), mLead, -BW / 2 + T / 2, BH / 2, 0, lead); add(box(T, BH, BD), mLead, BW / 2 - T / 2, BH / 2, 0, lead);
  add(box(BW + 0.04, 0.02, 0.05), mLead2, 0, BH + 0.01, BD / 2 + 0.005, lead);
  const lid = new THREE.Group(); lid.position.set(0, BH + 0.02, -BD / 2); lead.add(lid);
  add(box(BW + 0.04, 0.05, BD + 0.04), mLead, 0, 0.025, BD / 2, lid);
  const trefoil = cv(256, 256, (g, w, h) => { g.fillStyle = '#f2c42a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#271925'; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10);
    g.fillStyle = '#271925'; for (let i = 0; i < 3; i++) { const a0 = (i * 120 - 90 - 30) * Math.PI / 180, a1 = a0 + Math.PI / 3; g.beginPath(); g.moveTo(128, 128); g.arc(128, 128, 98, a0, a1); g.closePath(); g.fill(); }
    g.beginPath(); g.arc(128, 128, 14, 0, 7); g.fill(); });
  const tre = add(new THREE.PlaneGeometry(0.34, 0.34), new THREE.MeshBasicMaterial({ map: P.tex(trefoil, 1, 1) }), 0, 0.054, BD / 2, lid, { cast: false }); tre.rotation.x = -Math.PI / 2;

  // carnet ouvert posé dans la boîte, page qui se tourne
  const nb = new THREE.Group(); nb.position.set(0, T + 0.002, 0.0); lead.add(nb);
  const mCover = M('#8a2e24'), mPage = M('#f4ead0'), mPage2 = M('#e6d8b4');
  add(box(0.86, 0.02, 0.6), mCover, 0, 0.01, 0, nb);
  add(box(0.4, 0.045, 0.54), mPage, -0.21, 0.04, 0, nb); add(box(0.4, 0.04, 0.54), mPage2, 0.21, 0.04, 0, nb);
  add(box(0.03, 0.05, 0.56), M('#5a1c16'), 0, 0.04, 0, nb);
  const ink = cv(128, 160, (g, w, h) => { g.fillStyle = '#f4ead0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#4a4a6a'; g.lineWidth = 2; for (let y = 16; y < h - 6; y += 9) { g.beginPath(); g.moveTo(10, y); for (let x = 10; x < w - 10; x += 8) g.lineTo(x, y + ((x * 7 + y * 3) % 5) - 2); g.stroke(); }
    g.fillStyle = '#3a3a5a'; g.fillRect(14, 70, 38, 3); g.fillRect(70, 110, 30, 3); });
  const inkT = P.tex(ink, 1, 1);
  for (const sx of [-1, 1]) { const pg = add(new THREE.PlaneGeometry(0.36, 0.5), new THREE.MeshBasicMaterial({ map: inkT }), sx * 0.21, 0.0635, 0, nb, { cast: false }); pg.rotation.x = -Math.PI / 2; pg.material.color.set('#f6eedc'); }
  const pageP = new THREE.Group(); pageP.position.set(0, 0.07, 0); nb.add(pageP);
  add(box(0.4, 0.006, 0.54), mPage, 0.2, 0, 0, pageP);
  const pgT = add(new THREE.PlaneGeometry(0.36, 0.5), new THREE.MeshBasicMaterial({ map: inkT }), 0.2, 0.0035, 0, pageP, { cast: false }); pgT.rotation.x = -Math.PI / 2;
  const haloNb = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 10), glow('#8fe0ff', 0.0)); haloNb.position.set(0.1, 0.12, 0); nb.add(haloNb);

  // compteur Geiger
  const gei = new THREE.Group(); gei.position.set(GEI[0], GEI[1], GEI[2]); world.add(gei);
  add(box(0.42, 0.26, 0.24), M('#e6b422'), 0, 0.13, 0, gei); add(box(0.44, 0.04, 0.26), M('#b88a10'), 0, 0.27, 0, gei); add(box(0.2, 0.03, 0.05), M('#3a3a42'), 0, 0.30, 0, gei);
  const dial = cv(256, 160, (g, w, h) => { g.fillStyle = '#f6f0d8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#271925'; g.lineWidth = 5; g.strokeRect(3, 3, w - 6, h - 6);
    g.lineWidth = 3; g.beginPath(); g.arc(128, 138, 96, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
    for (let i = 0; i <= 10; i++) { const a = Math.PI * (1.15 + 0.7 * i / 10); g.lineWidth = i % 5 === 0 ? 5 : 2; g.strokeStyle = i > 7 ? '#c8312c' : '#271925'; g.beginPath(); g.moveTo(128 + Math.cos(a) * 80, 138 + Math.sin(a) * 80); g.lineTo(128 + Math.cos(a) * 96, 138 + Math.sin(a) * 96); g.stroke(); } });
  add(new THREE.PlaneGeometry(0.3, 0.19), new THREE.MeshBasicMaterial({ map: P.tex(dial, 1, 1) }), -0.02, 0.14, 0.122, gei, { cast: false });
  const needle = new THREE.Group(); needle.position.set(-0.02, 0.07, 0.126); gei.add(needle);
  add(box(0.012, 0.115, 0.004), new THREE.MeshBasicMaterial({ color: '#c8312c' }), 0, 0.058, 0, needle, { cast: false });
  add(new THREE.CylinderGeometry(0.075, 0.075, 0.016, 12), M('#271925'), 0.14, 0.17, 0.12, gei).rotation.x = Math.PI / 2;
  const probe = add(new THREE.CylinderGeometry(0.025, 0.025, 0.32, 8), M('#5c636d'), 0.33, 0.04, 0.45, gei); probe.rotation.set(0, 0.5, Math.PI / 2);
  const cord = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0.21, 0.08, 0.1), new THREE.Vector3(0.28, 0.01, 0.28), new THREE.Vector3(0.28, 0.02, 0.4)]), 16, 0.009, 5), M('#271925')); gei.add(cord);

  // ---------- hangar ----------
  const B = buildInterieur(ctx, MK, { style: 'reserve', at: [HX, 0, 0], w: 11, d: 8, h: 4, seed: 57, dehors: 'nuit',
    murs: { haut: '#c79456', bas: '#7a5230', liseré: '#4a2a1a' }, sol: 'planches', solCol: ['#9a7448', '#7a5634'] });
  B.put('cuisine/stove_single', 1.9, -3.3, { s: 1.0 }); B.put('cuisine/pot_large', 1.9, -3.3, { y: 1.0, s: 0.85 });
  B.put('meubles/table_medium_long', -2.0, -3.5, { s: 0.9 }); B.put('donjon/crates_stacked', -4.8, -3.3, { s: 0.7 });
  B.put('donjon/barrel_large', 4.5, -2.2, { s: 0.8 }); B.put('meubles/shelf_A_big', -4.9, -0.8, { y: 1.8, yaw: 90 }); B.put('cuisine/jar_A_large', -4.8, -0.6, { y: 2.2 });
  B.put('cuisine/jar_C_large', -4.8, -1.4, { y: 2.2 }); B.put('donjon/bottle_A_brown', -4.8, -1.0, { y: 2.2 }); B.put('meubles/lamp_standing', 3.4, -1.4);
  B.put('donjon/trunk_small_A', 3.2, -3.2, { s: 0.9 }); B.put('meubles/chair_B', -0.2, -2.5, { yaw: 160 });
  // tubes de radium : porte-tubes + tubes de verre à cœur lumineux
  const rack = new THREE.Group(); rack.position.set(TUBES[0], TUBES[1], TUBES[2]); world.add(rack);
  add(box(0.7, 0.05, 0.2), M('#6a4a2a'), 0, 0.025, 0, rack);
  const tubeGlow = [], halo = [];
  for (let i = 0; i < 5; i++) {
    const x = -0.26 + i * 0.13;
    add(new THREE.CylinderGeometry(0.03, 0.03, 0.26, 10), new THREE.MeshBasicMaterial({ color: '#cfe8f4', transparent: true, opacity: 0.35 }), x, 0.18, 0, rack, { cast: false });
    const c = add(new THREE.CylinderGeometry(0.018, 0.018, 0.17, 8), new THREE.MeshBasicMaterial({ color: '#8fe8ff' }), x, 0.14, 0, rack, { cast: false }); tubeGlow.push(c);
    const h = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), glow('#4fb8ff', 0.22)); h.position.set(x, 0.15, 0); rack.add(h); halo.push(h); h.userData.ndSkip = true;
  }
  // coupelle de grains de radium
  const dish = new THREE.Group(); dish.position.set(DISH[0], DISH[1], DISH[2]); world.add(dish);
  add(new THREE.CylinderGeometry(0.13, 0.09, 0.035, 14), M('#f0ece4'), 0, 0.018, 0, dish); add(new THREE.CylinderGeometry(0.1, 0.1, 0.004, 14), M('#d8d2c4'), 0, 0.036, 0, dish);
  const grains = [], gh = [];
  for (let i = 0; i < 5; i++) { const a = i * 1.7, r = 0.02 + (i % 3) * 0.018;
    grains.push(add(new THREE.SphereGeometry(0.011, 6, 5), new THREE.MeshBasicMaterial({ color: '#d6f6ff' }), Math.cos(a) * r, 0.045, Math.sin(a) * r, dish, { cast: false }));
    const h = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), glow('#5fc4ff', 0.3)); h.position.set(Math.cos(a) * r, 0.05, Math.sin(a) * r); dish.add(h); gh.push(h); h.userData.ndSkip = true; }

  // ---------- rayons, poussières, disque de demi-vie (position libre, pilotés par worldAt) ----------
  const rays = new THREE.Group(); world.add(rays); rays.visible = false;
  const rayMat = glow('#9fe8ff', 0.55);
  for (let i = 0; i < 14; i++) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.012, 1, 5), rayMat); r.userData = { a: i / 14 * Math.PI * 2, e: ((i * 37) % 11) / 11 * 1.2 - 0.3 }; r.userData.ndSkip = true; rays.add(r); }
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), new THREE.MeshBasicMaterial({ color: '#e8fbff' })); rays.add(core);
  const coreH = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), glow('#5fc4ff', 0.35)); coreH.userData.ndSkip = true; rays.add(coreH);
  const specks = []; for (let i = 0; i < 28; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.008, 5, 4), new THREE.MeshBasicMaterial({ color: '#bff0ff' })); m.visible = false; world.add(m); specks.push(m); }
  const disc = new THREE.Group(); world.add(disc); disc.visible = false;
  const dFull = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.03, 40), new THREE.MeshBasicMaterial({ color: '#3fb8e8' })); dFull.rotation.x = Math.PI / 2; disc.add(dFull);
  const dHalfM = new THREE.MeshBasicMaterial({ color: '#16486a' });
  const dHalf = new THREE.Mesh(new THREE.CylinderGeometry(0.345, 0.345, 0.034, 24, 1, false, 0, Math.PI), dHalfM); dHalf.rotation.x = Math.PI / 2; disc.add(dHalf);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.345, 0.02, 6, 40), new THREE.MeshBasicMaterial({ color: '#271925' })); disc.add(rim);
  const lab = cv(512, 192, (g, w, h) => { g.clearRect(0, 0, w, h); g.font = '900 120px Montserrat, Arial Black, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.lineWidth = 22; g.strokeStyle = '#271925'; g.strokeText('1 600', w / 2, 70); g.fillStyle = '#ffd23a'; g.fillText('1 600', w / 2, 70);
    g.font = '900 70px Montserrat, Arial Black, sans-serif'; g.strokeText('ans', w / 2, 150); g.fillStyle = '#ffffff'; g.fillText('ans', w / 2, 150); });
  const labM = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.23), new THREE.MeshBasicMaterial({ map: P.tex(lab, 1, 1), transparent: true, depthWrite: false })); labM.position.set(0, -0.5, 0.05); disc.add(labM);

  const state = (S, f) => {
    A.state(S, f); B.state(S, f);
    lid.rotation.x = -(S.lid ?? 1) * 1.85;
    pageP.rotation.z = S.page == null ? 0 : -S.page * Math.PI;   // 0 : à droite, 1 : tournée à gauche
    pageP.position.y = 0.07 + 0.05 * Math.sin((S.page || 0) * Math.PI);
    haloNb.material.opacity = (S.nbGlow || 0) * 0.4;
    needle.rotation.z = 0.6 - (S.geiger || 0) * 1.2 + (S.geiger > 0.1 ? 0.07 * Math.sin(f * 2.3) : 0);
    const tg = S.tubes ?? 0.5; tubeGlow.forEach((c, i) => { c.material.color.set(tg > 0.7 ? '#b8f4ff' : '#7fd8f0'); }); halo.forEach((h, i) => { h.material.opacity = 0.1 + tg * 0.5 * (0.85 + 0.15 * Math.sin(f * 0.2 + i)); h.scale.setScalar(0.8 + tg * 0.7); });
    grains.forEach((m, i) => { m.material.color.set(S.dishGlow > 0.5 ? '#ffffff' : '#c8f0ff'); }); gh.forEach((h) => { h.material.opacity = 0.1 + (S.dishGlow || 0.4) * 0.5; });
    rays.visible = !!S.rays;
    if (S.rays) {
      const R = S.rays; rays.position.set(R[0], R[1], R[2]); const len = R[3] ?? 0.5, t = f * 0.03;
      rays.children.forEach((c) => { const u = c.userData; if (!u || u.a === undefined) return; const a = u.a + t * 0.4, e = u.e, L = len * (0.6 + 0.4 * Math.sin(f * 0.15 + u.a * 3));
        c.scale.set(1, L, 1); const dx = Math.cos(a) * Math.cos(e), dy = Math.sin(e), dz = Math.sin(a) * Math.cos(e);
        c.position.set(dx * L / 2, dy * L / 2, dz * L / 2); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx, dy, dz)); });
      core.scale.setScalar(R[4] ?? 1); coreH.scale.setScalar((R[4] ?? 1) * (0.9 + 0.15 * Math.sin(f * 0.3)));
    }
    specks.forEach((m, i) => { const p = S.specks && S.specks[i]; m.visible = !!p; if (p) { m.position.set(p[0], p[1], p[2]); m.scale.setScalar(p[3] ?? 1); } });
    disc.visible = !!S.disc;
    if (S.disc) { const D = S.disc; disc.position.set(D[0], D[1], D[2]); disc.scale.setScalar(D[3] ?? 1); dHalf.visible = (D[4] ?? 0) > 0.02; dHalf.rotation.set(Math.PI / 2, 0, 0); dHalf.position.set(0, 0, 0.004); dHalf.rotation.y = 0; dHalf.rotation.z = -Math.PI / 2 * 0 - 0; dHalfM.opacity = 1; }
  };
  return { DECK: 0, clouds: [], state, onLight: () => {} };
}
