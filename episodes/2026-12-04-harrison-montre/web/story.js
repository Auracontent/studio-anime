// « La montre qui trouve la longitude » (Harrison) — 70,4 s, 30 fps, 2111 images. Cadres calés sur phrases.json (whisper).
// Lieux : atelier (x = 0, accroche + moqueur + montres + boucle), Parlement (x = 200), mer et rochers (x = 500), port de la Jamaïque (x = 700), globe (x = 900).
// Héros : l'horloger (gilet orange, tablier, lunettes). Moqueur : l'astronome à perruque et redingote rouge ; un second astronome violet ; un roi ; trois marins.
import { M as E, BODY, frameOn, frameTwo, clamp, lerp, ramp, idle, blinkAt, q, calm, shake, hop, tremble, transition, fgCard, posesAt } from '../motion.js';
import { mood, blendMood, beatMood } from '../moods.js';
import { ATE, PAR, MER, POR, GLO, BENCH_Y } from './world.js';
export const FPS = 30, TOTAL = 2111, DECK = 0;
export const BEATS = [['accroche', 0], ['decor', 147], ['moqueur', 513], ['montees', 650], ['explication', 1218], ['resultat', 1574]];
export const SHOTS = [
  ['hook', 0], ['caisse', 96], ['marins', 147], ['rochers', 184], ['parlement', 276], ['pieces', 330], ['promet', 380], ['lui', 426], ['astro', 513], ['replique', 557], ['calme', 601],
  ['h1', 650], ['nonmarche', 729], ['h2', 777], ['h3', 825], ['rient', 863], ['trente', 913], ['quatre', 977], ['embarque', 1056], ['tempete', 1089], ['chaleur', 1150],
  ['tuvois', 1218], ['tourne', 1269], ['quinze', 1296], ['port', 1357], ['soleil', 1396], ['avance', 1455], ['montre', 1508],
  ['arrivee', 1574], ['ouvre', 1595], ['penche', 1640], ['secondes', 1681], ['doute', 1770], ['roi', 1866], ['bourse', 1930], ['mer', 1998], ['boucle', 2052],
].map(([id, a], i, arr) => ({ id, a, b: (arr[i + 1]?.[1] ?? TOTAL) - 1 }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
// lieux
const locAt = (f) => (f < 147 ? 'ate' : f < 276 ? 'mer1' : f < 426 ? 'par' : f < 1056 ? 'ate' : f < 1218 ? 'mer2' : f < 1574 ? 'glo' : f < 1866 ? 'por' : f < 1998 ? 'par' : f < 2052 ? 'mer2' : 'ate');

// ---------- lumière : jour chaud -> tempête (naufrage) -> intérieur chaud -> soir -> tempête (traversée) -> bleu (Tu vois) -> doré ----------
const JOUR = mood('jour');
const win = (f, a, b, n = 10) => ramp(f, a, a + n) * (1 - ramp(f, b - n, b));
export const lightFor = (S, f) => {
  const base = beatMood(BEATS, f, TOTAL, { decor: 'jour', moqueur: 'jour', montees: ['jour', 'soir'], resultat: 'dore' });
  const st = Math.max(win(f, 147, 276), win(f, 1089, 1150, 8) * 0.9) * 0.6;
  const m = st > 0.01 ? blendMood(base, mood('tempete'), st) : base;
  if (f >= 2052) return blendMood(m, JOUR, ramp(f, 2052, 2070));
  if (f >= 1150 && f < 1218) return blendMood(m, mood('jour', { sunI: 3.4 }), 0.6);
  return m;
};

// ---------- positions ----------
const HOR = [0.1, 0, -2.65], AST = [1.55, 0, -0.55], AST2 = [-1.45, 0, -0.75];
const WB = [-0.2, BENCH_Y, -1.55];                                   // où pose la montre sur l'établi
const PA1 = [PAR[0] - 1.3, 0, -0.9], PA2 = [PAR[0] + 1.5, 0, -0.9], KING = [PAR[0] - 0.8, 0, -0.5], HORP = [PAR[0] + 0.7, 0, -0.5];
const CQ = [POR[0] + 0.4, 0, 1.3], HORQ = [POR[0] - 0.9, 0, 0.5], ASQ = [POR[0] + 1.8, 0, 0.6], AS2Q = [POR[0] - 2.3, 0, 1.0];
const bob1 = (f) => -0.35 + 0.12 * Math.sin(f * 0.1);
const SH1 = (f) => ({ x: MER[0] - 4 + 0.05 * (f - 147), z: -11, y: bob1(f), wreck: ramp(f, 222, 262) });
const SH2 = (f) => ({ x: MER[0] - 22 + 0.07 * (Math.min(f, 1218) - 1056), z: -20, y: bob1(f) });
const shipNow = (f) => (locAt(f) === 'mer1' ? SH1(f) : SH2(f));
const L1 = [-1.0, 1.2, 0.8], L2 = [1.4, 1.2, 0.6], L3 = [3.4, 1.2, 0.9];
const onShip = (f, l) => { const s = shipNow(f); return [s.x + l[0], s.y + l[1], s.z + l[2]]; };
const HK = [WB[0], WB[1] + 0.39, WB[2]];

// ---------- l'eau et le ciel ----------
const SEA = (amp, col = '#2f9ab4', deep = '#1d5f80') => ({ y: -0.7, size: 70, amp, chop: amp * 1.1, col, deep, foam: '#f2fbff', foamAmt: 0.5 + amp * 0.6 });
export const envAt = (f) => {
  const l = locAt(f), o = { motes: 0.05, wind: [5, 0] };
  if (l === 'mer1') return { ...o, motes: 0, rain: 0.85, wind: [10, 2], lightning: [158, 196, 238, 252], sea: SEA(1.0, '#2f7a9a', '#173f5e'), spray: f >= 232 && f < 276 ? [{ at: [SH1(f).x + 8, -0.3, SH1(f).z], f0: 232, n: 44, power: 2.6, col: '#f2fbff' }] : undefined };
  if (l === 'mer2') {
    const storm = f >= 1089 && f < 1150;
    return { ...o, motes: 0, rain: storm ? 0.9 : 0, wind: storm ? [10, 2] : [4, 0], lightning: storm ? [1096, 1118, 1140] : undefined, sea: storm ? SEA(1.0, '#2f7a9a', '#173f5e') : SEA(f >= 1150 || f >= 1998 ? 0.28 : 0.4) };
  }
  if (l === 'ate' && f < 96) return { ...o, motes: 0.08 };
  return o;
};

// ---------- monde animé ----------
const swingOf = (f, a = 0.9, p = 0.45) => a * Math.sin(f * p);
export const worldAt = (f) => {
  const W = { wind: 0.6, lampes: 1 }, l = locAt(f);
  if (l === 'ate') {
    // la montre de l'accroche (battement visible) : elle glisse dans la caisse (96 -> 126) puis la caisse se ferme
    if (f < 96) W.watches = [{ p: HK.map((v, i) => v + (i === 1 ? 0.0 : 0)), s: 1.3, swing: swingOf(f), t: f / 30 }];
    else if (f < 147) {
      const k = E.smooth(ramp(f, 100, 126)), cx = 1.25, cy = 0.7 * 0.8 + 0.34, cz = -0.5;
      W.caisse = { x: cx, y: 0, z: cz, s: 0.8, ry: -0.15, lid: 1 - ramp(f, 128, 144) };
      if (f < 144) W.watches = [{ p: [lerp(WB[0], cx, k), lerp(HK[1], cy, k) + 0.25 * Math.sin(k * Math.PI), lerp(WB[2], cz, k)], s: lerp(0.9, 0.5, k), swing: swingOf(f), t: f / 30 }];
    } else if (f >= 426 && f < 650) W.watches = [{ p: [WB[0] + 0.5, WB[1] + 0.2, WB[2]], s: 0.62, swing: swingOf(f, 0.6, 0.4), t: f / 30 }];
    else if (f >= 650 && f < 1056) {
      const w = [];
      const H1 = { p: [-0.75, WB[1] + 0.55, WB[2]], s: 1.8, swing: f < 777 ? swingOf(f, 0.2 + 0.6 * Math.sin(f * 0.3) ** 2, 0.2) : 0.0, t: 0 };
      const H2 = { p: [0.55, WB[1] + 0.38, WB[2]], s: 1.25, swing: f >= 825 ? 0.0 : swingOf(f, 0.5, 0.25), t: 0 }, H3 = { p: [1.5, WB[1] + 0.25, WB[2]], s: 0.8, swing: f >= 863 ? 0.0 : swingOf(f, 0.7, 0.4), t: 0 };
      if (f < 777) w.push({ ...H1, p: [0.1, WB[1] + 0.55, WB[2]] }); else { w.push(H1); if (f >= 777) w.push(f < 825 ? { ...H2, p: [0.2, WB[1] + 0.38, WB[2]] } : H2); if (f >= 825) w.push(H3); }
      if (f >= 977) { w.length = 0; w.push({ p: [WB[0] + 0.9 + 0.0, 1.25, -2.15], s: 0.45, swing: swingOf(f, 0.5, 0.5), t: f / 30, ry: -0.2 }); }
      W.watches = w;
    } else if (f >= 2052) { W.watches = [{ p: HK, s: 1.3, swing: swingOf(f - 2052 + 2), t: (f - 2052) / 30 }]; }
  }
  if (l === 'mer1' || l === 'mer2') {
    const s = shipNow(f); W.ship = { x: s.x, z: s.z, y: s.y, wreck: s.wreck || 0, dir: 1 };
    if (l === 'mer1' && f >= 240) W.wreck = [s.x + 6, 0, s.z];
    if (l === 'mer2' && f >= 1056 && f < 1218) W.caisse = { x: s.x + 2.2, y: s.y + 1.2, z: s.z + 0.9, s: 0.6, ry: 0.3, lid: 0 };
  }
  if (l === 'glo') {
    const k = f - 1218, rot = k * 0.012;
    const t0 = ramp(f, 1236, 1280);   // l'heure du bateau recule d'une heure (le bateau va vers l'ouest)
    W.globe = { rot, tl: 12 + (f - 1218) / 120, tb: 12 + (f - 1218) / 120 - 1 * t0 }; W.sign15 = f >= 1296 && f < 1357; W.rays = f >= 1396;
    if (f >= 1508) W.watches = [{ p: [GLO[0], 1.8, -2.2], s: 0.9, swing: swingOf(f), t: f / 30 }];
  }
  if (l === 'por') {
    W.caisse = { x: CQ[0], y: 0.35, z: CQ[2], s: 1.0, ry: 0.0, lid: ramp(f, 1595, 1625) };
    W.watches = f >= 1600 ? [{ p: [CQ[0], 0.35 + 0.95, CQ[2] + 0.1], s: 0.55, swing: swingOf(f, 0.6, 0.45), t: f / 30 + 0.05, ...(f >= 1681 ? { p: [CQ[0], 0.35 + 1.0, CQ[2] + 0.2], s: 0.55 } : {}) }] : undefined;
  }
  return W;
};

// ---------- caméras ----------
const FA = (at, o = {}) => frameOn(at, { s: 1, ...o });
const CAMS = [
  { f: 0, pos: [-0.7, 1.25, 0.1], look: [-0.2, 1.36, -1.55], fov: 46, dist: 1.8 },                                          // accroche : le balancier qui bat, plein cadre
  { f: 60, pos: [0.3, 1.45, 0.25], look: [-0.1, 1.38, -1.55], fov: 46, dist: 1.9, move: 30 },
  { f: 96, pos: [1.9, 1.5, 1.6], look: [1.25, 0.6, -0.5], fov: 44, dist: 2.4, move: 12 },                                  // la montre dans la caisse
  { f: 147, pos: [0, 0, 0], look: [0, 0, 1], fov: 40, cut: true },                                                         // (mer, géré par shipCam)
  { f: 184, pos: [MER[0] - 6, 4.5, 8.0], look: [MER[0] + 4, 1.5, -11], fov: 50, dist: 20, cut: true },                   // le bateau fonce vers les rochers
  { f: 215, pos: [MER[0] + 4, 3.5, 5.5], look: [MER[0] + 6, 1.4, -11], fov: 48, dist: 16, move: 16, punch: [228] },       // la coque touche
  { f: 245, pos: [MER[0] + 10, 5, 8], look: [MER[0] + 6, 0.2, -11], fov: 50, dist: 16, move: 14 },                         // débris
  // parlement
  { f: 276, pos: [PAR[0] + 0.5, 2.0, 2.4], look: [PAR[0], 1.9, -4.5], fov: 52, dist: 7, cut: true },                       // l'affiche 20 000
  { f: 330, pos: [PAR[0] - 0.4, 1.5, 0.2], look: [PAR[0] - 0.2, 1.2, -2.3], fov: 40, dist: 2.8, move: 14 },                // coffre et pièces
  { f: 380, ...frameTwo(PA1, PA2, { headW: 0.24, yaw: 4, low: 6 }), move: 12 },                                              // les parlementaires
  // atelier : le héros seul, puis le moqueur
  { f: 426, ...FA(HOR, { headW: 0.36, yaw: 12, low: 6 }), cut: true },                                                      // « Lui, il passe sa vie... »
  { f: 480, pos: [0.6, 1.5, -0.4], look: [0.25, 1.15, -1.55], fov: 40, dist: 1.4, move: 14 },                              // l'établi : la montre en travail
  { f: 513, ...FA(AST, { headW: 0.4, yaw: -14, low: 10 }), move: 8 },                                                       // l'astronome ricane
  { f: 557, ...FA(AST, { headW: 0.62, yaw: -8, low: 6, frameY: 0.42 }), move: 6, punch: [570, 590] },                       // très gros plan : sa réplique
  { f: 601, ...frameTwo(HOR, AST, { headW: 0.24, yaw: -8, low: 6, dutch: 3 }), move: 10 },                                   // l'horloger reste calme
  { f: 650, pos: [0.3, 1.7, 1.0], look: [0.2, 1.4, -1.9], fov: 46, dist: 3.0, move: 10 },                                    // première montre, énorme
  { f: 729, ...FA(HOR, { headW: 0.4, yaw: 10, low: 4 }), move: 8, punch: [740] },                                           // elle ne marche pas assez bien
  { f: 777, pos: [0.5, 1.7, 1.5], look: [0.3, 1.4, -1.8], fov: 46, dist: 3.4, move: 10 },                                  // deuxième
  { f: 825, pos: [0.5, 1.8, 2.5], look: [0.4, 1.3, -1.8], fov: 46, dist: 4.5, move: 10 },                                  // troisième
  { f: 863, ...frameTwo(AST, AST2, { headW: 0.26, yaw: -10, low: 8 }), move: 10, punch: [885] },                            // ils rigolent
  { f: 913, ...FA(HOR, { headW: 0.34, yaw: 0, low: 4 }), cut: true },                                                       // trente ans plus tard
  { f: 977, ...FA([0.55, 0, -1.6], { headW: 0.42, yaw: -12, low: 2, frameY: 0.4 }), move: 12, punch: [1020] },               // la quatrième tient dans la main
  // port de départ -> mer
  { f: 1056, pos: [0, 0, 0], look: [0, 0, 1], fov: 40, cut: true },
  // globe
  { f: 1218, pos: [GLO[0] - 5, 3.2, 6.0], look: [GLO[0], 1.8, -4.5], fov: 50, dist: 11, cut: true },                        // « Tu vois, » : la Terre
  { f: 1269, pos: [GLO[0] - 1.8, 1.9, 1.2], look: [GLO[0] - 1.2, 1.7, -3.0], fov: 44, dist: 5, move: 14 },                 // les horloges : une heure
  { f: 1296, pos: [GLO[0] + 0.5, 2.6, 0.8], look: [GLO[0] - 0.5, 2.6, -4.5], fov: 42, dist: 5.4, move: 12 },               // 15 degrés
  { f: 1357, pos: [GLO[0] - 0.8, 1.8, 1.0], look: [GLO[0] - 0.8, 1.6, -2.2], fov: 40, dist: 3.4, move: 12 },               // l'heure du port de départ
  { f: 1396, pos: [GLO[0] + 3.5, 2.6, 1.8], look: [GLO[0] + 2.6, 2.4, -4.5], fov: 44, dist: 6.5, move: 12 },               // l'heure du soleil
  { f: 1455, pos: [GLO[0] - 3, 3.0, 3.0], look: [GLO[0], 1.8, -4.5], fov: 44, dist: 7, move: 14 },                         // combien tu as avancé
  { f: 1508, pos: [GLO[0] + 0.1, 1.8, -0.2], look: [GLO[0], 1.8, -2.2], fov: 42, dist: 2.2, move: 12 },                    // une montre qui ne se trompe pas
  // port de la Jamaïque
  { f: 1574, ...frameTwo(CQ, ASQ, { headW: 0.2, yaw: -8, low: 6 }), cut: true },                                              // la caisse sur le quai
  { f: 1595, pos: [CQ[0] + 0.3, 1.9, 3.0], look: [CQ[0], 1.0, CQ[2]], fov: 42, dist: 3.2, move: 10 },                      // on ouvre la caisse
  { f: 1640, ...FA(ASQ, { headW: 0.4, yaw: -28, low: 2, frameY: 0.4 }), move: 10 },                                         // les astronomes se penchent
  { f: 1681, pos: [CQ[0], 1.5, CQ[2] + 1.2], look: [CQ[0], 1.35, CQ[2] + 0.2], fov: 38, dist: 1.4, move: 10 },             // la montre n'a perdu que quelques secondes
  { f: 1725, ...FA(ASQ, { headW: 0.6, yaw: -20, low: 4, frameY: 0.42 }), move: 6, punch: [1740] },                           // très gros plan : sa tête
  { f: 1770, ...frameTwo(ASQ, AS2Q, { headW: 0.24, yaw: -4, low: 6, dutch: 4 }), move: 10 },                                // ils refusent d'y croire
  // le roi
  { f: 1866, ...frameTwo(KING, HORP, { headW: 0.26, yaw: -6, low: 8 }), cut: true },
  { f: 1930, ...FA(HORP, { headW: 0.4, yaw: 8, low: 4 }), move: 12, punch: [1960] },                                         // il reçoit son dû
  // 81 jours de mer
  { f: 1998, pos: [0, 0, 0], look: [0, 0, 1], fov: 40, cut: true },
  { f: 2052, pos: [-0.7, 1.25, 0.1], look: [-0.2, 1.36, -1.55], fov: 46, dist: 1.8, cut: true },                          // la boucle : le balancier
];
// caméras attachées au bateau (coordonnées locales ; le bateau avance, la caméra l'accompagne)
const SHC1 = [{ f: 147, ...frameTwo(L1, L2, { headW: 0.3, yaw: -12, low: 4 }), fov: 46 }];
const SHC2 = [
  { f: 1056, pos: [-4, 4.5, 26], look: [1, 3, 0], fov: 46, dist: 27 },                                                       // le bateau part (large)
  { f: 1089, ...frameTwo([-1.2, 1.2, 1.2], [1.4, 1.2, 0.9], { headW: 0.26, yaw: -10, low: 4 }), move: 14 },                // la tempête sur le pont
  { f: 1150, ...frameTwo([-1.2, 1.2, 1.2], [1.4, 1.2, 0.9], { headW: 0.26, yaw: 8, low: 6 }), move: 12 },                  // chaleur, sueur
  { f: 1998, pos: [-12, 2.6, 15], look: [-3, 2.4, 0], fov: 46, dist: 16, cut: true },                                         // 81 jours de mer
];
const shipCam = (list, f) => { const c = calm(list, f), s = shipNow(f); return { ...c, pos: [c.pos[0] + s.x, c.pos[1] + s.y * 0, c.pos[2] + s.z], look: [c.look[0] + s.x, c.look[1], c.look[2] + s.z] }; };
const baseCam = (f) => (f >= 147 && f < 184 ? shipCam(SHC1, f) : (f >= 1056 && f < 1218) || (f >= 1998 && f < 2052) ? shipCam(SHC2, f) : calm(CAMS, f));
const TR = [{ a: 147, type: 'whip', dir: 1 }, { a: 184, type: 'push' }, { a: 276, type: 'whip', dir: -1 }, { a: 426, type: 'push' }, { a: 913, type: 'push' }, { a: 1056, type: 'whip', dir: 1 }, { a: 1218, type: 'push' }, { a: 1574, type: 'whip', dir: -1 }, { a: 1866, type: 'rise' }, { a: 1998, type: 'whip', dir: 1 }, { a: 2052, type: 'whip', dir: -1 }];
export const camAt = (f) => {
  const T = TR.find((t) => f >= t.a - 6 && f < t.a + 6);
  let c = T ? transition(T.type, baseCam(T.a - 7), baseCam(T.a + 6), f, T.a - 6, 12, { dir: T.dir || 1 }) : baseCam(f);
  c = shake(shake(shake(c, f, 228, 0.12, 20), f, 173, 0.03, 10), f, 745, 0.04, 8);
  c = shake(c, f, 1100, 0.025, 12);
  const fl = (f >= 913 && f < 921) ? 0.6 * (1 - ramp(f, 913, 921)) : 0;
  return fl > 0 ? { ...c, flash: fl } : c;
};
const FGF = { hook: null };
export const dofAt = (f) => { const C = camAt(f), d = C.dist ?? 5, id = shotAt(f).id; return { focus: d, cinf: ['rochers', 'embarque', 'mer', 'parlement'].includes(id) ? 0 : d < 2.5 ? 2.5 : d < 5 ? 2.5 : 1, ...(FGF[id] ? { near: 3 } : {}) }; };

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.hor = { tunic: '#e8742a', skin: '#f0c8a0', hair: '#6a4a2a', mop: 'mop', glasses: true, brows: '#4a3a22', apron: '#f4f1ea', buttons: true, cuffs: '#f4f1ea', head: 1.05, stout: true, belt: '#d8aa38' };
  O.hor2 = { ...O.hor, hair: '#dcd8d2', brows: '#a8a49e', moustache: '#c8c4be' };
  O.ast = { tunic: '#c8312c', skin: '#f6dcc2', hat: 'perruque', hatCol: '#f1ede6', brows: '#6a5a50', moustache: '#6a5a50', thin: true, legs: 1.1, lapels: true, buttons: true, cuffs: '#ffffff', pattern: 'stripes', patternCol: '#e0605a', medals: 2, plume: false };
  O.ast2 = { tunic: '#7a4ab0', skin: '#d9a074', hat: 'perruque', hatCol: '#e8e4dc', brows: '#3a2a1a', stout: true, buttons: true, cuffs: '#ffffff', lapels: true };
  O.king = { tunic: '#4a2a8a', skin: '#f0c8a0', hat: 'chapeauplume', hatCol: '#d8aa38', beard: '#8a6a3a', brows: '#8a6a3a', stout: true, sash: '#d8322a', medals: 3, epaulettes: '#d8aa38', buttons: true, cuffs: '#ffffff' };
  O.mar1 = { tunic: '#3a62a8', skin: '#d9a074', cap: '#c8312c', pattern: 'stripes', patternCol: '#f4f1ea', brows: '#3a2a1a' };
  O.mar2 = { tunic: '#f4f1ea', skin: '#f0c8a0', hair: '#7a4a22', mop: 'spiky', pattern: 'vstripes', patternCol: '#3a62a8', brows: '#5a3a22' };
  O.mar3 = { tunic: '#2f8f6a', skin: '#c58e66', hat: 'bonnet', hatCol: '#f2c230', moustache: '#3a2a1a', brows: '#3a2a1a', thin: true };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), tilt: q(I.tilt, 0), headTilt: q(I.headTilt, 0), ...o }; };
