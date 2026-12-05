import * as THREE from 'three';
import { mat, rbox, at } from './blocky.js';
import { dynSign } from './kit2.js';

export function heater() {
  const g = new THREE.Group();
  g.add(at(rbox(0.5, 0.72, 0.2, mat(0xe9e6dc, 0.5), 0.05), 0, 0.42, 0));
  g.coilM = new THREE.MeshStandardMaterial({ color: 0x5a2a1a, emissive: 0xff4a10, emissiveIntensity: 0, roughness: 0.5 });
  for (let i = 0; i < 6; i++) g.add(at(rbox(0.36, 0.035, 0.03, g.coilM, 0.01), 0, 0.22 + i * 0.1, 0.105));
  g.add(at(rbox(0.5, 0.05, 0.3, mat(0x39404f, 0.6), 0.02), 0, 0.03, 0));
  g.led = at(new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff3a2a, toneMapped: false })), 0.18, 0.78, 0.105); g.add(g.led);
  g.glow = (k) => { g.coilM.emissiveIntensity = k * 1.3; };
  return g;
}
export function strip() {
  const g = new THREE.Group();
  g.body = at(rbox(0.7, 0.07, 0.16, new THREE.MeshStandardMaterial({ color: 0xf2f2ee, roughness: 0.5, emissive: 0xff4a10, emissiveIntensity: 0 }), 0.03), 0, 0.04, 0); g.add(g.body);
  for (let i = 0; i < 4; i++) g.add(at(rbox(0.07, 0.01, 0.05, mat(0x39404f, 0.5), 0.004), -0.22 + i * 0.15, 0.08, 0));
  g.add(at(rbox(0.05, 0.02, 0.03, mat(0xff4a4a, 0.5), 0.005), 0.3, 0.08, 0.04));
  g.heat = (k) => { g.body.material.emissiveIntensity = k * 0.9; };
  return g;
}
// amps bar: draws used/limit
export function meter() {
  return dynSign(1.6, 0.9, 640, (x, w, h, used = 0) => {
    x.fillStyle = '#20232e'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#fff'; x.font = 'bold 40px sans-serif'; x.textAlign = 'center'; x.fillText('15 A CIRCUIT', w / 2, 62);
    x.fillStyle = '#39404f'; x.fillRect(50, 110, w - 100, 120);
    const f = Math.min(1, used / 15); x.fillStyle = f > 0.75 ? '#e8553d' : '#3dbb5e'; x.fillRect(50, 110, (w - 100) * f, 120);
    x.fillStyle = '#fff'; x.font = 'bold 56px sans-serif'; x.fillText(used.toFixed(1) + ' A', w / 2, 192);
    x.font = 'bold 30px sans-serif'; x.fillStyle = '#9fb0d0'; x.fillText('space heater (1,500 W)', w / 2, 270);
  }, '#20232e');
}
export function ring3ft() {
  const g = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ color: 0xffd028, toneMapped: false, side: THREE.DoubleSide });
  for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2; const d = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.012, 0.04), m); d.position.set(Math.cos(a) * 0.91, 0.01, Math.sin(a) * 0.91); d.rotation.y = -a; g.add(d); }
  return g;
}
export function curtain() { const g = new THREE.Group(); g.add(at(rbox(0.9, 1.6, 0.05, mat(0xd9784a, 0.9), 0.02), 0, 0.9, 0)); g.add(at(rbox(1.0, 0.05, 0.08, mat(0x39404f, 0.6), 0.01), 0, 1.72, 0)); return g; }
