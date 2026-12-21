// « Big Ben : le balancier réglé avec des pièces » (Histoire vraie) — 45,2 s, 30 fps, 1357 images. Cadres calés sur phrases.json (whisper).
// Monde : web/world.js, la chambre du balancier (balancier x 0 / z -0,5, plateau à y ≈ 1,95, escabeau à gauche, cadran au fond à gauche, peinture de Londres au fond à droite).
// Héros : l'horloger (blouse bleue, cheveux gris). Moqueur : le visiteur (gilet rouge, melon, grosse moustache) : il perd son pari. Figurants : aucun.
// Plant : la petite pile de pièces sur le plateau (phrases 1-2, images 0-250) -> retour : même cadre qu'à l'image 0, images 788-862 (le centre de masse monte).
import { M as E, frameOn, frameTwo, lerp, ramp, clamp, idle, blinkAt, q, calm, transition, shake, posesAt, hop, tremble } from '../motion.js';
import { mood, blendMood } from '../moods.js';
import { PX, PZ, BOBY } from './world.js';
export const FPS = 30, TOTAL = 1357, DECK = 0;
export const LOOP = true;
export const SHOTS = [
  ['hook', 0], ['poids', 102], ['tour', 175], ['derive', 232], ['penny', 251], ['visiteur', 333], ['replique', 412], ['deuxieme', 489], ['pari', 550], ['expl1', 649],
  ['retour', 788], ['retour2', 830], ['balancoire', 862], ['cadran', 986], ['mois', 1108], ['vingtquatre', 1136], ['plusrien', 1217], ['ville', 1279],
].map(([id, a], i, arr) => ({ id, a, b: (arr[i + 1]?.[1] ?? TOTAL) - 1 }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const inR = (f, a, b) => f >= a && f < b;
const sm = (f, a, b) => E.smooth(ramp(f, a, b));
const lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));

// ---------- lumière ----------
const DORE = mood('dore'), JOUR = mood('jour'), EXPL = mood('explication');
export const BEATS = [['accroche', 0], ['decor', 119], ['moqueur', 333], ['montees', 489], ['explication', 649], ['resultat', 1217]];
export const lightFor = (S, f) => {
  if (f < 24) return blendMood(DORE, JOUR, ramp(f, 0, 24));
  if (f < 649) return JOUR;
  if (f < 665) return blendMood(JOUR, EXPL, ramp(f, 649, 665));
  if (f < 1100) return EXPL;
  if (f < 1116) return blendMood(EXPL, JOUR, ramp(f, 1100, 1116));
  if (f < 1217) return JOUR;
  if (f < 1240) return blendMood(JOUR, DORE, ramp(f, 1217, 1240));
  return DORE;
};

// ---------- positions ----------
const STEP = [-0.75, 0.4, 0.45], VIS = [1.15, 0, 1.0], CLKP = [-2.9, 0, 0.2];
const horPos = (f) => {
  if (f < 251) return [-1.5, 0, 0.9];
  if (f < 290) return lerp3([-1.5, 0, 0.9], STEP, sm(f, 251, 290));
  if (f < 986) return STEP;
  if (f < 1217) return CLKP;
  if (f < 1279) return [-0.9, 0, 0.9];
  return [0.45, 0, 1.2];
};

