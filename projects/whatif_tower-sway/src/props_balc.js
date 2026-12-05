import * as THREE from 'three';
import { mat, rbox, at, makePip } from './blocky.js';
import { rng } from './fire.js';

// balcony facing +z: slab 2.4 x 1.2 depth, rail on 3 sides. origin at the wall-side centre of the slab top
export function balcony() {
  const g = new THREE.Group(); const wm = mat(0x9a7a52, 0.8), rm = mat(0x39404f, 0.5);
  g.add(at(rbox(2.4, 0.14, 1.2, wm, 0.03), 0, -0.07, 0.6));
  g.rail = new THREE.Group(); g.add(g.rail);
  g.rail.add(at(rbox(2.4, 0.06, 0.06, rm, 0.02), 0, 1.0, 1.2));
  g.rail.add(at(rbox(0.06, 0.06, 1.2, rm, 0.02), -1.2, 1.0, 0.6), at(rbox(0.06, 0.06, 1.2, rm, 0.02), 1.2, 1.0, 0.6));
  for (let i = 0; i <= 8; i++) g.rail.add(at(rbox(0.04, 1.0, 0.04, rm, 0.01), -1.2 + i * 0.3, 0.5, 1.2));
  [-1.2, 1.2].forEach(x => { for (let k = 1; k < 4; k++) g.rail.add(at(rbox(0.04, 1.0, 0.04, rm, 0.01), x, 0.5, k * 0.3)); });
  return g;
}
// cutaway beam: opaque shell fades to reveal rot and rust inside. set(x) x 0 shell solid .. 1 see-through; rot 0..1 spots grown
export function beam() {
  const g = new THREE.Group();
  g.shellM = new THREE.MeshStandardMaterial({ color: 0xb08a58, roughness: 0.8, transparent: true, opacity: 1.0 });
  g.add(at(new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.5, 0.5), g.shellM), 0, 0, 0));
  g.add(at(new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.4, 0.4), new THREE.MeshStandardMaterial({ color: 0xc9a46c, roughness: 0.9 })), 0, 0, 0));
  g.spots = []; const R = rng(7); const bm = new THREE.MeshBasicMaterial({ color: 0x4a2c14, toneMapped: false });
  for (let i = 0; i < 9; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), bm); s.userData = { x: -1.0 + R() * 2.0, y: -0.12 + R() * 0.24, r: 0.06 + R() * 0.1 }; g.add(s); g.spots.push(s); }
  const rm = new THREE.MeshBasicMaterial({ color: 0xe8812a, toneMapped: false });
  g.bolts = [-0.8, 0, 0.8].map(x => { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.42, 10), rm); b.position.set(x, 0, 0); b.rotation.x = Math.PI / 2; g.add(b); return b; });
  g.set = (see, rot) => { g.shellM.opacity = 1 - see * 0.9; g.spots.forEach((s, i) => { const k = Math.max(0, Math.min(1, rot * 1.4 - i * 0.08)); s.position.set(s.userData.x, s.userData.y, 0.2); s.scale.set(0.001 + s.userData.r * k, 0.001 + s.userData.r * k, 0.2 * k + 0.001); }); };
  g.set(0, 0); return g;
}
export function hardHat(pip, col = 0xffd028) {
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.3, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat(col, 0.5)); dome.scale.set(1, 0.85, 1.05); dome.position.set(0, 0.44, 0);
  const brim = rbox(0.5, 0.04, 0.2, mat(col, 0.5), 0.02); brim.position.set(0, 0.45, 0.26);
  pip.j.head.add(dome, brim); return pip;
}
export function clipboard() { const g = new THREE.Group(); g.add(rbox(0.26, 0.34, 0.025, mat(0x7a5a3a, 0.7), 0.01)); g.add(at(rbox(0.2, 0.28, 0.01, mat(0xffffff, 0.6), 0.005), 0, 0, 0.015)); return g; }
export function probe() { const g = new THREE.Group(); g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.4, 8), mat(0xc9ced8, 0.3)), 0, 0.2, 0)); g.add(at(rbox(0.05, 0.16, 0.05, mat(0xe8553d, 0.6), 0.02), 0, 0.48, 0)); return g; }
export function building(floors = 3) {
  const g = new THREE.Group(); const wm = mat(0xe6dcc8, 0.9);
  g.add(at(rbox(6.0, floors * 2.6, 0.3, wm, 0.03), 0, floors * 1.3, -0.2));
  g.balc = [];
  for (let f = 0; f < floors; f++) {
    for (const x of [-1.4, 1.4]) { g.add(at(rbox(1.0, 1.4, 0.06, mat(0x6f9bd6, 0.6), 0.02), x, f * 2.6 + 1.5, -0.03)); const b = balcony(); b.scale.setScalar(0.55); b.position.set(x, f * 2.6 + 0.35, 0.0); g.add(b); g.balc.push(b); }
  }
  return g;
}
