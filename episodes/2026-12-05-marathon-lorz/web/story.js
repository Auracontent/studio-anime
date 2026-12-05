// « Le coureur qui monte en voiture » (Histoire vraie, série Les grandes arnaques) — marathon olympique de Saint-Louis, 1904. 2099 images, 30 i/s. Cadres calés sur phrases.json (whisper).
// Monde : web/world.js. Route le long de x (caméras côté +z), banderole des Jeux x = 108, point d'eau vide x = 122, portique « ARRIVÉE » x = 34 (l'année suivante), stade en bois à x = 300.
// Héros : Fred (maillot rouge, moustache). Secondaires : l'entraîneur (jaune moutarde, casquette de chauffeur), le spectateur (canotier). Les autres sont des figurants.
// Plant : l'automobile rouge ouverte, pleine de juges, qui roule au pas derrière les coureurs (phrase 5, ~16 s, gros plan de côté) -> retour (phrases 7-8, ~24 s : même cadrage, la portière s'ouvre, Fred s'assoit).
import { M as E, frameOn, frameTwo, clamp, lerp, lerp3, ramp, idle, blinkAt, q, calm, transition, shake, hop, run, tremble, crowd, posesAt, fallOver } from '../motion.js';
import { mood, blendMood } from '../moods.js';
export const FPS = 30, TOTAL = 2099, DECK = 0;
export const LOOP_NOTE = 'la fin revient à la route poussiéreuse du début (même cadrage de côté, Fred qui court)';
export const SHOTS = [
  { id: 'accroche', a: 0, b: 119 }, { id: 'jeux', a: 120, b: 248 }, { id: 'chaleur', a: 249, b: 361 }, { id: 'eau', a: 362, b: 457 }, { id: 'voitures', a: 458, b: 530 }, { id: 'cortege', a: 531, b: 595 },
  { id: 'crampes', a: 596, b: 706 }, { id: 'portiere', a: 707, b: 825 }, { id: 'double', a: 826, b: 884 }, { id: 'salut', a: 885, b: 952 }, { id: 'courage', a: 953, b: 989 },
  { id: 'panne', a: 990, b: 1066 }, { id: 'descend', a: 1067, b: 1134 }, { id: 'trotte', a: 1135, b: 1189 }, { id: 'stade', a: 1190, b: 1243 }, { id: 'foule', a: 1244, b: 1327 },
  { id: 'fille', a: 1328, b: 1411 }, { id: 'repos', a: 1412, b: 1501 }, { id: 'routevide', a: 1502, b: 1575 }, { id: 'doigt', a: 1576, b: 1653 }, { id: 'epaules', a: 1654, b: 1758 },
  { id: 'vainqueur', a: 1759, b: 1898 }, { id: 'banni', a: 1899, b: 1964 }, { id: 'boston', a: 1965, b: 2048 }, { id: 'pied', a: 2049, b: 2098 },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

// ---------- lumière : chaleur écrasante, la panne vire au soir, stade doré, explication bleue, banni sombre, fin dorée ----------
const JOUR = mood('jour', { exposure: 1.08 }), DORE = mood('dore'), SOIR = mood('soir'), EXPL = mood('explication');
export const lightFor = (S, f) => {
  if (f < 24) return blendMood(DORE, JOUR, ramp(f, 0, 24));
  if (f < 826) return JOUR;
  if (f < 1067) return blendMood(JOUR, SOIR, 0.55 * ramp(f, 826, 1034));
  if (f < 1190) return blendMood(SOIR, JOUR, ramp(f, 1067, 1100));
  if (f < 1260) return blendMood(JOUR, DORE, ramp(f, 1190, 1250));
  if (f < 1412) return DORE;
  if (f < 1424) return blendMood(DORE, EXPL, ramp(f, 1412, 1424));
  if (f < 1576) return EXPL;
  if (f < 1590) return blendMood(EXPL, JOUR, ramp(f, 1576, 1590));
  if (f < 1759) return JOUR;
  if (f < 1899) return blendMood(JOUR, SOIR, 0.5 * ramp(f, 1759, 1790));
  if (f < 1965) return blendMood(SOIR, mood('froid', { exposure: 1.0 }), 0.4);
  if (f < 1985) return blendMood(blendMood(SOIR, mood('froid'), 0.4), DORE, ramp(f, 1965, 1985));
  return DORE;
};

// ---------- la route : positions ----------
const SX = 300, ARCH = 60;
export const XF = (f) => 90 + 1.7 * (Math.min(f, 596) - 120) / 30;            // Fred trotte (1,7 m/s sous la chaleur) jusqu'à ses crampes
const X596 = XF(596);
const CAR_SEAT = { back: [-1.05, 0.55, -0.07], front: [0.38, 0.55, 0.07] };   // x relatif, y du « sol » de la carte assise, z relatif
// vitesse de l'automobile après le départ (f >= 790) : monte à 5,5 m/s, tousse, cale
export const CAR_T = new Float32Array(TOTAL + 2);
{ let x = X596; for (let f = 0; f <= TOTAL + 1; f++) { if (f > 790) { let v = 6.2 * E.smooth(ramp(f, 790, 850)); if (f >= 990 && f < 1034) v = 6.2 * (1 - 0.5 * ramp(f, 990, 1034)) * (0.8 + 0.2 * Math.sin(f * 1.1)); else if (f >= 1034) v = 2.7 * (1 - ramp(f, 1034, 1046)); x += v / 30; } CAR_T[f] = x; } }
const XSTOP = CAR_T[1060];
export const carAt = (f) => {
  if (f < 120) { const x = 10 + 2.2 * f / 30; return { x, z: 0, vis: true, door: 0, moving: true }; }
  if (f < 458) return { x: 0, z: 0, vis: false, door: 0 };
  if (f < 531) return { x: XF(458) - 4.5 + 0.5 * (f - 458) / 30, z: 0, vis: true, door: 0, moving: true };      // au pas : la voiture avance à peine
  if (f < 596) return { x: XF(f) - 4.5, z: 0, vis: true, door: 0, moving: true };
  if (f < 707) return { x: lerp(XF(596) - 4.5, CAR_T[790], E.smooth(ramp(f, 596, 690))), z: 0, vis: true, door: 0, moving: f < 690 };
  if (f < 1190) { const x = f < 790 ? CAR_T[790] : CAR_T[f], door = f < 790 ? E.smooth(ramp(f, 709, 735)) : 1 - E.smooth(ramp(f, 790, 804)); return { x, z: 0, vis: true, door, moving: f >= 790 && f < 1046, jolt: f >= 990 && f < 1060 }; }
  return { x: 0, z: 0, vis: false, door: 0 };
};
const car2At = (f) => (f >= 531 && f < 596 ? { x: XF(f) - 9.3, z: 0 } : null);
const WHEEL = 0.58;
// coureurs du peloton (z = voie) ; ils dépassent Fred quand il s'arrête puis se font doubler par l'automobile
const PACK = [{ off: -1.9, z: 1.5 }, { off: -0.7, z: 2.4 }, { off: 0.9, z: 1.0 }];
export const packX = (f, i) => { const o = PACK[i].off; return f < 596 ? XF(f) + o : XF(596) + o + 1.7 * (f - 596) / 30 + 0.0; };
const fredRun = (f) => { const r = run(f, 0, 1.7, 1.0); return { step: q(r.step, 2), bob: r.bob }; };

// ---------- worldAt ----------
export const worldAt = (f) => {
  const S = {};
  const c = carAt(f); if (c.vis) S.car = [c.x, c.z, c.x / WHEEL, c.door, c.jolt ? 1 : 0, 0];
  const d = car2At(f); if (d) S.car2 = [d.x, d.z, d.x / WHEEL, 0, 0, 0];
  if (f >= 1502 && f < 1576) S.car2 = [255, 0, 0, 0, 0, 0];
  if (f >= 1899 && f < 1965) S.sign = [SX + 5.5, 0, 0.9, 0.0];
  S.tapeBroken = f >= 2008;
  return S;
};

// ---------- caméras ----------
const CARCAM = (cx, o = {}) => ({ pos: [cx + 0.4, 1.55, 5.4], look: [cx - 0.25, 1.3, 0], fov: 42, dist: 5.4, ...o });
const mixCam = (A, B, t) => ({ ...B, pos: lerp3(A.pos, B.pos, t), look: lerp3(A.look, B.look, t), fov: lerp(A.fov, B.fov, t), roll: lerp(A.roll || 0, B.roll || 0, t), dist: lerp(A.dist ?? 4, B.dist ?? 4, t) });
const fredSeatPos = (cx) => [cx + CAR_SEAT.back[0], CAR_SEAT.back[1], 0];
const FJ = (f) => [XF(f), 0, 0.5];
const CAMS = [
  // 0-119 accroche : suivie à part (carCam)
  { f: 120, pos: [95.2, 2.6, 11.5], look: [95.8, 1.5, 0], fov: 54, dist: 11.8, creep: 0.0006 },                 // la banderole des Jeux, le peloton passe
  { f: 249, ...frameOn([XF(249), 0, 0.5], { headW: 0.34, yaw: 14, low: 8 }), move: 10 },                   // chaleur : Fred (suit sa course, voir tracking ci-dessous)
  { f: 362, pos: [106.3, 1.5, 5.0], look: [106.6, 1.3, -2.0], fov: 46, dist: 5.4, move: 10 },                // le point d'eau vide et les coureurs qui toussent
  { f: 596, ...frameOn([XF(596), 0, 0.5], { headW: 0.4, yaw: 12, low: 6, dutch: 4 }), cut: true },
  { f: 707, ...CARCAM(CAR_T[790]), cut: true },
  { f: 1067, ...frameOn([XSTOP + 0.3, 0, 1.7], { headW: 0.34, yaw: -10, low: 6 }), cut: true },
  { f: 1190, pos: [SX - 6.8, 1.7, 9.5], look: [SX - 6.8, 1.9, 0], fov: 50, dist: 9.5, cut: true },
  { f: 1244, pos: [SX + 1.5, 1.4, 5.2], look: [SX + 1.0, 1.9, -8.0], fov: 46, dist: 7, move: 14 },
  { f: 1328, ...frameTwo([SX + 3.4, 0, 0.5], [SX + 5.2, 0, 0.5], { headW: 0.22, yaw: -4, low: 6 }), move: 8 },
  { f: 1412, ...frameOn([SX + 3.4, 0, 0.4], { headW: 0.4, yaw: 12, low: 10, sit: true }), cut: true },
  { f: 1472, ...frameOn([SX + 3.4, 0, 0.4], { headW: 0.5, yaw: 6, low: 14, sit: true, frameY: 0.42 }), move: 8 },
  { f: 1502, pos: [248, 1.5, 6.4], look: [255.4, 1.1, 0], fov: 44, dist: 9, cut: true },
  { f: 1576, ...frameOn([SX + 5.2, 0, 1.0], { headW: 0.36, yaw: -14, low: 16 }), cut: true },
  { f: 1620, ...frameOn([SX + 5.2, 0, 1.0], { headW: 0.5, yaw: -6, low: 12, frameY: 0.42 }), move: 6, punch: [1622] },
  { f: 1654, ...frameTwo([SX + 3.6, 0, 0.4], [SX + 5.2, 0, 1.0], { headW: 0.22, yaw: 6, low: 8 }), move: 8 },
  { f: 1700, ...frameOn([SX + 3.4, 0, 0.4], { headW: 0.62, yaw: 4, low: 6, frameY: 0.44 }), move: 8, punch: [1704] },
  { f: 1759, pos: [SX - 4.4, 1.5, 8.6], look: [SX - 4.6, 1.4, 0], fov: 46, dist: 8.6, cut: true },
  { f: 1899, ...frameTwo([SX + 3.6, 0, 0.6], [SX + 5.6, 0, 0.6], { headW: 0.2, yaw: -4, low: 14, dutch: 5 }), cut: true },
  { f: 1935, ...frameOn([SX + 3.6, 0, 0.6], { headW: 0.6, yaw: 0, low: 6, frameY: 0.44 }), move: 8, punch: [1938] },
  { f: 1965, pos: [ARCH + 6.5, 1.6, 7.6], look: [ARCH - 0.8, 1.5, 0], fov: 50, dist: 10.4, cut: true },
];
// caméras suivies (une à une, hors de calm)
const hookCam = (f) => { const c = carAt(f); const fov = 42 * (1 - 0.0015 * f); return { pos: [c.x + 1.0, 1.5, 6.6], look: [c.x - 0.6, 1.35, 0], fov, dist: 6.6 }; };
const corteCam = (f) => { const x = XF(f) - 3.2; return { pos: [x, 1.9, 9.6], look: [x, 1.3, 0], fov: 52, dist: 9.6 }; };
const HX = XF(305);                                                   // « chaleur » : Fred court sur place (caméra fixe), le décor n'avance pas : plan tenu
const heatCam = (f) => ({ ...frameOn([HX, 0, 0.5], { headW: 0.4, yaw: 10, low: 8 }), fov: 40 * (1 - 0.0016 * (f - 249)) });
const DOUBLE = { pos: [132.8, 1.3, 11], look: [132.8, 2.0, 0], fov: 48, dist: 11 };
const carFollow = (f) => {
  const c = carAt(f), fs = fredSeatPos(c.x), cx = c.x;
  const standard = CARCAM(cx, f < 790 ? {} : { pos: [cx + 0.4, 1.6, 6.2], fov: 44, dist: 6.2 });
  if (f < 826) return standard;
  if (f < 905) return DOUBLE;
  const closeFred = (hw, o = {}) => frameOn([cx + CAR_SEAT.back[0] + 0.1, CAR_SEAT.back[1] + 0.05, 0], { headW: hw, yaw: 8, low: 16, sit: true, frameY: 0.4, ...o });
  if (f < 953) return closeFred(0.38);
  if (f < 990) return mixCam(closeFred(0.38), closeFred(0.62, { yaw: 4, low: 8, frameY: 0.44 }), E.smooth(ramp(f, 953, 961)));
  if (f < 1067) { let cam = mixCam(closeFred(0.62, { yaw: 4, low: 8, frameY: 0.44 }), CARCAM(cx, { pos: [cx + 0.6, 1.5, 5.6], fov: 44, dist: 5.6 }), E.smooth(ramp(f, 990, 1004))); if (f >= 1034 && f < 1050) cam = shake(cam, f, 1034, 0.05, 14); return cam; }
  return standard;
};
const base = (f) => {
  if (f < 120) return hookCam(f);
  if (f >= 249 && f < 362) return heatCam(f);
  if (f >= 2049) { const x = fredFinal(f)[0]; return { pos: [x + 0.8, 1.5, 6.6], look: [x - 0.8, 1.35, 0], fov: 42 * (1 - 0.0015 * (f - 2049) * 0), dist: 6.6 }; }
  if (f >= 458 && f < 531) return CARCAM(carAt(494).x, { creep: 0.002 });
  if (f >= 531 && f < 596) return corteCam(f);
  if (f >= 707 && f < 1067) return carFollow(f);
  return calm(CAMS, f);
};
const TRS = [[120, 'whip', 1], [249, 'push', 1], [362, 'push', 1], [826, 'push', 1], [1412, 'push', 1], [2049, 'whip', 1], [458, 'push', 1], [531, 'whip', 1], [596, 'push', 1], [707, 'whip', -1], [1067, 'whip', 1], [905, 'push', 1], [1190, 'whip', 1], [1502, 'whip', -1], [1576, 'whip', 1], [1759, 'push', 1], [1899, 'push', 1], [1965, 'whip', 1]];
export const camAt = (f) => {
  for (const [b, type, dir] of TRS) if (f >= b - 7 && f < b + 7) return transition(type, base(b - 8), base(b + 7), f, b - 7, 14, { dir });
  let c = base(f);
  if (f >= 1034 && f < 1050) c = shake(c, f, 1034, 0.04, 14);
  if (f >= 1700 && f < 1712) c = shake(c, f, 1700, 0.03, 10);
  return c;
};
export const dofAt = (f) => { const C = camAt(f); const d = C.dist ?? Math.hypot(C.pos[0] - C.look[0], C.pos[1] - C.look[1], C.pos[2] - C.look[2]); const w = ['jeux', 'cortege', 'stade', 'foule', 'routevide', 'boston', 'vainqueur'].includes(shotAt(f).id); return { focus: d, cinf: w ? 1 : 3 }; };

// ---------- effets 3D ----------
const trail = (f0, f1, posFn, o = {}, step = 12) => { const out = []; for (let f = f0; f < f1; f += step) { const p = posFn(f); out.push({ at: [p[0], p[1], p[2]], f0: f, f1: f + step, rate: o.rate ?? 16, col: o.col ?? '#e9cf9e', size: o.size ?? 0.5, rise: o.rise ?? 0.25 }); } return out; };
export const envAt = (f) => {
  const E_ = { motes: 0.04 };
  const sm = [];
  if (f < 124) sm.push(...trail(0, 120, (g) => [carAt(g).x - 1.3, 0.15, 0.2], { rate: 22, size: 0.7 }), ...trail(0, 120, (g) => [10 + 2.2 * g / 30 - 6, 0.15, 0.4], { rate: 8, size: 0.5 }));
  if (f >= 249 && f < 362) sm.push({ at: [HX - 1.3, 0.2, 0.7], f0: 249, f1: 362, rate: 14, col: '#e9cf9e', size: 0.55, rise: 0.25 }, { at: [HX - 2.4, 0.2, 1.4], f0: 249, f1: 362, rate: 8, col: '#e9cf9e', size: 0.55, rise: 0.25 });
  if (f >= 120 && f < 600) sm.push(...trail(Math.max(120, f - 80), Math.min(f + 1, 596), (g) => [XF(g) - 2, 0.2, 0.6], { rate: 10, size: 0.55 }, 20));
  if (f >= 458 && f < 600) sm.push(...trail(Math.max(458, f - 80), Math.min(f + 1, 596), (g) => [carAt(g).x - 2.0, 0.2, 0.2], { rate: 14, size: 0.7 }, 20));
  if (f >= 790 && f < 1067) sm.push(...trail(Math.max(790, f - 80), Math.min(f + 1, 1046), (g) => [CAR_T[g] - 2.2, 0.2, 0.2], { rate: 26, size: 0.9, rise: 0.4 }, 10));
  if (f >= 990 && f < 1190) { const x = f < 1040 ? CAR_T[f] + 1.2 : XSTOP + 1.2; sm.push({ at: [x, 1.25, 0], f0: 990, f1: 1190, rate: f < 1034 ? 8 : 18, col: '#f4f4f4', size: 0.55, rise: 0.8 }); }
  if (f >= 1135 && f < 1190) sm.push(...trail(1135, Math.min(f + 1, 1190), (g) => [XSTOP + 0.3 + 2.8 * (g - 1135) / 30 - 1.5, 0.2, 1.7], { rate: 14, size: 0.5 }, 12));
  if (f >= 1190 && f < 1330) sm.push(...trail(1190, Math.min(f + 1, 1330), (g) => [fredStad(g)[0] - 1.0, 0.2, 0.5], { rate: 10, size: 0.45 }, 14));
  if (f >= 1965 && f < 2099) sm.push(...trail(1965, Math.min(f + 1, 2099), (g) => [fredFinal(g)[0] - 1.2, 0.2, fredFinal(g)[2] - 0.3], { rate: 10, size: 0.45 }, 14));
  if (sm.length) E_.smoke = sm;
  if (f >= 1244 && f < 1330) E_.sparks = [[SX - 3, 1.9, 1.8], [SX + 3, 1.9, 2.2], [SX + 8, 1.8, 1.4]].map((at, i) => ({ at, f0: 1244 + i * 9, f1: 1330, rate: 5, col: '#fff6c8', speed: 1.2, size: 0.55 }));
  if (f >= 1328 && f < 1412) E_.spray = [{ at: [SX + 4.4, 2.4, 0.5], f0: 1366, n: 40, power: 1.6, col: '#ffe8a0' }];
  if (f >= 1270 && f < 1290) E_.spray = [{ at: [SX, 2.2, 0.5], f0: 1274, n: 40, power: 2.2, col: '#fff6d8' }];
  if (f >= 2008 && f < 2040) E_.spray = [{ at: [ARCH, 1.4, 0], f0: 2008, n: 36, power: 2.0, col: '#fff7e0' }];
  return E_;
};

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.fred = { tunic: '#d8302a', skin: '#f0c8a0', hair: '#2a1a14', brows: '#2a1a14', mop: 'quiff', moustache: '#2a1a14', buttons: false, cuffs: '#f6efe0', head: 1.08, legs: 1.0 };
  O.fredW = { ...O.fred, hat: 'laurier' };
  O.coach = { tunic: '#d9a01a', skin: '#e0a878', hat: 'chauff', hatCol: '#3a2a22', moustache: '#6a4a2a', brows: '#6a4a2a', stout: true, lapels: true, buttons: true, head: 1.02 };
  O.coachC = { ...O.coach, hat: undefined, hair: '#6a4a2a', mop: 'mop' };
  O.run1 = { tunic: '#2f6fb8', skin: '#c88a5a', hair: '#1a1210', brows: '#1a1210', mop: 'spiky', thin: true, cuffs: '#f6efe0' };
  O.run2 = { tunic: '#e8872a', skin: '#f0c8a0', hair: '#c8883a', brows: '#c8883a', mop: 'mop', cuffs: '#f6efe0' };
  O.run3 = { tunic: '#7a5aa0', skin: '#a8764a', hair: '#1a1210', brows: '#1a1210', mop: 'quiff', stout: true };
  O.judgeA = { tunic: '#e8e0cc', skin: '#f0c8a0', hat: 'colonial', hatCol: '#efe6cc', moustache: '#b8b8c2', brows: '#b8b8c2', bowtie: '#c8312c', buttons: true, stout: true };
  O.judgeB = { tunic: '#4a4a56', skin: '#e8b890', hat: 'colonial', hatCol: '#e0d4b0', moustache: '#2a1a14', brows: '#2a1a14', glasses: '#271925', lapels: true, thin: true };
  O.spec = { tunic: '#3fa07a', skin: '#e8b890', hat: 'paille', hatCol: '#f1e6c8', moustache: '#2a1a14', brows: '#2a1a14', thin: true, lapels: true, buttons: true, head: 1.04 };
  O.fille = { tunic: '#f6efe0', dress: '#f6efe0', skin: '#f0c8a0', hair: '#6a3a1e', brows: '#6a3a1e', hat: 'paille', hatCol: '#f2c8d0', ribbon: '#d8579a', head: 1.06 };
  O.hicks = { tunic: '#e8e8ec', skin: '#e0a878', hair: '#3a2418', brows: '#3a2418', mop: 'mop', moustache: '#3a2418', thin: true };
  O.soigneur = { tunic: '#8aa83a', skin: '#e8b890', hat: 'kepi', hatCol: '#2a3a5a', moustache: '#5a3a22', brows: '#5a3a22', buttons: true };
  O.soigneurB = { tunic: '#2a6a8a', skin: '#a8764a', mop: 'mop', hair: '#1a1210', brows: '#1a1210', stout: true };
  O.photo = { tunic: '#4a3a4a', skin: '#f0c8a0', hat: 'bonnet', hatCol: '#5a4a3a', moustache: '#3a2418', brows: '#3a2418', lapels: true };
  O.photoB = { tunic: '#6a4a2a', skin: '#e0a878', hat: 'paille', hatCol: '#d9c8a0', thin: true, brows: '#2a1a14' };
  O.gar = { tunic: '#2a3a5a', skin: '#f0c8a0', hat: 'kepi', hatCol: '#2a3a5a', moustache: '#2a1a14', brows: '#2a1a14', stout: true, medals: 2, epaulettes: '#e8c24a', buttons: true };
  O.cA = { tunic: '#7a5aa0', skin: '#f0c8a0', hair: '#8a4a2a', brows: '#8a4a2a', mop: 'mop', hat: 'paille', hatCol: '#f1e6c8' };
  O.cB = { tunic: '#e8872a', skin: '#c88a5a', hair: '#2a1a14', brows: '#2a1a14', mop: 'spiky', stout: true };
  O.cC = { tunic: '#d86a9a', dress: '#d86a9a', skin: '#e8b890', hair: '#4a2a18', brows: '#4a2a18', hat: 'paille', hatCol: '#f2c8d0' };
  O.cD = { tunic: '#2f6fb8', skin: '#a8764a', hair: '#1a1210', brows: '#1a1210', mop: 'mop', moustache: '#1a1210' };
  O.cE = { tunic: '#8aa83a', skin: '#f0c8a0', hair: '#c8883a', brows: '#c8883a', mop: 'spiky', hat: 'paille', hatCol: '#e0d4b0' };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), tilt: q(I.tilt, 0), headTilt: q(I.headTilt, 0), ...o }; };
