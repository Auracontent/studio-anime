// Monde de « Le cadeau en papier journal » (Vie quotidienne) : un salon de fête (interieur.js, style « salon ») avec guirlande « MAMIE 80 ANS »,
// ballons, gâteau ; un grenier (style « reserve ») en x = 100 ; une scène bleue d'explication en x = 60 (un manteau, un ticket de cinéma).
// Animé par S : paq (rotation du paquet de Sacha), paqStr (ficelle serrée 0..1), unwrap (papier ôté), lid / cadre (boîte, cadre), dorLid (le doré s'ouvre),
// dorAt (le doré porté par Basile), ecrin (position de l'écrin), chair, cut / scis (découpe au grenier), carre (le carré), h1 / h2 (mains), tk (ticket).
import { loadModels } from '../models.js';
import { buildInterieur } from '../library/interieur.js';
export const DECK = 0;
export const TABLE = [0, 0.85, -1.3];                 // table du salon : dessus à y = 0.85
export const PAQ = [-0.4, 0.85, -1.2];                // le paquet de Sacha (posé sur la table)
export const ATT = [100, 0, 0];                       // grenier
export const ATABLE = [100, 0.85, -1.3];
export const STAGE = [60, 0, 0];
export const FRAME_AT = [-0.4, 0.85, -1.45];          // la boîte (sous le papier) et le cadre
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
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const k = (v, d = 0) => (v === undefined || v === null ? d : v);

  // ================= les pièces =================
  const SAL = buildInterieur(ctx, MK, { style: 'salon', at: [0, 0, 0], seed: 77, murs: { haut: '#f4c24a', bas: '#d8503a', liseré: '#fff4e0' }, solCol: ['#c98a52', '#8a5a34'] });
  const GRE = buildInterieur(ctx, MK, { style: 'reserve', at: ATT, seed: 78, dehors: 'jour' });
  const put = (n, x, z, op) => SAL.put(n, x, z, op);

  // ---------- le salon : table, chaises, gâteau, ballons, guirlande ----------
  put('meubles/table_medium_long', TABLE[0], TABLE[2], {});
  GRE.put('meubles/table_medium', 0, -1.3, {});
  put('meubles/chair_B', -2.0, -1.5, { yaw: 70 }); put('meubles/chair_A', 2.1, -1.6, { yaw: -70 });
  const side = put('meubles/table_small', 3.3, -2.3, {});
  const cake = grp(3.3, 0.86, -2.3, world);
  cyl(0.3, 0.32, 0.16, M('#f4e6c8'), 0, 0.08, 0, cake, 20); cyl(0.22, 0.24, 0.14, M('#ff8ab0'), 0, 0.23, 0, cake, 20);
  const flames = [];
  for (let i = 0; i < 5; i++) { const a = i * 1.26, x = Math.cos(a) * 0.13, z = Math.sin(a) * 0.13; cyl(0.02, 0.02, 0.1, M(['#2f7ae0', '#f2c230', '#d8321f', '#2f7ae0', '#f2c230'][i]), x, 0.35, z, cake, 6, NC);
    const fl = add(new THREE.ConeGeometry(0.026, 0.07, 6), BAS('#ffb02a'), x, 0.44, z, cake, NC); fl.userData.ndSkip = true; flames.push(fl); }
  // la guirlande « MAMIE 80 ANS » sous le plafond
  const banT = P.tex(cv(1024, 160, (g, w, h) => { g.fillStyle = '#e8483a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ffe28a'; g.lineWidth = 10; g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#fff4d0'; g.font = font(96); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('MAMIE 80 ANS', w / 2, h / 2 + 6); }), 1, 1);
  add(new THREE.PlaneGeometry(4.6, 0.72), new THREE.MeshBasicMaterial({ map: banT }), 0, 3.0, -3.86, SAL.group, NC);
  for (let i = 0; i < 14; i++) { const t = i / 13, x = -3.9 + 7.8 * t; const fl = add(new THREE.ConeGeometry(0.16, 0.34, 3), BAS(['#2f7ae0', '#f2c230', '#ff8ab0', '#4ac8c0', '#ff8a30'][i % 5]), x, 3.18 - 0.18 * Math.sin(Math.PI * t * 2) ** 2, -3.84, SAL.group, NC); fl.rotation.z = Math.PI; }
  const bal = [];
  const balloons = (cx, cz, n, seed) => { for (let i = 0; i < n; i++) { const c = ['#e8483a', '#2f7ae0', '#f2c230', '#ff8ab0', '#4ac8c0', '#9a5ad8'][(i + seed) % 6], x = cx + (i - n / 2) * 0.28, y = 2.3 + ((i * 7 + seed) % 5) * 0.1;
    const b = sph(0.2, M(c), x, y, cz, SAL.group, NC); b.scale.set(1, 1.2, 1); bal.push([b, y, i]); add(new THREE.CylinderGeometry(0.004, 0.004, y - 0.1, 3), BAS('#f4ecd8'), x, (y - 0.1) / 2 - 0.1, cz, SAL.group, NC); } };
  balloons(-4.0, -3.0, 6, 0); balloons(4.1, -1.2, 5, 2); balloons(-3.9, 1.0, 4, 3);
  for (const [x, z, c] of [[-2.4, 0.4, '#e8483a'], [2.6, 0.6, '#2f7ae0']]) { const gb = sph(0.22, M(c), x, 0.24, z, SAL.group, NC); gb.scale.set(1, 1.2, 1); }

  // ---------- textures de journal ----------
  const ink = '#2a2420', paper = '#e4d0a0';
  const newsTex = (kind) => cv(512, 512, (g, w, h) => {
    g.fillStyle = paper; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 140; i++) { g.fillStyle = `rgba(120,80,30,${0.03 + (i % 5) * 0.012})`; g.fillRect((i * 97) % w, (i * 53) % h, 16 + (i % 7) * 8, 10 + (i % 5) * 7); }
    g.fillStyle = ink; g.font = font(54); g.textAlign = 'center'; g.textBaseline = 'middle';
    if (kind === 'une') {
      g.fillRect(14, 14, w - 28, 6); g.fillText('LE COURRIER', w / 2, 56); g.fillRect(14, 86, w - 28, 4);
      // le dessin : une fille en maillot sur un vélo rouge, les bras en l'air
      g.fillStyle = '#cdb98a'; g.fillRect(40, 108, w - 80, 250); g.strokeStyle = ink; g.lineWidth = 5; g.strokeRect(40, 108, w - 80, 250);
      g.strokeStyle = '#2a2420'; g.lineWidth = 9; for (const x of [168, 352]) { g.beginPath(); g.arc(x, 300, 46, 0, 7); g.stroke(); }
      g.strokeStyle = '#d8321f'; g.lineWidth = 10; g.beginPath(); g.moveTo(168, 300); g.lineTo(230, 232); g.lineTo(310, 232); g.lineTo(352, 300); g.moveTo(230, 232); g.lineTo(262, 300); g.lineTo(168, 300); g.moveTo(262, 300); g.lineTo(310, 232); g.stroke();
      g.strokeStyle = ink; g.lineWidth = 8; g.beginPath(); g.moveTo(262, 300); g.lineTo(272, 236); g.stroke();
      g.fillStyle = '#2f7ae0'; g.beginPath(); g.ellipse(266, 206, 20, 32, 0.1, 0, 7); g.fill(); g.strokeStyle = ink; g.lineWidth = 6; g.stroke();
      g.strokeStyle = '#e8b890'; g.lineWidth = 9; g.beginPath(); g.moveTo(256, 190); g.lineTo(226, 140); g.moveTo(276, 190); g.lineTo(312, 138); g.stroke();
      g.fillStyle = '#e8b890'; g.beginPath(); g.arc(268, 164, 17, 0, 7); g.fill(); g.strokeStyle = ink; g.lineWidth = 5; g.stroke();
      g.fillStyle = '#3a2418'; g.beginPath(); g.arc(268, 156, 17, Math.PI, 0); g.fill();
      g.fillStyle = ink; g.font = font(40); g.fillText('LA GRANDE COURSE', w / 2, 400); g.font = font(30); g.fillText('DU VILLAGE', w / 2, 440);
      for (let i = 0; i < 2; i++) g.fillRect(40, 468 + i * 16, w - 80, 5);
    } else {
      g.fillRect(14, 14, w - 28, 6); g.fillText('LE COURRIER', w / 2, 56); g.fillRect(14, 86, w - 28, 4);
      for (let c = 0; c < 3; c++) for (let i = 0; i < 20; i++) g.fillRect(24 + c * 160, 108 + i * 19, 130 - ((i * 37 + c * 11) % 50), 6);
      g.fillStyle = '#cdb98a'; g.fillRect(24, 330, 470, 90);
      if (kind === 'cut') { g.fillStyle = ink; g.font = font(40); g.fillText('CHAMPIONNE', w / 2, 376); }
      else for (let i = 0; i < 4; i++) { g.fillStyle = ink; g.fillRect(40, 344 + i * 20, 430 - ((i * 53) % 90), 7); }
      for (let i = 0; i < 3; i++) g.fillRect(24, 436 + i * 18, 470, 6);
    }
  });
  const cutT = P.tex(newsTex('cut'), 1, 1), wrapT = P.tex(newsTex('plain'), 1, 1), uneT = P.tex(newsTex('une'), 1, 1);
  const wrapM = toon({ map: wrapT });
  const carreT = P.tex(cv(256, 128, (g, w, h) => { g.fillStyle = '#e9d8a8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2a2420'; g.lineWidth = 6; g.strokeRect(5, 5, w - 10, h - 10);
    g.fillStyle = '#2a2420'; g.font = font(31); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('CHAMPIONNE', w / 2, h / 2 + 3); }), 1, 1);
  const carreBackT = P.tex(cv(64, 64, (g, w, h) => { g.fillStyle = '#d8c28a'; g.fillRect(0, 0, w, h); }), 1, 1);

  // ---------- le paquet de Sacha (papier journal + ficelle) ----------
  const PQ = grp(PAQ[0], PAQ[1], PAQ[2], world);
  const boxIn = grp(0, 0, 0, PQ);                        // la boîte en carton (dessous)
  add(box(0.5, 0.17, 0.4), M('#b98c5a'), 0, 0.085, 0, boxIn);
  const lidG = grp(0, 0.17, 0, boxIn); add(box(0.52, 0.05, 0.42), M('#a87a48'), 0, 0.025, 0, lidG);
  const shell = grp(0, 0, 0, PQ);                        // le papier journal
  add(box(0.54, 0.22, 0.44), wrapM, 0, 0.11, 0, shell);
  for (const sx of [-0.1, 0.1]) { const s = add(box(0.016, 0.226, 0.446), BAS('#8a6a3a'), sx, 0.11, 0, shell, NC); s.userData.str = 1; }
  const strB = add(box(0.545, 0.016, 0.016), BAS('#8a6a3a'), 0, 0.222, 0, shell, NC);
  const knot = grp(0, 0.226, 0, shell); sph(0.028, BAS('#8a6a3a'), 0, 0.01, 0, knot, NC);
  const loopA = sph(0.04, BAS('#8a6a3a'), -0.05, 0.02, 0, knot, NC); loopA.scale.set(1.4, 0.5, 0.8); const loopB = sph(0.04, BAS('#8a6a3a'), 0.05, 0.02, 0, knot, NC); loopB.scale.set(1.4, 0.5, 0.8);
  const tail = add(box(0.1, 0.01, 0.014), BAS('#8a6a3a'), 0.02, 0.0, 0.07, knot, NC);
  const flap = add(box(0.16, 0.004, 0.12), wrapM, 0.25, 0.225, -0.16, shell, NC);        // coin de papier qui bat
  // le cadre (dans la boîte, sort quand on ouvre) : bois doré, passe-partout crème, le carré au centre
  const FR = grp(0, 0.14, 0, boxIn);
  add(box(0.36, 0.26, 0.022), M('#c8963a'), 0, 0, 0, FR); add(box(0.31, 0.21, 0.026), M('#f4ecd8'), 0, 0, 0.004, FR, NC);
  const carreF = add(new THREE.PlaneGeometry(0.2, 0.1), new THREE.MeshBasicMaterial({ map: carreT }), 0, 0, 0.02, FR, NC);
  // la feuille « une » à plat sur la table (devant la boîte)
  const SH = add(new THREE.PlaneGeometry(0.84, 0.84), toon({ map: uneT, side: THREE.DoubleSide }), 0.05, 0.003, -0.8, world, NC); SH.rotation.x = -Math.PI / 2; SH.position.set(PAQ[0] + 0.5, PAQ[1] + 0.004, PAQ[2] + 0.35); SH.rotation.z = 0.12;
  // ---------- le doré (grand paquet de Basile) + l'écrin ----------
  const DR = grp(0, 0, 0, world);
  add(box(0.8, 0.5, 0.6), M('#e6b830'), 0, 0.25, 0, DR); add(box(0.82, 0.5, 0.08), M('#d8321f'), 0, 0.25, 0, DR, NC); add(box(0.08, 0.502, 0.62), M('#d8321f'), 0, 0.25, 0, DR, NC);
  const dLid = grp(0, 0.5, 0, DR); add(box(0.84, 0.07, 0.64), M('#f0c640'), 0, 0.035, 0, dLid); add(box(0.86, 0.075, 0.08), M('#d8321f'), 0, 0.037, 0, dLid, NC); add(box(0.08, 0.077, 0.66), M('#d8321f'), 0, 0.038, 0, dLid, NC);
  for (const sx of [-1, 1]) { const lp = sph(0.12, M('#d8321f'), sx * 0.13, 0.14, 0, dLid, NC); lp.scale.set(1.2, 0.8, 0.5); lp.rotation.z = sx * 0.5; } sph(0.06, M('#b0201a'), 0, 0.12, 0, dLid, NC);
  const EC = grp(0, 0, 0, world); add(box(0.2, 0.08, 0.15), M('#a8182c'), 0, 0.04, 0, EC); add(box(0.2, 0.05, 0.15), M('#c4203a'), 0, 0.105, 0, EC); sph(0.02, M('#f2c230'), 0, 0.075, 0.08, EC, NC);
  // la chaise de Basile
  const CH = MK.put('meubles/chair_B', 0, 0, 0, { yaw: 0, s: 1.15 }); CH.visible = false;

  // ---------- le grenier : la feuille à découper, les ciseaux, le carré ----------
  const AS = add(new THREE.PlaneGeometry(0.62, 0.62), toon({ map: cutT, side: THREE.DoubleSide }), ATABLE[0], ATABLE[1] + 0.004, ATABLE[2], world, NC); AS.rotation.x = -Math.PI / 2;
  AS.position.set(ATABLE[0], ATABLE[1] + 0.004, ATABLE[2]);
  const AHOLE = add(new THREE.PlaneGeometry(0.2, 0.1), BAS('#7a5a36'), ATABLE[0], ATABLE[1] + 0.006, ATABLE[2], world, NC); AHOLE.rotation.x = -Math.PI / 2; AHOLE.visible = false;
  const CAR = grp(ATABLE[0], ATABLE[1] + 0.012, ATABLE[2]);
  const carF = add(new THREE.PlaneGeometry(0.2, 0.1), new THREE.MeshBasicMaterial({ map: carreT }), 0, 0, 0, CAR, NC); carF.rotation.x = -Math.PI / 2;
  const carB = add(new THREE.PlaneGeometry(0.2, 0.1), new THREE.MeshBasicMaterial({ map: carreBackT }), 0, -0.001, 0, CAR, NC); carB.rotation.x = Math.PI / 2;
  // un trait pointillé autour du carré (ce qu'on découpe)
  const cutLine = []; for (let i = 0; i < 24; i++) { const d = add(box(0.014, 0.002, 0.004), BAS('#2a2420'), 0, ATABLE[1] + 0.007, 0, world, NC); cutLine.push(d); }
  const perim = (t) => { const w = 0.2, h = 0.1, L = 2 * (w + h), d = (t % 1) * L; let x, z, hd;
    if (d < w) { x = -w / 2 + d; z = -h / 2; hd = 0; } else if (d < w + h) { x = w / 2; z = -h / 2 + (d - w); hd = 1; } else if (d < 2 * w + h) { x = w / 2 - (d - w - h); z = h / 2; hd = 0; } else { x = -w / 2; z = h / 2 - (d - 2 * w - h); hd = 1; }
    return [x, z, hd]; };
  const SC = grp(0, 0, 0, world);
  const bl1 = add(box(0.012, 0.004, 0.16), BAS('#c9ced6'), 0.0, 0, 0.0, SC, NC), bl2 = add(box(0.012, 0.004, 0.16), BAS('#aab2bc'), 0.0, 0, 0.0, SC, NC);
  const hd1 = add(new THREE.TorusGeometry(0.03, 0.007, 5, 12), BAS('#d23a32'), 0.0, 0.0, 0.14, SC, NC), hd2 = add(new THREE.TorusGeometry(0.03, 0.007, 5, 12), BAS('#d23a32'), 0.0, 0.0, 0.14, SC, NC);
  SC.visible = false;
  // mains en 3D (avant-bras + main) : h1 = Sacha (pull moutarde), h2 = Mamie (robe violette)
  const mkHand = (sleeve, skin) => { const G = grp(0, 0, 0, world); const arm = add(new THREE.CylinderGeometry(0.032, 0.04, 1, 10), M(sleeve), 0, 0, 0, G, NC), hand = sph(0.05, M(skin), 0, 0, 0, G, NC); hand.scale.set(0.8, 0.6, 0.95);
    const thumb = sph(0.025, M(skin), 0.05, 0.01, 0.04, hand, NC); G.userData = { arm, hand }; G.visible = false; return G; };
  const H1 = mkHand('#e0a31c', '#f0c8a0'), H2 = mkHand('#7a3aa8', '#f0c8a0');
  const UP = new THREE.Vector3(0, 1, 0), tmp = new THREE.Vector3();
  const setHand = (G, p) => { G.visible = !!p; if (!p) return; const { arm, hand } = G.userData, a = new THREE.Vector3(p[0] + 0.12, p[1] + 0.3, p[2] - 0.7), b = new THREE.Vector3(p[0], p[1], p[2]);
    hand.position.copy(b); tmp.copy(b).sub(a); const len = tmp.length(); arm.position.copy(a).add(b).multiplyScalar(0.5); arm.scale.set(1, len, 1); arm.quaternion.setFromUnitVectors(UP, tmp.normalize()); };

  // ================= la scène bleue d'explication (manteau + ticket) =================
  const D = grp(STAGE[0], 0, STAGE[2]);
  const floorT = P.tex(cv(128, 128, (g, w, h) => { g.fillStyle = '#243a78'; g.fillRect(0, 0, w, h); g.fillStyle = '#2c4690'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) g.fillRect(i * 32, j * 32, 32, 32); }), 6, 6);
  add(new THREE.PlaneGeometry(40, 30), toon({ map: floorT }), 0, 0, 0, D, NC).rotation.x = -Math.PI / 2;
  add(new THREE.PlaneGeometry(40, 16), M('#7a9af0'), 0, 8, -2.6, D, NC);
  add(box(2.6, 0.08, 0.1), M('#8a5a32'), 0, 2.15, -2.2, D); for (const x of [-1.2, 1.2]) add(box(0.06, 0.2, 0.1), M('#8a5a32'), x, 2.05, -2.2, D, NC);
  const coat = grp(0, 0, -2.1, D);
  add(new THREE.CylinderGeometry(0.01, 0.01, 0.3, 4), BAS('#2a2420'), 0, 2.0, 0, coat, NC);
  add(box(0.62, 1.15, 0.24), M('#c0804a'), 0, 1.3, 0, coat); for (const sx of [-1, 1]) { const sl = add(box(0.2, 1.0, 0.2), M('#a86a3a'), sx * 0.42, 1.28, 0, coat); sl.rotation.z = sx * 0.1; }
  add(box(0.5, 0.1, 0.3), M('#6a3a22'), 0, 1.88, 0.02, coat, NC); for (let i = 0; i < 4; i++) sph(0.028, M('#e8c24a'), 0, 1.6 - i * 0.22, 0.13, coat, NC);
  const pocket = add(box(0.2, 0.18, 0.04), M('#d89a5a'), -0.17, 1.52, 0.13, coat, NC);
  const tkT = P.tex(cv(256, 128, (g, w, h) => { g.fillStyle = '#e8483a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff4d0'; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#fff4d0'; g.font = font(40); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('CINÉMA', w / 2, 46); g.font = font(24); g.fillText('★ PLACE ★', w / 2, 90); }), 1, 1);
  const TK = add(new THREE.PlaneGeometry(0.34, 0.17), new THREE.MeshBasicMaterial({ map: tkT, side: THREE.DoubleSide }), 0, 0, 0, D, NC);
  const orbs = []; for (let i = 0; i < 26; i++) { const o = sph(0.035, BAS(['#ffe28a', '#ff9a5a', '#7ad0ff', '#fff4d0'][i % 4]), 0, 0, 0, D, NC); o.visible = false; o.userData.ndSkip = true; orbs.push(o); }

  // ================= état =================
  const tab = (a, p) => [a[0] + p[0], a[1] + p[1], a[2] + p[2]];
  const state = (S, f) => {
    SAL.state(S, f); GRE.state(S, f);
    for (const fl of flames) { fl.scale.set(1, 0.85 + 0.25 * Math.sin(f * 0.9 + fl.position.x * 9), 1); }
    for (const [b, y, i] of bal) b.position.y = y + 0.05 * Math.sin(f * 0.05 + i);
    // paquet
    PQ.rotation.y = k(S.paq); shell.visible = !k(S.unwrap);
    const st = k(S.paqStr); knot.scale.set(1 - 0.35 * st, 1 - 0.1 * st, 1 - 0.3 * st); loopA.position.x = -0.05 + 0.03 * st; loopB.position.x = 0.05 - 0.03 * st; tail.visible = st < 0.6; strB.scale.set(1, 1 + 0.5 * st, 1 + 0.5 * st);
    flap.rotation.z = 0.5 * Math.sin(f * 0.22) * (1 - st) - 0.25; flap.rotation.x = 0.3 * Math.sin(f * 0.17);
    const lid = k(S.lid); lidG.position.set(0.3 * smooth(lid), 0.17 + 0.28 * smooth(lid), 0); lidG.rotation.z = -0.35 * smooth(lid);
    const cd = smooth(k(S.cadre)); FR.position.set(0, 0.14 + 0.2 * cd, 0.02 * cd); FR.rotation.x = -0.22 * cd; FR.visible = k(S.cadre) > 0 || false; FR.scale.setScalar(1 + 0.25 * cd);
    SH.visible = !!S.sheet;
    // le doré
    const da = S.dorAt || [0.7, 0.85, -1.4]; DR.position.set(da[0], da[1], da[2]); DR.visible = !!S.dorVis; const dl = smooth(k(S.dorLid)); dLid.position.set(0.4 * dl, 0.5 + 0.35 * dl, 0); dLid.rotation.z = -0.5 * dl;
    const ea = S.ecrin || [0.7, 0.86, -1.4]; EC.position.set(ea[0], ea[1], ea[2]); EC.visible = !!S.ecrinVis;
    // chaise
    CH.visible = !!S.chair; if (S.chair) { CH.position.set(S.chair[0], S.chair[1], S.chair[2]); CH.rotation.y = k(S.chairYaw, 0); }
    // grenier : découpe
    const cut = k(S.cut); AHOLE.visible = !!S.carreOff; AS.visible = !!S.sheetA;
    cutLine.forEach((d, i) => { const t = i / 24; d.visible = !!S.sheetA && !S.carreOff && t > cut; const p = perim(t); d.position.x = ATABLE[0] + 0.04 + p[0]; d.position.z = ATABLE[2] - 0.02 + p[1]; d.rotation.y = p[2] ? Math.PI / 2 : 0; });
    SC.visible = !!S.scis; if (S.scis) { const t = cut, p = perim(t), o = Math.abs(Math.sin(f * 0.7)) * 0.5; SC.position.set(ATABLE[0] + 0.04 + p[0], ATABLE[1] + 0.05, ATABLE[2] - 0.02 + p[1]); SC.rotation.y = p[2] ? Math.PI / 2 : 0; bl1.rotation.y = -o * 0.4; bl2.rotation.y = o * 0.4; hd1.position.x = -0.03 - o * 0.02; hd2.position.x = 0.03 + o * 0.02; hd1.rotation.y = hd2.rotation.y = Math.PI / 2; bl1.position.z = bl2.position.z = 0.0; }
    CAR.visible = !!S.carreVis; if (S.carre) { CAR.position.set(S.carre[0], S.carre[1], S.carre[2]); CAR.rotation.z = k(S.carreRz); CAR.rotation.x = k(S.carreRx); CAR.scale.setScalar(k(S.carreS, 1)); }
    setHand(H1, S.h1); setHand(H2, S.h2);
    // explication : le ticket qui sort du manteau, les souvenirs
    const tk = k(S.tk), rise = smooth(cl(tk * 1.6));
    TK.visible = tk > 0; TK.position.set(-0.17 + 0.25 * smooth(cl((tk - 0.3) * 1.5)), 1.5 + 0.4 * rise + 0.12 * smooth(cl((tk - 0.5) * 2)), -2.1 + 0.2 + 0.4 * smooth(cl((tk - 0.4) * 1.6))); TK.rotation.z = 0.5 * smooth(cl((tk - 0.4) * 2)) + 0.12 * Math.sin(f * 0.2) * tk; TK.rotation.y = 0.9 * tk;
    const bu = k(S.burst);
    orbs.forEach((o, i) => { o.visible = bu > 0 && bu < 1; if (!o.visible) return; const a = i * 2.4, r = 0.2 + 1.4 * bu * (0.5 + (i % 5) * 0.12); o.position.set(0.2 + Math.cos(a) * r, 1.9 + Math.sin(a * 1.3) * r * 0.9, -1.6 + Math.sin(a) * 0.4); o.scale.setScalar(1.2 - bu); });
  };
  return { DECK: 0, clouds: [], state, onLight: () => {}, SPOTS: SAL.SPOTS };
}
