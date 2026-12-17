// « Hans, le cheval qui comptait » (Histoire vraie, 63,3 s, 30 fps, 1899 images). Cadres calés sur phrases.json (whisper).
// Héros : Hans (cheval alezan, carte dessinée ici). Moqueur : le savant (manteau moutarde, haut-de-forme, lorgnons). Secondaires : le professeur (redingote bleue, barbe), le psychologue (blouse).
// Plant : le savant se penche vers l'avant puis sa tête sursaute quand Hans s'arrête (images 300-376, cadre PLANT) -> retour 1338-1490 et 1810-1858 (même cadre PLANT).
import { M as E, frameOn, frameTwo, lerp, ramp, clamp, idle, blinkAt, q, calm, shake, posesAt, hop, tremble } from '../motion.js';
import { beatMood } from '../moods.js';
export const FPS = 30, TOTAL = 1899, DECK = 0;
export const LOOP = true;
export const BEATS = [['accroche', 0], ['decor', 129], ['moqueur', 401], ['montees', 488], ['explication', 1195], ['resultat', 1654]];
export const SHOTS = [
  ['sabot', 0], ['foule', 80], ['berlin', 128], ['prof', 162], ['hans', 208], ['trois', 266], ['coups', 302], ['plant', 345], ['pari', 401], ['truc', 440], ['fouille', 488],
  ['etable', 546], ['harnais', 566], ['poches', 598], ['rien', 636], ['inconnus', 671], ['repond', 732], ['rapport', 782], ['sourcils', 852], ['psy', 955], ['ignore', 1032],
  ['tape', 1118], ['sait', 1195], ['regarde', 1245], ['approche', 1293], ['penche', 1338], ['sursaut', 1410], ['arret', 1490], ['chaud', 1528], ['devine', 1588],
  ['prof2', 1654], ['psy2', 1701], ['rit', 1773], ['tete', 1810], ['sabot2', 1858],
].map(([id, a], i, arr) => ({ id, a, b: (arr[i + 1]?.[1] ?? TOTAL) - 1 }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
export const lightFor = (S, f) => beatMood(BEATS, f, TOTAL, { moqueur: 'jour', montees: ['jour', 'soir'] });
const sm = (f, a, b) => E.smooth(ramp(f, a, b));
const inR = (f, a, b) => f >= a && f < b;
const keyed = (K, f) => { let i = 0; for (let j = 0; j < K.length; j++) if (f >= K[j][0]) i = j; const a = K[i], b = K[i + 1]; return !b ? a[1] : lerp(a[1], b[1], sm(f, a[0], b[0])); };

// ---------- positions ----------
const H = [0, 0, -3.4], HS = 1.9;                    // Hans (carte de cheval, tête à droite) ; 1 px de carte = 0,004275 m
const HEAD = [H[0] + 1.05, 1.95, H[2]];              // centre de la tête
const P = [-0.3, 0, -2.3];                           // le professeur, à côté de l'encolure
const S0 = [2.3, 0, -3.0];                           // le savant
const Y0 = [4.1, 0, -2.8];                           // le psychologue (arrive à 955)
const S2 = [7.6, 0, -2.2];                           // second savant, près de l'écurie
const savX = (f) => keyed([[0, 2.3], [575, 2.3], [600, 0.85], [640, 0.85], [672, 2.3]], f);
const savZ = (f) => keyed([[0, -3.0], [575, -3.0], [600, -2.0], [640, -2.0], [672, -3.0]], f);
const SAV = (f) => [savX(f), 0, savZ(f)];
const psyX = (f) => keyed([[0, 14], [940, 14], [985, 4.1]], f);
const strX = (f) => keyed([[0, 6.0], [671, 6.0], [705, 3.7], [770, 3.7], [830, 6.0]], f);
const strZ = (f) => keyed([[0, -4.6], [671, -4.6], [705, -2.5], [770, -2.5], [830, -4.6]], f);

// ---------- Hans : coups de sabot ----------
// période en images entre deux coups, par intervalle ; lift 0..1 = hauteur du sabot
const STAMPS = [[0, 80, 11], [86, 112, 12], [208, 250, 20], [302, 345, 2.4], [732, 760, 10], [1118, 1195, 3], [1293, 1457, 9], [1858, 1895, 7]];
const stampAt = (f) => { for (const [a, b, per] of STAMPS) if (f >= a && f < b) { const ph = ((f - a) % per) / per; return ph < 0.5 ? 1 : ph < 0.7 ? 0.5 : 0; } return 0; };
const stampCount = (f, a, per) => Math.floor((f - a) / per) + 1;
// compteur de coups affiché (carte) : [début, fin, valeur]
const countAt = (f) => {
  if (inR(f, 302, 392)) return Math.min(21, Math.floor(((f - 302) / 43) * 21) + 1);
  if (inR(f, 732, 782)) return Math.min(20, stampCount(f, 732, 10));
  if (inR(f, 1118, 1195)) return [14, 6, 30, 9, 17, 3, 25, 11, 2, 27][Math.floor((f - 1118) / 8) % 10];
  if (inR(f, 1293, 1528)) return Math.min(21, 11 + Math.floor((f - 1293) / 14));
  return -1;
};

// ---------- caméras ----------
const C = (look, d, yaw = 0, up = 0, fov = 40, extra = {}) => { const a = (yaw * Math.PI) / 180; return { pos: [look[0] + d * Math.sin(a), look[1] + up, look[2] + d * Math.cos(a)], look, fov, dist: d, ...extra }; };
const PLANT = frameOn(S0, { headW: 0.38, yaw: -12, low: 6 });
const CAMS = [
  { f: 0, ...C([0.8, 1.2, -3.4], 3.4, 8, -0.4) },                                  // accroche : le sabot qui frappe, le cheval remplit le cadre
  { f: 80, ...C([0.7, 1.5, -3.8], 7.2, -6, -0.3, 44), move: 14 },                     // devant une foule
  { f: 128, ...C([-1.0, 1.8, -3.0], 10.0, 12, -0.2, 50), move: 18 },                   // Berlin : toute la cour
  { f: 162, ...C([-0.2, 1.8, -2.8], 5.8, -8, -0.4, 40), move: 12 },                   // le vieux professeur et Hans
  { f: 208, ...C([1.0, 1.85, -3.4], 3.7, -10, 0.1), move: 14 },                        // Hans, tête en gros plan
  { f: 266, ...C([-1.5, 1.7, -3.2], 6.0, 6, -0.3, 40), move: 14 },                    // trois fois sept : le tableau
  { f: 302, ...C([0.35, 1.3, -3.4], 5.4, 4, -0.3, 42), move: 14, punch: [304] },        // les coups, le compteur
  { f: 345, ...PLANT, move: 9 },                                                      // le savant se penche, sa tête sursaute
  { f: 401, ...frameOn(SAV(401), { headW: 0.42, yaw: 14, low: 8 }), move: 14 },        // il parie sa montre
  { f: 440, ...frameOn(SAV(440), { headW: 0.6, yaw: 8, low: 4, frameY: 0.42 }), move: 9, punch: [446] },
  { f: 488, ...C([1.6, 1.4, -3.0], 6.4, 6, -0.3, 44), move: 14 },                     // les savants fouillent
  { f: 546, ...C([7.4, 1.4, -2.0], 4.8, -34, -0.2, 42), move: 14 },                   // l'étable
  { f: 566, ...C([1.5, 1.8, -3.0], 4.2, -4, -0.1), move: 14 },                        // les harnais
  { f: 598, ...frameTwo(P, SAV(610), { headW: 0.22, yaw: 8, low: 6 }), move: 14 },    // les poches du professeur
  { f: 636, ...frameOn(SAV(640), { headW: 0.4, yaw: 10, low: 4 }), move: 14 },         // rien
  { f: 671, ...C([3.0, 1.5, -3.0], 6.4, -4, -0.3, 42), move: 14 },                    // des inconnus
  { f: 732, ...C([1.4, 1.7, -3.2], 4.8, 0, -0.2), move: 14 },                         // Hans répond quand même
  { f: 782, ...frameOn(SAV(790), { headW: 0.34, yaw: 10, low: 6 }), move: 14 },       // le rapport tombe
  { f: 852, ...frameOn(SAV(860), { headW: 0.52, yaw: -6, low: 4, frameY: 0.42 }), move: 14 },   // il fronce les sourcils
  { f: 955, ...frameOn([Y0[0], 0, Y0[2]], { headW: 0.36, yaw: 12, low: 8 }), move: 12 }, // le jeune psychologue
  { f: 1032, ...frameOn([Y0[0], 0, Y0[2]], { headW: 0.3, yaw: -8, low: 6 }), move: 14 },
  { f: 1118, ...C([0.7, 1.5, -3.4], 5.2, 0, -0.2, 42), move: 14 },                     // Hans tape n'importe quoi
  { f: 1195, ...C([0.9, 2.0, -3.3], 4.2, -8, -0.2), move: 14 },                       // Hans ne sait pas compter
  { f: 1245, ...C([1.65, 1.8, -3.2], 5.4, 0, -0.1), move: 14 },                       // il regarde ton visage
  { f: 1293, ...C([1.0, 1.4, -3.4], 5.2, 0, -0.2, 42), move: 14 },                    // il approche du bon chiffre
  { f: 1338, ...PLANT, move: 14, punch: [1444] },                                      // tu te penches / sursaut : le même cadre que le plant
  { f: 1490, ...C([0.5, 1.3, -3.4], 5.2, 4, -0.2, 42), move: 14 },                     // il s'arrête
  { f: 1528, ...C([2.0, 1.9, -3.0], 5.2, -4, -0.1), move: 14 },                       // chaud et froid
  { f: 1588, ...C([1.6, 1.8, -3.2], 5.2, 2, -0.1), move: 14 },
  { f: 1654, ...frameOn(P, { headW: 0.42, yaw: -14, low: 10, dutch: -3 }), move: 12 },// le professeur ne veut pas le croire
  { f: 1701, ...frameOn([Y0[0], 0, Y0[2]], { headW: 0.36, yaw: 10, low: 8 }), move: 12 },
  { f: 1773, ...frameOn(S0, { headW: 0.42, yaw: 14, low: 8 }), move: 14 },            // pendant que le savant riait
  { f: 1810, ...PLANT, move: 14, punch: [1832] },                                      // sa propre tête (retour du plant)
  { f: 1858, ...C([0.8, 1.2, -3.4], 3.4, 8, -0.4), move: 14 },                     // la boucle : le sabot
];
export const camAt = (f) => {
  let c = calm(CAMS, f);
  if (inR(f, 1146, 1175)) c = shake(c, f, 1148, 0.02, 24);
  if (inR(f, 820, 840)) c = shake(c, f, 822, 0.04, 14);
  return c;
};
export const dofAt = (f) => { const C_ = calm(CAMS, f), id = shotAt(f).id; const wide = ['foule', 'berlin', 'fouille', 'inconnus'].includes(id); return { focus: C_.dist ?? 5, cinf: wide ? 0 : 3, near: 1.2 }; };

// ---------- effets 3D ----------
export const envAt = (f) => {
  const E_ = { motes: 0.04 }, spr = [], sp = [];
  for (const [a, b, per] of STAMPS) if (f >= a && f < b && per >= 9) { const k = Math.floor((f - a) / per); const f0 = a + k * per; if (f >= f0 && f < f0 + 2) spr.push({ at: [H[0] + 0.75, 0.05, H[2] + 0.1], f0, n: 14, power: 1.1, col: '#e8cf9a' }); }
  if (inR(f, 302, 345) || inR(f, 1118, 1195)) sp.push({ at: [H[0] + 0.7, 0.05, H[2] + 0.1], f0: 0, f1: TOTAL, rate: 16, col: '#e8cf9a', speed: 1.0, size: 0.07 });
  if (inR(f, 1293, 1457)) sp.push({ at: [H[0] + 0.7, 0.05, H[2] + 0.1], f0: 0, f1: TOTAL, rate: 5, col: '#e8cf9a', speed: 0.8, size: 0.06 });
  if (inR(f, 546, 566)) sp.push({ at: [8.6, 0.6, -1.5], f0: 0, f1: TOTAL, rate: 14, col: '#f0d070', speed: 1.2, size: 0.07 });
  if (inR(f, 598, 636)) sp.push({ at: [0.2, 1.4, -2.2], f0: 0, f1: TOTAL, rate: 4, col: '#ffffff', speed: 0.6, size: 0.05 });
  if (spr.length) E_.spray = spr;
  if (sp.length) E_.sparks = sp;
  return E_;
};
export const worldAt = (f) => ({ board: inR(f, 671, 780) ? '4 × 5' : inR(f, 1032, 1118) ? '?' : inR(f, 1118, 1195) ? '6 × 4' : '3 × 7' });

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.prof = { tunic: '#2f5fb0', skin: '#ecc9a4', hair: '#ece8e0', mop: 'mop', beard: '#f2efe8', brows: '#c8c4bc', lapels: '#f4f1e6', buttons: true, cuffs: true, stout: true, head: 1.06, legs: 0.92 };
  O.savant = { tunic: '#d9a21b', skin: '#f0c8a0', hat: 'tophat', moustache: '#3a2a22', glasses: '#7a5a20', lapels: '#7a4a14', buttons: true, belt: '#3a2a22', thin: true, head: 1.0, legs: 1.14 };
  O.savant2 = { tunic: '#2f8a5a', skin: '#d9a47c', hair: '#4a3a30', mop: 'quiff', beard: '#4a3a30', lapels: '#f4f1e6', buttons: true, head: 1.05, legs: 1.0 };
  O.psy = { tunic: '#f4f1e6', skin: '#e8b890', hair: '#6a3a22', mop: 'quiff', brows: '#6a3a22', glasses: true, bowtie: '#d6302c', cuffs: true, head: 1.12, legs: 0.98 };
  const cols = ['#9a5ad8', '#e8483a', '#2f7ae0', '#ff8ab0', '#4ac8c0', '#f08a2a', '#b5683a', '#6fbf3a', '#f2c230', '#8a3ac8', '#d6302c', '#3a8a8a'];
  const hairs = ['#2a1c14', '#c9742e', '#1c1412', '#8a3a1c', '#e8c24a', '#3a2418'];
  cols.forEach((c, i) => { O['f' + i] = { tunic: c, skin: ['#f0c8a0', '#c98b62', '#e8b890', '#8a5a3a'][i % 4], hat: i % 3 === 0 ? 'tophat' : undefined, hair: hairs[i % 6], mop: ['mop', 'quiff', 'spiky'][i % 3], brows: hairs[i % 6], moustache: i % 4 === 1 ? '#2a1c14' : undefined, scarf: i % 2 ? '#f4f1e6' : undefined, head: 1.04 + (i % 3) * 0.04, legs: 0.9 + (i % 4) * 0.06, stout: i === 5 }; });
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), tilt: q(I.tilt, 0), headTilt: q(I.headTilt, 0), ...o }; };
const FX_ = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1] - 1.08 * s, z: pos[2], s, blob: false, shadow: false, order: 6, ...extra });

