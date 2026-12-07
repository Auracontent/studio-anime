// « Il enferme des avocats durs dans un sac… » (Vie quotidienne, fiction) — 56,8 s, 30 fps, 1704 images. Cadres calés sur phrases.json (whisper).
// Monde : web/world.js, la place du village en fête. Étal d'Idriss x = -1,4 (sac vedette BAG), étal de Gilbert x = 3,2, ardoise x = 0,9.
// Héros : Idriss (12 ans, tablier vert foncé, casquette moutarde). Moqueur : Gilbert (gros, moustache, tablier rouge).
// Plant : la banane tachetée glissée au fond du sac (phrase 10, ~13 s, plan rapproché BAGC) -> retour (phrase 34, ~47 s, même cadrage BAGC, elle ressort du sac).
import { M as E, frameOn, frameTwo, clamp, lerp, ramp, idle, blinkAt, q, calm, transition, shake, tremble, crowd, posesAt } from '../motion.js';
import { mood, blendMood } from '../moods.js';
import { BAG, IC, GC, SL } from './world.js';
export const FPS = 30, TOTAL = 1704, DECK = 0;
export const LOOP_NOTE = 'la fin revient au gros plan du sac du début : même cadre BAGC que l\'image 0 (la banane tachetée dedans)';
export const SHOTS = [
  { id: 'accroche', a: 0, b: 87 }, { id: 'idriss', a: 88, b: 142 }, { id: 'place', a: 143, b: 205 }, { id: 'gilbert', a: 206, b: 250 }, { id: 'ardoise', a: 251, b: 287 },
  { id: 'replique', a: 288, b: 341 }, { id: 'epaules', a: 342, b: 381 }, { id: 'plant', a: 382, b: 456 }, { id: 'sacs', a: 457, b: 520 }, { id: 'barreaux', a: 521, b: 590 },
  { id: 'fauteuil', a: 591, b: 654 }, { id: 'geolier', a: 655, b: 700 }, { id: 'affiche', a: 701, b: 776 }, { id: 'noyau', a: 777, b: 812 }, { id: 'sourire', a: 813, b: 874 },
  { id: 'gaz', a: 875, b: 1030 }, { id: 'ferme', a: 1031, b: 1180 }, { id: 'vite', a: 1181, b: 1218 }, { id: 'samedi', a: 1219, b: 1324 }, { id: 'traverse', a: 1325, b: 1351 },
  { id: 'retour', a: 1352, b: 1426 }, { id: 'cede', a: 1427, b: 1504 }, { id: 'efface', a: 1505, b: 1572 }, { id: 'lundi', a: 1573, b: 1664 }, { id: 'fin', a: 1665, b: 1703 },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

// ---------- lumière ----------
const JOUR = mood('jour'), DORE = mood('dore'), SOIR = mood('soir'), EXPL = mood('explication'), MATIN = mood('matin');
export const lightFor = (S, f) => {
  if (f < 24) return blendMood(DORE, JOUR, ramp(f, 0, 24));
  if (f < 591) return JOUR;
  if (f < 813) return blendMood(JOUR, SOIR, ramp(f, 591, 780));
  if (f < 875) return SOIR;
  if (f < 888) return blendMood(SOIR, EXPL, ramp(f, 875, 888));
  if (f < 1205) return EXPL;
  if (f < 1219) return blendMood(EXPL, MATIN, ramp(f, 1205, 1219));
  if (f < 1352) return MATIN;
  if (f < 1380) return blendMood(MATIN, DORE, ramp(f, 1352, 1380));
  return DORE;
};

// ---------- positions ----------
const I0 = [-1.4, 0, -5.0], I1 = [-0.3, 0, -3.5];
const G0 = [3.2, 0, -5.0], G1 = [1.95, 0, -3.35], G2 = [1.9, 0, -3.6], GV = [-0.5, 0, -3.0];
const IS = 0.85, GS = 1.0;
const BAGC = { pos: [BAG[0] + 0.7, BAG[1] + 0.7, BAG[2] + 1.75], look: [BAG[0] - 0.1, BAG[1] + 0.5, BAG[2]], fov: 36, dist: 1.95 };
const HOOK = { pos: [BAG[0] + 0.5, BAG[1] + 0.9, BAG[2] + 1.5], look: [BAG[0] - 0.05, BAG[1] + 0.6, BAG[2]], fov: 38, dist: 1.75 };
const SLC = { pos: [SL[0] + 1.3, 1.45, SL[2] + 3.3], look: [SL[0] + 0.6, 1.25, SL[2]], fov: 40, dist: 3.4 };
const HALFC = { pos: [-1.35, 1.35, -3.2], look: [-1.5, 1.0, -4.0], fov: 34, dist: 1.0 };
const CAMS = [
  { f: 0, ...HOOK, punch: [44], creep: 0.0012 },
  { f: 88, ...frameOn(I0, { headW: 0.38, yaw: -10, low: 4, s: IS }), move: 12 },
  { f: 143, pos: [3.4, 2.3, 4.2], look: [0.2, 1.3, -4.2], fov: 52, dist: 8.9, move: 18 },
  { f: 175, pos: [-2.8, 1.8, 3.6], look: [0.6, 1.3, -4.0], fov: 50, dist: 8.2, move: 18 },
  { f: 206, ...frameOn(G1, { headW: 0.4, yaw: 8, low: 16, s: GS, stout: true }), move: 10 },
  { f: 251, ...SLC, move: 10 },
  { f: 288, ...frameOn(G1, { headW: 0.56, yaw: 4, low: 10, frameY: 0.42, s: GS }), move: 8, punch: [310] },
  { f: 342, ...frameOn(I0, { headW: 0.42, yaw: -8, low: 6, s: IS }), move: 8 },
  { f: 382, ...BAGC, move: 8 },
  { f: 457, pos: [-1.9, 1.75, -2.3], look: [-1.6, 1.0, -4.4], fov: 42, dist: 2.3, move: 10 },
  { f: 521, ...SLC, move: 10 },
  { f: 591, pos: [2.2, 1.5, 0.2], look: [0.4, 1.0, -3.3], fov: 46, dist: 4.4, move: 12 },
  { f: 655, ...frameOn([-0.8, 0, -3.1], { headW: 0.34, yaw: -12, low: 18, dutch: 3, s: GS }), move: 10 },
  { f: 701, ...frameOn(G0, { headW: 0.34, yaw: -12, low: 14, dutch: 3, s: GS }), move: 10 },
  { f: 777, ...frameOn(G0, { headW: 0.62, yaw: 4, low: 8, frameY: 0.44, s: GS }), move: 6, punch: [781] },
  { f: 813, ...frameOn(I0, { headW: 0.4, yaw: -12, low: 10, s: IS }), move: 10 },
  { f: 875, pos: [BAG[0] + 0.2, BAG[1] + 0.35, BAG[2] + 0.95], look: [BAG[0], BAG[1] + 0.25, BAG[2]], fov: 34, dist: 1.0, move: 10 },
  { f: 975, pos: [BAG[0] + 0.1, BAG[1] + 0.4, BAG[2] + 1.15], look: [BAG[0], BAG[1] + 0.3, BAG[2]], fov: 36, dist: 1.2, move: 14 },
  { f: 1112, pos: [BAG[0] - 0.8, 1.6, BAG[2] + 2.6], look: [BAG[0], 1.2, BAG[2]], fov: 40, dist: 2.8, move: 16 },
  { f: 1181, pos: [BAG[0] + 0.15, BAG[1] + 0.3, BAG[2] + 0.9], look: [BAG[0], BAG[1] + 0.25, BAG[2]], fov: 32, dist: 1.0, move: 8 },
  { f: 1219, pos: [4.6, 2.0, 4.8], look: [1.4, 1.3, -4.0], fov: 50, dist: 9, move: 12 },
  { f: 1249, ...frameOn([GC[0] - 0.1, 0, -5.0], { headW: 0.3, yaw: 8, low: 4, frameY: 0.58, s: GS }), move: 12 },
  { f: 1325, pos: [-3.6, 1.5, 0.5], look: [0.2, 1.1, -3.2], fov: 48, dist: 5.4, move: 12 },
  { f: 1352, ...BAGC, move: 10 },
  { f: 1427, ...HALFC, move: 8 },
  { f: 1467, ...frameOn(I0, { headW: 0.4, yaw: -8, low: 8, s: IS }), move: 8 },
  { f: 1505, ...frameOn(G2, { headW: 0.4, yaw: 12, low: 6, s: GS }), move: 10 },
  { f: 1540, ...frameOn(G2, { headW: 0.6, yaw: 4, low: 4, frameY: 0.44, s: GS }), move: 7, punch: [1545] },
  { f: 1573, pos: [0.4, 1.45, -1.6], look: [-0.6, 1.2, -3.8], fov: 44, dist: 2.7, move: 12 },
  { f: 1626, ...frameOn([0.1, 0, -3.7], { headW: 0.5, yaw: -10, low: 6, frameY: 0.42, s: GS }), move: 8 },
  { f: 1665, ...BAGC, move: 10 },
];
const base = (f) => calm(CAMS, f);
const TRS = [[143, 'push', 1], [875, 'push', 1], [1219, 'whip', 1]];
export const camAt = (f) => {
  for (const [b, type, dir] of TRS) if (f >= b - 8 && f < b + 6) return transition(type, base(b - 9), base(b + 6), f, b - 8, 14, { dir });
  let c = base(f);
  if (f >= 310 && f < 322) c = shake(c, f, 310, 0.02, 10);
  if (f >= 1270 && f < 1285) c = shake(c, f, 1270, 0.03, 12);
  return c;
};
export const dofAt = (f) => { const C = camAt(f); const d = C.dist ?? Math.hypot(C.pos[0] - C.look[0], C.pos[1] - C.look[1], C.pos[2] - C.look[2]); const id = shotAt(f).id; return { focus: d, cinf: id === 'place' || id === 'samedi' || id === 'traverse' ? 1 : 3 }; };

// ---------- animation du monde ----------
const drop = (f, f0, y0, y1) => lerp(y0, y1, E.easeIn ? E.easeIn(ramp(f, f0, f0 + 16)) : ramp(f, f0, f0 + 16) ** 2);
export const worldAt = (f) => {
  const S = { lampes: 1 };
  // ardoise : 0 vierge, 1-3 lignes, 4 barreaux, 5 soulignée (affiche en jeu), 6 effacée
  S.slate = f < 288 ? 0 : f < 305 ? 1 : f < 325 ? 2 : f < 548 ? 3 : f < 1522 ? 4 : 6;
  // sac vedette : [pli, mode (0 vide, 1 avocat dépasse, 2 banane, 3 coupe), mûrissement]
  let bag = [0, 0, 0], ban = 0;
  if (f < 16) bag = [0, 0, 0]; else if (f < 72) bag = [0, 1, 0]; else if (f < 382) bag = [1, 0, 0];
  else if (f < 457) { bag = [0, 2, 0]; ban = 0.65 * (1 - E.smooth(ramp(f, 388, 420))); }
  else if (f < 875) bag = [1, 0, 0];
  else if (f < 1031) bag = [0, 3, ramp(f, 930, 1030) * 0.3];
  else if (f < 1181) bag = [1, 3, 0.3 + 0.35 * ramp(f, 1031, 1180)];
  else if (f < 1219) bag = [1, 3, 0.65 + 0.35 * ramp(f, 1181, 1205)];
  else if (f < 1352) bag = [1, 0, 0];
  else if (f < 1427) { bag = [0, 2, 0]; ban = 0.65 * E.smooth(ramp(f, 1362, 1405)); }
  else if (f < 1665) bag = [0, 0, 0];
  else { bag = [0, 2, 0]; ban = 0.12; }
  S.bag = bag; S.ban = ban;
  // avocat qui tombe dans le sac (accroche) : deux chutes
  if (f < 16) S.avF = lerp(2.45, 1.52, (f / 16) ** 2); else if (f >= 36 && f < 52) S.avF = lerp(2.45, 1.52, ((f - 36) / 16) ** 2);
  // dix sacs
  S.bags = f < 478 ? 0 : f < 1665 ? clamp(Math.ceil(ramp(f, 478, 508) * 10), 0, 10) : 10;
  // avocat ouvert : le résultat
  S.half = f >= 1440 && f < 1573;
  S.poster = f < 749 ? 0 : f < 1665 ? E.back ? E.back(ramp(f, 749, 761)) : ramp(f, 749, 761) : 1;
  // fauteuil : Gilbert le traîne de son étal jusqu'à l'épicerie
  if (f >= 611 && f < 1200) { const t = E.smooth(ramp(f, 611, 654)); S.chair = [lerp(2.0, 0.1, t), lerp(-3.3, -3.0, t), lerp(-70, 20, t)]; }
  // avocat dur de Gilbert qui rebondit sur son étal (samedi)
  if (f >= 1262 && f < 1325) { const t = f - 1262, top = 1.05; const b = (k) => Math.abs(Math.cos((Math.PI * (t - k)) / 14)); const y = t < 14 ? lerp(1.9, top, (t / 14) ** 2) : t < 30 ? top + 0.5 * Math.abs(Math.sin(Math.PI * (t - 14) / 16)) : t < 44 ? top + 0.18 * Math.abs(Math.sin(Math.PI * (t - 30) / 14)) : top; S.gav = [GC[0] - 0.4, y, GC[2] + 0.35]; }
  return S;
};

// ---------- effets 3D ----------
export const envAt = (f) => {
  const E_ = { motes: 0.03 };
  if (f >= 893 && f < 1031) E_.smoke = [{ at: [BAG[0], BAG[1] + 0.12, BAG[2]], f0: 893, f1: 1031, rate: 3, col: '#c4ee50', size: 0.2, rise: 0.4 }];
  if (f >= 1031 && f < 1219) E_.smoke = [{ at: [BAG[0], BAG[1] + 0.3, BAG[2]], f0: 1031, f1: 1219, rate: 2, col: '#c4ee50', size: 0.2, rise: 0.12 }];
  if (f >= 1427 && f < 1573) E_.sparks = [{ at: [-1.5, 1.08, -4.0], f0: 1427, f1: 1573, rate: 3, col: '#e8f4a0', speed: 1.0, size: 0.1 }];
  return E_;
};

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.idriss = { tunic: '#e8e0cc', apron: '#2a5a34', skin: '#a8764a', hair: '#1a1210', brows: '#1a1210', cap: '#e8b030', mop: 'mop', buttons: true, head: 1.1, legs: 0.9 };
  O.gilbert = { tunic: '#f4f1e6', apron: '#c8301f', skin: '#f0c090', hair: '#7a4a2a', brows: '#4a2a18', moustache: '#4a2a18', mop: 'quiff', stout: true, belt: true, head: 1.04 };
  O.cA = { tunic: '#7a5aa0', skin: '#f0c8a0', hair: '#8a4a2a', brows: '#8a4a2a', mop: 'mop', hat: 'bonnet', hatCol: '#e8872a' };
  O.cB = { tunic: '#e8872a', skin: '#c88a5a', hair: '#2a1a14', brows: '#2a1a14', mop: 'spiky', stout: true, scarf: '#fff4d0' };
  O.cC = { tunic: '#d86a9a', skin: '#e8b890', hair: '#4a2a18', brows: '#4a2a18', mop: 'quiff', hat: 'bonnet', hatCol: '#3f9ad8' };
  O.cD = { tunic: '#2f6fb8', skin: '#6a4630', hair: '#1a1210', brows: '#1a1210', mop: 'mop', scarf: '#f2c230' };
  O.cE = { tunic: '#8aa83a', skin: '#f0c8a0', hair: '#c8883a', brows: '#c8883a', mop: 'spiky', hat: 'bonnet', hatCol: '#e0343a' };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), tilt: q(I.tilt, 0), headTilt: q(I.headTilt, 0), ...o }; };
