// « Elle rampe sur la glace… » (Vie quotidienne, fiction) — 50,1 s, 30 fps. Cadres calés sur phrases.json (whisper).
// Héroïne : Inès (manteau moutarde, bonnet bleu), à plat ventre. Moqueur : son cousin Théo (manteau rouge). Aucun figurant.
// Plant : la corde enroulée sur le traîneau (210-271) -> retour même cadrage (1214-1296), jetée à Théo.
// Boucle : le dernier plan est le cadrage de l'image 0 (traîneau qui glisse), Théo à la place d'Inès.
import { M as E, frameOn, frameTwo, lerp, ramp, clamp, idle, blinkAt, q, shake, posesAt, calm, transition, tremble, hop } from '../motion.js';
import { beatMood } from '../moods.js';
import { H, TAB } from './world.js';
export const FPS = 30, TOTAL = 1504, DECK = 0;
export const LOOP = true;
export const CHAR3 = true;
export const SHOTS = [
  ['hook', 0], ['large', 125], ['rampe', 162], ['plant', 210], ['theo', 271], ['replique', 331], ['saute', 402], ['chaise', 489], ['loin', 576], ['noire', 624],
  ['fissure', 682], ['ines', 735], ['choc', 751], ['schema', 796], ['semelles', 841], ['ventre', 907], ['raquettes', 972], ['cede', 1118], ['eau', 1140],
  ['retour', 1214], ['lance', 1263], ['accroche', 1296], ['tire', 1328], ['sort', 1338], ['trempe', 1363], ['fin', 1414], ['boucle', 1476],
].map(([id, a], i, arr) => ({ id, a, b: (arr[i + 1]?.[1] ?? TOTAL) - 1 }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const inR = (f, a, b) => f >= a && f < b;
const sm = (f, a, b) => E.smooth(ramp(f, a, b));

export const BEATS = [['accroche', 0], ['decor', 125], ['moqueur', 271], ['montees', 402], ['explication', 796], ['resultat', 1118], ['fin', 1414]];
export const lightFor = (S, f) => beatMood(BEATS, f, TOTAL, { accroche: 'jour', decor: 'jour', moqueur: 'jour', montees: ['jour', 'soir'], explication: 'explication', resultat: 'dore', fin: 'jour' });

// ---------- positions ----------
const IX0 = 1, SPD = 0.009;
const IXr = (f) => IX0 + SPD * Math.min(f, 751);
const END = f => f >= 1414;
export const IX = (f) => (END(f) ? IX0 : f >= 796 && f < 1118 ? TAB[0] + 0.2 : IXr(f));   // pivot (pieds) d'Inès à plat ventre, tête vers +x
const IP = (f) => [IX(f) + 1.3, -1.45, 0];                               // point visé : sa tête
const SX = (f) => (END(f) ? IX0 + 2.7 : f < 1214 ? IXr(f) + 2.7 : f < 1263 ? lerp(IXr(751) + 2.7, IXr(751) + 3.9, E.easeOut(ramp(f, 1214, 1250))) : f < 1338 ? IXr(751) + 3.9 : lerp(IXr(751) + 3.9, IXr(751) + 2.7, sm(f, 1338, 1370)));
const CH = [IXr(489) + 5.2, -2.4];
const TH = (f) => {
  if (END(f)) return [IX0, 0, 0];
  if (inR(f, 796, 1118)) return [TAB[0] - 1.3, 0, TAB[1]];
  if (f < 402) return [IXr(f) + 4.6 + 0.9 * Math.sin(f * 0.04), 0, -2.3];
  if (f < 489) return [IXr(f) + 4.8, 0, -2.2];
  if (f < 576) return [CH[0], 0, CH[1]];
  const Hx = H[0] - 0.8, Hz = H[1] + 0.3;
  if (f < 658) { const u = sm(f, 576, 658); return [lerp(CH[0], Hx, u), 0, lerp(CH[1], Hz, u)]; }
  if (f < 1118) return [Hx, 0, Hz];
  if (f < 1338) return [lerp(Hx, H[0], sm(f, 1118, 1140)), -0.95 * sm(f, 1118, 1140), Hz];
  const u = sm(f, 1342, 1362); return [lerp(H[0], H[0] - 2.4, u), -0.95 * (1 - sm(f, 1338, 1346)), lerp(Hz, H[1] + 1.3, u)];
};
const RO = (f) => { const t = TH(f); return [t[0], 0.0, t[2]]; };
export const worldAt = (f) => {
  const w = { sled: [SX(f), 0, 0], coil: true };
  if (f >= 796 && f < 1118) { w.sled = null; w.tab = 1; w.arr = sm(f, 830, 850) * (f < 965 ? 1 : 0); w.arrSm = sm(f, 910, 925) * (f < 965 ? 1 : 0); w.blocks = f >= 965; w.sink = sm(f, 1035, 1073); }
  if (inR(f, 489, 576)) w.chair = [CH[0], CH[1], sm(f, 489, 505)];
  if (f >= 576 && f < 1118) w.chair = [CH[0], CH[1], 1];
  w.crack = f < 682 ? 0 : sm(f, 682, 735); if (f >= 1118) w.crack = 1; if (f >= 1414) w.crack = 0;
  w.hole = f >= 1118 && f < 1414 ? sm(f, 1118, 1140) : 0;
  if (f >= 1263 && f < 1338) { const t = TH(f), s = SX(f); w.rope = { a: [s - 0.1, 0], b: [t[0], t[2] + 0.2], k: sm(f, 1263, 1290), down: sm(f, 1285, 1296) }; }
  if (f >= 1338 && f < 1370) { const t = TH(f), s = SX(f); w.rope = { a: [s - 0.1, 0], b: [t[0], t[2] + 0.2], k: 1, down: 1 }; }
  w.sled = w.sled ? [SX(f), 0, 0] : null; if (w.sled) w.sled = [w.sled[0], 0, 0];
  return w;
};

// ---------- caméras ----------
const mk = (pos, look, fov = 40, roll = 0, extra = {}) => ({ pos, look, fov, dist: Math.hypot(look[0] - pos[0], look[1] - pos[1], look[2] - pos[2]), roll, ...extra });
const hookCam = (ix) => mk([ix + 2.5, 0.62, 4.4], [ix + 2.4, 0.95, 0], 46);
const plantCam = (sx) => mk([sx + 0.9, 0.62, 1.4], [sx - 0.1, 0.33, 0], 44);
const TP = (f) => TH(f).map((v, i) => (i === 1 ? v : v));
const CAMS = [
  { f: 0, ...hookCam(IX(0)) },
  { f: 125, ...mk([IX(125) + 10, 5.5, 20], [IX(125) + 5, 0.4, -4], 46), move: 16 },
  { f: 162, ...frameOn(IP(162), { headW: 0.34, yaw: -12, low: -8, frameY: 0.68 }), move: 10 },
  { f: 210, ...plantCam(SX(210)), move: 10 },
  { f: 271, ...frameTwo(IP(271), TH(271), { headW: 0.22, yaw: -6, low: -8, frameY: 0.68 }), move: 8 },
  { f: 331, ...frameOn(TH(331), { headW: 0.5, yaw: 8, low: 14, frameY: 0.44, dutch: 4 }), move: 8, punch: [343] },
  { f: 402, ...frameTwo(IP(402), TH(402), { headW: 0.22, yaw: -6, low: -8, frameY: 0.68 }), move: 8 },
  { f: 489, ...frameTwo(IP(489), [CH[0], 0, CH[1]], { headW: 0.2, yaw: -4, low: -6, frameY: 0.68, sit: true }), move: 8 },
  { f: 576, ...mk([IXr(576) + 7, 1.6, 14], [H[0] - 3, 0.9, -3], 50), move: 14 },
  { f: 624, ...frameOn([H[0] - 0.8, 0, H[1] + 0.3], { headW: 0.3, yaw: -10, low: 12, frameY: 0.4 }), move: 10 },
  { f: 682, ...mk([H[0] - 1.2, 1.9, H[1] + 4.2], [H[0] - 0.4, 0.5, H[1]], 46, 3), move: 8 },
  { f: 735, ...frameOn([IXr(735) + 1.3, -1.45, 0], { headW: 0.4, yaw: -14, low: -8, frameY: 0.68, dutch: 3 }), move: 8 },
  { f: 751, ...frameOn([H[0] - 0.8, 0, H[1] + 0.3], { headW: 0.5, yaw: 10, low: 10, frameY: 0.44, dutch: 4 }), move: 8, punch: [760] },
  { f: 796, ...mk([TAB[0] + 0.3, 1.1, TAB[1] + 6.8], [TAB[0] + 0.3, 0.8, TAB[1]], 44), trk: 0 },
  { f: 841, ...mk([TAB[0] - 1.3, 0.9, TAB[1] + 3.8], [TAB[0] - 1.3, 0.85, TAB[1]], 44), move: 10, trk: 0 },
  { f: 907, ...mk([TAB[0] + 1.2, 0.8, TAB[1] + 4.4], [TAB[0] + 1.2, 0.5, TAB[1]], 46), move: 10, trk: 0 },
  { f: 972, ...mk([TAB[0], 1.0, TAB[1] + 5.4], [TAB[0], 0.45, TAB[1] + 1.6], 44), move: 10, trk: 0 },
  { f: 1118, ...frameOn([H[0] - 0.8, 0, H[1] + 0.3], { headW: 0.3, yaw: -10, low: 8, frameY: 0.4, dutch: 5 }) },
  { f: 1140, ...frameOn([H[0], -0.95, H[1] + 0.3], { headW: 0.42, yaw: 6, low: 6, frameY: 0.42, dutch: 5 }), move: 8 },
  { f: 1214, ...plantCam(SX(1214)), move: 10, fol: SX, trk: 1, anc: 1214 },
  { f: 1263, ...mk([(IXr(751) + H[0]) / 2 + 2.0, 1.6, 9.5], [(IXr(751) + H[0]) / 2 + 0.6, 0.5, -1.8], 52), move: 8, trk: 0 },
  { f: 1296, ...frameOn([H[0], -0.95, H[1] + 0.3], { headW: 0.34, yaw: 30, low: 4, frameY: 0.42 }), move: 8, trk: 0 },
  { f: 1328, ...frameOn([IXr(751) + 1.3, -1.45, 0], { headW: 0.4, yaw: -14, low: -6, frameY: 0.66, dutch: 3 }), move: 8, trk: 0 },
  { f: 1338, ...frameOn([H[0] - 0.6, -1.45, H[1] + 1.3], { headW: 0.4, yaw: 14, low: -6, frameY: 0.66 }), move: 6, trk: 0 },
  { f: 1363, ...frameOn([H[0] - 0.6, -1.45, H[1] + 1.3], { headW: 0.46, yaw: 10, low: -6, frameY: 0.66 }), move: 8, trk: 0, punch: [1380] },
  { f: 1414, ...frameTwo([IX0 + 1.3, -1.45, 0], [IX0 + 1.6, 0, -2.2], { headW: 0.22, yaw: -6, low: -6, frameY: 0.68 }), trk: 0 },
  { f: 1476, ...frameOn([IX0 + 1.3, -1.45, 0], { headW: 0.56, yaw: -10, low: -6, frameY: 0.7, dutch: 3 }), move: 10, trk: 0, punch: [1488] },
];
const TRS = [[125, 'push', 1], [162, 'push', 1], [271, 'push', 1], [576, 'push', 1], [624, 'push', 1], [751, 'push', 1], [796, 'whip', 1], [1118, 'whip', -1], [1296, 'push', 1], [1414, 'whip', 1]];
const trkOffset = (f) => { let k = null; for (const c of CAMS) if (f >= c.f) k = c; return k && k.trk !== 0 ? ((k.fol || IX)(f) - (k.fol || IX)(k.anc ?? k.f)) * (k.trk ?? 0.3) : 0; };
const camBase = (f) => { const c = calm(CAMS, f), dx = trkOffset(f); return dx ? { ...c, pos: [c.pos[0] + dx, c.pos[1], c.pos[2]], look: [c.look[0] + dx, c.look[1], c.look[2]] } : c; };
export const camAt = (f) => {
  for (const [b, type, dir] of TRS) if (f >= b - 5 && f < b + 5) return transition(type, camBase(b - 6), camBase(b + 4), f, b - 5, 10, { dir });
  let c = camBase(f);
  if (f >= 682 && f < 696) c = shake(c, f, 682, 0.03, 14);
  if (f >= 1118 && f < 1132) c = shake(c, f, 1118, 0.05, 14);
  return c;
};
export const dofAt = (f) => { const C = camAt(f), id = shotAt(f).id; return { focus: C.dist ?? 5, cinf: id === 'plant' || id === 'retour' ? 1 : id === 'large' || id === 'loin' ? 0 : 2, near: 1.2 }; };

// ---------- effets 3D ----------
export const envAt = (f) => {
  const e = { motes: 0.04, snow: 0.18 };
  const sp = [];
  for (const f0 of [420, 440, 458]) if (f >= f0 + 16 && f < f0 + 60) { const t = TH(f0 + 20); sp.push({ at: [t[0], 0.1, t[2]], f0: f0 + 18, n: 90, power: 2.2, col: '#f2fbff' }); }
  if (f >= 682 && f < 740) sp.push({ at: [H[0] - 0.5, 0.1, H[1]], f0: 690, n: 80, power: 2, col: '#f2fbff' });
  if (f >= 1118 && f < 1200) sp.push({ at: [H[0], 0.1, H[1]], f0: 1124, n: 220, power: 4.5, col: '#dff3ff' });
  if (f >= 1338 && f < 1380) sp.push({ at: [H[0], 0.1, H[1]], f0: 1340, n: 100, power: 2.8, col: '#dff3ff' });
  if (sp.length) e.spray = sp;
  return e;
};

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.ines = { tunic: '#d99a1c', skin: '#b87a52', cap: '#2f6fd8', mop: 'mop', hair: '#2a1a12', brows: '#2a1a12', buttons: true, cuffs: '#f4ead0', head: 1.08, legs: 0.9 };
  O.theo = { tunic: '#d8262c', skin: '#f0c8a0', mop: 'quiff', hair: '#8a4a22', brows: '#6a3a18', sash: '#f4f4f4', buttons: true, thin: true, head: 1.05, legs: 1.05 };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I_ = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I_.bob, 3), tilt: q(I_.tilt, 0), headTilt: q(I_.headTilt, 0), ...o }; };
