import * as THREE from 'three';
import { mat, rbox, at } from './blocky.js';
import { rng } from './fire.js';

export function funnel(h = 4) {
  const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: 0x5a6068, roughness: 0.9, transparent: true, opacity: 0.88 });
  g.rings = [];
  for (let i = 0; i < 9; i++) { const k = i / 8; const r = 0.14 + k * k * 1.3; const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.09 + k * 0.07, 8, 22), m); ring.rotation.x = Math.PI / 2; ring.position.y = k * h; g.add(ring); g.rings.push([ring, k]); }
  g.update = (t) => g.rings.forEach(([r, k], i) => { r.position.x = Math.sin(t * 2 + i * 0.7) * 0.12 * (0.3 + k); r.rotation.z = t * 3 + i; });
  return g;
}
export function windLines(n = 14, seed = 2) {
  const g = new THREE.Group(); const R = rng(seed); const m = new THREE.MeshBasicMaterial({ color: 0xe8f0ff, transparent: true, opacity: 0.7, toneMapped: false, depthWrite: false });
  g.items = [];
  for (let i = 0; i < n; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.7 + R() * 0.8, 0.025, 0.025), m); s.userData = { y: 0.4 + R() * 2.2, z: -1 + R() * 2, ph: R(), sp: 0.7 + R() * 0.8 }; g.add(s); g.items.push(s); }
  g.update = (t, x0 = -3.5, x1 = 3.5) => g.items.forEach(s => { const f = (t * s.userData.sp + s.userData.ph) % 1; s.position.set(x0 + (x1 - x0) * f, s.userData.y, s.userData.z); });
  return g;
}
export function board(col = 0x9a7a52) { return rbox(0.5, 0.08, 0.14, mat(col, 0.8), 0.02); }
export function bedHigh() {
  const g = new THREE.Group(); const wm = mat(0x7a5a3a, 0.8);
  g.add(at(rbox(1.6, 0.14, 2.0, wm, 0.04), 0, 0.62, 0), at(rbox(1.5, 0.2, 1.9, mat(0xf2f0ea, 0.9), 0.07), 0, 0.78, 0), at(rbox(1.5, 0.12, 1.1, mat(0x5f8fd6, 0.9), 0.05), 0, 0.92, 0.3));
  [[-0.72, -0.92], [0.72, -0.92], [-0.72, 0.92], [0.72, 0.92]].forEach(([x, z]) => g.add(at(rbox(0.1, 0.6, 0.1, wm, 0.02), x, 0.3, z)));
  return g;
}
// two-storey cutaway facing +z with an interior ground-floor room highlighted. origin ground centre
export function cutaway() {
  const g = new THREE.Group(); const sl = mat(0x8b95ab, 0.8), wm = new THREE.MeshStandardMaterial({ color: 0xcfd6e6, roughness: 0.9, transparent: true, opacity: 0.35, depthWrite: false });
  g.add(at(rbox(3.6, 0.15, 2.2, sl, 0.03), 0, 0.0, 0), at(rbox(3.6, 0.15, 2.2, sl, 0.03), 0, 2.4, 0), at(rbox(3.6, 0.15, 2.2, sl, 0.03), 0, 4.8, 0));
  [-1.8, 1.8].forEach(x => { g.add(at(rbox(0.1, 4.8, 2.2, wm, 0.02), x, 2.4, 0)); });
  g.add(at(rbox(3.6, 4.8, 0.1, wm, 0.02), 0, 2.4, -1.1));
  g.wins = [];
  [[-1.78, 1.2], [1.78, 1.2], [-1.78, 3.6], [1.78, 3.6]].forEach(([x, y]) => { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.8), new THREE.MeshBasicMaterial({ color: 0xff3b3b, transparent: true, opacity: 0.0, side: THREE.DoubleSide, toneMapped: false })); w.position.set(x, y, 0); w.rotation.y = Math.PI / 2; g.add(w); g.wins.push(w); });
  g.room = at(new THREE.Mesh(new THREE.BoxGeometry(1.0, 2.2, 1.0), new THREE.MeshBasicMaterial({ color: 0x3dbb5e, transparent: true, opacity: 0.0, toneMapped: false, depthWrite: false })), 0, 1.2, -0.3); g.add(g.room);
  return g;
}
