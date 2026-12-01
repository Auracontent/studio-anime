// « Les carnets de Marie Curie » : 69,7 s, 30 fps, 2090 images. Cadres calés sur phrases.json / words.json (whisper).
// Lieux : bibliothèque (x = 0 : accroche, moqueur, explication, résultat, boucle), hangar de la rue Lhomond (x = 100).
// Héros : Marie Curie (robe sombre, chignon, tablier). Secondaires : Pierre (barbe, veste brune), le visiteur moqueur (veste orange, lunettes).
// Objet clé : le carnet ouvert dans sa boîte de plomb (page qui se tourne), tubes et grains de radium, compteur Geiger.
import { M as E, frameOn, frameTwo, clamp, lerp, ramp, idle, blinkAt, q, calm, shake, tremble, transition, crane, fgCard, posesAt } from '../motion.js';
import { mood, blendMood, beatMood } from '../moods.js';
import { NB, GEI, TUBES, DISH, HX } from './world.js';
export const FPS = 30, TOTAL = 2090, DECK = 0;
export const BEATS = [['accroche', 0], ['decor', 107], ['moqueur', 322], ['montees', 497], ['explication', 1274], ['resultat', 1769]];
const LOC = [[0, 'biblio'], [209, 'hangar'], [322, 'biblio'], [419, 'hangar'], [734, 'biblio'], [810, 'hangar'], [1186, 'biblio'], [1547, 'hangar'], [1640, 'biblio']];
const locAt = (f) => LOC.reduce((a, [k, n]) => (f >= k ? n : a), 'biblio');
export const SHOTS = [
  ['hook', 0], ['signe', 47], ['boite', 107], ['marie', 209], ['ricane', 322], ['replique', 369], ['silence', 419], ['hangar', 497], ['purifie', 580], ['grains', 683],
  ['rit', 734], ['soir', 810], ['tubes', 854], ['lueur', 899], ['pierre', 993], ['brule', 1085], ['hausse', 1186], ['voit', 1274], ['rayons', 1310], ['demi', 1442],
  ['poussieres', 1547], ['papier', 1640], ['sable', 1687], ['signe2', 1769], ['gants', 1811], ['couvercle', 1830], ['touche', 1891], ['compteur', 1937], ['choc', 1975], ['boucle', 2004],
].map(([id, a], i, arr) => ({ id, a, b: (arr[i + 1]?.[1] ?? TOTAL) - 1 }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

// ---------- lumière : jour chaud (accroche, décor, moqueur), lampe / nuit au hangar, bleu (Tu vois), doré (résultat) ----------
export const lightFor = (S, f) => {
  const l = locAt(f), base = beatMood(BEATS, f, TOTAL, { montees: ['jour', 'soir'] });
  if (l === 'hangar') {
    const id = shotAt(f).id, night = ['soir', 'tubes', 'lueur', 'pierre', 'brule', 'poussieres'].includes(id);
    const m = night ? mood('nuit') : mood('lampe');
    const a = shotAt(f).a, t = ramp(f, a, a + 8);
    return t < 1 ? blendMood(base, m, t) : m;
  }
  return base;
};

// ---------- positions ----------
const VIS = [1.55, 0, -0.8];
const MAR_C = [HX + 0.3, 0, -2.1], MAR_ST = [HX + 0.75, 0, -2.4], MAR_T = [HX - 1.1, 0, -2.3], MAR_SP = [HX - 0.6, 0, -2.2];
const PIE = [HX - 1.6, 0, -2.1], PIE_T = [HX - 3.5, 0, -2.3];
const LEAD = [NB[0], NB[1], NB[2]];

// ---------- monde ----------
const pageAt = (f0, f, per = 56, fl = 30) => E.smooth(ramp((f - f0) % per, 0, fl));
export const worldAt = (f) => {
  const S = shotAt(f), W = {};
  W.lampes = 1;
  // couvercle : ouvert à l'accroche, se referme sur « rangé », ouvert pendant l'explication, fermé, puis soulevé par le visiteur
  W.lid = f < 112 ? 1 : f < 150 ? 1 - E.smooth(ramp(f, 112, 150)) : f < 1274 ? 0 : f < 1769 ? E.smooth(ramp(f, 1274, 1300)) : f < 1830 ? 0 : E.smooth(ramp(f, 1830, 1872));
  // page qui se tourne : accroche, explication, touche, boucle
  if (S.id === 'hook' || S.id === 'boucle') W.page = pageAt(0, f);
  else if (S.id === 'touche') W.page = E.smooth(ramp(f, 1905, 1930));
  else if (f >= 1274 && f < 1769) W.page = 0;
  else W.page = 0;
  if (f < 107) W.lampes = 1;
  W.geiger = f < 1830 ? 0.04 : f < 1891 ? 0.04 + 0.3 * ramp(f, 1850, 1890) : f < 1937 ? 0.3 + 0.2 * ramp(f, 1891, 1936) : 0.9 + 0.1 * Math.sin(f * 1.7);
  // hangar : tubes et grains lumineux
  const night = ['soir', 'tubes', 'lueur', 'pierre', 'brule', 'poussieres'].includes(S.id);
  W.tubes = S.id === 'lueur' ? 1 : night ? 0.8 : 0.35;
  W.dishGlow = S.id === 'grains' ? 1 : 0.4;
  if (locAt(f) === 'hangar') W.lampes = night ? 0.35 : 1;
  // rayons (Tu vois) : un grain lumineux au-dessus du carnet
  if (S.id === 'voit') W.rays = [LEAD[0], LEAD[1] + 0.25, LEAD[2], 0.15 + 0.35 * ramp(f, 1274, 1300), 0.8];
  else if (S.id === 'rayons') W.rays = [LEAD[0], LEAD[1] + 0.3, LEAD[2], 0.5, 1.4];
  else if (S.id === 'demi') W.rays = [LEAD[0] - 0.7, LEAD[1] + 0.35, LEAD[2], 0.25 - 0.1 * ramp(f, 1470, 1520), 0.6];
  if (S.id === 'demi') W.disc = [LEAD[0] + 0.1, LEAD[1] + 0.8, LEAD[2] + 0.3, 0.85, ramp(f, 1475, 1500)];
  // poussières : sur Marie (hangar), puis sur la page
  if (S.id === 'poussieres') W.specks = Array.from({ length: 28 }, (_, i) => {
    const t = E.smooth(ramp(f, 1550 + i * 2, 1582 + i * 2)), tx = MAR_SP[0] + ((i * 7) % 11 - 5) * 0.08, ty = 0.75 + ((i * 5) % 9) * 0.1, tz = MAR_SP[2] + 0.45;
    return [tx, lerp(ty + 1.2, ty, t), tz, 2.5];
  });
  if (S.id === 'papier' || S.id === 'sable') W.specks = Array.from({ length: 28 }, (_, i) => {
    const st = S.id === 'papier' ? 1642 + i * 1.3 : 1690 + i * 2.2, t = E.smooth(ramp(f, st, st + 26));
    const tx = LEAD[0] + ((i * 13) % 17 - 8) * 0.045, tz = LEAD[2] + ((i * 7) % 9 - 4) * 0.05;
    return [tx, lerp(LEAD[1] + 0.9, LEAD[1] + 0.118, t), tz, S.id === 'sable' ? 1.4 : 1];
  });
  return W;
};

// ---------- caméras ----------
const FA = (at, o = {}) => frameOn(at, { s: 1, ...o });
// accroche : le carnet plein cadre, la page se tourne ; objet = au moins la moitié du cadre
const HOOK = { pos: [LEAD[0] + 0.05, LEAD[1] + 1.05, LEAD[2] + 0.75], look: [LEAD[0] - 0.02, LEAD[1] + 0.1, LEAD[2] - 0.02], fov: 38, dist: 1.3 };
const CAMS = [
  { f: 0, ...HOOK, creep: 0.0022 },                                                                                      // accroche : le carnet bouge déjà
  { f: 47, ...FA(VIS, { headW: 0.34, yaw: -10, low: 6 }), cut: true },                                                     // il lit la décharge
  { f: 107, pos: [-1.6, 1.5, 0.2], look: [LEAD[0] + 0.1, 0.9, LEAD[2]], fov: 44, dist: 3.0 },                           // la boîte de plomb se referme
  { f: 150, pos: [LEAD[0] + 2.4, 3.0, 3.4], look: [-0.2, 1.0, -1.5], fov: 50, dist: 5.6, move: 40 },                       // toute la bibliothèque (une fois)
  { f: 209, ...FA(MAR_C, { headW: 0.34, yaw: 6, low: 4 }), cut: true }, // Marie, le carnet à la main
  { f: 322, ...FA(VIS, { headW: 0.34, yaw: -8, low: 10 }), cut: true }, // il ricane (contre-plongée)
  { f: 369, ...FA(VIS, { headW: 0.5, yaw: -8, low: 12, dutch: 3 }), move: 10, punch: [398] },                          // « vieux papier » : très gros plan
  { f: 419, ...FA(MAR_C, { headW: 0.38, yaw: 6, low: 4 }), cut: true }, // elle ne répond pas
  { f: 497, pos: [HX + 5.2, 3.2, 3.8], look: [HX + 0.2, 1.1, -2.6], fov: 46, dist: 7.2, cut: true }, // le hangar
  { f: 540, pos: [HX + 1.2, 1.5, 2.2], look: [HX + 1.0, 1.1, -2.8], fov: 44, dist: 5.2, move: 40 },
  { f: 580, ...FA(MAR_ST, { headW: 0.3, yaw: -14, low: 8 }), move: 10 },                                                 // elle remue le chaudron
  { f: 650, pos: [HX + 1.0, 1.0, -0.6], look: [HX + 1.6, 1.25, -3.2], fov: 42, dist: 2.9, move: 20 },                   // la vapeur, le chaudron
  { f: 683, pos: [DISH[0] - 0.1, DISH[1] + 0.6, DISH[2] + 1.0], look: [DISH[0], DISH[1] + 0.03, DISH[2]], fov: 30, dist: 1.2, move: 14 },   // quelques grains
  { f: 734, ...FA(VIS, { headW: 0.4, yaw: -10, low: 10, dutch: 4 }), punch: [782], cut: true }, // il rit plus fort
  { f: 810, ...frameTwo(MAR_T, PIE_T, { headW: 0.2, yaw: 10, low: 2 }), cut: true }, // le soir
  { f: 854, ...frameTwo(MAR_T, PIE_T, { headW: 0.2, yaw: -12, low: 0 }), move: 12 },                                      // le couple devant les tubes
  { f: 899, pos: [TUBES[0] + 0.05, TUBES[1] + 0.3, TUBES[2] + 1.2], look: [TUBES[0], TUBES[1] + 0.15, TUBES[2]], fov: 34, dist: 1.25, move: 14 },   // les tubes brillent
  { f: 993, ...FA(PIE, { headW: 0.36, yaw: 6, low: 4 }) },                                                    // Pierre glisse le tube dans son gilet
  { f: 1085, ...FA(PIE, { headW: 0.5, yaw: 0, low: 0, dutch: 4 }), move: 8, punch: [1090] },                           // sa peau brûle
  { f: 1186, ...FA(VIS, { headW: 0.36, yaw: -10, low: 10, dutch: 5 }), cut: true }, // « Cent ans, ça passe »
  { f: 1274, pos: [LEAD[0] + 0.2, LEAD[1] + 0.75, LEAD[2] + 1.0], look: [LEAD[0], LEAD[1] + 0.2, LEAD[2]], fov: 38, dist: 1.3, cut: true }, // Tu vois, : on pousse vers le carnet
  { f: 1310, pos: [LEAD[0] + 0.15, LEAD[1] + 0.55, LEAD[2] + 1.3], look: [LEAD[0], LEAD[1] + 0.3, LEAD[2]], fov: 40, dist: 1.5, move: 14 },   // rayons invisibles
  { f: 1442, pos: [LEAD[0] + 0.1, LEAD[1] + 0.7, LEAD[2] + 2.0], look: [LEAD[0] + 0.1, LEAD[1] + 0.65, LEAD[2] + 0.3], fov: 38, dist: 1.7, move: 14 },   // 1 600 ans : le disque
  { f: 1547, ...FA(MAR_SP, { headW: 0.34, yaw: 0, low: 0 }), cut: true }, // les poussières se collent sur elle
  { f: 1640, pos: [LEAD[0] + 0.1, LEAD[1] + 0.8, LEAD[2] + 0.75], look: [LEAD[0], LEAD[1] + 0.1, LEAD[2]], fov: 36, dist: 1.1, cut: true }, // sur le papier
  { f: 1687, pos: [LEAD[0] + 0.12, LEAD[1] + 0.45, LEAD[2] + 0.5], look: [LEAD[0] + 0.05, LEAD[1] + 0.1, LEAD[2]], fov: 34, dist: 0.7, move: 12 },   // comme du sable
  { f: 1769, ...FA(VIS, { headW: 0.36, yaw: -8, low: 4 }), cut: true },                                                  // il signe
  { f: 1811, ...FA(VIS, { headW: 0.4, yaw: -4, low: 2 }), move: 6 },                                                     // il enfile des gants
  { f: 1830, pos: [LEAD[0] + 0.5, LEAD[1] + 0.9, LEAD[2] + 1.6], look: [LEAD[0] + 0.2, LEAD[1] + 0.2, LEAD[2]], fov: 40, dist: 2.0, move: 10 },   // le couvercle se soulève
  { f: 1891, pos: [LEAD[0] + 0.25, LEAD[1] + 0.8, LEAD[2] + 0.9], look: [LEAD[0] + 0.1, LEAD[1] + 0.1, LEAD[2]], fov: 38, dist: 1.2, move: 10 },   // il touche une page
  { f: 1937, pos: [GEI[0] + 0.0, GEI[1] + 0.2, GEI[2] + 1.15], look: [GEI[0] - 0.02, GEI[1] + 0.14, GEI[2] + 0.1], fov: 36, dist: 1.1 },   // le compteur plein cadre
  { f: 1975, ...FA(VIS, { headW: 0.55, yaw: -6, low: 6, dutch: 5 }) },                                        // sa tête
  { f: 2004, ...HOOK, cut: true, creep: 0.0022 },                                                                       // la boucle : le carnet, la page
];
const TR = [{ a: 47, type: 'push' }, { a: 1769, type: 'push' }, { a: 209, type: 'whip', dir: 1 }, { a: 322, type: 'whip', dir: -1 }, { a: 419, type: 'whip', dir: 1 }, { a: 497, type: 'whip', dir: -1 }, { a: 734, type: 'whip', dir: 1 }, { a: 810, type: 'whip', dir: -1 }, { a: 1186, type: 'whip', dir: 1 }, { a: 1274, type: 'push' }, { a: 1547, type: 'whip', dir: 1 }, { a: 1640, type: 'whip', dir: -1 }];
export const camAt = (f) => {
  const T = TR.find((t) => f >= t.a - 6 && f < t.a + 6);
  let c = T ? transition(T.type, calm(CAMS, T.a - 6), calm(CAMS, T.a + 6), f, T.a - 6, 12, { dir: T.dir || 1 }) : calm(CAMS, f);
  c = shake(shake(shake(c, f, 1937, 0.06, 14), f, 1975, 0.07, 10), f, 1085, 0.04, 8);
  const fl = Math.max(f >= 1937 && f < 1945 ? 0.8 * (1 - ramp(f, 1937, 1945)) : 0, f >= 1975 && f < 1981 ? 0.8 * (1 - ramp(f, 1975, 1981)) : 0, f >= 1085 && f < 1090 ? 0.5 * (1 - ramp(f, 1085, 1090)) : 0);
  return fl > 0 ? { ...c, flash: fl } : c;
};
const FGF = { hausse: 'carnet', marie: 'carnet' };
export const dofAt = (f) => { const C = camAt(f), d = C.dist ?? 5, id = shotAt(f).id; return { focus: d, cinf: id === 'hook' || id === 'boucle' ? 1 : (d < 4 ? 3 : d < 8 ? 2 : 0), ...(id === 'hausse' ? { near: 3 } : {}) }; };

// ---------- effets 3D ----------
export const envAt = (f) => {
  const S = shotAt(f), l = locAt(f), o = { motes: l === 'hangar' ? 0.25 : 0.3 };
  if (S.id === 'hangar' || S.id === 'purifie') o.smoke = [{ at: [HX + 1.9, 1.5, -3.3], f0: 497, rate: 6, rise: 1.2 }];
  if (S.id === 'purifie') o.sparks = [{ at: [HX + 1.9, 1.1, -3.2], f0: 580, rate: 6, speed: 1.2 }];
  if (S.id === 'compteur' || S.id === 'choc') o.sparks = [{ at: [GEI[0] + 0.3, GEI[1] + 0.1, GEI[2] + 0.4], f0: 1937, rate: 30, speed: 1.4 }];
  if (S.id === 'couvercle') o.sparks = [{ at: [LEAD[0], LEAD[1] + 0.2, LEAD[2]], f0: 1850, rate: 6, speed: 0.8 }];
  return o;
};

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.marie = { tunic: '#2f3547', dress: '#2f3547', skin: '#f5dcc4', hair: '#6a4a34', mop: 'mop', bun: '#6a4a34', brows: '#5a4030', apron: '#d8d4cc', cuffs: '#e8e4dc', head: 1.02 };
  O.pierre = { tunic: '#8a5a34', skin: '#f0cfae', hair: '#5a4030', mop: 'quiff', beard: '#5a4030', moustache: '#5a4030', brows: '#4a3426', lapels: true, buttons: true, cuffs: '#f4f0e8', stout: true };
  O.visiteur = { tunic: '#f0572a', skin: '#e8b48a', hair: '#2a2a32', mop: 'quiff', glasses: '#271925', brows: '#2a2a32', lapels: true, buttons: true, pattern: 'checks', patternCol: '#c8401a', thin: true, legs: 1.1, belt: true };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), tilt: q(I.tilt, 0), headTilt: q(I.headTilt, 0), ...o }; };
