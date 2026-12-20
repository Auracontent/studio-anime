// « Le navire zèbre » (Histoire vraie, 49,4 s, 30 fps, 1481 images). Cadres calés sur phrases.json (whisper).
// Héros : le capitaine (veste bleu marine, casquette blanche). Moqueur : le matelot (marinière, rond). Second rôle : le peintre (blouse orange).
// Explication : le commandant du sous-marin (cuir gris), bulles de pensée (viseur, mouche, « plus lent »). Plant : aucun.
import { M as E, frameOn, frameTwo, lerp, ramp, clamp, idle, blinkAt, q, calm, transition, shake, posesAt, tremble, hop } from '../motion.js';
import { beatMood } from '../moods.js';
import { SEA_Y, HX, SUBZ, FLEET } from './world.js';
export const FPS = 30, TOTAL = 1481, DECK = 0;
export const LOOP = true;
export const BEATS = [['accroche', 0], ['decor', 153], ['moqueur', 323], ['montees', 428], ['explication', 766], ['resultat', 1255]];
export const SHOTS = [
  ['hook', 0], ['guerre', 64], ['ennemi', 110], ['peintre', 153], ['flotte', 237], ['rit', 323], ['replique', 358], ['capitaine', 428], ['sousmarins', 493],
  ['cercles', 551], ['vagues', 595], ['deux', 654], ['amis', 697], ['but', 766], ['voit', 822], ['avant', 867], ['vise', 947], ['mouche', 1041],
  ['chercheurs', 1117], ['lent', 1191], ['torpille', 1255], ['passe', 1287], ['bouche', 1369], ['retour', 1413],
].map(([id, a], i, arr) => ({ id, a, b: (arr[i + 1]?.[1] ?? TOTAL) - 1 }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
export const lightFor = (S, f) => beatMood(BEATS, f, TOTAL, { moqueur: 'jour', montees: ['jour', 'soir'] });
const sm = (f, a, b) => E.smooth(ramp(f, a, b));
const inR = (f, a, b) => f >= a && f < b;

// ---------- le navire : où il est, à chaque image ----------
const PORT = (f) => inR(f, 153, 428) || inR(f, 551, 766);
const SUBX = 0, SUBP = [SUBX, SUBZ];
const shipX = (f) => (f < 153 ? -12 + 0.17 * f : f < 428 ? HX : f < 551 ? -30 + 0.12 * (f - 428) : f < 766 ? HX : f < 1413 ? -50 + 0.156 * (f - 766) : 52 + 0.17 * (f - 1413));
export const shipPos = (f) => [shipX(f), 0];
const moving = (f) => !PORT(f);
const sx = (f) => shipX(f);
// repère du navire : dx le long de la coque (étrave +), dz vers tribord, y = 0 sur le pont
const SD = (f, dx, dz, y = 0) => [sx(f) + dx, y, dz];
// peintres sur le ponton (port) : dx le long de la coque
const ST = (dx, z = 5.3) => [HX + dx, -2.24, z];
const TORP_F0 = 1255, TORP_V = 0.8, TORP_START = [5.5, SUBZ + 1.6];
const torpAt = (f) => { if (f < TORP_F0 || f > 1420) return null; const d = (f - TORP_F0) * TORP_V; return { x: TORP_START[0], z: TORP_START[1] + d, len: Math.min(14, 1 + d * 0.8), yaw: -Math.PI / 2 }; };
export const worldAt = (f) => {
  const S = { ship: shipPos(f), paint: f < 153 ? 1 : f < 323 ? sm(f, 158, 296) : 1,
    moving: moving(f), port: PORT(f), convoy: f < 153 };
  S.deco = f < 153 ? 1 : f < 551 ? 0 : f < 640 ? sm(f, 553, 635) : 1;
  S.fleet = inR(f, 237, 323) || inR(f, 551, 766);
  // périscopes
  const sx_ = sx(f);
  if (inR(f, 110, 153)) S.peri = [{ x: sx_ + 24, z: 6, up: sm(f, 112, 128), yaw: 2.9 }];
  if (inR(f, 428, 551)) S.peri = [{ x: sx_ + 6.5, z: 10, up: sm(f, 436, 450), yaw: 3.0 }, { x: sx_ - 0.5, z: 14, up: sm(f, 446, 462), yaw: 3.3 }, { x: sx_ + 24, z: -9, up: sm(f, 480, 496), yaw: 2.8 }, { x: sx_ + 4, z: -14, up: sm(f, 490, 506), yaw: 2.9 }];
  if (inR(f, 766, 1481) && inR(f, 766, 867)) S.peri = [{ x: SUBX - 8, z: SUBZ + 8, up: sm(f, 770, 790), yaw: 0 }];
  if (f >= 766 && f < 1413) { S.sub = SUBP; S.subYaw = 0; }
  if (f >= 1255 && f < 1420) S.torp = torpAt(f);
  return S;
};
const SHIP_AT = (f, dx, dz, y = 0) => [sx(f) + dx, y, dz];

// ---------- caméras ----------
const rel = (pos, look, fov = 46, extra = {}) => ({ pos, look, fov, dist: Math.hypot(pos[0] - look[0], pos[1] - look[1], pos[2] - look[2]), ...extra });
const LOWY = SEA_Y + 1.5;
const hookCam = (f) => { const x = sx(f); return rel([x + 11.5, LOWY + 0.5, 8.5], [x + 6.2, 0.5, 3.1], 54, { roll: 4 }); };
const HOOKSAIL = (f) => SD(f, 6.4, 3.1);                                   // le matelot au bastingage de l'étrave
const painterAt = ST(-0.6), capHarb = ST(1.0, 5.0), matHarb = ST(-1.0, 5.2), painter2 = ST(2.6, 5.4);
const CAPSEA = (f) => SD(f, 3.0, 3.0);
const CAMS = [
  { f: 153, ...frameTwo(painterAt, capHarb, { headW: 0.24, yaw: 6, low: 4 }) },
  { f: 237, ...rel([HX - 70, 12, 28], [HX + 6, 2, -50], 62) },
  { f: 323, ...frameTwo(matHarb, capHarb, { headW: 0.25, yaw: 10, low: 8 }) },
  { f: 358, ...frameOn(matHarb, { headW: 0.58, yaw: 6, low: 3, frameY: 0.44 }), move: 6, punch: [372] },
  { f: 551, ...frameTwo(painterAt, painter2, { headW: 0.25, yaw: -8, low: 6 }) },
  { f: 595, ...frameOn(painter2, { headW: 0.34, yaw: -14, low: 4 }), move: 8 },
  { f: 654, ...rel([HX - 40, 4, -36], [HX + 12, 0, -8], 62) },
  { f: 697, ...frameOn([HX + 8.5, 0, -20], { headW: 0.34, yaw: 188, low: 0, lift: 2.2 }) },
  { f: 867, ...frameOn([SUBX + 1.2, 0, SUBZ], { headW: 0.34, yaw: 20, low: 4, head: 1.1, legs: 0.9 }) },
  { f: 947, ...frameOn([SUBX + 1.2, 0, SUBZ], { headW: 0.3, yaw: 14, low: 4, head: 1.1, legs: 0.9 }), move: 8 },
  { f: 1041, ...frameOn([SUBX + 1.2, 0, SUBZ], { headW: 0.34, yaw: 10, low: 6, head: 1.1, legs: 0.9 }), move: 8 },
  { f: 1117, ...frameOn([SUBX + 1.2, 0, SUBZ], { headW: 0.28, yaw: 18, low: 4, head: 1.1, legs: 0.9 }), move: 8 },
  { f: 1191, ...frameOn([SUBX + 1.2, 0, SUBZ], { headW: 0.46, yaw: 8, low: 3, frameY: 0.44, head: 1.1, legs: 0.9 }), move: 8 },
  { f: 1255, ...rel([SUBX + 17, 1.6, SUBZ - 5], [4, -0.8, SUBZ + 10], 58, { roll: -3 }) },
  { f: 1287, ...rel([-14, LOWY + 1.4, 36], [14, -1.5, -12], 62) },
  { f: 1369, ...frameOn(SD(1369, 6.4, 3.1), { headW: 0.6, yaw: 8, low: 4, frameY: 0.44 }) },
];
const pre = (f) => {
  if (f < 64) return hookCam(f);
  if (f >= 64 && f < 110) { const x = sx(f); return rel([x + 2, 1.2, -9], [x + 24, 1.2, -60], 48); }
  if (inR(f, 110, 153)) { const x = sx(f); return rel([x + 8, LOWY, 12], [x + 24, -0.8, 6], 56); }
  if (inR(f, 237, 323)) { const t = sm(f, 237, 322); return rel([HX - 70 + 70 * t, 12 - 7 * t, 28 - 6 * t], [HX + 6 - 4 * t, 2, -50 + 26 * t], 62 - 6 * t); }
  if (inR(f, 428, 493)) return frameOn(CAPSEA(f), { headW: 0.36, yaw: 172, low: 0, lift: 0.7 });
  if (inR(f, 493, 551)) { const x = sx(f); return rel([x - 26, 9, -16], [x + 6, -1.5, 14], 62); }
  if (inR(f, 766, 822)) { const x = sx(f); return rel([x + 8, 6, 26], [x + 4, -1, -4], 62); }
  if (inR(f, 822, 867)) { const x = sx(f); return rel([SUBX - 6, LOWY + 0.3, SUBZ + 13], [x, -0.5, 0], 50); }
  if (inR(f, 1369, 1413)) return frameOn(SD(f, 6.4, 3.1), { headW: 0.6, yaw: 8, low: 4, frameY: 0.44 });
  if (inR(f, 1287, 1369)) { const t = sm(f, 1287, 1369); return rel([-6 + 6 * t, LOWY + 1.4, 36], [16 - 4 * t, -1.5, -6], 62 - 4 * t); }
  if (inR(f, 1413, 1481)) return hookCam(f);
  return calm(CAMS, f);
};
// transitions entre lieux (le reste = impulsions calm)
const TRS = [[64, 'whip', 1], [110, 'push', 1], [153, 'drop', 1], [237, 'rise', 1], [323, 'push', 1], [428, 'whip', -1], [493, 'push', 1], [551, 'drop', 1], [654, 'rise', 1],
  [697, 'push', 1], [766, 'whip', 1], [822, 'push', 1], [867, 'push', 1], [1255, 'whip', -1], [1287, 'push', 1], [1369, 'push', 1], [1413, 'whip', 1]];
export const camAt = (f) => {
  for (const [b, type, dir] of TRS) if (f >= b - 5 && f < b + 5) { const c = transition(type, pre(b - 6), pre(b + 5), f, b - 5, 10, { dir }); return { ...c, flash: b === 1255 ? Math.max(0, 1 - Math.abs(f - b) / 4) : 0 }; }
  let c = pre(f);
  if (inR(f, 1312, 1340)) c = shake(c, f, 1312, 0.03, 28);
  return c;
};
export const dofAt = (f) => { const C = camAt(f), id = shotAt(f).id; const wide = ['hook', 'guerre', 'flotte', 'sousmarins', 'deux', 'but', 'passe', 'torpille', 'retour'].includes(id); return { focus: C.dist ?? 5, cinf: wide ? 0 : 3, near: 1.2 }; };

// ---------- effets 3D ----------
export const envAt = (f) => {
  const E_ = { motes: 0.03, wind: [3, 0], sea: { y: SEA_Y, amp: inR(f, 428, 551) ? 0.35 : 0.22, col: '#3d9aae', deep: '#245f78', foam: '#f2fbff' } };
  if (inR(f, 64, 153)) E_.smoke = [{ at: [70, 2, -150], f0: 64, f1: 150, rate: 4, col: '#4a4a52', size: 8, rise: 9 }];
  if (inR(f, 1312, 1345)) E_.spray = [{ at: [5.5, SEA_Y + 0.5, -2], f0: 1316, n: 28, power: 5, col: '#e8f6ff' }];
  return E_;
};

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.capi = { tunic: '#1f3f7a', skin: '#e8b48a', hat: 'cap', hatCol: '#f4f1e6', moustache: '#6a4a2a', brows: '#6a4a2a', lapels: '#f4f1e6', buttons: true, epaulettes: true, medals: 2, belt: '#e8c24a', head: 1.06, legs: 1.05 };
  O.mat = { tunic: '#f4f1e6', skin: '#c98b62', pattern: 'stripes', patternCol: '#2a4a8a', hat: 'cap', hatCol: '#f4f1e6', brows: '#2a1c14', scarf: '#c8402f', head: 1.12, legs: 0.9, stout: true };
  O.pein = { tunic: '#f08a2a', skin: '#f0c8a0', hat: 'cap', hatCol: '#8a3ac8', hair: '#8a5a2a', brows: '#6a4a2a', moustache: '#8a5a2a', apron: '#f4f1e6', head: 1.06, legs: 1.1, thin: true };
  O.pein2 = { tunic: '#2fa89a', skin: '#e8b890', hair: '#8a3a1c', mop: 'mop', brows: '#8a3a1c', apron: '#f4f1e6', head: 1.1, legs: 0.95 };
  O.cmdt = { tunic: '#4a5560', skin: '#e8b890', hat: 'cap', hatCol: '#2c303a', beard: '#2a1c14', brows: '#2a1c14', lapels: '#7a8590', buttons: true, head: 1.1, legs: 0.9, stout: true };
  O.ami = { tunic: '#2f9a8a', skin: '#8a5a3a', hat: 'cap', hatCol: '#f4f1e6', brows: '#1c1412', scarf: '#e8c24a', head: 1.08, legs: 1.0 };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), tilt: q(I.tilt, 0), headTilt: q(I.headTilt, 0), ...o }; };
