// « Il fonce dans la banquise… pour s'y laisser piéger » (Histoire vraie, 52,9 s, 30 fps, 1588 images). Cadres calés sur phrases.json (whisper).
// Héros : le capitaine norvégien (pull rouge, bonnet de fourrure, barbe blonde). Secondaire : le marin sceptique (écharpe jaune). Moqueurs : trois experts en haut-de-forme.
// Monde : web/world.js (navire rond, banquise qui se referme, bureau + carte, chantier, musée). Plant : le fragment d'épave sur la table (180-262) -> retour (808-886), même cadre.
import { M as E, frameOn, frameTwo, lerp, ramp, clamp, idle, blinkAt, q, calm, transition, shake, posesAt, tremble, hop, crane } from '../motion.js';
import { beatMood, blendMood } from '../moods.js';
import { SEA_Y, ICE_Y, HX, YX, MX, BXM, MUS_DECK, mapPoint } from './world.js';
export const FPS = 30, TOTAL = 1588, DECK = 0;
export const LOOP = true;
export const CHAR3 = true;
export const BEATS = [['accroche', 0], ['decor', 137], ['moqueur', 371], ['montees', 664], ['explication', 808], ['resultat', 1267], ['fin', 1517]];
export const SHOTS = [
  ['hook', 0], ['bureau', 137], ['plant', 180], ['plan', 262], ['dos', 371], ['noix', 413], ['chantier', 477], ['quille', 574], ['helice', 602], ['ferme', 664], ['planches', 709], ['souffle', 745],
  ['retour', 808], ['carte', 886], ['loin', 953], ['glace', 1004], ['pepin', 1058], ['pression', 1171], ['jaillit', 1217], ['perche', 1267], ['intact', 1304], ['derive', 1357], ['experts', 1463], ['musee', 1517], ['oslo', 1561],
].map(([id, a], i, arr) => ({ id, a, b: (arr[i + 1]?.[1] ?? TOTAL) - 1 }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const inR = (f, a, b) => f >= a && f < b;
const sm = (f, a, b) => E.smooth(ramp(f, a, b));
export const lightFor = (S, f) => {
  if (inR(f, 1357, 1463)) { const t = (f - 1357) / 106, n = 0.5 - 0.5 * Math.cos(t * Math.PI * 3); return blendMood('dore', 'nuit', clamp(n * 1.1)); }
  return beatMood(BEATS, f, TOTAL, { accroche: 'matin', decor: 'jour', moqueur: 'jour', montees: ['froid', 'nuit'], explication: 'explication', resultat: 'dore', fin: 'jour' });
};

// ---------- le navire : où il est, à chaque image ----------
const gX = (f) => (f < 137 ? -4 + 0.22 * f : f < 664 ? 60 + 0.03 * (f - 262) : f < 1004 ? 100 + 0.02 * (f - 664) : f < 1058 ? 106.8 + 0.33 * (f - 1004) : f < 1357 ? 124.6 + 0.005 * (f - 1058) : f < 1463 ? 126.1 + 0.16 * (f - 1357) : 143);
const LIFT = (f) => (f < 1217 ? 0 : f < 1262 ? E.back(ramp(f, 1217, 1262)) * 1 : 1);
const lift = (f) => Math.min(1.08, LIFT(f));
const DK = (f) => lift(f) * 1.9 + Math.sin(f * 0.06) * 0.04;
const onShip = (f, dx, dz) => [gX(f) + dx, DK(f), dz];
const ICEG = ICE_Y;
const ICEWORLD = (f) => inR(f, 0, 137) || inR(f, 262, 371) || inR(f, 664, 886) || inR(f, 1004, 1517);
export const worldAt = (f) => {
  const S = { ship: [gX(f), 0], lift: lift(f), prop: 1, gap: f < 137 ? 999 : f < 664 ? 3.9 : f < 705 ? lerp(34, 3.9, sm(f, 664, 705)) : 3.9, press: f < 262 ? 0 : f < 371 ? 0.25 : f < 709 ? 0 : f < 745 ? 0.15 + 0.85 * sm(f, 709, 740) : 1,
    yardBuild: f < 477 ? 0.02 : f < 575 ? 0.02 + 0.98 * sm(f, 480, 566) : 1, yardProp: f < 606 ? 0 : sm(f, 608, 652), route: f < 886 ? 0 : sm(f, 886, 1004), aurora: inR(f, 745, 808) ? 0.9 : inR(f, 1004, 1171) ? 0.75 : inR(f, 1357, 1463) ? 0.5 : 0 };
  if (inR(f, 886, 1004)) { S.debMove = true; S.debBig = true; S.deb = sm(f, 890, 1000); }
  if (inR(f, 709, 808)) S.roll = 0.015 * Math.sin(f * 0.9) * (f < 745 ? 1 : 0.4);
  if (inR(f, 1217, 1262)) S.roll = 0.02 * Math.sin(f * 0.8) * (1 - ramp(f, 1217, 1262));
  S.yaw = 0;
  return S;
};

// ---------- caméras ----------
const rel = (pos, look, fov = 46, extra = {}) => ({ pos, look, fov, dist: Math.hypot(pos[0] - look[0], pos[1] - look[1], pos[2] - look[2]), ...extra });
const hookCamAt = (bowX, deckY, z0 = 0, roll = 3) => rel([bowX + 4.6, deckY + 0.1, z0 + 3.2], [bowX - 1.6, deckY + 1.5, z0], 58, { roll });
const hookCam = (f) => hookCamAt(gX(f) + 9, DK(f));
const CAP_B = [HX + 0.8, 0, -1.4];                       // le capitaine derrière la table
const plantCam = () => rel([HX - 0.1, 1.95, 2.0], [HX - 0.1, 0.9, -0.3], 46, { roll: 0 });
const YCAP = [YX + 0.8, 0, 5.8];
const expA = [HX - 0.2, 0, -0.9], expB = [HX + 0.75, 0, -0.9], expC = [HX + 1.65, 0, -0.9], capO = [HX - 1.5, 0, 0.6];
const sd = (f) => gX(f);
const CAMS = [
  { cut: true, f: 137, ...frameOn(CAP_B, { headW: 0.34, yaw: -6, low: 2, frameY: 0.45, head: 1.0 }) },
  { f: 180, ...plantCam(), move: 12 },
  { cut: true, f: 371, ...rel([HX + 0.4, 1.5, 4.5], [HX + 0.35, 1.3, -0.8], 50), move: 6 },
  { f: 413, ...frameOn(expA, { headW: 0.55, yaw: 4, low: 5, frameY: 0.45, head: 1.0, legs: 1.2, s: 1.04 }), move: 6, punch: [432, 456] },
  { cut: true, f: 477, ...rel([YX + 9.5, 2.6, 15.5], [YX - 0.5, 2.5, 0], 54), move: 10 },
  { f: 574, ...frameOn(YCAP, { headW: 0.34, yaw: -22, low: 4, frameY: 0.45 }), move: 8 },
  { f: 602, ...rel([YX - 15.2, 2.3, 7.2], [YX - 10.3, 2.2, 0.2], 50), move: 8 },
  { f: 808, ...plantCam(), move: 8, cut: true },
  { cut: true, f: 1171, ...rel([sd(1171) + 27, 1.3, 2.6], [sd(1171), 0.6, 0], 48), move: 8 },
  { f: 1217, ...rel([sd(1217) + 20, -0.4, 7.5], [sd(1217) + 3, 1.9, 0], 52), move: 8, punch: [1230] },
  { f: 1267, ...rel([sd(1267) - 3, -0.1, 25], [sd(1267) + 1, 2.6, 0], 54), move: 10 },
  { f: 1304, ...frameOn([sd(1304) + 5.4, 1.9, 1.7], { headW: 0.36, yaw: -14, low: 16, frameY: 0.45 }), move: 8 },
  { cut: true, f: 1357, ...rel([143 + 4, 3.6, 26], [143 - 2, 2.4, 0], 54), move: 8 },
  { f: 1463, ...frameTwo([sd(1463) + 2.5, ICEG, 9.5], [sd(1463) + 4.4, ICEG, 9.0], { headW: 0.24, yaw: -6, low: 10, frameY: 0.42 }), move: 8 },
  { f: 1490, ...frameOn([sd(1490) + 2.5, ICEG, 9.5], { headW: 0.55, yaw: -4, low: 6, frameY: 0.44, head: 1.0, legs: 1.2 }), move: 6, punch: [1492] },
  { cut: true, f: 1517, ...rel([MX + 24, 3.4, 21], [MX + 3, 3.2, 0], 56), move: 10 },
];
const pre = (f) => {
  if (f < 137) return hookCam(f);
  if (inR(f, 262, 371)) return crane([sd(f), 0, 0], f, 262, 100, { from: { r: 58, h: 38, yaw: -42, lookUp: 0 }, to: { r: 22, h: 4.5, yaw: -26, lookUp: 2 } });
  if (inR(f, 664, 709)) { const t = sm(f, 664, 709); return rel([sd(f) + lerp(24, 14, t), lerp(10, 6, t), lerp(34, 26, t)], [sd(f), -0.5, 0], 58); }
  if (inR(f, 709, 745)) { const c = rel([sd(f) + 5.5, 0.5, 10], [sd(f) + 2.5, 0.2, 3.3], 50, { roll: 4 }); return f < 745 ? shake(shake(c, f, 709, 0.05, 18), f, 726, 0.04, 16) : c; }
  if (inR(f, 745, 808)) return frameTwo(onShip(f, 3.0, 1.0), onShip(f, 4.5, -0.1), { headW: 0.26, yaw: 6, frameY: 0.42, low: 3 });
  if (inR(f, 886, 953)) { const [px, py] = mapPoint(sm(f, 890, 1000)); const x = BXM + (px / 1000 - 0.5) * 6, y = 3 + (0.5 - py / 600) * 3.6; return rel([x + 0.2, y + 0.3, 7.2], [x, y, 0], 56); }
  if (inR(f, 953, 1004)) { const t = sm(f, 953, 1004), [px, py] = mapPoint(sm(f, 890, 1000)); const x = BXM + (px / 1000 - 0.5) * 6 * (1 - t), y = 3 + (0.5 - py / 600) * 3.6 * (1 - t); return rel([BXM + 0.2 * (1 - t), 3 + lerp(0.3, 0, t), lerp(7.2, 9.6, t)], [BXM + (x - BXM) * 1, 3 + (y - 3) * 1, 0], 58); }
  if (inR(f, 1004, 1058)) return rel([sd(f) - 6, 2.4, 22], [sd(f) + 6, 0.8, 0], 56);
  if (inR(f, 1058, 1171)) return frameOn(onShip(f, 3.4, 1.0), { headW: 0.36, yaw: -10, frameY: 0.47, low: 3 });
  if (inR(f, 1561, 1588)) return hookCamAt(MX + 9, MUS_DECK, 0, 3);
  return calm(CAMS, f);
};
const TRS = [[137, 'whip', 1], [262, 'rise', 1], [371, 'drop', 1], [477, 'whip', 1], [664, 'push', 1], [808, 'whip', -1], [886, 'push', 1], [1004, 'rise', 1], [1058, 'push', 1], [1267, 'whip', -1], [1357, 'push', 1], [1463, 'push', 1], [1517, 'whip', 1], [413, 'push', 1], [574, 'push', 1], [602, 'push', 1], [709, 'push', 1], [745, 'push', 1], [1171, 'push', 1], [1217, 'push', 1], [1304, 'push', 1], [1490, 'push', 1], [1561, 'push', 1]];
export const camAt = (f) => {
  for (const [b, type, dir] of TRS) if (f >= b - 5 && f < b + 5) return transition(type, pre(b - 6), pre(b + 5), f, b - 5, 10, { dir });
  let c = pre(f);
  if (inR(f, 1217, 1250)) c = shake(c, f, 1217, 0.05, 24);
  return c;
};
export const dofAt = (f) => { const C = camAt(f), id = shotAt(f).id; const wide = ['plan', 'ferme', 'glace', 'perche', 'derive', 'musee', 'chantier', 'loin'].includes(id); return { focus: C.dist ?? 6, cinf: wide ? 0.6 : 2.4, near: 1.2 }; };

// ---------- effets 3D ----------
export const envAt = (f) => {
  const E_ = { motes: 0, wind: [2.5, 0.6] };
  if (inR(f, 0, 137)) E_.sea = { y: SEA_Y, amp: 0.1, col: '#4a8aa8', deep: '#1d4a68', foam: '#f2fbff' };
  else if (inR(f, 262, 371) || inR(f, 1004, 1517)) E_.sea = { y: SEA_Y - 0.4, amp: 0.01, col: '#4a8aa8', deep: '#1d4a68', foam: '#f2fbff' };
  else if (inR(f, 664, 886)) E_.sea = { y: f < 710 ? SEA_Y : SEA_Y - 0.4, amp: f < 710 ? 0.08 : 0.01, col: '#35607e', deep: '#16344c', foam: '#f2fbff' };
  if (inR(f, 709, 808)) E_.snow = 1; else if (inR(f, 1004, 1267)) E_.snow = 0.3; else if (inR(f, 1357, 1463)) E_.snow = 0.2;
  const sp = [];
  if (inR(f, 0, 137)) for (const [f0, z] of [[8, 1.5], [30, -1.2], [52, 1.0], [74, -1.6], [96, 1.2], [118, -1.0]]) sp.push({ at: [gX(f0) + 9.3, SEA_Y + 0.3, z], f0, n: 40, power: 4.5, col: '#f2faff' });
  if (inR(f, 709, 745)) for (const f0 of [712, 724, 736]) sp.push({ at: [gX(f) + 2 + (f0 - 712) * 0.15, ICE_Y + 0.5, 3.9], f0, n: 40, power: 3.2, col: '#f2faff' });
  if (inR(f, 1217, 1262)) for (const [f0, s] of [[1222, 1], [1230, -1], [1240, 1], [1248, -1]]) sp.push({ at: [gX(f) + (f0 - 1230) * 0.3, ICE_Y + 0.4, 4.4 * s], f0, n: 50, power: 4.8, col: '#f2faff' });
  if (sp.length) E_.spray = sp;
  if (inR(f, 1004, 1517) || inR(f, 745, 808)) E_.smoke = [{ at: [gX(f) - 6.2, 3.4, 0.6], f0: f - 20, f1: f + 20, rate: 3, size: 0.5, rise: 0.8, col: '#e9eaf0' }];
  return E_;
};

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.capi = { tunic: '#d8332a', skin: '#f0c8a0', hat: 'cap', hatCol: '#7a5a3a', beard: '#e8c24a', moustache: '#e8c24a', brows: '#b8923a', belt: '#e8c24a', buttons: true, scarf: '#f4f1e6', head: 1.08, legs: 1.0 };
  O.mate = { tunic: '#2f5aa8', skin: '#d9a070', hat: 'cap', hatCol: '#1f2f58', brows: '#2a1a12', scarf: '#f2c230', pattern: 'stripes', patternCol: '#f4f1e6', head: 1.1, legs: 0.95, stout: true };
  O.crew1 = { tunic: '#3f9a6a', skin: '#e8b890', hat: 'cap', hatCol: '#2a5a3a', brows: '#4a2a14', scarf: '#d8433a', head: 1.05, legs: 1.0 };
  O.crew2 = { tunic: '#8a5aa8', skin: '#a8714a', hair: '#2a1a12', mop: 'spiky', brows: '#2a1a12', scarf: '#e8c24a', head: 1.05, legs: 1.0 };
  O.exA = { tunic: '#2a2a34', skin: '#f4d6bb', hat: 'tophat', hatCol: '#1a1820', hatBand: '#c8302a', moustache: '#2a1a12', brows: '#2a1a12', lapels: '#4a4a58', buttons: true, thin: true, head: 0.98, legs: 1.2 };
  O.exB = { tunic: '#4a3a5a', skin: '#e8b88a', hat: 'tophat', hatCol: '#3a3a44', hatBand: '#e8c24a', moustache: '#8a8a8a', brows: '#6a6a6a', sash: '#e8c24a', medals: 2, stout: true, head: 1.1, legs: 0.85 };
  O.exC = { tunic: '#2f4a5a', skin: '#f0c8a0', hat: 'bowler', hatCol: '#2a2a34', beard: '#f4f1ea', brows: '#f4f1ea', epaulettes: true, head: 1.04, legs: 1.0 };
  O.ouv1 = { tunic: '#e8832a', skin: '#e8b890', hat: 'cap', hatCol: '#5a3b22', apron: '#c8a870', brows: '#4a2a14', head: 1.05, legs: 1.0 };
  O.ouv2 = { tunic: '#3f86d0', skin: '#8a5a38', hair: '#1c1210', mop: 'quiff', apron: '#c8a870', brows: '#1c1210', head: 1.05, legs: 1.05 };
  O.vis1 = { tunic: '#e8433a', skin: '#f0c8a0', hair: '#6a3a1e', mop: 'mop', brows: '#4a2a14', head: 1.1, legs: 0.9 };
  O.vis2 = { tunic: '#2fa89a', skin: '#8a5a38', hair: '#1c1210', mop: 'spiky', brows: '#1c1210', head: 1.08, legs: 0.95 };
  O.vis3 = { tunic: '#f2c14e', skin: '#e8b88a', hat: 'straw', hatCol: '#e8c46a', brows: '#4a2a14', head: 1.0, legs: 1.0 };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), tilt: q(I.tilt, 0), headTilt: q(I.headTilt, 0), ...o }; };
