// « Elle a dessiné le fond de l'océan » (Marie Tharp, Histoire vraie, série La science qu'on peut voir) — 71,1 s, 30 fps, 2134 images.
// Cadres calés sur phrases.json (whisper). Héroïne : la dessinatrice (chemisier moutarde, chignon, lunettes). Moqueur : son collègue (veste bleue).
// Objet clé : la planche à dessin (crête + entaille en V). Plant : le V (498-577) -> retour : punaises dans le V (1643-1719) et falaises (1897-1974), même cadre V.
import { M as E, frameOn, frameTwo, lerp, ramp, idle, blinkAt, q, calm, transition, shake, posesAt, tremble, hop, popIn, crane } from '../motion.js';
import { beatMood, blendMood, mood } from '../moods.js';
import { OX, BOARD, ridgeV, riftU, riftVv, sheetXY, SEA_K, NPINS } from './world.js';
export const FPS = 30, TOTAL = 2134, DECK = 0;
export const LOOP = true;
export const SHOTS = [
  ['hook', 0], ['labo', 123], ['bateau', 186], ['sondage', 267], ['chaine', 407], ['entaille', 498], ['montre', 577], ['balaie', 678], ['recalcule', 800], ['toujours', 827],
  ['ocean', 904], ['court', 962], ['haussent', 1028], ['punaise', 1080], ['expl0', 1198], ['ecarte', 1300], ['pain', 1398], ['croute', 1500], ['secousses', 1560],
  ['tombent', 1643], ['crayon', 1719], ['plustard', 1815], ['falaises', 1897], ['globe', 1974], ['fin', 2095],
].map(([id, a], i, arr) => ({ id, a, b: (arr[i + 1]?.[1] ?? TOTAL) - 1 }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const inS = (f, id) => { const s = SHOTS.find((x) => x.id === id); return f >= s.a && f <= s.b; };
const smooth = E.smooth;

// ---------- lumière ----------
export const BEATS = [['accroche', 0], ['decor', 123], ['moqueur', 577], ['montees', 904], ['explication', 1198], ['resultat', 1643]];
export const lightFor = (S, f) => {
  if ((f >= 1198 && f < 1643) || (f >= 1815 && f < 2095)) return mood('jour');
  return beatMood(BEATS, f, TOTAL, { accroche: 'lampe', decor: 'jour', moqueur: 'jour', montees: ['jour', 'soir'], resultat: 'dore' });
};

// ---------- lieux ----------
const HR = [-0.8, 0, -3.0], HZ = [1.3, 0, -3.0];                 // la dessinatrice et son collègue, devant la planche
const PORT = { girl: [OX.port - 4.4, 0, 4.4], sail: [OX.port - 6.2, 0, 4.6] };
const sheetPt = (u, v) => sheetXY(u, v, 0);
const boardCam = (u, v, { d = 6.2, fov = 40, dy = 0, dx = 0, roll = 0 } = {}) => { const [x, y] = sheetPt(u, v); return { pos: [x + dx, y + dy, BOARD.z + d], look: [x + dx, y + dy, BOARD.z], fov, dist: d, roll }; };

// ---------- état de la planche, du crayon, des punaises ----------
const sheetAt = (f) => {
  if (f < 267) return { mode: 'profile', p: f < 123 ? 0.5 + 0.38 * smooth(ramp(f, 0, 112)) : 0.88, raw: 0 };
  if (f < 407) return { mode: 'profile', p: 0.01 + 0.49 * smooth(ramp(f, 285, 400)), raw: 1 - 0.7 * ramp(f, 330, 400) };
  if (f < 498) return { mode: 'profile', p: 0.5 + 0.5 * smooth(ramp(f, 410, 478)), raw: 0.3 * (1 - ramp(f, 407, 440)) };
  if (f < 800) return { mode: 'profile', p: 1, raw: 0 };
  if (f < 904) return { mode: 'profile', p: f < 812 ? lerp(1, 0.25, ramp(f, 800, 812)) : lerp(0.25, 1, smooth(ramp(f, 812, 862))), raw: 0 };
  if (f < 2095) return { mode: 'ocean', p: f < 1010 ? smooth(ramp(f, 912, 1008)) : 1 };
  return { mode: 'profile', p: 0.2 + 0.3 * smooth(ramp(f, 2097, 2133)), raw: 0 };
};
const pencilAt = (f) => {
  const s = sheetAt(f);
  const on = f < 123 || (f >= 285 && f < 480) || (f >= 800 && f < 868) || (f >= 912 && f < 1012) || f >= 2097;
  if (!on) return null;
  const at = s.mode === 'profile' ? sheetXY(s.p, ridgeV(s.p), 0.0) : sheetXY(riftU(s.p), riftVv(s.p), 0.0);
  return { at };
};
const pinsAt = (f) => (f >= 1080 && f < 1815) ? { n: Math.min(NPINS, Math.floor(ramp(f, 1084, 1190) * NPINS) + (f >= 1190 ? 0 : 1)), k: ramp(f, 1643, 1712) } : null;

export const worldAt = (f) => {
  const S = { sheet: sheetAt(f), pencil: pencilAt(f), pins: pinsAt(f), lampes: 1 };
  S.rift = f < 1198 ? 0 : f < 1300 ? 0.3 * smooth(ramp(f, 1222, 1300)) : f < 1398 ? lerp(0.3, 1, smooth(ramp(f, 1300, 1380))) : 1;
  S.magma = smooth(ramp(f, 1340, 1410));
  S.quakes = [1580, 1590, 1599, 1607, 1615, 1623];
  S.bread = { grow: smooth(ramp(f, 1400, 1500)), gap: smooth(ramp(f, 1432, 1530)) };
  S.camdev = { x: lerp(-4.2, -1.0, ramp(f, 1815, 1897)), y: -0.5 };
  S.globe = { rot: (f - 1974) * 0.013, ring: smooth(ramp(f, 1990, 2085)) };
  return S;
};

// ---------- caméras ----------
const V_END = () => boardCam(0.5, 0.78, { d: 2.7, fov: 40 });             // gros plan sur le V (plant) : le même cadre au retour et sous l'eau
const heroSeaCam = () => { const k = SEA_K; return { pos: [OX.sea, (0.5 - 0.78) * 2.125 * k, 2.7 * k], look: [OX.sea, (0.5 - 0.78) * 2.125 * k, 0], fov: 40, dist: 2.7 * k, roll: 0 }; };
const CAMS = [
  { f: 0, ...CAM0() },                                        // accroche : le dessin se trace, la caméra bouge déjà
  { f: 70, pos: [0.7, 1.6, 1.9], look: [0.5, 1.55, -3.8], fov: 40, dist: 5.7, move: 14, roll: -2 },
  { f: 123, pos: [0.2, 1.9, 4.2], look: [0.0, 1.5, -3.0], fov: 52, dist: 8, cut: true, roll: 0 },                              // labo : toute la pièce
  { f: 150, pos: [-1.6, 1.7, 2.0], look: [-1.5, 1.7, -3.0], fov: 46, dist: 5, move: 10, roll: 2 },
  { f: 186, ...frameTwo(PORT.girl, PORT.sail, { headW: 0.24, yaw: 165, low: 2 }), cut: true },                                    // quai : le marin barre la passerelle
  { f: 225, ...frameOn(PORT.girl, { headW: 0.38, yaw: 168, low: 2 }), move: 8 },
  { f: 267, ...boardCam(0.3, 0.45, { d: 6.0, dx: 0.1 }), cut: true },                                                              // sondages -> montagnes
  { f: 350, ...boardCam(0.45, 0.5, { d: 5.6 }), move: 12 },
  { f: 407, ...boardCam(0.5, 0.5, { d: 6.4, dx: 0.15 }), move: 10 },                                                             // chaîne géante
  { f: 498, ...V_END(), move: 10, punch: [520] },                                                                                // PLANT : le V
  { f: 577, ...frameTwo(HR, HZ, { headW: 0.25, yaw: 4, low: 8 }), move: 10 },                                                    // elle la montre
  { f: 678, ...frameOn(HZ, { headW: 0.40, yaw: -14, low: 10, head: 1.0 }), move: 8, punch: [716] },                              // le moqueur
  { f: 722, ...frameOn(HZ, { headW: 0.62, yaw: -8, low: 4, frameY: 0.42 }), move: 6 },                                           // très gros plan : « bavardages de filles ! »
  { f: 800, ...frameOn(HR, { headW: 0.38, yaw: 14, dutch: 4 }), move: 8 },                                                       // elle recalcule
  { f: 827, ...V_END(), move: 8 },                                                                                               // même cadre : le V est toujours là
  { f: 904, ...frameOn([-0.2, 0, -2.9], { headW: 0.30, yaw: 20, low: 6 }), move: 10 },                                           // elle dessine l'océan entier
  { f: 962, pos: [0.0, 1.9, 2.6], look: [0.0, 1.8, -3.8], fov: 52, dist: 6.4, move: 14, roll: 0 },                                // l'entaille court d'un bout à l'autre
  { f: 1028, ...frameOn(HZ, { headW: 0.40, yaw: -16, low: 10 }), move: 8 },                                                      // il hausse les épaules
  { f: 1080, ...frameTwo([0.6, 0, -2.9], HZ, { headW: 0.24, yaw: -8, low: 6 }), move: 10 },                                      // il punaise
  { f: 1125, pos: [0.4, 1.8, 0.8], look: [0.3, 1.8, -3.8], fov: 44, dist: 4.6, move: 8, roll: 2 },
  { f: 1198, pos: [OX.stage, 1.8, 15], look: [OX.stage, 0.5, 0], fov: 50, dist: 15, cut: true },                              // l'écorce
  { f: 1300, pos: [OX.stage, 1.2, 12.5], look: [OX.stage, 0.4, 0], fov: 48, dist: 12.5, move: 12 },
  { f: 1360, pos: [OX.stage + 0.3, 0.8, 9.5], look: [OX.stage, 0.5, 0], fov: 46, dist: 9.5, move: 12, roll: 3 },
  { f: 1398, pos: [OX.bread, 1.6, 7.5], look: [OX.bread, 1.2, 0], fov: 44, dist: 7.5, cut: true },                                  // la miche
  { f: 1500, pos: [OX.bread, 1.3, 4.6], look: [OX.bread, 0.95, 0], fov: 38, dist: 4.6, move: 12, roll: -3 },
  { f: 1560, pos: [OX.stage, 1.2, 12.5], look: [OX.stage, 0.6, 0], fov: 48, dist: 12.5, cut: true },                                // les secousses
  { f: 1643, ...boardCam(0.5, 0.5, { d: 3.8 }), cut: true },                                                                     // les punaises tombent
  { f: 1700, ...V_END(), move: 8 },
  { f: 1719, ...frameOn(HZ, { headW: 0.40, yaw: -10, low: 8 }), move: 8, punch: [1740] },                                       // il pose son crayon
  { f: 1790, ...frameOn(HZ, { headW: 0.60, yaw: -6, low: 3, frameY: 0.42 }), move: 10 },
  { f: 1815, pos: [OX.sea - 2.0, 1.2, 12.5], look: [OX.sea - 1.5, 0.8, 0], fov: 50, dist: 12.5, cut: true },                      // le bateau et la caméra traînée
  { f: 1897, ...heroSeaCam(), move: 10 },                                                                                         // les falaises : même cadre que le V
  { f: 1974, pos: [OX.globe, 2.6, 17], look: [OX.globe, 2.6, 0], fov: 46, dist: 17, cut: true },                              // le tour de la Terre
  { f: 2095, ...CAM0(), cut: true },
];
function CAM0() { return { pos: [0.5, 1.55, 2.6], look: [0.5, 1.5, -3.8], fov: 40, dist: 6.4, roll: 0 }; }
const base = (f) => inS(f, 'labo') && f < 150 ? crane([0, 1.5, -1], f, 123, 28, { from: { r: 8, h: 2.6, yaw: 10, lookUp: 1.2 }, to: { r: 6, h: 2.0, yaw: -6, lookUp: 1.4 }, fov: 52 }) : calm(CAMS, f);
const TRS = [[123, 'push', 1], [186, 'whip', 1], [267, 'whip', -1], [1198, 'push', 1], [1398, 'whip', 1], [1560, 'whip', -1], [1643, 'whip', 1], [1815, 'drop', 1], [1974, 'whip', 1], [2095, 'whip', -1]];
export const camAt = (f) => {
  for (const [b, type, dir] of TRS) if (f >= b - 5 && f < b + 5) return transition(type, base(b - 6), base(b + 5), f, b - 5, 10, { dir });
  let c = base(f);
  if (f >= 718 && f < 730) c = shake(c, f, 718, 0.04, 10);
  if (f >= 1365 && f < 1400) c = shake(c, f, 1365, 0.03, 30);
  if (f >= 1580 && f < 1630) c = shake(c, f, 1580, 0.05, 40);
  if (f >= 1700 && f < 1716) c = shake(c, f, 1700, 0.04, 14);
  return c;
};
export const dofAt = (f) => { const C = camAt(f); const id = shotAt(f).id;
  return { focus: C.dist ?? 5, cinf: ['labo', 'expl0', 'plustard', 'globe', 'court'].includes(id) ? 0 : 2 }; };

// ---------- effets 3D ----------
export const envAt = (f) => {
  const E_ = { motes: 0.04 };
  if (f >= 1398 && f < 1560) E_.embers = [{ at: [OX.bread, 1.2, 0.8], f0: 1398, f1: 1560, rate: 0.9, col: '#ffb050', speed: 1.2, size: 0.07 }];
  if (f >= 1330 && f < 1643) E_.sparks = [{ at: [OX.stage, 2.4, 0.4], f0: 1330, f1: 1643, rate: 0.7, col: '#ff9a3a', speed: 2.4, size: 0.08 }];
  return E_;
};

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.marie = { tunic: '#e8a820', dress: '#e8a820', skin: '#f0c8a0', hair: '#4a2c1a', brows: '#3a2216', mop: 'chignon', noPin: true, glasses: '#3a2a22', cuffs: '#fff4d0', buttons: true, head: 1.04, legs: 0.95 };
  O.bruce = { tunic: '#2f6fb8', skin: '#e8b890', hair: '#2a1e18', brows: '#2a1e18', mop: 'quiff', lapels: '#f4f1e6', buttons: true, moustache: '#2a1e18', thin: true, head: 0.98, legs: 1.12, pattern: 'vstripes', patternCol: '#2a5a9a' };
  O.marin = { tunic: '#f4f4f4', skin: '#d29a72', hat: 'chauff', hatCol: '#1f3a6a', moustache: '#2b211c', brows: '#2b211c', stout: true, head: 1.04, buttons: true, sash: '#2a6fb0' };
  O.matelot = { tunic: '#2fb0a8', skin: '#7a4a2e', hair: '#1c1412', mop: 'spiky', brows: '#1c1412', head: 1.04, legs: 0.95 };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), tilt: q(I.tilt, 0), headTilt: q(I.headTilt, 0), ...o }; };

