// « Pourquoi arroser le désert devant ce colosse ? » (Histoire vraie, Égypte, peinture du tombeau de Djehutihotep, expérience de 2014) — 42,8 s, 30 fps, 1283 images. Cadres calés sur phrases.json (whisper).
// Monde : web/world.js (désert, colosse sur son traîneau, quatre cordes, tireurs, seau ; laboratoire avec bac de sable, bulle de pensée).
// Héros : l'homme au seau (pagne blanc, collier turquoise). Moqueur : le savant (casque colonial, redingote bordeaux, barbe blanche) + un confrère (haut-de-forme).
// Plant : le seau qui verse sur le sable devant les patins (phrase 7, 252-343) -> retour au MÊME cadrage (1000-1074) : le sable mouillé est lisse, le traîneau glisse.
// Boucle : l'image 1283 = l'image 0 (même position du traîneau, même phase du seau).
import { M as E, frameOn, frameTwo, lerp, ramp, clamp, idle, blinkAt, q, transition, shake, posesAt, crane } from '../motion.js';
import { mood, blendMood, beatMood } from '../moods.js';
import { LX, V, ZF, DECK_Y, BIN, ROPES, NMEN, menPos, ropeDir } from './world.js';
export const FPS = 30, TOTAL = 1283, DECK = 0;
export const LOOP = true;
export const CHAR3 = true;
export const SHOTS = [
  ['hook', 0], ['large', 60], ['foule', 156], ['plant', 252], ['savants', 343], ['moqueur', 404], ['labo', 479], ['mini', 540], ['sec', 610], ['peine', 680], ['trop', 717], ['juste', 764],
  ['truc', 811], ['plage', 879], ['tient', 972], ['retour', 1000], ['moitie', 1074], ['stupeur', 1140], ['pretre', 1185], ['boucle', 1243],
].map(([id, a], i, arr) => ({ id, a, b: (arr[i + 1]?.[1] ?? TOTAL) - 1 }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const inR = (f, a, b) => f >= a && f < b;
const sm = (f, a, b) => E.smooth(ramp(f, a, b));
const SC = 0.8;

// ---------- lumière : jour chaud (accroche, décor, moqueur), labo, bleu lumineux pour l'explication, doré au résultat ----------
export const BEATS = [['accroche', 0], ['decor', 60], ['moqueur', 343], ['montees', 479], ['explication', 811], ['resultat', 1000], ['fin', 1243]];
export const lightFor = (S, f) => beatMood(BEATS, f, TOTAL, { accroche: 'jour', decor: 'jour', moqueur: 'jour', montees: 'jour', explication: 'explication', resultat: 'dore', fin: 'jour' });

// ---------- positions ----------
const G = (f) => (f >= 1140 ? f - 1283 : f);                       // temps du seau : G(1283) = G(0) = 0 (boucle)
const pourAt = (f) => { const p = ((((G(f) + 20) % 75) + 75) % 75) / 75; return p < 0.18 ? E.smooth(p / 0.18) : p < 0.7 ? 1 : p < 0.86 ? 1 - E.smooth((p - 0.7) / 0.16) : 0; };
const HERO = (f) => [0, DECK_Y, ZF(f) - 0.85];
const MOCK = (f) => [3.5, 0, ZF(f) + 1.5], SAV2 = (f) => [4.9, 0, ZF(f) + 2.0];
const stepP = (f) => q(((ZF(f) / 1.6) % 1 + 1) % 1, 2);
const B_ = [LX - 1.9, 0, -2.7], A_ = [LX + 0.5, 0, -2.3];
// cordes : tension de chaque corde (gauche = 0,1 ; droite = 2,3) ; à partir de 1074, moitié moins de bras (la gauche se repose), ils reprennent la corde à 1243
const tens = (f) => { const rest = f >= 1074 && f < 1250 ? sm(f, 1074, 1090) * (1 - sm(f, 1243, 1250)) : 0; return [1 - 0.75 * rest, 1 - 0.75 * rest, 1, 1]; };

// ---------- laboratoire ----------
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mixc = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], t)).toString(16).padStart(2, '0')).join(''); };
const DRY = '#e6c27a', SOAK = '#8a6a3c', DAMP = '#c9a066';
const labAt = (f) => {
  const slide = f < 700 ? 1.2 - 0.55 * sm(f, 610, 700) : f < 717 ? 0.65 - 0.1 * sm(f, 700, 717) : f < 764 ? 0.55 : 0.55 - 1.75 * sm(f, 768, 840);
  const col = f < 717 ? DRY : f < 740 ? mixc(DRY, SOAK, sm(f, 717, 740)) : f < 764 ? SOAK : mixc(SOAK, DAMP, sm(f, 764, 800));
  const pile = f < 717 ? sm(f, 620, 690) : f < 764 ? 0.6 : 0.6 * (1 - sm(f, 764, 782));
  const L = { sx: slide, col, pile, puddle: f >= 722 && f < 764 ? sm(f, 722, 740) : f >= 764 ? 1 - sm(f, 764, 790) : 0, clump: inR(f, 730, 790), stuck: inR(f, 722, 764), taut: f < 610 ? 0.3 : 1 };
  if (inR(f, 717, 750)) L.can = [-0.2, 1.55, 0.0, 1];
  if (inR(f, 764, 800)) { L.can = [-0.2, 1.6, 0.0, 0.7]; L.spray = true; }
  return L;
};

