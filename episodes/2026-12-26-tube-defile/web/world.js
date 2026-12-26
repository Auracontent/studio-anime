// Monde de « Un tube en carton au-dessus de la foule » (Vie quotidienne, défilé de village, plein soleil).
// Place de village (engine/library/exterieur.js, style 'village'), muret d'Enzo, tube-périscope en carton (TUBE) piloté par S :
// S.tube = { top, sway } ; S.m1 / S.m2 (0..1 : miroir du bas / du haut collés) ; S.view (0 rien, 1 ciel, 2 défilé) ; S.ray (0..1) ;
// S.bub (bulle « rétro de voiture ») ; S.jum (jumelles d'Enzo) ; S.bag (baguette) ; S.tape (ruban adhésif qui se colle).
import { loadModels } from '../models.js';
import { buildExterieur } from '../library/exterieur.js';
export const TUBE = [-0.9, 0, 3.15];
export const MURET = [2.7, 0, 1.7];
export const PARADE = [-0.9, 2.2, -2.4];
export async function buildWorld(ctx) {
  const { THREE, P, world, add, box, toon } = ctx;
  const MK = await loadModels(ctx), NC = { cast: false };
  const V = buildExterieur(ctx, MK, { style: 'village', at: [0, 0, 0], seed: 261, sol: 'pierre', enseignes: ['BOULANGERIE', 'CAFÉ', 'MAIRIE', 'ÉPICERIE', 'FLEURISTE'] });
  const M = (c, o = {}) => toon({ color: c, ...o }), BAS = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, fog: false, ...o });
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const grp = (x, y, z, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const ctex = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  // ---------- muret en pierre (Enzo monte dessus) ----------
  const mu = grp(MURET[0], 0, MURET[2]);
  add(box(2.4, 0.9, 0.7), M('#b8a48a'), 0, 0.45, 0, mu, NC); add(box(2.55, 0.1, 0.85), M('#d8c8a8'), 0, 0.95, 0, mu, NC);
  for (let i = 0; i < 4; i++) add(box(0.5, 0.02, 0.02), M('#7a6a58'), -0.9 + i * 0.6, 0.3 + (i % 2) * 0.3, 0.36, mu, NC);
  // ---------- les guirlandes du défilé (fanions tricolores le long de la rue) ----------
  const fl = grp(0, 0, 0);
  for (let i = 0; i < 14; i++) { const c = ['#e8483a', '#fff4e0', '#2f6f8f'][i % 3]; const m = add(new THREE.ConeGeometry(0.17, 0.4, 3), M(c), -6.5 + i * 1.0, 3.7 - 0.2 * Math.sin(i / 13 * Math.PI), -1.2, fl, NC); m.rotation.z = Math.PI; }
  // ---------- le tube en carton ----------
  const tg = grp(TUBE[0], 1.0, TUBE[2]), tp = grp(0, 0, 0, tg);
  const body = add(box(0.3, 1, 0.3), M('#c8985a'), 0, 0, 0, tp, NC);
  const bands = [0.0, 0.9, 1.5].map((y) => add(box(0.325, 0.07, 0.325), M('#d8321f'), 0, y, 0, tp, NC));
  const hole = add(new THREE.PlaneGeometry(0.2, 0.2), BAS('#2a1a10'), 0, 0, -0.152, tp, NC);   // fenêtre du haut (côté défilé)
  // miroir du bas : cadre argenté + vue (ciel / défilé) face à la grand-mère
  const m1 = grp(0, 0.15, 0.152, tp);
  add(box(0.3, 0.3, 0.02), BAS('#dfe8f2'), 0, 0, 0, m1, NC);
  const mkView = (kind) => ctex(cv(256, 256, (g, w, h) => {
    const sk = g.createLinearGradient(0, 0, 0, h); sk.addColorStop(0, '#4aa0f0'); sk.addColorStop(1, '#bfe2ff'); g.fillStyle = sk; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.ellipse(70, 70, 45, 18, 0, 0, 7); g.ellipse(100, 62, 32, 16, 0, 0, 7); g.fill();
    if (kind !== 'parade') return;
    g.strokeStyle = '#3a2a22'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 30); g.quadraticCurveTo(128, 70, 256, 30); g.stroke();
    for (let i = 0; i < 6; i++) { const x = 20 + i * 40, y = 42 + 14 * Math.sin(i / 5 * Math.PI); g.fillStyle = ['#e8483a', '#fff4e0', '#2f6f8f'][i % 3]; g.beginPath(); g.moveTo(x - 14, y); g.lineTo(x + 14, y); g.lineTo(x, y + 30); g.closePath(); g.fill(); g.stroke(); }
    g.fillStyle = '#6a5a4a'; g.fillRect(0, 205, w, 51);
    [[60, '#2f4f9a'], [128, '#d8321f'], [196, '#2f4f9a']].forEach(([x, c], i) => {
      g.fillStyle = c; g.fillRect(x - 24, 150, 48, 70); g.fillStyle = '#f0c8a0'; g.beginPath(); g.arc(x, 135, 24, 0, 7); g.fill(); g.strokeStyle = '#271925'; g.lineWidth = 4; g.stroke();
      g.fillStyle = '#f2c230'; g.beginPath(); g.moveTo(x + 10, 120); g.lineTo(x + 80, 92 + i * 4); g.lineTo(x + 80, 120 + i * 4); g.lineTo(x + 10, 140); g.fill(); g.strokeStyle = '#271925'; g.stroke();
      g.fillStyle = '#f2c230'; g.beginPath(); g.arc(x + 86, 106 + i * 4, 18, 0, 7); g.fill(); g.stroke(); });
  }));
  const vm = [null, new THREE.MeshBasicMaterial({ map: mkView('sky') }), new THREE.MeshBasicMaterial({ map: mkView('parade') })];
  const view = add(new THREE.PlaneGeometry(0.25, 0.25), vm[1], 0, 0, 0.012, m1, NC);
  // miroir du haut : plaque argentée inclinée qui dépasse + éclat
  const m2 = grp(0, 0, 0, tp);
  const mir2 = add(new THREE.PlaneGeometry(0.27, 0.3), new THREE.MeshBasicMaterial({ color: '#d8f0ff', side: THREE.DoubleSide }), 0, 0.02, -0.04, m2, NC); mir2.rotation.x = -0.8;
  add(box(0.34, 0.03, 0.34), M('#c8985a'), 0, -0.14, 0, m2, NC);
  const glint = add(new THREE.PlaneGeometry(0.5, 0.5), new THREE.MeshBasicMaterial({ map: ctex(cv(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.3, 'rgba(255,250,200,0.5)'); r.addColorStop(1, 'rgba(255,250,200,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 3; g.beginPath(); g.moveTo(64, 0); g.lineTo(64, 128); g.moveTo(0, 64); g.lineTo(128, 64); g.stroke(); })), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), 0, 0.05, 0.12, m2, NC);
  const tape = add(box(0.34, 0.06, 0.34), BAS('#fff0b0'), 0, 0, 0, tp, NC);
  // ---------- rayons de lumière (explication) ----------
  const seg = [0, 1, 2].map(() => add(box(0.15, 0.15, 1), BAS('#ffd23a'), 0, 0, 0, world, NC));
  const ball = add(new THREE.SphereGeometry(0.1, 12, 8), BAS('#fff6b0'), 0, 0, 0, world, NC);
  const arrows = [0, 1, 2].map(() => add(new THREE.ConeGeometry(0.1, 0.22, 8), BAS('#ffd23a'), 0, 0, 0, world, NC));
  const setSeg = (m, a, b, k) => { const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(); m.visible = k > 0.01; if (!m.visible) return; m.position.set(a[0] + d.x * k / 2, a[1] + d.y * k / 2, a[2] + d.z * k / 2); m.lookAt(a[0] + d.x, a[1] + d.y, a[2] + d.z); m.scale.set(1, 1, L * k); };
  // ---------- bulle « rétroviseur de voiture » ----------
  const bubT = ctex(cv(512, 400, (g, w, h) => {
    g.fillStyle = '#ffffff'; g.strokeStyle = '#271925'; g.lineWidth = 10; g.beginPath(); g.ellipse(256, 190, 240, 170, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#7ab8e8'; g.fillRect(70, 60, 372, 120); g.fillStyle = '#3a4a5a'; g.fillRect(70, 180, 372, 70);   // pare-brise + tableau de bord
    g.fillStyle = '#2a2a30'; g.beginPath(); g.ellipse(256, 108, 92, 38, 0, 0, 7); g.fill(); g.fillStyle = '#cfe8ff'; g.beginPath(); g.ellipse(256, 108, 82, 30, 0, 0, 7); g.fill();
    g.fillStyle = '#6a6a72'; g.fillRect(140, 110, 232, 8); g.fillStyle = '#e8483a'; g.fillRect(232, 94, 46, 22); g.fillStyle = '#ffd23a'; g.fillRect(240, 90, 30, 8);
    g.fillStyle = '#271925'; g.fillRect(250, 40, 12, 36); g.strokeStyle = '#271925'; g.lineWidth = 6; g.beginPath(); g.arc(256, 250, 70, Math.PI, 0); g.stroke();
    g.fillStyle = '#ffffff'; g.strokeStyle = '#271925'; g.lineWidth = 8; for (const [x, y, r] of [[110, 340, 30], [64, 380, 16]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); }
  }));
  const bub = add(new THREE.PlaneGeometry(1.7, 1.33), new THREE.MeshBasicMaterial({ map: bubT, transparent: true, depthWrite: false }), 0, 0, 0, world, NC); bub.visible = false;
  // ---------- jumelles et baguette d'Enzo ----------
  const jum = grp(0, 0, 0); jum.visible = false;
  for (const s of [-1, 1]) { add(new THREE.CylinderGeometry(0.075, 0.09, 0.2, 10), M('#2a2a30'), s * 0.085, 0, 0, jum, NC).rotation.x = Math.PI / 2; add(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 10), BAS('#7ac8ff'), s * 0.085, 0, 0.11, jum, NC).rotation.x = Math.PI / 2; }
  add(box(0.08, 0.06, 0.12), M('#2a2a30'), 0, 0, -0.02, jum, NC);
  const bag = grp(0, 0, 0); bag.visible = false;
  add(new THREE.CylinderGeometry(0.06, 0.06, 0.8, 10), M('#d8a050'), 0, 0, 0, bag, NC); for (let i = 0; i < 4; i++) add(box(0.14, 0.015, 0.02), M('#a8702a'), 0, -0.25 + i * 0.17, 0.055, bag, NC);
  const ice = grp(0, 0, 0); ice.visible = false;
  add(new THREE.ConeGeometry(0.07, 0.2, 8), M('#d8a050'), 0, -0.1, 0, ice, NC).rotation.x = Math.PI; for (const [y, c] of [[0.04, '#ff9ac0'], [0.14, '#fff4e0']]) add(new THREE.SphereGeometry(0.1, 10, 8), M(c), 0, y, 0, ice, NC);
  return {
    DECK: 0, clouds: V.clouds,
    state(S, f) {
      V.state(S, f);
      const t = S.tube || { top: 2.9, sway: 0, swx: 0 }, H = t.top - 0.35;
      tp.rotation.z = t.sway; tp.rotation.x = t.swx || 0; body.scale.y = H; body.position.y = -0.65 + H / 2;
      bands.forEach((b, i) => { b.position.y = -0.55 + [0.35, 1.0, 1.6][i] * H / 2.6; b.scale.y = 1; });
      hole.position.y = H - 0.65 - 0.2; m2.position.y = H - 0.65 + 0.02;
      const a1 = S.m1 || 0, a2 = S.m2 || 0, tp_ = S.tape || 0;
      m1.visible = a1 > 0.01; m1.scale.setScalar(Math.max(0.01, a1)); m1.position.y = 0.15 - 0.25 * (1 - a1);
      m2.visible = a2 > 0.01; m2.scale.setScalar(Math.max(0.01, a2));
      view.visible = (S.view || 0) > 0 && a1 > 0.9; if (view.visible) view.material = vm[S.view];
      glint.material.opacity = 0.6 + 0.4 * Math.sin(f * 0.4); glint.visible = a2 > 0.5; glint.scale.setScalar(1 + 0.2 * Math.sin(f * 0.3));
      tape.visible = tp_ > 0.01; if (tape.visible) { tape.position.y = (tp_ < 2 ? 0.15 : H - 0.65 + 0.05); tape.scale.set(1, 1, 1); }
      tg.position.set(TUBE[0] + (t.dx || 0), 1.0 + (t.dy || 0), TUBE[2]);
      const R = S.ray || 0, top = [TUBE[0], 1.0 + H - 0.65 - 0.02, TUBE[2] - 0.02], bot = [TUBE[0], 1.0 + 0.15, TUBE[2] + 0.04], eye = [TUBE[0] - 0.55, 1.12, TUBE[2] + 0.8];
      const k1 = Math.min(1, R * 3), k2 = Math.max(0, Math.min(1, R * 3 - 1)), k3 = Math.max(0, Math.min(1, R * 3 - 2));
      setSeg(seg[0], PARADE, top, k1); setSeg(seg[1], top, bot, k2); setSeg(seg[2], bot, eye, k3);
      const pts = [[PARADE, top, k1], [top, bot, k2], [bot, eye, k3]];
      pts.forEach(([a, b, k], i) => { const ar = arrows[i]; ar.visible = k > 0.5; if (!ar.visible) return; ar.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); ar.lookAt(b[0], b[1], b[2]); ar.rotateX(Math.PI / 2); });
      ball.visible = R > 0.01 && R < 0.99; if (ball.visible) { const u = (R * 3) % 1, i = Math.min(2, Math.floor(R * 3)), [a, b] = pts[i]; ball.position.set(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u); }
      const b = S.bub; bub.visible = !!b; if (b) { bub.position.set(b.x, b.y, b.z); bub.scale.setScalar(b.s); }
      const j = S.jum; jum.visible = !!j; if (j) { jum.position.set(j.x, j.y, j.z); jum.rotation.set(j.rx || 0, j.ry || 0, j.rz || 0); jum.scale.setScalar(j.s || 1); }
      const ic = S.ice; ice.visible = !!ic; if (ic) { ice.position.set(ic.x, ic.y, ic.z); ice.scale.setScalar(ic.s || 1); }
      const g = S.bag; bag.visible = !!g; if (g) { bag.position.set(g.x, g.y, g.z); bag.rotation.set(0, 0, g.rz); }
    },
    onLight() {},
  };
}
