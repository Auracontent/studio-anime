// « Le vélo de Karim » (Vie quotidienne, fiction) — 62,0 s, 30 fps, 1861 images. Cadres calés sur phrases.json (whisper).
// Monde : web/world.js, la salle des fêtes de l'école (estrade y = 0,42, rideau rouge, chaises z 2,9 / 3,9) + un vélo sur support en (-1,6 ; 0,4).
// Héros : Karim (11 ans, pull rouge). Moqueur : Hugo (veste bleue, bonnet jaune, projecteurs neufs), dans le même pétrin au résultat. Figurants : 4 enfants, parents.
// Plant : le petit cylindre noir contre la roue arrière (phrase 3, images 255-340, cadre CAMK) -> retour : même cadre CAMK pendant l'explication (1304-1358).
import { M as E, frameOn, frameTwo, lerp, ramp, clamp, idle, blinkAt, q, calm, transition, shake, posesAt, hop, tremble, run, follow, crowd } from '../motion.js';
import { mood, blendMood } from '../moods.js';
import { STAGE_Y, BX, BZ, DYN, DIA } from './world.js';
export const FPS = 30, TOTAL = 1861, DECK = 0;
export const LOOP = true;
export const SHOTS = [
  ['hook', 0], ['salle', 76], ['karim', 100], ['scene', 181], ['cylindre', 255], ['retiens', 340], ['hugo', 365], ['surnom', 440], ['panneau', 499], ['mollets', 547],
  ['vent', 602], ['pari', 679], ['spectacle', 785], ['monte', 811], ['micro0', 856], ['eclair', 874], ['noir1', 921], ['salleNoire', 958], ['projos', 970], ['micro', 1000],
  ['petits', 1040], ['hugoNoir', 1106], ['genial', 1135], ['saute', 1198], ['inquiet', 1230], ['pedale', 1281], ['retour', 1304], ['aimant', 1358], ['fil', 1407], ['electricite', 1460],
  ['lampe', 1509], ['brille', 1555], ['karimPedale', 1600], ['guirlande', 1626], ['chantent', 1657], ['hugoVelo', 1746], ['hugoPedale', 1778], ['bonnet', 1815],
].map(([id, a], i, arr) => ({ id, a, b: (arr[i + 1]?.[1] ?? TOTAL) - 1 }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const inR = (f, a, b) => f >= a && f < b;
const sm = (f, a, b) => E.smooth(ramp(f, a, b));
const lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));

// ---------- lumière ----------
const DORE = mood('dore'), JOUR = mood('jour'), SOIR = mood('soir'), EXPL = mood('explication');
const PANNE = mood('nuit', { hemi: 0.66, sunI: 0.7 });
export const BEATS = [['accroche', 0], ['decor', 100], ['moqueur', 365], ['montees', 602], ['explication', 1304], ['resultat', 1626]];
export const lightFor = (S, f) => {
  if (f < 24) return blendMood(DORE, JOUR, ramp(f, 0, 24));
  if (f < 602) return JOUR;
  if (f < 679) return blendMood(JOUR, SOIR, ramp(f, 602, 640) * 0.55);
  if (f < 785) return blendMood(SOIR, JOUR, ramp(f, 679, 785) * 0.8);
  if (f < 921) return JOUR;
  if (f < 958) return blendMood(JOUR, PANNE, ramp(f, 921, 958));
  if (f < 1304) return PANNE;
  if (f < 1318) return blendMood(PANNE, EXPL, ramp(f, 1304, 1318));
  if (f < 1626) return EXPL;
  if (f < 1650) return blendMood(EXPL, DORE, ramp(f, 1626, 1650));
  return DORE;
};

// ---------- positions ----------
export const KY = 0.12;                          // hauteur des pieds de Karim assis sur la selle (hanches sur la selle)
const KS = [BX - 0.24, KY, BZ];                  // Karim (ou Hugo) sur la selle
const KSTAND = [BX - 1.0, 0, BZ - 0.45];          // Karim debout derrière la roue arrière
const KRUN0 = [-3.4, 0, 1.6];
const H1 = [-0.3, 0, 1.05], HS = [0.75, STAGE_Y, -3.0];
const HWAY = [[800, H1], [815, [-0.3, 0, 0.0]], [832, [0.2, 0, -1.5]], [842, [0.3, 0.2, -2.05]], [852, [0.2, STAGE_Y, -2.8]], [858, HS]];
const hugoPath = (f) => {
  if (f <= HWAY[0][0]) return HWAY[0][1]; if (f >= HWAY[HWAY.length - 1][0]) return HWAY[HWAY.length - 1][1];
  let i = 0; while (f >= HWAY[i + 1][0]) i++; const [fa, a] = HWAY[i], [fb, b] = HWAY[i + 1]; return lerp3(a, b, ramp(f, fa, fb));
};
const KIDS_FRONT = [[-0.55, 0, 1.9], [0.7, 0, 1.55], [1.65, 0, 2.2], [-1.5, 0, 2.3]];
const KIDS_STAGE = [[-1.5, STAGE_Y, -3.0], [-0.75, STAGE_Y, -2.7], [1.7, STAGE_Y, -2.75], [0.05, STAGE_Y, -2.45]];