const face = (dx, dz) => Math.atan2(dx, dz);
const FX_ = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1] - 1.08 * s, z: pos[2], s, blob: false, shadow: false, order: 6, ...extra });

// ---------- cartes dessinées (600 x 1000) ----------
const INK = '#271925';
const arrowC = (g, x0, y0, x1, y1, col, wd = 40) => { g.save(); g.strokeStyle = INK; g.fillStyle = col; g.lineWidth = 10; g.lineJoin = 'round'; const a = Math.atan2(y1 - y0, x1 - x0), nx = Math.cos(a + Math.PI / 2), ny = Math.sin(a + Math.PI / 2), hl = wd * 1.8;
  const bx = x1 - Math.cos(a) * hl, by = y1 - Math.sin(a) * hl; g.beginPath(); g.moveTo(x0 + nx * wd / 2, y0 + ny * wd / 2); g.lineTo(bx + nx * wd / 2, by + ny * wd / 2); g.lineTo(bx + nx * wd * 1.1, by + ny * wd * 1.1); g.lineTo(x1, y1); g.lineTo(bx - nx * wd * 1.1, by - ny * wd * 1.1); g.lineTo(bx - nx * wd / 2, by - ny * wd / 2); g.lineTo(x0 - nx * wd / 2, y0 - ny * wd / 2); g.closePath(); g.fill(); g.stroke(); g.restore(); };