// ---------- le cheval : une carte dessinée (profil, tête à droite) ----------
const INK = '#271925';
const drawHorse = (p, o) => {
  const g = p.g, { lift = 0, nod = 0, blink = 0, tail = 0, ear = 0, mouth = 0, look = 0 } = o;
  const COAT = '#b2652f', DARK = '#7f4220', MANE = '#2a1c14';
  g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
  const tube = (pts, w, col) => { g.strokeStyle = INK; g.lineWidth = w + 14; g.beginPath(); g.moveTo(...pts[0]); for (const q_ of pts.slice(1)) g.lineTo(...q_); g.stroke(); g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(...pts[0]); for (const q_ of pts.slice(1)) g.lineTo(...q_); g.stroke(); };
  const hoof = (x, y, rot = 0) => { g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = '#3a2a22'; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.ellipse(0, -6, 27, 17, 0, 0, 6.283); g.fill(); g.stroke(); g.fillStyle = '#5a463a'; g.beginPath(); g.ellipse(-4, -12, 14, 6, 0, 0, 6.283); g.fill(); g.restore(); };
  const leg = (x, col, hh = 0) => { const h = hh; const k = [x + 30 * h, 790], kn = [x + 6 + 34 * h, 880 - 62 * h], ft = [x + 6 + 62 * h, 962 - 100 * h];
    tube([[x, 790], [k[0] + 4, 840 - 20 * h], kn, [ft[0], ft[1] - 6]], 36, col); hoof(ft[0], ft[1] + 12, -0.35 * h); };
  // jambes lointaines (plus sombres), queue
  leg(160, DARK); leg(405, DARK);
  const sw = tail * 24; g.strokeStyle = INK; g.lineWidth = 46; g.beginPath(); g.moveTo(112, 660); g.bezierCurveTo(60 - sw, 690, 40 - sw, 760, 62 - sw * 1.4, 870); g.stroke();
  g.strokeStyle = MANE; g.lineWidth = 32; g.beginPath(); g.moveTo(112, 660); g.bezierCurveTo(60 - sw, 690, 40 - sw, 760, 62 - sw * 1.4, 870); g.stroke();
  // encolure et tête (pivot à la base du cou)
  g.save(); g.translate(430, 660); g.rotate(nod * 0.07); g.translate(-430, -660);
  g.fillStyle = COAT; g.strokeStyle = INK; g.lineWidth = 12;
  g.beginPath(); g.moveTo(380, 690); g.quadraticCurveTo(400, 560, 480, 460); g.lineTo(560, 480); g.quadraticCurveTo(540, 600, 520, 720); g.closePath(); g.fill(); g.stroke();
  // crinière
  g.fillStyle = MANE; g.beginPath(); g.moveTo(480, 456); for (let i = 0; i < 6; i++) { const t = i / 5; g.lineTo(480 - t * 78 - 14, 456 + t * 190); g.lineTo(480 - t * 78 + 6, 456 + t * 190 + 24); } g.lineTo(440, 640); g.lineTo(486, 520); g.closePath(); g.fill(); g.stroke();
  // oreille
  g.fillStyle = COAT; g.beginPath(); g.moveTo(496, 462 - ear * 6); g.lineTo(512, 400 - ear * 12); g.lineTo(538, 466); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#e8a8a0'; g.beginPath(); g.moveTo(508, 452); g.lineTo(515, 418 - ear * 10); g.lineTo(526, 456); g.closePath(); g.fill();
  // tête
  g.save(); g.translate(548, 548); g.rotate(1.02); g.fillStyle = COAT; g.beginPath(); g.ellipse(0, 0, 92, 44, 0, 0, 6.283); g.fill(); g.stroke();
  g.fillStyle = '#f6f1e4'; g.beginPath(); g.ellipse(6, 0, 70, 10, 0, 0, 6.283); g.fill();                  // liste blanche
  g.fillStyle = '#d89a78'; g.beginPath(); g.ellipse(76, 4, 22, 30, 0, 0, 6.283); g.fill(); g.stroke();       // museau
  g.restore();
  // harnais : bride rouge, muserolle, anneau doré
  g.strokeStyle = INK; g.lineWidth = 24; g.beginPath(); g.moveTo(500, 500); g.lineTo(556, 600); g.moveTo(580, 585); g.lineTo(596, 620); g.stroke();
  g.strokeStyle = '#c8302c'; g.lineWidth = 12; g.beginPath(); g.moveTo(500, 500); g.lineTo(556, 600); g.moveTo(580, 585); g.lineTo(596, 620); g.stroke();
  g.fillStyle = '#e8b830'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.arc(556, 600, 9, 0, 6.283); g.fill(); g.stroke();
  // œil
  const ex = 548 + look * 5, ey = 534; g.fillStyle = '#ffffff'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.ellipse(ex, ey, 17, 14 * (1 - blink * 0.85), 0, 0, 6.283); g.fill(); g.stroke();
  if (blink < 0.6) { g.fillStyle = INK; g.beginPath(); g.arc(ex + 4 + look * 6, ey + 1, 8, 0, 6.283); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(ex + 7 + look * 6, ey - 3, 3, 0, 6.283); g.fill(); }
  g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.moveTo(ex - 22, ey - 22); g.quadraticCurveTo(ex, ey - 32, ex + 20, ey - 20); g.stroke();   // sourcil
  g.fillStyle = INK; g.beginPath(); g.ellipse(598, 604, 5, 8, 0.4, 0, 6.283); g.fill();                  // narine
  g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(574, 636); g.quadraticCurveTo(588 + mouth * 4, 640 + mouth * 8, 604, 628); g.stroke();   // bouche
  g.restore();
  // corps
  g.fillStyle = COAT; g.strokeStyle = INK; g.lineWidth = 12; g.beginPath(); g.ellipse(300, 715, 205, 100, 0, 0, 6.283); g.fill(); g.stroke();
  g.fillStyle = 'rgba(255,220,170,0.25)'; g.beginPath(); g.ellipse(310, 680, 150, 40, 0, 0, 6.283); g.fill();
  g.fillStyle = 'rgba(80,30,10,0.2)'; g.beginPath(); g.ellipse(300, 780, 170, 28, 0, 0, 6.283); g.fill();
  // couverture rouge à liseré doré, sangle, collier
  g.fillStyle = '#c8302c'; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.moveTo(240, 620); g.lineTo(350, 618); g.lineTo(356, 740); g.lineTo(236, 742); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = '#e8b830'; g.lineWidth = 7; g.strokeRect(250, 632, 92, 98);
  g.strokeStyle = INK; g.lineWidth = 22; g.beginPath(); g.moveTo(296, 618); g.quadraticCurveTo(310, 740, 296, 810); g.stroke(); g.strokeStyle = '#8a3a1c'; g.lineWidth = 9; g.beginPath(); g.moveTo(296, 618); g.quadraticCurveTo(310, 740, 296, 810); g.stroke();
  g.strokeStyle = INK; g.lineWidth = 26; g.beginPath(); g.moveTo(420, 640); g.quadraticCurveTo(450, 700, 440, 760); g.stroke(); g.strokeStyle = '#c8302c'; g.lineWidth = 12; g.beginPath(); g.moveTo(420, 640); g.quadraticCurveTo(450, 700, 440, 760); g.stroke();
  // jambes proches : l'arrière, l'avant qui frappe
  leg(212, COAT); leg(452, COAT, lift);
  g.restore();
};