const FX_ = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1] - 1.08 * s, z: pos[2], s, blob: false, shadow: false, order: 6, ...extra });

// ---------- bulles de pensée (cartes 600 x 1000) ----------
const INK = '#271925';
const bubble = (g, s, inner) => { g.save(); g.translate(300, 500); g.scale(s, s); g.translate(-300, -500); g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 12; g.fillStyle = '#ffffff';
  g.beginPath(); g.ellipse(300, 500, 285, 235, 0, 0, 6.283); g.fill(); g.stroke();
  for (const [x, y, r] of [[90, 770, 38], [50, 850, 24]]) { g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill(); g.stroke(); }
  g.beginPath(); g.ellipse(300, 500, 272, 222, 0, 0, 6.283); g.clip(); inner(g); g.restore(); };
const shipDraw = (g, x, y, w, stripes, dir = 1) => {      // cargo de profil (dir 1 = étrave à droite)
  g.save(); g.translate(x, y); g.scale(dir, 1); g.lineWidth = 8; g.strokeStyle = INK; g.fillStyle = '#9aa0aa';
  g.beginPath(); g.moveTo(-w, -30); g.lineTo(w * 0.8, -30); g.lineTo(w, -60); g.lineTo(w * 0.85, -60); g.lineTo(w * 0.75, 0); g.lineTo(-w * 0.9, 0); g.closePath();
  g.beginPath(); g.moveTo(-w, 0); g.lineTo(w, 0); g.lineTo(w * 0.78, 52); g.lineTo(-w * 0.9, 52); g.closePath(); g.fill(); g.stroke();
  if (stripes) { g.save(); g.clip(); const cols = ['#1d1d24', '#f4f1e6', '#3a6ea8']; for (let i = 0; i < 9; i++) { g.fillStyle = cols[i % 3]; g.beginPath(); const x0 = -w + i * (w * 0.24); g.moveTo(x0, 0); g.lineTo(x0 + w * 0.2, 0); g.lineTo(x0 + w * 0.2 + (i % 2 ? 40 : -40), 52); g.lineTo(x0 + (i % 2 ? 40 : -40), 52); g.fill(); } g.restore(); }
  g.beginPath(); g.moveTo(-w, 0); g.lineTo(w, 0); g.lineTo(w * 0.78, 52); g.lineTo(-w * 0.9, 52); g.closePath(); g.stroke();
  g.fillStyle = '#f4f1e6'; g.fillRect(-w * 0.5, -48, w * 0.45, 48); g.strokeRect(-w * 0.5, -48, w * 0.45, 48); g.fillStyle = '#c8402f'; g.fillRect(-w * 0.78, -40, 34, 40); g.strokeRect(-w * 0.78, -40, 34, 40); g.restore(); };
