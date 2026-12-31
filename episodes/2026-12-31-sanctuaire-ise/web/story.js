// « Le temple qu'on détruit tous les vingt ans » (Ise, Histoire vraie) — 52,1 s, 30 fps, 1563 images. Cadres calés sur phrases.json (whisper).
// Monde : web/world.js (forêt de cyprès, vieux sanctuaire à gauche, carré de gravier vide à droite, aire de travail, bulle de pensée de l'explication).
// Héros : le chef charpentier (veste indigo, bandeau blanc). Moqueur : un visiteur (veste orange, casquette bleue), dramatisé.
// Plant : le grand carré de gravier vide (176-281, plan large) -> retour (848-993 : on y pose la première poutre, même cadrage ; 1491-1563 : même cadrage sur le carré laissé vide).
// Boucle : le dernier plan reprend le cadrage du plant ; la boucle du moteur ramène ensuite la poutre portée de l'image 0.
import { M as E, frameOn, frameTwo, lerp, ramp, clamp, idle, blinkAt, q, shake, posesAt, calm, crowd, transition, hop, crane, follow } from '../motion.js';
import { beatMood } from '../moods.js';
import { OTX, NPX, PZ, WORKX, WORKZ, BX } from './world.js';
export const FPS = 30, TOTAL = 1563, DECK = 0;
export const LOOP = true;
export const CHAR3 = true;
export const SHOTS = [
  ['hook', 0], ['decor', 150], ['rase', 292], ['moqueur', 376], ['replique', 420], ['taille', 472], ['mains', 560], ['insiste', 633], ['photo', 772], ['plant', 848],
  ['bulle1', 994], ['bulle2', 1056], ['bulle3', 1175], ['neuf', 1263], ['frais', 1322], ['visiteur', 1387], ['date', 1441], ['fin', 1491],
].map(([id, a], i, arr) => ({ id, a, b: (arr[i + 1]?.[1] ?? TOTAL) - 1 }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const inR = (f, a, b) => f >= a && f < b;
const sm = (f, a, b) => E.smooth(ramp(f, a, b));
const lp = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

// ---------- lumière : matin doré (accroche, décor, moqueur), jour -> soir pendant les montées, bleu lumineux pour l'explication, doré au résultat ----------
export const BEATS = [['accroche', 0], ['decor', 150], ['moqueur', 376], ['montees', 472], ['explication', 994], ['resultat', 1263]];
export const lightFor = (S, f) => beatMood(BEATS, f, TOTAL, { accroche: 'jour', decor: 'jour', moqueur: 'jour', montees: ['jour', 'soir'], explication: 'explication', resultat: 'dore' });

// ---------- le monde ----------
const BEAM_Y = 1.5, BZ = -2.65, TRY = 1.08;
const beamAt = (f) => {
  if (f < 125) { const x = lerp(-0.4, WORKX, sm(f, 0, 118)); return { p: [x, f < 100 ? BEAM_Y : lerp(BEAM_Y, TRY, sm(f, 100, 125)), BZ], yaw: 0 }; }
  if (f < 848) return { p: [WORKX, TRY, BZ], yaw: 0 };
  if (f < 872) return { p: [WORKX, lerp(TRY, BEAM_Y, sm(f, 848, 872)), BZ], yaw: 0 };
  if (f < 940) { const t = sm(f, 872, 940); return { p: [lerp(WORKX, NPX - 0.2, t), BEAM_Y, lerp(BZ, -4.2, t)], yaw: 0 }; }
  if (f < 1263) return { p: [NPX - 0.2, lerp(BEAM_Y, 0.3, sm(f, 940, 968)), -4.2], yaw: 0 };
  return null;
};
const OLD = (f) => (f < 300 ? 0 : f < 1290 ? 0.4 * sm(f, 300, 370) : lerp(0.4, 1, sm(f, 1290, 1385)));
const VP = (f) => (f < 296 ? [3.6, 0, -0.5] : f < 336 ? lp([3.6, 0, -0.5], [0.7, 0, -0.9], sm(f, 296, 336)) : f < 640 ? [0.7, 0, -0.9] : f < 690 ? lp([0.7, 0, -0.9], [-0.5, 0, -1.0], sm(f, 640, 690)) : f < 1330 ? [-0.5, 0, -1.0] : f < 1387 ? lp([-0.5, 0, -1.0], [2.4, 0, -1.2], sm(f, 1330, 1387)) : f < 1420 ? lp([2.4, 0, -1.2], [1.2, 0, -1.2], sm(f, 1387, 1420)) : f < 1472 ? [1.2, 0, -1.2] : lp([1.2, 0, -1.2], [-5.2, 0, -1.2], sm(f, 1472, 1563)));
export const worldAt = (f) => {
  const S = { old: OLD(f), build: f < 1263 ? 0 : sm(f, 1263, 1350), beam: beamAt(f), cut: ramp(f, 484, 596) };
  if (f >= 1387 && f < 1495) { const v = VP(f); S.photo = { p: [v[0] + 0.55, f < 1420 ? 1.05 : 1.25, v[2] + 0.5], ry: -0.15, rz: -0.08, s: f < 1420 ? 0.8 : 1.0 }; }
  if (inR(f, 994, 1263)) { const ph = f < 1056 ? 1 : f < 1175 ? 2 : 3, a = ph === 1 ? 994 : ph === 2 ? 1056 : 1175, b = ph === 1 ? 1056 : ph === 2 ? 1175 : 1263; S.bub = { s: 0.62, pop: E.back(ramp(f, 994, 1006)), ph, t: ramp(f, a, b) }; }
  return S;
};

// ---------- positions ----------
const CHEF_P = (f) => (f < 125 ? [lerp(-0.4, WORKX, sm(f, 0, 118)) + 0.62, 0, BZ + 0.0] : f < 472 ? [WORKX + 0.9, 0, -1.9] : f < 848 ? [WORKX - 0.2, 0, -1.9] : f < 872 ? [WORKX + 0.62, 0, BZ] : f < 940 ? lp([WORKX + 0.62, 0, BZ], [NPX + 0.4, 0, -4.2], sm(f, 872, 940)) : f < 1000 ? [NPX + 0.4, 0, -4.2] : f < 1263 ? [NPX + 0.4, 0, -4.2] : [NPX - 0.2, 0, -1.4]);
const AIDE_P = (f) => (f < 125 ? [lerp(-0.4, WORKX, sm(f, 0, 118)) - 0.62, 0, BZ] : f < 472 ? [WORKX - 0.9, 0, -1.9] : f < 848 ? [WORKX + 1.15, 0, -1.9] : f < 872 ? [WORKX - 0.62, 0, BZ] : f < 940 ? lp([WORKX - 0.62, 0, BZ], [NPX - 1.0, 0, -4.2], sm(f, 872, 940)) : f < 1263 ? [NPX - 1.0, 0, -4.2] : [NPX - 2.6, 0, -2.1]);
const carrying = (f) => f < 125 || inR(f, 848, 970);
const walking = (f) => (f < 118) || inR(f, 872, 940);
const face = (dx, dz) => (Math.atan2(dx, dz) * 180) / Math.PI;   // yaw des personnages 3D : degrés, 0 = face à la caméra

// ---------- caméras ----------
const mk = (pos, look, fov = 40, roll = 0, extra = {}) => ({ pos, look, fov, dist: Math.hypot(look[0] - pos[0], look[1] - pos[1], look[2] - pos[2]), roll, ...extra });
const hookCam = (bx) => mk([bx + 0.2, 1.65, 1.0], [bx, 1.55, BZ], 50);
const NP_C = [NPX - 0.8, 0, PZ + 0.2];
const PLANT = (dx = 0) => ({ ...crane([NP_C[0] + dx, NP_C[1], NP_C[2]], 999, 150, 95, { from: { r: 34, h: 16, yaw: -35, lookUp: 0 }, to: { r: 9, h: 4.4, yaw: 0, lookUp: 0.2 }, fov: 46 }) });
const VISP = [0.7, 0, -0.9], CHEF_W = [WORKX - 0.2, 0, -1.9];
const CAMS = [
  { f: 0, ...hookCam(WORKX) },
  { f: 150, ...PLANT(), cut: true },
  { f: 292, ...mk([OTX + 0.6, 1.3, 3.4], [OTX, 2.5, PZ], 52), move: 10 },
  { f: 376, ...frameTwo(VISP, [WORKX + 0.9, 0, -1.9], { headW: 0.25, yaw: -8, low: 5, frameY: 0.45 }), move: 10 },
  { f: 420, ...frameOn(VISP, { headW: 0.52, yaw: -8, low: 8, frameY: 0.46 }), move: 7, punch: [438] },
  { f: 472, ...frameTwo([WORKX - 0.2, 0, -1.9], [WORKX + 1.15, 0, -1.9], { headW: 0.27, yaw: 10, low: 6, frameY: 0.46 }), move: 9 },
  { f: 560, ...frameOn(CHEF_W, { headW: 0.4, yaw: 14, low: 5, frameY: 0.5 }), move: 8, punch: [580] },
  { f: 633, ...frameOn([-0.5, 0, -1.0], { headW: 0.38, yaw: 10, low: 7, frameY: 0.48 }), move: 9, punch: [700] },
  { f: 772, ...frameOn([-0.5, 0, -1.0], { headW: 0.34, yaw: -20, frameY: 0.45 }), move: 8 },
  { f: 848, ...PLANT(), move: 9 },
  { f: 994, ...mk([BX, 3.0, 6.0], [BX, 3.0, 0], 40), move: 6, cut: true },
  { f: 1263, ...mk([NPX - 1.0, 0.9, 4.6], [NPX, 2.8, PZ], 54, 3), move: 6, cut: true },
  { f: 1322, ...frameOn([NPX - 0.2, 0, -1.4], { headW: 0.3, yaw: -6, low: 16, frameY: 0.62 }), move: 10 },
  { f: 1387, ...frameOn([2.4, 0, -1.2], { headW: 0.36, yaw: 6, frameY: 0.46 }), move: 9 },
  { f: 1441, ...frameOn([1.2, 0, -1.2], { headW: 0.6, yaw: 4, frameY: 0.4, dutch: 4 }), move: 6, punch: [1446] },
  { f: 1491, ...PLANT(OTX - NPX), move: 12 },
];
const TRS = [[150, 'rise', 1], [994, 'whip', 1], [1263, 'whip', -1]];
const rawCam = (f) => {
  if (f < 120) return hookCam(lerp(-0.4, WORKX, sm(f, 0, 118)));
  if (f >= 150 && f < 292) return { ...crane([NP_C[0], NP_C[1], NP_C[2]], f, 150, 95, { from: { r: 34, h: 16, yaw: -35, lookUp: 0 }, to: { r: 9, h: 4.4, yaw: 0, lookUp: 0.2 }, fov: 46 }), roll: 0, dist: 11 };
  return calm(CAMS, f);
};
export const camAt = (f) => { for (const [b, type, dir] of TRS) if (f >= b - 5 && f < b + 5) return transition(type, rawCam(b - 6), rawCam(b + 4), f, b - 5, 10, { dir }); let c = rawCam(f); if (f >= 300 && f < 312) c = shake(c, f, 300, 0.02, 12); return c; };
export const dofAt = (f) => { const C = camAt(f); const wide = ['decor', 'plant', 'fin', 'neuf'].includes(shotAt(f).id); return { focus: C.dist ?? 5, cinf: wide ? 0.5 : 2, near: 1.2 }; };

// ---------- effets 3D ----------
const chipBursts = []; for (let f0 = 486; f0 < 600; f0 += 11) chipBursts.push({ at: [WORKX + ((f0 * 7) % 5 - 2) * 0.3, 1.2, BZ + 0.3], f0, n: 40, power: 2.2, col: '#f2dca8' });
export const envAt = (f) => ({
  motes: 0.05,
  smoke: [
    { at: [OTX, 3.6, PZ], f0: 300, f1: 385, rate: 16, size: 1.5, rise: 0.7, col: '#e4d8bc' },
    { at: [OTX, 2.0, PZ], f0: 1290, f1: 1390, rate: 20, size: 1.7, rise: 0.6, col: '#e4d8bc' },
  ],
  spray: [...chipBursts, { at: [NPX - 0.2, 0.4, -4.2], f0: 968, n: 70, power: 2.5, col: '#e8e0c8' }],
});

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.chef = { tunic: '#2b4a8a', skin: '#e0ac80', hair: '#9a98a8', hat: 'foulard', hatCol: '#f6f1e2', brows: '#5a5a66', moustache: '#8a8a94', buttons: true, belt: true, cuffs: '#f6f1e2', head: 1.05, legs: 0.95, stout: true };
  O.aide = { tunic: '#f4f1e6', skin: '#c89060', hair: '#1c1210', hat: 'foulard', hatCol: '#d8433a', brows: '#1c1210', cuffs: '#2b4a8a', head: 1.04, legs: 1.0, thin: true };
  O.visiteur = { tunic: '#f08a2a', skin: '#f4c9a4', hair: '#c8501e', cap: '#2a7fb0', brows: '#6a2a10', lapels: '#f4f1e6', buttons: true, head: 1.0, legs: 1.05, stout: true };
  const sk = ['#e0ac80', '#c89060', '#f0c8a0'];
  for (let i = 0; i < 3; i++) O['w' + i] = { tunic: ['#f4f1e6', '#e8e0c8', '#f6efe0'][i], skin: sk[i], hair: '#1c1210', hat: 'foulard', hatCol: ['#2b4a8a', '#8a8a94', '#f6f1e2'][i], brows: '#1c1210', head: 1.05, legs: 0.95 };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I_ = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I_.bob, 3), tilt: q(I_.tilt, 0), headTilt: q(I_.headTilt, 0), ...o }; };
