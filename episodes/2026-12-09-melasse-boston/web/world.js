// Monde de « La vague de mélasse » (Histoire vraie, Boston, North End, hiver 1919).
// Rue qui descend vers la caméra (z croissant). Réservoir géant au fond : centre (0,0,-15), rayon 7, hauteur 15 ; sa paroi avant est en z ≈ -8.
// Train aérien le long de x = -10 (z -45..45, tablier en y = 7). Maisons à droite (x = 14.5) : deux sont écrasées par la vague. Tribunal : intérieur en x = 200.
// Animé par S : seep (suintement 0..1), paint (peinture fraîche 0..1), crack (fissure 0..1), pop (rivet qui saute 0..1), rivets (0..1 salve), burst (déchirure 0..1),
//   swell (gonflement), wave (avance de la vague : z du front, ou null), flow (nappe), dry (séchée 0..1), el (arrachement du train aérien 0..1), train (z), crush (0..1 maisons),
//   snow (0..1 neige au sol), bucketTip (0..1), stream (bool : filet du hook), water (seau d'eau), plates (bool), tram (bool), candles (0..1), stick (objets collés), groan (0..1).
import { loadModels } from '../models.js';
import { buildExterieur } from '../library/exterieur.js';
import { buildInterieur } from '../library/interieur.js';
export const DECK = 0;
export const TANK = [0, 0, -15], TR = 7, TH = 15;
export const wallAt = (th, y) => [TANK[0] + TR * Math.sin(th), y, TANK[2] + TR * Math.cos(th)];   // point sur la paroi (th = 0 : face à la caméra)
export const JOINT_TH = -0.3, JOINT_Y = 2.5;        // le joint repeint (plant)
export const LEAK_TH = 0.2;                         // le filet du hook
export const EL_X = -10, EL_Y = 7;
export const COURT = [200, 0, 0];
export async function buildWorld(ctx) {
  const { THREE, P, world, add, box, toon } = ctx;
  const NC = { cast: false };
  const MK = await loadModels(ctx);
  const M = (c, o = {}) => toon({ color: c, ...o });
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const grp = (x, y, z, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const cyl = (rt, rb, h, mat, x, y, z, parent, seg = 12, o = {}) => add(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z, parent, o);
  const V = buildExterieur(ctx, MK, { style: 'quartier', seed: 1919, enseignes: ['ÉPICERIE', 'BARBIER', 'LAITERIE', 'TAVERNE'] });
  const r = P.rng(1919);

  // ===== sol : pavés enneigés / mélasse =====
  const snow = add(new THREE.PlaneGeometry(120, 120), toon({ color: '#f4f8ff', transparent: true, opacity: 0.0, depthWrite: false }), 0, 0.06, 0, world, NC); snow.rotation.x = -Math.PI / 2; snow.userData.ndSkip = true;

  // ===== le réservoir =====
  const TK = grp(TANK[0], 0, TANK[2]);
  const BR = '#9a7552', BRD = '#5e4430';
  const wallTex = cv(1024, 512, (g, w, h) => { g.fillStyle = BR; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(${80 + r() * 50 | 0},${60 + r() * 30 | 0},${40 + r() * 20 | 0},${0.06 + r() * 0.12})`; g.fillRect(r() * w, r() * h, 6 + r() * 30, 2 + r() * 8); }
    for (let i = 0; i < 6; i++) { g.fillStyle = BRD; g.fillRect(0, i * (h / 6), w, 4); for (let x = 8; x < w; x += 22) { g.fillStyle = '#4a2a14'; g.beginPath(); g.arc(x, i * (h / 6) + 12, 3.2, 0, 7); g.fill(); } }
    for (let x = 0; x < w; x += w / 8) { g.fillStyle = BRD; g.fillRect(x, 0, 3, h); } });
  const body = cyl(TR, TR, TH, toon({ map: P.tex(wallTex, 1, 1), color: '#ffffff' }), 0, TH / 2, 0, TK, 56);
  // bandeaux (joints) en relief : y = 2.5, 5, 7.5, 10, 12.5
  for (let k = 1; k <= 5; k++) cyl(TR + 0.1, TR + 0.1, 0.22, M('#6a4a36'), 0, k * 2.5, 0, TK, 56, NC);
  cyl(TR + 0.25, TR + 0.25, 0.3, M('#4a2a1a'), 0, TH, 0, TK, 56, NC);
  add(new THREE.ConeGeometry(TR + 0.5, 2.2, 56), M('#5a3a2a'), 0, TH + 1.1, 0, TK, NC);
  add(new THREE.CylinderGeometry(0.6, 0.8, 1.2, 10), M('#3a2a22'), 0, TH + 2.7, 0, TK, NC);
  // enseigne peinte sur la paroi
  const signT = cv(1024, 360, (g, w, h) => { g.fillStyle = '#e8d4a8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#4a2a14'; g.lineWidth = 14; g.strokeRect(14, 14, w - 28, h - 28);
    g.fillStyle = '#4a2a14'; g.font = '900 190px Montserrat, "DejaVu Sans", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('MÉLASSE', w / 2, 140);
    g.font = '800 82px Montserrat, "DejaVu Sans", sans-serif'; g.fillText('8 000 000 LITRES', w / 2, 285); });
  const sign = add(new THREE.CylinderGeometry(TR + 0.3, TR + 0.3, 3.6, 32, 1, true, -0.62, 1.24), new THREE.MeshBasicMaterial({ map: P.tex(signT), side: THREE.DoubleSide }), 0, 11.6, 0, TK, NC);
  // échelle + tuyau de remplissage
  const lad = grp(0, 0, 0, TK);
  for (const sx of [-0.35, 0.35]) add(box(0.08, 15, 0.1), M('#2a2630'), Math.sin(0.78) * (TR + 0.25) + sx * 0.7, 7.5, Math.cos(0.78) * (TR + 0.25) - sx * 0.7, lad, NC);
  const pipe = cyl(0.3, 0.3, 6, M('#3a3a46'), 0, 1.2, 0, TK, 10, NC); pipe.position.set(Math.sin(-0.9) * (TR + 1.2), 1.2, Math.cos(-0.9) * (TR + 1.2)); pipe.rotation.set(0, 0, 0);
  cyl(0.5, 0.5, 0.5, M('#c23a2a'), Math.sin(-0.9) * (TR + 1.2), 2.9, Math.cos(-0.9) * (TR + 1.2), TK, 10, NC);   // le volant de la vanne (rouge)
  // suintements : bandes sombres le long de la paroi, qui s'allongent depuis un joint
  const SEEPS = [[-0.62, 5, 5], [-0.3, 2.5, 2.4], [0.2, 2.5, 2.4], [0.55, 5, 4.2], [0.9, 7.5, 6.5], [-0.95, 7.5, 4.6], [0.35, 10, 7.2], [-0.45, 7.5, 5.2]];
  const seepM = M('#2a1208'), seepH = M('#6a3a1a');
  const seeps = SEEPS.map(([th, y0, len], i) => { const gg = grp(0, y0, 0, TK); const w = 0.3 / TR;
    const a = add(new THREE.CylinderGeometry(TR + 0.15, TR + 0.15, 1, 8, 1, true, th - w / 2 - Math.PI * 0 + 0, w), new THREE.MeshToonMaterial({ color: '#3a1c0c', side: THREE.DoubleSide }), 0, -0.5, 0, gg, NC);
    gg.userData = { len, th }; return { gg, len, th, a }; });
  // la nappe épaisse qui coule en continu au pied du filet du hook
  const leakW = wallAt(LEAK_TH, JOINT_Y), leakG = grp(leakW[0] , 0, leakW[2] + 0.16);
  const leakDrops = []; for (let i = 0; i < 8; i++) leakDrops.push(add(new THREE.SphereGeometry(0.26, 8, 6), M('#8a4a1a'), 0, 1, 0, leakG, NC));
  const leakCore = cyl(0.18, 0.18, 1, M('#5a2e12'), 0, 0.5, 0, leakG, 8, NC);
  // peinture fraîche sur le joint + fissure + rivet
  const jw = wallAt(JOINT_TH, JOINT_Y);
  const patchW = 3.2 / TR;
  const patchG = grp(0, JOINT_Y, 0, TK);
  const patch = add(new THREE.CylinderGeometry(TR + 0.19, TR + 0.19, 1.5, 12, 1, true, JOINT_TH - patchW / 2, patchW), new THREE.MeshToonMaterial({ color: '#b88a5c', side: THREE.DoubleSide }), 0, 0, 0, patchG, NC);
  const crackG = grp(0, JOINT_Y, 0, TK); crackG.visible = false;
  for (let i = 0; i < 5; i++) { const th = JOINT_TH + (i - 2) * 0.1; const cr = add(box(0.12, 1.3 - Math.abs(i - 2) * 0.2, 0.05), M('#1c0c05'), Math.sin(th) * (TR + 0.23), (i % 2 ? 0.1 : -0.1), Math.cos(th) * (TR + 0.23), crackG, NC); cr.rotation.y = th; cr.rotation.z = (i - 2) * 0.12; }
  const popRivet = add(new THREE.SphereGeometry(0.17, 8, 6), M('#2a2630'), jw[0] - TANK[0], JOINT_Y, 0, TK, NC); popRivet.visible = false;
  // salve de rivets
  const rivets = []; for (let i = 0; i < 14; i++) { const th = -0.9 + i * 0.14, y = 2.5 + (i * 7 % 5) * 2.4; rivets.push({ m: add(new THREE.SphereGeometry(0.2, 8, 6), M('#2a2630'), 0, y, 0, TK, NC), th, y }); }
  // déchirure de la paroi (après l'éclatement) : une fente noire + mélasse qui sort
  const rup = grp(0, 0, 0, TK); rup.visible = false;
  { const th = 0.1; const rw = 1.6 / TR; const rm = add(new THREE.CylinderGeometry(TR + 0.3, TR + 0.3, 5, 12, 1, true, th - rw / 2, rw), new THREE.MeshToonMaterial({ color: '#3a1a0c', side: THREE.DoubleSide }), 0, 3.0, 0, rup, NC); }

  // ===== train aérien =====
  const EL = grp(EL_X, 0, 0);
  const steel = M('#3c4048'), steelL = M('#5a606c');
  for (let z = -45; z <= 45; z += 9) { if (z > 4 && z < 18) continue;
    for (const sx of [-1.7, 1.7]) add(box(0.45, EL_Y, 0.45), steel, sx, EL_Y / 2, z, EL); add(box(4.2, 0.5, 0.6), steel, 0, EL_Y - 0.25, z, EL); add(box(3.2, 0.4, 0.4), steelL, 0, EL_Y - 3, z, EL, NC); }
  const mkDeck = (z0, z1, parent) => { const L = z1 - z0; add(box(4.2, 0.3, L), M('#2a2a32'), 0, EL_Y + 0.1, (z0 + z1) / 2, parent); for (const sx of [-1.1, 1.1]) add(box(0.14, 0.12, L), M('#9aa0aa'), sx, EL_Y + 0.32, (z0 + z1) / 2, parent, NC);
    for (let z = z0 + 0.5; z < z1; z += 1.1) add(box(3.0, 0.1, 0.25), M('#5a3a22'), 0, EL_Y + 0.28, z, parent, NC); add(box(0.12, 0.7, L), steelL, 2.0, EL_Y + 0.6, (z0 + z1) / 2, parent, NC); add(box(0.12, 0.7, L), steelL, -2.0, EL_Y + 0.6, (z0 + z1) / 2, parent, NC); };
  mkDeck(-45, 6, EL); mkDeck(16, 45, EL);
  const elBreak = grp(0, EL_Y, 6, EL);           // tronçon arraché (z 6..16) : charnière côté z = 6
  { const g2 = grp(0, -EL_Y, -6, elBreak); mkDeck(6, 16, g2); g2.position.set(0, -EL_Y, -6); }
  const elCols = [6.5, 15.5].map((z) => { const g3 = grp(0, 0, z, EL); for (const sx of [-1.7, 1.7]) add(box(0.45, EL_Y, 0.45), steel, sx, EL_Y / 2, 0, g3); add(box(4.2, 0.5, 0.6), steel, 0, EL_Y - 0.25, 0, g3); return g3; });
  // la rame
  const trainG = grp(EL_X, EL_Y + 0.3, -40);
  { const cb = M('#d8402a'), cc = M('#f2e8cc'), cg = M('#2f4a6a');
    for (const dz of [0, -6.2]) { add(box(2.8, 2.0, 5.8), cb, 0, 1.3, dz, trainG); add(box(2.9, 0.5, 5.9), cc, 0, 2.5, dz, trainG); add(box(2.6, 0.25, 5.6), M('#3a3a44'), 0, 2.85, dz, trainG, NC);
      for (const sx of [-1.41, 1.41]) for (let i = -2; i <= 2; i++) add(box(0.06, 0.7, 0.7), cg, sx, 1.7, dz + i * 1.05, trainG, NC);
      for (const sz of [-1.9, 1.9]) for (const sx of [-0.9, 0.9]) cyl(0.3, 0.3, 0.2, M('#2a2630'), sx, 0.3, dz + sz, trainG, 10, NC).rotation.z = Math.PI / 2; }
    add(box(2.4, 1.0, 0.1), M('#ffe9a0'), 0, 1.6, 3.0, trainG, NC); }

  // ===== maisons écrasées (côté droit) =====
  const crushers = [[14.5, 5], [14.5, 11]].map(([x, z], i) => { const G = V.facade(x, z, -90, { w: 5.0, etages: 3 - i, enseigne: i ? 'LAITERIE' : 'BARBIER' });
    const pv = grp(x, 0, z); const g = V.group; g.remove(G); pv.add(G); G.position.set(0, 0, 0); return pv; });
  // ===== la vague, la nappe =====
  const MOL = '#84522a', MOLH = '#b87a3a';
  const waveG = grp(0, 0, -8); waveG.visible = false;
  const crest = add(new THREE.CylinderGeometry(1, 1, 18, 20, 1, false, 0, Math.PI), new THREE.MeshToonMaterial({ color: MOL }), 0, 0, 0, waveG); crest.rotation.z = Math.PI / 2; crest.rotation.y = 0;   // demi-cylindre couché (bombé vers le haut et l'avant)
  crest.rotation.set(0, 0, Math.PI / 2); crest.rotation.order = 'ZYX';
  const crestTop = add(new THREE.SphereGeometry(1, 14, 8), new THREE.MeshToonMaterial({ color: MOLH }), 0, 0.9, 0.5, waveG, NC);
  const poolM = new THREE.MeshToonMaterial({ color: MOL });
  const pool = add(new THREE.BoxGeometry(1, 1, 1), poolM, 0, 0, 0, world); pool.visible = false;
  const poolSheen = add(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: '#7a3a18', transparent: true, opacity: 0.35 }), 0, 0, 0, world, NC); poolSheen.visible = false;
  // objets du hook : seau, seau d'eau, caisse collée, tramway
  const bucket = grp(1.55, 0, -7.15); bucket.scale.setScalar(0.62); { const bm = M('#8a8f98'); add(new THREE.CylinderGeometry(0.42, 0.34, 0.8, 14), bm, 0, 0.4, 0, bucket); add(new THREE.CylinderGeometry(0.4, 0.4, 0.05, 14), M('#3a1a0a'), 0, 0.72, 0, bucket, NC);
    const h = add(new THREE.TorusGeometry(0.4, 0.03, 6, 14, Math.PI), M('#5a5f68'), 0, 0.8, 0, bucket, NC); }
  const bucketFill = bucket.children[1];
  const waterB = MK.put('campagne/bucket_water', 3.4, 0, -2.2, { s: 1.8 });
  const tram = grp(5.0, 0, 8); { const tb = M('#2f7a5a'), tc = M('#f2e8cc'); add(box(2.8, 2.4, 9), tb, 0, 1.9, 0, tram); add(box(2.9, 0.4, 9.1), tc, 0, 3.3, 0, tram); add(box(2.6, 0.2, 8.6), M('#3a3a44'), 0, 3.6, 0, tram, NC);
    for (const sx of [-1.41, 1.41]) for (let i = -3; i <= 3; i++) add(box(0.06, 0.9, 0.8), M('#8ac0e0'), sx, 2.3, i * 1.2, tram, NC); add(box(0.15, 0.9, 0.15), M('#2a2630'), 0, 4.1, 0, tram, NC);
    for (const sz of [-3, 3]) for (const sx of [-1, 1]) cyl(0.5, 0.5, 0.2, M('#2a2630'), sx, 0.5, sz, tram, 12, NC).rotation.z = Math.PI / 2; }
  for (const sx of [3.9, 6.1]) add(box(0.12, 0.05, 60), M('#6a6a72'), sx, 0.02, 0, world, NC);
  const stuck = grp(0, 0, 0); stuck.visible = false;
  for (const [x, z, n, s] of [[-2.5, 7.2, 'donjon/barrel_large', 0.9], [3.2, 8.6, 'donjon/crates_stacked', 0.9], [-4.8, 11.5, 'donjon/box_large', 1.0], [1.0, 13.5, 'donjon/barrel_small', 1.2]]) MK.put(n, x, 0.15, z, { parent: stuck, s, yaw: x * 40 });
  // les 21 bougies
  const candles = grp(0, 0, 0); candles.visible = false;
  for (let i = 0; i < 21; i++) { const x = -6 + (i % 11) * 1.2, z = 10.6 + Math.floor(i / 11) * 1.1; cyl(0.07, 0.07, 0.22, M('#f6f0dc'), x, 0.11, z, candles, 6, NC); add(new THREE.SphereGeometry(0.08, 6, 5), new THREE.MeshBasicMaterial({ color: '#ffd060' }), x, 0.3, z, candles, NC); }
  // les plaques d'acier : la norme (épaisse) et la réalité (mince)
  const plates = grp(0, 0, 0); plates.visible = false;
  { add(box(2.6, 0.9, 1.0), M('#8a6a4a'), 0.55, 0.45, 5.6, plates); add(box(0.9, 1.7, 0.8), M('#7a8498'), 0, 1.75, 5.6, plates); add(box(0.9, 1.7, 0.4), M('#d8dce6'), 1.1, 1.75, 5.6, plates);
    add(box(0.18, 0.18, 0.18), M('#e8c05a'), 0, 2.7, 5.6, plates, NC); add(box(0.18, 0.18, 0.18), M('#e8c05a'), 0.25, 2.7, 5.6, plates, NC); }
  // le tribunal
  const COURTR = buildInterieur(ctx, MK, { style: 'bureau', at: COURT, seed: 1919, murs: { haut: '#d8c8a0', bas: '#6a3a22', liseré: '#f2e6c8' }, sol: 'parquet', dehors: 'jour' });
  const bomb = grp(COURT[0] + 1.0, 0.82, COURT[2] - 2.0);
  add(new THREE.SphereGeometry(0.3, 12, 10), M('#1c1a22'), 0, 0.3, 0, bomb); add(box(0.08, 0.2, 0.08), M('#8a6a3a'), 0, 0.68, 0, bomb, NC); add(new THREE.SphereGeometry(0.07, 6, 5), new THREE.MeshBasicMaterial({ color: '#ffb030' }), 0, 0.84, 0, bomb, NC);

  const state = (S = {}, f = 0) => {
    V.state(S, f); COURTR.state?.({ lampes: 1 }, f);
    // neige au sol
    snow.material.opacity = (S.snow ?? 0) * 0.85;
    // réservoir : gonflement + tremblement de grincement
    const sw = 1 + (S.swell ?? 0) * 0.025; TK.scale.set(sw, 1, sw);
    const gr = S.groan ?? 0; TK.position.x = TANK[0] + gr * 0.05 * Math.sin(f * 1.9); TK.rotation.z = gr * 0.004 * Math.sin(f * 1.3);
    // suintements
    const sp = S.seep ?? 0.5;
    seeps.forEach((s, i) => { const k = Math.max(0, Math.min(1, sp * 1.4 - i * 0.05)); s.gg.scale.y = Math.max(0.001, s.len * k); s.gg.visible = k > 0.01; });
    // nappe du hook (filet épais)
    const on = !!S.stream; leakG.visible = on; if (on) { const y0 = JOINT_Y - 0.1, y1 = 0.8; leakCore.scale.y = y0 - y1; leakCore.position.y = (y0 + y1) / 2;
      leakDrops.forEach((d, i) => { const u = ((f * 0.045 + i / leakDrops.length) % 1); d.position.set(0, y0 - u * (y0 - y1), 0); d.scale.setScalar(0.8 + 0.4 * Math.sin(i * 2.1)); }); }
    // seau : niveau + renversé
    const tip = S.bucketTip ?? 0; bucket.rotation.z = tip * 1.55; bucket.position.set(1.55 + tip * 0.45, tip * 0.38, -7.15 + tip * 0.2); bucketFill.visible = tip < 0.2; bucketFill.position.y = 0.55 + 0.18 * Math.min(1, S.fill ?? 1);
    waterB.visible = !!S.water;
    // peinture, fissure, rivet qui saute
    const pa = S.paint ?? 0; patchG.visible = pa > 0.01; patchG.scale.set(1, Math.max(0.01, pa), 1);
    const cr = S.crack ?? 0; crackG.visible = cr > 0.01; crackG.scale.set(1, 0.3 + cr * 0.7, 1);
    const pp = S.pop ?? 0; popRivet.visible = pp > 0.01 && pp < 1; popRivet.position.z = (TR + 0.2) * Math.cos(JOINT_TH) + 3.2 * pp; popRivet.position.x = (TR + 0.2) * Math.sin(JOINT_TH) + 0.2 * pp; popRivet.position.y = JOINT_Y + 2.2 * pp - 3 * pp * pp;
    // salve de rivets
    const rv = S.rivets ?? 0; rivets.forEach((o, i) => { o.m.visible = rv > 0.01 && rv < 1; const t = rv; o.m.position.set(Math.sin(o.th) * (TR + 0.3) + (i % 3 - 1) * 2 * t, o.y + 3 * t - 5 * t * t, Math.cos(o.th) * (TR + 0.3) + 9 * t * (1 + 0.15 * i)); });
    // déchirure
    rup.visible = (S.burst ?? 0) > 0.01 && !S.noRup; TK.children.includes(rup);
    // train aérien
    const eb = S.el ?? 0; elBreak.rotation.x = eb * 0.85; elBreak.position.y = EL_Y - eb * 1.4; elCols.forEach((c) => { c.visible = eb < 0.02; }); elBreak.visible = true;
    trainG.position.z = S.train ?? -40; trainG.visible = (S.train ?? -40) > -44;
    if (eb > 0.3) { trainG.position.z = S.train ?? 15; trainG.position.y = EL_Y + 0.3 - eb * 3.6; trainG.rotation.x = eb * 0.9; } else { trainG.position.y = EL_Y + 0.3; trainG.rotation.x = 0; }
    // maisons écrasées
    const cs = S.crush ?? 0; crushers.forEach((pv, i) => { const k = Math.max(0, Math.min(1, cs * 1.3 - i * 0.2)); pv.rotation.z = k * 0.55; pv.position.y = -k * 2.4; pv.position.x = 14.5 + k * 1.2; });
    // vague et nappe
    const wz = S.wave; waveG.visible = wz != null && !S.waveStop;
    if (wz != null) { const h = S.waveH ?? 5.4; waveG.position.set(0, 0, wz); crest.scale.set(h, (S.waveW ?? 18) / 18, 3.4 + h * 0.25); crest.position.set(0, 0, 0); crestTop.position.set(0, h * 0.95, 0.4); crestTop.scale.set(((S.waveW ?? 18) / 2) * 0.8, 0.9, 1.6);
      const L = Math.max(0.5, wz - (-8)); }
    const pz = S.flow ?? 0;   // front de la nappe (z), 0 = rien
    const dry = S.dry ?? 0; pool.visible = pz > -7.5 && S.flow != null; poolSheen.visible = pool.visible && dry < 0.8;
    if (pool.visible) { const z0 = -8, L = Math.max(0.1, pz - z0), wd = 22 + Math.min(L, 22) * 0.2, hh = 0.55 * (1 - dry) + 0.03; pool.scale.set(wd, hh, L); pool.position.set(0, hh / 2, z0 + L / 2); poolM.color.set(dry > 0.5 ? '#8a6a4a' : MOL);
      poolSheen.scale.set(wd * 0.96, 0.03, L * 0.96); poolSheen.position.set(0, hh + 0.02, z0 + L / 2); }
    stuck.visible = !!S.stick; candles.visible = (S.candles ?? 0) > 0.01; tram.visible = true; plates.visible = !!S.plates; bomb.visible = true;
    // le tramway : poussé par la vague
    const tt = S.tramPush ?? 0; tram.position.set(5.0 + tt * 3.2, 0.2 * tt, 8 + tt * 5); tram.rotation.set(0, tt * 0.5, tt * 0.25); tram.visible = !S.noTram;
  };
  return { DECK: 0, clouds: V.clouds, state, onLight: () => {} };
}
