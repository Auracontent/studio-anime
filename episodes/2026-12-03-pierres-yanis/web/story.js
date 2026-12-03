// « Yanis et les pierres » (fiction du quotidien) — 66,5 s, 30 fps, 1995 images. Cadres calés sur phrases.json (whisper).
// Monde : web/world.js. Cour d'école x = 0 (accroche + moqueur + fin), gradins x = 12..24, sentier de colline x = 200 (pente puis sommet y = 6),
// salle de sport x = 400 (« Tu vois, »). Héros : Yanis (anorak turquoise, sac jaune à sangle rouge). Moqueur : Théo (maillot orange, champion de course).
import { M as E, frameOn, frameTwo, clamp, lerp, ramp, idle, blinkAt, q, calm, crane, follow, transition, shake, hop, tremble, fallOver, run, posesAt } from '../motion.js';
import { mood, blendMood } from '../moods.js';
const trailY = (x) => (x < 200 ? 0 : x < 220 ? 0.3 * (x - 200) : 6);   // même profil que world.js
export const FPS = 30, TOTAL = 1995, DECK = 0;
export const LOOP_NOTE = 'la fin revient au sac de la cour (même cadre que l\'image 0)';
export const SHOTS = [
  { id: 'accroche', a: 0, b: 101 },        // les pierres tombent dans le sac
  { id: 'colline', a: 102, b: 228 },       // Yanis, puis la colline (crane)
  { id: 'moqueur', a: 229, b: 497 },       // Théo se moque, la sangle rouge
  { id: 'monte1', a: 498, b: 681 },        // Théo double Yanis
  { id: 'monte2', a: 682, b: 945 },        // l'escalier, le pari du goûter
  { id: 'monte3', a: 946, b: 1117 },       // le grand jour : le sentier
  { id: 'chute', a: 1118, b: 1316 },       // Théo glisse sur le caillou
  { id: 'explication', a: 1317, b: 1554 }, // Tu vois, (salle de sport)
  { id: 'sangle', a: 1555, b: 1695 },      // la sangle autour de Théo
  { id: 'descente', a: 1696, b: 1894 },    // la descente, Théo tout rouge
  { id: 'fin', a: 1895, b: 1994 },         // le lendemain : Théo et son sac de pierres
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

// ---------- lumière ----------
const MATIN = mood('matin'), JOUR = mood('jour'), SOIR = mood('soir'), EXPL = mood('explication'), DORE = mood('dore');
export const lightFor = (S, f) => {
  if (f < 60) return blendMood(MATIN, JOUR, ramp(f, 0, 60));
  if (f < 682) return JOUR;
  if (f < 946) return blendMood(blendMood(JOUR, SOIR, ramp(f, 682, 720)), JOUR, ramp(f, 920, 946));
  if (f < 1317) return JOUR;
  if (f < 1555) return blendMood(JOUR, EXPL, ramp(f, 1317, 1332));
  if (f < 1696) return blendMood(blendMood(EXPL, SOIR, ramp(f, 1555, 1580)), DORE, ramp(f, 1650, 1696));
  if (f < 1895) return DORE;
  return blendMood(DORE, MATIN, ramp(f, 1895, 1930));
};
const TINT = (f) => (f >= 1317 && f < 1555 ? '#d8e4ff' : f >= 682 && f < 930 ? '#ffe2c4' : f >= 1555 && f < 1895 ? '#ffe8cc' : '#fff4e4');

// ---------- positions ----------
const YC = [-3.0, 0, -0.8], BAGP = [-4.3, 0, -0.5], TH0 = [-4.7, 0, -0.8];
const TT = [19.4, 2.4, -0.8];                        // Théo en haut des gradins
const YS = [221.0, 6, 1.2], TS = [223.0, 6, 1.3], BAGS = [222.0, 6, 1.9];   // sommet
const GK = [403.0, 0, 0.6];                         // le garçon de l'explication
const stairG = (x) => clamp(0.375 * (x - 12), 0, 2.4);
const held = (p, dir = 1) => [p[0] + 0.95 * dir, p[1] + 0.15, p[2] + 0.2];
const BS = 1.2;

// Yanis : { pos, mode, flip }
const yanisAt = (f) => {
  if (f < 102) return { pos: YC, mode: 'toss' };
  if (f < 138) return { pos: YC, mode: 'lift' };
  if (f < 229) return null;
  if (f < 498) return { pos: YC, mode: f < 353 ? 'stand' : f < 412 ? 'calm' : 'calm2' };
  if (f < 682) { const x = lerp(-5.2, 0.1, ramp(f, 498, 682)); return { pos: [x, 0, -0.8], mode: f < 642 ? 'trudge' : 'stub', walk: true }; }
  if (f < 946) { const x = lerp(12.6, 16.8, ramp(f, 682, 925)); return { pos: [x, stairG(x), -0.6], mode: f < 757 ? 'trudge' : f < 861 ? 'trudge2' : 'stub', walk: true }; }
  if (f < 1317) { const x = lerp(203, 214, ramp(f, 946, 1317)); return { pos: [x, trailY(x), 1.0], mode: f < 1118 ? 'climb' : 'climb', walk: true }; }
  if (f < 1555) return null;
  if (f < 1696) return { pos: YS, mode: f < 1598 ? 'putdown' : f < 1650 ? 'strap' : 'tie' };
  if (f < 1895) { const x = lerp(219.8, 208.5, ramp(f, 1696, 1895)); return { pos: [x, trailY(x), 1.2], mode: 'descend', walk: true, flip: true }; }
  return null;
};
const theoAt = (f) => {
  if (f < 229) return null;
  if (f < 262) { const x = lerp(-10.5, TH0[0], E.easeOut(ramp(f, 229, 262))); return { pos: [x, 0, -0.8], mode: 'run' }; }
  if (f < 353) return { pos: TH0, mode: f < 295 ? 'hop' : 'laugh' };
  if (f < 498) return { pos: TH0, mode: f < 440 ? 'smug' : 'smug2' };
  if (f < 556) return null;
  if (f < 642) { const x = lerp(-10.5, 0.6, E.smooth(ramp(f, 556, 616))); return { pos: [x, 0, -0.8], mode: f < 618 ? 'run' : 'shout' }; }
  if (f < 682) { const x = f < 652 ? 0.6 : lerp(0.6, 9, ramp(f, 652, 682)); return { pos: [x, 0, -0.8], mode: f < 652 ? 'shout2' : 'run' }; }
  if (f < 757) return null;
  if (f < 946) { const x = lerp(25, TT[0], E.easeOut(ramp(f, 757, 795))); return { pos: [x, TT[1], TT[2]], mode: f < 795 ? 'walkin' : f < 861 ? 'bet' : 'laughb' }; }
  if (f < 1032) { const x = lerp(210, 213, ramp(f, 946, 1032)); return { pos: [x, trailY(x), 1.9], mode: 'jog' }; }
  if (f < 1235) { const x = f < 1118 ? lerp(213, 221.0, E.smooth(ramp(f, 1032, 1118))) : lerp(221.0, 222.7, ramp(f, 1118, 1235)); return { pos: [x, trailY(x), 1.3], mode: f < 1118 ? 'sprint' : 'victory' }; }
  if (f < 1317) return { pos: [222.9, 6, 1.3], mode: f < 1251 ? 'fall' : 'hurt' };
  if (f < 1555) return null;
  if (f < 1696) return { pos: TS, mode: 'hurt2' };
  if (f < 1895) { const x = lerp(219.8, 208.5, ramp(f, 1696, 1895)) - 0.85; return { pos: [x, trailY(x) + 0.1, 1.2], mode: 'carried', flip: true }; }
  if (f < 1995) return { pos: [-3.2, 0, -0.8], mode: f < 1925 ? 'arrive' : 'toss' };
  return null;
};
const PEB = [222.75, 6.2, 1.35];

// le sac (position, remplissage, ouverture)
const DROPS = [8, 20, 31, 42, 52, 62];
const DROPS2 = [1928, 1938, 1950, 1962, 1974, 1986];
const bagAt = (f) => {
  const dropsNow = (T0) => T0.filter((t) => f >= t - 1 && f < t + 11);
  if (f < 102) {
    const fill = clamp(DROPS.filter((t) => f > t + 8).length / 6 * 0.55);
    const hit = DROPS.map((t) => f - t - 8).filter((d) => d >= 0 && d < 10).map((d) => 0.06 * Math.exp(-d / 3) * Math.sin(d * 1.4))[0] || 0;
    return { pos: BAGP, s: BS, fill, open: 1, roll: hit, swing: 0.1 * Math.sin(f * 0.2), straps: false };
  }
  if (f < 138) { const k = E.smooth(ramp(f, 104, 128)); const h = held(YC); return { pos: [lerp(BAGP[0], h[0], k), lerp(0, h[1], k), lerp(BAGP[2], h[2], k)], s: BS, fill: 0.55, open: 1 - k, roll: -0.08 * k, swing: 0.1 * Math.sin(f * 0.2), straps: false }; }
  if (f < 229) return null;
  const fill = f < 498 ? 0.6 : f < 682 ? lerp(0.6, 0.85, ramp(f, 498, 682)) : 1;
  if (f < 498) { const h = held(YC); return { pos: h, s: BS, fill, roll: -0.09, swing: 0.15 * Math.sin(f * 0.07) + (f >= 412 ? 0.1 : 0), straps: false }; }
  if (f < 1317) { const Y = yanisAt(f); const h = held(Y.pos); return { pos: [h[0], h[1], h[2]], s: BS, fill, roll: -0.1 + 0.03 * Math.sin(f * 0.25), swing: 0.2 * Math.sin(f * 0.25), straps: false }; }
  if (f < 1555) {   // le sac du garçon de la salle de sport : lourd (jour 1) puis léger (jour 30)
    const h = held(GK, -1); const heavy = f < 1507;
    return { pos: [h[0], h[1] + (heavy ? 0 : 0.25 + 0.05 * Math.sin(f * 0.3)), h[2]], s: BS, fill: heavy ? 1 : 0.3, roll: heavy ? 0.1 : 0.0, swing: 0.2 * Math.sin(f * 0.2), straps: false };
  }
  if (f < 1696) {
    const k = E.smooth(ramp(f, 1558, 1590)), h = held(YS), strapK = f < 1613 ? 0 : E.smooth(ramp(f, 1613, 1650));
    return { pos: [lerp(h[0], BAGS[0], k), lerp(h[1], BAGS[1], k), lerp(h[2], BAGS[2], k)], s: BS, fill: 1, roll: lerp(-0.1, 0, k), swing: 0.12 * Math.sin(f * 0.25) * (1 - k) + strapK * 0.9 * (1 - strapK), strapLen: 1 + 0.8 * strapK, straps: false };
  }
  if (f < 1895) return null;
  return { pos: BAGP, s: BS, fill: f < 1928 ? 0.35 : clamp(0.35 + (DROPS2.filter((t) => f > t + 8).length / 6) * 0.6), open: 1, roll: 0.02 * Math.sin(f * 0.1), swing: 0.1 * Math.sin(f * 0.2), straps: false };
};

export const worldAt = (f) => {
  const S = {};
  const b = bagAt(f); if (b) S.bag = b;
  const st = [];
  const drop = (T0, sc = 2.0) => T0.forEach((t, i) => { const d = f - t; if (d >= 0 && d < 9) st.push([BAGP[0] + (i % 3 - 1) * 0.12, lerp(3.9, 1.35, (d / 9) ** 2), BAGP[2] - 0.05, sc, d * 0.4]); });
  if (f < 102) { drop(DROPS); }
  if (f >= 70 && f < 138) for (let i = 0; i < Math.min(5, 1 + Math.floor((f - 70) / 12)); i++) st.push([-7.0 + i * 0.55, 0.16, -0.3 - (i % 2) * 0.25, 1.4, i]);
  if (f >= 1895) drop(DROPS2);
  if (f >= 1895) for (let i = 0; i < 5; i++) st.push([-7.0 + i * 0.55, 0.16, -0.3 - (i % 2) * 0.25, 1.4, i]);
  if (st.length) S.stones = st;
  // caillou qui roule (phrases 10-11)
  if (f >= 1118 && f < 1317) { const d = Math.max(0, f - 1205); S.pebble = [PEB[0] + 0.6 * ramp(f, 1205, 1250), PEB[1], PEB[2] + 0.5 * ramp(f, 1205, 1250), d * 0.2]; }
  // explication : le bras qui gonfle
  if (f >= 1317 && f < 1414) S.arm = clamp(0.25 + 0.75 * E.smooth(ramp(f, 1334, 1400)) + 0.06 * Math.sin(f * 0.4));
  // sangle autour des deux élèves (phrase 12) puis pendant la descente
  if (f >= 1650 && f < 1696) S.ring = [lerp(YS[0], TS[0], 0.5), 6.95, 1.25, 2.2 * E.easeOut(ramp(f, 1650, 1672))];
  if (f >= 1696 && f < 1895) { const x = lerp(219.8, 208.5, ramp(f, 1696, 1895)) - 0.43; S.ring = [x, trailY(x) + 0.95, 1.2, 2.2]; }
  return S;
};

// ---------- caméras ----------
const strapCam = (bp) => ({ pos: [bp[0] + 0.6, bp[1] + 0.75, bp[2] + 2.7], look: [bp[0] + 0.5, bp[1] + 0.55, bp[2]], fov: 36, dist: 2.7 });
const BAGCAM0 = { pos: [BAGP[0] + 0.3, 1.1, BAGP[2] + 3.6], look: [BAGP[0] + 0.1, 0.95, BAGP[2]], fov: 40, dist: 3.6 };
const Hd = (f) => held(YC);
const CRANE = (f) => crane([210, 3, 0], f, 138, 91, { from: { r: 34, h: 5, yaw: -22, lookUp: 2.5 }, to: { r: 12, h: 2.2, yaw: 6, lookUp: 2.4 }, fov: 44 });
const THEO_RUN = (f) => { const T = theoAt(f); return T ? T.pos : [221, 6, 1.3]; };
const YAN_DESC = (f) => { const Y = yanisAt(Math.min(1894, Math.max(1696, f))); return [Y.pos[0] - 0.4, Y.pos[1], Y.pos[2]]; };
const FOLLOW1 = (f) => follow(THEO_RUN, f, { headW: 0.26, yaw: -26, lag: 6, lead: 0.8, low: 8 });
const FOLLOW2 = (f) => follow(YAN_DESC, f, { headW: 0.2, yaw: -24, lag: 6, lead: 0.5, low: 6 });
const CAMS = [
  { f: 0, ...BAGCAM0, punch: [40] },
  { f: 70, ...frameTwo([-3.6, 0, 1.7], [-4.3, 0, 1.9], { headW: 0.26, yaw: 8, low: 6 }), move: 12 },
  { f: 102, ...frameOn(YC, { headW: 0.36, yaw: 12, low: 8 }), move: 8 },
  // 229 : retour dans la cour, Théo arrive en courant
  { f: 229, ...frameTwo(YC, [-6.5, 0, -0.8], { headW: 0.2, yaw: -6, low: 4 }), cut: true },
  { f: 262, ...frameTwo(YC, TH0, { headW: 0.24, yaw: -4, low: 6 }), move: 8 },
  { f: 295, ...frameOn(TH0, { headW: 0.5, yaw: -10, low: 14, frameY: 0.44 }), move: 6, punch: [312] },
  { f: 353, ...frameOn(YC, { headW: 0.4, yaw: 14, low: 6, frameY: 0.44 }), move: 8 },
  { f: 385, ...frameTwo(YC, TH0, { headW: 0.22, yaw: -4, low: 6 }), move: 8 },
  { f: 412, ...strapCam(held(YC)), move: 8 },
  // 498 : une semaine plus tard
  { f: 498, ...frameOn([-4.3, 0, -0.8], { headW: 0.3, yaw: -8, low: 6 }), cut: true },
  { f: 540, ...frameTwo([-3.4, 0, -0.8], [-1.2, 0, -0.8], { headW: 0.22, yaw: -6, low: 4 }), move: 10 },
  { f: 598, ...frameOn([0.5, 0, -0.8], { headW: 0.42, yaw: -10, low: 12, frameY: 0.44 }), move: 6, punch: [606] },
  { f: 642, ...frameOn([0.1, 0, -0.8], { headW: 0.4, yaw: 10, low: 4, frameY: 0.44 }), move: 8 },
  // 682 : l'escalier
  { f: 682, ...frameOn([13.4, 0.5, -0.6], { headW: 0.3, yaw: -14, low: 8 }), cut: true },
  { f: 735, ...frameOn([14.5, 0.95, -0.6], { headW: 0.3, yaw: -12, low: 8 }), move: 8 },
  { f: 775, ...frameOn(TT, { headW: 0.44, yaw: -14, low: 14, frameY: 0.44 }), move: 8, punch: [792] },
  { f: 813, ...frameTwo([15.0, 1.1, -0.6], TT, { headW: 0.16, yaw: -6, low: 8, dutch: 3 }), move: 10 },
  { f: 861, ...frameOn([15.9, 1.45, -0.6], { headW: 0.55, yaw: 8, low: 4, frameY: 0.44 }), move: 6, punch: [868] },
  { f: 899, ...frameOn([16.4, 1.65, -0.6], { headW: 0.28, yaw: -10, low: 8 }), move: 10 },
  // 946 : le grand jour, le sentier (cadres tenus, pas de grande glissade)
  { f: 946, pos: [204, 3.4, 9.5], look: [208.5, 2.4, 0], fov: 44, dist: 10, cut: true },
  { f: 985, pos: [207.0, 3.2, 6.5], look: [209.5, 3.6, 1.2], fov: 40, dist: 6, move: 14 },
  { f: 1015, ...frameTwo([212, trailY(212), 1.5], [213, trailY(213), 1.9], { headW: 0.2, yaw: -20, low: 8 }), move: 10 },
  // 1032-1118 : FOLLOW1 ; 1118 : arrivée au sommet
  { f: 1118, ...frameOn([221.2, 6, 1.3], { headW: 0.3, yaw: -12, low: 10 }), cut: true },
  { f: 1151, ...frameOn([221.9, 6, 1.3], { headW: 0.34, yaw: -10, low: 12 }), move: 8 },
  { f: 1183, pos: [221.9, 6.6, 3.5], look: [222.6, 6.3, 1.3], fov: 36, dist: 2.6, move: 8 },
  { f: 1235, ...frameOn([222.9, 6, 1.3], { headW: 0.3, yaw: -6, low: 4 }), move: 6 },
  { f: 1251, ...frameOn([223.0, 6, 1.3], { headW: 0.46, yaw: 10, low: 2, frameY: 0.44, sit: true }), move: 6 },
  { f: 1290, pos: [222.4, 6.55, 3.0], look: [223.2, 6.3, 1.3], fov: 34, dist: 2.6, move: 8, dutch: 4 },
  // 1317 : « Tu vois, » (salle de sport, x = 400)
  { f: 1317, pos: [401.4, 2.6, 7.4], look: [401.6, 2.9, 0.2], fov: 42, dist: 7.4, cut: true },
  { f: 1341, pos: [401.4, 2.5, 4.8], look: [401.7, 2.5, 0.2], fov: 40, dist: 4.8, move: 12 },
  { f: 1414, ...frameOn(GK, { headW: 0.3, yaw: -8, low: 6 }), move: 10 },
  { f: 1507, ...frameOn(GK, { headW: 0.3, yaw: -8, low: 6 }), move: 2 },
  // 1555 : le sommet, la sangle
  { f: 1555, ...frameTwo(YS, TS, { headW: 0.24, yaw: -6, low: 6 }), cut: true },
  { f: 1598, ...strapCam(BAGS), move: 10 },
  { f: 1650, ...frameTwo(YS, TS, { headW: 0.26, yaw: -4, low: 6 }), move: 8 },
  // 1696-1824 : FOLLOW2 ; 1824 : Théo tout rouge
  { f: 1824, ...frameOn([210.5, trailY(210.5) + 0.1, 1.2], { headW: 0.4, yaw: -10, low: 2, frameY: 0.44 }), cut: true },
  // 1895 : le lendemain, la cour
  { f: 1895, ...frameTwo([-3.2, 0, -0.8], BAGP, { headW: 0.24, yaw: 8, low: 8 }), cut: true },
  { f: 1960, ...BAGCAM0, move: 14 },
];
const slowK = (K) => K.map((k) => (k.move ? { ...k, move: Math.round(k.move * 0.6) } : k));
const CAMS_ = slowK(CAMS);
const base = (f) => {
  if (f >= 138 && f < 229) return CRANE(f);
  if (f >= 1032 && f < 1118) return FOLLOW1(f);
  if (f >= 1696 && f < 1824) return FOLLOW2(f);
  return calm(CAMS_, f);
};
const TRS = [[138, 'whip', 1, null, null], [229, 'whip', -1, null, null], [498, 'whip', 1, null, null], [682, 'whip', 1, null, null], [946, 'whip', -1, null, null],
  [1032, 'push', 1, null, null], [1118, 'push', 1, null, null], [1696, 'push', 1, null, null], [1317, 'drop', 1, null, null], [1555, 'rise', 1, null, null], [1824, 'push', 1, null, null], [1895, 'whip', -1, null, null]];
export const camAt = (f) => {
  for (const [b, type, dir] of TRS) {
    if (f >= b - 8 && f < b + 6) return transition(type, base(b - 9), base(b + 6), f, b - 8, 14, { dir });
  }
  const c = base(f);
  return f >= 1235 && f < 1247 ? shake(c, f, 1235, 0.05, 12) : f >= 1118 && f < 1124 ? shake(c, f, 1118, 0.02, 6) : c;
};
export const dofAt = (f) => { const C = camAt(f); const d = C.dist ?? Math.hypot(C.pos[0] - C.look[0], C.pos[1] - C.look[1], C.pos[2] - C.look[2]); return { focus: d, cinf: (f >= 138 && f < 229) || (f >= 946 && f < 985) ? 0 : 3 }; };

// ---------- effets 3D ----------
export const envAt = (f) => {
  if (f < 102) return { motes: 0.25 };
  if (f >= 946 && f < 1317) return { motes: 0.1, wind: [0.4, 0.1] };
  if (f >= 1235 && f < 1262) return { motes: 0.1, spray: [{ at: [222.9, 6.05, 1.5], n: 14, col: '#d8b888', r: 0.6, h: 0.5, t0: 1235 }] };
  if (f >= 1555) return { motes: 0.2, wind: [0.2, 0.1] };
  return { motes: 0.1 };
};

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.yanis = { tunic: '#1fb8c0', skin: '#e8b890', hair: '#4a2a18', brows: '#4a2a18', mop: 'mop', buttons: true, cuffs: '#e8fbff', head: 1.1, legs: 0.9 };
  O.theo = { tunic: '#f08a24', skin: '#f2cba6', hair: '#2a1a14', brows: '#2a1a14', mop: 'quiff', belt: true, cuffs: '#fff4d0', head: 1.05, legs: 1.1 };
  O.kA = { tunic: '#7a5aa0', skin: '#f0c8a0', hair: '#8a4a2a', brows: '#8a4a2a', mop: 'mop' };
  O.kB = { tunic: '#e8483a', skin: '#c88a5a', hair: '#2a1a14', brows: '#2a1a14', mop: 'spiky' };
  O.kC = { tunic: '#f2c230', skin: '#e8b890', hair: '#4a2a18', brows: '#4a2a18', mop: 'quiff' };
  O.kD = { tunic: '#3f9ad8', skin: '#a8764a', hair: '#1a1210', brows: '#1a1210', mop: 'mop' };
  O.kE = { tunic: '#e87aa8', skin: '#f0c8a0', hair: '#c8883a', brows: '#c8883a', mop: 'spiky' };
  O.gym = { tunic: '#e8483a', skin: '#d9a27a', hair: '#2a1a14', brows: '#2a1a14', mop: 'mop', buttons: true };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), tilt: q(I.tilt, 0), headTilt: q(I.headTilt, 0), ...o }; };