const arrow = (g, x0, y0, x1, y1, col, wd = 16) => { g.save(); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = wd; const a = Math.atan2(y1 - y0, x1 - x0);
  g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1 - Math.cos(a) * wd, y1 - Math.sin(a) * wd); g.stroke();
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x1 - Math.cos(a - 0.5) * wd * 2.2, y1 - Math.sin(a - 0.5) * wd * 2.2); g.lineTo(x1 - Math.cos(a + 0.5) * wd * 2.2, y1 - Math.sin(a + 0.5) * wd * 2.2); g.closePath(); g.fill(); g.restore(); };
const cross = (g, x, y, r, col) => { g.save(); g.strokeStyle = col; g.lineWidth = 12; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.moveTo(x - r * 1.5, y); g.lineTo(x + r * 1.5, y); g.moveTo(x, y - r * 1.5); g.lineTo(x, y + r * 1.5); g.stroke(); g.restore(); };
const zebraCard = (p, k) => { const g = p.g; bubble(g, 0.4 + 0.6 * E.back(clamp(k * 1.4)), (g) => {
  g.fillStyle = '#bfe4f2'; g.fillRect(0, 0, 600, 1000); g.strokeStyle = INK; g.lineWidth = 12; g.fillStyle = '#7a8490';
  g.beginPath(); g.moveTo(170, 520); g.lineTo(430, 520); g.lineTo(400, 730); g.lineTo(200, 730); g.closePath(); g.fill(); g.stroke();
  g.save(); g.translate(300, 410 + Math.sin(k * 14) * 8); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(0, 0, 105, 120, 0, 0, 6.283); g.fill(); g.stroke();
  g.fillStyle = '#1d1d24'; for (const [a, b, w] of [[-70, -60, 38], [-40, -100, 44], [10, -105, 44], [55, -70, 38], [-95, 0, 32], [80, 0, 32], [-60, 50, 34], [40, 60, 34]]) { g.beginPath(); g.ellipse(a, b, w, 14, a > 0 ? 0.6 : -0.6, 0, 6.283); g.fill(); }
  g.fillStyle = '#ffffff'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 70, -95); g.lineTo(s * 110, -190); g.lineTo(s * 30, -120); g.closePath(); g.fill(); g.stroke(); }
  g.fillStyle = '#1d1d24'; g.beginPath(); g.ellipse(0, 55, 60, 38, 0, 0, 6.283); g.fill(); g.fillStyle = '#ffffff'; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 40, -15, 17, 0, 6.283); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(s * 40, -12, 7, 0, 6.283); g.fill(); g.fillStyle = '#ffffff'; }
  g.restore(); g.strokeStyle = INK; g.fillStyle = '#7a8490'; g.beginPath(); g.ellipse(300, 522, 130, 24, 0, 0, 6.283); g.fill(); g.stroke();
  g.fillStyle = '#f4f1e6'; for (const x of [200, 260, 330, 390]) { g.beginPath(); g.ellipse(x, 640 + (x % 3) * 20, 14, 36, 0, 0, 6.283); g.fill(); } }); };