const nutCard = (p, k) => { const g = p.g; g.save(); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 12;
  const sq = E.smooth(clamp(k * 1.6)), cr = k > 0.55;
  // noix
  g.fillStyle = '#b88a52'; g.beginPath(); g.ellipse(300, 600, cr ? 130 : 105 + 0 * sq, cr ? 70 : 90, 0, 0, 6.283); g.fill(); g.stroke();
  g.strokeStyle = '#7a5a30'; g.lineWidth = 7; g.beginPath(); g.moveTo(300, 515); g.quadraticCurveTo(250, 600, 300, 685); g.stroke(); g.beginPath(); g.moveTo(300, 515); g.quadraticCurveTo(350, 600, 300, 685); g.stroke();
  if (cr) { g.strokeStyle = INK; g.lineWidth = 11; g.beginPath(); g.moveTo(190, 540); g.lineTo(240, 590); g.lineTo(215, 625); g.lineTo(290, 660); g.stroke(); g.fillStyle = '#b88a52'; g.lineWidth = 9; g.strokeStyle = INK; for (const [x, y, r] of [[120, 480, -0.5], [470, 500, 0.6], [440, 700, 1.2]]) { g.save(); g.translate(x, y); g.rotate(r); g.beginPath(); g.moveTo(-26, 16); g.lineTo(0, -26); g.lineTo(30, 18); g.closePath(); g.fill(); g.stroke(); g.restore(); } }
  // poing qui serre
  const top = lerp(300, 470, sq); g.fillStyle = '#f0c8a0'; g.strokeStyle = INK; g.lineWidth = 12; g.beginPath(); g.ellipse(300, top, 150, 105, 0, 0, 6.283); g.fill(); g.stroke();
  for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(205 + i * 64, top + 40); g.lineTo(205 + i * 64, top + 90); g.stroke(); }
  g.beginPath(); g.ellipse(300, top - 105, 50, 70, 0, 0, 6.283); g.fillStyle = '#f0c8a0'; g.fill(); g.stroke();
  g.restore(); };