const talk = (f, a, b) => (f >= a && f < b ? { talk: true } : {});
const PRONE = -1.45;

export const actorsAt = (f, T) => {
  const out = [];
  const A = (who, seed, o, pos, ex = {}) => out.push(R_(T, who, life(f, seed, o), pos, { ground: pos[1] || DECK, marks: false, ...ex }));
  // ---- Inès : à plat ventre, tête vers +x ----
  const ix = IX(f), moving = f < 751 && !END(f);
  const cyc = Math.floor(f / 14) % 2;
  if (!END(f)) {
    const ex = f < 682 ? 'determined' : f < 796 ? 'nervous' : f < 1118 ? 'determined' : f < 1214 ? 'nervous' : f < 1338 ? 'determined' : 'proud';
    let pose = moving ? { L: cyc ? 'reach' : 'hang', R: cyc ? 'hang' : 'reach' } : { L: 'reach', R: 'reach' };
    if (inR(f, 1214, 1263)) pose = { L: 'push', R: 'push' };
    if (inR(f, 1263, 1338)) pose = { L: 'reach', R: 'up' };
    if (inR(f, 796, 1118)) pose = { L: 'hang', R: 'hang' };
    const crawl = moving ? 0.015 * Math.sin(f * 0.45) : 0;
    A('ines', 5, { expr: ex, ...pose, look: 0.6 }, [ix, 0.02, 0.2 + crawl * 0], { s: 1, yaw: 0, roll: PRONE, dy: 0.16 + crawl, ...(inR(f, 1263, 1338) ? tremble(f, 0.004, 3) : {}) });
  } else if (f >= 1414) {
    A('ines', 5, { expr: f < 1476 ? 'smile' : 'proud', L: 'hip', R: 'fist', look: -0.3 }, [IX0 - 0.3, 0, -2.5], { s: 1, yaw: 0.2 });
  }
  // ---- Théo (moqueur) ----
  const t = TH(f);
  if (f >= 120 || END(f)) {
  let ex = f < 331 ? 'smug' : f < 402 ? 'sly' : f < 489 ? 'laugh' : f < 576 ? 'smug' : f < 682 ? 'grin' : f < 751 ? 'nervous' : f < 796 ? 'shock' : f < 841 ? 'shock' : f < 1118 ? 'nervous' : f < 1214 ? 'shock' : f < 1296 ? 'pained' : f < 1338 ? 'nervous' : f < 1363 ? 'dazed' : f < 1414 ? 'pained' : f < 1476 ? 'smile' : 'smile';
  let pose = posesAt([[0, 'hip', 'up'], [331, 'up', 'up'], [402, 'hip', 'hip'], [489, 'cross', 'cross'], [576, 'up', 'hip'], [682, 'hang', 'hang'], [751, 'head', 'head'], [841, 'hang', 'hang'], [1118, 'flail', 'flail'], [1163, 'up', 'up'], [1296, 'reach', 'reach'], [1363, 'cross', 'cross'], [1414, 'hang', 'hang']], f);
  const sit = inR(f, 489, 576);
  const base = { expr: ex, ...pose, look: -0.4, ...talk(f, 331, 402), ...(sit ? { sit: true, seat: false } : {}) };
  let extra = { s: 1, yaw: f < 1414 ? -0.15 : 0.1 };
  for (const f0 of [420, 440, 458]) if (f >= f0 && f < f0 + 30) extra = { ...extra, ...hop(f, f0, 0.55, 14) };
  if (inR(f, 682, 796) && f >= 751) Object.assign(extra, tremble(f, 0.01, 2));
  if (inR(f, 1296, 1338)) Object.assign(extra, tremble(f, 0.008, 4));
  if (f >= 1338 && f < 1414) Object.assign(extra, { roll: PRONE * sm(f, 1338, 1350), dy: 0.16 * sm(f, 1338, 1350), dx: f >= 1356 ? tremble(f, 0.01, 6).dx : 0 });
  if (f >= 1414) Object.assign(extra, { roll: PRONE, dy: 0.16, yaw: 0 });
  if (f >= 1414) base.L = 'reach', base.R = 'reach', base.look = 0.4;
  if (f >= 1476) base.talk = true;
  A('theo', 7, { ...base, ...(f >= 1414 ? { expr: 'smile' } : {}) }, t, extra);
  }
  return out;
};
export const fxAt = () => [];
