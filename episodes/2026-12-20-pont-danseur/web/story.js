// « Ce pont danse » (Histoire vraie, 51,2 s, 30 fps, 1537 images). Cadres calés sur phrases.json (whisper).
// Héros : l'automobiliste (veste rouge, roadster jaune, son chien Tubby à l'arrière). Second rôle : l'ingénieur (blouse grise, casque jaune).
// Figurants : curieux sur le trottoir, deux ouvriers en gilet orange.
// Plant : le collier d'acier du câble central (images 258-301, cadre CAMK) -> retour 765-825 (même cadre CAMK, le collier glisse).
import { M as E, frameOn, frameTwo, lerp, ramp, clamp, idle, blinkAt, q, calm, transition, shake, posesAt, crane, tremble, hop } from '../motion.js';
import { beatMood } from '../moods.js';
import { blendMood } from '../moods.js';
import { poseAt, surf, cableY, SEA_Y } from './world.js';
export const FPS = 30, TOTAL = 1537, DECK = 0;
export const LOOP = true;
export const BEATS = [['accroche', 0], ['decor', 131], ['moqueur', 374], ['montees', 464], ['explication', 883], ['resultat', 1233]];
export const SHOTS = [
  ['hook', 0], ['gens', 80], ['neuf', 131], ['gertie', 210], ['collier', 258], ['queue', 301], ['rieur', 374], ['replique', 413], ['cables', 464], ['pained', 525], ['danse2', 556],
  ['matin', 581], ['vent', 647], ['tourne', 677], ['collier2', 765], ['folle', 825], ['enfait', 883], ['manuel', 900], ['vent2', 958], ['tord', 1036], ['plus', 1065], ['aile', 1140],
  ['sort', 1233], ['quatre', 1268], ['brise', 1321], ['tombe', 1350], ['mois', 1405], ['chien', 1446], ['fin', 1500],
].map(([id, a], i, arr) => ({ id, a, b: (arr[i + 1]?.[1] ?? TOTAL) - 1 }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
export const lightFor = (S, f) => {
  if (f >= 581 && f < 883) return blendMood('matin', 'tempete', 0.7 * ramp(f, 640, 850));
  if (f >= 1446) return beatMood(BEATS, 1300, TOTAL, {});
  return beatMood(BEATS, f, TOTAL, { moqueur: 'jour', montees: 'jour' });
};
const sm = (f, a, b) => E.smooth(ramp(f, a, b));
const inR = (f, a, b) => f >= a && f < b;
const FALL = 1322;

// ---------- état du pont ----------
const AMP = (f) => (f < 131 ? 2.2 : f < 581 ? 1.5 : f < 647 ? 0.3 : f < 677 ? lerp(0.3, 0.8, sm(f, 647, 677)) : f < 825 ? 0.9 : f < 883 ? 2.4 : f < 1233 ? 1.2 : f < 1446 ? 2.4 : f < 1500 ? 1.3 : lerp(1.3, 2.2, sm(f, 1500, 1537)));
const ROT = (f) => (f < 677 ? 0 : f < 765 ? 0.5 * sm(f, 677, 765) : f < 883 ? 0.5 + 0.1 * sm(f, 825, 862) : f < 1233 ? 0.42 : f < 1446 ? 0.55 : 0.04);
export const heroX = (f) => (f < 131 ? 24 - 0.2 * f : f < 374 ? lerp(-2.2, -36, sm(f, 131, 374)) : f < 1500 ? lerp(-36, -50, sm(f, 470, 530)) * (f < 1446 ? 1 : 0.72) : 24 - 0.2 * (f - 1500));
const heroLane = 1.9;
const carsAt = (f) => {
  const hx = heroX(f), cars = [{ x: hx, z: heroLane, dir: -1 }];
  cars[1] = { x: -20 + 0.12 * Math.min(f, 600), z: -heroLane, dir: 1 };
  cars[2] = { x: f < 131 ? 31 - 0.2 * f : f > 583 ? 70 : hx + 7.5, z: heroLane, dir: -1 };
  cars[3] = { x: f < 131 ? 40 - 0.2 * f : f > 583 ? 85 : hx + 15, z: heroLane, dir: -1 };
  cars[4] = { x: 52 - 0.1 * Math.min(f, 1300), z: -heroLane, dir: 1 };
  cars[5] = { x: -88 + 0.1 * Math.min(f, 1300), z: -heroLane, dir: 1 };
  return cars;
};
const arrowsAt = (f, S) => {
  const arr = [], X = -14;
  if (!inR(f, 958, 1206)) return arr;
  const p = poseAt(X, S, f), base = p.y + 1.2;
  const n = f < 1065 ? 3 : f < 1140 ? 3 + Math.round(6 * sm(f, 1065, 1110)) : 9;
  const grow = f < 1065 ? 1 : 1 + 0.5 * sm(f, 1065, 1110);
  for (let i = 0; i < n; i++) { const y = base + 0.5 + (i % 3) * 1.3 + Math.floor(i / 3) * 0.2, z0 = 14 + (i % 2) * 2, xx = X + (i % 3 - 1) * 2.2 - Math.floor(i / 3) * 0.6; const u = sm(f, 962 + i * 3, 990 + i * 3);
    arr.push(['b', [xx, y, z0], [xx, y, z0 - 8 * grow], u]); }
  if (f >= 1140) { for (let i = 0; i < 5; i++) { const xx = X - 3.5 + i * 1.8, u = sm(f, 1150 + i * 4, 1175 + i * 4); arr.push(['y', [xx, base - 1.4, 3.8], [xx, base + 3.2, 3.8], u]); } }
  return arr;
};
const collarAt = (f) => (f < 790 ? 0 : f < 1446 ? sm(f, 790, 822) : 0);
export const worldAt = (f) => {
  const S = { A: AMP(f), R: ROT(f), fall: f >= FALL && f < 1446 ? FALL : null, stay: f < 464 || f >= 883 ? 0 : sm(f, 464, 520), collar: collarAt(f),
    wind: f < 581 ? 0.25 : f < 647 ? 0.12 : f < 677 ? lerp(0.12, 1, sm(f, 647, 668)) : f < 1446 ? 1 : 0.3, seaAmp: f < 647 ? 0.25 : 0.55 };
  S.cars = carsAt(f); S.dog = { z: 0.1, y: 1.3 };
  S.boats = [{ x: -60 + f * 0.01, z: -70, yaw: 0.2 }, { x: 70, z: 55 - f * 0.01, yaw: 2.6 }];
  S.arr = arrowsAt(f, S);
  return S;
};
const SW = (x, z, f, dy = 0.15) => [x, surf(x, z, worldAt(f), f) + dy, z];   // un point du trottoir à l'image f
const roll_ = (x, f) => poseAt(x, worldAt(f), f).roll;

// ---------- caméras ----------
const rel = (pos, look, fov = 46, extra = {}) => ({ pos, look, fov, dist: Math.hypot(pos[0] - look[0], pos[1] - look[1], pos[2] - look[2]), ...extra });
const CAMK = rel([4.2, 6.2, 11.5], [0.8, 3.4, 6.4], 40);          // le plant : le collier d'acier sur le câble central
const heroAt = (f) => { const S = worldAt(f), hx = heroX(f); return [hx + 0.1, surf(hx, 1.9, S, f) + 1.05, heroLane + 0.5]; };
const ENGX = -6;
const engAt = (f) => SW(ENGX, 4.6, f);
const dkCam = (f, xo, h, z, lx, lh, lz, fov = 60) => { const S = worldAt(f), y = surf(xo, z, S, f) + h; return rel([xo, y, z], [lx, surf(lx, lz, S, f) + lh, lz], fov); };
const hookCam = (f) => { const x0 = -34 + 0.17 * f; return rel([x0 - 4, 9, 15], [x0 + 7, 0.3, 0], 64, { roll: 3 }); };
const CAMS = [
  { f: 80, ...rel([-8, 3.4, 15], [-6, 1.8, 1], 52) },
  { f: 131, ...rel([-30, 4, 12], [-26, 2, 0], 56), cut: true },
  { f: 210, ...frameTwo([-118, 0.15, 3.6], [-116.2, 0.15, 5.2], { headW: 0.2, yaw: 40, low: 6 }), cut: true },
  { f: 258, ...CAMK, cut: true },
  { f: 301, ...rel([-22, 5, 17], [-18, 2, 1.5], 56), cut: true, move: 10 },
  { f: 374, ...frameOn(heroAt(374), { headW: 0.36, yaw: 18, low: 6, sit: true }), cut: true },
  { f: 413, pos: [-33.2, 4.0, 7.2], look: [-36.2, 2.5, 2.4], fov: 36, dist: 5.8, move: 6, punch: [440] },
  { f: 464, ...frameTwo(SW(-66, 4.2, 464), SW(-64.2, 4.2, 464), { headW: 0.2, yaw: -30, low: 8 }), cut: true },
  { f: 525, ...frameOn(SW(-60, 4.5, 525), { headW: 0.4, yaw: -20, low: 4 }), cut: true },
  { f: 556, ...rel([-30, 6, 26], [-30, 4, 0], 50), move: 14 },
  { f: 581, pos: [-30, 15, 78], look: [0, 12, 0], fov: 56, dist: 80, cut: true },
  { f: 647, pos: [-126, 8.2, 17], look: [-126.8, 8.0, 9], fov: 50, dist: 8, cut: true },
  { f: 677, pos: [-93, 3.4, 8], look: [-70, 2.4, -1], fov: 58, dist: 25, cut: true },
  { f: 765, ...CAMK, cut: true },
  { f: 825, ...rel([-22, 4.5, 10], [-30, 2.6, 1.5], 56, { roll: 6 }), cut: true },
  { f: 883, ...frameOn(engAt(883), { headW: 0.34, yaw: -10, low: 4 }), cut: true },
  { f: 900, ...frameOn(engAt(900), { headW: 0.3, yaw: -14, low: 6, frameY: 0.45 }), move: 8 },
  { f: 958, ...rel([-38.5, 3.4, -1.5], [-22, 2.0, 3.8], 56), cut: true },
  { f: 1036, ...rel([-38.5, 3.2, -1.2], [-22, 1.6, 3.2], 56), move: 8 },
  { f: 1065, ...rel([-37, 3.6, 0.8], [-22, 2.4, 3.8], 52), move: 10 },
  { f: 1140, ...frameOn(engAt(1140), { headW: 0.28, yaw: -10, low: 8 }), cut: true },
  { f: 1233, ...frameOn(SW(-49.2, 3.2, 1233), { headW: 0.36, yaw: 16, low: 4 }), cut: true },
  { f: 1268, ...rel([-58, 2.4, 9], [-65, 0.8, 3.2], 50, { roll: 5 }), cut: true },
  { f: 1321, pos: [-14, 10, 46], look: [0, 0, 0], fov: 62, dist: 48, cut: true },
  { f: 1350, pos: [-30, 36, 40], look: [0, -18, 0], fov: 60, dist: 60, cut: true },
  { f: 1405, ...frameTwo(SW(-122, 4.2, 1405), SW(-120, 4.2, 1405), { headW: 0.24, yaw: 20, low: 6 }), cut: true },
  { f: 1446, ...frameOn([heroX(1446) + 0.7, surf(heroX(1446), 1.9, worldAt(1446), 1446) + 1.3, 2.9], { headW: 0.5, yaw: 4, low: 2, frameY: 0.45 }), cut: true },
];
const TRS = SHOTS.slice(1).map((sh, i) => [sh.a, sh.a === 677 || sh.a === 1446 || sh.a === 958 || sh.a === 1321 ? 'push' : ['whip', 'push', 'rise', 'drop'][i % 4], i % 2 ? -1 : 1]);
const CRN = (f) => crane([0, 3, 0], f, 131, 80, { from: { r: 80, h: 12, yaw: -12, lookUp: 6 }, to: { r: 130, h: 34, yaw: 8, lookUp: 4 }, fov: 56 });
const FIN = (f) => { const c = hookCam(1500 - 1 + (f - 1500) * 0 + 0); void c; return hookCam(f - 1500 + 0); };
const engCam = (f, fov = 44, back = 3, h = 3.4) => { const x = ENGX - back; return rel([x, 4.9, 9.5], [ENGX, 2.9, 4.6], fov); };
const arrCam = (f, lx = -8) => rel([-20, 3.8, -1.2], [lx, 2.2, 3.4], 56);
const crawlCam = (f) => { const S = worldAt(f), x = lerp(-56, -72, ramp(f, 1268, 1321)), c = surf(x + 5, -1.5, S, f); return rel([x + 5, c + 1.8, -1.5], [x, surf(x, 3.2, S, f) + 0.6, 3.2], 50, { roll: 5 }); };
const pre = (f) => {
  if (inR(f, 883, 958) || inR(f, 1140, 1233)) return engCam(f, inR(f, 900, 958) ? 54 : 50, 3, 3.4);
  if (inR(f, 958, 1140)) return arrCam(f);
  if (inR(f, 1268, 1321)) return crawlCam(f);
  if (f < 80) return hookCam(f);
  if (f >= 131 && f < 210) return CRN(f);
  if (f >= 1500) return FIN(f);
  return calm(CAMS, f);
};
export const camAt = (f) => {
  for (const [b, type, dir] of TRS) if (f >= b - 5 && f < b + 5) { const c = transition(type, pre(b - 6), pre(b + 5), f, b - 5, 10, { dir }); return { ...c, flash: b === 581 || b === 1321 ? Math.max(0, 1 - Math.abs(f - b) / 5) : 0 }; }
  let c = pre(f);
  if (inR(f, 825, 883)) c = shake(c, f, 826, 0.03, 58);
  if (inR(f, 1233, 1321)) c = shake(c, f, 1234, 0.03, 87);
  if (inR(f, 1321, 1420)) c = shake(c, f, 1325, 0.05, 40);
  return c;
};
export const dofAt = (f) => { const C = camAt(f), id = shotAt(f).id; const wide = ['neuf', 'matin', 'brise', 'tombe', 'hook', 'tourne', 'gens', 'danse2', 'queue', 'fin'].includes(id); return { focus: C.dist ?? 5, cinf: wide ? 0 : 3, near: 1.2 }; };

// ---------- effets 3D ----------
export const envAt = (f) => {
  const w = worldAt(f).wind, E_ = { motes: 0.04, wind: [w * 8, 0], sea: { y: SEA_Y, amp: f < 647 ? 0.25 : 0.6, col: '#3d9aae', deep: '#245f78', foam: '#f2fbff' } };
  const spr = [];
  if (inR(f, 1390, 1470)) for (const x of [-48, -30, -14, 4, 22, 40, 56]) { const f0 = FALL + Math.abs(x) * 0.35 + 74; if (f >= f0 - 2 && f < f0 + 40) spr.push({ at: [x, SEA_Y + 0.5, 0], f0: Math.round(f0), n: 34, power: 6, col: '#e8f6ff' }); }
  if (spr.length) E_.spray = spr;
  const sm_ = [];
  if (inR(f, 1322, 1440)) for (const x of [-30, 0, 30]) sm_.push({ at: [x, 2, 0], f0: 1322, f1: 1380, rate: 5, col: '#cfc7b8', size: 3, rise: 3 });
  if (sm_.length) E_.smoke = sm_;
  const sp = [];
  if (inR(f, 1322, 1350)) sp.push({ at: [0, 0.5, 0], f0: 1322, f1: 1345, rate: 30, col: '#ffd070', speed: 6, size: 0.18 });
  if (sp.length) E_.sparks = sp;
  return E_;
};

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.auto = { tunic: '#d8342c', skin: '#d9a47c', hat: 'cap', hatCol: '#3a3a52', moustache: '#2b211c', lapels: '#f4f1e6', buttons: true, tie: '#f2c230', head: 1.08, legs: 0.95, brows: '#2b211c' };
  O.ing = { tunic: '#8f98a4', skin: '#f0c8a0', hat: 'cap', hatCol: '#f2c230', lapels: '#d6dce2', buttons: true, tie: '#2f7ae0', hair: '#5a3a28', brows: '#4a2e1c', head: 1.04, legs: 1.1, thin: true };
  O.ouv = { tunic: '#f08a2a', skin: '#c98b62', hat: 'cap', hatCol: '#e8e4d8', belt: '#3a2a22', hair: '#2a1c14', brows: '#2a1c14', head: 1.1, legs: 0.9, stout: true };
  O.ouv2 = { tunic: '#f08a2a', skin: '#8a5a3a', hat: 'cap', hatCol: '#2f7ae0', belt: '#3a2a22', hair: '#1c1412', brows: '#1c1412', head: 1.0, legs: 1.05 };
  const cols = ['#2f9a8a', '#8a3ac8', '#e8a23a', '#2f7ae0', '#d86a9a', '#6a8a3a'], hairs = ['#2a1c14', '#c9742e', '#1c1412', '#8a3a1c', '#e8c24a', '#3a2418'];
  cols.forEach((c, i) => { O['cur' + i] = { tunic: c, skin: ['#f0c8a0', '#c98b62', '#e8b890', '#8a5a3a'][i % 4], hat: i % 3 === 0 ? 'straw' : undefined, hair: hairs[i], mop: ['mop', 'quiff', 'spiky'][i % 3], brows: hairs[i], scarf: cols[(i + 3) % 6], head: 1.04 + (i % 3) * 0.04, legs: 0.9 + (i % 4) * 0.06, stout: i === 3 }; });
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), tilt: q(I.tilt, 0), headTilt: q(I.headTilt, 0), ...o }; };
const FX_ = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1] - 1.08 * s, z: pos[2], s, blob: false, shadow: false, order: 6, ...extra });

