// Monde de « Le temple qu'on détruit tous les vingt ans » (Ise, Histoire vraie) : forêt de cyprès, deux grands carrés de gravier blanc côte à côte.
// À gauche (OT) le vieux sanctuaire de bois sombre au toit de chaume ; à droite (NP) le carré de gravier vide où le neuf se construit.
// Au milieu : l'aire de travail (tréteaux, grosse poutre de cyprès, copeaux) et la pile de bois du vieux temple.
// state : S.old 0..1 (démontage : toit, murs, plancher, piliers), S.build 0..1 (construction du neuf), S.beam { p:[x,y,z], yaw } (la poutre portée),
//         S.cut 0..1 (entailles taillées dans la poutre), S.photo { p, ry, t } (photo du vieux temple), S.bub { s, pop, ph, t } (bulle de l'explication).
import { loadModels } from '../models.js';
import { propKit } from '../library/props.js';
export const OTX = -4.6, NPX = 4.6, PZ = -4.8, BX = 400;
export const WORKX = 1.0, WORKZ = -2.2;

export async function buildWorld(ctx) {
  const { THREE, P, world, add, box, toon } = ctx;
  const MK = await loadModels(ctx), NC = { cast: false };
  const K = propKit(ctx, { seed: 1213 });
  const M = (c, o = {}) => toon({ color: c, ...o }), BAS = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, fog: false, ...o });
  const grp = (x, y, z, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const r = P.rng(2013);
  const INK = '#271925';

  // ---------- sol : terre battue + gravier blanc ----------
  const dirtC = cv(512, 512, (g, w, h) => { g.fillStyle = '#b4a888'; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 700; k++) { g.fillStyle = `rgba(${130 + r() * 50 | 0},${105 + r() * 40 | 0},${70 + r() * 30 | 0},0.35)`; g.beginPath(); g.ellipse(r() * w, r() * h, 3 + r() * 10, 2 + r() * 5, r() * 3, 0, 6.3); g.fill(); }
    for (let k = 0; k < 140; k++) { g.fillStyle = k % 3 ? 'rgba(110,140,80,0.4)' : 'rgba(200,190,150,0.5)'; g.beginPath(); g.ellipse(r() * w, r() * h, 5 + r() * 16, 3 + r() * 7, r() * 3, 0, 6.3); g.fill(); } });
  const gravC = cv(512, 512, (g, w, h) => { g.fillStyle = '#ece8dc'; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 1500; k++) { const v = 205 + r() * 45 | 0; g.fillStyle = `rgba(${v},${v - 4},${v - 14},0.8)`; g.beginPath(); g.ellipse(r() * w, r() * h, 2 + r() * 5, 1.5 + r() * 3, r() * 3, 0, 6.3); g.fill(); }
    g.strokeStyle = 'rgba(170,165,150,0.45)'; g.lineWidth = 3; for (let y = 16; y < h; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + 2); g.stroke(); } });
  const gnd = add(new THREE.PlaneGeometry(160, 120), toon({ map: P.tex(dirtC, 40, 30) }), 0, 0, -30, world, NC); gnd.rotation.x = -Math.PI / 2;
  const PW = 6.6, PD = 5.2;
  for (const px of [OTX, NPX]) {
    const pl = add(new THREE.PlaneGeometry(PW, PD), toon({ map: P.tex(gravC, 3, 2.4) }), px, 0.03, PZ, world, NC); pl.rotation.x = -Math.PI / 2;
    const post = (x, z) => add(box(0.16, 0.7, 0.16), M('#c9a874'), x, 0.35, z, world);
    for (let i = 0; i <= 6; i++) { const x = px - PW / 2 - 0.2 + i * (PW + 0.4) / 6; post(x, PZ - PD / 2 - 0.2); }
    for (let i = 1; i <= 4; i++) { const z = PZ - PD / 2 - 0.2 + i * (PD + 0.4) / 5; post(px - PW / 2 - 0.2, z); post(px + PW / 2 + 0.2, z); }
    add(box(PW + 0.5, 0.07, 0.07), M('#b8935e'), px, 0.62, PZ - PD / 2 - 0.2, world); add(box(PW + 0.5, 0.07, 0.07), M('#b8935e'), px, 0.38, PZ - PD / 2 - 0.2, world);
    for (const sx of [-1, 1]) { add(box(0.07, 0.07, PD + 0.5), M('#b8935e'), px + sx * (PW / 2 + 0.2), 0.62, PZ, world); add(box(0.07, 0.07, PD + 0.5), M('#b8935e'), px + sx * (PW / 2 + 0.2), 0.38, PZ, world); }
    for (let i = 0; i < 5; i++) add(new THREE.CylinderGeometry(0.34, 0.38, 0.1, 9), M('#9d978a'), px + (i % 2 ? 0.2 : -0.2), 0.05, PZ + PD / 2 + 0.5 + i * 0.5, world, NC);   // pas japonais
    // lanternes de pierre à l'entrée
    for (const sx of [px < 0 ? -1.4 : 1.4]) { const lx = px + sx * 2.3, lz = PZ + PD / 2 + 0.9;
      add(box(0.5, 0.15, 0.5), M('#9a948a'), lx, 0.08, lz, world); add(box(0.2, 0.7, 0.2), M('#a8a298'), lx, 0.5, lz, world); add(box(0.46, 0.4, 0.46), M('#b6b0a4'), lx, 1.05, lz, world); add(box(0.34, 0.2, 0.34), BAS('#ffd88a'), lx, 1.05, lz + 0.01, world, NC); add(box(0.7, 0.14, 0.7), M('#8a847a'), lx, 1.32, lz, world); }
  }

  // ---------- cyprès : colonnes rousses, cime sombre ----------
  const cyp = (x, z, s = 1) => { const g = grp(x, 0, z); add(new THREE.CylinderGeometry(0.22 * s, 0.34 * s, 11 * s, 7), M(['#8a6a52', '#7a5e4a'][Math.floor(r() * 2)]), 0, 5.5 * s, 0, g);
    for (let i = 0; i < 4; i++) add(new THREE.ConeGeometry((2.3 - i * 0.45) * s, 3.6 * s, 8), M(i % 2 ? '#2d5a4a' : '#3a6a50'), 0, (8.4 + i * 2.4) * s, 0, g); return g; };
  for (let i = 0; i < 26; i++) cyp(-24 + i * 1.95 + r() * 1.2, -12.5 - r() * 2, 0.95 + r() * 0.4);
  for (let i = 0; i < 20; i++) cyp(-26 + i * 2.7 + r() * 1.5, -17.5 - r() * 4, 1.1 + r() * 0.4);
  for (const [x, z] of [[-9.8, -7.5], [9.9, -7.5], [-11.5, -3], [11.8, -3], [-14, -5], [14, -5]]) cyp(x, z, 0.9 + r() * 0.25);
  for (const [x, z] of [[-7.5, -8.4], [7.4, -8.6], [-2, -9.5], [2.5, -9.7], [0, -8.4]]) K.bush(x, z, { s: 1 + r() * 0.5, flowers: false });
  for (const [x, z] of [[-8.3, -1.4], [8.4, -1.2], [-2.3, -8.1], [2.2, -8.2], [10, -2.5], [-10, -2.4]]) K.rock(x, z, { s: 0.45 + r() * 0.4 });
  K.verge(-12, 12, -10, -7); K.verge(-12, -7.5, -7, 3); K.verge(7.5, 12, -7, 3);

  // ---------- un sanctuaire (style shinmei) ----------
  function temple(cx, cz, pale) {
    const WOOD = pale ? '#f0e4c4' : '#a98458', WOOD2 = pale ? '#e4d3a8' : '#8a6a42', THA = pale ? '#eadda8' : '#a38e5c', THA2 = pale ? '#dccc92' : '#8a7648';
    const root = grp(cx, 0, cz), pil = grp(0, 0, 0, root), flo = grp(0, 1.2, 0, root), wal = grp(0, 1.28, 0, root), roo = grp(0, 2.78, 0, root);
    const pm = M(WOOD2);
    for (const [x, z] of [[-2.0, -1.2], [-0.7, -1.2], [0.7, -1.2], [2.0, -1.2], [-2.0, 1.2], [-0.7, 1.2], [0.7, 1.2], [2.0, 1.2]]) add(new THREE.CylinderGeometry(0.17, 0.2, 1.2, 8), pm, x, 0.6, z, pil);
    add(box(4.9, 0.18, 3.1), M(WOOD), 0, 0.09, 0, flo); add(box(5.1, 0.12, 0.14), M(WOOD2), 0, 0.2, 1.52, flo); add(box(5.1, 0.12, 0.14), M(WOOD2), 0, 0.2, -1.52, flo);
    for (let i = 0; i < 4; i++) add(box(1.4 - i * 0.05, 0.22, 0.34), M(WOOD), 0, -0.07 - i * 0.28, 1.88 + i * 0.3, flo);        // escalier
    for (const sx of [-1, 1]) add(box(0.14, 0.7, 0.14), M(WOOD2), sx * 2.4, 0.6, 1.5, flo);
    add(box(4.8, 0.08, 0.08), M(WOOD2), 0, 0.92, 1.5, flo);
    add(box(4.1, 1.5, 2.5), M(WOOD), 0, 0.75, 0, wal);
    for (let i = -3; i <= 3; i++) add(box(0.07, 1.5, 2.55), M(WOOD2), i * 0.6, 0.75, 0, wal, NC);
    add(box(1.1, 1.15, 0.06), M('#3d2a1c'), 0, 0.6, 1.27, wal, NC); add(box(0.04, 1.15, 0.08), M(WOOD2), 0, 0.6, 1.28, wal, NC);
    for (const sz of [-1, 1]) { const pan = grp(0, 0.55, sz * 0.98, roo); pan.rotation.x = sz * 0.6; add(box(5.5, 0.3, 2.35), M(THA), 0, 0, 0, pan); add(box(5.52, 0.1, 0.12), M(THA2), 0, -0.14, sz * 1.15, pan, NC);
      for (let i = 0; i < 8; i++) add(box(0.05, 0.31, 2.36), M(THA2), -2.4 + i * 0.7, 0.01, 0, pan, NC); }
    add(box(5.6, 0.28, 0.42), M(WOOD2), 0, 1.45, 0, roo);
    for (let i = 0; i < 5; i++) { const k = add(new THREE.CylinderGeometry(0.1, 0.1, 0.95, 8), M('#fbf3dc'), -1.6 + i * 0.8, 1.72, 0, roo); k.rotation.x = Math.PI / 2; }
    for (const sx of [-1, 1]) for (const a of [-1, 1]) { const c = add(box(0.1, 1.3, 0.1), M('#fbf3dc'), sx * 2.85 + a * 0.18, 1.85, 0, roo); c.rotation.z = a * 0.38; }
    return { root, pil, flo, wal, roo };
  }
  const OLD = temple(OTX, PZ, false), NEW = temple(NPX, PZ, true);
  const bump = (t) => { const e = Math.min(1, Math.max(0, t)); return e <= 0 ? 0 : 1 + 0.12 * Math.sin(Math.PI * e) * (1 - e) * 3 - (1 - e) * (1 - e) * (1 - e); };
  const part = (g, t) => { g.visible = t > 0.002; g.scale.y = Math.max(0.001, bump(t)); };
  const seg = (v, a, b) => Math.min(1, Math.max(0, (v - a) / (b - a)));

  // ---------- pile de bois du vieux temple ----------
  const pile = grp(-1.6, 0, -2.6);
  for (let k = 0; k < 4; k++) for (let j = 0; j < 4 - k; j++) { const b = add(new THREE.CylinderGeometry(0.16, 0.16, 2.2, 8), M(k % 2 ? '#b8935e' : '#a98458'), (j - (3 - k) / 2) * 0.34, 0.17 + k * 0.3, 0, pile); b.rotation.z = Math.PI / 2; }
  add(box(0.2, 0.5, 0.2), M('#8a6a42'), 1.2, 0.25, 0, pile); add(box(0.2, 0.5, 0.2), M('#8a6a42'), -1.2, 0.25, 0, pile);

  // ---------- aire de travail : tréteaux, la grosse poutre de cyprès, copeaux ----------
  const trest = (x) => { add(box(0.12, 0.8, 0.12), M('#8a6a42'), x - 0.15, 0.4, WORKZ - 0.45, world); add(box(0.12, 0.8, 0.12), M('#8a6a42'), x + 0.15, 0.4, WORKZ - 0.45, world); add(box(0.5, 0.1, 0.3), M('#8a6a42'), x, 0.78, WORKZ - 0.45, world); };
  trest(WORKX - 0.8); trest(WORKX + 0.8);
  const chips = grp(WORKX, 0, WORKZ - 0.3);
  for (let i = 0; i < 26; i++) { const c = add(box(0.16 + r() * 0.12, 0.02, 0.07), M(i % 3 ? '#f2dca8' : '#e4c58a'), (r() - 0.5) * 2.4, 0.04, (r() - 0.5) * 0.9, chips, NC); c.rotation.y = r() * 3; }
  MK.put('campagne/crate_A_big', 3.6, 0, -3.2, { yaw: 0.3, s: 0.4 }); MK.put('campagne/sack', 3.2, 0, -2.9, { yaw: 1, s: 0.45 }); MK.put('campagne/barrel', 3.9, 0, -2.6, { s: 0.4 }); MK.put('campagne/resource_lumber', 2.6, 0, -3.3, { yaw: 0.2, s: 0.5 });
  MK.put('campagne/crate_A_small', -3.0, 0, -2.2, { yaw: -0.4, s: 0.4 }); MK.put('campagne/barrel', -3.5, 0, -2.4, { s: 0.4 }); MK.put('campagne/bucket_empty', -2.5, 0, -2.0, { s: 0.5 });
  MK.put('campagne/ladder', OTX + 2.9, 0, PZ + 1.5, { yaw: 0.2, s: 0.8 });

  // ---------- la poutre portée (cyprès, bout cerclé) + entailles ----------
  const beam = grp(0, -20, 0), BL = 2.4;
  add(box(BL, 0.44, 0.44), M('#ecd29a'), 0, 0, 0, beam); add(box(0.04, 0.46, 0.46), M('#c99c5a'), BL / 2, 0, 0, beam); add(box(0.04, 0.46, 0.46), M('#c99c5a'), -BL / 2, 0, 0, beam);
  for (let i = 0; i < 4; i++) add(box(0.5, 0.02, 0.46), M('#d4b57a'), -0.9 + i * 0.6, 0.23, 0, beam, NC);
  const cut = grp(0, 0, 0, beam);
  for (const x of [-0.8, 0.8]) { add(box(0.34, 0.2, 0.47), M('#8a6338'), x, 0.1, 0, cut); add(box(0.2, 0.22, 0.2), M('#fbeec8'), x + 0.3, 0.1, 0, cut); }

  // ---------- photo du vieux temple (dans la main du visiteur) ----------
  const phC = cv(256, 320, (g, w, h) => { g.fillStyle = '#fbf6e8'; g.fillRect(0, 0, w, h); const sk = g.createLinearGradient(0, 14, 0, 220); sk.addColorStop(0, '#9ec8e8'); sk.addColorStop(1, '#e8f0f4'); g.fillStyle = sk; g.fillRect(14, 14, w - 28, 230);
    g.fillStyle = '#4a7a50'; for (const x of [40, 90, 170, 215]) { g.fillRect(x - 8, 40, 16, 200); g.beginPath(); g.moveTo(x - 24, 70); g.lineTo(x, 14); g.lineTo(x + 24, 70); g.fill(); }
    g.fillStyle = '#a98458'; g.fillRect(58, 150, 140, 52); g.fillStyle = '#7a6238'; g.beginPath(); g.moveTo(40, 150); g.lineTo(128, 90); g.lineTo(216, 150); g.lineTo(200, 160); g.lineTo(128, 108); g.lineTo(56, 160); g.fill();
    g.fillStyle = '#8a6a42'; g.fillRect(70, 202, 116, 8); g.fillStyle = '#d8d2c0'; g.fillRect(14, 210, w - 28, 34);
    g.strokeStyle = INK; g.lineWidth = 6; g.strokeRect(14, 14, w - 28, 230); g.fillStyle = 'rgba(190,150,80,0.25)'; g.fillRect(14, 14, w - 28, 230); });
  const photo = grp(0, -20, 0), pho = add(new THREE.PlaneGeometry(0.62, 0.78), new THREE.MeshBasicMaterial({ map: P.tex(phC), side: THREE.DoubleSide, fog: false }), 0, 0, 0, photo, NC);
  add(new THREE.PlaneGeometry(0.68, 0.84), BAS(INK, { side: THREE.DoubleSide }), 0, 0, -0.01, photo, NC);

  // ---------- bulle de pensée de l'explication (x = BX) ----------
  const bub = grp(BX, 3.0, 0); bub.visible = false;
  const pc = cv(1024, 1024, () => {}), pg = pc.getContext('2d'), pt = new THREE.CanvasTexture(pc); pt.colorSpace = THREE.SRGBColorSpace;
  let bKey = '';
  const rr = (g, x, y, w, h, rad) => { g.beginPath(); g.moveTo(x + rad, y); g.arcTo(x + w, y, x + w, y + h, rad); g.arcTo(x + w, y + h, x, y + h, rad); g.arcTo(x, y + h, x, y, rad); g.arcTo(x, y, x + w, y, rad); g.closePath(); };
  const head = (g, x, y, s, skin, hat, hair) => { g.fillStyle = skin; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.ellipse(x, y, 52 * s, 60 * s, 0, 0, 7); g.fill(); g.stroke();
    if (hair) { g.fillStyle = hair; g.beginPath(); g.ellipse(x, y - 34 * s, 50 * s, 26 * s, 0, Math.PI, 0); g.fill(); g.stroke(); }
    if (hat) { g.fillStyle = hat; g.beginPath(); g.rect(x - 54 * s, y - 52 * s, 108 * s, 18 * s); g.fill(); g.stroke(); }
    g.fillStyle = INK; g.beginPath(); g.arc(x - 18 * s, y + 4 * s, 6 * s, 0, 7); g.arc(x + 18 * s, y + 4 * s, 6 * s, 0, 7); g.fill(); g.lineWidth = 5 * s; g.beginPath(); g.arc(x, y + 20 * s, 14 * s, 0.2, 2.9); g.stroke(); };
  const joint = (g, x, y, s, glow) => { g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = INK; g.lineWidth = 7; g.fillStyle = '#ecd29a';
    g.beginPath(); g.rect(-150, -34, 150, 68); g.fill(); g.stroke(); g.beginPath(); g.moveTo(0, -34); g.lineTo(0, -12); g.lineTo(40, -12); g.lineTo(40, 12); g.lineTo(0, 12); g.lineTo(0, 34); g.lineTo(0, 34); g.closePath(); g.rect(0, -34, 150, 68); g.fillStyle = glow ? '#ffe270' : '#e4c58a'; g.fill(); g.stroke();
    g.fillStyle = '#ecd29a'; g.beginPath(); g.rect(-100, -12, 140, 24); g.fill(); g.stroke(); g.restore(); };
  const drawBub = (B) => {
    const k = `${B.ph}|${Math.round(B.t * 60)}`; if (k === bKey) return; bKey = k;
    const g = pg, t = B.t; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1024, 1024); g.translate(512, 520); g.scale(1.3, 1.3); g.translate(-512, -512); g.lineCap = 'round'; g.lineJoin = 'round';
    if (B.ph === 1) {       // le bois pourrit : planche neuve -> trouée, moisie, qui s'effrite
      const m = Math.min(1, t * 1.3), col = (a, b) => Math.round(a + (b - a) * m);
      g.save(); g.translate(512, 470); g.rotate(-0.06 - 0.1 * m); g.fillStyle = `rgb(${col(236, 120)},${col(210, 96)},${col(154, 66)})`; g.strokeStyle = INK; g.lineWidth = 9; rr(g, -380, -80, 760, 160, 22); g.fill(); g.stroke();
      g.strokeStyle = `rgba(80,56,30,${0.2 + 0.4 * m})`; g.lineWidth = 5; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(-340 + i * 20, -60 + i * 22); g.bezierCurveTo(-150, -70 + i * 20, 100, -40 + i * 24, 340 - i * 15, -64 + i * 20); g.stroke(); }
      g.fillStyle = `rgba(88,130,60,${0.85 * m})`; for (const [x, y, s] of [[-200, -40, 46], [60, 30, 54], [250, -30, 38], [-60, -20, 30]]) { g.beginPath(); g.ellipse(x, y, s * m + 1, s * 0.6 * m + 1, 0.3, 0, 7); g.fill(); }
      g.fillStyle = INK; for (const [x, y, s] of [[-110, 10, 30], [150, -10, 38], [330, 20, 24]]) { g.beginPath(); g.ellipse(x, y, s * m, s * 0.8 * m, 0.4, 0, 7); g.fill(); }
      g.restore(); g.fillStyle = '#8a6a42'; for (let i = 0; i < 14; i++) { const x = 220 + ((i * 97) % 600), y = 590 + m * ((i * 53) % 160) + (t * 140 * (1 + (i % 3) * 0.4)) % 200; g.fillRect(x, y, 14, 14); }
      g.fillStyle = '#271925'; g.font = '800 120px Montserrat, Arial'; g.textAlign = 'center'; g.fillText('20', 512, 220 - 0);
      g.fillStyle = '#d8433a'; g.font = '800 70px Montserrat, Arial'; g.fillText('ans', 512, 290);
    } else if (B.ph === 2) {  // trois générations, la même entaille qui passe de main en main
      const gen = [[240, '#e8b88a', '#2a5a9a', '#e8e8e8'], [512, '#d4a070', '#2a5a9a', '#2a1a12'], [784, '#f0c8a0', '#e8832a', '#2a1a12']];
      const n = Math.min(3, Math.floor(t * 3.4) + 1);
      for (let i = 0; i < 3; i++) { if (i >= n) break; const [x, sk, hat, hair] = gen[i], sc = i === 2 ? 0.8 : 1; g.save(); g.globalAlpha = Math.min(1, (t * 3.4 - i) * 2 + 0.1);
        head(g, x, 300 + (i === 2 ? 40 : 0), sc, sk, hat, hair); g.fillStyle = hat; g.strokeStyle = INK; g.lineWidth = 7; rr(g, x - 70 * sc, 360 + (i === 2 ? 40 : 0), 140 * sc, 150 * sc, 28); g.fill(); g.stroke(); g.restore();
        joint(g, x + 20, 640, 0.52, true); }
      g.strokeStyle = '#ffd23a'; g.lineWidth = 16; g.fillStyle = '#ffd23a';
      for (let i = 0; i < Math.min(2, n - 1); i++) { const x0 = gen[i][0] + 120, x1 = gen[i + 1][0] - 90; g.beginPath(); g.moveTo(x0, 790); g.lineTo(x1 - 28, 790); g.stroke(); g.beginPath(); g.moveTo(x1, 790); g.lineTo(x1 - 40, 760); g.lineTo(x1 - 40, 820); g.fill(); }
    } else {                 // une recette qu'on cuisine : la carte passe d'une marmite à l'autre
      g.strokeStyle = INK; g.lineWidth = 9; g.fillStyle = '#6a7a9a'; g.beginPath(); g.ellipse(300, 640, 190, 70, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#d8433a'; g.beginPath(); g.ellipse(300, 600, 190, 70, 0, Math.PI, 0); g.lineTo(490, 640); g.fill(); g.stroke();
      g.fillStyle = '#e8832a'; g.beginPath(); g.ellipse(300, 590, 170, 44, 0, 0, 7); g.fill(); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 12; for (let i = 0; i < 3; i++) { const o = (t * 5 + i * 0.33) % 1; g.beginPath(); g.moveTo(220 + i * 80, 560 - o * 150); g.bezierCurveTo(200 + i * 80, 500 - o * 150, 250 + i * 80, 470 - o * 150, 230 + i * 80, 410 - o * 150); g.stroke(); }
      const px = 560 + 120 * Math.sin(Math.min(1, t * 1.4) * 1.57), py = 330 + 30 * Math.sin(t * 8);
      g.save(); g.translate(px, py); g.rotate(0.12); g.fillStyle = '#fbf6e8'; g.strokeStyle = INK; g.lineWidth = 8; rr(g, -150, -190, 300, 380, 18); g.fill(); g.stroke(); g.restore();
      joint(g, px + 8, py - 90, 0.62, true); g.strokeStyle = '#8a6a42'; g.lineWidth = 9; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(px - 110, py + 20 + i * 44); g.lineTo(px + 110 - i * 30, py + 20 + i * 44); g.stroke(); }
      head(g, 820, 760, 0.9, '#f0c8a0', '#2a5a9a', '#2a1a12'); g.fillStyle = '#e8832a'; g.strokeStyle = INK; g.lineWidth = 7; rr(g, 760, 830, 120, 120, 26); g.fill(); g.stroke();
    }
    pt.needsUpdate = true;
  };
  add(new THREE.CircleGeometry(1.8, 48), new THREE.MeshBasicMaterial({ color: '#fff0c4', transparent: true, opacity: 0.98, depthWrite: false }), 0, 0, -0.02, bub, NC);
  add(new THREE.RingGeometry(1.74, 1.9, 56), BAS(INK), 0, 0, -0.01, bub, NC);
  add(new THREE.PlaneGeometry(2.9, 2.9), new THREE.MeshBasicMaterial({ map: pt, transparent: true, depthWrite: false, fog: false }), 0, 0, 0.0, bub, NC);
  for (const [x, y, s] of [[-1.45, -1.95, 0.26], [-1.1, -2.4, 0.14]]) { add(new THREE.CircleGeometry(s, 16), BAS('#fff8ec'), x, y, 0, bub, NC); add(new THREE.RingGeometry(s * 0.9, s * 1.12, 16), BAS(INK), x, y, 0.001, bub, NC); }
  add(box(18, 18, 0.1), BAS('#d6e6f2'), BX, 3, -0.45, world, NC);

  return {
    DECK: 0, clouds: [], lights: [],
    state(S, f) {
      const o = S.old ?? 0, b = S.build ?? 0;
      part(OLD.roo, 1 - seg(o, 0.0, 0.4)); part(OLD.wal, 1 - seg(o, 0.4, 0.7)); part(OLD.flo, 1 - seg(o, 0.65, 0.9)); part(OLD.pil, 1 - seg(o, 0.85, 1));
      part(NEW.pil, seg(b, 0.0, 0.25)); part(NEW.flo, seg(b, 0.2, 0.4)); part(NEW.wal, seg(b, 0.38, 0.68)); part(NEW.roo, seg(b, 0.62, 1));
      pile.visible = o > 0.3; pile.scale.setScalar(Math.min(1, seg(o, 0.3, 0.45)) + 0.001);
      const B = S.beam; beam.visible = !!B; if (B) { beam.position.set(...B.p); beam.rotation.y = B.yaw ?? 0; }
      cut.visible = (S.cut ?? 0) > 0.01; cut.scale.setScalar(Math.min(1, (S.cut ?? 0) * 1.5) + 0.001);
      chips.visible = (S.cut ?? 0) > 0.01 || !!S.chips;
      const Ph = S.photo; photo.visible = !!Ph; if (Ph) { photo.position.set(...Ph.p); photo.rotation.set(0, Ph.ry ?? 0, Ph.rz ?? 0); photo.scale.setScalar(Ph.s ?? 1); }
      const Bu = S.bub; bub.visible = !!Bu; if (Bu) { drawBub(Bu); bub.scale.setScalar(Bu.s * (Bu.pop ?? 1)); }
    },
    onLight() {},
  };
}
