import * as THREE from 'three';
import { mat, rbox, at } from './blocky.js';

// sea occupies z < 0 (shore at z=0 going to +z sand). waterline plane at y=wy
export function sea({ wy = 0.7, size = 60 } = {}) {
  const g = new THREE.Group();
  g.add((() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshStandardMaterial({ color: 0x3da8e8, roughness: 0.25, transparent: true, opacity: 0.88, emissive: 0x1a6fb8, emissiveIntensity: 0.25, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(0, wy, -size / 2); return m; })());
  g.add((() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshStandardMaterial({ color: 0xd9c08a, roughness: 0.95 })); m.rotation.x = -Math.PI / 2; m.position.set(0, 0, size / 2); m.receiveShadow = true; return m; })());
  g.add((() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshStandardMaterial({ color: 0x9c8a5a, roughness: 0.95 })); m.rotation.x = -Math.PI / 2; m.position.set(0, -0.02, -size / 2); return m; })());
  // wave crests
  const wm = new THREE.MeshBasicMaterial({ color: 0xf2fbff, transparent: true, opacity: 0.8, toneMapped: false, depthWrite: false });
  g.waves = []; for (let i = 0; i < 18; i++) { const w = new THREE.Mesh(new THREE.BoxGeometry(2.2 + (i % 3), 0.03, 0.06), wm); w.userData = { x: ((i * 37) % 17 - 8) * 0.9, ph: i / 18 }; g.add(w); g.waves.push(w); }
  g.update = (t, y = wy + 0.01, z0 = -8, z1 = -0.4) => g.waves.forEach(w => { const f = (t * 0.25 + w.userData.ph) % 1; w.position.set(w.userData.x, y, z0 + (z1 - z0) * f); w.material.opacity = 0.8 * Math.sin(f * Math.PI); });
  return g;
}
// darker lane with chevrons flowing out to sea (toward -z)
export function lane(w = 1.6, len = 9) {
  const g = new THREE.Group();
  const l = new THREE.Mesh(new THREE.PlaneGeometry(w, len), new THREE.MeshBasicMaterial({ color: 0x1f5f9c, transparent: true, opacity: 0.55, toneMapped: false, depthWrite: false })); l.rotation.x = -Math.PI / 2; l.position.set(0, 0.72, -len / 2); g.add(l); g.plane = l;
  g.ch = []; const m = new THREE.MeshBasicMaterial({ color: 0xff5a4a, toneMapped: false });
  for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.4, 3), m); c.rotation.x = -Math.PI / 2; c.rotation.z = Math.PI; c.userData = { ph: i / 6 }; g.add(c); g.ch.push(c); }
  g.update = (t, sp = 1.0) => g.ch.forEach(c => { const f = (t * 0.35 * sp + c.userData.ph) % 1; c.position.set(0, 0.8, -0.5 - f * (len - 1)); c.material.opacity = 1; });
  return g;
}
export function tower() {
  const g = new THREE.Group(); const wm = mat(0xf2f2ee, 0.7), rm = mat(0xe8553d, 0.7);
  [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]].forEach(([x, z]) => g.add(at(rbox(0.1, 1.6, 0.1, wm, 0.02), x, 0.8, z)));
  g.add(at(rbox(1.5, 0.1, 1.5, wm, 0.03), 0, 1.6, 0)); g.add(at(rbox(1.5, 0.08, 1.5, rm, 0.03), 0, 2.75, 0));
  [[-0.65, -0.65], [0.65, -0.65], [-0.65, 0.65], [0.65, 0.65]].forEach(([x, z]) => g.add(at(rbox(0.06, 1.1, 0.06, rm, 0.02), x, 2.2, z)));
  return g;
}
export function buoy() { const g = new THREE.Group(); const t = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.08, 10, 20), mat(0xe8553d, 0.6)); g.add(t); for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.082, 6, 5, 0.7), mat(0xffffff, 0.6)); b.rotation.z = i * Math.PI / 2; g.add(b); } return g; }
export function umbrella(col = 0xe8553d) { const g = new THREE.Group(); g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.8, 8), mat(0xf2f2ee, 0.5)), 0, 0.9, 0)); const c = new THREE.Mesh(new THREE.ConeGeometry(0.9, 0.4, 10), mat(col, 0.7)); c.position.y = 1.9; g.add(c); return g; }