// ---------- cartes : compteur, bulles, tampon, flèches ----------
const cloud = (g, cx, cy, rx, ry) => { g.beginPath(); for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283; g.moveTo(cx + Math.cos(a) * rx * 0.78 + ry * 0.4, cy + Math.sin(a) * ry * 0.78); g.arc(cx + Math.cos(a) * rx * 0.78, cy + Math.sin(a) * ry * 0.78, ry * 0.46, 0, 6.283); } g.moveTo(cx + rx * 0.6, cy); g.ellipse(cx, cy, rx * 0.8, ry * 0.8, 0, 0, 6.283); };
const popK = (k) => 0.4 + 0.6 * E.back(clamp(k));
const counterCard = (p, n, st, k) => { const g = p.g; g.save(); const s = popK(k); g.translate(300, 520); g.scale(s, s); g.translate(-300, -520); g.lineJoin = 'round';
  const col = st === 'bad' ? '#d6302c' : st === 'ok' ? '#2f9a5a' : INK;
  g.fillStyle = '#ffffff'; g.strokeStyle = INK; g.lineWidth = 14; g.beginPath(); g.roundRect(135, 430, 330, 200, 36); g.fill(); g.stroke();
  g.strokeStyle = col; g.lineWidth = 8; g.beginPath(); g.roundRect(150, 445, 300, 170, 26); g.stroke();
  g.fillStyle = col; g.font = '900 150px Montserrat, "DejaVu Sans", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), 300, 534);
  if (st === 'bad') { g.strokeStyle = '#d6302c'; g.lineWidth = 22; g.lineCap = 'round'; g.beginPath(); g.moveTo(410, 400); g.lineTo(480, 470); g.moveTo(480, 400); g.lineTo(410, 470); g.stroke(); }
  if (st === 'ok') { g.strokeStyle = '#2f9a5a'; g.lineWidth = 24; g.lineCap = 'round'; g.beginPath(); g.moveTo(400, 440); g.lineTo(430, 475); g.lineTo(490, 395); g.stroke(); }
  g.restore(); };
