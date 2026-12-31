// « Elle recule la pendule de l'école » (Vie quotidienne, école) — 53,6 s, 30 fps, 1607 images. Cadres calés sur phrases.json (whisper).
// Monde : web/world.js (classe : tableau qui s'écrit, horloge, fenêtre sur l'arrêt de bus, porte, chaise, goûter, bulle de pensée de l'explication).
// Héroïne : Anaïs (11 ans, pull jaune moutarde, tresses). Moqueur : Basile (pull rouge), dans le même pétrin (en retard à 8 h 32).
// Plant : la fenêtre sur l'arrêt de bus VIDE (226-277, gros plan) -> retour (951-1000 puis 1231-1324) : même cadrage, le bus arrive.
// Boucle : le dernier plan reprend le cadre de l'image 0 : Anaïs remonte sur la chaise, sous l'horloge.
import { M as E, frameOn, frameTwo, lerp, ramp, clamp, idle, blinkAt, q, shake, posesAt, calm, crowd, transition, hop } from '../motion.js';
import { beatMood } from '../moods.js';
import { Z0, CLX, CLY, WINX, WINY, DOORX, BX } from './world.js';
export const FPS = 30, TOTAL = 1607, DECK = 0;
export const LOOP = true;
export const CHAR3 = true;
export const SHOTS = [
  ['hook', 0], ['anais', 110], ['aiguille', 154], ['plant', 226], ['surprise', 277], ['moqueur', 373], ['tableau', 440], ['gouter', 556], ['maitresse', 616], ['carnet', 680], ['moteur', 794], ['poings', 864],
  ['bus', 951], ['bulle1', 1000], ['bulle2', 1047], ['bulle3', 1145], ['retour', 1231], ['porte', 1324], ['basile', 1357], ['horloge', 1444], ['choc', 1490], ['chaise', 1530], ['boucle', 1585],
].map(([id, a], i, arr) => ({ id, a, b: (arr[i + 1]?.[1] ?? TOTAL) - 1 }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const inR = (f, a, b) => f >= a && f < b;
const sm = (f, a, b) => E.smooth(ramp(f, a, b));
const lp = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

// ---------- lumière : matin chaud (accroche, décor, moqueur), jour -> soir pendant les montées, bleu lumineux pour l'explication, doré au résultat ----------
export const BEATS = [['accroche', 0], ['decor', 110], ['moqueur', 277], ['montees', 440], ['explication', 921], ['resultat', 1231], ['fin', 1530]];
export const lightFor = (S, f) => beatMood(BEATS, f, TOTAL, { accroche: 'jour', decor: 'jour', moqueur: 'jour', montees: ['jour', 'soir'], explication: 'explication', resultat: 'dore', fin: 'jour' });

// ---------- le monde ----------
const MIN = (f) => (f < 8 ? 32 : f < 100 ? lerp(32, 29.5, sm(f, 8, 100)) : f < 154 ? 29.5 : f < 205 ? lerp(29.5, 27, sm(f, 154, 205)) : 27);
const CH0 = CLX - 0.7, CHX = (f) => (f < 205 ? CH0 : f < 245 ? lerp(CH0, 0.3, sm(f, 205, 245)) : f < 1530 ? 0.3 : lerp(0.3, CLX, sm(f, 1532, 1578)));
const BUS = (f) => {
  if (inR(f, 794, 864)) return { x: lerp(1.1, 0.15, sm(f, 794, 864)), sc: 0.34, far: true };
  if (inR(f, 951, 1000)) return { x: lerp(1.3, 0.45, E.easeOut(ramp(f, 951, 996))), sc: 0.9, brake: Math.sin(Math.PI * ramp(f, 984, 1000)) };
  if (inR(f, 1231, 1324)) return { x: f < 1240 ? 2 : lerp(1.3, 0.45, E.easeOut(ramp(f, 1240, 1270))), sc: f < 1240 ? 0 : 0.9, brake: Math.sin(Math.PI * ramp(f, 1252, 1280)), kid: f < 1289 ? null : ramp(f, 1289, 1326) };
  return { x: 2, sc: 0 };
};
export const worldAt = (f) => {
  const S = { min: MIN(f), board: ramp(f, 486, 545), snack: f < 566 ? 0 : ramp(f, 566, 580), door: f < 1480 ? 1.1 : lerp(1.1, 0, sm(f, 1480, 1520)), chairX: CHX(f), bus: BUS(f) };
  if (inR(f, 1000, 1231)) { const ph = f < 1047 ? 1 : f < 1145 ? 2 : 3, a = ph === 1 ? 1000 : ph === 2 ? 1047 : 1145, b = ph === 1 ? 1047 : ph === 2 ? 1145 : 1231; S.bub = { s: 0.62, pop: E.back(ramp(f, 1000, 1012)), ph, t: ramp(f, a, b) }; }
  return S;
};

// ---------- positions ----------
const ANA_CH = [CH0, 0.5, Z0 + 0.95 + 0.1], ANA_WIN = [0.8, 0, -2.95], ANA_REST = [-1.7, 0, -2.8];
const BAS_A = [2.15, 0, -2.2], BAS_BOARD = [-1.9, 0, -3.25], BAS_DESK = [1.6, 0, -1.6], BAS_READ = [0.95, 0, -2.8];
const MME_DOOR = [DOORX - 0.2, 0, Z0 + 0.5], MME_CLK = [-0.1, 0, -2.4], MME_END = [3.0, 0, -2.6];
const anaPos = (f) => {
  if (f < 195) return ANA_CH;
  if (f < 245) return lp(ANA_CH, ANA_WIN, sm(f, 205, 245));
  if (f < 618) return ANA_WIN;
  if (f < 660) return lp(ANA_WIN, ANA_REST, sm(f, 618, 660));
  if (f < 1575) return ANA_REST;
  return lp(ANA_REST, ANA_CH, sm(f, 1575, 1596));
};
const basPos = (f) => (f < 262 ? [3.4, 0, -1.4] : f < 300 ? lp([3.4, 0, -1.4], BAS_A, sm(f, 262, 300)) : f < 440 ? BAS_A : f < 556 ? BAS_BOARD : f < 782 ? BAS_DESK : f < 1357 ? [-0.95, 0, -2.2] : f < 1459 ? lp([DOORX - 0.2, 0, Z0 + 0.5], BAS_READ, sm(f, 1357, 1459)) : f < 1530 ? BAS_READ : lp(BAS_READ, [0.15, 0, -2.8], sm(f, 1532, 1578)));
const mmePos = (f) => (f < 616 ? MME_DOOR : f < 690 ? lp(MME_DOOR, MME_CLK, sm(f, 620, 690)) : f < 1231 ? MME_CLK : MME_END);
const nouvPos = (f) => (f < 1324 ? null : f < 1352 ? lp([DOORX - 0.1, 0, Z0 + 0.5], [2.9, 0, -1.5], E.easeOut(ramp(f, 1324, 1352))) : lp([2.9, 0, -1.5], [3.5, 0, -0.5], sm(f, 1352, 1400)));

// ---------- caméras ----------
const mk = (pos, look, fov = 40, roll = 0, extra = {}) => ({ pos, look, fov, dist: Math.hypot(look[0] - pos[0], look[1] - pos[1], look[2] - pos[2]), roll, ...extra });
const hookCam = () => mk([CLX - 0.55, 2.15, Z0 + 3.6], [CLX - 0.6, 2.2, Z0], 48);
const winCam = () => mk([WINX - 0.2, WINY + 0.7, Z0 + 4.8], [WINX - 0.15, WINY + 0.7, Z0], 46);
const CAMS = [
  { f: 0, ...hookCam() },
  { f: 110, ...frameOn(ANA_CH, { headW: 0.3, s: 0.85, yaw: -8, frameY: 0.4 }), move: 10 },
  { f: 154, ...mk([CLX + 0.05, 2.15, Z0 + 2.0], [CLX - 0.1, 2.2, Z0], 48), move: 8 },
  { f: 226, ...winCam(), move: 10 },
  { f: 277, ...frameTwo(ANA_WIN, BAS_A, { headW: 0.24, s: 0.85, yaw: -6, low: 4, frameY: 0.42 }), move: 10 },
  { f: 373, ...frameOn(BAS_A, { headW: 0.52, s: 0.9, yaw: -10, low: 8, frameY: 0.46 }), move: 7, punch: [395, 420] },
  { f: 440, ...mk([-2.7, 1.75, 1.0], [-2.7, 1.8, Z0], 64), move: 8 },
  { f: 556, ...frameOn(BAS_DESK, { headW: 0.34, s: 0.9, yaw: 10, low: 6, frameY: 0.55 }), move: 8, punch: [575] },
  { f: 616, ...mk([2.3, 1.55, 0.5], [2.4, 1.4, -3.2], 54), move: 10 },
  { f: 680, ...frameOn(MME_CLK, { headW: 0.4, s: 0.95, yaw: 14, frameY: 0.45 }), move: 8, punch: [740] },
  { f: 794, ...winCam(), move: 8 },
  { f: 864, ...frameOn(ANA_REST, { headW: 0.46, s: 0.85, yaw: 8, frameY: 0.46, dutch: 4 }), move: 8, punch: [905] },
  { f: 951, ...winCam(), move: 10, cut: true },
  { f: 1000, ...mk([BX, 3.0, 6.0], [BX, 3.0, 0], 40), move: 6, cut: true },
  { f: 1231, ...winCam(), move: 10, cut: true },
  { f: 1324, ...mk([3.0, 1.5, 1.5], [3.7, 1.2, Z0], 50), move: 8 },
  { f: 1357, ...mk([2.6, 1.5, 1.5], [3.0, 1.2, Z0], 52), move: 8 },
  { f: 1444, ...mk([0.6, 1.95, 0.6], [0.2, 1.95, Z0], 52), move: 10 },
  { f: 1490, ...frameOn(BAS_READ, { headW: 0.6, s: 0.9, yaw: 14, frameY: 0.4, low: 6 }), move: 6, punch: [1494] },
  { f: 1530, ...frameOn([-0.6, 0, -2.9], { headW: 0.22, s: 0.9, yaw: -4, frameY: 0.45 }), move: 10 },
  { f: 1585, ...hookCam(), move: 10 },
];
const TRS = [[440, 'whip', 1], [556, 'whip', 1], [1000, 'whip', 1], [1231, 'whip', -1]];
export const camAt = (f) => { for (const [b, type, dir] of TRS) if (f >= b - 5 && f < b + 5) return transition(type, calm(CAMS, b - 6), calm(CAMS, b + 4), f, b - 5, 10, { dir }); let c = calm(CAMS, f); if (f >= 1490 && f < 1500) c = shake(c, f, 1490, 0.015, 10); return c; };
export const dofAt = (f) => { const C = camAt(f); const wide = ['maitresse', 'tableau'].includes(shotAt(f).id); return { focus: C.dist ?? 5, cinf: wide ? 0.5 : 2, near: 1.2 }; };

// ---------- effets 3D ----------
export const envAt = () => ({ motes: 0.05 });

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.anais = { tunic: '#e8b422', skin: '#c89060', hair: '#2a1a12', mop: 'mop', brows: '#2a1a12', buttons: true, head: 1.12, legs: 0.9 };
  O.basile = { tunic: '#d8363a', skin: '#f4c9a4', hair: '#c8501e', mop: 'spiky', brows: '#6a2a10', lapels: '#f4f1e6', buttons: true, head: 1.0, legs: 1.05, stout: true };
  O.maitresse = { tunic: '#8a4ab8', skin: '#e8b88a', hair: '#9a98a8', mop: 'quiff', brows: '#5a5a66', lapels: '#e8dcf0', buttons: true, head: 1.02, legs: 1.0 };
  O.nouveau = { tunic: '#25b5ae', skin: '#8a5a38', hair: '#1c1210', mop: 'mop', brows: '#1c1210', buttons: true, head: 1.08, legs: 0.9, cuffs: '#f6efe0' };
  const cols = ['#6aa84a', '#3f7ad0', '#e8832a', '#6a4aa8'], skins = ['#f4c9a4', '#a8714a', '#e8b88a', '#8a5a38'];
  for (let i = 0; i < 4; i++) O['k' + i] = { tunic: cols[i], skin: skins[i], hair: ['#1c1210', '#6a3a1e', '#e8c44a', '#2a1a12'][i], mop: ['mop', 'quiff', 'spiky', 'mop'][i], brows: '#2a1a12', head: 1.05, legs: 0.9 };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I_ = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I_.bob, 3), tilt: q(I_.tilt, 0), headTilt: q(I_.headTilt, 0), ...o }; };