// ---------- le monde ----------
export const worldAt = (f) => {
  const S = {}, z = ZF(f);
  const inLab = f >= 479 && f < 1000;
  S.desert = !inLab; S.sl = z; S.pour = pourAt(f); S.tens = tens(f);
  if (inLab) {
    S.lab = labAt(f);
    if (inR(f, 811, 879)) S.bub = { x: LX + 2.4, y: 3.3, s: 1.0, pop: E.back(ramp(f, 811, 825)), kind: 'grains', t: ramp(f, 826, 872) };
    if (inR(f, 879, 1000)) S.bub = { x: LX + 2.4, y: 3.3, s: 1.0, pop: f < 893 ? E.back(ramp(f, 879, 893)) : 1, kind: 'castles', crumble: sm(f, 940, 974), shake: inR(f, 972, 1000) ? 1 : 0 };
  }
  return S;
};

// ---------- caméras ----------
const mk = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, dist: Math.hypot(look[0] - pos[0], look[1] - pos[1], look[2] - pos[2]), roll });
const creep = (c, f, f0, k = 0.0016) => { const t = (f - f0) * k, d = c.look.map((v, i) => v - c.pos[i]); return { ...c, pos: c.pos.map((v, i) => v + d[i] * t), dist: c.dist * (1 - t) }; };
const hookCam = (f) => { const z = ZF(f); return mk([0.75 + 0.1 * Math.sin(G(f) * 0.03), 0.95, z + 3.9], [0, 2.15, z - 0.9], 50, 0.02 * Math.sin(G(f) * 0.04)); };
const plantCam = (f) => { const z = ZF(f); return mk([2.1, 0.7, z + 2.9], [0.0, 0.7, z + 0.1], 46, 0); };
const MOCKK = frameOn([3.5, 0, 0], { headW: 0.5, yaw: 8, low: 6, s: SC, frameY: 0.42 });
const rel = (c, z) => ({ ...c, pos: [c.pos[0], c.pos[1], c.pos[2] + z], look: [c.look[0], c.look[1], c.look[2] + z] });
const base = (f) => {
  const z = ZF(f);
  if (f < 60 || f >= 1243) return hookCam(f);
  if (inR(f, 60, 156)) return crane([0, 0, z - 2], f, 60, 96, { from: { r: 4.6, h: 1.0, yaw: 10, lookUp: 2.1 }, to: { r: 34, h: 9, yaw: -26, lookUp: 1.5 }, fov: 48 });
  if (inR(f, 156, 252)) return creep(mk([0.5, 4.8, z + 11.5], [0.0, 1.3, z + 2.5], 52), f, 156, 0.0006);
  if (inR(f, 252, 343) || inR(f, 1000, 1074)) return creep(plantCam(f), f, f < 1000 ? 252 : 1000, 0.0008);
  if (inR(f, 343, 404)) { const a = MOCK(f), b = SAV2(f); return creep(rel(frameTwo(a, b, { headW: 0.26, yaw: 14, low: 6, s: SC, frameY: 0.42 }), 0), f, 343, 0.0012); }
  if (inR(f, 404, 479)) return creep(rel(MOCKK, z - 0 * 0 + 1.5), f, 404, 0.0016);
  if (inR(f, 479, 540)) return creep(mk([LX - 0.1, 2.1, 4.4], [LX - 0.2, 1.6, -2], 44), f, 479, 0.0012);
  if (inR(f, 540, 610)) return creep(mk([LX + 1.1, 2.1, 1.3], [LX + 1.1, 1.15, BIN.z], 42), f, 540, 0.001);
  if (inR(f, 610, 680)) return creep(mk([LX + 0.4, 2.0, 1.4], [LX + 0.3, 1.15, BIN.z], 44, 0.03), f, 610, 0.0012);
  if (inR(f, 680, 717)) return creep(mk([LX - 1.2, 2.6, 1.9], [LX - 1.9, 2.4, -2.7], 42), f, 680, 0.0016);
  if (inR(f, 717, 764)) return creep(mk([LX + 1.4, 2.4, 1.7], [LX - 0.1, 1.3, BIN.z], 42, -0.04), f, 717, 0.0012);
  if (inR(f, 764, 811)) return creep(mk([LX + 0.3, 2.7, 2.0], [LX + 0.1, 2.0, -2.3], 40), f, 764, 0.0012);
  if (inR(f, 811, 879)) return creep(mk([LX + 1.5, 3.0, 5.4], [LX + 1.5, 3.0, -3], 50), f, 811, 0.001);
  if (inR(f, 879, 972)) return creep(mk([LX + 1.5, 3.0, 5.2], [LX + 1.5, 3.0, -3], 50), f, 879, 0.0014);
  if (inR(f, 972, 1000)) return creep(mk([LX + 2.0, 3.1, 4.2], [LX + 2.0, 3.1, -3], 46), f, 972, 0.0014);
  if (inR(f, 1074, 1140)) return creep(mk([-0.6, 4.0, z + 7.5], [0.2, 1.2, z + 1.5], 54), f, 1074, 0.0008);
  if (inR(f, 1140, 1185)) return creep(rel(frameOn([3.5, 0, 0], { headW: 0.5, yaw: -8, low: 5, s: SC, frameY: 0.42 }), MOCK(f)[2] - 0), f, 1140, 0.0014);
  return creep(frameOn(HERO(f), { headW: 0.4, yaw: -10, low: 12, s: SC, frameY: 0.42 }), f, 1185, 0.0012);
};
const TRS = [[156, 'push', 1], [252, 'whip', 1], [343, 'push', 1], [404, 'push', 1], [479, 'whip', 1], [540, 'push', 1], [610, 'push', 1], [680, 'whip', -1], [717, 'push', 1], [764, 'push', 1],
  [811, 'whip', 1], [1000, 'whip', -1], [1074, 'push', 1], [1140, 'whip', 1], [1185, 'push', 1], [1243, 'whip', -1]];
