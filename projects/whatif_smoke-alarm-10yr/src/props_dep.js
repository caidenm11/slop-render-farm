import * as THREE from 'three';
import { mat, rbox, at, makePip } from './blocky.js';
import { tex } from './fire.js';
import { dynSign, guard } from './kit2.js';

export function moneyBag(label = '$') {
  const g = new THREE.Group();
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.28, 20, 14), mat(0x6fc27a, 0.7)); b.scale.set(1, 1.1, 1); b.position.y = 0.3; g.add(b);
  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, 0.14, 14), mat(0x6fc27a, 0.7)), 0, 0.62, 0));
  { const tr = at(new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.025, 8, 14), mat(0xe9c46a, 0.5)), 0, 0.56, 0); tr.rotation.x = Math.PI / 2; g.add(tr); }
  g.add(at(new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.3), new THREE.MeshBasicMaterial({ map: tex(label, { bg: '#6fc27a', fg: '#fff', w: 128, h: 128, fs: 100 }), toneMapped: false })), 0, 0.3, 0.27));
  return g;
}
export function landlord() { return makePip({ hat: 'top', stache: true, coat: 0x6b3f72, pants: 0x2a2d3a, hair: 0x2a1a14 }); }
export function calendar() {
  return dynSign(1.5, 1.2, 512, (x, w, h, day = 1) => {
    x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.fillStyle = '#e8553d'; x.fillRect(0, 0, w, h * 0.22);
    x.fillStyle = '#fff'; x.font = 'bold 46px sans-serif'; x.textAlign = 'center'; x.fillText('DAY', w / 2, h * 0.16);
    x.fillStyle = '#1d1a24'; x.font = 'bold 230px sans-serif'; x.fillText(String(day), w / 2, h * 0.76);
    x.fillStyle = '#5a6272'; x.font = 'bold 40px sans-serif'; x.fillText(`of 15`, w / 2, h * 0.93);
  }, '#fff');
}
// timeline bar with two events. mode: 0 none, 1 keys marker, 2 address marker, flag at later marker
export function timeline() {
  return dynSign(1.7, 0.9, 640, (x, w, h, a = 0, b = 0, flag = 0) => {
    x.fillStyle = '#f4f7fb'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#cfd6e4'; x.fillRect(40, h * 0.5, w - 80, 14);
    const mk = (px, col, lab, on) => { if (!on) return; x.fillStyle = col; x.beginPath(); x.arc(px, h * 0.5 + 7, 24, 0, 7); x.fill(); x.fillStyle = '#1d1a24'; x.font = 'bold 30px sans-serif'; x.textAlign = 'center'; x.fillText(lab, px, h * 0.5 - 40); };
    mk(150, '#3d8bff', 'KEYS BACK', a); mk(450, '#ffb02e', 'ADDRESS IN WRITING', b);
    if (flag) { x.fillStyle = '#2b9a4a'; x.fillRect(450 - 4, h * 0.5 + 38, 8, 80); x.fillRect(450, h * 0.5 + 38, 120, 44); x.fillStyle = '#fff'; x.font = 'bold 30px sans-serif'; x.textAlign = 'left'; x.fillText('DAY 1', 460, h * 0.5 + 70); }
  }, '#f4f7fb');
}
export function paper(col = 0xffffff) { const g = new THREE.Group(); g.add(rbox(0.5, 0.65, 0.015, mat(col, 0.6), 0.01)); for (let i = 0; i < 5; i++) g.add(at(rbox(0.36, 0.02, 0.005, mat(0x8a93a6, 0.5), 0.004), 0, 0.2 - i * 0.09, 0.01)); return g; }
export function desk() { const g = new THREE.Group(); g.add(at(rbox(1.5, 0.08, 0.8, mat(0x8a6a44, 0.7), 0.02), 0, 0.76, 0)); [[-0.68, -0.34], [0.68, -0.34], [-0.68, 0.34], [0.68, 0.34]].forEach(([x, z]) => g.add(at(rbox(0.08, 0.74, 0.08, mat(0x8a6a44, 0.7), 0.02), x, 0.37, z))); return g; }
export function counter() { const g = new THREE.Group(); g.add(at(rbox(2.0, 1.0, 0.6, mat(0xb9c0cf, 0.6), 0.04), 0, 0.5, 0)); g.add(at(rbox(2.1, 0.06, 0.7, mat(0x39404f, 0.5), 0.02), 0, 1.03, 0)); return g; }
