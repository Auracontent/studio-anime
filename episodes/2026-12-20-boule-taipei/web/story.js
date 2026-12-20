// « La boule de Taipei » (Histoire vraie, 50,65 s, 30 fps, 1520 images). Cadres calés sur phrases.json (whisper).
// Héros : le visiteur moqueur (veste orange, chapeau de paille). Second rôle : la guide (veste bleue). Pas de plant (aucun détail vérifié).
// La boule d'acier dorée se balance dès l'image 0 ; la tour (le salon entier) penche à l'opposé de la boule.
import { M as E, frameOn, frameTwo, lerp, ramp, clamp, idle, blinkAt, q, calm, transition, shake, posesAt, crane, tremble, hop } from '../motion.js';
import { beatMood, blendMood, mood } from '../moods.js';
import { ballAt } from './world.js';
export const FPS = 30, TOTAL = 1520, DECK = 0;
export const LOOP = true;
export const BEATS = [['accroche', 0], ['decor', 157], ['moqueur', 309], ['montees', 412], ['explication', 799], ['resultat', 1268]];
export const SHOTS = [
  ['hook', 0], ['retient', 85], ['tonnes', 157], ['tour', 203], ['rient', 309], ['replique', 343], ['decorer', 383], ['vent', 412], ['bouge', 477], ['contraire', 506],
  ['typhon', 612], ['rafales', 675], ['metre', 749], ['balancoire', 799], ['freine', 867], ['penche', 959], ['avale', 1120], ['etages', 1170],
  ['dessous', 1268], ['cafe', 1299], ['boule', 1402], ['fin', 1471],
].map(([id, a], i, arr) => ({ id, a, b: (arr[i + 1]?.[1] ?? TOTAL) - 1 }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
export const lightFor = (S, f) => {
  if (f >= 1241 && f < 1268) return blendMood('explication', blendMood('jour', 'dore', 0.45), ramp(f, 1241, 1268));
  return beatMood(BEATS, f, TOTAL, { montees: ['jour', 'tempete'], resultat: blendMood('jour', 'dore', 0.45) });
};
const sm = (f, a, b) => E.smooth(ramp(f, a, b));
const inR = (f, a, b) => f >= a && f < b;

// ---------- la boule, la tour, le ciel ----------
const AMP = (f) => (f < 157 ? 0.14 : f < 412 ? lerp(0.14, 0.1, sm(f, 157, 200)) : f < 612 ? lerp(0.1, 0.15, sm(f, 412, 480)) : f < 749 ? lerp(0.15, 0.24, sm(f, 612, 700)) : f < 1268 ? 0.24 : lerp(0.24, 0.15, sm(f, 1268, 1400)));
const KAPPA = (f) => (f < 412 ? 0 : f < 506 ? 0.18 * sm(f, 412, 506) : f < 1100 ? 0.18 : f < 1170 ? lerp(0.18, 0.02, sm(f, 1100, 1170)) : 0.02);
const PHASE = (f) => Math.sin((2 * Math.PI * f) / 64);
export const phiAt = (f) => AMP(f) * PHASE(f);
const STORM = (f) => (f < 600 ? 0 : f < 1241 ? sm(f, 600, 650) : 1 - sm(f, 1241, 1268));
const SPEED = (f) => (f < 412 ? 0.0004 : f < 612 ? lerp(0.0004, 0.0022, sm(f, 412, 470)) : f < 1241 ? 0.006 : 0.0004);
const SCROLL = (() => { const a = [0]; for (let f = 1; f <= TOTAL; f++) a[f] = a[f - 1] + SPEED(f); return a; })();
const arrowsAt = (f) => {
  const arr = [];
  if (inR(f, 959, 1120)) {
    const fade = 1 - sm(f, 1092, 1118);
    for (let i = 0; i < 3; i++) { const y = 6.9 + i * 0.9; arr.push(['b', [-3.6, y, -3.2], [-0.2, y, -3.2], sm(f, 962 + i * 5, 990 + i * 5) * fade]); }
    if (f >= 1030) for (let i = 0; i < 3; i++) arr.push(['y', [2.6, 1.0 + i * 0.5, -0.6], [-1.8, 1.0 + i * 0.5, -0.6], sm(f, 1034 + i * 5, 1062 + i * 5) * fade]);
  }
  if (inR(f, 752, 805)) { const v = sm(f, 752, 772) * (1 - sm(f, 790, 805)); arr.push(['y', [0, 1.5, -0.2], [1.0, 1.5, -0.2], v]); }
  return arr;
};
export const worldAt = (f) => {
  const phi = phiAt(f);
  return { phi, roll: KAPPA(f) * phi, storm: STORM(f), scroll: SCROLL[Math.min(TOTAL, Math.max(0, Math.round(f)))], arr: arrowsAt(f) };
};

// ---------- caméras ----------
const rel = (pos, look, fov = 46, extra = {}) => ({ pos, look, fov, dist: Math.hypot(pos[0] - look[0], pos[1] - look[1], pos[2] - look[2]), ...extra });
const HP = [-1.0, 0, 1.7], GP = [0.9, 0, 1.3];
const HW = [-5.9, 0, -0.9], GW = [-5.6, 0, 0.9];                       // à la vitre pendant le typhon
const heroPos = (f) => (inR(f, 612, 675) ? HW : HP), guidePos = (f) => (inR(f, 612, 675) ? GW : GP);
const CAM0 = rel([0.6, 3.5, 6.2], [0, 3.9, -2.5], 40);                // l'accroche : la boule plein cadre
const CAMS = [
  { f: 0, ...CAM0 },
  { f: 85, ...rel([2.4, 2.4, 9.2], [0, 4.4, -2.5], 46), move: 14 },                                  // « personne ne la retient » : on voit les câbles
  { f: 157, ...rel([0.3, 0.9, 6.6], [0.2, 3.1, -0.4], 50, { roll: 2 }), move: 12 },                  // 660 tonnes : contre-plongée, les gens sous la boule
  { f: 203, ...rel([-4, 1.2, 8.2], [0, 4.0, -2.5], 52), move: 10 },                                  // « une tour qui touche les nuages » : on monte vers les vitres
  { f: 245, ...rel([3.2, 3.8, 6.8], [-1, 5.8, -4], 50), move: 30 },
  { f: 309, ...frameOn(HP, { headW: 0.4, yaw: 22, low: 6 }), cut: true },
  { f: 343, ...frameOn(HP, { headW: 0.44, yaw: 18, low: 8 }), move: 8 },
  { f: 383, ...frameOn(HP, { headW: 0.62, yaw: 14, low: 4, frameY: 0.42 }), move: 6, punch: [392] },  // très gros plan : « pour décorer ? »
  { f: 412, ...rel([3.0, 1.9, 8.6], [-0.2, 3.2, -1.2], 54), move: 12 },                              // le vent se lève : tout le salon
  { f: 477, ...rel([-1.4, 2.0, 4.0], [0, 3.4, -2.5], 46), move: 8, punch: [480] },                    // « elle bouge »
  { f: 506, ...rel([0, 2.0, 9.4], [0, 4.0, -2.5], 56, { roll: 3 }), move: 12 },                      // sens contraire de la tour
  { f: 612, ...rel([-1.6, 1.9, 3.2], [-7.5, 2.7, -0.3], 54, { roll: -4 }), move: 12 },                 // typhon : à la vitre
  { f: 675, ...rel([-5.6, 1.5, 8.4], [1, 3.5, -2], 56, { roll: -5 }), move: 10 },                    // rafales : la tour tremble
  { f: 749, ...rel([0.6, 1.7, 7.4], [0.4, 2.9, -1.0], 56), move: 8, punch: [755] },                  // la boule balance d'un mètre
  { f: 799, ...frameTwo(HP, GP, { headW: 0.2, yaw: -4, low: 4, frameY: 0.4 }), move: 12 },          // balançoire (bulle)
  { f: 867, ...frameTwo(HP, GP, { headW: 0.22, yaw: -6, low: 8, frameY: 0.4 }), move: 8 },
  { f: 959, ...rel([0.4, 2.8, 9.6], [0, 4.5, -2.5], 62, { roll: 2 }), move: 12 },                    // flèches
  { f: 1120, ...rel([4.6, 1.8, 5.6], [0.5, 2.8, -1.8], 52), move: 12 },                              // elle avale la force : les vérins
  { f: 1170, ...rel([-3.6, 2.0, 9.4], [0, 4.0, -2.5], 58), move: 10 },                               // les étages ne bougent plus
  { f: 1268, ...frameOn(HP, { headW: 0.4, yaw: 16, low: 4 }), cut: true },
  { f: 1299, ...frameOn(HP, { headW: 0.4, yaw: 12, low: 4, frameY: 0.4 }), move: 8 },
  { f: 1402, ...rel([-0.6, 1.7, 7.6], [0, 3.4, -1.6], 48), move: 10 },
  { f: 1471, ...CAM0, move: 14 },
];
const CRN = (f) => crane([0, 3.4, -2.5], f, 203, 90, { from: { r: 9, h: 1.0, yaw: -22, lookUp: 1.2 }, to: { r: 7.5, h: 6.5, yaw: 18, lookUp: 3.4 }, fov: 52 });
const pre = (f) => calm(CAMS, f);
const TRS = [[309, 'whip', 1], [612, 'rise', 1], [799, 'push', 1], [1268, 'push', -1]];
export const camAt = (f) => {
  for (const [b, type, dir] of TRS) if (f >= b - 5 && f < b + 5) { const c = transition(type, pre(b - 6), pre(b + 5), f, b - 5, 10, { dir }); return { ...c, flash: b === 612 ? Math.max(0, 1 - Math.abs(f - b) / 5) : 0 }; }
  let c = pre(f);
  if (inR(f, 675, 749)) c = shake(c, f, 676, 0.02, 73);
  if (inR(f, 749, 800)) c = shake(c, f, 750, 0.02, 40);
  if (inR(f, 506, 612)) c = shake(c, f, 507, 0.012, 100);
  return c;
};
export const dofAt = (f) => { const C = camAt(f), id = shotAt(f).id; const wide = ['retient', 'tour', 'vent', 'contraire', 'rafales', 'penche', 'etages', 'fin', 'boule'].includes(id); return { focus: C.dist ?? 6, cinf: wide ? 0 : 3, near: 1 }; };

// ---------- effets 3D ----------
export const envAt = (f) => {
  const st = STORM(f), E_ = { motes: 0.03, wind: [lerp(1, 8, st), 0] };
  if (inR(f, 612, 800)) E_.lightning = [624, 735];
  return E_;
};

// ---------- casting ----------
export const setupCast = (T) => {
  const O = T.OUTFITS;
  O.visit = { tunic: '#f08a2a', skin: '#e8b890', hat: 'straw', hair: '#6a3a1c', brows: '#4a2a14', moustache: '#4a2a14', pattern: 'stripes', patternCol: '#fbe6c4', head: 1.08, legs: 0.98, stout: true, buttons: true };
  O.guide = { tunic: '#2f7ae0', skin: '#c98b62', hat: 'cap', hatCol: '#1f4f9a', hair: '#1c1412', brows: '#1c1412', lapels: '#f4f1e6', buttons: true, tie: '#f2c230', head: 1.02, legs: 1.1, thin: true, medals: 1 };
};
const R_ = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o = {}) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), tilt: q(I.tilt, 0), headTilt: q(I.headTilt, 0), ...o }; };
const FX_ = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1] - 1.08 * s, z: pos[2], s, blob: false, shadow: false, order: 6, ...extra });