// ---------- bulles de pensée (cartes) ----------
const INK = '#271925';
const bubble = (g, s, inner) => { g.save(); g.translate(300, 500); g.scale(s, s); g.translate(-300, -500); g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 12; g.fillStyle = '#ffffff';
  g.beginPath(); g.ellipse(300, 500, 285, 235, 0, 0, 6.283); g.fill(); g.stroke();
  for (const [x, y, r] of [[90, 770, 38], [50, 850, 24]]) { g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill(); g.stroke(); }
  g.beginPath(); g.ellipse(300, 500, 272, 222, 0, 0, 6.283); g.clip(); inner(g); g.restore(); };
const swingCard = (p, k) => { const g = p.g, push = Math.sin(k * 20) * 0.5; bubble(g, 0.4 + 0.6 * E.back(clamp(k)), (g) => {
  g.strokeStyle = INK; g.lineWidth = 16; g.beginPath(); g.moveTo(130, 700); g.lineTo(200, 330); g.lineTo(400, 330); g.lineTo(470, 700); g.moveTo(200, 330); g.lineTo(150, 700); g.moveTo(400, 330); g.lineTo(450, 700); g.stroke();
  g.save(); g.translate(300, 330); g.rotate(push); g.lineWidth = 8; g.beginPath(); g.moveTo(-60, 0); g.lineTo(-60, 230); g.moveTo(60, 0); g.lineTo(60, 230); g.stroke(); g.fillStyle = '#c8904e'; g.fillRect(-80, 225, 160, 22); g.strokeRect(-80, 225, 160, 22);
  g.fillStyle = '#f2c230'; g.beginPath(); g.arc(0, 175, 38, 0, 6.283); g.fill(); g.stroke(); g.fillStyle = '#e8b890'; g.beginPath(); g.arc(0, 105, 30, 0, 6.283); g.fill(); g.stroke(); g.restore();
  g.strokeStyle = '#3aa8ff'; g.lineWidth = 18; g.beginPath(); g.moveTo(420, 590); g.lineTo(370, 590); g.moveTo(385, 565); g.lineTo(365, 590); g.lineTo(385, 615); g.stroke();
  const a = clamp((k - 0.45) * 3); if (a > 0) { g.globalAlpha = a; g.strokeStyle = '#e03030'; g.lineWidth = 46; g.beginPath(); g.moveTo(120, 220); g.lineTo(480, 760); g.moveTo(480, 220); g.lineTo(120, 760); g.stroke(); g.globalAlpha = 1; } }); };
