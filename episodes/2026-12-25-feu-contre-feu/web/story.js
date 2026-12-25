// « Face au feu, il en allume un autre » (Histoire vraie, colline sèche du Montana) — 52,45 s, 30 fps, 1574 images. Cadres calés sur phrases.json (whisper).
// Monde : web/world.js (champ d'herbe paille, mur de flammes qui avance depuis -z, cercle brûlé du contre-feu en (0,0,0)).
// Héros : le chef (turquoise, casquette, écharpe jaune). Moqueur : le pompier au casque orange et gilet jaune. 4 coéquipiers en figurants. Plant : aucun.
import { M as E, frameOn, frameTwo, lerp, ramp, clamp, idle, blinkAt, q, calm, transition, shake, posesAt, follow, crane } from '../motion.js';
import { mood, blendMood, beatMood } from '../moods.js';
export const FPS = 30, TOTAL = 1574, DECK = 0;
export const LOOP = true;
export const CHAR3 = true;
export const SHOTS = [
  ['hook', 0], ['allume', 40], ['colline', 124], ['course', 175], ['stop', 335], ['ignite', 377], ['moqueur', 471], ['fuite', 531], ['suivent', 559], ['lui', 616],
  ['allonge', 632], ['rejoindre', 717], ['personne', 788], ['approche', 829], ['bruit', 873], ['voisl', 928], ['herbe', 946], ['noir', 1006], ['arrive', 1098], ['rien', 1140],
  ['passe', 1189], ['releve', 1288], ['cercle', 1342], ['pompiers', 1402], ['fin', 1461],
].map(([id, a], i, arr) => ({ id, a, b: (arr[i + 1]?.[1] ?? TOTAL) - 1 }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const inR = (f, a, b) => f >= a && f < b;
const sm = (f, a, b) => E.smooth(ramp(f, a, b));
const keys = (f, pts) => { if (f <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (f <= pts[i][0]) return lerp(pts[i - 1][1], pts[i][1], ramp(f, pts[i - 1][0], pts[i][0])); return pts[pts.length - 1][1]; };

// ---------- lumière : jour chaud, soir orangé pendant les montées, bleu lumineux pour l'explication, doré au résultat ----------
export const BEATS = [['accroche', 0], ['decor', 124], ['moqueur', 471], ['montees', 559], ['explication', 928], ['resultat', 1288]];
export const lightFor = (S, f) => beatMood(BEATS, f, TOTAL, { accroche: 'jour', decor: 'jour', moqueur: 'jour', montees: ['jour', 'soir'], explication: 'explication', resultat: 'dore' });

// ---------- trajectoires ----------
const CHEF0 = [0, 0, 0];
const chefX = (f) => keys(f, [[124, -26], [175, -16], [300, -4], [335, 0]]);
const chefAt = (f) => (f < 124 || f >= 335 ? { p: CHEF0, run: false } : { p: [chefX(f), 0, 0.5 * (1 - ramp(f, 300, 335))], run: true });
const MOQ_X = (f) => keys(f, [[124, -22], [175, -13], [300, 0.5], [345, 2.6], [531, 2.6], [600, 20], [700, 44], [800, 66]]);
const moqAt = (f) => ({ p: [MOQ_X(f), 0, 0.6], run: f >= 124 && (f < 345 || f >= 531) });
const OTH = [[9.4, 0.9, -15], [10.6, -0.9, -13], [8.2, 1.7, -17], [11.8, -1.6, -12]];   // [x d'arrêt, z, x de départ à f = 175]
const othAt = (f, i) => { const [xe, z, x0] = OTH[i]; const x = keys(f, [[124, x0 - 12], [175, x0], [335, xe], [559, xe], [700, xe + 24], [800, xe + 48], [830, xe + 56]]);
  return { p: [x, 0, z], run: f >= 124 && (f < 335 || f >= 559 + i * 3) && !(f >= 335 && f < 559) }; };
const stepOf = (x) => q((Math.abs(x) / 2.2) % 1, 2);
const LIE = 1.5;                                                  // roulis du chef allongé
const lieRoll = (f) => LIE * sm(f, 632, 650) * (1 - sm(f, 1288, 1306));
// ---------- le monde ----------
const R_BURN = 4.6;
export const worldAt = (f) => {
  const S = {};
  S.zf = keys(f, [[0, -13], [335, -11.5], [829, -11], [902, -8.7], [1000, -8.2], [1060, -7.8], [1098, -7], [1140, -5.8], [1189, -2.5], [1264, 10], [1360, 26], [1574, 26]]);
  S.fire = 1; S.blockR = R_BURN; S.ash = f >= 788;
  S.R = keys(f, [[0, 0], [44, 0.25], [123, 1.5], [124, 0], [377, 0], [400, 0.6], [443, 2.2], [520, R_BURN], [1574, R_BURN]]);
  S.rf = keys(f, [[0, 0], [48, 0.5], [110, 1], [123, 1], [124, 0], [377, 0], [395, 1], [480, 1], [560, 0.3], [620, 0], [1574, 0]]);
  if (inR(f, 36, 100) || inR(f, 338, 382)) S.match = { x: 0.52, y: 0.62, z: 0.55, on: inR(f, 40, 90) || inR(f, 350, 380) };
  return S;
};

// ---------- caméras ----------
const LYING = [-1.0, 0, 0];
const lie = (pos, look, fov = 40) => ({ pos, look, fov, dist: Math.hypot(pos[0] - look[0], pos[1] - look[1], pos[2] - look[2]), roll: 0 });
const CAMS = [
  { f: 0, ...frameOn(CHEF0, { headW: 0.30, yaw: 0, low: 12, frameY: 0.30 }), cut: 1, creep: 0.004 },
  { f: 40, ...frameOn(CHEF0, { headW: 0.40, yaw: 10, low: 16, frameY: 0.46 }), move: 8, creep: 0.002, punch: [60] },
  { f: 335, ...frameOn(CHEF0, { headW: 0.36, yaw: -12, low: 8 }), cut: 1, creep: 0.001 },
  { f: 377, ...frameOn(CHEF0, { headW: 0.26, yaw: 15, low: 14, frameY: 0.5 }), move: 8, creep: 0.001, punch: [410] },
  { f: 471, ...frameOn([2.6, 0, 0.6], { headW: 0.5, yaw: -14, low: 10 }), move: 6, creep: 0.001, punch: [480] },
  { f: 531, ...frameOn([5, 0, 0.6], { headW: 0.2, yaw: 22, low: 4 }), move: 8, creep: 0.001 },
  { f: 559, ...frameOn([8, 0, 0.3], { headW: 0.055, yaw: -10, low: 3 }), move: 8, creep: 0.0004 },
  { f: 616, ...frameOn(CHEF0, { headW: 0.46, yaw: 6, low: 6 }), move: 6, creep: 0.001 },
  { f: 632, ...lie([-1.0, 1.15, 5.8], [-1.0, 0.3, 0]), move: 8, creep: 0.0008 },
  { f: 717, ...lie([-1.7, 0.85, 2.7], [-1.7, 0.5, 0], 38), move: 8, creep: 0.001, punch: [740] },
  { f: 788, ...lie([22, 1.4, 8], [34, 1.5, 0], 40), cut: 1, creep: 0.0006 },
  { f: 829, ...lie([-3, 1.2, 7], [0, 3.8, -8], 52), cut: 1, creep: 0.001 },
  { f: 873, ...lie([-1.2, 0.7, 3.2], [-1.2, 1.7, -1], 56), move: 8, creep: 0.001, punch: [880] },
  { f: 928, ...lie([-1.0, 0.6, 4.6], [-1.0, 1.0, -6], 40), cut: 1, creep: 0.001 },
  { f: 1098, ...lie([-1.0, 0.9, 3.6], [-1.0, 1.8, -3], 52), cut: 1, creep: 0.001 },
  { f: 1140, ...lie([8.5, 2.0, 3], [0, 1.5, -4], 44), move: 8, creep: 0.001 },
  { f: 1189, ...lie([0, 7, 15], [0, 0.5, -2], 58), cut: 1, creep: 0.0008 },
  { f: 1288, ...frameOn(CHEF0, { headW: 0.36, yaw: 0, low: 8 }), cut: 1, creep: 0.001, punch: [1317] },
  { f: 1342, ...lie([0, 4.5, 9], [0, 1.2, 0], 44), move: 18, creep: 0.0005 },
  { f: 1402, ...frameOn([0.4, 0, 3.9], { headW: 0.2, yaw: 0, low: 6 }), cut: 1, creep: 0.001 },
  { f: 1461, ...frameOn(CHEF0, { headW: 0.30, yaw: 0, low: 12, frameY: 0.30 }), cut: 1, creep: 0.001, punch: [1510] },
];
const base = (f) => {
  if (inR(f, 124, 175)) return crane([-19, 0, 0], f, 124, 51, { from: { r: 30, h: 12, yaw: -28, lookUp: 1 }, to: { r: 14, h: 2.8, yaw: 12, lookUp: 1.4 }, fov: 48 });
  if (inR(f, 175, 335)) return follow((g) => chefAt(g).p, f, { headW: 0.2, yaw: 36, lag: 6, lead: 1.8, low: 4 });
  if (inR(f, 1006, 1098)) return crane([-1, 0, -1], f, 1006, 80, { from: { r: 7, h: 2.2, yaw: 22, lookUp: 0.6 }, to: { r: 21, h: 12, yaw: -14, lookUp: 0 }, fov: 44 });
  return calm(CAMS, f);
};
const TRS = [[124, 'whip', 1], [175, 'whip', 1], [335, 'push', 1], [788, 'whip', -1], [829, 'push', 1], [928, 'push', 1], [1006, 'push', 1], [1098, 'push', 1], [1189, 'rise', 1], [1288, 'push', 1], [1402, 'whip', 1], [1461, 'push', 1]];
export const camAt = (f) => {
  for (const [b, type, dir] of TRS) if (f >= b - 5 && f < b + 5) return transition(type, base(b - 6), base(b + 4), f, b - 5, 10, { dir });
  let c = base(f);
  if (inR(f, 873, 928)) c = shake(c, f, 873, 0.035 * (0.6 + 0.4 * ramp(f, 873, 925)), 55);
  if (inR(f, 829, 873)) c = shake(c, f, 829, 0.012, 44);
  if (inR(f, 1140, 1189)) c = shake(c, f, 1140, 0.015, 49);
  if (inR(f, 378, 392)) c = shake(c, f, 378, 0.02, 14);
  return c;
};
export const dofAt = (f) => { const C = camAt(f); const id = shotAt(f).id; const wide = ['colline', 'course', 'personne', 'noir', 'passe', 'cercle'].includes(id); return { focus: C.dist ?? 5, cinf: wide ? 0.5 : 2, near: 1.2 }; };

// ---------- effets 3D ----------
export const envAt = (f) => {
  const E_ = { motes: 0.04, wind: [0.5, 0] };
  const ON = { f0: 0, f1: 99999 };
  E_.smoke = [-34, -12, 10, 32].map((x, i) => ({ at: [x, 8 + (i % 2) * 2, -20], ...ON, rate: 4, size: 8, rise: 1.4, col: '#3a2c28' }));
  E_.embers = [{ at: [-8, 2.5, -9], ...ON, rate: 22, col: '#ff9a30' }, { at: [10, 2.5, -9], ...ON, rate: 22, col: '#ff8a20' }];
  if (inR(f, 40, 124) || inR(f, 377, 700)) E_.embers.push({ at: [0, 0.3, 0], f0: 0, f1: 99999, rate: 16, col: '#ffb040' });
  if (inR(f, 44, 100) || inR(f, 377, 430)) E_.sparks = [{ at: [0.4, 0.4, 0.4], f0: 0, f1: 99999, rate: 40, col: '#ffd060', speed: 3.2, size: 1 }];
  if (inR(f, 1098, 1300)) E_.embers.push({ at: [0, 1.2, -5], f0: 0, f1: 99999, rate: 40, col: '#ff7a20' });
  return E_;
};

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.dodge = { tunic: '#1f9eb0', skin: '#e8b890', hat: 'casquette', hatCol: '#7a4a22', hair: '#6a4a2a', brows: '#4a3220', scarf: '#f2c230', buttons: true, belt: '#4a3222', head: 1.08, legs: 1.0 };
  O.vic = { tunic: '#f2c230', skin: '#c88a5e', hat: 'helmet', hatCol: '#f07a10', brows: '#1c1210', beard: '#1c1210', scarf: '#d8321f', stout: true, head: 1.1, legs: 0.95 };
  O.ra = { tunic: '#8a4ac8', skin: '#f0c8a0', hat: 'casquette', hatCol: '#8a4ac8', brows: '#5a3418', scarf: '#f4f1e6', head: 1.0 };
  O.rb = { tunic: '#e0509a', skin: '#a8714a', mop: 'spiky', hair: '#1c1210', brows: '#1c1210', head: 1.0 };
  O.rc = { tunic: '#e8e2cf', skin: '#f2cfae', mop: 'quiff', hair: '#c8862a', brows: '#8a5a1a', scarf: '#d8321f', head: 1.0 };
  O.rd = { tunic: '#3a6ad8', skin: '#8a5a38', hat: 'casquette', hatCol: '#f4f1e6', brows: '#1c1210', thin: true, head: 1.0 };
  O.mf1 = { tunic: '#e8d020', skin: '#f0c8a0', hat: 'helmet', hatCol: '#d8321f', brows: '#5a3418', head: 1.0, belt: '#2a2a30' };
  O.mf2 = { tunic: '#f07a10', skin: '#a8714a', hat: 'helmet', hatCol: '#f4f1e6', brows: '#1c1210', head: 1.0, stout: true };
  O.mf3 = { tunic: '#3a6ad8', skin: '#e8b890', hat: 'helmet', hatCol: '#f2c230', brows: '#8a5a1a', head: 1.0, thin: true };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I_ = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I_.bob, 3), tilt: q(I_.tilt, 0), headTilt: q(I_.headTilt, 0), ...o }; };
