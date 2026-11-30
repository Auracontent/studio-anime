// « Nour et le pain » (fiction du quotidien) — 63,9 s, 30 fps, 1916 images. Cadres calés sur phrases.json (whisper).
// Fournil (library/fournil.js) : four x = -3,6 (gueule z = -2,5) ; pétrin x = 0,8 ; banc x = -1,4 ; horloge x = -0,6 ; fenêtre x = 3. Rue (zone x = 40) : boulangerie au centre, porte x = 40.
// Héroïne : Nour (17 ans, tunique orange, tablier turquoise, foulard jaune, écharpe rouge). Secondaire : monsieur Albert, le patron. Figurants : la file du village.
import { M as E, camFromKeys, frameOn, frameTwo, clamp, lerp, ramp, idle, blinkAt, q, shake, hop, tremble, follow, transition, crane, fgCard } from '../motion.js';
import { mood, blendMood } from '../moods.js';
export const FPS = 30, TOTAL = 1916, DECK = 0;
export const SHOTS = [
  { id: 'hook', a: 0, b: 77 },        // Ce four est éteint, la pâte ne lève pas,
  { id: 'village', a: 78, b: 159 },   // et Nour doit nourrir tout le village.
  { id: 'heure', a: 160, b: 207 },    // Il est quatre heures du matin.
  { id: 'seule', a: 208, b: 338 },    // Le patron est malade. Pour la première fois, Nour est seule.
  { id: 'petrit', a: 339, b: 424 },   // Elle pétrit à pleines mains. Mais dehors, il gèle,
  { id: 'gele', a: 425, b: 501 },     // et la pâte reste plate comme une crêpe.
  { id: 'pose', a: 502, b: 600 },     // Alors elle la pose près du four tiède, la couvre de sa propre écharpe,
  { id: 'attend', a: 601, b: 657 },   // et attend.
  { id: 'gonfle', a: 658, b: 722 },   // La pâte gonfle enfin.
  { id: 'enfourne', a: 723, b: 780 }, // Nour enfourne vite.
  { id: 'horloge', a: 781, b: 867 },  // Puis elle regarde l'horloge et se fige.
  { id: 'porte', a: 868, b: 941 },    // Elle a laissé la porte ouverte trop longtemps.
  { id: 'pale', a: 942, b: 1055 },    // Le four a refroidi, et le pain sort pâle et mou.
  { id: 'sauf', a: 1056, b: 1140 },   // Sauf que le village ouvre ses volets dans une heure.
  { id: 'rallume', a: 1141, b: 1250 },// Alors elle rallume tout et recommence, sans rien dire à personne.
  { id: 'file', a: 1251, b: 1334 },   // À sept heures, la file est déjà dehors.
  { id: 'ouvre', a: 1335, b: 1466 },  // Nour ouvre la porte, et l'odeur du pain chaud déborde dans la rue.
  { id: 'patron', a: 1467, b: 1586 }, // Le patron arrive en boitant, goûte un morceau, et sourit :
  { id: 'meilleur', a: 1587, b: 1644 },// « C'est le meilleur de l'année. »
  { id: 'lecon', a: 1645, b: 1801 },  // Quand on te fait confiance, tu n'as pas besoin d'être parfait. Il suffit de ne pas partir.
  { id: 'fin', a: 1802, b: 1915 },    // Ce four est allumé, et quelqu'un compte sur toi.
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const SX = 40, SZ = -4.5;

// ---------- lumière : chaud (accroche) -> nuit (le village) -> lampe -> froid (l'échec) -> matin -> doré (la file) ----------
const LAMPE = mood('lampe', { exposure: 1.45, gamma: 1.3 });
const NUIT = mood('nuit', { exposure: 1.3, gamma: 1.2 });
const FROID = mood('froid', { exposure: 1.2, gamma: 1.2 });
const MATIN = mood('matin', { exposure: 1.35, gamma: 1.15 });
const DORE = mood('dore', { exposure: 1.3, gamma: 1.15 });
export const lightFor = (S, f) => {
  switch (S.id) {
    case 'village': return NUIT;
    case 'petrit': case 'gele': return blendMood(LAMPE, FROID, 0.55 * ramp(f, 339, 380));
    case 'pose': return blendMood(blendMood(LAMPE, FROID, 0.55), LAMPE, ramp(f, 502, 540));
    case 'horloge': case 'porte': return blendMood(LAMPE, FROID, 0.7 * ramp(f, 781, 830));
    case 'pale': return blendMood(blendMood(LAMPE, FROID, 0.7), FROID, ramp(f, 942, 1000));
    case 'sauf': return blendMood(NUIT, MATIN, ramp(f, 1075, 1140));
    case 'rallume': return blendMood(FROID, LAMPE, ramp(f, 1141, 1190));
    case 'file': return MATIN;
    case 'ouvre': case 'patron': case 'meilleur': return blendMood(MATIN, DORE, ramp(f, 1335, 1420));
    case 'lecon': return DORE;
    case 'fin': return blendMood(DORE, LAMPE, ramp(f, 1802, 1850));
    default: return LAMPE;
  }
};
const TINT = (S) => ({ petrit: '#eef2ff', gele: '#e4eaff', horloge: '#e8ecff', porte: '#e0e6ff', pale: '#dde4ff', village: '#cfd8ff' }[S.id] || '#fff4e4');

// ---------- positions ----------
const OVENF = [-2.5, 0, -1.9], TBF = [0.4, 0, -2.45], STOOL = [-1.2, 0, -2.4], HOOKN = [1.1, 0, -3.6], NOTEP = [-0.6, 0, -2.0];
const DOORN = [SX + 0.3, 0, -3.9];
const nour = (f) => {
  if (f < 160) return { pos: HOOKN, mode: 'hook' };
  if (f < 208) return null;
  if (f < 339) return { pos: NOTEP, mode: 'note' };
  if (f < 502) return { pos: TBF, mode: 'knead' };
  if (f < 545) { const k = E.smooth(ramp(f, 508, 544)); return { pos: [lerp(0.4, -1.0, k), Math.abs(Math.sin(f * 0.4)) * 0.03, lerp(-2.45, -1.9, k)], mode: 'carry' }; }
  if (f < 601) return { pos: [-1.0, 0, -1.9], mode: 'cover' };
  if (f < 658) return { pos: STOOL, mode: 'wait' };
  if (f < 723) return { pos: [-0.3, 0, -2.5], mode: 'cheer' };
  if (f < 781) { const k = E.smooth(ramp(f, 723, 745)); return { pos: [lerp(-0.5, -2.5, k), Math.abs(Math.sin(f * 0.5)) * 0.03 * (k < 1 ? 1 : 0), lerp(-2.5, -1.9, k)], mode: f < 746 ? 'run' : 'oven' }; }
  if (f < 868) return { pos: OVENF, mode: 'frozen' };
  if (f < 942) return { pos: OVENF, mode: 'panic' };
  if (f < 1056) return { pos: OVENF, mode: 'pale' };
  if (f < 1141) return null;
  if (f < 1195) return { pos: OVENF, mode: 'stoke' };
  if (f < 1251) { const k = E.smooth(ramp(f, 1195, 1228)); return { pos: [lerp(-2.5, 0.4, k), Math.abs(Math.sin(f * 0.5)) * 0.03 * (k < 1 && k > 0 ? 1 : 0), lerp(-1.9, -2.45, k)], mode: k < 1 ? 'run' : 'knead2' }; }
  if (f < 1335) return null;
  if (f < 1587) return { pos: f < 1467 ? DOORN : [SX - 0.5, 0, -3.5], mode: f < 1467 ? 'door' : 'taste' };
  if (f < 1802) return { pos: [SX - 0.5, 0, -3.5], mode: 'proud' };
  return { pos: HOOKN, mode: 'end' };
};
const albert = (f) => {
  if (f < 1467 || f >= 1802) return null;
  if (f < 1520) { const k = E.smooth(ramp(f, 1467, 1520)); return { pos: [lerp(SX + 3.0, SX + 1.0, k), 0, lerp(-1.8, -3.3, k)], mode: 'limp' }; }
  return { pos: [SX + 1.0, 0, -3.3], mode: 'eat' };
};
const clockAt = (f) => 4 + 3 * ramp(f, 247, 1251) + 0.3 * ramp(f, 1251, 1300);
export const worldAt = (f) => {
  const S = shotAt(f);
  const fire = f < 160 ? 0.12 : f < 700 ? 0.12 + 0.5 * ramp(f, 245, 330) : f < 868 ? 0.8 : f < 942 ? lerp(0.8, 0.15, ramp(f, 868, 940)) : f < 1141 ? 0.15 : f < 1175 ? lerp(0.15, 1, ramp(f, 1150, 1175)) : 1;
  const oven = f >= 723 && f < 781 ? (f < 735 ? E.smooth(ramp(f, 723, 735)) : f < 770 ? 1 : 1 - E.smooth(ramp(f, 770, 780))) : f >= 868 && f < 1056 ? E.smooth(ramp(f, 868, 880)) * (1 - E.smooth(ramp(f, 1045, 1055))) : f >= 1141 && f < 1195 ? E.smooth(ramp(f, 1141, 1152)) * (1 - E.smooth(ramp(f, 1180, 1192))) : f >= 1802 ? 0.9 : f < 160 ? 0.9 : 0;
  let dough;
  if (f < 508) dough = { at: 'table', rise: 0, cover: 0 };
  else if (f < 546) dough = { at: 'none', rise: 0, cover: 0 };
  else if (f < 676) dough = { at: 'bench', rise: 0.04 + 0.2 * ramp(f, 601, 676), cover: f >= 578 ? 1 : 0 };
  else if (f < 730) dough = { at: 'bench', rise: lerp(0.24, 1, E.easeOut(ramp(f, 676, 712))), cover: 0 };
  else if (f < 1195) dough = { at: 'none', rise: 1, cover: 0 };
  else dough = { at: 'table', rise: f >= 1802 ? 0 : 0.1, cover: 0 };
  const loaves = f >= 745 && f < 1056 ? { at: 'oven', gold: f < 790 ? 0 : 0 } : f >= 1175 && f < 1335 ? { at: 'oven', gold: ramp(f, 1195, 1300) } : f >= 1802 ? { at: 'oven', gold: 1 } : { at: 'none', gold: 0 };
  const win = f < 160 ? 0 : clamp(ramp(f, 1000, 1300) * 0.9);
  const frost = f >= 339 && f < 1141 ? ramp(f, 339, 425) : 0;
  const shut = f < 1056 ? 0 : f < 1141 ? 0.7 * ramp(f, 1075, 1140) : f < 1251 ? 0.7 : lerp(0.7, 1, ramp(f, 1251, 1330));
  const door = f >= 1346 ? E.smooth(ramp(f, 1346, 1366)) * (f >= 1802 ? 0 : 1) : 0;
  return { oven, fire, dough, loaves, win, frost, clock: clockAt(f), door, shut };
};

// ---------- caméras ----------
const K = (f, at, o = {}, e = {}) => ({ f, ...frameOn(at, { s: 0.9, ...o }), ...e });
const R = (f, pos, look, fov = 40, e = {}) => ({ f, pos, look, fov, ...e });
const HOOK0 = R(0, [1.3, 1.35, -1.0], [0.9, 1.35, -3.2], 52);
const baseCam = (f) => {
  const S = shotAt(f);
  switch (S.id) {
    case 'hook': return camFromKeys([HOOK0, R(24, [-3.2, 1.2, -0.2], [-3.6, 1.0, -3.0], 44), R(52, [-2.6, 1.4, -0.4], [-3.5, 0.95, -3.0], 44), R(77, [1.0, 1.4, -0.9], [0.9, 1.35, -3.2], 50)], f);
    case 'village': return crane([SX, 0, -4.5], f, 78, 82, { from: { r: 22, h: 10, yaw: -24, lookUp: 2.6 }, to: { r: 11, h: 2.6, yaw: 6, lookUp: 3.0 }, fov: 44 });
    case 'heure': return camFromKeys([R(160, [-0.2, 2.0, -0.6], [-0.6, 2.3, -4.0], 30), R(207, [-0.7, 2.05, -1.0], [-0.6, 2.25, -4.0], 30)], f);
    case 'seule': return camFromKeys([K(208, NOTEP, { headW: 0.27, yaw: -10, low: 6, frameY: 0.4 }), K(280, NOTEP, { headW: 0.31, yaw: 6, frameY: 0.4 }), K(338, NOTEP, { headW: 0.38, yaw: -3, low: 12, frameY: 0.42, dutch: 4 })], f);
    case 'petrit': return camFromKeys([K(339, TBF, { headW: 0.3, yaw: -12, low: 6, frameY: 0.4 }), K(424, TBF, { headW: 0.33, yaw: 10, low: 8, frameY: 0.4 })], f);
    case 'gele': return camFromKeys([R(425, [1.8, 1.9, -1.4], [3.0, 1.9, -4.0], 34), R(452, [2.2, 1.9, -1.4], [3.0, 1.9, -4.0], 34), R(462, [1.2, 1.5, -1.3], [0.8, 1.0, -2.9], 40, { ease: 0 }), R(501, [1.0, 1.25, -1.9], [0.8, 0.98, -2.9], 34)], f);
    case 'pose': return f < 546 ? follow((g) => nour(g).pos, f, { headW: 0.3, yaw: -8, lag: 6, lead: 0.4, s: 0.9, low: 4, frameY: 0.4 }) : camFromKeys([K(546, [-1.0, 0, -1.9], { headW: 0.3, yaw: 6, frameY: 0.4 }), R(575, [-1.2, 1.4, -1.4], [-1.4, 1.0, -3.3], 36), R(600, [-1.3, 1.25, -1.6], [-1.4, 0.98, -3.3], 32)], f);
    case 'attend': return camFromKeys([K(601, STOOL, { headW: 0.32, yaw: -8, low: 10, frameY: 0.4, sit: true }), K(657, STOOL, { headW: 0.36, yaw: 4, low: 14, frameY: 0.4, sit: true })], f);
    case 'gonfle': return camFromKeys([R(658, [-1.4, 1.35, -1.7], [-1.4, 1.0, -3.3], 36), R(690, [-1.4, 1.25, -2.0], [-1.4, 1.05, -3.3], 32), R(722, [-1.1, 1.4, -1.0], [-1.4, 1.1, -3.3], 40)], f);
    case 'enfourne': return camFromKeys([R(723, [-1.4, 1.4, 0.8], [-2.4, 1.1, -2.6], 50), R(748, [-2.3, 1.35, 0.5], [-3.05, 1.1, -2.5], 50), R(762, [-3.3, 1.3, -0.3], [-3.6, 0.95, -3.1], 40), R(780, [-3.2, 1.3, -0.6], [-3.5, 0.95, -3.1], 40)], f);
    case 'horloge': return f < 830 ? camFromKeys([R(781, [-0.4, 2.1, -0.4], [-0.6, 2.3, -4.0], 30), R(830, [-0.5, 2.15, -1.2], [-0.6, 2.3, -4.0], 30)], f) : camFromKeys([K(831, OVENF, { headW: 0.3, yaw: 8, low: 10, frameY: 0.4, dutch: 5 }), K(867, OVENF, { headW: 0.4, yaw: -2, low: 16, frameY: 0.42, dutch: 5 })], f);
    case 'porte': return camFromKeys([R(868, [-3.3, 1.3, -0.3], [-3.6, 0.95, -3.0], 42), R(905, [-2.0, 1.4, 0.6], [-3.0, 1.1, -2.6], 50), K(941, OVENF, { headW: 0.3, yaw: 10, low: 8, frameY: 0.4, dutch: 4 })], f);
    case 'pale': return camFromKeys([K(942, OVENF, { headW: 0.28, yaw: -8, low: 4, frameY: 0.4 }), K(1000, OVENF, { headW: 0.33, yaw: 6, low: 10, frameY: 0.4, dutch: -3 }), K(1055, OVENF, { headW: 0.38, yaw: -2, low: 14, frameY: 0.42, dutch: -3 })], f);
    case 'sauf': return crane([SX, 0, -4.5], f, 1056, 84, { from: { r: 10, h: 2.6, yaw: 6, lookUp: 3.0 }, to: { r: 22, h: 9, yaw: -22, lookUp: 2.6 }, fov: 44 });
    case 'rallume': return f < 1195 ? camFromKeys([R(1141, [-3.3, 1.3, -0.3], [-3.6, 0.95, -3.0], 42), R(1165, [-2.2, 1.4, 0.5], [-3.0, 1.1, -2.6], 50), K(1195, OVENF, { headW: 0.34, yaw: 6, low: 12, frameY: 0.4 })], f) : camFromKeys([K(1195, [-1.4, 0, -1.9], { headW: 0.28, yaw: 6, frameY: 0.4, s: 0.9 }), K(1228, TBF, { headW: 0.3, yaw: -6, low: 8, frameY: 0.4 }), K(1250, TBF, { headW: 0.36, yaw: 4, low: 12, frameY: 0.42 })], f);
    case 'file': return crane([SX + 0.3, 0, -2.5], f, 1251, 83, { from: { r: 12, h: 2.2, yaw: -16, lookUp: 1.4 }, to: { r: 7.2, h: 1.5, yaw: 8, lookUp: 1.3 }, fov: 44 });
    case 'ouvre': return f < 1395 ? camFromKeys([K(1335, DOORN, { headW: 0.3, yaw: 6, low: 8, frameY: 0.4, s: 0.9 }), K(1394, DOORN, { headW: 0.34, yaw: -4, low: 10, frameY: 0.4 })], f) : camFromKeys([R(1395, [SX - 1.0, 1.4, 1.2], [SX - 1.8, 1.3, -2.1], 46), R(1466, [SX - 1.3, 1.45, -0.2], [SX - 1.8, 1.35, -2.1], 40)], f);
    case 'patron': return camFromKeys([{ f: 1467, ...frameTwo([SX - 0.5, 0, -3.5], [SX + 3.0, 0, -2.0], { headW: 0.13, yaw: -6, s: 0.9 }) }, { f: 1495, ...frameTwo([SX - 0.5, 0, -3.5], [SX + 2.2, 0, -2.9], { headW: 0.2, yaw: 0, s: 0.9 }) }, { f: 1520, ...frameTwo([SX - 0.5, 0, -3.5], [SX + 1.0, 0, -3.3], { headW: 0.26, yaw: 4, s: 0.92, low: 8 }) }, { f: 1586, ...frameTwo([SX - 0.5, 0, -3.5], [SX + 1.0, 0, -3.3], { headW: 0.3, yaw: -4, s: 0.92, low: 12 }) }], f);
    case 'meilleur': return camFromKeys([K(1587, [SX + 1.0, 0, -3.3], { headW: 0.32, yaw: -6, low: 16, frameY: 0.4, s: 0.95 }), K(1644, [SX + 1.0, 0, -3.3], { headW: 0.4, yaw: 4, low: 20, frameY: 0.42, s: 0.95 })], f);
    case 'lecon': return camFromKeys([K(1645, [SX - 0.5, 0, -3.5], { headW: 0.3, yaw: 6, low: 10, frameY: 0.4 }), K(1740, [SX - 0.5, 0, -3.5], { headW: 0.34, yaw: -6, low: 14, frameY: 0.4 }), K(1801, [SX - 0.5, 0, -3.5], { headW: 0.38, yaw: 2, low: 18, frameY: 0.42, dutch: 3 })], f);
    case 'fin': return camFromKeys([R(1802, [-3.6, 1.3, -0.4], [-3.6, 1.0, -3.1], 42), R(1850, [-2.4, 1.4, 0.2], [-3.2, 1.0, -3.0], 46), { ...HOOK0, f: 1880 }, { ...HOOK0, f: 1915 }], f);
  }
  return HOOK0;
};
const TR = [{ a: 78, type: 'whip', dir: 1 }, { a: 160, type: 'push' }, { a: 1056, type: 'whip', dir: -1 }, { a: 1141, type: 'whip', dir: 1 }, { a: 1251, type: 'whip', dir: -1 }, { a: 1802, type: 'whip', dir: 1 }];
export const camAt = (f) => {
  const T = TR.find((t) => f >= t.a - 6 && f < t.a + 6);
  if (T) return transition(T.type, baseCam(T.a - 6), baseCam(T.a + 6), f, T.a - 6, 12, { dir: T.dir || 1 });
  const c = baseCam(f);
  return f >= 1056 && f < 1060 ? c : c;
};
const FG = { gele: 'pate', pale: 'pale', lecon: 'pain' };
export const dofAt = (f) => { const C = camAt(f), d = Math.hypot(C.pos[0] - C.look[0], C.pos[1] - C.look[1], C.pos[2] - C.look[2]); return FG[shotAt(f).id] ? { focus: d, cinf: 8, near: 3 } : { focus: d, cinf: 8 }; };

// ---------- effets 3D ----------
const OVM = [-3.6, 0.95, -2.7];
export const envAt = (f) => {
  const S = shotAt(f);
  switch (S.id) {
    case 'hook': return { motes: 0.9, embers: [{ at: OVM, f0: 0, rate: 14 }], smoke: [{ at: [-3.6, 3.8, -3.8], f0: 0, f1: 80, rate: 3, size: 0.3, col: '#cccccc', rise: 0.4 }] };
    case 'village': return { motes: 0.4, smoke: [{ at: [SX + 3.2, 6.6, -5.3], f0: 78, f1: 160, rate: 3, size: 0.5, col: '#ffffff', rise: 0.5 }] };
    case 'heure': case 'seule': return { motes: 0.8 };
    case 'petrit': return { motes: 1.2, spray: [{ at: [0.8, 1.05, -2.9], f0: 350, n: 40, power: 0.5, col: '#ffffff' }, { at: [0.8, 1.05, -2.9], f0: 390, n: 40, power: 0.5, col: '#ffffff' }] };
    case 'gele': return { motes: 0.6, snow: 0.05 };
    case 'pose': case 'attend': return { motes: 0.9, embers: [{ at: OVM, f0: 502, rate: 8 }] };
    case 'gonfle': return { motes: 1.0, spray: [{ at: [-1.4, 1.2, -3.3], f0: 676, n: 50, power: 0.8, col: '#ffffff' }] };
    case 'enfourne': return { motes: 0.9, sparks: [{ at: OVM, f0: 730, rate: 30, speed: 3 }], embers: [{ at: OVM, f0: 723, rate: 16 }] };
    case 'horloge': return { motes: 0.5 };
    case 'porte': return { motes: 0.4, smoke: [{ at: [-3.6, 1.0, -2.2], f0: 868, f1: 940, rate: 6, size: 0.5, col: '#dfe6f4', rise: 0.2 }], wind: [0.3, 0.4] };
    case 'pale': return { motes: 0.3 };
    case 'sauf': return { motes: 0.5, smoke: [{ at: [SX + 3.2, 6.6, -5.3], f0: 1056, f1: 1140, rate: 3, size: 0.5, col: '#ffffff', rise: 0.5 }], beams: [{ at: [SX - 10, 7, -2], yaw: 0.3, pitch: 0.35, len: 14, r: 2, col: '#ffe0a0', a: 0.12 * ramp(f, 1090, 1140) }] };
    case 'rallume': return { motes: 0.8, sparks: [{ at: OVM, f0: 1150, rate: 60, speed: 4 }], embers: [{ at: OVM, f0: 1141, rate: 20 }] };
    case 'file': return { motes: 0.8, beams: [{ at: [SX - 10, 7, -2], yaw: 0.3, pitch: 0.35, len: 14, r: 2, col: '#ffe0a0', a: 0.18 }] };
    case 'ouvre': return { motes: 1.2, smoke: [{ at: [SX, 1.6, -4.0], f0: 1346, f1: 1466, rate: 9, size: 0.45, col: '#ffe9c0', rise: 0.25 }], beams: [{ at: [SX - 10, 7, -2], yaw: 0.3, pitch: 0.35, len: 14, r: 2, col: '#ffe0a0', a: 0.2 }] };
    case 'patron': case 'meilleur': case 'lecon': return { motes: 1.0, beams: [{ at: [SX - 10, 7, -2], yaw: 0.3, pitch: 0.35, len: 14, r: 2, col: '#ffd890', a: 0.22 }] };
    case 'fin': return { motes: 0.9, embers: [{ at: OVM, f0: 1802, rate: 14 }], smoke: [{ at: [-3.6, 3.8, -3.8], f0: 1802, f1: 1915, rate: 3, size: 0.3, col: '#cccccc', rise: 0.4 }] };
  }
  return { motes: 0.3 };
};

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.nour = { tunic: '#e07a30', skin: '#b88660', hair: '#2a1a12', brows: '#2a1a12', apron: '#18b8d8', hat: 'foulard', hatCol: '#f2b52a', scarf: '#d6322e' };
  O.nour2 = { ...O.nour, scarf: null };
  O.albert = { tunic: '#f4f1ea', skin: '#e9b890', hair: '#c9c4bc', moustache: '#c9c4bc', brows: '#a9a49c', stout: true, buttons: true, hat: 'toqueB', apron: '#fbf8ef', cuffs: '#ffffff' };
  O.v1 = { tunic: '#3a6ad8', skin: '#f0c8a0', hair: '#5a3a22', brows: '#4a2a1a', cap: '#e8483a' };
  O.v2 = { tunic: '#14a88a', dress: '#14a88a', skin: '#a9724a', hair: '#1e1714', brows: '#1e1714', bun: '#1e1714', glasses: true };
  O.v3 = { tunic: '#7a3aa8', skin: '#ecc09a', hair: '#dcdce2', brows: '#b0b0b8', stout: true, moustache: '#dcdce2' };
  O.v4 = { tunic: '#d6322e', skin: '#c58e66', hair: '#2a1e1a', brows: '#2a1e1a', thin: true, hat: 'bonnet', hatCol: '#3f9ad8' };
  O.v5 = { tunic: '#ffd23a', dress: '#ffd23a', skin: '#f3cfae', hair: '#8a4a22', braids: '#8a4a22', ribbon: '#e05a9a', brows: '#6a3a1a' };
  O.v6 = { tunic: '#7cc043', skin: '#8a5a38', hair: '#1a1210', brows: '#1a1210', stout: true, cap: '#2f2f3a' };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), tilt: q(I.tilt, 0), headTilt: q(I.headTilt, 0), ...o }; };

