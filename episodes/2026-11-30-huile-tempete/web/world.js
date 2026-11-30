// Monde de « Une cuillère d'huile sur l'étang » : l'étang d'automne (x = 0, accroche + tout le récit + boucle), le voilier du souvenir (x = 500, mer ouverte),
// la table à la nappe froissée (x = 200, salon), le canot de sauvetage (x = 700, mer ouverte). L'eau est celle de fx3d (envAt().sea, avec zones calmes).
// Objets animés par worldAt : cuillère + filet d'huile, chapeau, lignes de vent, nappe qui se plisse + doigt, voilier, canot + sac d'huile.
import { loadModels } from '../models.js';
import { buildInterieur } from '../library/interieur.js';
import { buildEtang, POND } from '../library/etang.js';
import { propKit } from '../library/props.js';
import { waveHeight } from '../fx3d.js';
export { POND };
export const TABLE = [200, 0, -2.3];
export async function buildWorld(ctx) {
  const { THREE, world, add, box, toon, P } = ctx;
  const MK = await loadModels(ctx);
  const E = buildEtang(ctx, MK, { at: [0, 0, 0], seed: 5 });
  // rive d'en face (est) : un petit coin de promenade habillé, pour que le plan du résultat ne tombe pas sur du sable vide
  const K = propKit(ctx, { seed: 17 });
  K.bench(13.5, -6.5, -1.9); K.bench(14.2, -11.5, -1.3); K.lamp(13.2, -8.8); K.lamp(15.0, -14.2);
  K.stall(16.5, -9.5, -1.57, { awning: ['#d23a32', '#f4f1ea'] });
  for (const [x, z] of [[12.8, -4.2], [13.4, -13.6], [15.8, -5.2]]) K.barrel(x, z, {});
  for (const [x, z] of [[14.6, -4.0], [16.8, -12.6], [12.9, -15.2]]) K.crate(x, z, {});
  K.sack(15.4, -7.6, {}); K.sack(17.6, -6.8, {});
  MK.put('donjon/barrel_large', 17.2, 0, -11.2, { yaw: 20 }); MK.put('crate_potatoes', 18.0, 0, -8.0, { yaw: -30 }); MK.put('crate_onions', 17.4, 0, -14.0, { yaw: 15 });
  const R = buildInterieur(ctx, MK, { style: 'salon', at: [200, 0, 0], seed: 31, w: 10, d: 8 });
  MK.put('meubles/table_medium', TABLE[0], 0, TABLE[2], { s: 1.0, paint: '#7a4a2a' });
  const M = (c) => toon({ color: c }), BM = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
  const NC = { cast: false };

  // ---------- huile : cuillère + filet d'or ----------
  const spoon = new THREE.Group(); world.add(spoon);
  add(new THREE.SphereGeometry(0.06, 12, 8), M('#d8dce4'), 0, 0, 0, spoon).scale.set(1, 0.4, 1.3);
  add(new THREE.CylinderGeometry(0.014, 0.02, 0.34, 6), M('#c8ccd4'), 0, 0.02, -0.24, spoon).rotation.x = Math.PI / 2 - 0.35;
  spoon.visible = false;
  const oil = add(new THREE.CylinderGeometry(0.009, 0.012, 1, 7), BM('#f4b82a'), 0, 0, 0, world, NC); oil.visible = false; oil.userData.ndSkip = true;
  const oilDisc = add(new THREE.CylinderGeometry(0.1, 0.1, 0.01, 14), BM('#ffd24a', { transparent: true, opacity: 0.8 }), 0, 0, 0, world, NC); oilDisc.visible = false; oilDisc.userData.ndSkip = true;

  // ---------- chapeau (bicorne noir, galon doré) ----------
  const hat = new THREE.Group(); world.add(hat);
  add(new THREE.SphereGeometry(0.2, 14, 8), M('#241c22'), 0, 0, 0, hat).scale.set(1.25, 0.4, 0.85);
  add(new THREE.CylinderGeometry(0.1, 0.12, 0.1, 10), M('#241c22'), 0, 0.07, 0, hat);
  add(new THREE.BoxGeometry(0.5, 0.025, 0.04), M('#d8aa38'), 0, 0.06, 0.16, hat);
  hat.visible = false;

  // ---------- lignes de vent ----------
  const WL = [], WN = 9, WS = 7;
  for (let i = 0; i < WN; i++) { const row = []; for (let j = 0; j < WS; j++) { const m = add(new THREE.BoxGeometry(0.2, 0.014, 0.05), BM('#ffffff'), 0, 0, 0, world, NC); m.visible = false; m.userData.ndSkip = true; row.push(m); } WL.push(row); }
  const calmMul = (zones, x, z) => { let m = 1; for (const c of zones || []) { const d = Math.hypot(x - c.at[0], z - c.at[1]), so = c.soft ?? 0.8, k = Math.min(1, Math.max(0, (d - (c.r - so)) / so)), kk = k * k * (3 - 2 * k); m = Math.min(m, (c.left ?? 0.04) + (1 - (c.left ?? 0.04)) * kk); } return m; };

  // ---------- nappe froissée + doigt ----------
  const NSEG = 44, cg = new THREE.PlaneGeometry(1.5, 1.5, NSEG, NSEG); cg.rotateX(-Math.PI / 2);
  const ct = document.createElement('canvas'); ct.width = ct.height = 256; { const g = ct.getContext('2d'); g.fillStyle = '#fbf4e4'; g.fillRect(0, 0, 256, 256); g.fillStyle = 'rgba(212,70,60,0.55)'; for (let i = 0; i < 4; i++) { g.fillRect(i * 64 + 20, 0, 24, 256); g.fillRect(0, i * 64 + 20, 256, 24); } }
  const cloth = add(cg, toon({ map: P.tex(ct, 1, 1), side: THREE.DoubleSide }), TABLE[0], 0.87, TABLE[2], world, NC); cloth.visible = false;
  const hand = new THREE.Group(); world.add(hand);
  add(new THREE.SphereGeometry(0.075, 12, 8), M('#f0c8a0'), 0, 0.09, 0.11, hand).scale.set(1.1, 0.7, 1.4);
  const fin = add(new THREE.CapsuleGeometry(0.019, 0.1, 4, 8), M('#f0c8a0'), 0, 0.03, 0.0, hand); fin.rotation.x = Math.PI / 2 - 0.5;
  for (const k of [-1, 1]) add(new THREE.CapsuleGeometry(0.017, 0.07, 4, 8), M('#e8b890'), k * 0.04, 0.09, 0.2, hand).rotation.x = Math.PI / 2 - 0.2;
  hand.visible = false;

  // ---------- voilier du souvenir ----------
  const ship = new THREE.Group(); world.add(ship); ship.visible = false;
  { const sh = new THREE.Shape(); [[-7, 1.1], [-7.2, 0.2], [-6.5, -0.45], [-4, -0.7], [4, -0.7], [7.2, -0.1], [8.3, 1.9], [7.4, 1.6], [-7, 1.1]].forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y)));
    const hg = new THREE.ExtrudeGeometry(sh, { depth: 3.6, bevelEnabled: false }); hg.translate(0, 0, -1.8); add(hg, M('#8a4a2a'), 0, 0, 0, ship); }
  add(box(15, 0.14, 3.7), M('#f2e6c8'), 0.4, 0.55, 0, ship); add(box(15, 0.14, 3.7), M('#f2e6c8'), 0.4, 0.15, 0, ship);
  add(box(14, 0.12, 3.5), M('#b8864a'), 0.2, 1.12, 0, ship);
  add(box(4.2, 0.8, 3.5), M('#a8683a'), -4.9, 1.5, 0, ship); add(box(4.3, 0.12, 3.6), M('#f2e6c8'), -4.9, 1.95, 0, ship);
  for (const z of [-1.75, 1.75]) for (let i = 0; i < 5; i++) add(box(0.08, 0.5, 0.08), M('#f2e6c8'), -6.7 + i * 1.0, 2.25, z, ship);
  add(box(4.2, 0.07, 0.07), M('#f2e6c8'), -4.7, 2.5, 1.75, ship);
  for (const [mx, mh, sw, sh2] of [[3.0, 9.5, 5.2, 6], [-3.2, 8, 3.8, 5]]) { add(new THREE.CylinderGeometry(0.11, 0.17, mh, 8), M('#5a3b22'), mx, mh / 2 + 1, 0, ship);
    const sg = new THREE.PlaneGeometry(sw, sh2, 8, 8), pp = sg.attributes.position; for (let i = 0; i < pp.count; i++) pp.setZ(i, 0.55 * Math.cos((pp.getX(i) / sw) * Math.PI) * (1 - (pp.getY(i) / sh2 + 0.5) * 0.3)); sg.computeVertexNormals();
    const sail = add(sg, toon({ color: '#f6efdc', side: THREE.DoubleSide }), mx, mh * 0.55 + 1.3, 0.18, ship); sail.rotation.y = Math.PI / 2 * 0.0;
    add(box(0.1, 0.1, sw + 0.3), M('#5a3b22'), mx, mh * 0.55 + 1.3 - sh2 / 2 - 0.1, 0, ship).rotation.y = 0;
    const bar = add(box(sw + 0.4, 0.12, 0.12), M('#5a3b22'), mx, mh * 0.55 + 1.3 + sh2 / 2, 0, ship); }
  add(new THREE.CylinderGeometry(0.08, 0.12, 4, 6), M('#5a3b22'), 8.3, 2.3, 0, ship).rotation.z = -1.1;
  add(box(0.15, 1.8, 0.7), M('#5a3b22'), -7.3, 0.3, 0, ship);
  for (const [fx, fz, c] of [[0, 0.6, '#d9822b'], [-1.0, -0.5, '#6a4a2a'], [4.6, 0.8, '#c0a070']]) add(box(0.8, 0.8, 0.8), M(c), fx, 1.55, fz, ship);
  add(new THREE.CylinderGeometry(0.4, 0.4, 0.8, 10), M('#6a4a2a'), 3.8, 1.55, -0.9, ship);

  // ---------- canot de sauvetage ----------
  const lb = new THREE.Group(); world.add(lb); lb.visible = false;
  { const sh = new THREE.Shape(); [[-3.4, 0.9], [-3.0, -0.2], [-2.0, -0.55], [2.0, -0.55], [3.0, -0.2], [3.9, 1.1], [3.2, 0.9], [-3.4, 0.9]].forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y)));
    const hg = new THREE.ExtrudeGeometry(sh, { depth: 2.0, bevelEnabled: false }); hg.translate(0, 0, -1.0); add(hg, M('#d83a2a'), 0, 0, 0, lb); }
  add(box(7.4, 0.16, 2.1), M('#f6efdc'), 0.2, 0.62, 0, lb); add(box(7.0, 0.1, 1.9), M('#c8a060'), 0.2, 0.2, 0, lb);
  for (const x of [-1.8, 0, 1.8]) add(box(0.3, 0.1, 1.8), M('#8a5a34'), x, 0.5, 0, lb);
  for (let i = 0; i < 6; i++) add(new THREE.SphereGeometry(0.2, 8, 6), M('#f2c230'), -3.2 + i * 1.3, 1.0, i % 2 ? 1.05 : -1.05, lb).scale.set(1.2, 0.8, 0.6);
  const bag = add(new THREE.SphereGeometry(0.3, 10, 8), M('#c8a468'), 0, 0, 0, world); bag.scale.set(1, 1.2, 0.9); bag.visible = false;
  const rope = add(new THREE.CylinderGeometry(0.02, 0.02, 1, 5), M('#5a4a30'), 0, 0, 0, world, NC); rope.visible = false;
  const bagOil = add(new THREE.CylinderGeometry(0.012, 0.016, 1, 6), BM('#f4b82a'), 0, 0, 0, world, NC); bagOil.visible = false;

  const state = (S, f) => {
    E.state(S, f); R.state(S, f);
    // cuillère + filet d'huile
    spoon.visible = !!S.spoon; if (S.spoon) { spoon.position.set(S.spoon[0], S.spoon[1], S.spoon[2]); spoon.rotation.set(S.spoon[3] || 0, S.spoon[4] || 0, 0); }
    oil.visible = !!S.oilStream; oilDisc.visible = !!S.oilStream;
    if (S.oilStream) { const [x, yt, z, yb] = S.oilStream, h = Math.max(0.01, yt - yb); oil.position.set(x, (yt + yb) / 2, z); oil.scale.set(1, h, 1); oilDisc.position.set(x, yb + 0.005, z); oilDisc.scale.setScalar(1 + 0.4 * Math.sin(f * 0.6)); }
    hat.visible = !!S.hat; if (S.hat) { hat.position.set(S.hat[0], S.hat[1], S.hat[2]); hat.rotation.set(S.hat[4] || 0, 0, S.hat[3] || 0); }
    // lignes de vent : filent le long du vent, suivent la surface de l'eau (plate sur le film d'huile)
    const W = S.wlines;
    WL.forEach((row, i) => { for (let j = 0; j < WS; j++) { const m = row[j]; m.visible = !!W && i < (W.n ?? WN); if (!m.visible) continue;
      const L = W.x1 - W.x0, z = W.z0 + ((i + 0.5) / (W.n ?? WN)) * (W.z1 - W.z0), head = ((f * (W.v ?? 0.16) + i * 0.37 * L + (i % 3) * 1.1) % L), x = W.x0 + head - j * 0.22;
      if (x < W.x0) { m.visible = false; continue; }
      const mul = calmMul(W.calm, x, z), y = (W.y ?? POND.y) + 0.1 + waveHeight(x, z, f, W.amp ?? 0.3) * mul + 0.04 * (W.chop ?? 0) * mul;
      m.position.set(x, y, z); m.scale.set(1 - j * 0.1, 1, 1 - j * 0.08); } });
    // nappe + doigt
    cloth.visible = !!S.cloth;
    if (S.cloth) { const { fx, a } = S.cloth, pp = cg.attributes.position, g = (d, w) => Math.exp(-(d * d) / (w * w));
      for (let i = 0; i < pp.count; i++) { const x = pp.getX(i), z = pp.getZ(i);
        const ridge = a * (0.045 * g(x - (fx + 0.1), 0.07) + 0.035 * g(x - (fx + 0.26), 0.06) + 0.022 * g(x - (fx + 0.4), 0.06) + 0.012 * g(x - (fx + 0.52), 0.05)) * (0.75 + 0.25 * Math.sin(z * 13 + x * 4));
        pp.setY(i, ridge + 0.004 * Math.sin(x * 21 + z * 17)); }
      pp.needsUpdate = true; cg.computeVertexNormals(); }
    hand.visible = !!S.finger; if (S.finger) { hand.position.set(...S.finger); hand.rotation.set(0, S.fingerYaw ?? -0.25, 0); }
    // voilier
    ship.visible = !!S.ship; if (S.ship) { const s = S.ship, a = S.seaAmp ?? 0.4; ship.position.set(s.x, s.y ?? -0.25 + waveHeight(s.x, s.z, f, a) * 0.5, s.z); ship.rotation.set(0.03 * Math.sin(f * 0.07), 0, 0.035 * Math.sin(f * 0.09 + 1) + 0.02); }
    // canot + sac d'huile
    lb.visible = !!S.lifeboat; bag.visible = rope.visible = bagOil.visible = !!S.lifeboat;
    if (S.lifeboat) { const b = S.lifeboat, y = b.y ?? -0.45 + 0.12 * Math.sin(f * 0.11); lb.position.set(b.x, y, b.z); lb.rotation.set(0.05 * Math.sin(f * 0.1), 0, 0.07 * Math.sin(f * 0.13 + 1));
      const sx = b.x - 3.3, top = y + 1.1, by = y + 0.15 + 0.1 * Math.sin(f * 0.2); bag.position.set(sx - 0.15, by, b.z + 1.35);
      rope.position.set(sx - 0.07, (top + by + 0.3) / 2, b.z + 1.35); rope.scale.set(1, top - by - 0.3, 1);
      const wy = POND.y + 0; bagOil.position.set(sx - 0.15, (by - 0.3 + (S.lbWater ?? -0.8)) / 2, b.z + 1.35); bagOil.scale.set(1, Math.max(0.05, by - 0.3 - (S.lbWater ?? -0.8)), 1); }
  };
  return { DECK: 0, clouds: [], state, onLight: () => {} };
}