const seedCard = (p, k) => { const g = p.g; g.save(); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 12; const pop = ramp(k, 0.55, 1), pinch = E.smooth(ramp(k, 0.05, 0.5));
  g.beginPath(); g.fillStyle = '#fff8ec'; g.ellipse(300, 500, 280, 440, 0, 0, 6.283); g.fill(); g.stroke();
  g.fillStyle = '#e8433a'; g.beginPath(); g.ellipse(300, 760, 170, 110, 0, 0, Math.PI); g.fill(); g.stroke(); g.fillStyle = '#1f6a2a'; g.beginPath(); g.ellipse(300, 760, 170, 22, 0, 0, 6.283); g.fill(); g.stroke();
  // pépin : serré, puis qui jaillit vers le haut
  const sy = lerp(520, 140, E.easeIn ? E.easeIn(pop) : pop * pop) - 0 * pinch, sw = lerp(34, 26, pinch), shh = lerp(58, 74, pinch);
  g.fillStyle = '#2a1a12'; g.beginPath(); g.ellipse(300, sy, sw, shh, 0, 0, 6.283); g.fill(); g.stroke(); g.fillStyle = '#7a6a5a'; g.beginPath(); g.ellipse(292, sy - 18, 6, 14, 0, 0, 6.283); g.fill();
  const gap = lerp(125, 35, pinch) * (pop > 0 ? 1 + pop * 3.2 : 1);
  g.fillStyle = '#f0c8a0'; g.strokeStyle = INK; g.lineWidth = 11;
  g.beginPath(); g.moveTo(150, 640); g.lineTo(150, 600); g.quadraticCurveTo(160, 520 - gap * 0.2, 205, 500 + 0 * gap); g.quadraticCurveTo(250, 470, 300 - gap, 505); g.quadraticCurveTo(300 - gap, 575, 180, 700); g.closePath(); g.fill(); g.stroke();    // pouce
  g.beginPath(); g.moveTo(450, 640); g.lineTo(450, 600); g.quadraticCurveTo(440, 520, 395, 500); g.quadraticCurveTo(350, 470, 300 + gap, 505); g.quadraticCurveTo(300 + gap, 575, 420, 700); g.closePath(); g.fill(); g.stroke();   // index
  if (pop > 0.1) { g.strokeStyle = '#ffd23a'; g.lineWidth = 14; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(240 + i * 60, sy + 120 + i * 6); g.lineTo(240 + i * 60, sy + 190 + 30 * i); g.stroke(); } }
  g.restore(); };