const bubbleBase = (g, k, cx, cy, rx, ry) => { const s = popK(k); g.translate(cx, cy); g.scale(s, s); g.translate(-cx, -cy); g.lineJoin = 'round';
  g.fillStyle = '#ffffff'; g.strokeStyle = INK; g.lineWidth = 12; cloud(g, cx, cy, rx, ry); g.fill(); g.stroke(); cloud(g, cx, cy, rx, ry); g.fill();
  for (const [x, y, r] of [[cx - rx * 0.5, cy + ry + 40, 22], [cx - rx * 0.62, cy + ry + 92, 13]]) { g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fillStyle = '#fff'; g.fill(); g.stroke(); } };
const questionBubble = (p, k) => { const g = p.g; g.save(); bubbleBase(g, k, 300, 450, 190, 130); g.fillStyle = '#271925'; g.font = '900 210px Montserrat, "DejaVu Sans", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', 300, 465); g.restore(); };
const crossBubble = (p, k) => { const g = p.g; g.save(); bubbleBase(g, k, 300, 450, 210, 130); g.fillStyle = INK; g.font = '900 120px Montserrat, "DejaVu Sans", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('3 × 7', 300, 462);
  g.strokeStyle = '#d6302c'; g.lineWidth = 22; g.lineCap = 'round'; g.beginPath(); g.moveTo(170, 370); g.lineTo(430, 540); g.moveTo(430, 370); g.lineTo(170, 540); g.stroke(); g.restore(); };
