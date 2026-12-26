// « Cette statue de pierre marche debout » (Histoire vraie, île de Pâques, essai de 2012) — 49,5 s, 30 fps, 1485 images. Cadres calés sur phrases.json (whisper).
// Monde : web/world.js (plateau d'herbe sèche, falaise et mer, moai de la carrière, réplique qui avance, trois cordes colorées, frigo en bulle).
// Héros : la cheffe de l'essai (blouse verte, casquette moutarde). Moqueur : l'archéologue (veste kaki, chapeau de brousse, moustache). Équipes : rouge (gauche), bleue (droite), jaune (arrière).
// Plant : les trois cordes colorées au cou de la statue (phrase 6, ~11 s) -> retour en plan rapproché identique (phrases 18-20, ~34-38 s).
import { M as E, frameOn, frameTwo, lerp, ramp, clamp, idle, blinkAt, q, calm, transition, shake, posesAt, crane } from '../motion.js';
import { mood, blendMood, beatMood } from '../moods.js';
import { NECK_H } from './world.js';
export const FPS = 30, TOTAL = 1485, DECK = 0;
export const LOOP = true;
export const CHAR3 = true;
export const SHOTS = [
  ['hook', 0], ['ile', 148], ['cote', 274], ['essai', 338], ['cordes', 395], ['archeo', 452], ['replique', 489], ['tendues', 580], ['pari', 630], ['base', 750], ['penche', 788],
  ['frigo', 828], ['plant', 1018], ['arrivee', 1154], ['debout', 1236], ['chapeau', 1278], ['bouche', 1334], ['boucle', 1374],
].map(([id, a], i, arr) => ({ id, a, b: (arr[i + 1]?.[1] ?? TOTAL) - 1 }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const inR = (f, a, b) => f >= a && f < b;
const sm = (f, a, b) => E.smooth(ramp(f, a, b));

// ---------- lumière : jour chaud pour l'accroche, du jour vers le soir pendant les montées, bleu lumineux pour l'explication, doré au résultat ----------
export const BEATS = [['accroche', 0], ['decor', 148], ['moqueur', 452], ['montees', 580], ['explication', 750], ['resultat', 1154], ['fin', 1374]];
export const lightFor = (S, f) => beatMood(BEATS, f, TOTAL, { accroche: 'jour', decor: 'jour', moqueur: 'jour', montees: ['jour', 'soir'], explication: 'explication', resultat: 'dore', fin: 'jour' });

// ---------- la marche de la statue : pas de 36 images, 0,4 m par pas ; l'image 1485 = l'image 0 (boucle parfaite) ----------
const PER = 36, V = 0.4 / PER, JUMP = 86.5, Z330 = 330 * V;
const walking = (f) => f < 330 || (f >= 883 && f < 1374) || f >= 1374;
export const Zs = (f) => (f < 330 ? f * V : f < 883 ? Z330 : f < 1160 ? Z330 + (f - 883) * V : f < 1374 ? Z330 + (f - 883) * V + JUMP : (f - 1485) * V);
const uAt = (f) => (f < 330 ? f / PER : f < 883 ? 0 : f < 1374 ? (f - 883) / PER : (f - 1485) / PER);
const rollAt = (f) => (walking(f) ? 0.1 * Math.sin(uAt(f) * Math.PI * 2) : 0.012 * Math.sin(f * 0.1) * sm(f, 580, 640));
// ---------- positions (relatives à la statue : x = 0, z = Zs) ----------
const rel = (f, dx, dz) => [dx, 0, Zs(f) + dz];
const CHEF = (f) => rel(f, 1.3, 2.7), ARCH = (f) => rel(f, 2.55, 2.5);
const SC = 0.72;                                                 // échelle des adultes
const DIR = { L: [-0.9, 0.45], R: [0.9, 0.45], B: [0, -1] };
const D0 = 3.2, DN = 0.9, NTEAM = 6;
const tension = (f) => {
  const walk = walking(f), r = rollAt(f) / 0.1;
  if (f < 580) return walk ? { L: 0.8 + 0.2 * r, R: 0.8 - 0.2 * r, B: 0.55 } : { L: 0.12, R: 0.12, B: 0.1 };
  if (f < 630) { const k = sm(f, 585, 630); return { L: lerp(0.12, 1, k), R: lerp(0.12, 1, k), B: lerp(0.1, 1, k) }; }
  if (f < 883) return { L: 1, R: 1, B: 1 };
  if (f < 1018) return { L: 0.8 + 0.2 * r, R: 0.8 - 0.2 * r, B: 0.7 };
  if (f < 1060) return { L: 1, R: 0.15, B: 0.3 };
  if (f < 1089) return { L: 0.4, R: 1, B: 0.3 };
  if (f < 1154) return { L: 0.45, R: 0.45, B: 1 };
  return { L: 0.8 + 0.2 * r, R: 0.8 - 0.2 * r, B: 0.6 };
};
// ---------- le monde ----------
export const worldAt = (f) => {
  const S = {}, z = Zs(f), w = walking(f);
  S.moai = { x: 0, z, roll: rollAt(f), yaw: w ? 0.11 * Math.cos(uAt(f) * Math.PI * 2) : 0, lean: 0.03 + (inR(f, 788, 828) ? 0.07 * sm(f, 790, 805) : 0), dy: 0.62 * Math.abs(Math.sin(rollAt(f))) };
  const t = tension(f);
  const ends = (k) => { const d = DIR[k], L = Math.hypot(d[0], d[1]), ux = d[0] / L, uz = d[1] / L; return [ux * D0, z + uz * D0, ux * (D0 + DN * (NTEAM - 1)), z + uz * (D0 + DN * (NTEAM - 1))]; };
  S.rope = { t, L: ends('L'), R: ends('R'), B: ends('B') };
  if (w) S.dust = { x: 0, z: z + 0.2, seed: Math.floor(uAt(f) * 2) };
  if (inR(f, 750, 790)) S.ring = true;
  if (inR(f, 790, 828)) S.lean = true;
  if (inR(f, 828, 1018)) { const roll = rollAt(f) / 0.1; S.frigo = { x: -1.9, y: 3.2, z: z + 0.9, s: 0.85 * E.back(ramp(f, 828, 846)), roll: f < 883 ? 0 : -0.45 * roll, arr: f >= 883 && f < 1018 ? [roll > 0.4, roll < -0.4] : [false, false] }; }
  // chapeau : dans sa main pendant le pari, en l'air quand il est stupéfait, rattrapé
  const A = ARCH(f);
  if (inR(f, 652, 722)) S.hat = { x: A[0] - 0.75, y: 1.55 + 0.04 * Math.sin(f * 0.3), z: A[2] - 0.2, rz: 0.25, s: 1.3 };
  if (inR(f, 1280, 1334)) { const k = ramp(f, 1280, 1334), y = 1.5 + 1.2 * 4 * k * (1 - k) + 0.4 * (1 - k); S.hat = { x: A[0] + 0.1 * Math.sin(k * 6), y: Math.max(1.3, y), z: A[2] + 0.4, rz: 0.6 * Math.sin(k * 9), rx: 0.4 * k, s: 1.6 }; }
  if (inR(f, 1334, 1374)) S.hat = { x: A[0] - 0.5, y: 0.95, z: A[2] + 0.5, rz: 0.2, s: 1.3 };
  return S;
};

// ---------- caméras ----------
const mk = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, dist: Math.hypot(look[0] - pos[0], look[1] - pos[1], look[2] - pos[2]), roll });
const hookCam = (f) => { const z = f >= 1374 ? 0 : Zs(f); return mk([0.4 * Math.sin(f * 0.03), 1.0 - 0.0003 * (f % 1485), z + 5.5], [0, 2.4, z - 0.3], 40, 0.02 * Math.sin(f * 0.04)); };
const plantCam = (f) => { const z = Zs(f); return mk([2.4, 3.5, z + 5.2], [0.1, 2.3, z + 0.5], 40, 0); };
const CAMS = [
  { f: 452, ...frameOn(ARCH(452), { headW: 0.36, yaw: 12, low: 8, s: SC, frameY: 0.42 }), cut: 1, creep: 0.001 },
  { f: 489, ...frameOn(ARCH(489), { headW: 0.6, yaw: 8, low: 6, s: SC, frameY: 0.42 }), move: 6, punch: [500, 545], creep: 0.0006 },
  { f: 630, ...frameTwo(CHEF(630), ARCH(630), { headW: 0.24, yaw: -8, low: 8, s: SC, frameY: 0.4 }), cut: 1, creep: 0.001 },
  { f: 700, ...frameOn(ARCH(700), { headW: 0.4, yaw: 10, low: 10, s: SC, frameY: 0.42 }), move: 8, creep: 0.001, punch: [704] },
  { f: 1278, ...frameOn(ARCH(1278), { headW: 0.4, yaw: -14, low: 6, s: SC, frameY: 0.44 }), cut: 1, creep: 0.001 },
  { f: 1334, ...frameOn(ARCH(1334), { headW: 0.62, yaw: 6, low: 5, s: SC, frameY: 0.44 }), move: 6, punch: [1340], creep: 0.0006 },
];
const base = (f) => {
  const z = Zs(f);
  if (f < 148 || f >= 1374) return hookCam(f);
  if (inR(f, 148, 274)) return crane([0, 0, z], f, 148, 126, { from: { r: 7, h: 2.0, yaw: 25, lookUp: 2.0 }, to: { r: 30, h: 8.5, yaw: -22, lookUp: 1.5 }, fov: 44 });
  if (inR(f, 274, 338)) return mk([-4.5, 1.9, z + 13], [-0.5, 2.3, z - 30], 46);
  if (inR(f, 338, 395)) return mk([-1, 6.2, z + 15.5], [0, 1.0, z + 3], 46);
  if (inR(f, 395, 452) || inR(f, 1018, 1154)) return plantCam(f);
  if (inR(f, 580, 630)) { const a = ends1(); return mk([a[0] + 3.6, 1.2, a[2] + 5.5], [a[0] - 0.6, 1.5, a[2] - 0.4], 44, 0.05); }
  if (inR(f, 750, 788)) return mk([1.0 + 0.002 * (f - 750), 0.75, z + 3.3 - 0.004 * (f - 750)], [0, 0.55, z], 42, 0);
  if (inR(f, 788, 828)) return mk([7.2, 1.7, z + 0.2], [0, 1.9, z + 0.2], 40, 0);
  if (inR(f, 828, 1018)) return mk([0.6 + 0.001 * (f - 828), 2.1, z + 8.2], [-0.55, 2.2, z], 50, 0);
  if (inR(f, 1154, 1236)) return mk([2.5, 4.4, Zs(1195) + 10.5], [0, 1.5, Zs(1195) + 0.5], 44, 0.04);
  if (inR(f, 1236, 1278)) return mk([0.5, 1.1, Zs(1257) + 6.2], [0, 2.2, Zs(1257)], 42, 0.03);
  return calm(CAMS, f);
};
const ends1 = () => { const z = Zs(600), d = DIR.L, L = Math.hypot(d[0], d[1]); return [d[0] / L * (D0 + 0.9), 0, z + d[1] / L * (D0 + 0.9)]; };
const TRS = [[148, 'push', 1], [274, 'push', 1], [338, 'whip', 1], [395, 'push', 1], [452, 'whip', -1], [580, 'whip', 1], [630, 'push', 1], [750, 'push', 1], [788, 'push', 1], [828, 'push', 1], [1018, 'whip', -1],
  [1154, 'whip', 1], [1236, 'push', 1], [1278, 'whip', -1], [1334, 'push', 1], [1374, 'whip', 1]];