const daysCard = (p, n) => { const g = p.g; g.save(); g.textAlign = 'center'; g.lineJoin = 'round'; g.font = '900 210px Montserrat, Arial, sans-serif'; g.lineWidth = 26; g.strokeStyle = INK; g.fillStyle = '#ffd23a'; const t = String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  g.strokeText(t, 300, 520); g.fillText(t, 300, 520); g.font = '900 170px Montserrat, Arial, sans-serif'; g.fillStyle = '#ffffff'; g.strokeText('JOURS', 300, 700); g.fillText('JOURS', 300, 700); g.restore(); };
const signCard = (p) => { const g = p.g; g.save(); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 12; g.fillStyle = '#7a5130'; g.fillRect(285, 560, 30, 400); g.strokeRect(285, 560, 30, 400);
  g.fillStyle = '#f4f1e6'; g.beginPath(); g.roundRect(40, 230, 520, 330, 28); g.fill(); g.stroke(); g.fillStyle = '#2f5aa8'; g.fillRect(52, 242, 496, 70); g.textAlign = 'center'; g.fillStyle = '#ffffff'; g.font = '900 52px Montserrat, Arial, sans-serif'; g.fillText('MUSÉE', 300, 296);
  g.fillStyle = INK; g.font = '900 150px Montserrat, Arial, sans-serif'; g.fillText('OSLO', 300, 470); g.restore(); };