const laugh = (f) => ({ dy: Math.abs(Math.sin(f * 0.5)) * 0.03, roll: Math.sin(f * 0.5) * 0.04, marks: false });
const CROWD = { outfits: ['cA', 'cB', 'cC', 'cD', 'cE'], seed: 5 };

export const actorsAt = (f, T) => {
  const out = [];
  // ---------------- Idriss ----------------
  let id = null, ip = I0, ix = {};
  if (f < 88) id = { expr: 'determined', ...posesAt([[0, 'reach', 'reach'], [30, 'lift', 'lift'], [52, 'reach', 'reach']], f), look: 0.2 };
  else if (f < 206) id = { expr: 'smile', L: 'hip', R: 'reach', look: 0.5 };
  else if (f >= 342 && f < 382) id = { expr: 'deadpan', L: 'shrug', R: 'shrug', look: 0.6 };
  else if (f >= 382 && f < 457) id = { expr: 'smile', L: 'hip', R: f < 430 ? 'reach' : 'hip', look: 0 };
  else if (f >= 457 && f < 521) { ip = [-1.9, 0, -4.9]; id = { expr: 'determined', ...posesAt([[457, 'reach', 'reach'], [475, 'lift', 'reach'], [495, 'reach', 'lift']], f), look: 0.2 }; }
  else if (f >= 813 && f < 875) id = { expr: f < 839 ? 'smile' : 'determined', ...posesAt([[813, 'hip', 'reach'], [830, 'hip', 'lift'], [850, 'hip', 'reach']], f), look: 0.6 };
  else if (f >= 1352 && f < 1573) id = f < 1427 ? { expr: 'determined', L: 'hip', R: 'reach', look: 0 } : f < 1467 ? { expr: 'determined', L: 'hip', R: 'reach', look: -0.1 } : { expr: 'smile', L: 'hip', R: 'show', look: 0.3 };
  else if (f >= 1573 && f < 1665) id = { expr: 'smug', L: 'hip', R: 'hip', look: 0.6 };
  else if (f >= 1665) id = { expr: 'smile', L: 'hip', R: 'reach', look: 0.3 };
  else if (f >= 875 && f < 1352) id = null;
  if (f >= 206 && f < 342) id = { expr: 'deadpan', L: 'hip', R: 'reach', look: 0.8 };
  if (f >= 521 && f < 813) id = { expr: 'deadpan', L: 'hip', R: 'reach', look: 0.5 };
  if (f >= 1219 && f < 1352) id = { expr: 'smile', L: 'hip', R: 'hip', look: -0.2 };
  if (id && !(f >= 875 && f < 1219)) out.push(R_(T, 'idriss', life(f, 7, id), ip, { s: IS, ground: 0, ...ix }));

  // ---------------- Gilbert ----------------
  let gl = null, gp = G0, gx = {}, sit = false;
  if (f < 88) { gp = G0; gl = { expr: 'shock', L: 'head', R: 'point', look: -0.9 }; }
  else if (f >= 206 && f < 251) { gp = G1; gl = { expr: 'smug', L: 'hip', R: 'show', look: -0.4, headTilt: 4 }; }
  else if (f >= 251 && f < 288) { gp = G1; gl = { expr: 'smug', ...posesAt([[251, 'hip', 'reach'], [262, 'hip', 'lift'], [275, 'hip', 'reach']], f), look: -0.9 }; }
  else if (f >= 288 && f < 342) { gp = G1; gl = { expr: f < 320 ? 'smug' : 'laugh', L: f < 320 ? 'hip' : 'belly', R: 'hip', look: -0.8, headTilt: 5 }; if (f >= 320) gx = laugh(f); }
  else if (f >= 342 && f < 382) { gp = G1; gl = { expr: 'laugh', L: 'belly', R: 'point', look: -0.8 }; gx = laugh(f); }
  else if (f >= 521 && f < 591) { gp = G1; gl = { expr: 'sly', ...posesAt([[521, 'hip', 'lift'], [545, 'hip', 'reach'], [566, 'hip', 'hip']], f), look: -0.9 }; }
  else if (f >= 591 && f < 655) { const t = E.smooth(ramp(f, 611, 654)); gp = [lerp(2.4, -0.9, t), 0, lerp(-3.3, -3.0, t)]; gl = { expr: 'scheming', L: 'push', R: 'push', look: -0.5, run: false }; }
  else if (f >= 655 && f < 701) { gp = [-1.0, 0, -3.1]; gl = { expr: 'smug', L: 'cross', R: 'cross', look: 0.7, headTilt: 5 }; if (f >= 679) gl = { ...gl, expr: 'laugh', L: 'up', R: 'belly' }; }
  else if (f >= 701 && f < 777) { gp = G0; gl = { expr: 'sly', L: 'cross', R: 'cross', look: -0.4, headTilt: 4 }; }
  else if (f >= 777 && f < 813) { gp = G0; gl = { expr: 'laugh', L: 'belly', R: 'point', look: -0.6 }; gx = laugh(f); }
  else if (f >= 1219 && f < 1325) { gp = f < 1249 ? G0 : [GC[0] + 0.1, 0, -5.0]; gl = f < 1262 ? { expr: 'smug', L: 'hip', R: 'show', look: -0.3 } : f < 1300 ? { expr: 'shock', L: 'head', R: 'up', look: -0.2 } : { expr: 'nervous', L: 'hip', R: 'head', look: -0.5 }; if (f >= 1270 && f < 1300) gx = tremble(f, 0.006, 3); }
  else if (f >= 1325 && f < 1427) { gp = G2; gl = { expr: 'nervous', L: 'hip', R: 'hip', look: 0.8 }; }
  else if (f >= 1427 && f < 1505) { gp = G2; gl = { expr: 'shock', L: 'head', R: 'up', look: 0.8 }; gx = tremble(f, 0.006, 3); }
  else if (f >= 1505 && f < 1573) { gp = G2; gl = f < 1540 ? { expr: 'dazed', ...posesAt([[1505, 'hang', 'reach'], [1520, 'hang', 'lift'], [1535, 'hang', 'reach']], f), look: -0.8 } : { expr: 'dazed', L: 'hang', R: 'hang', look: -0.4, headTilt: 5 }; }
  else if (f >= 1573 && f < 1665) { gp = f < 1626 ? [lerp(2.4, 0.1, ramp(f, 1573, 1626)), 0, -3.5] : [0.1, 0, -3.7]; gl = f < 1626 ? { expr: 'nervous', L: 'hip', R: 'push', look: 0.5 } : { expr: 'nervous', L: 'hip', R: 'hip', look: 0.6, headTilt: 4 }; }
  if (gl) out.push(R_(T, 'gilbert', life(f, 13, gl), gp, { s: GS, ground: 0, ...(sit ? { sit: true } : {}), ...gx }));

  // ---------------- les voisins ----------------
  if (f >= 130 && f < 206) out.push(...crowd(T, f, { ...CROWD, center: [0.6, 0, -2.4], n: 8, w: 6.5, d: 1.5, exprs: ['smile', 'grin'], arms: ['hang', 'wave', 'belly'] }));
  if (f >= 591 && f < 701) out.push(...crowd(T, f, { ...CROWD, seed: 6, center: [-2.6, 0, -2.4], n: 4, w: 1.8, d: 0.8, exprs: ['laugh', 'grin', 'smile'], arms: ['point', 'belly', 'point'] }));
  if (f >= 1219 && f < 1352) out.push(...crowd(T, f, { ...CROWD, seed: 7, center: [f < 1325 ? 0.3 : lerp(0.3, 1.2, ramp(f, 1325, 1352)), 0, -2.6], n: 5, w: 2.6, d: 0.8, exprs: f < 1262 ? ['smile', 'grin'] : ['shock', 'nervous'], arms: f < 1262 ? ['hang', 'wave'] : ['head', 'up'] }));
  if (f >= 1352 && f < 1573) out.push(...crowd(T, f, { ...CROWD, seed: 8, center: [2.6, 0, -3.5], n: 4, w: 1.8, d: 0.7, exprs: f < 1427 ? ['smile', 'smile'] : ['shock', 'grin', 'laugh'], arms: f < 1427 ? ['hang', 'chin'] : ['up', 'head', 'wave'], cheer: f >= 1427 ? 0.4 : 0 }));
  return out;
};
export const fxAt = (f, T) => [];
