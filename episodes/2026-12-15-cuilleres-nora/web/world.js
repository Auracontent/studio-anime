// Monde de « Les cuillères de Nora » (Vie quotidienne) : un marché de Noël enneigé (exterieur.js, style « noel »), deux chalets côte à côte
// (thé de Nora à gauche, chocolat chaud de Gaétan à droite) + une scène bleue de démonstration (x ~ 40) pour l'explication.
// Animé par S : ag [x,y,z] / agFill / agSpoon / agVis (le verre de Nora qu'on manipule), kBlend / kTilt / stream (la théière), nTea (verres de thé remplis),
// gFill (verres fins de Gaétan remplis), gCrack (nombre de verres fendus), spill (chocolat renversé), jBlend / jTarget / jTilt / jStream (le pichet de Gaétan).
// Démo : dMode ('hot' | 'spoon' | 'warm' | 'mug'), dT (0..1), dCrack (0..1), dIn / dOut (couleur de la paroi 0 froid .. 1 chaud), dStream (0..1).
import { loadModels } from '../models.js';
import { buildExterieur } from '../library/exterieur.js';
export const DECK = 0;
export const TY = 1.0;                                   // hauteur des comptoirs
export const NORA = [-2.8, 0, -0.55], GAET = [2.3, 0, -0.55];
export const BUCKET = [-3.65, 0, 0.3];
export const GL_N = [-1.9, 1.0, 0.78];                   // le verre de Nora (position de repos)
export const DEMO = [40, 0, 0];
const NORA_X = (i) => -3.1 + 0.3 * (i % 8), NORA_Z = (i) => (i < 8 ? 0.58 : 0.2);
const GAET_X = (i) => 1.0 + 0.35 * (i % 7), GAET_Z = (i) => (i < 7 ? 0.62 : 0.2);
export const NORA_GL = (i) => [NORA_X(i), TY, NORA_Z(i)];
export const GAET_GL = (i) => [GAET_X(i), TY, GAET_Z(i)];
export const GFILL_T = (i) => 1652 + i * 4.4;           // image où le verre fin i est rempli
export const GCRACK_T = [1733, 1744, 1757, 1792, 1798, 1804, 1809, 1814, 1818, 1822, 1826, 1830, 1834, 1838];   // image où le verre i se fend
export async function buildWorld(ctx) {
  const { THREE, P, world, add, box, toon } = ctx;
  const NC = { cast: false };
  const MK = await loadModels(ctx);
  const M = (c, o = {}) => toon({ color: c, ...o });
  const BAS = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const grp = (x, y, z, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const cyl = (rt, rb, h, mat, x, y, z, parent, seg = 16, o = {}) => add(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z, parent, o);
  const sph = (r, mat, x, y, z, parent, o = {}) => add(new THREE.SphereGeometry(r, 14, 10), mat, x, y, z, parent, o);
  const FONT = '900 SZpx Montserrat, "DejaVu Sans", sans-serif';
  const font = (s) => FONT.replace('SZ', s);
  const smooth = (t) => t * t * (3 - 2 * t);
  const k = (v, d = 0) => (v === undefined ? d : v);

  // ================= la place du marché =================
  const V = buildExterieur(ctx, MK, { style: 'noel', seed: 515, enseignes: ['BOULANGERIE', 'LIBRAIRIE', 'MAIRIE', 'FLEURISTE', 'CAFÉ'] });
  const room = V.group;
  const put = (n, x, z, op) => V.put(n, x, z, op);
  const lights = [];
  const lamp = (x, y, z, col = '#ffc880', I = 7) => { const L = new THREE.PointLight(col, I, 9, 2); L.position.set(x, y, z); world.add(L); lights.push({ L, I0: I }); };

  // ---------- un chalet de marché ----------
  const signT = (txt, bg, fg) => P.tex(cv(512, 128, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(10, 10, w - 20, h - 20);
    g.fillStyle = fg; g.font = font(txt.length > 8 ? 60 : 78); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 4); }), 1, 1);
  const chalet = (cx, o) => {
    const G = grp(cx, 0, 0, world), wood = M(o.wood), dark = M(o.dark || '#5a3a22');
    add(box(3.8, 2.7, 0.12), wood, 0, 1.35, -1.7, G); add(box(0.12, 2.7, 2.6), wood, -1.9, 1.35, -0.45, G); add(box(0.12, 2.7, 2.6), wood, 1.9, 1.35, -0.45, G);
    for (const sx of [-1.9, 1.9]) add(box(0.2, 3.1, 0.2), dark, sx, 1.55, 0.85, G);
    // toit : pente vers l'avant, bord rouge/bleu, neige dessus
    const roof = add(box(4.3, 0.16, 3.5), M(o.roof), 0, 3.2, -0.45, G); roof.rotation.x = 0.1;
    const snow = add(box(4.4, 0.22, 3.55), M('#f4f8ff'), 0, 3.36, -0.45, G, NC); snow.rotation.x = 0.1;
    // comptoir
    add(box(o.cw, 0.1, 1.2), M(o.top), o.cx, TY - 0.05, 0.25, G); add(box(o.cw, 0.9, 0.1), M(o.front), o.cx, 0.45, 0.8, G); add(box(o.cw + 0.1, 0.06, 0.16), dark, o.cx, TY + 0.02, 0.82, G, NC);
    for (let i = 0; i < 6; i++) add(box(0.04, 0.8, 0.02), M(o.dark || '#5a3a22'), o.cx - o.cw / 2 + 0.3 + i * (o.cw - 0.6) / 5, 0.45, 0.86, G, NC);
    // enseigne
    const sg = add(box(2.5, 0.62, 0.1), dark, 0, 2.72, 1.0, G); add(new THREE.PlaneGeometry(2.36, 0.5), new THREE.MeshBasicMaterial({ map: signT(o.sign, o.signBg, o.signFg) }), 0, 2.72, 1.06, G, NC);
    // guirlande de petites lampes le long du bord du toit
    for (let i = 0; i < 20; i++) { const t = i / 19; add(new THREE.SphereGeometry(0.07, 6, 5), BAS(['#ffe08a', '#ff8a5a', '#fff2c0', '#7ad0ff'][i % 4]), -2.0 + 4.0 * t, 3.0 - 0.18 * Math.sin(Math.PI * t * 3) ** 2, 1.12, G, NC); }
    // étagère du fond
    for (const y of [1.55, 2.15]) add(box(3.4, 0.07, 0.4), dark, 0, y, -1.45, G, NC);
    return G;
  };
  const GN = chalet(-2.1, { wood: '#c8884a', roof: '#d8321f', top: '#e4b070', front: '#a8683a', sign: 'THÉ MAISON', signBg: '#f6ecd0', signFg: '#7a3aa8', cx: 0.2, cw: 2.8 });
  const GG = chalet(2.1, { wood: '#7a8aa0', roof: '#2f6f8f', top: '#d8b894', front: '#5a6a80', sign: 'CHOCOLAT', signBg: '#5a2e1a', signFg: '#fff4e0', cx: 0.0, cw: 3.2, dark: '#3a2a22' });
  lamp(-2.1, 2.6, 0.8); lamp(2.1, 2.6, 0.8); lamp(0, 3.8, 3.0, '#ffd8a0', 5);

  // ---------- les boîtes à thé de Nora, les pots de Gaétan ----------
  const tins = ['#d8321f', '#2f7ae0', '#f2c230', '#4a9a5a', '#7a3aa8', '#e8884a'];
  for (let i = 0; i < 8; i++) { const x = -3.4 + i * 0.45, y = i % 2 ? 1.62 : 2.22; cyl(0.15, 0.15, 0.3, M(tins[i % 6]), x - 0.0, y + 0.18, -1.45, GN, 12, NC).position.x += 0.0; }
  for (let i = 0; i < 7; i++) { const x = -1.4 + 0.45 * i; add(box(0.3, 0.3, 0.3), M(['#5a2e1a', '#c8883a', '#f4ecd8'][i % 3]), x - 0.0, 1.72, -1.45, GG, NC); }
  for (let i = 0; i < 5; i++) cyl(0.13, 0.13, 0.3, M(['#e8e2d0', '#b8d8e8', '#f2c230', '#d8321f', '#4a9a5a'][i]), -1.2 + i * 0.45, 2.34, -1.45, GG, 12, NC);
  put('cuisine/crate_potatoes', -4.35, 0.2, { s: 0.55 }); put('donjon/barrel_small', 4.4, 0.5, { s: 0.8 }); put('donjon/box_small', 0.0, 1.2, { s: 0.7 });
  put('donjon/stool', -0.2, 1.4, { s: 0.9 });

  // ---------- verres, cuillères ----------
  const GLASS = BAS('#cfe8f4', { transparent: true, opacity: 0.26 });
  const mkGlass = (parent, r, h, teaCol, withSpoon = true, x = 0, y = 0, z = 0) => {
    const g = grp(x, y, z, parent);
    const shell = cyl(r, r * 0.88, h, GLASS.clone(), 0, h / 2, 0, g, 14, NC); shell.userData.ndSkip = true;
    cyl(r * 0.95, r * 0.85, 0.02, M('#e8f4fa'), 0, 0.012, 0, g, 12, NC); const rim = add(new THREE.TorusGeometry(r, 0.008, 5, 16), BAS('#ffffff'), 0, h, 0, g, NC); rim.rotation.x = Math.PI / 2;
    const tea = cyl(r * 0.86, r * 0.8, h * 0.82, BAS(teaCol), 0, h * 0.41 + 0.02, 0, g, 14, NC); tea.userData.full = h * 0.82;
    const sp = grp(0, 0.04, 0, g); cyl(0.013, 0.013, h * 1.25, M('#d8dee6'), 0, h * 0.62, 0, sp, 6, NC); const bowl = sph(0.04, M('#e4e8ee'), 0, h * 1.28, 0, sp, NC); bowl.scale.set(1, 1.35, 0.4);
    sp.rotation.z = -0.2; sp.visible = withSpoon;
    return { g, tea, sp, shell, r, h };
  };
  // les verres de Nora (16) : thé + cuillère plantée
  const nGl = []; for (let i = 0; i < 16; i++) { const p = NORA_GL(i); const gl = mkGlass(world, 0.1, 0.26, '#ff8a0a', true, p[0], p[1], p[2]); gl.sp.rotation.z = -0.2 + (i % 3) * 0.12; gl.sp.rotation.x = ((i * 7) % 5 - 2) * 0.06; nGl.push(gl); }
  // le verre qu'on manipule (plus grand)
  const AG = mkGlass(world, 0.11, 0.29, '#ff8a0a', true); AG.g.scale.setScalar(1.15);
  // verres fins de Gaétan (14) : chocolat
  const gGl = []; for (let i = 0; i < 14; i++) { const p = GAET_GL(i); const gl = mkGlass(world, 0.085, 0.34, '#8a4a24', false, p[0], p[1], p[2]); gl.shell.material.opacity = 0.4;
    const crack = grp(0, 0.16, 0.09, gl.g); for (const [dx, dy, rz, hh] of [[0, 0.1, 0.5, 0.11], [0.02, 0.0, -0.6, 0.11], [-0.01, -0.09, 0.4, 0.1]]) { const c = add(box(0.011, hh, 0.011), BAS('#271925'), dx, dy, 0, crack, NC); c.rotation.z = rz; }
    crack.visible = false; gl.crack = crack; gGl.push(gl); }
  // le chocolat qui se renverse sur le comptoir de Gaétan + gouttes sur la façade
  const spill = grp(2.1, TY + 0.005, 0.42); const spillM = add(box(3.0, 0.03, 1.0), M('#5a2e1a'), 0, 0.01, 0, spill, NC);
  const drips = []; for (let i = 0; i < 7; i++) { const d = add(box(0.07, 0.8, 0.03), M('#5a2e1a'), 0.55 + i * 0.42, 0.42, 0.86, GG, NC); d.userData.i = i; drips.push(d); }
  spill.visible = false;

  // ---------- théière de Nora ----------
  const KT = grp(-0.7, TY, 0.2); const kb = sph(0.2, M('#2c9c9a'), 0, 0.2, 0, KT); kb.scale.set(1, 0.85, 1);
  cyl(0.1, 0.12, 0.05, M('#2c9c9a'), 0, 0.37, 0, KT, 10, NC); sph(0.04, M('#f2c230'), 0, 0.42, 0, KT, NC);
  const spout = add(new THREE.CylinderGeometry(0.03, 0.05, 0.3, 8), M('#2c9c9a'), -0.26, 0.26, 0, KT, NC); spout.rotation.z = 1.0;
  const handle = add(new THREE.TorusGeometry(0.11, 0.025, 6, 12, Math.PI), M('#f2c230'), 0.22, 0.22, 0, KT, NC); handle.rotation.z = -Math.PI / 2;
  const stream = cyl(0.028, 0.028, 1, BAS('#e8902a'), 0, 0.5, 0, world, 6, NC); stream.visible = false; stream.userData.ndSkip = true;
  // ---------- pichet de Gaétan (chocolat) + grand pot ----------
  const JG = grp(3.1, TY, 0.2); const jb = cyl(0.13, 0.16, 0.34, M('#e8e2d0'), 0, 0.17, 0, JG); cyl(0.06, 0.05, 0.08, M('#e8e2d0'), -0.14, 0.34, 0, JG, 8, NC); const jh = add(new THREE.TorusGeometry(0.1, 0.022, 6, 12, Math.PI), M('#2b2f36'), 0.17, 0.2, 0, JG, NC); jh.rotation.z = -Math.PI / 2;
  const jStream = cyl(0.028, 0.028, 1, BAS('#7a3e1c'), 0, 0.5, 0, world, 6, NC); jStream.visible = false; jStream.userData.ndSkip = true;
  const pot = grp(3.35, TY, -0.1, world); cyl(0.3, 0.26, 0.5, M('#c8783a'), 0, 0.25, 0, pot); cyl(0.31, 0.31, 0.05, M('#8a4a22'), 0, 0.52, 0, pot, 16, NC); cyl(0.26, 0.26, 0.02, M('#5a2e1a'), 0, 0.5, 0, pot, 16, NC);
  add(box(0.18, 0.05, 0.05), M('#8a4a22'), 0.36, 0.38, 0, pot, NC); add(box(0.18, 0.05, 0.05), M('#8a4a22'), -0.36, 0.38, 0, pot, NC);

  // ---------- le seau d'eau tiède (le plant) ----------
  const bk = grp(BUCKET[0], 0, BUCKET[2]);
  const bkM = M('#8a929c'); bkM.side = THREE.DoubleSide;
  add(new THREE.CylinderGeometry(0.34, 0.27, 0.56, 22, 1, true), bkM, 0, 0.28, 0, bk); cyl(0.27, 0.27, 0.03, M('#6a727c'), 0, 0.02, 0, bk, 18, NC);
  const rimT = add(new THREE.TorusGeometry(0.34, 0.025, 6, 22), M('#4a525c'), 0, 0.56, 0, bk, NC); rimT.rotation.x = Math.PI / 2;
  cyl(0.325, 0.325, 0.01, BAS('#7ec8ee'), 0, 0.46, 0, bk, 22, NC); const bh = add(new THREE.TorusGeometry(0.34, 0.022, 6, 18, Math.PI), M('#3a3f48'), 0, 0.57, 0, bk, NC); bh.rotation.y = 0.0;
  for (const dy of [0.2, 0.4]) { const rg = add(new THREE.TorusGeometry(0.3 + dy * 0.12, 0.012, 5, 22), M('#6a727c'), 0, dy, 0, bk, NC); rg.rotation.x = Math.PI / 2; }

  // ================= la scène de démonstration (bleue) =================
  const D = grp(DEMO[0], 0, DEMO[2]);
  const floorT = P.tex(cv(128, 128, (g, w, h) => { g.fillStyle = '#243a78'; g.fillRect(0, 0, w, h); g.fillStyle = '#2c4690'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) g.fillRect(i * 32, j * 32, 32, 32); }), 6, 6);
  add(new THREE.PlaneGeometry(40, 30), toon({ map: floorT }), 0, 0, 0, D, NC).rotation.x = -Math.PI / 2;
  add(new THREE.PlaneGeometry(40, 16), M('#7a9af0'), 0, 8, -4.2, D, NC);
  add(box(5.4, 0.16, 1.8), M('#d9a35e'), 0, 0.68, 0.3, D); for (const x of [-2.4, 2.4]) add(box(0.2, 0.6, 0.2), M('#8a5a32'), x, 0.3, 0.3, D, NC);
  const DY = 0.76, GX = -1.0, GR = 0.4, GH = 0.9;
  const dG = grp(GX, DY, 0.3, D);
  const ringOut = add(new THREE.CylinderGeometry(GR + 0.06, GR + 0.06, GH, 24, 1, true), BAS('#3a6ae8', { transparent: true, opacity: 0.4, side: THREE.DoubleSide }), 0, GH / 2, 0, dG, NC); ringOut.userData.ndSkip = true;
  const ringIn = add(new THREE.CylinderGeometry(GR, GR, GH, 24, 1, true), BAS('#3a6ae8', { transparent: true, opacity: 0.45, side: THREE.DoubleSide }), 0, GH / 2, 0, dG, NC); ringIn.userData.ndSkip = true;
  cyl(GR + 0.06, GR + 0.06, 0.05, M('#cfe0f8'), 0, 0.02, 0, dG, 24, NC);
  const liq = cyl(GR - 0.03, GR - 0.03, GH * 0.8, BAS('#ff9a2a'), 0, GH * 0.4 + 0.04, 0, dG, 22, NC); liq.userData.full = GH * 0.8;
  const dSp = grp(0.05, 0.04, 0, dG); cyl(0.03, 0.03, GH * 1.25, M('#d8dee6'), 0, GH * 0.62, 0, dSp, 8, NC); const dBowl = sph(0.1, M('#e4e8ee'), 0, GH * 1.25, 0, dSp, NC); dBowl.scale.set(1, 1.3, 0.4); dSp.rotation.z = -0.12; dSp.visible = false;
  const dCrack = grp(0, GH * 0.5, GR + 0.08, dG); for (const [dx, dy, rz, hh] of [[0, 0.3, 0.5, 0.3], [0.05, 0.05, -0.6, 0.28], [-0.03, -0.2, 0.45, 0.26], [0.04, -0.4, -0.5, 0.2]]) { const c = add(box(0.03, hh, 0.03), BAS('#271925'), dx, dy, 0, dCrack, NC); c.rotation.z = rz; } dCrack.visible = false;
  const orbs = []; for (let i = 0; i < 24; i++) { const o = sph(0.05, BAS('#ff8a30'), 0, 0, 0, D, NC); o.visible = false; o.userData.ndSkip = true; orbs.push(o); }
  // bassine d'eau tiède + petit verre dedans
  const tub = grp(1.0, DY, 0.3, D); cyl(0.62, 0.5, 0.42, M('#d8dee8'), 0, 0.21, 0, tub); cyl(0.57, 0.57, 0.02, BAS('#9ae0ff'), 0, 0.41, 0, tub, 20, NC);
  const tubG = mkGlass(tub, 0.26, 0.62, '#ffd060', false, 0.0, 0.2, 0.0); tubG.shell.material.opacity = 0.5; tub.visible = false;
  // tasse sous le robinet
  const mugG = grp(1.7, DY, 0.4, D); cyl(0.26, 0.23, 0.42, M('#e8e2d6'), 0, 0.21, 0, mugG); const mh = add(new THREE.TorusGeometry(0.14, 0.04, 8, 14, Math.PI), M('#e8e2d6'), 0.3, 0.22, 0, mugG, NC); mh.rotation.z = -Math.PI / 2;
  const mugLiq = cyl(0.22, 0.2, 0.3, BAS('#8a4a22'), 0, 0.21, 0, mugG, 16, NC); mugLiq.visible = false;
  const faucet = grp(1.7, DY + 1.5, 0.4, D); cyl(0.05, 0.05, 0.9, M('#9aa0aa'), 0, 0.4, -0.1, faucet, 8, NC); cyl(0.05, 0.05, 0.4, M('#9aa0aa'), 0, 0.85, 0.08, faucet, 8, NC).rotation.x = Math.PI / 2; sph(0.07, M('#9aa0aa'), 0, 0.85, 0.28, faucet, NC);
  const dStream = cyl(0.035, 0.035, 1, BAS('#7ac8ff'), 1.7, 0, 0.68, D, 6, NC); dStream.visible = false; dStream.userData.ndSkip = true;
  mugG.visible = false; faucet.visible = false;
  D.visible = true;

  // ================= état =================
  const ringCol = (v) => { const c = new THREE.Color('#3a6ae8'); return c.lerp(new THREE.Color('#ff4a10'), Math.max(0, Math.min(1, v))); };
  const state = (S, f) => {
    V.state(S, f);
    if (S.bk) bk.position.set(S.bk[0], S.bk[1], S.bk[2]);
    for (const { L, I0 } of lights) L.intensity = I0 * (0.96 + 0.04 * Math.sin(f * 0.37 + I0));
    // verres de thé de Nora
    nGl.forEach((gl, i) => { const on = i < k(S.nTea); gl.tea.visible = on; gl.tea.scale.y = on ? 1 : 0.01; gl.tea.position.y = gl.h * 0.41 + 0.02; });
    // le verre qu'on manipule
    const ag = S.ag || GL_N; AG.g.visible = !!S.agVis; AG.g.position.set(ag[0], ag[1], ag[2]);
    const fl = k(S.agFill); AG.tea.visible = fl > 0.01; AG.tea.scale.y = Math.max(0.01, fl); AG.tea.position.y = 0.02 + (AG.tea.userData.full * Math.max(0.01, fl)) / 2;
    const sp = k(S.agSpoon, 1); AG.sp.visible = sp > 0.01; AG.sp.position.y = 0.04 + (1 - smooth(sp)) * 0.55; AG.sp.rotation.z = -0.2 * smooth(sp) + (1 - sp) * 0.7;
    // théière : repos (-0.7) ou en pose de versage au-dessus du verre manipulé
    const kb_ = smooth(k(S.kBlend)), tilt = k(S.kTilt) * 0.95, c = Math.cos(tilt), s = Math.sin(tilt);
    const tipOff = [-0.3 * c - 0.2 * s, -0.3 * s + 0.2 * c];
    const kHome = [-0.7, TY, 0.2], kPour = [ag[0] - tipOff[0], ag[1] + 0.52 - tipOff[1], ag[2]];
    KT.position.set(kHome[0] + (kPour[0] - kHome[0]) * kb_, kHome[1] + (kPour[1] - kHome[1]) * kb_, kHome[2] + (kPour[2] - kHome[2]) * kb_); KT.rotation.z = tilt;
    const sOn = k(S.stream) > 0.01; stream.visible = sOn;
    if (sOn) { const topY = KT.position.y + tipOff[1], botY = ag[1] + 0.02 + AG.tea.userData.full * Math.max(0.02, fl) * 1.15, hh = Math.max(0.02, topY - botY); stream.scale.set(1, hh, 1); stream.position.set(ag[0], botY + hh / 2, ag[2]); }
    // verres fins de Gaétan : remplissage, fêlures
    gGl.forEach((gl, i) => { const fT = ramp01(f, GFILL_T(i), GFILL_T(i) + 6), cr = f >= GCRACK_T[i], full = k(S.gFill) >= 1 ? fT : fT;
      gl.tea.visible = full > 0.01 && !(cr && k(S.spill) > 0.5); gl.tea.scale.y = Math.max(0.01, full); gl.tea.position.y = 0.02 + (gl.tea.userData.full * Math.max(0.01, full)) / 2;
      gl.crack.visible = cr; const sh = cr ? Math.min(1, (f - GCRACK_T[i]) / 4) : 0; gl.g.rotation.z = sh * 0.07 * (i % 2 ? 1 : -1) * Math.exp(-(f - GCRACK_T[i]) / 25) + (cr ? 0.03 * (i % 2 ? 1 : -1) : 0);
      gl.shell.material.color.set(cr ? '#ffe0c0' : '#cfe8f4'); });
    const sp2 = k(S.spill); spill.visible = sp2 > 0.01; spillM.scale.set(Math.max(0.05, smooth(sp2)), 1, Math.max(0.1, 0.4 + 0.6 * smooth(sp2)));
    drips.forEach((d, i) => { const t = Math.max(0, Math.min(1, sp2 * 1.6 - i * 0.12)); d.visible = t > 0.02; d.scale.y = Math.max(0.01, t); d.position.y = TY - 0.1 - 0.4 * t; });
    // pichet
    const jb_ = smooth(k(S.jBlend)), jt = k(S.jTilt) * 0.95, jc = Math.cos(jt), js = Math.sin(jt), jTip = [-0.17 * jc - 0.34 * js, -0.17 * js + 0.34 * jc];
    const jIdx = Math.max(0, Math.min(13, Math.round(k(S.jTarget)))), jg = GAET_GL(jIdx), jHome = [3.05, TY, 0.2], jPour = [jg[0] - jTip[0] + 0.02, jg[1] + 0.52 - jTip[1], jg[2]];
    JG.position.set(jHome[0] + (jPour[0] - jHome[0]) * jb_, jHome[1] + (jPour[1] - jHome[1]) * jb_, jHome[2] + (jPour[2] - jHome[2]) * jb_); JG.rotation.z = jt;
    jStream.visible = k(S.jStream) > 0.01; if (jStream.visible) { const topY = JG.position.y + jTip[1], botY = jg[1] + 0.34 * 0.5, hh = Math.max(0.02, topY - botY); jStream.scale.set(1, hh, 1); jStream.position.set(jg[0], botY + hh / 2, jg[2]); }
    // démo
    const mode = S.dMode || 'off', dT = k(S.dT);
    ringIn.material.color.copy(ringCol(k(S.dIn))); ringOut.material.color.copy(ringCol(k(S.dOut)));
    liq.visible = mode === 'hot' || mode === 'spoon'; liq.scale.y = Math.max(0.05, mode === 'hot' ? smooth(Math.min(1, dT * 3)) : 1); liq.position.y = 0.04 + (liq.userData.full * liq.scale.y) / 2;
    dSp.visible = mode === 'spoon'; dCrack.visible = k(S.dCrack) > 0.01; dG.rotation.z = k(S.dCrack) > 0.01 ? 0.03 * Math.sin(f * 2.3) * (1 - k(S.dCrack)) : 0;
    dG.visible = mode !== 'warm' && mode !== 'mug';
    tub.visible = mode === 'warm'; tubG.g.position.y = 0.34 - 0.2 * smooth(Math.min(1, dT * 2)) ; tubG.tea.visible = false;
    mugG.visible = mode === 'mug'; faucet.visible = mode === 'mug';
    const mugOn = mode === 'mug' && k(S.dStream) > 0.01; dStream.visible = mugOn;
    if (mugOn) { const top = DY + 1.5 + 0.85, bot = DY + 0.5 - (S.dT > 0.55 ? 0.0 : 0.12), hh = top - bot; dStream.scale.set(1, hh, 1); dStream.position.set(1.7, bot + hh / 2, 0.68); dStream.material.color.set(S.dT > 0.55 ? '#7a4a22' : '#7ac8ff'); }
    mugLiq.visible = mode === 'mug' && dT > 0.2; mugLiq.material.color.set(dT > 0.55 ? '#6a3a1c' : '#9ad4ee'); mugLiq.scale.y = dT > 0.55 ? 1 : 0.55;
    orbs.forEach((o, i) => { const on = (mode === 'hot' || mode === 'spoon' || mode === 'warm') && dT > 0.05; o.visible = on; if (!on) return;
      const a = (i / orbs.length) * 6.283 + (i % 3) * 0.2, ph = (f * 0.024 + i * 0.137) % 1;
      if (mode === 'hot') { const rr = 0.1 + ph * 0.3; o.position.set(GX + Math.cos(a) * rr, DY + 0.25 + (i % 5) * 0.08, 0.3 + Math.sin(a) * rr); o.material.color.set('#ffb050'); o.scale.setScalar(1 - ph * 0.4); }
      else if (mode === 'spoon') { const tx = GX + 0.05 + 0.12 * Math.sin(dSp.rotation.z), tt = ph, sx = GX + Math.cos(a) * 0.3, sy = DY + 0.3 + (i % 5) * 0.08, sz = 0.3 + Math.sin(a) * 0.3;
        o.position.set(sx + (tx - sx) * tt, sy + (DY + 0.7 + 0.45 * tt - sy) * tt, sz + (0.3 - sz) * tt); o.material.color.set('#ffb050'); o.scale.setScalar(1 - tt * 0.5); }
      else { const rr = 0.35 + (ph < 0.5 ? ph : 1 - ph) * 0.3; o.position.set(1.0 + Math.cos(a) * rr, DY + 0.55 + ((i * 0.37) % 1) * 0.3, 0.3 + Math.sin(a) * rr); o.material.color.set('#ffd860'); o.scale.setScalar(0.9); } });
  };
  const ramp01 = (f, a, b) => Math.max(0, Math.min(1, (f - a) / (b - a)));
  return { DECK: 0, clouds: [], state, onLight: () => {}, SPOTS: V.SPOTS };
}