const bigArrow = (dir, col) => (p, k) => { const g = p.g; if (dir === 'r') arrowC(g, 40, 500, 560, 500, col, 90); else if (dir === 'l') arrowC(g, 560, 500, 40, 500, col, 90); else arrowC(g, 300, 900 - 0 * k, 300, 140, col, 110); };

// ---------- acteurs ----------
export const actorsAt = (f, T) => {
  const out = [], id = shotAt(f).id;
  const push = (...a) => out.push(R_(T, ...a));
  const swing = (f >> 3) & 1;
  const ex = (e) => e;
  // ----- accroche : le capitaine à l'étrave, le marin sceptique qui panique -----
  if (f < 137) {
    push('capi', life(f, 5, { expr: 'determined', ...posesAt([[0, 'hip', 'point']], f), look: 0.55 }), onShip(f, 6.6, 0.5), { s: 1.0, yaw: face(0.9, 0.5), ground: DK(f) });
    push('mate', life(f, 9, { expr: f < 60 ? 'shock' : 'nervous', L: 'head', R: 'head', look: 0.6 }), onShip(f, 4.9, -1.2), { s: 1.0, yaw: face(0.7, 0.8), ground: DK(f), ...tremble(f, 0.008, 3) });
  }
  // ----- le bureau : le capitaine, le fragment sur la table -----
  if (inR(f, 137, 262)) push('capi', life(f, 5, { expr: 'determined', ...posesAt([[0, 'hip', 'point'], [180, 'hip', 'reach']], f), look: -0.3 }), CAP_B, { s: 1.0, yaw: face(-0.1, 1) });
  // ----- les experts lui tournent le dos -----
  if (inR(f, 371, 477)) {
    const turn = f < 413 ? sm(f, 372, 384) : 1, yawA = f >= 413 ? 0.06 : Math.PI * turn;
    push('capi', life(f, 5, { expr: 'determined', L: 'hip', R: 'hip', look: 0.6 }), capO, { s: 1.0, yaw: face(1, 0.2), ...(f >= 413 ? { dx: -3 } : {}) });
    push('exA', life(f, 31, { expr: f < 413 ? 'smug' : f < 440 ? 'smug' : 'laugh', L: 'cross', R: f >= 413 ? 'point' : 'cross', look: 0, talk: inR(f, 413, 477) ? [413, 477] : undefined }), expA, { s: 1.04, yaw: yawA });
    push('exB', life(f, 33, { expr: 'laugh', L: 'cross', R: 'cross', look: 0.3 }), expB, { s: 1.0, yaw: f < 413 ? Math.PI * turn : Math.PI * 0.92 });
    push('exC', life(f, 35, { expr: 'deadpan', L: 'cross', R: 'hip', look: 0.3 }), expC, { s: 1.0, yaw: f < 413 ? Math.PI * turn : Math.PI * 0.92 });
  }
  // ----- le chantier -----
  if (inR(f, 477, 664)) {
    if (f < 602) push('capi', life(f, 5, { expr: f < 574 ? 'proud' : 'determined', ...posesAt(f < 602 ? [[0, 'hip', 'point'], [574, 'hip', 'point']] : [[0, 'hip', 'hip']], f), look: -0.4 }), f < 602 ? YCAP : [YX - 13.4, 0, 4.4], { s: 1.0, yaw: f < 602 ? face(-0.2, 1) : face(0.6, 1) });
    if (inR(f, 477, 574)) { push('ouv1', life(f, 11, { expr: 'determined', L: swing ? 'up' : 'reach', R: 'reach', holdR: 'tool', look: -0.3 }), [YX - 3.6, 0, 5.2], { s: 1.0, yaw: face(0, 1) }); push('ouv2', life(f, 13, { expr: 'grin', L: 'hip', R: swing ? 'reach' : 'up', holdR: 'tool', look: -0.3 }), [YX + 4.4, 0, 5.4], { s: 1.0, yaw: face(-0.5, 1) }); }
    if (inR(f, 602, 664)) { push('ouv1', life(f, 11, { expr: 'determined', L: swing ? 'reach' : 'lift', R: swing ? 'lift' : 'reach', look: -0.2 }), [YX - 12.6, 0, 2.8], { s: 1.0, yaw: face(-0.6, 1) }); }
  }
  // ----- la glace se referme : le capitaine regarde, minuscule, à la proue -----
  if (inR(f, 664, 709)) push('capi', life(f, 5, { expr: 'stern', L: 'hip', R: 'hip', look: 0.4 }), onShip(f, 6.4, 0.2), { s: 1.0, yaw: face(0.4, 1), ground: DK(f) });
  // ----- l'équipage retient son souffle -----
  if (inR(f, 745, 808)) {
    push('capi', life(f, 5, { expr: 'nervous', L: 'cross', R: 'cross', look: 0.3 }), onShip(f, 3.0, 1.0), { s: 1.0, yaw: face(0.1, 1), ground: DK(f), ...tremble(f, 0.006, 1) });
    push('mate', life(f, 9, { expr: f < 780 ? 'pained' : 'nervous', L: 'head', R: 'cross', look: -0.4 }), onShip(f, 4.5, -0.1), { s: 1.0, yaw: face(-0.2, 1), ground: DK(f), ...tremble(f, 0.008, 3) });
    push('crew1', life(f, 15, { expr: 'nervous', L: 'cross', R: 'cross', look: 0.3 }), onShip(f, 1.4, -1.6), { s: 0.95, yaw: face(0.2, 1), ground: DK(f) });
    push('crew2', life(f, 17, { expr: 'shock', L: 'hang', R: 'head', look: 0.3 }), onShip(f, 5.8, -1.0), { s: 0.95, yaw: face(-0.3, 1), ground: DK(f) });
  }
  // ----- retour au bureau (plant) -----
  if (inR(f, 808, 886)) push('capi', life(f, 5, { expr: 'determined', L: 'hip', R: 'reach', look: -0.3 }), CAP_B, { s: 1.0, yaw: face(-0.1, 1) });
  // ----- le pépin : le capitaine réfléchit à bord -----
  if (inR(f, 1058, 1171)) {
    push('capi', life(f, 5, { expr: f < 1120 ? 'smile' : 'determined', ...posesAt([[0, 'hip', 'chin'], [1110, 'hip', 'show']], f), look: 0.5 }), onShip(f, 3.4, 1.0), { s: 1.0, yaw: face(0.3, 1), ground: DK(f) });
  }
  // ----- le navire sort de l'eau : l'équipage jubile sur le pont -----
  if (inR(f, 1267, 1357)) {
    const ea = f < 1304 ? 'laugh' : 'grin';
    if (f < 1304) { push('capi', life(f, 5, { expr: ea, L: 'up', R: 'up', look: 0.2 }), onShip(f, 3.4, 1.0), { s: 1.0, yaw: face(0.1, 1), ground: DK(f), ...hop(f, 1280, 0.12, 12) });
      push('mate', life(f, 9, { expr: 'laugh', L: 'up', R: 'fist', look: -0.2 }), onShip(f, 5.0, 0.2), { s: 1.0, yaw: face(-0.2, 1), ground: DK(f), ...hop(f, 1286, 0.12, 12) });
      push('crew1', life(f, 15, { expr: 'laugh', L: 'up', R: 'up', look: 0.2 }), onShip(f, 1.6, -1.2), { s: 0.95, yaw: face(0.2, 1), ground: DK(f), ...hop(f, 1290, 0.1, 12) });
      push('crew2', life(f, 17, { expr: 'grin', L: 'fist', R: 'up', look: 0.2 }), onShip(f, 6.4, -0.9), { s: 0.95, yaw: face(-0.3, 1), ground: DK(f) }); }
    else push('capi', life(f, 5, { expr: 'proud', L: 'hip', R: 'point', headTilt: 4, look: -0.3 }), onShip(f, 5.4, 1.7), { s: 1.0, yaw: face(-0.3, 1), ground: DK(f) });
  }
  // ----- la dérive : le capitaine, tranquille, au pied du grand mât -----
  if (inR(f, 1357, 1463)) push('capi', life(f, 5, { expr: 'proud', L: 'hip', R: 'hip', look: 0.2 }), onShip(f, 3.5, 1.4), { s: 1.0, yaw: face(0, 1), ground: DK(f) });
  // ----- les experts, sur la glace, la bouche ouverte -----
  if (inR(f, 1463, 1517)) {
    const g = ICEG, x0 = gX(f);
    push('exA', life(f, 31, { expr: f < 1490 ? 'shock' : 'dazed', L: 'head', R: 'head', look: -0.4 }), [x0 + 2.5, g, 9.5], { s: 1.04, yaw: face(-0.2, 1), ground: g, ...tremble(f, 0.01, 2) });
    push('exB', life(f, 33, { expr: 'dazed', L: 'hang', R: 'hang', look: -0.4 }), [x0 + 4.4, g, 9.0], { s: 1.0, yaw: face(-0.5, 1), ground: g });
    push('exC', life(f, 35, { expr: 'shock', L: 'shrug', R: 'shrug', look: -0.4 }), [x0 + 0.8, g, 9.9], { s: 1.0, yaw: face(0.2, 1), ground: g });
  }
  // ----- le musée : les visiteurs -----
  if (f >= 1517) {
    const bx = MX + 9, d = f >= 1561;
    const pos = d ? [[bx + 3.2, 0, 3.4], [bx + 4.4, 0, 2.6], [bx + 5.4, 0, 3.6]] : [[MX + 15.5, 0, 3.4], [MX + 16.9, 0, 2.7], [MX + 18.1, 0, 3.9]];
    push('vis1', life(f, 41, { expr: 'smile', L: 'point', R: 'hip', look: -0.6 }), pos[0], { s: 0.95, yaw: face(-0.7, 1) });
    push('vis2', life(f, 43, { expr: 'grin', L: 'hip', R: 'up', look: -0.6 }), pos[1], { s: 0.9, yaw: face(-0.6, 1) });
    push('vis3', life(f, 45, { expr: 'smile', L: 'hip', R: 'hip', look: -0.6 }), pos[2], { s: 1.0, yaw: face(-0.5, 1) });
  }
  return out;
};