const at_ = (tl, f, d = 'neutral') => tl.reduce((a, [k, e]) => (f >= k ? e : a), d);
const EXH = [[0, 'shock'], [96, 'determined'], [426, 'determined'], [601, 'stubborn'], [650, 'determined'], [729, 'pained'], [777, 'squint'], [825, 'determined'], [913, 'determined'], [977, 'proud'], [1574, 'smug'], [1866, 'proud'], [1930, 'grin']];
const EXA = [[0, 'smug'], [513, 'smug'], [557, 'laugh'], [601, 'smug'], [863, 'laugh'], [1574, 'smug'], [1640, 'squint'], [1681, 'shock'], [1725, 'dazed'], [1770, 'stubborn'], [1866, 'nervous']];
export const actorsAt = (f, T) => {
  const S = shotAt(f), l = locAt(f), out = [];
  const push = (who, seed, o, pos, ex = {}) => out.push(R_(T, who, life(f, seed, o), pos, ex));
  const camF = camAt(f);
  if (l === 'ate') {
    const hero = f >= 913 ? 'hor2' : 'hor';
    if (f < 96) push('hor', 5, { expr: 'shock', L: 'hip', R: 'point', look: -0.6, headTilt: 3 }, [0.75, 0, -2.5], { s: 1.0 });
    else if (f < 147) push('hor', 5, { expr: 'determined', L: 'hip', R: 'reach', look: 0.6 }, [0.0, 0, -0.5], { s: 1.0 });
    else if (f >= 426 && f < 1056) {
      let o = { expr: at_(EXH, f), L: 'hip', R: 'hip', look: 0.3 };
      if (f < 513) o = { ...o, L: 'hip', R: 'tool', holdR: 'tool', look: 0.5, ...posesAt([[426, 'hip', 'reach'], [470, 'hip', 'lift']], f) };
      else if (f < 650) o = { ...o, L: 'cross', R: 'hip', look: -0.7, expr: f < 601 ? 'deadpan' : 'stubborn' };
      else if (f < 729) o = { ...o, ...posesAt([[650, 'hip', 'reach'], [690, 'hip', 'lift']], f), look: 0.1 };
      else if (f < 777) o = { ...o, L: 'head', R: 'head', look: 0.0, wv: q(f * 0.3, 1), ...tremble(f, 0.01, 3) };
      else if (f < 863) o = { ...o, L: 'hip', R: 'reach', look: 0.2, ...posesAt([[777, 'hip', 'hip'], [800, 'chin', 'reach']], f) };
      else if (f < 913) o = { ...o, L: 'hip', R: 'hip', look: -0.6, expr: 'deadpan' };
      else if (f < 977) o = { ...o, L: 'hip', R: 'hip', look: 0.0, expr: 'determined' };
      else o = { ...o, ...posesAt([[977, 'hip', 'hip'], [1000, 'hip', 'show']], f), look: 0.4, expr: 'proud' };
      const pos = f >= 977 ? [0.55, 0, -1.6] : f >= 426 && f < 513 ? HOR : HOR;
      push(hero, 5, o, pos, { s: 1.0 });
    }
    if (f >= 513 && f < 913) {
      const ex = at_(EXA, f);
      let o = { expr: ex, L: 'hip', R: 'hip', look: -0.7 };
      if (ex === 'laugh') o = { ...o, L: 'belly', R: 'point' };
      if (f >= 513 && f < 557) o = { ...o, L: 'hip', R: 'point', look: -0.8 };
      if (f >= 601 && f < 863) o = { ...o, L: 'cross', R: 'cross', look: -0.7, expr: 'smug' };
      push('ast', 14, o, AST, { s: 1.0 });
      if (f >= 863) push('ast2', 22, { expr: 'laugh', L: 'belly', R: 'point', look: 0.7 }, AST2, { s: 1.0 });
    }
    if (f >= 2052) { /* la boucle : balancier seul */ push('hor', 5, { expr: 'determined', L: 'hip', R: 'point', look: -0.6 }, [0.75, 0, -2.5], { s: 1.0 }); }
  }
  if (l === 'mer1' || l === 'mer2') {
    const wob = (n) => tremble(f, 0.01, n);
    if (l === 'mer1') {
      const w = shipNow(f).wreck;
      if (w < 0.6) {
        const jump = f >= 215 ? hop(f, 222, 0.5, 18) : {};
        push('mar1', 34, { expr: 'shock', L: 'head', R: 'head', wv: q(f * 0.3, 1), look: 0.5 }, onShip(f, L1), { s: 0.95, ...wob(1), ...jump });
        push('mar2', 35, { expr: f < 215 ? 'nervous' : 'shock', L: 'up', R: 'point', look: 0.6 }, onShip(f, L2), { s: 0.95, ...wob(2) });
        push('mar3', 36, { expr: 'shock', L: 'up', R: 'up', look: 0.2, wv: q(f * 0.25, 1) }, onShip(f, L3), { s: 0.95, ...wob(3) });
      }
    } else if (f < 1218) {
      const storm = f >= 1089 && f < 1150, hot = f >= 1150;
      const c1 = { expr: storm ? 'shock' : hot ? 'pained' : 'determined', L: storm ? 'head' : 'hip', R: storm ? 'head' : 'hip', wv: q(f * 0.3, 1), look: 0.4 };
      push('mar1', 34, c1, onShip(f, [-1.2, 1.2, 1.2]), { s: 0.95, ...(storm ? wob(1) : {}) });
      push('mar2', 35, { expr: storm ? 'nervous' : hot ? 'nervous' : 'smile', L: 'hip', R: hot ? 'up' : 'hip', look: -0.4, ...(hot ? { mark: 'sweat' } : {}) }, onShip(f, [1.4, 1.2, 0.9]), { s: 0.95, ...(storm ? wob(2) : {}) });
    }
  }
  if (l === 'par') {
    if (f < 426) {
      push('ast', 14, { expr: f < 330 ? 'smug' : 'proud', L: 'hip', R: f >= 380 ? 'point' : 'hip', look: 0.6, headTilt: 3 }, PA1, { s: 1.0 });
      push('ast2', 22, { expr: 'smile', L: 'hip', R: 'hip', look: -0.6, ...(f >= 380 ? { holdR: 'bill', R: 'show' } : {}) }, PA2, { s: 1.0 });
    } else {
      push('king', 51, { expr: f < 1930 ? 'proud' : 'grin', L: 'hip', R: f >= 1930 ? 'show' : 'hip', holdR: f >= 1930 ? 'coin' : undefined, look: 0.7 }, KING, { s: 1.0 });
      push('hor2', 5, { expr: f < 1930 ? 'proud' : 'grin', L: 'hip', R: f >= 1930 ? 'up' : 'hip', look: -0.7 }, HORP, { s: 1.0 });
      push('ast', 14, { expr: 'nervous', L: 'cross', R: 'cross', look: 0.6 }, [PAR[0] + 2.4, 0, -0.9], { s: 1.0 });
    }
  }
  if (l === 'por') {
    push('hor2', 5, { expr: f < 1681 ? 'smug' : 'proud', L: 'hip', R: f >= 1600 && f < 1681 ? 'point' : 'hip', look: 0.7 }, HORQ, { s: 1.0 });
    let o = { expr: at_(EXA, f), L: 'hip', R: 'hip', look: -0.7 };
    if (f >= 1640 && f < 1725) o = { ...o, L: 'reach', R: 'hip', tilt: q(0.18 * ramp(f, 1640, 1670), 2), headTilt: q(8 * ramp(f, 1640, 1670), 0) };
    if (f >= 1725 && f < 1770) o = { ...o, L: 'head', R: 'head', wv: q(f * 0.4, 1) };
    if (f >= 1770) o = { ...o, L: 'cross', R: 'point', expr: 'stubborn' };
    push('ast', 14, o, ASQ, { s: 1.0 });
    if (f >= 1630) push('ast2', 22, { expr: f < 1770 ? 'shock' : 'stubborn', L: f < 1770 ? 'reach' : 'cross', R: f < 1770 ? 'hip' : 'cross', look: 0.7 }, AS2Q, { s: 1.0 });
  }
  return out;
};
export const fxAt = () => [];
