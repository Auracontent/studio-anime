// « Pour sauver la tour, ils creusent dessous » (Histoire vraie, Pise) — 54,5 s, 30 fps, 1635 images. Cadres calés sur phrases.json (whisper).
// Monde : web/world.js (tour penchée à l'origine, plomb et tuyaux côté haut -x, barrière FERMÉ, coupe du sol x = 300, table bancale x = -300).
// Héros : l'ingénieur (gilet orange, casque jaune). Moqueur : le passant turquoise au chapeau de paille. Figurants : 2 ouvriers, 2 visiteurs.
// Plant : blocs de plomb au pied du côté haut (phrase 3, image 283) -> retour (image 1420) : même cadre, pied nu.
import { M as E, frameOn, frameTwo, lerp, ramp, clamp, idle, blinkAt, q, calm, transition, shake, posesAt } from '../motion.js';
import { mood, blendMood } from '../moods.js';
import { TILT_A, TILT_B, SEC, TAB } from './world.js';
export const FPS = 30, TOTAL = 1635, DECK = 0;
export const LOOP = true;
export const CHAR3 = false;
export const SHOTS = [
  ['hook', 0], ['large', 82], ['penche', 162], ['ferme', 227], ['plomb', 283], ['aide', 394], ['tuyaux', 467], ['poignee', 557], ['passant', 628], ['replique', 666],
  ['encore', 730], ['pari', 804], ['ecrouler', 860], ['inquiet', 884], ['tuvois', 914], ['solmou', 940], ['sansterre', 1052], ['affaisse', 1099], ['table', 1130], ['niveau', 1243],
  ['recule', 1289], ['sommet', 1334], ['plombnu', 1420], ['paie', 1466], ['queue', 1514], ['fin', 1570],
].map(([id, a], i, arr) => ({ id, a, b: (arr[i + 1]?.[1] ?? TOTAL) - 1 }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const inR = (f, a, b) => f >= a && f < b;
const sm = (f, a, b) => E.smooth(ramp(f, a, b));

// ---------- lumière ----------
const DORE = mood('dore'), JOUR = mood('jour'), SOIR = mood('soir'), EXPL = mood('explication');
export const BEATS = [['accroche', 0], ['decor', 82], ['moqueur', 628], ['montees', 730], ['explication', 914], ['resultat', 1264]];
export const lightFor = (S, f) => {
  if (f < 50) return DORE;
  if (f < 120) return blendMood(DORE, JOUR, ramp(f, 50, 120));
  if (f < 730) return JOUR;
  if (f < 914) return blendMood(JOUR, SOIR, ramp(f, 730, 900) * 0.55);
  if (f < 944) return blendMood(blendMood(JOUR, SOIR, 0.55), EXPL, ramp(f, 914, 944));
  if (f < 1264) return EXPL;
  if (f < 1290) return blendMood(EXPL, DORE, ramp(f, 1264, 1290));
  return DORE;
};

// ---------- monde animé ----------
export const worldAt = (f) => {
  const S = { tilt: TILT_A };
  S.sway = f < 82 ? 0.009 * Math.sin(f * 0.11) * (1 - sm(f, 40, 82)) : inR(f, 804, 914) ? 0.006 * Math.sin(f * 0.33) * sm(f, 830, 860) : 0;
  S.lead = inR(f, 283, 378) ? sm(f, 283, 378) : f < 283 ? 0 : f < 1300 ? 1 : 1 - sm(f, 1300, 1380);
  const gone = f >= 1380;
  S.pipes = f < 467 ? 0 : gone ? 0 : f < 1300 ? sm(f, 467, 540) : 1 - sm(f, 1300, 1380);
  S.dirt = f < 520 ? 0 : f < 1300 ? sm(f, 520, 640) : 1 - sm(f, 1300, 1380);
  S.chunks = inR(f, 520, 640) || inR(f, 730, 914) ? 1 : 0;
  if (f >= 1289) { S.tilt = f < 1400 ? lerp(TILT_A, TILT_B, sm(f, 1289, 1400)) : TILT_B; S.flag = true; }
  if (f >= 1480 && f < 1570) S.flag = true;
  S.sec = inR(f, 1052, 1130) ? sm(f, 1052, 1130) : f >= 1130 && f < 1264 ? 1 : 0;
  S.arrows = inR(f, 940, 1130) ? sm(f, 940, 970) * (1 - sm(f, 1100, 1130)) : 0;
  S.table = f < 1175 ? 0 : f < 1228 ? 0.5 * sm(f, 1175, 1228) : 0.5 + 0.5 * sm(f, 1228, 1262);
  S.showSec = f >= 905 && f < 1140; S.showTab = f >= 1120 && f < 1275;
  return S;
};

// ---------- caméras ----------
const HERO = [-3.2, 0, 5.2], PASS = [-1.2, 0, 6.0], WA = [-5.0, 0, 4.4];
const HEROP = [-3.5, 0, 4.6], WAP = [-5.1, 0, 4.8];
const HEROB = [3.0, 0, 8.8], TOUR = [6.9, 0, 8.8];
const QP = [0.9, 0, 4.4];
const HOOK = { pos: [-3.2, 10.5, 9.5], look: [2.6, 14.4, 0], fov: 52, dist: 10 };
const PLOMB = frameTwo(HEROP, WAP, { headW: 0.24, yaw: -22, low: 8 });          // plant : même cadre à l'image 283 et à l'image 1420
const SECH = [SEC[0] - 4.6, 0, 6.5];
const CAMS = [
  { f: 0, ...HOOK, creep: 0.0022, punch: [20] },
  { f: 82, pos: [-10, 4.5, 24], look: [1.5, 7.5, 0], fov: 50, dist: 27, move: 26, creep: 0.0008 },
  { f: 162, pos: [9, 1.4, 12], look: [1.8, 8.0, 0], fov: 54, dist: 15, move: 14, creep: 0.001 },
  { f: 227, ...frameTwo(HEROB, TOUR, { headW: 0.22, yaw: -8, low: 6 }), move: 10 },
  { f: 283, ...PLOMB, move: 10, creep: 0.0012 },
  { f: 394, ...frameOn(HEROP, { headW: 0.4, yaw: -24, low: 6 }), move: 8 },
  { f: 467, ...frameTwo([-5.2, 0, 4.0], [-4.0, 0, 5.2], { headW: 0.24, yaw: -4, low: 6 }), move: 10 },
  { f: 557, pos: [-2.6, 2.6, 7.6], look: [-4.8, 1.5, 3.0], fov: 48, dist: 6, move: 10, creep: 0.0012 },
  { f: 628, ...frameOn(PASS, { headW: 0.42, yaw: -14, low: 8, s: 0.95 }), move: 8 },
  { f: 666, ...frameOn(PASS, { headW: 0.62, yaw: -10, low: 4, frameY: 0.42, s: 0.95 }), move: 6, punch: [672] },
  { f: 730, ...frameTwo(HERO, PASS, { headW: 0.23, yaw: -10, low: 6 }), move: 10 },
  { f: 804, ...frameTwo(HERO, PASS, { headW: 0.26, yaw: 8, low: 8 }), move: 8, punch: [830] },
  { f: 860, ...frameOn(PASS, { headW: 0.3, yaw: -34, low: 22, dutch: 4 }), move: 10 },
  { f: 884, ...frameOn(HERO, { headW: 0.5, yaw: -14, low: 0, frameY: 0.42, dutch: 3 }), move: 7, punch: [892] },
  { f: 914, pos: [SEC[0] + 0.5, 4.2, 28], look: [SEC[0] + 0.5, 5.0, 0], fov: 50, dist: 28, creep: 0.0006 },
  { f: 940, pos: [SEC[0] + 0.5, -1.2, 13], look: [SEC[0] + 0.5, -2.2, 0], fov: 50, dist: 13, move: 10 },
  { f: 1052, pos: [SEC[0] - 1.0, 0.8, 16], look: [SEC[0] - 1.0, 0.4, 0], fov: 50, dist: 16, move: 10 },
  { f: 1099, pos: [SEC[0], 6.5, 26], look: [SEC[0], 6.5, 0], fov: 50, dist: 26, move: 12, creep: 0.0006 },
  { f: 1130, pos: [TAB[0] - 1.0, 3.4, 14.5], look: [TAB[0] - 1.0, 2.7, 0], fov: 48, dist: 14.5, move: 10, creep: 0.001 },
  { f: 1243, pos: [TAB[0] - 0.5, 3.0, 12], look: [TAB[0] - 0.4, 2.6, 0], fov: 46, dist: 12, move: 10, punch: [1250] },
  { f: 1289, pos: [-9, 3, 22], look: [1.5, 9.5, 0], fov: 50, dist: 24, move: 8, creep: 0.0008 },
  { f: 1334, pos: [-2.5, 11, 9], look: [2.0, 15.4, 0], fov: 50, dist: 9.7, move: 12, creep: 0.0014 },
  { f: 1420, ...PLOMB, move: 10, creep: 0.0012 },
  { f: 1466, ...frameTwo(HERO, PASS, { headW: 0.24, yaw: -8, low: 6 }), move: 8, punch: [1480] },
  { f: 1514, ...frameTwo(QP, [3.0, 0, 4.4], { headW: 0.24, yaw: 4, low: 8 }), move: 10 },
  { f: 1570, ...HOOK, move: 26, creep: 0.0022 },
];
const TRS = [[914, 'push', 1], [1130, 'whip', 1], [1264, 'whip', -1]];
const base = (f) => calm(CAMS, f);
export const camAt = (f) => {
  for (const [b, type, dir] of TRS) if (f >= b - 6 && f < b + 5) return transition(type, base(b - 7), base(b + 5), f, b - 6, 11, { dir });
  let c = base(f);
  if (f >= 884 && f < 900) c = shake(c, f, 884, 0.03, 12);
  return c;
};
export const dofAt = (f) => { const C = camAt(f); const id = shotAt(f).id; const wide = ['large', 'penche', 'recule', 'tuvois', 'affaisse'].includes(id); return { focus: C.dist ?? 6, cinf: wide ? 0.5 : 3, near: 1.4 }; };

// ---------- effets 3D ----------
export const envAt = (f) => {
  const E_ = { motes: 0.03, wind: [1.2, 0] };
  if (inR(f, 520, 640) || inR(f, 730, 914)) E_.smoke = [{ at: [-4.6, 1.5, 3.2], f0: 520, f1: 914, rate: 0.7, col: '#c8a878', size: 0.7, rise: 0.8 }];
  return E_;
};

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.ing = { tunic: '#f27a1a', skin: '#c98b62', hat: 'hardhat', hatCol: '#f2c230', brows: '#2a1a12', pattern: 'stripes', patternCol: '#f4f1e6', belt: '#3a2a22', buttons: true, head: 1.08, legs: 0.98 };
  O.pass = { tunic: '#1f9aa8', skin: '#f0c8a0', hat: 'paille', moustache: '#2b211c', brows: '#2b211c', lapels: true, buttons: true, stout: true, head: 1.1, legs: 0.92 };
  O.ouvA = { tunic: '#f2c230', skin: '#8a5a38', hat: 'hardhat', hatCol: '#f4f1e6', brows: '#1c1210', thin: true, head: 1.06, legs: 1.05 };
  O.ouvB = { tunic: '#3a7ad8', skin: '#e8b890', hat: 'hardhat', hatCol: '#d8321f', brows: '#3a2416', stout: true, head: 1.06 };
  O.visA = { tunic: '#d8528a', skin: '#e8b890', hair: '#e8c060', brows: '#a8782a', mop: 'quiff', head: 1.08 };
  O.visB = { tunic: '#7a3aa8', skin: '#a8703e', hair: '#1c1210', brows: '#1c1210', mop: 'mop', head: 1.08, thin: true };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I_ = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I_.bob, 3), tilt: q(I_.tilt, 0), headTilt: q(I_.headTilt, 0), ...o }; };