export const actorsAt = (f, T) => {
  const out = [];
  const sh = shotAt(f).id;
  const A = (who, o, pos, ex = {}, seed = 3) => out.push(R_(T, who, life(f, seed, o), pos, { ground: pos[1], ...ex }));
  const marie = (o, pos = HR, ex = {}) => A('marie', { look: 0.5, ...o }, pos, { s: 0.95, ...ex }, 3);
  const bruce = (o, pos = HZ, ex = {}) => A('bruce', { look: -0.5, ...o }, pos, { s: 1.0, ...ex }, 7);
  const sk = sheetAt(f), pc = pencilAt(f);
  // 0-122 accroche : elle trace les montagnes, regard sur la feuille, le bras tendu vers le crayon
  if (sh === 'hook') marie({ expr: f < 80 ? 'determined' : 'smug', L: 'hip', R: 'reach', look: 0.8 }, [-0.45, 0, -3.0]);
  // 123-185 : le labo, elle regarde par la fenêtre un bateau (hors champ) : elle est triste
  if (sh === 'labo') marie({ expr: 'pained', ...posesAt([[123, 'hip', 'hip'], [150, 'head', 'hip']], f), look: -0.8 }, [-1.7, 0, 0.2]);
  // 186-266 : le quai, le marin barre la passerelle
  if (sh === 'bateau') {
    A('marin', { expr: 'stubborn', L: 'cross', R: 'cross', look: -0.4 }, PORT.sail, { s: 1.0 }, 5);
    A('marie', { expr: f < 226 ? 'nervous' : 'pained', ...posesAt([[186, 'hip', 'hip'], [214, 'shrug', 'shrug']], f), look: 0.6 }, PORT.girl, { s: 0.95 }, 3);
    A('matelot', { expr: 'laugh', L: 'wave', R: 'hip', look: 0.2 }, [OX.port - 6.6, 0.72, 9.0], { s: 0.55, ground: 0.72 }, 9);
  }
  // 267-406 : les sondages deviennent des montagnes
  if (sh === 'sondage') marie({ expr: 'determined', L: 'hip', R: 'reach', look: 0.8, ...tremble(f, 0.004, 2) }, [-0.45 + 0.9 * (sk.p ?? 0), 0, -3.0]);
  // 407-497 : elle repère la chaîne ; 498-576 : l'entaille (elle se fige, étonnée)
  if (sh === 'chaine') marie({ expr: f < 470 ? 'determined' : 'shock', L: 'hip', R: f < 470 ? 'reach' : 'up', look: 0.8 }, [0.4 + 0.2 * (sk.p ?? 0), 0, -3.0], { ...(f >= 478 ? hop(f, 478, 0.08, 8) : {}) });
  if (sh === 'entaille') marie({ expr: 'shock', L: 'hip', R: 'point', look: 0.9 }, [-0.7, 0, -3.0]);
  // 577-677 : elle montre à son collègue (la feuille en main), il regarde, les bras croisés
  if (sh === 'montre') { marie({ expr: 'proud', L: 'hip', R: 'show', holdR: 'paper', look: 0.6, headTilt: 3 });
    bruce({ expr: f < 640 ? 'suspicious' : 'smug', L: 'cross', R: 'cross', look: -0.5 }); }
  // 678-799 : le moqueur balaie ça d'un geste
  if (sh === 'balaie') {
    bruce({ expr: f < 716 ? 'smug' : 'laugh', ...posesAt([[678, 'cross', 'cross'], [712, 'belly', 'point'], [760, 'hip', 'hip']], f), look: -0.7, ...(f >= 716 ? { headTilt: 6 } : {}), ...(f >= 716 && f < 760 ? { dy: Math.abs(Math.sin(f * 0.4)) * 0.03 } : {}) }, HZ, { s: 1.0 });
    marie({ expr: 'stern', L: 'hip', R: 'hip', look: 0.3 }, [-1.5, 0, -2.4], { s: 0.9 });
  }
  // 800-903 : elle recalcule (gomme, règle) puis le V est toujours là
  if (sh === 'recalcule' || sh === 'toujours') marie({ expr: sh === 'recalcule' ? 'determined' : 'stubborn', L: 'hip', R: sh === 'recalcule' ? 'reach' : 'point', look: 0.8 }, sh === 'recalcule' ? [0.1, 0, -3.0] : [-0.8, 0, -3.0]);
  // 904-1027 : elle dessine l'océan entier
  if (sh === 'ocean' || sh === 'court') marie({ expr: 'determined', L: 'hip', R: f < 1015 ? 'reach' : 'hip', look: 0.8 }, [-0.4 + 0.5 * (sk.p ?? 0), 0, -2.95]);
  if (sh === 'ocean' || sh === 'court') bruce({ expr: 'smug', L: 'cross', R: 'cross', look: -0.4 }, [2.2, 0, -2.2], { s: 0.9 });
  // 1028-1197 : il hausse les épaules, puis punaise les séismes sur la carte
  if (sh === 'haussent') { bruce({ expr: 'smug', ...posesAt([[1028, 'cross', 'cross'], [1040, 'shrug', 'shrug']], f), look: -0.6 }); marie({ expr: 'stubborn', L: 'hip', R: 'hip', look: 0.4 }, [-1.5, 0, -2.4], { s: 0.9 }); }
  if (sh === 'punaise') {
    const t = ramp(f, 1084, 1190);
    bruce({ expr: 'smug', L: 'hip', R: 'reach', holdR: 'tool', look: 0.8 }, [0.9 - 0.5 * t, 0, -3.0], { ...hop(f, 1084 + Math.floor(t * 8) * 14, 0.03, 6) });
    marie({ expr: 'suspicious', L: 'cross', R: 'chin', look: 0.6 }, [-1.5, 0, -2.4], { s: 0.9 });
  }
  // 1198-1559 : explication, elle regarde la coupe (petit, à gauche) un instant
  if (sh === 'expl0') marie({ expr: 'proud', L: 'hip', R: 'show', look: 0.8 }, [OX.stage - 3.6, 0, 3.0], { s: 0.9 });
  // 1643-1718 : les punaises tombent ; elle sourit, lui regarde
  if (sh === 'tombent') { marie({ expr: 'proud', L: 'hip', R: 'hip', look: 0.4 }, [-1.5, 0, -2.4], { s: 0.9 }); bruce({ expr: f < 1680 ? 'shock' : 'dazed', L: 'head', R: 'hip', look: 0.8 }, [1.4, 0, -2.5], { s: 0.9 }); }
  // 1719-1814 : il pose son crayon sans un mot
  if (sh === 'crayon') bruce({ expr: f < 1760 ? 'dazed' : 'pained', ...posesAt([[1719, 'hip', 'tool'], [1745, 'hang', 'hang']], f), holdR: f < 1745 ? 'tool' : undefined, look: 0.5 }, HZ, { s: 1.0 });
  // 2095-2133 : elle recommence un dessin (boucle sur l'image 0)
  if (sh === 'fin') marie({ expr: 'determined', L: 'hip', R: 'reach', look: 0.8 }, [-0.45 + 0.0, 0, -3.0]);
  void pc;
  return out;
};
