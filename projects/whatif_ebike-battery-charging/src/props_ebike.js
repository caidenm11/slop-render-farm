import * as THREE from 'three';
import { mat, rbox, at } from './blocky.js';
import { tex, rng } from './fire.js';

export function ebike() {
  const g = new THREE.Group(); const tm = mat(0x23262f, 0.8), fm = mat(0x3d8bff, 0.5);
  const wheel = (x) => { const w = new THREE.Group(); const t = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.05, 10, 28), tm); w.add(t); w.add(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.04, 10), mat(0xc9ced8, 0.4))).rotation.x = 0; w.position.set(x, 0.39, 0); for (let i = 0; i < 6; i++) { const sp = rbox(0.015, 0.66, 0.015, mat(0xc9ced8, 0.4), 0.005); sp.rotation.z = i * Math.PI / 6; w.add(sp); } return w; };
  g.add(wheel(-0.7), wheel(0.7));
  const bar = (x0, y0, x1, y1, th = 0.05) => { const l = Math.hypot(x1 - x0, y1 - y0); const b = rbox(l, th, th, fm, 0.02); b.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0); b.rotation.z = Math.atan2(y1 - y0, x1 - x0); g.add(b); };
  bar(-0.7, 0.39, -0.1, 0.45); bar(-0.1, 0.45, 0.55, 0.8); bar(-0.7, 0.39, -0.15, 0.8); bar(-0.15, 0.8, 0.55, 0.8); bar(0.7, 0.39, 0.55, 0.8); bar(-0.1, 0.45, -0.15, 0.8);
  g.add(at(rbox(0.3, 0.06, 0.14, tm, 0.03), -0.2, 0.9, 0)); g.add(at(rbox(0.05, 0.1, 0.4, tm, 0.02), 0.58, 0.95, 0));
  g.battery = at(rbox(0.5, 0.14, 0.12, mat(0xffb02e, 0.5), 0.04), -0.08, 0.6, 0); g.add(g.battery);
  return g;
}
// battery pack with a cute face; set(heat 0..1, swell 0..1)
export function battery({ col = 0xffb02e, label = null } = {}) {
  const g = new THREE.Group(); g.body = new THREE.Group(); g.add(g.body);
  g.bm = new THREE.MeshStandardMaterial({ color: col, roughness: 0.5, emissive: 0xff3a10, emissiveIntensity: 0 });
  g.body.add(at(rbox(0.5, 0.26, 0.22, g.bm, 0.07), 0, 0.13, 0));
  g.body.add(at(rbox(0.1, 0.05, 0.06, mat(0x23262f, 0.5), 0.015), 0.1, 0.285, 0));
  const eyeM = mat(0xffffff, 0.4), pm = mat(0x1d1a24, 0.4);
  g.eyes = [-1, 1].map(s => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 8), eyeM); e.scale.set(1, 1.1, 0.5); e.position.set(s * 0.08, 0.17, 0.112); const p = new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 8), pm); p.position.z = 0.02; e.add(p); g.body.add(e); return e; });
  g.mouth = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.008, 6, 14, Math.PI), pm); g.mouth.position.set(0, 0.08, 0.113); g.mouth.rotation.z = Math.PI; g.body.add(g.mouth);
  if (label) g.body.add(at(new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.06), new THREE.MeshBasicMaterial({ map: tex(label, { bg: '#ffffff', fg: '#1d1a24', w: 256, h: 77, fs: 44 }), toneMapped: false })), -0.12, 0.2, 0.113)).scale.setScalar(1);
  g.set = (heat = 0, swell = 0, worry = 0) => {
    g.bm.emissiveIntensity = heat * 0.9; g.bm.color.setHex(heat > 0.01 ? 0xffb02e : col);
    g.body.scale.set(1 + swell * 0.25, 1 + swell * 0.7, 1 + swell * 0.7); g.body.position.y = 0;
    g.eyes.forEach(e => e.scale.setScalar(1 + worry * 0.5));
    g.mouth.rotation.z = worry > 0.3 ? 0 : Math.PI; g.mouth.position.y = worry > 0.3 ? 0.06 : 0.08;
  };
  return g;
}
export function charger() { const g = new THREE.Group(); g.add(at(rbox(0.3, 0.1, 0.18, mat(0x2a2d3a, 0.5), 0.03), 0, 0.05, 0)); g.led = at(new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 6), new THREE.MeshBasicMaterial({ color: 0x41e07a, toneMapped: false })), 0.1, 0.105, 0.05); g.add(g.led); return g; }
export function outletPlate() { const g = new THREE.Group(); g.add(rbox(0.14, 0.22, 0.03, mat(0xf4efe6, 0.5), 0.01)); [0.045, -0.045].forEach(y => g.add(at(rbox(0.07, 0.04, 0.01, mat(0x39404f, 0.5), 0.005), 0, y, 0.02))); return g; }
export function cord(a, b, sag = 0.1) { // simple tube between two points
  const pts = []; for (let i = 0; i <= 12; i++) { const k = i / 12; pts.push(new THREE.Vector3(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k - Math.sin(k * Math.PI) * sag, a.z + (b.z - a.z) * k)); }
  return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.012, 6), mat(0x23262f, 0.6));
}
export function thermo() {
  const g = new THREE.Group(); g.add(rbox(0.1, 0.9, 0.05, mat(0xffffff, 0.4), 0.04));
  g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 10), new THREE.MeshBasicMaterial({ color: 0xe8353d, toneMapped: false })), 0, -0.45, 0.01));
  g.fillM = new THREE.MeshBasicMaterial({ color: 0xe8353d, toneMapped: false }); g.fill = at(new THREE.Mesh(new THREE.BoxGeometry(0.05, 1, 0.03), g.fillM), 0, -0.4, 0.03); g.add(g.fill);
  g.set = (k) => { g.fill.scale.y = 0.05 + k * 0.7; g.fill.position.y = -0.4 + (0.05 + k * 0.7) / 2; };
  g.set(0); return g;
}
// 268 tiny flames in a grid, revealed by count
export function flameGrid(n = 268, cols = 22) {
  const g = new THREE.Group(); const geo = new THREE.ConeGeometry(0.08, 0.2, 7); const R = rng(5);
  const m = new THREE.MeshBasicMaterial({ color: 0xff7a1a, toneMapped: false });
  g.items = [];
  for (let i = 0; i < n; i++) { const f = new THREE.Mesh(geo, m); const r = Math.floor(i / cols), c = i % cols; f.position.set((c - (cols - 1) / 2) * 0.2, -r * 0.24, 0); f.userData.ph = R() * 6; f.visible = false; g.add(f); g.items.push(f); }
  g.show = (k, t) => g.items.forEach((f, i) => { f.visible = i < k; f.scale.set(1, 0.8 + 0.25 * Math.sin(t * 9 + f.userData.ph), 1); });
  return g;
}
export function counterSign() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d'); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const g = new THREE.Group(); g.add(rbox(1.9, 0.95, 0.06, mat(0x1c2230, 0.5), 0.05));
  g.add(at(new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.85), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })), 0, 0, 0.035));
  g.draw = (n) => { x.fillStyle = '#1c2230'; x.fillRect(0, 0, 512, 256); x.fillStyle = '#ffb02e'; x.font = 'bold 150px sans-serif'; x.textAlign = 'center'; x.fillText(String(n), 256, 150); x.fillStyle = '#fff'; x.font = 'bold 28px sans-serif'; x.fillText('LITHIUM-ION FIRES, 2023', 256, 205); x.font = '26px sans-serif'; x.fillStyle = '#9fb0d0'; x.fillText('NYC fire dept.', 256, 240); t.needsUpdate = true; };
  g.draw(0); return g;
}