// ---------- monde animé ----------
const speed = (f) => {
  if (f < 255) return 0.34 + 0.02 * Math.sin(f * 0.3);
  if (f < 340) return 0.06;
  if (f < 1198) return 0;
  if (f < 1626) return 0.05 + 0.33 * E.smooth(ramp(f, 1215, 1595));
  return 0.38;
};
const ROT = []; { let a = 0; for (let i = 0; i <= TOTAL; i++) { ROT.push(a); a += speed(i); } }
const lampes = (f) => {
  if (f < 921) return 1; if (f >= 958) return 0;
  const k = [[921, 1], [926, 0.25], [933, 0.9], [939, 0.15], [946, 0.6], [952, 0.1], [958, 0]]; let i = 0; while (f >= k[i + 1][0]) i++; return lerp(k[i][1], k[i + 1][1], ramp(f, k[i][0], k[i + 1][0]));
};
export const worldAt = (f) => {
  const S = { rot: ROT[Math.min(f, TOTAL)], lampes: lampes(f) };
  S.sign = f >= 499 ? (f < 520 ? ramp(f, 499, 520) : 1) : 0;
  S.proj = f >= 380 ? ramp(f, 380, 410) : 0;
  S.projOn = inR(f, 856, 970) ? 1 : 0;
  S.mic = f < 1010 ? 1 : 0;
  S.gar = f >= 1626 ? sm(f, 1626, 1650) : 0;
  S.wind = f < 602 ? 0 : f < 640 ? ramp(f, 602, 640) : 0.7 + 0.3 * Math.sin(f * 0.05);
  S.dia = inR(f, 1358, 1600) ? (f < 1376 ? ramp(f, 1358, 1376) : 1) : 0;
  S.diaGlow = f >= 1460 ? clamp(0.15 + 0.85 * sm(f, 1470, 1595)) * (f < 1600 ? 1 : 0) : 0;
  S.arrow = inR(f, 1322, 1358) ? 1 : 0;
  return S;
};

