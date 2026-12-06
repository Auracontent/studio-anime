// Monde de « Bertha Benz » (histoire vraie, Allemagne 1888) : une longue route de campagne le long de x (z -3,75..3,75, caméras côté +z).
//  Stations : x = 0 atelier Benz + garage + piste d'essai ovale (aube), 60 village du cocher, 130 façade de pharmacie, 200 forge,
//  260..300 la côte (rampe), 480 Pforzheim de nuit. Intérieurs à part : pharmacie (x 2000), chambre de Karl (x 2500), bureau du télégraphe (x 3000).
//  Objets animés par S : car = [x, z, rot, ry, jolt, pitch, y], hood (capot), chain (0 entière, 1 cassée), pipe (0 bouché .. 1 libre), pin (l'épingle dans le tuyau),
//  wire (fil dénudé .. 1 entouré de la jarretière), leather (0..1 cuir sur le sabot de frein), hat = [x, y, z, rot] (chapeau du cocher), pour (bidon).
import { buildRoute } from '../library/route.js';
import { buildInterieur } from '../library/interieur.js';
import { loadModels } from '../models.js';
export const GX = 0, VX = 60, PX = 130, FX = 200, HX0 = 262, HX1 = 304, HILL = 4.2, TX = 480;
export const IX = { pharma: 2000, chambre: 2500, bureau: 3000 };
/** hauteur de la route : plate sauf dans la côte (rampe linéaire HX0 -> HX1, puis plateau) */
export const roadY = (x) => (x <= HX0 ? 0 : x >= HX1 + 12 ? 0 : x >= HX1 ? HILL : HILL * (x - HX0) / (HX1 - HX0));
export const roadPitch = (x) => (x <= HX0 || x >= HX1 ? 0 : Math.atan2(HILL, HX1 - HX0));

