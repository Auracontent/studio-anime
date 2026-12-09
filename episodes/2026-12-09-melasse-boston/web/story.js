// « La vague de mélasse » (Histoire vraie, Boston, North End) — 67,7 s, 30 fps, 2031 images. Cadres calés sur phrases.json (whisper).
// Héros : un garçon au manteau orange (seau). Moqueur : l'entreprise = un patron en haut-de-forme gris. Figurants : voisine, ouvrier, voisins, juge.
// Plant 1 : la peinture marron fraîche sur le joint (583-649, cadre JOINT) -> retour (1154-1198, MÊME cadre : elle se fissure, un rivet saute).
// Plant 2 : le seau du garçon au pied du filet (0-103) -> dernière image : le même seau renversé, même cadre (boucle).
import { M as E, frameOn, frameTwo, clamp, lerp, ramp, idle, blinkAt, q, calm, transition, shake, tremble, posesAt, crowd, crane, hop, run } from '../motion.js';
import { mood, blendMood, beatMood } from '../moods.js';
import { TANK, TR, wallAt, JOINT_TH, JOINT_Y, LEAK_TH, COURT } from './world.js';
export const FPS = 30, TOTAL = 2031, DECK = 0;
export const LOOP = true;
export const SHOTS = [
  ['hook', 0], ['aboston', 104], ['haut', 151], ['litres', 210], ['domine', 278], ['train', 320], ['voisins', 383], ['plaignent', 431], ['patron', 454], ['peint', 527], ['joint', 583],
  ['remplit', 649], ['grince', 678], ['verifie', 732], ['gel', 834], ['doux', 886], ['plein', 922], ['probleme', 997], ['acier', 1015], ['mince', 1044], ['ballon', 1086], ['lacher', 1154],
  ['rivets', 1198], ['vague', 1236], ['maisons', 1329], ['aerien', 1365], ['froid', 1423], ['miel', 1461], ['colle', 1539], ['vingt', 1593], ['accuse', 1657], ['verdict', 1780], ['payer', 1829],
  ['dizaines', 1886], ['chaleur', 1935], ['fin', 1966],
].map(([id, a], i, arr) => ({ id, a, b: (arr[i + 1]?.[1] ?? TOTAL) - 1 }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const at = (id) => SHOTS.find((s) => s.id === id);
const inS = (f, id) => { const s = at(id); return f >= s.a && f <= s.b; };

// ---------- lumière ----------
export const BEATS = [['accroche', 0], ['decor', 104], ['moqueur', 383], ['montees', 649], ['explication', 997], ['resultat', 1198]];
const SEG = [[0, 'jour'], [834, 'froid'], [886, 'jour'], [997, 'explication'], [1198, 'dore'], [1423, 'froid'], [1657, 'jour'], [1886, 'dore']];
export const lightFor = (S, f) => {
  let i = 0; for (let k = 0; k < SEG.length; k++) if (f >= SEG[k][0]) i = k;
  const cur = mood(SEG[i][1]); if (i === 0) return cur;
  const t = ramp(f, SEG[i][0], SEG[i][0] + 16); return t < 1 ? blendMood(SEG[i - 1][1], SEG[i][1], t * t * (3 - 2 * t)) : cur;
};

// ---------- places ----------
const BOY = [0.3, 0, -5.9];                      // le héros au pied du filet (hook et fin)
const KID = [-1.0, 0, -5.6];                     // un autre enfant (figurant)
const VOIS = [-2.4, 0, -5.2];                    // la voisine, devant le joint
const OUVR = [-2.0, 0, -6.6];                    // l'ouvrier qui peint
const PATRON = [2.6, 0, -3.4];                   // l'entreprise
const VALVE = [-5.2, 0, -6.8];
const WJ = wallAt(JOINT_TH, JOINT_Y);
const BUCKET = [1.55, 0, -7.15];
const WZ = (f) => f < 1236 ? null : f < 1329 ? lerp(-8, 3, E.smooth(ramp(f, 1236, 1329)) * 0.6 + 0.4 * ramp(f, 1236, 1329)) : lerp(3, 17, E.smooth(ramp(f, 1329, 1410)));

// ---------- le monde à l'image f ----------
export const worldAt = (f) => {
  const S = { seep: 1, snow: 0, swell: 0, groan: 0, train: 15, noTram: false };
  const sh = shotAt(f).id;
  S.stream = f < 1886;
  S.fill = 1;
  // suintements : visibles au début, cachés sous la peinture, qui reviennent quand le réservoir est plein
  S.seep = f < 583 ? 1 : f < 649 ? lerp(1, 0.18, ramp(f, 583, 640)) : f < 922 ? 0.18 : f < 1154 ? lerp(0.18, 0.4, ramp(f, 922, 1100)) : 0.5;
  if (f >= 1198) S.seep = 0.5 * (1 - ramp(f, 1198, 1240));
  S.paint = f < 527 ? 0 : E.smooth(ramp(f, 527, 580));
  S.crack = f < 1154 ? 0 : ramp(f, 1154, 1186);
  S.pop = f < 1178 ? 0 : ramp(f, 1178, 1204);
  S.rivets = f < 1198 ? 0 : f < 1240 ? ramp(f, 1198, 1240) : 0;
  S.burst = f < 1216 ? 0 : 1; S.noRup = f >= 1886;
  S.groan = (f >= 649 && f < 834) ? (f < 678 ? 0.3 : 1) : f >= 922 && f < 1198 ? ramp(f, 922, 1000) : 0;
  S.swell = f < 922 ? 0 : f < 1198 ? ramp(f, 922, 975) : 0;
  S.water = f >= 732 && f < 834;
  S.snow = f < 834 ? 0 : f < 886 ? ramp(f, 834, 850) : f < 925 ? 1 - ramp(f, 886, 922) : 0;
  S.plates = f >= 997 && f < 1086;
  // train aérien : passe de 320 à 400, puis attend sur le tronçon
  S.train = f < 290 ? -40 : f < 430 ? lerp(-34, 50, ramp(f, 290, 410)) : 15;
  if (f >= 1198) S.train = 15;
  const wz = WZ(f);
  if (wz != null) { S.wave = wz; S.waveH = f < 1329 ? 5.6 : lerp(5.6, 3.2, ramp(f, 1329, 1410)); S.waveW = f < 1329 ? 18 : lerp(18, 36, ramp(f, 1329, 1350)); S.waveStop = f >= 1423; S.flow = wz - 1.5; if (f >= 1410) S.flow = 17; }
  S.crush = f < 1335 ? 0 : E.smooth(ramp(f, 1335, 1372));
  S.tramPush = f < 1312 ? 0 : E.smooth(ramp(f, 1312, 1360));
  S.el = f < 1368 ? 0 : E.smooth(ramp(f, 1368, 1404));
  S.stick = f >= 1423 && f < 1886;
  S.candles = f >= 1593 && f < 1657 ? ramp(f, 1593, 1620) : 0;
  S.dry = f < 1886 ? 0 : ramp(f, 1886, 1990);
  S.bucketTip = f < 1230 ? 0 : f < 1260 ? ramp(f, 1230, 1260) : 1;
  if (f >= 1886) { S.flow = 17; S.stream = false; }
  return S;
};

// ---------- caméras ----------
const HOOK = { pos: [0.0, 1.7, 0.3], look: [1.0, 1.8, -8.0], fov: 50, dist: 8.5, roll: 3 };
const JOINTCAM = { pos: [-2.0, 2.9, -0.6], look: [-2.07, 2.5, -8.3], fov: 44, dist: 7.7 };
const CRANE = (f) => crane([0.6, 1.2, -6], f, 104, 46, { from: { r: 7, h: 1.6, yaw: 8, lookUp: 1.2 }, to: { r: 40, h: 14, yaw: -22, lookUp: 6 }, fov: 46 });
const CAMS = [
  { f: 0, ...HOOK },
  { f: 151, pos: [-3, 1.5, 9.5], look: [0, 6.5, -12], fov: 52, dist: 20, move: 14, roll: -2 },
  { f: 210, pos: [0, 1.6, 0.5], look: [0, 10.8, -8], fov: 50, dist: 12, move: 12 },
  { f: 278, pos: [9, 1.4, 12], look: [-1, 8, -9], fov: 52, dist: 20, move: 14, roll: 3 },
  { f: 320, pos: [-3.5, 2.2, 5], look: [-10, 7.4, -2], fov: 48, dist: 12, move: 12 },
  { f: 383, ...frameOn(VOIS, { headW: 0.36, yaw: 18, low: 8 }), move: 10 },
  { f: 431, ...frameTwo(VOIS, [-0.5, 0, -5.0], { headW: 0.26, yaw: 10, low: 6 }), move: 8 },
  { f: 454, ...frameOn(PATRON, { headW: 0.4, yaw: -14, low: 16 }), move: 8, punch: [480] },
  { f: 527, ...frameTwo(OUVR, [0.6, 0, -4.4], { headW: 0.24, yaw: 14, low: 6 }), move: 10 },
  { f: 583, ...JOINTCAM, move: 10 },
  { f: 649, ...frameOn(VALVE, { headW: 0.34, yaw: 20, low: 6 }), move: 10 },
  { f: 678, pos: [0, 1.3, 3.5], look: [0, 7.5, -10], fov: 56, dist: 15, move: 8, roll: -3 },
  { f: 732, ...frameTwo([2.0, 0, -2.4], [4.6, 0, -2.6], { headW: 0.26, yaw: -8, low: 6 }), move: 12 },
  { f: 834, ...frameOn([0.6, 0, -2.4], { headW: 0.34, yaw: 10, low: 4, s: 0.85, head: 1.1 }), move: 10 },
  { f: 886, ...frameOn([0.6, 0, -2.4], { headW: 0.4, yaw: -8, low: 4, s: 0.85, head: 1.1 }), move: 6, punch: [900] },
  { f: 922, pos: [3, 1.5, 3.5], look: [0, 6.5, -10], fov: 58, dist: 15, move: 12, roll: 3 },
  { f: 997, ...frameOn([-2.7, 0, 5.4], { headW: 0.34, yaw: 14, low: 6, s: 0.85, head: 1.1 }), move: 10 },
  { f: 1015, pos: [1.0, 2.4, 12.5], look: [-0.6, 1.8, 5.6], fov: 48, dist: 7.6, move: 10 },
  { f: 1044, pos: [2.4, 2.2, 10.4], look: [0.6, 1.8, 5.6], fov: 40, dist: 5, move: 8, punch: [1050] },
  { f: 1086, ...frameOn([0.2, 0, 4.4], { headW: 0.36, yaw: 6, low: 6, s: 0.85, head: 1.1 }), move: 10 },
  { f: 1154, ...JOINTCAM, move: 6 },
  { f: 1198, pos: [0, 2.2, 3.4], look: [0, 6.2, -10], fov: 58, dist: 15, move: 4, roll: 4 },
  { f: 1329, pos: [2, 3.0, 17], look: [10, 2.8, 6], fov: 52, dist: 14, move: 14, roll: 3 },
  { f: 1365, pos: [-1, 3.6, 25], look: [-10, 7, 12], fov: 52, dist: 17, move: 10, roll: -3 },
  { f: 1423, ...frameOn([2.0, 0, 16.0], { headW: 0.36, yaw: -8, low: 6 }), move: 10 },
  { f: 1461, pos: [3.0, 1.0, 22], look: [3.0, 0.6, 17], fov: 40, dist: 5, move: 10 },
  { f: 1539, ...frameOn([-2.6, 0, 14.2], { headW: 0.34, yaw: 10, low: 6 }), move: 10 },
  { f: 1593, pos: [0, 4.0, 28], look: [0, 0.6, 19], fov: 44, dist: 10, move: 12, roll: 2 },
  { f: 1657, ...frameOn([COURT[0] + 0.4, 0, -0.8], { headW: 0.4, yaw: -8, low: 14 }), move: 6, cut: true, punch: [1700] },
  { f: 1700, ...frameOn([COURT[0] + 0.4, 0, -0.8], { headW: 0.46, yaw: -12, low: 10 }), move: 8 },
  { f: 1780, ...frameOn([COURT[0], 0, -3.1], { headW: 0.4, yaw: 6, low: 12 }), move: 6, cut: true },
  { f: 1806, ...frameOn([COURT[0] + 0.4, 0, -0.8], { headW: 0.6, yaw: -8, low: 4, frameY: 0.42 }), move: 6, punch: [1810] },
  { f: 1829, ...frameTwo([COURT[0], 0, -3.1], [COURT[0] + 0.4, 0, -0.8], { headW: 0.24, yaw: 4, low: 8 }), move: 8 },
  { f: 1886, pos: [-3, 2.4, 2], look: [0.8, 3.0, -9], fov: 54, dist: 12, move: 10, cut: true },
  { f: 1935, ...frameOn(BOY, { headW: 0.34, yaw: 6, low: 4, s: 0.85, head: 1.1 }), move: 10 },
  { f: 1966, ...HOOK, move: 12 },
];
const base = (f) => inS(f, 'aboston') ? CRANE(f) : f >= 1236 && f < 1329 ? vagueCam(f) : calm(CAMS, f);
const vagueCam = (f) => { const wz = WZ(f); return { pos: [3.2, 2.2, Math.min(wz + 15, 30)], look: [0, 3.2, wz + 1], fov: 54, dist: 14, roll: -3 }; };
const TRS = [[320, 'whip', 1], [1154, 'push', 1], [1236, 'push', 1], [151, 'push', 1], [383, 'whip', 1], [527, 'whip', 1], [1329, 'whip', 1], [1423, 'push', 1], [1657, 'whip', 1], [1886, 'whip', -1]];
export const camAt = (f) => {
  for (const [b, type, dir] of TRS) if (f >= b - 5 && f < b + 5) return transition(type, base(b - 6), base(b + 5), f, b - 5, 10, { dir });
  let c = base(f);
  if (f >= 1198 && f < 1208) c = { ...c, flash: 0.9 * (1 - ramp(f, 1198, 1208)) };
  if (f >= 1198 && f < 1240) c = shake(c, f, 1198, 0.07, 40);
  if (f >= 678 && f < 732) c = shake(c, f, 678, 0.03, 54);
  if (f >= 1806 && f < 1830) c = shake(c, f, 1806, 0.05, 12);
  if (f >= 1780 && f < 1790) c = shake(c, f, 1780, 0.06, 10);
  return c;
};
export const dofAt = (f) => { const C = camAt(f); const d = C.dist ?? 6; const id = shotAt(f).id;
  return { focus: d, cinf: ['aboston', 'haut', 'litres', 'domine', 'train', 'vague', 'maisons', 'aerien', 'rivets', 'grince', 'plein', 'vingt'].includes(id) ? 0 : 3 }; };

// ---------- effets 3D ----------
export const envAt = (f) => {
  const E_ = { motes: 0.04, wind: [0.4, 0.1] };
  if (f >= 800 && f < 925) E_.snow = f < 886 ? 0.7 : 0.7 * (1 - ramp(f, 886, 915));
  if (f >= 1198 && f < 1440) { E_.spray = [{ at: [0, 4, -8], f0: 1204, n: 40, power: 1.6, col: '#5a2a12' }, { at: [0, 1, 6], f0: 1296, n: 30, power: 1.2, col: '#5a2a12' }, { at: [10, 2, 8], f0: 1340, n: 36, power: 1.4, col: '#7a6a5a' }, { at: [-10, 7, 11], f0: 1370, n: 40, power: 1.6, col: '#8a8a94' }]; }
  if (f >= 1198 && f < 1240) E_.sparks = [{ at: [0, 5, -8], f0: 1198, f1: 1236, rate: 1.5, col: '#ffd070', speed: 4, size: 0.1 }];
  if (f >= 1935) E_.smoke = [{ at: [0.5, 0.3, -5], f0: 1935, f1: 2031, rate: 0.5, col: '#b08a4a', size: 1.6, rise: 1.2 }];
  if (f >= 1423 && f < 1593) E_.smoke = [{ at: [2.0, 2.2, 16], f0: 1423, f1: 1470, rate: 0.35, col: '#f2f6ff', size: 0.5, rise: 0.5 }];
  if (f >= 886 && f < 922) E_.beams = [{ at: [8, 14, 8], yaw: 3.6, pitch: 0.6, len: 26, r: 5, col: '#ffe8a0', a: 0.3 }];
  return E_;
};

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.gamin = { tunic: '#f07a28', skin: '#f0c8a0', hat: 'chauff', hatCol: '#6a4a38', brows: '#3a2418', head: 1.12, legs: 0.85, buttons: true, belt: '#3a2a22' };
  O.gamin2 = { tunic: '#2f8fb8', skin: '#e0b088', hair: '#3a2418', mop: 'spiky', brows: '#2a1a12', head: 1.08, legs: 0.85, thin: true };
  O.patron = { tunic: '#444a58', skin: '#e8b890', hat: 'tophat', hatCol: '#5a5f6c', moustache: '#2b211c', brows: '#2b211c', lapels: '#c8a448', buttons: true, sash: '#e8c05a', stout: true, head: 1.05, legs: 0.92, medals: 2 };
  O.voisine = { tunic: '#8a4ab8', skin: '#e8c0a0', hat: 'foulard', hatCol: '#e8a838', brows: '#4a2a1a', apron: '#f4eadc', stout: true, head: 1.05 };
  O.ouvrier = { tunic: '#2f6fa0', skin: '#c8905c', hat: 'chauff', hatCol: '#3a3a44', moustache: '#2a1a12', brows: '#2a1a12', apron: '#8a6a4a', head: 1.04, belt: true };
  O.juge = { tunic: '#1c1a24', skin: '#e8c0a0', hat: 'perruque', hatCol: '#efe8dc', lapels: '#b02a2a', brows: '#7a746c', stout: true, head: 1.06, buttons: true };
  O.n1 = { tunic: '#d8365a', skin: '#a8714a', hat: 'foulard', hatCol: '#e8742a', brows: '#1c1412', head: 1.05 };
  O.n2 = { tunic: '#2f8f9a', skin: '#f0c8a0', hair: '#1c1412', mop: 'quiff', brows: '#1c1412', thin: true, head: 1.02 };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), tilt: q(I.tilt, 0), headTilt: q(I.headTilt, 0), ...o }; };