const step = (f, k = 0.08) => q((f * k) % 1, 2);

// la classe (figurants) : sur la colline pendant le crane, le grand jour, la descente
const KIDS = ['kA', 'kB', 'kC', 'kD', 'kE'];
const kidsAt = (f) => {
  const out = [];
  if (f >= 138 && f < 229) KIDS.forEach((w, i) => { const x = 201 + i * 3.4 + (f - 138) * 0.02, z = 0.6 + (i % 3) * 0.7; out.push({ who: w, pos: [x, trailY(x), z], arms: 'hang', expr: 'smile', walk: true, i }); });
  else if (f >= 946 && f < 1118) KIDS.forEach((w, i) => { const x = 203 + i * 1.6 + (f - 946) * 0.012 + (i === 0 ? 3 : 0), z = -0.2 + (i % 3) * 1.1; out.push({ who: w, pos: [x, trailY(x), z], arms: i % 2 ? 'hip' : 'hang', expr: 'smile', walk: true, i }); });
  else if (f >= 1696 && f < 1895) KIDS.slice(0, 4).forEach((w, i) => { const x = lerp(219.8, 208.5, ramp(f, 1696, 1895)) + 2.2 + i * 1.5, z = 0.2 + (i % 2) * 1.2; out.push({ who: w, pos: [x, trailY(x), z], arms: i % 2 ? 'hip' : 'hang', expr: i % 2 ? 'smile' : 'neutral', walk: true, flip: true, i }); });
  return out;
};

