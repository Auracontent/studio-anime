// « Une cuillère d'huile sur l'étang » (Franklin) — 73,1 s, 30 fps, 2193 images. Cadres calés sur phrases.json / words.json (whisper).
// Lieux : l'étang d'automne et son ponton (x = 0, accroche + récit + boucle), la table à la nappe (x = 200), le voilier du souvenir (x = 500, mer), le canot (x = 700, mer).
// Héros : Franklin (redingote bleue, lunettes, cheveux gris). Moqueur : le savant à la redingote rouge et au bicorne noir (« les savants », collectif). Secondaire : un savant jaune.
import { M as E, BODY, frameOn, frameTwo, clamp, lerp, ramp, idle, blinkAt, q, calm, shake, hop, tremble, transition, crane, fgCard, posesAt } from '../motion.js';
import { mood, blendMood, beatMood } from '../moods.js';
import { POND } from '../library/etang.js';
export const FPS = 30, TOTAL = 2193, DECK = 0;
export const BEATS = [['accroche', 0], ['decor', 140], ['moqueur', 380], ['montees', 854], ['explication', 1325], ['resultat', 1783]];
// lieux : étang (0), voilier (500), nappe (200), canot (700)
const LOC = [[0, 'etang'], [612, 'voilier'], [854, 'etang'], [1485, 'nappe'], [1549, 'etang'], [1783, 'etang'], [2078, 'canot'], [2172, 'etang']];
const locAt = (f) => (f >= 1485 && f < 1549 ? 'nappe' : f >= 612 && f < 854 ? 'voilier' : f >= 2078 && f < 2172 ? 'canot' : 'etang');
export const SHOTS = [
  ['hook', 0], ['decor', 140], ['fiole', 224], ['veut', 297], ['ricanent', 380], ['cuiller', 418], ['marins', 464], ['ne_repond_pas', 521], ['souvient', 597],
  ['bateau', 612], ['navires', 641], ['sillage', 685], ['repasse', 728], ['cuisiniers', 779],
  ['verse', 854], ['voile', 923], ['rient', 1006], ['rides', 1083], ['calme', 1175], ['pari', 1243],
  ['tuvois', 1325], ['lisse', 1372], ['accroche', 1427], ['nappe', 1485], ['grossissent', 1549], ['film', 1605], ['prise', 1731],
  ['rive', 1783], ['penche', 1875], ['bouche', 1910], ['chapeau', 1957], ['sonne', 1990], ['raison', 2031], ['canot', 2078], ['sacs', 2116], ['boucle', 2172],
].map(([id, a], i, arr) => ({ id, a, b: (arr[i + 1]?.[1] ?? TOTAL) - 1 }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

// ---------- lumière : jour chaud (accroche, décor, moqueur) -> matin doux (souvenir) -> soir (montées) -> bleu (Tu vois) -> doré (résultat) -> jour (boucle) ----------
const JOUR = mood('jour'), DORE = mood('dore');
const haze = (m) => ({ ...m, fogNear: 30, fogFar: 190 });   // brume : l'horizon se fond dans le ciel (pas de bande sombre)
export const lightFor = (S, f) => haze(lightRaw(f));
const lightRaw = (f) => {
  if (f >= 2172) return JOUR;
  if (f >= 2078) return blendMood(DORE, mood('soir'), 0.4);
  if (f >= 598 && f < 854) return blendMood(JOUR, mood('matin'), ramp(f, 598, 625) * (1 - ramp(f, 836, 854)));
  return beatMood(BEATS, f, TOTAL, { decor: 'jour', moqueur: 'jour', montees: ['jour', 'soir'], resultat: 'dore' });
};

// ---------- positions ----------
const JY = 0.155;                                   // dessus du ponton
const FR = [0.2, JY, -5.55], SV1 = [1.05, JY, -4.45], SV2 = [-0.75, JY, -3.6], SV1_END = [0.55, JY, -5.7], FR2 = [-0.7, JY, -4.3];
const HEAD = (s = 1, o = {}) => { const hk = (o.head ?? 1) * BODY.head, HH = 0.592 * hk; return (1.48 + HH * (BODY.legs * (o.legs ?? 1) + BODY.torso + 0.5) - 0.592 * 2.4) * s * BODY.scale; };   // hauteur du centre de la tête
const SHIP_Z = -14, shipX = (f) => 476 + 0.02 * (Math.min(f, 779) - 600) + 0.006 * Math.max(0, f - 779), shipY = (f) => -0.35 + 0.1 * Math.sin(f * 0.08);
const COOK = (f) => [shipX(f) - 5.3, shipY(f) + 2.02, SHIP_Z + 0.3];
const LB = [700, -0.45, -14];

// ---------- l'huile : rayon du film (m) autour du point de versement ----------
const POUR = [-1.6, -5.6];
const calmR = (f) => (f < 858 ? 0 : f < 1243 ? 0.3 + 11.5 * E.easeOut((f - 858) / 385) : f < 1330 ? lerp(11.8, 13, ramp(f, 1243, 1330)) : f < 1783 ? 14 : lerp(14, 26, ramp(f, 1783, 1860)));
const hookR = (t) => 0.1 + 0.7 * E.easeOut(clamp(t / 76)) + 2.9 * E.smooth(clamp((t - 76) / 70));          // l'accroche : le cercle lisse s'élargit
const HKH = (f) => handPos(f, FR, 0.5, 1.25, -1.0);          // la main qui tient la cuillère (accroche)
const IMPACT_AT = (f) => { const h = HKH(f); return [h[0], h[2]]; };

// ---------- l'étang : eau (fx3d) ----------
const PONDSEA = { within: { c: POND.c, rx: POND.rx + 0.4, rz: POND.rz + 0.4 }, y: POND.y, size: 52, col: '#3f98ae', deep: '#1f5a7a', foam: '#f2fafc', foamAmt: 0.12, oil: '#ffd04a' };
export const envAt = (f) => {
  const l = locAt(f), S = shotAt(f), o = { motes: 0.05, wind: [5, 0] };   // peu de particules : l'image reste nette (référence)
  if (l === 'voilier') {
    const sx = shipX(f) - 7.2, n = Math.round(ramp(f, 630, 690) * 16), calmz = [];
    for (let i = 0; i < n; i++) { const age = i * 45, x = shipX(f - age) - 7.6, r = 1.5 + i * 0.05; if (f - age >= 600) calmz.push({ at: [x, SHIP_Z], r, soft: 0.8 }); }
    if (f >= 779) { const k = ramp(f, 779, 854); calmz.push({ at: [sx - 1.5 - 4 * k, SHIP_Z], r: 0.5 + 3.5 * k, soft: 1.0 }); }
    o.sea = { y: -0.7, size: 70, amp: 0.55, chop: 1.0, col: '#2f9ab4', deep: '#1d5f80', foam: '#f2fbff', foamAmt: 0.9, calm: calmz, oil: f >= 779 ? '#f0b830' : undefined };
    if (f >= 779 && f < 854) { const c = COOK(f); o.spray = [{ at: [shipX(f) - 7.6, -0.3, SHIP_Z], f0: 800, n: 40, power: 2.2, col: '#f4c040' }]; }
    return o;
  }
  if (l === 'canot') {
    const k = ramp(f, 2078, 2110);
    o.sea = { y: -0.9, size: 70, amp: 0.95, chop: 1.3, col: '#2f7a9a', deep: '#173f5e', foam: '#f2fbff', foamAmt: 1.3, oil: '#a8dcd4', calm: [{ at: [LB[0] - 0.4, LB[2]], r: 4.6, soft: 1.6, left: 0.05 }] };
    o.wind = [8, 0]; o.motes = 0;
    return o;
  }
  if (l === 'nappe') return { motes: 0.4 };
  // ----- l'étang -----
  const t = f >= 2172 ? f - 2172 : f, amp = 0.32;
  let sea = { ...PONDSEA, amp, chop: 1, calm: [] };
  if (f < 140 || f >= 2172) { sea = { ...sea, size: 40, amp: 0.4, chop: 1.4, calm: [{ at: IMPACT_AT(f), r: hookR(t), soft: 0.7 }] }; }
  else if (f >= 1325 && f < 1783) {
    const id = S.id;
    if (id === 'tuvois' || id === 'lisse' || id === 'prise') sea.calm = [{ at: [-4, -8], r: 16, soft: 1.5 }];
    else if (id === 'accroche') sea.calm = [{ at: [-3.4, -7.6], r: 3.4, soft: 0.5 }];
    if (id === 'tuvois' || id === 'lisse' || id === 'accroche' || id === 'prise') sea.oil = undefined;
    else if (id === 'grossissent') { sea.amp = lerp(0.12, 0.85, ramp(f, 1549, 1600)); sea.chop = lerp(0.3, 1.2, ramp(f, 1549, 1600)); }
    else if (id === 'film') sea.calm = [{ at: POUR, r: 0.4 + 7 * E.easeOut(ramp(f, 1605, 1715)), soft: 0.9 }];
  } else if (calmR(f) > 0.01) sea.calm = [{ at: POUR, r: calmR(f), soft: 1.3 }];
  if (f >= 940 && sea.oil) sea.oil = '#a8dcd4';   // film étendu : reflet clair, l'eau reste de l'eau (l'or brunissait tout l'étang sous la lumière dorée)
  if (S.id === 'chapeau' && f >= 1976) o.spray = [{ at: [SV1_END[0] - 0.3, POND.y, SV1_END[2] - 1.1], f0: 1976, n: 60, power: 2.4, col: '#fff2c8' }];
  o.sea = sea;
  return o;
};

// ---------- monde animé ----------
const rightAt = (f) => { const c = camAt(f), d = [c.look[0] - c.pos[0], c.look[2] - c.pos[2]], n = Math.hypot(...d) || 1; return [-d[1] / n, d[0] / n]; };   // droite écran, en x/z monde
const handPos = (f, pos, dx, dy, dz = 0) => { const r = rightAt(f); return [pos[0] + r[0] * dx, pos[1] + dy, pos[2] + r[1] * dx + dz]; };
const tipHat = (f) => f >= 1306;   // le chapeau est sur la tête (sauf pendant le pari et après la chute)
export const worldAt = (f) => {
  const l = locAt(f), S = shotAt(f), W = { wind: l === 'etang' ? 1 : 0.4 };
  const t = f >= 2172 ? f - 2172 : f;
  if (l === 'etang') {
    // cuillère + filet d'huile (accroche et boucle)
    if (f < 140 || f >= 2172) {
      const h = HKH(f);
      if (t < 88) { W.spoon = [h[0], h[1] + 0.04, h[2], 0.5 + 0.1 * Math.sin(t * 0.2), 0]; W.oilStream = t < 80 ? [h[0], h[1] - 0.02, h[2], POND.y] : null; }
    }
    // Franklin verse la fiole du côté du vent (854 -> 960)
    if (f >= 854 && f < 960) { const hp = handPos(f, FR, -1.0, 1.55); W.oilStream = [hp[0] - 0.1, hp[1], hp[2] - 0.2, POND.y]; if (f > 940) W.oilStream = null; }
    // lignes de vent (explication)
    if (f >= 1325 && f < 1783) {
      const id = S.id, base = { x0: -10, x1: 12, z0: -11, z1: -4.2, n: 9, v: 0.16, y: POND.y };
      if (id === 'tuvois') W.wlines = { ...base, calm: [{ at: [-4, -8], r: 16, soft: 1.5 }], amp: 0.5, v: 0.2 };
      else if (id === 'lisse') W.wlines = { ...base, x0: -6, x1: 6, z0: -8.2, z1: -6.2, n: 5, calm: [{ at: [-4, -8], r: 16, soft: 1.5 }], amp: 0.5, v: 0.14 };
      else if (id === 'accroche') W.wlines = { ...base, x0: -6, x1: 5, z0: -8.6, z1: -6.6, n: 5, calm: [{ at: [-3.4, -7.6], r: 3.4, soft: 0.5 }], amp: 0.5, chop: 1, v: 0.12 };
      else if (id === 'grossissent') W.wlines = { ...base, x0: -8, x1: 8, z0: -9, z1: -5, n: 6, amp: lerp(0.12, 0.85, ramp(f, 1549, 1600)), chop: 1, v: 0.15 };
      else if (id === 'film') W.wlines = { ...base, x0: -7, x1: 8, z0: -9, z1: -3.5, n: 7, calm: [{ at: POUR, r: 0.4 + 7 * E.easeOut(ramp(f, 1605, 1715)), soft: 0.9 }], amp: 0.5, chop: 1, v: 0.14 };
      else if (id === 'prise') W.wlines = { ...base, x0: -6, x1: 6, z0: -8, z1: -6, n: 5, calm: [{ at: [-4, -8], r: 16, soft: 1.5 }], amp: 0.5, v: f < 1767 ? 0.1 : 0.32 };
    }
    // chapeau : en pari (main), puis qui tombe
    if (f >= 1243 && f < 1306) { const hp = handPos(f, SV1, 0.62, 1.55 + 0.04 * Math.sin(f * 0.4)); W.hat = [hp[0], hp[1], hp[2], 0.3, 0.2]; }
    if (f >= 1957) {
      const t0 = 1957, tt = (f - t0) / 30, h0 = HEAD(1.0, { legs: 1.12 }) + JY + 0.72, g = 6.5, y = h0 - 0.5 * g * tt * tt, yw = POND.y + 0.06;
      const x = SV1_END[0] - 0.3 - 0.2 * Math.min(tt, 0.7), z = SV1_END[2] - 0.2 - 1.1 * Math.min(1, tt / 0.7);
      if (y > yw) W.hat = [x, y, z, 0.4 * Math.min(tt, 1) * 2, 0.5 * tt]; else W.hat = [x, yw + 0.02 * Math.sin((f - t0) * 0.15), z, 0.05 * Math.sin((f - t0) * 0.1), 0.02];
    }
  }
  if (l === 'voilier') {
    W.ship = { x: shipX(f), z: SHIP_Z, y: shipY(f) }; W.seaAmp = 0.55;
    if (f >= 779 && f < 854) { const k = ramp(f, 800, 812); W.oilStream = k > 0 && f < 836 ? [shipX(f) - 7.7, shipY(f) + 2.55, SHIP_Z + 0.3, -0.55] : null; }
  }
  if (l === 'nappe') { const k = ramp(f, 1490, 1545); W.cloth = { fx: lerp(-0.55, 0.12, E.easeOut(k)), a: ramp(f, 1492, 1520) }; W.finger = [200 + lerp(-0.55, 0.12, E.easeOut(k)) - 0.04, 0.9, -2.3 + 0.02]; }
  if (l === 'canot') { W.lifeboat = { x: LB[0], z: LB[2], y: LB[1] + 0.12 * Math.sin(f * 0.11) }; W.lbWater = -0.9; }
  W.lampes = 1;
  return W;
};

// ---------- caméras ----------
const FA = (at, o = {}) => frameOn(at, { s: 1, ...o });
const FRX = { head: 1.05 }, SVX = { legs: 1.12 };
const CAMS = [
  { f: 0, pos: [1.0, 1.9, -10.9], look: [0.0, 0.75, -6.3], fov: 46, dist: 4.8 },                                                // accroche : la cuillère, le filet d'or, l'eau agitée qui se calme en cercle
  { f: 76, pos: [2.8, 2.6, -11.6], look: [0.0, 0.1, -6.6], fov: 46, dist: 6.4, move: 16 },                                      // le cercle lisse s'élargit
  { f: 140, pos: [0.5, 2.2, 7.5], look: [0, 1.4, -8.5], fov: 52, dist: 16, move: 14, cut: true },                               // le décor : l'étang entier, les arbres qui plient
  { f: 190, pos: [-3.5, 1.5, 1.0], look: [-0.2, 1.3, -6.0], fov: 46, dist: 7.5, move: 16 },
  { f: 224, ...FA(FR, { headW: 0.36, yaw: 10, low: 8, ...FRX }), move: 8 },                                                     // Franklin et sa fiole
  { f: 297, pos: [-3.5, 6.0, 6.5], look: [0.5, 0.0, -8.5], fov: 54, dist: 14, move: 16 },                                       // deux mille mètres carrés d'eau
  { f: 380, ...frameTwo(SV1, SV2, { headW: 0.26, yaw: -6, low: 6, ...SVX }), move: 10 },                                        // les savants ricanent
  { f: 418, ...FA(SV1, { headW: 0.42, yaw: -14, low: 10, ...SVX }), move: 8, punch: [440] },                                    // « Une cuillère contre la mer ? »
  { f: 464, ...FA(SV1, { headW: 0.6, yaw: -8, low: 6, frameY: 0.42, ...SVX }), move: 6, punch: [478, 500] },                    // très gros plan : « n'importe quoi ! »
  { f: 521, ...FA(FR, { headW: 0.4, yaw: 14, low: 4, ...FRX }), move: 8 },                                                      // Franklin ne répond pas
  { f: 597, ...FA(FR, { headW: 0.5, yaw: 8, low: 0, ...FRX, frameY: 0.4 }), move: 10 },                                         // il se souvient
  { f: 854, ...FA([-0.1, JY, -5.2], { headW: 0.34, yaw: 24, low: 6, ...FRX }), cut: true },                                      // il verse du côté du vent
  { f: 923, pos: [3.4, 1.0, -9.8], look: [-2.2, -0.2, -5.8], fov: 50, dist: 6.5, move: 14 },                                      // le voile avance sur l'eau
  { f: 1006, ...FA(SV1, { headW: 0.4, yaw: -12, low: 10, dutch: 3, ...SVX }), cut: true, punch: [1038] },                         // les savants rient plus fort
  { f: 1083, pos: [-6.0, 0.9, -4.6], look: [-2.2, -0.3, -6.6], fov: 44, dist: 4.6, move: 12 },                                  // les rides disparaissent
  { f: 1175, pos: [-8.5, 3.6, -1.0], look: [3, -0.2, -9.5], fov: 50, dist: 13, move: 18 },                                      // le calme gagne l'étang
  { f: 1243, ...FA(SV1, { headW: 0.4, yaw: -10, low: 10, dutch: 4, ...SVX }), move: 14, punch: [1262] },                         // un savant parie son chapeau
  // explication (bleu)
  { f: 1325, pos: [-4, 4.5, 7.5], look: [1, -0.1, -8.5], fov: 50, dist: 16, cut: true },                                       // « Tu vois, » : le vent sur l'étang
  { f: 1372, pos: [-6.0, 0.6, -6.2], look: [-1.5, -0.2, -8.0], fov: 42, dist: 5, move: 14 },                                  // eau lisse, le vent file dessus
  { f: 1427, pos: [2.2, 0.5, -9.2], look: [-2.2, -0.1, -7.6], fov: 42, dist: 4.8, cut: true },                                   // il lui faut des rides pour s'accrocher
  { f: 1485, pos: [200.05, 1.28, -1.0], look: [200.0, 0.9, -2.3], fov: 34, dist: 1.5, cut: true },                              // la nappe froissée, le doigt
  { f: 1549, pos: [-7.0, 0.45, -6.8], look: [2, -0.1, -9.0], fov: 44, dist: 9, cut: true },                                    // les rides grossissent
  { f: 1605, pos: [-1.5, 8.5, 0.0], look: [-1.5, -0.3, -6.5], fov: 50, dist: 9, move: 14 },                                    // le film étouffe les rides (vue d'en haut)
  { f: 1731, pos: [-6.0, 0.5, -6.8], look: [-1.5, -0.2, -8.2], fov: 40, dist: 5, move: 14 },                                   // sans prise, le vent glisse
  // résultat (doré)
  { f: 1783, pos: [-3.5, 0.8, -4.0], look: [9, 0.2, -10.5], fov: 54, dist: 12, cut: true },                                      // le calme atteint l'autre rive
  { f: 1830, pos: [2.5, 1.0, -5.0], look: [10.5, 0.4, -12], fov: 50, dist: 10, move: 16 },
  { f: 1875, ...FA(SV1_END, { headW: 0.42, yaw: 42, low: 4, tilt: 0, ...SVX }), move: 8 },                                       // le savant se penche
  { f: 1910, ...FA(SV1_END, { headW: 0.62, yaw: 30, low: 2, frameY: 0.4, ...SVX }), move: 6, punch: [1926] },                    // bouche ouverte
  { f: 1957, pos: [SV1_END[0] + 3.2, 1.4, SV1_END[2] + 1.0], look: [SV1_END[0] - 0.3, 0.7, SV1_END[2] - 1.0], fov: 46, dist: 3.8, move: 8 },   // le chapeau tombe dans l'eau
  { f: 1990, ...FA(SV1_END, { headW: 0.36, yaw: 36, low: 8, ...SVX }), move: 10 },
  { f: 2031, ...FA(FR2, { headW: 0.42, yaw: 16, low: 12, ...FRX }), move: 8, punch: [2034] },                                     // les marins avaient raison
  { f: 2078, pos: [LB[0] + 9, 4.5, LB[2] + 14], look: [LB[0], 0.3, LB[2]], fov: 46, dist: 17, cut: true },                       // le canot, la mer en furie, un rond calme
  { f: 2116, pos: [LB[0] - 5.6, 1.8, LB[2] + 4.6], look: [LB[0] - 3.4, 0.2, LB[2] + 1.2], fov: 44, dist: 5.5, move: 16 },                // le sac d'huile
  { f: 2172, pos: [1.0, 1.9, -10.9], look: [0.0, 0.75, -6.3], fov: 46, dist: 4.8, move: 6 },                                   // la boucle : l'accroche
];
// caméras du souvenir : coordonnées relatives au voilier (il avance, la caméra l'accompagne)
const SHC = [
  { f: 612, pos: [3, 5.5, 30], look: [2, 2.5, 0], fov: 46, dist: 30 },                    // le voilier (large)
  { f: 641, pos: [-9.5, 3.4, 8.5], look: [-6.5, 2.0, 0], fov: 46, dist: 11, cut: true },  // derrière le navire
  { f: 685, pos: [-14, 3.2, 8], look: [-6.5, 1.2, 0], fov: 50, dist: 11, move: 14 },   // la poupe à droite, le sillage lisse à gauche         // le sillage lisse
  { f: 728, pos: [-13, 1.3, 6.2], look: [-7.0, 0.9, 0], fov: 48, dist: 8.7, move: 14 },  // comme repassé
  { f: 779, pos: [-4.2, 3.7, 7.2], look: [-5.6, 3.55, 0], fov: 40, dist: 7.3, move: 14 }, // le cuisinier
];
const shipCam = (f) => { const c = calm(SHC, f), sx = shipX(f); return { ...c, pos: [c.pos[0] + sx, c.pos[1], c.pos[2] + SHIP_Z], look: [c.look[0] + sx, c.look[1], c.look[2] + SHIP_Z] }; };
const baseCam = (f) => (f >= 612 && f < 854 ? shipCam(f) : calm(CAMS, f));
const TR = [{ a: 140, type: 'push' }, { a: 612, type: 'whip', dir: 1 }, { a: 641, type: 'push' }, { a: 1006, type: 'push' }, { a: 1427, type: 'push' }, { a: 854, type: 'whip', dir: -1 }, { a: 1325, type: 'push' }, { a: 1485, type: 'push' }, { a: 1549, type: 'push' }, { a: 1783, type: 'rise' }, { a: 2078, type: 'whip', dir: 1 }, { a: 2172, type: 'whip', dir: -1 }];
export const camAt = (f) => {
  const T = TR.find((t) => f >= t.a - 6 && f < t.a + 6);
  let c = T ? transition(T.type, baseCam(T.a - 7), baseCam(T.a + 6), f, T.a - 6, 12, { dir: T.dir || 1 }) : baseCam(f);
  c = shake(shake(c, f, 1976, 0.04, 8), f, 2095, 0.05, 14);
  const fl = f >= 1325 && f < 1332 ? 0.5 * (1 - ramp(f, 1325, 1332)) : 0;
  return fl > 0 ? { ...c, flash: fl } : c;
};
const FGF = { fiole: 'flask', verse: 'flask' };
export const dofAt = (f) => { const C = camAt(f), d = C.dist ?? 5, id = shotAt(f).id; return { focus: d, cinf: id === 'decor' || id === 'veut' || id === 'bateau' || id === 'canot' || id === 'rive' ? 0 : id === 'hook' ? 1 : (d < 5 ? 3 : d < 9 ? 1.5 : 0.5), ...(FGF[id] ? { near: 3 } : {}) }; };

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.fra = { tunic: '#2f66b8', skin: '#f0c8a0', hair: '#dcd8d2', mop: 'mop', glasses: true, brows: '#a8a49e', lapels: true, buttons: true, cuffs: '#f4f1ea', stout: true, head: 1.05, belt: '#d8aa38' };
  O.sv1 = { tunic: '#c8312c', skin: '#f6dcc2', hat: 'bicorne', cocarde: false, hatCol: '#241c22', brows: '#6a5a50', moustache: '#6a5a50', thin: true, legs: 1.12, lapels: true, buttons: true, cuffs: '#ffffff', plume: '#ffffff', pattern: 'stripes', patternCol: '#e0605a', medals: 2 };
  O.sv1n = { ...O.sv1, hat: undefined, plume: undefined, hair: '#f1ede6', mop: 'quiff' };
  O.sv2 = { tunic: '#e0a020', skin: '#d9a074', hat: 'bicorne', cocarde: false, hatCol: '#6a4a2a', stout: true, buttons: true, cuffs: '#ffffff', brows: '#3a2a1a', lapels: true };
  O.cook = { tunic: '#f4f1ea', apron: '#ffffff', hat: 'toque', hatCol: '#ffffff', skin: '#e8b48a', moustache: '#3a2a1a', brows: '#3a2a1a', stout: true, buttons: true };
  O.mar1 = { tunic: '#3a62a8', skin: '#d9a074', cap: '#c8312c', pattern: 'stripes', patternCol: '#f4f1ea', brows: '#3a2a1a' };
  O.mar2 = { tunic: '#f4f1ea', skin: '#f0c8a0', hair: '#7a4a22', mop: 'spiky', pattern: 'vstripes', patternCol: '#3a62a8', brows: '#5a3a22' };
  O.sau1 = { tunic: '#f2c230', skin: '#e8b48a', hat: 'bonnet', hatCol: '#f2c230', beard: '#8a8680', brows: '#8a8680', stout: true, belt: true };
  O.sau2 = { tunic: '#f2c230', skin: '#c58e66', hat: 'bonnet', hatCol: '#f2c230', moustache: '#3a2a1a', brows: '#3a2a1a', thin: true };
  O.sau3 = { tunic: '#e8742a', skin: '#f0c8a0', hat: 'bonnet', hatCol: '#e8742a', brows: '#6a4a2a' };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), tilt: q(I.tilt, 0), headTilt: q(I.headTilt, 0), ...o }; };
