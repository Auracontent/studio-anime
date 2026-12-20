// Personnages 3D v6 (2026-12-20) : les acteurs de roman.js (tenue OUTFITS, expr, poses L / R, look, step…) deviennent de vrais
// personnages 3D construits par le système de cartoon-shorts-kit (engine/char3/, MIT) : corps en haricot autour d'un squelette,
// tête en boule, bras et jambes en traits qui passent par les articulations (genoux et coudes pliés, pieds plantés), vêtements
// peints autour du corps (les rayures et boutons s'enroulent), ombrage peint qui suit le soleil, ombre portée réelle.
// Activé par épisode : `export const CHAR3 = true` dans story.js. Sans lui, les cartes 2D de roman.js restent (rien ne change).
// Unité du kit : D = largeur de la tête. Le personnage est construit dans un repère local (pieds à l'origine), puis placé et mis
// à l'échelle dans la scène (mètres).
import * as THREE from './lib/three.module.js';
import { buildCharacter, disposeCharacter } from './char3/build.js';
import { applySiteLight, paintMat, inkMat, INK } from './char3/paint.js';
import { EXTRA_HATS } from './char3/hats.js';
import { local } from './char3/skeleton.js';

/** mètres par D : un personnage v6 (~3,3 D) mesure ~2,3 m, comme une carte v5 (2,25 m × CAST.scale 1,2, marges comprises) */
export const D_M = 0.7;

// ---------- couleurs ----------
const hex = (c) => '#' + new THREE.Color(c).getHexString();
const mixHex = (a, b, t) => hex(new THREE.Color(a).lerp(new THREE.Color(b), t));
const GOLD = '#f2b92e', SHIRT = '#f6efe4';

// ---------- chapeaux ajoutés au kit (même encre, même peinture qui suit la lumière) ----------
const painted = (color, light, shade = [0.7, 0.62, 0.8]) => paintMat({ color, shade, bright: 0.05, rim: 0.12, sheen: 0.18, paint: 0.4, light });
const inked = (geo, mat, ink = 0.035) => { const g = new THREE.Group(); g.add(new THREE.Mesh(geo, mat)); const o = new THREE.Mesh(geo, inkMat(INK, THREE.BackSide)); o.scale.setScalar(1 + ink); g.add(o); return g; };
EXTRA_HATS.tophat = (o, light) => {   // haut-de-forme : bord + calotte + ruban
  const g = new THREE.Group(), m = painted(o.color, light);
  const brim = inked(new THREE.CylinderGeometry(0.62, 0.62, 0.05, 48), m, 0.06); brim.position.y = 0.3;
  const crown = inked(new THREE.CylinderGeometry(0.4, 0.37, 0.72, 48), m, 0.05); crown.position.y = 0.66;
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.385, 0.375, 0.13, 48, 1, true), painted(o.band || '#7a3aa8', light)); band.position.y = 0.4;
  g.add(brim, crown, band); g.rotation.x = -0.08; return g;
};
EXTRA_HATS.cap = (o, light) => {      // casquette / képi : calotte arrondie + visière vers l'avant (+z)
  const g = new THREE.Group(), m = painted(o.color, light);
  const dome = inked(new THREE.SphereGeometry(0.53, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), m); dome.position.y = 0.12; dome.scale.set(1, 0.72, 1);
  const visor = inked(new THREE.CylinderGeometry(0.42, 0.42, 0.04, 32, 1, false, -Math.PI / 2, Math.PI), painted(o.visor || mixHex(o.color, INK, 0.35), light)); visor.position.set(0, 0.13, 0.32); visor.scale.set(1, 1, 0.85);
  g.add(dome, visor); return g;
};
EXTRA_HATS.bowler = (o, light) => {   // chapeau melon
  const g = new THREE.Group(), m = painted(o.color, light);
  const brim = inked(new THREE.CylinderGeometry(0.6, 0.6, 0.045, 48), m, 0.06); brim.position.y = 0.27;
  const dome = inked(new THREE.SphereGeometry(0.44, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), m); dome.position.y = 0.27; dome.scale.set(1, 1.05, 1);
  g.add(brim, dome); return g;
};
EXTRA_HATS.crown = (o, light) => {    // couronne à pointes
  const g = new THREE.Group(), m = painted(o.color || GOLD, light, [0.8, 0.62, 0.45]);
  const ring = inked(new THREE.CylinderGeometry(0.46, 0.44, 0.22, 48, 1, true), m); ring.position.y = 0.36;
  for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2, t = inked(new THREE.ConeGeometry(0.08, 0.2, 12), m); t.position.set(Math.sin(a) * 0.44, 0.56, Math.cos(a) * 0.44); g.add(t); }
  g.add(ring); return g;
};