const talk = (f, a, b) => (f >= a && f < b ? { talk: true } : {});

export const actorsAt = (f, T) => {
  const out = [];
  const A = (who, seed, o, pos, ex = {}) => out.push(R_(T, who, life(f, seed, o), pos, { ground: pos[1], ...ex }));
  const sh = shotAt(f).id;
  const alt = (n) => Math.floor(f / n) % 2;
  // ---------- le large, la tour penche, la barrière ----------
  if (inR(f, 82, 162)) { A('ing', 3, { expr: 'shock', L: 'hang', R: 'up', look: 0.8 }, [3.2, 0, 7.0], { s: 1.0 }); A('visA', 11, { expr: 'shock', L: 'hang', R: 'point', look: 0.8 }, [5.2, 0, 7.4], { s: 0.9 }); A('visB', 12, { expr: 'nervous', L: 'cheek', R: 'hang', look: 0.8 }, [-1.6, 0, 7.4], { s: 0.9 }); }
  if (inR(f, 162, 227)) { A('visA', 11, { expr: 'shock', L: 'hang', R: 'point', look: 0.8 }, [5.8, 0, 8.2], { s: 0.9 }); A('visB', 12, { expr: 'nervous', L: 'hang', R: 'hang', look: 0.8 }, [7.3, 0, 8.6], { s: 0.9 }); }
  if (inR(f, 227, 283)) { A('ing', 3, { expr: 'deadpan', L: 'cross', R: 'cross', look: 0.9 }, HEROB, { s: 1.0 }); A('visA', 11, { expr: 'pained', L: 'shrug', R: 'shrug', look: -0.7 }, TOUR, { s: 0.9 }); A('visB', 12, { expr: 'pained', L: 'hang', R: 'cheek', look: -0.7 }, [8.3, 0, 9.0], { s: 0.9 }); }
  // ---------- plomb : les ouvriers portent, l'ingénieur dirige ----------
  if (inR(f, 283, 394)) {
    const k = sm(f, 283, 340), walk = f < 340 && f > 290;
    A('ouvA', 21, { expr: 'pained', L: 'carry', R: 'carry', look: 0.5, ...(walk ? { step: f * 0.5 } : {}) }, [lerp(-7.6, WAP[0], k), 0, WAP[2]], { s: 1.0 });
    A('ing', 3, { expr: f < 340 ? 'determined' : 'squint', ...posesAt([[283, 'hip', 'point'], [340, 'hip', 'point'], [360, 'chin', 'hip']], f), look: -0.5 }, HEROP, { s: 1.0 });
  }
  if (inR(f, 394, 467)) {
    A('ing', 3, { expr: f < 438 ? 'pained' : 'nervous', L: 'chin', R: 'hip', look: -0.5, headTilt: 3 }, HEROP, { s: 1.0 });
    A('ouvA', 21, { expr: 'pained', L: 'hang', R: 'cheek', look: 0.5 }, WAP, { s: 1.0 });
  }
  // ---------- tuyaux et terre ----------
  if (inR(f, 467, 628)) {
    const dig = alt(10);
    A('ouvA', 21, { expr: 'determined', L: dig ? 'lift' : 'reach', R: dig ? 'reach' : 'lift', holdR: 'tool', look: 0.7, wv: f * 0.5 }, [-5.4, 0, 3.7], { s: 1.0 });
    A('ouvB', 22, { expr: 'determined', L: dig ? 'reach' : 'lift', R: dig ? 'lift' : 'reach', holdL: 'tool', look: 0.7, wv: f * 0.5 + 1 }, [-5.0, 0, 5.0], { s: 1.0 });
    A('ing', 3, { expr: 'determined', ...posesAt([[467, 'hip', 'point'], [557, 'hip', 'point']], f), holdL: f > 560 ? 'plan' : undefined, look: 0.7 }, [-3.4, 0, 6.0], { s: 1.0 });
  }
  // ---------- le passant se moque ----------
  if (inR(f, 628, 730)) {
    const ex = f < 666 ? 'smug' : 'laugh';
    A('pass', 7, { expr: ex, ...posesAt([[628, 'hip', 'point'], [666, 'belly', 'point'], [700, 'belly', 'point']], f), look: 0.7, headTilt: 4, ...talk(f, 666, 730) }, PASS, { s: 0.95 });
    if (f >= 666) A('ing', 3, { expr: 'determined', L: 'hip', R: 'hip', look: -0.3 }, [HERO[0] - 0.3, 0, HERO[2] - 0.4], { s: 1.0, });
  }
  if (inR(f, 730, 804)) {
    A('ing', 3, { expr: f < 770 ? 'determined' : 'smile', ...posesAt([[730, 'hip', 'point'], [770, 'hip', 'reach']], f), holdR: undefined, look: 0.6 }, HERO, { s: 1.0 });
    A('pass', 7, { expr: f < 770 ? 'squint' : 'sly', L: 'hip', R: 'cheek', look: 0.7, headTilt: 3 }, PASS, { s: 0.95 });
    A('ouvA', 21, { expr: 'determined', L: alt(10) ? 'lift' : 'reach', R: 'reach', holdR: 'tool', look: 0.7, wv: f * 0.5 }, [-5.4, 0, 3.7], { s: 1.0 });
  }
  if (inR(f, 804, 860)) {
    A('ing', 3, { expr: 'determined', L: 'hip', R: 'point', look: 0.6 }, HERO, { s: 1.0 });
    A('pass', 7, { expr: f < 830 ? 'sly' : 'smug', ...posesAt([[804, 'hip', 'show'], [830, 'hip', 'show']], f), holdR: 'bill', look: -0.7, headTilt: 4, ...talk(f, 804, 860) }, PASS, { s: 0.95 });
  }
  if (inR(f, 860, 884)) A('pass', 7, { expr: 'smug', L: 'hip', R: 'point', look: 0.9, headTilt: 5 }, PASS, { s: 0.95 });
  if (inR(f, 884, 914)) A('ing', 3, { expr: 'nervous', L: 'head', R: 'hang', look: 0.9, headTilt: 3 }, HERO, { s: 1.0 });
  // ---------- explication : l'ingénieur devant les schémas ----------
  if (inR(f, 914, 1130)) {
    const pt = f >= 1052;
    A('ing', 3, { expr: f < 1052 ? 'grin' : 'proud', ...posesAt([[914, 'show', 'hip'], [1052, 'hip', 'point']], f), holdL: f < 1052 ? 'plan' : undefined, look: 0.9 }, SECH, { s: 1.0 });
  }
  if (inR(f, 1130, 1264)) {
    A('ing', 3, { expr: f < 1243 ? 'grin' : 'proud', ...posesAt([[1130, 'show', 'hip'], [1175, 'hip', 'point'], [1243, 'hip', 'up']], f), look: 0.9 }, [TAB[0] - 3.4, 0, 2.2], { s: 1.0 });
  }
  // ---------- résultat ----------
  if (inR(f, 1289, 1334)) A('ing', 3, { expr: 'smile', L: 'hip', R: 'up', look: 0.9 }, [-4.6, 0, 9.0], { s: 1.0 });
  if (inR(f, 1420, 1466)) {
    A('ing', 3, { expr: 'proud', L: 'hip', R: 'hip', look: -0.4, headTilt: 3 }, HEROP, { s: 1.0 });
    A('ouvA', 21, { expr: 'grin', L: 'hang', R: 'wave', look: 0.4 }, WAP, { s: 1.0 });
  }
  if (inR(f, 1466, 1514)) {
    A('ing', 3, { expr: 'smile', L: 'hip', R: 'show', look: -0.5 }, HERO, { s: 1.0 });
    A('pass', 7, { expr: f < 1490 ? 'shock' : 'pained', ...posesAt([[1466, 'head', 'hang'], [1490, 'show', 'hang']], f), holdL: f >= 1490 ? 'bill' : undefined, look: 0.7, headTilt: 3 }, PASS, { s: 0.95 });
  }
  if (inR(f, 1514, 1570)) {
    const k = sm(f, 1514, 1540);
    A('pass', 7, { expr: f < 1545 ? 'dazed' : 'smile', L: 'hang', R: 'hang', look: 0.8, ...(k < 1 ? { step: f * 0.4 } : {}) }, [lerp(-0.8, QP[0], k), 0, QP[2]], { s: 0.95 });
    A('visA', 11, { expr: 'smile', L: 'hang', R: 'cheek', look: 0.7 }, [3.0, 0, 4.4], { s: 0.9 });
    A('visB', 12, { expr: 'grin', L: 'hang', R: 'point', look: 0.8 }, [4.4, 0, 4.5], { s: 0.9 });
  }
  return out;
};
export const fxAt = () => [];
