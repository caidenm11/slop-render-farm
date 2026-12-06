import * as THREE from 'three';
import { mat, rbox, at } from './blocky.js';
import { tex } from './fire.js';

// doorway facing +z: frame + (optionally) a door leaf hinged on the left. opening 1.0 x 2.1
export function doorFrame({ wall = 0xe9e1f0, withWall = true, leaf = true } = {}) {
  const g = new THREE.Group(); const fm = mat(0xf4efe6, 0.6);
  if (withWall) { const wm = mat(wall, 0.9); g.add(at(rbox(1.6, 2.6, 0.2, wm, 0.03), -1.3, 1.3, 0), at(rbox(1.6, 2.6, 0.2, wm, 0.03), 1.3, 1.3, 0), at(rbox(1.0, 0.5, 0.2, wm, 0.03), 0, 2.35, 0)); }
  g.add(at(rbox(0.08, 2.15, 0.26, fm, 0.02), -0.54, 1.075, 0), at(rbox(0.08, 2.15, 0.26, fm, 0.02), 0.54, 1.075, 0), at(rbox(1.16, 0.08, 0.26, fm, 0.02), 0, 2.15, 0));
  if (leaf) { g.door = new THREE.Group(); g.door.position.set(-0.5, 0, 0); g.add(g.door); g.door.add(at(rbox(1.0, 2.1, 0.06, mat(0x6f9bd6, 0.6), 0.02), 0.5, 1.05, 0)); g.door.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), mat(0xe9c46a, 0.4)), 0.88, 1.0, 0.06)); g.door.rotation.y = -1.9; }
  return g;
}
export function adobe() {
  const g = new THREE.Group(); const m1 = mat(0xc8935a, 0.95), m2 = mat(0xb88349, 0.95);
  g.bricks = [];
  const rows = 9, cols = 7, bw = 0.42, bh = 0.26;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x = (c - (cols - 1) / 2) * bw + (r % 2 ? bw / 2 : 0);
    if (Math.abs(x) < 0.52 && r < 8) continue; // door opening
    const b = rbox(bw - 0.02, bh - 0.02, 0.3, (r + c) % 2 ? m1 : m2, 0.03); b.position.set(x, r * bh + bh / 2, 0);
    b.userData = { x0: b.position.x, y0: b.position.y, ph: (r * 7 + c * 13) % 10 / 10, dir: (c - 3) * 0.3 + (r % 2 ? 0.1 : 0) };
    g.add(b); g.bricks.push(b);
  }
  const fm = mat(0x5b3a22, 0.8);
  g.add(at(rbox(0.1, 2.2, 0.34, fm, 0.02), -0.56, 1.1, 0), at(rbox(0.1, 2.2, 0.34, fm, 0.02), 0.56, 1.1, 0), at(rbox(1.22, 0.1, 0.34, fm, 0.02), 0, 2.2, 0));
  g.setCollapse = (k) => g.bricks.forEach(b => { const u = b.userData; const f = Math.max(0, Math.min(1, (k - u.ph * 0.5) / 0.5)); const fall = f * f; b.position.set(u.x0 + u.dir * fall * 0.9, Math.max(0.12, u.y0 - fall * u.y0 * 0.85), fall * 0.7 * (1 + u.ph)); b.rotation.set(fall * 1.2 * u.ph, fall * u.dir, fall * u.dir * 0.8); b.scale.setScalar(1); });
  return g;
}
export function bookcase() {
  const g = new THREE.Group(); const wm = mat(0x9a7a52, 0.8);
  g.add(at(rbox(0.9, 1.9, 0.04, mat(0x7a5a38, 0.8), 0.01), 0, 0.95, -0.14), at(rbox(0.04, 1.9, 0.32, wm, 0.01), -0.44, 0.95, 0), at(rbox(0.04, 1.9, 0.32, wm, 0.01), 0.44, 0.95, 0));
  const cols = [0xe8553d, 0x3d8bff, 0xffb02e, 0x4fb25a, 0xb86ad9];
  for (let i = 0; i < 5; i++) { g.add(at(rbox(0.9, 0.04, 0.32, wm, 0.01), 0, 0.02 + i * 0.47, 0)); for (let j = 0; j < 6; j++) g.add(at(rbox(0.1, 0.3 + (j % 3) * 0.04, 0.2, mat(cols[(i + j) % 5], 0.7), 0.01), -0.33 + j * 0.13, 0.2 + i * 0.47, 0.0)); }
  g.add(at(rbox(0.94, 0.05, 0.34, wm, 0.01), 0, 1.92, 0));
  return g;
}
export function table() { // sturdy table, faces +z, 1.4 wide, top at 0.75
  const g = new THREE.Group(); const wm = mat(0x8a6a44, 0.7);
  g.add(at(rbox(1.5, 0.08, 0.9, wm, 0.02), 0, 0.76, 0));
  [[-0.68, -0.38], [0.68, -0.38], [-0.68, 0.38], [0.68, 0.38]].forEach(([x, z]) => g.add(at(rbox(0.09, 0.74, 0.09, wm, 0.02), x, 0.37, z)));
  g.add(at(rbox(1.4, 0.06, 0.06, wm, 0.01), 0, 0.5, -0.38));
  return g;
}
export function pillow(col = 0xdfe8ff) { return rbox(0.7, 0.16, 0.45, mat(col, 0.9), 0.07); }
export function book(col = 0xe8553d) { return rbox(0.16, 0.2, 0.04, mat(col, 0.7), 0.01); }