const hotCold = (p, k) => { const g = p.g; g.save(); bubbleBase(g, k, 300, 450, 250, 150); g.lineCap = 'round';
  g.strokeStyle = '#2f7ae0'; g.lineWidth = 9; for (let i = 0; i < 3; i++) { const a = (i * Math.PI) / 3; g.beginPath(); g.moveTo(200 - Math.cos(a) * 52, 430 - Math.sin(a) * 52); g.lineTo(200 + Math.cos(a) * 52, 430 + Math.sin(a) * 52); g.stroke(); }
  g.fillStyle = '#2f7ae0'; g.font = '900 38px Montserrat, "DejaVu Sans", sans-serif'; g.textAlign = 'center'; g.fillText('FROID', 200, 520);
  g.fillStyle = '#e8483a'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(400, 372); g.bezierCurveTo(446, 420, 462, 450, 440, 480); g.bezierCurveTo(430, 500, 370, 500, 360, 470); g.bezierCurveTo(354, 440, 380, 430, 388, 400); g.bezierCurveTo(398, 420, 404, 420, 400, 372); g.fill(); g.stroke();
  g.fillStyle = '#ffd23a'; g.beginPath(); g.moveTo(402, 430); g.bezierCurveTo(424, 450, 426, 470, 412, 482); g.bezierCurveTo(396, 490, 380, 478, 384, 462); g.bezierCurveTo(386, 450, 398, 446, 402, 430); g.fill();
  g.fillStyle = '#e8483a'; g.font = '900 38px Montserrat, "DejaVu Sans", sans-serif'; g.fillText('CHAUD', 400, 530); g.restore(); };