// ---------- caméras ----------
const CAM_H = { pos: [-2.1, 0.7, 2.7], look: [-2.25, 0.55, BZ], fov: 40, dist: 2.3 };
const CAMK = { pos: [-2.0, 0.82, 1.7], look: [-2.35, 0.66, BZ], fov: 36, dist: 1.35 };
const kf = (o) => frameOn(KS, { headW: 0.36, yaw: 12, low: 6, sit: true, s: 0.86, head: 1.06, legs: 0.9, ...o });
const CAMS = [
  { ...CAM_H, f: 0, punch: [40], creep: 0.0012 },
  { f: 76, pos: [0.4, 1.6, 5.4], look: [-0.9, 1.0, -1.0], fov: 50, dist: 6.5, move: 14 },
  { f: 100, ...kf({}), move: 10 },
  { f: 181, pos: [0, 1.8, 7.0], look: [0, 2.3, -2.3], fov: 60, dist: 9.4, move: 12 },
  { f: 255, ...CAMK },
  { f: 340, ...CAMK, move: 6 },
  { f: 365, pos: [1.2, 1.3, 5.8], look: [0.8, 1.0, 0.8], fov: 50, dist: 5.1, move: 10 },
  { f: 440, ...frameOn(H1, { headW: 0.5, yaw: -10, low: 14, frameY: 0.42, s: 0.95 }), move: 7, punch: [458] },
  { f: 499, pos: [-0.8, 1.05, 3.6], look: [-0.9, 0.85, 0.56], fov: 38, dist: 3.1, move: 10 },
  { f: 547, pos: [-1.1, 0.95, 2.9], look: [-1.1, 0.8, 0.56], fov: 36, dist: 2.3, move: 9 },
  { f: 602, pos: [-2.8, 1.6, 1.2], look: [-5.9, 1.9, 1.2], fov: 40, dist: 3.1, move: 1 },
  { f: 679, ...frameTwo(H1, KS, { headW: 0.22, yaw: 8, low: 4, s: 0.9 }), move: 8, punch: [700] },
  { f: 785, pos: [-1.6, 1.5, -1.4], look: [0.3, 1.1, 3.4], fov: 52, dist: 5.2, move: 12 },
  { f: 811, pos: [2.8, 1.1, 1.2], look: [0.1, 0.9, -1.6], fov: 44, dist: 3.9, move: 10 },
  { f: 856, ...frameOn(HS, { headW: 0.34, yaw: 6, low: 10, s: 0.95 }), move: 8 },
  { f: 874, pos: [0.5, 1.5, 2.5], look: [0.2, 1.4, -3.2], fov: 50, dist: 6, move: 10 },
  { f: 958, pos: [0.0, 1.9, -1.2], look: [0, 1.0, 3.6], fov: 54, dist: 5.5, move: 8 },
  { f: 970, pos: [-1.1, 1.8, -0.1], look: [-2.9, 1.75, -1.25], fov: 38, dist: 2.2, move: 8 },
  { f: 1000, pos: [-0.9, 1.75, -1.7], look: [0.3, 1.7, -3.25], fov: 40, dist: 2.1, move: 8 },
  { f: 1040, ...frameTwo(KIDS_FRONT[0], KIDS_FRONT[1], { headW: 0.3, yaw: 0, low: 4, s: 0.72 }), move: 8 },
  { f: 1106, ...frameOn(HS, { headW: 0.4, yaw: 8, low: 6, s: 0.95 }), move: 8 },
  { f: 1135, ...frameOn(HS, { headW: 0.62, yaw: 4, low: 4, s: 0.95, frameY: 0.44 }), move: 6, punch: [1142, 1170] },
  { f: 1198, pos: [-0.6, 1.3, 3.0], look: [-2.2, 0.9, 0.5], fov: 44, dist: 3.3, move: 8 },
  { f: 1230, ...kf({ headW: 0.46, yaw: 10, low: 4 }), move: 7 },
  { f: 1281, ...kf({ headW: 0.4, yaw: 8, low: 6 }), move: 8 },
  { f: 1304, ...CAMK, move: 10 },
  { f: 1358, pos: [-1.2, 1.85, 5.0], look: [-1.1, 1.7, 0.9], fov: 42, dist: 4.1, move: 10 },
  { f: 1407, pos: [-1.0, 1.9, 4.4], look: [-0.9, 1.8, 0.9], fov: 42, dist: 3.5, move: 10 },
  { f: 1460, pos: [-0.6, 1.9, 4.2], look: [-0.5, 1.8, 0.9], fov: 42, dist: 3.4, move: 10 },
  { f: 1509, pos: [-0.2, 1.95, 3.4], look: [0.05, 1.95, 0.9], fov: 38, dist: 2.5, move: 8 },
  { f: 1555, pos: [-1.2, 1.7, 4.6], look: [-1.2, 1.5, 0.6], fov: 44, dist: 4.1, move: 10 },
  { f: 1600, ...kf({ headW: 0.4, yaw: 8, low: 6 }), move: 8 },
  { f: 1626, pos: [0.0, 2.7, 6.6], look: [0, 1.7, -2.5], fov: 52, dist: 9.4, move: 10 },
  { f: 1657, pos: [0.2, 1.5, 1.9], look: [0.1, 1.35, -3.0], fov: 52, dist: 5.2, move: 10 },
  { f: 1746, ...frameTwo(KS, KSTAND, { headW: 0.26, yaw: 40, low: 6, s: 0.88, sit: true }), move: 10 },
  { f: 1778, ...kf({ headW: 0.44, yaw: 6, low: 4 }), move: 8 },
  { f: 1815, ...kf({ headW: 0.64, yaw: 4, low: 4, frameY: 0.44 }), move: 8 },
];
const TRS = [[181, 'push', 1], [255, 'whip', 1], [365, 'whip', -1], [602, 'whip', 1], [679, 'whip', -1], [785, 'push', 1], [811, 'whip', 1], [958, 'push', 1], [970, 'whip', -1], [1000, 'whip', 1], [1198, 'whip', -1], [1304, 'push', 1], [1358, 'push', 1], [1626, 'push', 1], [1746, 'whip', 1]];
const base = (f) => calm(CAMS, f);
export const camAt = (f) => {
  for (const [b, type, dir] of TRS) if (f >= b - 6 && f < b + 5) return transition(type, base(b - 7), base(b + 5), f, b - 6, 11, { dir });
  let c = base(f);
  if (f >= 896 && f < 910) c = shake(c, f, 896, 0.05, 10);
  if (f >= 958 && f < 966) c = shake(c, f, 958, 0.02, 6);
  return c;
};
export const dofAt = (f) => { const C = camAt(f); const d = C.dist ?? 4; const id = shotAt(f).id; const wide = ['salle', 'scene', 'hugo', 'spectacle', 'eclair', 'noir1', 'salleNoire', 'guirlande', 'chantent', 'saute', 'brille', 'aimant', 'vent'].includes(id); return { focus: d, cinf: wide ? 1 : 3, near: 1.4 }; };

