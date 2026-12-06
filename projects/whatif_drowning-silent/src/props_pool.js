import * as THREE from 'three';
import { mat, rbox, at } from './blocky.js';

export const WY = 1.05;
export function pool() {
  const g = new THREE.Group();
  g.add(at(rbox(30, 0.1, 14, mat(0x6fc2e0, 0.5), 0.02), 0, -0.05, -4));  // pool floor tiles
  g.add(at(rbox(30, 1.2, 8, mat(0xe9e4d6, 0.9), 0.03), 0, 0.5, 7.0));    // deck (top at 1.1)
  g.add(at(rbox(30, 1.2, 1, mat(0xe9e4d6, 0.9), 0.03), 0, 0.5, -11.5));  // far deck
  const w = new THREE.Mesh(new THREE.PlaneGeometry(30, 14), new THREE.MeshStandardMaterial({ color: 0x1f9bd8, roughness: 0.2, transparent: true, opacity: 0.8, emissive: 0x0a5a98, emissiveIntensity: 0.25, depthWrite: false })); w.rotation.x = -Math.PI / 2; w.position.set(0, WY, -4); g.add(w); g.water = w;
  g.rings = []; const rm = new THREE.MeshBasicMaterial({ color: 0xe8f8ff, transparent: true, opacity: 0.6, side: THREE.DoubleSide, toneMapped: false, depthWrite: false });
  for (let i = 0; i < 3; i++) { const r = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.0, 36), rm.clone()); r.rotation.x = -Math.PI / 2; r.position.y = WY + 0.01; g.add(r); g.rings.push(r); }
  g.ripple = (t, x, z) => g.rings.forEach((r, i) => { const f = (t * 0.7 + i / 3) % 1; r.position.x = x; r.position.z = z; r.scale.setScalar(0.3 + f * 0.9); r.material.opacity = 0.6 * (1 - f); });
  return g;
}
export function beachBall(face = true) {
  const g = new THREE.Group(); const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'); const cols = ['#e8553d', '#ffffff', '#3d8bff', '#ffd028', '#2b9a4a', '#ffffff']; cols.forEach((cl, i) => { x.fillStyle = cl; x.fillRect(i * 256 / 6, 0, 256 / 6 + 1, 128); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; g.add(new THREE.Mesh(new THREE.SphereGeometry(0.4, 24, 16), new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 })));
  if (face) { const wm = mat(0xffffff, 0.4), bm = mat(0x1d1a24, 0.4); for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), wm); e.position.set(s * 0.14, 0.08, 0.36); g.add(e); const p = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), bm); p.position.set(s * 0.14, 0.08, 0.42); g.add(p); } g.mouth = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), mat(0x5a1620, 0.5)); g.mouth.scale.set(1, 1.2, 0.4); g.mouth.position.set(0, -0.12, 0.37); g.add(g.mouth); }
  return g;
}
export function floatRing() { const g = new THREE.Group(); const t = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.1, 10, 22), mat(0xe8553d, 0.6)); g.add(t); for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.102, 6, 6, 0.8), mat(0xffffff, 0.6)); b.rotation.z = i * Math.PI / 2; g.add(b); } return g; }
export function lounger() { const g = new THREE.Group(); g.add(at(rbox(0.7, 0.12, 1.6, mat(0xffd028, 0.7), 0.05), 0, 0.35, 0)); g.add(at(rbox(0.7, 0.12, 0.7, mat(0xffd028, 0.7), 0.05), 0, 0.6, -0.6)).rotation.x = 0; return g; }