const planeCard = (p, k) => { const g = p.g; bubble(g, 0.4 + 0.6 * E.back(clamp(k)), (g) => {
  g.save(); g.translate(300, 480); g.rotate(-0.18); g.strokeStyle = INK; g.lineWidth = 14; g.fillStyle = '#ffffff';
  g.beginPath(); g.ellipse(0, 0, 210, 55, 0, 0, 6.283); g.fill(); g.stroke(); g.fillStyle = '#2f7ae0'; g.beginPath(); g.moveTo(-200, -10); g.lineTo(-250, -110); g.lineTo(-150, -40); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#d6302c'; g.beginPath(); g.moveTo(-40, 15); g.lineTo(60, 15); g.lineTo(-30, 125); g.lineTo(-100, 125); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#bfe4f2'; g.beginPath(); g.ellipse(120, -15, 40, 22, 0, 0, 6.283); g.fill(); g.stroke(); g.restore();
  g.strokeStyle = '#3aa8ff'; g.lineWidth = 12; for (const y of [330, 380, 620, 660]) { g.beginPath(); g.moveTo(80, y); g.lineTo(220 + (y % 3) * 20, y); g.stroke(); }
  const a = clamp((k - 0.3) * 2.5); g.strokeStyle = '#ffd23a'; g.lineWidth = 26; g.beginPath(); g.moveTo(300, 560 - 140 * a); g.lineTo(300, 600); g.moveTo(270, 560 - 140 * a + 36); g.lineTo(300, 560 - 140 * a); g.lineTo(330, 560 - 140 * a + 36); g.stroke(); }); };
