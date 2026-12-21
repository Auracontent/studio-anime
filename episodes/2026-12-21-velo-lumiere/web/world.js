// Monde de « Le vélo de Karim » (Vie quotidienne, fiction) : la salle des fêtes de l'école (interieur.js 'salle', déjà utilisée pour « Les étoiles de Noé »).
//  x -6..6, mur du fond z = -4,5 (rideau rouge), estrade z -4,4..-2,3 (sol à y = 0,42), marches z -2,3..-1,8, chaises z 2,9 / 3,9, fenêtre sur le mur gauche (z = 1,2).
//  Le vélo (route.js makeBike) est posé sur un support en BX, BZ, il regarde vers +x ; la dynamo (petit cylindre noir) frotte la roue arrière ;
//  un fil jaune monte au long du bord de l'estrade jusqu'à la guirlande accrochée devant la scène.
//  Animé par S : rot (angle de roue), sign (panneau 0..1), proj (projecteurs : 0 absents .. popIn), projOn (0..1), mic (LED), gar (guirlande 0..1),
//  dia / diaGlow (schéma aimant + bobine + ampoule), arrow (flèche jaune sur la roue), wind (branche / flocons), lampes.
import { loadModels } from '../models.js';
import { buildInterieur } from '../library/interieur.js';
import { makeBike } from '../library/route.js';
export const STAGE_Y = 0.42;
export const BX = -1.6, BZ = 0.4;                 // origine du vélo (roue arrière à x = BX - 0.56)
export const DYN = [BX - 0.9, 0.70, BZ];          // la dynamo (centre)
export const WIN = [-5.9, 1.9, 1.2];              // la fenêtre
export const DIA = [-0.5, 1.95, 0.9];    // le schéma (bulle de pensée)
export async function buildWorld(ctx) {
  const { THREE, P, world, add, box, toon } = ctx;
  const MK = await loadModels(ctx), NC = { cast: false };
  const M = (c) => toon({ color: c }), BASIC = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, fog: false, ...o });
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const grp = (x, y, z, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const cyl = (rt, rb, h, mat, x, y, z, parent, seg = 14) => add(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z, parent, NC);
  const ball = (rad, mat, x, y, z, parent) => add(new THREE.SphereGeometry(rad, 12, 9), mat, x, y, z, parent, NC);
  const col = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t);
  const font = (s) => `900 ${s}px Montserrat, "DejaVu Sans", sans-serif`;

  // =================================================================== la salle (nuit dehors, fenêtre sur le mur gauche)
  const A = buildInterieur(ctx, MK, { style: 'salle', at: [0, 0, 0], seed: 2112, w: 12, d: 9, dehors: 'nuit' });
  A.K.window(0, 1.15, 1.1, 1.5, 'gauche', WIN[2]);
  MK.put('meubles/cactus_small_A', -5.2, 0, 4.0, { s: 1.2 }); MK.put('meubles/lamp_standing', 5.3, 0, 0.2, { s: 0.9 }); MK.put('meubles/lamp_standing', -5.3, 0, 2.6, { s: 0.9 });
  MK.put('donjon/box_stacked', 5.0, 0, 4.1, { s: 0.35, yaw: -20 }); MK.put('meubles/pillow_A', 4.9, 0.0, 3.2, { s: 1.0 });
  MK.put('donjon/crates_stacked', -4.6, STAGE_Y, -3.4, { s: 0.7, yaw: 15 }); MK.put('donjon/barrel_small', 4.4, STAGE_Y, -3.7, { s: 0.8 });

  // bannière « SPECTACLE DE NOËL » au-dessus de l'estrade
  { const t = P.tex(cv(1024, 192, (g, w, h) => { g.fillStyle = '#2f4f9a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ffd23a'; g.lineWidth = 12; g.strokeRect(10, 10, w - 20, h - 20);
      g.fillStyle = '#fff4d0'; g.font = font(100); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SPECTACLE DE NOËL', w / 2, h / 2 + 6); }), 1, 1);
    add(new THREE.PlaneGeometry(5.6, 1.05), new THREE.MeshBasicMaterial({ map: t }), 0, 3.0, -2.3, world, NC); }

  // =================================================================== le vélo sur son support
  const bike = makeBike(ctx, '#d94a2a');
  const bg = bike.g;
  // support : deux pieds sous l'axe de la roue arrière
  add(box(0.5, 0.05, 0.1), M('#3a3a42'), -0.56, 0.03, 0, bg, NC); add(box(0.04, 0.34, 0.04), M('#3a3a42'), -0.56, 0.2, 0.06, bg, NC); add(box(0.04, 0.34, 0.04), M('#3a3a42'), -0.56, 0.2, -0.06, bg, NC);
  // la dynamo : petit cylindre noir radial contre la roue arrière (angle 135°), tête en caoutchouc, bague argent, patte de fixation
  const dyn = grp(-0.9, 0.70, 0, bg); dyn.rotation.z = Math.PI / 4;
  const dBody = cyl(0.05, 0.05, 0.28, M('#18161c'), 0, 0.02, 0, dyn, 14);
  cyl(0.058, 0.058, 0.04, M('#c4c9d2'), 0, 0.12, 0, dyn, 14); cyl(0.032, 0.04, 0.06, M('#4a4650'), 0, -0.14, 0, dyn, 12);
  const dyn2 = dBody; dyn2.userData.plant = true;
  add(box(0.05, 0.2, 0.03), M('#9aa0aa'), 0.05, -0.08, 0.0, dyn, NC);
  // panneau « Ici, on recharge les mollets » sur le guidon (S.sign)
  const signT = cv(512, 300, (g, w, h) => { g.fillStyle = '#f6e6c0'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8872a'; g.fillRect(0, 0, w, 26); g.fillRect(0, h - 26, w, 26);
    g.fillStyle = '#271925'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = font(78); g.fillText('ICI, ON', w / 2, 92); g.font = font(58); g.fillText('RECHARGE', w / 2, 160); g.font = font(64); g.fillText('LES MOLLETS', w / 2, 226);
    g.strokeStyle = '#271925'; g.lineWidth = 12; g.strokeRect(6, 6, w - 12, h - 12); });
  const sign = grp(0.5, 0.8, 0.16, bg); add(box(0.78, 0.46, 0.03), toon({ map: P.tex(signT) }), 0, 0, 0, sign, NC);
  for (const sx of [-0.28, 0.28]) cyl(0.006, 0.006, 0.22, BASIC('#271925'), sx, 0.33, -0.01, sign, 4);
  sign.visible = false;
  // flèche jaune autour de la roue arrière (explication) : arc + pointe
  const arrow = grp(-0.56, 0.36, 0.08, bg);
  add(new THREE.TorusGeometry(0.5, 0.022, 6, 28, 4.4), BASIC('#ffd23a'), 0, 0, 0, arrow, NC);
  const ah = add(new THREE.ConeGeometry(0.07, 0.16, 8), BASIC('#ffd23a'), 0.5, 0, 0, arrow, NC); ah.rotation.z = Math.PI; ah.position.set(0.5 * Math.cos(4.4), 0.5 * Math.sin(4.4), 0); ah.rotation.z = 4.4 + Math.PI;
  arrow.visible = false;

  // =================================================================== le fil jaune : dynamo -> sol -> bord de l'estrade -> guirlande
  const WIRE = [[DYN[0] - 0.12, DYN[1] + 0.12, DYN[2]], [DYN[0] - 0.4, 0.35, DYN[2] - 0.1], [DYN[0] - 0.6, 0.03, DYN[2] - 0.5], [-3.6, 0.03, -1.0], [-3.8, 0.03, -2.1], [-3.9, 0.45, -2.25], [-3.9, 2.6, -2.3]];
  const wireM = BASIC('#f2c230');
  for (let i = 0; i < WIRE.length - 1; i++) { const a = new THREE.Vector3(...WIRE[i]), b = new THREE.Vector3(...WIRE[i + 1]), L = a.distanceTo(b);
    const c = cyl(0.014, 0.014, L, wireM, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, world, 5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); }

  // =================================================================== la guirlande (devant la scène)
  const BULB = ['#ff4a3a', '#ffd23a', '#4ab0ff', '#5ad86a', '#ff8ad8'];
  const bulbMats = BULB.map((c) => BASIC(c)), offM = BASIC('#5a4a50');
  const bulbs = [], N = 30;
  for (let i = 0; i < N; i++) { const t = i / (N - 1), x = -3.9 + 7.8 * t, y = 2.4 - 0.34 * Math.sin(Math.PI * ((t * 3) % 1)), b = ball(0.1, offM, x, y, -4.1, world); b.userData.i = i; bulbs.push(b); }
  for (let i = 0; i < N - 1; i++) { const t0 = i / (N - 1), t1 = (i + 1) / (N - 1), p = (t) => [-3.9 + 7.8 * t, 2.4 - 0.34 * Math.sin(Math.PI * ((t * 3) % 1))];
    const [xa, ya] = p(t0), [xb, yb] = p(t1); if (Math.abs(ya - yb) > 0.5) continue; const s = cyl(0.01, 0.01, Math.hypot(xb - xa, yb - ya), BASIC('#271925'), (xa + xb) / 2, (ya + yb) / 2, -4.1, world, 4); s.rotation.z = Math.atan2(yb - ya, xb - xa) - Math.PI / 2; }
  const garLights = [-2.6, 0, 2.6].map((x) => { const L = new THREE.PointLight('#ffd890', 0, 9, 2); L.position.set(x, 2.2, -3.4); world.add(L); return L; });

  // =================================================================== projecteurs neufs (trépieds + gros nœud rouge) et micro
  const projs = [-3.2, 3.2].map((x, i) => {
    const g = grp(x, 0, -1.1); g.rotation.y = i === 0 ? 2.07 : -2.07;
    for (let k = 0; k < 3; k++) { const a = k * 2.09, l = cyl(0.02, 0.02, 1.7, M('#3a3a42'), Math.cos(a) * 0.22, 0.8, Math.sin(a) * 0.22, g, 6); l.rotation.set(Math.sin(a) * 0.12, 0, -Math.cos(a) * 0.12); }
    add(box(0.42, 0.34, 0.5), M('#d6dae2'), 0, 1.75, 0, g, NC); add(box(0.46, 0.38, 0.1), M('#2a2a34'), 0, 1.75, 0.3, g, NC);
    const lens = cyl(0.14, 0.14, 0.04, BASIC('#fff4c0'), 0, 1.75, 0.37, g, 16); lens.rotation.x = Math.PI / 2; lens.userData.lens = true;
    const beam = add(new THREE.CylinderGeometry(0.14, 0.7, 3.0, 20, 1, true), new THREE.MeshBasicMaterial({ color: '#fff0b0', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide }), 0, 1.75, 1.9, g, NC);
    beam.rotation.x = Math.PI / 2; beam.userData.ndSkip = true; beam.renderOrder = 3;
    add(box(0.14, 0.1, 0.1), M('#e8322e'), 0.12, 2.0, 0.0, g, NC);   // le ruban : « neuf »
    g.visible = false; return { g, lens, beam };
  });
  const mic = grp(0.0, STAGE_Y, -3.25); cyl(0.2, 0.22, 0.04, M('#2a2a34'), 0, 0.02, 0, mic, 14); cyl(0.015, 0.015, 1.25, M('#9aa0aa'), 0, 0.64, 0, mic, 6);
  ball(0.06, M('#4a4a54'), 0, 1.32, 0, mic); const led = ball(0.025, BASIC('#ff3a2a'), 0.0, 1.22, 0.06, mic);

  // =================================================================== fenêtre : branche + flocons dans le vent
  const branch = grp(WIN[0] + 0.12, 1.15 + 0.4, WIN[2] + 0.5);
  { const bm = BASIC('#1c1830'); const b0 = cyl(0.025, 0.04, 0.9, bm, 0, 0, 0, branch, 5); b0.rotation.z = Math.PI / 2 - 0.3; b0.rotation.x = Math.PI / 2; b0.rotation.y = 0;
    for (const [dz, dy, l] of [[-0.1, 0.12, 0.5], [0.15, -0.1, 0.45], [0.3, 0.2, 0.4]]) { const t = cyl(0.015, 0.02, l, bm, 0, dy, dz, branch, 4); t.rotation.x = Math.PI / 2 + 0.4; } }
  const flakes = []; for (let i = 0; i < 36; i++) { const m = add(new THREE.CircleGeometry(0.022, 8), BASIC('#ffffff'), 0, 0, 0, world, NC); m.rotation.y = Math.PI / 2; flakes.push(m); }

  // =================================================================== schéma d'explication : aimant qui tourne près d'une bobine + ampoule (bulle de pensée)
  const dia = grp(DIA[0], DIA[1], DIA[2]);
  { const bt = P.tex(cv(512, 320, (g, w, h) => { g.fillStyle = '#f4f8ff'; g.beginPath(); g.ellipse(w / 2, h / 2, w / 2 - 8, h / 2 - 8, 0, 0, 7); g.fill(); g.strokeStyle = '#271925'; g.lineWidth = 14; g.stroke(); }), 1, 1);
    const bub = add(new THREE.PlaneGeometry(1.7, 1.06), new THREE.MeshBasicMaterial({ map: bt, transparent: true }), 0, 0, -0.02, dia, NC); bub.renderOrder = 1; }
  // les trois petites bulles qui descendent vers Karim
  for (const [x, y, r] of [[-0.78, -0.55, 0.08], [-0.95, -0.7, 0.055], [-1.08, -0.82, 0.035]]) { const c = add(new THREE.CircleGeometry(r, 18), BASIC('#f4f8ff'), x, y, -0.02, dia, NC); const o = add(new THREE.CircleGeometry(r * 1.2, 18), BASIC('#271925'), x, y, -0.03, dia, NC); o.renderOrder = 0; c.renderOrder = 1; }
  const magnet = grp(-0.42, 0.05, 0.02, dia);
  add(box(0.34, 0.16, 0.1), M('#d8321f'), -0.17, 0, 0, magnet, NC); add(box(0.34, 0.16, 0.1), M('#c4c9d2'), 0.17, 0, 0, magnet, NC);
  add(box(0.7, 0.2, 0.12), BASIC('#271925'), 0, 0, -0.01, magnet, NC).scale.set(1.04, 1.0, 0.8);
  // la bobine : tours de fil cuivre autour de l'aimant
  const coil = grp(-0.42, 0.05, 0.02, dia);
  const turns = []; for (let i = 0; i < 5; i++) { const w = add(new THREE.TorusGeometry(0.2, 0.024, 6, 22), BASIC('#e08a2a'), (i - 2) * 0.13, 0, 0.09, coil, NC); w.rotation.y = Math.PI / 2; w.scale.set(1, 1, 1); turns.push(w); }
  // fil + ampoule (vieille lampe de vélo) à droite
  add(box(0.5, 0.025, 0.02), BASIC('#e08a2a'), 0.12, -0.3, 0.02, dia, NC);
  const lamp = grp(0.55, 0.0, 0.03, dia); const bulbM = BASIC('#5a4a50');
  const bulbG = ball(0.17, bulbM, 0, 0.04, 0, lamp); add(new THREE.CylinderGeometry(0.1, 0.12, 0.14, 12), M('#9aa0aa'), 0, -0.14, 0, lamp, NC);
  const halo = add(new THREE.PlaneGeometry(1.1, 1.1), new THREE.MeshBasicMaterial({ map: P.tex(cv(128, 128, (c) => { const gr = c.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, 'rgba(255,240,150,0.95)'); gr.addColorStop(0.5, 'rgba(255,220,90,0.4)'); gr.addColorStop(1, 'rgba(255,220,80,0)'); c.fillStyle = gr; c.fillRect(0, 0, 128, 128); })), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, opacity: 0 }), 0, 0.04, 0.05, lamp, NC);
  halo.userData.ndSkip = true; halo.renderOrder = 3; dia.visible = false;

  // =================================================================== état animé
  const smooth = (t) => t * t * (3 - 2 * t);
  const ST = (S = {}, f = 0) => {
    A.state(S, f);
    // vélo
    bike.set(BX, BZ, { rot: S.rot ?? 0 });
    sign.visible = !!S.sign; if (S.sign) { const k = clamp(S.sign), s = k < 1 ? 0.3 + 0.8 * Math.sin(k * Math.PI * 0.5) : 1; sign.scale.set(s, s, s); sign.rotation.z = 0.04 * Math.sin(f * 0.25) * (1 - k * 0.5); }
    arrow.visible = !!S.arrow; if (S.arrow) arrow.rotation.z = -(S.rot ?? 0) * 0.5;
    // projecteurs
    projs.forEach((p, i) => { const k = clamp((S.proj ?? 0) - i * 0.0); p.g.visible = k > 0; if (k > 0) { const s = 0.2 + 0.8 * Math.sin(Math.min(1, k) * Math.PI * 0.5); p.g.scale.set(s, s, s); }
      const on = clamp(S.projOn ?? 0); p.lens.material = p.lens.material; p.lens.material.color.set(on > 0.5 ? '#fff4c0' : '#4a4650'); p.beam.material.opacity = 0.09 * on; });
    led.material.color.set((S.mic ?? 1) > 0.5 ? '#ff3a2a' : '#3a2a2a');
    // guirlande : S.gar 0..1 (allumée) ; scintille un peu pendant la montée
    const g = clamp(S.gar ?? 0);
    bulbs.forEach((b, i) => { const lit = g * (1.15 + 0.2 * Math.sin(f * 0.7 + i)) > (i % 5) * 0.12 + 0.05; b.material = g > 0.02 && lit ? bulbMats[i % 5] : offM; b.scale.setScalar(1 + (lit && g > 0.02 ? 0.25 * g : 0)); });
    garLights.forEach((L) => { L.intensity = 14 * g; });
    // fenêtre
    const w = S.wind ?? 0; branch.rotation.z = 0.12 * w * Math.sin(f * 0.35) + 0.04 * Math.sin(f * 0.2); branch.rotation.x = 0.08 * w * Math.sin(f * 0.27);
    flakes.forEach((m, i) => { const sp = 0.012 + 0.03 * w, ph = (i * 0.37 + f * sp * 1.7) % 1, ph2 = (i * 0.173 + f * sp * 0.9) % 1; m.visible = (S.wind ?? 0) > 0.01;
      m.position.set(WIN[0] + 0.16, 1.15 + 1.5 * (1 - ph), WIN[2] - 0.5 + ph2 * 1.0 + 0.3 * w * ph); });
    // schéma
    dia.visible = !!S.dia; if (S.dia) { const k = clamp(S.dia), s = k < 1 ? 0.2 + 0.85 * Math.sin(k * Math.PI * 0.5) * (k > 0.8 ? 1 + (1 - k) * 0.25 : 1) : 1; dia.scale.set(s, s, s);
      magnet.rotation.z = (S.rot ?? 0) * 0.9; turns.forEach((t, i) => { t.position.y = 0; });
      const gl = clamp(S.diaGlow ?? 0); bulbM.color.copy(col('#5a4a50', '#fff08a', gl)); halo.material.opacity = gl * (0.8 + 0.1 * Math.sin(f * 0.6)); halo.scale.setScalar(0.7 + 0.6 * gl); }
  };
  return { DECK: 0, clouds: [], state: ST, onLight: () => {}, SPOTS: A.SPOTS };
}
