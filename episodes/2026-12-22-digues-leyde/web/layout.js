// Repères communs à world.js et story.js : la digue (z ≈ 0, la mer est derrière, z > 2), la plaine inondable (polder, z < 0), Leyde (murs z ≈ -61), forts espagnols, bateaux.
export const DIKE_H = 1.9, BEYOND_Y = 1.0, GATE_Z = -58, QUAY_Y = 0.65, TUB = [300, 0, 0];
export const FORTS = [[-16, -22, 4.2], [17, -31, 4.2], [-4, -47, 4.2], [8, -9, 3.0]];   // [x, z, rayon] ; le dernier = camp abandonné (marmite) près de la digue
export const FORT_H = 0.9;
export const MILLS = [[-30, -14, 1.2], [28, -44, 1.2], [-38, -52, 1.2]];
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ramp = (f, a, b) => cl((f - a) / (b - a));
const sm = (t) => t * t * (3 - 2 * t);
// niveau de l'eau dans la plaine (le sol est à y = 0) et hauteur des vagues
export const seaY = (f) => (f < 41 ? 0.16 : f < 340 ? -0.75 : f < 690 ? -0.75 + 0.82 * sm(ramp(f, 345, 430)) : f < 1193 ? 0.07 : 0.07 + 0.5 * sm(ramp(f, 1193, 1300)));
export const seaAmp = (f) => (f < 340 ? 0.1 : f < 1193 ? 0.04 : 0.04 + 0.16 * sm(ramp(f, 1193, 1260)));
export const floodD = (f) => (f < 340 ? 0 : 6 + 24 * sm(ramp(f, 340, 500)) + 12 * sm(ramp(f, 500, 690))) + 30 * sm(ramp(f, 1193, 1300));   // distance du front d'eau depuis la digue
// bateaux plats : 5, arrivent en 688-772, restent échoués, repartent vers les murs en 1193-1400
const START = [[-2.5, -5], [3.0, -7], [-8, -9], [9, -4], [0.5, -11]];
const STUCK = [[-2.5, -24], [4, -27], [-9, -30], [10, -21.5], [1, -33.5]];
const ARRIVE = [[-6.5, -53], [-3.2, -51.5], [0.6, -54], [4.2, -52], [7.6, -54]];
export const boatPose = (i, f) => {
  if (f < 688) return null;
  let a, b, t;
  if (f < 772) { a = START[i]; b = STUCK[i]; t = sm(ramp(f, 688 + i * 3, 772)); }
  else if (f < 1193) { a = b = STUCK[i]; t = 0; }
  else { a = STUCK[i]; b = ARRIVE[i]; t = sm(ramp(f, 1193 + i * 4, 1400)); }
  const x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t;
  const stuck = f >= 772 && f < 1210;
  return { x, z, yaw: Math.PI / 2 + (i - 2) * 0.07, stuck, roll: stuck ? 0.1 * (i % 2 ? 1 : -1) : 0.02 * Math.sin(f * 0.1 + i) };
};
