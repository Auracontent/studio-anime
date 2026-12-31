// Monde de « Elle recule la pendule de l'école » (Vie quotidienne) : une salle de classe (buildInterieur 'classe').
// Mur du fond (z = Z0 = -4) : tableau noir (S.board 0..1 : « Heure d'Anaïs » s'écrit à la craie), grande horloge (S.min : minutes affichées, heure 8),
// fenêtre sur l'arrêt de bus (S.bus : { x 0..1.3, sc, brake, kid } dessiné dans un canvas), porte ouverte sur le couloir (S.door : angle 0..1.1).
// Chaise d'Anaïs sous l'horloge (S.chair : x), goûter de Basile sur sa table (S.snack 0..1).
// Bulle de pensée de l'explication (x = BX) : S.bub = { ph: 1|2|3, t 0..1, s, pop } : bus + horloge 8:33, porte qui ferme à 8:30, cinq minutes qui rattrapent.
import { loadModels } from '../models.js';
import { buildInterieur } from '../library/interieur.js';
export const Z0 = -4, CLX = -0.5, CLY = 2.35, CLR = 0.52, WINX = 1.9, WINY = 1.2, WINW = 1.5, WINH = 1.4, DOORX = 3.9, BX = 400;
export const BOARDX = -3.0;

export async function buildWorld(ctx) {
  const { THREE, P, world, add, box, toon } = ctx;
  const MK = await loadModels(ctx), NC = { cast: false };
  const M = (c, o = {}) => toon({ color: c, ...o }), BAS = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, fog: false, ...o });
  const grp = (x, y, z, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const A = buildInterieur(ctx, MK, { style: 'classe', at: [0, 0, 0], seed: 3112 });
  const FZ = Z0 + 0.04;   // plan des objets collés au mur du fond

  // ---------- tableau noir : craie qui s'écrit ----------
  const bc = cv(1024, 512, () => {}), bg = bc.getContext('2d');
  const bt = new THREE.CanvasTexture(bc); bt.colorSpace = THREE.SRGBColorSpace;
  let bKey = -1;
  const drawBoard = (p) => {
    const k = Math.round(p * 60); if (k === bKey) return; bKey = k;
    bg.fillStyle = '#2f5a48'; bg.fillRect(0, 0, 1024, 512);
    bg.fillStyle = 'rgba(255,255,255,0.05)'; for (let i = 0; i < 60; i++) bg.fillRect((i * 97) % 1000, (i * 53) % 480, 70, 14);
    bg.fillStyle = 'rgba(245,245,235,0.8)'; bg.font = '700 52px "Comic Sans MS", Montserrat, Arial'; bg.textBaseline = 'middle';
    bg.fillText('Lundi 12', 50, 70); bg.fillText('Dictée', 50, 140); bg.fillText('3 + 4 = 7', 560, 70);
    bg.strokeStyle = 'rgba(245,245,235,0.7)'; bg.lineWidth = 6; bg.beginPath(); bg.moveTo(50, 180); bg.lineTo(330, 186); bg.stroke();
    bg.save(); bg.beginPath(); bg.rect(0, 250, 1024 * p, 260); bg.clip();
    bg.fillStyle = '#ffe95a'; bg.font = '800 110px "Comic Sans MS", Montserrat, Arial'; bg.textAlign = 'center'; bg.fillText("Heure d'Anaïs", 512, 360);
    bg.strokeStyle = '#ffe95a'; bg.lineWidth = 10; bg.beginPath(); bg.moveTo(130, 440); bg.lineTo(880, 446); bg.stroke(); bg.restore();
    bt.needsUpdate = true;
  };
  drawBoard(0);
  add(box(3.5, 1.75, 0.1), M('#8a5a34'), BOARDX, 1.85, FZ, world, NC);
  add(new THREE.PlaneGeometry(3.3, 1.55), new THREE.MeshBasicMaterial({ map: bt, fog: false }), BOARDX, 1.85, FZ + 0.06, world, NC);
  add(box(3.5, 0.08, 0.2), M('#8a5a34'), BOARDX, 0.98, FZ + 0.1, world, NC);
  add(box(0.3, 0.05, 0.08), BAS('#f4f1e6'), BOARDX - 0.9, 1.03, FZ + 0.12, world, NC); add(box(0.3, 0.05, 0.08), BAS('#e8c44a'), BOARDX - 0.5, 1.03, FZ + 0.12, world, NC);

  // ---------- horloge d'école ----------
  const faceC = cv(512, 512, (g, w) => {
    g.fillStyle = '#fbf6e8'; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill();
    g.strokeStyle = '#271925'; g.lineCap = 'round';
    for (let i = 0; i < 60; i++) { const a = (i / 60) * Math.PI * 2, big = i % 5 === 0; g.lineWidth = big ? 12 : 4; g.beginPath(); g.moveTo(256 + Math.sin(a) * (big ? 190 : 214), 256 - Math.cos(a) * (big ? 190 : 214)); g.lineTo(256 + Math.sin(a) * 236, 256 - Math.cos(a) * 236); g.stroke(); }
    g.fillStyle = '#271925'; g.font = '800 62px Montserrat, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const n of [12, 3, 6, 9]) { const a = (n / 12) * Math.PI * 2; g.fillText(String(n), 256 + Math.sin(a) * 150, 256 - Math.cos(a) * 150 + 3); }
  });
  const clock = grp(CLX, CLY, FZ + 0.02);
  add(new THREE.CylinderGeometry(CLR + 0.07, CLR + 0.09, 0.1, 32), M('#d8433a'), 0, 0, 0.0, clock, NC).rotation.x = Math.PI / 2;
  add(new THREE.CircleGeometry(CLR, 40), new THREE.MeshBasicMaterial({ map: P.tex(faceC), fog: false }), 0, 0, 0.06, clock, NC);
  const hand = (len, wd, col, z) => { const p = grp(0, 0, z, clock); add(box(wd, len, 0.025), BAS(col), 0, len * 0.42, 0, p, NC); add(box(wd * 1.6, len * 0.18, 0.026), BAS(col), 0, -len * 0.1, 0, p, NC); return p; };
  const hMin = hand(CLR * 0.82, 0.035, '#271925', 0.085), hHour = hand(CLR * 0.55, 0.05, '#271925', 0.075);
  add(new THREE.CylinderGeometry(0.04, 0.04, 0.06, 12), BAS('#d8433a'), 0, 0, 0.1, clock, NC).rotation.x = Math.PI / 2;
  const setClock = (min) => { hMin.rotation.z = -(min / 60) * Math.PI * 2; hHour.rotation.z = -((8 + min / 60) / 12) * Math.PI * 2; };

  // ---------- fenêtre sur l'arrêt de bus : canvas redessiné quand le bus bouge ----------
  const wc = cv(512, 480, () => {}), wg = wc.getContext('2d');
  const wt = new THREE.CanvasTexture(wc); wt.colorSpace = THREE.SRGBColorSpace;
  let wKey = '';
  const drawWin = (b) => {
    const kk = `${Math.round(b.x * 200)}|${Math.round(b.sc * 20)}|${Math.round((b.brake || 0) * 10)}|${b.kid == null ? 'n' : Math.round(b.kid * 60)}|${b.rain ? 1 : 0}`; if (kk === wKey) return; wKey = kk;
    const g = wg, w = 512, h = 480;
    const sk = g.createLinearGradient(0, 0, 0, h * 0.6); sk.addColorStop(0, '#7ab8f2'); sk.addColorStop(1, '#e4f4ff'); g.fillStyle = sk; g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff'; for (const [x, y, r] of [[90, 70, 34], [130, 60, 40], [170, 76, 30], [380, 120, 26], [412, 112, 32]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    g.fillStyle = '#b8c8e0'; for (const [x, bw, bh] of [[10, 80, 150], [100, 60, 190], [170, 90, 130], [270, 70, 170], [350, 100, 150], [450, 70, 190]]) { g.fillRect(x, h * 0.62 - bh, bw, bh); g.fillStyle = '#e8f0ff'; for (let j = 0; j < 4; j++) g.fillRect(x + 10, h * 0.62 - bh + 14 + j * 30, 12, 14); g.fillStyle = '#b8c8e0'; }
    g.fillStyle = '#7ab05a'; g.fillRect(0, h * 0.62, w, 26);                                            // pelouse du fond
    g.fillStyle = '#9a98a8'; g.fillRect(0, h * 0.62 + 26, w, 120);                                      // route
    g.fillStyle = '#f4f1e6'; for (let x = 10; x < w; x += 90) g.fillRect(x, h * 0.62 + 84, 46, 6);
    g.fillStyle = '#d8d0c0'; g.fillRect(0, h * 0.62 + 146, w, 60);                                      // trottoir
    g.fillStyle = '#b8b0a0'; g.fillRect(0, h * 0.62 + 146, w, 8);
    // abribus (toit rouge, montants sombres, banc) + poteau « BUS » : posés sur la pelouse du fond (base y = 323)
    g.fillStyle = '#271925'; g.fillRect(66, 190, 214, 24); g.fillStyle = '#d8433a'; g.fillRect(70, 194, 206, 16);
    g.fillStyle = '#271925'; g.fillRect(74, 214, 10, 109); g.fillRect(262, 214, 10, 109); g.fillStyle = 'rgba(160,215,235,0.9)'; g.fillRect(84, 214, 178, 80); g.strokeStyle = '#271925'; g.lineWidth = 4; g.strokeRect(84, 214, 178, 80);
    g.fillStyle = '#7a5a38'; g.fillRect(100, 292, 140, 14); g.fillRect(106, 306, 10, 17); g.fillRect(226, 306, 10, 17);
    g.fillStyle = '#271925'; g.fillRect(366, 176, 12, 147); g.fillStyle = '#f2c230'; g.beginPath(); g.arc(372, 150, 52, 0, 7); g.fill(); g.strokeStyle = '#271925'; g.lineWidth = 7; g.stroke();
    g.fillStyle = '#271925'; g.font = '800 44px Montserrat, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BUS', 372, 154);
    // bus (de profil, roule vers la gauche) : x 0 = arrêt, 1 = hors cadre à droite ; sc = échelle (loin = petit)
    if (b.x < 1.25 && b.sc > 0.05) {
      const bx = 150 + b.x * 520, by = b.far ? 322 : 420, sc = b.sc, tilt = (b.brake || 0) * 0.05;
      g.save(); g.translate(bx, by); g.scale(sc, sc); g.rotate(-tilt);
      g.fillStyle = '#f2b822'; g.beginPath(); g.roundRect(-150, -118, 300, 110, 16); g.fill(); g.strokeStyle = '#271925'; g.lineWidth = 6; g.stroke();
      g.fillStyle = '#d98a14'; g.fillRect(-148, -38, 296, 14);
      g.fillStyle = '#bfe4f4'; for (let i = 0; i < 5; i++) { g.beginPath(); g.roundRect(-136 + i * 52, -104, 44, 42, 6); g.fill(); g.stroke(); }
      g.fillStyle = '#271925'; for (const x of [-95, 85]) { g.beginPath(); g.arc(x, -6, 26, 0, 7); g.fill(); g.fillStyle = '#9a98a8'; g.beginPath(); g.arc(x, -6, 11, 0, 7); g.fill(); g.fillStyle = '#271925'; }
      g.fillStyle = '#fff6c8'; g.fillRect(-152, -50, 10, 14);
      g.restore();
    }
    if (b.kid != null) {   // le nouveau (imperméable turquoise) descend et court vers la gauche
      const kx = 330 - b.kid * 420, ky = 458 - Math.abs(Math.sin(b.kid * 26)) * 10;
      g.fillStyle = '#25b5ae'; g.beginPath(); g.roundRect(kx - 20, ky - 80, 40, 64, 10); g.fill(); g.strokeStyle = '#271925'; g.lineWidth = 4; g.stroke();
      g.fillStyle = '#f0c8a0'; g.beginPath(); g.arc(kx, ky - 98, 20, 0, 7); g.fill(); g.stroke();
      g.strokeStyle = '#271925'; g.lineWidth = 6; const sw = Math.sin(b.kid * 30) * 10; g.beginPath(); g.moveTo(kx - 8, ky - 16); g.lineTo(kx - 8 - sw, ky + 8); g.moveTo(kx + 8, ky - 16); g.lineTo(kx + 8 + sw, ky + 8); g.stroke();
    }
    wt.needsUpdate = true;
  };
  drawWin({ x: 2, sc: 0 });
  const wx = WINX, wy = WINY, ww = WINW, wh = WINH, FRM = M('#ffffff');
  add(new THREE.PlaneGeometry(ww, wh), new THREE.MeshBasicMaterial({ map: wt, fog: false }), wx, wy + wh / 2, FZ + 0.06, world, NC);
  for (const [x, y, w_, h_] of [[wx, wy - 0.06, ww + 0.3, 0.12], [wx, wy + wh + 0.06, ww + 0.3, 0.12], [wx - ww / 2 - 0.06, wy + wh / 2, 0.12, wh + 0.2], [wx + ww / 2 + 0.06, wy + wh / 2, 0.12, wh + 0.2], [wx, wy + wh * 0.84, ww, 0.06]]) add(box(w_, h_, 0.2), FRM, x, y, FZ + 0.1, world, NC);
  add(box(ww + 0.5, 0.08, 0.36), FRM, wx, wy - 0.14, FZ + 0.22, world, NC);
  for (const k of [-1, 1]) add(box(0.3, wh + 0.5, 0.06), M('#e8573f'), wx + k * (ww / 2 + 0.32), wy + wh / 2, FZ + 0.3, world, NC);
  MK.put('meubles/cactus_small_B', wx + 0.35, wy - 0.1, FZ + 0.3, { s: 0.7 }); MK.put('meubles/cactus_small_A', wx - 0.4, wy - 0.1, FZ + 0.3, { s: 0.6 });

  // ---------- porte ouverte sur le couloir ----------
  const DW = 1.1, DH = 2.3;
  const corr = cv(256, 512, (g, w, h) => { g.fillStyle = '#e8d8b8'; g.fillRect(0, 0, w, h); g.fillStyle = '#6a8fb0'; g.fillRect(0, h * 0.55, w, h * 0.45); for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#d8433a' : '#3f7ad0'; g.fillRect(14 + i * 60, 90, 44, 280); g.fillStyle = '#271925'; g.fillRect(18 + i * 60, 100, 36, 4); } g.fillStyle = '#fff3c8'; g.fillRect(0, 0, w, 24); });
  add(new THREE.PlaneGeometry(DW, DH), new THREE.MeshBasicMaterial({ map: P.tex(corr), fog: false }), DOORX, DH / 2, FZ + 0.05, world, NC);
  for (const [x, y, w_, h_] of [[DOORX - DW / 2 - 0.07, DH / 2, 0.14, DH + 0.1], [DOORX + DW / 2 + 0.07, DH / 2, 0.14, DH + 0.1], [DOORX, DH + 0.05, DW + 0.28, 0.14]]) add(box(w_, h_, 0.22), M('#7a4a2c'), x, y, FZ + 0.1, world, NC);
  const doorG = grp(DOORX + DW / 2, 0, FZ + 0.12);
  add(box(DW - 0.04, DH, 0.07), M('#c8793a'), -DW / 2, DH / 2, 0, doorG, NC); add(box(DW - 0.3, DH - 0.7, 0.08), M('#e0a060'), -DW / 2, DH / 2 + 0.1, 0.01, doorG, NC);
  add(new THREE.SphereGeometry(0.05, 8, 6), BAS('#e8c44a'), -DW + 0.14, 1.05, 0.06, doorG, NC);
  { const sg = cv(256, 96, (g, w, h) => { g.fillStyle = '#1f4a8a'; g.fillRect(0, 0, w, h); g.fillStyle = '#f7f1e0'; g.font = '800 54px Montserrat, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('CE1', 128, 52); });
    add(new THREE.PlaneGeometry(0.6, 0.22), new THREE.MeshBasicMaterial({ map: P.tex(sg), fog: false }), DOORX, DH + 0.35, FZ + 0.12, world, NC); }

  // ---------- chaise d'Anaïs (sous l'horloge) et goûter de Basile ----------
  const chair = MK.put('meubles/chair_A', CLX - 0.5, 0, Z0 + 0.95, { yaw: 90, s: 0.95 });
  const snack = grp(1.2, 0.82, -0.62);
  add(box(0.3, 0.14, 0.2), M('#f2e8d0'), 0, 0.07, 0, snack, NC); add(new THREE.SphereGeometry(0.1, 10, 8), M('#e8433a'), 0.14, 0.2, 0.05, snack, NC); add(box(0.24, 0.06, 0.14), M('#8a5a34'), -0.04, 0.17, 0, snack, NC);

  // ---------- bulle de pensée de l'explication (loin du décor) : bus + horloge, porte, cinq minutes ----------
  const bub = grp(BX, 3.0, 0); bub.visible = false;
  const pc = cv(1024, 1024, () => {}), pg = pc.getContext('2d');
  const pt = new THREE.CanvasTexture(pc); pt.colorSpace = THREE.SRGBColorSpace;
  let pKey = '';
  const clockAt = (g, cx, cy, r, min, hr, col = '#fbf6e8') => {
    g.fillStyle = col; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.strokeStyle = '#271925'; g.lineWidth = 12; g.stroke();
    for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; g.lineWidth = 7; g.beginPath(); g.moveTo(cx + Math.sin(a) * r * 0.82, cy - Math.cos(a) * r * 0.82); g.lineTo(cx + Math.sin(a) * r * 0.94, cy - Math.cos(a) * r * 0.94); g.stroke(); }
    g.lineCap = 'round'; g.lineWidth = 14; const am = (min / 60) * 6.283, ah = ((hr + min / 60) / 12) * 6.283;
    g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(am) * r * 0.78, cy - Math.cos(am) * r * 0.78); g.stroke();
    g.lineWidth = 18; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(ah) * r * 0.5, cy - Math.cos(ah) * r * 0.5); g.stroke();
  };
  const drawBub = (B) => {
    const k = `${B.ph}|${Math.round(B.t * 40)}`; if (k === pKey) return; pKey = k;
    const g = pg; g.clearRect(0, 0, 1024, 1024); g.textAlign = 'center'; g.textBaseline = 'middle';
    const t = B.t, e = Math.min(1, t * 2.2);
    if (B.ph === 1) {   // 8:33 : le bus arrive
      clockAt(g, 512, 380, 250, 33, 8);
      g.fillStyle = '#271925'; g.font = '800 120px Montserrat, Arial'; g.fillText('8:33', 512, 720);
      const bx = 1000 - e * 560; g.save(); g.translate(bx, 880); g.fillStyle = '#f2b822'; g.beginPath(); g.roundRect(-190, -90, 380, 110, 20); g.fill(); g.strokeStyle = '#271925'; g.lineWidth = 8; g.stroke();
      g.fillStyle = '#bfe4f4'; for (let i = 0; i < 4; i++) { g.beginPath(); g.roundRect(-170 + i * 86, -76, 70, 44, 8); g.fill(); g.stroke(); } g.fillStyle = '#271925'; for (const x of [-110, 100]) { g.beginPath(); g.arc(x, 22, 30, 0, 7); g.fill(); } g.restore();
    } else if (B.ph === 2) {   // la pendule dit 8:30 : la porte se ferme
      clockAt(g, 330, 380, 210, 30, 8);
      g.fillStyle = '#271925'; g.font = '800 100px Montserrat, Arial'; g.fillText('8:30', 330, 690);
      const ang = e; g.save(); g.translate(560, 200); g.fillStyle = '#6a8fb0'; g.fillRect(40, 0, 300, 560); g.strokeStyle = '#271925'; g.lineWidth = 10; g.strokeRect(40, 0, 300, 560);
      g.fillStyle = '#c8793a'; g.fillRect(40 + 300 * (1 - ang), 0, 300 * ang, 560); g.strokeRect(40 + 300 * (1 - ang), 0, 300 * ang, 560); g.restore();
      g.fillStyle = '#d8433a'; g.font = '800 90px Montserrat, Arial'; g.fillText('FERMÉE', 760, 820);
    } else {   // + 5 minutes de pendule : la porte reste ouverte
      clockAt(g, 330, 400, 210, 25 + e * 5, 8);
      g.strokeStyle = '#ffe14a'; g.lineWidth = 36; g.lineCap = 'round'; g.beginPath(); g.arc(330, 400, 270, -Math.PI * 0.5 + 0.1, -Math.PI * 0.5 + 0.1 + 0.55 * 6.283 * 0.2 * (0.4 + 0.6 * e)); g.stroke();
      g.fillStyle = '#ffe14a'; g.strokeStyle = '#271925'; g.lineWidth = 8; g.font = '800 170px Montserrat, Arial'; g.strokeText('+5 min', 600, 760); g.fillText('+5 min', 600, 760);
      g.save(); g.translate(660, 140); g.fillStyle = '#6a8fb0'; g.fillRect(40, 0, 300, 480); g.strokeStyle = '#271925'; g.lineWidth = 10; g.strokeRect(40, 0, 300, 480);
      g.fillStyle = '#c8793a'; g.fillRect(40, 0, 70, 480); g.restore();
      g.fillStyle = '#3aa86a'; g.font = '800 90px Montserrat, Arial'; g.fillText('OUVERTE', 520, 900);
    }
    pt.needsUpdate = true;
  };
  add(new THREE.CircleGeometry(1.8, 48), new THREE.MeshBasicMaterial({ color: '#fff8ec', transparent: true, opacity: 0.98, depthWrite: false }), 0, 0, -0.02, bub, NC);
  add(new THREE.RingGeometry(1.74, 1.9, 56), BAS('#271925'), 0, 0, -0.01, bub, NC);
  add(new THREE.PlaneGeometry(2.9, 2.9), new THREE.MeshBasicMaterial({ map: pt, transparent: true, depthWrite: false, fog: false }), 0, 0, 0.0, bub, NC);
  for (const [x, y, s] of [[-1.45, -1.95, 0.26], [-1.1, -2.4, 0.14]]) { add(new THREE.CircleGeometry(s, 16), BAS('#fff8ec'), x, y, 0, bub, NC); add(new THREE.RingGeometry(s * 0.9, s * 1.12, 16), BAS('#271925'), x, y, 0.001, bub, NC); }
  add(box(18, 18, 0.1), BAS('#d6e6f2'), BX, 3, -0.45, world, NC);

  return {
    DECK: 0, clouds: [], lights: A.lights,
    state(S, f) {
      A.state(S, f);
      setClock(S.min ?? 20); drawBoard(S.board ?? 0);
      drawWin(S.bus ?? { x: 2, sc: 0 });
      doorG.rotation.y = (S.door ?? 1.1);
      chair.position.x = S.chairX ?? CLX - 0.5;
      snack.visible = (S.snack ?? 0) > 0.01; snack.position.y = 0.82 + (1 - Math.min(1, S.snack ?? 0)) * 0.5; snack.scale.setScalar(Math.min(1, (S.snack ?? 0) * 1.5) + 0.001);
      const B = S.bub; bub.visible = !!B;
      if (B) { drawBub(B); bub.scale.setScalar(B.s * (B.pop ?? 1)); }
    },
    onLight() {},
  };
}
