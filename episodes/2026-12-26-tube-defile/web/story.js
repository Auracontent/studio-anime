// « Un tube en carton au-dessus de la foule » (Vie quotidienne, défilé de village, plein soleil) — 55,4 s, 30 fps, 1663 images. Cadres calés sur phrases.json (whisper).
// Monde : web/world.js (rue de village, muret d'Enzo, tube-périscope en carton piloté par worldAt, rayons de lumière, bulle « rétro »).
// Héros : Malo, 10 ans (t-shirt rouge, casquette moutarde). Mamie (robe turquoise, chapeau de paille, pliant). Moqueur : Enzo (maillot vert et jaune, jumelles neuves).
// Plant : aucun (voir NOTES.md).
import { M as E, frameOn, frameTwo, lerp, ramp, clamp, idle, blinkAt, q, calm, transition, shake, posesAt, follow, orbit, crane, tremble } from '../motion.js';
import { mood, blendMood, beatMood } from '../moods.js';
import { TUBE, MURET, PARADE } from './world.js';
export const FPS = 30, TOTAL = 1663, DECK = 0;
export const LOOP = true;
export const CHAR3 = true;
export const SHOTS = [
  ['hook', 0], ['malo', 45], ['decor', 105], ['mamie', 186], ['dos', 274], ['enzo', 345], ['replique', 455], ['miroir1', 493], ['baguette', 576], ['miroir2', 661], ['pari', 720],
  ['fanfare', 808], ['serre', 842], ['pliant', 870], ['ciel', 930], ['inquiet', 995], ['expl1', 1086], ['expl2', 1187], ['retro', 1252], ['penche', 1329], ['oeil', 1396], ['vue', 1434],
  ['enzo2', 1534], ['demande', 1615],
].map(([id, a], i, arr) => ({ id, a, b: (arr[i + 1]?.[1] ?? TOTAL) - 1 }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const inR = (f, a, b) => f >= a && f < b;
const sm = (f, a, b) => E.smooth(ramp(f, a, b));
const keys = (f, pts) => { if (f <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (f <= pts[i][0]) return lerp(pts[i - 1][1], pts[i][1], E.smooth(ramp(f, pts[i - 1][0], pts[i][0]))); return pts[pts.length - 1][1]; };

// ---------- lumière : plein soleil chaud, du jour vers le soir pendant les montées, bleu clair pour l'explication, doré au résultat ----------
export const BEATS = [['accroche', 0], ['decor', 105], ['moqueur', 345], ['montees', 493], ['explication', 1086], ['resultat', 1329]];
export const lightFor = (S, f) => {
  const b = beatMood(BEATS, f, TOTAL, { accroche: 'jour', decor: 'jour', moqueur: 'jour', montees: ['jour', 'jour'], explication: 'explication', resultat: 'dore' });
  if (inR(f, 930, 1086)) return blendMood(b, mood('froid', { sat: 1.1 }), 0.4);
  if (inR(f, 1086, 1329)) return blendMood(b, mood('jour'), 0.4);
  if (f >= 1329) return blendMood(b, mood('jour'), 0.5);
  return b;
};

// ---------- positions ----------
const MALO = [TUBE[0] + 0.55, 0, TUBE[2] + 0.05], SM = 0.72;
const MAMIE = [TUBE[0] - 0.95, 0, TUBE[2] + 0.35], SG = 0.85;
const ENZO = [MURET[0] - 0.2, 0.95, MURET[2]], SE = 1.0;
const COP1 = [MURET[0] + 1.7, 0, MURET[2] + 0.2], COP2 = [MURET[0] - 2.0, 0, MURET[2] + 0.4];
const PEAK = [TUBE[0] - 0.55, 0, TUBE[2] + 0.5];   // mamie colle l'œil : près de la fenêtre du bas
// hauteur du haut du tube (m) : il monte au-dessus des têtes, descend quand Malo colle un miroir
const topAt = (f) => keys(f, [[0, 2.4], [60, 3.05], [440, 3.05], [470, 2.1], [493, 1.95], [560, 1.95], [585, 3.05], [650, 3.05], [661, 1.95], [708, 1.95], [735, 3.05], [1329, 3.05], [1345, 3.0], [1663, 3.05]]);
// ---------- le monde ----------
export const worldAt = (f) => {
  const S = {};
  const top = topAt(f), shk = inR(f, 870, 930) ? 0.04 : 0.015;
  S.tube = { top, sway: 0.05 * Math.sin(f * 0.11) + (inR(f, 842, 930) ? 0.03 * Math.sin(f * 1.3) : 0), swx: f < 80 ? 0.05 * Math.sin(f * 0.17) : inR(f, 1329, 1372) ? 0.16 * Math.sin(ramp(f, 1329, 1372) * Math.PI) : 0.01 * Math.sin(f * 0.07) + (inR(f, 842, 930) ? 0.025 * Math.sin(f * 1.1) : 0), dx: shk * Math.sin(f * 0.9) };
  S.m1 = f < 493 ? 0 : E.back ? Math.min(1, E.back(ramp(f, 493, 520))) : 1;
  S.m2 = f < 690 ? 0 : E.back ? Math.min(1, E.back(ramp(f, 690, 712))) : 1;
  S.tape = inR(f, 493, 530) ? 1 : inR(f, 661, 700) ? 2 : 0;
  S.view = f >= 1360 ? 2 : f >= 708 ? 1 : 0;
  S.ray = inR(f, 1086, 1329) ? clamp(ramp(f, 1090, 1250), 0, 1) : 0;
  if (inR(f, 1252, 1329)) S.bub = { x: TUBE[0] + 1.05, y: 2.75, z: TUBE[2] - 0.8, s: 0.92 * E.back(ramp(f, 1252, 1274)) };
  // jumelles d'Enzo : au cou, puis devant les yeux
  const eyes = f >= 1534 || inR(f, 840, 870);
  S.jum = eyes ? { x: ENZO[0] + 0.0, y: ENZO[1] + 1.8 * SE, z: ENZO[2] + 0.55, s: 1.7 } : { x: ENZO[0], y: ENZO[1] + 1.15 * SE, z: ENZO[2] + 0.3, s: 1.2, rx: 0.2 };
  if (inR(f, 576, 661)) S.bag = { x: ENZO[0] + 0.3, y: ENZO[1] + 1.8 * SE, z: ENZO[2] + 0.35, rz: -0.9 };
  if (inR(f, 720, 808)) S.ice = { x: ENZO[0] + 0.55, y: ENZO[1] + 1.75 * SE, z: ENZO[2] + 0.35, s: 1.6 };
  return S;
};

// ---------- caméras ----------
const tp = (f) => 1.0 + topAt(f) - 0.65;                     // hauteur du haut du tube
const topCam = (f, off, up = 0.0) => { const y = tp(f); return { pos: [TUBE[0] + off[0], y + off[1], TUBE[2] + off[2]], look: [TUBE[0], y + up, TUBE[2]], fov: 40, dist: Math.hypot(off[0], off[2]), roll: 0 }; };
const botCam = (off, look = [0, 1.15, 0.0]) => ({ pos: [TUBE[0] + off[0], off[1], TUBE[2] + off[2]], look: [TUBE[0] + look[0], look[1], TUBE[2] + look[2]], fov: 40, dist: Math.hypot(off[0], off[2]), roll: 0 });
const CAMS = [
  { f: 45, ...frameOn(MALO, { headW: 0.34, yaw: -10, low: 14, s: SM, head: 1.15, frameY: 0.3 }), cut: 1, creep: 0.001 },
  { f: 186, ...frameOn(MAMIE, { headW: 0.38, yaw: 18, low: 4, s: SG, sit: true, frameY: 0.4 }), cut: 1, creep: 0.001 },
  { f: 345, ...frameOn(ENZO, { headW: 0.34, yaw: -6, low: 9, s: SE, frameY: 0.42 }), cut: 1, creep: 0.001 },
  { f: 455, ...frameOn(ENZO, { headW: 0.6, yaw: 6, low: 6, s: SE, frameY: 0.42 }), move: 6, punch: [462], creep: 0.0006 },
  { f: 576, ...frameTwo(COP2, ENZO, { headW: 0.2, yaw: -10, low: 8, s: 1.0, frameY: 0.36 }), cut: 1, creep: 0.001 },
  { f: 720, ...frameOn(ENZO, { headW: 0.4, yaw: 12, low: 12, s: SE, frameY: 0.42 }), cut: 1, creep: 0.001, punch: [740] },
  { f: 870, ...frameTwo(MAMIE, MALO, { headW: 0.3, yaw: -14, low: 3, s: 0.8, sit: false, frameY: 0.38 }), cut: 1, creep: 0.001 },
  { f: 995, ...frameOn(MALO, { headW: 0.5, yaw: 8, low: 3, s: SM, head: 1.15, frameY: 0.42, dutch: 4 }), cut: 1, creep: 0.0008 },
  { f: 1329, ...frameOn(MALO, { headW: 0.34, yaw: -24, low: 6, s: SM, head: 1.15, frameY: 0.4 }), cut: 1, creep: 0.001 },
  { f: 1396, ...frameOn(PEAK, { headW: 0.4, yaw: 22, low: 4, s: SG, frameY: 0.42 }), cut: 1, creep: 0.001, punch: [1405] },
  { f: 1534, ...frameOn(ENZO, { headW: 0.42, yaw: 6, low: 10, s: SE, frameY: 0.42 }), cut: 1, creep: 0.001 },
];
const base = (f) => {
  if (f < 45) return topCam(f, [1.0 - 0.003 * f, -0.3, 2.7 - 0.004 * f], -0.5);
  if (inR(f, 105, 186)) return crane([0, 0, 1.5], f, 105, 70, { from: { r: 8, h: 3.2, yaw: 18, lookUp: 1.4 }, to: { r: 12, h: 1.8, yaw: -8, lookUp: 1.4 }, fov: 46 });
  if (inR(f, 274, 345)) return { pos: [TUBE[0] - 1.2 + 0.0002 * (f - 274) * 30, 1.25, TUBE[2] + 1.8], look: [TUBE[0] - 0.4, 2.0, -4.0], fov: 48, dist: 6, roll: 0 };
  if (inR(f, 493, 576)) return botCam([0.7 - 0.0015 * (f - 493), 1.3, 1.25], [0.0, 1.05, 0.0]);
  if (inR(f, 661, 720)) return topCam(f, [1.1 - 0.002 * (f - 661), 0.35, 2.1], -0.05);
  if (inR(f, 808, 842)) return { pos: [5.5 - 0.02 * (f - 808), 1.9, 9.5], look: [-0.5, 1.3, -1.0], fov: 46, dist: 11, roll: 0 };
  if (inR(f, 842, 870)) return { pos: [TUBE[0] + 0.2, 1.4, TUBE[2] + 2.4], look: [TUBE[0] - 0.3, 1.5, 0.8], fov: 48, dist: 3, roll: 0 };
  if (inR(f, 930, 995)) return botCam([0.28, 1.2, 1.12 - 0.0015 * (f - 930)], [-0.28, 1.12, 0.0]);
  if (inR(f, 1086, 1187)) return { pos: [TUBE[0] + 10.5, 2.6, 0.55], look: [TUBE[0], 2.1, 0.55], fov: 66, dist: 10.5, roll: 0 };
  if (inR(f, 1187, 1252)) return { pos: [TUBE[0] + 8.5, 2.3, 0.7], look: [TUBE[0], 2.1, 0.7], fov: 62, dist: 8.5, roll: 0 };
  if (inR(f, 1252, 1329)) return { pos: [TUBE[0] + 0.55, 1.95, TUBE[2] + 4.7 - 0.002 * (f - 1252)], look: [TUBE[0] + 0.45, 1.95, TUBE[2]], fov: 42, dist: 4.7, roll: 0 };
  if (inR(f, 1434, 1534)) return botCam([0.5 - 0.0012 * (f - 1434), 1.28, 1.15], [-0.22, 1.1, 0.0]);
    return calm(CAMS, f);
};
const TRS = [[45, 'push', 1], [105, 'push', 1], [186, 'whip', -1], [274, 'push', 1], [345, 'whip', 1], [493, 'whip', -1], [576, 'whip', 1], [661, 'whip', -1], [720, 'whip', 1], [808, 'push', 1], [842, 'push', 1], [870, 'push', 1],
  [930, 'whip', -1], [995, 'push', 1], [1086, 'push', 1], [1252, 'push', 1], [1329, 'push', 1], [1396, 'push', 1], [1434, 'push', 1], [1534, 'whip', 1], [1615, 'push', 1]];
export const camAt = (f) => {
  for (const [b, type, dir] of TRS) if (f >= b - 5 && f < b + 5) return transition(type, base(b - 6), base(b + 4), f, b - 5, 10, { dir });
  let c = base(f);
  if (f >= 870 && f < 930) c = shake(c, f, 870, 0.012, 60);
  if (f >= 455 && f < 466) c = shake(c, f, 455, 0.01, 10);
  return c;
};
export const dofAt = (f) => { const C = camAt(f); const id = shotAt(f).id; const wide = ['decor', 'fanfare', 'expl1', 'expl2'].includes(id); return { focus: C.dist ?? 5, cinf: wide ? 0.5 : ['hook', 'miroir1', 'miroir2', 'ciel', 'vue'].includes(id) ? 2.5 : 2, near: 1.2 }; };

// ---------- effets 3D ----------
export const envAt = (f) => ({ motes: 0.05, wind: [0.3, 0], beams: f < 45 ? [] : undefined });

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.malo = { tunic: '#d8321f', skin: '#f0c8a0', cap: '#e0a820', hair: '#5a3418', brows: '#3a2418', head: 1.15, legs: 0.9 };
  O.mamie = { tunic: '#1fa0b0', skin: '#f0c8a0', hat: 'paille', hair: '#c8c8d0', brows: '#a0a0a8', buttons: true, head: 1.05, legs: 0.85, scarf: '#f4f1e6' };
  O.enzo = { tunic: '#2fa84a', skin: '#e8b890', hair: '#2a2a30', mop: 'spiky', brows: '#2a2a30', pattern: 'vstripes', patternCol: '#f2c230', head: 1.08, legs: 1.05 };
  O.ca = { tunic: '#9a3ad8', skin: '#8a5a38', hair: '#1c1210', mop: 'mop', brows: '#1c1210', head: 1.0 };
  O.cb = { tunic: '#f07a10', skin: '#f2cfae', cap: '#3a6ad8', hair: '#8a5a1a', brows: '#6a4a1a', head: 1.0 };
  O.band = { tunic: '#b8283a', skin: '#e8b890', hat: 'kepi', hatCol: '#f4f1e6', brows: '#2a2a30', buttons: '#f2c230', epaulettes: true, belt: '#f2c230', head: 1.0 };
  O.fa = { tunic: '#f2c230', skin: '#f0c8a0', hat: 'paille', hair: '#3a2a22', brows: '#3a2a22', head: 1.0 };
  O.fb = { tunic: '#e0509a', skin: '#a8714a', hair: '#1c1210', mop: 'mop', brows: '#1c1210', head: 1.05 };
  O.fc = { tunic: '#3a6ad8', skin: '#f2cfae', cap: '#f4f1e6', hair: '#c8862a', brows: '#8a5a1a', head: 1.0 };
  O.fd = { tunic: '#8fd3c7', skin: '#8a5a38', hair: '#1c1210', mop: 'spiky', brows: '#1c1210', head: 1.0 };
  O.fe = { tunic: '#f4f1e6', skin: '#f0c8a0', hat: 'paille', hair: '#9a9aa2', brows: '#9a9aa2', head: 1.0 };
  O.ff = { tunic: '#e8846a', skin: '#e8b890', hair: '#5a3418', mop: 'quiff', brows: '#5a3418', head: 1.0 };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I_ = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I_.bob, 3), tilt: q(I_.tilt, 0), headTilt: q(I_.headTilt, 0), ...o }; };