const viseurCard = (p, k, mode) => { const g = p.g; bubble(g, 0.4 + 0.6 * E.back(clamp(k * 2)), (g) => {
  g.fillStyle = '#9fd0e8'; g.fillRect(0, 0, 600, 520); g.fillStyle = '#2f7aa0'; g.fillRect(0, 520, 600, 480);
  shipDraw(g, 300, 470, 190, true, 1);
  g.strokeStyle = 'rgba(39,25,37,0.55)'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, 500); g.lineTo(600, 500); g.moveTo(300, 150); g.lineTo(300, 850); g.stroke();
  if (mode === 'avant') { const a = Math.sin(k * 12); g.fillStyle = '#ffd23a'; g.font = '900 150px Montserrat, Arial, sans-serif'; g.textAlign = 'center'; g.strokeStyle = INK; g.lineWidth = 14;
    for (const [x, y, r] of [[120, 330, -0.3], [480, 330, 0.3]]) { g.save(); g.translate(x, y + a * 8); g.rotate(r); g.strokeText('?', 0, 0); g.fillText('?', 0, 0); g.restore(); }
    arrow(g, 210, 640, 90, 640, '#ffd23a', 14); arrow(g, 390, 640, 510, 640, '#ffd23a', 14);
  } else { const t = E.smooth(clamp(k * 1.3)), px = t < 0.5 ? lerp(300, 505, E.smooth(t * 2)) : lerp(505, 90, E.smooth((t - 0.5) * 2));
    cross(g, px, 455, 52, '#ff3a2a'); g.fillStyle = '#ff3a2a'; g.beginPath(); g.arc(px, 455, 9, 0, 6.283); g.fill();
    arrow(g, 120, 230, 120, 230, '#ffd23a'); } }); };