// expressions de Nour : choc, inquiète, déterminée, soulagée, paniquée, fière
const EXN = [[0, 'shock'], [30, 'nervous'], [208, 'nervous'], [300, 'pained'], [339, 'stubborn'], [425, 'nervous'], [502, 'stubborn'], [601, 'squint'], [658, 'grin'], [723, 'stubborn'], [781, 'shock'], [868, 'pained'], [942, 'pained'], [1141, 'stubborn'], [1200, 'sly'], [1335, 'nervous'], [1380, 'smile'], [1467, 'nervous'], [1542, 'shock'], [1587, 'proud'], [1700, 'smile'], [1756, 'proud'], [1802, 'grin']];
const exprN = (f) => EXN.reduce((a, [k, e]) => (f >= k ? e : a), 'neutral');
const VILL = [['v1', -4.4, -1.6], ['v2', -3.4, -2.3], ['v3', -2.4, -1.7], ['v4', -1.4, -2.3], ['v5', 1.6, -2.2], ['v6', 2.6, -1.6], ['v1', 3.6, -2.3], ['v2', 4.6, -1.7], ['v4', 5.6, -2.2], ['v3', -5.4, -2.0]];
export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [], tint = TINT(S);
  const fig = (who, seed, o, pos, ex = {}) => out.push(R_(T, who, life(f, seed, o), pos, { tint, ...ex }));
  const n = nour(f), ex = exprN(f), step = q((f * 0.08) % 1, 2);
  if (n) {
    const p = n.pos, whoN = f >= 578 && f < 1802 ? 'nour2' : 'nour';
    let o = { expr: ex, L: 'hip', R: 'hip', look: 0 }, extra = {};
    switch (n.mode) {
      case 'hook': o = { ...o, L: 'head', R: 'hip', wv: q(f * 0.4, 1), look: -0.2 }; extra = tremble(f, 0.006, 3); break;
      case 'note': o = f < 300 ? { ...o, L: 'show', R: 'hip', holdL: 'paper', look: 0.2 } : { ...o, L: 'hang', R: 'hang', look: 0 }; break;
      case 'knead': o = { ...o, L: 'push', R: 'push', look: -0.2 }; extra = { dy: Math.abs(Math.sin(f * 0.6)) * 0.015, roll: Math.sin(f * 0.6) * 0.03, marks: false }; break;
      case 'carry': o = { ...o, L: 'carry', R: 'carry', holdL: 'pate', step, look: -0.4 }; break;
      case 'cover': o = { ...o, L: f < 575 ? 'lift' : 'hip', R: f < 575 ? 'reach' : 'hip', look: -0.6 }; break;
      case 'wait': o = { ...o, L: 'chin', R: 'hip', sit: true, seat: 'stool', look: -0.6, expr: f < 640 ? 'squint' : 'grin' }; break;
      case 'cheer': o = { ...o, L: 'up', R: 'up', look: -0.5, expr: 'grin' }; extra = hop(f, 692, 0.2, 14); break;
      case 'run': o = { ...o, L: 'push', R: 'push', run: true, step, look: -0.4, holdR: 'pelle' }; break;
      case 'oven': o = { ...o, L: 'hip', R: 'show', holdR: 'pelle', look: -0.3 }; break;
      case 'frozen': o = { ...o, L: 'head', R: 'head', wv: 0, look: 0.6, expr: 'shock' }; extra = tremble(f, 0.01, 5); break;
      case 'panic': o = { ...o, L: 'head', R: 'head', wv: q(f * 0.4, 1), look: -0.5 }; extra = tremble(f, 0.012, 7); break;
      case 'pale': o = { ...o, L: 'hip', R: 'show', holdR: 'pale', look: 0, expr: f < 1000 ? 'pained' : 'dazed' }; break;
      case 'stoke': o = { ...o, L: 'push', R: 'push', holdR: 'pelle', look: -0.3, expr: 'stubborn' }; extra = { dy: Math.abs(Math.sin(f * 0.5)) * 0.012 }; break;
      case 'knead2': o = { ...o, L: 'push', R: 'push', look: 0.4 }; extra = { dy: Math.abs(Math.sin(f * 0.6)) * 0.015, roll: Math.sin(f * 0.6) * 0.03, marks: false }; break;
      case 'door': o = { ...o, L: f < 1366 ? 'hang' : 'wave', R: 'show', holdR: 'pain', look: 0, expr: f < 1380 ? 'nervous' : 'grin' }; break;
      case 'taste': o = { ...o, L: 'hang', R: 'hang', look: 0.7, expr: f < 1500 ? 'nervous' : f < 1542 ? 'nervous' : 'shock' }; break;
      case 'proud': o = { ...o, L: f >= 1756 ? 'fist' : f >= 1704 ? 'point' : 'hip', R: 'show', holdR: f >= 1704 && f < 1756 ? undefined : 'pain', look: f >= 1704 ? 0 : 0.6, headTilt: 5 }; break;
      case 'end': o = { ...o, L: 'hip', R: 'show', holdR: 'pain', look: -0.3, expr: 'grin' }; break;
    }
    if (o.holdR === undefined) delete o.holdR;
    fig(whoN, 6, o, p, { s: 0.9, tint, ...extra });
  }
  // ---- monsieur Albert, le patron ----
  const al = albert(f);
  if (al) {
    const tasted = f >= 1530, big = f >= 1587;
    let o = { expr: 'squint', L: 'hang', R: 'hang', look: -0.4, headTilt: 3 };
    if (al.mode === 'limp') o = { ...o, step, L: 'hang', R: 'hang', look: -0.5, expr: 'pained' };
    else o = { ...o, L: 'chin', R: 'show', holdR: f < 1560 ? 'pain' : undefined, look: -0.2, expr: big ? 'laugh' : tasted ? 'grin' : 'squint', headTilt: 5 };
    if (o.holdR === undefined) delete o.holdR;
    fig('albert', 18, o, al.pos, { s: 1.0, ...(al.mode === 'limp' ? { roll: 0.05 * Math.sin(f * 0.4), dy: Math.abs(Math.sin(f * 0.4)) * 0.025 } : {}), ...(o.expr === 'laugh' ? { dy: Math.abs(Math.sin(f * 0.5)) * 0.03, roll: Math.sin(f * 0.5) * 0.04, marks: false } : {}) });
  }
  // ---- la file du village devant la boulangerie ----
  if (f >= 1251 && f < 1802) {
    const door = f >= 1346, ahead = f >= 1380;
    VILL.forEach(([who, dx, z], i) => {
      if (f >= 1467 && f < 1802 && Math.abs(dx - 0.2) < 3.0) return;
      if (f >= 1467 && f < 1802 && Math.abs(dx - 0.2) < 4.4 && S.id !== 'lecon') { /* à la limite du champ : reste */ }
      const wob = Math.abs(Math.sin(f * 0.25 + i)) * 0.012;
      const ex_ = !door ? (i % 2 ? 'squint' : 'smile') : ahead ? (i % 3 ? 'grin' : 'laugh') : 'smile';
      fig(who, 20 + i, { expr: ex_, L: i % 3 === 0 ? 'chin' : 'hang', R: 'hang', look: -0.2 * (i % 2 ? 1 : -1) + 0.3 }, [SX + dx, 0, z + (f >= 1467 ? 0 : 0)], { s: 0.95, dy: wob, marks: false });
    });
  }
  // objets au premier plan, flous
  if (FG[S.id]) { const cam = camAt(f); out.push(fgCard(cam, T.fgProp(FG[S.id], { seed: 2 }), { key: 'fg' + S.id, side: S.id === 'gele' ? -1 : 1, dist: 1.15, drop: 0.6, s: 0.5 })); }
  return out;
};
export const fxAt = (f, T) => [];