/** tenue roman.js (OUTFITS) -> style du kit. Ce qu'on ne sait pas encore traduire est simplement ignoré. */
export function styleOf(O, who = '') {
  const tunic = O.tunic || '#e8483a', skin = mixHex(O.skin || '#f1d2b4', '#fbf6f1', 0.9);
  const layers = O.pattern === 'stripes' || O.pattern === 'vstripes' ? [{ t: 'stripes', a: tunic, b: O.patternCol || '#f5ece8' }] : [{ t: 'plain', color: tunic }];
  if (O.lapels) layers.push({ t: 'open', s0: 0.46, s1: 1.28, a0: 0.1, a1: 0.3, inner: typeof O.lapels === 'string' ? O.lapels : SHIRT });
  if (O.apron) layers.push({ t: 'panel', s0: 0.04, s1: 0.92, a: 0.55, color: O.apron === true ? '#f2ede2' : O.apron });
  if (O.buttons) for (const ang of O.lapels ? [0.5, -0.5] : [0]) layers.push({ t: 'buttons', ang, s0: 0.5, s1: 0.95, n: 3, r: 0.035, color: typeof O.buttons === 'string' ? O.buttons : GOLD });
  if (O.belt) layers.push({ t: 'band', s0: 0.26, s1: 0.36, color: O.belt === true ? '#3a2a22' : O.belt });
  if (O.sash) layers.push({ t: 'band', s0: 0.36, s1: 0.5, color: O.sash === true ? '#d83a2a' : O.sash });
  const st = { stripeA: tunic, stripeB: '#f5ece8', bandana: tunic, dots: '#fff', skin, skinShade: [0.84, 0.8, 0.94], clothes: layers,
    width: O.stout ? 1.2 : O.thin ? 0.88 : 1, size: O.legs ? 0.92 + 0.08 * O.legs : 1, hat: null };
  const hat = O.hat || O.cap;
  if (hat === 'tophat') st.hat = { t: 'tophat', color: O.hatCol || '#1f1b22', band: O.hatBand || '#7a3aa8' };
  else if (hat === 'bowler' || hat === 'melon') st.hat = { t: 'bowler', color: O.hatCol || '#2a2328' };
  else if (hat === 'crown' || O.crown) st.hat = { t: 'crown', color: O.hatCol || GOLD };
  else if (hat === 'tricorn' || hat === 'tricorne') st.hat = { t: 'tricorn', color: O.hatCol || '#22306b', trim: O.hatTrim || GOLD };
  else if (hat === 'straw' || hat === 'paille') st.hat = { t: 'straw', color: O.hatCol || '#e8c46a', band: O.hatBand || '#c0392b' };
  else if (hat) st.hat = { t: 'cap', color: typeof hat === 'string' && hat.startsWith('#') ? hat : (O.hatCol || mixHex(tunic, INK, 0.25)) };
  if (O.hair && !st.hat) st.hair = { color: O.hair, theta: 1.05, amp: O.mop === 'spiky' ? 0.09 : 0.06, spikes: O.mop === 'spiky' ? 10 : 7, vol: O.mop === 'quiff' ? 0.13 : 0.09 };
  else if (O.hair) st.hair = { color: O.hair, theta: 0.75 };
  if (O.moustache || O.beard) st.mark = { t: 'mustache' };
  let h = 7; for (const ch of who) h = (h * 31 + ch.charCodeAt(0)) % 9973; st.seed = h;
  return st;
}

