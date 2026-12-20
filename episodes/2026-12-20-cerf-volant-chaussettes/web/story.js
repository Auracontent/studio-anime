// « Cette fille attache des chaussettes à son cerf-volant » (Vie quotidienne, 55,8 s, 30 fps, 1673 images). Cadres calés sur phrases.json (whisper).
// Héroïne : Maëlle (ciré moutarde, bonnet turquoise). Moqueur : Bastien (blouson rouge, casquette blanche, cerf-volant bleu brillant sans queue). Figurants : villageois sur la dune.
// Plant : la chaussette trouée (images 314-365, gros plan sur le trou, caméra CAMH) -> retour 1627-1672 (même cadre CAMH, Bastien la tient).
import { M as E, frameOn, frameTwo, lerp, ramp, clamp, idle, blinkAt, q, calm, transition, shake, posesAt, crane, hop, tremble } from '../motion.js';
import { beatMood } from '../moods.js';
import { SIGN_AT } from './world.js';
export const FPS = 30, TOTAL = 1673, DECK = 0;
export const LOOP = true;
export const BEATS = [['accroche', 0], ['decor', 104], ['moqueur', 392], ['montees', 581], ['explication', 979], ['resultat', 1278]];
export const SHOTS = [
  ['hook', 0], ['socks', 52], ['nom', 104], ['fete', 154], ['grandpere', 270], ['trou', 314], ['noue0', 366], ['plante', 392], ['zone', 445], ['neuf', 495], ['sansqueue', 541],
  ['quatre', 581], ['traine', 664], ['pari', 725], ['casquette', 775], ['rafale', 833], ['toupie', 889], ['inquiet', 955], ['vire0', 979], ['vire', 1030], ['feuille', 1094],
  ['queue', 1128], ['plumes', 1169], ['face', 1208], ['plonge', 1278], ['traine2', 1316], ['calme', 1406], ['droit', 1470], ['sable', 1556], ['chaussette', 1627],
].map(([id, a], i, arr) => ({ id, a, b: (arr[i + 1]?.[1] ?? TOTAL) - 1 }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
export const lightFor = (S, f) => beatMood(BEATS, f, TOTAL, { moqueur: 'jour', montees: ['jour', 'soir'] });
const sm = (f, a, b) => E.smooth(ramp(f, a, b));
const inR = (f, a, b) => f >= a && f < b;
const keyed = (K, f) => { let i = 0; for (let j = 0; j < K.length; j++) if (f >= K[j][0]) i = j; const a = K[i], b = K[i + 1]; if (!b) return a.slice(1); const t = sm(f, a[0], b[0]); return a.slice(1).map((v, n) => lerp(v, b[n + 1], t)); };

// ---------- positions ----------
const MX = -1.0, BX = 2.4, MZ = 0, BZ = -0.4;
const HAND_M = [MX + 0.5, 1.15, MZ + 0.2], HAND_B = [BX - 0.35, 1.2, BZ + 0.1];
const KA_K = [[0, -0.1, 3.4, -1.2], [104, -0.1, 3.4, -1.2], [152, -3.0, 9.2, -7], [1080, -3.0, 9.2, -7], [1108, -2.3, 4.7, -3.2], [1262, -2.3, 4.7, -3.2], [1300, -3.0, 9.2, -7], [1560, -3.0, 9.2, -7], [1672, -0.1, 3.4, -1.2]];
const KA_K2 = [[0, 0], [540, 0]];
void KA_K2;
const kaPos = (f) => {
  const k0 = [[0, -0.1, 3.4, -1.2], [104, -0.1, 3.4, -1.2], [152, -3.0, 9.2, -7], [540, -3.0, 9.2, -7], [585, -1.7, 2.9, -2.0], [650, -1.7, 2.9, -2.0], [664, -1.7, 1.7, -2.0], [706, -1.7, 1.7, -2.0], [770, -3.0, 9.2, -7]];
  return keyed(f < 770 ? k0 : KA_K, f < 770 ? f : f);
};
const KB_K = [[480, 4.4, 4.6, -3.6], [541, 4.4, 4.6, -3.6], [545, 4.2, 4.0, -3.4], [581, 4.2, 4.0, -3.4], [640, 4.8, 8.8, -8], [1278, 4.8, 8.8, -8], [1316, 9.0, 0.45, -2.0], [1406, 11.0, 0.3, -2.4], [1673, 11.0, 0.3, -2.4]];
const kbPos = (f) => keyed(KB_K, f);
const kbSpin = (f) => (f < 889 ? Math.sin(f * 0.11) * 0.12 : f < 1000 ? f * 0.42 : f < 1278 ? Math.sin(f * 0.16) * 1.9 : f < 1316 ? f * 0.5 : 0.8);
const BAS_P = (f) => {   // Bastien : debout, puis traîné à plat ventre, puis assis dans le sable
  if (f < 1290) return [BX, 0, BZ];
  if (f < 1316) { const t = sm(f, 1290, 1316); return [lerp(BX, BX + 0.9, t), 0, BZ]; }
  if (f < 1406) { const t = E.easeOut ? E.easeOut(ramp(f, 1316, 1406)) : ramp(f, 1316, 1406); return [lerp(BX + 0.9, 8.4, t), 0.4, lerp(BZ, -1.5, t)]; }
  return [8.4, 0.16, -1.5];
};

// ---------- caméras ----------
const HS_ = (f) => (f < 1000 ? [MX + 0.55, 1.45, MZ + 0.45] : [BAS_P(1600)[0] + 1.0, 1.45, BAS_P(1600)[2] + 0.45]);
const CAMH = (f) => { const h = HS_(f); return { pos: [h[0] + 0.15, h[1] - 0.4, h[2] + 3.0], look: [h[0], h[1] - 0.55, h[2]], fov: 44, dist: 3.0 }; };
const M_ = [MX, 0, MZ], B_ = [BX, 0, BZ], SG_ = [SIGN_AT[0], 0, SIGN_AT[1]];
const CAMS = [
  { f: 0, pos: [1.0, 1.3, 4.6], look: [-0.5, 2.3, -1.2], fov: 52, dist: 5, punch: [30] },
  { f: 52, pos: [0.1, 1.1, 3.4], look: [-0.5, 1.9, -1.2], fov: 46, dist: 4, move: 12 },
  { f: 104, ...frameOn(M_, { headW: 0.38, yaw: 8, low: 6 }), move: 9 },
  { f: 154, pos: [-24, 15, 22], look: [0, 3, -4], fov: 50, dist: 30, cut: true },
  { f: 270, ...frameOn(M_, { headW: 0.36, yaw: -10, low: 4 }), cut: true },
  { f: 314, ...CAMH(314), cut: true },
  { f: 366, ...frameOn(M_, { headW: 0.34, yaw: 10, low: 6 }), cut: true },
  { f: 392, ...frameOn(B_, { headW: 0.36, yaw: -6, low: 8 }), cut: true },
  { f: 445, ...frameTwo(SG_, B_, { headW: 0.14, yaw: -2, low: 2, frameY: 0.5 }), move: 9, punch: [472] },
  { f: 495, pos: [1.4, 0.8, 5.6], look: [3.2, 2.7, -2], fov: 54, dist: 7, move: 9 },
  { f: 541, pos: [3.4, 1.4, 2.9], look: [4.2, 3.9, -3.4], fov: 48, dist: 7, move: 10 },
  { f: 581, pos: [-0.2, 1.3, 3.8], look: [-1.5, 2.0, -2.0], fov: 46, dist: 4.4, cut: true },
  { f: 664, pos: [-0.2, 0.55, 3.0], look: [-1.0, 0.7, -2.0], fov: 52, dist: 3.5, move: 8 },
  { f: 725, ...frameOn(B_, { headW: 0.42, yaw: -8, low: 8 }), cut: true, punch: [758] },
  { f: 775, ...frameTwo(SG_, B_, { headW: 0.15, yaw: -2, low: 2, frameY: 0.5 }), move: 8 },
  { f: 833, pos: [0.5, 1.0, 10], look: [1.5, 4.0, -6], fov: 56, dist: 12, cut: true },
  { f: 889, pos: [3.6, 0.5, 3.6], look: [4.6, 6.2, -8], fov: 54, dist: 11, move: 8 },
  { f: 955, ...frameOn(M_, { headW: 0.46, yaw: -8, low: 4 }), move: 6 },
  { f: 979, pos: [2.6, 2.0, 5.0], look: [4.5, 7.2, -8], fov: 52, dist: 14, cut: true },
  { f: 1030, pos: [4.4, 3.0, -0.6], look: [4.8, 7.6, -8], fov: 46, dist: 9, move: 12 },
  { f: 1094, pos: [4.4, 3.4, -0.6], look: [4.8, 7.6, -8], fov: 46, dist: 9, move: 6 },
  { f: 1128, pos: [-0.8, 1.7, 4.4], look: [-2.2, 3.7, -3.2], fov: 50, dist: 8, cut: true },
  { f: 1169, pos: [-0.8, 1.6, 4.0], look: [-2.2, 3.8, -3.2], fov: 46, dist: 8, move: 8 },
  { f: 1208, pos: [-0.4, 1.2, 4.8], look: [-2.2, 4.1, -3.2], fov: 52, dist: 8, move: 10 },
  { f: 1278, pos: [6.2, 1.2, 5.0], look: [4.8, 6.0, -8], fov: 50, dist: 14, cut: true },
  { f: 1316, pos: [5.4, 0.55, 3.0], look: [9, 0.5, -2], fov: 46, dist: 5, cut: true },
  { f: 1406, pos: [8.2, 0.9, 3.4], look: [10.2, 0.4, -2.4], fov: 46, dist: 4.5, move: 12 },
  { f: 1470, pos: [-1.3, 0.5, 4.6], look: [-2.1, 4.4, -3.4], fov: 56, dist: 10, cut: true },
  { f: 1556, ...frameOn([8.4, 0.16, -1.5], { headW: 0.58, yaw: -4, low: 0, frameY: 0.42, sit: true }), cut: true },
  { f: 1627, ...CAMH(1640), cut: true },
];
const TRS = [[154, 'rise', 1], [270, 'push', 1], [314, 'push', 1], [366, 'whip', -1], [392, 'whip', 1], [581, 'whip', -1], [725, 'whip', 1], [833, 'push', 1], [979, 'whip', 1], [1128, 'push', 1], [1278, 'whip', -1], [1316, 'push', 1], [1470, 'whip', 1], [1556, 'push', 1], [1627, 'push', 1]];
const CRN = (f) => crane([0, 0, -4], f, 154, 90, { from: { r: 26, h: 15, yaw: -28, lookUp: 3 }, to: { r: 14, h: 4.5, yaw: 10, lookUp: 3 }, fov: 50 });
const pre = (f) => (f >= 154 && f < 270 ? (f < 244 ? CRN(f) : { ...CRN(244) }) : f >= 1278 && f < 1316 ? { pos: [6.2, 1.2 + 0.2 * Math.sin(f * 0.2), 5.0], look: [lerp(4.8, kbPos(f)[0], 0.8), kbPos(f)[1] * 0.85 + 0.2, kbPos(f)[2]], fov: 50, dist: 12 } : calm(CAMS, f));
export const camAt = (f) => {
  for (const [b, type, dir] of TRS) if (f >= b - 5 && f < b + 5) { const c = transition(type, pre(b - 6), pre(b + 5), f, b - 5, 10, { dir }); return { ...c, flash: b === 1278 ? Math.max(0, 1 - Math.abs(f - b) / 5) : 0 }; }
  let c = pre(f);
  if (inR(f, 833, 960)) c = shake(c, f, 833, 0.012, 130);
  if (inR(f, 1316, 1345)) c = shake(c, f, 1318, 0.06, 24);
  return c;
};
export const dofAt = (f) => { const C = camAt(f), id = shotAt(f).id; const wide = ['fete', 'rafale', 'toupie', 'vire0', 'plonge', 'droit', 'face'].includes(id); return { focus: C.dist ?? 5, cinf: wide ? 0 : 3, near: 1.2 }; };

// ---------- effets 3D ----------
export const envAt = (f) => {
  const E_ = { motes: 0.05 }, sp = [];
  if (inR(f, 833, 980)) { E_.wind = [3, -0.5]; sp.push({ at: [-3, 0.1, 6], f0: 0, f1: TOTAL, rate: 22, col: '#f0d49a', speed: 2.2, size: 0.06 }); }
  if (inR(f, 1316, 1410)) sp.push({ at: [lerp(BX + 0.9, 8.4, ramp(f, 1316, 1406)) - 0.8, 0.15, lerp(BZ, -1.5, ramp(f, 1316, 1406))], f0: 0, f1: TOTAL, rate: 40, col: '#f0d49a', speed: 2.2, size: 0.07 });
  if (sp.length) E_.sparks = sp;
  const spr = [];
  if (inR(f, 408, 450)) spr.push({ at: [SIGN_AT[0], 0.1, SIGN_AT[1]], f0: 414, n: 40, power: 2, col: '#ecc884' });
  if (inR(f, 1316, 1350)) spr.push({ at: [BX + 1, 0.1, BZ], f0: 1318, n: 60, power: 3, col: '#ecc884' });
  if (inR(f, 1390, 1425)) spr.push({ at: [10.8, 0.1, -2.3], f0: 1392, n: 30, power: 2, col: '#ecc884' });
  if (spr.length) E_.spray = spr;
  return E_;
};

// ---------- états du monde ----------
const MAEL_CALM = (f) => inR(f, 1432, 1530);
export const worldAt = (f) => {
  const [ax, ay, az] = kaPos(f);
  const amp = inR(f, 833, 980) ? 0.5 : f >= 1208 && f < 1278 ? 0.25 : MAEL_CALM(f) ? 0.1 : 1;
  const roll = MAEL_CALM(f) || f >= 1208 && f < 1278 ? 0 : Math.sin(f * 0.07) * 0.14 * amp;
  const S = { kA: { x: ax, y: ay, z: az, roll, yaw: f >= 1208 && f < 1278 ? 0 : Math.sin(f * 0.05) * 0.1, tail: f < 588 ? 3 : 4, pop4: ramp(f, 590, 628), amp, hand: [MX + 0.5, 1.15, MZ + 0.2], ground: inR(f, 664, 710) ? 1 : 0, slack: 0.4 } };
  if (f >= 480) { const [bx, by, bz] = kbPos(f), landed = f >= 1316; const wob = f < 889 ? Math.sin(f * 0.09) * 0.4 : 0;
    S.kB = { x: bx + wob, y: by + (f >= 1000 && f < 1278 ? Math.sin(f * 0.13) * 0.5 : 0), z: bz, spin: kbSpin(f), yaw: f >= 1030 && f < 1278 ? Math.sin(f * 0.11) * 0.9 : 0, pitch: landed ? -1.35 : 0, hand: f < 1316 ? [BX - 0.35, 1.2, BZ + 0.1] : f < 1406 ? [BAS_P(f)[0] + 0.5, 0.4, BAS_P(f)[2]] : null, slack: f < 1278 ? 0.5 : 0.1 }; }
  if (inR(f, 314, 366)) S.hs = { x: HS_(f)[0], y: HS_(f)[1] + Math.sin(f * 0.1) * 0.03, z: HS_(f)[2], yaw: 0.0, roll: 0.3 + 0.05 * Math.sin(f * 0.2), s: 1 };
  if (f >= 1627) S.hs = { x: HS_(f)[0], y: HS_(f)[1] + Math.sin(f * 0.1) * 0.03, z: HS_(f)[2], yaw: 0, roll: 0.3 + 0.05 * Math.sin(f * 0.2), s: 1 };
  if (f >= 392) S.sign = { u: ramp(f, 392, 416), x: SIGN_AT[0], z: SIGN_AT[1], yaw: inR(f, 833, 1000) ? 0.12 * Math.sin(f * 0.4) : 0 };
  if (f >= 775) { const t = ramp(f, 1290, 1360), x0 = SIGN_AT[0], y0 = 2.78; S.cap = f < 775 ? null : f < 1290 ? { x: x0 - 0.05, y: y0 + (f < 790 ? 0.5 * (1 - sm(f, 775, 790)) : 0), z: SIGN_AT[1] + 0.05, yaw: 0, roll: 0 } : t < 1 ? { x: lerp(x0, 15, t), y: y0 + 4 * Math.sin(t * 3.14) , z: lerp(SIGN_AT[1], -6, t), roll: t * 12, yaw: t * 6 } : null; }
  // flèches de l'explication
  const arr = [], [kx, ky, kz] = kbPos(f), [ax2, ay2, az2] = kaPos(f);
  if (inR(f, 1030, 1094)) { const ph = Math.floor((f - 1030) / 14) % 2 ? -1 : 1; const u = sm(f, 1030 + 0, 1040) ; arr.push(['b', [kx - ph * 2.2, ky + 0.2, kz + 0.4], [kx - ph * 0.9, ky + 0.2, kz + 0.4], u]); }
  if (inR(f, 1128, 1169)) { arr.push(['y', [ax2 - 0.9, ay2 - 1.3, az2 + 0.3], [ax2 - 0.9, ay2 - 3.0, az2 + 0.3], sm(f, 1134, 1150)]); arr.push(['y', [ax2 + 0.6, ay2 - 1.3, az2 + 0.3], [ax2 + 0.6, ay2 - 3.0, az2 + 0.3], sm(f, 1138, 1154)]); arr.push(['b', [ax2 + 3.2, ay2 + 0.8, az2], [ax2 + 1.4, ay2 + 0.8, az2], sm(f, 1146, 1162)]); }
  if (inR(f, 1208, 1278)) { for (let i = 0; i < 3; i++) arr.push(['b', [ax2 - 4.4, ay2 + 0.9 - i * 0.7, az2 + 0.2], [ax2 - 1.8, ay2 + 0.9 - i * 0.7, az2 + 0.2], sm(f, 1212 + i * 6, 1230 + i * 6)]); arr.push(['y', [ax2 - 0.4, ay2 - 1.3, az2 + 0.3], [ax2 - 0.4, ay2 - 2.8, az2 + 0.3], sm(f, 1236, 1250)]); }
  if (arr.length) S.arr = arr;
  return S;
};

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.maelle = { tunic: '#f0b323', skin: '#d9a47c', hat: 'bonnet', hatCol: '#19b3ae', hair: '#3a2418', brows: '#3a2418', buttons: true, head: 1.14, legs: 0.86, pattern: 'stripes', patternCol: '#e89a1a' };
  O.bastien = { tunic: '#d6302c', skin: '#f4d4b4', cap: '#f4f1e6', hair: '#8a4a22', brows: '#5a3418', lapels: '#f4f1e6', belt: '#3a2a22', head: 1.06, legs: 1.12 };
  const cols = ['#9a5ad8', '#6fbf3a', '#2f7ae0', '#ff8ab0', '#f2c230', '#4ac8c0', '#b5683a', '#e8483a'], hairs = ['#2a1c14', '#c9742e', '#1c1412', '#8a3a1c', '#e8c24a', '#3a2418', '#2a1c14', '#5a3a28'];
  cols.forEach((c, i) => { O['sk' + i] = { tunic: c, skin: ['#f0c8a0', '#c98b62', '#e8b890', '#8a5a3a'][i % 4], hat: i % 3 === 0 ? 'bonnet' : undefined, hatCol: i % 3 === 0 ? cols[(i + 3) % 8] : undefined, hair: hairs[i], mop: ['mop', 'quiff', 'spiky'][i % 3], brows: hairs[i], scarf: cols[(i + 4) % 8], head: 1.04 + (i % 3) * 0.04, legs: 0.9 + (i % 4) * 0.06, stout: i === 3 }; });
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), tilt: q(I.tilt, 0), headTilt: q(I.headTilt, 0), ...o }; };
const FX_ = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1] - 1.08 * s, z: pos[2], s, blob: false, shadow: false, order: 6, ...extra });

