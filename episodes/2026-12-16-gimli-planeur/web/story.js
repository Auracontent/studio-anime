// « Le planeur de Gimli » (Histoire vraie, 64,5 s, 30 fps, 1935 images). Cadres calés sur phrases.json (whisper).
// Héros : le commandant (veste marine, casquette, galons dorés). Secondaire : le copilote (chemise bleu ciel). Figurants : la famille en fête.
// Plant : la maquette de planeur sur le tableau de bord (images 112-141, cadre CAMK) -> retour (1107-1137, même cadre CAMK).
import { M as E, frameOn, frameTwo, lerp, lerp3, ramp, clamp, idle, blinkAt, q, calm, transition, shake, posesAt, crane, crowd } from '../motion.js';
import { blendMood } from '../moods.js';
import { COCK, CAB, FUEL, MAPS, EXPL, CARS, SEAT_L, SEAT_R, MAPW, Y0, Z0 } from './world.js';
export const FPS = 30, TOTAL = 1935, DECK = 0;
export const LOOP = true;
export const SHOTS = [
  ['hook', 0], ['moteur', 56], ['cockpit', 112], ['haut', 141], ['cabine', 203], ['alarmes', 268], ['voyants', 301], ['jauges', 359], ['moitie', 434],
  ['ecrans', 495], ['cadrans', 537], ['carte1', 595], ['copilote', 702], ['carte2', 770], ['piste', 803], ['course', 842], ['familles', 883],
  ['haut2', 957], ['gaz', 992], ['loisir', 1045], ['planeur', 1107], ['mains', 1137], ['pedales', 1165], ['nez', 1220], ['voiture', 1295], ['frein', 1377],
  ['sink', 1418], ['approche', 1521], ['redresse', 1546], ['touche', 1572], ['train', 1613], ['frotte', 1655], ['arret', 1690], ['personne', 1774], ['repare', 1824],
].map(([id, a], i, arr) => ({ id, a, b: (arr[i + 1]?.[1] ?? TOTAL) - 1 }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const inR = (f, a, b) => f >= a && f < b;
const sm = (f, a, b) => E.smooth(ramp(f, a, b));

// ---------- lumière : suit l'histoire (jour -> alarme froide -> piste en fête -> bleu d'explication -> doré) ----------
const MOODKEYS = [[0, 'jour'], [262, 'jour'], [272, 'froid'], [770, 'froid'], [800, 'jour'], [957, 'jour'], [992, 'froid'], [1165, 'explication'], [1521, 'explication'], [1533, 'jour'], [1774, 'jour'], [1800, 'dore']];
export const lightFor = (S, f) => {
  let i = 0; for (let k = 0; k < MOODKEYS.length; k++) if (f >= MOODKEYS[k][0]) i = k;
  const a = MOODKEYS[i], b = MOODKEYS[i + 1];
  if (!b) return blendMood(a[1], a[1], 0);
  return blendMood(a[1], b[1], E.smooth(ramp(f, b[0] - 12, b[0])));
};

// ---------- l'avion ----------
const HOOKP = [-300, 30, 0], HIGHP = [-900, 400, 0];
const spin = (i) => (i < 56 ? 1 : i < 104 ? 1 - (i - 56) / 48 : i < 1824 ? 0 : Math.min(1, (i - 1824) / 36));
const FAN = (() => { const t = [0]; for (let i = 1; i <= TOTAL + 1; i++) t.push(t[i - 1] + 0.33 * spin(i - 1)); return t; })();
const APPX = (f) => (f < 1521 ? lerp(-300, 520, ramp(f, 957, 1521)) : f < 1580 ? lerp(520, 665, ramp(f, 1521, 1580)) : 665 + 240 * E.easeOut(ramp(f, 1580, 1755)));
export const planeAt = (f) => {
  const P = { fan: FAN[f], gear: 0 };
  if (f < 112 || f >= 1824) {   // en vol, de travers (glissade), au-dessus des terres : la caméra est fixe, le sol défile
    const wob = Math.sin(f * 0.11) * 0.04, k = f >= 1824 ? sm(f, 1824, 1850) : 1;
    return { ...P, x: HOOKP[0], y: HOOKP[1] + 0.8 * Math.sin(f * 0.07), z: 0, yaw: -0.34 * k, roll: 0.24 * k + wob, pitch: -0.03 };
  }
  if (f < 957) return { ...P, x: HIGHP[0] + 1.3 * (f - 112), y: HIGHP[1] - 0.2 * (f - 112), z: 0, yaw: 0, roll: 0.08, pitch: -0.05 };
  const x = APPX(f);
  let y = f < 1521 ? 14 + 286 * Math.pow(1 - ramp(f, 957, 1521), 1.25) : f < 1560 ? lerp(14, 3, ramp(f, 1521, 1560)) : f < 1580 ? lerp(3, 0, E.smooth(ramp(f, 1560, 1580))) : 0;
  const cross = sm(f, 1060, 1110) * (1 - sm(f, 1546, 1572));      // les commandes croisées
  const yaw = 0.3 * cross, roll = -0.26 * cross + 0.02 * Math.sin(f * 0.2) * (f < 1572 ? 1 : 0);
  const nose = f < 1613 ? 0 : sm(f, 1613, 1632);
  const pitch = f < 1546 ? -0.06 : f < 1572 ? lerp(-0.06, 0.06, ramp(f, 1546, 1572)) : f < 1613 ? 0.05 : 0.0;
  return { ...P, x, y, z: 0, yaw, roll, pitch, gear: f >= 1130 ? 1 : 0, nose, fan: FAN[f] };
};
const noseWorld = (f) => { const p = planeAt(f); return [p.x + 22.5 * Math.cos(p.yaw), 0.5, -22.5 * Math.sin(p.yaw)]; };

// ---------- états du monde ----------
export const worldAt = (f) => {
  const S = {};
  S.plane = planeAt(f);
  S.scroll = f < 112 || f >= 1824 ? f * 0.034 : f < 957 ? f * 0.006 : 0;
  // cockpit
  S.alarm = inR(f, 268, 360) ? 1 : inR(f, 360, 470) ? 0.6 : 0;
  S.eng = f >= 306 ? 1 : 0;
  S.screens = f < 495 ? 1 : f < 525 ? (f % 6 < 3 ? 1 : 0.7) : 0;
  S.dials = f < 301 ? 0.75 : f < 345 ? lerp(0.75, 0.0, sm(f, 301, 345)) : f < 537 ? 0.02 : 0.45 + 0.04 * Math.sin(f * 0.3);
  S.dialShake = f >= 537 && f < 700 ? 1 : 0;
  S.thr = f >= 992 && f < 1045 ? 0.4 + 0.6 * sm(f, 996, 1012) : f < 992 ? 0 : 0.3;
  const yk = inR(f, 1165, 1220) ? 0.9 * sm(f, 1170, 1195) : f >= 1546 ? -0.4 * (1 - sm(f, 1546, 1566)) * 0 : 0;
  S.yoke = yk; S.pedalR = inR(f, 1165, 1220) ? sm(f, 1175, 1200) : 0;
  // carburant
  S.fuelL = 1; S.fuelR = f < 359 ? 1 : lerp(1, 0.56, sm(f, 372, 420)); S.gauge = f >= 434 && f < 495 ? 1 : 0; S.gaugeV = lerp(0.95, 0.5, sm(f, 436, 460));
  // carte
  S.route1 = inR(f, 595, 702) ? ramp(f, 612, 680) : f >= 702 && f < 770 ? 1 : 0;
  S.route2 = f >= 770 && f < 803 ? ramp(f, 776, 796) : 0;
  const hp = inR(f, 595, 702) ? lerp3([MAPW.plane[0], MAPW.plane[1]], [MAPW.win[0] + 0.5, MAPW.win[1] + 0.5], sm(f, 612, 680)) : inR(f, 770, 803) ? lerp3([MAPW.plane[0], MAPW.plane[1]], [MAPW.gim[0] + 0.05, MAPW.gim[1] + 0.05], sm(f, 776, 796)) : null;
  S.hp = hp;
  // explication : maquette d'avion + flèches
  const ex = (a) => a.map((v, i) => v);
  if (inR(f, 1220, 1295)) {          // le nez part d'un côté, l'avion avance de l'autre
    const t = sm(f, 1222, 1262);
    S.p2 = true; S.p2y = 1.5; S.p2yaw = 0.5 * t; S.p2roll = -0.2 * t; S.p2x = -0.4;
    const nz = [Math.cos(0.5 * t), 0, -Math.sin(0.5 * t)];
    S.arrows = { flow: null, main: [
      [[S.p2x + 0.8, 1.5, 0.0], [S.p2x + 0.8 + nz[0] * 1.3, 1.5, nz[2] * 1.3], sm(f, 1228, 1250)],     // où pointe le nez
      [[S.p2x + 0.8, 1.2, 0.0], [S.p2x + 2.3, 1.2, 0.0], sm(f, 1255, 1280)],                             // où l'avion va vraiment
    ] };
  } else if (inR(f, 1418, 1521)) {   // il perd de la hauteur sans prendre de vitesse
    const t = sm(f, 1432, 1500);
    S.p2 = true; S.p2yaw = 0.4; S.p2roll = -0.2; S.p2x = -0.4; S.p2y = lerp(2.4, 0.5, t); S.p2pitch = -0.02;
    S.arrows = { flow: true, origin: [S.p2x, 1.0, 1.9], dir: [0, 0, 1], off: [0.3, 0.25, 0], speed: 1, main: [
      [[S.p2x + 0.8, 2.9, 0.0], [S.p2x + 2.0, 2.9, 0.0], sm(f, 1430, 1450)],                           // la vitesse (jaune), toujours petite
      [[S.p2x + 1.0, S.p2y - 0.3, 0], [S.p2x + 1.0, S.p2y - 1.3, 0], sm(f, 1440, 1470)],                           // la vitesse (jaune), toujours petite
    ] };
  }
  // la voiture
  if (inR(f, 1295, 1418)) {
    S.car = true; S.handTilt = f < 1330 ? 0 : sm(f, 1330, 1370); S.handBack = sm(f, 1377, 1395); S.carFlow = f >= 1330; S.carPush = f >= 1377 ? sm(f, 1377, 1395) : 0;
  }
  // la course (voiture orange) et ses familles
  if (inR(f, 803, 957)) { const t = (f - 803); S.racer = [893 + (f - 862) * 1.7, -2]; S.racerYaw = 0; }
  return S;
};

// ---------- caméras ----------
const AF = (x, y, z) => [x, y, z];
const CAM_H = { pos: [HOOKP[0] + 30, HOOKP[1] - 3, 46], look: [HOOKP[0] - 9, HOOKP[1] + 2.5, 0], fov: 42, dist: 52 };         // accroche (reprise à la fin)
const CAM_ENG = { pos: [HOOKP[0] + 4, HOOKP[1] - 3.5, 26], look: [HOOKP[0] + 3, HOOKP[1] - 2.6, 9], fov: 44, dist: 18 };
const CAMK = { pos: [COCK[0], Y0 + 1.7, Z0 + 2.7], look: [COCK[0], Y0 + 1.35, Z0 - 1.5], fov: 54, dist: 4.2 };                // la maquette (plant et retour : même cadre)
const CAM_SKY = { pos: [-820, HIGHP[1] - 8, 85], look: [-820, HIGHP[1] - 6, 0], fov: 46, dist: 85 };
const CMD_SIT = { sit: true };
const fr = (at, o) => frameOn(at, { sit: true, ...o });
const C1 = (o) => fr(SEAT_L, o), C2 = (o) => fr(SEAT_R, o);
const FAM = { papa: [938, 0, 3.5], maman: [940.8, 0, 3.0], enfant: [939, 0, 4.4], mamie: [936, 0, 2.0], ado: [942.2, 0, 4.4] };
const CAMS = [
  { ...CAM_H, f: 0 },
  { ...CAM_ENG, f: 56, move: 1, cut: true },
  { ...CAMK, f: 112, move: 1, cut: true },
  { ...CAM_SKY, f: 141, move: 1, cut: true },
  { f: 203, pos: [CAB[0] + 0.1, Y0 + 1.5, Z0 + 4.2], look: [CAB[0], Y0 + 1.1, Z0 - 2.0], fov: 52, dist: 6, move: 1, cut: true },
  { f: 268, ...C1({ headW: 0.42, yaw: 8, low: 4, frameY: 0.44 }), move: 1, cut: true, punch: [276] },
  { f: 301, pos: [COCK[0], Y0 + 1.5, Z0 + 0.5], look: [COCK[0], Y0 + 0.95, Z0 - 1.6], fov: 50, dist: 2.2, move: 1, cut: true, punch: [306] },
  { f: 359, pos: [FUEL[0], Y0 + 2.0, Z0 + 6.2], look: [FUEL[0], Y0 + 1.9, Z0], fov: 50, dist: 6.2, move: 1, cut: true },
  { f: 434, pos: [FUEL[0], Y0 + 2.7, Z0 + 1.8], look: [FUEL[0], Y0 + 2.9, Z0 - 2.2], fov: 44, dist: 4.0, move: 10 },
  { f: 495, pos: [COCK[0], Y0 + 1.35, Z0 - 0.15], look: [COCK[0], Y0 + 0.95, Z0 - 1.6], fov: 44, dist: 1.5, move: 1, cut: true },
  { f: 537, ...C1({ headW: 0.46, yaw: 4, low: 2, frameY: 0.44 }), move: 8, punch: [570] },
  { f: 595, pos: [MAPS[0], Y0 + 2.2, Z0 + 5.0], look: [MAPS[0], Y0 + 2.2, Z0 - 0.6], fov: 46, dist: 5.6, move: 1, cut: true },
  { f: 702, ...C2({ headW: 0.42, yaw: -8, low: 6, frameY: 0.44 }), move: 1, cut: true },
  { f: 770, pos: [MAPS[0] + 0.2, Y0 + 2.3, Z0 + 3.0], look: [MAPS[0] + 0.25, Y0 + 2.3, Z0 - 0.6], fov: 40, dist: 3.6, move: 1, cut: true },
  { f: 803, pos: [900, 60, 160], look: [960, 2, 0], fov: 48, dist: 170, move: 1, cut: true },
  { f: 842, pos: [884, 2.6, 24], look: [893, 1.6, 0], fov: 50, dist: 24, move: 1, cut: true },
  { f: 883, ...frameTwo(FAM.papa, FAM.enfant, { headW: 0.26, yaw: -8, low: 6, frameY: 0.42 }), move: 1, cut: true },
  { f: 957, pos: [-300, 20, 150], look: [-285, 215, 0], fov: 42, dist: 280, move: 1, cut: true },
  { f: 992, pos: [COCK[0], Y0 + 1.55, Z0 + 0.9], look: [COCK[0], Y0 + 0.95, Z0 - 0.6], fov: 48, dist: 1.8, move: 1, cut: true },
  { f: 1045, ...C1({ headW: 0.46, yaw: 10, low: 4, frameY: 0.44 }), move: 1, cut: true },
  { ...CAMK, f: 1107, move: 1, cut: true },
  { f: 1137, ...C1({ headW: 0.40, yaw: -6, low: 12, frameY: 0.44 }), move: 8 },
  { f: 1165, pos: [COCK[0] - 1.3, Y0 + 0.95, Z0 + 0.9], look: [COCK[0] - 0.85, Y0 + 0.65, Z0 - 0.2], fov: 44, dist: 1.8, move: 1, cut: true },
  { f: 1220, pos: [EXPL[0] - 0.1, Y0 + 4.8, Z0 + 4.4], look: [EXPL[0] - 0.1, Y0 + 1.4, Z0], fov: 50, dist: 6, move: 1, cut: true },
  { f: 1295, pos: [CARS[0] + 0.3, Y0 + 1.7, Z0 + 5.2], look: [CARS[0] - 0.1, Y0 + 1.5, Z0 + 1.2], fov: 50, dist: 4.6, move: 1, cut: true },
  { f: 1377, pos: [CARS[0] - 0.2, Y0 + 1.6, Z0 + 4.4], look: [CARS[0] - 0.3, Y0 + 1.45, Z0 + 1.2], fov: 46, dist: 3.4, move: 10, punch: [1384] },
  { f: 1418, pos: [EXPL[0] + 0.3, Y0 + 2.2, Z0 + 6.4], look: [EXPL[0] + 0.3, Y0 + 1.4, Z0], fov: 50, dist: 6.4, move: 1, cut: true },
  { f: 1521, pos: [575, 3, 90], look: [575, 7, 0], fov: 50, dist: 90, move: 1, cut: true },
  { f: 1546, ...C1({ headW: 0.42, yaw: 6, low: 6, frameY: 0.44 }), move: 1, cut: true },
  { f: 1572, pos: [684, 1.4, 22], look: [684, 2.0, 0], fov: 52, dist: 20, move: 1, cut: true },
  { f: 1613, pos: [830, 1.8, 24], look: [815, 1.8, 0], fov: 50, dist: 24, move: 1, cut: true, punch: [1622] },
  { f: 1655, pos: [858, 3.5, 96], look: [858, 6, 0], fov: 52, dist: 96, move: 1, cut: true },
  { f: 1690, pos: [930, 2.4, 40], look: [927, 3.0, 0], fov: 52, dist: 40, move: 1, cut: true },
  { f: 1774, ...frameTwo(FAM.papa, FAM.enfant, { headW: 0.3, yaw: 6, low: 6, frameY: 0.42 }), move: 1, cut: true, punch: [1790] },
  { ...CAM_H, f: 1824, move: 1, cut: true },
];
const TRS = [[1045, 'push', 1], [1165, 'push', -1], [1613, 'whip', 1], [1655, 'whip', -1], [1690, 'whip', 1], [1774, 'push', 1], [56, 'push', 1], [883, 'whip', 1], [842, 'whip', 1], [957, 'push', 1], [112, 'whip', 1], [141, 'push', 1], [203, 'whip', -1], [268, 'whip', 1], [359, 'push', 1], [495, 'whip', -1], [595, 'push', 1], [702, 'whip', 1], [770, 'whip', -1], [803, 'whip', 1],
  [992, 'whip', 1], [1220, 'push', 1], [1295, 'whip', 1], [1418, 'push', -1], [1521, 'whip', 1], [1546, 'whip', -1], [1572, 'whip', 1], [1824, 'whip', 1]];
const baseCam = (f) => calm(CAMS, f);
const CRN = (f) => crane([925, 2, 0], f, 803, 39, { from: { r: 90, h: 34, yaw: -40, lookUp: 2 }, to: { r: 62, h: 13, yaw: -12, lookUp: 2 }, fov: 48 });
const pre = (f) => (f >= 803 && f < 842 ? CRN(f) : baseCam(f));
export const camAt = (f) => {
  for (const [b, type, dir] of TRS) if (f >= b - 5 && f < b + 5) return transition(type, pre(b - 6), pre(b + 5), f, b - 5, 10, { dir });
  let c = pre(f);
  for (const t of [301, 1613, 1655, 1690, 1572]) if (f >= t && f < t + 10) c = shake(c, f, t, t === 1613 ? 0.08 : 0.03, 8);
  if (f >= 268 && f < 360) c = shake(c, f, 268, 0.012, 90);
  return c;
};
export const dofAt = (f) => {
  const C = camAt(f), id = shotAt(f).id;
  const wide = ['haut', 'piste', 'haut2', 'approche', 'frotte', 'hook', 'cabine', 'sink'].includes(id);
  return { focus: C.dist ?? 5, cinf: wide ? 0 : 3, near: 1.4 };
};

// ---------- effets 3D ----------
export const envAt = (f) => {
  const E_ = { motes: 0.04 };
  const sp = [];
  const nw = noseWorld(f);
  if (inR(f, 1613, 1760)) { const fade = 1 - ramp(f, 1700, 1760); sp.push({ at: [nw[0], 0.3, nw[2]], f0: 1613, f1: 1760, rate: 70 * fade + 4, col: '#ffcf5a', speed: 4.5, size: 0.3 }); }
  if (inR(f, 1572, 1600)) { const p = planeAt(f); sp.push({ at: [p.x - 2.5, 0.2, 4.2], f0: 1574, f1: 1600, rate: 40, col: '#e8e8ee', speed: 2.5, size: 0.35 }, { at: [p.x - 2.5, 0.2, -4.2], f0: 1574, f1: 1600, rate: 40, col: '#e8e8ee', speed: 2.5, size: 0.35 }); }
  if (inR(f, 1190, 1215)) sp.push({ at: [COCK[0] - 0.75, Y0 + 0.2, Z0 - 0.2], f0: 1192, f1: 1215, rate: 8, col: '#ffe8a0', speed: 1.0, size: 0.03 });
  if (inR(f, 1774, 1935)) sp.push({ at: [960, 5, 3], f0: 1776, f1: 1900, rate: 16, col: '#ffe8a0', speed: 2.4, size: 0.12 });
  if (sp.length) E_.sparks = sp;
  if (inR(f, 1640, 1775)) E_.smoke = [{ at: [nw[0] - 4, 0.6, nw[2]], f0: 1640, f1: 1775, rate: 14, col: '#c8c8d0', size: 1.4 }];
  return E_;
};

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.cmd = { tunic: '#1f3a78', skin: '#e8b890', hat: 'chauff', hatCol: '#1f3a78', hair: '#8a8a90', moustache: '#6a5a50', brows: '#6a5a50', epaulettes: '#f2c230', cuffs: '#f2c230', lapels: '#f4f1e6', buttons: true, head: 1.05, legs: 1.0 };
  O.cop = { tunic: '#4aa3e0', skin: '#c98b62', hair: '#2a1c14', mop: 'quiff', brows: '#2a1c14', epaulettes: '#f4f1e6', cuffs: '#f4f1e6', buttons: true, head: 1.0, legs: 1.05, thin: true };
  O.papa = { tunic: '#e8483a', skin: '#f0c8a0', hair: '#4a2a1a', mop: 'mop', brows: '#4a2a1a', stout: true, head: 1.02, legs: 0.95, buttons: true };
  O.maman = { tunic: '#8a4ad8', skin: '#e8b890', dress: '#8a4ad8', hair: '#2a1c14', mop: 'chignon', brows: '#2a1c14', head: 1.0, legs: 1.0 };
  O.enfant = { tunic: '#f2c230', skin: '#f0c8a0', hair: '#c9742e', mop: 'spiky', brows: '#c9742e', head: 1.12, legs: 0.85 };
  O.mamie = { tunic: '#2fa8a0', skin: '#f0d0b0', dress: '#2fa8a0', hair: '#f2f0ee', mop: 'chignon', glasses: true, brows: '#b8b4b0', head: 1.04, legs: 0.9, stout: true };
  O.ado = { tunic: '#ff7a1a', skin: '#c98b62', hair: '#1c1412', mop: 'quiff', brows: '#1c1412', thin: true, head: 1.0, legs: 1.1, pattern: 'stripes', patternCol: '#fff4e0' };
  O.pax1 = { tunic: '#2f7ae0', skin: '#f0c8a0', hair: '#3a2418', mop: 'mop', brows: '#3a2418', head: 1.0 };
  O.pax2 = { tunic: '#e8483a', skin: '#c98b62', hair: '#1c1412', mop: 'quiff', brows: '#1c1412', head: 1.02, stout: true };
  O.pax3 = { tunic: '#f2c230', skin: '#e8b890', dress: '#f2c230', hair: '#8a3a1c', mop: 'mop', brows: '#8a3a1c' };
  O.pax4 = { tunic: '#4ac8c0', skin: '#f0d0b0', hair: '#f2f0ee', mop: 'chignon', glasses: true, brows: '#b8b4b0', dress: '#4ac8c0' };
  O.pax5 = { tunic: '#9a5ad8', skin: '#e8b890', hair: '#2a1c14', mop: 'spiky', brows: '#2a1c14', thin: true };
  O.pax6 = { tunic: '#ff8ab0', skin: '#f0c8a0', dress: '#ff8ab0', hair: '#4a2a1a', mop: 'mop', brows: '#4a2a1a' };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), tilt: q(I.tilt, 0), headTilt: q(I.headTilt, 0), ...o }; };
