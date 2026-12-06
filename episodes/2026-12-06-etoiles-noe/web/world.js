// Monde de « Les étoiles de Noé » (fiction du quotidien) : une seule pièce, la salle des fêtes de l'école (interieur.js 'salle').
//  x -6..6, mur du fond z = -4,5 (rideau rouge), estrade z -4,4..-2,3 (sol à y = 0,42), marches z -2,3..-1,8, chaises z 1,7 / 2,7 / 3,7 (allée centrale |x| < 1).
//  Objets animés par S : stars (nombre d'étoiles collées), glow (0..1 : elles brillent), torch (lampe de poche jaune sur sa caisse) + beam, sign (pancarte), garland / lift / gon (guirlande), cord (gros fils), lampes.
import { loadModels } from '../models.js';
import { buildInterieur } from '../library/interieur.js';
export const STAGE_Y = 0.42;
export const STARS = [[-2.0, 3.25, 20], [-1.35, 3.1, 70], [-0.7, 2.75, 10], [-0.05, 2.35, 55], [-0.45, 1.85, 30], [-0.95, 1.4, 80], [-0.65, 0.85, 15], [-0.95, 0.3, 60],
  [-1.25, -0.3, 25], [-1.0, -0.85, 75], [-0.7, -1.3, 40], [-0.45, -1.62, 5], [-2.7, 2.2, 35], [-2.05, 2.2, 65], [2.5, 3.2, 12], [3.2, 2.2, 50]];   // [x, z, rotation°]
