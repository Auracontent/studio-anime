// « Ce pont tangue… parce qu'on marche dessus » (Histoire vraie, passerelle suspendue sur un fleuve, Londres) — 45,7 s, 30 fps, 1370 images. Cadres calés sur phrases.json (whisper).
// Monde : web/world.js (pont le long de x, tablier qui oscille en z, cathédrale à dôme en x = 112, panneau de journal en x = -6,5, barrière en x = -14, bulle bus en x = 300).
// Héroïne : une marcheuse au manteau rouge. Moqueur : le journaliste (manteau turquoise, titre « LE PONT QUI FLAGEOLE »). Un ingénieur (gilet orange, casque blanc).
// Plant : aucun (voir NOTES.md).
import { M as E, frameOn, frameTwo, lerp, ramp, clamp, idle, blinkAt, q, calm, transition, shake, posesAt, follow, walk, crane } from '../motion.js';
import { mood, blendMood, beatMood } from '../moods.js';
import { swayZ, BOARD, BARR, BUS } from './world.js';
export const FPS = 30, TOTAL = 1370, DECK = 0.15;
export const LOOP = true;
export const CHAR3 = true;
export const SHOTS = [
  ['hook', 0], ['ouverture', 85], ['course', 205], ['soudain', 274], ['journal', 388], ['rampe', 473], ['tangue', 524], ['metal', 632], ['ferme', 699], ['pieds', 788], ['jambes', 884],
  ['bus', 942], ['foule', 1009], ['pousse', 1099], ['amorti', 1204], ['ingenieur', 1250], ['vaincu', 1278], ['danse', 1319],
].map(([id, a], i, arr) => ({ id, a, b: (arr[i + 1]?.[1] ?? TOTAL) - 1 }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const inR = (f, a, b) => f >= a && f < b;
const sm = (f, a, b) => E.smooth(ramp(f, a, b));
const keys = (f, pts) => { if (f <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (f <= pts[i][0]) return lerp(pts[i - 1][1], pts[i][1], ramp(f, pts[i - 1][0], pts[i][0])); return pts[pts.length - 1][1]; };

// ---------- lumière ----------
export const BEATS = [['accroche', 0], ['decor', 85], ['moqueur', 388], ['montees', 473], ['explication', 788], ['resultat', 1204]];
export const lightFor = (S, f) => {
  const b = beatMood(BEATS, f, TOTAL, { montees: ['jour', 'soir'] });
  if (f >= 699 && f < 788) return blendMood(b, mood('froid', { sat: 1.1 }), 0.45);
  return b;
};

// ---------- le pont qui bouge ----------
const AMP = [[0, 0.16], [250, 0.16], [274, 0.2], [340, 0.8], [388, 0.85], [524, 0.95], [610, 1.3], [700, 1.3], [723, 1.0], [752, 0.15], [772, 0.0], [800, 0.75], [1009, 0.75], [1099, 0.35], [1200, 1.25], [1210, 0.8], [1246, 0.02], [1370, 0.02]];
const PH = (f) => f * 0.14;
export const worldAt = (f) => {
  const S = { amp: keys(f, AMP), ph: PH(f) };
  S.boardX = f >= 1278 ? 1 : 0; S.board = inR(f, 375, 480) || inR(f, 660, 700) || inR(f, 1270, 1325);
  S.barrier = sm(f, 723, 745) * (f < 788 ? 1 : 0);
  S.damp = inR(f, 1204, 1278) ? 1 : 0;
  S.boatZ = -40 + f * 0.05;
  const k = inR(f, 1009, 1141) ? sm(f, 1015, 1040) : inR(f, 1141, 1204) ? 1 - 0.3 * sm(f, 1141, 1170) : 0;
  S.arrows = { k: f >= 1099 && f < 1204 || inR(f, 1030, 1098) ? clamp(k) : 0, y: inR(f, 1141, 1204) ? sm(f, 1141, 1170) : 0, dir: Math.sin(PH(f)) >= 0 ? 1 : -1 };
  S.bus = f >= 942 && f < 1009; S.strap = f >= 942 && f < 1009 ? 0.08 + 0.5 * (f > 962 ? Math.exp(-(f - 962) / 14) * Math.cos((f - 962) * 0.5) : 0) : 0;
  S.brakeArrow = f >= 960 && f < 1009 ? sm(f, 960, 970) : 0;
  return S;
};
const dk = (S, x, l) => [x, DECK, l + swayZ(S, x)];
const swayRoll = (S) => 0.06 * (S.amp || 0) * Math.cos(S.ph);

// ---------- caméras ----------
const HP = (S) => dk(S, -3, -0.2);
const HOOK = { ...frameOn([-3, DECK, -0.2], { headW: 0.25, yaw: -90, low: 2, frameY: 0.5 }) };
const MOQ = [-6.0, DECK, 0.95];
const ENG = [-9.0, DECK, 0.4];
const CAMS = [
  { f: 0, ...HOOK, creep: 0.0008 },
  { f: 85, cut: 1, ...frameOn([0, DECK, 0], { headW: 0.1, yaw: -90 }) },
  { f: 205, cut: 1, ...frameOn([-24, DECK, 0], { headW: 0.3, yaw: -60, low: 5 }) },
  { f: 274, cut: 1, ...frameOn([-5, DECK, -0.2], { headW: 0.34, yaw: -90, low: 6, dutch: 3 }), punch: [280], creep: 0.001 },
  { f: 388, cut: 1, ...frameOn([-6.2, DECK, 0.15], { headW: 0.3, yaw: -90, low: 6, frameY: 0.4 }), creep: 0.001 },
  { f: 440, ...frameOn([MOQ[0], DECK, MOQ[2]], { headW: 0.55, yaw: -70, low: 4, frameY: 0.42 }), move: 6, punch: [452] },
  { f: 473, cut: 1, ...frameOn([-9, DECK, 0.2], { headW: 0.3, yaw: -55, low: 4, dutch: 6 }), creep: 0.001 },
  { f: 524, cut: 1, pos: [-54, 3.2, 1.2], look: [0, 0.6, 0], fov: 46, dist: 54, creep: 0.0004 },
  { f: 580, ...frameOn([-14, DECK, 0], { headW: 0.12, yaw: -90, dutch: 4 }), move: 14, creep: 0.0004 },
  { f: 632, cut: 1, ...frameOn([ENG[0], DECK, ENG[2]], { headW: 0.38, yaw: -50, low: 4, frameY: 0.42 }), creep: 0.001 },
  { f: 668, ...frameTwo([-9.5, DECK, 0.0], [-8.0, DECK, 1.2], { headW: 0.26, yaw: -60, low: 5 }), move: 8 },
  { f: 699, cut: 1, ...frameOn([-16, DECK, 0], { headW: 0.2, yaw: -90, low: 12 }), creep: 0.0004 },
  { f: 723, cut: 1, ...frameTwo([-15.2, DECK, 1.0], [-12, DECK, -0.6], { headW: 0.24, yaw: -75, low: 8 }), creep: 0.001 },
  { f: 788, cut: 1, pos: [-3.2, 0.7, 0.4], look: [-0.6, 0.9, 0.3], fov: 44, dist: 3.2, creep: 0.0006 },
  { f: 884, cut: 1, ...frameOn([-4, DECK, 0], { headW: 0.26, yaw: -75, low: 6, dutch: 4 }), creep: 0.001 },
  { f: 942, cut: 1, ...frameOn([BUS[0] + 0.4, 0, 0.6], { headW: 0.3, yaw: 0, low: 4, frameY: 0.42 }), creep: 0.001 },
  { f: 1009, cut: 1, pos: [-34, 9, 8], look: [-6, 0.6, 0], fov: 44, dist: 30, creep: 0.0004 },
  { f: 1099, cut: 1, ...frameOn([-2, DECK, 0], { headW: 0.2, yaw: -90, low: 10 }), creep: 0.0008 },
  { f: 1141, cut: 1, ...frameOn([-2, DECK, 0], { headW: 0.22, yaw: -90, low: 6, dutch: 6 }), punch: [1150], creep: 0.001 },
  { f: 1204, cut: 1, pos: [-6.5, -2.4, 4.6], look: [0, -0.9, 0], fov: 50, dist: 7.3, creep: 0.001 },
  { f: 1250, cut: 1, ...frameOn([ENG[0], DECK, ENG[2]], { headW: 0.36, yaw: -60, low: 6 }), creep: 0.001 },
  { f: 1278, cut: 1, ...frameOn([MOQ[0], DECK, MOQ[2]], { headW: 0.6, yaw: -70, low: 3, frameY: 0.42 }), creep: 0.0008 },
  { f: 1319, cut: 1, ...HOOK, creep: 0.0008 },
];
const heroRun = (f) => { const S = worldAt(f), x = lerp(-38, -22, ramp(f, 205, 274)); return dk(S, x, 0.2); };
const base = (f) => {
  if (inR(f, 85, 205)) return crane([0, 0.15, 0], f, 85, 120, { from: { r: 78, h: 36, yaw: -118, lookUp: 0 }, to: { r: 24, h: 5, yaw: -96, lookUp: 3 }, fov: 44 });
  if (inR(f, 205, 274)) return follow(heroRun, f, { headW: 0.3, yaw: -58, lag: 6, lead: 0.8, low: 5 });
  return calm(CAMS, f);
};
const TRS = [[85, 'push', 1], [205, 'whip', -1], [274, 'whip', 1], [524, 'whip', 1], [632, 'whip', 1], [788, 'push', 1], [942, 'push', 1], [1009, 'rise', 1], [1204, 'drop', 1], [1319, 'push', 1], [388, 'whip', 1], [473, 'whip', -1], [699, 'push', 1], [723, 'whip', -1], [884, 'whip', 1], [1099, 'whip', 1], [1250, 'push', 1], [1278, 'whip', 1]];
const ON_DECK = (f) => f < 788 || (f >= 884 && f < 942) || (f >= 1009 && f < 1204) || (f >= 1250 && f < 1370);
export const camAt = (f) => {
  for (const [b, type, dir] of TRS) if (f >= b - 6 && f < b + 5) return transition(type, base(b - 7), base(b + 5), f, b - 6, 11, { dir });
  let c = base(f);
  const S = worldAt(f);
  if (ON_DECK(f) && inR(f, 0, 85) === false && c.pos[1] < 8) { c = { ...c, pos: [c.pos[0], c.pos[1], c.pos[2] + 0.25 * swayZ(S, c.pos[0])] }; }   // la caméra est sur le pont : c'est le fond qui se balance
  if (f < 85) c = { ...c, pos: [c.pos[0] - f * 0.012, c.pos[1], c.pos[2] + 0.2 * swayZ(S, c.pos[0])], roll: (c.roll || 0) + 0.025 * Math.sin(S.ph) };
  else if (c.pos[1] < 8 && ON_DECK(f)) c = { ...c, roll: (c.roll || 0) + 0.8 * (S.amp || 0) * Math.sin(S.ph + 1) };
  if (f >= 274 && f < 292) c = shake(c, f, 274, 0.07, 18);
  if (f >= 1099 && f < 1204) c = shake(c, f, 1099, 0.03 + 0.05 * ramp(f, 1099, 1204), 105);
  if (f >= 1204 && f < 1224) c = shake(c, f, 1204, 0.05, 20);
  return c;
};
export const dofAt = (f) => { const C = camAt(f); const id = shotAt(f).id; const wide = ['ouverture', 'tangue', 'foule', 'ferme'].includes(id); return { focus: C.dist ?? 5, cinf: wide ? 0.5 : ['journal', 'vaincu', 'ingenieur'].includes(id) ? 1.2 : 2.2, near: 1.2 }; };

// ---------- effets 3D ----------
export const envAt = (f) => {
  const E_ = { motes: 0.04, wind: [-1.2, 0] };
  if (inR(f, 632, 645)) E_.sparks = [{ at: [-8.4, 1.2, 0.6], f0: 636, f1: 644, rate: 50, speed: 3 }];
  if (inR(f, 1204, 1260)) E_.sparks = [{ at: [0, -0.9, 0], f0: 1204, f1: 1230, rate: 18, speed: 2 }];
  return E_;
};

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.lea = { tunic: '#d8321f', skin: '#f2cfae', hair: '#5a3418', mop: 'mop', brows: '#3a2418', buttons: true, belt: '#3a2a22', sash: '#f2c230', head: 1.08, legs: 0.95 };
  O.jul = { tunic: '#1fa0b0', skin: '#e8b890', hair: '#2a2a30', mop: 'quiff', moustache: '#2a2a30', brows: '#2a2a30', lapels: true, buttons: true, tie: '#f2c230', head: 1.1, legs: 0.92, stout: true };
  O.ing = { tunic: '#f07a10', skin: '#8a5a38', hat: 'hardhat', hatCol: '#f4f1e6', brows: '#1c1210', pattern: 'stripes', patternCol: '#f2e030', belt: '#3a2a22', buttons: true, head: 1.05, legs: 1.0 };
  O.fa = { tunic: '#f2c230', skin: '#f0c8a0', hair: '#3a2a22', mop: 'spiky', brows: '#3a2a22', head: 1.0 };
  O.fb = { tunic: '#7a4ac8', skin: '#a8714a', hair: '#1c1210', mop: 'mop', brows: '#1c1210', head: 1.05 };
  O.fc = { tunic: '#e0509a', skin: '#f2cfae', hair: '#c8862a', mop: 'quiff', brows: '#8a5a1a', head: 1.0 };
  O.fd = { tunic: '#3a6ad8', skin: '#8a5a38', hair: '#1c1210', mop: 'spiky', brows: '#1c1210', head: 1.0 };
  O.fe = { tunic: '#f07a10', skin: '#f0c8a0', hair: '#9a9aa2', mop: 'mop', brows: '#9a9aa2', head: 1.0 };
  O.ff = { tunic: '#9ac83a', skin: '#e8b890', hair: '#5a3418', mop: 'quiff', brows: '#5a3418', head: 1.0 };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I_ = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I_.bob, 3), tilt: q(I_.tilt, 0), headTilt: q(I_.headTilt, 0), ...o }; };