const talk = (f, a, b) => (f >= a && f < b ? { talk: true } : {});
const stepAt = (f, a, b, v = 0.045) => (f >= a && f < b ? { step: q((f * v) % 1, 2) } : {});

export const actorsAt = (f, T) => {
  const out = [];
  const A = (who, seed, o, pos, ex = {}) => out.push(R_(T, who, life(f, seed, o), pos, { ground: pos[1] || DECK, ...ex }));
  const hewing = inR(f, 472, 848);
  // ---- le chef charpentier (héros) ----
  if (f < 994 || f >= 1263) {
    const cp = CHEF_P(f);
    const cx = f < 125 ? 'determined' : f < 472 ? 'determined' : f < 1263 ? 'determined' : f < 1387 ? 'proud' : 'smile';
    let pose = carrying(f) ? { L: 'carry', R: 'carry' } : hewing ? posesAt([[472, 'reach', 'reach'], [633, 'hip', 'reach']], f) : f >= 1263 ? posesAt([[1263, 'hip', 'hip'], [1322, 'fist', 'hip']], f) : { L: 'hip', R: 'hip' };
    if (hewing) pose = { ...pose, holdR: 'tool', ...(inR(f, 480, 560) || inR(f, 580, 632) ? { bob: 0.03 * Math.sin(f * 0.9) } : {}) };
    A('chef', 21, { expr: cx, ...pose, look: f >= 472 && f < 772 ? -0.5 : 0.1, ...stepAt(f, 0, 118, 0.07), ...stepAt(f, 872, 940, 0.07) }, cp,
      { s: 0.88, yaw: carrying(f) ? face(1, 0.15) : hewing ? face(-0.2, 1) : f >= 1263 ? face(-0.3, 1) : face(0.3, 1) });
  }
  // ---- l'aide charpentier ----
  if (f < 994 || f >= 1263) {
    const ap = AIDE_P(f);
    const pose = carrying(f) ? { L: 'carry', R: 'carry' } : hewing ? posesAt([[472, 'reach', 'reach']], f) : { L: 'hip', R: 'hang' };
    A('aide', 9, { expr: f < 472 ? 'determined' : f < 1263 ? 'determined' : 'grin', ...pose, ...(hewing ? { holdR: 'tool' } : {}), look: 0.2, ...stepAt(f, 0, 118, 0.07), ...stepAt(f, 872, 940, 0.07) }, ap, { s: 0.88, yaw: carrying(f) ? face(1, 0.15) : face(0.1, 1) });
  }
  // ---- le visiteur (moqueur) ----
  if (f >= 296 && (f < 994 || f >= 1263)) {
    const vp = VP(f);
    const vx = f < 376 ? 'shock' : f < 420 ? 'shock' : f < 472 ? 'stern' : f < 633 ? 'suspicious' : f < 772 ? 'stubborn' : f < 848 ? 'smug' : f < 994 ? 'squint' : f < 1387 ? 'smug' : f < 1420 ? 'smile' : f < 1491 ? 'dazed' : 'pained';
    const vpose = posesAt([[296, 'hang', 'hang'], [376, 'up', 'up'], [440, 'hip', 'point'], [472, 'cross', 'cross'], [633, 'hip', 'point'], [772, 'hang', 'reach'], [848, 'cross', 'cross'], [1330, 'hang', 'hang'], [1387, 'hang', 'show'], [1472, 'hang', 'hang']], f);
    const holdR = inR(f, 772, 848) ? 'phone' : undefined;
    A('visiteur', 33, { expr: vx, ...vpose, ...(holdR ? { holdR } : {}), look: inR(f, 772, 848) ? -0.6 : 0.2, headTilt: inR(f, 420, 472) ? 5 : 0, ...talk(f, 420, 472), ...talk(f, 653, 772), ...stepAt(f, 296, 336, 0.06), ...stepAt(f, 640, 690, 0.06), ...stepAt(f, 1330, 1420, 0.06), ...stepAt(f, 1472, 1563, 0.06) }, vp,
      { s: 0.95, yaw: f < 336 ? face(-1, 0.5) : f < 640 ? face(0.6, 1) : f < 772 ? face(-0.2, 1) : f < 848 ? face(-0.9, 0.7) : f < 1330 ? face(0.4, 1) : f < 1387 ? face(1, 0.4) : f < 1472 ? face(0.1, 1) : face(-1, 0.1) });
  }
  // ---- charpentiers du fond (trois en blanc) : démontent le vieux temple, puis posent le neuf ----
  if (inR(f, 292, 640) || inR(f, 1263, 1430)) {
    const at = f < 640 ? [OTX + 0.2, 0, PZ + 3.2] : [NPX + 0.6, 0, PZ + 3.3];
    out.push(...crowd(T, f, { center: at, n: 3, w: 2.8, d: 0.6, outfits: ['w0', 'w1', 'w2'], exprs: ['determined', 'neutral'], seed: 6, s: 0.8, cheer: 0, arms: ['reach', 'carry', 'hip'] }));
  }
  return out;
};
export const fxAt = () => [];
