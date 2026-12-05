import * as THREE from 'three';
import { mat, rbox, at, makePip } from './blocky.js';
import { room, tex } from './fire.js';
import { rng } from './fire.js';
import { clamp } from './anim.js';

export function coAlarm(label = 'CO') {
  const g = new THREE.Group();
  { const body = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.09, 28), mat(0xf4f4f0, 0.5)); body.rotation.x = Math.PI / 2; g.add(body); }
  const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.09), new THREE.MeshBasicMaterial({ map: tex(label, { bg: '#f4f4f0', fg: '#2a2f3a', w: 256, h: 104, fs: label.length > 3 ? 44 : 80 }), toneMapped: false })); lab.position.set(0, 0.05, 0.047); g.add(lab);
  g.led = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 8), new THREE.MeshBasicMaterial({ color: 0xff2a2a, toneMapped: false })); g.led.position.set(0, -0.09, 0.05); g.add(g.led);
  g.rings = []; for (let i = 0; i < 3; i++) { const r = new THREE.Mesh(new THREE.RingGeometry(0.95, 1, 40), new THREE.MeshBasicMaterial({ color: 0xff5a4a, transparent: true, opacity: 0, side: THREE.DoubleSide, toneMapped: false, depthWrite: false })); r.position.z = 0.06; g.add(r); g.rings.push(r); }
  g.ring = (t, on = 1) => { g.led.material.color.setHex(on && Math.sin(t * 14) > 0 ? 0xff2a2a : 0x551010); g.rings.forEach((r, i) => { const k = ((t * 1.6 + i / 3) % 1); r.scale.setScalar(0.25 + k * 0.7); r.material.opacity = on ? (1 - k) * 0.7 : 0; }); };
  return g;
}
export function bed() {
  const g = new THREE.Group();
  g.add(at(rbox(1.5, 0.28, 2.1, mat(0x7a5a3a, 0.8), 0.05), 0, 0.14, 0));
  g.add(at(rbox(1.42, 0.2, 2.0, mat(0xf2f0ea, 0.9), 0.06), 0, 0.37, 0.0));
  g.add(at(rbox(1.5, 0.7, 0.1, mat(0x7a5a3a, 0.8), 0.04), 0, 0.5, -1.08));
  g.pillow = at(rbox(0.7, 0.14, 0.4, mat(0xdfe8ff, 0.9), 0.06), 0, 0.54, -0.78); g.add(g.pillow);
  g.blanket = at(rbox(1.46, 0.12, 1.15, mat(0x5f8fd6, 0.9), 0.05), 0, 0.53, 0.35); g.add(g.blanket);
  return g;
}
export function nightstand() { const g = new THREE.Group(); g.add(at(rbox(0.5, 0.5, 0.45, mat(0x7a5a3a, 0.8), 0.04), 0, 0.25, 0)); g.add(at(rbox(0.44, 0.04, 0.02, mat(0x5b4026, 0.8), 0.01), 0, 0.3, 0.23)); return g; }
export function heater() { // furnace / water heater
  const g = new THREE.Group();
  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 1.2, 24), mat(0xc9ced8, 0.5, { metalness: 0.3 })), 0, 0.6, 0));
  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.1, 16), mat(0x39404f, 0.6)), 0, 1.25, 0));
  g.pilot = at(new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffa030, toneMapped: false })), 0, 0.3, 0.34); g.add(g.pilot);
  g.add(at(new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.16), new THREE.MeshBasicMaterial({ map: tex('GAS', { bg: '#d93a2b', fg: '#fff', w: 256, h: 120, fs: 70 }), toneMapped: false })), 0, 0.75, 0.345));
  return g;
}
// translucent green gas puffs (the "x-ray" view)
export function gas(n, [x0, x1, y0, y1, z0, z1], seed = 1, op = 0.28) {
  const g = new THREE.Group(); const R = rng(seed); const items = [];
  const m = new THREE.MeshBasicMaterial({ color: 0x7dff9a, transparent: true, opacity: op, depthWrite: false, toneMapped: false });
  const geo = new THREE.SphereGeometry(1, 12, 9);
  for (let i = 0; i < n; i++) { const s = new THREE.Mesh(geo, m); s.renderOrder = 6; items.push({ s, x: x0 + R() * (x1 - x0), y: y0 + R() * (y1 - y0), z: z0 + R() * (z1 - z0), r: 0.12 + R() * 0.2, ph: R() * 6.28 }); g.add(s); }
  g.mat = m;
  g.update = (t, drift = 1, flow = 0) => items.forEach(it => { it.s.position.set(it.x + Math.sin(t * 0.8 + it.ph) * 0.12 * drift + flow, it.y + Math.sin(t * 0.6 + it.ph) * 0.06, it.z + Math.cos(t * 0.7 + it.ph) * 0.1 * drift); it.s.scale.setScalar(it.r * (1 + 0.1 * Math.sin(t + it.ph))); });
  g.update(0); return g;
}
export function zzz() {
  const g = new THREE.Group();
  [0, 1, 2].forEach(i => { const s = new THREE.Mesh(new THREE.PlaneGeometry(0.3 + i * 0.1, 0.3 + i * 0.1), new THREE.MeshBasicMaterial({ map: tex('Z', { bg: 'rgba(0,0,0,0)', fg: '#cfe0ff', w: 128, h: 128, fs: 110 }), transparent: true, toneMapped: false, depthWrite: false })); s.userData.i = i; g.add(s); });
  g.update = (t) => g.children.forEach((s, i) => { const k = ((t * 0.5 + i / 3) % 1); s.position.set(0.1 * i + Math.sin(k * 4) * 0.05, k * 0.6, 0); s.material.opacity = Math.sin(k * Math.PI); });
  return g;
}
export function magnifier() {
  const g = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.02, 8, 24), mat(0x39404f, 0.5)); g.add(ring);
  g.add(at(new THREE.Mesh(new THREE.CircleGeometry(0.1, 24), new THREE.MeshBasicMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.5, toneMapped: false })), 0, 0, 0));
  const h = rbox(0.03, 0.18, 0.03, mat(0x7a5a3a, 0.7), 0.01); h.position.set(0, -0.2, 0); g.add(h);
  return g;
}
export function stopHand() {
  const g = new THREE.Group(); const red = new THREE.MeshBasicMaterial({ color: 0xff2d2d, toneMapped: false });
  const sh = new THREE.Shape(); for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4; i ? sh.lineTo(Math.cos(a) * 0.5, Math.sin(a) * 0.5) : sh.moveTo(Math.cos(a) * 0.5, Math.sin(a) * 0.5); }
  g.add(new THREE.Mesh(new THREE.ShapeGeometry(sh), red));
  const t = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.3), new THREE.MeshBasicMaterial({ map: tex('STOP', { bg: '#ff2d2d', fg: '#fff', w: 256, h: 124, fs: 90 }), toneMapped: false })); t.position.z = 0.01; g.add(t);
  return g;
}
// house front facing +z: wall with a door hole, roof, lit window. door group at g.door (hinged on its left edge)
export function houseFront() {
  const g = new THREE.Group(); const wm = mat(0xf0d9b5, 0.9);
  const W = 5, H = 2.8, T = 0.3, dw = 1.0, dh = 2.1, dx = 0.0;
  g.add(at(rbox((W - dw) / 2, H, T, wm, 0.03), -(dw / 2 + (W - dw) / 4), H / 2, 0), at(rbox((W - dw) / 2, H, T, wm, 0.03), dw / 2 + (W - dw) / 4, H / 2, 0), at(rbox(dw, H - dh, T, wm, 0.03), 0, dh + (H - dh) / 2, 0));
  g.add(at(rbox(W + 0.4, 0.2, T + 0.6, mat(0x8a4b3a, 0.8), 0.04), 0, H + 0.12, 0));
  const roof = new THREE.Mesh(new THREE.ConeGeometry(3.7, 1.5, 4), mat(0xa0523f, 0.8)); roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, 0.45); roof.position.set(0, H + 0.95, 0); g.add(roof);
  const inside = at(new THREE.Mesh(new THREE.PlaneGeometry(dw, dh), new THREE.MeshBasicMaterial({ color: 0xffd9a0, toneMapped: false })), 0, dh / 2, -0.1); g.add(inside);
  g.door = new THREE.Group(); g.door.position.set(-dw / 2, 0, T / 2); g.add(g.door);
  g.door.add(at(rbox(dw, dh, 0.06, mat(0x3d8bff, 0.6), 0.02), dw / 2, dh / 2, 0.03)); g.door.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), mat(0xe9c46a, 0.4)), dw - 0.12, 1.0, 0.09));
  [-1.7, 1.7].forEach(x => { g.add(at(rbox(0.9, 0.9, 0.08, mat(0x6f9bd6, 0.6), 0.03), x, 1.6, T / 2)); g.add(at(new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.76), new THREE.MeshBasicMaterial({ color: 0xffd9a0, toneMapped: false })), x, 1.6, T / 2 + 0.045)); });
  g.setDoor = (k) => { g.door.rotation.y = -k * 1.9; inside.visible = k > 0.02; };
  g.setDoor(0); return g;
}
export function lawn(col = 0x5bb35c, size = 30) {
  const m = new THREE.Mesh(new THREE.CircleGeometry(size, 48), mat(col, 0.95)); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; return m;
}
export function pj(shirt, pants = 0x3a3f52, extra = {}) { return makePip({ shirt, pants, ...extra }); }
