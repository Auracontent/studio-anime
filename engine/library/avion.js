// Library: avion de ligne bimoteur (Pourkoipa original, sans logo : fuselage blanc, bande rouge, dérive rouge). Vrai 3D fait de primitives.
// Longueur 48 m, envergure 48 m, nez vers +x. makeAvion(ctx, { scale }) -> { g, set(o), WH, nose }.
// set({ x, y, z, yaw, pitch, roll, fan, gear, nose }) : y = hauteur des roues au-dessus du sol ; fan = angle des soufflantes (rad) ;
// gear 0..1 (sorti = 1) ; nose 0..1 = train avant écrasé (le nez s'abaisse tout seul de 5°).
export const WH = 4.15;           // origine du fuselage -> bas des roues principales (m, échelle 1)
export function makeAvion(ctx, { scale = 1, body = '#f6f4ee', stripe = '#d8321f' } = {}) {
  const { THREE, P, world, add, toon } = ctx;
  const G = new THREE.Group(); G.rotation.order = 'YZX'; world.add(G);
  const S = new THREE.Group(); S.scale.setScalar(scale); G.add(S);
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  // texture du fuselage : u = tour (flancs en u ≈ 0 et 0.5), v = longueur
  const tx = cv(1024, 512, (g, w, h) => {
    g.fillStyle = body; g.fillRect(0, 0, w, h);
    for (const u0 of [0, 0.5]) {
      const x0 = u0 * w;
      g.fillStyle = stripe; for (const dx of [-0.001, 0.0]) { const xx = x0 + (u0 ? 0.0 : 0) + 0.012 * w; g.fillRect(((xx + dx * w) % w + w) % w, 0, 0.022 * w, h); }
      g.fillStyle = '#273a5a';
      for (let i = 0; i < 38; i++) {
        const y = 14 + i * (h - 28) / 37; const ux = u0 === 0 ? (1 - 0.034) * w : (0.5 + 0.012) * w;
        g.fillRect(ux, y - 4, 0.02 * w, 8);
      }
    }
  });
  const mBody = toon({ color: body }), mTex = toon({ map: P.tex(tx, 1, 1) }), mDark = toon({ color: '#1f2a44' }), mRed = toon({ color: stripe }), mGrey = toon({ color: '#c6cad3' }), mTyre = toon({ color: '#26262c' });
  // fuselage
  const fus = add(new THREE.CylinderGeometry(2.5, 2.5, 28, 28, 1, true), mTex, 2, 0, 0, S); fus.rotation.z = -Math.PI / 2;
  const nose = add(new THREE.SphereGeometry(2.5, 20, 14), mBody, 16, 0, 0, S); nose.scale.set(3, 1, 1);
  const tail = add(new THREE.CylinderGeometry(2.5, 0.7, 12, 24), mBody, -18, 0.35, 0, S); tail.rotation.z = -Math.PI / 2;
  for (const s of [-1, 1]) { const w = add(new THREE.BoxGeometry(1.7, 0.75, 0.3), mDark, 19.2, 0.75, s * 1.95, S, { cast: false }); w.rotation.y = -s * 0.42; }
  // ailes (en flèche) et empennage
  const flat = (pts, depth, mat, y) => {
    const sh = new THREE.Shape(); pts.forEach(([a, b], i) => (i ? sh.lineTo(a, b) : sh.moveTo(a, b))); sh.closePath();
    const gg = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false }); const m = add(gg, mat, 0, y, 0, S); m.rotation.x = Math.PI / 2; return m;
  };
  for (const s of [1, -1]) {
    const gr = new THREE.Group(); gr.scale.z = s; S.add(gr);
    const w = flat([[6, 0], [-5, 23], [-9, 23], [-8, 0]], 0.5, mGrey, -1.0); gr.add(w);
    const t = flat([[-16, 0], [-22.5, 8], [-25.5, 8], [-22, 0]], 0.3, mGrey, 0.4); gr.add(t);
    gr.add(add(new THREE.BoxGeometry(2.4, 0.5, 0.5), mRed, -9.5, -0.9, 23, gr)); // saumon de bout d'aile
  }
  { const sh = new THREE.Shape(); [[-13, 1.8], [-20, 10.8], [-23.5, 10.8], [-22, 1.6]].forEach(([a, b], i) => (i ? sh.lineTo(a, b) : sh.moveTo(a, b))); sh.closePath();
    const gg = new THREE.ExtrudeGeometry(sh, { depth: 0.5, bevelEnabled: false }); gg.translate(0, 0, -0.25); add(gg, mRed, 0, 0, 0, S); }
  // moteurs : nacelle, entrée sombre, soufflante qui tourne
  const fans = [];
  for (const s of [-1, 1]) {
    const e = new THREE.Group(); e.position.set(3.5, -2.6, s * 9); S.add(e);
    const nac = add(new THREE.CylinderGeometry(1.6, 1.4, 5.6, 20), mGrey, 0, 0, 0, e); nac.rotation.z = -Math.PI / 2;
    add(new THREE.CylinderGeometry(1.45, 1.45, 0.4, 20), mDark, 2.85, 0, 0, e).rotation.z = Math.PI / 2;
    add(new THREE.TorusGeometry(1.5, 0.18, 8, 22), mBody, 2.8, 0, 0, e).rotation.y = Math.PI / 2;
    const fan = new THREE.Group(); fan.position.set(2.95, 0, 0); e.add(fan);
    for (let k = 0; k < 6; k++) { const b = add(new THREE.BoxGeometry(0.1, 2.5, 0.35), mBody, 0, 0, 0, fan, { cast: false }); b.rotation.x = k * Math.PI / 6; }
    add(new THREE.ConeGeometry(0.4, 0.8, 10), mRed, 0.3, 0, 0, fan, { cast: false }).rotation.z = -Math.PI / 2;
    add(new THREE.BoxGeometry(3.2, 1.6, 0.45), mGrey, 0.2, 1.6, 0, e, { cast: false });
    fans.push(fan);
  }
  // trains d'atterrissage
  const mkWheels = (n, r, sp) => { const g = new THREE.Group(); for (let i = 0; i < n; i++) { const w = add(new THREE.CylinderGeometry(r, r, 0.45, 14), mTyre, 0, 0, (i - (n - 1) / 2) * sp, g); w.rotation.x = Math.PI / 2; add(new THREE.CylinderGeometry(r * 0.5, r * 0.5, 0.5, 8), mGrey, 0, 0, (i - (n - 1) / 2) * sp, g, { cast: false }).rotation.x = Math.PI / 2; } return g; };
  const gearG = new THREE.Group(); S.add(gearG);
  for (const s of [-1, 1]) {
    const gg = new THREE.Group(); gg.position.set(-2.5, -2.0, s * 4.2); gearG.add(gg);
    add(new THREE.CylinderGeometry(0.2, 0.2, 1.6, 8), mGrey, 0, -0.8, 0, gg); const wh = mkWheels(2, 0.62, 0.9); wh.position.set(0, -1.52, 0); gg.add(wh);
  }
  const noseG = new THREE.Group(); noseG.position.set(17, -2.2, 0); S.add(noseG);
  add(new THREE.CylinderGeometry(0.17, 0.17, 1.4, 8), mGrey, 0, -0.7, 0, noseG); { const wh = mkWheels(2, 0.5, 0.7); wh.position.set(0, -1.4, 0); noseG.add(wh); }
  const WL = 4.15;
  const set = (o = {}) => {
    const sc = scale, pitch = (o.pitch || 0) - 0.09 * (o.nose || 0), yaw = o.yaw || 0, roll = o.roll || 0;
    G.rotation.set(roll, yaw, pitch, 'YZX');
    // la hauteur donnée est celle des roues principales (ou du bas du train) : on remonte l'origine
    const lift = (o.y || 0) + sc * (2.5 * Math.sin(pitch) + WL * Math.cos(pitch));
    G.position.set(o.x || 0, lift, o.z || 0); G.visible = o.vis !== false;
    fans.forEach((f, i) => { f.rotation.x = (o.fan || 0) * (i ? -1 : 1); });
    gearG.visible = noseG.visible = (o.gear ?? 1) > 0.5;
    noseG.scale.y = 1 - 0.85 * (o.nose || 0); noseG.position.y = -2.2 + 0.0;
  };
  return { g: G, set, fans, nose: noseG };
}
