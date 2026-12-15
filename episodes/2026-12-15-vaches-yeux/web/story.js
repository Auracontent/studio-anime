// « Des yeux peints sur des vaches » (Histoire vraie) — 66,9 s, 30 fps, 2006 images. Cadres calés sur phrases.json (whisper).
// Héros : l'éleveur (chapeau de paille) + le troupeau ; les chercheurs peignent ; le moqueur est le lion (sûr de lui, puis vexé).
// Pas de plant (voir NOTES.md). Objet clé : la croupe aux yeux peints (accroche = dernière image).
import { M as E, frameOn, frameTwo, lerp, ramp, clamp, idle, blinkAt, q, calm, transition, shake, posesAt, hop, run, crane } from '../motion.js';
import { beatMood } from '../moods.js';
export const FPS = 30, TOTAL = 2006, DECK = 0;
export const LOOP = true;
export const SHOTS = [
  ['hook', 0], ['delta', 93], ['lions', 163], ['eleveur', 230], ['mort', 275], ['cherch', 338], ['peint', 404], ['peint2', 453], ['moq1', 490], ['moq2', 524], ['fesses', 548], ['moq3', 582],
  ['serieux', 620], ['tiers', 657], ['yeux', 688], ['croix', 754], ['nu', 808], ['ans', 866], ['board2', 917], ['many', 949],
  ['soir', 1004], ['avance', 1033], ['langue', 1082], ['rentre', 1141], ['regards', 1170], ['choc', 1205],
  ['embus', 1256], ['bond', 1314], ['ami', 1374], ['retourne', 1418], ['fini', 1471], ['renonce', 1509], ['voit', 1536], ['facile', 1577],
  ['demitour', 1634], ['oreilles', 1687], ['pertes', 1721], ['quinze', 1786], ['quatre', 1849], ['six', 1903], ['zero', 1985],
].map(([id, a], i, arr) => ({ id, a, b: (arr[i + 1]?.[1] ?? TOTAL) - 1 }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const inR = (f, a, b) => f >= a && f < b;

// ---------- lumière ----------
export const BEATS = [['accroche', 0], ['decor', 93], ['moqueur', 490], ['montees', 657], ['explication', 1256], ['resultat', 1634]];
export const lightFor = (S, f) => beatMood(BEATS, f, TOTAL, { accroche: 'jour', decor: ['jour', 'soir'], moqueur: 'jour', montees: ['jour', 'soir'], resultat: ['soir', 'dore'] });

// ---------- le lion ----------
const LB = [60.3, 0];
export const lionAt = (f) => {
  const L = (o) => ({ x: 0, z: 0, yaw: 0, crouch: 0, y: 0, ph: 0, walk: 0, face: 'neutral', ears: 0, tailDown: 0, look: 0, nod: 0, pitch: 0, ...o });
  if (inR(f, 150, 235)) { const t = ramp(f, 163, 229); return L({ x: lerp(6.8, 2.8, t), z: 5.4, yaw: Math.PI / 2, crouch: 0.15, ph: (f * 0.034) % 1, walk: 1 }); }
  if (inR(f, 486, 630)) return L({ x: 6, z: 6.5, face: f < 578 ? 'smug' : 'laugh', look: 0.05 * Math.sin(f * 0.08) });
  if (inR(f, 1004, 1141)) { const t = ramp(f, 1004, 1136); return L({ x: 1.2 + 0.25 * Math.sin(f * 0.05), z: lerp(15.5, 6.8, t), crouch: 0.6, ph: (f * 0.026) % 1, walk: f < 1136 ? 1 : 0, face: f < 1060 ? 'neutral' : 'smug' }); }
  if (inR(f, 1141, 1256)) return L({ x: 1.2, z: 6.8, crouch: f < 1205 ? 0.7 : 0.45, face: f < 1205 ? 'smug' : 'shock', tailDown: f < 1205 ? 0 : 1, ears: f < 1205 ? 0 : 0.4 });
  if (inR(f, 1256, 1314)) { const t = ramp(f, 1256, 1313); return L({ x: LB[0], z: lerp(5.3, 3.4, t), crouch: 0.8, ph: (f * 0.02) % 1, walk: 1, face: 'neutral' }); }
  if (inR(f, 1314, 1374)) {
    const u = clamp((f - 1332) / 14), arc = u > 0 && u < 1 ? 1.1 * 4 * u * (1 - u) : 0;
    return L({ x: LB[0], z: f < 1332 ? 3.4 : lerp(3.4, 1.5, E.smooth(u)), crouch: f < 1332 ? 1 : 0.2, y: arc, pitch: f >= 1332 && u < 1 ? -0.45 * Math.sin(u * 3.14) : 0, face: f < 1332 ? 'neutral' : 'smug', walk: 0 });
  }
  if (inR(f, 1509, 1634)) {
    const t = ramp(f, 1611, 1633), face = f < 1530 ? 'neutral' : f < 1565 ? 'shock' : f < 1577 ? 'neutral' : 'smug';
    return L({ x: lerp(60, 61.4, t), z: lerp(4.4, 3.4, t), yaw: lerp(0, -0.6, t), crouch: 0.6, face, look: f < 1577 ? 0 : -0.9 * ramp(f, 1577, 1590) * (1 - t), ears: f < 1565 ? 0 : 0.3, ph: (f * 0.03) % 1, walk: t > 0 ? 1 : 0 });
  }
  if (inR(f, 1634, 1721)) {
    const turn = E.smooth(ramp(f, 1636, 1668)), t = ramp(f, 1664, 1720);
    return L({ x: 0.6, z: lerp(6.2, 11.2, t), yaw: Math.PI * turn, crouch: 0.3, face: 'pained', ears: ramp(f, 1650, 1690), tailDown: 1, ph: (f * 0.03) % 1, walk: t > 0 ? 0.8 : 0 });
  }
  return null;
};

// ---------- états du monde ----------
export const worldAt = (f) => {
  const S = {};
  S.layout = f < 230 ? (f < 93 ? 'paint' : 'herd') : f < 338 ? 'herd' : f < 657 ? 'paint' : f < 866 ? 'three' : f < 1004 ? 'many' : f < 1256 ? 'stare' : f < 1509 ? 'lone' : f < 1634 ? 'duo' : f < 1721 ? 'stare' : f < 1985 ? 'three' : 'paint';
  S.e0L = 1; S.e0R = ramp(f, 6, 62);
  if (S.layout === 'paint' && inR(f, 338, 657)) { S.e1L = ramp(f, 410, 440); S.e1R = ramp(f, 444, 474); }
  // pinceau 3D : peint l'œil droit de la vache 0 (accroche), puis les yeux de la vache 1
  if (f < 90) { const a = f * 0.5, off = (1 - ramp(f, 0, 8)) * 0.45 + ramp(f, 60, 86) * 0.9; S.brush = { p: [0.25 + 0.1 * Math.cos(a) + off, 1.12 + 0.1 * Math.sin(a) + off * 0.5, 0.95 + off * 0.5] }; }
  else if (inR(f, 404, 490)) {
    const second = f >= 442, cx = second ? -2.45 : -2.95, off = ramp(f, 404, 414) < 1 ? (1 - ramp(f, 404, 414)) * 0.7 : ramp(f, 474, 488) * 0.9, a = f * 0.5;
    S.brush = { p: [cx + 0.1 * Math.cos(a) + off, 1.12 + 0.1 * Math.sin(a) + off * 0.5, 0.6 + off * 0.5] };
  }
  S.down = inR(f, 262, 338) ? ramp(f, 268, 290) : 0;
  if (inR(f, 1338, 1380)) S.hop = { i: 0, y: hop(f, 1338, 0.4, 12).dy };
  S.lion = lionAt(f);
  S.sign = f < 866 ? 0 : f < 917 ? 1 : f < 949 ? 2 : f < 1004 ? 3 : 0;
  S.tally = inR(f, 1786, 1985) ? [f >= 1790 ? 1 : 0, f >= 1852 ? 1 : 0, f >= 1906 ? 1 : 0] : null;
  S.t3 = 0;
  return S;
};

// ---------- caméras ----------
const C = (pos, look, fov = 40, o = {}) => ({ pos, look, fov, dist: Math.hypot(pos[0] - look[0], pos[1] - look[1], pos[2] - look[2]), ...o });
const CAM_H = C([0.15, 1.15, 4.2], [0, 1.1, 0.9], 36);                  // accroche et fin : la croupe aux yeux remplit le cadre
const EL = [-1.2, 0, 3.4], EL2 = [3.0, 0, 2.6], EL_P = [1.2, 0, 3.2], C1 = [-1.5, 0, 1.9], C2 = [0.2, 0, 2.4];
const A1 = [56.3, 0, 3.1], A2 = [57.4, 0, 3.0];
const CAMS = [
  { ...CAM_H, f: 0 },
  { ...C([0.5, 2.4, 14], [2, 0.8, 0], 46), f: 93, move: 10 },
  { ...C([4.5, 1.0, 12.5], [4.5, 0.85, 3], 42), f: 163, move: 10 },
  { ...frameOn(EL, { headW: 0.4, yaw: -6, low: 6, frameY: 0.4, head: 1.05 }), f: 230, move: 8 },
  { ...C([4.9, 1.0, 5.2], [4.1, 0.55, 0.6], 46), f: 275, move: 10 },
  { ...C([2.5, 1.5, 9.8], [1.5, 1.0, 1.5], 44), f: 338, move: 10 },
  { ...C([-1.8, 1.35, 5.4], [-2.0, 1.05, 0.7], 38), f: 404, move: 10 },
  { ...C([-2.55, 1.2, 3.4], [-2.7, 1.1, 0.57], 36), f: 453, move: 10 },
  { ...C([6.3, 0.95, 3.4], [6.0, 1.0, 6.5], 40), f: 490, move: 8 },
  { ...C([5.9, 0.92, 3.6], [6.0, 1.0, 6.5], 36), f: 524, move: 8, punch: [536] },
  { ...C([0.5, 0.7, 3.7], [0, 1.15, 0.9], 38), f: 548, move: 6 },
  { ...C([6.1, 1.0, 3.9], [6.0, 1.0, 6.5], 36), f: 582, move: 6, punch: [596] },
  { ...frameTwo(C1, C2, { headW: 0.26, yaw: 4, low: 4 }), f: 620, move: 8 },
  { ...C([0, 3.0, 19], [0, 0.9, 0], 50), f: 657, move: 10 },
  { ...C([-4.3, 1.25, 6.8], [-4.25, 1.0, -0.1], 40), f: 688, move: 10 },
  { ...C([0, 1.25, 6.8], [0, 1.0, -0.1], 40), f: 754, move: 9 },
  { ...C([4.2, 1.25, 6.8], [4.2, 1.0, -0.1], 40), f: 808, move: 9 },
  { ...C([-2.3, 1.7, 12.2], [-2.5, 1.55, 5], 40), f: 866, move: 10 },
  { ...C([-2.3, 1.7, 11.6], [-2.5, 1.55, 5], 40), f: 917, move: 6, punch: [920] },
  { ...C([-3, 5.5, 11], [-1, 0.6, -3], 55), f: 949, move: 12 },
  { ...C([-1.2, 1.0, 10.2], [1.2, 0.8, 13.5], 42), f: 1004, move: 10 },
  { ...C([0.5, 0.8, 2.6], [1.2, 0.95, 5], 38), f: 1033, move: 8 },
  { ...C([0.5, 0.8, 2.6], [1.2, 0.95, 5], 38), f: 1082, move: 8 },
  { ...C([0.5, 1.7, 11.8], [0.2, 1.0, 0], 42), f: 1141, move: 10 },
  { ...C([0.5, 1.45, 10.2], [0.2, 1.05, 0.5], 46), f: 1170, move: 8 },
  { ...C([1.0, 1.0, 3.5], [1.2, 1.0, 6.8], 38), f: 1205, move: 6 },
  { ...C([69.5, 1.8, 2.2], [60, 0.9, 2.2], 54), f: 1256, move: 10 },
  { ...C([66.5, 1.3, 2.0], [60.3, 0.9, 1.9], 46), f: 1314, move: 10 },
  { ...frameTwo(A1, A2, { headW: 0.25, yaw: 0, low: 4 }), f: 1374, move: 8 },
  { ...frameTwo(A1, A2, { headW: 0.27, yaw: 0, low: 6 }), f: 1418, move: 6, punch: [1422] },
  { ...frameOn(A1, { headW: 0.4, yaw: 0, low: 8, frameY: 0.4 }), f: 1471, move: 8 },
  { ...C([60.9, 1.9, 9.8], [60, 0.9, 0.9], 42), f: 1509, move: 10 },
  { ...C([60.1, 1.0, 1.7], [60, 1.0, 4.4], 38), f: 1536, move: 6 },
  { ...C([70, 1.7, 5], [62.5, 0.9, 0.2], 52), f: 1577, move: 12 },
  { ...C([1.8, 1.05, 11.8], [0.5, 0.9, 6.2], 42), f: 1634, move: 10 },
  { ...C([0.9, 0.95, 8.6], [0.6, 1.0, 6.6], 38), f: 1687, move: 8 },
  { ...C([0, 3.2, 18.5], [0, 0.9, 0.5], 52), f: 1721, move: 12 },
  { ...C([4.2, 2.2, 9.6], [4.2, 1.05, 0.4], 40), f: 1786, move: 10 },
  { ...C([0, 2.2, 9.6], [0, 1.05, 0.4], 40), f: 1849, move: 10 },
  { ...C([-4.2, 2.2, 9.6], [-4.2, 1.05, 0.4], 40), f: 1903, move: 10, punch: [1950] },
  { ...CAM_H, f: 1985, cut: true },
];
const TRS = [[1256, 'push', 1], [1634, 'whip', 1], [1985, 'whip', -1]];
const base = (f) => calm(CAMS, f);
export const camAt = (f) => {
  for (const [b, type, dir] of TRS) if (f >= b - 5 && f < b + 5) return transition(type, base(b - 6), base(b + 5), f, b - 5, 10, { dir });
  if (f >= 93 && f < 163) return crane([0, 0.8, -2], f, 93, 70, { from: { r: 34, h: 20, yaw: -30, lookUp: 0 }, to: { r: 12, h: 1.8, yaw: 6, lookUp: 1.0 }, fov: 48 });
  if ((f >= 1033 && f < 1141) || (f >= 1687 && f < 1721)) {   // la caméra précède le lion
    const L = lionAt(f), d = f >= 1687 ? 2.6 : f < 1080 ? 2.7 : lerp(2.7, 2.3, ramp(f, 1080, 1092));
    if (f >= 1687) return C([L.x + 0.3, 0.95, L.z + d], [L.x, 1.0, L.z], 38);
    return C([L.x + 0.5, 0.82, L.z - d], [L.x, 0.95, L.z], 38);
  }
  let c = base(f);
  if (f >= 1205 && f < 1220) c = shake(c, f, 1205, 0.04, 14);
  if (f >= 1338 && f < 1352) c = shake(c, f, 1338, 0.05, 14);
  if (f >= 1536 && f < 1548) c = shake(c, f, 1536, 0.03, 12);
  if (f >= 1903 && f < 1915) c = shake(c, f, 1903, 0.025, 10);
  return c;
};
export const dofAt = (f) => {
  const C_ = camAt(f), id = shotAt(f).id;
  const wide = ['delta', 'lions', 'cherch', 'tiers', 'many', 'soir', 'rentre', 'regards', 'embus', 'facile', 'demitour', 'pertes', 'bond'].includes(id);
  return { focus: C_.dist ?? 5, cinf: wide ? 1 : 3, near: 1.4 };
};

// ---------- effets 3D ----------
export const envAt = (f) => {
  const E_ = { motes: 0.04 };
  E_.smoke = [{ at: [60.3, 0.2, 1.8], f0: 1340, f1: 1372, rate: 6, size: 0.4, rise: 0.3, col: '#d9b88a' },
    { at: [0.6, 0.2, lionAt(1690)?.z ?? 9], f0: 1670, f1: 1721, rate: 3, size: 0.3, rise: 0.2, col: '#d9b88a' }];
  return E_;
};

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.eleveur = { tunic: '#1f9aa8', skin: '#8a5a3a', hat: 'paille', brows: '#1c1412', head: 1.05, legs: 1.0, stout: true, buttons: true, sash: '#f0b020' };
  O.cher1 = { tunic: '#7a3aa8', skin: '#f0c8a0', hair: '#3a2418', mop: 'mop', brows: '#3a2418', head: 1.02, legs: 1.0, cuffs: '#f4ecd8', buttons: true };
  O.cher2 = { tunic: '#d8321f', skin: '#c88a62', hat: 'colonial', brows: '#1c1412', head: 1.0, legs: 1.05, thin: true, moustache: '#2a1a12' };
  O.ami1 = { tunic: '#2f7ae0', skin: '#e8b890', hair: '#1c1412', mop: 'spiky', brows: '#1c1412', head: 1.0, legs: 1.0 };
  O.ami2 = { tunic: '#ff8a30', skin: '#f0c8a0', hat: 'bonnet', hatCol: '#2f7ae0', moustache: '#6a3a1c', brows: '#4a3020', stout: true, head: 1.05, legs: 0.9 };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), tilt: q(I.tilt, 0), headTilt: q(I.headTilt, 0), ...o }; };