// ---------- effets 3D ----------
export const envAt = (f) => {
  const E_ = { motes: 0.04 };
  const sp = [];
  const dp = [DYN[0] + 0.12, DYN[1] - 0.12, DYN[2] + 0.06];
  if (inR(f, 0, 100)) sp.push({ at: dp, f0: 0, f1: 100, rate: 3, col: '#fff08a', speed: 0.5, size: 0.06 });
  if (inR(f, 1304, 1358)) sp.push({ at: dp, f0: 1304, f1: 1358, rate: 8, col: '#fff08a', speed: 0.9, size: 0.07 });
  if (inR(f, 1626, 1861)) sp.push({ at: [0, 2.4, -1.5], f0: 1626, f1: 1861, rate: 8, col: '#ffe9a8', speed: 1.4, size: 0.06 });
  if (sp.length) E_.sparks = sp;
  if (f >= 874 && f < 921) E_.lightning = [896, 904];
  return E_;
};

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.karim = { tunic: '#d8321f', skin: '#d89c70', hair: '#2a1a14', brows: '#2a1a14', mop: 'mop', cuffs: '#fff4e0', head: 1.06, legs: 0.9, buttons: true };
  O.hugo = { tunic: '#2f6fd0', skin: '#f0c8a0', hat: 'bonnet', hatCol: '#f2c230', hair: '#c8862a', brows: '#8a5a1a', lapels: '#f4f1e6', buttons: true, belt: '#f2c230', head: 1.02, legs: 1.08, thin: true };
  O.kidA = { tunic: '#ff6a9a', dress: '#ff6a9a', skin: '#b07a4a', hair: '#1a1210', brows: '#1a1210', mop: 'mop', cuffs: '#fff4e0' };
  O.kidB = { tunic: '#2fa0a0', skin: '#f0c8a0', hair: '#c8862a', brows: '#8a5a1a', mop: 'spiky', buttons: true };
  O.kidC = { tunic: '#8a3fc8', dress: '#8a3fc8', skin: '#e8b890', hair: '#6a3a1c', brows: '#4a2a1a', mop: 'mop' };
  O.kidD = { tunic: '#e8872a', skin: '#d89c70', hair: '#2a1a14', brows: '#2a1a14', mop: 'quiff', belt: '#f4f1e6' };
  O.par1 = { tunic: '#e8483a', dress: '#e8483a', skin: '#f0c8a0', hair: '#6a3a1c', brows: '#4a2a1a', mop: 'mop', stout: true };
  O.par2 = { tunic: '#2a7aa8', skin: '#c98b62', hair: '#1c1412', brows: '#1c1412', mop: 'quiff', moustache: '#2a2420', buttons: true };
  O.par3 = { tunic: '#e8b030', dress: '#e8b030', skin: '#e8b890', hair: '#2a2420', brows: '#2a2420', mop: 'mop' };
  O.par4 = { tunic: '#7a3aa8', skin: '#b07a4a', hair: '#1a1210', brows: '#1a1210', mop: 'spiky', stout: true, lapels: '#f4f1e6' };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), tilt: q(I.tilt, 0), headTilt: q(I.headTilt, 0), ...o }; };
const talk = (f, a, b) => (f >= a && f < b ? { talk: true } : {});
const pedalBob = (f) => ({ dy: 0.012 * Math.abs(Math.sin(f * 0.55)) });
const laugh = (f) => ({ dy: Math.abs(Math.sin(f * 0.5)) * 0.03, roll: Math.sin(f * 0.5) * 0.04, marks: false });

