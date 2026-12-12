// Monde de « Le paratonnerre de Saint-Omer » : la place d'un village du Nord (exterieur.js) avec la maison de l'ancien avocat (terrasse, cheminée, tige, fil),
// la salle du conseil (interieur.js, style bureau, boiseries bordeaux), et une scène de démonstration (x = 300) pour l'explication (gouttière, éclair).
// Animé par S : lampes, rod (0..1 hauteur de la tige), wire (0..1 le fil se déroule), screw (rotation de l'écrou), dMode ('roof' | 'rod'), dBolt (0..1 l'éclair),
// dGutter (gouttes dans la descente d'eau), dHit (0..1 flash d'impact).
import { loadModels } from '../models.js';
import { buildExterieur } from '../library/exterieur.js';
import { buildInterieur } from '../library/interieur.js';
export const DECK = 0;
export const HX = -3.4, HZ = -5.2;           // maison principale (centre)
export const TERRACE = 5.2;                  // hauteur de la terrasse
export const CHIM = [HX + 1.5, HZ - 0.1];    // cheminée (x, z)
export const DX = 300;                       // scène de démonstration
export const ROOM = [200, 0, 0];             // salle du conseil
export async function buildWorld(ctx) {
  const { THREE, P, world, add, box, toon } = ctx;
  const NC = { cast: false };
  const MK = await loadModels(ctx);
  const M = (c) => toon({ color: c });
  const BAS = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const grp = (x, y, z, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const cyl = (rt, rb, h, mat, x, y, z, parent, seg = 14, o = {}) => add(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z, parent, o);
  const sph = (r, mat, x, y, z, parent, o = {}) => add(new THREE.SphereGeometry(r, 14, 10), mat, x, y, z, parent, o);
  const FONT = '900 SZpx Montserrat, "DejaVu Sans", sans-serif';
  const font = (s) => FONT.replace('SZ', s);
  const Z = new THREE.Vector3(0, 0, 1);
  const seg = (a, b, mat, th, parent) => {   // barre fine entre deux points (repère du parent, sans rotation)
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = d.length();
    const m = add(new THREE.BoxGeometry(th, th, 1), mat, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, parent, NC);
    m.scale.z = L; m.quaternion.setFromUnitVectors(Z, d.normalize()); return m;
  };

  // ================= la place =================
  const V = buildExterieur(ctx, MK, { style: 'village', seed: 21, enseignes: ['BOULANGERIE', 'AUBERGE', 'MAIRIE'] });

  // ================= une maison (principale ou démo) =================
  const IRON = M('#3a3f48'), IRON2 = BAS('#aab2c0'), BRICK = M('#b8452e');
  const house = (ox, oz, o = {}) => {
    const g = grp(ox, 0, oz), H = 5, W = 5.2, D = 3;
    add(box(W, H, D), M(o.wall || '#ecd2a0'), 0, H / 2, 0, g, NC);
    add(box(W + 0.5, 0.2, D + 0.5), M('#5a5a68'), 0, H + 0.1, 0, g, NC);                  // dalle de la terrasse
    add(box(W + 0.5, 0.45, 0.14), M('#6a6a78'), 0, H + 0.4, -D / 2 - 0.25 + D + 0.5 - 0.0, g, NC);   // petit rebord avant
    add(box(W + 0.5, 0.45, 0.14), M('#6a6a78'), 0, H + 0.4, -D / 2 - 0.25, g, NC);
    for (const sx of [-1, 1]) add(box(0.14, 0.45, D + 0.5), M('#6a6a78'), sx * (W / 2 + 0.25), H + 0.4, 0, g, NC);
    add(box(W, 0.3, 0.12), M('#8a5a3a'), 0, 2.5, D / 2 + 0.02, g, NC);                       // bandeau de bois
    add(box(1.0, 2.1, 0.12), M('#7a3a2a'), -1.5, 1.05, D / 2 + 0.03, g, NC);                  // porte
    sph(0.06, M('#d8a838'), -1.2, 1.05, D / 2 + 0.12, g, NC);
    for (const wx of [0.4, 1.8]) { add(box(0.9, 1.2, 0.1), M('#7ac0e0'), wx, 1.45, D / 2 + 0.04, g, NC); add(box(1.1, 0.1, 0.18), M('#8a5a3a'), wx, 0.8, D / 2 + 0.07, g, NC);
      add(box(0.3, 1.2, 0.12), M('#2f6f9a'), wx - 0.62, 1.45, D / 2 + 0.06, g, NC); add(box(0.3, 1.2, 0.12), M('#2f6f9a'), wx + 0.62, 1.45, D / 2 + 0.06, g, NC); }
    for (const wx of [-1.5, 0.4, 1.8]) { add(box(0.9, 1.2, 0.1), M('#7ac0e0'), wx, 3.8, D / 2 + 0.04, g, NC); add(box(0.3, 1.2, 0.12), M('#2f6f9a'), wx - 0.62, 3.8, D / 2 + 0.06, g, NC); add(box(0.3, 1.2, 0.12), M('#2f6f9a'), wx + 0.62, 3.8, D / 2 + 0.06, g, NC); }
    // cheminée
    const cx = 1.5, cz = -0.1;
    add(box(0.7, 1.7, 0.7), BRICK, cx, TERRACE + 0.85, cz, g, NC); add(box(0.85, 0.15, 0.85), M('#8a3a28'), cx, TERRACE + 1.77, cz, g, NC);
    for (let i = 0; i < 4; i++) add(box(0.72, 0.03, 0.72), M('#6a2a1c'), cx, TERRACE + 0.3 + i * 0.4, cz, g, NC);
    // la tige : socle à vis, tige, pointe
    const rod = grp(cx, TERRACE + 1.85, cz, g);
    cyl(0.17, 0.2, 0.1, IRON, 0, 0.05, 0, rod, 12, NC);
    const shaft = grp(0, 0.1, 0, rod); const SH = 2.0;
    cyl(0.04, 0.05, SH, IRON, 0, SH / 2, 0, shaft, 10, NC);
    const tip = add(new THREE.ConeGeometry(0.06, 0.4, 10), IRON2, 0, 0.1 + SH + 0.2, 0, rod, NC);
    sph(0.07, IRON2, 0, SH * 0.55, 0, shaft, NC);
    const nut = grp(0, 0.28, 0, shaft); cyl(0.11, 0.11, 0.07, IRON2, 0, 0, 0, nut, 6, NC); for (const a of [0, 2.1, 4.2]) add(box(0.02, 0.02, 0.22), IRON2, Math.cos(a) * 0.1, 0.05, Math.sin(a) * 0.1, nut, NC).rotation.y = -a;
    // le fil : de la base de la tige au sol, par le devant du mur, jusqu'à une pique plantée
    const wx = cx, front = D / 2 + 0.06;
    const path = [[wx, TERRACE + 1.9, cz + 0.18], [wx, TERRACE + 0.9, cz + 0.37], [wx, TERRACE + 0.12, cz + 0.37], [wx, TERRACE + 0.12, front + 0.3], [wx, TERRACE - 0.3, front], [wx, 0.12, front], [wx, 0.05, front + 0.7]];
    const wire = grp(0, 0, 0, g), wireSeg = [];
    for (let i = 0; i < path.length - 1; i++) { const m = seg(path[i], path[i + 1], M('#c8ccd4'), 0.05, wire); m.userData.i = i; wireSeg.push(m); }
    for (let i = 1; i < path.length - 1; i++) add(box(0.14, 0.08, 0.08), IRON, path[i][0], path[i][1], path[i][2], wire, NC);   // pitons
    const stake = grp(wx, 0, front + 0.75, g); cyl(0.07, 0.04, 0.5, IRON, 0, 0.0, 0, stake, 8, NC); add(box(0.4, 0.04, 0.4), IRON, 0, 0.03, 0, stake, NC);
    // descente d'eau (gouttière) le long du mur de gauche
    const gut = grp(-W / 2 - 0.05, 0, D / 2 - 0.2, g);
    cyl(0.1, 0.1, H + 0.1, M('#7a8088'), 0, (H + 0.1) / 2, 0, gut, 10, NC); add(box(0.28, 0.14, D + 0.2), M('#7a8088'), 0, H + 0.1, -D / 2 + 0.2, gut, NC);
    const drops = []; for (let i = 0; i < 9; i++) drops.push(sph(0.1, BAS('#5ab0ff'), 0, 3, 0.2, gut, NC));
    // éclat d'impact
    const hit = sph(0.7, BAS('#fff2a0', { transparent: true, opacity: 0.0 }), cx, TERRACE + 1.9, cz, g, NC);
    return { g, rod, shaft, nut, tip, wireSeg, path, gut, drops, hit, cx, cz, wx, front, stake };
  };
  const HM = house(HX, HZ);
  // décor autour de la maison de l'avocat : tonneaux, caisses, banc, lampadaire, pots
  MK.put('donjon/barrel_large', HX - 3.4, 0, HZ + 2.2, { s: 0.9 }); MK.put('donjon/barrel_small', HX - 3.9, 0, HZ + 1.6, { s: 0.9 });
  MK.put('cuisine/crate_potatoes', HX + 3.4, 0, HZ + 2.1, { s: 0.7 }); MK.put('cuisine/crate_onions', HX + 4.0, 0, HZ + 1.6, { s: 0.7 });

  // ================= salle du conseil =================
  const R = buildInterieur(ctx, MK, { style: 'bureau', at: ROOM, seed: 91, w: 11, d: 8, h: 4.2, murs: { haut: '#a83a4a', bas: '#4a2a1c', liseré: '#e8c070' }, sol: 'damier', solCol: ['#e8dcc0', '#3a2a30'], dehors: 'jour' });
  const rg = R.group;
  // l'estrade des conseillers (au fond), une barre, des bancs, deux portraits en cadres (Galilée, Descartes)
  add(box(7.0, 0.35, 1.8), M('#6a4228'), 0, 0.17, -3.2, rg, NC); add(box(6.6, 1.0, 0.7), M('#8a5a32'), 0, 0.85, -2.6, rg, NC); add(box(6.8, 0.1, 0.9), M('#b87a42'), 0, 1.38, -2.6, rg, NC);
  for (const sx of [-2.4, 0, 2.4]) { MK.put('meubles/chair_B', sx, -3.4, { y: 0.35, s: 1.0 }); }
  add(box(2.6, 0.9, 0.1), M('#8a5a32'), 0, 0.45, 0.9, rg, NC);   // la barre
  for (const sx of [-1, 1]) add(box(1.5, 0.45, 0.5), M('#8a5a32'), sx * 4.2, 0.22, 2.4, rg, NC);
  const portrait = (x, txt, col) => {
    const t = P.tex(cv(256, 320, (g, w, h) => { g.fillStyle = '#e8c070'; g.fillRect(0, 0, w, h); g.fillStyle = col; g.fillRect(14, 14, w - 28, h - 28); g.fillStyle = '#e8b890'; g.beginPath(); g.ellipse(w / 2, 120, 52, 62, 0, 0, 7); g.fill(); g.fillStyle = '#f2f2f2'; g.beginPath(); g.ellipse(w / 2, 82, 56, 34, 0, 0, 7); g.fill(); g.fillStyle = '#271925'; g.fillRect(w / 2 - 28, 118, 12, 8); g.fillRect(w / 2 + 16, 118, 12, 8); g.fillRect(w / 2 - 18, 160, 36, 6);
      g.fillStyle = '#271925'; g.fillRect(40, 210, w - 80, 60); g.fillStyle = '#fff4d0'; g.textAlign = 'center'; g.font = font(txt.length > 7 ? 30 : 36); g.fillText(txt, w / 2, 252); }), 1, 1);
    const m = add(new THREE.PlaneGeometry(1.3, 1.62), toon({ map: t }), x, 2.7, -3.94, rg, NC); return m;
  };
  portrait(-1.6, 'GALILÉE', '#2f6f9a'); portrait(1.6, 'DESCARTES', '#4a8a5a');
  MK.put('donjon/candle_triple', -2.6, -2.6, { y: 1.43, s: 0.4 }); MK.put('donjon/candle_triple', 2.6, -2.6, { y: 1.43, s: 0.4 });
  MK.put('meubles/book_set', 0.6, -2.6, { y: 1.43 });

  // ================= scène de démonstration (x = 300) =================
  const V2 = buildExterieur(ctx, MK, { style: 'village', seed: 33, at: [DX, 0, 0], enseignes: ['LIBRAIRIE', 'CAFÉ', 'ÉCOLE'] });
  const DH = house(DX, -5.2, { wall: '#d8b88a' });
  
  MK.put('donjon/barrel_large', DX - 4.2, 0, -2.4, { s: 0.9 }); MK.put('cuisine/crate_potatoes', DX + 4.5, 0, -2.4, { s: 0.7 });
  // l'éclair : un zigzag fixe, révélé par morceaux
  const bolt = grp(0, 0, 0, world), boltSeg = [];
  const zig = (x0, y0, x1, y1, z, n = 9) => { const pts = []; for (let i = 0; i <= n; i++) { const t = i / n, jit = i === 0 || i === n ? 0 : Math.sin(i * 5.1) * 0.9; pts.push([x0 + (x1 - x0) * t + jit, y0 + (y1 - y0) * t, z]); } return pts; };
  const BOLTS = {
    roof: zig(DX + DH.cx, 17, DX + DH.cx - 0.1, TERRACE + 1.7, -5.3),                                    // tombe sur le toit (sans pointe)
    rod: zig(DX + DH.cx, 17, DX + DH.cx, TERRACE + 4.3, -5.3),                                              // touche la pointe
  };
  const boltMat = BAS('#fffbd0'), boltGlow = BAS('#ffe060', { transparent: true, opacity: 0.55 });
  const mkBolt = (pts) => { const arr = []; for (let i = 0; i < pts.length - 1; i++) { const a = seg(pts[i], pts[i + 1], boltMat, 0.14, bolt), b = seg(pts[i], pts[i + 1], boltGlow, 0.5, bolt); arr.push([a, b]); } return arr; };
  const boltRoof = mkBolt(BOLTS.roof), boltRod = mkBolt(BOLTS.rod);
  const wireGlow = DH.wireSeg.map((m, i) => { const P0 = DH.path[i], P1 = DH.path[i + 1];
    return seg([DX + P0[0], P0[1], -5.2 + P0[2]], [DX + P1[0], P1[1], -5.2 + P1[2]], BAS('#ffe060', { transparent: true, opacity: 0.75 }), 0.2, world); });
  wireGlow.forEach((m) => { m.visible = false; });
  const groundFlash = sph(1.0, BAS('#fff2a0', { transparent: true, opacity: 0 }), DX + DH.cx, 0.15, -5.2 + DH.front + 0.75, world, NC); groundFlash.scale.y = 0.25;
  const roofGlow = sph(0.9, BAS('#ff8a30', { transparent: true, opacity: 0 }), DX + DH.cx, TERRACE + 1.9, -5.3, world, NC);

  const state = (S = {}, f = 0) => {
    V.state(S, f); V2.state(S, f); R.state(S, f);
    const k = (v, d = 0) => (v === undefined ? d : v), sm = (t) => t * t * (3 - 2 * t), clamp = (x) => Math.max(0, Math.min(1, x));
    // maison principale : la tige
    const rd = clamp(k(S.rod, 1));
    HM.rod.visible = rd > 0.01; HM.shaft.scale.y = Math.max(0.01, sm(rd)); HM.tip.position.y = 0.1 + 2.0 * sm(rd) + 0.2;
    HM.nut.rotation.y = k(S.screw) * 1.0; 
    const wr = clamp(k(S.wire, 1)); HM.wireSeg.forEach((m, i) => { m.visible = wr > (i / HM.wireSeg.length) + 0.001 && rd > 0.3; });
    // démo
    const mode = S.dMode || 'roof';
    DH.rod.visible = mode === 'rod'; DH.wireSeg.forEach((m) => { m.visible = mode === 'rod'; }); DH.stake.visible = mode === 'rod';
    const b = clamp(k(S.dBolt)), arr = mode === 'rod' ? boltRod : boltRoof, other = mode === 'rod' ? boltRoof : boltRod;
    other.forEach(([a, c]) => { a.visible = c.visible = false; });
    const flick = b > 0 && b < 1 ? 0.7 + 0.3 * Math.sin(f * 3.1) ** 2 : 1;
    arr.forEach(([a, c], i) => { const on = b > 0.001 && b < 0.96 && i / arr.length < b * 1.1; a.visible = c.visible = on; c.material.opacity = 0.55 * flick; });
    // le long du fil : lueur qui avance quand l'éclair a touché la pointe
    const w = clamp(k(S.dWire));
    wireGlow.forEach((m, i) => { m.visible = mode === 'rod' && w > 0.001 && w < 1 && i / wireGlow.length < w * 1.15 && (i / wireGlow.length) > w * 1.15 - 0.45; });
    const hitT = clamp(k(S.dHit)); roofGlow.material.opacity = mode === 'roof' ? 0.8 * Math.sin(Math.PI * hitT) : 0; roofGlow.scale.setScalar(0.7 + hitT * 1.0);
    groundFlash.material.opacity = mode === 'rod' ? 0.6 * Math.sin(Math.PI * clamp(k(S.dGround))) : 0; groundFlash.scale.set(0.3 + 0.4 * clamp(k(S.dGround)), 0.15, 0.3 + 0.4 * clamp(k(S.dGround)));
    // gouttes dans la descente d'eau de la maison de démo
    DH.drops.forEach((d, i) => { d.visible = !!S.dGutter; if (!S.dGutter) return; const ph = ((f * 0.028 + i / DH.drops.length) % 1); d.position.set(0, 5.3 - ph * 5.1, 0.2 - (ph < 0.1 ? (0.1 - ph) * 0 : 0)); d.scale.set(0.8, 1.3 - ph * 0.3, 0.8); });
    // un peu de vent dans la scène : la tige de la maison de démo reste droite
  };
  return { DECK: 0, clouds: V.clouds || [], state, onLight: () => {}, SPOTS: V.SPOTS, ROOM: R.SPOTS };
}
