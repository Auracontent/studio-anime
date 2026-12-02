// « L'homme qui a percé une montagne » — 72,1 s, 30 fps, 2163 images. Cadres calés sur phrases.json / words.json (whisper).
// Lieux : la falaise et le village de terre (x = 0 : accroche, récit, boucle), la carte vue d'en haut (x = 300), la goutte sur la pierre (x = 600).
// Héros : le paysan au turban moutarde, kurta écru et écharpe rouge brique (même tenue du début à la fin, barbe qui grisonne après dix ans).
// Moqueur : le voisin rond en kurta turquoise et calot blanc. Secondaires : le vieux au châle violet, une foule de villageois.
import { M as E, BODY, frameOn, frameTwo, clamp, lerp, ramp, idle, blinkAt, q, calm, shake, hop, tremble, transition, crane, fgCard, posesAt, crowd, run } from '../motion.js';
import { mood, blendMood, beatMood } from '../moods.js';
import { DROP_AT } from './world.js';
export const FPS = 30, TOTAL = 2163, DECK = 0;
export const BEATS = [['accroche', 0], ['decor', 125], ['moqueur', 659], ['montees', 844], ['explication', 1315], ['resultat', 1638]];
const locAt = (f) => (f >= 209 && f < 389 ? 'map' : f >= 1506 && f < 1638 ? 'drop' : f >= 2038 && f < 2128 ? 'map' : 'A');
export const SHOTS = [
  ['hook', 0], ['reveal', 44], ['seul', 88], ['decor', 125], ['mont', 162], ['hopital', 209], ['tour', 271], ['km', 335], ['jour', 389], ['tombe', 404], ['blessee', 425], ['temps', 466],
  ['marteau', 517], ['attaque', 602], ['ricanent', 659], ['replique', 701], ['neresp', 752], ['frappe', 787],
  ['an', 844], ['rient', 879], ['fou', 935], ['bougera', 955], ['cinq', 1007], ['pluies', 1053], ['dix', 1135], ['intacte', 1176], ['poureux', 1241], ['fou2', 1254],
  ['tuvois', 1315], ['burin', 1323], ['chaque', 1384], ['jamais', 1426], ['cede', 1467], ['goutte', 1506], ['creuse', 1572], ['sauf', 1605],
  ['ans', 1638], ['passage', 1730], ['metres', 1765], ['maison', 1842], ['voisins', 1893], ['silence', 1989], ['trajet', 2038], ['boucle', 2128],
].map(([id, a], i, arr) => ({ id, a, b: (arr[i + 1]?.[1] ?? TOTAL) - 1 }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

// ---------- lumière : jour chaud (accroche, décor) -> froid (la jarre tombe) -> matin (il décide) -> jour (moqueur) -> soir / pluie (montées) -> bleu (Tu vois) -> doré (résultat) ----------
const JOUR = mood('jour'), FROID = mood('froid'), MATIN = mood('matin'), SOIR = mood('soir'), TEMPETE = mood('tempete'), NUIT = mood('nuit');
const haze = (m) => ({ ...m, fogNear: 60, fogFar: 320 });
export const lightFor = (S, f) => haze(lightRaw(f));
const lightRaw = (f) => {
  if (f >= 2128) return blendMood(mood('dore'), JOUR, ramp(f, 2128, 2163));
  if (f >= 389 && f < 602) return f < 517 ? blendMood(JOUR, FROID, ramp(f, 389, 425)) : blendMood(FROID, MATIN, ramp(f, 517, 560));
  if (f >= 844 && f < 1315) return f < 1053 ? blendMood(JOUR, SOIR, ramp(f, 844, 1050)) : f < 1135 ? blendMood(SOIR, TEMPETE, ramp(f, 1053, 1080)) : blendMood(TEMPETE, SOIR, ramp(f, 1135, 1175));
  if (f >= 1384 && f < 1506) return blendMood(mood('explication'), blendMood(MATIN, NUIT, 0.5), 0.5 - 0.5 * Math.cos((f / 44) * Math.PI * 2));   // jours et nuits qui défilent
  return beatMood(BEATS, f, TOTAL, { decor: 'jour', moqueur: 'jour', montees: ['jour', 'soir'], resultat: 'dore' });
};

// ---------- positions ----------
const HP = [-0.95, 0, -7.0], NV = [2.0, 0, -5.4], OLD = [-2.7, 0, -5.2], V3 = [4.0, 0, -6.2];
const TOOL = { x: 0.15, y: 1.3 };
const SLOPE = (f) => 16;                                          // une frappe toutes les 16 images
const hammering = (f) => (f >= 0 && f < 389) || (f >= 602 && f < 1725 && !(f >= 1506 && f < 1638));
const swing = (f) => { const p = (f % 16) / 16; return p < 0.45 ? 1 - (p / 0.45) ** 2 : ((p - 0.45) / 0.55) ** 0.8; };
const digAt = (f) => (f < 602 ? 0.05 : f < 1135 ? lerp(0.05, 0.1, (f - 602) / 533) : f < 1315 ? lerp(0.1, 0.2, (f - 1135) / 180) : f < 1638 ? lerp(0.2, 0.85, E.smooth((f - 1315) / 323)) : 0.9);
const openAt = (f) => ramp(f, 1722, 1762);
const cartAt = (f) => ({ x: 8 + (f - 466) * 0.12, z: -1.2 - (f - 466) * 0.012, yaw: -0.08, spin: (f - 466) * 0.09 });
const NVWALK = (f) => { const t = clamp((f - 1893) / 96); return [0.5, 0, -12 - 20 * t]; };
const OLDWALK = (f) => { const t = clamp((f - 1893) / 96); return [-0.5, 0, -10 - 18 * t]; };
const V3WALK = (f) => { const t = clamp((f - 1893) / 96); return [0.4, 0, -9 - 16 * t]; };

// ---------- effets 3D ----------
export const envAt = (f) => {
  const l = locAt(f), o = { motes: 0.05, wind: [3, 0] };
  if (l !== 'A') return o;
  if (f >= 1053 && f < 1175) o.rain = 0.75 * ramp(f, 1053, 1075) * (1 - ramp(f, 1150, 1175));
  const sp = [];
  for (let k = Math.floor((f - 45) / 16); k <= Math.floor(f / 16); k++) { const h = 16 * k + 7; if (h >= 0 && f - h < 45 && hammering(h) && h !== 0) sp.push({ at: [TOOL.x, TOOL.y, -7.15], f0: h, n: 10, power: 1.0, col: '#fff4d8' }); }
  if (sp.length) o.spray = sp;
  if (f >= 1722 && f < 1800) { o.smoke = [{ at: [0, 1.2, -7.3], f0: 1722, f1: 1775, rate: 2, col: '#e8c898', size: 1.8, rise: 0.8 }]; }
  if (f >= 1745 && f < 2128) o.beams = [{ at: [0, 3, -75], yaw: 0, pitch: 0.02, len: 70, r: 2.4, col: '#ffe6a0', a: 0.45 }];
  return o;
};

// ---------- monde animé ----------
export const worldAt = (f) => {
  const l = locAt(f), W = { wind: 0.6 };
  if (l === 'A') {
    W.dig = digAt(f); W.open = openAt(f);
    const C = camAt(f), close = (C.dist ?? 9) < 3.6;
    if (hammering(f) && f < 1725) W.tool = { x: TOOL.x, y: TOOL.y, swing: swing(f), ham: close };
    else if (f >= 2128) W.tool = { x: -1.28, y: 1.3, z: -9.0, side: 1, swing: 0.3, ham: true };
    if (f >= 404 && f < 440) { const t = (f - 404) / 21; if (t < 1) W.jar = { x: 2.6, y: 6.2 * (1 - t * t) + 0.02, z: -6.0, rx: t * 3, rz: t * 2 }; else W.shards = { x: 2.6, z: -6.0, k: (f - 425) / 12 }; }
    if (f >= 466 && f < 800) W.cart = cartAt(f);
  }
  if (l === 'map') {
    if (f < 389) { const r = f < 271 ? 0 : ramp(f, 275, 335); W.route = r; W.direct = 0; }
    else { W.route = 1; W.direct = ramp(f, 2046, 2100); }
  }
  if (l === 'drop') { const t = ((f - 1506) % 20) / 20, k = f < 1605 ? 0.03 + 0.12 * (f - 1506) / 99 : lerp(0.15, 1, E.smooth((f - 1605) / 33)); W.drop = { k, t: f >= 1605 ? ((f - 1605) % 7) / 7 : t }; }
  return W;
};

// ---------- caméras ----------
const FA = (at, o = {}) => frameOn(at, { s: 1, ...o });
const HX = { head: 1.0, legs: 1.05 };
const HOOK = { pos: [0.75, 1.45, -5.6], look: [0.1, 1.3, -7.4], fov: 40, dist: 2.2 };
const CAMS = [
  { f: 0, ...HOOK },                                                                                                           // accroche : le burin dans la roche, éclats, plein cadre
  { f: 44, pos: [3.4, 2.4, 0.2], look: [-0.2, 2.0, -7.4], fov: 48, dist: 8, move: 40 },                                         // on recule : l'homme minuscule devant la falaise
  { f: 88, ...FA(HP, { headW: 0.36, yaw: 12, low: 6, ...HX }), move: 10 },                                                      // « Tout seul. »
  { f: 125, pos: [18, 6, 14], look: [-6, 2, -2], fov: 52, dist: 24 },                                                // (remplacé par la grue)
  { f: 209, pos: [312, 96, 34], look: [312, 0, -6], fov: 50, dist: 100, cut: true },                                            // la carte : village, montagne, hôpital
  { f: 271, pos: [312, 90, 32], look: [312, 0, -6], fov: 50, dist: 94, move: 12 },
  { f: 335, pos: [312, 84, 30], look: [312, 0, -6], fov: 50, dist: 88, move: 12 },
  { f: 389, ...FA(HP, { headW: 0.4, yaw: 8, low: 4, ...HX }), cut: true },
  { f: 404, ...frameTwo(HP, [2.6, 0, -6.0], { headW: 0.24, yaw: -4, ...HX }), move: 8 },                                         // la jarre tombe
  { f: 425, ...FA(HP, { headW: 0.42, yaw: 6, dutch: 4, ...HX }), move: 6, punch: [440] },
  { f: 466, pos: [-2.2, 1.3, 3.2], look: [12, 1.5, -1.5], fov: 48, dist: 15, move: 14 },                                        // la charrette s'éloigne sur la piste
  { f: 517, ...FA(HP, { headW: 0.4, yaw: 10, low: 8, ...HX }), move: 12 },                                                       // il prend marteau et burin
  { f: 602, ...HOOK, move: 10 },                                                                                                 // il attaque la roche
  { f: 659, ...frameTwo(HP, NV, { headW: 0.24, yaw: -8, low: 6, ...HX }), move: 10 },
  { f: 701, ...FA(NV, { headW: 0.42, yaw: -14, low: 10, head: 1.0 }), move: 8, punch: [725] },                                  // « Tu vas déplacer la montagne avec ça ? »
  { f: 752, ...FA(HP, { headW: 0.4, yaw: 14, low: 4, ...HX }), move: 8 },
  { f: 787, pos: [0.9, 1.5, -5.0], look: [0.0, 1.3, -7.4], fov: 40, dist: 2.6, move: 10 },
  { f: 844, ...FA(HP, { headW: 0.34, yaw: -10, low: 6, ...HX }), cut: true },
  { f: 879, ...FA(NV, { headW: 0.3, yaw: -6, low: 8, dutch: 3 }), cut: true },
  { f: 935, ...FA(NV, { headW: 0.62, yaw: -6, low: 4, frameY: 0.42 }), move: 6, punch: [945] },                                  // très gros plan : « Tu es fou ! »
  { f: 955, pos: [2.4, 1.2, -1.6], look: [0, 3.4, -7.5], fov: 54, dist: 7, move: 14 },                                          // la falaise écrase l'homme
  { f: 1007, ...FA(HP, { headW: 0.36, yaw: 12, low: 6, ...HX }), cut: true },
  { f: 1053, ...FA(NV, { headW: 0.38, yaw: -10, low: 8 }), move: 8 },
  { f: 1135, ...HOOK, cut: true },                                                                                               // même cadre qu'à l'ouverture : la roche est à peine entamée
  { f: 1176, pos: [0.8, 2.6, 2.8], look: [0, 4.2, -7.5], fov: 56, dist: 10, move: 16 },
  { f: 1241, ...FA(OLD, { headW: 0.4, yaw: 8, low: 8, ...HX }), move: 10 },
  { f: 1254, ...frameTwo(NV, HP, { headW: 0.26, yaw: -6, dutch: 3, ...HX }), move: 8 },
  { f: 1315, pos: [0.45, 1.35, -6.3], look: [0.15, 1.3, -7.45], fov: 26, dist: 1.2, cut: true },                                // « Tu vois, » : le burin, un grain de poussière
  { f: 1384, pos: [1.2, 1.5, -4.4], look: [0, 1.4, -7.4], fov: 40, dist: 3.2, move: 12 },
  { f: 1426, pos: [-1.2, 1.7, 1.2], look: [0, 2.0, -7.4], fov: 48, dist: 8.8, move: 14 },
  { f: 1467, pos: [0.7, 1.5, -5.4], look: [0, 1.35, -7.4], fov: 36, dist: 2.2, move: 12 },
  { f: 1506, pos: [600.8, 2.2, 2.6], look: [600, 0.5, -3], fov: 40, dist: 6.5, cut: true },                                      // la goutte sur la pierre
  { f: 1572, pos: [600.3, 2.0, 0.0], look: [600, 0.7, -3], fov: 34, dist: 3.4, move: 10 },
  { f: 1605, pos: [600.1, 1.7, -0.9], look: [600, 0.75, -3], fov: 32, dist: 2.4, move: 8 },
  { f: 1638, pos: [3.8, 1.7, 0.4], look: [0, 3.0, -7.5], fov: 52, dist: 9, cut: true },
  { f: 1730, pos: [0.0, 1.2, -3.4], look: [0, 4.0, -7.5], fov: 52, dist: 5, move: 12 },
  { f: 1765, pos: [0.0, 1.9, -16], look: [0, 2.4, -70], fov: 56, dist: 30, move: 30 },
  { f: 1842, pos: [0.3, 0.5, -9.0], look: [0, 4.6, -17], fov: 60, dist: 9, move: 14 },
  { f: 1893, pos: [0.0, 1.7, -46], look: [0, 1.9, -12], fov: 40, dist: 30, cut: true },
  { f: 1989, ...FA([0.5, 0, -32], { headW: 0.6, yaw: 180, low: 2, frameY: 0.42 }), move: 8, punch: [2000] },
  { f: 2038, pos: [312, 96, 34], look: [312, 0, -6], fov: 50, dist: 100, cut: true },
  { f: 2128, pos: [0.75, 1.0, -4.6], look: [0.1, 0.9, -7.3], fov: 44, dist: 3, cut: true },
];
const baseCam = (f) => {
  if (f >= 125 && f < 209) return { ...crane([-2, 1, -3], f, 125, 78, { from: { r: 30, h: 10, yaw: 40, lookUp: 2 }, to: { r: 15, h: 1.8, yaw: -6, lookUp: 4.5 }, fov: 52 }), dist: 18 };
  return calm(CAMS, f);
};
const TR = [{ a: 209, type: 'whip', dir: 1 }, { a: 389, type: 'whip', dir: -1 }, { a: 1506, type: 'push' }, { a: 1638, type: 'whip', dir: 1 }, { a: 2038, type: 'rise' }, { a: 2128, type: 'drop' }, { a: 844, type: 'push' }, { a: 879, type: 'push' }, { a: 1893, type: 'whip', dir: 1 }, { a: 1315, type: 'push' }];
export const camAt = (f) => {
  const T = TR.find((t) => f >= t.a - 6 && f < t.a + 6);
  let c = T ? transition(T.type, baseCam(T.a - 7), baseCam(T.a + 6), f, T.a - 6, 12, { dir: T.dir || 1 }) : baseCam(f);
  c = shake(shake(shake(c, f, 1722, 0.1, 40), f, 425, 0.04, 8), f, 412, 0.05, 10);
  const fl = [[844, 0.5], [1007, 0.4], [1135, 0.4], [1315, 0.55], [1638, 0.4]].find(([a]) => f >= a && f < a + 7);
  return fl ? { ...c, flash: fl[1] * (1 - (f - fl[0]) / 7) } : c;
};
const FGF = { marteau: 'tool', attaque: 'tool' };
export const dofAt = (f) => { const C = camAt(f), d = C.dist ?? 5, id = shotAt(f).id; return { focus: d, cinf: id === 'decor' || id === 'mont' || id === 'hopital' || id === 'tour' || id === 'km' || id === 'metres' || id === 'trajet' || id === 'reveal' || id === 'intacte' ? 0 : (d < 5 ? 3 : d < 9 ? 1.5 : 0.5), ...(FGF[id] ? { near: 3 } : {}) }; };

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.hero = { tunic: '#efe6d2', skin: '#a8744c', hat: 'foulard', hatCol: '#e8a82a', sash: '#c4482a', moustache: '#2a2024', brows: '#2a2024', thin: true, head: 1.0, legs: 1.05, cuffs: '#e0d4ba' };
  O.heroB = { ...O.hero, moustache: '#8a8680', brows: '#6a6460' };
  O.voisin = { tunic: '#2aa6a0', skin: '#c58e66', cap: '#f4efe2', moustache: '#2a2024', brows: '#2a2024', stout: true, buttons: true, belt: '#d8aa38', medals: 0 };
  O.vieux = { tunic: '#e8dcc0', skin: '#b8825a', cape: '#8a4ab0', beard: '#e8e4dc', brows: '#d8d4cc', hat: 'foulard', hatCol: '#d8503a', thin: true };
  O.v1 = { tunic: '#e0562e', skin: '#b8825a', cap: '#f4efe2', moustache: '#3a2a24', stout: true };
  O.v2 = { tunic: '#e8a82a', skin: '#c58e66', hat: 'foulard', hatCol: '#3a6ab0', brows: '#2a2024' };
  O.v3 = { tunic: '#f4efe2', skin: '#a8744c', hair: '#2a2024', mop: 'quiff', sash: '#2aa6a0', thin: true };
  O.v4 = { tunic: '#8a4ab0', skin: '#d0996e', hat: 'foulard', hatCol: '#e8a82a', stout: true };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), tilt: q(I.tilt, 0), headTilt: q(I.headTilt, 0), ...o }; };
