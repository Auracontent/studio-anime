// « Elle met une chaussette mouillée à la fenêtre du bus » (Vie quotidienne, fiction) — 52,4 s, 30 fps, 1571 images. Cadres calés sur phrases.json (whisper).
// Monde : web/world.js (car jaune en panne, fenêtre d'Inès en x = 0, chaussettes A et B dehors, sac noir de Yanis en x = -2,95, piscine en x = 300, manche à air).
// Héroïne : Inès (11 ans, sweat turquoise). Moqueur : Yanis (violet, même chaleur, même car). Figurants : chauffeur, 3 enfants. Plant : aucun.
import { M as E, frameOn, frameTwo, lerp, ramp, clamp, idle, blinkAt, q, calm, transition, shake, posesAt, tremble, crowd } from '../motion.js';
import { mood, blendMood } from '../moods.js';
import { BENCH_Y as BY, BENCH_Z as BZ, SOCK_AT, BAG_AT, POOL } from './world.js';
export const FPS = 30, TOTAL = 1571, DECK = 0;
export const LOOP = true;
export const CHAR3 = false;
export const SHOTS = [
  ['hook', 0], ['bouteille', 94], ['ines', 138], ['panne', 169], ['chauffeur', 282], ['tiedes', 339], ['yanis', 390], ['replique', 469], ['mouille', 541], ['deuxieme', 575],
  ['sac', 595], ['soleil', 675], ['pari', 707], ['vent', 780], ['eventails', 831], ['inquiete', 888], ['evapore', 958], ['piscine', 1080], ['peau', 1126], ['froid', 1164],
  ['revient', 1207], ['rentre', 1238], ['buee', 1290], ['ouvre', 1314], ['grimace', 1380], ['soupe', 1421], ['plus_tard', 1462], ['fin', 1480],
].map(([id, a], i, arr) => ({ id, a, b: (arr[i + 1]?.[1] ?? TOTAL) - 1 }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const inR = (f, a, b) => f >= a && f < b;
const sm = (f, a, b) => E.smooth(ramp(f, a, b));
// plans tournés dans le car (les murs du fond sont cachés) / dehors / à la piscine
const INSIDE = [[138, 169], [339, 575], [595, 780], [831, 958], [1238, 1462]];
const isInside = (f) => INSIDE.some(([a, b]) => f >= a && f < b);

// ---------- lumière ----------
const DORE = mood('dore'), JOUR = mood('jour'), SOIR = mood('soir'), EXPL = mood('explication');
export const BEATS = [['accroche', 0], ['decor', 138], ['moqueur', 390], ['montees', 541], ['explication', 958], ['resultat', 1207]];
export const lightFor = (S, f) => {
  if (f < 50) return DORE;
  if (f < 120) return blendMood(DORE, JOUR, ramp(f, 50, 120));
  if (f < 541) return JOUR;
  if (f < 888) return blendMood(JOUR, SOIR, ramp(f, 541, 888) * 0.7);
  if (f < 958) return blendMood(blendMood(JOUR, SOIR, 0.7), EXPL, ramp(f, 888, 958));
  if (f < 1207) return EXPL;
  if (f < 1240) return blendMood(EXPL, DORE, ramp(f, 1207, 1240));
  return DORE;
};

// ---------- monde animé ----------
const windAt = (f) => (f < 780 ? 0.4 : f < 822 ? 0.4 * (1 - sm(f, 780, 822)) : f < 1207 ? 0 : f < 1237 ? sm(f, 1207, 1237) : f < 1330 ? 1 : f < 1370 ? lerp(1, 0.4, sm(f, 1330, 1370)) : 0.4);
export const worldAt = (f) => {
  const S = { wind: windAt(f), ext: !isInside(f), wetA: 1 };
  S.sockB = f >= 575 ? clamp((f - 575) / 12) : 0;
  S.dripA = f < 958 ? 1 : 1 - sm(f, 958, 1020);
  S.dripB = S.dripA;
  S.xray = inR(f, 958, 1080);
  S.cool = f < 1021 ? 0 : sm(f, 1021, 1075);
  S.vapor = inR(f, 940, 1080) ? sm(f, 950, 980) * (1 - sm(f, 1060, 1078)) : 0;
  S.heat = inR(f, 1021, 1080) ? sm(f, 1021, 1035) * (1 - sm(f, 1066, 1078)) : 0;
  if (f >= 1238 && f < 1462) S.noSockA = f >= 1238 && f < 1314;
  if (f >= 595 && f < 1314) S.yan = f < 595 ? undefined : sm(f, 612, 665);
  if (f >= 1314 && f < 1462) S.yan = 1;
  if (inR(f, 1290, 1314)) { S.bigBottle = [-0.3, 1.9, 1.0]; S.buee = sm(f, 1290, 1306); }
  if (inR(f, 541, 575)) S.pour = [-0.1, 1.82, 1.95, 0.0];
  delete S.pour;
  S.pool = inR(f, 1080, 1207); S.fan = 1;
  if (f >= 1462) S.noSockA = false;
  return S;
};

// ---------- caméras ----------
const I = [-0.7, BY, BZ], Y = [-2.0, BY, BZ];
const IN = (at, o) => frameOn(at, { fov: 60, yaw: 182, ...o });
const PL = [POOL[0] + 0.2, 0, 0.6];
const BUS_WIDE = { pos: [-14, 2.4, 13], look: [-6.5, 1.6, 0], fov: 50, dist: 17 };
const CAMS = [
  { f: 0, pos: [0.65, 1.9, 5.2], look: [0.0, 1.85, 2.3], fov: 52, dist: 3.0, creep: 0.0022, punch: [30] },
  { f: 94, pos: [0.3, 2.2, 4.0], look: [0.1, 2.15, 2.35], fov: 40, dist: 1.8, move: 8, creep: 0.001 },
  { f: 138, ...IN(I, { headW: 0.36, low: 4, s: 0.85, yaw: 188 }), move: 6 },
  { f: 169, ...BUS_WIDE, move: 6, creep: 0.0012 },
  { f: 282, ...frameOn([-8.3, 0, 4.3], { headW: 0.34, yaw: 16, low: 8, s: 1.0, frameY: 0.42, head: 1.0 }), move: 12 },
  { f: 339, ...frameTwo(I, Y, { fov: 60, yaw: 184, headW: 0.25, s: 0.85, low: 3 }), move: 6 },
  { f: 390, ...IN(Y, { headW: 0.4, low: 12, s: 0.9, yaw: 176 }), move: 8 },
  { f: 469, ...IN(Y, { headW: 0.6, low: 8, s: 0.9, yaw: 178, frameY: 0.45 }), move: 6, punch: [478] },
  { f: 541, ...IN(I, { headW: 0.4, low: 4, s: 0.85, yaw: 196 }), move: 8 },
  { f: 575, pos: [0.7, 1.9, 5.2], look: [0.4, 1.85, 2.4], fov: 50, dist: 3.0, move: 6, creep: 0.002 },
  { f: 595, pos: [-1.6, 1.9, -2.6], look: [-2.4, 1.6, 1.45], fov: 52, dist: 4.1, move: 6, creep: 0.001 },
  { f: 675, pos: [-1.9, 1.9, -2.0], look: [-2.6, 1.5, 1.45], fov: 46, dist: 3.6, move: 10, creep: 0.001 },
  { f: 707, ...frameTwo(I, Y, { fov: 60, yaw: 184, headW: 0.24, s: 0.88, low: 5 }), move: 8, punch: [740] },
  { f: 780, pos: [-2.0, 2.4, 9.5], look: [0.5, 3.0, 3.5], fov: 46, dist: 6.5, move: 6, creep: 0.0012 },
  { f: 831, ...frameOn([2.3, BY, BZ], { fov: 60, yaw: 182, headW: 0.2, s: 0.82, low: 2 }), move: 6 },
  { f: 888, ...IN(I, { headW: 0.58, low: 0, s: 0.85, yaw: 186, frameY: 0.43 }), move: 7, punch: [900] },
  { f: 958, pos: [0.35, 1.8, 5.6], look: [0.15, 1.8, 2.4], fov: 40, dist: 3.2, move: 8, creep: 0.001 },
  { f: 1080, ...frameOn(PL, { headW: 0.22, yaw: 0, s: 0.9, low: 6, fov: 40 }), move: 6 },
  { f: 1126, ...frameOn(PL, { headW: 0.36, yaw: 8, s: 0.9, low: 4, frameY: 0.42, fov: 40 }), move: 8 },
  { f: 1164, ...frameOn(PL, { headW: 0.46, yaw: -6, s: 0.9, dutch: 4, frameY: 0.42, fov: 40 }), move: 8 },
  { f: 1207, pos: [1.7, 2.1, 5.4], look: [0.2, 2.1, 2.4], fov: 46, dist: 3.4, move: 6 },
  { f: 1238, ...IN(I, { headW: 0.4, low: 4, s: 0.85, yaw: 182 }), move: 6 },
  { f: 1290, pos: [-0.2, 2.1, -0.6], look: [-0.65, 2.05, 1.2], fov: 40, dist: 1.5, move: 8 },
  { f: 1314, ...IN(Y, { headW: 0.4, low: 10, s: 0.9, yaw: 178 }), move: 7 },
  { f: 1380, ...IN(Y, { headW: 0.5, low: 6, s: 0.9, yaw: 180, frameY: 0.43 }), move: 8 },
  { f: 1421, ...IN(Y, { headW: 0.62, low: 4, s: 0.9, yaw: 180, frameY: 0.45 }), move: 6, punch: [1426] },
  { f: 1462, pos: [-10.5, 2.3, 13.5], look: [-3.5, 1.7, 0], fov: 50, dist: 15, move: 6 },
  { f: 1480, pos: [0.65, 1.9, 5.2], look: [0.0, 1.85, 2.3], fov: 52, dist: 3.0, move: 6, creep: 0.0022 },
];
const TRS = [[138, 'whip', 1], [169, 'whip', -1], [339, 'whip', 1], [575, 'whip', -1], [595, 'whip', 1], [780, 'push', 1], [831, 'whip', -1], [958, 'push', 1], [1080, 'whip', 1], [1207, 'whip', -1], [1238, 'whip', 1], [1462, 'whip', -1], [1480, 'push', 1]];
const base = (f) => calm(CAMS, f);
export const camAt = (f) => {
  for (const [b, type, dir] of TRS) if (f >= b - 6 && f < b + 5) return transition(type, base(b - 7), base(b + 5), f, b - 6, 11, { dir });
  let c = base(f);
  if (f >= 1421 && f < 1440) c = shake(c, f, 1423, 0.03, 14);
  return c;
};
export const dofAt = (f) => { const C = camAt(f); const d = C.dist ?? 4; const id = shotAt(f).id; const wide = ['panne', 'vent', 'plus_tard', 'revient'].includes(id); return { focus: d, cinf: wide ? 0.5 : 3, near: 1.4 }; };

// ---------- effets 3D ----------
export const envAt = (f) => {
  const w = windAt(f);
  const E_ = { motes: 0.03, wind: [w * 6 + 0.3, 0] };
  E_.smoke = [{ at: [-10.8, 2.0, 0], f0: 0, f1: TOTAL, rate: 0.9, col: '#6c6a72', size: 1.0, rise: 1.2 }];
  if (inR(f, 675, 707) || inR(f, 595, 675)) E_.beams = [{ at: [-2.2, 2.2, 2.3], yaw: 3.14, pitch: 0.7, len: 3.2, r: 0.65, col: '#fff0b0', a: inR(f, 675, 707) ? 0.6 : 0.4 }];
  if (inR(f, 1207, 1300)) E_.dust = 1;
  return E_;
};

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.ines = { tunic: '#19a5a8', skin: '#b07a4a', hair: '#2a1a12', brows: '#2a1a12', mop: 'mop', pattern: 'dots', patternCol: '#f4f1e6', buttons: true, head: 1.1, legs: 0.92 };
  O.inesBain = { tunic: '#e8528a', skin: '#b07a4a', hat: 'bain', hatCol: '#2f7fd8', brows: '#2a1a12', head: 1.1, legs: 0.92 };
  O.yanis = { tunic: '#7a3aa8', skin: '#f0c8a0', hair: '#c8742a', brows: '#6a3a1a', mop: 'spiky', pattern: 'stripes', patternCol: '#e8e0f4', lapels: false, head: 1.08, stout: true, legs: 0.95 };
  O.chauff = { tunic: '#2c4a7a', skin: '#d8a070', hat: 'chauff', moustache: '#1c1210', brows: '#1c1210', buttons: true, medals: 1, stout: true, head: 1.05, legs: 0.95 };
  O.kidA = { tunic: '#d8321f', skin: '#e8b890', hair: '#3a2416', brows: '#3a2416', mop: 'quiff', head: 1.08 };
  O.kidB = { tunic: '#f2c230', skin: '#8a5a38', hair: '#1c1210', brows: '#1c1210', mop: 'mop', head: 1.08, thin: true };
  O.kidC = { tunic: '#4aa8e0', skin: '#f0d0b0', hair: '#e8c060', brows: '#a8782a', mop: 'quiff', head: 1.1, stout: true };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I_ = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I_.bob, 3), tilt: q(I_.tilt, 0), headTilt: q(I_.headTilt, 0), ...o }; };
