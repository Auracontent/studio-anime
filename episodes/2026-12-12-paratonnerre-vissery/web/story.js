// « Le paratonnerre de Saint-Omer » (Histoire vraie) — 68,6 s, 30 fps, 2057 images. Cadres calés sur phrases.json (whisper).
// Héros : l'ancien avocat Vissery (redingote bordeaux, perruque poudrée). Moqueur : le voisin bruyant (jaune moutarde, tablier). Secondaires : le juge, le jeune avocat (vert).
import { M as E, frameOn, frameTwo, lerp, ramp, clamp, idle, blinkAt, q, calm, transition, shake, posesAt, crowd, popIn, run, orbit } from '../motion.js';
import { beatMood, mood } from '../moods.js';
import { HX, HZ, TERRACE, DX, ROOM } from './world.js';
export const FPS = 30, TOTAL = 2057, DECK = 0;
export const LOOP = true;
export const SHOTS = [
  ['hook', 0], ['quartier', 67], ['stomer', 136], ['visse', 164], ['fil', 270], ['bas', 313], ['voisins', 356], ['peur', 390], ['moqueur', 440], ['pointe', 565],
  ['avocat', 640], ['vis', 685], ['lendemain', 733], ['juge', 799], ['ordonne', 814], ['descend', 836], ['appel', 880], ['conseil', 971], ['labas', 1011], ['jeune', 1058],
  ['galilee', 1121], ['fous', 1183], ['fond', 1272], ['dit-non', 1357], ['enfait', 1409], ['gouttiere', 1519], ['metal', 1562], ['sanspointe', 1632], ['frappe', 1666],
  ['avecpointe', 1693], ['fil2', 1726], ['terre', 1759], ['raison', 1807], ['retrouve', 1862], ['robespierre', 1933], ['boucle', 1985],
].map(([id, a], i, arr) => ({ id, a, b: (arr[i + 1]?.[1] ?? TOTAL) - 1 }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const inR = (f, a, b) => f >= a && f < b;

// ---------- lumière ----------
export const BEATS = [['accroche', 0], ['decor', 136], ['moqueur', 440], ['montees', 733], ['explication', 1409], ['resultat', 1807]];
export const lightFor = (S, f) => inR(f, 971, 1409) ? mood('lampe', { hemi: 1.15 }) : beatMood(BEATS, f, TOTAL, { accroche: 'jour', decor: 'jour', moqueur: 'jour', montees: ['matin', 'jour'], resultat: 'dore' });

// ---------- états du monde ----------
export const worldAt = (f) => {
  const S = { lampes: 1 };
  S.screw = f < 164 ? f * 0.06 : inR(f, 164, 320) ? f * 0.05 : inR(f, 640, 733) ? f * 0.07 : inR(f, 1862, 1910) ? f * 0.06 : inR(f, 1985, TOTAL) ? f * 0.06 : 0;
  // la tige : visible dès l'image 0 ; descendue au « jugement » (836-880), remise à la fin
  S.rod = f < 836 ? 1 : f < 871 ? 1 - ramp(f, 842, 871) : f < 1862 ? 0 : ramp(f, 1866, 1902);
  // le fil se déroule à « Un fil la relie au sol » et disparaît avec la tige
  S.wire = f < 273 ? 0 : f < 836 ? ramp(f, 273, 345) : f < 860 ? 1 - ramp(f, 836, 860) : f < 1880 ? 0 : ramp(f, 1880, 1912);
  // démonstration
  S.dMode = inR(f, 1632, 1693) ? 'roof' : 'rod';
  S.dGutter = inR(f, 1519, 1566);
  S.dBolt = inR(f, 1430, 1519) ? 0.6 * ramp(f, 1430, 1480) : inR(f, 1562, 1632) ? 0.95 : inR(f, 1640, 1668) ? 0.95 * ramp(f, 1640, 1664) : f >= 1668 && f < 1693 ? 1 : inR(f, 1697, 1728) ? 0.95 * ramp(f, 1697, 1722) : f >= 1728 ? 1 : 0;
  S.dWire = inR(f, 1566, 1625) ? ramp(f, 1566, 1622) : inR(f, 1726, 1762) ? ramp(f, 1726, 1759) : 0;
  S.dHit = ramp(f, 1666, 1696);
  S.dGround = inR(f, 1759, 1800) ? ramp(f, 1759, 1795) : 0;
  return S;
};

// ---------- positions ----------
const HERO_T = [HX + 0.4, TERRACE, HZ + 0.95];
const BRU = [-0.3, 0, -1.0], N1 = [-1.8, 0, -1.2], N2 = [1.1, 0, -1.4];
const JUGE = [-0.6, 0, -1.1];
const HERO_R = [ROOM[0] + 1.5, 0, 1.5], JEUNE_R = [ROOM[0] - 0.2, 0, 1.5], BRU_R = [ROOM[0] + 3.6, 0, 2.7];
const HOOK = (f) => { const a = (f * 0.55) * Math.PI / 180; return { pos: [-2.4 + 4.4 * Math.sin(0.5 + a), 7.7, -5.1 + 4.4 * Math.cos(0.5 + a)], look: [-2.9, 7.7, -4.9], fov: 48, dist: 4.4 }; };
const HOOK0 = HOOK(0);
const DM = (x, y, z, lx, ly, lz, fov = 42) => ({ pos: [DX + x, y, z], look: [DX + lx, ly, lz], fov, dist: Math.hypot(x - lx, z - lz) });

// ---------- caméras ----------
const CAMS = [
  { f: 0, ...HOOK0 },
  { f: 67, ...frameOn([-0.4, 0, -1.2], { headW: 0.2, yaw: 10, low: 12 }), move: 8 },
  { f: 136, pos: [3.5, 3.2, 9.0], look: [-2.5, 5.2, -5], fov: 52, dist: 14, move: 14 },
  { f: 164, ...frameOn(HERO_T, { headW: 0.4, yaw: -14, low: 6 }), move: 4 },
  { f: 270, pos: [0.3, 6.9, -2.9], look: [-1.9, 6.0, -4.9], fov: 38, dist: 3, move: 8 },
  { f: 313, pos: [-0.2, 0.8, -0.7], look: [-1.9, 0.6, -3.2], fov: 38, dist: 3, move: 8 },
  { f: 356, ...frameTwo(N1, BRU, { headW: 0.24, yaw: 8, low: 14 }), move: 10 },
  { f: 390, ...frameOn(N2, { headW: 0.38, yaw: -10, low: 4, dutch: 4 }), move: 8 },
  { f: 440, ...frameOn(BRU, { headW: 0.3, yaw: 8, low: 10 }), move: 8 },
  { f: 485, ...frameOn(BRU, { headW: 0.6, yaw: 6, low: 8, frameY: 0.45 }), move: 6, punch: [500] },
  { f: 565, pos: [1.2, 1.3, 5.4], look: [-1.3, 3.4, -3], fov: 46, dist: 6, move: 10 },
  { f: 640, ...frameOn(HERO_T, { headW: 0.4, yaw: 14, low: 8 }), move: 8, punch: [690] },
  { f: 685, pos: [-3.0, 7.2, -2.7], look: [-2.0, 6.9, -5.3], fov: 34, dist: 2.8, move: 8 },
  { f: 733, pos: [3.6, 1.7, 6.2], look: [-0.4, 1.9, -1], fov: 46, dist: 8, move: 12 },
  { f: 799, ...frameTwo(JUGE, [0.9, 0, -1.3], { headW: 0.24, yaw: -10, low: 8 }), move: 10 },
  { f: 814, ...frameOn(JUGE, { headW: 0.45, yaw: 8, low: 16 }), move: 8, punch: [840] },
  { f: 836, pos: [0.6, 3.2, 6.8], look: [HX + 1.2, 6.2, -4], fov: 50, dist: 11, move: 12 },
  { f: 880, ...frameOn(HERO_T, { headW: 0.38, yaw: 10, low: 6 }), move: 8 },
  { f: 920, ...frameOn(HERO_T, { headW: 0.5, yaw: 6, low: 4, frameY: 0.42 }), move: 6, punch: [935] },
  { f: 971, pos: [ROOM[0] + 1.5, 2.3, 8.4], look: [ROOM[0], 1.8, -2], fov: 48, dist: 10, move: 4 },
  { f: 1011, ...frameOn(HERO_R, { headW: 0.34, yaw: -12, low: 4 }), move: 8 },
  { f: 1058, ...frameOn(JEUNE_R, { headW: 0.42, yaw: 10, low: 12 }), move: 8, punch: [1090] },
  { f: 1121, pos: [ROOM[0], 2.5, 8.6], look: [ROOM[0], 2.5, -4], fov: 40, dist: 12, move: 10 },
  { f: 1183, pos: [ROOM[0], 2.5, 7.0], look: [ROOM[0], 2.6, -4], fov: 36, dist: 11, move: 10, punch: [1200] },
  { f: 1272, ...frameTwo([ROOM[0] + 3.0, 0, 2.6], [ROOM[0] + 4.3, 0, 2.6], { headW: 0.26, yaw: -22, low: 6 }), move: 10 },
  { f: 1357, ...frameOn(BRU_R, { headW: 0.5, yaw: -16, low: 8, frameY: 0.44 }), move: 8 },
  // explication
  { f: 1409, ...DM(3.0, 4.4, 10, 0, 8.2, -5, 52), move: 4 },
  { f: 1519, ...DM(-1.2, 3.0, 0.4, -2.65, 2.6, -3.8, 40), move: 4 },
  { f: 1562, ...DM(3.8, 3.6, -0.4, 1.5, 3.6, -3.7, 40), move: 8 },
  { f: 1632, ...DM(3.0, 4.4, 10, 0.5, 8.2, -5, 52), move: 4 },
  { f: 1666, ...DM(1.8, 6.4, 4.0, 1.3, 7.2, -5.2, 40), move: 4, punch: [1670] },
  { f: 1693, ...DM(3.5, 4.4, 10.5, 1.0, 8.2, -5, 54), move: 8 },
  { f: 1726, ...DM(4.2, 3.2, 2.2, 1.5, 3.2, -3.6, 42), move: 8 },
  { f: 1759, ...DM(3.4, 1.0, -0.6, 1.5, 0.3, -2.5, 36), move: 8 },
  // résultat
  { f: 1807, ...frameTwo(HERO_R, JEUNE_R, { headW: 0.24, yaw: 8, low: 8 }), move: 4 },
  { f: 1862, pos: [0.5, 2.8, 7.2], look: [HX + 1.4, 6.4, -4.2], fov: 50, dist: 12, move: 4 },
  { f: 1933, ...frameOn([-0.9, 0, -1.2], { headW: 0.4, yaw: 12, low: 12 }), move: 8, punch: [1990 - 20] },
  { f: 1985, ...HOOK0, move: 14 },
];
const TRS = [[164, 'push', 1], [1519, 'push', 1], [1632, 'push', 1], [1666, 'whip', -1], [971, 'whip', 1], [1409, 'push', 1], [1807, 'whip', 1], [1862, 'whip', -1]];
const base = (f) => calm(CAMS, f);
export const camAt = (f) => {
  if (f < 67) return HOOK(f);
  if (f < 79) { const A = HOOK(66), B = base(f), t = E.easeOut((f - 67) / 12), L = (a, b) => a.map((v, i) => lerp(v, b[i], t)); return { ...B, pos: L(A.pos, B.pos), look: L(A.look, B.look), fov: lerp(A.fov, B.fov, t), dist: lerp(A.dist, B.dist, t) }; }
  for (const [b, type, dir] of TRS) if (f >= b - 5 && f < b + 5) return transition(type, base(b - 6), base(b + 5), f, b - 5, 10, { dir });
  let c = base(f);
  if (f >= 1666 && f < 1680) c = shake(c, f, 1666, 0.1, 14);
  if (f >= 1759 && f < 1771) c = shake(c, f, 1759, 0.06, 12);
  if (f >= 485 && f < 497) c = shake(c, f, 485, 0.03, 12);
  return c;
};
export const dofAt = (f) => { const C = camAt(f); const id = shotAt(f).id; return { focus: C.dist ?? 5, cinf: ['stomer', 'enfait', 'pointe', 'lendemain', 'avecpointe', 'conseil'].includes(id) ? 0 : 3 }; };

// ---------- effets 3D ----------
export const envAt = (f) => {
  const E_ = { motes: 0.04 };
  if (f < 136) E_.wind = [3, -1];
  if (inR(f, 440, 733)) { E_.wind = [4, -1]; }
  if (inR(f, 1409, 1807)) { E_.rain = 0.35; E_.wind = [-4, 1]; E_.lightning = [1666, 1722]; }
  const sparks = [], smoke = [];
  sparks.push({ at: [DX + 1.5, TERRACE + 1.9, -5.3], f0: 1666, f1: 1690, rate: 70, col: '#ffe080', speed: 5 });
  smoke.push({ at: [DX + 1.5, TERRACE + 1.9, -5.3], f0: 1672, f1: 1700, rate: 6, size: 0.7, rise: 0.8, col: '#4a4650' });
  sparks.push({ at: [DX + 1.5, 0.2, -5.2 + 1.56 + 0.75], f0: 1759, f1: 1782, rate: 60, col: '#fff0a0', speed: 4 });
  E_.sparks = sparks; E_.smoke = smoke;
  return E_;
};

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.vissery = { tunic: '#8a1f3a', skin: '#e8b890', hat: 'perruque', brows: '#9a9a9a', head: 1.04, legs: 0.98, lapels: '#f4ecd8', buttons: true, belt: '#3a2a22', cuffs: '#f4ecd8' };
  O.bruyant = { tunic: '#f2b822', skin: '#e8a878', hair: '#2b211c', mop: 'quiff', moustache: '#2b211c', brows: '#2b211c', apron: '#f4f1e6', stout: true, head: 1.06, legs: 0.92 };
  O.juge = { tunic: '#2a2430', skin: '#f0c8a0', hat: 'bicorne', brows: '#4a3a30', head: 1.0, legs: 1.02, sash: '#c8302c', medals: 2, epaulettes: true };
  O.jeune = { tunic: '#2f9a5a', skin: '#f2cfa8', hair: '#5a3a24', mop: 'quiff', brows: '#3a2a1a', thin: true, head: 1.0, legs: 1.1, lapels: '#f4f1e6', buttons: true, cuffs: '#f4ecd8' };
  O.ouv1 = { tunic: '#3a6ab8', skin: '#d8a070', cap: '#7a5a3a', brows: '#2b211c', head: 1.0, legs: 1.0, apron: '#8a6a4a' };
  O.ouv2 = { tunic: '#9a5a2a', skin: '#a8704a', hair: '#1c1412', mop: 'mop', moustache: '#1c1412', brows: '#1c1412', stout: true, head: 1.02, legs: 0.95 };
  O.vo1 = { tunic: '#7a3aa8', skin: '#e8b890', hat: 'bonnet', hatCol: '#f4ecd8', brows: '#6a4a3a', head: 1.0, legs: 1.0 };
  O.vo2 = { tunic: '#18a8b8', skin: '#c88a62', hair: '#1c1412', mop: 'spiky', brows: '#1c1412', thin: true, head: 1.03, legs: 1.08 };
  O.vo3 = { tunic: '#e8672a', skin: '#f0c8a0', hat: 'tophat', moustache: '#6a4a2a', brows: '#6a4a2a', stout: true, head: 1.04, legs: 0.9 };
  O.vo4 = { tunic: '#4a9a5a', skin: '#8a5a3a', hair: '#2b211c', mop: 'mop', brows: '#2b211c', head: 1.0, legs: 1.0, apron: '#d8c8a0' };
  O.vo5 = { tunic: '#d8322a', skin: '#e0a878', hat: 'foulard', hatCol: '#f2c230', brows: '#4a3020', head: 0.98, legs: 1.0 };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), tilt: q(I.tilt, 0), headTilt: q(I.headTilt, 0), ...o }; };
