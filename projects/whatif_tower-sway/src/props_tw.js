import * as THREE from 'three';
import { mat, rbox, at } from './blocky.js';
import { dynSign } from './kit2.js';

// cutaway floor frame with a hanging damper ball. origin = floor level centre, frame 3 wide x 3 tall
export function damperRig() {
  const g = new THREE.Group();
  g.frame = new THREE.Group(); g.add(g.frame);
  const wm = new THREE.MeshStandardMaterial({ color: 0xcfd6e6, roughness: 0.9, transparent: true, opacity: 0.35, depthWrite: false });
  g.frame.add(at(rbox(3.2, 0.14, 1.6, mat(0x8b95ab, 0.8), 0.03), 0, 0, 0), at(rbox(3.2, 0.14, 1.6, mat(0x8b95ab, 0.8), 0.03), 0, 3.2, 0));
  g.frame.add(at(rbox(0.1, 3.2, 1.6, wm, 0.02), -1.6, 1.6, 0), at(rbox(0.1, 3.2, 1.6, wm, 0.02), 1.6, 1.6, 0));
  g.pend = new THREE.Group(); g.pend.position.set(0, 3.2, 0); g.frame.add(g.pend);
  const gold = mat(0xe9b83a, 0.3, { metalness: 0.6 });
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.55, 24, 16), gold); ball.position.y = -2.0; ball.castShadow = true; g.pend.add(ball);
  for (const [x, z] of [[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]]) { const l = rbox(0.03, 2.0, 0.03, mat(0x39404f, 0.5), 0.01); l.position.set(x * 0.8, -1.0, z * 0.8); g.pend.add(l); }
  g.sway = (a, b) => { g.frame.rotation.z = a; g.pend.rotation.z = b - a; };
  return g;
}
export function glassWater() {
  const g = new THREE.Group();
  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.055, 0.16, 14, 1, true), new THREE.MeshStandardMaterial({ color: 0xdff2ff, transparent: true, opacity: 0.4, side: THREE.DoubleSide })), 0, 0.08, 0));
  g.w = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.052, 0.1, 14), new THREE.MeshBasicMaterial({ color: 0x4aa8ff, toneMapped: false })); g.w.position.y = 0.06; g.add(g.w);
  g.slosh = (a) => { g.w.rotation.z = a; };
  return g;
}
export function hat(p, col = 0xffd028) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.3, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat(col, 0.5)); d.scale.set(1, 0.85, 1.05); d.position.set(0, 0.44, 0); const br = rbox(0.5, 0.04, 0.2, mat(col, 0.5), 0.02); br.position.set(0, 0.45, 0.26); p.j.head.add(d, br); }
// small icon cards (drawn on canvas): kind 'crack' | 'door' | 'noise'
export function card(kind) {
  return dynSign(1.2, 1.2, 384, (x, w, h) => {
    x.fillStyle = '#f4f7fb'; x.fillRect(0, 0, w, h); x.strokeStyle = '#1d1a24'; x.lineWidth = 10; x.lineCap = 'round';
    if (kind === 'crack') { x.fillStyle = '#e4dcc6'; x.fillRect(40, 40, w - 80, h - 80); x.beginPath(); x.moveTo(190, 50); x.lineTo(160, 130); x.lineTo(215, 190); x.lineTo(170, 260); x.lineTo(200, 335); x.stroke(); }
    if (kind === 'door') { x.fillStyle = '#6f9bd6'; x.fillRect(110, 50, 170, 290); x.fillStyle = '#e9c46a'; x.beginPath(); x.arc(255, 200, 12, 0, 7); x.fill(); x.strokeStyle = '#e8553d'; x.beginPath(); x.moveTo(70, 100); x.lineTo(110, 130); x.moveTo(70, 200); x.lineTo(108, 200); x.moveTo(70, 300); x.lineTo(110, 270); x.stroke(); }
    if (kind === 'noise') { x.strokeStyle = '#2b6fd0'; for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(110, 195, 60 + i * 45, -0.9, 0.9); x.stroke(); } x.fillStyle = '#1d1a24'; x.fillRect(70, 160, 40, 70); x.font = 'bold 60px sans-serif'; x.textAlign = 'center'; x.fillStyle = '#e8553d'; x.fillText('CREAK', 230, 330); }
  }, '#f4f7fb');
}