// ---------- monde animé ----------
const SWA = [0]; { let a = 0; for (let i = 0; i <= TOTAL; i++) { SWA.push(a); a += (2 * Math.PI) / 100; } }
const SWING = []; { let a = 0; for (let i = 0; i <= TOTAL; i++) { SWING.push(a); a += i < 900 ? 0.09 : 0.09 + 0.1 * ramp(i, 900, 930); } }
export const worldAt = (f) => {
  const S = { sw: 0.13 * Math.sin(SWA[Math.min(f, TOTAL)] + 0.4), clk: f * 0.03 + (f > 1160 ? 2.51 * sm(f, 1160, 1196) : 0) + (f > 1000 && f < 1060 ? 0.07 * sm(f, 1000, 1010) : 0) };
  S.coins = f < 300 ? 6 : f < 505 ? 7 : 8;
  S.fly = inR(f, 300, 326) ? Math.max(0.001, ramp(f, 300, 326)) : inR(f, 505, 531) ? Math.max(0.001, ramp(f, 505, 531)) : 0;
  S.comOn = inR(f, 649, 1090) ? 1 : 0; S.line = inR(f, 713, 788) || inR(f, 830, 1090) ? 1 : 0; S.com = sm(f, 840, 868);
  S.arrow = inR(f, 836, 862) ? 1 : 0;
  S.dia = inR(f, 862, 986) ? (f < 880 ? ramp(f, 862, 880) : 1) : 0; S.swingShort = sm(f, 900, 930); S.swingA = 0.5 * Math.sin(SWING[Math.min(f, TOTAL)]);
  S.plus = inR(f, 1010, 1108) ? 1 : inR(f, 1160, 1217) ? 2 : 0; S.plusT = S.plus === 1 ? ramp(f, 1010, 1022) : ramp(f, 1160, 1172);
  S.cal = inR(f, 1108, 1122) ? 1 : inR(f, 1122, 1140) ? 2 : 0;
  return S;
};

// ---------- caméras ----------
const CAM0 = { pos: [0.25, 2.5, 1.0], look: [0, 1.9, PZ], fov: 40, dist: 1.5 };
const CAM_T = { pos: [-0.2, 2.3, 3.9], look: [-0.35, 2.0, 0.2], fov: 44, dist: 3.8 };
const CAM_CLK = { pos: [-2.1, 2.4, 5.2], look: [-2.1, 2.7, -3.3], fov: 46, dist: 8.5 };
const hf = (at, o) => frameOn(at, { headW: 0.34, yaw: 8, low: 6, s: 1.0, ...o });
const CAMS = [
  { f: 0, ...CAM0, creep: 0.0014 },
  { f: 102, pos: [0.6, 1.4, 6.2], look: [0, 2.7, PZ], fov: 46, dist: 6.4, move: 12 },
  { f: 175, pos: [-0.8, 2.2, 5.6], look: [0.3, 2.9, -2.2], fov: 56, dist: 8, move: 14 },
  { f: 232, ...hf([-1.5, 0, 0.9], { headW: 0.28, frameY: 0.55, yaw: 6, low: 14 }), move: 10 },
  { f: 251, ...CAM_T, move: 10 },
  { f: 333, ...hf(VIS, { headW: 0.38, yaw: -10, low: 10, frameY: 0.45 }), move: 8 },
  { f: 412, ...hf(VIS, { headW: 0.58, yaw: -6, low: 4, frameY: 0.45 }), move: 6, punch: [421] },
  { f: 489, ...CAM_T, move: 8 },
  { f: 550, ...frameTwo(STEP, VIS, { headW: 0.24, yaw: 4, low: 4 }), move: 10, punch: [575] },
  { f: 649, pos: [0.2, 2.0, 5.4], look: [0, 2.4, PZ], fov: 46, dist: 5.4, move: 12 },
  { f: 788, ...CAM0, move: 10 },
  { f: 830, pos: [0.3, 2.3, 3.4], look: [0, 1.95, PZ], fov: 40, dist: 3.4, move: 8 },
  { f: 862, pos: [0.2, 2.2, 6.0], look: [0.2, 2.45, 1.0], fov: 46, dist: 5.0, move: 10 },
  { f: 986, ...CAM_CLK, move: 10 },
  { f: 1108, ...hf(VIS, { headW: 0.3, yaw: -6, low: 4, frameY: 0.62 }), move: 8 },
  { f: 1136, ...CAM_CLK, move: 8 },
  { f: 1217, ...hf(VIS, { headW: 0.62, yaw: 4, low: 4, frameY: 0.45 }), move: 6, punch: [1230] },
  { f: 1279, pos: [1.0, 2.1, 5.4], look: [1.2, 2.5, -2.0], fov: 50, dist: 7.4, move: 12 },
];
const TRS = [[102, 'push', 1], [175, 'push', 1], [862, 'push', 1], [1279, 'push', 1]];
const base = (f) => calm(CAMS, f);
export const camAt = (f) => {
  for (const [b, type, dir] of TRS) if (f >= b - 6 && f < b + 5) return transition(type, base(b - 7), base(b + 5), f, b - 6, 11, { dir });
  let c = base(f);
  if (['hook', 'retour'].includes(shotAt(f).id)) { const dx = 0.5 * Math.sin(0.13 * Math.sin(SWA[Math.min(f, TOTAL)] + 0.4)) * 3.9; c = { ...c, pos: [c.pos[0] + dx, c.pos[1], c.pos[2]], look: [c.look[0] + dx, c.look[1], c.look[2]] }; }
  if (f >= 1217 && f < 1226) c = shake(c, f, 1217, 0.03, 8);
  return c;
};
export const dofAt = (f) => { const C = camAt(f); const d = C.dist ?? 4; const id = shotAt(f).id; const wide = ['poids', 'tour', 'expl1', 'retour2', 'balancoire', 'cadran', 'vingtquatre', 'ville'].includes(id); return { focus: d, cinf: wide ? 1 : 3, near: 1.4 }; };