// ---------- cartes (bulle de balançoire, « 660 t », « 1 m ») ----------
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
  const a = clamp((k - 0.5) * 3); if (a > 0) { g.globalAlpha = a; g.strokeStyle = '#e03030'; g.lineWidth = 46; g.beginPath(); g.moveTo(120, 220); g.lineTo(480, 760); g.moveTo(480, 220); g.lineTo(120, 760); g.stroke(); g.globalAlpha = 1; } }); };
const labelCard = (txt, bg, fg, p, k) => { const g = p.g, s = 0.4 + 0.6 * E.back(clamp(k * 2)); g.save(); g.translate(300, 500); g.scale(s, s); g.translate(-300, -500); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 16;
  g.fillStyle = bg; g.beginPath(); g.roundRect(20, 380, 560, 240, 50); g.fill(); g.stroke(); g.fillStyle = fg; g.font = '900 190px Montserrat, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 14; g.strokeText(txt, 300, 506); g.fillText(txt, 300, 506); g.restore(); };

// ---------- acteurs ----------
export const actorsAt = (f, T) => {
  const out = [], id = shotAt(f).id;
  const push = (...a) => out.push(R_(T, ...a));
  const hp = heroPos(f), gp = guidePos(f);
  const talkQ = inR(f, 343, 412) ? [343, 412] : undefined;
  // ----- le visiteur -----
  let ex = 'smug', L = 'hip', Rr = 'hip', extra = {}, hold = {};
  if (f < 157) { ex = 'smug'; Rr = 'hip'; }
  else if (f < 309) { ex = f < 203 ? 'smile' : 'smug'; L = 'hip'; }
  else if (f < 343) { ex = 'laugh'; L = 'belly'; }
  else if (f < 383) { ex = 'smug'; L = 'belly'; Rr = 'point'; }
  else if (f < 412) { ex = 'laugh'; L = 'belly'; Rr = 'hip'; }
  else if (f < 477) { ex = f < 452 ? 'smug' : 'squint'; L = 'hip'; Rr = 'point'; }
  else if (f < 612) { ex = f < 506 ? 'suspicious' : f < 580 ? 'squint' : 'nervous'; L = 'chin'; Rr = 'hip'; }
  else if (f < 749) { ex = f < 640 ? 'shock' : 'nervous'; L = 'head'; Rr = 'head'; extra = tremble(f, 0.012, 2); }
  else if (f < 799) { ex = 'shock'; L = 'flail'; Rr = 'flail'; extra = { ...hop(f, 752, 0.16, 12), ...tremble(f, 0.008, 2) }; }
  else if (f < 959) { ex = f < 867 ? 'squint' : 'suspicious'; L = 'chin'; Rr = 'hip'; }
  else if (f < 1120) { ex = 'squint'; L = 'chin'; Rr = 'hip'; }
  else if (f < 1268) { ex = f < 1170 ? 'suspicious' : 'smile'; L = 'hip'; Rr = 'hip'; }
  else { ex = f < 1340 ? 'dazed' : f < 1402 ? 'deadpan' : 'proud'; L = 'show'; Rr = 'hip'; hold = { holdL: 'mug' }; }
  push('visit', life(f, 5, { expr: ex, L, R: Rr, look: f >= 612 && f < 675 ? -0.7 : -0.5, talk: talkQ, ...(f < 157 || inR(f, 203, 309) ? { holdR: 'ticket' } : {}), ...hold, ...(f >= 612 && f < 749 ? {} : {}) }), hp, { s: 1.0, ...extra });
  // ----- la guide -----
  if (f >= 85 && !(f >= 1268)) {
    let gx = 'proud', gl = 'hip', gr = 'hip', gex = {};
    if (f < 157) { gx = 'proud'; gr = 'point'; }
    else if (f < 309) { gx = 'proud'; gl = 'up'; gr = 'hip'; }
    else if (f < 477) { gx = 'deadpan'; gl = 'hip'; gr = 'hip'; }
    else if (f < 612) { gx = 'determined'; gr = 'point'; }
    else if (f < 749) { gx = f < 675 ? 'shock' : 'nervous'; gl = 'head'; gr = 'hip'; gex = tremble(f, 0.01, 4); }
    else if (f < 799) { gx = 'shock'; gl = 'head'; gr = 'head'; gex = tremble(f, 0.008, 4); }
    else if (f < 1120) { gx = 'proud'; gl = 'show'; gr = 'point'; }
    else { gx = 'grin'; gl = 'show'; gr = 'hip'; }
    push('guide', life(f, 9, { expr: gx, L: gl, R: gr, look: f >= 612 && f < 675 ? -0.25 : 0.5 }), gp, { s: 1.0, ...gex });
  }
  return out;
};
export const fxAt = (f) => {
  const out = [];
  if (inR(f, 160, 203)) out.push(FX_('t660', (p) => labelCard('660 t', '#ffd23a', '#271925', p, ramp(f, 160, 176)), [2.6, 4.4, -1.0], 1.5));
  if (inR(f, 805, 867)) out.push(FX_('swing', (p) => swingCard(p, ramp(f, 807, 850)), [(HP[0] + GP[0]) / 2, 3.7, 1.2], 1.25));
  if (inR(f, 760, 800)) out.push(FX_('m1', (p) => labelCard('1 m', '#ffffff', '#271925', p, ramp(f, 762, 780)), [1.6, 2.3, 0.2], 0.8));
  return out;
};
void ballAt; void mood; void posesAt;
