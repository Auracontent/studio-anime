// Monde de « Le sel de Lina » (Vie quotidienne, fiction) : une rue (exterieur.js 'rue') : boulangerie au fond (z = -9), trottoir A (z -8,4..-6,4), route, trottoir B, boutique de Rayan en face.
// Animé par S : salt (sel au sol 0..1), pour (filet de sel 0..1), sack ([x,y,z]) + tilt, wet (trottoir salé noir et mouillé 0..1), ice (verglas 0..1), stack (pile de boîtes [x,y,z] ou null),
//   cream (flaque de crème 0..1, [x,z]), dia (0 absent, 1 goutte, 2 thé, 3 thermomètre) + diap (progression 0..1), glint (étincelles de verglas), lampes.
import { loadModels } from '../models.js';
import { buildExterieur } from '../library/exterieur.js';
import { WALK, KERB, SALT, BOXN, BOX } from './layout.js';
import { CHUTE } from './story.js';
export const DIA = [-0.9, 2.2, -5.6];
export async function buildWorld(ctx) {
  const { THREE, P, world, add, box, toon } = ctx;
  const MK = await loadModels(ctx), NC = { cast: false };
  const M = (c) => toon({ color: c }), BASIC = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, fog: false, ...o });
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const grp = (x, y, z, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const font = (s) => `900 ${s}px Montserrat, "DejaVu Sans", sans-serif`;
  const rng = P.rng(4411);

  const A = buildExterieur(ctx, MK, { style: 'rue', at: [0, 0, 0], seed: 2212, enseignes: ['CAFÉ', 'BOULANGERIE', 'FLEURISTE', 'PHARMACIE'], portes: [undefined, 1.8, undefined, undefined], couleurs: ['#8fd3c7', '#f2c14e', '#f4a6a0', '#a8c8f0'], couleursFace: ['#e8846a', '#7fb8e8', '#f6d8a8'], enseigneFace: 'LIVRAISONS', porteFace: -1.6 });

  // ---------- trottoirs, route ----------
  const slabT = P.tex(cv(256, 256, (g, w, h) => { g.fillStyle = '#8c8a92'; g.fillRect(0, 0, w, h); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { g.fillStyle = ['#9a98a2', '#85838c', '#92909a'][(i + j * 2) % 3]; g.fillRect(i * 64 + 2, j * 64 + 2, 60, 60); } }), 14, 1);
  const slabM = toon({ map: slabT });
  add(box(40, WALK, 2.0), slabM, 0, WALK / 2, -7.4, world, NC);
  add(box(40, WALK, 2.2), slabM, 0, WALK / 2, 0.1, world, NC);
  add(box(40, 0.04, 5.4), M('#4a4a56'), 0, 0.02, -3.7, world, NC);
  for (let i = -6; i <= 6; i++) add(box(1.1, 0.01, 0.12), BASIC('#f4f1e6'), i * 2.2, 0.046, -3.7, world, NC);
  // ---------- le sel : tapis de grains + trottoir noir mouillé + verglas ----------
  const saltT = P.tex(cv(512, 128, (g, w, h) => { g.clearRect(0, 0, w, h); for (let k = 0; k < 1400; k++) { g.fillStyle = k % 5 ? 'rgba(255,255,255,0.95)' : 'rgba(210,225,245,0.9)'; const s = 2 + rng() * 4; g.fillRect(rng() * w, rng() * h, s, s); } for (let k = 0; k < 70; k++) { g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.ellipse(rng() * w, rng() * h, 10 + rng() * 22, 4 + rng() * 8, 0, 0, 7); g.fill(); } }), 1, 1);
  const zA = (KERB + -8.35) / 2, dA = KERB - -8.35, sw = SALT[1] - SALT[0], scx = (SALT[0] + SALT[1]) / 2;
  const mk = (w, d, mat, x, y, z) => { const m = add(new THREE.PlaneGeometry(w, d), mat, x, y, z, world, NC); m.rotation.x = -Math.PI / 2; m.userData.ndSkip = true; return m; };
  const saltM = new THREE.MeshBasicMaterial({ map: saltT, transparent: true, depthWrite: false, fog: false, opacity: 0 });
  const saltP = mk(sw, Math.abs(dA), saltM, scx, WALK + 0.004, zA);
  const wetM = new THREE.MeshBasicMaterial({ color: '#2a2a34', transparent: true, depthWrite: false, fog: false, opacity: 0 });
  const wetP = mk(sw, Math.abs(dA), wetM, scx, WALK + 0.006, zA);
  const iceT = P.tex(cv(512, 512, (g, w, h) => { g.fillStyle = '#d6ecff'; g.fillRect(0, 0, w, h); for (let k = 0; k < 60; k++) { g.strokeStyle = k % 3 ? 'rgba(255,255,255,0.8)' : 'rgba(150,200,240,0.7)'; g.lineWidth = 2 + rng() * 5; g.beginPath(); const x = rng() * w, y = rng() * h; g.moveTo(x, y); g.lineTo(x + (rng() - 0.3) * 160, y + (rng() - 0.5) * 70); g.stroke(); }
    const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, 'rgba(255,255,255,0.0)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }), 6, 1);
  const iceM = new THREE.MeshBasicMaterial({ map: iceT, transparent: true, depthWrite: false, fog: false, opacity: 0 });
  const iceR = mk(40, 5.4, iceM, 0, 0.05, -3.7);
  const iceB = mk(40, 2.2, iceM, 0, WALK + 0.004, 0.1);
  const iceAL = mk(10, Math.abs(dA), iceM, SALT[0] - 5, WALK + 0.004, zA);
  const iceAR = mk(20, Math.abs(dA), iceM, SALT[1] + 10, WALK + 0.004, zA);
  const saltM2 = new THREE.MeshBasicMaterial({ map: saltT, transparent: true, depthWrite: false, fog: false, opacity: 0 });
  const saltB = mk(3.4, 1.8, saltM2, 0.1, WALK + 0.006, 0.1);
  const iceSheet = [iceR, iceB, iceAL, iceAR];

  // ---------- le sac de sel + le filet ----------
  const sack = grp(0, 0, 0);
  { const t = P.tex(cv(256, 320, (g, w, h) => { g.fillStyle = '#f4efe4'; g.fillRect(0, 0, w, h); g.fillStyle = '#2f6fd0'; g.fillRect(0, 100, w, 110); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = font(92); g.fillText('SEL', w / 2, 156); g.strokeStyle = '#271925'; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10); }), 1, 1);
    add(box(0.42, 0.56, 0.2), toon({ map: t }), 0, 0, 0, sack, NC); add(box(0.46, 0.08, 0.24), M('#d8cfba'), 0, 0.3, 0, sack, NC); }
  const stream = add(new THREE.CylinderGeometry(0.012, 0.016, 1, 6), BASIC('#ffffff'), 0, 0, 0, world, NC);
  const grains = []; for (let i = 0; i < 16; i++) grains.push(add(new THREE.SphereGeometry(0.012, 5, 4), BASIC('#ffffff'), 0, 0, 0, world, NC));
  const pile = add(new THREE.ConeGeometry(0.2, 0.1, 10), BASIC('#fafcff'), 0, 0, 0, world, NC);

  // ---------- la pile de boîtes de gâteaux (Rayan) ----------
  const bxT = ['#ff9ec0', '#f4f1e6', '#ffd23a', '#9ad8f0', '#ff9ec0', '#f4f1e6'];
  const boxes = []; for (let i = 0; i < BOXN; i++) { const m = grp(0, 0, 0); add(box(BOX[0], BOX[1], BOX[2]), M(bxT[i % 6]), 0, 0, 0, m, NC); add(box(0.06, BOX[1] + 0.012, BOX[2] + 0.012), M('#e8322e'), 0, 0, 0, m, NC); add(box(BOX[0] + 0.012, BOX[1] + 0.012, 0.05), M('#e8322e'), 0, 0, 0, m, NC); boxes.push(m); }
  // ---------- la crème ----------
  const cream = add(new THREE.SphereGeometry(0.5, 14, 8), M('#fff6ea'), 0, 0, 0, world, NC); cream.scale.set(1, 0.08, 1);
  const creamHead = add(new THREE.SphereGeometry(0.16, 10, 8), M('#fff6ea'), 0, 0, 0, world, NC); creamHead.visible = false;

  // ---------- schémas d'explication (bulle de pensée) ----------
  const dia = grp(DIA[0], DIA[1], DIA[2]); dia.visible = false;
  const bubT = P.tex(cv(512, 340, (g, w, h) => { g.fillStyle = '#f4f8ff'; g.beginPath(); g.ellipse(w / 2, h / 2, w / 2 - 8, h / 2 - 8, 0, 0, 7); g.fill(); g.strokeStyle = '#271925'; g.lineWidth = 14; g.stroke(); }), 1, 1);
  const bub = add(new THREE.PlaneGeometry(2.0, 1.33), new THREE.MeshBasicMaterial({ map: bubT, transparent: true }), 0, 0, -0.02, dia, NC); bub.renderOrder = 1;
  for (const [x, y, r] of [[-0.8, -0.7, 0.09], [-0.95, -0.86, 0.06], [-1.06, -0.98, 0.04]]) { const c = add(new THREE.CircleGeometry(r, 18), BASIC('#f4f8ff'), x, y, -0.02, dia, NC); const o = add(new THREE.CircleGeometry(r * 1.22, 18), BASIC('#271925'), x, y, -0.03, dia, NC); c.renderOrder = 1; }
  const lab = (t, w = 1.2) => { const m = new THREE.MeshBasicMaterial({ map: P.tex(cv(512, 128, (g, ww, hh) => { g.fillStyle = '#271925'; g.font = font(78); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, ww / 2, hh / 2); }), 1, 1), transparent: true }); const p = add(new THREE.PlaneGeometry(w, w / 4), m, 0, 0, 0.03, dia, NC); p.renderOrder = 3; return p; };
  const mkDia = (n) => { const g = grp(0, 0, 0, dia); g.visible = false; g.userData.n = n; return g; };
  // panneau 1 : deux gouttes, une avec du sel (reste liquide, bleue), une sans (gèle : blanche, cristaux)
  const P1 = mkDia(1);
  const dropGeo = new THREE.SphereGeometry(0.3, 16, 12);
  const dropSalt = add(dropGeo, BASIC('#3f9ae8'), -0.5, -0.05, 0.02, P1, NC); dropSalt.scale.set(1, 1.2, 0.3);
  const dropIce = add(dropGeo, BASIC('#eef6ff'), 0.5, -0.05, 0.02, P1, NC); dropIce.scale.set(1, 1.2, 0.3);
  const crys = []; for (let i = 0; i < 6; i++) { const c = add(new THREE.ConeGeometry(0.05, 0.22, 4), BASIC('#ffffff'), 0.5 + Math.cos(i * 1.05) * 0.38, -0.05 + Math.sin(i * 1.05) * 0.42, 0.04, P1, NC); c.rotation.z = i * 1.05 - Math.PI / 2; crys.push(c); }
  const sgrains = []; for (let i = 0; i < 10; i++) sgrains.push(add(new THREE.BoxGeometry(0.05, 0.05, 0.03), BASIC('#ffffff'), 0, 0, 0.05, P1, NC));
  for (const s of sgrains) add(new THREE.BoxGeometry(0.06, 0.06, 0.01), BASIC('#271925'), 0, 0, -0.01, s, NC);
  const flake1 = add(new THREE.OctahedronGeometry(0.12, 0), BASIC('#bfe4ff'), 0.5, 0.58, 0.04, P1, NC);
  const lblS = lab('SEL', 0.5); P1.add(lblS); lblS.position.set(-0.5, -0.62, 0.03); const lblN = lab('GLACE', 0.7); P1.add(lblN); lblN.position.set(0.5, -0.62, 0.03);
  // panneau 2 : tasse de thé + morceau de sucre qui fond
  const P2 = mkDia(2);
  add(new THREE.CylinderGeometry(0.34, 0.26, 0.44, 16), M('#f4f1e6'), 0, -0.12, 0.02, P2, NC);
  add(new THREE.CylinderGeometry(0.31, 0.31, 0.02, 16), BASIC('#b8641c'), 0, 0.1, 0.03, P2, NC).rotation.x = 0;
  const handle = add(new THREE.TorusGeometry(0.13, 0.04, 6, 14), M('#f4f1e6'), 0.4, -0.12, 0.02, P2, NC);
  const sugar = add(new THREE.BoxGeometry(0.18, 0.18, 0.18), BASIC('#ffffff'), 0, 0.3, 0.05, P2, NC);
  const steam = []; for (let i = 0; i < 3; i++) steam.push(add(new THREE.TorusGeometry(0.06, 0.012, 4, 10, 4), BASIC('#aab8cc'), -0.15 + i * 0.15, 0.4, 0.03, P2, NC));
  const swirl = add(new THREE.TorusGeometry(0.2, 0.016, 4, 16, 5), BASIC('#ffe0a0'), 0, 0.105, 0.04, P2, NC); swirl.rotation.x = -1.2;
  // panneau 3 : thermomètre + flocon
  const P3 = mkDia(3);
  add(new THREE.CylinderGeometry(0.11, 0.11, 1.0, 12), M('#f4f1e6'), -0.2, 0.0, 0.02, P3, NC); add(new THREE.SphereGeometry(0.2, 12, 10), M('#f4f1e6'), -0.2, -0.55, 0.02, P3, NC);
  const merc = add(new THREE.BoxGeometry(0.08, 1, 0.03), BASIC('#e8322e'), -0.2, 0, 0.05, P3, NC); add(new THREE.SphereGeometry(0.14, 12, 10), BASIC('#e8322e'), -0.2, -0.55, 0.05, P3, NC);
  for (let i = 0; i < 6; i++) add(box(0.18, 0.025, 0.02), BASIC('#271925'), 0.06, -0.4 + i * 0.2, 0.03, P3, NC);
  const flake3 = add(new THREE.OctahedronGeometry(0.28, 0), BASIC('#bfe4ff'), 0.62, 0.15, 0.04, P3, NC); const sal3 = add(new THREE.BoxGeometry(0.2, 0.2, 0.03), BASIC('#ffffff'), 0.62, -0.35, 0.04, P3, NC);
  const PANELS = [P1, P2, P3];

  // ---------- état animé ----------
  const ST = (S = {}, f = 0) => {
    A.state(S, f);
    const salt = clamp(S.salt ?? 0), wet = clamp(S.wet ?? 0), ice = clamp(S.ice ?? 0);
    saltM.opacity = salt; saltM2.opacity = clamp(S.salt2 ?? 0); wetM.opacity = wet * 0.85; iceM.opacity = ice * 0.92; iceSheet.forEach((m) => { m.visible = ice > 0.01; });
    // sac + filet
    const sk = S.sack; sack.visible = !!sk;
    if (sk) { sack.position.set(sk[0], sk[1], sk[2]); sack.rotation.z = S.tilt ?? 0; sack.rotation.y = 0.25; }
    const pr = clamp(S.pour ?? 0); stream.visible = !!sk && pr > 0.02; pile.visible = !!sk && pr > 0.02;
    grains.forEach((g) => { g.visible = stream.visible; });
    if (sk && pr > 0.02) {
      const t = S.tilt ?? 0, mz = sk[2] + 0.12, topX = sk[0] + 0.22 * Math.cos(t) - 0.28 * Math.sin(t), topY = sk[1] + 0.22 * Math.sin(t) + 0.28 * Math.cos(t);
      const px = S.pourX ?? (topX + 0.05 * Math.sign(-t || 1)), gy = (S.pourY ?? WALK) + 0.02, h = Math.max(0.05, topY - gy);
      stream.scale.set(1, h, 1); stream.position.set(px, gy + h / 2, mz);
      grains.forEach((g, i) => { const u = ((f * 0.09 + i / grains.length) % 1); g.position.set(px + 0.05 * Math.sin(i * 2.3 + f * 0.2), gy + h * (1 - u), mz + 0.03 * Math.cos(i * 1.7)); });
      pile.position.set(px, gy + 0.03, mz); const ps = 0.5 + 0.8 * clamp(S.salt ?? 0); pile.scale.set(ps, ps * 0.6, ps);
    }
    // boîtes
    const st = S.stack; const fell = f >= CHUTE.f0;
    boxes.forEach((b, i) => {
      if (st && !fell) { b.visible = true; const w = 0.012 * Math.sin(f * 0.35 + i) * (S.wobble ?? 0.3) + (S.slip ?? 0) * 0.05 * (i + 1) * Math.sin(f * 0.8 + i * 0.4); b.position.set(st[0] + w, st[1] + BOX[1] / 2 + i * BOX[1] * 1.02, st[2]); b.quaternion.identity(); b.rotation.z = (S.slip ?? 0) * 0.06 * (i % 2 ? 1 : -1) * Math.sin(f * 0.6 + i); b.scale.set(1, 1, 1); }
      else if (fell && f < CHUTE.f0 + CHUTE.n + 400) { b.visible = true; CHUTE.apply(b, i, f); }
      else b.visible = false;
    });
    // crème
    const cr = S.cream; cream.visible = !!cr; creamHead.visible = !!cr && (S.creamHead ?? 0) > 0;
    if (cr) { const k = clamp(S.creamK ?? 1), ease = k * (2 - k); cream.position.set(cr[0], (cr[3] ?? WALK) + 0.01, cr[1]); cream.scale.set(0.2 + 1.4 * ease, 0.08, 0.2 + 1.2 * ease); creamHead.position.set(...(S.creamHead ?? [0, 0, 0])); }
    // schémas
    const dn = S.dia ?? 0; dia.visible = dn > 0;
    if (dn > 0) { const k = clamp(S.diaK ?? 1), s = (k < 1 ? 0.2 + 0.9 * Math.sin(k * Math.PI * 0.5) * (k > 0.8 ? 1 + (1 - k) * 0.25 : 1) : 1) * 0.62; dia.scale.set(s, s, s); dia.lookAt(dia.position.x + (S.diaLook?.[0] ?? 0), dia.position.y, dia.position.z + (S.diaLook?.[1] ?? 6));
      const p = clamp(S.diap ?? 0);
      PANELS.forEach((g, i) => { g.visible = i + 1 === dn; });
      if (dn === 1) { sgrains.forEach((g, i) => { const u = clamp(p * 1.6 - i * 0.05); g.visible = u > 0 && u < 1; g.position.set(-0.5 + (i % 5 - 2) * 0.09, 0.9 - u * 0.9, 0.05); g.rotation.z = i; });
        dropSalt.scale.set(1 + 0.05 * Math.sin(f * 0.4), 1.2 - 0.03 * Math.sin(f * 0.4), 0.3); crys.forEach((c, i) => { c.scale.setScalar(0.4 + 0.6 * clamp(p * 1.5 - 0.2)); }); flake1.rotation.y = f * 0.05; }
      if (dn === 2) { const m = 1 - clamp(p * 1.2); sugar.scale.setScalar(Math.max(0.05, m)); sugar.position.y = 0.3 - (1 - m) * 0.2; swirl.rotation.z = f * 0.2; swirl.visible = true; steam.forEach((s2, i) => { s2.position.y = 0.4 + 0.08 * Math.sin(f * 0.2 + i); }); handle.rotation.z = 0; }
      if (dn === 3) { const hh = 1 - 0.75 * clamp(p); merc.scale.y = Math.max(0.05, hh * 1.0); merc.position.y = -0.5 + hh * 0.5; flake3.rotation.y = f * 0.05; sal3.rotation.z = Math.sin(f * 0.1) * 0.1; }
    }
  };
  return { DECK: WALK, clouds: [], state: ST, onLight: () => {}, SPOTS: A.SPOTS };
}