const talk = (f, a, b) => (f >= a && f < b ? { talk: true } : {});
const OTHERS = ['ra', 'rb', 'rc', 'rd'];

export const actorsAt = (f, T) => {
  const out = [];
  const A = (who, seed, o, pos, ex = {}) => out.push(R_(T, who, life(f, seed, o), pos, { ground: DECK, ...ex }));
  const runO = (id, i, seed, o = {}) => { const P_ = othAt(f, i), run = P_.run; A(id, seed, { run, step: run ? stepOf(P_.p[0]) : 0, expr: run ? 'nervous' : 'shock', L: run ? 'up' : 'head', R: run ? 'hang' : 'head', look: 0.4, ...o }, P_.p, { s: 1.0 }); };
  const CH = chefAt(f), MQ = moqAt(f);
  const chefRun = (o = {}) => A('dodge', 3, { run: true, step: stepOf(CH.p[0]), expr: 'determined', L: 'up', R: 'hang', look: 0.4, ...o }, CH.p, { s: 1.0 });
  const moqRun = (o = {}) => A('vic', 5, { run: MQ.run, step: MQ.run ? stepOf(MQ.p[0]) : 0, expr: 'nervous', L: 'up', R: 'up', look: 0.4, ...o }, MQ.p, { s: 1.0 });
  const lying = (o = {}, dy = 0.12) => A('dodge', 3, { ...o }, [CHEF0[0], 0, CHEF0[2]], { s: 1.0, roll: lieRoll(f), dy, blob: true, marks: false });

  // ---------- accroche : le chef devant le mur de flammes, il craque une allumette à ses pieds ----------
  if (f < 40) A('dodge', 3, { expr: 'shock', L: 'hang', R: 'hang', look: 0.8 }, CHEF0, { s: 1.0 });
  if (inR(f, 40, 124)) A('dodge', 3, { expr: f < 70 ? 'determined' : 'smug', ...posesAt([[40, 'hang', 'reach'], [95, 'hang', 'hang']], f), look: 0.7, headTilt: 4, ...talk(f, 0, 0) }, CHEF0, { s: 1.0 });
  // ---------- la colline : tous courent, le feu derrière ----------
  if (inR(f, 124, 335)) {
    chefRun(); moqRun(); for (let i = 0; i < 4; i++) runO(OTHERS[i], i, 11 + i);
  }
  // ---------- le chef s'arrête, craque l'allumette ----------
  if (inR(f, 335, 377)) {
    A('dodge', 3, { expr: f < 350 ? 'shock' : 'determined', ...posesAt([[335, 'hang', 'hang'], [348, 'hang', 'reach']], f), look: 0.6 }, CHEF0, { s: 1.0 });
    A('vic', 5, { expr: 'nervous', L: 'head', R: 'point', look: -0.4 }, MQ.p, { s: 1.0 });
    for (let i = 0; i < 4; i++) runO(OTHERS[i], i, 11 + i);
  }
  // ---------- il met le feu à l'herbe devant lui ----------
  if (inR(f, 377, 471)) {
    A('dodge', 3, { expr: f < 440 ? 'determined' : 'smug', ...posesAt([[377, 'hang', 'reach'], [420, 'hip', 'hip']], f), look: 0.5 }, CHEF0, { s: 1.0 });
    A('vic', 5, { expr: f < 420 ? 'shock' : 'stern', L: 'head', R: 'point', look: -0.5, ...talk(f, 0, 0) }, MQ.p, { s: 1.0 });
    for (let i = 0; i < 4; i++) runO(OTHERS[i], i, 11 + i);
  }
  // ---------- le moqueur crie qu'il est fou, puis court ----------
  if (inR(f, 471, 531)) {
    A('vic', 5, { expr: f < 500 ? 'stern' : 'laugh', wide: 0.3, L: 'up', R: 'point', look: -0.7, headTilt: -4, ...talk(f, 473, 528) }, MQ.p, { s: 1.0 });
    A('dodge', 3, { expr: 'smug', L: 'hip', R: 'hip', look: 0.6 }, CHEF0, { s: 1.0 });
    for (let i = 0; i < 4; i++) runO(OTHERS[i], i, 11 + i);
  }
  if (inR(f, 531, 559)) {
    moqRun({ expr: 'shock', L: 'up', R: 'up' });
    A('dodge', 3, { expr: 'smug', L: 'hip', R: 'hip', look: 0.6 }, CHEF0, { s: 1.0 });
    for (let i = 0; i < 4; i++) runO(OTHERS[i], i, 11 + i);
  }
  // ---------- les autres suivent celui-là ----------
  if (inR(f, 559, 616)) {
    moqRun({ expr: 'shock', L: 'up', R: 'up' });
    for (let i = 0; i < 4; i++) runO(OTHERS[i], i, 11 + i);
    A('dodge', 3, { expr: 'determined', L: 'hip', R: 'hip', look: 0.8 }, CHEF0, { s: 1.0 });
  }
  // ---------- « Le chef, lui, » : il s'allonge dans les cendres ----------
  if (inR(f, 616, 632)) A('dodge', 3, { expr: 'stubborn', L: 'hip', R: 'hip', look: 0.2, headTilt: 3 }, CHEF0, { s: 1.0 });
  if (inR(f, 632, 717)) lying({ expr: 'smile', L: 'hang', R: 'hang', look: 0.3 });
  if (inR(f, 717, 788)) lying({ expr: 'stern', L: 'hang', R: 'up', look: 0.5, ...talk(f, 719, 764) });
  // ---------- personne ne s'arrête : les pompiers fuient, très loin ----------
  if (inR(f, 788, 829)) {
    const t = f - 788;
    for (let i = 0; i < 4; i++) { const x = 31 + i * 1.7 + t * 0.14; A(OTHERS[i], 11 + i, { run: true, step: stepOf(x), expr: 'nervous', L: 'up', R: 'hang', look: 0.4 }, [x, 0, OTH[i][1] * 0.6], { s: 1.0 }); }
    const x = 29 + t * 0.14; A('vic', 5, { run: true, step: stepOf(x), expr: 'shock', L: 'up', R: 'up', look: 0.4 }, [x, 0, 0.6], { s: 1.0 });
  }
  // ---------- le grand feu approche, le bruit devient énorme : le chef reste calme, allongé ----------
  if (inR(f, 829, 873)) lying({ expr: 'determined', L: 'hang', R: 'hang', look: 0.3 });
  if (inR(f, 873, 928)) lying({ expr: f < 900 ? 'squint' : 'determined', L: 'hang', R: 'hang', look: 0.5, headTilt: 3 });
  if (inR(f, 928, 1098)) lying({ expr: f < 1000 ? 'smile' : 'determined', L: 'hang', R: 'hang', look: 0.4 });
  if (inR(f, 1098, 1189)) lying({ expr: f < 1140 ? 'nervous' : 'determined', L: 'hang', R: 'hang', look: 0.4 });
  if (inR(f, 1189, 1288)) lying({ expr: 'determined', L: 'hang', R: 'hang', look: 0.3 });
  // ---------- il se relève, vivant, au milieu du cercle noir ----------
  if (inR(f, 1288, 1342)) A('dodge', 3, { expr: f < 1315 ? 'shock' : 'grin', ...posesAt([[1288, 'hang', 'hang'], [1315, 'fist', 'hip'], [1342, 'hip', 'hip']], f), look: 0.3, headTilt: 3, dy: 0 }, CHEF0, { s: 1.0, roll: lieRoll(f), dy: 0.12 * (1 - sm(f, 1288, 1306)), marks: false });
  if (inR(f, 1342, 1402)) A('dodge', 3, { expr: 'proud', L: 'hip', R: 'hip', look: 0.2, headTilt: 4 }, CHEF0, { s: 1.0 });
  // ---------- des pompiers d'aujourd'hui étudient l'idée ----------
  if (inR(f, 1402, 1461)) {
    A('mf1', 21, { expr: 'neutral', L: 'chin', R: 'hang', look: 0.4 }, [-1.3, 0, 3.8], { s: 1.0 });
    A('mf2', 22, { expr: 'squint', L: 'hip', R: 'point', look: -0.4 }, [0.5, 0, 4.1], { s: 1.0 });
    A('mf3', 23, { expr: 'neutral', L: 'show', R: 'hang', holdL: 'paper', look: -0.5 }, [2.0, 0, 3.7], { s: 1.0 });
  }
  // ---------- la dernière phrase : le chef seul dans son cercle ----------
  if (inR(f, 1461, 1574)) A('dodge', 3, { expr: f < 1520 ? 'proud' : 'smug', L: 'hip', R: 'hip', look: 0.2, headTilt: 3, ...talk(f, 0, 0) }, CHEF0, { s: 1.0 });
  return out;
};
export const fxAt = () => [];