// bulles de pensée de l'explication : une feuille qui tournoie, une flèche à plumes
const leafCard = (p, k) => { const g = p.g, INK = '#271925'; g.save(); const s = 0.4 + 0.6 * E.back(clamp(k)); g.translate(300, 520); g.scale(s, s); g.rotate(Math.sin(k * 18) * 0.5); g.translate(-300, -520);
  g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 12; g.fillStyle = '#ffffff'; g.beginPath(); g.arc(300, 500, 230, 0, 6.283); g.fill(); g.stroke();
  g.fillStyle = '#ffffff'; for (const [x, y, r] of [[170, 760, 38], [120, 830, 22]]) { g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill(); g.stroke(); }
  g.save(); g.translate(300, 500); g.rotate(-0.6); g.fillStyle = '#e8803a'; g.beginPath(); g.moveTo(-140, 0); g.quadraticCurveTo(0, -120, 140, 0); g.quadraticCurveTo(0, 120, -140, 0); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(-170, 6); g.lineTo(140, 0); g.stroke(); g.restore();
  g.strokeStyle = '#3aa8ff'; g.lineWidth = 10; g.beginPath(); g.arc(300, 500, 175, 0.4, 2.2); g.stroke(); g.beginPath(); g.arc(300, 500, 175, 3.6, 5.3); g.stroke(); g.restore(); };
