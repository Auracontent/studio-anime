// Monde de « La baguette sur la grille » (Vie quotidienne, boulangerie) : fournil + rue (library/fournil.js) + ajouts maison.
// Rue (x = 40) : grille en fer devant la vitrine gauche de la boulangerie (GRX, GRZ), baguette qui fume accrochée à un crochet (S.bag : 0 absente, 1 accrochée ; S.swing),
// sac en papier (S.sac : 0 absent, 1 avec baguette, 2 vide + tournevis rouge qui dépasse), ardoise à la craie (S.chalk 0..1 : « Restaurant des fantômes »), croissant sur l'étal (S.crois 0/1).
// Fournil : plaques de pains du mariage sur le pétrin (S.trays 0 cachées / 1 crues .. gold 0..1), tournevis rouge de l'ouvrier près du four (S.drv : [x, y, z, roll] ou absent).
import { buildFournil, STREET } from '../library/fournil.js';
export const SX = STREET[0], SZ = -4.5, GRX = SX - 1.9, GRZ = SZ + 0.38;
export async function buildWorld(ctx) {
  const { THREE, P, world, add, box, toon } = ctx;
  const W = await buildFournil(ctx, { seed: 3011 });
  const NC = { cast: false }, M = (c) => toon({ color: c });
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const grp = (x, y, z, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  // ---------- la grille ----------
  const iron = M('#2e2630'), G = grp(GRX, 0, GRZ);
  for (const y of [0.78, 1.5, 2.3]) add(box(2.3, 0.07, 0.07), iron, 0, y, 0, G);
  for (let i = 0; i <= 14; i++) add(box(0.045, 1.56, 0.045), iron, -1.05 + i * 0.15, 1.54, 0, G, NC);
  for (const x of [-1.15, 1.15]) add(box(0.09, 1.7, 0.09), iron, x, 1.5, 0, G);
  for (let i = 0; i < 5; i++) { const r = add(new THREE.SphereGeometry(0.06, 6, 5), iron, -1.05 + i * 0.525, 2.36, 0, G, NC); r.scale.set(1, 1.3, 1); }
  // crochet + baguette (pivot en haut : se balance)
  add(new THREE.TorusGeometry(0.09, 0.02, 6, 12, Math.PI * 1.4), iron, -0.25, 2.2, 0.05, G, NC);
  const bagPv = grp(-0.25, 2.18, 0.1, G), bagM = M('#d9963f'), bagPale = M('#efe0bc');
  const bag = add(new THREE.CylinderGeometry(0.1, 0.1, 1.15, 10), bagM, 0, -0.62, 0, bagPv); bag.rotation.z = 0.0;
  for (let i = 0; i < 5; i++) { const c = add(box(0.06, 0.02, 0.2), M('#f2cf86'), 0.0, -0.22 - i * 0.2, 0.07, bagPv, NC); c.rotation.z = 0.6; c.rotation.x = -0.3; }
  for (const e of [-1, 1]) { const t = add(new THREE.SphereGeometry(0.1, 8, 6), bagM, 0, -0.62 + e * 0.575, 0, bagPv, NC); t.scale.set(1, 0.5, 1); }
  // sac en papier sur un deuxième crochet
  const sacPv = grp(0.55, 2.05, 0.1, G);
  add(box(0.42, 0.62, 0.22), M('#c9a26a'), 0, -0.34, 0, sacPv); add(box(0.44, 0.08, 0.24), M('#b68e55'), 0, -0.05, 0, sacPv, NC);
  const sacBag = add(new THREE.CylinderGeometry(0.08, 0.08, 0.8, 10), bagM, 0.05, 0.06, 0.02, sacPv, NC); sacBag.rotation.z = -0.25;
  // tournevis rouge qui dépasse du sac (le PLANT)
  const drvS = grp(-0.08, 0.0, 0.0, sacPv); drvS.rotation.z = 0.22;
  add(new THREE.CylinderGeometry(0.05, 0.05, 0.3, 10), M('#d8262c'), 0, 0.2, 0.0, drvS, NC); add(new THREE.CylinderGeometry(0.018, 0.018, 0.28, 8), M('#c9ccd4'), 0, 0.5, 0, drvS, NC);
  add(new THREE.CylinderGeometry(0.054, 0.054, 0.05, 10), M('#7a1014'), 0, 0.06, 0, drvS, NC);
  // ardoise à la craie
  const sl = cv(1024, 256, () => {}), sg = sl.getContext('2d'), st = new THREE.CanvasTexture(sl); st.colorSpace = THREE.SRGBColorSpace; let sk = -1;
  const drawSlate = (p) => { const k = Math.round(p * 40); if (k === sk) return; sk = k; sg.fillStyle = '#26323a'; sg.fillRect(0, 0, 1024, 256); sg.strokeStyle = '#8a6a44'; sg.lineWidth = 18; sg.strokeRect(0, 0, 1024, 256);
    const txt = 'Restaurant des fantômes'; sg.font = '700 86px "Comic Sans MS", Montserrat, Arial'; sg.fillStyle = 'rgba(248,246,236,0.92)'; sg.textBaseline = 'middle'; sg.save(); sg.beginPath(); sg.rect(0, 0, 40 + 960 * p, 256); sg.clip(); sg.fillText(txt, 40, 135); sg.restore(); st.needsUpdate = true; };
  const slate = add(new THREE.PlaneGeometry(1.7, 0.42), new THREE.MeshBasicMaterial({ map: st, fog: false }), 0, 1.15, 0.07, G, NC); drawSlate(0);
  // croissant sur l'étal de droite
  const cro = grp(SX + 1.55, 0.92, SZ + 0.3); for (let i = -2; i <= 2; i++) { const s = add(new THREE.SphereGeometry(0.12 - Math.abs(i) * 0.02, 8, 6), M('#e0a040'), i * 0.1, 0.0, Math.abs(i) * 0.03, cro, NC); s.scale.set(1, 0.9, 1.1); }
  cro.scale.setScalar(1.1);
  // ---------- fournil : plaques de pains + tournevis rouge ----------
  const trays = grp(0.8, 1.0, -2.9), rawM = M('#f0e2c0');
  for (let t = 0; t < 2; t++) { add(box(1.15, 0.03, 0.9), M('#8a8a94'), -0.62 + t * 1.24, 0.0, 0, trays, NC); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const b = add(new THREE.SphereGeometry(0.13, 8, 6), rawM, -1.0 + t * 1.24 + i * 0.25, 0.09, -0.27 + j * 0.27, trays, NC); b.scale.set(1, 0.7, 1); } }
  const drv = grp(0, 0, 0); drv.visible = false; drv.rotation.z = -0.5;
  add(new THREE.CylinderGeometry(0.05, 0.05, 0.3, 10), M('#d8262c'), 0, 0.15, 0, drv, NC); add(new THREE.CylinderGeometry(0.018, 0.018, 0.34, 8), M('#c9ccd4'), 0, 0.47, 0, drv, NC); add(new THREE.CylinderGeometry(0.054, 0.054, 0.05, 10), M('#7a1014'), 0, 0.01, 0, drv, NC);
  const base = W.state;
  const state = (S, f) => {
    base(S, f);
    const bg = S.bag ?? 1; bagPv.visible = bg > 0; bagPv.rotation.z = (S.swing ?? 0) * Math.sin(f * 0.22) + 0.02; bagPv.rotation.x = (S.swing ?? 0) * 0.3 * Math.cos(f * 0.19);
    const sc = S.sac ?? 0; sacPv.visible = sc > 0; sacBag.visible = sc === 1; drvS.visible = sc >= 2; sacPv.rotation.z = 0.03 * Math.sin(f * 0.13);
    slate.visible = (S.chalk ?? 0) > 0.001 || (S.slate ?? 0) > 0; drawSlate(S.chalk ?? 0); cro.visible = !!S.crois;
    const tr = S.trays; trays.visible = !!tr; if (tr) rawM.color.set('#f0e2c0').lerp(new THREE.Color('#c9803a'), tr.gold ?? 0);
    drv.visible = !!S.drv; if (S.drv) { drv.position.set(S.drv[0], S.drv[1], S.drv[2]); drv.rotation.z = S.drv[3] ?? -0.5; }
  };
  return { ...W, state };
}