const talk = (f, a, b) => (f >= a && f < b ? { talk: true } : {});
const face = (dx, dz) => Math.atan2(dx, dz);
const stepAt = (f, a, b, v = 0.045) => (f >= a && f < b ? { step: q((f * v) % 1, 2) } : {});

export const actorsAt = (f, T) => {
  const out = [];
  const A = (who, seed, o, pos, ex = {}) => out.push(R_(T, who, life(f, seed, o), pos, { ground: pos[1] || DECK, ...ex }));
  // ---- Anaïs ----
  const ap = anaPos(f), onChair = f < 195 || f >= 1596;
  const ax = f < 864 ? 'determined' : f < 1231 ? 'nervous' : f < 1530 ? 'proud' : 'grin';
  const apose = f < 154 ? posesAt([[0, 'hip', 'up']], f) : f < 205 ? posesAt([[154, 'hip', 'reach']], f) : f >= 864 && f < 1000 ? posesAt([[864, 'fist', 'fist']], f) : posesAt([[205, 'hip', 'hip'], [1000, 'hip', 'hip'], [1231, 'hip', 'hip']], f);
  const anaLook = f < 1231 && f >= 226 && f < 660 ? { look: 0.6 } : { look: 0.3 };
  const hp = f >= 1575 ? hop(f, 1580, 0.35, 12) : f >= 195 && f < 215 ? hop(f, 195, 0.2, 8) : {};
  A('anais', 21, { expr: ax, ...apose, ...anaLook, ...stepAt(f, 205, 245), ...stepAt(f, 618, 660) }, ap, { s: 0.85, yaw: onChair ? 0.5 : f < 660 ? face(0.9, 0.6) : face(0.5, 1), ...hp });
  // ---- Basile (apparaît à 262 ; hors cadre de 1231 à 1357 : il court vers l'école) ----
  if (f >= 262 && !(f >= 1231 && f < 1357)) {
    const bx = f < 373 ? 'smug' : f < 452 ? 'smug' : f < 556 ? 'sly' : f < 616 ? 'laugh' : f < 782 ? 'smug' : f < 1231 ? 'smug' : f < 1444 ? 'pained' : f < 1490 ? 'squint' : f < 1530 ? 'shock' : 'smile';
    let bp = posesAt([[262, 'cross', 'cross'], [373, 'cross', 'point'], [440, 'hip', 'up'], [556, 'hip', 'point'], [616, 'cross', 'cross'], [1357, 'belly', 'belly'], [1444, 'hip', 'hip'], [1490, 'head', 'head'], [1532, 'push', 'push']], f);
    if (inR(f, 440, 556)) bp = { ...bp, holdR: 'tool' };
    A('basile', 9, { expr: bx, ...bp, look: f < 440 ? -0.4 : f >= 1444 && f < 1530 ? -0.6 : 0.2, headTilt: inR(f, 373, 440) ? 5 : f >= 1459 && f < 1530 ? -6 : 0, ...talk(f, 373, 452), ...stepAt(f, 262, 300), ...stepAt(f, 1357, 1459, 0.06), ...(f >= 1357 && f < 1459 ? { bob: 0.03 * Math.sin(f * 0.8), tilt: 4 } : {}) },
      basPos(f), { s: 0.95, yaw: f < 440 ? face(-0.6, 1) : inR(f, 440, 556) ? face(0.3, 1) : f >= 1459 && f < 1530 ? face(-0.5, 1) : face(-0.3, 1) });
  }
  // ---- la maîtresse ----
  if (f >= 616 && f < 1520) {
    const mx = f < 680 ? 'deadpan' : f < 739 ? 'stern' : 'deadpan';
    const mlook = f < 692 ? 0.2 : f < 714 ? -0.8 : f < 782 ? 0.8 : 0;
    let mp = posesAt([[616, 'hip', 'hip'], [680, 'hip', 'chin'], [739, 'hip', 'hip'], [850, 'hip', 'reach']], f); mp = { ...mp, holdL: inR(f, 700, 790) ? 'paper' : undefined };
    A('maitresse', 15, { expr: mx, ...mp, look: mlook, headTilt: f >= 692 && f < 714 ? -8 : 0, ...stepAt(f, 620, 690), ...stepAt(f, 790, 850) }, mmePos(f), { marks: false, s: 0.95, yaw: f < 690 ? face(-0.8, 0.8) : f < 782 ? face(0.2, 1) : f < 1231 ? face(-0.6, 1) : face(1, 0.2) });
  }
  // ---- le nouveau (imperméable turquoise) ----
  const np = nouvPos(f);
  if (np && f < 1531) A('nouveau', 33, { expr: f < 1352 ? 'pained' : 'grin', ...(f < 1352 ? { L: 'flail', R: 'flail', run: true, step: q((f * 0.09) % 1, 2) } : posesAt([[1352, 'hip', 'hip']], f)), look: 0.3, tilt: f < 1352 ? 8 : 0 }, np, { s: 0.85, yaw: f < 1352 ? face(-0.2, 1) : face(-0.3, 1) });
  // ---- élèves au fond (3 petits camarades, à droite) ----
  if (inR(f, 262, 1231) || inR(f, 1357, 1531)) {
    const chee = inR(f, 440, 620) ? 0.8 : inR(f, 1357, 1530) ? 0.4 : 0;
    const cc = inR(f, 440, 556) ? [-0.9, 0, -1.8] : [3.7, 0, -1.6];
    out.push(...crowd(T, f, { center: cc, n: inR(f, 440, 556) ? 2 : 3, w: 1.0, d: 0.5, outfits: ['k0', 'k1', 'k2', 'k3'], exprs: chee ? ['laugh', 'grin'] : ['neutral', 'smile'], seed: 4, s: 0.7, cheer: chee, arms: ['hang', 'belly', 'hip'] }));
  }
  return out;
};
export const fxAt = () => [];