export const actorsAt = (f, T) => {
  const out = [];
  const P_ = (who, seed, o, pos, ex = {}) => out.push(R_(T, who, life(f, seed, o), pos, ex));
  // ----- l'éleveur (héros) -----
  if (inR(f, 230, 275)) P_('eleveur', 3, { expr: 'pained', L: 'cross', R: 'cross', look: 0.7 }, EL);
  else if (inR(f, 275, 338)) P_('eleveur', 3, { expr: 'pained', ...posesAt([[275, 'hang', 'hang'], [296, 'head', 'head']], f), look: 0.5 }, EL2);
  else if (inR(f, 338, 657)) P_('eleveur', 3, { expr: f < 490 ? 'determined' : 'stubborn', L: 'cross', R: 'cross', look: -0.6 }, EL_P);
  else if (inR(f, 1141, 1256)) P_('eleveur', 3, { expr: f < 1205 ? 'determined' : 'grin', L: 'push', R: 'push', look: -0.4 }, [3.6, 0, 3.0]);
  else if (inR(f, 1721, 1985)) P_('eleveur', 3, { expr: f < 1900 ? 'pained' : 'proud', L: 'hip', R: 'show', holdR: 'paper', look: 0.3 }, [-2.6, 0, 6.2], { s: 0.9 });
  // ----- chercheurs -----
  const w1 = inR(f, 338, 396) ? run(f, 338, 2.4, 0.8) : null;
  if (inR(f, 338, 404)) {
    const t = ramp(f, 338, 396);
    P_('cher1', 7, { expr: 'smile', L: 'hip', R: 'show', holdR: 'brush', look: -0.5, step: w1 ? w1.step : 0 }, [lerp(2.6, C1[0], t), 0, lerp(2.6, C1[2], t)]);
    P_('cher2', 9, { expr: 'smile', L: 'hip', R: 'show', holdR: 'paper', look: -0.5, step: w1 ? (w1.step + 0.5) % 1 : 0 }, [lerp(5.0, C2[0], t), 0, lerp(3.0, C2[2], t)]);
  } else if (inR(f, 404, 490)) {
    P_('cher1', 7, { expr: 'determined', L: 'hip', R: 'reach', look: -0.9, headTilt: 3 }, C1);
    P_('cher2', 9, { expr: f < 453 ? 'smile' : 'grin', L: 'hip', R: 'show', holdR: 'paper', look: -0.7 }, C2);
  } else if (inR(f, 490, 657) && !inR(f, 548, 582)) {
    const st = f >= 620;
    P_('cher1', 7, { expr: st ? 'stern' : 'smile', L: 'hip', R: 'cross', look: st ? 0.9 : -0.4 }, C1);
    P_('cher2', 9, { expr: st ? 'stern' : 'smile', L: 'cross', R: 'cross', look: st ? 0.9 : -0.4 }, C2);
  }
  // ----- les deux amis (explication) -----
  if (inR(f, 1374, 1509)) {
    const sneak = inR(f, 1374, 1418), t = ramp(f, 1374, 1416);
    P_('ami1', 11, sneak ? { expr: 'sly', L: 'lift', R: 'lift', look: 0.9, step: (t * 5) % 1 } : { expr: f < 1471 ? 'nervous' : 'sly', ...(f < 1471 ? { L: 'hang', R: 'hang' } : { L: 'shrug', R: 'shrug' }), look: 0.8 },
      [lerp(54.6, A1[0], t), 0, A1[2]]);
    const hp = hop(f, 1420, 0.25, 8);
    P_('ami2', 13, { expr: f < 1420 ? 'smile' : f < 1471 ? 'shock' : 'stern', L: 'hip', R: f < 1420 ? 'hip' : 'up', look: f < 1420 ? 0.9 : -0.9 }, A2, { dy: hp.dy, sx: hp.sx, sy: hp.sy });
  }
  return out;
};
export const fxAt = () => [];
