// Monde de « Elle pose une cuillère sur sa casserole » (Vie quotidienne, cantine d'une colo).
// Cuisine meublée (buildInterieur 'cuisine'), plan de travail avec deux casseroles : Lina (x = PL, sans couvercle, cuillère en bois en travers)
// et Maxime (x = PM, couvercle fermé). Mousse animée (S.fl, S.fm), cuillères (S.spL, S.spM), couvercles (S.lidL, S.lidM),
// rail suspendu avec casseroles (le couvercle de Lina s'y accroche). Bulle de pensée (x = BX) : ballon piqué par un crayon.
import { loadModels } from '../models.js';
import { buildInterieur } from '../library/interieur.js';
const hash = (i, k = 0) => { const z = Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453; return z - Math.floor(z); };
export const PL = -0.75, PM = 0.9, ZC = 0.0 - 2.2, ZK = -3.05, ZR = -3.8;   // casseroles (x), plan de travail (z), cuisiniers (z), rail (z)
export const CT = 0.85, RIM = 1.19, BX = 400, RAILY = 2.85;
export const LID_L0 = [-1.45, CT + 0.03, ZC + 0.05], HOOK = [PL - 0.5, RAILY - 0.36, ZR + 0.06];

export async function buildWorld(ctx) {
  const { THREE, P, world, add, box, toon } = ctx;
  const MK = await loadModels(ctx), NC = { cast: false };
  const M = (c, o = {}) => toon({ color: c, ...o }), BAS = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, fog: false, ...o });
  const grp = (x, y, z, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const cyl = (rt, rb, h, mat, x, y, z, parent, seg = 18) => add(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z, parent, NC);
  const sph = (r, mat, x, y, z, parent) => add(new THREE.SphereGeometry(r, 12, 8), mat, x, y, z, parent, NC);
  const A = buildInterieur(ctx, MK, { style: 'cuisine', at: [0, 0, 0], w: 12, d: 9, seed: 2912, murs: { haut: '#f3d36a', bas: '#ffffff', liseré: '#e8573f' }, solCol: ['#f1e8d4', '#3f86a8'] });

  // ---------- plan de travail ----------
  const STEEL = M('#9aa8b8'), STEEL2 = M('#8e98a4'), WOODC = M('#a8743c'), WOOD2 = M('#7a5130'), RED = M('#d8433a');
  add(box(7.2, CT - 0.05, 0.95), M('#2f9aa6'), 0, (CT - 0.05) / 2, ZC, world, NC);
  add(box(7.4, 0.06, 1.1), M('#e9e2d4'), 0, CT - 0.03, ZC, world, NC);
  add(box(7.4, 0.04, 0.06), WOOD2, 0, CT + 0.0, ZC + 0.55, world, NC);
  for (const [x, n] of [[-2.2, 5], [2.3, 4], [3.0, 3]]) for (let i = 0; i < n; i++) cyl(0.2, 0.18, 0.03, M(i % 2 ? '#f4f0e6' : '#e6e0d2'), x, CT + 0.03 + i * 0.032, ZC, world, 16);   // piles d'assiettes
  for (const x of [-2.9, 3.7]) { cyl(0.11, 0.1, 0.24, M('#8e98a4'), x, CT + 0.15, ZC - 0.1, world, 12); for (let j = 0; j < 3; j++) { const l = cyl(0.015, 0.015, 0.45, WOODC, x + (j - 1) * 0.05, CT + 0.4, ZC - 0.1, world, 6); l.rotation.z = (j - 1) * 0.15; } }   // pot à ustensiles
  MK.put('cuisine/bowl', 1.9, CT + 0.03, ZC + 0.1, { s: 0.7 }); MK.put('cuisine/food_ingredient_potato', -2.0, CT + 0.03, ZC - 0.25, { s: 0.6 });
  MK.put('cuisine/plate', 3.3, CT + 0.03, ZC + 0.05, { s: 0.8 });
  // rail suspendu (chaînes au plafond), casseroles et louches accrochées
  add(box(5.6, 0.07, 0.07), STEEL2, 0, RAILY, ZR, world, NC);
  for (const x of [-2.6, 2.6]) cyl(0.012, 0.012, 3.4 - RAILY, STEEL2, x, (3.4 + RAILY) / 2, ZR, world, 5);
  const hang = (x, nm, s, y = 0) => { MK.put(nm, x, 0, ZR, { s, raw: false, yaw: 0, y: RAILY - 0.5 + y }); };
  hang(-2.5, 'cuisine/pan_A', 0.8); hang(-2.1, 'cuisine/pot_A', 0.6, 0.1); hang(0.2, 'cuisine/pan_B', 0.8); hang(0.9, 'cuisine/pot_B', 0.6, 0.1); hang(1.8, 'cuisine/pan_A', 0.8); hang(2.3, 'cuisine/pan_006', 0.8);
  add(box(0.04, 0.2, 0.04), STEEL2, PL - 0.5, RAILY - 0.1, ZR + 0.06, world, NC);   // crochet de Lina
  const hk = add(new THREE.TorusGeometry(0.05, 0.012, 5, 10, Math.PI * 1.3), STEEL2, PL - 0.5, RAILY - 0.2, ZR + 0.06, world, NC);

  // ---------- couvercles (acier, bouton rouge) ----------
  const lid = () => { const g = new THREE.Group(); world.add(g); cyl(0.34, 0.34, 0.025, STEEL, 0, 0, 0, g, 24); cyl(0.3, 0.3, 0.03, STEEL2, 0, 0.015, 0, g, 24); cyl(0.03, 0.045, 0.06, RED, 0, 0.06, 0, g, 8); sph(0.045, RED, 0, 0.1, 0, g); return g; };
  const lidL = lid(), lidM = lid();

  // ---------- une casserole avec sa mousse ----------
  const mkPot = (x) => {
    const g = grp(x, 0, ZC);
    cyl(0.29, 0.29, RIM - 0.2 - CT, STEEL, 0, (RIM - 0.2 + CT) / 2, 0, g, 24);
    cyl(0.31, 0.31, 0.2, M('#9aa8b8', { side: THREE.DoubleSide }), 0, RIM - 0.1, 0, g, 24).geometry = new THREE.CylinderGeometry(0.31, 0.31, 0.2, 24, 1, true);
    add(new THREE.TorusGeometry(0.31, 0.022, 6, 28), STEEL2, 0, RIM, 0, g, NC).rotation.x = Math.PI / 2;
    for (const sx of [-1, 1]) { add(box(0.12, 0.035, 0.06), M('#2a2a30'), sx * 0.37, RIM - 0.07, 0, g, NC); }
    cyl(0.285, 0.285, 0.01, BAS('#7cc4ec'), 0, RIM - 0.14, 0, g, 24);                       // eau
    const foam = cyl(0.285, 0.285, 1, M('#fbfbf4'), 0, RIM - 0.2, 0, g, 24);
    const bumps = []; for (let i = 0; i < 16; i++) bumps.push(sph(1, M('#ffffff'), 0, 0, 0, g));
    const spill = cyl(1, 1, 0.05, M('#fbfbf4'), 0, CT + 0.045, 0, g, 24);
    const drips = [-1, 0, 1].map((k) => add(box(0.08, 1, 0.04), M('#fbfbf4'), k * 0.3, CT - 0.2, 0.57, g, NC));
    const spo = grp(0, RIM + 0.03, 0, g); cyl(0.024, 0.024, 0.8, WOODC, 0, 0, 0, spo, 8).rotation.z = Math.PI / 2;
    const hd = sph(0.08, WOODC, 0.42, 0, 0, spo); hd.scale.set(1.4, 0.45, 1);
    // vapeur / bulles d'ébullition dans l'eau
    return { g, foam, bumps, spill, drips, spo, update(L, sp, f, seed, spoon) {
      const top = RIM - 0.16 + L * 0.14, hf = Math.max(0.002, top - (RIM - 0.2));
      const ex = Math.max(0, L - 1), cap = Math.min(hf, 0.2 + 0.06 * Math.min(ex, 1)); foam.visible = L > 0.04; foam.scale.set(1 + 0.2 * Math.min(ex, 1), cap, 1 + 0.2 * Math.min(ex, 1)); foam.position.y = RIM - 0.2 + cap / 2;
      bumps.forEach((b, i) => { const a = i * 2.4 + seed, rr = (i < 4 ? 0.04 : 0.08 + 0.17 * hash(i, seed)) * (L > 1.6 ? 0.9 : 1), k = 0.045 + 0.04 * hash(i, 3 + seed), js = 1 + 0.15 * Math.sin(f * 0.5 + i * 1.7);
        b.visible = true; const grow = Math.min(1, L * 4); const big = 1 + Math.max(0, L - 1.2) * 0.9; b.scale.setScalar(k * big * js * grow + 0.001); b.position.set(Math.cos(a) * rr * (1 + 0.3 * (big - 1)), Math.min(top, RIM + 0.02) + k * 0.5 + (L > 1.2 ? (L - 1.2) * 0.09 * (1 + 1.5 * hash(i, 5)) : 0) + 0.02 * Math.sin(f * 0.35 + i), Math.sin(a) * rr * (1 + 0.3 * (big - 1))); });
      spill.visible = sp > 0.02; spill.scale.set(0.34 + 0.9 * sp, 1, 0.34 + 0.55 * sp); spill.position.y = CT + 0.045;
      drips.forEach((d, i) => { d.visible = sp > 0.15; const h = 0.55 * sp * (0.7 + 0.3 * hash(i, 9)); d.scale.set(1, Math.max(0.01, h), 1); d.position.y = CT - 0.02 - h / 2; });
      spo.visible = spoon > 0.001; const e = Math.min(1, spoon); spo.position.y = RIM + 0.03 + (1 - e) * 0.6; spo.rotation.set(0, (1 - e) * 0.9, (1 - e) * 0.8 + (spoon >= 1 ? 0 : 0));
    } };
  };
  const pL = mkPot(PL), pM = mkPot(PM);

  // ---------- bulle de pensée : ballon, crayon, éclat ----------
  const bub = grp(BX, 3.0, 0); bub.visible = false;
  add(new THREE.CircleGeometry(1.5, 40), new THREE.MeshBasicMaterial({ color: '#fff8ec', transparent: true, opacity: 0.98, depthWrite: false }), 0, 0, -0.02, bub, NC);
  add(new THREE.RingGeometry(1.45, 1.58, 48), BAS('#271925'), 0, 0, -0.01, bub, NC);
  for (const [x, y, s] of [[-1.25, -1.65, 0.22], [-0.95, -2.05, 0.12]]) { add(new THREE.CircleGeometry(s, 16), BAS('#fff8ec'), x, y, 0, bub, NC); add(new THREE.RingGeometry(s * 0.9, s * 1.12, 16), BAS('#271925'), x, y, 0.001, bub, NC); }
  const ball = grp(-0.1, 0.1, 0.05, bub); const bs = sph(0.62, BAS('#e8433a'), 0, 0, 0, ball); bs.scale.set(1, 1.12, 1); sph(0.16, BAS('#ff8a7a'), -0.22, 0.28, 0.5, ball); add(new THREE.ConeGeometry(0.08, 0.14, 6), BAS('#c8302a'), 0, -0.72, 0, ball, NC).rotation.x = Math.PI;
  add(box(0.012, 0.7, 0.012), BAS('#271925'), 0, -1.1, 0, ball, NC);
  const pen = grp(1.6, 0.1, 0.1, bub); const pb = add(box(1.1, 0.14, 0.12), BAS('#f2c230'), 0.35, 0, 0, pen, NC); add(box(0.2, 0.15, 0.13), BAS('#e8838a'), 0.95, 0, 0, pen, NC);
  const pc = add(new THREE.ConeGeometry(0.075, 0.26, 8), BAS('#e8c8a0'), -0.34, 0, 0, pen, NC); pc.rotation.z = Math.PI / 2; add(new THREE.ConeGeometry(0.03, 0.09, 6), BAS('#271925'), -0.5, 0, 0, pen, NC).rotation.z = Math.PI / 2;
  const burst = grp(-0.1, 0.1, 0.3, bub); for (let i = 0; i < 10; i++) { const b = add(box(0.08, 0.5, 0.05), BAS(i % 2 ? '#ffe14a' : '#ff7a3a'), 0, 0.6, 0, burst, NC); const pv = new THREE.Group(); burst.add(pv); pv.rotation.z = i * 0.628; pv.add(b); }

  add(box(16, 16, 0.1), BAS('#d6e6f2'), BX, 3, -0.45, world, NC);
  const popsM = [0, 1, 2, 3, 4, 5, 6, 7].map(() => sph(0.05, M('#ffffff'), 0, -3, 0, world));
  return {
    DECK: 0, clouds: [], lights: A.lights,
    state(S, f) {
      A.state(S, f);
      pL.update(S.fl ?? 0.1, S.spillL ?? 0, f, 1, S.spL ?? 1);
      pM.update(S.fm ?? 0.0, S.spillM ?? 0, f, 7, S.spM ?? 0);
      pM.foam.visible = (S.fm ?? 0) > 0.04;
      // couvercle de Lina : sur le plan de travail, puis (S.hang 0..1) vers le crochet du rail
      const h = S.hang ?? 0, hp = [LID_L0[0] + (HOOK[0] - LID_L0[0]) * h, LID_L0[1] + (HOOK[1] - LID_L0[1]) * h + Math.sin(Math.PI * h) * 0.5, LID_L0[2] + (HOOK[2] - LID_L0[2]) * h];
      lidL.position.set(...hp); lidL.rotation.set(Math.PI / 2 * h, 0, 0.5 * Math.sin(Math.PI * h) + (h >= 1 ? 0.04 * Math.sin(f * 0.07) : 0));
      lidL.position.y += h >= 1 ? 0 : 0;
      // couvercle de Maxime : sur sa casserole, tremble, saute, retombe sur le plan de travail
      const L = S.lidM ?? { t: -1, rat: 0 };
      if (L.t < 0) { lidM.position.set(PM, RIM + 0.03 + (L.rat || 0) * (0.012 + 0.012 * Math.sin(f * 1.9)), ZC); lidM.rotation.set((L.rat || 0) * 0.03 * Math.sin(f * 2.3), 0, (L.rat || 0) * 0.03 * Math.sin(f * 1.7)); }
      else { const t = Math.min(1, L.t); lidM.position.set(PM + 1.1 * t, t < 1 ? RIM + 0.03 + 1.4 * 4 * t * (1 - t) * (1 - 0.4 * t) - (CT + 0.03 - RIM - 0.03 + 0.0) * 0 : CT + 0.03 + 0.02 * Math.sin(f * 2) * 0, ZC + 0.15 * t); lidM.rotation.set(t * 5.2, t * 3, t * 2.2);
        if (t >= 1) { lidM.position.y = CT + 0.03; lidM.rotation.set(0.04, 0, 0.06); } else lidM.position.y = Math.max(CT + 0.03, lidM.position.y - 0.34 * t); }
      // éclats de bulles qui éclatent au contact du bois
      popsM.forEach((p, i) => { const t = ((f * 0.07 + i * 0.13) % 1); p.visible = !!S.pops; if (!S.pops) return; const a = i * 0.9 + 1, k = Math.sin(Math.PI * t); p.scale.setScalar(0.5 + 1.8 * t * (1 - t)); p.position.set(PL + Math.cos(a) * 0.1 * (0.5 + t * 2.5) + (i % 3 - 1) * 0.1, RIM + 0.06 + 0.2 * t - 0.04 * t * t * 4, ZC + Math.sin(a) * 0.12 * (0.5 + t * 2)); p.scale.multiplyScalar(k > 0.05 ? 1 : 0.01); });
      // bulle de pensée
      const B = S.bub; bub.visible = !!B;
      if (B) { bub.scale.setScalar(B.s * (B.pop ?? 1)); const t = B.t, e = t < 0.6 ? Math.min(1, t / 0.6) : 1, e2 = e * e * (3 - 2 * e);
        pen.position.set(1.6 - 1.0 * e2 + (t > 0.62 ? 0.5 * Math.min(1, (t - 0.62) * 3) : 0), 0.1 + 0.05 * Math.sin(t * 30) * (t < 0.6 ? 1 : 0), 0.1); pen.rotation.z = 0.04;
        ball.visible = t < 0.62; ball.scale.setScalar(1 + (t > 0.5 ? 0.12 * Math.sin((t - 0.5) * 60) : 0)); burst.visible = t >= 0.6 && t < 0.9; burst.scale.setScalar(0.4 + 1.6 * Math.min(1, (t - 0.6) * 4)); }
    },
    onLight() {},
  };
}
