// Monde de « Nollet et le ballon » : cuisine d'aujourd'hui (x = 0), salon doré de la cour (x = 100), cour du couvent (x = 200).
// Objets 3D animés par worldAt : ballon jaune, filet d'eau qui se courbe, bouts de papier, fil de fer (avec impulsion qui court).
import { loadModels } from '../models.js';
import { buildInterieur } from '../library/interieur.js';
import { buildExterieur } from '../library/exterieur.js';
export const TAP = [-0.8, 1.12, -3.3];   // bec du robinet (cuisine)
export async function buildWorld(ctx) {
  const { THREE, world, add, toon } = ctx;
  const MK = await loadModels(ctx);
  const A = buildInterieur(ctx, MK, { style: 'cuisine', at: [0, 0, 0], seed: 21 });
  const B = buildInterieur(ctx, MK, { style: 'salon', at: [100, 0, 0], w: 18, d: 12, h: 5.2, seed: 77, sol: 'damier', solCol: ['#f6ecd8', '#c9a14a'],
    murs: { haut: '#f4e2a8', bas: '#fff1d8', liseré: '#d9a228' }, dehors: 'jour' });
  for (const x of [-6.5, -3.2, 3.2, 6.5]) { B.put('meubles/lamp_standing', x, -5.4, { s: 1.15 }); B.put('donjon/candle_lit', x + 0.5, -5.2, { s: 1.5 }); }
  B.put('meubles/pictureframe_large_A', -2.6, -5.8, { y: 2.4, s: 1.6 }); B.put('meubles/pictureframe_large_A', 2.6, -5.8, { y: 2.4, s: 1.6 });
  B.put('meubles/armchair_pillows', -7.6, -3.4, { yaw: 40, s: 1.2 }); B.put('meubles/armchair_pillows', 7.6, -3.4, { yaw: -40, s: 1.2 });
  const C = buildExterieur(ctx, MK, { style: 'chateau', at: [200, 0, 0], seed: 5, sol: 'pierre' });
  const ball = new THREE.Group(); world.add(ball);
  const bm = add(new THREE.SphereGeometry(0.3, 24, 18), toon({ color: '#ffcf2a' }), 0, 0, 0, ball); bm.scale.set(1, 1.14, 1);
  add(new THREE.ConeGeometry(0.05, 0.1, 8), toon({ color: '#e0a010' }), 0, -0.36, 0, ball).rotation.x = Math.PI;
  add(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshBasicMaterial({ color: '#fff7c8' }), -0.12, 0.14, 0.24, ball, { cast: false });
  ball.visible = false;
  const wmat = new THREE.MeshBasicMaterial({ color: '#8fd4f4' }); let stream = null, skey = '';
  const bits = []; for (let i = 0; i < 6; i++) { const m = add(new THREE.PlaneGeometry(0.1, 0.07), toon({ color: i % 2 ? '#fffdf4' : '#ffe9a8', side: THREE.DoubleSide }), 0, 0, 0, world, { cast: false }); m.visible = false; bits.push(m); }
  const wireMat = new THREE.MeshBasicMaterial({ color: '#3a3430' }); let wire = null, wkey = '';
  const pulse = add(new THREE.SphereGeometry(0.16, 12, 10), new THREE.MeshBasicMaterial({ color: '#fff3a0', transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }), 0, 0, 0, world, { cast: false }); pulse.visible = false; pulse.userData.ndSkip = true;
  const state = (S, f) => {
    A.state(S, f); B.state(S, f); C.state(S, f);
    const b = S.balloon; ball.visible = !!b;
    if (b) { ball.position.set(b[0], b[1], b[2]); ball.rotation.set(0, 0, S.ballRoll || 0); ball.scale.setScalar(S.ballS || 1); }
    const k = S.stream == null ? '' : JSON.stringify([S.stream, S.bend]);
    if (k !== skey) {
      skey = k; if (stream) { world.remove(stream); stream.geometry.dispose(); stream = null; }
      if (S.stream != null) {
        const pts = [], n = 18, dev = S.bend ?? [TAP[0], 0, TAP[2]], ground = 0.82;
        for (let i = 0; i <= n; i++) { const t = i / n, y = TAP[1] + (ground - TAP[1]) * t, pull = t * t * S.stream;
          pts.push(new THREE.Vector3(TAP[0] + (dev[0] - TAP[0]) * pull, y, TAP[2] + (dev[2] - TAP[2]) * pull)); }
        stream = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 36, 0.022, 6, false), wmat); world.add(stream);
      }
    }
    bits.forEach((m, i) => { const p = S.bits && S.bits[i]; m.visible = !!p; if (p) { m.position.set(p[0], p[1], p[2]); m.rotation.set(p[3] || 0, p[4] || 0, p[5] || 0); } });
    const wk = S.wire ? JSON.stringify(S.wire) : '';
    if (wk !== wkey) { wkey = wk; if (wire) { world.remove(wire); wire.geometry.dispose(); wire = null; }
      if (S.wire) { wire = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(S.wire.map((p) => new THREE.Vector3(...p))), 80, 0.025, 5, false), wireMat); world.add(wire); } }
    wireMat.color.set(S.wireGlow > 0 ? '#ffe36a' : '#3a3430');
    pulse.visible = !!S.pulse; if (S.pulse) { pulse.position.set(...S.pulse); pulse.scale.setScalar(S.pulseS || 1); }
  };
  return { DECK: 0, clouds: C.clouds || [], state, onLight: () => {} };
}