const VO = ['vo1', 'vo2', 'vo3', 'vo4', 'vo5'];

export const actorsAt = (f, T) => {
  const out = [], hand = f % 20 < 10;
  const HE = (o, pos = HERO_T, ex = {}) => out.push(R_(T, 'vissery', life(f, 3, { look: 0.5, ...o }), pos, { s: 0.97, ...ex }));
  const BR = (o, pos = BRU, ex = {}) => out.push(R_(T, 'bruyant', life(f, 7, { look: -0.4, ...o }), pos, { s: 1.0, ...ex }));
  const JU = (o, pos = JUGE, ex = {}) => out.push(R_(T, 'juge', life(f, 5, { look: 0.3, ...o }), pos, { s: 1.0, ...ex }));
  const JE = (o, pos = JEUNE_R, ex = {}) => out.push(R_(T, 'jeune', life(f, 11, { look: 0.4, ...o }), pos, { s: 1.02, ...ex }));
  const NB = (who, o, pos, ex = {}) => out.push(R_(T, who, life(f, who.charCodeAt(2) * 3, { look: 0.3, ...o }), pos, { s: 0.98, ...ex }));
  const street = (n, o = {}) => out.push(...crowd(T, f, { center: [0.2, 0, -0.5], n, w: 6.6, d: 0.7, outfits: VO, exprs: ['shock', 'nervous', 'stern'], seed: 4, arms: ['up', 'point', 'fist'], ...o }));

  // ----- le héros, sur la terrasse -----
  if (f < 164) HE({ expr: f < 100 ? 'determined' : 'smile', L: hand ? 'reach' : 'lift', R: hand ? 'lift' : 'reach', look: 0.9, holdR: 'tool' });
  else if (f < 270) HE({ expr: 'determined', L: 'hip', R: hand ? 'reach' : 'lift', look: 0.9, holdR: 'tool' });
  else if (f < 356) HE({ expr: 'proud', L: 'hip', R: 'point', look: 0.3, headTilt: 2 });
  else if (f < 565) HE({ expr: 'determined', L: 'hip', R: hand ? 'reach' : 'lift', look: 0.9, holdR: 'tool' });
  else if (f < 640) HE({ expr: 'determined', L: 'hip', R: 'reach', look: 0.9, holdR: 'tool' });
  else if (f < 733) HE({ expr: f < 685 ? 'smile' : 'determined', L: 'hip', R: hand ? 'reach' : 'lift', look: 0.9, holdR: 'tool' });
  else if (f >= 836 && f < 880) HE({ expr: 'pained', L: 'hip', R: 'hang', look: 0.4 });
  else if (f >= 880 && f < 971) HE({ expr: f < 920 ? 'pained' : 'determined', ...posesAt([[880, 'hip', 'hang'], [915, 'hip', 'show']], f), holdR: f >= 915 ? 'paper' : undefined, look: 0.6 });
  else if (f >= 1862 && f < 1933) HE({ expr: 'grin', L: 'hip', R: hand ? 'reach' : 'lift', look: 0.9, holdR: 'tool' });
  else if (f >= 1985) HE({ expr: 'smile', L: hand ? 'reach' : 'lift', R: hand ? 'lift' : 'reach', look: 0.9, holdR: 'tool' });
  // salle du conseil
  if (f >= 971 && f < 1409) HE({ expr: f < 1058 ? 'nervous' : f < 1183 ? 'determined' : 'determined', L: 'hip', R: 'hip', look: -0.5 }, HERO_R, { s: 0.97 });
  if (f >= 1807 && f < 1862) HE({ expr: 'grin', L: 'up', R: 'up', look: -0.4 }, HERO_R, { s: 0.97 });

  // ----- le moqueur et les voisins -----
  if (f >= 67 && f < 136) { street(5); BR({ expr: 'stern', L: 'fist', R: 'point', look: -0.7 }, [-0.2, 0, -1.7]); }
  else if (f >= 136 && f < 356) { /* plans larges / sur le fil : pas de voisins devant */ if (f < 164) street(4, { exprs: ['shock', 'stern'], arms: ['up', 'point'] }); }
  else if (f >= 356 && f < 390) { NB('vo1', { expr: 'nervous', L: 'hip', R: 'up', look: -0.7 }, N1); BR({ expr: 'shock', L: 'hip', R: 'point', look: -0.6 }); }
  else if (f >= 390 && f < 440) { NB('vo3', { expr: 'nervous', L: 'head', R: 'head', look: -0.7 }, N2); NB('vo1', { expr: 'shock', L: 'up', R: 'up', look: -0.5 }, N1); BR({ expr: 'nervous', L: 'hip', R: 'cross', look: -0.5 }, [-0.1, 0, -1.6]); }
  else if (f >= 440 && f < 565) { BR({ expr: f < 485 ? 'smug' : 'laugh', L: f < 485 ? 'hip' : 'up', R: f < 500 ? 'hip' : 'point', look: -0.7, headTilt: 3 }); if (f >= 440) street(4, { exprs: ['stern', 'shock'], center: [1.6, 0, -2.2], w: 4, arms: ['hang', 'fist'] }); }
  else if (f >= 565 && f < 733) { BR({ expr: 'laugh', L: 'belly', R: 'point', look: -0.7 }, [-0.4, 0, -1.0]); street(8, { center: [0.4, 0, -1.9], w: 6.6, arms: ['point', 'point', 'up'], exprs: ['shock', 'stern', 'laugh'], seed: 9 }); }
  // lendemain : les voisins courent chercher le juge
  if (f >= 733 && f < 799) { const r = run(f, 733, 3.2, 1.1); [['bruyant', 0], ['vo1', 1], ['vo3', 2], ['vo2', 3]].forEach(([w, i]) => out.push(R_(T, w, life(f, 4 + i, { expr: i === 0 ? 'stern' : 'shock', L: 'fist', R: 'fist', run: true, step: (r.step + i * 0.25) % 1, look: 0.5, facing: 1 }), [-2.6 + r.dist + i * 0.9 - 1.4, 0, -0.8 - i * 0.35], { s: 1.0, tilt: 8, dy: r.bob }))); }
  else if (f >= 799 && f < 836) { JU({ expr: f < 814 ? 'deadpan' : 'stern', L: 'hip', R: f < 836 ? 'point' : 'point', look: 0.4 }); NB('vo1', { expr: 'smug', L: 'cross', R: 'cross', look: -0.4 }, [0.9, 0, -1.3]); BR({ expr: 'smug', L: 'hip', R: 'cross', look: -0.5 }, [1.9, 0, -1.2]); }
  else if (f >= 836 && f < 971) { JU({ expr: 'stern', L: 'hip', R: 'point', look: 0.5 }, [-0.1, 0, -1.2]); BR({ expr: 'smug', L: 'cross', R: 'cross', look: -0.4 }, [1.3, 0, -1.2]); NB('vo1', { expr: 'smile', L: 'hip', R: 'cross', look: -0.4 }, [2.2, 0, -1.4]); }
  // ouvriers sur la terrasse qui descendent la tige
  if (f >= 836 && f < 880) { const t = ramp(f, 842, 871); NB('ouv1', { expr: 'determined', L: 'reach', R: 'lift', look: 0.4 }, [HX + 1.1, TERRACE, HZ + 0.9], { s: 0.97 }); NB('ouv2', { expr: 'determined', L: 'lift', R: 'reach', look: -0.4 }, [HX + 2.2, TERRACE, HZ + 1.0], { s: 0.97, dy: -0.03 * t }); }
  if (f >= 1862 && f < 1933) { NB('ouv1', { expr: 'smile', L: 'reach', R: 'lift', look: 0.4 }, [HX + 0.9, TERRACE, HZ + 1.0], { s: 0.97 }); }
  // salle du conseil
  if (f >= 971 && f < 1409) {
    if (f >= 1058) JE({ expr: f < 1121 ? 'determined' : f < 1183 ? 'proud' : 'determined', ...posesAt([[1058, 'hip', 'show'], [1121, 'hip', 'up'], [1183, 'fist', 'hip']], f), look: 0.4, headTilt: 3 });
    out.push(R_(T, 'juge', life(f, 5, { expr: 'stern', L: 'cross', R: 'cross', look: 0 }), [ROOM[0], 0.35, -3.0], { s: 1.0 }));
    NB('vo3', { expr: 'stern', L: 'cross', R: 'cross', look: 0 }, [ROOM[0] - 2.4, 0.35, -3.0]); NB('ouv2', { expr: 'neutral', L: 'cross', R: 'cross', look: 0 }, [ROOM[0] + 2.4, 0.35, -3.0]);
    const ex = f < 1357 ? 'suspicious' : 'smug';
    if (f >= 1121) { BR({ expr: ex, L: 'cross', R: 'cross', look: -0.5 }, BRU_R); NB('vo1', { expr: 'suspicious', L: 'cross', R: 'cross', look: -0.5 }, [ROOM[0] + 4.7, 0, 2.7]); NB('vo2', { expr: 'smug', L: 'cross', R: 'cross', look: -0.5 }, [ROOM[0] + 2.7, 0, 2.9]); }
  }
  // fin
  if (f >= 1807 && f < 1862) { JE({ expr: 'proud', L: 'hip', R: 'show', look: 0.5, headTilt: 3 }); NB('vo1', { expr: 'dazed', L: 'head', R: 'head', look: 0 }, [ROOM[0] + 3.4, 0, 2.7]); BR({ expr: 'dazed', L: 'head', R: 'hip', look: 0 }, [ROOM[0] + 4.6, 0, 2.7]); }
  if (f >= 1862 && f < 1933) { BR({ expr: 'dazed', L: 'head', R: 'hip', look: 0.4 }, [-0.3, 0, -1.0]); NB('vo1', { expr: 'shock', L: 'up', R: 'head', look: 0.4 }, N1); NB('vo3', { expr: 'dazed', L: 'head', R: 'head', look: 0.4 }, N2); }
  if (f >= 1933) { JE({ expr: f < 1985 ? 'grin' : 'proud', L: 'hip', R: 'point', look: -0.4, headTilt: 3 }, [-0.9, 0, -1.2]); if (f < 1985) { BR({ expr: 'dazed', L: 'head', R: 'hip', look: 0.4 }, [0.9, 0, -1.2]); NB('vo1', { expr: 'dazed', L: 'head', R: 'head', look: 0.3 }, [-2.2, 0, -1.3]); } }
  if (f >= 1985) { BR({ expr: 'dazed', L: 'head', R: 'hip', look: 0.4 }, [0.9, 0, -1.2]); }
  // démonstration : le voisin regarde, de plus en plus effaré
  if (f >= 1632 && f < 1693) BR({ expr: 'shock', L: 'head', R: 'head', look: 0.4 }, [DX - 2.2, 0, -1.0]);
  return out;
};
export const fxAt = () => [];