const flyCard = (p, k) => { const g = p.g; bubble(g, 0.4 + 0.6 * E.back(clamp(k * 2)), (g) => {
  g.fillStyle = '#fff4d8'; g.fillRect(0, 0, 600, 1000); const pts = [[120, 640], [240, 380], [180, 300], [380, 250], [330, 420], [480, 330], [420, 600]];
  g.strokeStyle = '#9a8a6a'; g.setLineDash([16, 14]); g.lineWidth = 8; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); g.setLineDash([]);
  const u = clamp(k * 1.1) * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(u)), t = u - i, fx = lerp(pts[i][0], pts[i + 1][0], t), fy = lerp(pts[i][1], pts[i + 1][1], t);
  g.fillStyle = INK; g.beginPath(); g.ellipse(fx, fy, 22, 14, 0.5, 0, 6.283); g.fill(); g.fillStyle = 'rgba(180,220,255,0.9)'; g.strokeStyle = INK; g.lineWidth = 5; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(fx + s * 14, fy - 18, 16, 26, s * 0.4, 0, 6.283); g.fill(); g.stroke(); }
  const hx = pts[Math.max(0, i - 1)][0] + 40, hy = pts[Math.max(0, i - 1)][1] + 40;   // la main attrape toujours trop tôt
  g.fillStyle = '#e8b48a'; g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.ellipse(hx, hy, 56, 48, 0, 0, 6.283); g.fill(); g.stroke(); for (let n = 0; n < 4; n++) { g.beginPath(); g.ellipse(hx - 36 + n * 24, hy - 46, 12, 24, 0, 0, 6.283); g.fill(); g.stroke(); }
  g.fillStyle = '#ff3a2a'; g.font = '900 120px Montserrat, Arial, sans-serif'; g.textAlign = 'center'; g.fillText('✗', 470, 760); }); };
