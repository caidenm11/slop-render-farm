import * as THREE from 'three';
import { mat, rbox, at } from './blocky.js';
import { dynSign } from './kit2.js';

export function speedGauge() {
  return dynSign(1.7, 1.0, 512, (x, w, h, v = 0) => {
    x.fillStyle = '#20232e'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = 'bold 36px sans-serif'; x.textAlign = 'center'; x.fillText('PENNY SPEED', w / 2, 50);
    x.fillStyle = '#39404f'; x.fillRect(50, 90, w - 100, 90); x.fillStyle = v >= 25 ? '#ffd028' : '#3dbb5e'; x.fillRect(50, 90, (w - 100) * Math.min(1, v / 25), 90);
    x.fillStyle = '#fff'; x.font = 'bold 90px sans-serif'; x.fillText(Math.round(v) + ' mph', w / 2, 290);
    if (v >= 25) { x.fillStyle = '#ffd028'; x.font = 'bold 34px sans-serif'; x.fillText('TOP SPEED', w / 2, 340); }
  }, '#20232e');
}
export function slab() { // balcony slab with front rail only (no side rails, so characters are never hidden)
  const g = new THREE.Group(); const wm = mat(0x9a7a52, 0.8), rm = mat(0x39404f, 0.5);
  g.add(at(rbox(2.4, 0.14, 1.4, wm, 0.03), 0, -0.07, 0.7));
  g.add(at(rbox(2.4, 0.06, 0.06, rm, 0.02), 0, 1.0, 1.4));
  for (let i = 0; i <= 4; i++) g.add(at(rbox(0.05, 1.0, 0.05, rm, 0.01), -1.2 + i * 0.6, 0.5, 1.4));
  return g;
}
export function pot() { const g = new THREE.Group(); g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.14, 0.26, 14), mat(0xd9784a, 0.8)), 0, 0.13, 0)); g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), mat(0x4fb25a, 0.8)), 0, 0.4, 0)); return g; }
export function glasses(p) { const m = mat(0x1d1a24, 0.4); for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.012, 6, 16), m); r.position.set(s * 0.1, 0.27, 0.235); p.j.head.add(r); } }
export function star() { const g = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ color: 0xffd028, toneMapped: false }); for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.04, 0.04), m); b.rotation.z = i * Math.PI / 4; g.add(b); } return g; }