const laugh = (f) => ({ dy: Math.abs(Math.sin(f * 0.5)) * 0.03, roll: Math.sin(f * 0.5) * 0.04, marks: false });
const CROWD = { outfits: ['cA', 'cB', 'cC', 'cD', 'cE'], seed: 5 };

// Fred au stade : entre par le portail, passe la ligne en trottinant, s'arrête les bras levés ; puis sa pause
const fredStad = (f) => [Math.min(SX - 9.3 + 2.8 * Math.max(0, f - 1190) / 30, SX + 3.4), 0, 0.5];
const fredFinal = (f) => { if (f >= 2049) return [10.2 - 3.2 * (2099 - f) / 30, 0, 1.7]; const t = (f - 1965) / 30; return [f < 2010 ? ARCH - 6 + 4.0 * t : ARCH + 3.0 * (f - 2010) / 30, 0, 0.9]; };

export const actorsAt = (f, T) => {
  const out = [];
  const c = carAt(f), S_B = CAR_SEAT.back, S_F = CAR_SEAT.front;
  const trainerHere = c.vis;
  // ---------------- Fred ----------------
  let fr = null;
  if (f < 120) {                                                                                    // 0-119 : il court à côté de la voiture, saute dedans, s'installe
    const r = fredRun(f), t = E.smooth(ramp(f, 34, 58)), arc = Math.sin(Math.PI * t) * 0.35;
    const pos = [lerp(c.x + 0.2, c.x + S_B[0], t), lerp(0, S_B[1], t) + arc, lerp(1.7, S_B[2], t)];
    fr = t < 0.7 ? { who: 'fred', o: { expr: 'determined', L: 'flail', R: 'flail', wv: q(f * 0.5, 1), step: r.step, run: true, tilt: 8, look: 0.3 }, pos, ex: { dy: r.bob * (1 - t) } }
      : { who: 'fred', o: { expr: f < 80 ? 'grin' : 'smug', L: 'hip', R: f > 90 ? 'show' : 'hip', sit: true, seat: false, look: 0.5 }, pos, ex: {} };
  } else if (f >= 120 && f < 596) {
    const r = fredRun(f), hot = f >= 249, fx = f >= 249 && f < 362 ? 305 : f;
    fr = { who: 'fred', o: { expr: f < 249 ? 'determined' : f < 362 ? 'nervous' : 'pained', L: 'flail', R: 'flail', wv: q(f * 0.45, 1), step: r.step, run: true, tilt: 8, look: 0.4 }, pos: [XF(fx), 0, 0.5], ex: { dy: r.bob } };
  } else if (f >= 596 && f < 761) {                                                                  // crampes, puis il attend la portière
    const bent = f < 707;
    fr = { who: 'fred', o: { expr: 'pained', L: bent ? 'belly' : 'hang', R: 'hang', look: 0.4, tilt: bent ? 24 : 0 }, pos: [XF(596), 0, f < 707 ? 0.5 : lerp(0.5, 1.7, E.smooth(ramp(f, 700, 722)))], ex: { tilt: 0, ...(bent ? { roll: 0.12 + 0.02 * Math.sin(f * 0.4), dx: 0.01 * Math.sin(f * 3) } : tremble(f, 0.006, 2)) } };
    if (f >= 707) { const k = E.smooth(ramp(f, 700, 722)); fr.pos = [lerp(XF(596), c.x - 0.45, k), 0, lerp(0.5, 1.75, k)]; }
  } else if (f >= 761 && f < 790) {                                                                  // il monte
    const t = E.smooth(ramp(f, 764, 786)), arc = Math.sin(Math.PI * t) * 0.3;
    fr = { who: 'fred', o: t < 0.55 ? { expr: 'pained', L: 'hang', R: 'hang', look: 0.4 } : { expr: 'smug', L: 'hip', R: 'hip', sit: true, seat: false, look: 0.5 }, pos: [lerp(c.x - 0.45, c.x + S_B[0], t), lerp(0, S_B[1], t) + arc, lerp(1.75, S_B[2], t)], ex: {} };
  } else if (f >= 790 && f < 1067) {                                                                 // en voiture : salut, panne
    const wv = f >= 885 && f < 990;
    const ex = f < 885 ? 'smug' : f < 990 ? (f < 953 ? 'smug' : 'laugh') : f < 1034 ? 'squint' : 'shock';
    fr = { who: 'fred', o: { expr: ex, ...(wv ? { L: 'hip', R: 'wave', wv: q(f * 0.5, 1) } : { L: 'hip', R: f < 885 ? 'hip' : 'hang' }), sit: true, seat: false, look: 0.6, headTilt: f >= 953 && f < 990 ? 5 : 2 }, pos: [c.x + S_B[0], S_B[1], S_B[2]], ex: f >= 1034 ? { dy: 0, ...tremble(f, 0.004, 3) } : {} };
  } else if (f >= 1067 && f < 1190) {                                                                // il descend, frais, et trottine
    const t = E.smooth(ramp(f, 1067, 1090)), h = hop(f, 1067, 0.5, 14);
    const trot = f >= 1135, r = run(f, 1135, 2.8, 1.0);
    const x = trot ? XSTOP + 0.3 + 2.8 * (f - 1135) / 30 : lerp(XSTOP + S_B[0], XSTOP + 0.3, t);
    fr = { who: 'fred', o: trot ? { expr: 'grin', L: 'flail', R: 'flail', wv: q(f * 0.45, 1), step: q(r.step, 2), run: true, tilt: 6, look: 0.5 } : { expr: f < 1087 ? 'shock' : 'grin', L: f < 1110 ? 'hang' : 'hip', R: f < 1110 ? 'hang' : 'point', look: 0.5, ...(f < 1076 ? { sit: true, seat: false } : {}) }, pos: [x, f < 1076 ? lerp(S_B[1], 0, ramp(f, 1067, 1076)) : 0, lerp(S_B[2], 1.7, t)], ex: trot ? { dy: r.bob } : { dy: h.dy * 0.0, sx: h.sx, sy: h.sy } };
  } else if (f >= 1190 && f < 1328) {                                                                // stade
    const p = fredStad(f), still = f > 1310, trotting = f < 1300;
    const r = run(f, 1190, 3.0, 1.0);
    fr = { who: 'fred', o: trotting ? { expr: 'proud', L: 'flail', R: 'flail', wv: q(f * 0.45, 1), step: q(r.step, 2), run: true, tilt: 5, look: 0.5, ...(f > 1270 ? { L: 'up', R: 'up' } : {}) } : { expr: 'laugh', L: 'up', R: 'up', look: 0.5 }, pos: p, ex: trotting ? { dy: r.bob } : laugh(f) };
  } else if (f >= 1328 && f < 1412) {
    fr = { who: f >= 1372 ? 'fredW' : 'fred', o: { expr: f < 1372 ? 'proud' : 'grin', L: f < 1372 ? 'up' : 'hip', R: f < 1372 ? 'up' : 'hip', look: 0.8, headTilt: f < 1372 ? 3 : 0 }, pos: [SX + 3.4, 0, 0.5], ex: {} };
  } else if (f >= 1412 && f < 1502) {                                                                // explication : il se repose sur une caisse
    fr = { who: 'fredW', o: { expr: f < 1472 ? 'sly' : 'grin', ...posesAt([[1412, 'chin', 'hip'], [1472, 'up', 'up']], f), sit: true, look: 0.4 }, pos: [SX + 3.4, 0, 0.4], ex: {} };
  } else if (f >= 1576 && f < 1759) {                                                                // le spectateur le démasque ; il hausse les épaules
    fr = { who: 'fredW', o: { expr: f < 1620 ? 'smug' : f < 1654 ? 'nervous' : 'sly', L: f < 1654 ? 'hip' : 'shrug', R: f < 1654 ? 'hip' : 'shrug', look: 0.6, headTilt: f >= 1654 ? 5 : 0 }, pos: [SX + 3.4, 0, 0.4], ex: f >= 1654 && f < 1700 ? {} : {} };
    if (f >= 1700) fr.o = { ...fr.o, expr: 'sly' };
  } else if (f >= 1899 && f < 1965) {
    fr = { who: 'fred', o: { expr: f < 1935 ? 'pained' : 'dazed', L: 'hang', R: 'hang', look: -0.3, headTilt: -5 }, pos: [SX + 3.6, 0, 0.6], ex: tremble(f, 0.004, 4) };
  } else if (f >= 1965 && f < 2099) {
    const r = run(f, 1965, f < 2010 ? 4.0 : 3.2, 1.1), p = fredFinal(f);
    fr = { who: 'fred', o: { expr: f < 2010 ? 'determined' : 'grin', L: f < 2010 || f >= 2049 ? 'flail' : 'up', R: f < 2010 || f >= 2049 ? 'flail' : 'up', wv: q(f * 0.5, 1), step: q(r.step, 2), run: true, tilt: 7, look: 0.5 }, pos: p, ex: { dy: r.bob } };
  }
  if (fr) out.push(R_(T, fr.who, life(f, 7, fr.o), fr.pos, { s: 1.0, ground: fr.pos[1] > 0.2 && f < 800 ? fr.pos[1] : 0, ...fr.ex }));

  // ---------------- l'entraîneur (au volant, ou debout à côté) ----------------
  if (c.vis && f >= 458 && f < 1190 && !(f >= 707 && f < 790)) {
    const cough = f >= 990 && f < 1067;
    out.push(R_(T, 'coach', life(f, 3, { expr: cough ? 'pained' : f >= 885 && f < 990 ? 'grin' : 'determined', L: 'hip', R: 'hip', sit: true, seat: false, look: 0.3 }), [c.x + S_F[0], S_F[1], S_F[2]], { s: 1.0, ground: 0, ...(cough ? tremble(f, 0.006, 5) : {}) }));
    if (f >= 458 && f < 596) out.push(R_(T, 'judgeA', life(f, 5, { expr: 'smug', L: 'hip', R: 'show', holdR: 'paper', sit: true, seat: false, look: 0.6 }), [c.x + S_B[0] - 0.05, S_B[1], S_B[2]], { s: 1.0, ground: 0 }));
    if (f >= 458 && f < 596) out.push(R_(T, 'judgeB', life(f, 8, { expr: 'deadpan', L: 'hip', R: 'hip', sit: true, seat: false, look: -0.4 }), [c.x + S_B[0] + 0.35, S_B[1], S_B[2] + 0.1], { s: 0.96, ground: 0 }));
  }
  if (f >= 707 && f < 790) {                                                                         // l'entraîneur ouvre la portière, puis reprend le volant
    const t = E.smooth(ramp(f, 770, 792));
    out.push(R_(T, 'coach', life(f, 3, { expr: f < 735 ? 'determined' : 'grin', L: 'reach', R: 'hip', look: -0.3 }), [lerp(c.x + 0.62, c.x + S_F[0], t), t > 0.6 ? S_F[1] : 0, lerp(1.45, S_F[2], t)], { s: 1.0, ground: 0 }));
  }
  if (f >= 531 && f < 596) {                                                                          // la voiture bleue des juges, derrière
    const d = car2At(f);
    out.push(R_(T, 'judgeB', life(f, 9, { expr: 'smug', L: 'hip', R: 'hip', sit: true, seat: false, look: 0.2 }), [d.x + CAR_SEAT.back[0], CAR_SEAT.back[1], CAR_SEAT.back[2]], { s: 1.0, ground: 0 }));
    out.push(R_(T, 'judgeA', life(f, 11, { expr: 'deadpan', L: 'hip', R: 'wave', wv: q(f * 0.4, 1), sit: true, seat: false, look: 0.3 }), [d.x + CAR_SEAT.front[0], CAR_SEAT.front[1], CAR_SEAT.front[2]], { s: 1.0, ground: 0 }));
  }

  // ---------------- le peloton ----------------
  if ((f >= 120 && f < 700) || (f >= 700 && f < 1010)) {
    const names = ['run1', 'run2', 'run3'];
    PACK.forEach((P, i) => {
      const x = packX(f >= 249 && f < 362 ? 305 : f, i);
      const rr = run(f + i * 5, 0, 1.7, 1.0), coughing = f >= 362 && f < 458 && (f + i * 7) % 40 < 14;
      if (f < 249 && i === 1 && false) return;
      const o = { expr: coughing ? 'pained' : (f >= 826 ? 'shock' : 'nervous'), L: coughing ? 'belly' : 'flail', R: coughing ? 'flail' : 'flail', wv: q(f * 0.4 + i, 1), step: q(rr.step, 2), run: true, tilt: 9, look: 0.3 };
      if (f >= 826) o.expr = f > 900 && i === 0 ? 'squint' : 'nervous';
      out.push(R_(T, names[i], life(f, 20 + i, o), [x, 0, P.z], { s: 0.98 + i * 0.02, dy: rr.bob }));
    });
  }
  // ---------------- le stade ----------------
  if (f >= 1190 && f < 1760) {
    const cheer = f < 1576 ? 0.7 : f < 1700 ? 0.2 : 0.5, shock = f >= 1620 && f < 1760;
    const ex1 = shock ? ['shock', 'laugh', 'grin'] : ['laugh', 'grin', 'smile'], arms = shock ? ['head', 'point', 'up'] : ['up', 'wave', 'up', 'hang'];
    const tiers = [[0.6, -9.5], [1.2, -10.8], [1.8, -12.1]];
    tiers.forEach(([y, z], k) => out.push(...crowd(T, f, { ...CROWD, seed: 11 + k, center: [SX + 2, y, z], n: 9, w: 24, d: 0.5, exprs: ex1, arms, cheer, s: 0.85 })));
    if (f >= 1190 && f < 1330) {                                                                       // photographes
      [[SX - 2.6, 2.0], [SX + 4.6, 2.2], [SX + 8.0, 1.6]].forEach(([x, z], i) => out.push(R_(T, i % 2 ? 'photoB' : 'photo', life(f, 30 + i, { expr: 'laugh', L: 'up', R: 'up', look: 0.2 }), [x + 0.1 * Math.sin(f * 0.3 + i), 0, z], { s: 0.95, ...laugh(f + i * 3) })));
    }
  }
  if (f >= 1328 && f < 1412) {                                                                          // la fille du président s'avance
    const t = E.smooth(ramp(f, 1334, 1368)), x = lerp(SX + 9.0, SX + 5.2, t), rr = run(f, 1334, 1.6, 0.8);
    out.push(R_(T, 'fille', life(f, 40, { expr: 'smile', L: 'hip', R: f < 1368 ? 'reach' : 'show', step: q(rr.step, 2), look: -0.6 }), [x, 0, 0.5], { s: 0.96 }));
  }
  if (f >= 1576 && f < 1759) {                                                                          // le spectateur au canotier
    const t = f < 1700;
    out.push(R_(T, 'spec', life(f, 50, { expr: f < 1620 ? 'smug' : f < 1654 ? 'laugh' : 'smug', L: 'hip', R: 'point', look: -0.8, headTilt: 4 }), [SX + 5.2, 0, 1.0], { s: 1.0, ...(f >= 1620 && f < 1654 ? laugh(f) : {}) }));
  }
  if (f >= 1502 && f < 1576) {                                                                          // les juges dorment dans leur voiture
    out.push(R_(T, 'judgeA', life(f, 5, { expr: 'snore', L: 'hang', R: 'hang', sit: true, seat: false, headTilt: 12 }), [255 + CAR_SEAT.front[0], CAR_SEAT.front[1], CAR_SEAT.front[2]], { s: 1.0, ground: 0 }));
    out.push(R_(T, 'judgeB', life(f, 6, { expr: 'snore', L: 'hang', R: 'hang', sit: true, seat: false, headTilt: -10 }), [255 + CAR_SEAT.back[0], CAR_SEAT.back[1], CAR_SEAT.back[2]], { s: 1.0, ground: 0 }));
  }
  if (f >= 1759 && f < 1899) {                                                                          // le vrai vainqueur titube, soutenu par ses soigneurs
    const t = ramp(f, 1759, 1899), x = lerp(SX - 6.4, SX - 3.0, t), w = Math.sin(f * 0.22);
    out.push(R_(T, 'hicks', life(f, 60, { expr: 'dazed', L: 'hang', R: 'hang', look: 0.2 }), [x, 0, 0.7], { s: 1.0, roll: 0.14 * w, dx: 0.06 * w }));
    out.push(R_(T, 'soigneur', life(f, 61, { expr: 'nervous', L: 'carry', R: 'hip', look: 0.7 }), [x - 0.85, 0, 0.9], { s: 1.0, roll: 0.05 * w }));
    out.push(R_(T, 'soigneurB', life(f, 62, { expr: 'pained', L: 'hip', R: 'carry', look: -0.7 }), [x + 0.85, 0, 0.8], { s: 1.02, roll: -0.05 * w }));
  }
  if (f >= 1899 && f < 1965) {                                                                          // le commissaire et le panneau
    out.push(R_(T, 'gar', life(f, 70, { expr: 'stern', L: 'point', R: 'hip', look: 0.8 }), [SX + 4.4, 0, 0.5], { s: 1.0 }));
    out.push(...crowd(T, f, { ...CROWD, seed: 21, center: [SX + 2, 0, -2.5], n: 5, w: 6, d: 1.5, exprs: ['shock', 'suspicious', 'laugh'], arms: ['point', 'hang', 'chin'], cheer: 0 }));
  }
  if (f >= 1965 && f < 2049) {                                                                          // Boston : foule au bord de la route, ruban
    out.push(...crowd(T, f, { ...CROWD, seed: 31, center: [ARCH + 1.5, 0, -2.8], n: 6, w: 7, d: 1.0, exprs: ['grin', 'laugh', 'smile'], arms: ['up', 'wave', 'up'], cheer: 0.7 }));
  }
  return out;
};
export const fxAt = (f, T) => [];