const at_ = (tl, f, d = 'neutral') => tl.reduce((a, [k, e]) => (f >= k ? e : a), d);
const EXV = [[0, 'squint'], [322, 'smug'], [369, 'sly'], [419, 'smug'], [734, 'laugh'], [790, 'laugh'], [820, 'smug'], [1186, 'smug'], [1220, 'sly'], [1769, 'nervous'], [1811, 'nervous'], [1891, 'pained'], [1937, 'nervous'], [1975, 'shock'], [2030, 'dazed']];
const EXM = [[0, 'proud'], [209, 'proud'], [419, 'determined'], [497, 'determined'], [580, 'stern'], [810, 'smile'], [854, 'smile'], [1547, 'squint']];
const EXP = [[0, 'smile'], [810, 'smile'], [993, 'grin'], [1062, 'shock'], [1085, 'pained']];
export const actorsAt = (f, T) => {
  const S = shotAt(f), l = locAt(f), out = [], id = S.id;
  const push = (who, seed, o, pos, ex = {}) => out.push(R_(T, who, life(f, seed, o), pos, ex));
  const camF = camAt(f);
  if (l === 'biblio') {
    if (!['hook', 'voit', 'rayons', 'demi', 'papier', 'sable', 'compteur', 'boucle'].includes(id)) {
      let o = { expr: at_(EXV, f), L: 'hip', R: 'hip', look: -0.7 };
      if (id === 'signe') o = { ...o, R: 'show', holdR: 'paper', L: 'chin', look: -0.4 };
      else if (id === 'boite') o = { ...o, R: 'show', holdR: 'paper', L: 'hip', look: -0.6 };
      else if (id === 'ricane') o = { ...o, L: 'hip', R: 'hip' };
      else if (id === 'replique') o = { ...o, L: 'shrug', R: 'shrug', look: -0.5 };
      else if (id === 'rit') o = { ...o, L: 'belly', R: 'point', look: -0.6 };
      else if (id === 'hausse') o = { ...o, ...posesAt([[1186, 'hip', 'hip'], [1210, 'shrug', 'shrug']], f), look: -0.5 };
      else if (id === 'signe2') o = { ...o, R: 'reach', holdR: 'tool', L: 'hip' };
      else if (id === 'gants') o = { ...o, L: 'show', holdL: 'gantB', R: 'hip', look: 0 };
      else if (id === 'couvercle') o = { ...o, L: 'reach', R: 'reach', look: -0.8 };
      else if (id === 'touche') o = { ...o, R: 'reach', L: 'hip', look: -0.8 };
      else if (id === 'choc') o = { ...o, L: 'head', R: 'head', look: -0.3, wv: q(f * 0.5, 1) };
      push('visiteur', 14, o, id === 'choc' ? [VIS[0] - 0.3, 0, VIS[2] + 0.2] : VIS, { s: 1.0, ...(id === 'choc' ? tremble(f, 0.01, 3) : {}) });
    }
    return out;
  }
  // hangar
  if (['marie', 'silence', 'hangar', 'purifie', 'soir', 'tubes', 'poussieres'].includes(id)) {
    let o = { expr: at_(EXM, f), L: 'hip', R: 'hip', look: 0.2 };
    let pos = MAR_C;
    if (id === 'marie') o = { ...o, R: 'show', holdR: 'carnet', L: 'hip', look: -0.3 };
    else if (id === 'silence') o = { ...o, L: 'hip', R: 'hip', look: 0.7 };
    else if (id === 'hangar' || id === 'purifie') { pos = MAR_ST; o = { ...o, R: 'reach', holdR: 'stick', L: 'hip', look: 0.8, wv: q(f * 0.35, 1) }; }
    else if (id === 'soir') { pos = MAR_T; o = { ...o, L: 'hip', R: 'hip', look: -0.6 }; }
    else if (id === 'tubes') { pos = MAR_T; o = { ...o, L: 'chin', R: 'hip', look: -0.7 }; }
    else if (id === 'poussieres') { pos = MAR_SP; o = { ...o, L: 'show', R: 'show', look: 0, expr: 'squint' }; }
    push('marie', 7, o, pos, { s: 1.0 });
  }
  if (['soir', 'tubes', 'pierre', 'brule'].includes(id)) {
    let o = { expr: at_(EXP, f), L: 'hip', R: 'hip', look: 0.6 };
    let pos = PIE_T;
    if (id === 'pierre') { pos = PIE; o = { ...o, R: f < 1050 ? 'show' : 'belly', holdR: f < 1050 ? 'tube' : undefined, L: 'hip', look: 0.1 }; if (o.holdR === undefined) delete o.holdR; }
    else if (id === 'brule') { pos = PIE; o = { ...o, L: 'belly', R: 'belly', look: 0, expr: 'pained' }; }
    else o = { ...o, L: 'hip', R: 'chin', look: 0.7 };
    push('pierre', 11, o, pos, { s: 1.0, ...(id === 'brule' ? tremble(f, 0.01, 5) : {}) });
  }
  if (FGF[id] && false) out.push(fgCard(camF, T.fgProp(FGF[id], { seed: 2 }), { key: 'fg' + id, side: 1, dist: 1.15, drop: 0.6, s: 0.5 }));
  return out;
};
export const fxAt = () => [];