// ---------- effets 3D ----------
export const envAt = (f) => {
  const E_ = { motes: 0.05 };
  const sp = [];
  if (inR(f, 0, 100)) sp.push({ at: [PX, BOBY + 0.8, PZ + 0.3], f0: 0, f1: 100, rate: 2, col: '#ffe9a8', speed: 0.4, size: 0.04 });
  if (inR(f, 320, 340)) sp.push({ at: [PX, BOBY + 0.9, PZ + 0.1], f0: 320, f1: 340, rate: 10, col: '#ffd23a', speed: 0.7, size: 0.05 });
  if (inR(f, 526, 546)) sp.push({ at: [PX, BOBY + 0.9, PZ + 0.1], f0: 526, f1: 546, rate: 10, col: '#ffd23a', speed: 0.7, size: 0.05 });
  if (inR(f, 1160, 1217)) sp.push({ at: [-2.2, 3.5, -3.1], f0: 1160, f1: 1217, rate: 6, col: '#fff08a', speed: 0.9, size: 0.06 });
  if (inR(f, 1240, TOTAL)) sp.push({ at: [1.0, 2.6, 0.2], f0: 1240, f1: TOTAL, rate: 5, col: '#ffe9a8', speed: 1.0, size: 0.05 });
  if (sp.length) E_.sparks = sp;
  return E_;
};

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.horloger = { tunic: '#2f6fd0', skin: '#e8b890', hair: '#c9c9d4', brows: '#9a9aa8', mop: 'mop', moustache: '#c9c9d4', apron: '#8a5a32', cuffs: '#fff4e0', head: 1.05, legs: 0.95, buttons: true };
  O.visiteur = { tunic: '#d8321f', skin: '#f0c8a0', hat: 'melon', hatCol: '#3a3a4a', hair: '#6a3a1c', brows: '#4a2a1a', moustache: '#6a3a1c', lapels: '#f4f1e6', buttons: true, stout: true, head: 1.0, legs: 0.9 };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), tilt: q(I.tilt, 0), headTilt: q(I.headTilt, 0), ...o }; };
const talk = (f, a, b) => (f >= a && f < b ? { talk: true } : {});
const laugh = (f) => ({ dy: Math.abs(Math.sin(f * 0.5)) * 0.03, roll: Math.sin(f * 0.5) * 0.04, marks: false });

