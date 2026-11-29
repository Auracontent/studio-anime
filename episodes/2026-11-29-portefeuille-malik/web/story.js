// « Malik et le portefeuille » (fiction du quotidien) — 53,7 s, 30 fps, 1612 images. Cadres calés sur phrases.json (whisper).
// Bus (intérieur, x = 0) : paroi du fond z = -1.75, banquettes z = -1.35, Malik [-0.2, 0, -0.2], Roger (vieux monsieur) à gauche, poste de conduite x = +5.
// Rue (x = 100, library/bus.js) : route z -4..0.3, trottoir z 0.3..3.2 (y = 0.12), boutiques z = 3.5, arrêt en x = 100, maison de Malik en x = 165.
// Héros : Malik (11 ans, sweat orange). Secondaire : monsieur Roger (veste moutarde). Figurants : deux passagers, le chauffeur.
import { M as E, camFromKeys, frameOn, frameTwo, clamp, lerp, ramp, idle, blinkAt, q, shake, hop, tremble, transition, follow, track, crane, fgCard } from '../motion.js';
import { mood, blendMood } from '../moods.js';
export const FPS = 30, TOTAL = 1612, DECK = 0;
const SX = 100, HX = SX + 65;
export const SHOTS = [
  { id: 'hook', a: 0, b: 73 },         // Ce portefeuille plein de billets tombe devant Malik,
  { id: 'perso', a: 74, b: 133 },      // et personne ne regarde.
  { id: 'velo', a: 134, b: 198 },      // Malik rêve d'un vélo depuis un an.
  { id: 'ici', a: 199, b: 277 },       // Ici, il y a de quoi en acheter deux.
  { id: 'roule', a: 278, b: 310 },     // Le bus roule.
  { id: 'sac', a: 311, b: 375 },       // Il glisse le portefeuille dans son sac.
  { id: 'coeur', a: 376, b: 444 },     // Son cœur cogne plus fort que le moteur.
  { id: 'descend', a: 445, b: 503 },   // Il descend à son arrêt.
  { id: 'pas', a: 504, b: 596 },       // Un pas, deux pas, trois pas.
  { id: 'net', a: 597, b: 667 },       // Puis il s'arrête net sur le trottoir.
  { id: 'dans', a: 668, b: 742 },      // Dans le portefeuille, il y a une photo :
  { id: 'photo', a: 743, b: 811 },     // une petite fille, avec un gâteau d'anniversaire.
  { id: 'course', a: 812, b: 861 },    // Alors Malik se retourne et court derrière le bus.
  { id: 'vitre', a: 862, b: 903 },     // Il tape sur la vitre,
  { id: 'freine', a: 904, b: 946 },    // le chauffeur freine.
  { id: 'monte', a: 947, b: 1000 },    // Il monte, essoufflé,
  { id: 'tend', a: 1001, b: 1058 },    // et tend le portefeuille au vieux monsieur qui cherchait partout.
  { id: 'sauf', a: 1059, b: 1137 },    // Sauf que le vieux monsieur ne regarde même pas les billets.
  { id: 'serre', a: 1138, b: 1205 },   // Il serre la photo contre son cœur.
  { id: 'lendemain', a: 1206, b: 1233 },// Le lendemain,
  { id: 'velorouge', a: 1234, b: 1311 },// un vélo rouge attend devant chez Malik,
  { id: 'mot', a: 1312, b: 1354 },     // avec un mot : « Merci d'être redescendu. »
  { id: 'lourd', a: 1355, b: 1438 },   // Le plus lourd à porter, ce n'est pas un portefeuille.
  { id: 'rendu', a: 1439, b: 1486 },   // C'est ce qu'on n'a pas rendu.
  { id: 'retour', a: 1487, b: 1512 },  // (silence) retour dans le bus
  { id: 'tombe', a: 1513, b: 1564 },   // La prochaine fois que quelque chose tombe devant toi,
  { id: 'ramasse', a: 1565, b: 1611 }, // ramasse-le.
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const inBus = (f) => f < 278 || (f >= 311 && f < 445) || (f >= 947 && f < 1206) || f >= 1487;

// ---------- lumière : jour chaud (accroche) -> froid (le doute sur le trottoir) -> doré (la photo, le merci) -> matin -> jour ----------
const JOUR = mood('jour', { exposure: 1.25, gamma: 1.1 });
const FROID = mood('froid', { exposure: 1.2, gamma: 1.12 });
const DORE = mood('dore', { exposure: 1.3, gamma: 1.15 });
const MATIN = mood('matin', { exposure: 1.4, gamma: 1.2 });
export const lightFor = (S, f) => {
  if (f < 445) return JOUR;
  if (f < 668) return blendMood(JOUR, FROID, ramp(f, 445, 520));
  if (f < 812) return blendMood(FROID, DORE, ramp(f, 668, 700));
  if (f < 947) return blendMood(DORE, JOUR, ramp(f, 812, 840));
  if (f < 1059) return JOUR;
  if (f < 1206) return blendMood(JOUR, DORE, ramp(f, 1059, 1085));
  if (f < 1487) return blendMood(DORE, MATIN, ramp(f, 1206, 1240));
  return blendMood(MATIN, JOUR, ramp(f, 1487, 1520));
};
const TINT = (f) => (f >= 445 && f < 668 ? '#dfe8ff' : f >= 1059 && f < 1206 ? '#ffe2b8' : '#fff1dc');

// ---------- positions ----------
const MI = [-0.2, 0, -0.2];            // Malik dans le bus
const W0 = [-0.6, 0, 0.3];             // où tombe le portefeuille
const W2 = [-0.05, 0, 0.9];            // où il retombe à la fin
const GY = 0.12;                        // hauteur du trottoir
const walletY = (f) => { if (f < 13) { const t = f / 13; return 1.15 * (1 - t * t) + 0.017; } if (f < 20) { const t = (f - 13) / 7; return 0.017 + 0.14 * 4 * t * (1 - t); } return 0.017; };
// vitesse du paysage derrière les fenêtres : le bus roule, puis attend au feu (images 134-277), puis repart
const spd = (f) => (f < 20 ? 0.05 : f < 134 ? 0.05 * (1 - ramp(f, 100, 134)) : f < 277 ? 0.008 : f < 311 ? 0 : f < 445 ? 0.06 * ramp(f, 311, 330) * (1 - ramp(f, 420, 444)) : 0);
const CUM = (() => { const a = [0]; for (let f = 1; f <= TOTAL; f++) a.push(a[f - 1] + spd(f)); return a; })();
const OFF0 = 3.2 - 1.72 - CUM[150];
const busExtAt = (f) => {
  // bus de la rue : avance sur la route (au passage 278-310), à l'arrêt, repart, attend au feu, rattrapé, freine
  if (f >= 278 && f < 311) return { x: SX - 22 + (f - 278) * 0.42, brake: 0, door: 0, pitch: 0 };
  if (f >= 445 && f < 812) { const t = Math.max(0, f - 520), v = Math.min(0.3, t * 0.006), x = t < 50 ? 0.003 * t * t : 7.5 + (t - 50) * 0.3; const s = E.smooth(ramp(f, 520, 640)); return { x: SX + (f < 520 ? 0 : 5 * s + 0 * x), brake: f > 520 && f < 540 || f >= 620 && f < 650 ? 1 : 0, door: f < 520 ? 1 : 0, pitch: f >= 620 && f < 650 ? -0.015 : 0 }; }
  if (f >= 812 && f < 904) return { x: SX + 5 + 3 * Math.pow(ramp(f, 812, 904), 1.4), brake: 0, door: 0, pitch: 0 };
  if (f >= 904 && f < 1010) { const k = ramp(f, 904, 922); return { x: SX + 8 + 0.8 * E.easeOut(k), brake: 1, door: f < 930 ? 0 : ramp(f, 930, 945), pitch: f < 922 ? -0.05 * Math.sin(k * Math.PI) : 0 }; }
  if (f >= 1010 && f < 1206) return { x: SX + 8.8, brake: 0, door: 1, pitch: 0 };
  if (f >= 1355 && f < 1487) { const k = f - 1355; return { x: HX - 40 + k * 0.5, brake: 0, door: 0, pitch: 0 }; }
  return null;
};
const malikExt = (f) => {
  if (f < 445) return null;
  if (f < 504) { const k = ramp(f, 445, 490); return { pos: [SX + 3.2 - 1.3 * E.smooth(k), GY + 0.22 * (1 - E.smooth(ramp(f, 452, 466))), 0.9], mode: f < 466 ? 'step' : 'walk', step: q((f * 0.08) % 1, 2) }; }
  if (f < 597) { const L = [[504, 512, 0], [527, 538, 1], [562, 574, 2]]; let x = SX + 1.9, walking = false, step = 0;
    L.forEach(([a, b, i]) => { const k = clamp((f - a) / (b - a)); x = Math.min(x, SX + 1.9 - 0.6 * i - 0.6 * E.smooth(f >= a ? k : 0)); if (f >= a && f < b) { walking = true; step = q(k, 2); } if (f >= b) x = Math.min(x, SX + 1.9 - 0.6 * (i + 1)); });
    return { pos: [x, GY, 0.9], mode: walking ? 'walk' : 'hesite', step }; }
  if (f < 812) return { pos: [SX + 0.1, GY, 0.9], mode: f < 668 ? 'stop' : f < 695 ? 'wallet' : f < 743 ? 'photo' : 'pained' };
  if (f < 862) { const k = E.smooth(ramp(f, 812, 862)); const x = SX + 0.1 + (busExtAt(862).x + 2.9 - SX - 0.1) * k; return { pos: [x, GY, 0.9], mode: f < 824 ? 'turn' : 'run', step: q((f * 0.11) % 1, 2) }; }
  if (f < 904) { const b = busExtAt(f); return { pos: [b.x + 2.6, GY, 0.9], mode: 'knock', step: q((f * 0.1) % 1, 2) }; }
  if (f < 947) { const b = busExtAt(f); return { pos: [b.x + 2.9, GY, 0.9], mode: 'pant' }; }
  return null;
};
const bikeAt = (f) => {
  if (f >= 1206 && f < 1355) return { x: HX + 1.9, z: 2.2, ry: 0.35, rot: 0 };
  if (f >= 1355 && f < 1487) { const k = f - 1355, x = HX + 0.5 - k * 0.05; return { x: x - 0.9, z: 1.9, ry: Math.PI, rot: -k * 0.17 }; }
  return null;
};
const malikHome = (f) => {
  if (f >= 1206 && f < 1355) return { pos: [HX - 0.3, GY, 2.7], mode: f < 1276 ? 'hidden' : f < 1296 ? 'shock' : 'laugh' };
  if (f >= 1355 && f < 1487) { const k = f - 1355; return { pos: [HX + 0.5 - k * 0.05, GY, 2.4], mode: 'bike', step: q((k * 0.045) % 1, 2) }; }
  return null;
};
export const worldAt = (f) => {
  const W = { off: OFF0 + CUM[f], shake: inBus(f) && spd(f) > 0.03 ? 0.01 : 0, bag: f >= 311 && f < 445 ? 1 : 0, bus: busExtAt(f), shopBike: 1 };
  // portefeuille 3D : chute, ouvert au sol, ramassé, glissé dans le sac, retombe à la fin
  if (f < 226) { const rise = ramp(f, 203, 226), h = [-0.1, 0.9, -0.05]; W.wallet = { p: [lerp(W0[0], h[0], E.smooth(rise)), f < 13 ? walletY(f) : lerp(0.017, h[1], E.easeOut(rise)) + (f >= 20 ? 0 : 0), lerp(W0[2], h[2], E.smooth(rise))], ry: f < 13 ? f * 0.35 : 0.5, open: ramp(f, 8, 26) }; }
  else if (f >= 311 && f < 353) { const k = E.smooth(ramp(f, 316, 346)); W.wallet = { p: [lerp(0.12, 0.95, k), lerp(0.98, 0.85, k) + 0.12 * Math.sin(k * Math.PI), lerp(-0.1, -1.0, k)], ry: 0.5 + k * 0.6, open: 0.0 }; }
  else if (f >= 1513 && f < 1571) { const t = Math.max(0, f - 1513); W.wallet = { p: [W2[0], t < 14 ? 0.017 + 1.2 * (1 - Math.pow(t / 14, 2)) : 0.017, W2[2]], ry: t * 0.3, open: ramp(f, 1520, 1534) }; }
  if (f >= 12 && f < 206) W.bills = { o: [W0[0], 0.2, W0[2]], t: f - 12 };
  else if (f >= 1520 && f < 1571) W.bills = { o: [W2[0], 0.2, W2[2]], t: f - 1520 };
  const bk = bikeAt(f); if (bk) W.bikeRed = bk;
  W.note = f >= 1234 && f < 1355 ? 1 : 0;
  return W;
};

// ---------- caméras ----------
const R = (f, pos, look, fov = 40, e = {}) => ({ f, pos, look, fov, ...e });
const CR = (f, c, f0, n, from, to, fov = 42, ease = 'smooth') => crane(c, f, f0, n, { from, to, fov, ease });
const MH = { s: 0.88, head: 1.12 };
const K = (f, at, o = {}, e = {}) => ({ f, ...frameOn(at, { ...MH, ...o }), ...e });
const KR = (f, at, o = {}, e = {}) => ({ f, ...frameOn(at, { s: 1, ...o }), ...e });
const shift = (c, dx, dy = 0) => ({ ...c, pos: [c.pos[0] + dx, c.pos[1] + dy, c.pos[2]], look: [c.look[0] + dx, c.look[1] + dy, c.look[2]] });
const RG = [-1.3, 0, -0.3], RG2 = [-2.7, 0, -0.5];
const rogerBus = (f) => (f < 947 ? { pos: [f < 40 ? -1.0 : lerp(-1.0, -2.7, E.smooth(ramp(f, 40, 105))), 0, f < 40 ? -0.3 : -0.4], mode: f < 40 ? 'hold' : f < 105 ? 'away' : 'far' } : { pos: RG, mode: f < 1001 ? 'search' : f < 1030 ? 'see' : f < 1059 ? 'take' : f < 1138 ? 'ignore' : 'heart' });
const MBUS = (f) => { // Malik dans le bus
  if (f < 947) return { pos: MI, mode: f < 20 ? 'wait' : f < 134 ? 'shock' : f < 199 ? 'dream' : f < 226 ? 'reach' : f < 311 ? 'count' : f < 353 ? 'slip' : f < 445 ? 'scared' : 'x' };
  if (f < 1001) { const k = E.smooth(ramp(f, 947, 997)); return { pos: [lerp(3.6, -0.4, k), 0, lerp(-0.1, -0.2, k)], mode: 'enter', step: q((f * 0.09) % 1, 2) }; }
  if (f < 1206) return { pos: [-0.45, 0, -0.15], mode: f < 1059 ? 'give' : f < 1138 ? 'wait2' : 'smile' };
  if (f >= 1487) return { pos: [-0.35, 0, -0.35], mode: f < 1513 ? 'idle' : f < 1560 ? 'watch' : f < 1572 ? 'bend' : 'show' };
  return null;
};
const baseCam = (f) => {
  const S = shotAt(f);
  switch (S.id) {
    case 'hook': { if (f <= 26) { const y = walletY(f), wp = [W0[0], Math.max(0.1, y), W0[2]]; return { pos: [wp[0] + 0.14 - 0.05 * f / 26, wp[1] + 0.2, wp[2] + 0.74 - 0.1 * f / 26], look: [wp[0], wp[1] - 0.02, wp[2]], fov: 42, roll: 4 * (1 - f / 26) }; }
      const a = baseCam(26); return camFromKeys([{ f: 26, ...a }, R(52, [-0.2, 0.6, 1.9], [-0.5, 0.35, 0.3], 44), R(73, [0.5, 1.15, 3.6], [-0.35, 0.75, 0.0], 46, { roll: -2 })], f); }
    case 'perso': return camFromKeys([R(74, [0.3, 0.5, 3.4], [-0.5, 0.9, -0.2], 48, { roll: 3 }), R(108, [-0.8, 1.2, 6.5], [-2.0, 1.15, -0.4], 48), R(133, [-1.4, 1.3, 7.0], [-2.4, 1.2, -0.5], 46)], f);
    case 'velo': return camFromKeys([shift(K(134, MI, { headW: 0.26, yaw: -8, frameY: 0.42 }), 0.8), shift(K(198, MI, { headW: 0.3, yaw: 4, frameY: 0.42 }), 0.85)], f);
    case 'ici': return camFromKeys([K(199, MI, { headW: 0.34, yaw: 10, low: 6, frameY: 0.44 }), K(250, MI, { headW: 0.4, yaw: 0, low: 4, frameY: 0.44 }), shift(K(277, MI, { headW: 0.22, yaw: -6, low: 4, frameY: 0.42 }), 0.9)], f);
    case 'roule': return track((g) => [busExtAt(g)?.x ?? SX, 0, -1.7], f, [-1.5, 2.0, 8.4], { lag: 2, fov: 58, lookUp: 1.1 });
    case 'sac': return camFromKeys([shift(K(311, MI, { headW: 0.26, yaw: -4, frameY: 0.42 }), 0.35), shift(K(375, MI, { headW: 0.3, yaw: 6, frameY: 0.42 }), 0.35)], f);
    case 'coeur': return camFromKeys([K(376, MI, { headW: 0.34, yaw: -8, low: 10, frameY: 0.44, dutch: 4 }), K(444, MI, { headW: 0.44, yaw: 4, low: 6, frameY: 0.46, dutch: -4 })], f, { kicks: [14, 28, 42, 56].map((o) => ({ f: 376 + o, a: 0.01 })) });
    case 'descend': return camFromKeys([R(445, [SX + 5.0, 1.3, 5.0], [SX + 3.2, 1.0, 0.0], 46), K(480, [SX + 2.8, GY, 0.9], { headW: 0.24, yaw: -4, frameY: 0.42 }), K(503, [SX + 1.9, GY, 0.9], { headW: 0.28, yaw: 8, frameY: 0.44 })], f);
    case 'pas': return follow((g) => malikExt(g).pos, f, { ...MH, headW: 0.3, yaw: 22 - 40 * ramp(f, 504, 596), lag: 6, lead: 0.5, low: 8, frameY: 0.44 });
    case 'net': return camFromKeys([K(597, [SX + 0.1, GY, 0.9], { headW: 0.26, yaw: 28, low: 16, frameY: 0.44, dutch: 5 }), K(667, [SX + 0.1, GY, 0.9], { headW: 0.38, yaw: 8, low: 10, frameY: 0.46, dutch: 5 })], f);
    case 'dans': return camFromKeys([K(668, [SX + 0.1, GY, 0.9], { headW: 0.3, yaw: -6, low: 4, frameY: 0.44 }), K(742, [SX + 0.1, GY, 0.9], { headW: 0.42, yaw: 0, low: 2, frameY: 0.46 })], f);
    case 'photo': return camFromKeys([K(743, [SX + 0.1, GY, 0.9], { headW: 0.46, yaw: 4, frameY: 0.52 }), K(811, [SX + 0.1, GY, 0.9], { headW: 0.52, yaw: -2, frameY: 0.5 })], f);
    case 'course': return follow((g) => malikExt(g).pos, f, { ...MH, headW: 0.26, yaw: -22, lag: 5, lead: 1.4, frameY: 0.44, low: 6 });
    case 'vitre': return follow((g) => malikExt(g).pos, f, { ...MH, headW: 0.28, yaw: 14, lag: 4, lead: 0.4, frameY: 0.44 });
    case 'freine': return camFromKeys([R(904, [SX + 3.4, 1.0, -7.6], [SX + 8.0, 1.0, -1.7], 46), R(930, [SX + 9.0, 1.5, 7.5], [SX + 9.5, 1.0, -0.5], 50), K(946, [SX + 11.6, GY, 0.9], { headW: 0.3, yaw: 10, frameY: 0.44 })], f);
    case 'monte': return camFromKeys([R(947, [3.0, 1.4, 6.4], [3.6, 1.0, 0], 46), shift(K(975, [1.0, 0, -0.2], { headW: 0.2, yaw: 0, frameY: 0.42 }), 0), shift(frameTwo([-0.4, 0, -0.2], RG, { ...{}, headW: 0.26, yaw: 4, s: 0.95 }), 0, 0)].map((k, i) => (i === 2 ? { ...k, f: 1000 } : k)), f);
    case 'tend': return camFromKeys([{ f: 1001, ...frameTwo([-0.45, 0, -0.15], RG, { headW: 0.26, yaw: 6, low: 4, s: 0.95, frameY: 0.42 }) }, { f: 1058, ...frameTwo([-0.45, 0, -0.15], RG, { headW: 0.3, yaw: -4, low: 8, s: 0.95, frameY: 0.44 }) }], f);
    case 'sauf': return camFromKeys([KR(1059, RG, { headW: 0.3, yaw: 10, low: 14, frameY: 0.44 }), KR(1137, RG, { headW: 0.42, yaw: -4, low: 12, frameY: 0.46 })], f);
    case 'serre': return camFromKeys([{ f: 1138, ...frameTwo([-0.45, 0, -0.15], RG, { headW: 0.3, yaw: 0, low: 10, s: 0.95, frameY: 0.44 }) }, KR(1180, RG, { headW: 0.46, yaw: 4, low: 6, frameY: 0.46 }), KR(1205, RG, { headW: 0.4, yaw: -4, low: 6, frameY: 0.46 })], f);
    case 'lendemain': return CR(f, [HX, 0.5, 2.0], 1206, 28, { r: 8, h: 7, yaw: 200, lookUp: 1.5 }, { r: 6.5, h: 3.0, yaw: 188, lookUp: 1.4 }, 44, 'easeOut');
    case 'velorouge': return camFromKeys([R(1234, [HX + 1.2, 0.5, -3.0], [HX + 1.9, 0.7, 2.2], 44), K(1276, [HX - 0.3, GY, 2.7], { headW: 0.2, yaw: 180, frameY: 0.42 }), K(1311, [HX - 0.3, GY, 2.7], { headW: 0.3, yaw: 172, frameY: 0.44 })], f);
    case 'mot': return camFromKeys([R(1312, [HX + 2.0, 1.45, 1.1], [HX + 2.26, 1.2, 2.3], 46), R(1354, [HX + 2.3, 1.3, 1.5], [HX + 2.28, 1.2, 2.2], 40)], f);
    case 'lourd': return follow((g) => malikHome(g).pos, f, { ...MH, headW: 0.26, yaw: 180 - 20, lag: 6, lead: 1.0, frameY: 0.44, low: 6 });
    case 'rendu': return follow((g) => malikHome(g).pos, f, { ...MH, headW: 0.3, yaw: 200 - 30 * ramp(f, 1439, 1486), lag: 6, lead: 1.0, frameY: 0.46, low: 8 });
    case 'retour': return camFromKeys([R(1487, [-0.9, 1.0, 1.8], [-0.1, 0.6, 0.6], 44, { roll: -2 }), R(1512, [-0.2, 1.25, 0.95], [W2[0] - 0.05, 1.0, W2[2]], 42)], f);
    case 'tombe': return camFromKeys([R(1513, [-0.2, 1.25, 0.95], [W2[0] - 0.05, 1.0, W2[2]], 42), R(1536, [-0.05, 0.45, 2.1], [W2[0], 0.3, W2[2]], 42, { roll: 3 }), R(1564, [0.1, 0.6, 2.6], [-0.2, 0.7, 0.2], 44)], f);
    case 'ramasse': return camFromKeys([K(1565, [-0.35, 0, -0.35], { headW: 0.3, yaw: 6, low: 8, frameY: 0.46 }), K(1596, [-0.35, 0, -0.35], { headW: 0.34, yaw: 0, low: 6, frameY: 0.5 }), HOOK0()], f);
  }
  return HOOK0();
};
const HOOK0 = () => ({ f: 1611, ...baseCam(0) });
const TRN = ['whip', 'push', 'whip', 'rise', 'push', 'whip', 'drop', 'push'];
const TR = [];
SHOTS.forEach((s, i) => { if (i === 0) return; const p = SHOTS[i - 1]; if (s.b - s.a < 20 || p.b - p.a < 20) return; const big = [278, 311, 445, 947, 1206, 1487].includes(s.a);
  TR.push({ a: s.a, type: big ? (s.a === 1206 || s.a === 1487 ? 'rise' : 'whip') : TRN[i % TRN.length], dir: i % 2 ? 1 : -1 }); });
export const camAt = (f) => {
  const T = TR.find((t) => f >= t.a - 6 && f < t.a + 6);
  if (T) return transition(T.type, baseCam(T.a - 6), baseCam(T.a + 6), f, T.a - 6, 12, { dir: T.dir });
  let c = baseCam(f);
  if (f >= 1 && f < 440 && (f < 20 || (f >= 20 && f < 134) || (f >= 311 && f < 445)) && spd(f) > 0.03 && !(f >= 376 && f < 444)) c = shake(c, f, f - (f % 18), 0.012, 10);
  if (f >= 376 && f < 444) { const b = (f - 376) % 14; c = shake(c, f, f - b, 0.03, 8); }
  if (f >= 620 && f < 650) c = shake(c, f, 620, 0.03, 12);
  if (f >= 904 && f < 920) c = shake(c, f, 904, 0.05, 14);
  return c;
};
const FG = { ici: 'bill', sac: 'bill', sauf: 'bill', tombe: 'bill' };
export const dofAt = (f) => { const C = camAt(f), d = Math.hypot(C.pos[0] - C.look[0], C.pos[1] - C.look[1], C.pos[2] - C.look[2]); return FG[shotAt(f).id] ? { focus: d, cinf: 8, near: 3 } : { focus: d, cinf: 8 }; };

// ---------- effets 3D ----------
export const envAt = (f) => {
  const S = shotAt(f);
  if (f >= 1059 && f < 1206) return { motes: 0.9, sparks: f >= 1138 ? [{ at: [-1.3, 1.6, -0.2], f0: 1138, f1: 1205, rate: 6, col: '#ffe27a', speed: 1.6, size: 0.14 }] : undefined, beams: [{ at: [-3.5, 3.4, -1.7], yaw: 0.3, pitch: 0.85, len: 6, r: 1.1, col: '#ffe0a0', a: 0.2 * ramp(f, 1059, 1090) }] };
  if (S.id === 'hook' || S.id === 'perso') return { motes: 0.9, sparks: f < 60 ? [{ at: [W0[0], 0.2, W0[2]], f0: 12, f1: 58, rate: 6, col: '#fff1b0', speed: 1.4, size: 0.1 }] : undefined };
  if (S.id === 'lendemain' || S.id === 'velorouge' || S.id === 'mot') return { motes: 0.9, beams: [{ at: [HX - 6, 5, -4], yaw: 0.0, pitch: 0.6, len: 9, r: 1.3, col: '#ffe0a0', a: 0.16 }] };
  if (S.id === 'freine') return { smoke: f >= 904 && f < 930 ? [{ at: [SX + 4, 0.15, -1.7], f0: 904, f1: 930, rate: 6, size: 0.3, col: '#d8d0c0', rise: 0.2 }] : undefined };
  if (S.id === 'course' || S.id === 'vitre') return { motes: 0.5 };
  return { motes: 0.7 };
};

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.malik = { tunic: '#ff8a1e', skin: '#a9724a', hair: '#1a1410', brows: '#1a1410', cuffs: '#f6f1e6', head: 1.12, buttons: false };
  O.roger = { tunic: '#e0a82a', skin: '#e8b48a', hair: '#d4d4d8', brows: '#a8a8b0', moustache: '#d4d4d8', cap: '#6a5a4a', cuffs: '#6a5a4a', buttons: true, lapels: true, stout: true };
  O.paxA = { tunic: '#7a3aa8', skin: '#f3cfae', hair: '#6a3a1a', brows: '#4a2a14', pattern: 'stripes', patternCol: '#a878d0' };
  O.paxB = { tunic: '#3f9ad8', skin: '#8a5a3a', hair: '#1a1410', brows: '#1a1410', thin: true };
  O.driver = { tunic: '#3a6a8a', skin: '#d8a070', hair: '#2a1e1a', brows: '#2a1e1a', moustache: '#2a1e1a', cap: '#3a6a8a', stout: true };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), tilt: q(I.tilt, 0), headTilt: q(I.headTilt, 0), ...o }; };