export async function buildWorld(ctx) {
  const { THREE, P, world, add, box, toon } = ctx;
  const NC = { cast: false };
  const MK = await loadModels(ctx);
  const M = (c) => toon({ color: c }), BASIC = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, fog: false, ...o });
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const grp = (x, y, z, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const cyl = (rt, rb, h, mat, x, y, z, parent, seg = 12) => add(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z, parent, NC);
  const txt = (w, h, bg, fg, lines, size = 90, stripe = null) => cv(w, h, (x) => { x.fillStyle = bg; x.fillRect(0, 0, w, h); if (stripe) { x.fillStyle = stripe; x.fillRect(0, 0, w, 12); x.fillRect(0, h - 12, w, 12); }
    x.fillStyle = fg; x.font = `900 ${size}px Montserrat, Impact, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; lines.forEach((l, i) => x.fillText(l, w / 2, h * (i + 1) / (lines.length + 1) + 3)); });
  const sheet = (cnv, w, h, x, y, z, ry = 0, parent = world) => { const m = add(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: P.tex(cnv), side: THREE.DoubleSide, fog: false }), x, y, z, parent, NC); m.rotation.y = ry; return m; };

  // ================================================================= la route et la campagne
  const R = buildRoute(ctx, { seed: 1888, zones: [[-60, 120], [330, 440]], noNear: true, roads: [[-80, 520]] });
  const K = R.K;
  // le sol de la route : la rampe de la côte (prisme herbe + dessus de terre) — le sol plat passe dessous
  { const sh = new THREE.Shape(); sh.moveTo(HX0, 0); sh.lineTo(HX1, HILL); sh.lineTo(HX1 + 12, HILL); sh.lineTo(HX1 + 12, -0.05); sh.lineTo(HX0, -0.05); sh.closePath();
    const wedge = add(new THREE.ExtrudeGeometry(sh, { depth: 40, bevelEnabled: false }), M('#c9a56a'), 0, 0, -20, world, NC);
    const len = Math.hypot(HX1 - HX0, HILL);
    const top = add(new THREE.PlaneGeometry(len, 7.5), toon({ map: P.tex(cv(256, 128, (g, w, h) => { g.fillStyle = '#d9b98a'; g.fillRect(0, 0, w, h); for (let k = 0; k < 60; k++) { g.fillStyle = 'rgba(150,110,70,0.35)'; g.fillRect(k * 4.3 % w, (k * 37) % h, 14, 3); } }), len / 8, 1) }), (HX0 + HX1) / 2, HILL / 2 + 0.02, 0, world, NC);
    top.rotation.set(-Math.PI / 2, 0, 0); top.rotation.order = 'ZXY'; top.rotation.z = Math.atan2(HILL, HX1 - HX0); top.rotation.x = -Math.PI / 2;
    const plateau = add(new THREE.PlaneGeometry(12, 7.5), toon({ map: P.tex(cv(256, 128, (g, w, h) => { g.fillStyle = '#d9b98a'; g.fillRect(0, 0, w, h); }), 2, 1) }), HX1 + 6, HILL + 0.02, 0, world, NC); plateau.rotation.x = -Math.PI / 2;
    // hauteurs : le plateau hérite du sol, les arbres aussi (placés à la main plus bas)
    for (let x = HX0 + 4; x < HX1 + 12; x += 11) { K.poplar(x, -6.5, { s: 1.0 }); K.bush(x + 4, 4.8 + 0.01, { s: 0.7 }); }
  }
  // collines peintes au fond (modèles campagne) — dans les plans larges, jamais devant
  for (const [x, s] of [[-30, 2.4], [80, 2.8], [180, 2.6], [280, 3.0], [400, 2.6]]) MK.put('campagne/hills_B_trees', x, 0, -34, { s, yaw: x });
  MK.put('campagne/hills_C_trees', 420, 0, -28, { s: 2.6 });

  // ================================================================= x = 0 : atelier Benz, garage ouvert, piste d'essai ovale
  { const g = grp(0, 0, -9);
    add(box(10, 4.6, 6), M('#e0b878'), 0, 2.3, 0, g); add(box(10.6, 0.4, 6.6), M('#7a4a32'), 0, 4.8, 0, g);
    const sh = new THREE.Shape(); sh.moveTo(-5.4, 0); sh.lineTo(5.4, 0); sh.lineTo(0, 2.3); sh.closePath();
    const rf = add(new THREE.ExtrudeGeometry(sh, { depth: 6.8, bevelEnabled: false }), M('#b9553a'), 0, 5.0, -3.4, g); rf.rotation.y = 0;
    add(box(4.4, 3.4, 0.2), BASIC('#4a2a20'), -1.6, 1.7, 3.02, g, NC);                                    // grand garage ouvert (intérieur sombre et chaud)
    add(box(4.0, 3.0, 0.1), BASIC('#ffc27a'), -1.6, 1.6, 3.06, g, NC);
    for (const sx of [-3.75, 0.55]) { const d = add(box(0.2, 3.4, 1.2), M('#8a5a32'), sx, 1.7, 3.5, g); d.rotation.y = sx < 0 ? -0.9 : 0.9; }   // battants ouverts
    add(box(1.0, 2.2, 0.12), M('#5a3a24'), 3.2, 1.1, 3.04, g, NC);
    for (const wx of [2.3, 4.0]) { add(box(0.9, 1.1, 0.1), BASIC('#ffd890'), wx, 3.4, 3.04, g, NC); add(box(1.0, 0.1, 0.15), M('#5a3a24'), wx, 2.8, 3.08, g, NC); }
    sheet(txt(1024, 200, '#2b2a3a', '#f2d040', ['BENZ & CIE', 'MANNHEIM'], 74, '#c8312c'), 5.6, 1.1, 1.8, 4.2, 3.2, 0, g);
    for (const [bx, bz] of [[-5.8, 3.6], [5.9, 3.4]]) K.barrel(bx, -9 + bz); K.crate(-4.9, -4.8); K.crate(-5.4, -5.2); K.sack(6.2, -5.3); K.lamp(5.0, -4.3);
    K.sign(6.5, -5.6, 'MANNHEIM');
  }
  // la ville de Mannheim, petite et lointaine, pour la grue (maisons campagne + église) à gauche de l'atelier
  for (const [x, z, n, ys] of [[-34, -26, 'building_home_A_blue', 0.4], [-28, -22, 'building_home_B_blue', 0.5], [-23, -28, 'building_church_blue', 0.5], [-18, -24, 'building_market_blue', 0.5],
    [-12, -30, 'building_home_A_blue', 0.5], [-38, -20, 'building_tavern_blue', 0.5], [-16, -18, 'building_home_B_blue', 0.5], [-31, -17, 'building_windmill_blue', 0.5]]) MK.put('campagne/' + n, x, 0, z, { s: ys * 2.2, yaw: 10 + x });
  // piste d'essai : ovale d'ornières dans le pré, devant l'atelier (la voiture n'a jamais quitté la ville)
  { const trk = cv(512, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = 'rgba(120,86,56,0.9)'; g.lineWidth = 14; g.beginPath(); g.ellipse(w / 2, h / 2, w * 0.43, h * 0.4, 0, 0, 6.283); g.stroke(); g.lineWidth = 5; g.strokeStyle = 'rgba(215,180,130,0.9)'; g.beginPath(); g.ellipse(w / 2, h / 2, w * 0.43, h * 0.4, 0, 0, 6.283); g.stroke(); });
    const m = add(new THREE.PlaneGeometry(26, 13), new THREE.MeshBasicMaterial({ map: P.tex(trk), transparent: true, depthWrite: false, fog: false }), 8, 0.035, 8, world, NC); m.rotation.x = -Math.PI / 2; m.renderOrder = 1; m.userData.ndSkip = true;
    for (const a of [0, 1, 2, 3, 4, 5, 6, 7]) { const x = 8 + Math.cos(a * 0.785) * 11.2, z = 8 + Math.sin(a * 0.785) * 5.6; K.rock(x, z, { s: 0.16 }); }
  }
  // poteau indicateur « PFORZHEIM 105 KM » (x = 30)
  { const g = grp(30, 0, -3.6); add(box(0.14, 2.6, 0.14), M('#6a4a2a'), 0, 1.3, 0, g);
    sheet(txt(640, 280, '#f6efe0', '#271925', ['PFORZHEIM', '105 KM'], 100, '#c8312c'), 1.9, 0.83, 0.5, 2.3, 0.1, 0, g);
    const arr = add(box(1.2, 0.34, 0.06), M('#c8312c'), 0.2, 1.6, 0.08, g, NC); arr.rotation.z = 0.1; }

  // ================================================================= x = 60 : le village du cocher (façades, puits, étals, banc)
  { const hs = [['building_home_A_blue', -7, -10], ['building_home_B_blue', -2, -11], ['building_tavern_blue', 6, -11], ['building_market_blue', 12, -10], ['building_home_A_blue', 18, -12], ['building_home_B_blue', -13, -12]];
    hs.forEach(([n, dx, z], i) => MK.put('campagne/' + n, VX + dx, 0, z, { s: 1.5, yaw: 0 + (i % 2 ? 4 : -4) }));
    MK.put('campagne/building_well_blue', VX + 3, 0, -5.6, { s: 1.3 }); MK.put('campagne/crate_A_big', VX + 8, 0, -5.5, { s: 1.2 }); MK.put('campagne/sack', VX - 4, 0, -6, { s: 1.2 });
    K.bench(VX - 2, -5.5, 0); K.lamp(VX + 8, -4.8); K.lamp(VX - 7, -4.8); K.barrel(VX + 10.5, -5.2); K.stall(VX + 14, -5.5, 0, { awning: ['#d23a32', '#fff'] }); K.crate(VX - 9, -5.3); K.tree(VX - 12, -7.5, { s: 1.3 }); K.tree(VX + 20, -8, { s: 1.2 });
    sheet(txt(700, 160, '#6a3f26', '#f2d890', ['AUBERGE DU CERF'], 66, '#f2d890'), 4.2, 0.96, VX + 6, 3.5, -10.35); }

  // ================================================================= x = 130 : façade de la pharmacie
  { const g = grp(PX, 0, -7);
    add(box(7.5, 4.2, 5), M('#3f8f84'), 0, 2.1, 0, g); add(box(8.0, 0.4, 5.4), M('#f2e6c8'), 0, 4.4, 0, g);
    add(box(0.14, 2.0, 0.14), M('#6a4a2a'), -2.6, 1.0, 2.7, g); add(box(2.2, 1.9, 0.12), BASIC('#ffd890'), -1.4, 2.6, 2.54, g, NC);
    add(box(1.5, 2.3, 0.14), M('#5a3a24'), 1.6, 1.15, 2.55, g, NC);
    for (const bx of [-1.4]) { const lt = add(box(0.5, 0.5, 0.12), M('#c8312c'), bx - 1.2, 1.15, 2.7, g); }
    const cross = add(box(0.9, 0.3, 0.12), BASIC('#3fc070'), 0, 4.9, 2.5, g, NC); add(box(0.3, 0.9, 0.12), BASIC('#3fc070'), 0, 4.9, 2.5, g, NC);
    sheet(txt(900, 170, '#f6efe0', '#1f6a50', ['PHARMACIE'], 100, '#3fc070'), 6.0, 1.1, 0, 3.55, 2.62, 0, g);
    K.lamp(PX - 4.6, -4.8); K.barrel(PX + 5, -4.5); K.crate(PX - 5.2, -4.6); K.bush(PX + 6.5, -4.4, { s: 0.9 }); K.bench(PX + 3.8, -4.6, 0);
    MK.put('campagne/building_home_B_blue', PX - 11, 0, -10, { s: 1.5 }); MK.put('campagne/building_home_A_blue', PX + 12, 0, -10, { s: 1.5 }); }

  // ================================================================= x = 200 : la forge (forge, enclume, chaîne, chaise du cocher)
  { MK.put('campagne/building_blacksmith_blue', FX, 0, -9, { s: 2.2, yaw: 0 });
    const g = grp(FX + 0.5, 0, -3.6);
    add(box(0.9, 0.5, 0.5), M('#3a3a46'), 0, 0.7, 0, g); add(box(1.3, 0.16, 0.34), M('#52525e'), 0.1, 1.04, 0, g); add(box(0.2, 0.14, 0.3), M('#52525e'), 0.85, 1.04, 0, g); cyl(0.3, 0.36, 0.5, M('#6a4a2a'), 0, 0.25, 0, g);
    const fire = grp(FX - 3.8, 0, -3.8); add(box(1.6, 0.8, 1.2), M('#8a8a96'), 0, 0.4, 0, fire); add(box(1.2, 0.16, 0.8), BASIC('#ff7a22'), 0, 0.82, 0, fire, NC); add(box(0.5, 0.5, 0.5), BASIC('#ffcc40'), 0.1, 0.95, 0, fire, NC);
    add(box(0.7, 2.2, 0.7), M('#8a8a96'), 0.6, 1.9, -0.2, fire);
    K.barrel(FX + 5.2, -4.4); K.crate(FX - 7, -4.6); K.sack(FX + 7, -4.5); K.lamp(FX + 8.2, -4.2); K.tree(FX + 12, -8, { s: 1.2 }); K.tree(FX - 12, -7, { s: 1.3 });
    // chaise (le cocher la regarde de loin) : chaise en bois près de la forge
    MK.put('donjon/chair', FX + 2.4, 0, 1.2, { s: 1.5, yaw: 200 });
    // outils au mur et marteaux
    for (let i = 0; i < 4; i++) add(box(0.1, 0.9, 0.06), M('#3a3a46'), FX - 2.6 + i * 0.5, 2.4, -4.3, world, NC); }

  // ================================================================= x = 480 : Pforzheim de nuit (maisons, lampadaires allumés, fontaine, enseigne)
  { for (const [dx, z, n] of [[-14, -10, 'building_home_A_blue'], [-8, -10.5, 'building_tavern_blue'], [-2, -10, 'building_home_B_blue'], [4, -11, 'building_market_blue'], [10, -10, 'building_home_A_blue'], [16, -10.5, 'building_church_blue'], [-20, -11, 'building_home_B_blue'], [22, -10, 'building_home_A_blue']])
      MK.put('campagne/' + n, TX + dx, 0, z, { s: 1.6, yaw: dx > 0 ? -3 : 3 });
    for (let i = -3; i <= 3; i++) { K.lamp(TX + i * 6.5, -4.6); }
    MK.put('campagne/building_well_blue', TX + 2, 0, -5.5, { s: 1.3 }); K.bench(TX - 5, -5.3, 0); K.barrel(TX + 8, -5); K.crate(TX - 11, -5);
    sheet(txt(900, 170, '#2b2a3a', '#f2d040', ['PFORZHEIM'], 100, '#c8312c'), 5.6, 1.06, TX - 2, 3.6, -9.3);
    // fenêtres allumées devant les façades (quelques cartes lumineuses)
    for (let i = 0; i < 10; i++) add(box(0.8, 0.9, 0.05), BASIC('#ffd070'), TX - 16 + i * 3.7, 2.2 + (i % 3) * 0.7, -7.6, world, NC);
  }

  // ================================================================= l'automobile Benz 1886 : trois roues, banc, grand volant moteur horizontal, tiller
  const car = new THREE.Group(); world.add(car); const SC = 1.35; car.scale.setScalar(SC);
  const dark = M('#1f1a1d'), wood = M('#9a6a3e'), brass = M('#d9a82a'), metal = M('#b9bec6'), blue = M('#2f56a8');
  const wheels = [];
  for (const [sx, sz, r] of [[-0.55, 0.62, 0.52], [-0.55, -0.62, 0.52], [1.05, 0, 0.34]]) {
    const w = new THREE.Group(); w.position.set(sx, r, sz); car.add(w);
    add(new THREE.TorusGeometry(r - 0.03, 0.05, 6, 28), dark, 0, 0, 0, w);
    add(new THREE.TorusGeometry(r - 0.08, 0.016, 4, 24), metal, 0, 0, 0, w, NC);
    for (let k = 0; k < 8; k++) { const s = add(box(2 * (r - 0.06), 0.02, 0.02), metal, 0, 0, 0, w, NC); s.rotation.z = k * Math.PI / 8; }
    cyl(0.05, 0.05, 0.1, brass, 0, 0, 0, w, 8).rotation.x = Math.PI / 2; wheels.push(w);
  }
  add(box(2.2, 0.08, 0.7), dark, 0.2, 0.55, 0, car); add(box(0.09, 0.07, 1.3), dark, -0.55, 0.52, 0, car, NC);       // châssis + essieu arrière
  add(box(0.8, 0.12, 1.0), wood, -0.35, 0.78, 0, car); add(box(0.1, 0.5, 1.0), wood, -0.8, 1.03, 0, car);               // banc + dossier
  add(box(0.7, 0.08, 0.96), M('#6a3f26'), -0.32, 0.86, 0, car);                                                           // coussin
  const eng = add(box(0.46, 0.34, 0.5), M('#3a3a46'), -1.15, 0.78, 0, car); add(box(0.2, 0.3, 0.18), brass, -1.15, 1.08, 0, car, NC);   // moteur derrière le banc + réservoir
  const flywheel = new THREE.Group(); flywheel.position.set(-1.15, 0.98, 0); car.add(flywheel);
  add(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 20), M('#52525e'), 0, 0, 0, flywheel, NC); add(box(0.8, 0.07, 0.07), M('#8a8a96'), 0, 0.04, 0, flywheel, NC); add(box(0.07, 0.07, 0.8), M('#8a8a96'), 0, 0.04, 0, flywheel, NC);
  const hood = add(box(0.1, 0.1, 0.1), BASIC('#8a8a96'), 0, 0, 0, car, NC); hood.visible = false;
  const tiller = grp(0.78, 0.7, 0, car); add(box(0.05, 1.1, 0.05), dark, 0, 0.45, 0, tiller).rotation.z = -0.35; add(box(0.07, 0.07, 0.34), dark, -0.19, 1.0, 0, tiller, NC);
  add(box(0.05, 0.5, 0.05), metal, 0.35, 0.28, 0, car, NC).rotation.z = -0.5;                                             // fourche avant
  // chaîne de transmission (le côté +z) : entière ou cassée (deux morceaux qui pendent)
  const chainOk = grp(-0.55, 0.62, 0.5, car); chainOk.scale.setScalar(1.6); { const lk = new THREE.Group(); chainOk.add(lk); for (let i = 0; i < 12; i++) add(box(0.1, 0.045, 0.045), i % 2 ? metal : dark, -0.55 + i * 0.1, 0.0 + 0.015 * (i % 2), 0, chainOk, NC); }
  const chainBr = grp(-0.55, 0.62, 0.5, car); chainBr.scale.setScalar(1.6); for (let i = 0; i < 5; i++) { add(box(0.1, 0.045, 0.045), i % 2 ? metal : dark, -0.5 + i * 0.1, -0.0 - i * i * 0.012, 0, chainBr, NC); add(box(0.1, 0.045, 0.045), i % 2 ? metal : dark, 0.35 + i * 0.07, -0.1 - i * 0.08, 0, chainBr, NC); }
  // tuyau de carburant (cuivre) avec un bouchon brun, et le sabot de frein en bois (côté +z) avec le cuir collé
  const pipe = grp(0.35, 0.95, 0.62, car); { const t = cyl(0.04, 0.04, 0.8, brass, 0, 0, 0, pipe, 8); t.rotation.z = Math.PI / 2; }
  const clog = add(new THREE.SphereGeometry(0.11, 8, 6), M('#4a2a18'), 0.1, 0, 0, pipe, NC);
  const brake = grp(0.35, 0.95, 0.62, car); add(box(0.6, 0.12, 0.08), M('#8a5a32'), 0, 0, 0, brake); add(box(0.07, 0.3, 0.07), metal, -0.2, 0.2, 0, brake, NC);
  const leather = add(box(0.54, 0.06, 0.1), M('#5a3a22'), 0, -0.09, 0.0, brake, NC);
  const smk = add(new THREE.SphereGeometry(0.02, 4, 3), BASIC('#ffffff'), 0, 0, 0, car, NC); smk.visible = false;
  const wireG = grp(0.35, 0.95, 0.62, car); { const w = cyl(0.035, 0.035, 0.5, M('#c85a22'), 0, 0, 0, wireG, 5); w.rotation.z = Math.PI / 2; }
  const garter = grp(0, 0, 0, wireG); for (let i = 0; i < 4; i++) cyl(0.035, 0.035, 0.05, blue, -0.1 + i * 0.065, 0, 0, garter, 8).rotation.z = Math.PI / 2; add(box(0.05, 0.05, 0.06), M('#fff4d0'), 0.1, 0.03, 0.03, garter, NC);
  pipe.scale.setScalar(1.0); brake.scale.setScalar(1.0); wireG.scale.setScalar(1.0);
  const pinG = add(box(0.6, 0.014, 0.014), BASIC('#f2d040'), 0, 0, 0, car, NC);
  const lamp = add(new THREE.SphereGeometry(0.1, 8, 6), BASIC('#fff2b0'), 1.05, 1.05, 0.1, car, NC);
  const carState = (S, f) => {
    const c = S.car; if (!c) { car.visible = false; return; }
    const [x, z, rot, ry, jolt, pitch, y] = c; car.visible = true;
    car.position.set(x, (y ?? roadY(x)) + (jolt ? Math.abs(Math.sin(f * 1.7)) * 0.03 * jolt : 0), z); car.rotation.set(0, ry || 0, 0); car.rotation.z = (pitch ?? roadPitch(x)); car.rotation.order = 'YXZ';
    wheels.forEach((w, i) => { w.rotation.z = -(rot || 0) * (i === 2 ? 1.5 : 1); }); flywheel.rotation.y = (rot || 0) * 2.2;
    chainOk.visible = !(S.chain >= 0.5); chainBr.visible = S.chain >= 0.5;
    clog.visible = (S.pipe ?? 1) < 1; pipe.visible = (S.pipeVis ?? 0) > 0;
    wireG.visible = (S.wireVis ?? 0) > 0; garter.visible = (S.wire ?? 0) > 0.4; garter.position.x = (S.wire ?? 0) > 0.4 ? 0 : 5;
    brake.visible = (S.brakeVis ?? 0) > 0; leather.visible = (S.leather ?? 0) > 0.05; leather.position.y = -0.09 - 0.35 * (1 - clamp(S.leather ?? 0));
    pinG.visible = !!S.pin; if (S.pin) { const [px, py, pz, pr] = S.pin; pinG.position.set(px, py, pz); pinG.rotation.z = pr; }
    lamp.visible = true;
  };

  // ================================================================= chapeau du cocher (haut-de-forme) qui s'envole, bidon d'essence, bouteille de pharmacie
  const hatG = grp(0, 0, 0); cyl(0.2, 0.2, 0.34, M('#2b2a3a'), 0, 0.17, 0, hatG, 14); cyl(0.34, 0.34, 0.04, M('#2b2a3a'), 0, 0.02, 0, hatG, 16); cyl(0.205, 0.205, 0.06, M('#c8312c'), 0, 0.1, 0, hatG, 14); hatG.visible = false; hatG.scale.setScalar(1.35);
  const can = grp(0, 0, 0); cyl(0.2, 0.2, 0.4, M('#8a8a96'), 0, 0.2, 0, can, 10); cyl(0.07, 0.07, 0.1, M('#c8312c'), 0, 0.45, 0, can, 8); can.scale.setScalar(1.35); can.visible = false;
  const bot = grp(0, 0, 0); cyl(0.11, 0.11, 0.3, BASIC('#8fd3a8', { transparent: true, opacity: 0.9 }), 0, 0.15, 0, bot, 10); cyl(0.04, 0.05, 0.12, M('#e8e0c8'), 0, 0.36, 0, bot, 8); cyl(0.112, 0.112, 0.12, M('#f6efe0'), 0, 0.14, 0, bot, 10); bot.scale.setScalar(1.6); bot.visible = false;
  const tele = grp(0, 0, 0); add(box(0.3, 0.02, 0.4), M('#f6efe0'), 0, 0, 0, tele, NC); tele.scale.setScalar(1.4); tele.visible = false;

  // ================================================================= intérieurs : pharmacie, chambre de Karl, bureau du télégraphe
  const AP = buildInterieur(ctx, MK, { style: 'boutique', at: [IX.pharma, 0, 0], seed: 1888, w: 11, d: 8, murs: { haut: '#9fd3c4', bas: '#f2f2e8', liseré: '#3fa07a' } });
  for (let i = 0; i < 6; i++) { AP.put('donjon/bottle_A_green', -1.8 + i * 0.62, -3.4 + 0.0, { y: 1.55 }); }
  AP.put('donjon/bottle_B_brown', 0.2, -2.7, { y: 1.0 });
  const AC = buildInterieur(ctx, MK, { style: 'chambre', at: [IX.chambre, 0, 0], seed: 1889 });
  const AB = buildInterieur(ctx, MK, { style: 'bureau', at: [IX.bureau, 0, 0], seed: 1890 });
  const stateAll = (S = {}, f = 0) => {
    AP.state(S, f); AC.state(S, f); AB.state(S, f); carState(S, f);
    hatG.visible = !!S.hat; if (S.hat) { hatG.position.set(S.hat[0], S.hat[1], S.hat[2]); hatG.rotation.set(0, 0, S.hat[3] || 0); }
    can.visible = !!S.can; if (S.can) { can.position.set(S.can[0], S.can[1], S.can[2]); can.rotation.z = S.can[3] || 0; }
    bot.visible = !!S.bot; if (S.bot) { bot.position.set(S.bot[0], S.bot[1], S.bot[2]); bot.rotation.z = S.bot[3] || 0; }
    tele.visible = !!S.tele; if (S.tele) { tele.position.set(S.tele[0], S.tele[1], S.tele[2]); tele.rotation.set(S.tele[3] || 0, 0, 0); }
  };
  return { DECK: 0, clouds: [], state: stateAll, onLight: () => {}, SPOTS: { pharma: AP.SPOTS, chambre: AC.SPOTS, bureau: AB.SPOTS } };
}