const slowCard = (p, k) => { const g = p.g; bubble(g, 0.4 + 0.6 * E.back(clamp(k * 2)), (g) => {
  g.fillStyle = '#9fd0e8'; g.fillRect(0, 0, 600, 1000); g.fillStyle = '#2f7aa0'; g.fillRect(0, 480, 600, 520); g.fillStyle = '#9fd0e8'; g.fillRect(0, 490, 600, 4);
  const m = (Math.sin(k * 18) * 8);
  shipDraw(g, 330 + m, 330, 130, false, 1); for (let n = 0; n < 4; n++) arrow(g, 40 + n * 4, 250 + n * 28, 150, 250 + n * 28, '#3aa8ff', 10);
  shipDraw(g, 330 - m, 720, 130, true, 1); arrow(g, 70, 720, 120, 720, '#3aa8ff', 10);
  g.fillStyle = INK; g.font = '900 64px Montserrat, Arial, sans-serif'; g.textAlign = 'center'; g.fillText('VITE', 495, 150); g.fillText('LENT…', 495, 560); }); };

// ---------- acteurs ----------
export const actorsAt = (f, T) => {
  const out = [], id = shotAt(f).id;
  const push = (...a) => out.push(R_(T, ...a));
  const swing = (f >> 3) & 1;
  // ----- accroche : le matelot, en choc, au bastingage -----
  if (f < 64 || f >= 1413) { const sk = f < 64 ? 'shock' : f < 1450 ? 'shock' : 'smile';
    push('mat', life(f, 3, { expr: sk, L: 'point', R: 'hip', look: -0.6 }), HOOKSAIL(f), { s: 1.0, ...(f < 64 ? tremble(f, 0.01, 2) : {}) }); }
  // ----- la guerre : les marins du convoi regardent la fumée -----
  if (inR(f, 64, 110)) push('capi', life(f, 5, { expr: 'determined', L: 'hip', R: 'point', look: 0.6 }), SD(f, 8.0, 2.6), { s: 1.0 });
  if (inR(f, 110, 153)) push('ami', life(f, 9, { expr: 'shock', L: 'head', R: 'head', look: 0.7 }), SD(f, 10.5, 1.4), { s: 1.0, ...tremble(f, 0.008, 3) });
  // ----- le peintre et le capitaine sur le ponton -----
  if (inR(f, 153, 323)) {
    push('pein', life(f, 11, { expr: 'determined', L: swing ? 'reach' : 'lift', R: 'reach', holdR: 'tool', look: -0.3 }), painterAt, { s: 1.0 });
    push('capi', life(f, 5, { expr: f < 237 ? 'deadpan' : 'proud', ...posesAt([[0, 'cross', 'cross']], f), look: -0.5 }), capHarb, { s: 1.0 });
    if (inR(f, 237, 323)) push('pein2', life(f, 17, { expr: 'grin', L: 'hip', R: swing ? 'reach' : 'lift', holdR: 'tool', look: -0.4 }), painter2, { s: 1.0 });
  }
  // ----- le moqueur et le capitaine -----
  if (inR(f, 323, 428)) {
    const ex = f < 358 ? 'laugh' : f < 400 ? 'laugh' : 'grin';
    push('capi', life(f, 5, { expr: 'smug', L: 'cross', R: 'cross', look: -0.4 }), capHarb, { s: 1.0 });
    push('mat', life(f, 3, { expr: ex, L: f < 400 ? 'belly' : 'point', R: 'belly', look: 0.6, talk: inR(f, 358, 427) ? [358, 427] : undefined }), matHarb, { s: 1.0, ...(f < 358 ? hop(f, 330, 0.08, 10) : {}) });
  }
  // ----- le capitaine au large -----
  if (inR(f, 428, 551)) {
    push('capi', life(f, 5, { expr: f < 493 ? 'determined' : 'stern', L: 'hip', R: 'point', look: 0.7 }), CAPSEA(f), { s: 1.0 });
  }
  // ----- les peintres ajoutent cercles et vagues -----
  if (inR(f, 551, 654)) {
    push('pein', life(f, 11, { expr: 'determined', L: swing ? 'reach' : 'lift', R: 'reach', holdR: 'tool', look: -0.3 }), painterAt, { s: 1.0 });
    push('pein2', life(f, 17, { expr: 'grin', L: 'hip', R: swing ? 'lift' : 'reach', holdR: 'tool', look: -0.4 }), painter2, { s: 1.0 });
  }
  // ----- les amis : un marin d'un autre cargo ne reconnaît plus le zèbre -----
  if (inR(f, 654, 697)) { push('ami', life(f, 9, { expr: 'smile', L: 'wave', R: 'hip', look: 0.4 }), [HX + 8.5, 0, -20], { s: 1.0 }); }
  if (inR(f, 697, 766)) push('ami', life(f, 9, { expr: 'squint', L: 'chin', R: 'hip', look: 0.5 }), [HX + 8.5, 0, -20], { s: 1.0 });
  // ----- le commandant -----
  if (inR(f, 766, 1255)) {
    const ex = f < 867 ? 'smug' : f < 947 ? 'squint' : f < 1041 ? 'suspicious' : f < 1117 ? 'nervous' : f < 1191 ? 'smug' : 'dazed';
    push('cmdt', life(f, 21, { expr: ex, L: f < 867 ? 'hip' : 'chin', R: f < 867 ? 'hip' : 'hip', look: -0.6 }), [SUBX + 1.2, 0, SUBZ], { s: 1.0 });
  }
  if (inR(f, 1255, 1287)) push('cmdt', life(f, 21, { expr: 'sly', L: 'hip', R: 'point', look: -0.6 }), [SUBX + 1.2, 0, SUBZ], { s: 1.0 });
  // ----- le matelot, bouche bée -----
  if (inR(f, 1369, 1413)) push('mat', life(f, 3, { expr: 'shock', L: 'head', R: 'head', look: 0.5 }), SD(f, 6.4, 3.1), { s: 1.0, ...tremble(f, 0.01, 2) });
  return out;
};
export const fxAt = (f) => {
  const out = [], cm = [SUBX + 1.2, 0, SUBZ];
  if (inR(f, 372, 428)) out.push(FX_('zebra' + q(ramp(f, 372, 400) * 10, 0), (p) => zebraCard(p, ramp(f, 372, 400)), [HX + 1.8, 1.0, 6.0], 1.5));
  if (inR(f, 867, 947)) out.push(FX_('avant' + (f >> 2), (p) => viseurCard(p, ramp(f, 869, 925), 'avant'), [cm[0] + 0.5, 2.9, cm[2] - 0.2], 1.15));
  if (inR(f, 947, 1041)) out.push(FX_('vise' + (f >> 2), (p) => viseurCard(p, ramp(f, 949, 1020), 'vise'), [cm[0] + 0.5, 2.9, cm[2] - 0.2], 1.15));
  if (inR(f, 1041, 1117)) out.push(FX_('mouche' + (f >> 2), (p) => flyCard(p, ramp(f, 1043, 1100)), [cm[0] + 0.5, 2.9, cm[2] - 0.2], 1.15));
  if (inR(f, 1117, 1191)) out.push(FX_('lent' + (f >> 2), (p) => slowCard(p, ramp(f, 1119, 1175)), [cm[0] + 0.5, 2.9, cm[2] - 0.2], 1.15));
  return out;
};
