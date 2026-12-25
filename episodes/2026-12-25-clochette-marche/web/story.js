// « Elle attache une clochette à son frère » (Vie quotidienne, marché de Noël, soir) — 53,4 s, 30 fps, 1602 images. Cadres calés sur phrases.json (whisper).
// Monde : web/world.js (place enneigée, étal de marrons chauds en STALL, salon en x = 300, clochettes dorées et ondes sonores pilotées par worldAt).
// Héroïne : Nora (manteau rouge, bonnet moutarde). Petit frère : Léo (manteau jaune, bonnet vert à clochette). Moqueur : Théo, cousin (manteau bleu, écharpe jaune).
// Plant : aucun (voir NOTES.md).
import { M as E, frameOn, frameTwo, lerp, ramp, clamp, idle, blinkAt, q, calm, transition, shake, posesAt, follow, orbit, crane, walk } from '../motion.js';
import { mood, blendMood, beatMood } from '../moods.js';
import { STALL, SALON, PHONE } from './world.js';
export const FPS = 30, TOTAL = 1602, DECK = 0;
export const LOOP = true;
export const CHAR3 = true;
export const SHOTS = [
  ['hook', 0], ['noue', 62], ['marche', 80], ['nora', 143], ['court', 200], ['theo', 284], ['deuxieme', 385], ['clochette', 448], ['imite', 469], ['pari', 538], ['nora2', 600],
  ['fanfare', 646], ['manteaux', 700], ['disparu', 788], ['perdu', 833], ['inquiete', 942], ['yeux', 1040], ['oreille', 1100], ['salon', 1160], ['la', 1216], ['ding', 1264], ['fonce', 1349],
  ['fier', 1394], ['ecoute', 1457], ['suit', 1492], ['fin', 1548], ['macro', 1580],
].map(([id, a], i, arr) => ({ id, a, b: (arr[i + 1]?.[1] ?? TOTAL) - 1 }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const inR = (f, a, b) => f >= a && f < b;
const sm = (f, a, b) => E.smooth(ramp(f, a, b));
const keys = (f, pts) => { if (f <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (f <= pts[i][0]) return lerp(pts[i - 1][1], pts[i][1], ramp(f, pts[i - 1][0], pts[i][0])); return pts[pts.length - 1][1]; };

// ---------- lumière : soir chaud, nuit bleue à la fanfare, bleu lumineux pour l'explication, doré au résultat ----------
export const BEATS = [['accroche', 0], ['decor', 143], ['moqueur', 284], ['montees', 385], ['explication', 1040], ['resultat', 1216]];
export const lightFor = (S, f) => {
  const b = beatMood(BEATS, f, TOTAL, { accroche: 'jour', decor: 'jour', moqueur: 'soir', montees: ['soir', 'nuit'], explication: 'explication', resultat: 'dore' });
  if (inR(f, 942, 1040)) return blendMood(b, mood('froid', { sat: 1.1 }), 0.35);
  return b;
};

// ---------- positions ----------
const NORA = [-0.9, 0, 0.5], THEO = [-2.7, 0, -0.4], LEO = [0.5, 0, 0.6];
const SN = 0.85, SL = 0.6, ST_ = 1.1;           // échelles : Nora (12 ans), Léo (6 ans), Théo (grand)
const HEADY = (s) => 1.7 * s;                     // hauteur du centre de la tête d'un acteur d'échelle s
const LSTAND = [STALL[0] - 1.2, 0, STALL[2] - 0.55];   // Léo caché derrière le comptoir des marrons
const LOUT = [STALL[0] - 1.3, 0, STALL[2] + 1.0];
const leoAt = (f) => {
  if (f < 62) return { p: [0.2 + 0.8 * Math.sin(f * 0.06), 0, 0.7 + 0.25 * Math.sin(f * 0.13)], run: true, dir: Math.cos(f * 0.06) >= 0 ? 1 : -1 };
  if (f < 200) return { p: LEO, run: false };
  if (f < 284) { const t = ramp(f, 200, 284); return { p: [lerp(5.2, -4.2, t), 0, 0.8 + 0.7 * Math.sin(t * 9)], run: true, dir: -1 }; }
  if (f < 700) return { p: LEO, run: false };
  if (f < 760) { const t = sm(f, 700, 760); return { p: [lerp(LEO[0], LSTAND[0], t), 0, lerp(LEO[2], LSTAND[2], t)], run: true, dir: 1, dy: 0 }; }
  if (f < 1360) return { p: LSTAND, run: false, dy: -0.2 };
  if (f < 1394) { const t = sm(f, 1360, 1394); return { p: [lerp(LSTAND[0], LOUT[0], t), 0, lerp(LSTAND[2], LOUT[2], t)], run: false, dy: -0.3 * (1 - t) }; }
  return { p: LOUT, run: false, dy: 0 };
};
const theoAt = (f) => {
  if (f < 833) return { p: THEO, walk: false };
  if (f < 1457) return { p: [-0.9, 0, 0.9], walk: false };
  if (f < 1548) { const t = sm(f, 1492, 1548); return { p: [lerp(-0.9, LOUT[0] + 1.4, t), 0, lerp(0.9, LOUT[2] - 0.1, t)], walk: f >= 1492 && f < 1548, ph: ((f - 1492) / 30 * 1.3 / 1.6) % 1 }; }
  return { p: [LOUT[0] + 1.4, 0, LOUT[2] - 0.1], walk: false };
};
const noraAt = (f) => {
  if (f < 700) return { p: NORA };
  if (f < 1349) return { p: [-1.4, 0, 1.3] };
  if (f < 1394) { const t = sm(f, 1349, 1394); return { p: [lerp(-1.4, LOUT[0] - 0.9, t), 0, lerp(1.3, LOUT[2] + 0.6, t)], run: f < 1385, ph: ((f - 1349) / 30 * 3.2 / 1.6) % 1 }; }
  return { p: [LOUT[0] - 0.9, 0, LOUT[2] + 0.6] };
};
// ---------- le monde ----------
const swing = (f, a, w, d = 0) => a * Math.sin(f * w + d);
export const worldAt = (f) => {
  const S = {}, L = leoAt(f), T = theoAt(f);
  const dy = L.dy || 0, fall = (f < 1360 && f >= 760 ? 0 : 1);
  // clochette 1 : bonnet de Léo, secouée quand il court / quand il est fier
  const amp = L.run ? 0.9 : inR(f, 1394, 1457) ? 0.7 : inR(f, 1264, 1296) ? 0.9 : inR(f, 1296, 1349) ? 0.25 : 0.12;
  S.bells = [
    { x: L.p[0], y: 1.43 + dy, z: L.p[2] + 0.04, s: inR(f, 1264, 1349) ? 2.0 : 1.2, sw: swing(f, amp, L.run ? 0.9 : 0.55), sx: swing(f, amp * 0.4, L.run ? 0.7 : 0.4, 1) },
    { x: L.p[0] + 0.15, y: 0.82 + dy, z: L.p[2] + 0.2, s: 1.4 * sm(f, 410, 424), sw: swing(f, amp * 0.8, L.run ? 0.8 : 0.5, 2), sx: 0 },
    { x: T.p[0] - 0.2, y: 1.12, z: T.p[2] + 0.28, s: f >= 1560 ? 1.4 * sm(f, 1560, 1572) : 0, sw: swing(f, 0.5 * (f < 1590 ? 1 : 0.5), 0.6), sx: 0 },
  ];
  // ondes sonores : de l'étal vers Nora (explication), puis le « ding ding »
  const R0 = [STALL[0] - 1.2, 1.1, STALL[2] - 0.4];
  if (inR(f, 1100, 1160)) S.ring = { x: R0[0], y: R0[1], z: R0[2], t: ((f - 1100) / 38) % 1, R: 8.5, a: 0.85 };
  if (inR(f, 1264, 1349)) S.ring = { x: S.bells[0].x, y: S.bells[0].y - 0.1, z: S.bells[0].z, t: ((f - 1264) / 30) % 1, R: 2.2, a: 0.9 };
  if (inR(f, 1160, 1216)) { S.ring2 = { x: PHONE[0], y: PHONE[1] + 0.05, z: PHONE[2], t: ((f - 1160) / 24) % 1, R: 2.2, a: 0.9 }; S.phoneOn = true; }
  S.pillow = inR(f, 1160, 1216) ? sm(f, 1192, 1208) : 0;
  if (inR(f, 1100, 1160)) S.ring.t = ((f - 1100) / 44) % 1;
  return S;
};

// ---------- caméras ----------
const smooth = (fn, f, lag = 8) => { let a = [0, 0, 0]; for (let i = 0; i < lag; i++) { const p = fn(Math.max(0, f - i)); a = a.map((v, k) => v + p[k] / lag); } return a; };
const bellOf = (i) => (f) => { const b = worldAt(f).bells[i]; return [b.x, b.y, b.z]; };
const macro = (i, f, off = [0.3, 0.02, 0.72]) => { const c = smooth(bellOf(i), f, 20); return { pos: [c[0] + off[0], c[1] + off[1], c[2] + off[2]], look: [c[0], c[1] - 0.06, c[2]], fov: 40, dist: Math.hypot(...off), roll: 0 }; };
const CAMS = [
  { f: 62, ...frameTwo(NORA, LEO, { headW: 0.26, yaw: -8, low: 4, s: 0.9 }), cut: 1, creep: 0.001 },
  { f: 143, ...frameOn(NORA, { headW: 0.36, yaw: 12, low: 6, s: SN }), cut: 1, creep: 0.001 },
  { f: 284, ...frameOn(THEO, { headW: 0.36, yaw: 14, low: 6, s: ST_ }), cut: 1, creep: 0.001 },
  { f: 330, ...frameOn(THEO, { headW: 0.55, yaw: 10, low: 4, s: ST_, frameY: 0.42 }), move: 8, punch: [345] },
  { f: 385, ...frameTwo(NORA, LEO, { headW: 0.27, yaw: -20, low: 4, s: 0.9 }), cut: 1, creep: 0.001 },
  { f: 538, ...frameOn([THEO[0], 0, THEO[2]], { headW: 0.4, yaw: -8, low: 12, s: ST_ }), cut: 1, creep: 0.001, punch: [560] },
  { f: 600, ...frameTwo(NORA, LEO, { headW: 0.27, yaw: 18, low: 6, s: 0.9 }), cut: 1, creep: 0.001 },
  { f: 646, pos: [3.0, 1.5, 9.5], look: [-0.5, 1.5, -1.5], fov: 48, dist: 11, cut: 1, creep: 0.0006 },
  { f: 700, ...frameOn(NORA, { headW: 0.26, yaw: 8, low: 4, s: SN, frameY: 0.4 }), cut: 1, creep: 0.001 },
  { f: 788, ...frameOn([-1.4, 0, 1.3], { headW: 0.4, yaw: 8, low: 5, s: SN }), cut: 1, creep: 0.001, punch: [796] },
  { f: 942, ...frameOn([-1.4, 0, 1.3], { headW: 0.55, yaw: 6, low: 3, s: SN, frameY: 0.42, dutch: 4 }), cut: 1, creep: 0.0008 },
  { f: 1040, ...frameOn([-1.4, 0, 1.3], { headW: 0.3, yaw: -12, low: 4, s: SN }), cut: 1, creep: 0.001 },
  { f: 1100, ...frameOn([-1.4, 0, 1.3], { headW: 0.22, yaw: -40, low: 3, s: SN, frameY: 0.6 }), cut: 1, creep: 0.0005 },
  { f: 1160, ...frameTwo([SALON[0] - 1.3, 0, 1.8], [PHONE[0], 0, PHONE[2]], { headW: 0.3, yaw: 20, low: 8, s: SN }), cut: 1, creep: 0.001 },
  { f: 1216, ...frameOn([-1.4, 0, 1.3], { headW: 0.36, yaw: -10, low: 5, s: SN }), cut: 1, creep: 0.001, punch: [1224] },
  { f: 1264, pos: [STALL[0] - 1.6, 1.4, STALL[2] + 2.6], look: [STALL[0] - 1.1, 1.15, STALL[2]], fov: 34, dist: 2.7, cut: 1, creep: 0.0012 },
  { f: 1394, ...frameOn(LOUT, { headW: 0.42, yaw: 12, low: 8, s: SL, frameY: 0.42 }), cut: 1, creep: 0.001, punch: [1405] },
  { f: 1457, ...frameOn([-0.9, 0, 0.9], { headW: 0.34, yaw: 8, low: 5, s: ST_ }), cut: 1, creep: 0.001 },
  { f: 1548, ...frameTwo([LOUT[0] - 0.9, 0, LOUT[2] + 0.6], [LOUT[0] + 1.4, 0, LOUT[2] - 0.1], { headW: 0.26, yaw: 6, low: 5, s: 1.0 }), cut: 1, creep: 0.001 },
];
const base = (f) => {
  if (f < 62) return macro(0, f);
  if (inR(f, 80, 143)) return crane([0, 0, 0], f, 80, 63, { from: { r: 6, h: 1.8, yaw: 20, lookUp: 1.0 }, to: { r: 20, h: 6.5, yaw: 0, lookUp: 0.4 }, fov: 46 });
  if (inR(f, 200, 284)) return follow((g) => leoAt(g).p, f, { headW: 0.2, yaw: 40, lag: 6, lead: 1.2, low: 4, s: SL });
  if (inR(f, 833, 922)) return orbit([-0.9, 0.9, 0.9], f, 833, { r: 3.4, h: 1.4, speed: 12, start: 160, lookUp: 0.3 });
  if (inR(f, 922, 942)) return frameOn([-0.9, 0, 0.9], { headW: 0.3, yaw: 20, low: 5, s: ST_ });
  if (inR(f, 1349, 1394)) return follow((g) => noraAt(g).p, f, { headW: 0.2, yaw: 30, lag: 5, lead: 1.0, low: 4, s: SN });
  if (inR(f, 1492, 1548)) return follow((g) => theoAt(g).p, f, { headW: 0.3, yaw: 10, lag: 6, lead: 0.8, low: 4, s: ST_ });
  if (f >= 1580) return macro(2, f, [0.3, 0.02, 0.72]);
  return calm(CAMS, f);
};
const TRS = [[62, 'push', 1], [143, 'push', 1], [200, 'whip', -1], [284, 'whip', 1], [385, 'whip', -1], [469, 'whip', 1], [538, 'whip', 1], [600, 'whip', -1], [646, 'push', 1], [700, 'push', 1], [788, 'whip', 1], [833, 'whip', -1], [942, 'push', 1], [1040, 'push', 1], [1100, 'push', 1], [1160, 'push', 1], [1216, 'drop', 1], [1264, 'whip', 1], [1349, 'whip', 1], [1394, 'push', 1], [1457, 'whip', -1], [1548, 'push', 1], [1580, 'push', 1], [80, 'push', 1], [922, 'push', 1]];
export const camAt = (f) => {
  for (const [b, type, dir] of TRS) if (f >= b - 5 && f < b + 5) return transition(type, base(b - 6), base(b + 4), f, b - 5, 10, { dir });
  let c = base(f);
  if (f >= 1264 && f < 1296) c = shake(c, f, 1264, 0.01, 30);
  if (f >= 788 && f < 804) c = shake(c, f, 788, 0.04, 16);
  return c;
};
export const dofAt = (f) => { const C = camAt(f); const id = shotAt(f).id; const wide = ['marche', 'fanfare', 'oreille'].includes(id); return { focus: C.dist ?? 5, cinf: wide ? 0.5 : id === 'hook' || id === 'macro' ? 3 : 2.2, near: 1.2 }; };

// ---------- effets 3D ----------
export const envAt = (f) => {
  const E_ = { motes: 0.04, snow: f < 1040 || f >= 1216 ? 0.35 : 0.15, wind: [-0.6, 0] };
  if (inR(f, 1216, 1394) || inR(f, 62, 143)) E_.smoke = [{ at: [STALL[0] - 0.7, 1.45, STALL[2]], f0: 0, f1: 2000, rate: 8, speed: 0.6 }];
  return E_;
};

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.nora = { tunic: '#d8321f', skin: '#f2cfae', hat: 'bonnet', hatCol: '#e0a820', hair: '#5a3418', brows: '#3a2418', scarf: '#2f8f94', buttons: true, belt: '#3a2a22', head: 1.08, legs: 0.95 };
  O.leo = { tunic: '#f2c230', skin: '#f0c8a0', hat: 'bonnet', hatCol: '#2fa84a', hair: '#8a5a1a', brows: '#6a4a1a', scarf: '#d8321f', buttons: true, head: 1.15, legs: 0.9 };
  O.theo = { tunic: '#3a6ad8', skin: '#e8b890', hair: '#2a2a30', mop: 'quiff', brows: '#2a2a30', scarf: '#f2c230', buttons: true, lapels: '#f4f1e6', tie: false, head: 1.08, legs: 1.05 };
  O.cop = { tunic: '#7a4ac8', skin: '#a8714a', hair: '#1c1210', mop: 'spiky', brows: '#1c1210', scarf: '#f07a10', head: 1.0 };
  O.cop2 = { tunic: '#1fa0b0', skin: '#f0c8a0', hair: '#c8862a', mop: 'quiff', brows: '#8a5a1a', scarf: '#fff4e0', head: 1.0 };
  O.fan = { tunic: '#2f4f9a', skin: '#e8b890', hat: 'kepi', hatCol: '#2f4f9a', brows: '#2a2a30', buttons: '#f2c230', epaulettes: true, belt: '#f2c230', head: 1.0 };
  O.fa = { tunic: '#9a3ad8', skin: '#f0c8a0', hat: 'bonnet', hatCol: '#f4f1e6', hair: '#3a2a22', brows: '#3a2a22', scarf: '#f2c230', head: 1.0 };
  O.fb = { tunic: '#e0509a', skin: '#a8714a', hair: '#1c1210', mop: 'mop', brows: '#1c1210', scarf: '#fff4e0', head: 1.05 };
  O.fc = { tunic: '#f07a10', skin: '#f2cfae', hat: 'bonnet', hatCol: '#3a6ad8', hair: '#c8862a', brows: '#8a5a1a', scarf: '#3a6ad8', head: 1.0 };
  O.fd = { tunic: '#2fa84a', skin: '#8a5a38', hair: '#1c1210', mop: 'spiky', brows: '#1c1210', scarf: '#f2c230', head: 1.0 };
  O.fe = { tunic: '#8a8aa2', skin: '#f0c8a0', hat: 'bonnet', hatCol: '#d8321f', hair: '#9a9aa2', brows: '#9a9aa2', head: 1.0 };
  O.ff = { tunic: '#b83a3a', skin: '#e8b890', hair: '#5a3418', mop: 'quiff', brows: '#5a3418', scarf: '#2fa84a', head: 1.0 };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I_ = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I_.bob, 3), tilt: q(I_.tilt, 0), headTilt: q(I_.headTilt, 0), ...o }; };
