// « L'échelle de Léo » (Vie quotidienne, 65,8 s, 30 fps, 1974 images). Cadres calés sur phrases.json (whisper).
// Héros : Léo (bonnet moutarde, doudoune turquoise). Moqueur : Théo (veste rouge, patins neufs). Figurants : 8 patineurs, un gamin au chocolat chaud.
// Plant : la corde orange nouée à l'échelle (images 272-321, cadre CAMK relatif à l'échelle) -> retour 1713-1744 (même cadre CAMK, la corde est lancée).
import { M as E, frameOn, frameTwo, lerp, ramp, clamp, idle, blinkAt, q, calm, transition, shake, posesAt, crane, hop, tremble } from '../motion.js';
import { beatMood } from '../moods.js';
import { HOLE } from './world.js';
export const FPS = 30, TOTAL = 1974, DECK = 0;
export const LOOP = true;
export const BEATS = [['accroche', 0], ['decor', 143], ['moqueur', 370], ['montees', 613], ['explication', 1165], ['resultat', 1493]];
export const SHOTS = [
  ['hook', 0], ['rampe', 75], ['village', 143], ['corde', 272], ['traineau', 322], ['theo', 370], ['alors', 440], ['peches', 484], ['avance', 525], ['vingt', 613],
  ['crapaud', 680], ['pari', 725], ['rien', 800], ['fonce', 858], ['saute', 913], ['grince', 980], ['inquiet', 1083], ['poids', 1165], ['lames', 1292], ['echelle', 1396],
  ['crac', 1493], ['etoile', 1538], ['assis', 1590], ['patins', 1628], ['glisse', 1670], ['lance', 1713], ['accroche', 1745], ['rentrer', 1799], ['rampe2', 1818], ['nez', 1876], ['merci', 1912],
].map(([id, a], i, arr) => ({ id, a, b: (arr[i + 1]?.[1] ?? TOTAL) - 1 }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
export const lightFor = (S, f) => beatMood(BEATS, f, TOTAL, { moqueur: 'jour', montees: ['jour', 'soir'] });
const sm = (f, a, b) => E.smooth(ramp(f, a, b));
const inR = (f, a, b) => f >= a && f < b;
const keyed = (K, f) => { let i = 0; for (let j = 0; j < K.length; j++) if (f >= K[j][0]) i = j; const a = K[i], b = K[i + 1]; return !b ? a[1] : lerp(a[1], b[1], sm(f, a[0], b[0])); };

// ---------- l'échelle (x du centre) : elle avance vers le futur trou, puis revient tirée par Léo ----------
const LZ = -1.5, LW = 3.4;
const LX = [[0, -9.4], [75, -8.5], [143, -7.6], [330, -6.6], [525, -6.0], [556, -5.0], [1082, -3.6], [1670, -3.6], [1713, 0.6], [1817, 0.6], [1818, 0.6], [1974, -2.7]];
export const ladX = (f) => keyed(LX, f);
const pulled = (f) => f >= 1818;                       // à la fin l'échelle est tournée : le nœud de la corde est côté Léo
const KNOT = (f) => { const x = ladX(f), s = pulled(f) ? -1 : 1; return [x + s * (LW / 2 - 0.22), 0.2, LZ + (pulled(f) ? -0.27 : 0.27)]; };
const TH_HANDS = [HOLE[0] - 0.15, 0.62, HOLE[2] + 0.1];

// ---------- Théo ----------
const THK = [[372, [-11, -0.2]], [439, [-3.2, -0.3]], [440, [-4.0, -0.3]], [612, [-3.4, -0.3]], [613, [-2.4, -0.2]], [680, [-3.0, -0.1]], [725, [-3.2, -0.2]], [857, [-3.0, -0.2]], [913, [HOLE[0], HOLE[2]]]];
export const theoAt = (f) => {
  if (f < 372) return [-11, 0, -0.2];
  if (f < 440) { const t = ramp(f, 372, 439); return [lerp(-9.5, -4.0, E.smooth(t)), 0, -0.3 - 0.35 * Math.sin(t * 3.14)]; }
  if (f < 613) return [lerp(-4.0, -3.4, ramp(f, 440, 612)), 0, -0.3];
  if (f < 680) return [-2.4, 0, -0.2];
  if (f < 725) return [-3.0, 0, -0.1];
  if (f < 858) return [-3.2, 0, -0.2];
  if (f < 913) { const t = E.smooth(ramp(f, 858, 912)); return [lerp(-3.2, HOLE[0], t), 0, lerp(-0.2, HOLE[2], t)]; }
  const sink = sm(f, 1583, 1603) * 0.58;
  return [HOLE[0], -sink, HOLE[2]];
};
void THK;

// ---------- caméras ----------
const rel = (x, o, la, fov = 46, extra = {}) => ({ pos: [x + o[0], o[1], LZ + o[2]], look: [x + la[0], la[1], LZ + la[2]], fov, dist: Math.hypot(o[0] - la[0], o[1] - la[1], o[2] - la[2]), ...extra });
const CAMK = (x, pull = false) => { const s = pull ? -1 : 1; return rel(x, [s * (LW / 2 + 0.25), 0.34, 1.85], [s * (LW / 2 - 0.15), 0.2, 0.25], 44); };   // le plant : le nœud et la corde orange (plant et retour : même cadre)
const HD = (x) => [x, 0, LZ];
const TH = (f) => theoAt(f);
const CAMS = [
  { f: 0, ...rel(ladX(30), [1.4, 0.45, 2.5], [0.5, 0.42, 0], 50), punch: [40] },
  { f: 75, ...rel(ladX(100), [1.9, 0.62, 1.8], [1.0, 0.4, 0], 46), move: 12 },
  { f: 143, pos: [-24, 15, 22], look: [0, -1, -2], fov: 50, dist: 30, cut: true },
  { ...CAMK(ladX(290)), f: 272, cut: true },
  { f: 322, ...rel(ladX(340), [-1.2, 0.9, 4.6], [0.6, 0.5, 0], 44), move: 14 },
  { f: 370, ...frameTwo([-8.0, 0, -1.4], [-6.8, 0, -0.4], { headW: 0.2, yaw: 0, low: 6 }), cut: true },
  { f: 440, ...frameOn([-4.0, 0, -0.3], { headW: 0.40, yaw: -14, low: 8, legs: 1.15 }), move: 8, punch: [455] },
  { f: 484, ...frameOn([-4.0, 0, -0.3], { headW: 0.60, yaw: -8, low: 4, frameY: 0.42, legs: 1.15 }), move: 6 },
  { f: 525, ...rel(ladX(540), [1.5, 0.4, 2.3], [1.2, 0.34, 0], 46), move: 10 },
  { f: 613, ...frameTwo([-3.0, 0, -3.6], [-2.4, 0, -0.2], { headW: 0.16, yaw: 22, low: 10 }), cut: true },
  { f: 680, ...frameOn([-3.0, 0, -0.1], { headW: 0.40, yaw: 14, low: 6, sit: true }), move: 8 },
  { f: 725, ...frameTwo([-3.2, 0, -0.2], [-1.9, 0, -0.5], { headW: 0.24, yaw: -4, low: 8, legs: 1.15 }), move: 8 },
  { f: 800, ...frameOn([-3.2, 0, -0.2], { headW: 0.60, yaw: 10, low: 6, frameY: 0.42, legs: 1.15 }), move: 8, punch: [836] },
  { f: 858, ...frameOn([-3.2, 0, -0.2], { headW: 0.26, yaw: -10, low: 6, legs: 1.15 }), move: 6 },
  { f: 884, ...frameOn([0.4, 0, -0.8], { headW: 0.14, yaw: 12, low: 4 }), move: 26 },
  { f: 913, ...frameTwo([2.0, 0, -4.2], [HOLE[0], 0, HOLE[2]], { headW: 0.15, yaw: 0, low: 14 }), move: 8 },
  { f: 980, ...frameOn([HOLE[0], 0, HOLE[2]], { headW: 0.2, yaw: 6, low: 18, legs: 1.15 }), move: 10 },
  { f: 1040, ...frameOn([HOLE[0], 0, HOLE[2]], { headW: 0.3, yaw: 4, low: 10, dutch: 4, legs: 1.15 }), move: 12 },
  { f: 1083, ...frameOn([ladX(1100) + 0.3, 0.2, LZ], { headW: 0.36, yaw: -10, low: 8, sit: true, head: 1.12, legs: 0.85, s: 0.88 }), move: 8 },
  { f: 1114, ...frameOn([ladX(1100) + 0.3, 0.2, LZ], { headW: 0.58, yaw: -6, low: 4, frameY: 0.42, sit: true, head: 1.12, legs: 0.85, s: 0.88 }), move: 8, punch: [1118] },
  { f: 1165, ...frameOn([HOLE[0], 0, HOLE[2]], { headW: 0.22, yaw: 18, low: 10, legs: 1.15 }), cut: true },
  { f: 1292, pos: [HOLE[0] + 0.7, 0.3, HOLE[2] + 1.9], look: [HOLE[0] + 0.05, 0.5, HOLE[2]], fov: 46, dist: 2.2, cut: true },
  { f: 1396, ...rel(-3.6, [0.4, 1.7, 8.6], [0.4, 0.3, 0], 44), cut: true },
  { f: 1493, ...frameOn([HOLE[0], 0, HOLE[2]], { headW: 0.34, yaw: 0, low: 10, dutch: 5, legs: 1.15 }), cut: true },
  { f: 1538, pos: [HOLE[0] - 0.4, 4.2, HOLE[2] + 3.0], look: [HOLE[0], 0.2, HOLE[2]], fov: 46, dist: 5.2, move: 12 },
  { f: 1590, ...frameOn([HOLE[0], -0.3, HOLE[2]], { headW: 0.36, yaw: 0, low: 4, dutch: -4, legs: 1.15 }), move: 8 },
  { f: 1628, pos: [HOLE[0] + 0.2, 0.55, HOLE[2] + 3.2], look: [HOLE[0], 0.9, HOLE[2] + 0.2], fov: 46, dist: 3.3, move: 10 },
  { f: 1670, pos: [-0.5, 1.5, 7.6], look: [-0.5, 0.5, LZ], fov: 46, dist: 9, cut: true },
  { ...CAMK(0.6), f: 1713, cut: true },
  { f: 1745, ...frameOn([HOLE[0], -0.5, HOLE[2]], { headW: 0.34, yaw: 14, low: 4, legs: 1.15 }), cut: true },
  { f: 1799, pos: [1.2, 1.7, 8.2], look: [0.8, 0.4, LZ], fov: 46, dist: 9, cut: true },
  { f: 1818, ...rel(0.4, [0.2, 1.0, 4.4], [-0.2, 0.4, 0], 46), move: 10 },
  { f: 1876, pos: [-0.4, 0.3, 0.2], look: [-1.1, 0.3, LZ], fov: 40, dist: 1.8, cut: true },
  { f: 1912, ...rel(ladX(1935), [-0.2, 0.7, 4.2], [-1.0, 0.45, 0], 50), cut: true },
];
const TRS = [[143, 'rise', 1], [272, 'push', 1], [370, 'whip', 1], [613, 'whip', -1], [980, 'push', 1], [1165, 'whip', 1], [1292, 'push', 1], [1396, 'whip', -1], [1493, 'push', 1], [1670, 'whip', 1], [1713, 'push', 1], [1745, 'whip', -1], [1799, 'push', 1], [1876, 'whip', 1], [1912, 'push', 1]];
const CRN = (f) => crane([0, 0, -2], f, 143, 90, { from: { r: 19, h: 13, yaw: -30, lookUp: -2 }, to: { r: 14, h: 5, yaw: 14, lookUp: 0 }, fov: 50 });
const pre = (f) => (f >= 143 && f < 272 ? (f < 233 ? CRN(f) : { ...CRN(233) }) : calm(CAMS, f));
export const camAt = (f) => {
  for (const [b, type, dir] of TRS) if (f >= b - 5 && f < b + 5) { const c = transition(type, pre(b - 6), pre(b + 5), f, b - 5, 10, { dir }); return { ...c, flash: b === 1493 ? Math.max(0, 1 - Math.abs(f - b) / 5) : 0 }; }
  let c = pre(f);
  if (inR(f, 1020, 1082)) c = shake(c, f, 1020 + (f % 24 < 12 ? 0 : 0), 0.008, 80);
  if (inR(f, 1493, 1520)) c = shake(c, f, 1495, 0.07, 22);
  if (inR(f, 1585, 1615)) c = shake(c, f, 1588, 0.05, 20);
  return c;
};
export const dofAt = (f) => { const C = camAt(f), id = shotAt(f).id; const wide = ['village', 'poids', 'echelle', 'glisse', 'rentrer', 'saute', 'vingt', 'fonce'].includes(id); return { focus: C.dist ?? 5, cinf: wide ? 0 : 3, near: 1.2 }; };

// ---------- effets 3D ----------
export const envAt = (f) => {
  const E_ = { motes: 0.04 }, sp = [];
  if (inR(f, 0, 143) || inR(f, 525, 560)) sp.push({ at: [ladX(f) - 1.4, 0.15, LZ + 0.2], f0: 0, f1: TOTAL, rate: 5, col: '#ffffff', speed: 0.7, size: 0.05 });
  if (inR(f, 556, 613) && f % 20 < 3) sp.push({ at: [ladX(f) + 1.3, 0.1, LZ + 0.3], f0: 0, f1: TOTAL, rate: 8, col: '#ffffff', speed: 1, size: 0.05 });
  if (inR(f, 1670, 1713)) sp.push({ at: [ladX(f) - 1.6, 0.12, LZ], f0: 1670, f1: 1713, rate: 22, col: '#ffffff', speed: 1.6, size: 0.07 });
  if (inR(f, 913, 960)) sp.push({ at: [HOLE[0], 0.1, HOLE[2]], f0: 944, f1: 952, rate: 20, col: '#e8f6ff', speed: 1.4, size: 0.06 });
  if (sp.length) E_.sparks = sp;
  const spr = [];
  if (inR(f, 1493, 1530)) spr.push({ at: [HOLE[0], 0.12, HOLE[2]], f0: 1495, n: 30, power: 2.2, col: '#e8f6ff' });
  if (inR(f, 1588, 1630)) spr.push({ at: [HOLE[0], 0.1, HOLE[2] + 0.3], f0: 1590, n: 46, power: 3, col: '#bfe4f8' });
  if (inR(f, 556, 580)) spr.push({ at: [ladX(f) + 1.5, 0.1, LZ + 0.35], f0: 560, n: 10, power: 0.8, col: '#ffffff' });
  if (spr.length) E_.spray = spr;
  return E_;
};

// ---------- états du monde ----------
export const worldAt = (f) => {
  const S = { ladder: { x: ladX(f), z: LZ, yaw: pulled(f) ? Math.PI : 0, y: 0 } };
  // corde : au début elle traîne devant l'échelle, puis elle est lancée à Théo (1714-1740), puis elle revient côté Léo
  const k0 = KNOT(f);
  if (f < 1714) S.rope = { a: k0, b: [k0[0] + 1.9 + 0.2 * Math.sin(f * 0.07), 0.05, k0[2] + 0.55 + 0.1 * Math.sin(f * 0.05)], slack: 0.12, wob: f < 143 || inR(f, 322, 372) || inR(f, 525, 560) ? 1 : 0.2 };
  else if (f < 1799) { const t = sm(f, 1714, 1742), tgt = TH_HANDS; S.rope = { a: k0, b: [lerp(k0[0] + 1.4, tgt[0], t), lerp(0.5, tgt[1], t), lerp(k0[2] + 0.4, tgt[2], t)], slack: lerp(0.9, 0.18, t) * (f >= 1745 ? 0.8 : 1), wob: 0 }; }
  else if (f >= 1818) { const lx = ladX(f) - 2.5; S.rope = { a: k0, b: [lx + 0.35, 0.85, LZ - 0.3], slack: 0.12, wob: 0.3 }; }
  // fissures et trou
  S.star = f < 983 ? 0 : f < 1082 ? 0.32 * sm(f, 983, 1082) : f < 1493 ? 0.32 : f < 1540 ? lerp(0.32, 1.0, sm(f, 1493, 1536)) : 1;
  S.hole = sm(f, 1584, 1608);
  S.skates = f < 1628 ? 0 : f < 1700 ? 1 : 1 - sm(f, 1700, 1716);
  // l'explication : traces de lames et flèches
  if (inR(f, 1292, 1396)) S.blades = [HOLE[0] - 0.25, HOLE[2]];
  const arr = [];
  if (inR(f, 1165, 1292)) { const u = sm(f, 1195, 1230); arr.push(['b', [HOLE[0] - 0.2, 2.9, HOLE[2]], [HOLE[0] - 0.2, 1.9, HOLE[2]], u * (f > 1240 ? 0 : 1)]); arr.push(['b', [HOLE[0] - 0.2, 1.1, HOLE[2] + 0.1], [HOLE[0] - 0.2, 0.08, HOLE[2] + 0.1], sm(f, 1245, 1280)]); arr.push(['b', [HOLE[0] + 0.25, 1.1, HOLE[2] + 0.1], [HOLE[0] + 0.25, 0.08, HOLE[2] + 0.1], sm(f, 1250, 1285)]); }
  if (inR(f, 1292, 1396)) { const u = sm(f, 1300, 1330), w = sm(f, 1330, 1370);
    arr.push(['b', [HOLE[0] - 0.25, 1.1, HOLE[2] + 0.16], [HOLE[0] - 0.25, 0.1, HOLE[2] + 0.16], u], ['b', [HOLE[0] - 0.25, 1.1, HOLE[2] - 0.16], [HOLE[0] - 0.25, 0.1, HOLE[2] - 0.16], u]);
    arr.push(['y', [HOLE[0] + 0.05, 0.0, HOLE[2] + 0.16], [HOLE[0] + 0.05, 0.4, HOLE[2] + 0.16], w * 0.5]); }
  if (inR(f, 1396, 1493)) { const x = ladX(f); for (let i = 0; i < 7; i++) arr.push(['b', [x - 1.35 + i * 0.45, 0.85, LZ + 0.1], [x - 1.35 + i * 0.45, 0.2, LZ + 0.1], sm(f, 1405 + i * 6, 1430 + i * 6)]);
    for (let i = 0; i < 4; i++) arr.push(['y', [x - 1.0 + i * 0.7, 0.02, LZ + 0.35], [x - 1.0 + i * 0.7, 0.45, LZ + 0.35], sm(f, 1440 + i * 4, 1460 + i * 4) * 0.7]); }
  if (arr.length) S.arr = arr;
  return S;
};

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.leo = { tunic: '#19b3ae', skin: '#d9a47c', hat: 'bonnet', hatCol: '#e8b024', scarf: '#8a3ac8', hair: '#2a1c14', brows: '#2a1c14', buttons: true, head: 1.14, legs: 0.86 };
  O.theo = { tunic: '#d6302c', skin: '#f4d4b4', hat: 'bonnet', hatCol: '#f4f1e6', scarf: '#f2c230', hair: '#8a4a22', brows: '#5a3418', lapels: '#f4f1e6', belt: '#3a2a22', head: 1.02, legs: 1.14 };
  O.gamin = { tunic: '#f08a2a', skin: '#e8b890', hair: '#3a2418', mop: 'spiky', brows: '#3a2418', scarf: '#2f9a5a', head: 1.12, legs: 0.86 };
  const cols = ['#9a5ad8', '#6fbf3a', '#2f7ae0', '#ff8ab0', '#f2c230', '#4ac8c0', '#b5683a', '#e8483a'], hairs = ['#2a1c14', '#c9742e', '#1c1412', '#8a3a1c', '#e8c24a', '#3a2418', '#2a1c14', '#5a3a28'];
  cols.forEach((c, i) => { O['sk' + i] = { tunic: c, skin: ['#f0c8a0', '#c98b62', '#e8b890', '#8a5a3a'][i % 4], hat: i % 3 === 0 ? 'bonnet' : undefined, hatCol: i % 3 === 0 ? cols[(i + 3) % 8] : undefined, hair: hairs[i], mop: ['mop', 'quiff', 'spiky'][i % 3], brows: hairs[i], scarf: cols[(i + 4) % 8], head: 1.04 + (i % 3) * 0.04, legs: 0.9 + (i % 4) * 0.06, stout: i === 3 }; });
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), tilt: q(I.tilt, 0), headTilt: q(I.headTilt, 0), ...o }; };
const FX_ = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1] - 1.08 * s, z: pos[2], s, blob: false, shadow: false, order: 6, ...extra });

