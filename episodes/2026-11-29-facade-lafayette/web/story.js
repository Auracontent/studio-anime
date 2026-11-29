// « La fausse façade de la rue La Fayette » (Histoire vraie, France insolite) — 60,55 s, 30 fps, 1817 images. Cadres calés sur phrases.json (whisper).
// Rue (x = 0, library/facade.js) : façade z = 0 (x -7..7), porte x = 0, panneau « accès pompiers » x = 2, trottoir z 0..4.5. Coupe : x = 5000. Ciel : x = 3000. Quincampoix : x = 4000.
// Héros : Théo, le passant (veste moutarde, chapeau de paille). Secondaire : le technicien du RER (orange). Figurants : le pompier, le peintre, deux passants.
import { M as E, camFromKeys, frameOn, frameTwo, clamp, lerp, ramp, idle, blinkAt, q, shake, hop, tremble, transition, follow, track, crane, orbit, fgCard } from '../motion.js';
import { mood, blendMood } from '../moods.js';
export const FPS = 30, TOTAL = 1817, DECK = 0;
const CX = 5000, SKX = 3000, QX = 4000;
export const SHOTS = [
  { id: 'hook', a: 0, b: 84 },        // Cet immeuble parisien a des fenêtres, des balcons, des portes…
  { id: 'portes', a: 85, b: 188 },    // … et personne n'y entre jamais.
  { id: 'poignee', a: 189, b: 298 },  // Regarde la porte : pas de poignée, pas de digicode.
  { id: 'fer', a: 299, b: 398 },      // Elle est en fer, peinte pour imiter le bois.
  { id: 'fenetres', a: 399, b: 511 }, // Et derrière les fenêtres, ni appartement, ni escalier.
  { id: 'puits', a: 512, b: 633 },    // Il n'y a qu'un énorme puits, qui descend sous la rue.
  { id: 'rer', a: 634, b: 738 },      // Tout en bas, les trains du RER B roulent dans un tunnel.
  { id: 'air', a: 739, b: 861 },      // Ils poussent de l'air chaud et poussiéreux, qu'il faut évacuer.
  { id: 'sauf', a: 862, b: 1042 },    // Sauf qu'au début des années quatre-vingt, impossible de planter une cheminée nue…
  { id: 'garde', a: 1043, b: 1180 },  // Alors la RATP a gardé la façade pour cacher le puits.
  { id: 'pompiers', a: 1181, b: 1332 },// Les pompiers connaissent le secret : un petit panneau « accès pompiers ».
  { id: 'dizaine', a: 1333, b: 1455 },// Et ce n'est pas la seule : Paris cache une dizaine de fausses façades.
  { id: 'quinc', a: 1456, b: 1572 },  // Rue Quincampoix, c'est un trompe-l'œil peint sur une cheminée.
  { id: 'fin', a: 1573, b: 1669 },    // Alors, la prochaine fois que tu passes rue La Fayette, regarde bien ces fenêtres.
  { id: 'respire', a: 1670, b: 1816 },// Elles ne regardent personne… mais l'immeuble, lui, respire toute la journée.
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

// ---------- lumière : jour chaud (accroche) -> froid (derrière les fenêtres) -> lampe (puits, tunnel) -> jour -> doré (la façade se rabat) -> jour ----------
const JOUR = mood('jour', { exposure: 1.2, gamma: 1.08 });
const FROID = mood('froid', { exposure: 1.05, gamma: 1.15 });
const LAMPE = mood('lampe', { exposure: 1.35, gamma: 1.5 });
const DORE = mood('dore', { exposure: 1.25, gamma: 1.12 });
export const lightFor = (S, f) => {
  if (f < 399) return JOUR;
  if (f < 450) return blendMood(JOUR, FROID, ramp(f, 399, 450));
  if (f < 634) return blendMood(FROID, LAMPE, ramp(f, 520, 600));
  if (f < 862) return LAMPE;
  if (f < 1043) return blendMood(LAMPE, JOUR, ramp(f, 862, 880));
  if (f < 1333) return blendMood(JOUR, DORE, ramp(f, 1043, 1080));
  if (f < 1573) return blendMood(DORE, JOUR, ramp(f, 1333, 1350));
  return JOUR;
};
const TINT = (f) => (f >= 399 && f < 862 ? '#dfe8ff' : f >= 1043 && f < 1333 ? '#ffe9c4' : '#fff1dc');

// ---------- positions ----------
const smooth = E.smooth;
const walkers = (f) => [{ x: -10 + 0.034 * f, z: 4.0, id: 'w1' }, { x: 12 - 0.03 * (f - 1573), z: 3.9, id: 'w2' }];
const THEO = (f) => {
  if (f < 120) { const k = smooth(clamp(f / 110)); return { pos: [lerp(-4.6, -1.0, k), 0, lerp(2.9, 1.3, smooth(ramp(f, 50, 118)))], mode: 'walk', step: q((f * 0.045) % 1, 2) }; }
  if (f < 189) return { pos: [-1.0, 0, 1.3], mode: 'pushdoor' };
  if (f < 250) return { pos: [-1.0, 0, 1.3], mode: 'search' };
  if (f < 299) return { pos: [-1.0, 0, 1.3], mode: 'shrug' };
  if (f < 399) return { pos: [-1.0, 0, 1.3], mode: 'scratch' };
  if (f >= 862 && f < 1181) return { pos: [-0.55, 0, 3.0], mode: f < 1043 ? 'grimace' : f < 1090 ? 'amaze' : 'proud' };
  if (f >= 1181 && f < 1333) return { pos: [3.7, 0, 2.3], mode: 'point' };
  if (f >= 1573) return { pos: [-4.2, 0, 2.7], mode: f < 1670 ? 'look' : 'lookEnd' };
  return null;
};
const PEINTRE = [QX - 0.5, 9.18, 1.3];

// ---------- caméras ----------
const R = (f, pos, look, fov = 40, e = {}) => ({ f, pos, look, fov, ...e });
const sh = (c, dx) => ({ ...c, pos: [c.pos[0] + dx, c.pos[1], c.pos[2]], look: [c.look[0] + dx, c.look[1], c.look[2]] });
const K = (f, at, o = {}, e = {}) => ({ f, ...frameOn(at, { s: 1, ...o }), ...e });
const hk = (f) => { const x = THEO(f).pos[0]; return R(f, [x + 0.5, 2.0, 9.6], [x + 0.9, 3.3, 0], 46, { roll: f ? -0.5 : 1.8 }); };
const HOOK0 = () => ({ f: 1816, ...baseCam(0) });
const ct = (f) => (f < 745 ? lerp(-12, 42, ramp(f, 634, 738)) : lerp(-40, 40, ramp(f, 752, 861)));
const baseCam = (f) => {
  const S = shotAt(f);
  switch (S.id) {
    case 'hook': return camFromKeys([hk(0), hk(42), hk(84)], f);
    case 'portes': return camFromKeys([{ ...hk(84), f: 85 }, K(130, [-1.0, 0, 1.3], { headW: 0.2, yaw: 10, low: 8, frameY: 0.44 }), K(188, [-1.0, 0, 1.3], { headW: 0.27, yaw: -8, low: 12, frameY: 0.46 })], f);
    case 'poignee': return camFromKeys([R(189, [0.9, 1.5, 4.7], [-0.3, 1.5, 0], 40, { roll: 3 }), K(250, [-1.0, 0, 1.3], { headW: 0.3, yaw: 18, low: 14, frameY: 0.44, dutch: 4 }), K(298, [-1.0, 0, 1.3], { headW: 0.38, yaw: 10, low: 8, frameY: 0.46, dutch: -3 })], f);
    case 'fer': return camFromKeys([R(299, [0.7, 1.6, 3.4], [-0.35, 1.45, 0], 40), R(350, [-0.5, 1.6, 3.0], [-0.62, 1.5, 0], 40), R(398, [-0.5, 1.6, 2.5], [-0.62, 1.5, 0], 38, { roll: -2 })], f);
    case 'fenetres': return camFromKeys([R(399, [0.3, 8.6, 12.5], [0, 10.8, 0], 44), R(440, [0.1, 11.4, 3.4], [0, 10.9, -4], 46), R(470, [0, 10.8, -1.4], [0, 6.5, -7], 54), R(511, [0.6, 10.6, -3.6], [0, 0, -6.5], 58)], f);
    case 'puits': return camFromKeys([R(512, [0.6, 10.6, -3.6], [0, 0, -6.5], 58), R(570, [2.4, -3, -4.4], [0, -12, -6.5], 62), R(633, [2.2, -12, -3.8], [0, -17, -6.2], 58)], f);
    case 'rer': {
      if (f < 700) return camFromKeys([R(634, [CX - 3, -4, 38], [CX, -4, 7], 48), R(672, [CX - 3, -4.5, 36], [CX, -4.5, 7], 48), R(700, [CX - 2, -7.0, 19], [CX + 1, -7.4, 7], 42)], f);
      return track((g) => [CX + ct(g) - 2, -7.6, 7], f, [3.5, 0.6, 12.5], { lag: 3, fov: 44, lookUp: 0 });
    }
    case 'air': return camFromKeys([K(739, [CX - 9.5, -9.4, 5.2], { s: 0.85, headW: 0.3, yaw: -14, frameY: 0.44 }), K(778, [CX - 9.5, -9.4, 5.2], { s: 0.85, headW: 0.26, yaw: -4, frameY: 0.44 }), R(815, [CX - 2, -6.0, 15.5], [CX + 3, -6.0, 7], 44), R(861, [CX + 3.5, 1.5, 26], [CX + 5, -1.5, 7], 48)], f);
    case 'sauf': return camFromKeys([R(862, [-14, 3.5, 36], [0, 9, 0], 50, { roll: 3 }), R(925, [-6, 3, 26], [0, 8, 0], 48, { roll: 1 }), frameTwoK(990), frameTwoK(1042)], f);
    case 'garde': return camFromKeys([R(1043, [-4, 1.2, 14.5], [0, 7.5, 0], 52, { roll: 2 }), R(1090, [3.5, 2.4, 17], [0, 8.2, 0], 50), frameTwoK(1130, { headW: 0.27, low: 10 }), frameTwoK(1180, { headW: 0.32, low: 8, yaw: -8 })], f);
    case 'pompiers': return camFromKeys([sh(K(1181, [1.1, 0, 1.5], { headW: 0.3, yaw: -10, low: 8, frameY: 0.46 }), 0.35), sh(K(1255, [1.1, 0, 1.5], { headW: 0.32, yaw: 6, low: 6, frameY: 0.46 }), 0.45), R(1260, [2.2, 1.55, 3.0], [2.0, 1.5, 0], 36), R(1332, [2.05, 1.55, 2.3], [2.0, 1.5, 0], 34, { roll: 2 })], f);
    case 'dizaine': return orbit([SKX, 12, 0], f, 1333, { r: 112, h: 78, speed: 4.5, start: 205, lookUp: 12, fov: 46 });
    case 'quinc': return camFromKeys([R(1456, [QX - 3, 3, 24], [QX, 9, 0], 48, { roll: 3 }), K(1500, PEINTRE, { headW: 0.2, yaw: -16, frameY: 0.46, s: 0.95 }), K(1572, PEINTRE, { headW: 0.3, yaw: -6, frameY: 0.46, s: 0.95, low: 4 })], f);
    case 'fin': return camFromKeys([R(1573, [-6.2, 1.6, 9], [-4.6, 4.2, 0], 48, { roll: 3 }), K(1620, [-4.2, 0, 2.7], { headW: 0.26, yaw: 18, low: 14, frameY: 0.46, dutch: 3 }), R(1669, [-5.4, 2.0, 9.6], [-2.8, 5.8, 0], 48, { roll: 1 })], f);
    case 'respire': return camFromKeys([R(1670, [-5.4, 2.0, 9.6], [-2.8, 5.8, 0], 48, { roll: 1 }), R(1740, [-6.2, 2.4, 10.8], [-5.0, 5.4, 0], 46, { roll: 1.5 }), HOOK0()], f);
  }
  return HOOK0();
};
function frameTwoK(f, o = {}) { return { f, ...frameTwo([-0.55, 0, 3.0], [0.55, 0, 3.0], { headW: 0.25, yaw: 0, low: 12, dutch: 3, frameY: 0.42, ...o }) }; }
// transitions entre lieux (au milieu : a)
const TR = [{ a: 399, type: 'whip', dir: 1 }, { a: 634, type: 'drop', dir: 1 }, { a: 862, type: 'whip', dir: -1 }, { a: 1181, type: 'push', dir: 1 }, { a: 1333, type: 'rise', dir: 1 }, { a: 1456, type: 'whip', dir: 1 }, { a: 1573, type: 'drop', dir: 1 }];
export const camAt = (f) => {
  const T = TR.find((t) => f >= t.a - 6 && f < t.a + 6);
  if (T) return transition(T.type, baseCam(T.a - 6), baseCam(T.a + 6), f, T.a - 6, 12, { dir: T.dir });
  let c = baseCam(f);
  if (f >= 862 && f < 878) c = shake(c, f, 862, 0.07, 14);              // le sting : « Sauf que… »
  if (f >= 1066 && f < 1090) c = shake(c, f, 1066, 0.08, 16);           // la façade claque
  if (f >= 300 && f < 380) c = shake(c, f, 300 + 14 * Math.floor((f - 300) / 14), 0.01, 8);
  if (f >= 650 && f < 740) c = shake(c, f, 650, 0.02, 90);
  return c;
};
const FG = { fer: 'coin', fin: 'leaves', respire: 'leaves' };
export const dofAt = (f) => { const S = shotAt(f), C = camAt(f), d = Math.hypot(C.pos[0] - C.look[0], C.pos[1] - C.look[1], C.pos[2] - C.look[2]);
  if (S.id === 'dizaine' || S.id === 'puits') return { focus: d, cinf: 2 };
  return FG[S.id] ? { focus: d, cinf: 8, near: 3 } : { focus: d, cinf: 8 }; };

// ---------- monde ----------
export const worldAt = (f) => {
  const W = {};
  W.fac = f < 845 ? 1 : f < 1043 ? 0 : clamp((f - 1043) / 30);
  W.scratch = ramp(f, 312, 348);
  W.train = lerp(-45, 45, ramp(f, 585, 640));
  W.ctrain = ct(f);
  W.pins = f < 1362 ? 0 : clamp((f - 1362) / 80) * 10;
  W.paint = ramp(f, 1484, 1566);
  W.breath = f >= 1670 ? Math.sin((f - 1670) * 0.075) : 0;
  W.glow = ramp(f, 512, 600);
  return W;
};

// ---------- effets 3D ----------
const BR = { at: [CX + 5, 0, 7.3] };
export const envAt = (f) => {
  const S = shotAt(f);
  if (S.id === 'puits' || S.id === 'fenetres') return { motes: 0.9, beams: [{ at: [0.5, 16, -6], yaw: 0, pitch: 1.5, len: 20, r: 2.6, col: '#cfe0ff', a: 0.26 * ramp(f, 420, 470) }] };
  if (S.id === 'rer') return { motes: 0.8 };
  if (S.id === 'air') return { motes: 1, smoke: [
    { at: [CX + 1, -7.5, 5], f0: 739, f1: 861, rate: 7, size: 1.3, rise: 0.5, col: '#f2dcb4' }, { at: [CX + 5, -5, 7.4], f0: 739, f1: 861, rate: 9, size: 1.2, rise: 1.4, col: '#f2dcb4' },
    { at: [CX + 5, -2.4, 7.4], f0: 752, f1: 861, rate: 8, size: 1.2, rise: 1.4, col: '#f2dcb4' }, { at: [CX + 5, 0.4, 7.4], f0: 765, f1: 861, rate: 8, size: 1.4, rise: 1.2, col: '#f2dcb4' }] };
  if (S.id === 'garde') return { motes: 0.7, spray: f >= 1066 ? [{ at: [0, 0.3, 3], f0: 1066, n: 160, power: 5, col: '#e8dcc8' }, { at: [-5, 0.3, 3], f0: 1068, n: 90, power: 4, col: '#e8dcc8' }, { at: [5, 0.3, 3], f0: 1068, n: 90, power: 4, col: '#e8dcc8' }] : undefined };
  if (S.id === 'dizaine') return { motes: 0.4, wind: [1, 0] };
  if (S.id === 'respire') return { motes: 0.9, wind: [0.8, -0.4], smoke: [{ at: [-3, 18.3, -2.6], f0: 1670, f1: 1816, rate: 4, size: 1.2, rise: 0.6, col: '#fff1d8' }, { at: [0.3, 18.3, -2.6], f0: 1672, f1: 1816, rate: 4, size: 1.3, rise: 0.6, col: '#fff1d8' }, { at: [4.5, 18.3, -2.6], f0: 1676, f1: 1816, rate: 4, size: 1.2, rise: 0.6, col: '#fff1d8' }] };
  return { motes: 0.9 };
};

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.theo = { tunic: '#e0a82a', skin: '#c98b62', hair: '#2b211c', brows: '#2b211c', hat: 'paille', lapels: true, buttons: true, cuffs: '#6a4a2a' };
  O.tech = { tunic: '#ff7a1a', skin: '#8a5a3a', hat: 'hardhat', hatCol: '#f2c230', moustache: '#2b211c', brows: '#2b211c', stout: true, cuffs: '#f2c230', belt: true };
  O.pomp = { tunic: '#c8312c', skin: '#f1c9a4', hat: 'hardhat', hatCol: '#c8312c', brows: '#4a3222', moustache: '#4a3222', buttons: true, cuffs: '#f2c230', epaulettes: true, belt: true };
  O.peintre = { tunic: '#3f9ad8', skin: '#f3cfae', cap: '#2a2f3a', apron: '#f6f1e6', moustache: '#8a5a2a', brows: '#6a4a2a', thin: true };
  O.pieton1 = { tunic: '#7a3aa8', skin: '#f3cfae', hair: '#6a3a1a', brows: '#4a2a14', pattern: 'stripes', patternCol: '#a878d0' };
  O.pieton2 = { tunic: '#2fa86a', skin: '#a9724a', hair: '#1a1410', brows: '#1a1410', thin: true };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), tilt: q(I.tilt, 0), headTilt: q(I.headTilt, 0), ...o }; };