const stampCard = (p, k) => { const g = p.g; g.save(); const s = 1.5 - 0.5 * E.easeOut(clamp(k * 1.6)); g.translate(300, 520); g.rotate(-0.16); g.scale(s, s); g.globalAlpha = clamp(k * 5);
  g.strokeStyle = '#d6302c'; g.lineWidth = 14; g.lineJoin = 'round'; g.fillStyle = 'rgba(255,255,255,0.88)'; g.beginPath(); g.roundRect(-250, -120, 500, 240, 26); g.fill(); g.stroke();
  g.fillStyle = '#d6302c'; g.font = '900 100px Montserrat, "DejaVu Sans", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('AUCUNE', 0, -42); g.fillText('RUSE', 0, 56); g.restore(); };
// flèche jaune (sens ang en degrés, 0 = vers la droite) qui pousse en grandissant
const arrowCard = (p, k, ang, col = '#ffd23a') => { const g = p.g; g.save(); g.translate(300, 520); g.rotate((ang * Math.PI) / 180); const L = 120 + 120 * E.back(clamp(k)); g.lineJoin = 'round'; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-L, -34); g.lineTo(L - 70, -34); g.lineTo(L - 70, -82); g.lineTo(L + 40, 0); g.lineTo(L - 70, 82); g.lineTo(L - 70, 34); g.lineTo(-L, 34); g.closePath(); g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 12; g.fill(); g.stroke(); g.restore(); };
const gazeCard = (p, k) => { const g = p.g; g.save(); g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 26; g.setLineDash([2, 52]); const x1 = 40 + 480 * E.smooth(clamp(k)); g.beginPath(); g.moveTo(40, 520); g.lineTo(x1, 520); g.stroke();
  g.strokeStyle = '#ffd23a'; g.lineWidth = 16; g.beginPath(); g.moveTo(40, 520); g.lineTo(x1, 520); g.stroke(); g.setLineDash([]); if (k > 0.8) { g.fillStyle = '#ffd23a'; g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.moveTo(580, 520); g.lineTo(520, 480); g.lineTo(520, 560); g.closePath(); g.fill(); g.stroke(); } g.restore(); };