const talk = (f, a, b) => (f >= a && f < b ? { talk: true } : {});

export const actorsAt = (f, T) => {
  const out = [];
  const A = (who, seed, o, pos, ex = {}) => out.push(R_(T, who, life(f, seed, o), pos, { ground: pos[1], ...ex }));
  const sh = shotAt(f).id;
  // ---------------- Inès ----------------
  const IX = -0.7;
  if (f < 138) A('ines', 3, { expr: f < 94 ? 'determined' : 'squint', L: 'reach', R: 'hang', look: 0.9, headTilt: 3 }, [IX, BY, BZ], { s: 0.85 });
  else if (f < 169) A('ines', 3, { expr: 'determined', L: 'reach', R: 'hip', look: 0.5, headTilt: 2 }, [IX, BY, BZ], { s: 0.85 });
  else if (f >= 339 && f < 390) A('ines', 3, { expr: 'pained', L: 'hang', R: 'cheek', holdR: 'bottle', look: -0.6 }, [IX, BY, BZ], { s: 0.85 });
  else if (f >= 390 && f < 541) A('ines', 3, { expr: f < 469 ? 'deadpan' : 'determined', L: 'hip', R: 'hang', look: -0.7 }, [IX, BY, BZ], { s: 0.85 });
  else if (f >= 541 && f < 595) A('ines', 3, { expr: 'determined', ...posesAt([[541, 'reach', 'show'], [570, 'reach', 'reach']], f), holdR: f < 570 ? 'sockWet' : undefined, holdL: f < 570 ? 'bottle' : undefined, look: 0.5, headTilt: 2 }, [IX, BY, BZ], { s: 0.85 });
  else if (f >= 707 && f < 780) A('ines', 3, { expr: f < 740 ? 'deadpan' : 'determined', L: 'cross', R: 'cross', look: -0.7 }, [IX, BY, BZ], { s: 0.85 });
  else if (f >= 888 && f < 958) A('ines', 3, { expr: 'nervous', L: 'hang', R: 'head', look: 0.8 }, [IX, BY, BZ], { s: 0.85 });
  else if (f >= 1238 && f < 1314) A('ines', 3, { expr: f < 1290 ? 'determined' : 'grin', ...posesAt([[1238, 'reach', 'hang'], [1262, 'show', 'hang']], f), holdL: f >= 1262 ? 'bottleCold' : undefined, look: 0.2 }, [IX, BY, BZ], { s: 0.85 });
  else if (f >= 1314 && f < 1462) A('ines', 3, { expr: f < 1421 ? 'smile' : 'grin', L: 'hip', R: 'hang', look: -0.8 }, [IX - 1.0 + 2.2, BY, BZ], { s: 0.85 });
  // ---------------- piscine : Inès sort de l'eau ----------------
  if (f >= 1080 && f < 1207) { const sh_ = f >= 1164 ? tremble(f, 0.012, 4) : {};
    A('inesBain', 5, { expr: f < 1126 ? 'smile' : 'pained', ...posesAt([[1080, 'hang', 'hang'], [1126, 'cross', 'cross']], f), look: -0.4 }, PL, { s: 0.9, ...sh_ }); }
  // ---------------- Yanis ----------------
  const YX = Y[0];
  if (f >= 339 && f < 390) A('yanis', 7, { expr: 'pained', L: 'hang', R: 'cheek', holdR: 'bottle', look: 0.5 }, [YX, BY, BZ], { s: 0.9 });
  else if (f >= 390 && f < 541) A('yanis', 7, { expr: f < 469 ? 'smug' : 'laugh', ...posesAt([[390, 'hip', 'show'], [469, 'belly', 'point']], f), holdR: f < 469 ? 'sockWet' : undefined, look: -0.7, headTilt: 4, ...talk(f, 469, 541) }, [YX, BY, BZ], { s: 0.9 });
  else if (f >= 595 && f < 707) A('yanis', 7, { expr: f < 665 ? 'sly' : 'smug', L: 'hip', R: f < 665 ? 'reach' : 'hip', look: -0.6, headTilt: 3 }, [YX + 0.25, BY, BZ], { s: 0.9 });
  else if (f >= 707 && f < 780) A('yanis', 7, { expr: f < 760 ? 'smug' : 'laugh', L: 'hip', R: 'show', holdR: 'chips', look: -0.7, headTilt: 4 }, [YX, BY, BZ], { s: 0.9 });
  else if (f >= 780 && f < 888) null;
  else if (f >= 1314 && f < 1462) A('yanis', 7, { expr: f < 1356 ? 'smug' : f < 1380 ? 'smug' : f < 1421 ? 'pained' : 'dazed', ...posesAt([[1314, 'hip', 'cheek'], [1356, 'hip', 'cheek']], f), holdR: 'bottle', look: 0.2 }, [YX, BY, BZ], { s: 0.9 });
  else if (f >= 1480) A('yanis', 7, { expr: f < 1520 ? 'determined' : 'squint', L: 'reach', R: 'show', holdR: 'sockWet', look: 0.8 }, [IX - 0.1, BY, BZ], { s: 0.9 });
  // ---------------- figurants dans le car ----------------
  const kidsAt = (arr) => arr.forEach(([who, sd, x, ex, L, R, hold, look]) => A(who, sd, { expr: ex, L, R, holdR: hold, look }, [x, BY, BZ], { s: 0.8 }));
  if (f >= 138 && f < 169) kidsAt([['kidA', 11, 1.4, 'pained', 'hang', 'cheek', 'bottle', -0.5], ['kidB', 12, 2.3, 'nervous', 'hang', 'hang', undefined, 0.3]]);
  if (f >= 339 && f < 390) kidsAt([['kidA', 11, 0.9, 'pained', 'hang', 'cheek', 'bottle', -0.5], ['kidB', 12, 1.7, 'pained', 'cheek', 'hang', 'bottle', -0.6]]);
  if (f >= 390 && f < 469) kidsAt([['kidA', 11, 0.9, 'laugh', 'belly', 'point', undefined, -0.5], ['kidC', 13, 1.6, 'grin', 'hip', 'point', undefined, -0.4]]);
  if (f >= 707 && f < 780) kidsAt([['kidC', 13, 0.8, 'grin', 'hip', 'point', undefined, -0.6]]);
  if (f >= 831 && f < 888) { const ph = Math.floor(f / 5) % 2;
    A('kidA', 11, { expr: 'pained', L: 'hang', R: ph ? 'wave' : 'reach', holdR: 'paper', wv: f * 0.6, look: 0.3 }, [1.5, BY, BZ], { s: 0.82 });
    A('kidB', 12, { expr: 'pained', L: ph ? 'reach' : 'wave', R: 'hang', holdL: 'paper', wv: f * 0.6 + 1, look: -0.3 }, [2.35, BY, BZ], { s: 0.82 });
    A('kidC', 13, { expr: 'nervous', L: 'hang', R: ph ? 'reach' : 'wave', holdR: 'paper', wv: f * 0.6 + 2, look: 0.1 }, [3.2, BY, BZ], { s: 0.82 }); }
  if (f >= 888 && f < 958) kidsAt([['kidC', 13, 1.0, 'pained', 'hang', 'wave', 'paper', -0.5]]);
  if (f >= 1238 && f < 1314) kidsAt([['kidA', 11, 1.0, 'shock', 'hang', 'hang', undefined, -0.4], ['kidB', 12, 1.9, 'smile', 'hang', 'hang', undefined, -0.3]]);
  if (f >= 1314 && f < 1421) kidsAt([['kidA', 11, 1.0, 'laugh', 'belly', 'point', undefined, -0.6]]);
  // ---------------- dehors : chauffeur, enfants aux fenêtres ----------------
  if (f >= 169 && f < 339) {
    const dx = -8.3;
    if (f < 282) A('chauff', 21, { expr: 'deadpan', L: 'hip', R: 'hip', look: 0.4 }, [dx, 0, 4.3], { s: 1.0 });
    else A('chauff', 21, { expr: 'deadpan', ...posesAt([[282, 'hip', 'hip'], [296, 'hip', 'up']], f), look: 0.5, ...talk(f, 282, 339) }, [dx, 0, 4.3], { s: 1.0 });
    if (f < 282) [[-4.4, 'kidA', 'pained'], [2.2, 'kidB', 'shock'], [4.4, 'kidC', 'nervous'], [-2.2, 'yanis', 'smug']].forEach(([x, who, ex], i) => A(who, 30 + i, { expr: ex, L: 'hang', R: 'cheek', look: 0.3 }, [x + 0.2, BY, BZ], { s: 0.82 }));
  }
  if (f >= 282 && f < 339) { A('kidA', 11, { expr: 'pained', L: 'hang', R: 'cheek', look: 0.3 }, [-4.2, BY, BZ], { s: 0.82 }); A('kidB', 12, { expr: 'nervous', L: 'hang', R: 'hang', look: 0.3 }, [-2.4, BY, BZ], { s: 0.82 }); }
  if (f >= 94 && f < 138 || f < 94) { /* le car est derrière la fenêtre : seule Inès y est */ }
  if (f >= 575 && f < 595) A('ines', 3, { expr: 'determined', L: 'reach', R: 'hang', look: 0.9 }, [IX, BY, BZ], { s: 0.85 });
  if (f >= 780 && f < 831) kidsAt([['kidA', 11, 1.8, 'pained', 'hang', 'cheek', undefined, 0.3], ['kidB', 12, 3.0, 'nervous', 'hang', 'hang', undefined, 0.3]]);
  if (f >= 958 && f < 1080) A('ines', 3, { expr: 'squint', L: 'reach', R: 'hang', look: 0.9 }, [IX - 0.1, BY, BZ], { s: 0.85 });
  if (f >= 1207 && f < 1238) { A('ines', 3, { expr: 'grin', L: 'reach', R: 'up', look: 0.9 }, [IX, BY, BZ], { s: 0.85 }); A('yanis', 7, { expr: 'smug', L: 'hip', R: 'hang', look: 0.6 }, [YX + 0.3, BY, BZ], { s: 0.9 }); }
  if (f >= 1462 && f < 1480) [[-4.4, 'kidA', 'pained'], [2.2, 'kidB', 'sly'], [4.4, 'kidC', 'smile'], [0.2, 'ines', 'grin'], [-2.2, 'yanis', 'dazed']].forEach(([x, who, ex], i) => A(who, 40 + i, { expr: ex, L: 'hang', R: 'cheek', look: 0.3 }, [x, BY, BZ], { s: 0.82 }));
  return out;
};
export const fxAt = () => [];