export const camAt = (f) => {
  for (const [b, type, dir] of TRS) if (f >= b - 5 && f < b + 5) return transition(type, base(b - 6), base(b + 4), f, b - 5, 10, { dir });
  let c = base(f);
  if (inR(f, 580, 630) && f % 3 === 0) c = shake(c, f, 580, 0.004, 50);
  if (f >= 1340 && f < 1352) c = shake(c, f, 1340, 0.01, 10);
  return c;
};
export const dofAt = (f) => { const C = camAt(f); const id = shotAt(f).id; const wide = ['ile', 'cote', 'essai', 'arrivee'].includes(id); return { focus: C.dist ?? 5, cinf: wide ? 0.5 : 2, near: 1.2 }; };

// ---------- effets 3D ----------
export const envAt = (f) => ({ motes: 0.04, wind: [0.8, 0], sea: { y: -7.5, amp: 0.25, col: '#2f9ab4', deep: '#1d6a88', foam: '#f2fbff' } });

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.chef = { tunic: '#1fa05a', skin: '#8a5a38', cap: '#f2c230', hair: '#1c1210', brows: '#1c1210', head: 1.08, legs: 0.95, belt: '#f2c230' };
  O.arch = { tunic: '#a4a05a', skin: '#e4b48c', hat: 'paille', hatCol: '#d8c08a', hatBand: '#7a4a2a', moustache: '#3a2a22', brows: '#3a2a22', buttons: true, belt: '#6a4a2a', head: 1.1, legs: 1.05 };
  O.archNu = { tunic: '#a4a05a', skin: '#e4b48c', hair: '#4a3a30', mop: 'quiff', moustache: '#3a2a22', brows: '#3a2a22', buttons: true, belt: '#6a4a2a', head: 1.1, legs: 1.05 };
  const cols = { L: '#e8483a', R: '#2f7ad8', B: '#f2c230' }, skins = ['#f0c8a0', '#8a5a38', '#e8b890', '#a8714a', '#f2cfae', '#c89060'], hairs = ['#3a2a22', '#1c1210', '#8a5a1a', '#c8862a', '#5a3418', '#1c1210'];
  for (const k of ['L', 'R', 'B']) for (let i = 0; i < NTEAM; i++) O['t' + k + i] = { tunic: cols[k], skin: skins[(i + (k === 'R' ? 2 : k === 'B' ? 4 : 0)) % 6], hair: hairs[(i * 5 + (k === 'B' ? 1 : 0)) % 6], mop: ['mop', 'quiff', 'spiky'][i % 3], brows: '#2a2a30', head: 1.0, legs: 0.95 + 0.04 * (i % 3) };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I_ = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I_.bob, 3), tilt: q(I_.tilt, 0), headTilt: q(I_.headTilt, 0), ...o }; };