export const camAt = (f) => {
  for (const [b, type, dir] of TRS) if (f >= b - 5 && f < b + 5) return transition(type, base(b - 6), base(b + 4), f, b - 5, 10, { dir });
  let c = base(f);
  if (f >= 1150 && f < 1166) c = shake(c, f, 1150, 0.008, 14);
  return c;
};
export const dofAt = (f) => { const C = camAt(f); const id = shotAt(f).id; const wide = ['large', 'foule', 'moitie', 'labo'].includes(id); return { focus: C.dist ?? 5, cinf: wide ? 0.5 : 2, near: 1.2 }; };

// ---------- effets 3D ----------
export const envAt = (f) => ({ motes: 0.04, wind: [0.6, 0] });

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.porteur = { tunic: '#f3ead4', skin: '#9a6238', hair: '#1c1210', mop: 'mop', brows: '#1c1210', toga: '#27b5ad', head: 1.06, legs: 1.0, belt: '#e8c44a' };
  O.savant = { tunic: '#7a2e3a', skin: '#f0c8a0', hat: 'colonial', hatCol: '#e8dcb8', beard: '#f4f1ea', moustache: '#f4f1ea', brows: '#f4f1ea', lapels: true, buttons: true, head: 1.1, legs: 1.0, stout: true };
  O.savant2 = { tunic: '#35527a', skin: '#e4b48c', hat: 'tophat', moustache: '#2a2a30', brows: '#2a2a30', lapels: true, buttons: true, thin: true, head: 1.0, legs: 1.1 };
  O.physA = { tunic: '#f4f6f8', skin: '#f0c8a0', hair: '#c8501e', mop: 'mop', brows: '#7a3010', buttons: true, cuffs: '#2fb5b0', head: 1.06, legs: 1.0 };
  O.physB = { tunic: '#f4f6f8', skin: '#7a4a2e', hair: '#1c1210', mop: 'quiff', brows: '#1c1210', buttons: true, sash: '#e8832a', head: 1.0, legs: 1.05, thin: true };
  const skins = ['#9a6238', '#b87a4a', '#8a5a38', '#a8714a', '#c89060', '#7a4a2e'], tun = ['#f3ead4', '#efe2c0', '#f6f0e0', '#e8dcb8'];
  for (let k = 0; k < 4; k++) for (let i = 0; i < NMEN; i++) O['m' + k + i] = { tunic: tun[(k + i) % 4], skin: skins[(i * 5 + k * 2) % 6], hair: '#1c1210', mop: ['mop', 'quiff', 'spiky'][(i + k) % 3], brows: '#1c1210', toga: ['#e8832a', '#3f7ad0', '#d8433a', '#e8c44a', '#6aa84a'][(i + k) % 5], head: 1.0, legs: 0.95 + 0.04 * (i % 3) };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I_ = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I_.bob, 3), tilt: q(I_.tilt, 0), headTilt: q(I_.headTilt, 0), ...o }; };