export const CRATE = [-3.55, STAGE_Y, -3.25], TORCH_ON = [-3.55, STAGE_Y + 0.68, -3.1];
export const GAR = { x0: -5.6, x1: 5.6, z: -0.6 };
export async function buildWorld(ctx) {
  const { THREE, P, world, add, box, toon } = ctx;
  const MK = await loadModels(ctx), NC = { cast: false };
  const M = (c) => toon({ color: c }), BASIC = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, fog: false, ...o });
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const grp = (x, y, z, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const cyl = (rt, rb, h, mat, x, y, z, parent, seg = 14) => add(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z, parent, NC);
  const ball = (rad, mat, x, y, z, parent) => add(new THREE.SphereGeometry(rad, 10, 8), mat, x, y, z, parent, NC);
  const col = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t);

  // =================================================================== la salle
  const A = buildInterieur(ctx, MK, { style: 'salle', at: [0, 0, 0], seed: 1206, w: 12, d: 9 });
  // un peu plus d'objets dans le champ : plantes, livres, panneaux de décor derrière les chaises
  MK.put('meubles/cactus_small_A', -5.2, 0, 4.0, { s: 1.2 }); MK.put('meubles/lamp_standing', 5.3, 0, 0.2, { s: 0.9 }); MK.put('meubles/lamp_standing', -5.3, 0, 0.9, { s: 0.9 });
  MK.put('donjon/box_stacked', 5.0, 0, 4.1, { s: 0.35, yaw: -20 }); MK.put('meubles/pillow_A', 4.9, 0.0, 3.2, { s: 1.0 });

  // =================================================================== les étoiles au sol
  const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 0.085 : 0.2; sh[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr); }
  const starG = new THREE.ExtrudeGeometry(sh, { depth: 0.025, bevelEnabled: false });
  const starMats = [];
  const haloT = cv(128, 128, (c) => { const gr = c.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, 'rgba(255,245,150,0.95)'); gr.addColorStop(0.45, 'rgba(255,225,90,0.45)'); gr.addColorStop(1, 'rgba(255,220,80,0)'); c.fillStyle = gr; c.fillRect(0, 0, 128, 128); });
  const haloM = new THREE.MeshBasicMaterial({ map: P.tex(haloT), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, opacity: 0 });
  const stars = STARS.map(([x, z, rot]) => {
    const g = grp(x, 0.012, z), m = new THREE.MeshBasicMaterial({ color: '#f0c020', fog: false }); starMats.push(m);
    const mesh = add(starG, m, 0, 0, 0, g, NC); mesh.rotation.x = -Math.PI / 2; g.rotation.y = (rot * Math.PI) / 180;
    // contour prune sous l'étoile (une étoile un peu plus grande, plate, sombre)
    const o = add(starG, BASIC('#271925'), 0, -0.004, 0, g, NC); o.rotation.x = -Math.PI / 2; o.scale.set(1.28, 1.28, 0.6);
    const h = add(new THREE.PlaneGeometry(1.0, 1.0), haloM, 0, 0.02, 0, g, NC); h.rotation.x = -Math.PI / 2; h.userData.ndSkip = true; h.renderOrder = 2;
    g.visible = false; return g;
  });

  // =================================================================== la lampe de poche jaune (le plant) sur sa caisse, derrière le rideau
  MK.put('donjon/box_small', CRATE[0], CRATE[1], CRATE[2], { s: 0.7, yaw: 8 });
  MK.put('donjon/crates_stacked', -4.5, STAGE_Y, -3.6, { s: 0.7, yaw: 15 }); MK.put('donjon/barrel_small', -2.5, STAGE_Y, -3.9, { s: 0.8 });
  const torch = grp(0, 0, 0), tb = grp(0, 0, 0, torch); tb.scale.setScalar(1.4);
  cyl(0.05, 0.05, 0.24, M('#f2c230'), 0, 0.0, 0, tb, 12); cyl(0.095, 0.05, 0.1, M('#d9a020'), 0, 0.17, 0, tb, 12);
  const glass = cyl(0.082, 0.082, 0.02, BASIC('#fff6c0'), 0, 0.225, 0, tb, 12); cyl(0.052, 0.052, 0.03, M('#d23a32'), 0.0, 0.0, 0.052, tb, 8).rotation.x = Math.PI / 2;
  const beamM = new THREE.MeshBasicMaterial({ color: '#fff0a0', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide });
  const beam = add(new THREE.CylinderGeometry(0.1, 0.55, 2.4, 20, 1, true), beamM, 0, 0.23 + 1.2, 0, tb, NC); beam.userData.ndSkip = true; beam.renderOrder = 3;
  torch.visible = false;

  // =================================================================== pancarte sur pied (« voie lactée en travaux »)
  const signT = cv(512, 256, (x, w, h) => {
    x.fillStyle = '#f6e6c0'; x.fillRect(0, 0, w, h); x.fillStyle = '#e8872a'; for (let i = -2; i < 14; i++) { x.beginPath(); x.moveTo(i * 44, 0); x.lineTo(i * 44 + 22, 0); x.lineTo(i * 44 + 22 - 40, 28); x.lineTo(i * 44 - 40, 28); x.fill(); x.beginPath(); x.moveTo(i * 44, h); x.lineTo(i * 44 + 22, h); x.lineTo(i * 44 + 22 + 40, h - 28); x.lineTo(i * 44 + 40, h - 28); x.fill(); }
    x.fillStyle = '#271925'; x.textAlign = 'center'; x.font = 'bold 44px sans-serif'; x.fillText('ATTENTION,', w / 2, 90); x.font = 'bold 50px sans-serif'; x.fillText('VOIE LACTÉE', w / 2, 150); x.font = 'bold 44px sans-serif'; x.fillText('EN TRAVAUX !', w / 2, 206);
    x.strokeStyle = '#271925'; x.lineWidth = 10; x.strokeRect(5, 5, w - 10, h - 10);
  });
  const sign = grp(2.6, 0, 0.5);
  for (const sx of [-0.95, 0.95]) cyl(0.04, 0.05, 1.9, M('#7a4a2a'), sx, 0.95, 0, sign, 6);
  add(box(2.0, 1.0, 0.07), toon({ map: P.tex(signT) }), 0, 1.5, 0.03, sign, NC); sign.visible = false;

  // =================================================================== guirlande de 200 ampoules (3 guirlandes de 20 ampoules visibles) + gros fils
  const BULB = ['#ff4a3a', '#ffd23a', '#4ab0ff', '#5ad86a', '#ff8ad8'];
  const bulbMats = BULB.map((c) => BASIC(c));
  const lines = [[-0.6, 3.3, 2.95], [-2.0, 3.45, 3.05], [0.9, 3.2, 2.85]];   // [z, y bout, y milieu]
  const bulbs = []; lines.forEach(([z, ye, ym], li) => {
    for (let i = 0; i < 24; i++) { const t = i / 23, x = GAR.x0 + (GAR.x1 - GAR.x0) * t, yh = ye - (ye - ym) * Math.sin(Math.PI * t);
      const b = ball(0.085, bulbMats[(i + li) % 5], x, yh, z, world); b.userData = { t, x, yh, z, li, i }; bulbs.push(b); }
  });
  const wire = new THREE.MeshBasicMaterial({ color: '#271925' });
  lines.forEach(([z, ye, ym]) => { for (let i = 0; i < 23; i++) { const t0 = i / 23, t1 = (i + 1) / 23, p = (t) => [GAR.x0 + (GAR.x1 - GAR.x0) * t, ye - (ye - ym) * Math.sin(Math.PI * t)]; const [xa, ya] = p(t0), [xb, yb] = p(t1);
    const s = cyl(0.012, 0.012, Math.hypot(xb - xa, yb - ya), wire, (xa + xb) / 2, (ya + yb) / 2, z, world, 4); s.rotation.z = Math.atan2(yb - ya, xb - xa) - Math.PI / 2; s.userData.wire = true; bulbs.push(s); s.userData.t = t0; s.userData.li = 9; } });
  const cordPts = [[5.8, 0.045, 1.3], [4.7, 0.045, 1.7], [3.6, 0.045, 1.0], [2.5, 0.045, 1.55], [1.5, 0.045, 0.9], [0.7, 0.045, 1.35], [-0.3, 0.045, 0.8]];
  const cord = grp(0, 0, 0); cord.visible = false;
  for (let i = 0; i < cordPts.length - 1; i++) { const [xa, , za] = cordPts[i], [xb, , zb] = cordPts[i + 1]; const sg = grp((xa + xb) / 2, 0.05, (za + zb) / 2, cord); sg.rotation.y = -Math.atan2(zb - za, xb - xa);
    const c = cyl(0.05, 0.05, Math.hypot(xb - xa, zb - za), M(i % 2 ? '#e8872a' : '#3a2a30'), 0, 0, 0, sg, 8); c.rotation.z = Math.PI / 2; ball(0.05, M('#3a2a30'), -Math.hypot(xb - xa, zb - za) / 2, 0, 0, sg); }
  const plug = add(box(0.3, 0.2, 0.2), M('#f4f0e6'), 5.85, 0.1, 1.3, cord, NC);

  // éponge jaune (explication) : S.sponge = [x, y, z, écrasement 0..1, pop 0..1]
  const spT = cv(128, 128, (x, wd, h) => { x.fillStyle = '#f2c230'; x.fillRect(0, 0, wd, h); for (let k = 0; k < 26; k++) { x.fillStyle = k % 3 ? '#c8961c' : '#ffe27a'; x.beginPath(); x.arc((k * 47) % wd, (k * 71) % h, 4 + (k % 4) * 2, 0, 7); x.fill(); } });
  const sponge = grp(0, 0, 0); add(box(0.3, 0.18, 0.2), toon({ map: P.tex(spT) }), 0, 0, 0, sponge, NC); add(box(0.3, 0.04, 0.2), M('#3fae5a'), 0, -0.1, 0, sponge, NC); sponge.visible = false;
  const ST = (S = {}, f = 0) => {
    A.state(S, f);
    // étoiles
    const n = S.stars ?? 0, glow = clamp(S.glow ?? 0);
    stars.forEach((g, i) => { const k = clamp(n - i); g.visible = k > 0; if (k > 0) { const s = k < 1 ? 0.2 + 1.1 * Math.sin(k * Math.PI * 0.5) : 1; g.scale.set(s, s, s); g.position.y = 0.012 + (k < 1 ? 0.5 * (1 - k) : 0); } });
    starMats.forEach((m) => m.color.copy(col('#ecb818', '#fff7a0', glow)));
    haloM.opacity = glow * (0.85 + 0.1 * Math.sin(f * 0.15));
    // lampe de poche
    torch.visible = !!S.torch; if (S.torch) { torch.position.set(S.torch[0], S.torch[1], S.torch[2]); torch.rotation.set(S.torch[3] ?? Math.PI / 2, S.torch[4] ?? 0, S.torch[5] ?? 0); beamM.opacity = 0.07 * clamp(S.beam ?? 0); glass.visible = true; }
    // pancarte
    sign.visible = !!S.sign; if (S.sign) { const k = clamp(S.sign), s = k < 1 ? 0.3 + 0.8 * Math.sin(k * Math.PI * 0.5) : 1; sign.scale.set(s, s, s); }
    // guirlande : S.garland (0..1 déroulée), S.lift (0 au sol .. 1 accrochée), S.gon (0 éteinte .. 1 allumée)
    const gp = S.garland ?? 0, lift = clamp(S.lift ?? 0), gon = S.gon ?? 0;
    bulbs.forEach((b) => { const u = b.userData; const show = gp * 1.02 >= u.t && gp > 0; b.visible = show;
      if (!show) return; const y = u.wire ? b.position.y : u.yh; if (u.wire) { b.visible = lift > 0.5; return; }
      const e = clamp((lift - u.t * 0.3) / 0.7); b.position.y = 0.09 + (u.yh - 0.09) * e * e * (3 - 2 * e); b.position.z = u.z + (1.4 - u.z) * (1 - e) * 0.0;
      b.material = gon > 0.5 ? bulbMats[(u.i + u.li) % 5] : (b.userData.off ??= BASIC('#5a4a50')); });
    sponge.visible = !!S.sponge; if (S.sponge) { const [x, y, z, sq, pop] = S.sponge; sponge.position.set(x, y + 0.15 * (1 - sq * 0.4), z); const k = 0.2 + 0.8 * pop; sponge.scale.set(k * (1 + 0.35 * sq), k * (1 - 0.5 * sq), k * (1 + 0.2 * sq)); }
    plug.position.set(5.85 - 0.3 * (S.pull ?? 0), 0.1 + 0.12 * (S.pull ?? 0), 1.3); plug.rotation.z = 0.5 * (S.pull ?? 0);
    cord.visible = !!S.cord; plug.visible = !!S.cord;
  };
  return { DECK: 0, clouds: [], state: ST, onLight: () => {}, SPOTS: A.SPOTS };
}