const talk = (f, a, b) => (f >= a && f < b ? { talk: true } : {});
const face = (dx, dz) => Math.atan2(dx, dz);

export const actorsAt = (f, T) => {
  const out = [], z = Zs(f), w = walking(f), u = uAt(f);
  const A = (who, seed, o, pos, ex = {}) => out.push(R_(T, who, life(f, seed, o), pos, { ground: DECK, ...ex }));
  const stepP = w ? q((f / (PER * 1.6)) % 1, 2) : 0;
  const t = tension(f), CP = camAt(f).pos;
  // les trois équipes : six personnes par corde, tournées vers la statue, penchées en arrière quand la corde est tendue
  for (const k of ['L', 'R', 'B']) {
    const d = DIR[k], L = Math.hypot(d[0], d[1]), ux = d[0] / L, uz = d[1] / L;
    for (let i = 0; i < NTEAM; i++) {
      const dd = D0 + 0.55 + DN * i, pos = [ux * dd + 0.0, 0, z + uz * dd], tk = t[k];
      if (Math.hypot(pos[0] - CP[0], pos[2] - CP[2]) < 2.6) continue;   // jamais un figurant collé à la caméra
      const strain = tk > 0.75;
      A('t' + k + i, 60 + i + (k === 'R' ? 10 : k === 'B' ? 20 : 0), { expr: strain ? (i % 2 ? 'determined' : 'pained') : 'neutral', L: 'carry', R: 'carry', tilt: q(strain ? 7 + 2 * Math.sin(f * 0.2 + i) : 0, 1), look: 0.1, step: w ? stepP : 0, mark: undefined, marks: false },
        pos, { s: SC * (0.97 + 0.05 * ((i * 7) % 3)), yaw: face(-ux, -uz) });
    }
  }
  const chef = (o, ex = {}) => A('chef', 3, o, CHEF(f), { s: SC, yaw: face(-1.2, -0.3), ...ex });
  const arch = (o, who = 'arch', ex = {}) => A(who, 9, o, ARCH(f), { s: SC, yaw: face(-1.5, -0.6), ...ex });
  // ---------- 0-148 accroche (la statue seule, on voit les cordes) : personne d'autre dans le cadre ----------
  // ---------- 148-338 : la cheffe regarde la statue marcher, de loin ----------
  if (inR(f, 148, 338)) { chef({ expr: 'proud', L: 'hang', R: 'point', look: -0.4, step: stepP }); }
  // ---------- 338-452 l'essai : la cheffe donne le signal ----------
  if (inR(f, 338, 452)) { chef({ expr: 'determined', ...posesAt([[338, 'hip', 'point'], [420, 'hip', 'up']], f), look: -0.5, ...talk(f, 338, 429) }); }
  // ---------- 452-580 l'archéologue secoue la tête puis se moque ----------
  if (inR(f, 452, 489)) arch({ expr: 'stern', L: 'cheek', R: 'hang', look: -0.4, headTilt: q(8 * Math.sin((f - 452) * 0.5), 0), ...talk(f, 452, 489) });
  if (inR(f, 489, 580)) arch({ expr: f < 540 ? 'smug' : 'laugh', L: 'hip', R: f < 540 ? 'shrug' : 'hip', look: -0.5, headTilt: f < 540 ? 6 : 3, ...talk(f, 489, 580) });
  if (inR(f, 489, 580)) chef({ expr: 'determined', L: 'hip', R: 'hip', look: -0.2 });
  // ---------- 580-630 les cordes se tendent (les équipes seules, en gros plan) ----------
  // ---------- 630-750 pari : il ôte son chapeau ----------
  if (inR(f, 630, 750)) { arch({ expr: f < 722 ? 'sly' : 'smug', L: f < 652 ? 'hip' : 'show', R: 'hip', look: -0.5, headTilt: 5, ...talk(f, 630, 722) }, f < 652 ? 'arch' : 'archNu');
    chef({ expr: 'determined', L: 'hip', R: 'hip', look: 0.3 }); }
  // ---------- 750-1018 explication : la cheffe montre ----------
  if (inR(f, 750, 1018)) chef({ expr: 'proud', L: 'hang', R: f < 828 ? 'point' : 'show', look: -0.5, step: stepP });
  if (inR(f, 750, 1018)) arch({ expr: f < 960 ? 'smug' : 'squint', L: 'hip', R: 'hip', look: -0.5, step: stepP }, 'archNu');
  // ---------- 1018-1154 plant (close-up sur les cordes) : personne dans le cadre ----------
  // ---------- 1154-1278 arrivée ----------
  if (inR(f, 1154, 1278)) { chef({ expr: 'grin', L: 'up', R: 'up', look: -0.5, step: stepP }); arch({ expr: f < 1236 ? 'squint' : 'shock', L: 'hip', R: 'hip', look: -0.5, step: stepP }, 'archNu'); }
  // ---------- 1278-1374 le chapeau tombe, il le rattrape, bouche ouverte ----------
  if (inR(f, 1278, 1374)) { arch({ expr: f < 1334 ? 'shock' : 'dazed', ...posesAt([[1278, 'hang', 'hang'], [1305, 'reach', 'reach'], [1330, 'hang', 'hang']], f), look: -0.4, headTilt: -4 }, f < 1318 ? 'archNu' : 'arch'); }
  // ---------- 1374-1485 boucle : retour au gros plan du début, la cheffe sourit au bord ----------
  return out;
};
export const fxAt = () => [];
