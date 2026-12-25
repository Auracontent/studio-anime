// Monde de « Une clochette au bonnet de son petit frère » (Vie quotidienne, marché de Noël du soir).
// Place enneigée (engine/library/exterieur.js, style 'noel') centrée en (0,0,0) ; étal de marrons chauds en STALL (Léo s'y cache derrière le comptoir) ;
// deux autres étals pour remplir ; salon (téléphone sous un coussin) en x = 300 ; 3 clochettes dorées (chapeau de Léo, écharpe de Léo, écharpe de Théo)
// et des ondes sonores (anneaux dorés qui s'étendent) pilotés par S : S.bells[i] = { x, y, z, sw (rad), s (échelle) }, S.ring = { x, y, z, t, R, a }, S.ring2, S.pillow (0..1).
import { loadModels } from '../models.js';
import { buildExterieur } from '../library/exterieur.js';
import { buildInterieur } from '../library/interieur.js';
export const STALL = [3.4, 0, -2.6];
export const SALON = [300, 0, 0];
export const PHONE = [300 - 2.6, 0.5, 0.9];
export async function buildWorld(ctx) {
  const { THREE, P, world, add, box, toon } = ctx;
  const MK = await loadModels(ctx), NC = { cast: false };
  const V = buildExterieur(ctx, MK, { style: 'noel', at: [0, 0, 0], seed: 412, enseignes: ['BOULANGERIE', 'LIBRAIRIE', 'CAFÉ', 'FLEURISTE', 'JOUETS'] });
  const SA = buildInterieur(ctx, MK, { style: 'salon', at: SALON, seed: 9, dehors: 'nuit' });
  const M = (c, o = {}) => toon({ color: c, ...o }), BAS = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, fog: false, ...o });
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const grp = (x, y, z, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const sign = (t, bg, fg) => P.tex(cv(512, 128, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = fg; g.font = `900 ${t.length > 12 ? 52 : 64}px Montserrat, "DejaVu Sans", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, w / 2, h / 2 + 4); }), 1, 1);
  // ---------- étals en bois ----------
  const stall = (x, z, c1, c2, text, o = {}) => {
    const g = grp(x, 0, z), W = o.w ?? 2.8;
    add(box(W, 0.95, 0.9), M('#8a5a34'), 0, 0.475, 0, g, NC); add(box(W + 0.15, 0.08, 1.05), M('#c89a62'), 0, 0.97, 0, g, NC);
    for (const s of [-1, 1]) add(box(0.12, 2.5, 0.12), M('#5a3a22'), s * (W / 2 - 0.05), 1.25, -0.4, g, NC);
    add(box(W, 2.3, 0.1), M('#6a4428'), 0, 1.15, -0.9, g, NC);
    const aT = P.tex(cv(256, 64, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? c1 : c2; c.fillRect(i * 32, 0, 32, h); } }), 1, 1);
    const roof = add(box(W + 0.5, 0.12, 1.7), toon({ map: aT }), 0, 2.45, -0.15, g, NC); roof.rotation.x = 0.16;
    add(box(W + 0.5, 0.1, 1.7), M('#f4f8ff'), 0, 2.58, -0.18, g, { cast: false }).rotation.x = 0.16;
    const sg = add(new THREE.PlaneGeometry(1.9, 0.5), new THREE.MeshBasicMaterial({ map: sign(text, '#fff4e0', '#8a2a1a') }), 0, 2.08, 0.5, g, NC);
    for (let i = 0; i < 9; i++) add(new THREE.SphereGeometry(0.07, 6, 5), BAS(['#ffe08a', '#ffb060', '#fff2c0'][i % 3]), -W / 2 + 0.2 + i * (W - 0.4) / 8, 2.34 - 0.06 * Math.sin(i / 8 * Math.PI), 0.82, g, NC);
    if (o.light) { const L = new THREE.PointLight('#ffb060', 5, 8, 2); L.position.set(0, 1.6, 0.8); g.add(L); }
    return g;
  };
  for (const [x, z, a, b, t] of [[-5.2, -3.0, '#2f8f94', '#fff4e0', 'CHOCOLAT CHAUD'], [-9.0, -1.2, '#3a6ad8', '#fff4e0', 'JOUETS'], [9.0, -2.0, '#7a4ac8', '#fff4e0', 'VIN CHAUD']]) {
    const g = stall(x, z, a, b, t);
    for (let i = 0; i < 6; i++) add(new THREE.CylinderGeometry(0.1, 0.1, 0.22, 8), M(['#e8483a', '#ffd23a', '#fff4e0', '#2f8f94'][i % 4]), -0.9 + i * 0.36, 1.1, 0.05, g, NC);
  }
  // l'étal des marrons chauds : braséro, marrons, sacs en papier, fumée (envAt)
  const st = stall(STALL[0], STALL[2], '#d8321f', '#fff4e0', 'MARRONS CHAUDS', { light: true });
  { const br = grp(-0.7, 1.0, 0.0, st); add(new THREE.CylinderGeometry(0.34, 0.28, 0.36, 12), M('#3a3a42'), 0, 0.18, 0, br, NC);
    add(new THREE.CylinderGeometry(0.3, 0.3, 0.04, 12), BAS('#ff7a20'), 0, 0.38, 0, br, NC);
    for (let i = 0; i < 12; i++) add(new THREE.SphereGeometry(0.06, 6, 5), M('#7a3a1a'), Math.cos(i * 2.2) * 0.2, 0.43, Math.sin(i * 2.2) * 0.2, br, NC);
    for (let i = 0; i < 4; i++) add(new THREE.ConeGeometry(0.1, 0.28, 6), M('#e8d8b0'), 0.8 + i * 0.28, 1.12, 0.22, st, NC).rotation.z = 0.1 * i;
    for (let i = 0; i < 4; i++) add(new THREE.SphereGeometry(0.06, 6, 5), M('#7a3a1a'), 0.7 + i * 0.07, 1.04, 0.1 - 0.05 * i, st, NC); }
  MK.put('donjon/barrel_small', STALL[0] + 1.9, 0, STALL[2] + 0.6, { s: 0.8 }); MK.put('donjon/box_small', STALL[0] - 1.9, 0, STALL[2] + 0.5, { s: 0.8 });
  // ---------- clochettes dorées ----------
  const bellG = () => {
    const root = grp(0, 0, 0), piv = grp(0, 0, 0, root);
    const prof = [[0.001, 0.14], [0.05, 0.13], [0.09, 0.1], [0.115, 0.04], [0.13, -0.01], [0.14, -0.04], [0.001, -0.04]].map(([r, y]) => new THREE.Vector2(r, y));
    const body = add(new THREE.LatheGeometry(prof, 18), M('#f2b620'), 0, -0.1, 0, piv); body.material.side = THREE.DoubleSide;
    add(new THREE.TorusGeometry(0.14, 0.018, 6, 18), M('#d89a10'), 0, -0.14, 0, piv, NC).rotation.x = Math.PI / 2;
    add(new THREE.SphereGeometry(0.035, 8, 6), M('#8a5a10'), 0, -0.18, 0, piv, NC);
    add(new THREE.TorusGeometry(0.035, 0.01, 6, 10), M('#d89a10'), 0, 0.07, 0, piv, NC);
    add(new THREE.SphereGeometry(0.05, 8, 6), BAS('#fff2a0'), 0, -0.04, 0.12, piv, NC);   // reflet
    root.visible = false; return { root, piv };
  };
  const bells = [bellG(), bellG(), bellG()];
  // ---------- ondes sonores ----------
  const mkRings = (n = 4) => { const g = grp(0, 0, 0); g.visible = false; const rs = []; for (let i = 0; i < n; i++) { const m = add(new THREE.TorusGeometry(1, 0.012, 6, 64), new THREE.MeshBasicMaterial({ color: '#ffe27a', transparent: true, opacity: 0.8, depthWrite: false, fog: false }), 0, 0, 0, g, NC); m.rotation.x = Math.PI / 2; m.userData.ndSkip = true; rs.push(m); } return { g, rs }; };
  const RING = mkRings(4), RING2 = mkRings(3);
  // ---------- salon : le téléphone sous un coussin ----------
  const ph = add(box(0.16, 0.02, 0.3), BAS('#9be8ff'), PHONE[0], 0.47, PHONE[2], world, NC);
  const pil = SA.put('meubles/pillow_A', -2.6, 0.9, { y: 0.43, s: 1.2, yaw: 10 }); const pil0 = pil.position.clone();
  const setRings = (R, S, scale) => { if (!S) { R.g.visible = false; return; } R.g.visible = true; R.g.position.set(S.x, S.y, S.z); R.rs.forEach((m, i) => { const t = ((S.t + i / R.rs.length) % 1), r = Math.max(0.02, t * S.R); m.scale.set(r, r, 1); m.material.opacity = (1 - t) * (S.a ?? 0.8); }); };
  return {
    DECK: 0, clouds: V.clouds,
    state(S, f) {
      V.state(S, f); SA.state({ lampes: 1 }, f);
      (S.bells || []).forEach((b, i) => { const o = bells[i]; o.root.visible = !!b && b.s > 0.01; if (b) { o.root.position.set(b.x, b.y, b.z); o.root.scale.setScalar(b.s); o.piv.rotation.z = b.sw; o.piv.rotation.x = b.sx || 0; } });
      setRings(RING, S.ring); setRings(RING2, S.ring2);
      const k = S.pillow || 0; pil.position.set(pil0.x + 0.1 * k, pil0.y + 0.3 * k, pil0.z - 0.25 * k); pil.rotation.z = 0.9 * k;
      ph.material.color.set(S.phoneOn ? '#c8f4ff' : '#4a7a90');
    },
    onLight() {},
  };
}