const talk = (f, a, b) => (f >= a && f < b ? { talk: true } : {});
const face = (dx, dz) => Math.atan2(dx, dz);

export const actorsAt = (f, T) => {
  const out = [], z = ZF(f), w = true;
  const A = (who, seed, o, pos, ex = {}) => out.push(R_(T, who, life(f, seed, o), pos, { ground: pos[1] || DECK, ...ex }));
  const inDesert = !(f >= 479 && f < 1000);
  if (inDesert) {
    const CP = camAt(f).pos, tn = tens(f), sp = stepP(f);
    // tireurs : cinq par corde en 3D (les autres sont des silhouettes dans le monde)
    for (let k = 0; k < ROPES.length; k++) for (let i = 0; i < NMEN; i++) {
      const p = menPos(k, i, z), d = ropeDir(k), pull = tn[k] > 0.6;
      if (Math.hypot(p[0] - CP[0], p[1] - CP[2]) < 2.4) continue;
      if (Math.abs(p[1] - z) > 40) continue;
      A('m' + k + i, 30 + k * 7 + i, { expr: pull ? (i % 2 ? 'determined' : 'pained') : 'grin', L: pull ? 'carry' : 'hang', R: pull ? 'carry' : 'wave', tilt: q(pull ? -7 + 2 * Math.sin(f * 0.2 + i) : 0, 1), look: 0.1, step: sp, marks: false },
        [p[0], 0, p[1]], { s: SC * (0.97 + 0.05 * ((i * 7) % 3)), yaw: face(d[0], d[1]) });
    }
    // le héros : debout à l'avant du traîneau, il verse son seau en rythme (le seau est dans le monde)
    const pr = pourAt(f);
    const ex = f >= 1185 && f < 1243 ? 'grin' : f >= 1140 && f < 1185 ? 'smile' : pr > 0.5 ? 'determined' : 'neutral';
    const hero = (o, e = {}) => A('porteur', 3, { expr: ex, L: 'carry', R: 'carry', look: 0.1, bob: 0, ...o }, HERO(f), { s: SC, yaw: 0.0, ...e });
    if (inR(f, 1185, 1243)) hero({ L: 'up', R: 'up', expr: 'grin', look: -0.3, ...talk(f, 1185, 1243) }); else if (f < 252 || f >= 343 || true) hero({});
    // savants
    if (inR(f, 343, 404)) { A('savant', 9, { expr: 'smug', ...posesAt([[343, 'hip', 'hip'], [370, 'shrug', 'shrug']], f), look: -0.5, step: sp, headTilt: 5, ...talk(f, 343, 404) }, MOCK(f), { s: SC, yaw: face(-1, 0.6) });
      A('savant2', 11, { expr: 'sly', L: 'hip', R: 'shrug', look: -0.4, step: sp }, SAV2(f), { s: SC, yaw: face(-1, 0.4) }); }
    if (inR(f, 404, 479)) { A('savant', 9, { expr: f < 441 ? 'smug' : 'laugh', ...posesAt([[404, 'shrug', 'shrug'], [441, 'hip', 'chin']], f), look: -0.5, step: sp, headTilt: f < 441 ? 6 : 3, ...talk(f, 404, 479) }, MOCK(f), { s: SC, yaw: face(-1, 0.5) });
      A('savant2', 11, { expr: 'laugh', L: 'hip', R: 'hip', look: -0.4, step: sp }, SAV2(f), { s: SC, yaw: face(-1, 0.4) }); }
    if (inR(f, 1140, 1243)) { const sh = f < 1165; A('savant', 9, { expr: sh ? 'shock' : 'dazed', ...posesAt([[1140, 'hang', 'hang'], [1150, 'head', 'head'], [1180, 'hang', 'hang']], f), look: -0.5, step: sp, headTilt: -4 }, MOCK(f), { s: SC, yaw: face(-1, 0.4) });
      A('savant2', 11, { expr: 'shock', L: 'up', R: 'up', look: -0.4, step: sp }, SAV2(f), { s: SC, yaw: face(-1, 0.4) }); }
  } else {
    // laboratoire
    const L = worldAt(f).lab;
    const lookB = -0.4;
    A('physB', 21, { expr: f < 610 ? 'determined' : f < 680 ? 'squint' : f < 717 ? 'pained' : f < 764 ? 'shock' : 'proud', L: f < 764 ? 'reach' : 'hip', R: f < 764 ? 'reach' : 'hip', look: 0.4, ...talk(f, 0, 0) }, B_, { s: 1.2, yaw: face(0.5, 1), ...(f >= 680 && f < 764 ? { dx: 0.03 * Math.sin(f * 2.3) } : {}) });
    const pose = inR(f, 717, 750) || inR(f, 764, 800) ? { L: 'reach', R: 'hip' } : inR(f, 811, 879) ? { L: 'point', R: 'hip' } : inR(f, 879, 1000) ? { L: 'hip', R: 'point' } : posesAt([[479, 'hip', 'chin'], [540, 'hip', 'hip'], [764, 'hip', 'hip']], f);
    A('physA', 22, { expr: f < 717 ? 'scheming' : f < 764 ? 'nervous' : f < 811 ? 'proud' : f < 936 ? 'smug' : f < 972 ? 'squint' : 'proud', ...pose, look: -0.3, headTilt: 3, ...talk(f, 811, 1000) }, A_, { s: 1.2, yaw: face(-0.3, 1) });
  }
  return out;
};
export const fxAt = () => [];
