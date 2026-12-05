// Library piece: automobile ouverte de 1904 (châssis haut, grandes roues à rayons, capot noir, cuivres, deux banquettes, volant, portière qui s'ouvre).
// makeCar(ctx, { col, trim }) -> { g, set(x, z, { ry, rot, door, vis, y, roll, jolt }), SEAT }
//  Roule vers +x ; on la voit côté +z (la portière est de ce côté). rot = angle des roues (rad), door 0..1, jolt = petit tremblement (m).
//  SEAT = positions (x, y, z) relatives des cartes assises, à l'échelle : back (banquette arrière), front (conducteur). scale = taille de la voiture (1.35 pour le casting v5).
export function makeCar(ctx, { col = '#b83a2a', trim = '#d9a82a', seatCol = '#6a3f26', scale = 1.35 } = {}) {
  const { THREE, world, add, box, toon } = ctx;
  const g = new THREE.Group(); world.add(g); g.scale.setScalar(scale);   // scale 1.35 : les personnages du casting v5 font 2,7 m
  const M = (c) => toon({ color: c }), body = M(col), dark = M('#1f1a1d'), brass = M(trim), metal = M('#b9bec6'), seat = M(seatCol), wood = M('#8a5a32');
  const NC = { cast: false };
  // châssis + plancher
  add(box(3.2, 0.14, 1.2), dark, 0, 0.5, 0, g);
  add(box(0.06, 0.12, 1.4), dark, 0.0, 0.46, 0, g);
  // capot (avant, +x) + calandre en cuivre + phares
  add(box(1.1, 0.62, 0.95), body, 1.05, 0.88, 0, g); add(box(1.12, 0.06, 0.99), dark, 1.05, 1.2, 0, g);
  add(box(0.08, 0.66, 0.9), brass, 1.62, 0.88, 0, g);
  for (const sz of [-0.34, 0.34]) { add(new THREE.SphereGeometry(0.15, 10, 8), brass, 1.72, 1.02, sz, g, NC); add(new THREE.SphereGeometry(0.09, 8, 6), new THREE.MeshBasicMaterial({ color: '#fff3b0', fog: false }), 1.82, 1.02, sz, g, NC); }
  for (let i = 0; i < 4; i++) add(box(0.03, 0.5, 0.012), dark, 1.66, 0.88, -0.3 + i * 0.2, g, NC);
  // caisse : flancs bas, dossiers ; l'intérieur reste ouvert (on voit les passagers)
  add(box(1.9, 0.1, 1.2), body, -0.55, 0.62, 0, g);                       // plancher de la caisse
  for (const sz of [-1, 1]) { add(box(1.9, 0.5, 0.07), body, -0.55, 0.9, sz * 0.58, g); add(box(1.92, 0.05, 0.1), brass, -0.55, 1.17, sz * 0.58, g, NC); }
  add(box(0.07, 0.5, 1.2), body, -1.5, 0.9, 0, g);                         // arrière
  add(box(0.4, 0.2, 0.9), M('#4a3322'), -1.78, 0.62, 0, g);                // malle arrière
  // banquettes : assise + dossier
  for (const [sx, w] of [[-0.78, 0.5], [0.28, 0.5]]) { add(box(w, 0.14, 1.0), seat, sx, 0.78, 0, g); add(box(0.12, 0.55, 1.0), seat, sx - w / 2 - 0.02, 1.0, 0, g); }
  // pare-brise + volant
  add(box(0.04, 0.5, 0.95), new THREE.MeshBasicMaterial({ color: '#cfeaf5', transparent: true, opacity: 0.35, fog: false }), 0.52, 1.45, 0, g, NC);
  for (const sz of [-0.47, 0.47]) add(box(0.04, 0.5, 0.04), brass, 0.52, 1.45, sz, g, NC);
  const st = add(new THREE.CylinderGeometry(0.2, 0.2, 0.025, 14), dark, 0.38, 1.18, 0.2, g, NC); st.rotation.set(0.5, 0, 0.4);
  const col_ = add(box(0.04, 0.04, 0.5), dark, 0.42, 1.0, 0.2, g, NC); col_.rotation.z = 0.7;
  // ailes + marchepied
  for (const sz of [-1, 1]) for (const sx of [1.3, -1.25]) { const a = add(box(0.9, 0.05, 0.28), dark, sx, 0.66, sz * 0.82, g, NC); a.rotation.z = sx > 0 ? 0.0 : 0; }
  for (const sz of [-1, 1]) add(box(1.5, 0.05, 0.3), wood, -0.4, 0.4, sz * 0.8, g, NC);
  // portière (côté +z) : charnière à l'avant (x = 0.38), s'ouvre vers l'extérieur
  const doorPivot = new THREE.Group(); doorPivot.position.set(0.38, 0, 0.62); g.add(doorPivot);
  add(box(0.7, 0.46, 0.05), body, -0.35, 0.88, 0, doorPivot); add(box(0.72, 0.04, 0.07), brass, -0.35, 1.13, 0, doorPivot, NC); add(box(0.08, 0.04, 0.07), metal, -0.6, 1.0, 0.02, doorPivot, NC);
  // roues
  const wheels = [];
  for (const [sx, sz, r] of [[1.15, 0.78, 0.4], [1.15, -0.78, 0.4], [-1.05, 0.8, 0.46], [-1.05, -0.8, 0.46]]) {
    const w = new THREE.Group(); w.position.set(sx, r, sz); g.add(w);
    const t = add(new THREE.TorusGeometry(r - 0.04, 0.07, 6, 24), dark, 0, 0, 0, w);
    add(new THREE.TorusGeometry(r - 0.1, 0.02, 4, 20), wood, 0, 0, 0.0, w, NC);
    for (let k = 0; k < 6; k++) { const s = add(box(2 * (r - 0.08), 0.035, 0.035), wood, 0, 0, 0, w, NC); s.rotation.z = k * Math.PI / 6; }
    add(new THREE.CylinderGeometry(0.07, 0.07, 0.12, 8), brass, 0, 0, 0, w, NC).rotation.x = Math.PI / 2;
    wheels.push(w);
  }
  const SEAT = { back: [-0.78 * scale, 0.6, -0.05], front: [0.28 * scale, 0.6, 0.05] };
  return { g, SEAT, set(x, z, o = {}) {
    g.visible = o.vis !== false; g.position.set(x, (o.y || 0) + (o.jolt ? Math.abs(Math.sin(o.jolt * 40)) * 0.03 : 0), z); g.rotation.set(0, o.ry || 0, o.roll || 0);
    for (const w of wheels) w.rotation.z = -(o.rot || 0);
    doorPivot.rotation.y = (o.door || 0) * 1.25;
  } };
}