export const actorsAt = (f, T) => {
  const out = [], tint = TINT(f), Y = yanisAt(f), H = theoAt(f);
  if (Y) {
    let o = { expr: 'determined', L: 'hang', R: 'hang', look: -0.5 }, ex = {};
    const wk = Y.walk ? { step: step(f, 0.07) } : {};
    switch (Y.mode) {
      case 'toss': o = { ...o, L: 'lift', R: 'carry', look: -0.8, ...wk }; ex = DROPS.some((t) => f >= t - 4 && f < t + 4) ? { dy: 0.03, roll: 0.03 } : {}; break;
      case 'lift': o = { ...o, L: 'reach', R: 'reach', look: -0.7 }; break;
      case 'stand': o = { ...o, expr: 'determined', L: 'hang', R: 'hang', look: 0.8 }; ex = { roll: -0.05 }; break;
      case 'calm': o = { ...o, expr: 'deadpan', L: 'hang', R: 'hang', look: -0.5 }; ex = { roll: -0.05 }; break;
      case 'calm2': o = { ...o, expr: 'determined', L: 'hang', R: 'hang', look: 0.1 }; ex = { roll: -0.05 }; break;
      case 'trudge': o = { ...o, expr: f < 580 ? 'nervous' : 'pained', L: 'hang', R: 'hang', look: 0.6, headTilt: -4, ...wk }; ex = { roll: -0.07, dy: 0 }; break;
      case 'trudge2': o = { ...o, expr: 'pained', L: 'hang', R: 'hang', look: 0.3, headTilt: -5, step: step(f, 0.05) }; ex = { roll: -0.08 + tremble(f, 0.004, 3).roll, dx: tremble(f, 0.006, 3).dx }; break;
      case 'stub': o = { ...o, expr: 'stubborn', L: 'hang', R: 'hang', look: 0.5, headTilt: -3, step: step(f, 0.05) }; ex = { roll: -0.08 }; break;
      case 'climb': o = { ...o, expr: 'determined', L: 'hang', R: 'hang', look: 0.4, step: step(f, 0.06) }; ex = { roll: -0.07 }; break;
      case 'putdown': o = { ...o, expr: 'determined', L: 'reach', R: 'reach', look: 0.7 }; ex = { roll: -0.1 * (1 - ramp(f, 1558, 1590)) }; break;
      case 'strap': o = { ...o, expr: 'determined', L: 'reach', R: 'point', look: -0.1 }; break;
      case 'tie': o = { ...o, expr: 'determined', L: 'carry', R: 'carry', look: 0.8 }; break;
      case 'descend': o = { ...o, marks: false, expr: 'determined', L: 'carry', R: 'carry', look: -0.4, step: step(f, 0.06) }; ex = { roll: 0.06, flip: true }; break;
    }
    if (Y.flip) ex = { ...ex, flip: true };
    out.push(R_(T, 'yanis', life(f, 7, o), Y.pos, { tint, s: 0.95, ground: Y.pos[1], ...(Y.walk ? { marks: false } : {}), ...ex }));
  }
  if (H) {
    let o = { expr: 'smug', L: 'hip', R: 'hip', look: 0.5 }, ex = {};
    const rn = run(f, 556, 5.0), rn0 = run(f, 229, 5.5);
    switch (H.mode) {
      case 'run': o = { ...o, expr: 'grin', L: 'flail', R: 'flail', run: true, step: f < 300 ? rn0.step : rn.step, look: 0.6, wv: f * 0.4 }; ex = { bob: 0, dy: f < 300 ? rn0.bob : rn.bob, roll: -0.06 }; break;
      case 'hop': o = { ...o, expr: 'laugh', L: 'up', R: 'hip', look: 0.7 }; ex = { ...hop(f, 262, 0.15, 12) }; break;
      case 'laugh': o = { ...o, expr: 'laugh', L: 'belly', R: 'point', look: 0.8 }; ex = { dy: Math.abs(Math.sin(f * 0.5)) * 0.03, roll: Math.sin(f * 0.5) * 0.04, marks: false }; break;
      case 'smug': o = { ...o, expr: 'smug', L: 'cross', R: 'cross', look: 0.7, headTilt: 5 }; break;
      case 'smug2': o = { ...o, expr: 'sly', L: 'belly', R: 'shrug', look: 0.5, headTilt: 5 }; break;
      case 'shout': o = { ...o, expr: 'laugh', L: 'belly', R: 'point', look: -0.8, headTilt: 4 }; ex = { dy: Math.abs(Math.sin(f * 0.5)) * 0.03, marks: false }; break;
      case 'shout2': o = { ...o, expr: 'laugh', L: 'up', R: 'up', look: -0.8 }; ex = { dy: Math.abs(Math.sin(f * 0.55)) * 0.035, marks: false }; break;
      case 'walkin': o = { ...o, expr: 'smug', L: 'hip', R: 'show', holdR: 'pain', look: -0.7, step: step(f, 0.1) }; break;
      case 'bet': o = { ...o, expr: 'sly', L: 'belly', R: 'show', holdR: 'pain', look: -0.8, headTilt: 5 }; break;
      case 'laughb': o = { ...o, expr: 'laugh', L: 'belly', R: 'show', holdR: 'pain', look: -0.8 }; ex = { dy: Math.abs(Math.sin(f * 0.5)) * 0.03, marks: false }; break;
      case 'jog': o = { ...o, expr: 'smug', L: 'hip', R: 'hip', look: 0.8, step: step(f, 0.09) }; break;
      case 'sprint': { const r2 = run(f, 1032, 4.0); o = { ...o, expr: 'grin', L: 'flail', R: 'flail', run: true, step: r2.step, look: 0.8, wv: f * 0.4 }; ex = { dy: r2.bob, roll: -0.06 }; break; }
      case 'victory': o = { ...o, expr: 'laugh', L: 'up', R: 'up', look: 0.8, step: step(f, 0.1) }; ex = { dy: Math.abs(Math.sin(f * 0.3)) * 0.04, marks: false }; break;
      case 'fall': o = { ...o, expr: 'shock', L: 'flail', R: 'flail', look: 0.5, wv: f * 0.5 }; ex = { ...fallOver(f, 1235, 1, 12) }; break;
      case 'hurt': o = { ...o, expr: 'pained', L: 'head', R: 'reach', look: 0.4, sit: true, seat: false }; ex = { dy: 0, roll: 0 }; break;
      case 'hurt2': o = { ...o, expr: f < 1650 ? 'pained' : 'nervous', L: 'reach', R: 'hip', look: -0.6, sit: true, seat: false, headTilt: 5 }; break;
      case 'carried': o = { ...o, marks: false, expr: 'nervous', L: 'up', R: 'up', look: 0.4, headTilt: -6 }; ex = { roll: 0.16, flip: true, ...(f >= 1824 ? { tint: '#ffb0a0' } : {}) }; break;
      case 'arrive': o = { ...o, expr: 'smug', L: 'carry', R: 'carry', look: -0.8, step: step(f, 0.07) }; break;
      case 'toss': o = { ...o, expr: 'determined', L: 'lift', R: 'carry', look: -0.8 }; ex = DROPS2.some((t) => f >= t - 4 && f < t + 4) ? { dy: 0.03, roll: 0.03 } : {}; break;
    }
    if (H.flip) ex = { ...ex, flip: true };
    out.push(R_(T, 'theo', life(f, 13, o), H.pos, { tint, s: 1.08, ground: H.pos[1], ...(H.mode === 'carried' ? { marks: false } : {}), ...ex }));
  }
  // la classe
  for (const k of kidsAt(f)) {
    const o = { expr: k.expr, L: k.arms, R: k.arms === 'hip' ? 'hip' : 'hang', look: k.flip ? -0.5 : 0.5, step: step(f, 0.07 + k.i * 0.005), marks: false };
    out.push(R_(T, k.who, life(f, 20 + k.i, o), k.pos, { tint, s: 0.92, ground: k.pos[1], marks: false, ...(k.flip ? { flip: true } : {}) }));
  }
  // explication : le garçon qui porte son cartable (jour 1 écrasé, jour 30 léger)
  if (f >= 1414 && f < 1555) {
    const heavy = f < 1507;
    const o = heavy ? { expr: 'pained', L: 'hang', R: 'hang', look: -0.6, headTilt: -8, step: step(f, 0.05) } : { expr: 'grin', L: 'hip', R: 'hang', look: -0.2, step: step(f, 0.09), headTilt: 3 };
    const ex = heavy ? { ...tremble(f, 0.012, 2), roll: -0.16 + tremble(f, 0.01, 2).roll } : { ...hop(f, 1510, 0.12, 14) };
    out.push(R_(T, 'gym', life(f, 5, o), GK, { tint, s: 0.95, ground: 0, ...ex }));
  }
  return out;
};
export const fxAt = (f, T) => [];