const pick = (L, f) => L.reduce((a, [k, e]) => (f >= k ? e : a), L[0][1]);
const EXM = [[0, 'shock'], [74, 'suspicious'], [109, 'nervous'], [134, 'smile'], [199, 'sly'], [226, 'grin'], [278, 'scheming'], [311, 'nervous'], [376, 'pained'], [445, 'nervous'], [597, 'pained'], [668, 'pained'], [743, 'pained'], [812, 'determined'], [862, 'shock'], [904, 'pained'], [947, 'determined'], [1001, 'nervous'], [1059, 'smile'], [1138, 'laugh'], [1206, 'shock'], [1296, 'laugh'], [1355, 'grin'], [1439, 'proud'], [1487, 'smug'], [1513, 'smile'], [1565, 'grin']];
const EXR = [[0, 'deadpan'], [947, 'nervous'], [1001, 'squint'], [1020, 'shock'], [1059, 'pained'], [1100, 'pained'], [1138, 'smile']];
export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [], tint = TINT(f);
  const fig = (who, seed, o, pos, ex = {}) => out.push(R_(T, who, life(f, seed, o), pos, { tint, ...ex }));
  const ext = !inBus(f);
  // ---- Malik ----
  const mi = !ext ? MBUS(f) : null;
  if (mi && mi.mode !== 'x') {
    let o = { expr: pick(EXM, f), L: 'hang', R: 'hang', look: 0.4, headTilt: 0 }, ex = { s: 0.88 };
    switch (mi.mode) {
      case 'wait': o = { ...o, L: 'hip', R: 'hip', look: -0.6, expr: 'shock' }; break;
      case 'shock': o = { ...o, L: 'head', R: 'hang', look: f < 109 ? -0.7 : 0.6 }; ex = { ...ex, ...hop(f, 14, 0.12, 8) }; if (f >= 109) o = { ...o, L: 'hip', R: 'hip' }; break;
      case 'dream': o = { ...o, L: 'hang', R: 'chin', look: 0.9, headTilt: 5 }; break;
      case 'reach': o = { ...o, L: 'hang', R: 'reach', look: -0.7, headTilt: -4 }; ex = { ...ex, dy: -0.12 * Math.sin(ramp(f, 199, 226) * Math.PI), sy: 1 - 0.04 * Math.sin(ramp(f, 199, 226) * Math.PI) }; break;
      case 'count': o = { ...o, L: 'show', R: 'show', holdL: 'bill', holdR: 'wallet', look: 0, headTilt: 3 }; break;
      case 'slip': o = { ...o, L: 'hang', R: 'reach', look: 0.9 }; break;
      case 'scared': o = { ...o, L: 'belly', R: 'hang', look: 0.4, headTilt: -4 }; { const b = (f - 376) % 14, k = b < 4 ? Math.sin(b / 4 * Math.PI) : 0; ex = { ...ex, sx: 1 + 0.03 * k, sy: 1 + 0.04 * k, ...tremble(f, 0.004, 3) }; } break;
      case 'enter': o = { ...o, L: 'hang', R: 'carry', holdR: 'wallet', look: -0.7, run: true, step: mi.step }; ex = { ...ex, dy: Math.abs(Math.sin(f * 0.6)) * 0.03 }; break;
      case 'give': o = { ...o, L: 'hip', R: 'show', holdR: 'wallet', look: -0.8, expr: f < 1020 ? 'nervous' : 'smile' }; break;
      case 'wait2': o = { ...o, L: 'hip', R: 'show', holdR: 'wallet', look: -0.8, expr: 'smile' }; break;
      case 'smile': o = { ...o, L: 'hip', R: 'hip', look: -0.8, expr: 'grin', headTilt: 4 }; break;
      case 'idle': o = { ...o, L: 'hang', R: 'hang', look: 0.6, expr: 'smug' }; break;
      case 'watch': o = { ...o, L: 'hang', R: 'hang', look: 0.8, expr: 'smile' }; break;
      case 'bend': o = { ...o, L: 'hang', R: 'reach', look: 0.9, expr: 'determined', tilt: 6 }; ex = { ...ex, dy: -0.1 }; break;
      case 'show': o = { ...o, L: 'hip', R: 'show', holdR: 'wallet', look: 0, expr: 'grin', headTilt: 4 }; break;
    }
    fig('malik', 6, o, mi.pos, ex);
  }
  const me = ext ? malikExt(f) || malikHome(f) : null;
  if (me && me.mode !== 'hidden') {
    let o = { expr: pick(EXM, f), L: 'hang', R: 'hang', look: 0.4, headTilt: 0 }, ex = { s: 0.88, ground: GY };
    switch (me.mode) {
      case 'step': o = { ...o, L: 'hang', R: 'carry', look: 0.6, step: 0.25 }; break;
      case 'walk': o = { ...o, L: 'hang', R: 'hang', look: -0.5, step: me.step }; ex = { ...ex, dy: Math.abs(Math.sin(me.step * Math.PI * 2)) * 0.03 }; break;
      case 'hesite': o = { ...o, L: 'hang', R: 'hang', look: -0.2, expr: 'pained', step: 0 }; break;
      case 'stop': o = { ...o, L: 'belly', R: 'hang', look: 0.2, expr: 'shock', headTilt: -3 }; ex = { ...ex, ...hop(f, 597, 0.04, 6) }; break;
      case 'wallet': o = { ...o, L: 'hang', R: 'show', holdR: 'wallet', look: 0.3, expr: 'pained' }; break;
      case 'photo': o = { ...o, L: 'hang', R: 'show', holdR: 'photo', look: 0.4, expr: 'pained' }; break;
      case 'pained': o = { ...o, L: 'belly', R: 'show', holdR: 'photo', look: 0.4, expr: 'pained' }; break;
      case 'turn': o = { ...o, L: 'flail', R: 'flail', wv: q(f * 0.4, 1), look: 0.9, expr: 'determined' }; break;
      case 'run': o = { ...o, L: 'flail', R: 'carry', holdR: 'wallet', run: true, step: me.step, look: 0.9, expr: 'determined' }; ex = { ...ex, dy: Math.abs(Math.sin(f * 0.7)) * 0.07, tilt: 8, mark: 'speed' }; break;
      case 'knock': o = { ...o, L: f % 10 < 5 ? 'fist' : 'up', R: 'carry', holdR: 'wallet', run: true, step: me.step, look: 0.9, expr: 'shock' }; ex = { ...ex, dy: Math.abs(Math.sin(f * 0.7)) * 0.06 }; break;
      case 'pant': o = { ...o, L: 'belly', R: 'show', holdR: 'wallet', look: 0.8, expr: 'nervous', tilt: 5 }; ex = { ...ex, dy: Math.sin(f * 0.8) * 0.012 }; break;
      case 'shock': o = { ...o, L: 'head', R: 'head', look: 0.5, expr: 'shock' }; ex = { ...ex, ...hop(f, 1276, 0.14, 8) }; break;
      case 'laugh': o = { ...o, L: 'up', R: 'up', look: 0.5, expr: f < 1330 ? 'laugh' : 'grin' }; ex = { ...ex, ...hop(f, 1296 + 24 * Math.floor((f - 1296) / 24), 0.2, 10) }; break;
      case 'bike': o = { ...o, L: 'hip', R: 'reach', look: -0.6, expr: f < 1439 ? 'smile' : 'proud', step: me.step, facing: -1, headTilt: 5 }; ex = { ...ex, dy: Math.abs(Math.sin(me.step * Math.PI * 2)) * 0.025 }; break;
    }
    if (me.mode === 'step') ex.ground = me.pos[1];
    fig('malik', 6, o, me.pos, ex);
  }
  // ---- Roger, vieux monsieur à casquette (dans le bus) ----
  if (!ext && f < 1206 && (f < 278 || f >= 947)) {
    const r = rogerBus(f); let o = { expr: pick(EXR, f), L: 'hold', R: 'hip', look: -0.4 }, ex = { s: 1.0 };
    switch (r.mode) {
      case 'hold': o = { ...o, L: 'up', R: 'hip', look: -0.7, expr: 'deadpan' }; break;
      case 'away': o = { ...o, L: 'hang', R: 'hip', holdR: undefined, look: -0.8, run: false, step: q((f * 0.05) % 1, 2) }; ex = { ...ex, dy: Math.abs(Math.sin(f * 0.3)) * 0.015 }; break;
      case 'far': o = { ...o, L: 'up', R: 'hip', look: -0.8, expr: 'deadpan' }; break;
      case 'search': o = { ...o, L: f % 24 < 12 ? 'belly' : 'hip', R: f % 24 < 12 ? 'hip' : 'belly', look: -0.5, expr: 'nervous', headTilt: -4 }; ex = { ...ex, ...tremble(f, 0.004, 2) }; break;
      case 'see': o = { ...o, L: 'hang', R: 'hip', look: 0.8, expr: f < 1020 ? 'squint' : 'shock' }; ex = { ...ex, ...hop(f, 1020, 0.06, 6) }; break;
      case 'take': o = { ...o, L: 'hang', R: 'reach', look: 0.5, expr: 'smile' }; break;
      case 'ignore': o = { ...o, L: 'hang', R: 'show', holdR: 'photo', look: 0.9, expr: 'pained', headTilt: -3 }; break;
      case 'heart': o = { ...o, L: 'cross', R: 'cross', holdL: 'photo', look: 0, expr: 'smile', headTilt: 6, mark: 'heart' }; break;
    }
    fig('roger', 12, o, r.pos, ex);
    // passagers : le nez dans leur téléphone
    if (f < 278) {
      fig('paxA', 15, { L: 'reach', R: 'hip', holdL: 'phone', look: -0.3, expr: 'deadpan', headTilt: -6 }, [-3.7, 0, -0.7], { s: 1.0 });
      fig('paxB', 18, { L: 'hip', R: 'reach', holdR: 'phone', look: 0.3, expr: 'smile', headTilt: 6 }, [2.8, 0, -0.7], { s: 1.04 });
      fig('paxA', 21, { L: 'hip', R: 'hip', look: 0, expr: 'deadpan', headTilt: 3 }, [5.0, 0, -1.0], { s: 0.96 });
    } else { fig('driver', 24, { L: 'hip', R: 'reach', look: -0.5, expr: 'deadpan' }, [5.3, 0, -0.9], { s: 1.0 }); fig('paxB', 18, { L: 'hip', R: 'reach', holdR: 'phone', look: 0.3, expr: 'smile' }, [2.8, 0, -0.9], { s: 1.04 }); }
  }
  if (!ext && f >= 311 && f < 445) {
    fig('paxA', 15, { L: 'reach', R: 'hip', holdL: 'phone', look: -0.3, expr: 'deadpan' }, [-2.8, 0, -0.7], { s: 1.0 }); fig('paxB', 18, { L: 'hip', R: 'reach', holdR: 'phone', look: 0.3, expr: 'smile' }, [2.0, 0, -0.8], { s: 1.04 });
  }
  if (!ext && f >= 1487) { fig('roger', 12, { L: 'hang', R: 'hip', look: 0.5, expr: 'smile' }, [-1.7, 0, -0.5], { s: 1.0 }); }
  if (f >= 1355 && f < 1487) {
    // un passant sur le trottoir d'en face, pour la vie de la rue
  }
  // objets au premier plan
  if (FG[S.id] && (S.id !== 'tombe' || f < 1540)) { const cam = camAt(f); out.push(fgCard(cam, T.fgProp(FG[S.id], { seed: 2 }), { key: 'fg' + S.id, side: S.id === 'sauf' ? -1 : 1, dist: 1.15, drop: 0.62, s: 0.5 })); }
  if (S.id === 'photo') { const cam = camAt(f); out.push(fgCard(cam, T.fgProp('photo', { u: 11 }), { key: 'photoBig', side: 0, dist: 1.5, drop: -0.1, s: 0.42 })); }
  return out;
};
export const fxAt = (f, T) => [];
