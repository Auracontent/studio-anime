// Monde de « La table bancale » (Vie quotidienne) : la cuisine de mamie (interieur.js, style « cuisine ») qui peut PENCHER (le sol monte du côté +x),
// la table neuve de Samir (pieds de droite sciés), une soupière, une scie, une bille, une table pliante + un verre, et une scène bleue de démonstration (x = 40).
// Tout ce qui est dans la cuisine est dans le groupe A.group : on le tourne autour de z (rot = θ) pour montrer le sol penché.
// Pilotage par S : theta, cut (0..0.15 m), sawOn / sawX / sawZ / sawA, soup (échelle 0..1) / soupAt, paper (0..1), bille [x,y,z] | null, glass [x,z] | null / glassOn,
// dm { on, tilt, tbl, slide, spill, arrow } pour la démonstration.
import { loadModels } from '../models.js';
import { buildInterieur } from '../library/interieur.js';
export const DECK = 0;
export const TX = -0.5, TZ = 0.2, HALF = 0.75, LEGL = 0.74, TTH = 0.06;    // table : centre local, demi-écart des pieds, hauteur des pieds, épaisseur du plateau
export const TOP_Y = (cut) => LEGL - cut / 2 + TTH / 2;                      // hauteur du centre du plateau (pieds droits raccourcis de cut)
export const FT = [-0.65, -2.2];                                              // table pliante (centre local)
export const DEMO = [40, 0, 0];
export const rotZ = (th, [x, y, z]) => [x * Math.cos(th) - y * Math.sin(th), x * Math.sin(th) + y * Math.cos(th), z];
export async function buildWorld(ctx) {
  const { THREE, P, world, add, box, toon } = ctx;
  const NC = { cast: false };
  const MK = await loadModels(ctx);
  const A = buildInterieur(ctx, MK, { style: 'cuisine', at: [0, 0, 0], seed: 2712, murs: { haut: '#f0d8a0', bas: '#3a8a96', liseré: '#1f5a66' }, sol: 'carreaux', solCol: ['#f0e8d0', '#7ab0b8'], dehors: 'jour' });
  const R = A.group;
  const M = (c, o = {}) => toon({ color: c, ...o }), BAS = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
  const grp = (x, y, z, parent = R) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const cyl = (rt, rb, h, mat, x, y, z, parent, seg = 18, o = {}) => add(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z, parent, o);
  const sph = (r, mat, x, y, z, parent, o = {}) => add(new THREE.SphereGeometry(r, 14, 10), mat, x, y, z, parent, o);
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const smooth = (t) => t * t * (3 - 2 * t);
  const k = (v, d = 0) => (v === undefined ? d : v);

  // ---------- la table neuve de Samir ----------
  const WOOD = '#d9a35e', WOOD2 = '#c88a48';
  const legX = [TX - HALF, TX + HALF], legZ = [TZ - 0.35, TZ + 0.35];
  const legs = [];                                           // [gauche arrière, gauche avant, droit arrière, droit avant]
  for (const x of legX) for (const z of legZ) { const l = add(box(0.09, 1, 0.09), M(WOOD2), x, 0.37, z, R); legs.push(l); }
  const TT = grp(TX, TOP_Y(0), TZ);                          // plateau (+ ce qui est dessus)
  add(box(1.7, TTH, 0.95), M(WOOD), 0, 0, 0, TT);
  add(box(1.7, 0.012, 0.95), M('#e8bc78'), 0, TTH / 2 + 0.002, 0, TT, NC);
  // papier scotché « À RÉPARER » sur la face avant du plateau
  const paperT = P.tex(cv(256, 96, (g, w, h) => { g.fillStyle = '#fff6d8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c8321f'; g.lineWidth = 6; g.strokeRect(5, 5, w - 10, h - 10);
    g.fillStyle = '#c8321f'; g.font = '900 46px Montserrat, "DejaVu Sans", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('À RÉPARER', w / 2, h / 2 + 3); }), 1, 1);
  const paper = grp(0.15, 0.0, 0.485, TT);
  add(new THREE.PlaneGeometry(0.5, 0.19), new THREE.MeshBasicMaterial({ map: paperT, side: THREE.DoubleSide }), 0, 0, 0.004, paper, NC);
  for (const sx of [-1, 1]) add(box(0.08, 0.025, 0.006), BAS('#f4f0c8'), sx * 0.26, 0.09, 0.008, paper, NC);
  paper.visible = false;
  // soupière : cuve, anses, couvercle posé à côté, soupe (disque qui reste horizontal)
  const SOUP = grp(0, TTH / 2, 0, TT);
  const bowlM = M('#e8e2d0'); bowlM.side = THREE.DoubleSide;
  const SB = grp(0, 0, 0, SOUP);
  add(new THREE.CylinderGeometry(0.22, 0.16, 0.2, 22, 1, true), bowlM, 0, 0.1, 0, SB);
  cyl(0.16, 0.16, 0.02, M('#e8e2d0'), 0, 0.01, 0, SB, 18, NC); cyl(0.235, 0.235, 0.025, M('#c8321f'), 0, 0.2, 0, SB, 22, NC);
  for (const sx of [-1, 1]) { const h = add(new THREE.TorusGeometry(0.05, 0.016, 6, 10, Math.PI), M('#c8321f'), sx * 0.24, 0.14, 0, SB, NC); h.rotation.z = sx > 0 ? -Math.PI / 2 : Math.PI / 2; }
  const soupD = cyl(0.205, 0.205, 0.012, BAS('#e8902a'), 0, 0.13, 0, SOUP, 22, NC); soupD.userData.ndSkip = true;
  const lid = grp(0.46, 0, 0.12, TT); cyl(0.22, 0.22, 0.03, M('#e8e2d0'), 0, TTH / 2 + 0.015, 0, lid, 22, NC); sph(0.04, M('#c8321f'), 0, TTH / 2 + 0.06, 0, lid, NC);
  lid.visible = false;
  SOUP.visible = false;
  // la soupe portée par mamie (hors table)
  const SC = grp(0, 0, 0, R); SC.visible = false;
  const carryB = add(new THREE.CylinderGeometry(0.22, 0.16, 0.2, 22, 1, true), bowlM, 0, 0.1, 0, SC); cyl(0.16, 0.16, 0.02, M('#e8e2d0'), 0, 0.01, 0, SC, 18, NC); cyl(0.235, 0.235, 0.025, M('#c8321f'), 0, 0.2, 0, SC, 22, NC);
  cyl(0.205, 0.205, 0.012, BAS('#e8902a'), 0, 0.13, 0, SC, 22, NC);

  // ---------- la scie, la sciure, les chutes de pieds ----------
  const SAW = grp(0, 0, 0, R); SAW.visible = false;
  const blade = add(box(0.56, 0.085, 0.008), M('#dfe5ec'), 0, 0, 0, SAW);
  for (let i = 0; i < 14; i++) add(box(0.016, 0.014, 0.01), M('#8a929c'), -0.26 + i * 0.04, -0.045, 0, SAW, NC);
  const handle = add(box(0.16, 0.12, 0.04), M('#c8321f'), 0.36, 0.02, 0, SAW); add(box(0.07, 0.06, 0.05), M('#d8a090'), 0.36, 0.02, 0, SAW, NC);
  const chunks = [], dust = [];
  for (let i = 0; i < 3; i++) {
    const c = add(box(0.09, 0.05, 0.09), M('#e8bc78'), 0, 0.025, 0, R, NC); c.visible = false; chunks.push(c);                    // chute du pied avant
    const c2 = add(box(0.09, 0.05, 0.09), M('#e8bc78'), 0, 0.025, 0, R, NC); c2.visible = false; chunks.push(c2);                // chute du pied arrière
    const d = cyl(0.17 + i * 0.06, 0.17 + i * 0.06, 0.006, M('#f2d79a'), legX[1] + 0.02, 0.005, legZ[1] + 0.05, R, 14, NC); d.visible = false; dust.push(d);
  }
  // ---------- la bille ----------
  const BIL = grp(0, 0, 0, R); BIL.visible = false;
  sph(0.05, M('#2f8fe0'), 0, 0, 0, BIL); sph(0.016, BAS('#ffffff'), -0.02, 0.025, 0.04, BIL, NC);
  // ---------- table pliante + verre ----------
  const FTG = grp(FT[0], 0.72, FT[1]);
  add(box(1.0, 0.04, 0.6), M('#b8c4d0'), 0, 0, 0, FTG); add(box(1.0, 0.012, 0.6), M('#d4dee8'), 0, 0.022, 0, FTG, NC);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(box(0.04, 0.72, 0.04), M('#4a525c'), sx * 0.45, -0.38, sz * 0.25, FTG, NC);
  add(box(0.04, 0.04, 0.54), M('#4a525c'), 0, -0.36, 0, FTG, NC);
  const GLG = grp(0, 0.022, 0, FTG); GLG.visible = false;
  const glassM = new THREE.MeshBasicMaterial({ color: '#cfe8f4', transparent: true, opacity: 0.35 });
  const gShell = cyl(0.045, 0.04, 0.13, glassM, 0, 0.065, 0, GLG, 14, NC); gShell.userData.ndSkip = true; cyl(0.038, 0.034, 0.1, BAS('#d8402a'), 0, 0.055, 0, GLG, 14, NC);
  FTG.add(GLG);
  // ---------- un peu plus d'objets sur le plan de travail (le style les met déjà), un tabouret pour Régis ----------
  A.put('donjon/stool', 2.3, 0.5, { s: 1.0 });
  // ---------- scène de démonstration (bleue) ----------
  const D = grp(DEMO[0], 0, DEMO[2], world);
  add(new THREE.PlaneGeometry(40, 16), M('#8fb0f4'), 0, 6, -4.2, D, NC);
  const gT = P.tex(cv(128, 128, (g, w, h) => { g.fillStyle = '#243a78'; g.fillRect(0, 0, w, h); g.fillStyle = '#2c4690'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) g.fillRect(i * 32, j * 32, 32, 32); }), 4, 2);
  add(new THREE.PlaneGeometry(60, 30), toon({ map: gT }), 0, -0.02, 0, D, NC).rotation.x = -Math.PI / 2;
  const SL = grp(0, 0.5, 0.2, D);                                  // le sol penché (pivot au centre)
  add(box(5.0, 0.1, 2.4), M('#e8c898'), 0, -0.05, 0, SL); add(box(5.0, 0.012, 2.4), M('#b8683a'), 0, 0.002, 0, SL, NC);
  for (let i = -4; i <= 4; i++) add(box(0.025, 0.004, 2.4), BAS('#8a4a28'), i * 0.5, 0.008, 0, SL, NC);
  const DT = grp(0, 0, 0, SL);                                       // table droite (pieds égaux) posée sur le sol penché
  add(box(1.5, 0.07, 0.9), M(WOOD), 0, 0.78, 0, DT); for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(box(0.1, 0.78, 0.1), M(WOOD2), sx * 0.65, 0.39, sz * 0.32, DT, NC);
  const DS = grp(0, 0.815, 0, DT);                                   // soupière de la démo
  add(new THREE.CylinderGeometry(0.28, 0.2, 0.26, 22, 1, true), bowlM, 0, 0.13, 0, DS); cyl(0.2, 0.2, 0.03, M('#e8e2d0'), 0, 0.015, 0, DS, 18, NC); cyl(0.295, 0.295, 0.03, M('#c8321f'), 0, 0.26, 0, DS, 22, NC);
  const dSoup = cyl(0.265, 0.265, 0.014, BAS('#e8902a'), 0, 0.16, 0, DS, 22, NC); dSoup.userData.ndSkip = true;
  const spillB = sph(0.07, BAS('#e8902a'), 0, 0, 0, DS, NC); spillB.visible = false;
  const arrow = grp(0, 0, 0, D); { const shaft = add(box(0.9, 0.05, 0.05), BAS('#3a8af8'), 0, 0, 0, arrow, NC); const head = add(new THREE.ConeGeometry(0.1, 0.22, 10), BAS('#3a8af8'), -0.55, 0, 0, arrow, NC); head.rotation.z = Math.PI / 2; shaft.userData.ndSkip = head.userData.ndSkip = true; }
  arrow.visible = false;

  // ================= état =================
  const state = (S, f) => {
    A.state(S, f);
    const th = k(S.theta); R.rotation.z = th;
    const cut = k(S.cut);
    legs.forEach((l, i) => { const len = i >= 2 ? LEGL - cut : LEGL; l.scale.y = len; l.position.y = len / 2; });   // pieds droits raccourcis
    const phi = Math.atan2(cut, 2 * HALF);
    TT.position.y = TOP_Y(cut); TT.rotation.z = -phi;
    paper.visible = k(S.paper) > 0.01; paper.scale.setScalar(Math.max(0.01, k(S.paper)));
    const so = k(S.soup); SOUP.visible = so > 0.01 && !S.soupAt; SOUP.scale.setScalar(Math.max(0.01, so));
    const net = th - phi;                                             // inclinaison du plateau dans le monde
    soupD.rotation.z = phi - th; soupD.position.y = 0.13 + 0.3 * Math.abs(net) + 0.012 * Math.sin(f * 0.5) * k(S.slosh);
    lid.visible = so > 0.01 && f > 1200 && !S.soupAt;
    if (S.soupAt) { SC.visible = true; SC.position.set(S.soupAt[0], S.soupAt[1], S.soupAt[2]); } else SC.visible = false;
    SAW.visible = !!S.sawOn;
    if (S.sawOn) { SAW.position.set(S.sawX, S.sawY, S.sawZ); SAW.rotation.z = k(S.sawA); }
    for (let i = 0; i < 3; i++) {
      const on = cut >= (i + 1) * 0.05 - 0.002;
      for (let j = 0; j < 2; j++) { const c = chunks[i * 2 + j]; c.visible = on; c.position.set(legX[1] + 0.08 + i * 0.13 + j * 0.06, 0.025, legZ[j] + 0.2 + i * 0.07 + j * 0.05); c.rotation.y = 0.5 + i * 0.7; }
      dust[i].visible = on;
    }
    BIL.visible = !!S.bille; if (S.bille) { BIL.position.set(S.bille[0], S.bille[1], S.bille[2]); BIL.rotation.z = k(S.billeRot); }
    GLG.visible = !!S.glass; if (S.glass) { GLG.position.set(S.glass[0], 0.022, S.glass[1]); GLG.rotation.z = k(S.glassTilt); }
    // démonstration : sol penché, table droite, soupe qui reste horizontale et glisse vers le bas
    const dm = S.dm || {};
    SL.rotation.z = k(dm.tilt); DT.visible = k(dm.tbl) > 0.01; DT.scale.setScalar(Math.max(0.01, k(dm.tbl)));
    const tl = k(dm.tilt), sl = k(dm.slide), e = smooth(Math.min(1, k(dm.spill)));
    dSoup.rotation.z = -tl; dSoup.position.set(-0.02 - 0.05 * sl, 0.16 + 0.03 * sl, 0);
    spillB.visible = e > 0.01; spillB.position.set(-0.3 - 0.2 * e, 0.27 - 0.22 * e * e, 0.25);
    arrow.visible = k(dm.arrow) > 0.01; if (arrow.visible) { arrow.position.set(-1.6 - 0.15 * Math.sin(f * 0.3), 0.55, 1.45); arrow.rotation.z = tl; arrow.scale.setScalar(smooth(k(dm.arrow))); }
  };
  return { DECK: 0, clouds: [], state, onLight: () => {}, SPOTS: A.SPOTS };
}
