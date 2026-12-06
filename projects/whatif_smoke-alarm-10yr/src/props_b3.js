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
export function waterPlane(size = 40, opacity = 0.8, col = 0x4a8fd8) {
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

// ---- batch 4 ----
export function flameWallRow(n = 14, w = 12) { // row of flame cones, returns group with update(t, k)
  const g = new THREE.Group(); const cols = [0xff4a12, 0xff8f26, 0xffdd66]; const R = rng(11); g.items = [];
  for (let i = 0; i < n; i++) { const x = -w / 2 + (i + R() * 0.6) * (w / n); const s = 0.9 + R() * 1.1; const f = new THREE.Group(); cols.forEach((c, k) => { const m = new THREE.Mesh(new THREE.ConeGeometry(0.55 * s * (1 - k * 0.28), 2.2 * s * (1 - k * 0.2), 8), new THREE.MeshBasicMaterial({ color: c, toneMapped: false })); m.position.y = 1.1 * s * (1 - k * 0.2); f.add(m); }); f.position.set(x, 0, (R() - 0.5) * 1.2); f.userData = { ph: R() * 6, s }; g.add(f); g.items.push(f); }
  g.update = (t, k = 1) => g.items.forEach(f => { const u = f.userData; f.scale.set(k * (1 + 0.08 * Math.sin(t * 9 + u.ph)), k * (1 + 0.22 * Math.sin(t * 7 + u.ph * 1.3)), k); });
  return g;
}
export function icePlate(R = 0.6, size = 14) { // ice slab with a round hole radius R at the origin; top at y=0
  const g = new THREE.Group(); const im = new THREE.MeshStandardMaterial({ color: 0xd9ecf8, roughness: 0.25, metalness: 0.0, emissive: 0x6aa0c8, emissiveIntensity: 0.12 });
  const s = size / 2; [[-(s + R) / 2, 0, s - R, size], [(s + R) / 2, 0, s - R, size], [0, -(s + R) / 2, 2 * R, s - R], [0, (s + R) / 2, 2 * R, s - R]].forEach(([x, z, w, d]) => g.add(at(rbox(w, 0.2, d, im, 0.02), x, -0.1, z)));
  g.hole = new THREE.Mesh(new THREE.CircleGeometry(R * 1.02, 28), new THREE.MeshBasicMaterial({ color: 0x0f3a5c, toneMapped: false })); g.hole.rotation.x = -Math.PI / 2; g.hole.position.y = -0.05; g.add(g.hole);
  g.cracks = []; const cm = new THREE.MeshBasicMaterial({ color: 0x3a6a8c, toneMapped: false });
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + 0.3; const c = new THREE.Mesh(new THREE.BoxGeometry(1, 0.01, 0.025), cm); c.userData = { a, L: 1.6 + (i % 3) * 0.8 }; c.position.y = 0.006; g.add(c); g.cracks.push(c); }
  g.setCracks = (k) => g.cracks.forEach(c => { const u = c.userData; const L = u.L * k; c.scale.x = Math.max(0.001, L); c.position.set(Math.cos(u.a) * (R + L / 2), 0.006, Math.sin(u.a) * (R + L / 2)); c.rotation.y = -u.a; });
  g.setCracks(0); return g;
}
export function spark3(n = 40, seed = 3) { const g = new THREE.Group(); const R = rng(seed); const m = new THREE.MeshBasicMaterial({ color: 0xffb040, toneMapped: false }); g.items = []; for (let i = 0; i < n; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 5), m); s.userData = { x: (R() - 0.5) * 10, z: (R() - 0.5) * 3, ph: R(), sp: 0.4 + R() * 0.6 }; g.add(s); g.items.push(s); } g.update = (t, y0 = 0.5) => g.items.forEach(s => { const f = (t * s.userData.sp + s.userData.ph) % 1; s.position.set(s.userData.x + Math.sin(f * 8) * 0.3, y0 + f * 4.5, s.userData.z); }); return g; }

// ---- batch 5 ----
export function overpass(len = 12) { // road deck on pillars along x, deck top at y=3.2; origin ground centre
  const g = new THREE.Group(); const cm = mat(0xa9aeb8, 0.9);
  g.deck = at(rbox(len, 0.5, 3.4, cm, 0.04), 0, 3.0, 0); g.add(g.deck); g.add(at(rbox(len, 0.12, 0.1, mat(0xf2f2ee, 0.7), 0.01), 0, 3.3, 0));
  [-len / 2 + 0.8, len / 2 - 0.8].forEach(x => g.add(at(rbox(0.7, 3.0, 2.8, cm, 0.04), x, 1.5, 0)));
  g.chunk = at(rbox(0.8, 0.4, 0.8, cm, 0.04), 0, 2.6, 0); g.add(g.chunk); return g;
}
export function snowTrees(n = 8, seed = 4, x0 = -8, x1 = 8, z0 = -8, z1 = -4) { const g = new THREE.Group(); const R = rng(seed); for (let i = 0; i < n; i++) { const t = new THREE.Group(); t.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.8, 8), mat(0x6a4a2a, 0.9)), 0, 0.4, 0)); [1, 0.78, 0.55].forEach((s, k) => t.add(at(new THREE.Mesh(new THREE.ConeGeometry(0.8 * s, 0.9, 9), mat(0x2f6a44, 0.9)), 0, 1.0 + k * 0.6, 0))); t.add(at(new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.4, 9), mat(0xf4f8fc, 0.9)), 0, 2.45, 0)); t.position.set(x0 + R() * (x1 - x0), 0, z0 + R() * (z1 - z0)); t.scale.setScalar(1 + R() * 0.8); g.add(t); } return g; }
export function snowfall(n = 90, seed = 2, w = 12) { const g = new THREE.Group(); const R = rng(seed); const m = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }); g.items = []; for (let i = 0; i < n; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.04 + R() * 0.03, 5, 4), m); s.userData = { x: (R() - 0.5) * w, z: -2 + R() * 6, ph: R(), sp: 0.5 + R() * 0.8 }; g.add(s); g.items.push(s); } g.update = (t, wind = 1.5) => g.items.forEach(s => { const f = (t * s.userData.sp * 0.7 + s.userData.ph) % 1; s.position.set(s.userData.x + f * wind * 2 - wind, 5 - f * 5.2, s.userData.z); }); return g; }
export function powerPole(h = 4.2) { const g = new THREE.Group(); g.add(at(rbox(0.14, h, 0.14, mat(0x6a4a2a, 0.9), 0.03), 0, h / 2, 0)); g.add(at(rbox(1.3, 0.1, 0.1, mat(0x6a4a2a, 0.9), 0.02), 0, h - 0.3, 0)); return g; }
export function wire(a, b, sag = 0.4, col = 0x14151c) { const pts = []; for (let i = 0; i <= 14; i++) { const k = i / 14; pts.push(new THREE.Vector3(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k - Math.sin(k * Math.PI) * sag, a.z + (b.z - a.z) * k)); } return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 28, 0.03, 6), new THREE.MeshBasicMaterial({ color: col, toneMapped: false })); }
