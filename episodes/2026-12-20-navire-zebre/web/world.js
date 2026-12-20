// Monde du « Navire zèbre » (Histoire vraie, camouflage « dazzle » de 1917) : mer animée (envAt.sea), un cargo dont la coque se couvre de
// rayures puis de cercles et de fausses vagues, une flotte de cargos tous différents, un sous-marin avec son kiosque et son périscope, une torpille,
// un port (quai, entrepôts, grues, tonneaux) à x = HX. Le pont du cargo et le haut du kiosque sont à y = 0 (DECK), la mer à SEA_Y.
// État (S) : ship [x, z], paint 0..1 (rayures), deco 0..1 (cercles + vagues), peri [{x, z, up, yaw}], sub [x, z], torp { x, z, len } ou null,
// fleet (0/1 : les autres navires), smoke.
import { loadModels } from '../models.js';
export const DECK = 0, SEA_Y = -3.2, HX = 800, SUBZ = -44;
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const FLEET = [[22, -20, 0.0, 11], [-46, -48, -0.1, 12], [34, -56, 0.12, 13], [74, -76, 0, 14], [-86, -80, 0.08, 15], [4, -96, -0.06, 16]];   // [dx, z, yaw, graine] (x relatif à HX)

export async function buildWorld(ctx) {
  const { THREE, P, scene, world, add, box, toon } = ctx;
  const MK = await loadModels(ctx);
  const M = (c, o = {}) => toon({ color: c, ...o });
  const grp = (x, y, z, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const deckTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#b08a5a'; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#a57e50' : '#b8925f'; g.fillRect(0, i * 16, 256, 14); g.fillStyle = 'rgba(60,40,24,0.5)'; g.fillRect(0, i * 16 + 14, 256, 2); } return P.tex(c, 6, 1); })();
  const mDeck = toon({ map: deckTex }), mHull = M('#8e949e'), mRed = M('#b0402f'), mWhite = M('#f1ede2'), mDark = M('#2c303a'), mWood = M('#8a5d38'), mWood2 = M('#5a3b22');
  const mWin = new THREE.MeshBasicMaterial({ color: '#cfe8f2' });
  const foamMat = new THREE.MeshBasicMaterial({ color: '#f4fbff', transparent: true, opacity: 0.8, depthWrite: false, fog: true });
  const PAL = [['#1d1d24', '#f4f1e6', '#3a6ea8'], ['#1d1d24', '#f4f1e6', '#b0402f'], ['#2b3a6a', '#f4f1e6', '#7aa8c8'], ['#1d1d24', '#e8e0c8', '#4a8a6a'], ['#3a2a4a', '#f4f1e6', '#d8a43a'], ['#1d2a3a', '#f4f1e6', '#a8b8c8']];

  // ---------- un cargo (coque, rayures, cercles, vagues, passerelle, cheminée, mâts) ----------
  function makeShip(seed, { plain = false, detail = true } = {}) {
    const rr = P.rng(seed * 7 + 3), pal = PAL[seed % PAL.length];
    const g = grp(0, 0, 0), L = 17, Bm = 4, HB = 5;
    const sh = new THREE.Shape(); sh.moveTo(-L, -Bm); sh.lineTo(8, -Bm); sh.quadraticCurveTo(14, -Bm * 0.8, L, 0); sh.quadraticCurveTo(14, Bm * 0.8, 8, Bm); sh.lineTo(-L, Bm); sh.lineTo(-L, -Bm);
    const hg = new THREE.ExtrudeGeometry(sh, { depth: HB, bevelEnabled: false, curveSegments: 10 }); hg.rotateX(-Math.PI / 2); hg.translate(0, -HB, 0);
    const hull = new THREE.Mesh(hg, [mDeck, mHull]); hull.castShadow = hull.receiveShadow = true; g.add(hull);
    // liston rouge sous la ligne de flottaison + plat-bord
    add(box(34.4, 0.35, 0.3), mRed, -0.1, -0.15, Bm + 0.02, g); add(box(34.4, 0.35, 0.3), mRed, -0.1, -0.15, -Bm - 0.02, g);
    // rayures : parallélogrammes (flanc plat, de x = -17 à 8) puis sur les deux pans de l'étrave
    const stripes = [];
    const mats = pal.map((c) => M(c, { side: THREE.DoubleSide }));
    const para = (w, sk, h) => { const s = new THREE.Shape(); s.moveTo(0, -h); s.lineTo(w, -h); s.lineTo(w + sk, 0.02); s.lineTo(sk, 0.02); s.lineTo(0, -h);
      return new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: false }); };
    const addSide = (parent, x0, x1, side, zoff, n0) => { let x = x0, i = n0, dir = rr() < 0.5 ? 1 : -1;
      while (x < x1 - 0.8) { const w = 1.0 + rr() * 1.6, sk = dir * (2.0 + rr() * 2.4), h = 3.9;
        const mesh = new THREE.Mesh(para(Math.min(w, x1 - x), sk, h), mats[i % 3]); mesh.position.set(x, 0, zoff * side); if (side < 0) mesh.scale.z = -1;
        parent.add(mesh); stripes.push({ mesh, u: 0 }); x += w; i++; if (rr() < 0.3) dir = -dir; }
      return i; };
    const sideG = [];
    for (const side of [1, -1]) {
      const flat = grp(0, 0, 0, g); const n = addSide(flat, -L, 8, side, Bm, 0);
      const bow = grp(8, 0, Bm * side, g); bow.rotation.y = side > 0 ? 0.418 : -0.418; addSide(bow, 0, 9.6, side, 0.02, n);
      sideG.push(flat, bow);
    }
    stripes.forEach((s, i) => { s.i = i; });
    // cercles et fausses vagues (« deco »)
    const decos = [];
    for (const side of [1, -1]) {
      const z = (Bm + 0.09) * side;
      [[-9, -1.4, 1.35], [-3.2, -1.7, 1.1], [3.5, -1.5, 1.4]].forEach(([x, y, rad], k) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, 0.06, 28), M(k % 2 ? pal[1] : pal[0], { side: THREE.DoubleSide })); m.rotation.x = Math.PI / 2; m.position.set(x, y, z);
        const m2 = new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.55, rad * 0.55, 0.08, 24), M(k % 2 ? pal[2] : pal[1], { side: THREE.DoubleSide })); m2.rotation.x = Math.PI / 2; m2.position.set(x, y, z + 0.01 * side);
        g.add(m); g.add(m2); decos.push(m, m2); });
      for (let k = 0; k < 9; k++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.16, 6, 14, Math.PI), M(k % 2 ? pal[0] : pal[2])); t.position.set(-15 + k * 2.15, -3.1, z); t.rotation.z = 0; g.add(t); decos.push(t); }
    }
    // pont : cale, caisses, treuil
    for (const [x, w] of [[5, 7], [-14, 5]]) { add(box(w, 0.7, 5.2), M('#5a6a78'), x, 0.35, 0, g); add(box(w - 0.6, 0.15, 4.6), M('#7a8a98'), x, 0.78, 0, g); }
    add(box(1.2, 1.2, 1.2), mWood, 10.5, 0.6, 1.5, g); add(box(1.0, 0.9, 1.0), mWood2, 10.8, 0.45, -1.4, g);
    // passerelle (timonerie), ailerons, cheminée, mâts
    add(box(6.4, 3.2, 6.6), mWhite, -4.5, 1.6, 0, g); add(box(6.8, 0.3, 7.0), mDark, -4.5, 3.25, 0, g);
    add(box(0.1, 1.0, 5.6), mWin, -1.28, 2.2, 0, g); for (const sz of [-1, 1]) add(box(5.0, 1.0, 0.1), mWin, -4.5, 2.2, 3.32 * sz, g);
    add(box(4.4, 2.0, 4.4), mWhite, -4.7, 4.2, 0, g); add(box(4.8, 0.25, 4.8), mDark, -4.7, 5.3, 0, g); add(box(0.1, 0.9, 3.9), mWin, -2.46, 4.4, 0, g);
    for (const sz of [-1, 1]) add(box(4.0, 0.9, 0.1), mWin, -4.7, 4.4, 2.26 * sz, g);
    const fun = add(new THREE.CylinderGeometry(1.05, 1.25, 5.2, 16), M(pal[2]), -9.5, 4.6, 0, g);
    add(new THREE.CylinderGeometry(1.1, 1.1, 0.9, 16), mDark, -9.5, 7.4, 0, g); add(new THREE.CylinderGeometry(1.28, 1.28, 0.7, 16), M(pal[0]), -9.5, 3.4, 0, g); add(new THREE.CylinderGeometry(1.17, 1.17, 0.7, 16), M(pal[1]), -9.5, 4.9, 0, g);
    add(box(0.18, 7, 0.18), mWood2, 2, 3.5, 0, g); add(box(2.6, 0.12, 0.12), mWood2, 2, 6.2, 0, g); add(box(0.14, 6.4, 0.14), mWood2, 13, 3.2, 0, g);
    // drapeau blanc-bleu-rouge neutre (pas un vrai pavillon), à l'arrière
    add(box(0.1, 3.2, 0.1), mWood2, -16.6, 1.6, 0, g); add(box(0.04, 0.9, 1.5), M(pal[2]), -16.6, 3.0, 0.8, g);
    if (detail) {      // bastingage
      for (let x = -16; x <= 6; x += 2.4) for (const sz of [-1, 1]) add(box(0.09, 1.0, 0.09), mWhite, x, 0.5, 3.85 * sz, g);
      for (const sz of [-1, 1]) { add(box(22, 0.08, 0.08), mWhite, -5, 1.0, 3.85 * sz, g); add(box(22, 0.08, 0.08), mWhite, -5, 0.55, 3.85 * sz, g); }
      for (let x = 9; x <= 13; x += 2) for (const sz of [-1, 1]) add(box(0.09, 1.0, 0.09), mWhite, x, 0.5, 3.4 * sz * (1 - (x - 8) * 0.02), g);
    }
    // écume : ligne de flottaison et sillage
    const fo = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: false, curveSegments: 10 }), foamMat); fo.rotation.x = -Math.PI / 2; fo.scale.set(1.06, 1.08, 1); fo.position.set(0, SEA_Y + 0.22, 0); fo.renderOrder = 1; g.add(fo);
    const wk = new THREE.Shape(); wk.moveTo(-L + 1, -Bm * 0.9); wk.lineTo(-L - 26, -Bm * 2.2); wk.lineTo(-L - 26, Bm * 2.2); wk.lineTo(-L + 1, Bm * 0.9);
    const wake = new THREE.Mesh(new THREE.ShapeGeometry(wk), new THREE.MeshBasicMaterial({ color: '#f4fbff', transparent: true, opacity: 0.4, depthWrite: false })); wake.rotation.x = -Math.PI / 2; wake.position.set(0, SEA_Y + 0.2, 0); wake.renderOrder = 1; g.add(wake);
    const api = { g, wake,
      set(paint, deco) { stripes.forEach((s) => {
        const k = plain ? 0 : cl(paint * (stripes.length + 5) - s.i, 0, 1); s.mesh.visible = k > 0.01; s.mesh.scale.x = Math.max(0.01, k); });
        decos.forEach((d, i) => { const k = cl(deco * (decos.length + 4) - i, 0, 1); d.visible = !plain && k > 0.01; d.scale.setScalar(Math.max(0.01, k)); }); } };
    api.set(plain ? 0 : 1, plain ? 0 : seed % 2);
    return api;
  }

  // ---------- le cargo héros, et la flotte ----------
  const hero = makeShip(1); hero.set(0, 0);
  const fleet = FLEET.map(([dx, z, yaw, seed], i) => { const s = makeShip(seed, { plain: false, detail: false }); s.g.position.set(HX + dx, 0, z); s.g.rotation.y = yaw; s.wake.visible = false; return s; });
  // convoi du début : deux cargos gris, sans rayures (à x ~ 0)
  const convoy = [[-14, -42, 0.06], [46, -62, -0.05]].map(([x, z, yaw], i) => { const s = makeShip(20 + i, { plain: true, detail: false }); s.g.position.set(x, 0, z); s.g.rotation.y = yaw; return s; });
  // un cargo qui brûle au loin (guerre)
  const burning = makeShip(30, { plain: true, detail: false }); burning.g.position.set(80, -2.4, -110); burning.g.rotation.set(0, 0.2, 0.12);

  // ---------- sous-marin ----------
  const sub = grp(0, 0, SUBZ); sub.rotation.y = 0;
  const hullSub = add(new THREE.SphereGeometry(1, 24, 14), M('#56606c'), 0, SEA_Y - 0.2, 0, sub); hullSub.scale.set(11.5, 1.9, 1.9);
  add(box(5.2, 0.35, 1.5), M('#3e4650'), -1.5, SEA_Y + 1.5, 0, sub);
  add(box(2.8, 3.1, 2.0), M('#56606c'), 1.2, SEA_Y + 1.6, 0, sub);                              // kiosque : plancher à y = 0
  for (const [dx, dz, w, d] of [[0, 1.05, 2.9, 0.12], [0, -1.05, 2.9, 0.12], [1.5, 0, 0.12, 2.2], [-1.5, 0, 0.12, 2.2]]) add(box(w, 0.7, d), M('#46505c'), 1.2 + dx, 0.35, dz, sub);
  add(box(0.12, 2.4, 0.12), M('#2c303a'), 0.2, 1.2, 0.6, sub); add(box(0.5, 0.12, 0.12), M('#2c303a'), 0.4, 2.4, 0.6, sub);
  add(box(1.6, 0.2, 0.2), M('#3e4650'), 3.0, SEA_Y + 1.1, 0, sub);
  const subFoam = new THREE.Mesh(new THREE.CircleGeometry(1, 28), foamMat); subFoam.rotation.x = -Math.PI / 2; subFoam.scale.set(12.5, 2.4, 1); subFoam.position.y = SEA_Y + 0.22; subFoam.renderOrder = 1; sub.add(subFoam);

  // ---------- périscopes (4) ----------
  const peris = [0, 1, 2, 3].map(() => { const g = grp(0, SEA_Y, 0); add(new THREE.CylinderGeometry(0.11, 0.13, 3.2, 8), M('#2c303a'), 0, 1.6, 0, g); add(box(0.55, 0.3, 0.3), M('#2c303a'), 0.2, 3.2, 0, g);
    add(new THREE.CylinderGeometry(0.12, 0.12, 0.1, 10), new THREE.MeshBasicMaterial({ color: '#bfe8ff' }), 0.5, 3.2, 0, g).rotation.z = Math.PI / 2;
    const f = new THREE.Mesh(new THREE.CircleGeometry(1, 20), foamMat); f.rotation.x = -Math.PI / 2; f.scale.set(1.5, 0.7, 1); f.position.y = 0.2; f.renderOrder = 1; g.add(f);
    const wk = new THREE.Mesh(new THREE.PlaneGeometry(9, 1.1), new THREE.MeshBasicMaterial({ color: '#f4fbff', transparent: true, opacity: 0.5, depthWrite: false })); wk.rotation.x = -Math.PI / 2; wk.position.set(-5, 0.2, 0); wk.renderOrder = 1; g.add(wk);
    return g; });

  // ---------- torpille ----------
  const torp = grp(0, SEA_Y - 0.1, 0); torp.visible = false;
  const tb = add(new THREE.CylinderGeometry(0.34, 0.34, 4.6, 14), M('#7a8490'), 0, 0, 0, torp); tb.rotation.z = Math.PI / 2;
  const tn = add(new THREE.SphereGeometry(0.34, 12, 8), M('#c8402f'), 2.3, 0, 0, torp); tn.scale.x = 1.4;
  add(box(0.05, 0.75, 0.2), M('#2c303a'), -2.1, 0, 0, torp); add(box(0.05, 0.2, 0.75), M('#2c303a'), -2.1, 0, 0, torp);
  const tw = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.7), new THREE.MeshBasicMaterial({ color: '#f4fbff', transparent: true, opacity: 0.55, depthWrite: false })); tw.rotation.x = -Math.PI / 2; tw.position.y = 0.3; tw.renderOrder = 1; torp.add(tw);

  // ---------- le port (x = HX) : quai, entrepôts, grues, tonneaux, caisses ----------
  const quay = grp(HX, 0, 0), QY = -2.9;
  add(box(150, 3.4, 22), M('#9a948a'), 0, QY - 1.7, 17, quay); add(box(150, 0.25, 22), M('#b5ada0'), 0, QY - 0.1, 17, quay);
  for (let x = -60; x <= 60; x += 7.5) { add(new THREE.CylinderGeometry(0.28, 0.34, 0.6, 8), mDark, x, QY + 0.3, 6.6, quay); }
  for (let x = -70; x <= 70; x += 5) add(box(0.6, 0.7, 0.7), M('#6a645c'), x, QY - 0.2, 6.2, quay);
  // entrepôts (campagne) alignés derrière le quai
  const WH = ['building_home_A_blue', 'building_market_blue', 'building_tower_A_blue', 'building_home_B_blue', 'building_townhall_blue', 'building_home_A_blue', 'building_market_blue'];
  WH.forEach((n, i) => { try { MK.put('campagne/' + n, HX - 48 + i * 17, QY, 31 + (i % 2) * 2, { yaw: Math.PI + (i % 2) * 0.05, s: 3.2, tint: ['#e8c27a', '#d8806a', '#7aa8c8', '#e8c27a'][i % 4] }); } catch (e) { void e; } });
  // grues portuaires
  for (const x of [-30, 22]) { const c = grp(x, QY, 11, quay); add(box(0.8, 12, 0.8), M('#c8402f'), 0, 6, 0, c); add(box(0.8, 12, 0.8), M('#c8402f'), 2.2, 6, 0, c); add(box(11, 0.7, 0.9), M('#c8402f'), -1.5, 12.2, 0, c); add(box(0.08, 5, 0.08), mDark, -5.5, 9.4, 0, c); add(box(1.2, 0.9, 1.2), mWood2, -5.5, 6.8, 0, c); }
  // tonneaux, caisses sur le quai
  const put = (n, x, z, o = {}) => { try { MK.put('donjon/' + n, HX + x, QY, z, o); } catch (e) { void e; } };
  [[-16, 9.5], [-14.4, 9.8], [-15.2, 11], [14, 9.3], [15.4, 9.9], [-5, 12], [6, 11.5], [24, 10], [-26, 10.5]].forEach(([x, z], i) => put(['barrel_large', 'barrel_small', 'crates_stacked', 'box_large', 'barrel_large_decorated', 'box_stacked'][i % 6], x, z, { yaw: i * 0.7, s: 1.5 }));
  // ponton des peintres : planches suspendues contre la coque tribord (z = 4 .. 6.4), cordes
  const stage = grp(HX, 0, 0), SY = -2.35;
  add(box(18, 0.22, 2.5), mWood, 0, SY, 5.3, stage); for (const x of [-8.5, 8.5]) { add(box(0.07, 2.4, 0.07), M('#c8b080'), x, SY + 1.2, 4.4, stage); add(box(0.07, 2.4, 0.07), M('#c8b080'), x, SY + 1.2, 6.2, stage); }
  add(box(0.5, 0.45, 0.5), M('#3a6ea8'), 5.0, SY + 0.35, 5.8, stage); add(box(0.5, 0.45, 0.5), M('#f1ede2'), 5.7, SY + 0.35, 5.0, stage); add(box(0.45, 0.4, 0.45), M('#1d1d24'), -4.5, SY + 0.32, 5.9, stage);

  // ---------- nuages ----------
  const clouds = [];
  { const rr = P.rng(91); for (let i = 0; i < 12; i++) { const c = document.createElement('canvas'); c.width = 600; c.height = 400; const pen = new ctx.T.Pen(c.getContext('2d')); pen.ol = 0; pen.g.translate(300, 200); pen.g.scale(1.4, 1.2); pen.g.translate(-300, -200); ctx.T.fxCloud(pen, i + 1);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: P.tex(c), transparent: true, fog: false, depthWrite: false }));
    const a = rr() * 6.283, d = 650 + rr() * 250; m.position.set(Math.cos(a) * d, 120 + rr() * 140, Math.sin(a) * d); m.scale.setScalar(170 + rr() * 140); m.userData.ndSkip = true; m.renderOrder = -1; scene.add(m); clouds.push(m); } }

  function state(S, f) {
    const sp = S.ship || [0, 0], bob = Math.sin(f * 0.07) * 0.05;
    hero.g.position.set(sp[0], bob, sp[1]); hero.g.rotation.set(0, S.shipYaw || 0, Math.sin(f * 0.05) * 0.008);
    hero.set(S.paint ?? 1, S.deco ?? 0); hero.wake.visible = !!S.moving;
    fleet.forEach((s, i) => { s.wake.visible = false; s.g.visible = !!S.fleet; s.g.position.y = Math.sin(f * 0.05 + i) * 0.05; });
    convoy.forEach((s) => { s.g.visible = !!S.convoy; s.wake.visible = true; });
    burning.g.visible = !!S.convoy;
    sub.visible = !!S.sub; if (S.sub) { sub.position.set(S.sub[0], 0, S.sub[1]); sub.rotation.y = S.subYaw ?? 0; }
    peris.forEach((p, i) => { const o = (S.peri || [])[i]; p.visible = !!o && o.up > 0.01; if (o) { p.scale.setScalar(1.8); p.position.set(o.x, SEA_Y - 6 * (1 - cl(o.up)), o.z); p.rotation.y = o.yaw ?? 0; } });
    torp.visible = !!S.torp; if (S.torp) { const t = S.torp; torp.position.set(t.x, SEA_Y + 0.12, t.z); torp.rotation.y = t.yaw ?? -Math.PI / 2; tw.scale.set(t.len || 1, 1, 1); tw.position.x = -2.3 - (t.len || 1) / 2; }
    quay.visible = stage.visible = !!S.port;
  }
  return { DECK, clouds, state, onLight: () => {}, hero };
}