const COCKPIT_SHOTS = ['cockpit', 'alarmes', 'voyants', 'ecrans', 'cadrans', 'copilote', 'gaz', 'loisir', 'planeur', 'mains', 'pedales', 'redresse'];
export const actorsAt = (f, T) => {
  const out = [], id = shotAt(f).id;
  const sit = { sit: true, seat: false };
  // ----- le cockpit : commandant (siège gauche) et copilote (siège droit) -----
  if (COCKPIT_SHOTS.includes(id)) {
    let cx = 'determined', L = 'reach', R = 'reach', look = 0.5, ht = 0;
    if (id === 'cockpit') cx = 'determined';
    else if (id === 'alarmes') { cx = f < 285 ? 'shock' : 'nervous'; L = 'head'; R = 'reach'; }
    else if (id === 'voyants') { cx = 'pained'; L = 'reach'; R = 'reach'; }
    else if (id === 'ecrans' || id === 'cadrans') { cx = id === 'ecrans' ? 'pained' : 'squint'; L = 'reach'; R = 'reach'; look = 0.2; }
    else if (id === 'gaz') { cx = 'pained'; L = 'reach'; R = 'push'; }
    else if (id === 'loisir') { cx = 'squint'; L = 'chin'; R = 'reach'; look = -0.8; ht = -3; }
    else if (id === 'planeur') { cx = 'proud'; L = 'reach'; R = 'reach'; look = -0.3; }
    else if (id === 'mains') { cx = 'determined'; L = 'reach'; R = 'reach'; look = 0.2; }
    else if (id === 'pedales') { cx = 'determined'; L = 'reach'; R = 'reach'; }
    else if (id === 'redresse') { cx = 'determined'; L = 'reach'; R = 'reach'; look = 0.1; }
    else if (id === 'copilote') { cx = 'nervous'; }
    out.push(R_(T, 'cmd', life(f, 3, { expr: cx, L, R, look, headTilt: ht, ...sit }), SEAT_L, { s: 1 }));
    let px = 'nervous', pL = 'reach', pR = 'reach', pl = -0.6;
    if (id === 'copilote') { px = f < 740 ? 'squint' : 'proud'; pL = 'chin'; pR = 'hip'; pl = 0.1; }
    else if (id === 'cockpit') px = 'nervous';
    else if (id === 'alarmes') { px = 'shock'; pL = 'up'; pR = 'reach'; }
    else if (id === 'redresse' || id === 'mains' || id === 'pedales') px = 'nervous';
    else if (id === 'loisir') { px = 'nervous'; pl = -0.2; }
    out.push(R_(T, 'cop', life(f, 7, { expr: px, L: pL, R: pR, look: pl, ...sit }), SEAT_R, { s: 1 }));
  }
  // ----- la cabine : soixante-neuf personnes (on en voit une dizaine, inquiètes) -----
  if (id === 'cabine') {
    const P = [['pax1', -1.55, 0, 'shock'], ['pax2', -0.95, 1, 'nervous'], ['pax3', 0.95, 0, 'pained'], ['pax4', 1.55, 1, 'nervous'], ['pax5', -1.55, 2, 'nervous'], ['pax6', -0.95, 3, 'shock'], ['pax2', 0.95, 2, 'shock'], ['pax1', 1.55, 3, 'pained'], ['pax4', -1.55, 4, 'nervous'], ['pax5', 1.55, 4, 'shock'], ['pax3', -0.95, 5, 'nervous'], ['pax6', 0.95, 5, 'pained']];
    P.forEach(([w, x, row, ex], i) => out.push(R_(T, w, life(f, 20 + i, { expr: ex, L: i % 3 ? 'head' : 'hang', R: i % 2 ? 'cheek' : 'hang', look: (i % 5 - 2) * 0.25, sit: true, seat: false }), [CAB[0] + x, Y0, Z0 - 3.6 + row * 1.5], { s: 0.9 + 0.04 * (i % 3), tint: undefined })));
  }
  // ----- la piste en fête : la famille, les coureurs, la foule -----
  const field = (f >= 803 && f < 957) || (f >= 1690 && f < 1824);
  if (field) {
    const st = f >= 1690;                         // l'avion s'est arrêté : on regarde le nez, puis on exulte
    const cheer = f >= 1774 ? 1 : 0;
    const ex = (a, b) => (f < 1690 ? a : f < 1774 ? b : 'laugh');
    const ar = (a, b) => (f < 1774 ? a : b);
    out.push(R_(T, 'papa', life(f, 31, { expr: ex('laugh', 'shock'), L: ar('belly', 'up'), R: ar('point', 'up'), look: 0.3 }), FAM.papa, { s: 1.0, dy: cheer * Math.max(0, Math.sin(f * 0.4)) * 0.25 }));
    out.push(R_(T, 'maman', life(f, 33, { expr: ex('smile', 'shock'), L: ar('hip', 'cheek'), R: ar('wave', 'up'), look: -0.3 }), FAM.maman, { s: 0.98, dy: cheer * Math.max(0, Math.sin(f * 0.4 + 1)) * 0.25 }));
    out.push(R_(T, 'enfant', life(f, 35, { expr: ex('grin', 'shock'), L: ar('up', 'up'), R: ar('up', 'up'), look: 0.2 }), FAM.enfant, { s: 0.62, dy: Math.max(0, Math.sin(f * 0.5)) * (cheer ? 0.35 : 0.12) }));
    out.push(R_(T, 'mamie', life(f, 37, { expr: ex('smile', 'shock'), L: 'hip', R: ar('belly', 'cheek'), look: 0.4 }), FAM.mamie, { s: 0.9 }));
    out.push(R_(T, 'ado', life(f, 39, { expr: ex('grin', 'shock'), L: ar('fist', 'up'), R: 'hip', look: -0.2 }), FAM.ado, { s: 1.0, dy: cheer * Math.max(0, Math.sin(f * 0.45 + 2)) * 0.3 }));
    out.push(...crowd(T, f, { center: [952, 0, 0], n: 8, w: 22, d: 14, outfits: ['papa', 'maman', 'ado', 'mamie', 'enfant', 'pax2', 'pax3', 'pax5'], exprs: st ? ['shock', 'nervous', 'smile'] : ['laugh', 'smile', 'grin'], seed: 5, cheer: cheer ? 1 : 0.15 }));
  }
  return out;
};
export const fxAt = () => [];
