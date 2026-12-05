// Chutes et rebonds réalistes (cannon-es, repris de l'idée du pack Stick3D) : des objets qui tombent, rebondissent,
// roulent et se cognent entre eux, au lieu d'une trajectoire faite à la main.
//
// La simulation est CALCULÉE UNE FOIS au chargement (« cuite ») pour toutes les images : chaque image se rend ensuite
// toute seule (rendu en parallèle, image prise au hasard) et toujours de la même façon (pas de hasard).
//
//   // story.js
//   import { tumble } from '../physics.js';
//   export const CHUTE = tumble({ f0: 300, n: 120, ground: DECK, bounce: 0.45, bodies: [
//     { shape: 'box', size: [0.4, 0.3, 0.4], at: [2, 3, 0], vel: [-1, 0, 0], spin: [0, 2, 4] },   // une caisse
//     { shape: 'sphere', r: 0.12, at: [2.2, 3.5, 0.1], vel: [-0.5, 1, 0] },                       // une orange
//   ], walls: [{ at: [0, 0.45, 0], size: [2, 0.9, 0.6] }] });                                      // un étal (boîte fixe)
//   export const PHYSICS = [CHUTE];          // tools/events.mjs pose un bruit de choc sur chaque rebond (CHUTE.hits)
//
//   // world.js
//   import { CHUTE } from './story.js';
//   ... dans state(S, f) :  CHUTE.apply(caisse, 0, f, { pivotY: -0.15 }); CHUTE.apply(orange, 1, f);   // pivotY : voir apply()
//
// Une carte de personnage ou d'objet (actorsAt) peut aussi suivre un corps : const p = CHUTE.at(1, f) -> { pos, quat, squash, roll }.
// `squash` (0 à 1) vaut 1 au moment d'un choc et retombe en 6 images : écrasement de dessin animé (apply() le fait seul).
import * as CANNON from './lib/cannon-es.js';

const STEP = 1 / 120, SUB = 4;   // 4 pas de 1/120 s par image à 30 i/s

export function tumble({ f0 = 0, n = 90, ground = 0, bounce = 0.45, friction = 0.4, gravity = -9.82, bodies = [], walls = [], hitMin = 1.2, squash = 0.18 } = {}) {
  const world = new CANNON.World({ gravity: new CANNON.Vec3(0, gravity, 0) });
  world.allowSleep = true;
  const mat = new CANNON.Material('m');
  world.addContactMaterial(new CANNON.ContactMaterial(mat, mat, { friction, restitution: bounce }));
  const floor = new CANNON.Body({ mass: 0, material: mat, shape: new CANNON.Plane() });
  floor.quaternion.setFromEuler(-Math.PI / 2, 0, 0); floor.position.set(0, ground, 0); world.addBody(floor);
  for (const w of walls) {
    const s = w.size || [1, 1, 1], b = new CANNON.Body({ mass: 0, material: mat, shape: new CANNON.Box(new CANNON.Vec3(s[0] / 2, s[1] / 2, s[2] / 2)) });
    b.position.set(...w.at); if (w.yaw) b.quaternion.setFromEuler(0, w.yaw, 0); world.addBody(b);
  }
  const B = bodies.map((d, i) => {
    const shape = d.shape === 'sphere' ? new CANNON.Sphere(d.r ?? 0.15)
      : d.shape === 'cylinder' ? new CANNON.Cylinder(d.r ?? 0.15, d.r ?? 0.15, d.h ?? 0.4, 12)
      : new CANNON.Box(new CANNON.Vec3(...(d.size || [0.3, 0.3, 0.3]).map((v) => v / 2)));
    const b = new CANNON.Body({ mass: d.mass ?? 1, material: mat, shape, linearDamping: d.damp ?? 0.05, angularDamping: d.spinDamp ?? 0.2 });
    b.position.set(...d.at); if (d.vel) b.velocity.set(...d.vel); if (d.spin) b.angularVelocity.set(...d.spin);
    if (d.rot) b.quaternion.setFromEuler(...d.rot);
    b.sleepSpeedLimit = 0.15; b.sleepTimeLimit = 0.4; b.index = i; world.addBody(b); return b;
  });
  const hits = [], lastHit = B.map(() => -99);
  let cur = 0;
  B.forEach((b, i) => b.addEventListener('collide', (e) => {
    const v = Math.abs(e.contact.getImpactVelocityAlongNormal());
    if (v < hitMin || cur - lastHit[i] < 3) return;   // un bruit par rebond, pas une rafale
    lastHit[i] = cur; hits.push({ f: cur, i, k: +Math.min(1, v / 6).toFixed(2) });
  }));
  // cuisson : une pose par corps et par image, de f0 à f0 + n
  const track = B.map(() => []);
  const save = () => B.forEach((b, i) => track[i].push([b.position.x, b.position.y, b.position.z, b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w]));
  save();
  for (let k = 1; k <= n; k++) { cur = f0 + k; for (let s = 0; s < SUB; s++) world.step(STEP); save(); }
  const at = (i, f) => {
    const t = track[i], k = Math.max(0, Math.min(t.length - 1, Math.round(f - f0))), p = t[k];
    const h = hits.filter((x) => x.i === i && x.f <= f && f - x.f < 6).pop();
    const sq = h ? h.k * (1 - (f - h.f) / 6) : 0;
    const q = p.slice(3), roll = Math.atan2(2 * (q[3] * q[2] + q[0] * q[1]), 1 - 2 * (q[1] * q[1] + q[2] * q[2]));
    return { pos: p.slice(0, 3), quat: q, squash: sq, roll };
  };
  // pivotY : où est l'origine du modèle par rapport au centre du corps (les modèles KayKit ont l'origine en bas :
  // pivotY = -hauteur / 2), pour que l'objet ne flotte pas et ne s'enfonce pas dans le sol.
  const apply = (obj, i, f, { pivotY = 0 } = {}) => {
    const s = at(i, f), q = s.quat, x = q[0], y = q[1], z = q[2], w = q[3];
    const up = [2 * (x * y - w * z), 1 - 2 * (x * x + z * z), 2 * (y * z + w * x)];   // axe Y local tourné
    obj.position.set(s.pos[0] + up[0] * pivotY, s.pos[1] + up[1] * pivotY, s.pos[2] + up[2] * pivotY); obj.quaternion.set(...q);
    const k = obj.userData.baseScale ?? (obj.userData.baseScale = obj.scale.x);
    obj.scale.set(k * (1 + squash * s.squash * 0.5), k * (1 - squash * s.squash), k * (1 + squash * s.squash * 0.5));
    return s;
  };
  return { f0, n, hits: hits.sort((a, b) => a.f - b.f), at, apply };
}