const carouselCard = (p, k) => { const g = p.g; bubble(g, 0.4 + 0.6 * E.back(clamp(k)), (g) => {
  g.strokeStyle = INK; g.lineWidth = 14; g.fillStyle = '#d6302c'; g.beginPath(); g.moveTo(300, 200); g.lineTo(100, 360); g.lineTo(500, 360); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(300, 200); g.lineTo(235, 360); g.lineTo(320, 360); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(300, 200); g.lineTo(410, 360); g.lineTo(450, 360); g.closePath(); g.fill();
  const yy = Math.sin(k * 18) * 18; g.lineWidth = 12; g.beginPath(); g.moveTo(210, 360); g.lineTo(210, 650); g.moveTo(390, 360); g.lineTo(390, 650); g.stroke();
  g.fillStyle = '#f2c230'; g.beginPath(); g.ellipse(210, 520 + yy, 60, 36, 0, 0, 6.283); g.fill(); g.stroke(); g.beginPath(); g.ellipse(250, 484 + yy, 20, 30, 0.6, 0, 6.283); g.fill(); g.stroke();
  g.fillStyle = '#e8b890'; g.beginPath(); g.ellipse(390, 520 - yy, 60, 36, 0, 0, 6.283); g.fill(); g.stroke(); g.beginPath(); g.ellipse(350, 484 - yy, 20, 30, -0.6, 0, 6.283); g.fill(); g.stroke();
  g.fillStyle = '#2f7ae0'; g.fillRect(90, 650, 420, 60); g.strokeRect(90, 650, 420, 60); }); };
