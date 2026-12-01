// Monde de « Semmelweis et la bassine » : grande salle d'hôpital (buildInterieur 'hopital', à l'origine), salle d'autopsie sombre (x = 60),
// bassine d'eau chlorée sur piédestal, planche des chiffres (deux barres), poubelle, microscope, microbes (petites boules vertes qui tournent).
// Repères (monde) : salle : x -6..6, fond z = -4 ; bassine BASIN ; planche au fond (x = 1,1) ; lits au fond et sur les côtés ; autopsie : table x = 62,2.
import { loadModels } from '../models.js';
import { buildInterieur } from '../library/interieur.js';
export const BASIN = [0.0, 0, 0.5], BIN = [2.3, 0, -0.3], SCOPE = [-4.6, 0.77, 1.5], AUT = [60, 0, 0];
export async function buildWorld(ctx) {
  const { THREE, P, world, add, box, toon } = ctx;
  const MK = await loadModels(ctx);
  const A = buildInterieur(ctx, MK, { style: 'hopital', at: [0, 0, 0], seed: 77 });
  const B = buildInterieur(ctx, MK, { style: 'autopsie', at: AUT, seed: 78, dehors: 'nuit' });
  const M = (c) => toon({ color: c }), NC = { cast: false }, BASIC = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, fog: false, ...o });
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  // ---------- bassine : piédestal, vasque, eau qui bouge, anneaux d'éclaboussure ----------
  const bs = new THREE.Group(); bs.position.set(BASIN[0], 0, BASIN[2]); world.add(bs);
  add(new THREE.CylinderGeometry(0.2, 0.3, 0.8, 14), M('#c8d4dc'), 0, 0.4, 0, bs, NC);
  add(new THREE.CylinderGeometry(0.62, 0.3, 0.32, 20), M('#e8eef2'), 0, 0.96, 0, bs, NC);
  add(new THREE.TorusGeometry(0.62, 0.05, 8, 24), M('#2f7f9a'), 0, 1.12, 0, bs, NC).rotation.x = Math.PI / 2;
  const waterM = BASIC('#7fd8f0'); const water = add(new THREE.CircleGeometry(0.58, 24), waterM, 0, 1.1, 0, bs, NC); water.rotation.x = -Math.PI / 2;
  const rings = [0, 1, 2].map(() => { const t = add(new THREE.TorusGeometry(0.2, 0.025, 6, 20), BASIC('#e8fbff', { transparent: true, opacity: 0 }), 0, 1.115, 0, bs, NC); t.rotation.x = Math.PI / 2; return t; });
  // ---------- poubelle ----------
  const bin = new THREE.Group(); bin.position.set(BIN[0], 0, BIN[2]); world.add(bin);
  add(new THREE.CylinderGeometry(0.42, 0.34, 0.95, 14), M('#6a7a8a'), 0, 0.48, 0, bin, NC); add(new THREE.CylinderGeometry(0.46, 0.46, 0.08, 14), M('#4a5a6a'), 0, 1.0, 0, bin, NC);
  for (let k = 0; k < 3; k++) add(box(0.06, 0.8, 0.02), M('#3a4a5a'), -0.2 + k * 0.2, 0.5, 0.37, bin, NC);
  // ---------- microscope (sur la petite table de la salle) ----------
  const sc = new THREE.Group(); sc.position.set(SCOPE[0], SCOPE[1], SCOPE[2]); sc.scale.setScalar(1.8); world.add(sc);
  add(box(0.36, 0.05, 0.28), M('#2a2a32'), 0, 0.025, 0, sc, NC); add(box(0.06, 0.5, 0.06), M('#b8862a'), -0.1, 0.28, -0.04, sc, NC);
  const tube = add(new THREE.CylinderGeometry(0.05, 0.05, 0.45, 10), M('#c89a3a'), 0.02, 0.36, 0.0, sc, NC); tube.rotation.z = 0.25;
  add(new THREE.CylinderGeometry(0.035, 0.035, 0.18, 10), M('#2a2a32'), 0.1, 0.62, 0, sc, NC).rotation.z = 0.25; add(box(0.2, 0.025, 0.14), M('#4a4a52'), 0.02, 0.2, 0.0, sc, NC);
  // ---------- planche des chiffres : deux barres + chiffres ----------
  const BX = 1.1, BZ = -3.76; const bd = new THREE.Group(); bd.position.set(BX, 0, BZ); world.add(bd);
  add(box(2.5, 2.3, 0.08), M('#2a2236'), 0, 2.1, 0, bd, NC); add(box(2.64, 0.1, 0.12), M('#c8923a'), 0, 3.3, 0, bd, NC); add(box(2.64, 0.1, 0.12), M('#c8923a'), 0, 0.95, 0, bd, NC);
  const lab = (txt, w, h, col, sz = 180) => { const c = cv(512, Math.round(512 * h / w), (x, W, H) => { x.fillStyle = 'rgba(0,0,0,0)'; x.clearRect(0, 0, W, H); x.font = `900 ${sz}px sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 11; x.strokeStyle = '#271925'; x.strokeText(txt, W / 2, H / 2); x.fillStyle = col; x.fillText(txt, W / 2, H / 2); }); return add(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: P.tex(c), transparent: true, fog: false, depthWrite: false }), 0, 0, 0.1, bd, NC); };
  const l18 = lab('18 %', 0.9, 0.45, '#ffe14a'), l2 = lab('2 %', 0.6, 0.45, '#9af0a0'), l3 = lab('3 %', 0.6, 0.45, '#ffe14a');
  const tA = lab('MÉDECINS', 1.0, 0.2, '#ffffff', 80), tB = lab('SAGES-FEMMES', 1.2, 0.2, '#ffffff', 54); tA.position.set(-0.55, 1.12, 0.1); tB.position.set(0.6, 1.12, 0.1);
  const barA = add(box(0.7, 1, 0.12), M('#e0403a'), -0.55, 1.15, 0.08, bd, NC), barB = add(box(0.7, 1, 0.12), M('#3aa8e0'), 0.6, 1.15, 0.08, bd, NC);
  const U = 0.095;   // mètres par pour cent
  // ---------- microbes : petites boules vertes avec contour, qui tournent autour d'un point ----------
  const germs = [];
  for (let i = 0; i < 28; i++) { const m = add(new THREE.IcosahedronGeometry(0.05, 1), M(i % 3 ? '#9be03a' : '#c8f060'), 0, 0, 0, world, NC); m.visible = false; germs.push(m); }
  const state = (S, f) => {
    A.state(S, f); B.state(S, f);
    // bassine
    const vis = S.basin ?? 1; bs.visible = vis > 0.01; bs.scale.setScalar(Math.max(0.01, vis));
    water.position.y = 1.1 + Math.sin(f * 0.25) * 0.008; waterM.color.set(S.chlore === 0 ? '#8ae0f0' : '#8ae8f0');
    const sp = S.splash ?? 0; rings.forEach((r, i) => { const t = ((f * 0.04 + i / 3) % 1); r.material.opacity = sp * (1 - t) * 0.9; r.scale.setScalar(0.4 + t * 2.4); });
    // planche
    const a = S.barA ?? 18, b = S.barB ?? 3, showA = S.bars ?? 1; bd.visible = true;
    barA.scale.y = Math.max(0.001, a * U * showA); barA.position.y = 1.15 + a * U * showA / 2; barB.scale.y = Math.max(0.001, b * U * (S.barBon ?? 1)); barB.position.y = 1.15 + b * U * (S.barBon ?? 1) / 2;
    barA.visible = showA > 0.02; barB.visible = (S.barBon ?? 1) > 0.02;
    const topA = 1.15 + a * U * showA + 0.3; l18.position.set(-0.55, topA, 0.1); l2.position.set(-0.55, topA, 0.1); l18.visible = showA > 0.02 && a > 9; l2.visible = showA > 0.02 && a <= 9;
    l3.position.set(0.6, 1.15 + b * U * (S.barBon ?? 1) + 0.3, 0.1); l3.visible = (S.barBon ?? 1) > 0.02;
    // microbes
    const G = S.germ;
    germs.forEach((m, i) => {
      if (!G || i >= (G.n ?? 0)) { m.visible = false; return; }
      const R = (G.r ?? 0.3), ph = f * 0.08 * (1 + (i % 3) * 0.3) + i * 2.4, k = G.k ?? 1;
      m.visible = true; m.position.set(G.c[0] + Math.cos(ph) * R * (0.5 + (i % 4) * 0.2), G.c[1] + Math.sin(ph * 1.3 + i) * R * 0.6, G.c[2] + Math.sin(ph) * R * 0.4 + 0.1);
      m.scale.setScalar(Math.max(0.01, (G.sc ?? 1) * k));
    });
  };
  const onLight = () => {};
  return { DECK: 0, clouds: [], state, onLight, A, B };
}
