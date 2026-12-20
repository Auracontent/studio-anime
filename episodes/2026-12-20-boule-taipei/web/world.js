// Monde de « La boule de Taipei » (Histoire vraie) : le salon des visiteurs tout en haut d'un gratte-ciel, vitres panoramiques sur les nuages,
// et au milieu la boule d'acier dorée (amortisseur) suspendue par des câbles, avec ses vérins jaunes.
// Tout le salon (sol, murs, vitres) est dans un groupe `room` qui penche (S.roll, rad) : c'est la tour qui se balance.
// État : S.phi (angle de la boule dans le salon, rad), S.roll (inclinaison de la tour), S.storm (0..1 ciel d'orage), S.scroll (nuages),
//        S.arr [[ 'b'|'y', a, b, v ]] flèches de l'explication (coordonnées du monde, salon droit).
import { loadModels } from '../models.js';
export const DECK = 0;
export const W = 16, D = 12, H = 9, Z0 = -D / 2;
export const PIVOT = [0, 8.4, -2.5], LEN = 4.6, RAD = 1.7;
/** centre de la boule dans le salon (non incliné) pour l'angle phi */
export const ballAt = (phi) => [PIVOT[0] + LEN * Math.sin(phi), PIVOT[1] - LEN * Math.cos(phi), PIVOT[2]];
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