/** expression roman.js -> visage du kit */
const FACE3 = {
  neutral: { eyes: 'moon', lid: 0.18, mouth: 'line' },
  smug: { eyes: 'moon', lid: 0.46, mouth: 'smirk', mouthTilt: -0.12, brows: { ang: -0.14, height: 0 } },
  sly: { eyes: 'moon', lid: 0.5, mouth: 'smirk', mouthTilt: -0.16, brows: { ang: -0.2, height: -0.01 } },
  scheming: { eyes: 'moon', lid: 0.52, mouth: 'teeth', mouthTilt: -0.1, brows: { ang: -0.24, height: -0.02 } },
  deadpan: { eyes: 'moon', lid: 0.55, mouth: 'line' },
  proud: { eyes: 'arc', mouth: 'smile', brows: { ang: 0.1, height: 0.04 } },
  grin: { eyes: 'arc', mouth: 'smile', mouthScale: 1.15, brows: { ang: 0.12, height: 0.04 } },
  happy: { eyes: 'arc', mouth: 'smile' },
  laugh: { eyes: 'chevron', mouth: 'laugh', mouthOpen: 1, brows: { ang: 0.16, height: 0.05 } },
  shock: { eyes: 'O', mouth: 'o', mouthOpen: 1, brows: { ang: 0.22, height: 0.09 } },
  nervous: { eyes: 'O', mouth: 'wavy', brows: { ang: 0.28, height: 0.04 } },
  pained: { eyes: 'line', mouth: 'wavy', brows: { ang: 0.3, height: 0.02 } },
  sad: { eyes: 'moon', lid: 0.35, mouth: 'wavy', brows: { ang: 0.3, height: 0.02 } },
  squint: { eyes: 'line', mouth: 'line', brows: { ang: -0.18, height: -0.02 } },
  suspicious: { eyes: 'moon', lid: 0.55, mouth: 'line', mouthTilt: 0.1, brows: { ang: -0.22, height: -0.02 } },
  stubborn: { eyes: 'moon', lid: 0.35, mouth: 'line', brows: { ang: -0.32, height: -0.03 } },
  stern: { eyes: 'moon', lid: 0.3, mouth: 'line', brows: { ang: -0.3, height: -0.03 } },
  determined: { eyes: 'moon', lid: 0.3, mouth: 'smirk', brows: { ang: -0.26, height: -0.02 } },
  dazed: { eyes: 'ring', mouth: 'wavy' },
  snore: { eyes: 'line', mouth: 'o', mouthOpen: 0.4 },
};
export const faceOf = (expr, blink = 0) => ({ ...(FACE3[expr] || FACE3.neutral), blink: blink > 0.5 ? 1 : 0 });

/** pose de bras roman.js -> main (droite, haut, devant) relative aux hanches, côté s = +1 (droite) / -1 (gauche), f = image */
function handFor(name, s, f) {
  switch (name) {
    case 'hip': return [0.36, 0.42, -0.04];
    case 'point': return [0.92, 0.98, 0.5];
    case 'up': case 'fist': return [0.3, 2.0, 0.12];
    case 'wave': return [0.62, 1.75, 0.2 + 0.08 * Math.sin(f * 0.6)];
    case 'reach': return [0.45, 0.95, 0.9];
    case 'lift': case 'carry': return [0.24, 0.82, 0.62];
    case 'push': return [0.3, 0.72, 1.0];
    case 'head': return [0.42, 1.78, 0.14];
    case 'flail': return [0.8, 1.45 + 0.35 * Math.sin(f * 0.9 + (s > 0 ? 0 : 2)), 0.2];
    case 'shrug': return [0.72, 0.9, 0.38];
    case 'chin': return [0.06, 1.12, 0.46];
    case 'salute': return [0.32, 1.74, 0.36];
    case 'show': return [0.3, 1.02, 0.7];
    case 'belly': return [0.18, 0.5, 0.42];
    case 'cheek': case 'temple': return [0.4, 1.4, 0.3];
    default: return [0.5, 0.3, 0.12];   // bras au repos, coude un peu plié (hang et poses non traduites)
  }
}

