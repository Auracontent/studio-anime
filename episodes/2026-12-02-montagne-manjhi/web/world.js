// Monde de « L'homme qui a percé une montagne » : la falaise et le village de terre (x = 0, accroche + récit + boucle), la carte vue d'en haut (x = 300),
// la goutte d'eau sur la pierre (x = 600). Objets animés par worldAt : niche qui grandit, burin + marteau, gravats, bouchon qui s'effondre, chemin de la carte,
// charrette + bœuf qui s'éloignent, goutte qui creuse la pierre.
import { loadModels } from '../models.js';
import { buildMontagne } from '../library/montagne.js';
export const DROP_AT = [600, 0, -3];
export async function buildWorld(ctx) {
  const { THREE, world, add, box, toon } = ctx;
  const MK = await loadModels(ctx);
  const V = buildMontagne(ctx, MK, { at: [0, 0, 0], seed: 3 });
  const M = (c) => toon({ color: c }), BM = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o }), NC = { cast: false };

  // ---------- charrette + bœuf ----------
  const cart = new THREE.Group(); world.add(cart); cart.visible = false;
  add(box(2.6, 0.14, 1.5), M('#9a6a3e'), 0, 0.85, 0, cart);
  for (const z of [-0.72, 0.72]) add(box(2.6, 0.45, 0.08), M('#b87a44'), 0, 1.1, z, cart);
  add(box(0.08, 0.45, 1.5), M('#b87a44'), -1.28, 1.1, 0, cart);
  add(box(1.5, 0.7, 1.1), M('#e8483a'), -0.4, 1.35, 0, cart);                       // un ballot de tissu rouge sur la charrette
  add(box(3.0, 0.08, 0.1), M('#7a4a2a'), 2.2, 0.8, -0.5, cart); add(box(3.0, 0.08, 0.1), M('#7a4a2a'), 2.2, 0.8, 0.5, cart);   // timon
  const wheels = []; for (const z of [-0.85, 0.85]) { const w = new THREE.Group(); w.position.set(0, 0.62, z); cart.add(w); add(new THREE.CylinderGeometry(0.62, 0.62, 0.1, 14), M('#7a4a2a'), 0, 0, 0, w).rotation.x = Math.PI / 2;
    for (let i = 0; i < 4; i++) { const sp = add(box(1.2, 0.12, 0.14), M('#c8a060'), 0, 0, 0, w); sp.rotation.z = (i * Math.PI) / 4; } wheels.push(w); }
  const ox = new THREE.Group(); ox.position.set(3.9, 0, 0); cart.add(ox);
  add(new THREE.SphereGeometry(0.62, 12, 9), M('#f2eadc'), 0, 1.15, 0, ox).scale.set(1.5, 0.95, 0.85);
  add(new THREE.SphereGeometry(0.34, 10, 8), M('#e6dcc8'), 1.05, 1.35, 0, ox);
  add(new THREE.SphereGeometry(0.2, 8, 6), M('#d8c8b0'), 1.4, 1.22, 0, ox);
  for (const z of [-0.2, 0.2]) { const h = add(new THREE.ConeGeometry(0.07, 0.4, 6), M('#3a2a30'), 1.0, 1.7, z * 1.6, ox); h.rotation.x = z * 1.5; }
  add(new THREE.SphereGeometry(0.25, 8, 6), M('#f2eadc'), 0.3, 1.75, 0, ox).scale.set(1.2, 0.8, 0.8);   // bosse
  const legs = []; for (const [x, z] of [[-0.5, -0.3], [-0.5, 0.3], [0.5, -0.3], [0.5, 0.3]]) { const l = add(new THREE.CylinderGeometry(0.1, 0.08, 0.8, 6), M('#d8c8b0'), x, 0.4, z, ox); legs.push(l); }

  // ---------- la goutte d'eau sur la pierre ----------
  const dg = new THREE.Group(); dg.position.set(...DROP_AT); world.add(dg); dg.visible = false;
  const stone = add(new THREE.SphereGeometry(1, 16, 10), M('#e0c8a4'), 0, 0.2, 0, dg); stone.scale.set(1.5, 0.62, 1.1);
  add(new THREE.SphereGeometry(1, 12, 8), M('#a8927c'), -0.9, 0.12, 0.2, dg).scale.set(0.5, 0.3, 0.4);
  const hollow = add(new THREE.CircleGeometry(0.5, 24), BM('#3a2a34'), 0, 0.83, 0, dg, NC); hollow.rotation.x = -Math.PI / 2;
  const ring = add(new THREE.RingGeometry(0.4, 0.5, 24), BM('#e8faff', { transparent: true, opacity: 0.8 }), 0, 0.84, 0, dg, NC); ring.rotation.x = -Math.PI / 2;
  const drop = add(new THREE.SphereGeometry(0.1, 10, 8), M('#4fb4e8'), 0, 3, 0, dg); drop.scale.set(0.8, 1.25, 0.8);

  // ---------- jarre qui tombe (la femme tombe : on ne la montre pas, on voit la jarre) ----------
  const jar = new THREE.Group(); world.add(jar); jar.visible = false;
  add(new THREE.SphereGeometry(0.3, 12, 9), M('#c8643a'), 0, 0.3, 0, jar).scale.set(1, 1.05, 1); add(new THREE.CylinderGeometry(0.15, 0.21, 0.16, 9), M('#c8643a'), 0, 0.64, 0, jar);
  const shards = []; for (let i = 0; i < 7; i++) { const m = add(new THREE.DodecahedronGeometry(0.1 + 0.03 * (i % 3), 0), M('#c8643a'), 0, 0.05, 0, world, NC); m.visible = false; shards.push(m); }

  const state = (S, f) => {
    V.state(S, f);
    jar.visible = !!S.jar; if (S.jar) { const j = S.jar; jar.position.set(j.x, j.y, j.z); jar.rotation.set(j.rx ?? 0, 0, j.rz ?? 0); }
    shards.forEach((m, i) => { m.visible = !!S.shards; if (S.shards) { const a = i * 0.9 + 0.3, d = (0.25 + 0.12 * i) * Math.min(1, S.shards.k * 3); m.position.set(S.shards.x + Math.cos(a) * d, 0.06 + 0.05 * Math.sin(i), S.shards.z + Math.sin(a) * d * 0.6); m.rotation.set(i, i * 2, 0); } });
    cart.visible = !!S.cart;
    if (S.cart) { const c = S.cart; cart.position.set(c.x, 0, c.z); cart.rotation.y = c.yaw ?? 0; wheels.forEach((w) => { w.rotation.z = -(c.spin ?? 0); });
      legs.forEach((l, i) => { l.rotation.z = 0.35 * Math.sin((c.spin ?? 0) * 1.2 + (i % 2) * 3.14); }); }
    dg.visible = !!S.drop;
    if (S.drop) { const { k, t } = S.drop, fall = Math.min(1, t / 0.6); hollow.scale.set(0.15 + 1.1 * k, 0.15 + 1.1 * k, 1);
      drop.visible = t < 0.6; drop.position.y = 0.95 + 2.6 * (1 - fall * fall);
      ring.visible = t >= 0.6; const rt = (t - 0.6) / 0.4; ring.scale.setScalar(0.25 + 1.2 * rt * (0.3 + k)); ring.material.opacity = 0.85 * (1 - rt); }
  };
  return { DECK: 0, clouds: [], state, onLight: () => {} };
}