const talk = (f, a, b) => (f >= a && f < b ? { talk: true } : {});
const OUT = ['fa', 'fb', 'fc', 'fd', 'fe', 'ff'];
const EXPR = ['grin', 'laugh', 'smile', 'shock', 'nervous'];

export const actorsAt = (f, T) => {
  const out = [], S = worldAt(f), RL = swayRoll(S);
  const A = (who, seed, o, pos, ex = {}) => out.push(R_(T, who, life(f, seed, o), pos, { ground: DECK, roll: RL, ...ex }));
  // foule : n personnes réparties entre x0 et x0 + len, en marche vers -x (vers la caméra) ou immobiles / qui dansent
  const folk = ({ x0, len, n, seed = 1, v = 0.9, t0 = 0, wide = 0.5, sync = false, expr = 'smile', mode = 'walk', rail = false, lanes = 2.4 }) => {
    for (let i = 0; i < n; i++) {
      const u = n > 1 ? i / (n - 1) : 0, hsh = (k) => { const z = Math.sin((i + 1) * 12.9898 * (k + 1) + seed * 78.233) * 43758.5453; return z - Math.floor(z); };
      const t = Math.max(0, f - (mode === 'run' ? 205 : t0)) / 30, x = x0 + u * len - (mode === 'walk' ? v * t : 0), l = (hsh(1) - 0.5) * 2 * lanes * (rail ? 0 : 1) + (rail ? (i % 2 ? 2.5 : -2.5) : 0);
      const ph = sync ? 0 : hsh(2), who = OUT[(i + seed) % OUT.length], ex = typeof expr === 'string' ? expr : expr[(i + seed) % expr.length];
      const o = { expr: ex, look: (hsh(3) - 0.5) * 0.8, wide, seed: 20 + i, facing: hsh(4) < 0.5 ? -1 : 1 };
      if (mode === 'walk') { o.step = q(((t * v / 1.6) + ph) % 1, 2); o.L = 'hang'; o.R = 'hang'; }
      else if (mode === 'dance') { const b = Math.floor(f / 7 + i * 0.0) % 2; o.L = b ? 'up' : 'hip'; o.R = b ? 'hip' : 'up'; o.expr = i % 2 ? 'laugh' : 'grin'; }
      else if (mode === 'run') { o.run = true; o.step = q(((t * 3 / 1.6) + ph) % 1, 2); o.L = 'up'; o.R = 'hang'; }
      else if (mode === 'grip') { o.L = 'reach'; o.R = 'reach'; }
      out.push(R_(T, who, life(f, 30 + i + seed, o), dk(S, x, l), { ground: DECK, roll: RL * (1 + 0.3 * hsh(5)), s: 0.95 + 0.12 * hsh(6), marks: false, dy: mode === 'dance' ? 0.06 * Math.abs(Math.sin(f * 0.36 + (sync ? 0 : i))) : 0 }));
    }
  };
  const HE = 5, MO = 9, EN = 3;
  // ---------- accroche : la foule marche jambes écartées vers la caméra ----------
  if (inR(f, 0, 85)) {
    const t = f / 30;
    A('lea', HE, { expr: 'nervous', wide: 0.8, step: q((t * 0.6 / 1.6) % 1, 2), L: 'hip', R: 'hang', look: -0.6 }, dk(S, -3 - 0.6 * t, -0.2), { s: 1.0 });
    folk({ x0: 0, len: 22, n: 11, seed: 3, v: 0.7, wide: 0.85, expr: ['grin', 'nervous', 'shock', 'laugh'] });
  }
  // ---------- l'ouverture : foule sur le pont, vue de haut ----------
  if (inR(f, 85, 205)) { folk({ x0: -48, len: 90, n: 16, seed: 5, v: 1.0, t0: 85, wide: 0.4, lanes: 2.4, expr: ['smile', 'grin', 'laugh'] }); }
  // ---------- tout le monde veut traverser le premier : l'héroïne court ----------
  if (inR(f, 205, 274)) {
    const S2 = worldAt(f), x = lerp(-38, -22, ramp(f, 205, 274)), w = walk(f, 205, 4.8, 1.1);
    A('lea', HE, { expr: 'grin', run: true, step: q(w.phase, 2), L: 'up', R: 'reach', look: -0.4, bob: 0.03 }, dk(S2, x, 0.2), { s: 1.0 });
    folk({ x0: x - 5, len: 8, n: 6, seed: 7, mode: 'run', expr: ['grin', 'laugh'] });
  }
  // ---------- soudain : le pont bouge ----------
  if (inR(f, 274, 388)) {
    const sh = f < 300 ? 'shock' : 'nervous';
    A('lea', HE, { expr: sh, wide: 0.7, L: 'flail', R: 'flail', wv: f * 0.2, look: 0.3, tremble: true }, dk(S, -5, -0.2), { s: 1.0 });
    folk({ x0: -1, len: 16, n: 9, seed: 11, mode: 'still', wide: 0.6, expr: ['shock', 'nervous', 'laugh'] });
  }
  // ---------- les journaux se moquent ----------
  if (inR(f, 388, 473)) {
    A('jul', MO, { expr: f < 440 ? 'smug' : 'laugh', wide: 0.35, ...posesAt([[388, 'cross', 'point'], [440, 'belly', 'point']], f), holdL: undefined, look: -0.6, headTilt: 4, ...talk(f, 444, 468) }, dk(S, MOQ[0], MOQ[2]), { s: 1.0 });
    A('lea', HE, { expr: 'nervous', wide: 0.7, L: 'flail', R: 'hip', look: 0.5 }, dk(S, -4.4, -1.6), { s: 1.0 });
    folk({ x0: -3, len: 10, n: 5, seed: 13, mode: 'still', wide: 0.6, expr: ['laugh', 'grin'] });
  }
  // ---------- les gens rient, puis s'agrippent à la rampe ----------
  if (inR(f, 473, 524)) {
    A('lea', HE, { expr: f < 495 ? 'laugh' : 'pained', wide: 0.9, L: f < 495 ? 'up' : 'reach', R: f < 495 ? 'hip' : 'reach', look: 0.3, tremble: f >= 495 }, dk(S, -9, 2.45), { s: 1.0 });
    folk({ x0: -12, len: 8, n: 5, seed: 17, mode: 'grip', wide: 0.9, rail: true, expr: ['nervous', 'pained', 'shock'] });
  }
  // ---------- plus la foule avance, plus le pont tangue ----------
  if (inR(f, 524, 632)) { folk({ x0: -30, len: 60, n: 16, seed: 19, v: 1.1, t0: 524, wide: 0.8, lanes: 2.3, expr: ['shock', 'nervous', 'pained', 'laugh'] }); A('lea', HE, { expr: 'shock', wide: 0.9, step: q(((f - 524) / 30 * 1.0 / 1.6) % 1, 2), L: 'flail', R: 'flail', wv: f * 0.2 }, dk(S, -20 - (f - 524) * 0.03, 0.3), { s: 1.0 }); }
  // ---------- le métal est solide, les ingénieurs ne comprennent pas ----------
  if (inR(f, 632, 699)) {
    if (f < 668) A('ing', EN, { expr: f < 650 ? 'determined' : 'squint', ...posesAt([[632, 'reach', 'lift'], [640, 'reach', 'push']], f), holdR: 'tool', look: -0.5 }, dk(S, ENG[0], ENG[2]), { s: 1.0 });
    else { A('ing', EN, { expr: 'squint', L: 'cheek', R: 'shrug', look: -0.7, headTilt: 4, mark: 'question' }, dk(S, -9.5, 0), { s: 1.0 });
      A('jul', MO, { expr: 'shock', L: 'head', R: 'head', look: 0.6 }, dk(S, -8.0, 1.2), { s: 1.0 }); }
  }
  // ---------- deux jours plus tard, ils ferment tout ----------
  if (inR(f, 699, 788)) {
    A('ing', EN, { expr: f < 770 ? 'determined' : 'stubborn', ...posesAt([[699, 'hip', 'hang'], [726, 'push', 'push']], f), look: -0.4 }, dk(S, -15.2, 1.0), { s: 1.0 });
    folk({ x0: -12, len: 12, n: 7, seed: 23, mode: 'still', wide: 0.2, expr: ['pained', 'shock', 'deadpan'] });
    if (f >= 740) A('jul', MO, { expr: 'pained', L: 'cross', R: 'cross', look: -0.3 }, dk(S, -11.5, -0.7), { s: 1.0 });
  }
  // ---------- histoire de pieds : l'héroïne, jambes écartées sur le tablier ----------
  if (inR(f, 788, 884)) A('lea', HE, { expr: 'pained', wide: 1.0, L: 'flail', R: 'flail', wv: f * 0.18, look: 0.4 }, dk(S, -0.6, 0.3), { s: 1.0 });
  if (inR(f, 884, 942)) {
    A('lea', HE, { expr: f < 910 ? 'nervous' : 'grin', wide: 1.0, ...posesAt([[884, 'flail', 'flail'], [920, 'wave', 'hip']], f), wv: f * 0.18, look: 0.3, ...talk(f, 886, 940) }, dk(S, -4, 0), { s: 1.0 });
    folk({ x0: 0, len: 6, n: 4, seed: 29, mode: 'still', wide: 1.0, expr: 'nervous' });
  }
  // ---------- le bus qui freine ----------
  if (inR(f, 942, 1009)) {
    const k = f < 962 ? 0 : Math.exp(-(f - 962) / 14) * Math.cos((f - 962) * 0.5);
    A('lea', HE, { expr: f < 962 ? 'smile' : 'shock', wide: f < 962 ? 0.1 : 1.0, L: 'up', R: 'hang', tilt: 6 * clamp(k, 0, 1), look: -0.2, holdL: undefined }, [BUS[0] + 0.5 + 0.15 * k, 0, 0.6], { s: 1.0, ground: 0, roll: -0.12 * clamp(k, 0, 1) });
  }
  // ---------- des milliers de gens, au même moment ----------
  if (inR(f, 1009, 1099)) folk({ x0: -22, len: 44, n: 17, seed: 31, v: 0.8, t0: 1009, wide: 0.9, sync: true, expr: 'grin' });
  // ---------- ils poussent le pont, le pont les pousse plus fort ----------
  if (inR(f, 1099, 1204)) {
    A('lea', HE, { expr: f < 1141 ? 'nervous' : 'shock', wide: 1.0, L: 'push', R: 'push', look: 0.4, tremble: f >= 1141, roll: RL * 1.5 }, dk(S, -2, 0), { s: 1.0 });
    folk({ x0: 1, len: 14, n: 9, seed: 37, mode: 'still', wide: 1.0, expr: f < 1141 ? 'grin' : 'shock' });
  }
  // ---------- les amortisseurs ----------
  if (inR(f, 1250, 1278)) {
    A('ing', EN, { expr: 'proud', ...posesAt([[1250, 'hip', 'fist'], [1262, 'show', 'fist']], f), look: 0.4, ...talk(f, 1260, 1275) }, dk(S, ENG[0], ENG[2]), { s: 1.0 });
    folk({ x0: -2, len: 14, n: 6, seed: 41, v: 0.8, t0: 1250, wide: 0.0, expr: 'smile' });
  }
  // ---------- le pont n'était pas cassé : le moqueur ----------
  if (inR(f, 1278, 1319)) {
    A('jul', MO, { expr: f < 1300 ? 'dazed' : 'pained', ...posesAt([[1278, 'hip', 'hang'], [1296, 'head', 'hang']], f), look: -0.4 }, dk(S, MOQ[0], MOQ[2]), { s: 1.0 });
    A('lea', HE, { expr: 'smug', L: 'cross', R: 'cross', look: -0.6 }, dk(S, -4.8, -0.9), { s: 1.0 });
  }
  // ---------- c'était la foule qui dansait ----------
  if (inR(f, 1319, 1370)) {
    A('lea', HE, { expr: 'laugh', wide: 0.8, L: f % 14 < 7 ? 'up' : 'hip', R: f % 14 < 7 ? 'hip' : 'up', look: -0.2, ...talk(f, 1319, 1368) }, dk(S, -3, -0.2), { s: 1.0, dy: 0.06 * Math.abs(Math.sin(f * 0.36)) });
    folk({ x0: 0, len: 22, n: 11, seed: 3, mode: 'dance', wide: 0.85, sync: true, expr: 'grin' });
  }
  return out;
};
export const fxAt = () => [];
