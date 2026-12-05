import * as THREE from 'three';
import { mat, rbox, at } from './blocky.js';
import { tex, rng } from './fire.js';
import { dynSign } from './kit2.js';

// car facing +x, ~1.9 long. convertible=true removes the roof
export function car({ col = 0xe8553d, convertible = false } = {}) {
  const g = new THREE.Group(); const bm = mat(col, 0.45), gl = new THREE.MeshStandardMaterial({ color: 0xbfe6ff, roughness: 0.1, transparent: true, opacity: 0.55 });
  g.body = at(rbox(1.9, 0.38, 0.85, bm, 0.12), 0, 0.42, 0); g.add(g.body);
  if (!convertible) { g.roof = at(rbox(1.0, 0.36, 0.78, bm, 0.12), -0.1, 0.78, 0); g.add(g.roof); g.add(at(rbox(1.02, 0.28, 0.8, gl, 0.1), -0.1, 0.78, 0)); }
  else { g.add(at(rbox(0.1, 0.3, 0.8, gl, 0.04), 0.35, 0.74, 0)); g.add(at(rbox(0.6, 0.12, 0.7, mat(0x39404f, 0.7), 0.05), -0.5, 0.66, 0)); }
  g.wheels = [[-0.6, 0.4], [0.6, 0.4], [-0.6, -0.4], [0.6, -0.4]].map(([x, z]) => { const w = new THREE.Group(); const t = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.16, 16), mat(0x23262f, 0.8)); t.rotation.x = Math.PI / 2; w.add(t); w.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.17, 10).rotateX(Math.PI / 2), mat(0xc9ced8, 0.4)), 0, 0, 0)); w.position.set(x, 0.2, z); g.add(w); return w; });
  g.add(at(rbox(0.06, 0.1, 0.18, new THREE.MeshBasicMaterial({ color: 0xfff2b0, toneMapped: false }), 0.02), 0.96, 0.45, 0.25), at(rbox(0.06, 0.1, 0.18, new THREE.MeshBasicMaterial({ color: 0xfff2b0, toneMapped: false }), 0.02), 0.96, 0.45, -0.25));
  return g;
}
export function coin() { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.016, 20), mat(0xc27a3a, 0.35, { metalness: 0.5 })); c.rotation.x = Math.PI / 2; g.add(c); return g; }
// tall tower: width w, height h; windows. origin ground centre
export function tower(w = 1.6, h = 12) {
  const g = new THREE.Group(); const wm = mat(0xb9c0d0, 0.6);
  g.add(at(rbox(w, h, w, wm, 0.05), 0, h / 2, 0));
  const win = new THREE.MeshStandardMaterial({ color: 0x7fb6e8, roughness: 0.2, emissive: 0x3a6fa8, emissiveIntensity: 0.3 });
  for (let r = 0; r < Math.floor(h / 0.7); r++) for (let c = -1; c <= 1; c++) g.add(at(rbox(0.3, 0.38, 0.03, win, 0.01), c * (w / 3.4), 0.5 + r * 0.7, w / 2 + 0.005));
  return g;
}
export function waterPlane(size = 40, opacity = 0.8, col = 0x5f87a8) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshStandardMaterial({ color: col, roughness: 0.25, transparent: true, opacity, emissive: 0x1a4f98, emissiveIntensity: 0.2, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; return m;
}
export function roadStrip(len = 14, w = 3.2) { const g = new THREE.Group(); g.add(at(rbox(len, 0.06, w, mat(0x4a4f5a, 0.9), 0.02), 0, 0.03, 0)); for (let i = -3; i <= 3; i++) g.add(at(rbox(0.8, 0.065, 0.1, mat(0xf2f2ee, 0.7), 0.01), i * 2, 0.04, 0)); return g; }
export function bolt3(h = 4) { // zigzag bolt hanging from y=h to 0 along local y
  const pts = [[0, h], [0.25, h * 0.75], [-0.2, h * 0.55], [0.2, h * 0.35], [-0.1, h * 0.15], [0, 0]];
  const g = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ color: 0xfff7a0, toneMapped: false });
  for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1]; const l = Math.hypot(x1 - x0, y1 - y0); const s = new THREE.Mesh(new THREE.BoxGeometry(0.07, l, 0.07), m); s.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0); s.rotation.z = Math.atan2(x1 - x0, y1 - y0) * -1; g.add(s); }
  return g;
}
export function stormClouds(n = 10, seed = 3, [x0, x1, y0, y1, z0, z1] = [-6, 6, 5, 8, -8, -3]) {
  const g = new THREE.Group(); const R = rng(seed); const m = new THREE.MeshStandardMaterial({ color: 0x4a5058, roughness: 1 });
  g.items = []; for (let i = 0; i < n; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), m); s.userData = { x: x0 + R() * (x1 - x0), y: y0 + R() * (y1 - y0), z: z0 + R() * (z1 - z0), r: 1.1 + R() * 1.3, ph: R() * 6 }; g.add(s); g.items.push(s); }
  g.update = (t) => g.items.forEach(s => { const u = s.userData; s.position.set(u.x + Math.sin(t * 0.4 + u.ph) * 0.3, u.y, u.z); s.scale.set(u.r * 1.4, u.r * 0.7, u.r); });
  return g;
}
export function rulerPole(h = 1.2, label = '') { // depth pole with tick marks
  const g = new THREE.Group(); g.add(at(rbox(0.1, h, 0.04, mat(0xf2f2ee, 0.6), 0.01), 0, h / 2, 0));
  for (let i = 1; i <= 6; i++) g.add(at(rbox(0.16, 0.025, 0.045, mat(0xe8553d, 0.6), 0.005), 0, i * h / 7, 0.01));
  return g;
}
