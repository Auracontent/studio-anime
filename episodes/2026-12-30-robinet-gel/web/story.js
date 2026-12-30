// « Elle laisse couler le robinet toute la nuit » (Vie quotidienne, chalet en hiver) — 55,1 s, 30 fps, 1653 images. Cadres calés sur phrases.json (whisper).
// Monde : web/world.js (cuisine de chalet, deux éviers : Clara à gauche, Gaspard à droite ; fenêtre sur la neige, thermomètre entre les deux).
// Héroïne : Clara (12 ans, doudoune turquoise, bonnet jaune). Moqueur : Gaspard, l'oncle (pull rouge, barbe), dans le même chalet.
// Plant : le placard sous l'évier que Clara ouvre (264-331, gros plan) -> retour (1216-1314 chaleur dans le placard ouvert ; 1510-1552 même cadrage sur le placard fermé de Gaspard).
// Boucle : le dernier plan reprend le cadre de l'image 0 sur le robinet de Clara.
import { M as E, frameOn, frameTwo, lerp, ramp, clamp, idle, blinkAt, q, shake, posesAt, calm, transition } from '../motion.js';
import { beatMood } from '../moods.js';
import { PC, PG, ZC, ZK, FRONT, CTOP, TH, BX } from './world.js';
export const FPS = 30, TOTAL = 1653, DECK = 0;
export const LOOP = true;
export const CHAR3 = true;
export const SHOTS = [
  ['hook', 0], ['clara', 85], ['salle', 140], ['therm', 190], ['plant', 264], ['oncle', 331], ['sarcasme', 382], ['seau', 447], ['facture', 519], ['thermo', 587], ['pari', 635],
  ['fauteuil', 726], ['vent', 808], ['craque', 861], ['mord', 886], ['ignore', 963], ['eau', 989], ['glace', 1050], ['riviere', 1115], ['placard', 1216], ['matin', 1314], ['goutte', 1341],
  ['tuyau', 1411], ['partout', 1480], ['ferme', 1508], ['bouilloire', 1552], ['boucle', 1632],
].map(([id, a], i, arr) => ({ id, a, b: (arr[i + 1]?.[1] ?? TOTAL) - 1 }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const inR = (f, a, b) => f >= a && f < b;
const sm = (f, a, b) => E.smooth(ramp(f, a, b));

// ---------- lumière : lampe chaude (accroche, décor, moqueur), soir -> nuit pendant les montées, bleu lumineux pour l'explication, doré au matin ----------
export const BEATS = [['accroche', 0], ['decor', 85], ['moqueur', 331], ['montees', 447], ['explication', 963], ['resultat', 1314], ['fin', 1632]];
export const lightFor = (S, f) => beatMood(BEATS, f, TOTAL, { accroche: 'dore', decor: 'lampe', moqueur: 'lampe', montees: ['lampe', 'nuit'], explication: 'explication', resultat: 'dore', fin: 'dore' });

// ---------- le monde ----------
export const worldAt = (f) => {
  const S = {
    strm: f < 1314 ? 1 : f < 1552 ? 0.22 : lerp(0.22, 0.95, sm(f, 1552, 1580)),
    dC: sm(f, 270, 300),
    th: f < 587 ? 0.375 : lerp(0.375, 0.12, sm(f, 587, 640)),
    frost: f < 587 ? 0.05 : Math.min(0.9, 0.05 + 0.85 * sm(f, 587, 1000)),
    wind: inR(f, 808, 861) ? 1 : inR(f, 861, 943) ? 0.7 : 0.15,
    bk: ramp(f, 447, 480), fact: ramp(f, 519, 545), cr: ramp(f, 640, 664), ch: f < 1314 ? ramp(f, 726, 768) : 1 - sm(f, 1320, 1345),
    ice: f < 587 ? 0 : lerp(0, 1, sm(f, 587, 1200)),
    flow: inR(f, 989, 1314) ? 1 : 0, heat: f < 1216 ? 0 : f < 1314 ? sm(f, 1216, 1240) : 0,
    burst: f < 1432 ? 0 : f < 1520 ? sm(f, 1432, 1446) : lerp(1, 0.3, sm(f, 1520, 1560)), pud: f < 1440 ? 0 : sm(f, 1440, 1570),
    ket: ramp(f, 1552, 1572), ketUp: ramp(f, 1628, 1646),
  };
  S.rat = S.burst; if (f >= 1580) S.burst = 0.25 * (1 - sm(f, 1580, 1600));
  if (inR(f, 1115, 1196)) S.bub = { s: 0.9, pop: f < 1128 ? E.back(ramp(f, 1115, 1128)) : 1, t: ramp(f, 1128, 1190) };
  return S;
};

// ---------- caméras ----------
const mk = (pos, look, fov = 40, roll = 0, extra = {}) => ({ pos, look, fov, dist: Math.hypot(look[0] - pos[0], look[1] - pos[1], look[2] - pos[2]), roll, ...extra });
const CL = [-0.8, 0, ZK], GA = [0.85, 0, ZK], GB = [1.25, 0, ZK], GC = [0.62, 0, -0.62];
const SL = 0.82, SG = 1.02;
const hookCam = () => mk([PC + 0.03, 1.38, ZC + 0.9], [PC, 1.07, ZC], 42);
const cabCam = (cx) => mk([cx + 0.85, 1.3, 2.2], [cx + 0.3, 0.75, ZC], 50);
const CAMS = [
  { f: 0, ...hookCam() },
  { f: 85, ...frameOn(CL, { headW: 0.36, s: SL, yaw: 10, frameY: 0.45 }), move: 8 },
  { f: 140, ...mk([-0.9, 1.7, 2.7], [-0.85, 1.7, -2.5], 52), move: 10 },
  { f: 190, ...frameTwo(CL, GA, { headW: 0.2, s: 0.92, frameY: 0.45, yaw: 0 }), move: 8 },
  { f: 264, ...cabCam(PC), move: 8 },
  { f: 331, ...frameOn(GA, { headW: 0.36, s: SG, yaw: -8, frameY: 0.45 }), move: 8 },
  { f: 382, ...frameOn(GA, { headW: 0.55, s: SG, yaw: -6, low: 6, frameY: 0.46 }), move: 7, punch: [405, 425] },
  { f: 447, ...mk([PG - 0.5, 1.5, ZC + 1.9], [PG - 0.1, 0.95, ZC], 46), move: 8 },
  { f: 519, ...mk([PG + 0.1, 1.45, ZC + 1.65], [PG, 1.05, ZC + 0.06], 38), move: 8 },
  { f: 587, ...mk([TH + 0.3, 1.35, ZC + 1.65], [TH, 1.35, ZC], 40), move: 8 },
  { f: 635, ...frameOn(GA, { headW: 0.4, s: SG, yaw: 8, low: 6, dutch: 4, frameY: 0.45 }), move: 8 },
  { f: 726, ...mk([0.3, 1.5, 2.9], [0.1, 1.0, -1.2], 54), move: 10 },
  { f: 808, ...mk([-0.4, 1.6, -1.2], [-0.65, 1.65, -4.5], 48, 0.03), move: 8 },
  { f: 861, ...mk([0.3, 1.5, 2.9], [0.1, 1.0, -1.2], 54, -0.04), move: 6 },
  { f: 886, ...frameOn(CL, { headW: 0.6, s: SL, yaw: 8, frameY: 0.46 }), move: 6, punch: [905] },
  { f: 963, ...frameOn(GC, { headW: 0.36, s: SG, yaw: -4, low: 10, frameY: 0.45, sit: true }), move: 12 },
  { f: 989, ...mk([PC + 0.35, 1.2, ZC + 2.3], [PC + 0.0, 0.85, ZC], 52), move: 8 },
  { f: 1050, ...mk([PG - 0.1, 1.75, ZC + 0.95], [PG, 1.0, ZC + 0.0], 42), move: 8 },
  { f: 1115, ...mk([BX, 3.0, 7.5], [BX, 3.0, 0], 40), move: 6, cut: true },
  { f: 1216, ...cabCam(PC), move: 10, cut: true },
  { f: 1314, ...hookCam(), move: 8 },
  { f: 1411, ...mk([PG - 0.4, 1.4, 3.4], [PG - 0.3, 0.95, ZC], 50), move: 8 },
  { f: 1480, ...mk([PG - 0.3, 1.7, 3.2], [PG - 0.1, 0.5, -1.2], 58), move: 8 },
  { f: 1508, ...cabCam(PG), move: 6, punch: [1520] },
  { f: 1552, ...frameTwo([-1.0, 0, ZK], [-0.15, 0, ZK], { headW: 0.26, s: 0.95, frameY: 0.45, yaw: 10 }), move: 10 },
  { f: 1632, ...hookCam(), move: 8 },
];
const TRS = [[1115, 'whip', 1], [1216, 'whip', -1]];
export const camAt = (f) => {
  for (const [b, type, dir] of TRS) if (f >= b - 5 && f < b + 5) return transition(type, calm(CAMS, b - 6), calm(CAMS, b + 4), f, b - 5, 10, { dir });
  let c = calm(CAMS, f);
  if (f >= 861 && f < 886) c = shake(c, f, 861, 0.015, 24);
  if (f >= 1432 && f < 1450) c = shake(c, f, 1432, 0.03, 18);
  return c;
};
export const dofAt = (f) => { const C = camAt(f); const wide = ['salle', 'fauteuil', 'craque', 'eau', 'partout'].includes(shotAt(f).id); return { focus: C.dist ?? 5, cinf: wide ? 0.5 : 2, near: 1.2 }; };

// ---------- effets 3D ----------
export const envAt = (f) => ({ motes: 0.04 });

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.clara = { tunic: '#25b5ae', skin: '#f4c9a4', hair: '#6a3a1e', mop: 'mop', cap: '#f4d03a', brows: '#4a2a14', buttons: true, scarf: '#e8433a', head: 1.12, legs: 0.9 };
  O.gaspard = { tunic: '#d8302a', skin: '#e3b088', hair: '#3a2214', mop: 'quiff', beard: '#3a2214', brows: '#2a1a12', buttons: true, belt: true, stout: true, head: 1.0, legs: 0.95 };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I_ = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I_.bob, 3), tilt: q(I_.tilt, 0), headTilt: q(I_.headTilt, 0), ...o }; };