const pick = (L, f) => L.reduce((a, [k, e]) => (f >= k ? e : a), L[0][1]);
const EXT = [[0, 'shock'], [85, 'squint'], [189, 'squint'], [250, 'pained'], [299, 'determined'], [338, 'shock'], [862, 'pained'], [940, 'squint'], [1043, 'shock'], [1090, 'grin'], [1130, 'proud'], [1181, 'grin'], [1573, 'smug'], [1640, 'sly'], [1670, 'smile']];
export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [], tint = TINT(f);
  const fig = (who, seed, o, pos, ex = {}) => out.push(R_(T, who, life(f, seed, o), pos, { tint, ...ex }));
  // ---- Théo ----
  const t = THEO(f);
  if (t) {
    let o = { expr: pick(EXT, f), L: 'hang', R: 'hang', look: 0.3, headTilt: 0 }, ex = { s: 1.0 };
    switch (t.mode) {
      case 'walk': o = { ...o, L: 'hang', R: 'up', look: -0.2, step: t.step, headTilt: 5 }; ex = { ...ex, dy: Math.abs(Math.sin(t.step * Math.PI * 2)) * 0.03, ...(f < 30 ? hop(f, 0, 0.06, 8) : {}) }; break;
      case 'pushdoor': o = { ...o, L: 'push', R: 'push', look: -0.1 }; ex = { ...ex, dx: 0.03 * Math.sin(f * 0.8) }; break;
      case 'search': o = { ...o, L: 'hang', R: 'reach', look: 0.6, headTilt: -4 }; ex = { ...ex, dx: 0.02 * Math.sin(f * 0.5) }; break;
      case 'shrug': o = { ...o, L: 'shrug', R: 'shrug', look: 0.2, headTilt: 6 }; ex = { ...ex, ...hop(f, 252, 0.08, 8) }; break;
      case 'scratch': o = { ...o, L: 'hang', R: 'reach', holdR: 'coin', look: 0.8 }; ex = { ...ex, dx: f < 338 ? 0.03 * Math.sin(f * 1.1) : 0, ...(f >= 338 ? hop(f, 338, 0.14, 12) : {}) }; if (f >= 345) o = { ...o, L: 'head', R: 'hang', holdR: undefined }; break;
      case 'grimace': o = { ...o, L: 'cross', R: 'cross', look: 0.6, headTilt: -4 }; ex = { ...ex, ...tremble(f, 0.004, 3) }; break;
      case 'amaze': o = { ...o, L: 'up', R: 'point', look: 0.7, headTilt: 6 }; ex = { ...ex, ...hop(f, 1076, 0.12, 10) }; break;
      case 'proud': o = { ...o, L: 'hip', R: 'show', look: 0.6, headTilt: 5, expr: 'grin' }; break;
      case 'point': o = { ...o, L: 'hip', R: 'point', look: -0.9, headTilt: 3, expr: 'grin' }; break;
      case 'look': o = { ...o, L: 'hang', R: f < 1620 ? 'hang' : 'point', look: 0.6, headTilt: 8 }; break;
      case 'lookEnd': o = { ...o, L: 'hang', R: 'point', look: 0.6, headTilt: 8, expr: f < 1760 ? 'smile' : 'smug' }; break;
    }
    fig('theo', 6, o, t.pos, ex);
  }
  // ---- technicien du RER ----
  if (f >= 739 && f < 862) fig('tech', 9, { expr: f < 800 ? 'nervous' : 'pained', L: 'belly', R: f % 40 < 20 ? 'up' : 'hip', look: 0.7, headTilt: -3 }, [CX - 9.5, -9.5, 5.2], { s: 0.85, ground: -9.5, ...tremble(f, 0.004, 5) });
  if (f >= 862 && f < 1181) fig('tech', 9, f < 1043 ? { expr: 'pained', L: 'cross', R: 'cross', look: -0.6, headTilt: 4 } : { expr: f < 1090 ? 'shock' : 'proud', L: 'hip', R: f < 1090 ? 'up' : 'show', look: -0.6, headTilt: 5 }, [0.55, 0, 3.0], { s: 1.0, ...(f >= 1043 && f < 1090 ? hop(f, 1076, 0.1, 10) : {}) });
  // ---- pompier, peintre ----
  if (f >= 1181 && f < 1333) fig('pomp', 12, { expr: 'deadpan', L: 'hip', R: 'salute', look: -0.4, headTilt: 3 }, [1.1, 0, 1.5], { s: 1.0 });
  if (f >= 1456 && f < 1573) { const sw = Math.sin(f * 0.18); fig('peintre', 15, { expr: f < 1540 ? 'determined' : 'proud', L: 'hip', R: 'reach', holdR: 'tool', look: 0.4 + 0.2 * sw, headTilt: -3 }, PEINTRE, { s: 0.95, ground: PEINTRE[1], dx: 0.05 * sw }); }
  // ---- passants qui passent sans entrer ----
  if (f < 190 || f >= 1573) { const [w1, w2] = walkers(f);
    if (f < 190) fig('pieton1', 18, { expr: 'smile', L: 'hang', R: 'hang', look: 0.4, step: q((f * 0.05) % 1, 2) }, [w1.x, 0, w1.z], { s: 0.96, dy: Math.abs(Math.sin(f * 0.16)) * 0.025 });
    else if (f < 1816) fig('pieton2', 21, { expr: 'deadpan', L: 'hang', R: 'hang', look: -0.4, step: q((f * 0.05) % 1, 2) }, [w2.x, 0, w2.z], { s: 1.02, dy: Math.abs(Math.sin(f * 0.16)) * 0.025 }); }
  // ---- objet au premier plan, flou ----
  if (FG[S.id]) { const cam = camAt(f); out.push(fgCard(cam, T.fgProp(FG[S.id], { seed: 2 }), { key: 'fg' + S.id, side: S.id === 'fer' ? 1 : -1, dist: 1.1, drop: 0.62, s: FG[S.id] === 'leaves' ? 0.9 : 0.5 })); }
  return out;
};
export const fxAt = (f, T) => [];
