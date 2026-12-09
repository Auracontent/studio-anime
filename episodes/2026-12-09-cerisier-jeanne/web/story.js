// « Jeanne et les disques dans le cerisier » (Vie quotidienne) — 72,6 s, 30 fps, 2179 images. Cadres calés sur phrases.json (whisper).
// Monde : web/world.js. Jardin de Jeanne à gauche (cerisier en x = -2,6), clôture x = 3,2, verger de Raymond à droite (cerisier x = 9, épouvantail x = 9, z = 2,6).
// Héros : Jeanne (haut jaune, jupe turquoise, nattes). Moqueur : Raymond (marchand de cerises, tablier, chapeau de paille, vert pomme).
// Plant : le fil de pêche noué au poignet de Jeanne, l'autre bout dans les branches (443-493, cadre WRIST) -> retour (1793-1825, MÊME cadre : elle tire, les disques tournent).
import { M as E, frameOn, frameTwo, clamp, lerp, ramp, idle, blinkAt, q, calm, transition, shake, hop, tremble, posesAt, crane, crowd, orbit } from '../motion.js';
import { mood, blendMood, beatMood } from '../moods.js';
import { T1, T2, SCARE, FENCE_X } from './world.js';
export const FPS = 30, TOTAL = 2179, DECK = 0;
export const LOOP = true;
export const SHOTS = [
  ['hook', 0], ['cerises', 84], ['jardin', 124], ['raymond', 262], ['replique', 325], ['merles', 372], ['sourit', 402], ['plant', 443], ['branches', 494], ['lendemain', 559],
  ['hautparleur', 637], ['bal', 697], ['astique', 757], ['chaise', 837], ['seance', 902], ['vendredi', 949], ['epouvantail', 991], ['voila', 1087], ['chiffon', 1145], ['paniers', 1187],
  ['truc', 1244], ['eclat', 1328], ['flash', 1396], ['rayons', 1444], ['perdu', 1513], ['samedi', 1567], ['perche', 1639], ['voisins', 1727], ['tire', 1793], ['tournent', 1826],
  ['eclairs', 1872], ['chezelle', 1907], ['chezray', 1968], ['lundi', 2039], ['barriere', 2093], ['fin', 2150],
].map(([id, a], i, arr) => ({ id, a, b: (arr[i + 1]?.[1] ?? TOTAL) - 1 }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const at = (id) => SHOTS.find((s) => s.id === id);
const inS = (f, id) => { const s = at(id); return f >= s.a && f <= s.b; };

// ---------- lumière : jour chaud (accroche, décor, moqueur), du jour vers le soir (montées), bleu lumineux (explication), doré (résultat) ----------
export const BEATS = [['accroche', 0], ['decor', 84], ['moqueur', 262], ['montees', 402], ['explication', 1244], ['resultat', 1567]];
export const lightFor = (S, f) => beatMood(BEATS, f, TOTAL, { montees: ['jour', 'soir'], resultat: 'dore' });

// ---------- places ----------
const J = [-0.9, 0, 0.9];            // Jeanne, devant son cerisier
const GM = [-5.2, 0, 0.6];           // grand-mère
const RAYP = [5.3, 0, 1.4];          // Raymond à son étal
const RFENCE = [4.4, 0, 0.5];        // Raymond près du haut-parleur
const ROR = [7.2, 0, 4.4];           // Raymond dans son verger
const RGATE = [4.6, 0, 2.3];         // Raymond à la barrière
const JGATE = [2.0, 0, 2.2];
const WRIST = [-0.72, 1.15, 1.3], BRANCH = [-2.2, 3.7, 0.7];
const cdsAt = (f) => Math.round(12 + 10 * ramp(f, 585, 630));

// ---------- les merles ----------
const yawTo = (a, b) => Math.atan2(-(b[2] - a[2]), b[0] - a[0]);
const NB = 8;
const CENTER = [T2[0], 6.2, T2[2] + 1];
const SLOTS = [[SCARE[0], 6.5, SCARE[2]], [SCARE[0] - 1.5, 4.25, SCARE[2] + 0.1], [SCARE[0] + 1.5, 4.25, SCARE[2] + 0.1], [SCARE[0] - 0.6, 4.25, SCARE[2] + 0.2], [SCARE[0] + 0.6, 4.25, SCARE[2] + 0.2], [T2[0] - 1.2, 5.2, T2[2] + 0.9], [T2[0] + 1.2, 5.0, T2[2] + 1.0], [T2[0], 5.6, T2[2] + 1.4]];
const birdsAt = (f) => {
  const out = [];
  if (f >= 1328 && f < 1444) {   // un merle approche du cerisier de Jeanne, s'arrête net devant les éclats, recule
    const u = ramp(f, 1328, 1380), v = ramp(f, 1396, 1440);
    const a = [lerp(6, -1.0, E.smooth(u)) + 3 * E.smooth(v), lerp(6.0, 4.3, E.smooth(u)) + 1.2 * E.smooth(v), lerp(-1, 0.4, E.smooth(u)) - 2 * E.smooth(v)];
    out.push({ p: a, yaw: f < 1396 ? Math.PI * 1.0 : 0.3, on: false });
  } else if (f >= 1444 && f < 1567) {   // il tourne autour de l'arbre sans se poser
    const t = (f - 1444) * 0.09; out.push({ p: [T1[0] + 0.6 + 3.2 * Math.cos(t), 4.6 + 0.5 * Math.sin(t * 2), T1[2] + 2.2 + 2.6 * Math.sin(t)], yaw: Math.atan2(-2.6 * Math.cos(t), -3.2 * Math.sin(t)), on: false });
  } else if (f >= 1567 && f < 1960) {
    for (let i = 0; i < NB; i++) {
      const t = (f - 1567) * 0.06 + i * 0.8, rad = 3.6 + (i % 3) * 1.3, c = [CENTER[0] + rad * Math.cos(t), CENTER[1] + (i % 3) * 0.5 + 0.5 * Math.sin(t * 2), CENTER[2] + 0.8 * rad * Math.sin(t)];
      const land = E.smooth(ramp(f, 1639 + i * 6, 1700 + i * 6)); const s = SLOTS[i];
      const p = [lerp(c[0], s[0], land), lerp(c[1], s[1], land), lerp(c[2], s[2], land)];
      out.push({ p, yaw: land > 0.95 ? Math.PI : Math.atan2(-0.8 * rad * Math.cos(t), -rad * Math.sin(t)), on: land > 0.97 });
    }
  } else if (f >= 1960 && f < 2150) {
    for (let i = 0; i < NB; i++) out.push({ p: SLOTS[i], yaw: Math.PI, on: true });
  }
  return out;
};

// ---------- le monde à l'image f ----------
export const worldAt = (f) => {
  const S = { cds: cdsAt(f), shine: f < 757 ? 0.4 : f < 837 ? lerp(0.4, 1, ramp(f, 757, 830)) : 1, spin: 0.3, flash: 0.55, sway: 1 };
  const sh = shotAt(f).id;
  if (f >= 1793) S.spin = lerp(0.3, 1.0, ramp(f, 1793, 1815)) * (1 - 0.6 * ramp(f, 1930, 2060));
  if (f >= 1793 && f < 1960) { S.big = true; S.flash = 0.9; }
  if (f >= 1244) S.flash = Math.max(S.flash, 0.7);
  if (['plant', 'branches', 'tire', 'tournent', 'eclairs'].includes(sh)) S.line = { a: WRIST, b: BRANCH };
  S.ladder = f >= 559 && f < 757;
  S.chair = f >= 880 && f < 1145; S.sign = f >= 902 && f < 1145;
  S.speaker = f >= 650;
  S.scare = f < 991 ? 0 : f < 1087 ? E.smooth(ramp(f, 995, 1075)) : 1;
  S.rch = 1 - ramp(f, 1650, 1950);
  S.baskets = f >= 1187;
  S.birds = birdsAt(f);
  return S;
};

// ---------- caméras ----------
const HOOK = { pos: [-0.2, 3.5, 3.9], look: [-2.6, 3.7, 0.2], fov: 44, dist: 4.6, roll: 3 };
const WRISTCAM = { pos: [-0.75, 1.25, 3.4], look: [-0.75, 1.3, 1.0], fov: 32, dist: 2.4 };
const TREE = { pos: [1.5, 2.8, 7.4], look: [-2.6, 3.6, -0.5], fov: 44, dist: 8.2 };
const CRANE = (f) => crane([-3, 0.8, 0], f, 124, 138, { from: { r: 26, h: 10, yaw: -20, lookUp: 0.5 }, to: { r: 5.2, h: 1.8, yaw: 14, lookUp: 1.5 }, fov: 44 });
const ORB = (f) => orbit([-2.6, 3.8, -1.0], f, 1444, { r: 7.5, h: 3.6, speed: 22, start: -35, fov: 46, lookUp: 0.2 });
const CAMS = [
  { f: 0, ...HOOK },
  { f: 84, ...TREE, move: 14 },
  { f: 262, ...frameOn(RAYP, { headW: 0.4, yaw: -12, low: 8 }), move: 10 },
  { f: 325, ...frameOn(RAYP, { headW: 0.42, yaw: -14, low: 8 }), move: 6, punch: [345] },
  { f: 372, ...frameOn(RAYP, { headW: 0.62, yaw: -10, low: 4, frameY: 0.42 }), move: 6, punch: [378] },
  { f: 402, ...frameOn(J, { headW: 0.38, yaw: 12, low: 6, s: 0.85, head: 1.1 }), move: 8 },
  { f: 443, ...WRISTCAM, move: 8 },
  { f: 494, pos: [0.4, 1.6, 5.4], look: [-1.3, 2.3, -0.4], fov: 42, dist: 5.6, move: 14 },
  { f: 559, ...frameTwo(J, [-1.6, 1.4, 0], { headW: 0.3, yaw: 10, low: 6, s: 0.85 }), move: 10 },
  { f: 637, ...frameOn(RFENCE, { headW: 0.34, yaw: 18, low: 10 }), move: 10 },
  { f: 697, ...frameOn(RFENCE, { headW: 0.46, yaw: 16, low: 8 }), move: 7, punch: [712] },
  { f: 757, ...frameOn(J, { headW: 0.36, yaw: 12, low: 4, s: 0.85, head: 1.1 }), move: 10 },
  { f: 837, ...frameOn([-0.6, 0, 1.9], { headW: 0.36, yaw: -8, low: 10, sit: true }), move: 10 },
  { f: 902, ...frameOn([-0.6, 0, 1.9], { headW: 0.4, yaw: 8, low: 6, sit: true }), move: 8, punch: [915] },
  { f: 949, ...frameOn(ROR, { headW: 0.34, yaw: -14, low: 6 }), move: 10 },
  { f: 991, pos: [10.0, 1.4, 10.2], look: [9.0, 2.8, 2.6], fov: 42, dist: 8, move: 12 },
  { f: 1087, ...frameOn(ROR, { headW: 0.4, yaw: -22, low: 16 }), move: 8, punch: [1100] },
  { f: 1145, ...frameOn(J, { headW: 0.36, yaw: 10, low: 4, s: 0.85, head: 1.1 }), move: 8 },
  { f: 1187, ...frameOn([-0.6, 0, 1.9], { headW: 0.3, yaw: 8, low: 6, s: 0.85, head: 1.1 }), move: 10 },
  { f: 1244, pos: [3.8, 4.4, 4.6], look: [-1.6, 3.7, -0.2], fov: 40, dist: 6.2, roll: 3, move: 12 },
  { f: 1328, pos: [1.4, 3.8, 5.4], look: [-0.4, 4.0, 0.4], fov: 40, dist: 5.6, move: 8 },
  { f: 1396, pos: [1.0, 3.8, 5.4], look: [-0.8, 4.0, 0.4], fov: 38, dist: 5.6, move: 6, punch: [1426] },
  { f: 1513, pos: [-2.0, 4.4, 6.0], look: [-2.6, 4.4, 0.6], fov: 44, dist: 6, roll: -3, move: 10 },
  { f: 1567, pos: [4.5, 2.6, 12.5], look: [9.0, 5.2, 1.0], fov: 50, dist: 12, move: 12 },
  { f: 1639, pos: [6.6, 1.6, 8.8], look: [9.0, 4.6, 2.6], fov: 42, dist: 7, move: 10, roll: -3 },
  { f: 1727, ...frameOn([-2.6, 0, 4.0], { headW: 0.26, yaw: 10, low: 8 }), move: 10 },
  { f: 1793, ...WRISTCAM, move: 6 },
  { f: 1826, ...TREE, move: 8, punch: [1832] },
  { f: 1872, pos: [-0.4, 3.7, 5.0], look: [-2.4, 3.9, 0.0], fov: 40, dist: 5.4, move: 5 },
  { f: 1907, ...frameTwo([-2.2, 0, 3.0], [-0.2, 0, 3.4], { headW: 0.26, yaw: 6, low: 6, s: 0.9 }), move: 10 },
  { f: 1968, ...frameOn([7.6, 0, 4.2], { headW: 0.4, yaw: -14, low: 6 }), move: 10 },
  { f: 1995, ...frameOn([7.6, 0, 4.2], { headW: 0.62, yaw: -10, low: 4, frameY: 0.42 }), move: 6, punch: [1998] },
  { f: 2039, ...frameTwo([4.6, 0, 2.3], [2.0, 0, 2.2], { headW: 0.24, yaw: 4, low: 6 }), move: 10 },
  { f: 2093, ...frameOn(RGATE, { headW: 0.42, yaw: -12, low: 6 }), move: 8 },
  { f: 2150, ...HOOK, move: 14 },
];
const base = (f) => {
  if (inS(f, 'jardin')) return CRANE(f);
  if (inS(f, 'rayons')) return ORB(f);
  return calm(CAMS, f);
};
const TRS = [[84, 'push', 1], [124, 'push', 1], [1444, 'push', 1], [1513, 'whip', 1], [1793, 'push', 1], [262, 'whip', 1], [949, 'whip', 1], [1244, 'push', 1], [1567, 'whip', 1], [1727, 'whip', -1], [1968, 'whip', 1], [2039, 'whip', -1]];
export const camAt = (f) => {
  for (const [b, type, dir] of TRS) if (f >= b - 5 && f < b + 5) return transition(type, base(b - 6), base(b + 5), f, b - 5, 10, { dir });
  let c = base(f);
  if (f >= 1396 && f < 1406) c = { ...c, flash: 0.9 * (1 - ramp(f, 1396, 1406)) };
  if (f >= 1872 && f < 1900) c = { ...c, flash: 0.5 * (1 - ramp(f, 1872, 1900)) };
  if (f >= 1995 && f < 2010) c = shake(c, f, 1995, 0.05, 14);
  return c;
};
export const dofAt = (f) => { const C = camAt(f); const d = C.dist ?? Math.hypot(C.pos[0] - C.look[0], C.pos[1] - C.look[1], C.pos[2] - C.look[2]); const id = shotAt(f).id;
  return { focus: d, cinf: ['jardin', 'rayons', 'samedi', 'cerises'].includes(id) ? 1 : 3 }; };

// ---------- effets 3D ----------
export const envAt = (f) => {
  const E_ = { motes: 0.04, wind: [0.6, 0.2] };
  if (f >= 1244 && f < 1567) E_.beams = [];
  return E_;
};

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.jeanne = { tunic: '#f0b020', dress: '#2f8fb8', skin: '#f2cfae', braids: '#5a3418', ribbon: '#d8365a', brows: '#3a2418', head: 1.1, legs: 0.9, belt: true };
  O.raymond = { tunic: '#7cc043', skin: '#e0a880', hat: 'paille', hatCol: '#e8c868', hatBand: '#d8203a', moustache: '#3a2418', brows: '#3a2418', apron: '#f4eadc', stout: true, head: 1.05, legs: 0.92, buttons: true };
  O.mamie = { tunic: '#8a4ab8', skin: '#e8c0a0', hair: '#d8d4d0', mop: 'mop', brows: '#aaa6a0', apron: '#f4eadc', glasses: true, head: 1.05, stout: true };
  O.v1 = { tunic: '#d8365a', skin: '#a8714a', hat: 'foulard', hatCol: '#e8742a', brows: '#1c1412', head: 1.05 };
  O.v2 = { tunic: '#2f8f9a', skin: '#f0c8a0', hair: '#1c1412', mop: 'quiff', brows: '#1c1412', thin: true, head: 1.02 };
  O.v3 = { tunic: '#e8742a', skin: '#b07a52', hat: 'paille', hatCol: '#c8a050', hatBand: '#8a4ab8', brows: '#2a1a12', stout: true, head: 1.08 };
  O.v4 = { tunic: '#8a4ab8', skin: '#d8a070', hair: '#c8602a', mop: 'spiky', brows: '#3a2418', head: 1.03 };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), tilt: q(I.tilt, 0), headTilt: q(I.headTilt, 0), ...o }; };