const talk = (f, a, b) => (f >= a && f < b ? { talk: true } : {});
const face = (dx, dz) => Math.atan2(dx, dz);

export const actorsAt = (f, T) => {
  const out = [];
  const A = (who, seed, o, pos, ex = {}) => out.push(R_(T, who, life(f, seed, o), pos, { ground: pos[1] || DECK, ...ex }));
  // ---- Clara : calme, inquiète avant l'explication, fière au matin
  const lx = f < 886 ? 'determined' : f < 963 ? 'nervous' : f < 1314 ? 'determined' : f < 1632 ? 'proud' : 'grin';
  const lp = [[0, 'hip', 'hip'], [264, 'reach', 'hip'], [305, 'hip', 'hip'], [886, 'belly', 'belly'], [963, 'cross', 'cross'], [1314, 'hip', 'hip'], [1552, 'cross', 'hip']];
  const cx = f < 255 ? CL[0] : f < 331 ? -0.95 : f < 1216 ? CL[0] : f < 1314 ? -0.95 : f < 1552 ? CL[0] : lerp(CL[0], -1.0, sm(f, 1552, 1572));
  A('clara', 21, { expr: lx, ...posesAt(lp, f), look: 0.45, headTilt: f >= 1632 ? 4 : 0 }, [cx, 0, ZK], { s: SL, yaw: face(0.35, 1) });
  // ---- Gaspard : debout près du thermomètre, puis à son évier, puis dans le fauteuil
  const gx = f < 447 ? GA[0] : f < 635 ? lerp(GA[0], GB[0], sm(f, 447, 470)) : f < 700 ? GB[0] : f < 726 ? lerp(GB[0], GA[0], sm(f, 700, 726)) : f < 1314 ? 0 : f < 1411 ? 0.2 : f < 1480 ? lerp(0.2, 1.2, sm(f, 1411, 1432)) : f < 1508 ? 2.2 : f < 1552 ? lerp(2.2, 2.85, sm(f, 1508, 1520)) : lerp(2.85, -0.15, sm(f, 1552, 1600));
  const seated = inR(f, 766, 1314);
  const gx2 = seated ? GC[0] : gx, gz = seated ? GC[2] : ZK;
  const gex = f < 331 ? 'deadpan' : f < 382 ? 'suspicious' : f < 447 ? 'smug' : f < 587 ? 'sly' : f < 726 ? 'laugh' : f < 1216 ? 'smug' : f < 1314 ? 'squint' : f < 1411 ? 'sly' : f < 1508 ? 'shock' : f < 1552 ? 'dazed' : 'stubborn';
  let gp = posesAt([[0, 'cross', 'cross'], [382, 'hip', 'point'], [447, 'hip', 'hip'], [519, 'hip', 'hip'], [587, 'cross', 'cross'], [635, 'hip', 'show'], [726, 'cross', 'cross'], [1216, 'chin', 'hip'], [1314, 'cross', 'cross'], [1432, 'head', 'head'], [1508, 'hang', 'hang'], [1552, 'hip', 'reach']], f);
  if (inR(f, 447, 530)) gp = { ...gp, holdR: 'paper' };
  A('gaspard', 9, { expr: gex, ...gp, look: seated ? -0.9 : -0.4, headTilt: inR(f, 382, 447) ? 5 : 0, ...(seated ? { sit: true, seat: false } : {}), ...talk(f, 382, 447) }, [gx2, 0, gz], { s: SG, yaw: seated ? face(-0.45, 1) : face(-0.35, 1) });
  return out;
};
export const fxAt = () => [];