const at_ = (tl, f, d = 'neutral') => tl.reduce((a, [k, e]) => (f >= k ? e : a), d);
const EXH = [[0, 'determined'], [389, 'smile'], [404, 'shock'], [425, 'pained'], [517, 'determined'], [659, 'stubborn'], [752, 'determined'], [1007, 'stubborn'], [1135, 'determined'], [1315, 'determined'], [1730, 'shock'], [1765, 'proud'], [1989, 'proud']];
const EXN = [[0, 'smug'], [659, 'smug'], [701, 'laugh'], [752, 'smug'], [879, 'laugh'], [935, 'laugh'], [1007, 'sly'], [1053, 'smug'], [1135, 'smug'], [1254, 'laugh'], [1638, 'smug'], [1893, 'nervous'], [1950, 'shock'], [1989, 'dazed']];
const HITK = []; for (let k = 40; k < 110; k++) { const b = 16 * k; HITK.push([b, 'reach', 'up'], [b + 7, 'reach', 'reach']); }
export const actorsAt = (f, T) => {
  const S = shotAt(f), l = locAt(f), out = [], camF = camAt(f);
  const push = (who, seed, o, pos, ex = {}) => out.push(R_(T, who, life(f, seed, o), pos, ex));
  if (l === 'A') {
    const op = f >= 1722, old = f >= 1135;
    const hw = hammering(f) && f < 1725, close = (camF.dist ?? 9) < 3.6;
    if (f >= 44 && !(f >= 1315 && f < 1384 && false) && !(f >= 1893 && f < 2038)) {
      let o = { expr: at_(EXH, f), L: 'hip', R: 'hip', look: 0.4, ...HX };
      let pos = HP;
      if (hw) o = { ...o, ...posesAt(HITK, f, 5), holdR: close ? undefined : 'tool', look: 0.9, headTilt: 2, bob: q(0.01 * Math.abs(Math.sin(f * 0.2)), 3) };
      else if (f >= 404 && f < 425) o = { ...o, L: 'head', R: 'head', wv: q(f * 0.4, 1), ...tremble(f, 0.01, 2) };
      else if (f >= 425 && f < 466) { o = { ...o, L: 'head', R: 'reach', look: -0.6 }; }
      else if (f >= 466 && f < 517) { pos = [0.2, 0, 0.6]; o = { ...o, L: 'reach', R: 'hang', look: 0.9, expr: 'pained' }; }
      else if (f >= 517 && f < 602) o = { ...o, ...posesAt([[517, 'hang', 'hang'], [545, 'show', 'show']], f), holdR: 'tool', expr: f < 545 ? 'pained' : 'determined' };
      if (f >= 1638 && f < 1725) o = { ...o, expr: 'determined' };
      if (f >= 1725) { o = { ...o, ...posesAt([[1725, 'up', 'up'], [1765, 'hip', 'hip']], f), look: 0.1 }; pos = [0.0, 0, -15.5]; }
      if (f >= 2128) o = null;
      if (o && !(f >= 1730 && f < 1842) && !(f >= 1765 && f < 1842 && false)) {
        if (f >= 1765 && f < 1842) {} // le héros est dans le passage, tout petit, plus loin (visible au plan « plus haut qu'une maison »)
        push(old ? 'heroB' : 'hero', 5, o, pos, { s: 1.0 });
      } else if (o && f >= 1842 && f < 1893) push('heroB', 5, o, [0.0, 0, -15.5], { s: 1.0 });
    }
    // ----- le voisin moqueur -----
    if (f >= 659 && f < 1315 || (f >= 1638 && f < 2038)) {
      const ex = at_(EXN, f);
      let o1 = { expr: ex, L: 'hip', R: 'hip', look: -0.7 };
      if (ex === 'laugh') o1 = { ...o1, L: 'belly', R: 'point', look: -0.8 };
      if (f >= 1053 && f < 1135) o1 = { ...o1, L: 'hip', R: 'point', look: -0.2, headTilt: -4 };
      if (f >= 1254 && f < 1315) o1 = { ...o1, L: 'cross', R: 'cross' };
      let pos = NV, ex2 = {};
      if (f >= 1638 && f < 1893) { o1 = { ...o1, L: 'cross', R: 'cross', expr: 'nervous' }; }
      if (f >= 1893 && f < 2038) { pos = NVWALK(f); const rr = run(f, 1893, 1.2, 0.5); o1 = { ...o1, look: 0, L: f < 1989 ? 'hang' : 'head', R: f < 1989 ? 'hang' : 'head', step: q(rr.step, 2), facing: 1 }; ex2 = { bob: rr.bob * 0.5 }; if (f >= 1989) { pos = NVWALK(1989 + 96 - 96); ex2 = tremble(f, 0.004, 3); } }
      if (!(f >= 1638 && f < 1893)) push('voisin', 14, o1, pos, { s: 1.0, ...ex2 });
    }
    // ----- le vieux au châle -----
    if ((f >= 752 && f < 1315 && f !== 0) || (f >= 1893 && f < 2038)) {
      let pos = OLD, o2 = { expr: f >= 1135 && f < 1315 ? 'deadpan' : 'smile', L: 'hip', R: 'hip', look: 0.6 };
      if (f >= 1241 && f < 1254) o2 = { ...o2, L: 'cross', R: 'cross' };
      if (f >= 879 && f < 1007) o2 = { ...o2, expr: 'laugh', L: 'belly', R: 'hip' };
      if (f >= 1893) { pos = OLDWALK(f); const rr = run(f, 1893, 1.2, 0.5); o2 = { expr: f < 1989 ? 'shock' : 'dazed', L: 'hang', R: 'hang', look: 0, step: q(rr.step, 2), facing: 1 }; }
      push('vieux', 22, o2, pos, { s: 0.98 });
    }
    // ----- troisième villageois qui traverse -----
    if (f >= 1893 && f < 2038) { const rr = run(f, 1893, 1.2, 0.5); push('v2', 31, { expr: f < 1989 ? 'shock' : 'dazed', L: 'hang', R: 'hang', look: 0, step: q(rr.step, 2) }, V3WALK(f), { s: 0.95 }); }
    // ----- la foule qui rit -----
    if ((f >= 879 && f < 1007) || (f >= 1053 && f < 1135) || (f >= 1176 && f < 1315 && false)) out.push(...crowd(T, f, { center: [0.5, 0, -6.2], n: 7, w: 9, d: 0.8, outfits: ['v1', 'v2', 'v3', 'v4'], exprs: ['laugh', 'grin', 'smug'], seed: 3, cheer: 0.15, arms: ['hip', 'point', 'belly'] }));
    if (FGF[S.id]) out.push(fgCard(camF, T.fgProp(FGF[S.id], { seed: 2 }), { key: 'fg' + S.id, side: 1, dist: 1.1, drop: 0.55, s: 0.5 }));
  }
  if (l === 'map') {
    // compteur flottant : 55 km, puis 55 -> 15 km
    const big = f >= 2038, txt = big ? '55 → 15' : '55 km', k = big ? clamp((f - 2090) / 20) : clamp((f - 335) / 12);
    if ((f >= 335 && f < 389) || (f >= 2090 && f < 2128)) out.push({ key: 'cpt' + txt, draw: (p) => { const g = p.g; g.save(); g.font = '900 150px Montserrat, "DejaVu Sans", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 26; g.strokeStyle = '#271925'; g.strokeText(txt, 300, 500); g.fillStyle = '#ffd23f'; g.fillText(txt, 300, 500); if (big) { g.font = '900 100px Montserrat, "DejaVu Sans", sans-serif'; g.strokeText('km', 300, 640); g.fillStyle = '#ffffff'; g.fillText('km', 300, 640); } g.restore(); }, x: 312, y: 12 + 2 * E.easeOut(k), z: 14, s: 18 * E.back(k), blob: false, shadow: false, marks: false, order: 3 });
  }
  return out;
};
export const fxAt = () => [];