export const actorsAt = (f, T) => {
  const out = [], id = shotAt(f).id;
  const push = (...a) => out.push(R_(T, ...a));
  const sav = SAV(f);
  // ----- Hans (carte de cheval) -----
  const lift = stampAt(f), moving = lift > 0 || stampAt(f - 3) > 0;
  const wild = inR(f, 1118, 1195), calmHorse = !moving;
  const nodv = wild ? Math.round(Math.sin(f * 0.9) * 2) / 2 : moving ? ((f >> 2) & 1) * 0.5 : inR(f, 208, 266) ? Math.round(Math.sin(f * 0.2) * 2) / 2 : 0;
  const hs = { lift, nod: nodv, blink: blinkAt(f, 5) > 0.4 ? 1 : 0, tail: Math.round(Math.sin(f * 0.13) * 2) / 2, ear: wild ? 1 : (f >> 4) & 1 ? 1 : 0, mouth: wild ? 1 : 0, look: inR(f, 1245, 1528) ? 1 : inR(f, 1118, 1195) ? Math.round(Math.sin(f * 0.5)) : 0 };
  void calmHorse;
  out.push({ key: 'hans' + JSON.stringify(hs), draw: (p) => drawHorse(p, hs), x: H[0], y: 0, z: H[2], s: HS, order: 2, ...(wild ? tremble(f, 0.006, 1) : {}) });
  // ----- le professeur -----
  { let ex = 'proud', L = 'hip', R = 'hip', look = 0.6, o = {};
    if (f < 162) { ex = 'proud'; R = 'reach'; }
    else if (f < 208) { ex = 'proud'; L = 'hip'; R = 'show'; }
    else if (f < 266) { ex = 'smile'; L = 'hip'; R = 'reach'; }
    else if (f < 302) { ex = 'proud'; L = 'hip'; R = 'point'; look = -0.6; }
    else if (f < 488) { ex = 'proud'; R = 'hip'; look = 0.2; }
    else if (f < 598) { ex = 'shock'; L = 'up'; R = 'up'; }
    else if (f < 636) { ex = 'shock'; L = 'up'; R = 'up'; o = tremble(f, 0.006, 3); }
    else if (f < 782) { ex = 'stubborn'; L = 'cross'; R = 'cross'; }
    else if (f < 1118) { ex = 'stubborn'; L = 'cross'; R = 'cross'; look = 0; }
    else if (f < 1195) { ex = 'shock'; L = 'head'; R = 'head'; }
    else if (f < 1654) { ex = 'stubborn'; L = 'cross'; R = 'cross'; }
    else if (f < 1701) { ex = 'stubborn'; L = 'cross'; R = 'cross'; look = -0.8; }
    else { ex = 'stubborn'; L = 'cross'; R = 'cross'; look = 0.9; }
    push('prof', life(f, 3, { expr: ex, L, R, look }), P, { s: 1.0, ...o }); }
  // ----- le savant (le moqueur) -----
  { let ex = 'smug', L = 'hip', R = 'hip', look = -0.7, o = {}, hold = {}; const walking = inR(f, 575, 600) || inR(f, 640, 672);
    const leanK = (a, b) => sm(f, a, b);
    if (f < 266) { ex = 'smug'; L = 'cross'; R = 'hip'; }
    else if (f < 345) { ex = 'squint'; L = 'chin'; R = 'hip'; o = { tilt: q(5 * leanK(300, 342), 0), dy: 0 }; if (f >= 355) o = {}; }
    else if (f < 401) { ex = f < 358 ? 'shock' : 'smug'; L = 'cross'; R = 'hip'; o = f >= 354 ? hop(f, 354, 0.05, 6) : { tilt: q(5 * leanK(300, 342), 0) }; }
    else if (f < 440) { ex = 'sly'; L = 'hip'; R = 'show'; hold = { holdR: 'watch' }; look = 0; }
    else if (f < 488) { ex = f < 462 ? 'smug' : 'laugh'; L = 'belly'; R = 'show'; hold = { holdR: 'watch' }; look = 0; }
    else if (f < 546) { ex = 'determined'; L = 'reach'; R = 'reach'; }
    else if (f < 566) { ex = 'determined'; L = 'hip'; R = 'hip'; }
    else if (f < 598) { ex = 'squint'; L = 'reach'; R = 'tool'; hold = { holdR: 'tool' }; look = -0.9; }
    else if (f < 636) { ex = 'squint'; L = 'reach'; R = 'reach'; look = 0.8; }
    else if (f < 671) { ex = 'pained'; L = 'shrug'; R = 'shrug'; look = 0; }
    else if (f < 782) { ex = f < 732 ? 'smug' : 'nervous'; L = 'cross'; R = 'cross'; look = -0.6; }
    else if (f < 852) { ex = f < 800 ? 'squint' : 'shock'; L = 'hip'; R = 'show'; hold = { holdR: 'paper' }; look = 0; o = f >= 820 ? tremble(f, 0.01, 4) : {}; }
    else if (f < 955) { ex = f < 876 ? 'laugh' : f < 892 ? 'nervous' : 'stern'; L = 'hip'; R = 'hip'; look = 0; }
    else if (f < 1118) { ex = 'stern'; L = 'cross'; R = 'cross'; look = 0.8; }
    else if (f < 1195) { ex = 'shock'; L = 'head'; R = 'head'; look = -0.6; }
    else if (f < 1293) { ex = 'squint'; L = 'chin'; R = 'hip'; look = -0.9; }
    else if (f < 1410) { ex = 'squint'; L = 'cross'; R = 'hip'; look = -0.9; o = { tilt: q(5 * leanK(1338, 1400), 0) }; }
    else if (f < 1490) { ex = f < 1446 ? 'squint' : 'shock'; L = 'cross'; R = 'hip'; look = -0.9; o = f >= 1444 ? hop(f, 1444, 0.05, 6) : { tilt: 5 }; }
    else if (f < 1654) { ex = 'shock'; L = 'chin'; R = 'hip'; look = -0.9; }
    else if (f < 1773) { ex = 'stern'; L = 'cross'; R = 'cross'; look = 0.5; }
    else if (f < 1810) { ex = 'laugh'; L = 'belly'; R = 'show'; hold = { holdR: 'watch' }; look = 0; }
    else { ex = f < 1832 ? 'squint' : 'shock'; L = 'cross'; R = 'hip'; look = -0.9; o = f >= 1832 ? hop(f, 1832, 0.05, 6) : { tilt: q(5 * leanK(1812, 1830), 0) }; }
    push('savant', life(f, 7, { expr: ex, L, R, look, ...(walking ? { step: (f * 0.05) % 1 } : {}), ...hold }), sav, { s: 1.05, ...o }); }
  // ----- second savant (écurie) -----
  if (f >= 488 && f < 700) push('savant2', life(f, 11, { expr: f < 546 ? 'determined' : 'squint', L: 'reach', R: ((f >> 3) & 1) ? 'reach' : 'lift', look: 0.3 }), S2, { s: 1.0 });
  // ----- le psychologue -----
  if (f >= 940) { const px = psyX(f); let ex = 'determined', L = 'hip', R = 'hip', look = -0.6, hold = {};
    if (f < 985) { ex = 'smile'; }
    else if (f < 1032) { ex = 'smile'; L = 'up'; R = 'hip'; }
    else if (f < 1118) { ex = 'sly'; L = 'hip'; R = 'show'; hold = { holdR: 'paper' }; look = -0.2; }
    else if (f < 1195) { ex = 'smile'; L = 'cross'; R = 'cross'; }
    else if (f < 1654) { ex = 'determined'; L = 'hip'; R = 'hip'; }
    else if (f < 1773) { ex = f < 1730 ? 'proud' : 'grin'; L = 'hip'; R = 'show'; look = -0.6; hold = { holdR: 'paper' }; }
    else { ex = 'smile'; L = 'cross'; R = 'cross'; }
    push('psy', life(f, 13, { expr: ex, L, R, look, ...(f < 985 ? { step: (f * 0.05) % 1 } : {}), ...hold }), [px, 0, Y0[2]], { s: 1.0 }); }
  // ----- l'inconnu qui pose la question -----
  if (f >= 671 && f < 840) push('f4', life(f, 17, { expr: f < 732 ? 'smile' : f < 760 ? 'grin' : 'shock', L: 'hip', R: f < 732 ? 'point' : 'hip', look: -0.9, ...((inR(f, 671, 705) || inR(f, 770, 830)) ? { step: (f * 0.05) % 1 } : {}) }), [strX(f), 0, strZ(f)], { s: 0.98 });
  // ----- la foule -----
  const CR = [[-6.0, -4.3], [-4.9, -5.0], [-3.9, -5.4], [-1.6, -5.5], [-0.6, -5.0], [0.7, -5.2], [1.8, -4.6], [3.2, -4.8], [4.4, -4.4], [5.4, -4.9], [-5.4, -3.3], [6.1, -3.6]];
  CR.forEach(([x, z], i) => {
    if (i === 4 && f >= 671 && f < 840) return;
    const k = (f + i * 5) >> 3 & 1;
    let ex = ['smile', 'grin', 'smile', 'laugh'][i % 4], L = 'hip', R = 'hip', o = {};
    if (f < 128) { ex = i % 2 ? 'laugh' : 'grin'; L = k ? 'up' : 'wave'; R = i % 3 ? 'hip' : 'up'; o = { dy: Math.max(0, Math.sin(f * 0.3 + i)) * 0.03 }; }
    else if (inR(f, 302, 380)) { ex = 'grin'; L = k ? 'up' : 'cross'; R = k ? 'cross' : 'up'; o = { dy: Math.max(0, Math.sin(f * 0.35 + i)) * 0.04 }; }
    else if (inR(f, 1118, 1195)) { ex = 'shock'; L = 'head'; R = 'head'; o = tremble(f, 0.006, i); }
    else if (inR(f, 1490, 1528)) { ex = 'laugh'; L = 'up'; R = 'up'; }
    else if (inR(f, 782, 955)) { ex = 'shock'; L = 'hip'; R = 'cross'; }
    else if (f >= 1701 && f < 1773) { ex = 'grin'; L = 'point'; R = 'hip'; }
    push('f' + i, life(f, 20 + i, { expr: ex, L, R, look: 0.2 + (i % 3) * 0.2 }), [x, 0, z], { s: 0.97, ...o });
  });
  return out;
};