const calendarCard = (p, k) => { const g = p.g, sc = 0.4 + 0.6 * E.back(clamp(k * 3)); g.save(); g.translate(300, 520); g.scale(sc, sc); g.translate(-300, -520); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 12;
  for (let i = 0; i < 5; i++) { const t = clamp(k * 2.2 - 0.3 - i * 0.28), fall = i < 4 ? E.smooth(t) : 0; g.save(); g.translate(300 + fall * 60 * (i % 2 ? 1 : -1), 520 + fall * 420); g.rotate(fall * 0.5 * (i % 2 ? 1 : -1)); g.globalAlpha = 1 - fall * 0.9;
    g.fillStyle = '#ffffff'; g.fillRect(-190, -250 + (4 - i) * 0, 380, 500); g.strokeRect(-190, -250, 380, 500); g.fillStyle = '#d6302c'; g.fillRect(-190, -250, 380, 120); g.strokeRect(-190, -250, 380, 120);
    g.fillStyle = '#ffffff'; g.font = '800 70px Montserrat, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(['JUIL.', 'AOÛT', 'SEPT.', 'OCT.', 'NOV.'][i], 0, -190);
    g.fillStyle = INK; g.font = '900 200px Montserrat, Arial, sans-serif'; g.fillText(['1', '', '', '', '7'][i] || '', 0, 20); g.restore(); }
  g.restore(); };