const arrowCard = (p, k) => { const g = p.g, INK = '#271925'; g.save(); const s = 0.4 + 0.6 * E.back(clamp(k)); g.translate(300, 520); g.scale(s, s); g.translate(-300, -520);
  g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 12; g.fillStyle = '#ffffff'; g.beginPath(); g.arc(300, 500, 230, 0, 6.283); g.fill(); g.stroke();
  g.beginPath(); g.arc(170, 760, 38, 0, 6.283); g.fill(); g.stroke(); g.beginPath(); g.arc(120, 830, 22, 0, 6.283); g.fill(); g.stroke();
  g.save(); g.translate(300, 500); g.rotate(-0.3); g.strokeStyle = INK; g.lineWidth = 26; g.beginPath(); g.moveTo(-170, 0); g.lineTo(150, 0); g.stroke(); g.strokeStyle = '#c8904e'; g.lineWidth = 14; g.stroke();
  g.fillStyle = '#8a929c'; g.lineWidth = 10; g.strokeStyle = INK; g.beginPath(); g.moveTo(205, 0); g.lineTo(130, -44); g.lineTo(130, 44); g.closePath(); g.fill(); g.stroke();
  for (const dx of [-170, -130, -90]) { g.fillStyle = '#e8483a'; g.beginPath(); g.moveTo(dx + 40, 0); g.lineTo(dx - 20, -62); g.lineTo(dx - 40, -62); g.lineTo(dx, 0); g.lineTo(dx - 40, 62); g.lineTo(dx - 20, 62); g.closePath(); g.fill(); g.stroke(); }
  g.restore(); g.restore(); };