export const fxAt = (f) => {
  const out = [];
  if (inR(f, 440, 477)) out.push(FX_('noix' + q(ramp(f, 442, 470) * 12, 0), (p) => nutCard(p, ramp(f, 442, 470)), [HX + 0.78, 1.95, -0.7], 0.72));
  if (inR(f, 1062, 1171)) out.push(FX_('pepin' + (f >> 1), (p) => seedCard(p, ramp(f, 1066, 1160)), [gX(f) + 3.9, 2.8, 0.6], 0.7));
  if (inR(f, 1171, 1217)) { const x = gX(f); out.push(FX_('arL', bigArrow('r', '#3aa8ff'), [x, 0.5, -7.2], 0.9, { blob: false }), FX_('arR', bigArrow('l', '#3aa8ff'), [x, 0.5, 7.2], 0.9)); }
  if (inR(f, 1217, 1262)) out.push(FX_('arU', bigArrow('u', '#ffd23a'), [gX(f) + 3.0, 6.2 + 1.3 * ramp(f, 1217, 1262), 0], 1.1));
  if (inR(f, 1357, 1463)) { const n = Math.round(1045 * E.smooth(ramp(f, 1360, 1450))); out.push(FX_('jours' + n, (p) => daysCard(p, n), [143 - 1.6, 7.2, -1], 2.4)); }
  if (inR(f, 1517, 1588)) out.push(FX_('sign', signCard, f >= 1561 ? [MX + 9 + 6.4, 2.6, 5.6] : [MX + 13.6, 2.6, 6.6], 1.4));
  return out;
};