// ---------- acteurs ----------
export const actorsAt = (f, T) => {
  const out = [], id = shotAt(f).id, S = worldAt(f);
  const push = (...a) => out.push(R_(T, ...a));
  const hx = heroX(f), hsurf = surf(hx, heroLane, S, f);
  const inCar = f < 1233 || f >= 1446;
  const dSeat = [hx + 0.1, hsurf + 0.95, heroLane + 0.5];
  // ----- l'automobiliste -----
  if (inCar) {
    let ex = 'smug', L = 'hip', Rr = 'hip', extra = {};
    if (f < 374) { ex = 'smug'; L = 'hip'; Rr = 'hip'; }
    else if (f < 413) { ex = 'laugh'; L = 'belly'; Rr = 'hip'; }
    else if (f < 464) { ex = f < 440 ? 'smug' : 'laugh'; L = 'belly'; Rr = 'point'; }
    else if (f < 581) { ex = 'sly'; L = 'hip'; Rr = 'hip'; }
    else if (f < 765) { ex = 'smug'; }
    else if (f < 883) { ex = f < 825 ? 'squint' : 'shock'; L = 'head'; Rr = 'head'; extra = tremble(f, 0.01, 2); }
    else if (f < 1233) { ex = 'shock'; L = 'head'; Rr = 'head'; extra = tremble(f, 0.01, 2); }
    else { ex = 'smile'; }
    if (!(f >= 883 && f < 1233 && !['x'].includes(id)) || true) push('auto', life(f, 5, { expr: ex, L, R: Rr, look: -0.6, sit: true, seat: false, talk: inR(f, 374, 464) ? [374, 464] : undefined }), dSeat, { s: 1.0, ...extra });
  } else if (f < 1268) {
    push('auto', life(f, 5, { expr: 'shock', L: 'head', R: 'head', look: -0.4 }), SW(-49.0, 3.6, f), { s: 1.0, ...tremble(f, 0.012, 3) });
  } else if (f < 1321) {
    const x = lerp(-56, -72, ramp(f, 1268, 1321)), z = 3.2, e = SW(x, z, f, 0.35), c = (f >> 3) & 1;
    push('auto', life(f, 5, { expr: 'pained', L: c ? 'reach' : 'lift', R: c ? 'lift' : 'reach', look: 0.4 }), e, { s: 1.0, roll: Math.PI / 2, marks: false, dy: Math.abs(Math.sin(f * 0.25)) * 0.02 });
  } else if (f < 1405) {
    push('auto', life(f, 5, { expr: 'shock', L: 'head', R: 'head', look: 0 }), SW(-92, 3.6, f), { s: 1.0, ...tremble(f, 0.01, 3) });
  }
  // ----- l'ingénieur -----
  const eng = (ex, L, Rr, pos, extra = {}) => push('ing', life(f, 11, { expr: ex, L, R: Rr, look: 0.5, ...extra.o }), pos, { s: 1.0, ...extra });
  if (inR(f, 210, 258) || inR(f, 464, 581)) {
    const x = inR(f, 464, 525) ? -66 : -60;
    if (inR(f, 464, 525)) { eng('determined', 'push', 'push', SW(x, 4.2, f), { tilt: 6 }); push('ouv', life(f, 13, { expr: 'determined', L: 'push', R: 'push', look: 0.6 }), SW(x + 1.8, 4.4, f), { s: 1.0, tilt: 6 }); }
    else if (inR(f, 525, 581)) eng(f < 556 ? 'pained' : 'nervous', f < 556 ? 'head' : 'hip', f < 556 ? 'head' : 'hip', SW(-60, 4.5, f), tremble(f, 0.006, 4));
  }
  if (inR(f, 883, 1233)) {
    const e = engAt(f), ex = f < 900 ? 'squint' : f < 958 ? 'suspicious' : f < 1036 ? 'determined' : f < 1140 ? 'nervous' : 'grin';
    eng(ex, f < 958 ? 'chin' : 'hip', f < 958 ? 'hip' : f < 1140 ? 'point' : 'show', e, { dx: 0, roll: 0, o: { talk: undefined } });
  }
  if (inR(f, 1405, 1446)) push('ing', life(f, 11, { expr: 'pained', L: 'hip', R: 'hip', look: 0.4 }), SW(-122, 4.2, f), { s: 1.0 });
  // ----- ouvriers qui montrent « Gertie » -----
  if (inR(f, 210, 258)) {
    push('ouv', life(f, 13, { expr: 'laugh', L: 'point', R: 'hip', look: 0.6 }), SW(-118, 3.6, f), { s: 1.0 });
    push('ouv2', life(f, 17, { expr: 'grin', L: 'hip', R: 'up', look: 0.6 }), SW(-116.2, 5.0, f), { s: 1.0, ...hop(f, 232, 0.12, 10) });
  }
  // ----- curieux sur le trottoir (file) -----
  const CUR = [[-27, 4.6], [-23.5, 4.2], [-20, 4.7], [-16, 4.3], [-12.5, 4.6], [-9, 4.2]];
  if (inR(f, 301, 374)) CUR.forEach(([x, z], i) => push('cur' + i, life(f, 20 + i, { expr: ['laugh', 'grin', 'shock', 'smile', 'laugh', 'grin'][i], L: i % 2 ? 'up' : 'hip', R: i % 2 ? 'hip' : 'up', look: 0.4 }), SW(x, z, f), { s: 0.95, dy: Math.max(0, Math.sin(f * 0.3 + i)) * 0.04 }));
  if (inR(f, 825, 883) || inR(f, 677, 765)) {
    const pp = inR(f, 677, 765) ? [[-86, 4.4], [-84, 3.8]] : [[-14, 4.6], [-18, 4.2], [-8, 4.4]];
    pp.forEach(([x, z], i) => push('cur' + i, life(f, 40 + i, { expr: 'shock', L: 'flail', R: 'flail', look: 0, wv: f * 0.3 }), SW(x, z, f), { s: 0.95, ...tremble(f, 0.015, i) }));
  }
  if (inR(f, 1233, 1268)) [[-33, 4.3], [-45, 4.6]].forEach(([x, z], i) => push('cur' + (i + 2), life(f, 50 + i, { expr: 'shock', L: 'head', R: 'head', look: 0 }), SW(x, z, f), { s: 0.95, ...tremble(f, 0.012, i) }));
  return out;
};
export const fxAt = (f) => {
  const out = [];
  if (inR(f, 440, 464)) out.push(FX_('carousel', (p) => carouselCard(p, ramp(f, 440, 458)), [heroX(f) + 0.2, surf(heroX(f), heroLane, worldAt(f), f) + 3.7, heroLane + 0.8], 1.3));
  if (inR(f, 900, 958)) out.push(FX_('swing', (p) => swingCard(p, ramp(f, 902, 940)), [engAt(f)[0] + 0.4, engAt(f)[1] + 3.2, engAt(f)[2]], 1.4));
  if (inR(f, 1140, 1206)) out.push(FX_('plane', (p) => planeCard(p, ramp(f, 1142, 1185)), [engAt(f)[0] + 0.2, engAt(f)[1] + 3.3, engAt(f)[2]], 1.5));
  if (inR(f, 1405, 1446)) out.push(FX_('calendar', (p) => calendarCard(p, ramp(f, 1407, 1444)), [SW(-122, 4.2, f)[0] + 1.4, SW(-122, 4.2, f)[1] + 3.3, 4.6], 1.2));
  return out;
};
void cableY;