const laugh = (f) => ({ dy: Math.abs(Math.sin(f * 0.5)) * 0.03, roll: Math.sin(f * 0.5) * 0.04, marks: false });

export const actorsAt = (f, T) => {
  const out = [];
  const push = (who, o, pos, ex = {}, seed = 3) => out.push(R_(T, who, life(f, seed, o), pos, { s: 0.92, ground: pos[1], ...ex }));
  const JE = (o, pos = J, ex = {}) => push('jeanne', { head: 1.1, look: 0.5, ...o }, pos, { s: 0.88, ...ex }, 3);
  const RA = (o, pos = RAYP, ex = {}) => push('raymond', { look: -0.5, ...o }, pos, ex, 7);
  const sh = shotAt(f).id;

  // 0-83 accroche : les disques tournent au soleil ; Jeanne, en réaction franche, regarde son arbre
  if (sh === 'hook') JE({ expr: 'laugh', ...posesAt([[0, 'hip', 'up'], [40, 'hip', 'point']], f), look: 0.8 }, [0.0, 0, 1.3], { dy: Math.abs(Math.sin(f * 0.4)) * 0.015 });
  // 84-123 : l'arbre plein de cerises rouges
  if (sh === 'cerises') JE({ expr: 'proud', L: 'hip', R: 'point', look: 0.8, headTilt: 3 }, [0.2, 0, 2.2]);
  // 124-261 : le jardin, Jeanne et sa grand-mère, les chaises pour quarante voisins
  if (sh === 'jardin') {
    JE({ expr: 'smile', ...posesAt([[124, 'hip', 'hip'], [190, 'hip', 'up']], f), look: 0.5 }, [-1.4, 0, 3.0]);
    push('mamie', { expr: 'smile', L: 'hip', R: 'show', holdR: 'paper', look: 0.6 }, [-4.4, 0, 3.4], { s: 0.9 }, 5);
  }
  // 262-401 : Raymond à son étal se moque : réplique en gros plan, puis très gros plan
  if (sh === 'raymond') RA({ expr: 'smug', L: 'hip', R: 'show', holdR: 'bill', look: -0.5 });
  if (sh === 'replique') RA({ expr: f < 340 ? 'smug' : 'laugh', L: 'hip', R: 'point', look: -0.7, headTilt: 4 }, RAYP, f > 345 ? laugh(f) : {});
  if (sh === 'merles') RA({ expr: 'laugh', L: 'belly', R: 'point', look: -0.7, headTilt: 5 }, RAYP, laugh(f));
  // 402-442 : Jeanne sourit, tranquille
  if (sh === 'sourit') JE({ expr: 'smile', L: 'hip', R: 'hip', look: 0.7, headTilt: 3 });
  // 443-493 : le plant : le fil noué au poignet (gros plan), même cadre qu'au retour
  if (sh === 'plant') JE({ expr: 'determined', ...posesAt([[443, 'hang', 'hang'], [458, 'hang', 'show']], f), look: 0.6 });
  // 494-558 : l'autre bout perdu dans les branches
  if (sh === 'branches') JE({ expr: 'smile', L: 'hip', R: 'show', look: 0.9 });
  // 559-636 : le lendemain, dix disques de plus (escabeau)
  if (sh === 'lendemain') JE({ expr: 'determined', ...posesAt([[559, 'hang', 'up'], [590, 'hip', 'reach'], [620, 'hip', 'up']], f), look: 0.8 }, [-1.5, 0, 0.5]);
  // 637-696 : Raymond installe un haut-parleur sur la clôture
  if (sh === 'hautparleur') RA({ expr: 'sly', L: 'reach', R: f % 20 < 10 ? 'up' : 'reach', look: 0.4 }, RFENCE);
  if (sh === 'bal') RA({ expr: f < 740 ? 'grin' : 'laugh', L: 'up', R: f % 14 < 7 ? 'up' : 'point', mark: 'note', look: -0.6 }, RFENCE, { dy: Math.abs(Math.sin(f * 0.4)) * 0.03 });
  // 757-836 : elle astique chaque disque
  if (sh === 'astique') JE({ expr: 'determined', L: 'hip', R: f % 12 < 6 ? 'up' : 'reach', holdR: 'tool', look: 0.9 }, J);
  // 837-948 : la chaise pliante devant l'arbre : Raymond s'y assoit, le panneau de la séance
  if (sh === 'chaise') RA({ expr: 'smug', L: 'hip', R: 'show', holdR: 'ticket', look: 0.5, sit: true, seat: false }, [-0.6, 0.0, 1.9]);
  if (sh === 'seance') RA({ expr: f < 930 ? 'smug' : 'laugh', L: 'cross', R: 'point', look: 0.4, sit: true, seat: false }, [-0.6, 0.0, 1.9], f > 930 ? laugh(f) : {});
  // 949-1144 : Vendredi, son épouvantail énorme dans le verger
  if (sh === 'vendredi') RA({ expr: 'determined', L: 'carry', R: 'carry', look: -0.4 }, ROR, { dx: 0.02 * Math.sin(f * 0.3) });
  if (sh === 'epouvantail') RA({ expr: f < 1040 ? 'determined' : 'proud', L: 'push', R: 'push', look: 0.2 }, ROR);
  if (sh === 'voila') RA({ expr: 'proud', L: 'cross', R: 'cross', look: -0.6, headTilt: 5 }, ROR);
  // 1145-1243 : Jeanne range son chiffon, prépare les paniers
  if (sh === 'chiffon') JE({ expr: 'smile', L: 'hip', R: 'hip', look: 0.4, headTilt: 3 });
  if (sh === 'paniers') JE({ expr: 'smile', L: 'carry', R: 'carry', look: 0.6 }, [-0.6, 0, 2.3]);
  // 1713 voisins arrivent, Jeanne tire sur son fil
  if (sh === 'voisins') {
    JE({ expr: 'grin', L: 'hip', R: 'wave', look: 0.5 }, [-0.4, 0, 3.4]);
    out.push(...crowd(T, f, { center: [-3.4, 0, 4.6], n: 5, w: 3.2, d: 1.4, outfits: ['v1', 'v2', 'v3', 'v4'], exprs: ['smile', 'grin', 'smile', 'laugh'], seed: 4, s: 0.9 }));
  }
  if (sh === 'tire') JE({ expr: 'grin', L: 'hip', ...posesAt([[1793, 'show', 'show'], [1802, 'hip', 'show']], f), R: 'show', look: 0.6 }, J, f >= 1802 ? { dx: 0.02 * Math.sin(f * 1.6) } : {});
  if (sh === 'tournent') JE({ expr: 'laugh', L: 'hip', R: 'show', look: 0.8 }, J, laugh(f));
  if (sh === 'eclairs') JE({ expr: 'laugh', L: 'up', R: 'show', look: 0.8 }, J, laugh(f));
  // 1907-1967 : chez elle pas un merle ; les voisins mangent les cerises
  if (sh === 'chezelle') {
    JE({ expr: 'proud', L: 'hip', R: 'show', look: 0.6 }, [-2.2, 0, 3.0]);
    push('v1', { expr: 'laugh', L: 'carry', R: 'carry', look: 0.5 }, [-0.2, 0, 3.4], { s: 0.9 }, 9);
  }
  // 1968-2038 : chez Raymond plus une cerise : sa tête
  if (sh === 'chezray') RA({ expr: f < 1990 ? 'nervous' : 'dazed', L: 'head', R: 'head', look: 0.5 }, [7.6, 0, 4.2], f >= 1995 ? tremble(f, 0.012, 3) : {});
  // 2039-2178 : lundi, Raymond à la barrière avec de vieux disques
  if (sh === 'lundi') {
    RA({ expr: 'nervous', L: 'show', R: 'carry', holdL: 'paper', look: 0.7, step: q((f * 0.05) % 1, 2) }, [lerp(7, RGATE[0], E.smooth(ramp(f, 2039, 2075))), 0, RGATE[2]], {});
    JE({ expr: 'smug', L: 'cross', R: 'cross', look: -0.7, headTilt: 3 }, JGATE);
  }
  if (sh === 'barriere' || sh === 'fin') {
    RA({ expr: 'pained', L: 'show', R: 'carry', holdL: 'coin', look: 0.7, headTilt: 4 }, RGATE);
    JE({ expr: sh === 'fin' ? 'proud' : 'smug', L: 'cross', R: 'cross', look: -0.7, headTilt: 3 }, JGATE);
  }
  return out;
};
export const fxAt = (f, T) => [];