// bulle de pensée : une raquette à neige sur la neige (explication, « comme des raquettes dans la neige »)
const snowshoeCard = (p, k) => { const g = p.g, INK = '#271925'; g.save(); const s = 0.4 + 0.6 * E.back(clamp(k)); g.translate(300, 520); g.scale(s, s); g.translate(-300, -520);
  g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 12; g.fillStyle = '#ffffff';
  g.beginPath(); for (const [x, y, r] of [[300, 480, 190], [160, 540, 90], [440, 540, 96], [230, 400, 90], [380, 400, 96], [300, 600, 100]]) { g.moveTo(x + r, y); g.arc(x, y, r, 0, 6.283); } g.fill(); g.stroke();
  g.beginPath(); for (const [x, y, r] of [[300, 480, 190], [160, 540, 90], [440, 540, 96], [230, 400, 90], [380, 400, 96], [300, 600, 100]]) { g.moveTo(x + r, y); g.arc(x, y, r, 0, 6.283); } g.fill();
  for (const [x, y, r] of [[200, 700, 34], [160, 770, 20]]) { g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fillStyle = '#ffffff'; g.fill(); g.stroke(); }
  g.save(); g.translate(300, 500); g.rotate(-0.35); g.strokeStyle = INK; g.lineWidth = 34; g.beginPath(); g.ellipse(0, 0, 70, 130, 0, 0, 6.283); g.stroke(); g.strokeStyle = '#c8904e'; g.lineWidth = 20; g.stroke();
  g.strokeStyle = '#f4ecd8'; g.lineWidth = 5; for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(i * 15, -118); g.lineTo(i * 15, 118); g.stroke(); } for (let i = -6; i <= 6; i++) { g.beginPath(); g.moveTo(-64, i * 19); g.lineTo(64, i * 19); g.stroke(); }
  g.strokeStyle = INK; g.lineWidth = 12; g.beginPath(); g.moveTo(-26, 4); g.lineTo(26, 4); g.moveTo(-26, 40); g.lineTo(26, 40); g.stroke(); g.restore(); g.restore(); };