const at_ = (tl, f, d = 'neutral') => tl.reduce((a, [k, e]) => (f >= k ? e : a), d);
const EXN = [[0, 'determined'], [224, 'proud'], [297, 'determined'], [380, 'deadpan'], [521, 'stubborn'], [597, 'squint'], [854, 'determined'], [1006, 'stubborn'], [1175, 'determined'], [1783, 'grin'], [2031, 'proud']];
const EXC = [[0, 'smug'], [380, 'laugh'], [418, 'smug'], [464, 'laugh'], [521, 'smug'], [1006, 'laugh'], [1083, 'squint'], [1135, 'nervous'], [1243, 'sly'], [1306, 'smug'], [1783, 'nervous'], [1875, 'squint'], [1910, 'shock'], [1957, 'shock'], [1990, 'dazed']];
const EXB = [[0, 'smile'], [380, 'laugh'], [464, 'grin'], [1006, 'laugh'], [1083, 'squint'], [1175, 'nervous'], [1783, 'shock']];
export const actorsAt = (f, T) => {
  const S = shotAt(f), l = locAt(f), out = [], step = q((f * 0.08) % 1, 2);
  const push = (who, seed, o, pos, ex = {}) => out.push(R_(T, who, life(f, seed, o), pos, ex));
  const camF = camAt(f), t = f >= 2172 ? f - 2172 : f;
  if (l === 'etang') {
    // ----- Franklin -----
    const pouring = f >= 854 && f < 960, frank = f < 140 || f >= 2172;
    let o = { expr: at_(EXN, f), L: 'hip', R: 'hip', look: 0.2, ...FRX };
    if (frank) o = { ...o, expr: 'determined', L: 'hip', R: 'reach', holdR: undefined, look: -0.7, headTilt: -3 };
    else if (f >= 224 && f < 380) o = { ...o, ...posesAt([[224, 'hip', 'show'], [297, 'hip', 'hip'], [330, 'up', 'up']], f), holdR: f < 297 ? 'flask' : undefined, holdL: undefined, look: f < 297 ? 0 : 0.6, headTilt: 3 };
    else if (f >= 380 && f < 597) o = { ...o, L: 'hip', R: 'hang', holdR: undefined, look: f < 521 ? 0.8 : 0.1 };
    else if (f >= 597 && f < 612) o = { ...o, L: 'chin', R: 'hip', look: -0.5, expr: 'squint' };
    else if (pouring) o = { ...o, ...posesAt([[854, 'hip', 'reach'], [900, 'hip', 'lift']], f), holdR: 'flask', look: -0.9, expr: 'determined' };
    else if (f >= 960 && f < 1325) o = { ...o, L: 'hip', R: 'hip', holdR: undefined, look: 0.7, expr: f >= 1175 ? 'determined' : 'stubborn' };
    else if (f >= 1783) o = { ...o, L: 'hip', R: f >= 2031 ? 'show' : 'hip', holdR: f >= 2031 ? 'flask' : undefined, look: f < 2031 ? 0.7 : 0.3, expr: at_(EXN, f) };
    const frPos = f >= 1783 && f < 2172 ? FR2 : FR;
    if (!(l !== 'etang') && !(f >= 1325 && f < 1783) && !(f >= 597 && f < 612 && false)) push('fra', 5, o, frPos, { s: 1.0 });
    // ----- le moqueur (SV1) -----
    if (!frank && !(f >= 1325 && f < 1783)) {
      const nohat = (f >= 1243 && f < 1306) || f >= 1957, ex = at_(EXC, f);
      let o1 = { expr: ex, L: 'hip', R: 'hip', look: -0.7 };
      if (ex === 'laugh') o1 = { ...o1, L: 'belly', R: 'point' };
      if (f >= 380 && f < 418) o1 = { ...o1, ...posesAt([[380, 'belly', 'belly']], f) };
      if (f >= 1006 && f < 1083) o1 = { ...o1, L: 'belly', R: 'point', look: -0.8 };
      if (f >= 1083 && f < 1243) o1 = { ...o1, L: 'cross', R: 'cross', look: -0.6 };
      if (f >= 1243 && f < 1306) o1 = { ...o1, L: 'hip', R: 'show', look: 0.1, headTilt: -4 };
      if (f >= 1783 && f < 1875) o1 = { ...o1, L: 'cross', R: 'cross', look: -0.7, expr: 'nervous' };
      if (f >= 1875 && f < 1957) o1 = { ...o1, L: 'reach', R: 'hip', look: -0.2, tilt: q(0.22 * ramp(f, 1875, 1900), 2), expr: f < 1910 ? 'squint' : 'shock', headTilt: q(10 * ramp(f, 1875, 1900), 0) };
      if (f >= 1957) o1 = { ...o1, L: 'head', R: 'head', wv: q(f * 0.4, 1), tilt: q(0.22 * (1 - ramp(f, 1957, 1990)), 2), expr: f < 1990 ? 'shock' : 'dazed' };
      const pos = f >= 1783 ? SV1_END : SV1;
      push(nohat ? 'sv1n' : 'sv1', 14, o1, pos, { s: 1.0, ...(f >= 1990 ? tremble(f, 0.005, 3) : {}) });
    }
    // ----- le savant jaune (SV2) -----
    if (!frank && !(f >= 1325 && f < 1783) && f >= 380) {
      const ex = at_(EXB, f);
      let o2 = { expr: ex, L: 'hip', R: 'hip', look: 0.6 };
      if (ex === 'laugh') o2 = { ...o2, L: 'belly', R: 'hip' };
      if (f >= 1783) o2 = { ...o2, L: 'head', R: 'hip', look: 0.5 };
      push('sv2', 22, o2, f >= 1783 ? [SV2[0] - 0.3, JY, SV2[2] + 0.2] : SV2, { s: 1.0 });
    }
  }
  if (l === 'voilier') {
    const c = COOK(f), sy = shipY(f), sx = shipX(f), pour = f >= 800 && f < 836;
    let o = { expr: f < 779 ? 'determined' : f < 800 ? 'smile' : 'grin', L: 'hip', R: 'hip', look: -0.5, holdR: undefined };
    if (f >= 779) o = { ...o, ...posesAt([[779, 'carry', 'carry'], [800, 'lift', 'lift'], [836, 'hip', 'hip']], f), holdR: f < 836 ? 'mug' : undefined, look: -0.8, ...(pour ? tremble(f, 0.01, 2) : {}) };
    push('cook', 33, o, c, { s: 1.0, marks: false });
    push('mar1', 34, { expr: 'determined', L: 'up', R: 'up', look: 0.3, wv: q(f * 0.2, 1) }, [sx - 1.0, sy + 1.2, SHIP_Z + 0.5], { s: 0.95, marks: false });
    push('mar2', 35, { expr: 'smile', L: 'point', R: 'hip', look: 0.5 }, [sx + 4.2, sy + 1.2, SHIP_Z + 0.3], { s: 0.95, marks: false });
  }
  if (l === 'canot') {
    const y = LB[1] + 0.12 * Math.sin(f * 0.11) + 0.6;
    push('sau1', 41, { expr: f < 2116 ? 'shock' : 'proud', L: 'up', R: 'hip', look: 0.4 }, [LB[0] + 1.6, y, LB[2] + 0.1], { s: 0.95 });
    push('sau2', 42, { expr: 'nervous', L: 'hip', R: 'head', look: 0.6 }, [LB[0] - 0.4, y, LB[2] + 0.1], { s: 0.95 });
    push('sau3', 43, { expr: f < 2116 ? 'shock' : 'grin', L: 'reach', R: 'hip', look: -0.8 }, [LB[0] - 2.2, y, LB[2] + 0.3], { s: 0.95 });
  }
  if (FGF[S.id]) out.push(fgCard(camF, T.fgProp(FGF[S.id], { seed: 2 }), { key: 'fg' + S.id, side: 1, dist: 1.15, drop: 0.6, s: 0.5 }));
  return out;
};
export const fxAt = () => [];