export async function buildWorld(ctx) {
  const { THREE, P, world, add, box, toon } = ctx;
  const MK = await loadModels(ctx);
  const NC = { cast: false };
  const M = (c) => toon({ color: c });
  const BAS = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
  const UP = new THREE.Vector3(0, 1, 0);
  const r = P.rng(77);
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const room = new THREE.Group(); world.add(room);
  const grp = (x, y, z, parent = room) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const seg3 = (m, a, b, rr) => { const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(); m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); m.quaternion.setFromUnitVectors(UP, d.normalize()); m.scale.set(rr, L, rr); };
  const cyl = (col, parent = room, o = {}) => add(new THREE.CylinderGeometry(1, 1, 1, o.n || 8), M(col), 0, 0, 0, parent, { cast: o.cast ?? false });
  const put = (name, x, z, o = {}) => { const m = MK.put(name, x, o.y || 0, z, { s: 1.2, ...o }); if (m && m.parent !== room) room.add(m); return m; };

  // ---------- sol : carreaux crème et bleu-gris, tapis ----------
  const solT = cv(256, 256, (x, w, h) => { const n = 4, s = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { x.fillStyle = (i + j) % 2 ? '#efe4cc' : '#7c93ab'; x.fillRect(i * s, j * s, s, s); }
    x.strokeStyle = 'rgba(40,25,35,0.35)'; x.lineWidth = 3; for (let i = 0; i <= n; i++) { x.beginPath(); x.moveTo(i * s, 0); x.lineTo(i * s, h); x.moveTo(0, i * s); x.lineTo(w, i * s); x.stroke(); }
    for (let k = 0; k < 200; k++) { x.fillStyle = `rgba(60,40,30,${0.03 + r() * 0.05})`; x.fillRect(r() * w, r() * h, 3 + r() * 4, 3 + r() * 4); } });
  const FD = D + 8;
  const fl = add(new THREE.PlaneGeometry(W + 6, FD), toon({ map: P.tex(solT, (W + 6) / 2.6, FD / 2.6) }), 0, 0.003, Z0 + FD / 2, room, NC); fl.rotation.x = -Math.PI / 2;
  // tapis rouge sous la boule
  const rg = add(new THREE.CircleGeometry(3.4, 40), M('#c9382f'), PIVOT[0], 0.012, PIVOT[2], room, NC); rg.rotation.x = -Math.PI / 2;
  const rg2 = add(new THREE.RingGeometry(2.6, 2.9, 40), M('#f2c230'), PIVOT[0], 0.016, PIVOT[2], room, NC); rg2.rotation.x = -Math.PI / 2;

  // ---------- murs pleins aux extrémités, plafond, poutres d'acier ----------
  const WALL = '#3a5f8a', WALL2 = '#e8dcc0', GOLD = '#f2c230', STEEL = '#8aa0b0', STEEL2 = '#5a6f82';
  const EXT = 5;
  const ce = add(new THREE.PlaneGeometry(W + 2, D + EXT + 6), M('#d9d2c2'), 0, H, (EXT - 6) / 2 + 0.0, room, NC); ce.rotation.x = Math.PI / 2;
  for (let x = -7; x <= 7; x += 3.5) add(box(0.5, 0.7, D + EXT), M(STEEL2), x, H - 0.35, EXT / 2 - 0.5, room, NC);
  for (let z = Z0 + 1; z <= 7; z += 3.5) add(box(W, 0.5, 0.5), M(STEEL), 0, H - 0.25, z, room, NC);
  // cadre de suspension : deux grosses poutres jaunes au-dessus de la boule
  add(box(5.6, 0.7, 0.8), M(GOLD), PIVOT[0], H - 0.45, PIVOT[2] - 1.6, room, NC); add(box(5.6, 0.7, 0.8), M(GOLD), PIVOT[0], H - 0.45, PIVOT[2] + 1.6, room, NC);
  for (const x of [-2.6, 2.6]) add(box(0.8, 0.7, 4.2), M(GOLD), x, H - 0.45, PIVOT[2], room, NC);

  // ---------- vitres panoramiques : ciel + nuages, ciel d'orage avec pluie (deux plans, fondu) ----------
  const skyCalm = cv(1024, 512, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#4f98f0'); gr.addColorStop(0.55, '#a9d6ff'); gr.addColorStop(1, '#f2f8ff'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.fillStyle = '#b8cde6'; for (let i = 0; i < 26; i++) { const bw = 20 + r() * 34, bh = 20 + r() * 80; c.fillRect(i * 41, h - bh - 18, bw, bh + 18); }   // toits très loin sous les nuages
    c.fillStyle = 'rgba(255,255,255,0.97)'; for (let i = 0; i < 16; i++) { const cx = i * 64 + r() * 20, cy = 250 + r() * 220, s = 28 + r() * 36; for (let k = -2; k <= 2; k++) for (const dx of [0, w, -w]) { c.beginPath(); c.arc(cx + dx + k * s * 0.8, cy + Math.abs(k) * 6, s * (1 - Math.abs(k) * 0.16), 0, 7); c.fill(); } }
    c.fillStyle = 'rgba(255,255,255,0.9)'; for (let i = 0; i < 6; i++) { const cx = i * 170 + r() * 40, cy = 40 + r() * 140, s = 22 + r() * 22; for (const dx of [0, w, -w]) for (let k = -2; k <= 2; k++) { c.beginPath(); c.arc(cx + dx + k * s * 0.9, cy, s, 0, 7); c.fill(); } } });
  const skyStorm = cv(1024, 512, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2a3340'); gr.addColorStop(1, '#5a6878'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(30,38,50,0.9)'; for (let i = 0; i < 18; i++) { const cx = i * 58 + r() * 20, cy = 60 + r() * 380, s = 40 + r() * 50; for (let k = -2; k <= 2; k++) for (const dx of [0, w, -w]) { c.beginPath(); c.arc(cx + dx + k * s * 0.8, cy, s, 0, 7); c.fill(); } }
    c.fillStyle = 'rgba(150,165,180,0.5)'; for (let i = 0; i < 10; i++) { const cx = i * 110 + r() * 30, cy = 300 + r() * 180, s = 36 + r() * 36; for (let k = -2; k <= 2; k++) for (const dx of [0, w, -w]) { c.beginPath(); c.arc(cx + dx + k * s * 0.8, cy, s, 0, 7); c.fill(); } } });
  const rainT = cv(512, 512, (c, w, h) => { c.strokeStyle = 'rgba(225,238,255,0.8)'; c.lineWidth = 3; c.lineCap = 'round'; for (let i = 0; i < 90; i++) { const x = r() * w, y = r() * h, L = 28 + r() * 40; for (const dy of [0, -h, h]) { c.beginPath(); c.moveTo(x, y + dy); c.lineTo(x - L * 0.3, y + dy + L); c.stroke(); } } });
  const tCalm = P.tex(skyCalm), tStorm = P.tex(skyStorm), tRain = P.tex(rainT);
  const mCalm = new THREE.MeshBasicMaterial({ map: tCalm, fog: false }), mStorm = new THREE.MeshBasicMaterial({ map: tStorm, fog: false, transparent: true, opacity: 0 }), mRain = new THREE.MeshBasicMaterial({ map: tRain, fog: false, transparent: true, opacity: 0, depthWrite: false });
  const panes = [];
  const glass = (w, h, x, y, z, ry) => {
    const g = grp(x, y, z); g.rotation.y = ry;
    const a = add(new THREE.PlaneGeometry(w, h), mCalm, 0, 0, 0, g, NC), b = add(new THREE.PlaneGeometry(w, h), mStorm, 0, 0, 0.01, g, NC), c3 = add(new THREE.PlaneGeometry(w, h), mRain, 0, 0, 0.02, g, NC);
    for (const m of [a, b, c3]) m.userData.ndSkip = true;
    panes.push({ w });
    // montants et appuis d'acier
    for (let i = 0; i <= Math.round(w / 2.6); i++) add(box(0.22, h + 0.3, 0.3), M(STEEL2), -w / 2 + (i * w) / Math.round(w / 2.6), 0, 0.14, g, NC);
    add(box(w + 0.4, 0.2, 0.34), M(STEEL2), 0, -h / 2 + 0.1, 0.14, g, NC); add(box(w + 0.4, 0.2, 0.34), M(STEEL2), 0, h / 2, 0.14, g, NC); add(box(w + 0.4, 0.1, 0.34), M(STEEL2), 0, 0.2, 0.14, g, NC);
    add(box(w, 0.9, 0.5), M(WALL2), 0, -h / 2 - 0.35, 0.15, g, NC);   // allège
    return g;
  };
  glass(W, 6.6, 0, 3.9 + 0.9, Z0, 0);                      // fond
  glass(D + EXT, 6.6, -W / 2, 4.8, EXT / 2 - 0.5, Math.PI / 2);   // gauche
  glass(D + EXT, 6.6, W / 2, 4.8, EXT / 2 - 0.5, -Math.PI / 2);   // droite
  add(box(W + 0.6, 1.4, 0.6), M(WALL), 0, H - 0.7 - 0.2, Z0 + 0.02, room, NC); add(box(0.6, 1.4, D + EXT), M(WALL), -W / 2, H - 0.9, EXT / 2 - 0.5, room, NC); add(box(0.6, 1.4, D + EXT), M(WALL), W / 2, H - 0.9, EXT / 2 - 0.5, room, NC);
  add(box(0.25, 0.4, D + EXT), M(GOLD), -W / 2 + 0.35, 0.5, EXT / 2 - 0.5, room, NC); add(box(0.25, 0.4, D + EXT), M(GOLD), W / 2 - 0.35, 0.5, EXT / 2 - 0.5, room, NC);

  // ---------- la boule : pendule autour de PIVOT ----------
  const pend = grp(PIVOT[0], PIVOT[1], PIVOT[2]);
  const gold = toon({ color: '#f5b92a' });
  const ball = add(new THREE.SphereGeometry(RAD, 36, 24), gold, 0, -LEN, 0, pend, { cast: true });
  // bandes d'acier horizontales (peintes) autour de la boule
  for (const [yy, rr] of [[0.0, 1.0], [0.55, 0.84], [-0.55, 0.84]]) { const t = add(new THREE.TorusGeometry(RAD * rr * 1.003, 0.07, 8, 40), M('#c98a14'), 0, -LEN + yy * RAD, 0, pend, NC); t.rotation.x = Math.PI / 2; }
  const cap = add(new THREE.CylinderGeometry(0.5, 0.65, 0.5, 14), M(STEEL2), 0, -LEN + RAD + 0.15, 0, pend, NC);
  void ball; void cap;
  const cables = [];
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const m = cyl('#4a5868', pend, { n: 6 }); cables.push({ m, sx, sz }); }
  // les câbles vont du haut de la boule aux 4 coins de la poutre (dans le repère du pendule : ancrage fixe = inverse de la rotation, géré dans state)
  const anchors = [[-2.6, 0, -1.6], [2.6, 0, -1.6], [-2.6, 0, 1.6], [2.6, 0, 1.6]].map((a) => new THREE.Vector3(a[0], H - 0.8 - PIVOT[1], a[2]));
  // vérins jaunes : de la paroi à la boule (suivent la boule)
  const pistons = [];
  for (const [sx, z] of [[-1, -1.6], [1, -1.6], [-1, 0.5], [1, 0.5]]) {
    const wall = add(box(0.9, 1.1, 0.9), M(STEEL2), sx * 6.6, 2.4, PIVOT[2] + z, room, NC);
    void wall;
    pistons.push({ sx, z, a: cyl(GOLD, room, { n: 10 }), b: cyl('#d9e2ea', room, { n: 10 }) });
  }
  // socle de sécurité : cordons autour de la boule
  const posts = [];
  for (let i = 0; i < 12; i++) { const an = (i / 12) * Math.PI * 2; const px = PIVOT[0] + 4.2 * Math.cos(an), pz = PIVOT[2] + 3.6 * Math.sin(an);
    if (pz > 0.4 && Math.abs(px) < 3.6 && false) continue; posts.push([px, pz]); add(new THREE.CylinderGeometry(0.07, 0.09, 1.0, 8), M('#e8e4d8'), px, 0.5, pz, room, NC); add(new THREE.SphereGeometry(0.12, 8, 6), M(GOLD), px, 1.05, pz, room, NC); }
  for (let i = 0; i < posts.length; i++) { const a = posts[i], b = posts[(i + 1) % posts.length]; const m = cyl('#c9382f', room, { n: 5 }); seg3(m, [a[0], 0.95, a[1]], [b[0], 0.95, b[1]], 0.035); }

  // ---------- mobilier : coins salon, plantes, tableaux ----------
  put('meubles/couch_pillows', -6.4, -4.6, { yaw: 0, tint: '#e8483a' }); put('meubles/couch_pillows', 6.4, -4.6, { yaw: 0, tint: '#2f9a94' });
  put('meubles/cactus_medium_A', -4.2, -5.0); put('meubles/cactus_medium_B', 4.2, -5.0); put('meubles/lamp_standing', -4.8, -5.2); put('meubles/lamp_standing', 4.8, -5.2);
  put('meubles/armchair_pillows', -7.0, -1.2, { yaw: 90, tint: '#f2c230' }); put('meubles/armchair_pillows', 7.0, -1.2, { yaw: -90, tint: '#f08a2a' });
  put('meubles/table_small', -6.9, -2.8, { yaw: 90 }); put('meubles/table_small', 6.9, -2.8, { yaw: 90 });
  put('meubles/cactus_small_A', -7.0, 1.6); put('meubles/cactus_small_B', 7.0, 1.6); put('meubles/lamp_standing', -7.2, 3.2); put('meubles/lamp_standing', 7.2, 3.2);
  put('meubles/rug_rectangle_stripes_A', -4.4, 3.4, { s: 1.5 }); put('meubles/rug_rectangle_stripes_B', 4.4, 3.4, { s: 1.5 });
  // petites tables de café avec tasses pour le résultat
  const cafeT = put('meubles/table_small', 3.8, 2.6, { s: 1.1 });
  void cafeT;
  put('cuisine/plate', 3.8, 2.6, { y: 0.9, s: 0.6 });

  // ---------- flèches ----------
  const mkArrow = (col, w = 0.18) => { const g = grp(0, 0, 0, world), sh = add(new THREE.CylinderGeometry(w, w, 1, 8), BAS(col), 0, 0.5, 0, g, NC), hd = add(new THREE.ConeGeometry(w * 2.6, w * 5, 10), BAS(col), 0, 1, 0, g, NC); sh.userData.ndSkip = hd.userData.ndSkip = true;
    const set = (a, b, v = 1) => { g.visible = v > 0.01 && !!a; if (!a) return; const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length() * v; g.position.set(...a); g.quaternion.setFromUnitVectors(UP, d.normalize());
      const l = Math.max(0.01, L - w * 4); sh.scale.set(1, l, 1); sh.position.y = l / 2; hd.position.y = l + w * 2.2; }; g.visible = false; return { g, set }; };
  const arrB = Array.from({ length: 8 }, () => mkArrow('#3aa8ff', 0.16)), arrY = Array.from({ length: 6 }, () => mkArrow('#ffd23a', 0.1));

  const tmp = new THREE.Vector3(), qq = new THREE.Quaternion();
  const state = (S, f) => {
    const phi = S.phi || 0, roll = S.roll || 0;
    room.position.set(0, 0, 0); room.rotation.set(0, 0, roll);
    pend.rotation.z = phi;
    // câbles : du haut de la boule (repère du pendule) aux ancrages (qui, eux, ne tournent pas avec la boule)
    cables.forEach((c, i) => { const top = [c.sx * 0.35, -LEN + RAD * 0.93, c.sz * 0.35]; qq.setFromAxisAngle(new THREE.Vector3(0, 0, 1), -phi); tmp.copy(anchors[i]).applyQuaternion(qq); seg3(c.m, top, [tmp.x, tmp.y, tmp.z], 0.05); });
    // vérins : de la paroi à la surface de la boule (dans le repère du salon)
    const b = ballAt(phi);
    pistons.forEach((p) => { const wa = [p.sx * 6.3, 2.4, PIVOT[2] + p.z], dir = new THREE.Vector3(b[0] - wa[0], b[1] - 2.4 + 0.0 - 0.9, PIVOT[2] - (PIVOT[2] + p.z) * 0), len = dir.length();
      void len; const tgt = [b[0] + p.sx * RAD * 0.8, b[1] - 0.9, PIVOT[2] + p.z * 0.4]; const mid = [(wa[0] + tgt[0]) / 2, (wa[1] + tgt[1]) / 2, (wa[2] + tgt[2]) / 2];
      seg3(p.b, wa, tgt, 0.15); seg3(p.a, wa, mid, 0.26); });
    // ciel : orage + pluie, défilement des nuages
    const st = cl(S.storm || 0); mStorm.opacity = st; mRain.opacity = st > 0.3 ? cl((st - 0.3) / 0.5) : 0;
    const sc = S.scroll || 0; tCalm.offset.x = sc; tStorm.offset.x = sc * 1.6; tRain.offset.y = -f * 0.07; tRain.offset.x = f * 0.012;
    // flèches (monde droit, pas incliné)
    let ib = 0, iy = 0; arrB.concat(arrY).forEach((a) => a.set(null)); const list = S.arr || [];
    for (const [c, a, bb, v] of list) { const pool = c === 'b' ? arrB : arrY, i = c === 'b' ? ib++ : iy++; if (pool[i]) pool[i].set(a, bb, v ?? 1); }
  };
  return { DECK: 0, clouds: [], state, onLight: () => {}, SPOTS: {} };
}