const SKA = (f, i) => { const th = f * (0.02 + 0.006 * (i % 3)) * (i % 2 ? 1 : -1) + i * 0.8; return [Math.cos(th) * (6 + (i % 3) * 2.2) + (i % 2 ? 2 : -3), Math.sin(th) * (3.2 + (i % 2) * 1.6) - 3.6, th]; };
const CROWD_A = [[-7.5, -4.2], [-6.4, -3.3], [-5.2, -4.7], [-4.0, -3.3], [-2.8, -4.5], [-1.6, -3.5], [-0.6, -4.8], [-8.7, -3.3]];
const CROWD_B = [[0.8, -3.9], [1.9, -3.1], [5.3, -3.3], [6.4, -4.2], [7.6, -3.2], [-0.5, -3.2], [4.3, -5.0], [2.8, -5.2]];

export const actorsAt = (f, T) => {
  const out = [], id = shotAt(f).id, lx = ladX(f), th = theoAt(f);
  const push = (...a) => out.push(R_(T, ...a));
  const prone = f < 1083 || (f >= 1165 && f < 1799);
  // ----- Léo : à plat ventre sur l'échelle, tête vers +x -----
  const crawl = ((f >> 3) & 1) ? 'reach' : 'lift', crawl2 = ((f >> 3) & 1) ? 'lift' : 'reach';
  const leoExpr = f < 1083 ? (id === 'avance' || id === 'rampe' ? 'determined' : 'determined') : 'determined';
  const showLeo = !['village'].includes(id) || true;
  if (prone && showLeo && !['saute', 'fonce'].includes(id) && !(f >= 1292 && f < 1396) && !(f >= 1493 && f < 1670 && id !== 'glisse')) {
    const tap = inR(f, 556, 613) ? (f % 16 < 8 ? 'lift' : 'reach') : crawl;
    push('leo', life(f, 3, { expr: leoExpr, L: id === 'avance' && f >= 556 ? 'reach' : crawl2, R: tap, look: 0.7 }), [lx - 1.35, 0.4, LZ], { s: 0.88, roll: -Math.PI / 2, marks: false, dy: Math.abs(Math.sin(f * 0.22)) * 0.012 });
  } else if (f >= 1083 && f < 1165) {
    const e = f < 1114 ? 'squint' : 'nervous';
    push('leo', life(f, 3, { expr: e, L: 'hip', R: 'hip', look: 0.8, sit: true, seat: false }), [lx + 0.3, 0.16, LZ], { s: 0.88, ...(f >= 1114 ? tremble(f, 0.006, 2) : {}) });
  } else if ((id === 'glisse' || id === 'lance' || id === 'accroche') && f >= 1670 && f < 1799) {
    push('leo', life(f, 3, { expr: id === 'glisse' ? 'determined' : 'grin', L: id === 'lance' && f >= 1722 ? 'up' : crawl2, R: id === 'lance' && f >= 1722 ? 'reach' : crawl, look: 0.7 }), [lx - 1.35, 0.4, LZ], { s: 0.88, roll: -Math.PI / 2, marks: false });
  }
  // ----- Léo debout en fin d'épisode, il tire la corde -----
  if (f >= 1799) {
    const L2 = lx - 2.5, st = ((f * 0.04) % 1);
    push('leo', life(f, 3, { expr: f < 1876 ? 'determined' : 'smile', L: 'hip', R: 'reach', holdR: 'tool', step: st, look: 0.8, facing: 1 }), [L2, 0, LZ - 0.3], { s: 0.88, dy: Math.abs(Math.sin(f * 0.25)) * 0.03 });
  }
  // ----- Théo -----
  const thPose = () => {
    if (f < 913) return {};
    return {};
  };
  void thPose;
  const skate = { step: 0 };
  if (f < 1799 && id !== 'village' || id === 'village') {
    let ex = 'smug', L = 'hip', Rr = 'hip', extra = {}, look = -0.6, o = {};
    if (f < 440) { ex = 'smug'; L = 'belly'; Rr = 'hip'; extra = { dy: Math.abs(Math.sin(f * 0.2)) * 0.01 }; }
    else if (f < 484) { ex = f < 455 ? 'smug' : 'sly'; L = 'hip'; Rr = 'point'; }
    else if (f < 525) { ex = f < 498 ? 'sly' : 'laugh'; L = 'belly'; Rr = 'point'; }
    else if (f < 613) { ex = 'smug'; L = 'cross'; Rr = 'cross'; }
    else if (f < 680) { ex = 'smug'; L = 'hip'; Rr = 'point'; }
    else if (f < 725) { ex = 'laugh'; L = 'reach'; Rr = 'reach'; o = { sit: true, seat: false }; extra = hop(f, 680 + Math.floor((f - 680) / 22) * 22, 0.18, 8); }
    else if (f < 800) { ex = 'sly'; L = 'hip'; Rr = 'show'; look = -0.4; }
    else if (f < 858) { ex = f < 836 ? 'laugh' : 'grin'; L = 'belly'; Rr = 'fist'; }
    else if (f < 913) { ex = 'determined'; L = 'reach'; Rr = 'hip'; extra = { tilt: 8 }; }
    else if (f < 946) { ex = 'grin'; L = 'up'; Rr = 'up'; extra = hop(f, 925, 0.9, 16); }
    else if (f < 1040) { ex = 'proud'; L = 'hip'; Rr = 'fist'; }
    else if (f < 1493) { ex = f < 1070 ? 'squint' : 'nervous'; L = 'hip'; Rr = 'hip'; extra = f >= 1050 ? tremble(f, 0.006, 4) : {}; look = 0; }
    else if (f < 1590) { ex = 'shock'; L = 'head'; Rr = 'head'; look = 0; extra = f >= 1493 && f < 1538 ? tremble(f, 0.02, 3) : f >= 1572 ? { roll: -0.12 * sm(f, 1572, 1590) } : {}; }
    else if (f < 1670) { ex = f < 1628 ? 'shock' : 'pained'; L = 'flail'; Rr = 'flail'; look = 0; }
    else if (f < 1745) { ex = 'pained'; L = 'up'; Rr = 'up'; look = 0.3; }
    else if (f < 1799) { ex = f < 1775 ? 'pained' : 'nervous'; L = 'up'; Rr = 'up'; look = 0.5; }
    const onLad = f >= 1799;
    if (!onLad) {
      const hold = f >= 1745 ? { holdL: 'tool', holdR: 'tool' } : {};
      push('theo', life(f, 7, { expr: ex, L, R: Rr, look, wv: f * 0.2, ...hold, ...o }), th, { s: 1.05, ...extra });
    }
  }
  // Théo à plat ventre sur l'échelle, tête vers -x
  if (f >= 1799) {
    const t = ramp(f, 1799, 1860), off = lerp(1.35, -0.1, E.smooth(t)), ex = f < 1876 ? 'stubborn' : f < 1930 ? 'pained' : 'smile';
    push('theo', life(f, 7, { expr: ex, L: ((f >> 3) & 1) ? 'reach' : 'lift', R: ((f >> 3) & 1) ? 'lift' : 'reach', look: -0.7 }), [lx + off + 1.3, 0.42, LZ + 0.02], { s: 1.05, marks: false, roll: Math.PI / 2 * sm(f, 1799, 1812), ...(f < 1812 ? { dy: 0 } : {}) });
  }
  // ----- le gamin au chocolat chaud -----
  if (inR(f, 725, 858)) push('gamin', life(f, 9, { expr: f < 780 ? 'grin' : 'laugh', L: 'hip', R: 'show', holdR: 'mug', look: 0.5 }), [-1.5, 0, -0.5], { s: 0.9 });
  // ----- patineurs -----
  const sk = (i, o, pos, extra = {}) => push('sk' + i, life(f, 20 + i, o), pos, { s: 0.95, ...extra });
  if (id === 'village' || id === 'traineau') {
    const n = id === 'village' ? 8 : 4;
    for (let i = 0; i < n; i++) { const [x, z, th_] = SKA(f, i); const dir = i % 2 ? 1 : -1; sk(i, { expr: ['grin', 'smile', 'laugh', 'smile'][i % 4], L: i % 2 ? 'wave' : 'hip', R: 'hip', step: (f * 0.03 + i * 0.3) % 1, look: dir * 0.4, facing: dir, wv: f * 0.15 }, [x, 0, z], { flip: dir < 0, dy: 0 }); void th_; }
  }
  if (id === 'theo' || id === 'alors' || id === 'peches' || id === 'avance') for (let i = 0; i < 3; i++) { const [x, z] = SKA(f, i + 3); sk(i + 3, { expr: 'smile', L: 'hip', R: 'hip', step: (f * 0.03 + i * 0.3) % 1, look: 0.3 }, [x - 2, 0, Math.min(z, -4)], { s: 0.95 }); }
  if (id === 'vingt') CROWD_A.forEach(([x, z], i) => sk(i, { expr: i % 2 ? 'laugh' : 'grin', L: i % 3 === 0 ? 'point' : 'belly', R: i % 2 ? 'point' : 'hip', look: 0.6, facing: 1 }, [x, 0, z], { dy: Math.max(0, Math.sin(f * 0.3 + i)) * 0.03 }));
  if (inR(f, 913, 980)) CROWD_B.forEach(([x, z], i) => sk(i, { expr: 'grin', L: ((f + i * 5) >> 2) % 2 ? 'up' : 'cross', R: ((f + i * 5) >> 2) % 2 ? 'cross' : 'up', look: 0.4 }, [x, 0, z], { dy: Math.max(0, Math.sin(f * 0.35 + i)) * 0.05 }));
  if (inR(f, 980, 1083) || inR(f, 1493, 1670)) CROWD_B.forEach(([x, z], i) => { if (inR(f, 980, 1083) && i > 3) return; sk(i, { expr: inR(f, 1493, 1670) ? 'shock' : 'nervous', L: inR(f, 1493, 1670) ? 'head' : 'hip', R: inR(f, 1493, 1670) ? 'head' : 'hip', look: 0 }, [x, 0, z], inR(f, 1493, 1670) ? tremble(f, 0.008, i) : {}); });
  if (f >= 1799 && f < 1876) [[-6.4, -4.2], [-4.4, -3.6], [-2.2, -4.5], [2.6, -3.8], [4.6, -4.4]].forEach(([x, z], i) => sk(i + 1, { expr: 'grin', L: 'up', R: i % 2 ? 'up' : 'cross', look: 0.3 }, [x, 0, z], { dy: Math.max(0, Math.sin(f * 0.3 + i)) * 0.03 }));
  return out;
};
export const fxAt = (f, T) => {
  const out = [];
  if (inR(f, 1455, 1493)) out.push(FX_('snowshoe', (p) => snowshoeCard(p, ramp(f, 1457, 1470)), [ladX(f) + 0.6, 2.3, LZ], 1.0));
  return out;
};