export const actorsAt = (f, T) => {
  const out = [];
  // ---------------- l'horloger (héros) ----------------
  if (f >= 102) {
    const hp = horPos(f); let o, x = {};
    if (f < 232) o = { expr: f < 175 ? 'proud' : 'smile', L: 'hip', R: 'hip', look: 0.5 };
    else if (f < 251) o = { expr: 'squint', L: 'hip', R: 'chin', look: 0.1, headTilt: -5 };
    else if (f < 290) { const r = (f * 0.06) % 1; o = { expr: 'determined', L: 'hip', R: 'hip', step: r, look: 0.5 }; x = { bob: 0.01 * Math.abs(Math.sin(f * 0.45)) }; }
    else if (f < 333) o = { expr: 'determined', ...posesAt([[290, 'reach', 'reach'], [326, 'hip', 'hip']], f), look: 0.7, ...(f < 326 ? { holdR: 'coin' } : {}) };
    else if (f < 489) o = { expr: 'determined', L: 'hip', R: 'hip', look: 0.1 };
    else if (f < 550) o = { expr: 'determined', ...posesAt([[489, 'reach', 'reach'], [531, 'hip', 'hip']], f), look: 0.7, ...(f < 531 ? { holdR: 'coin' } : {}) };
    else if (f < 649) o = { expr: f < 600 ? 'determined' : 'smile', L: 'cross', R: 'cross', look: 0.6 };
    else if (f < 788) o = { expr: 'determined', L: 'hip', R: 'point', look: 0.7 };
    else if (f < 862) o = { expr: 'determined', L: 'hip', R: 'chin', look: 0.7 };
    else if (f < 986) o = { expr: 'smile', L: 'hip', R: 'point', look: 0.5 };
    else if (f < 1108) o = { expr: 'squint', L: 'hip', R: 'point', look: -0.2, headTilt: -5 };
    else if (f < 1217) o = { expr: f < 1160 ? 'smile' : 'proud', L: 'hip', R: 'point', look: -0.2, headTilt: -4 };
    else if (f < 1279) o = { expr: 'proud', L: 'cross', R: 'cross', look: 0.5 };
    else o = { expr: 'proud', L: 'show', R: 'hip', look: 0.4, holdL: 'coin', headTilt: 3 };
    out.push(R_(T, 'horloger', life(f, 3, o), hp, { s: 1.0, ground: hp[1], ...x }));
  }
  // ---------------- le visiteur (moqueur) ----------------
  if (f >= 333) {
    let o, x = {};
    if (f < 383) o = { expr: 'smug', L: 'hip', R: 'point', look: -0.5, headTilt: 6 };
    else if (f < 421) o = { expr: 'squint', L: 'hip', R: 'hip', look: -0.4, headTilt: 5 };
    else if (f < 489) { o = { expr: 'laugh', L: 'hip', R: 'shrug', look: -0.4, ...talk(f, 421, 489) }; x = laugh(f); }
    else if (f < 550) { o = { expr: 'laugh', L: 'hip', R: 'hip', look: -0.4 }; x = laugh(f); }
    else if (f < 649) o = { expr: 'sly', L: 'show', R: 'hip', holdL: 'coin', look: -0.4, headTilt: 4, ...talk(f, 550, 620) };
    else if (f < 788) o = { expr: 'smug', L: 'cross', R: 'cross', look: -0.4 };
    else if (f < 986) o = { expr: f < 862 ? 'suspicious' : 'squint', L: 'cross', R: 'cross', look: -0.3 };
    else if (f < 1108) o = { expr: 'suspicious', L: 'cross', R: 'chin', look: -0.4 };
    else if (f < 1136) o = { expr: 'nervous', L: 'hip', R: 'chin', look: -0.4 };
    else if (f < 1217) o = { expr: 'shock', L: 'head', R: 'hip', look: -0.3 }, x = tremble(f, 0.006, 3);
    else if (f < 1279) { o = { expr: f < 1245 ? 'dazed' : 'deadpan', L: 'head', R: 'hang', look: -0.2 }; x = tremble(f, 0.006, 5); }
    else o = { expr: 'shock', L: 'show', R: 'hip', holdL: 'coin', look: -0.5 };
    const vp = f < 1279 ? VIS : [1.7, 0, 1.0];
    out.push(R_(T, 'visiteur', life(f, 7, o), vp, { s: 1.0, ground: 0, ...x }));
  }
  return out;
};
export const fxAt = () => [];