/** acteur (options de romanFront) -> pose du kit, dans le repère local (pieds à l'origine), tourné vers `turn` */
export function poseOf(o, turn, f) {
  const step = o.step || 0, walking = !!step, run = !!o.run, w = 1;
  const bob = (o.bob || 0) * 0.3, hipsY = (o.sit ? 0.78 : 1.21) - bob - (walking ? 0.04 : 0);
  const c = local([0, hipsY, 0], turn, 0.06 * w, 0, 0);
  let footR, footL;
  if (walking) {   // pas : les pieds avancent et reculent en alternance, le pied d'appui reste au sol
    const ph = Math.PI * 2 * step, A = run ? 0.42 : 0.24, lift = run ? 0.22 : 0.1;
    const fR = Math.sin(ph) * A, fL = -fR, uR = Math.max(0, Math.cos(ph)) * lift, uL = Math.max(0, -Math.cos(ph)) * lift;
    footR = { p: local([0, 0.034 + uR, 0], turn, 0.2, 0, fR), heading: turn }; footL = { p: local([0, 0.034 + uL, 0], turn, -0.2, 0, fL), heading: turn };
  } else {         // repos : poids sur une jambe, l'autre pied ouvert et un peu en avant (comme le kit)
    footR = { p: local([0, 0.034, 0], turn, 0.3 * w, 0, 0), heading: turn - 0.5 * w };
    footL = { p: local([0, 0.034 + 0.18 * Math.sin(0.45), 0], turn, -0.34 * w, 0, 0.2), heading: turn + 0.5 * w, toe: 0.45 };
  }
  const hR = handFor(o.R || 'hang', 1, f), hL = handFor(o.L || 'hang', -1, f);
  return {
    hips: c, turn, lean: [Math.sin(turn) * 0 + (o.tilt || 0) * 0.01, (o.tilt || 0) * 0.004],
    head: { turn: (o.look || 0) * 0.45, tilt: -(o.headTilt || 0) * 0.012 },
    footR, footL, kneePoleR: local([0, 0, 0], turn, 0.9, 0, 0.45), kneePoleL: local([0, 0, 0], turn, -0.25, 0, 1),
    handR: local(c, turn, hR[0], hR[1], hR[2]), handL: local(c, turn, -hL[0], hL[1], hL[2]),
    face: faceOf(o.expr || 'neutral', o.blink || 0),
  };
}

/** construit le personnage d'un acteur pour l'image f. world: { camPos (Vector3), sunDir (Vector3, vers le soleil), lightColor, ambient } */
export function buildActor3(who, O, o, a, f, world) {
  const scale = D_M * (a.s || 1) * (styleCache(who, O).size || 1);
  const pos = new THREE.Vector3(a.x + (a.dx || 0), a.y + (a.dy || 0), a.z);
  const camL = world.camPos.clone().sub(pos).divideScalar(scale);
  const turn = Math.atan2(camL.x, camL.z) + (a.yaw || 0) * Math.PI / 180 + (o.facing || 0) * 0.5;
  const pose = poseOf(o, turn, f);
  const g = buildCharacter(pose, styleCache(who, O), { cam: [camL.x, camL.y, camL.z], light: [world.sunDir.x, world.sunDir.y, world.sunDir.z], shadowStrength: 0.38 });
  applySiteLight(g, { color: world.lightColor, ambient: world.ambient });
  g.position.copy(pos); g.scale.setScalar(scale); g.rotation.z = a.roll || 0;
  g.traverse((m) => { if (!m.isMesh) return; const tr = !!m.material.transparent;
    m.castShadow = !tr; m.receiveShadow = false; m.frustumCulled = false;
    if (tr) m.userData.ndSkip = true;   // visage et ombres au sol : hors du calcul des contours (sinon un cadre autour de la tête)
  });
  return g;
}
const SC = new Map();
function styleCache(who, O) { const k = who + JSON.stringify(O); if (!SC.has(k)) SC.set(k, styleOf(O, who)); return SC.get(k); }
export { disposeCharacter };