export const fxAt = (f, T) => {
  const out = [];
  // compteur de coups, au-dessus de la croupe de Hans
  const n = countAt(f);
  if (n >= 0) { const st = inR(f, 1118, 1195) ? 'bad' : (n === 21 && (inR(f, 345, 392) || inR(f, 1446, 1528))) ? 'ok' : null, a = f < 1118 ? (f < 732 ? 302 : 732) : f < 1293 ? 1118 : 1293;
    const key = 'cnt' + n + (st || '');
    out.push(FX_(key, (p) => counterCard(p, n, st, 1), [H[0] - 0.15, 3.0, H[2] + 0.2], 0.62)); void a; }
  // le plant : rien à l'image. Explication : bulles et flèches
  if (inR(f, 1195, 1245)) out.push(FX_('cross' + (f >> 3), (p) => crossBubble(p, ramp(f, 1197, 1215)), [HEAD[0] + 0.2, 3.3, HEAD[2]], 0.78));
  if (inR(f, 1032, 1118)) out.push(FX_('qb' + (f >> 3), (p) => questionBubble(p, ramp(f, 1034, 1050)), [Y0[0] - 0.3, 3.55, Y0[2]], 0.7));
  if (inR(f, 1245, 1293)) out.push(FX_('gz' + (f >> 2), (p) => gazeCard(p, ramp(f, 1250, 1275)), [1.75, 1.95, H[2] + 0.1], 1.0));
  if (inR(f, 1338, 1400)) out.push(FX_('lean' + (f >> 3), (p) => arrowCard(p, ramp(f, 1342, 1362), 30), [S0[0] - 0.95, 1.75, S0[2] + 0.2], 0.42));
  if (inR(f, 1444, 1490)) out.push(FX_('jolt' + (f >> 2), (p) => arrowCard(p, ramp(f, 1444, 1452), -90, '#2f9ae0'), [S0[0] - 0.05, 3.55, S0[2] + 0.2], 0.4));
  if (inR(f, 1528, 1588)) out.push(FX_('hc' + (f >> 3), (p) => hotCold(p, ramp(f, 1530, 1550)), [S0[0] - 0.1, 3.7, S0[2]], 0.95));
  if (inR(f, 1588, 1654)) out.push(FX_('gz2' + (f >> 2), (p) => gazeCard(p, ramp(f, 1592, 1620)), [1.75, 1.95, H[2] + 0.1], 1.0));
  if (inR(f, 800, 852)) out.push(FX_('stamp' + (f >> 2), (p) => stampCard(p, ramp(f, 812, 826)), [SAV(f)[0] + 0.3, 1.2, SAV(f)[2] + 0.9], 0.62));
  return out;
};
