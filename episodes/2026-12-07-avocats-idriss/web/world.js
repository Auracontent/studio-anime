// Monde de « Les avocats d'Idriss » (fiction du quotidien) : une place de village en fête (extérieur « village » rempli).
//  Étal d'Idriss (épicerie, façade verte) à gauche : comptoir IC, sac vedette BAG. Étal de Gilbert (primeurs, rouge) à droite : GC.
//  Entre les deux : l'ardoise sur chevalet SL, le buffet de la fête, les fanions. Les caméras regardent vers -z.
//  Animés par S : bag [fold, mode, ripe], avF (avocat qui tombe), ban (lift 0..1), bags (0..10), slate (0..6), poster (0..1), chair [x,z,yaw] / null, gav [x,y,z], half (avocat ouvert), cut.
import { loadModels } from '../models.js';
import { buildExterieur } from '../library/exterieur.js';
export const IC = [-1.4, 0, -4.4], GC = [3.2, 0, -4.4], SL = [0.9, 0, -3.9];
export const BAG = [-1.1, 0.95, -4.25];
export async function buildWorld(ctx) {
  const { THREE, P, world, add, box, toon } = ctx;
  const MK = await loadModels(ctx), NC = { cast: false };
  const M = (c) => toon({ color: c }), BASIC = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, fog: false, ...o });
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const grp = (x, y, z, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const ball = (rad, mat, x, y, z, parent, sx = 1, sy = 1, sz = 1) => { const m = add(new THREE.SphereGeometry(rad, 14, 10), mat, x, y, z, parent, NC); m.scale.set(sx, sy, sz); return m; };
  const mix = (a, b, t) => { const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16)); return '#' + pa.map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const FONT = '900 {S}px Montserrat, "DejaVu Sans", sans-serif';

  // =================================================================== la place
  const V = buildExterieur(ctx, MK, { style: 'village', at: [0, 0, 0], seed: 1207, enseignes: ['FLEURS', 'ÉPICERIE', 'CAFÉ', 'PRIMEURS', 'BOULANGERIE'], couleurs: ['#f2c14e', '#7fc79a', '#f4a6a0', '#e8846a', '#a8c8f0'] });
  const put = (n, x, z, o) => V.put(n, x, z, o);
  const stripe = (c1, c2) => toon({ map: P.tex(cv(128, 64, (x, w, h) => { for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? c1 : c2; x.fillRect(i * 16, 0, 16, h); } })) });

  // ---------- un étal : comptoir, auvent rayé, panneau du fond ----------
  const etal = (c, wood, c1, c2, name, nameBg) => {
    add(box(2.9, 0.1, 0.9), M(wood), c[0], 0.9, c[2], world); add(box(2.8, 0.85, 0.8), M(mix(wood, '#000000', 0.12)), c[0], 0.43, c[2], world);
    for (const s of [-1, 1]) add(box(0.09, 2.5, 0.09), M('#5a3b22'), c[0] + s * 1.4, 1.75, c[2] - 0.9, world);
    const aw = add(box(3.1, 0.06, 1.5), stripe(c1, c2), c[0], 2.95, c[2] + 0.05, world); aw.rotation.x = 0.16;
    for (let i = 0; i < 8; i++) add(box(3.1 / 8 - 0.02, 0.2, 0.04), M(i % 2 ? c1 : c2), c[0] - 1.45 + i * 3.1 / 8 + 0.2, 2.78, c[2] + 0.8, world, NC);
    add(box(3.0, 2.6, 0.06), M(mix(c1, '#ffffff', 0.55)), c[0], 1.5, c[2] - 1.05, world, NC);
    const t = cv(512, 96, (x, w, h) => { x.fillStyle = nameBg; x.fillRect(0, 0, w, h); x.fillStyle = '#271925'; x.lineWidth = 6; x.strokeRect(6, 6, w - 12, h - 12); x.font = FONT.replace('{S}', 52); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(name, w / 2, h / 2 + 3); });
    add(new THREE.PlaneGeometry(1.7, 0.32), new THREE.MeshBasicMaterial({ map: P.tex(t), fog: false }), c[0], 0.5, c[2] + 0.405, world, NC);
  };
  etal(IC, '#9a6a3a', '#3f9a6a', '#fff4e0', 'ÉPICERIE', '#f4f1e6');
  etal(GC, '#8a5a3a', '#e8483a', '#fff4e0', 'PRIMEURS', '#f4f1e6');
  // fruits décoratifs (Idriss : bananes, citrons, pommes ; Gilbert : avocats durs, poires)
  const gm = M('#4a8a2c'), gm2 = M('#5a9a3a'), ym = M('#f2d23a'), rm = M('#d8402a'), lm = M('#f4d13a');
  [[-2.5, -4.45], [-2.35, -4.2], [-2.2, -4.5], [-2.45, -4.3]].forEach(([x, z], i) => ball(0.075, i % 2 ? rm : lm, x, 1.0, z, world));
  for (let i = 0; i < 6; i++) ball(0.08, i % 2 ? gm : gm2, 2.5 + (i % 3) * 0.19, 1.0 + Math.floor(i / 3) * 0.12, -4.4 + (i % 2) * 0.12, world, 1, 1.25, 1);
  for (let i = 0; i < 4; i++) ball(0.07, M('#c8d84a'), 3.9 + (i % 2) * 0.18, 1.0 + Math.floor(i / 2) * 0.1, -4.45 + (i % 2) * 0.1, world, 0.9, 1.3, 0.9);
  put('cuisine/crate_tomatoes', -2.9, -3.55, { s: 0.5, tint: '#ffe08a' }); put('cuisine/crate_lettuce', -0.1, -3.5, { s: 0.5 }); put('cuisine/crate_carrots', 2.0, -3.5, { s: 0.5 }); put('cuisine/crate_potatoes', 4.6, -3.55, { s: 0.5 });
  // le buffet de la fête : longue table nappée à gauche (x = -5,2), loin de l'action
  { const bx = -5.4, bz = -2.4; add(box(3.4, 0.08, 1.0), M('#fff4e0'), bx, 0.92, bz, world); add(box(3.45, 0.5, 1.05), M('#e8483a'), bx, 0.62, bz, world); add(box(3.3, 0.6, 0.9), M('#fff4e0'), bx, 0.3, bz, world, NC);
    for (let i = 0; i < 7; i++) { const c = ['#e8483a', '#f2c230', '#8a5a2a', '#fff4e0', '#3fb890'][i % 5]; ball(0.14, M(c), bx - 1.4 + i * 0.46, 1.1, bz + ((i * 7) % 3 - 1) * 0.15, world, 1, 0.8, 1); }
    put('cuisine/food_dinner', bx - 0.4, bz, { y: 0.96, s: 0.8 }); put('cuisine/bowl_small', bx + 0.8, bz, { y: 0.96, s: 0.7 }); }
  // étagères au fond de chaque étal : caisses et fruits, pour que le fond ne soit jamais un mur plat
  for (const [c, cols] of [[IC, ['#f2d23a', '#d8402a', '#8ac04a']], [GC, ['#5a9a3a', '#c8d84a', '#4a8a2c']]]) for (const [y, n] of [[1.3, 6], [1.8, 5]]) {
    add(box(2.7, 0.06, 0.34), M('#6a4428'), c[0], y, c[2] - 0.85, world, NC);
    for (let i = 0; i < n; i++) ball(0.085, M(cols[(i + (y > 1.5 ? 1 : 0)) % 3]), c[0] - 1.1 + i * (2.2 / (n - 1)), y + 0.1, c[2] - 0.85, world, 1, y > 1.5 ? 1.25 : 1, 1);
    for (let i = 0; i < 3; i++) put('cuisine/crate_lettuce', c[0] - 0.9 + i * 0.9, c[2] - 0.9, { y: y + 0.03, s: 0.2, yaw: 5 * i }); }
  put('donjon/barrel_small', -3.9, -2.2, { s: 0.9 }); put('donjon/barrel_small', 5.6, -2.0, { s: 0.9 });

  // =================================================================== le sac en papier vedette (BAG) et ses dix compagnons
  const KRAFT = M('#c8955a'), KRAFT2 = M('#b07f48'), INNER = M('#6a4a2a');
  const mkBag = (parent, sc = 1) => {
    const g = grp(0, 0, 0, parent); g.scale.setScalar(sc); const H = 0.5, W = 0.36, D = 0.26;
    add(box(W, H, 0.012), KRAFT, 0, H / 2, -D / 2, g, NC);            // dos
    add(box(0.012, H, D), KRAFT2, -W / 2, H / 2, 0, g, NC); add(box(0.012, H, D), KRAFT2, W / 2, H / 2, 0, g, NC);
    add(box(W, 0.02, D), INNER, 0, 0.012, 0, g, NC);               // fond
    const front = add(box(W, H, 0.012), KRAFT, 0, H / 2, D / 2, g, NC);
    add(box(W - 0.02, 0.18, 0.004), M('#b07f48'), 0, 0.22, D / 2 + 0.008, g, NC);
    add(box(0.08, 0.2, 0.004), M('#5a8a3a'), -0.08, 0.26, D / 2 + 0.012, g, NC);
    const fold = grp(0, H, 0, g); fold.visible = false; add(box(W + 0.02, 0.07, D + 0.02), KRAFT, 0, 0.03, 0, fold, NC); add(box(W + 0.03, 0.012, D * 0.55), KRAFT2, 0, 0.07, 0.02, fold, NC);
    const rim = grp(0, H, 0, g); add(box(W, 0.03, D), M('#8a5e32'), 0, -0.01, 0, rim, NC); rim.visible = true;
    return { g, front, fold, rim, H, W, D };
  };
  const hero = mkBag(world); hero.g.position.set(BAG[0], BAG[1], BAG[2]);
  // contenu : avocats (haut, dépassant) / intérieur (coupe) ; banane (plant + retour)
  const avMat = [0, 1, 2].map(() => M('#4f9a30'));
  const avTop = ball(0.075, avMat[0], 0.0, 0.5, 0.0, hero.g, 1, 1.25, 1);
  const avIn = [[-0.09, 0.1, 0.0], [0.09, 0.1, 0.02], [0.0, 0.25, 0.0]].map(([x, y, z], i) => ball(0.075, avMat[i], x, y, z, hero.g, 1, 1.25, 1));
  const avFall = ball(0.075, M('#4f9a30'), BAG[0], 2.6, BAG[2], world, 1, 1.25, 1); avFall.visible = false;
  const banana = () => {
    const g = new THREE.Group(); const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.14, 0, 0), new THREE.Vector3(-0.05, -0.04, 0), new THREE.Vector3(0.06, -0.04, 0), new THREE.Vector3(0.15, 0.02, 0)]);
    add(new THREE.TubeGeometry(curve, 14, 0.036, 8), M('#f2d23a'), 0, 0, 0, g, NC);
    for (const [x, y, z] of [[-0.09, -0.012, 0.03], [0.0, -0.062, 0.025], [0.08, -0.04, 0.03], [-0.03, -0.055, -0.028], [0.1, -0.005, -0.03], [-0.12, 0.0, -0.025], [0.04, -0.075, -0.01]]) ball(0.017, M('#6a3a1a'), x, y, z, g, 1.3, 0.9, 0.7);
    add(new THREE.CylinderGeometry(0.012, 0.016, 0.05, 6), M('#6a5a2a'), -0.165, 0.01, 0, g, NC).rotation.z = 1.1;
    add(new THREE.SphereGeometry(0.016, 6, 5), M('#3a2a1a'), 0.158, 0.025, 0, g, NC); return g;
  };
  const ban = banana(); hero.g.add(ban); ban.visible = false;
  const gasM = []; // (le gaz est un effet 3D : fumée verte, voir envAt)
  // dix sacs pliés sur le comptoir d'Idriss (deux rangées)
  const bagsRow = [];
  for (let i = 0; i < 10; i++) { const b = mkBag(world, 0.72); const r2 = i < 5 ? 0 : 1; b.g.position.set(-2.55 + (i % 5) * 0.5, 0.95, -4.62 + r2 * 0.0 + (r2 ? 0.0 : 0.0)); if (r2) b.g.position.set(-2.3 + (i % 5) * 0.5, 0.95, -4.18); b.fold.visible = true; b.rim.visible = false; bagsRow.push(b.g); b.g.visible = false; }
  // moitié d'avocat (le résultat) : peau sombre, chair crémeuse, noyau
  const half = grp(-1.5, 0.98, -4.0); half.visible = false;
  ball(0.085, M('#3a4a22'), 0, 0.05, 0, half, 1, 1.3, 0.55); ball(0.07, M('#d4e47a'), 0, 0.05, 0.04, half, 0.95, 1.2, 0.35); ball(0.035, M('#7a4a2a'), 0, 0.02, 0.07, half, 1, 1, 0.7);

  // =================================================================== l'ardoise de Gilbert (chevalet) : 6 états
  const slateC = (stage) => cv(512, 400, (x, w, h) => {
    x.fillStyle = '#6a4428'; x.fillRect(0, 0, w, h); x.fillStyle = '#26332e'; x.fillRect(22, 22, w - 44, h - 44);
    if (stage >= 6) { for (let k = 0; k < 40; k++) { x.fillStyle = `rgba(230,230,220,${0.03 + (k % 4) * 0.015})`; x.fillRect(40 + (k * 53) % 420, 40 + (k * 31) % 300, 90, 16); } return; }
    x.fillStyle = '#f4f4ea'; x.textAlign = 'center'; x.textBaseline = 'middle';
    const L = ['CHEZ IDRISS,', 'LES AVOCATS SONT', 'EN PRISON !'];
    x.font = FONT.replace('{S}', 52);
    L.forEach((t, i) => { if (stage > i) { x.font = FONT.replace('{S}', i === 1 ? 44 : 56); x.fillText(t, w / 2, 100 + i * 105); } });
    if (stage >= 4) { x.strokeStyle = '#f4f4ea'; x.lineWidth = 7; x.strokeRect(70, 232, 372, 100); for (let b = 0; b < 8; b++) { x.beginPath(); x.moveTo(70 + b * 53 + 25, 232); x.lineTo(70 + b * 53 + 25, 332); x.stroke(); } }
    if (stage >= 5) { x.strokeStyle = '#ffd23a'; x.lineWidth = 9; x.beginPath(); x.moveTo(60, 70); x.lineTo(450, 70); x.stroke(); }
  });
  const slateG = grp(SL[0], 0, SL[2]);
  for (const s of [-1, 1]) { const l = add(box(0.07, 1.9, 0.07), M('#6a4428'), s * 0.5, 0.9, -0.12, slateG, NC); l.rotation.z = s * -0.07; }
  const bk = add(box(0.07, 1.6, 0.07), M('#6a4428'), 0, 0.8, -0.38, slateG, NC); bk.rotation.x = 0.22;
  const slates = [0, 1, 2, 3, 4, 5, 6].map((st) => { const m = add(new THREE.PlaneGeometry(1.1, 0.86), new THREE.MeshBasicMaterial({ map: P.tex(slateC(st)), fog: false }), 0, 1.25, 0.0, slateG, NC); m.visible = false; return m; });
  add(box(1.2, 0.05, 0.1), M('#6a4428'), 0, 0.8, 0.03, slateG, NC);
  // l'affiche de Gilbert (clouée au fond de son étal)
  const posT = cv(640, 420, (x, w, h) => { x.fillStyle = '#ffd23a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#2f6f8f'; x.lineWidth = 16; x.strokeRect(8, 8, w - 16, h - 16);
    x.fillStyle = '#271925'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = FONT.replace('{S}', 66); x.fillText('AVOCATS MÛRS', w / 2, 100); x.fillText('GARANTIS,', w / 2, 175);
    x.font = FONT.replace('{S}', 56); x.fillStyle = '#c8301f'; x.fillText('OU JE MANGE', w / 2, 262); x.fillText('LE NOYAU !', w / 2, 335); });
  const poster = add(new THREE.PlaneGeometry(1.5, 0.98), new THREE.MeshBasicMaterial({ map: P.tex(posT), fog: false }), GC[0], 1.9, GC[2] - 1.0, world, NC); poster.visible = false;
  // le fauteuil traîné devant l'épicerie (modèle 3D)
  const chair = put('meubles/armchair', 0, 0, { s: 1.1 }); chair.visible = false;
  // l'avocat dur de Gilbert qui rebondit
  const gav = ball(0.075, M('#4f9a30'), GC[0], 3.0, GC[2], world, 1, 1.25, 1); gav.visible = false;

  const ST = (S = {}, f = 0) => {
    V.state(S, f);
    // sac vedette
    const B = S.bag; hero.g.visible = true;
    const fold = B ? B[0] : 0, mode = B ? B[1] : 0, ripe = B ? B[2] : 0, cutaway = mode === 3;
    hero.fold.visible = fold > 0.5; hero.rim.visible = fold <= 0.5; hero.front.visible = !cutaway;
    hero.fold.scale.set(1, 1, 1);
    avTop.visible = mode === 1 || mode === 2; avTop.position.y = 0.5 + 0.02; avTop.position.x = 0.04;
    avIn.forEach((a) => { a.visible = cutaway; }); avMat.forEach((m) => m.color.set(mix('#4f9a30', '#243018', ripe)));
    const lift = S.ban ?? 0, banOn = (mode === 2 || mode === 3 || lift > 0);
    ban.visible = banOn && mode !== 0;
    if (mode === 3) ban.position.set(0, 0.06, 0.04); else ban.position.set(-0.04 + 0.04 * lift, 0.42 + 0.45 * lift, 0.04 + 0.16 * lift);
    ban.rotation.z = mode === 3 ? 0.1 : -0.5 + 0.9 * lift; ban.rotation.y = 0.5 * lift; ban.scale.setScalar(1.05);
    const AF = S.avF; avFall.visible = AF != null; if (AF != null) avFall.position.set(BAG[0] + 0.04, AF, BAG[2]);
    bagsRow.forEach((g, i) => { g.visible = (S.bags ?? 0) > i; });
    half.visible = !!S.half;
    slates.forEach((m, i) => { m.visible = (S.slate ?? -1) === i; });
    const pp = S.poster ?? 0; poster.visible = pp > 0; poster.scale.setScalar(Math.max(0.01, pp));
    const CH = S.chair; chair.visible = !!CH; if (CH) { chair.position.set(CH[0], 0, CH[1]); chair.rotation.y = (CH[2] * Math.PI) / 180; }
    const GV = S.gav; gav.visible = !!GV; if (GV) gav.position.set(GV[0], GV[1], GV[2]);
  };
  return { DECK: 0, clouds: V.clouds || [], state: ST, onLight: () => {}, SPOTS: V.SPOTS };
}