export const actorsAt = (f, T) => {
  const out = [];
  const push = (who, o, pos, ex = {}, seed = 3) => out.push(R_(T, who, life(f, seed, o), pos, { s: 0.92, ground: pos[1], ...ex }));
  const GA = (o, pos = BOY, ex = {}) => push('gamin', { look: 0.5, ...o }, pos, { s: 0.85, ...ex }, 3);
  const PA = (o, pos = PATRON, ex = {}) => push('patron', { look: -0.5, ...o }, pos, ex, 7);
  const VO = (o, pos = VOIS, ex = {}) => push('voisine', { look: 0.5, ...o }, pos, ex, 5);
  const OU = (o, pos = OUVR, ex = {}) => push('ouvrier', { look: 0.4, ...o }, pos, ex, 9);
  const sh = shotAt(f).id;

  // 0-103 accroche : le filet de mélasse tombe dans le seau, le garçon (réaction) regarde, un autre enfant ravi
  if (sh === 'hook') {
    GA({ expr: f < 40 ? 'shock' : 'grin', L: 'hip', ...posesAt([[0, 'hip', 'point'], [60, 'hip', 'show']], f), look: 0.8 }, BOY, { dy: Math.abs(Math.sin(f * 0.35)) * 0.01 });
    push('gamin2', { expr: 'laugh', L: 'up', R: 'hip', look: 0.8 }, KID, { s: 0.8, dy: Math.abs(Math.sin(f * 0.4 + 1)) * 0.02 }, 11);
  }
  // 104-150 grue : on découvre le réservoir ; le garçon reste au pied, petit
  if (sh === 'aboston') GA({ expr: 'shock', L: 'up', R: 'up', look: 0.8 }, BOY);
  if (sh === 'haut') GA({ expr: 'shock', L: 'hip', R: 'point', look: 0.9, headTilt: -3 }, [1.4, 0, 2.5]);
  if (sh === 'litres') GA({ expr: 'shock', L: 'head', R: 'head', look: 0.9 }, [0.2, 0, -1.0]);
  if (sh === 'domine') GA({ expr: 'squint', L: 'hip', R: 'point', look: 0.9 }, [3.0, 0, 6.5]);
  // 320-382 le train aérien passe
  if (sh === 'train') GA({ expr: 'grin', L: 'up', R: 'wave', look: -0.9 }, [-4.0, 0, 3.0]);
  // 383-430 les voisins voient la mélasse suinter
  if (sh === 'voisins') VO({ expr: 'pained', L: 'hip', R: 'point', look: -0.7, headTilt: 3 });
  if (sh === 'plaignent') {
    VO({ expr: 'stern', L: 'fist', R: 'hip', look: 0.8 }, [-1.7, 0, -5.2]);
    push('ouvrier', { expr: 'stubborn', L: 'fist', R: 'fist', look: -0.6 }, [-0.1, 0, -4.9], { s: 0.92 }, 13);
  }
  // 454-526 l'entreprise ne répare rien
  if (sh === 'patron') PA({ expr: f < 500 ? 'smug' : 'sly', ...posesAt([[454, 'cross', 'cross'], [478, 'shrug', 'shrug']], f), look: -0.6, headTilt: 5 });
  // 527-582 elle repeint le réservoir (l'ouvrier peint, le patron regarde, bras croisés)
  if (sh === 'peint') {
    OU({ expr: 'determined', L: 'hip', R: f % 22 < 11 ? 'up' : 'reach', holdR: 'brush', look: -0.2 }, OUVR);
    PA({ expr: 'smug', L: 'cross', R: 'cross', look: -0.6 }, [0.6, 0, -4.4]);
  }
  // 583-648 le joint peint : le plant (cadre JOINT) ; l'ouvrier range son pinceau, passe devant, content
  if (sh === 'joint') { /* gros plan sur la paroi : personne devant */ }
  // 649-677 : on remplit : l'ouvrier tourne la vanne
  if (sh === 'remplit') OU({ expr: 'determined', L: 'reach', R: f % 16 < 8 ? 'up' : 'reach', look: -0.7, step: q((f * 0.05) % 1, 2) }, VALVE);
  if (sh === 'grince') { GA({ expr: 'nervous', L: 'head', R: 'head', look: 0.9 }, [-1.6, 0, 1.4], tremble(f, 0.01, 5)); }
  // 732-833 : personne n'a vérifié à l'eau : le seau d'eau reste là, l'ouvrier hausse les épaules, le patron désigne la pompe
  if (sh === 'verifie') {
    OU({ expr: 'nervous', L: 'shrug', R: 'shrug', look: 0.8 }, [2.0, 0, -2.4]);
    PA({ expr: 'smug', L: 'hip', R: f < 790 ? 'cross' : 'point', look: -0.4 }, [4.6, 0, -2.6]);
  }
  // 834-885 gel : le garçon grelotte, thermomètre ; 886-921 doux : il sourit
  if (sh === 'gel') GA({ expr: 'nervous', L: 'cross', R: 'show', holdR: 'thermo', look: 0.8 }, [0.6, 0, -2.4], tremble(f, 0.014, 3));
  if (sh === 'doux') GA({ expr: f < 905 ? 'shock' : 'grin', L: 'hip', R: 'show', holdR: 'thermo', look: 0.8 }, [0.6, 0, -2.4], f >= 905 ? { dy: Math.abs(Math.sin(f * 0.4)) * 0.03 } : {});
  if (sh === 'plein') { GA({ expr: 'nervous', L: 'head', R: 'head', look: 0.9 }, [-2.0, 0, 1.6], tremble(f, 0.012, 4)); }
  // 997-1085 explication : le garçon montre les plaques
  if (sh === 'probleme') GA({ expr: 'determined', L: 'hip', R: 'point', look: 0.7 }, [-2.7, 0, 5.4]);
  if (sh === 'acier') GA({ expr: 'determined', L: 'hip', R: 'point', look: 0.7 }, [-2.7, 0, 5.4]);
  if (sh === 'mince') GA({ expr: 'grin', L: 'point', R: 'hip', look: 0.7 }, [-2.7, 0, 5.4]);
  // 1086-1153 le ballon qu'on gonfle
  if (sh === 'ballon') GA({ expr: f < 1140 ? 'determined' : 'nervous', L: 'hip', R: 'show', holdR: 'ballon', look: 0.8 }, [0.2, 0, 4.4], f >= 1130 ? tremble(f, 0.01, 2) : {});
  // 1154-1197 le joint se fissure (cadre JOINT, personne devant)
  // 1198-1235 les rivets partent : le garçon et l'autre enfant filent
  if (sh === 'rivets') { GA({ expr: 'shock', L: 'flail', R: 'flail', wv: f * 0.3, look: 0.9, run: true }, [lerp(0.3, 1.0, ramp(f, 1198, 1236)), 0, lerp(-3.0, 1.5, ramp(f, 1198, 1236))], { ...run(f, 1198, 3.2, 1.1) }); }
  // 1236-1328 la vague dévale la rue : le garçon court devant elle
  if (sh === 'vague') { const wz = WZ(f); GA({ expr: 'shock', L: 'flail', R: 'flail', wv: f * 0.3, look: 0.9, run: true }, [0.3, 0, wz + 6.5], { ...run(f, 1236, 3.2, 1.1) });
    push('gamin2', { expr: 'shock', L: 'flail', R: 'flail', wv: f * 0.3 + 1, look: 0.9, run: true }, [-1.6, 0, wz + 8.5], { s: 0.8, ...run(f, 1240, 3.2, 1.1) }, 11); }
  if (sh === 'maisons') GA({ expr: 'shock', L: 'head', R: 'head', look: 0.9 }, [-3.0, 0, 21], tremble(f, 0.01, 2));
  if (sh === 'aerien') GA({ expr: 'shock', L: 'head', R: 'head', look: 0.9 }, [-3.0, 0, 21], tremble(f, 0.01, 2));
  // 1423-1592 froid, miel, colle : l'ouvrier pris dans la mélasse, un voisin collé
  if (sh === 'froid') OU({ expr: 'pained', L: 'reach', R: 'reach', look: 0.5 }, [2.0, -0.12, 16.0], tremble(f, 0.008, 6));
  if (sh === 'miel') OU({ expr: 'pained', L: 'reach', R: 'reach', look: 0.5 }, [3.0, -0.12, 17.0], tremble(f, 0.006, 6));
  if (sh === 'colle') push('n2', { expr: 'pained', L: 'reach', R: 'head', look: 0.5 }, [-2.6, -0.1, 14.2], { s: 0.92, ...tremble(f, 0.01, 8) }, 14);
  // 1593-1656 vingt et une personnes : le garçon enlève sa casquette devant les bougies
  if (sh === 'vingt') { GA({ expr: 'pained', L: 'hip', R: 'cross', look: 0.2, headTilt: 8 }, [-4.2, 0, 22.5]); push('voisine', { expr: 'pained', L: 'cross', R: 'cross', look: 0.2, headTilt: 6 }, [3.8, 0, 23], { s: 0.92 }, 5); }
  // tribunal
  const C0 = COURT[0];
  if (sh === 'accuse') { PA({ expr: f < 1700 ? 'smug' : 'determined', ...posesAt([[1657, 'hip', 'point'], [1700, 'hip', 'show']], f), holdR: f >= 1700 ? 'paper' : undefined, look: 0.4 }, [C0 + 0.4, 0, -0.8], f > 1740 ? { dy: Math.abs(Math.sin(f * 0.5)) * 0.015 } : {});
    push('juge', { expr: 'deadpan', L: 'hip', R: 'hip', look: 0 }, [C0, 0, -3.1], { s: 0.92 }, 2); }
  if (sh === 'verdict') {
    push('juge', { expr: 'stern', L: 'hip', ...posesAt([[1780, 'hip', 'up'], [1796, 'hip', 'fist']], f), look: 0 }, [C0, 0, -3.1], { s: 0.92, ...(f >= 1796 && f < 1812 ? { dy: -0.02 } : {}) }, 2);
    PA({ expr: f < 1806 ? 'smug' : 'shock', L: 'hip', R: 'hip', look: 0.2 }, [C0 + 0.4, 0, -0.8], f >= 1806 ? tremble(f, 0.012, 3) : {}); }
  if (sh === 'payer') {
    push('juge', { expr: 'stern', L: 'hip', R: 'point', look: 0 }, [C0, 0, -3.1], { s: 0.92 }, 2);
    PA({ expr: 'dazed', L: 'show', R: 'hip', holdL: 'coin', look: 0.3 }, [C0 + 0.4, 0, -0.8], tremble(f, 0.01, 3)); }
  // 1886-2030 : la rue des années plus tard, le garçon (adulte-ish : même tenue) renifle ; retour au seau renversé
  if (sh === 'dizaines') GA({ expr: 'deadpan', L: 'hip', R: 'hip', look: 0.4 }, [-3.5, 0, 0.5]);
  if (sh === 'chaleur') GA({ expr: 'squint', L: 'cheek', R: 'hip', look: 0.4 }, BOY);
  if (sh === 'fin') GA({ expr: 'squint', L: 'cheek', R: 'hip', look: 0.7 }, BOY);
  return out;
};
export const fxAt = (f, T) => [];