export const actorsAt = (f, T) => {
  const out = [];
  // ---------------- Karim ----------------
  let ko = null, kp = KS, kx = {}, ks = 0.86;
  const sit = { sit: true, seat: false };
  if (f < 255) { ko = { expr: f < 150 ? 'determined' : f < 181 ? 'smile' : 'determined', L: 'reach', R: 'reach', look: f < 100 ? -0.2 : 0.5 }; kx = { ...sit, ...pedalBob(f) }; }
  else if (f < 365) { kp = KSTAND; ko = { expr: 'determined', L: 'hip', R: 'reach', look: -0.6 }; kx = {}; }
  else if (f < 785) { ko = { expr: f < 499 ? 'deadpan' : f < 679 ? 'smile' : 'determined', L: 'cross', R: 'cross', look: 0.7 }; kx = sit; }
  else if (f < 1040) { ko = { expr: f < 874 ? 'smile' : 'nervous', L: 'cross', R: 'cross', look: -0.3 }; kx = sit; }
  else if (f < 1198) { ko = { expr: 'pained', L: 'hip', R: 'hip', look: -0.2 }; kx = sit; }
  else if (f < 1230) {   // saute sur la selle : course depuis la gauche, hop, assis à 1226
    const t = sm(f, 1198, 1222), h = hop(f, 1214, 0.45, 14);
    kp = lerp3([KSTAND[0] - 0.9, 0, KSTAND[2] + 0.5], [KS[0], KS[1], KS[2]], t); const r = run(f, 1198, 3.2, 1.1);
    if (f < 1214) { ko = { expr: 'shock', L: 'flail', R: 'flail', wv: f * 0.4, run: true, step: r.step, look: 0.2 }; kx = { bob: r.bob, tilt: r.tilt }; }
    else { ko = { expr: 'nervous', L: 'reach', R: 'reach', look: 0.2 }; kx = { ...sit, ...h }; }
  }
  else if (f < 1281) { ko = { expr: 'nervous', L: 'reach', R: 'reach', look: 0.2 }; kx = { ...sit, ...tremble(f, 0.006, 2) }; }
  else if (f < 1626) { ko = { expr: 'determined', L: 'reach', R: 'reach', look: 0.5, headTilt: 3 }; kx = { ...sit, ...pedalBob(f), ...(f > 1450 ? tremble(f, 0.004, 4) : {}) }; }
  else if (f < 1700) { ko = { expr: 'proud', L: 'reach', R: 'reach', look: 0.3 }; kx = { ...sit, ...pedalBob(f) }; }
  else if (f < 1746) { ko = { expr: 'smile', L: 'reach', R: 'reach', look: 0.4 }; kx = { ...sit, ...pedalBob(f) }; }
  else { kp = KSTAND; kp = [BX - 1.2, 0, BZ + 0.35]; ko = { expr: f < 1815 ? 'laugh' : 'grin', L: 'up', R: 'hip', look: 0.6, headTilt: 3 }; kx = laugh(f); }
  if (ko) { const { sit: si, seat: se, ...kex } = kx; out.push(R_(T, 'karim', life(f, 3, { ...ko, ...(si ? { sit: true, seat: false } : {}), ...(f >= 1746 ? talk(f, 1746, 1861) : {}) }), kp, { s: ks, ground: kp[1] === KY ? 0 : kp[1], ...kex })); }

  // ---------------- Hugo ----------------
  let ho = null, hp = H1, hx = {}, hs = 0.95;
  if (f < 365) ho = null;
  else if (f < 440) { const t = sm(f, 365, 415), r = run(f, 365, 1.8, 0.9); hp = lerp3([3.0, 0, 1.3], H1, t); ho = { expr: 'smug', L: 'tool', R: 'hip', look: -0.3, ...(f < 415 ? { step: (f * 0.045) % 1 } : {}) }; if (f < 415) hx = { bob: r.bob * 0.4 }; ho.L = 'carry'; ho.holdL = 'tool'; }
  else if (f < 499) { ho = { expr: 'smug', L: 'hip', R: f < 458 ? 'hip' : 'point', look: 0.9, headTilt: 4, ...talk(f, 458, 499) }; }
  else if (f < 602) { ho = { expr: 'sly', L: 'hip', R: f < 560 ? 'reach' : 'point', look: 0.9, headTilt: 3 }; }
  else if (f < 679) { ho = { expr: 'smug', L: 'cross', R: 'cross', look: 0.9 }; }
  else if (f < 785) { ho = { expr: 'sly', L: 'hip', R: 'point', look: 0.9, headTilt: 4, ...talk(f, 679, 761) }; }
  else if (f < 800) { ho = { expr: 'proud', L: 'hip', R: 'hip', look: 0.4 }; }
  else if (f < 858) { hp = hugoPath(f); const r = run(f, 800, 3.0, 1.1); ho = { expr: 'proud', L: 'hip', R: 'hip', run: false, step: (f * 0.07) % 1, look: 0.2 }; hx = { bob: r.bob * 0.5 }; }
  else if (f < 874) { hp = HS; ho = { expr: 'proud', L: 'up', R: 'hip', look: 0.3, headTilt: 3 }; }
  else if (f < 921) { hp = HS; ho = { expr: f < 894 ? 'proud' : 'shock', L: 'up', R: 'hip', look: 0.3 }; if (f >= 896) hx = tremble(f, 0.008, 2); }
  else if (f < 1106) { hp = HS; ho = { expr: f < 1010 ? 'shock' : 'nervous', L: 'head', R: 'hip', look: 0.2 }; hx = tremble(f, 0.008, 3); }
  else if (f < 1198) { hp = HS; ho = { expr: f < 1135 ? 'nervous' : f < 1170 ? 'deadpan' : 'squint', L: 'hip', R: f >= 1135 ? 'shrug' : 'hip', look: 0.2, ...talk(f, 1110, 1190) }; }
  else if (f < 1626) { hp = HS; ho = { expr: f < 1400 ? 'squint' : 'nervous', L: 'hip', R: 'hip', look: -0.3 }; }
  else if (f < 1746) { hp = HS; ho = { expr: f < 1700 ? 'dazed' : 'shock', L: 'hang', R: 'hang', look: 0.4 }; hx = f < 1700 ? {} : tremble(f, 0.006, 5); }
  else { hp = KS; ho = { expr: f < 1815 ? 'pained' : 'dazed', L: 'reach', R: 'reach', look: 0.1, headTilt: f >= 1815 ? -6 : 0 }; hx = { ...sit, ...pedalBob(f), ...tremble(f, 0.004, 6) }; }
  if (ho) { const { sit: si, seat: se, ...hex } = hx; out.push(R_(T, 'hugo', life(f, 7, { ...ho, ...(si ? { sit: true, seat: false } : {}) }), hp, { s: hs, ground: hp[1] === KY ? 0 : hp[1], ...hex })); }

  // ---------------- les enfants : devant (ils pleurent) puis sur l'estrade (ils chantent) ----------------
  const kidWho = ['kidA', 'kidB', 'kidC', 'kidD'];
  if (f >= 1006 && f < 1198) KIDS_FRONT.forEach((p, i) => out.push(R_(T, kidWho[i], life(f, 21 + i, { expr: 'pained', L: i % 2 ? 'head' : 'cheek', R: i % 2 ? 'cheek' : 'head', look: 0.1 }), p, { s: 0.72, ground: 0, ...tremble(f, 0.006, i) })));
  if (f >= 1626 && f < 1746) KIDS_STAGE.forEach((p, i) => out.push(R_(T, kidWho[i], life(f, 31 + i, { expr: i % 2 ? 'laugh' : 'grin', L: i % 2 ? 'up' : 'hip', R: i % 2 ? 'hip' : 'up', look: 0.1, talk: true }), p, { s: 0.72, ground: STAGE_Y, dy: Math.abs(Math.sin(f * 0.3 + i)) * 0.03 })));

  // ---------------- les parents (assis dans la salle, à partir du spectacle) ----------------
  if ((f >= 785 && f < 1040) || (f >= 1106 && f < 1198) || (f >= 1626 && f < 1746)) {
    const ex = f < 874 ? ['smile', 'neutral', 'grin'] : f < 1198 ? ['shock', 'nervous', 'squint'] : f < 1626 ? ['nervous', 'squint', 'shock'] : ['grin', 'laugh', 'smile'];
    out.push(...crowd(T, f, { center: [0, 0, 3.4], n: 12, w: 7.6, d: 1.0, outfits: ['par1', 'par2', 'par3', 'par4'], exprs: ex, seed: 5, s: 0.98, cheer: f >= 1626 ? 1 : 0, arms: f >= 1626 ? ['up', 'wave', 'up', 'hang'] : ['hang', 'hang', 'hang', 'cross'] }));
  }
  return out;
};
export const fxAt = () => [];
