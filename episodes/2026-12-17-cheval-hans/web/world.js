// Monde de « Hans, le cheval qui comptait » : la cour d'un manège berlinois (sable, façades colorées, fontaine, café), une écurie à droite
// (botte de foin, abreuvoir), le tableau noir du professeur sur un chevalet (S.board = texte à la craie) et un panneau BERLIN.
import { loadModels } from '../models.js';
import { buildExterieur } from '../library/exterieur.js';
export const DECK = 0;
export const BOARD = [-2.9, 0, -4.4];
export async function buildWorld(ctx) {
  const { THREE, P, world, add, box, toon } = ctx;
  const NC = { cast: false };
  const MK = await loadModels(ctx);
  const V = buildExterieur(ctx, MK, { style: 'village', seed: 41, sol: 'terre', enseignes: ['ÉCURIE', 'CAFÉ', 'ATELIER', 'BRASSERIE'], couleurs: ['#e8846a', '#f2c14e', '#a8c8f0', '#f4a6a0', '#8fd3c7'] });
  const M = (c) => toon({ color: c });
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const grp = (x, y, z, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; world.add(g); return g; };

  // ---------- tableau noir sur chevalet ----------
  const bg = grp(BOARD[0], 0, BOARD[2], 0.12);
  for (const sx of [-0.8, 0.8]) { const l = add(box(0.1, 2.0, 0.1), M('#7a4a2a'), sx, 1.0, -0.25, bg); l.rotation.x = -0.12; add(box(0.1, 1.6, 0.1), M('#7a4a2a'), sx, 0.8, 0.45, bg).rotation.x = 0.35; }
  add(box(2.2, 1.55, 0.1), M('#8a5a34'), 0, 1.65, 0, bg);
  const bc = cv(512, 380, () => {});
  const btex = new THREE.CanvasTexture(bc); btex.colorSpace = THREE.SRGBColorSpace;
  let last = null;
  const drawBoard = (txt) => { if (txt === last) return; last = txt; const g = bc.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 512, 380); gr.addColorStop(0, '#2c4a40'); gr.addColorStop(1, '#223a34'); g.fillStyle = gr; g.fillRect(0, 0, 512, 380);
    for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,255,255,${0.02 + (i % 5) * 0.012})`; g.beginPath(); g.ellipse((i * 97) % 512, (i * 61) % 380, 40 + (i % 7) * 12, 6, 0.3, 0, 7); g.fill(); }
    g.fillStyle = '#f4f1e6'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${txt.length > 4 ? 150 : 190}px Montserrat, "DejaVu Sans", sans-serif`; g.fillText(txt, 256, 195);
    g.strokeStyle = 'rgba(244,241,230,0.8)'; g.lineWidth = 6; g.beginPath(); g.moveTo(40, 335); g.lineTo(190, 330); g.moveTo(40, 350); g.lineTo(120, 348); g.stroke(); btex.needsUpdate = true; };
  drawBoard('3 × 7');
  add(new THREE.PlaneGeometry(2.0, 1.36), new THREE.MeshBasicMaterial({ map: btex }), 0, 1.65, 0.07, bg, NC);
  add(box(2.1, 0.08, 0.2), M('#6a4a2a'), 0, 0.86, 0.12, bg);

  // ---------- panneau BERLIN ----------
  const sg = grp(-2.5, 0, -1.9, 0.3);
  add(box(0.12, 2.3, 0.12), M('#5a3a28'), 0, 1.15, 0, sg);
  const st = new THREE.MeshBasicMaterial({ map: P.tex(cv(512, 160, (g, w, h) => { g.fillStyle = '#2f4f7f'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f4f1e6'; g.lineWidth = 8; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = '#f4f1e6'; g.font = '900 92px Montserrat, "DejaVu Sans", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BERLIN', w / 2, h / 2 + 4); })) });
  add(box(1.6, 0.56, 0.1), M('#271925'), 0, 2.2, 0, sg); add(new THREE.PlaneGeometry(1.5, 0.47), st, 0, 2.2, 0.06, sg, NC);

  // ---------- écurie (à droite) : façade, foin, abreuvoir, tonneaux ----------
  V.facade(10.6, -1.4, -90, { w: 5.2, etages: 1, enseigne: 'ÉCURIE', col: '#b0643a', vitrine: false, vitrines: false, auvent: false, porte: '#3a2a22', porteX: 0 });
  const bale = (x, z, ry = 0, y = 0) => { const b = add(box(1.0, 0.55, 0.6), M('#e8c050'), x, y + 0.28, z, world); b.rotation.y = ry; for (const dx of [-0.25, 0.25]) { const s = add(box(0.05, 0.57, 0.62), M('#8a5a2a'), dx, 0, 0, b); s.position.set(dx, 0, 0); } return b; };
  bale(8.6, -2.6, 0.3); bale(8.7, -3.5, -0.2); bale(8.6, -3.0, 0.1, 0.55); bale(8.9, 0.4, 0.5); bale(-8.4, -3.2, 0.2); bale(-8.2, -2.4, -0.3);
  const tr = grp(8.4, 0, 1.6, 0.2); add(box(1.8, 0.5, 0.6), M('#7a4a2a'), 0, 0.3, 0, tr); add(box(1.6, 0.06, 0.45), M('#5aa8e0'), 0, 0.55, 0, tr, NC);
  MK.put('donjon/barrel_small', 9.1, 0, -4.6, { s: 1.0 }); MK.put('donjon/barrel_large', 7.8, 0, -4.9, { s: 0.9 }); MK.put('campagne/wheelbarrow', -8.8, 0, 0.6, { s: 1.0, yaw: 40 });
  MK.put('campagne/crate_A_big', -9.3, 0, -1.0, { s: 0.9 }); MK.put('campagne/sack', -8.3, 0, -1.2, { s: 0.9 });
  for (const [x, z] of [[-3.2, -6.6], [4.4, -6.6], [-10.6, -3.2], [10.4, -5.8]]) MK.put('donjon/torch_lit', x, 0, z, { s: 1.4 });
  return { DECK: 0, clouds: [], state: (S, f) => { V.state(S, f); drawBoard(S.board || '3 × 7'); }, onLight: () => {} };
}