const talk = (f, a, b) => (f >= a && f < b ? { talk: true } : {});
const OUT = ['fa', 'fb', 'fc', 'fd', 'fe', 'ff'];
const near = (p, list, r) => list.some((c) => Math.hypot(p[0] - c[0], p[1] - c[1]) < r || (Math.abs(p[0] - c[0]) < 1.7 && p[1] > c[1] - 0.4));   // ni dedans ni devant les héros

export const actorsAt = (f, T) => {
  const out = [];
  const A = (who, seed, o, pos, ex = {}) => out.push(R_(T, who, life(f, seed, o), pos, { ground: DECK, ...ex }));
  const L = leoAt(f), TH = theoAt(f), NO = noraAt(f);
  // ---------- la foule : n personnes en manteau, hors du champ des héros ----------
  const folk = ({ n, seed = 1, x0 = -9, x1 = 9, z0 = -1.8, z1 = 3.4, v = 0, clear = [], expr = ['smile', 'grin', 'neutral'], back = false, dense = 0, rr = 1.0 }) => {
    for (let i = 0; i < n; i++) {
      const hs = (k) => { const z = Math.sin((i + 1) * 12.9898 * (k + 1) + seed * 78.233) * 43758.5453; return z - Math.floor(z); };
      const t = f / 30, x = x0 + (x1 - x0) * hs(1) - v * t * (1 + hs(5)), z = z0 + (z1 - z0) * hs(2);
      const xx = ((x - x0 + 1000 * (x1 - x0)) % (x1 - x0)) + x0;
      if (near([xx, z], clear, rr)) continue;
      const who = OUT[(i + seed) % OUT.length], ex = expr[(i + seed) % expr.length];
      const o = { expr: ex, look: (hs(3) - 0.5) * 0.8, seed: 20 + i, L: 'hang', R: 'hang' };
      if (v) { o.step = q(((t * v * (1 + hs(5)) / 1.6) + hs(4)) % 1, 2); }
      out.push(R_(T, who, life(f, 30 + i + seed, o), [xx, 0, z], { ground: DECK, s: 0.95 + 0.14 * hs(6), marks: false, yaw: back ? Math.PI : 0 }));
    }
  };
  const hero = [[NO.p[0], NO.p[2]], [L.p[0], L.p[2]], [TH.p[0], TH.p[2]]];
  // ---------- accroche : Léo court, la clochette dorée tinte ; Nora le regarde, sourire en coin ----------
  if (f < 62) {
    A('leo', 7, { expr: 'laugh', run: true, step: q(((f / 30) * 3.2 / 1.6) % 1, 2), L: 'up', R: 'hang', look: 0.3, wide: 0.5 }, L.p, { s: SL, ...(L.dir < 0 ? {} : {}) });
    A('nora', 3, { expr: 'smug', L: 'hip', R: 'hang', look: 0.4 }, [NORA[0] - 1.0, 0, NORA[2] - 1.2], { s: SN });
  }
  // ---------- elle noue la clochette, puis le marché de Noël ----------
  if (inR(f, 62, 143)) {
    const k = f < 80;
    A('nora', 3, { expr: 'determined', ...posesAt([[62, 'hip', 'reach'], [90, 'hip', 'hip']], f), look: 0.4, ...talk(f, 62, 118) }, NORA, { s: SN });
    A('leo', 7, { expr: 'grin', L: 'hang', R: 'up', look: -0.4, headTilt: 3 }, LEO, { s: SL });
    if (f >= 80) folk({ n: 9, seed: 2, v: 0.25, clear: hero, expr: ['smile', 'grin', 'laugh'] });
  }
  // ---------- Nora a douze ans, calme ----------
  if (inR(f, 143, 200)) {
    A('nora', 3, { expr: 'determined', L: 'hip', R: 'hip', look: 0.2, ...talk(f, 143, 175) }, NORA, { s: SN });
    A('leo', 7, { expr: 'grin', L: 'hang', R: 'up', look: -0.6 }, LEO, { s: SL });
    folk({ n: 10, seed: 4, v: 0.2, clear: hero, expr: ['smile', 'grin', 'laugh'] });
  }
  // ---------- la foule est dense, Léo court dans tous les sens ----------
  if (inR(f, 200, 284)) {
    A('leo', 7, { expr: 'laugh', run: true, step: q(((f - 200) / 30 * 3.4 / 1.6) % 1, 2), L: 'up', R: 'hang', look: -0.3, wide: 0.5 }, L.p, { s: SL });
    folk({ n: 16, seed: 6, x0: -8, x1: 8, z0: -1.2, z1: 2.6, clear: [[L.p[0], L.p[2]]], rr: 2.4, expr: ['smile', 'grin', 'neutral', 'laugh'] });
    A('nora', 3, { expr: 'smile', L: 'hip', R: 'hang', look: 0.3 }, [NORA[0] - 0.8, 0, -0.6], { s: SN });
  }
  // ---------- le moqueur : Théo plie de rire, « Tu promènes une vache ? » ----------
  if (inR(f, 284, 385)) {
    A('theo', 9, { expr: f < 341 ? 'laugh' : 'smug', wide: 0.2, ...posesAt([[284, 'belly', 'point'], [341, 'hip', 'point']], f), look: 0.6, headTilt: 5, tilt: f < 341 ? 3 * Math.sin(f * 0.7) : 0, ...talk(f, 343, 380) }, THEO, { s: ST_, dy: f < 341 ? 0.04 * Math.abs(Math.sin(f * 0.6)) : 0 });
    A('nora', 3, { expr: 'determined', L: 'hip', R: 'hip', look: -0.4 }, [NORA[0] + 0.4, 0, NORA[2]], { s: SN });
    A('leo', 7, { expr: 'grin', L: 'up', R: 'hang', look: 0.3 }, [LEO[0] + 0.2, 0, LEO[2] + 0.2], { s: SL });
    folk({ n: 8, seed: 8, v: 0.15, clear: hero, expr: ['smile', 'grin'] });
  }
  // ---------- elle noue une deuxième clochette à l'écharpe ----------
  if (inR(f, 385, 469)) {
    A('nora', 3, { expr: 'determined', ...posesAt([[385, 'hip', 'hip'], [398, 'reach', 'reach'], [440, 'hip', 'hip']], f), look: 0.5 }, [NORA[0] + 0.3, 0, NORA[2]], { s: SN });
    A('leo', 7, { expr: 'grin', L: 'hang', R: 'hang', look: -0.5, headTilt: 3 }, LEO, { s: SL });
    A('theo', 9, { expr: 'laugh', L: 'belly', R: 'point', look: 0.4 }, [THEO[0] + 0.2, 0, THEO[2] - 0.8], { s: ST_ });
    folk({ n: 8, seed: 10, v: 0.15, clear: hero, expr: ['smile', 'grin'] });
  }
  // ---------- Théo imite le tintement devant ses copains ----------
  if (inR(f, 469, 538)) {
    const b = Math.floor(f / 6) % 2;
    A('theo', 9, { expr: 'laugh', wide: 0.2, L: b ? 'up' : 'hip', R: b ? 'hip' : 'up', look: 0.3, tilt: 5 * (b ? 1 : -1), talk: true }, THEO, { s: ST_ });
    A('cop', 12, { expr: 'laugh', L: 'belly', R: 'point', look: -0.5 }, [THEO[0] + 1.3, 0, THEO[2] - 0.5], { s: 1.0 });
    A('cop2', 13, { expr: 'grin', L: 'hip', R: 'belly', look: -0.5 }, [THEO[0] - 1.2, 0, THEO[2] - 0.7], { s: 1.05 });
    folk({ n: 6, seed: 12, clear: hero, expr: ['smile'] });
  }
  // ---------- il parie son chocolat chaud ----------
  if (inR(f, 538, 600)) {
    A('theo', 9, { expr: f < 575 ? 'smug' : 'sly', wide: 0.2, L: 'hip', R: 'show', holdR: 'mug', look: 0.5, headTilt: 5, ...talk(f, 540, 596) }, THEO, { s: ST_ });
    A('cop', 12, { expr: 'laugh', L: 'belly', R: 'point', look: -0.5 }, [THEO[0] + 1.3, 0, THEO[2] - 0.5], { s: 1.0 });
    folk({ n: 6, seed: 14, clear: hero, expr: ['smile'] });
  }
  if (inR(f, 600, 646)) {
    A('nora', 3, { expr: 'smug', L: 'hip', ...posesAt([[600, 'hip', 'hip'], [615, 'hip', 'lift']], f), look: 0.6 }, NORA, { s: SN });
    A('leo', 7, { expr: 'proud', L: 'hang', R: 'up', look: -0.6, headTilt: 4 }, LEO, { s: SL });
    folk({ n: 8, seed: 16, v: 0.15, clear: hero, expr: ['smile', 'grin'] });
  }
  // ---------- la fanfare arrive, la foule se referme ----------
  if (inR(f, 646, 700)) {
    const t = (f - 646) / 30;
    for (let i = 0; i < 4; i++) A('fan', 40 + i, { expr: 'neutral', talk: true, L: i % 2 ? 'up' : 'carry', R: i % 2 ? 'carry' : 'up', step: q(((t * 1.0 + i * 0.3) / 1.6) % 1, 2), look: -0.2 }, [6.5 - t * 1.6 + i * 1.0, 0, 3.0 - i * 0.2], { s: 1.0, marks: false });
    A('nora', 3, { expr: 'determined', L: 'hip', R: 'hang', look: 0.4 }, NORA, { s: SN });
    A('leo', 7, { expr: 'grin', L: 'hang', R: 'up', look: 0.5 }, LEO, { s: SL });
    folk({ n: 18, seed: 18, x0: -7, x1: 7, z0: -1.0, z1: 4.6, v: 0.3, clear: hero, rr: 0.9, expr: ['shock', 'grin', 'smile', 'laugh'] });
  }
  // ---------- on ne voit plus que des manteaux : Nora dans la foule serrée ----------
  if (inR(f, 700, 788)) {
    A('nora', 3, { expr: f < 750 ? 'nervous' : 'shock', L: 'hip', R: 'head', look: 0.8 * Math.sin(f * 0.12) }, [-1.4, 0, 1.3], { s: SN });
    for (let i = 0; i < 4; i++) A('fan', 40 + i, { expr: 'neutral', talk: true, L: i % 2 ? 'up' : 'carry', R: i % 2 ? 'carry' : 'up' }, [-5.0 + i * 1.1, 0, 3.2 - i * 0.3], { s: 1.0, marks: false });
    folk({ n: 26, seed: 20, x0: -6.5, x1: 6.5, z0: -0.4, z1: 3.6, clear: [[-1.4, 1.3]], rr: 0.95, back: true, expr: ['neutral', 'grin', 'smile'] });
    if (f < 760) A('leo', 7, { expr: 'laugh', run: true, step: q(((f - 700) / 30 * 3.0 / 1.6) % 1, 2), L: 'up', R: 'hang' }, L.p, { s: SL });
  }
  // ---------- Léo a disparu ----------
  if (inR(f, 788, 833)) {
    A('nora', 3, { expr: 'shock', L: 'head', R: 'head', look: 0.9 * Math.sin((f - 788) * 0.14), headTilt: 4 }, [-1.4, 0, 1.3], { s: SN });
    folk({ n: 24, seed: 22, x0: -6.5, x1: 6.5, z0: -0.4, z1: 3.6, clear: [[-1.4, 1.3]], rr: 1.0, back: true, expr: ['neutral', 'smile'] });
  }
  // ---------- Théo a perdu sa famille et tourne sur place ----------
  if (inR(f, 833, 942)) {
    A('theo', 9, { expr: f < 880 ? 'nervous' : 'shock', L: 'head', R: f < 880 ? 'shrug' : 'head', look: 0.9 * Math.sin((f - 833) * 0.13), tilt: 3, headTilt: 5, talk: false }, [-0.9, 0, 0.9], { s: ST_ });
    folk({ n: 26, seed: 24, x0: -6.5, x1: 6.5, z0: -1.0, z1: 3.4, clear: [[-0.9, 0.9], [-1.4, 1.3]], rr: 1.15, back: true, expr: ['neutral', 'smile', 'grin'] });
    A('nora', 3, { expr: 'nervous', L: 'hip', R: 'hip', look: 0.5 }, [-1.4 - 1.6, 0, 1.3 + 0.2], { s: SN });
  }
  // ---------- pour la première fois, Nora n'a plus l'air tranquille ----------
  if (inR(f, 942, 1040)) {
    A('nora', 3, { expr: f < 990 ? 'nervous' : 'pained', L: 'head', R: 'cheek', look: 0.5 * Math.sin((f - 942) * 0.08), mark: 'sweat' }, [-1.4, 0, 1.3], { s: SN });
    folk({ n: 24, seed: 26, x0: -6.5, x1: 6.5, z0: -0.2, z1: 3.4, clear: [[-1.4, 1.3]], rr: 1.0, back: true, expr: ['neutral'] });
  }
  // ---------- explication : les yeux ne voient que des manteaux, l'oreille sait d'où vient le son ----------
  if (inR(f, 1040, 1160)) {
    const ear = f >= 1100;
    A('nora', 3, { expr: ear ? 'squint' : 'nervous', L: 'hip', R: ear ? 'cheek' : 'hang', look: ear ? 0.9 : 0.4 * Math.sin((f - 1040) * 0.1), headTilt: ear ? 6 : 0 }, [-1.4, 0, 1.3], { s: SN });
    folk({ n: 26, seed: 28, x0: -6.5, x1: 6.5, z0: -0.8, z1: 3.4, clear: [[-1.4, 1.3]], rr: 1.0, back: f < 1100, expr: ['neutral', 'smile'] });
    A('leo', 7, { expr: 'proud', L: 'hang', R: 'up' }, [LSTAND[0], 0, LSTAND[2]], { s: SL, dy: -0.3 });
  }
  // ---------- le téléphone perdu sous un coussin ----------
  if (inR(f, 1160, 1216)) {
    const lift = f >= 1192;
    A('nora', 3, { expr: lift ? 'grin' : 'squint', ...posesAt([[1160, 'hip', 'cheek'], [1192, 'reach', 'lift']], f), look: -0.7, headTilt: lift ? 0 : 6 }, [SALON[0] - 1.3, 0, 1.8], { s: SN });
  }
  // ---------- là-bas, un petit ding : Nora entend ----------
  if (inR(f, 1216, 1264)) {
    A('nora', 3, { expr: f < 1235 ? 'squint' : 'shock', ...posesAt([[1216, 'hip', 'cheek'], [1240, 'hip', 'point']], f), look: 0.9, headTilt: 5 }, [-1.4, 0, 1.3], { s: SN });
    folk({ n: 20, seed: 30, x0: -6.5, x1: 6.5, z0: -0.2, z1: 3.4, clear: [[-1.4, 1.3]], rr: 1.0, back: true, expr: ['neutral'] });
  }
  // ---------- ding, ding : la clochette dépasse du comptoir des marrons ----------
  if (inR(f, 1264, 1349)) {
    A('leo', 7, { expr: 'grin', L: 'hang', R: 'hang', look: 0.3 }, [LSTAND[0], 0, LSTAND[2]], { s: SL, dy: -0.2 });
    if (f >= 1320) A('nora', 3, { expr: 'grin', L: 'hip', R: 'point', look: 0.9 }, [-1.4, 0, 1.3], { s: SN });
  }
  // ---------- Nora fonce ----------
  if (inR(f, 1349, 1394)) {
    A('nora', 3, { expr: f < 1385 ? 'determined' : 'grin', run: NO.run, step: q(NO.ph || 0, 2), L: 'up', R: 'hang', look: 0.8, wide: 0.5 }, NO.p, { s: SN });
    A('leo', 7, { expr: 'proud', L: 'up', R: 'hang', look: -0.3, tilt: 4 * Math.sin(f * 0.7) }, L.p, { s: SL, dy: L.dy });
    folk({ n: 12, seed: 32, x0: -6.5, x1: 6.5, z0: 0.0, z1: 3.4, clear: [[NO.p[0], NO.p[2]], [-1.4, 1.3], [-2.5, 1.0]], rr: 1.3, back: false, expr: ['smile', 'shock'] });
  }
  // ---------- Léo agite sa clochette, tout fier ----------
  if (inR(f, 1394, 1457)) {
    A('leo', 7, { expr: 'proud', L: 'up', R: 'fist', look: -0.2, tilt: 7 * Math.sin(f * 0.8), headTilt: 5 }, LOUT, { s: SL });
    A('nora', 3, { expr: 'grin', L: 'hip', R: 'hip', look: 0.6 }, [LOUT[0] - 0.9, 0, LOUT[2] + 0.6], { s: SN });
  }
  // ---------- Théo, paumé, suit le son ----------
  if (inR(f, 1457, 1548)) {
    A('theo', 9, { expr: f < 1492 ? 'nervous' : 'shock', step: TH.walk ? q(TH.ph, 2) : 0, L: f < 1492 ? 'cheek' : 'hip', R: 'hang', look: TH.walk ? 0.5 : 0.8, headTilt: f < 1492 ? 7 : 0 }, TH.p, { s: ST_ });
    A('leo', 7, { expr: 'proud', L: 'up', R: 'hang', look: -0.2 }, LOUT, { s: SL });
    A('nora', 3, { expr: 'grin', L: 'hip', R: 'hip', look: 0.6 }, [LOUT[0] - 0.9, 0, LOUT[2] + 0.6], { s: SN });
    folk({ n: 12, seed: 34, x0: -6.5, x1: 6.5, z0: 0.6, z1: 3.4, clear: [[-0.9, 0.9], [LOUT[0], LOUT[2]]], rr: 1.4, back: false, expr: ['smile'] });
  }
  // ---------- il finit avec une clochette à son écharpe ----------
  if (inR(f, 1548, 1602)) {
    A('theo', 9, { expr: f < 1572 ? 'dazed' : 'laugh', L: 'hang', R: 'hang', look: -0.6, ...talk(f, 0, 0) }, TH.p, { s: ST_ });
    A('nora', 3, { expr: 'smug', ...posesAt([[1548, 'hip', 'reach'], [1572, 'hip', 'hip']], f), look: 0.7 }, [LOUT[0] - 0.9, 0, LOUT[2] + 0.6], { s: SN });
    A('leo', 7, { expr: 'laugh', L: 'up', R: 'hang', look: 0.3, tilt: 5 * Math.sin(f * 0.8) }, LOUT, { s: SL });
  }
  return out;
};
export const fxAt = () => [];