const CROWD = [[-6.5, -4.2], [-4.4, -5.2], [5.6, -4.6], [7.4, -3.6], [-8.8, -3.4], [10, -5], [0.6, -6]];
export const actorsAt = (f, T) => {
  const out = [], id = shotAt(f).id;
  const push = (...a) => out.push(R_(T, ...a));
  const bs = BAS_P(f);
  // ----- Maëlle -----
  {
    let ex = 'determined', L = 'hip', R = 'reach', look = 0.4, extra = {}, o = {};
    if (f < 104) { ex = f < 40 ? 'grin' : 'laugh'; L = 'up'; R = 'reach'; look = 0.5; }
    else if (f < 154) { ex = 'grin'; L = 'hip'; R = 'wave'; look = 0.3; }
    else if (f < 270) { ex = 'grin'; L = 'up'; R = 'up'; look = 0.5; }
    else if (f < 314) { ex = 'smile'; L = 'belly'; R = 'show'; look = -0.2; o = { mark: 'heart' }; }
    else if (f < 366) { ex = 'proud'; L = 'hip'; R = 'show'; look = -0.5; }
    else if (f < 392) { ex = 'determined'; L = 'reach'; R = 'lift'; look = 0.5; }
    else if (f < 445) { ex = 'squint'; L = 'hip'; R = 'hip'; look = 0.7; }
    else if (f < 581) { ex = 'determined'; L = 'hip'; R = 'hip'; look = 0.6; }
    else if (f < 664) { ex = 'determined'; L = 'reach'; R = ((f >> 3) & 1) ? 'lift' : 'reach'; look = 0.4; }
    else if (f < 725) { ex = 'smile'; L = 'hip'; R = 'show'; look = 0.5; }
    else if (f < 833) { ex = 'determined'; L = 'hip'; R = 'hip'; look = 0.7; }
    else if (f < 889) { ex = 'squint'; L = 'hip'; R = 'hip'; look = 0.8; }
    else if (f < 979) { ex = f < 955 ? 'squint' : 'nervous'; L = 'hip'; R = 'hip'; look = 0.8; extra = f >= 955 ? tremble(f, 0.006, 2) : {}; }
    else if (f < 1278) { ex = 'determined'; L = 'hip'; R = 'hip'; look = 0.5; }
    else if (f < 1470) { ex = 'smile'; L = 'hip'; R = 'hip'; look = 0.7; }
    else { ex = f < 1560 ? 'proud' : 'smile'; L = 'hip'; R = 'hip'; look = f < 1600 ? 0.3 : 0.7; }
    if (f < 1556 || f >= 1640) push('maelle', life(f, 3, { expr: ex, L, R, look, ...o }), [MX, 0, MZ], { s: 0.9, ...extra });
    else push('maelle', life(f, 3, { expr: ex, L, R, look }), [MX, 0, MZ], { s: 0.9 });
  }
  // ----- Bastien -----
  if (f >= 392) {
    let ex = 'smug', L = 'hip', R = 'hip', look = -0.4, extra = {}, o = {};
    if (f < 445) { ex = 'smug'; L = 'hip'; R = 'point'; extra = f < 420 ? hop(f, 396, 0.25, 12) : {}; }
    else if (f < 495) { ex = f < 460 ? 'smug' : 'sly'; L = 'cross'; R = 'point'; }
    else if (f < 581) { ex = 'smug'; L = 'hip'; R = 'point'; look = 0.2; }
    else if (f < 725) { ex = 'smug'; L = 'cross'; R = 'cross'; }
    else if (f < 775) { ex = f < 758 ? 'sly' : 'laugh'; L = 'hip'; R = 'show'; look = -0.2; }
    else if (f < 833) { ex = 'laugh'; L = 'belly'; R = 'fist'; extra = hop(f, 790, 0.12, 10); }
    else if (f < 889) { ex = 'smug'; L = 'hip'; R = 'hip'; look = 0.3; }
    else if (f < 979) { ex = 'shock'; L = 'reach'; R = 'reach'; look = 0.4; extra = tremble(f, 0.01, 4); }
    else if (f < 1278) { ex = f < 1100 ? 'shock' : 'pained'; L = 'reach'; R = 'reach'; look = 0.4; extra = tremble(f, 0.012, 4); }
    else if (f < 1316) { ex = 'shock'; L = 'flail'; R = 'flail'; look = 0.4; extra = { roll: -0.2 * sm(f, 1290, 1316) }; }
    if (f < 1316) push('bastien', life(f, 7, { expr: ex, L, R, look, wv: f * 0.2, ...(f >= 1290 ? {} : { holdR: undefined }) }), bs, { s: 1.05, ...extra });
    else if (f < 1556) push('bastien', life(f, 7, { expr: f < 1406 ? 'pained' : 'dazed', L: ((f >> 3) & 1) ? 'reach' : 'lift', R: ((f >> 3) & 1) ? 'lift' : 'reach', look: 0.7 }), bs, { s: 1.05, roll: -Math.PI / 2, marks: f < 1406 ? false : undefined });
    else push('bastien', life(f, 7, { expr: f < 1627 ? 'dazed' : 'smile', L: 'hip', R: f >= 1627 ? 'show' : 'hip', look: 0, sit: true, seat: false }), bs, { s: 1.05 });
    void o;
  }
  // ----- villageois sur la dune -----
  const sk = (i, o, pos, extra = {}) => push('sk' + i, life(f, 20 + i, o), pos, { s: 0.95, ...extra });
  if (inR(f, 154, 270) || id === 'nom') CROWD.forEach(([x, z], i) => sk(i, { expr: ['grin', 'smile', 'laugh'][i % 3], L: i % 2 ? 'up' : 'wave', R: 'up', look: 0.2 }, [x, 0, z], { dy: Math.max(0, Math.sin(f * 0.25 + i)) * 0.03 }));
  if (inR(f, 725, 833)) CROWD.slice(0, 5).forEach(([x, z], i) => sk(i, { expr: 'laugh', L: i % 2 ? 'point' : 'belly', R: i % 2 ? 'belly' : 'point', look: 0.5 }, [x, 0, z], { dy: Math.max(0, Math.sin(f * 0.35 + i)) * 0.05 }));
  if (inR(f, 889, 979)) CROWD.slice(2, 6).forEach(([x, z], i) => sk(i + 2, { expr: 'shock', L: 'head', R: 'head', look: 0 }, [x, 0, z], tremble(f, 0.006, i)));
  if (inR(f, 1316, 1470)) [[4.4, -4.6], [6.4, -4.8], [-5.5, -4.5], [-3.6, -5.2]].forEach(([x, z], i) => sk(i, { expr: f < 1406 ? 'laugh' : 'grin', L: 'point', R: 'belly', look: 0.5 }, [x, 0, z], { dy: Math.max(0, Math.sin(f * 0.3 + i)) * 0.04 }));
  return out;
};
export const fxAt = (f, T) => {
  const out = [], [kx, ky, kz] = kbPos(f), [ax, ay, az] = kaPos(f);
  if (inR(f, 1094, 1128)) out.push(FX_('leaf', (p) => leafCard(p, ramp(f, 1096, 1112)), [kx - 0.7, ky - 2.4, kz + 4.4], 1.3));
  if (inR(f, 1169, 1208)) out.push(FX_('arrow', (p) => arrowCard(p, ramp(f, 1171, 1186)), [ax + 1.3, ay + 1.2, az + 1.5], 0.9));
  return out;
};