const talk = (f, a, b) => (f >= a && f < b ? { talk: true } : {});
const OUT = ['fa', 'fb', 'fc', 'fd', 'fe', 'ff'];
const near = (p, list, r) => list.some((c) => Math.hypot(p[0] - c[0], p[1] - c[1]) < r);

export const actorsAt = (f, T) => {
  const out = [];
  const A = (who, seed, o, pos, ex = {}) => out.push(R_(T, who, life(f, seed, o), pos, { ground: DECK, ...ex }));
  // la foule : dos tournés (vers le défilé) ; z de 0,2 à 2,4 ; jamais dans le champ du muret ni du tube
  const folk = ({ n, seed = 1, x0 = -7, x1 = 7, z0 = 0.2, z1 = 2.5, clear = [], rr = 1.0, expr = ['smile', 'grin', 'neutral'], back = true, press = 0, cheer = false }) => {
    for (let i = 0; i < n; i++) {
      const hs = (k) => { const z = Math.sin((i + 1) * 12.9898 * (k + 1) + seed * 78.233) * 43758.5453; return z - Math.floor(z); };
      const x = x0 + (x1 - x0) * hs(1), z = z0 + (z1 - z0) * hs(2) + press * (3.0 - (z0 + (z1 - z0) * hs(2))) * 0.0;
      if (near([x, z], clear, rr)) continue;
      const who = OUT[(i + seed) % OUT.length], ex = back ? 'neutral' : expr[(i + seed) % expr.length];
      const o = { expr: ex, look: (hs(3) - 0.5) * 0.8, seed: 20 + i, L: cheer && i % 3 === 0 ? 'up' : 'hang', R: cheer && i % 2 === 0 ? 'up' : 'hang' };
      out.push(R_(T, who, life(f, 30 + i + seed, o), [x + press * Math.sin(f * 0.5 + i) * 0.04, 0, z + press * 0.0], { ground: DECK, s: 0.98 + 0.14 * hs(6), marks: false, yaw: back ? Math.PI : 0 }));
    }
  };
  const HERO = [[MALO[0], MALO[2]], [MAMIE[0], MAMIE[2]], [TUBE[0], TUBE[2]], [ENZO[0], ENZO[2]], [COP1[0], COP1[2]], [COP2[0], COP2[2]]];
  const MIDX = [MURET[0], MURET[2]];
  const noMuret = [...HERO, [MIDX[0] - 1.0, MIDX[1]], [MIDX[0], MIDX[1]], [MIDX[0] + 1.0, MIDX[1]]];
  const crowd = (o) => folk({ clear: noMuret, ...o });
  // Mamie : toujours sur son pliant, Malo à côté
  const mamie = (o, pos = MAMIE, ex = {}) => A('mamie', 5, { sit: true, seat: 'stool', ...o }, pos, { s: SG, yaw: 0.35, ...ex });
  const malo = (o, pos = MALO, ex = {}) => A('malo', 3, { ...o }, pos, { s: SM, yaw: -0.25, ...ex });
  const enzo = (o, ex = {}) => A('enzo', 9, { ...o }, ENZO, { s: SE, ...ex });
  const cops = (e1, e2) => { A('ca', 12, { expr: e1, L: 'belly', R: 'point', look: -0.5 }, COP1, { s: 1.0 }); A('cb', 13, { expr: e2, L: 'hip', R: 'belly', look: 0.5 }, COP2, { s: 1.05 }); };
  const band = (n = 5) => { if (f < 790) return; const t = (f - 790) / 30; const x0 = f < 1100 ? lerp(3.5, -1.5, E.smooth(clamp((f - 790) / 260, 0, 1))) : -1.5 - (f - 1100) / 30 * 0.5; const ph = ((t * 1.1) / 1.6) % 1;
    for (let i = 0; i < n; i++) A('band', 40 + i, { expr: 'neutral', talk: true, L: i % 2 ? 'up' : 'carry', R: i % 2 ? 'carry' : 'up', step: q((ph + i * 0.25) % 1, 2), look: -0.2 }, [x0 + i * 1.15, 0, -2.4], { s: 1.0, marks: false, yaw: 0 }); };

  // ---------- 0-45 accroche : le tube monte au-dessus des têtes ; la foule en bas du cadre ----------
  if (f < 45) { crowd({ n: 14, seed: 2, expr: ['grin', 'smile', 'laugh'], z0: 1.8, z1: 2.7, x0: -3, x1: 3, clear: [[TUBE[0], TUBE[2]]], rr: 0.9 });
    malo({ expr: 'determined', L: 'up', R: 'up', look: -0.3, headTilt: -4 }); }
  // ---------- 45-105 Malo lève le tube ----------
  if (inR(f, 45, 105)) { malo({ expr: f < 80 ? 'determined' : 'grin', L: 'up', R: 'up', look: -0.3, headTilt: 4, ...talk(f, 105, 105) });
    crowd({ n: 18, seed: 4, x0: -5, x1: 5, expr: ['smile', 'grin', 'laugh'] }); }
  // ---------- 105-186 le décor : défilé, Malo dix ans, Mamie au fond, Enzo sur le muret ----------
  if (inR(f, 105, 186)) { malo({ expr: 'smile', L: 'up', R: 'up', look: 0.2, ...talk(f, 105, 186) }); mamie({ expr: 'smile', L: 'hang', R: 'hang', look: -0.3 });
    enzo({ expr: 'smug', L: 'hip', R: 'hip', look: -0.4 }); cops('laugh', 'grin');
    crowd({ n: 26, seed: 6, x0: -8, x1: 8, z0: 0.2, z1: 2.4, expr: ['smile', 'grin', 'laugh'], cheer: true }); }
  // ---------- 186-274 Mamie coincée, sur la pointe du pliant ----------
  if (inR(f, 186, 274)) { mamie({ expr: f < 230 ? 'nervous' : 'pained', ...posesAt([[186, 'hang', 'hang'], [215, 'cheek', 'hang'], [252, 'hang', 'hang']], f), look: 0.6 * Math.sin(f * 0.07), ...talk(f, 0, 0) });
    malo({ expr: 'determined', L: 'up', R: 'up', look: -0.6 }, [MALO[0] + 0.2, 0, MALO[2]]);
    crowd({ n: 20, seed: 8, x0: -6, x1: 6, z0: 0.8, z1: 2.6, expr: ['smile', 'grin'] }); }
  // ---------- 274-345 un mur de dos (vue de Mamie) ----------
  if (inR(f, 274, 345)) { crowd({ n: 34, seed: 10, x0: -5.5, x1: 5.5, z0: 0.2, z1: 2.8, clear: [[TUBE[0], TUBE[2]], [MAMIE[0], MAMIE[2]]], rr: 0.7, expr: ['neutral', 'grin', 'smile'] });
    crowd({ n: 10, seed: 11, x0: -3, x1: 2, z0: 2.2, z1: 2.7, expr: ['neutral'], clear: [[TUBE[0], TUBE[2]], [MAMIE[0], MAMIE[2]]] });
    malo({ expr: 'determined', L: 'up', R: 'up', look: -0.6 }, [MALO[0] + 0.25, 0, MALO[2] - 0.2]); }
  // ---------- 345-455 Enzo juché, jumelles neuves ----------
  if (inR(f, 345, 455)) { enzo({ expr: f < 426 ? 'smug' : 'sly', ...posesAt([[345, 'hip', 'hip'], [400, 'hip', 'show'], [426, 'hip', 'point']], f), look: -0.5, headTilt: 5, ...talk(f, 358, 423) });
    cops('laugh', 'grin'); crowd({ n: 12, seed: 14, x0: -5, x1: 0, z0: 0.4, z1: 1.8, back: false, expr: ['smile'] }); }
  // ---------- 455-493 « Joli faux télescope ! » ----------
  if (inR(f, 455, 493)) { enzo({ expr: 'smug', L: 'hip', R: 'point', look: -0.6, headTilt: 7, ...talk(f, 455, 490) }); cops('laugh', 'laugh'); }
  // ---------- 493-576 Malo colle un miroir au bas du tube ----------
  if (inR(f, 493, 576)) { malo({ expr: 'determined', ...posesAt([[493, 'up', 'reach'], [540, 'up', 'reach'], [560, 'up', 'hip']], f), look: -0.7, headTilt: -3, talk: false });
    crowd({ n: 22, seed: 16, x0: -4, x1: 3, z0: 0.6, z1: 2.4, clear: [[TUBE[0], TUBE[2]], [MAMIE[0], MAMIE[2]]], rr: 0.8 });
    mamie({ expr: 'smile', L: 'hang', R: 'hang', look: 0.5 }, MAMIE); }
  // ---------- 576-661 Enzo joue l'astronome avec une baguette ----------
  if (inR(f, 576, 661)) { const b = Math.floor(f / 8) % 2; enzo({ expr: 'laugh', wide: 0.2, L: b ? 'hip' : 'up', R: 'up', look: -0.5, tilt: 4 * (b ? 1 : -1), ...talk(f, 576, 640) });
    cops('laugh', 'laugh'); crowd({ n: 10, seed: 18, x0: -6, x1: 0, z0: 0.6, z1: 2.0, back: false, expr: ['laugh', 'grin'] }); }
  // ---------- 661-720 le second miroir, tout en haut ----------
  if (inR(f, 661, 720)) { malo({ expr: f < 700 ? 'determined' : 'grin', ...posesAt([[661, 'up', 'reach'], [708, 'up', 'up']], f), look: -0.7 });
    crowd({ n: 12, seed: 20, x0: -5, x1: 5, z0: 0.2, z1: 1.4, clear: [[TUBE[0], TUBE[2]], [MALO[0], MALO[2]]], rr: 0.8 }); }
  // ---------- 720-808 il parie sa glace ----------
  if (inR(f, 720, 808)) { enzo({ expr: f < 770 ? 'smug' : 'sly', L: 'hip', R: 'show', look: -0.5, headTilt: 6, ...talk(f, 720, 786) }); cops('laugh', 'grin'); }
  // ---------- 808-842 la fanfare arrive ----------
  if (inR(f, 808, 842)) { band(); malo({ expr: 'shock', L: 'up', R: 'up', look: 0.3 }); mamie({ expr: 'nervous', L: 'hang', R: 'hang', look: 0.4 });
    crowd({ n: 30, seed: 22, x0: -7, x1: 7, z0: 0.2, z1: 2.7, expr: ['shock', 'grin', 'smile', 'laugh'], cheer: true }); enzo({ expr: 'laugh', L: 'up', R: 'hip', look: 0.2 }); }
  // ---------- 842-870 la foule se serre ----------
  if (inR(f, 842, 870)) { band(); malo({ expr: 'nervous', L: 'up', R: 'up', look: 0.5 }); mamie({ expr: 'nervous', L: 'hang', R: 'hang', look: 0.7 });
    crowd({ n: 20, seed: 24, x0: -4.5, x1: 3, z0: 1.9, z1: 3.0, clear: [[TUBE[0], TUBE[2]], [MAMIE[0], MAMIE[2]], [MALO[0], MALO[2]]], rr: 0.65, expr: ['shock', 'grin'], press: 1 }); }
  // ---------- 870-930 son pliant tremble ----------
  if (inR(f, 870, 930)) { band(); mamie({ expr: 'pained', L: 'hang', R: 'cheek', look: 0.5, ...tremble(f, 0.022, 3) }); malo({ expr: 'nervous', L: 'up', R: 'up', look: 0.6, mark: 'sweat' });
    crowd({ n: 20, seed: 26, x0: -4.5, x1: 3, z0: 2.0, z1: 3.0, clear: [[TUBE[0], TUBE[2]], [MAMIE[0], MAMIE[2]], [MALO[0], MALO[2]]], rr: 0.7, expr: ['shock'], press: 1 }); }
  // ---------- 930-995 le tube ne montre que du ciel bleu ----------
  if (inR(f, 930, 995)) { band(); mamie({ expr: f < 960 ? 'squint' : 'pained', L: 'hang', R: 'hang', look: -0.6, headTilt: 6 }, PEAK, { yaw: 0.75 }); malo({ expr: 'nervous', L: 'up', R: 'up', look: -0.6 }, [MALO[0] + 0.15, 0, MALO[2] + 0.3]); }
  // ---------- 995-1086 Malo n'a plus l'air tranquille ----------
  if (inR(f, 995, 1086)) { band(); malo({ expr: f < 1040 ? 'nervous' : 'pained', L: 'up', R: 'up', look: 0.5 * Math.sin(f * 0.07), mark: 'sweat' }, MALO, { yaw: 0.1 });
    crowd({ n: 14, seed: 28, x0: -4, x1: 4, z0: 1.9, z1: 3.0, clear: [[TUBE[0], TUBE[2]], [MAMIE[0], MAMIE[2]], [MALO[0], MALO[2]]], rr: 0.9, expr: ['neutral'], press: 1 }); }
  // ---------- 1086-1329 explication : rayons de lumière par-dessus les têtes ----------
  if (inR(f, 1086, 1329)) { band();
    malo({ expr: 'neutral', L: 'up', R: 'up', look: -0.4 }); mamie({ expr: 'squint', L: 'hang', R: 'hang', look: -0.5 }, PEAK, { yaw: 0.75 });
    crowd({ n: 26, seed: 30, x0: -6, x1: 1.2, z0: 0.2, z1: 2.4, expr: ['neutral', 'smile', 'grin'], cheer: true }); }
  // ---------- 1329-1396 Malo penche le miroir d'un cran ----------
  if (inR(f, 1329, 1396)) { band(); malo({ expr: 'determined', ...posesAt([[1329, 'up', 'reach'], [1370, 'up', 'up']], f), look: -0.7, headTilt: -4 }); mamie({ expr: 'squint', L: 'hang', R: 'hang', look: -0.6, headTilt: 5 }, PEAK, { yaw: 0.75 }); }
  // ---------- 1396-1534 Mamie colle l'œil, découvre les trompettes et les drapeaux ----------
  if (inR(f, 1396, 1534)) { band(); mamie({ expr: f < 1430 ? 'shock' : 'laugh', L: f < 1430 ? 'hang' : 'up', R: 'cheek', look: -0.8, headTilt: 7, ...talk(f, 0, 0) }, PEAK, { yaw: 0.75 }); malo({ expr: 'proud', L: 'up', R: 'up', look: -0.5, headTilt: 4 }, [MALO[0] + 0.2, 0, MALO[2] + 0.1]);
    if (f < 1434) crowd({ n: 14, seed: 32, x0: -4, x1: 3, z0: 1.9, z1: 3.0, clear: [[TUBE[0], TUBE[2]], [PEAK[0], PEAK[2]], [MALO[0], MALO[2]]], rr: 0.9, expr: ['smile'] }); }
  // ---------- 1534-1663 Enzo : que des dos dans ses jumelles, puis il demande le tube ----------
  if (f >= 1534) { band();
    enzo({ expr: f < 1580 ? 'squint' : f < 1615 ? 'dazed' : 'stubborn', ...posesAt([[1534, 'hip', 'hip'], [1580, 'hang', 'hang'], [1620, 'reach', 'reach']], f), look: 0.6, headTilt: f < 1580 ? 5 : 0, ...talk(f, 1615, 1658) });
    crowd({ n: 18, seed: 34, x0: -6, x1: 0, z0: 0.6, z1: 2.0, back: false, expr: ['smile', 'grin'] });
    if (f >= 1580) { malo({ expr: 'smug', L: 'up', R: 'up', look: 0.6, headTilt: 5 }); } }
  return out;
};
export const fxAt = () => [];
