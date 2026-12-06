import * as THREE from 'three';
import { mat, rbox, at, makePip } from './blocky.js';
import { tex, sign } from './fire.js';

const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const T = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

// listing card facing +z (0.9 x 1.2). draw(price) redraws
export function listingCard({ price = '$1,100', tag = '1 BED', check = null } = {}) {
  const g = new THREE.Group();
  g.add(rbox(0.96, 1.26, 0.05, mat(0xffffff, 0.5), 0.04));
  const [c, x] = cv(384, 512); const tx = T(c);
  g.draw = (p, flag) => {
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, 384, 512);
    x.fillStyle = '#8fd3ff'; x.fillRect(16, 16, 352, 250);
    x.fillStyle = '#ffe27a'; x.beginPath(); x.arc(310, 70, 34, 0, 7); x.fill();
    x.fillStyle = '#6fbf73'; x.fillRect(16, 215, 352, 51);
    x.fillStyle = '#f0d9b5'; x.fillRect(90, 110, 190, 110); x.fillStyle = '#c0583f'; x.beginPath(); x.moveTo(70, 112); x.lineTo(185, 50); x.lineTo(300, 112); x.fill();
    x.fillStyle = '#3d8bff'; x.fillRect(165, 150, 40, 70); x.fillStyle = '#fff6c9'; x.fillRect(110, 130, 36, 36); x.fillRect(224, 130, 36, 36);
    x.fillStyle = '#1d1a24'; x.font = 'bold 84px sans-serif'; x.textAlign = 'left'; x.fillText(p, 22, 360);
    x.font = 'bold 38px sans-serif'; x.fillStyle = '#5a6272'; x.fillText(tag + '  /  month', 24, 410);
    x.fillStyle = '#e8553d'; x.fillRect(22, 436, 340, 56); x.fillStyle = '#fff'; x.font = 'bold 34px sans-serif'; x.textAlign = 'center'; x.fillText(flag || 'DEPOSIT TODAY', 192, 476);
    tx.needsUpdate = true;
  };
  g.draw(price);
  g.add(at(new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.2), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false })), 0, 0, 0.028));
  return g;
}
// hand-held phone, 0.5 x 0.9, screen texture that can show a listing price and a SEND button
export function bigPhone() {
  const g = new THREE.Group();
  g.add(rbox(0.52, 0.96, 0.05, mat(0x23262f, 0.4), 0.06));
  const [c, x] = cv(256, 480); const tx = T(c);
  g.draw = (press = 0) => {
    x.fillStyle = '#f4f7fb'; x.fillRect(0, 0, 256, 480);
    x.fillStyle = '#8fd3ff'; x.fillRect(12, 12, 232, 150); x.fillStyle = '#f0d9b5'; x.fillRect(70, 80, 116, 70); x.fillStyle = '#c0583f'; x.beginPath(); x.moveTo(52, 82); x.lineTo(128, 36); x.lineTo(204, 82); x.fill();
    x.fillStyle = '#1d1a24'; x.font = 'bold 60px sans-serif'; x.textAlign = 'left'; x.fillText('$1,100', 16, 232);
    x.font = 'bold 26px sans-serif'; x.fillStyle = '#5a6272'; x.fillText('1 BED  -  DEPOSIT TODAY', 14, 276);
    x.fillStyle = press ? '#2b9a4a' : '#3dbb5e'; x.fillRect(20, 330, 216, 80 - press * 6); x.fillStyle = '#fff'; x.font = 'bold 44px sans-serif'; x.textAlign = 'center'; x.fillText('SEND', 128, 384);
    tx.needsUpdate = true;
  };
  g.draw(0);
  g.add(at(new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.86), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false })), 0, 0, 0.028));
  return g;
}
export function scammer() {
  const p = makePip({ coat: 0x2a2d3a, pants: 0x1d1f29, shoes: 0x14151c, hair: 0x14151c });
  const dark = mat(0x0f1016, 0.3);
  p.j.head.add(at(rbox(0.4, 0.09, 0.05, dark, 0.03), 0, 0.27, 0.235));
  p.j.head.add(at(rbox(0.54, 0.2, 0.5, mat(0x2a2d3a, 0.8), 0.08), 0, 0.46, -0.01)); // hood
  return p;
}
export function bill() {
  const g = new THREE.Group();
  g.add(rbox(0.3, 0.14, 0.012, mat(0x6fc27a, 0.7), 0.01));
  g.add(at(new THREE.Mesh(new THREE.CircleGeometry(0.04, 14), new THREE.MeshBasicMaterial({ color: 0xd8f5dc })), 0, 0, 0.007));
  return g;
}
export function clock() {
  const g = new THREE.Group();
  { const f = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.08, 36), mat(0xffffff, 0.4)); f.rotation.x = Math.PI / 2; g.add(f); }
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.05, 10, 36), mat(0xe8553d, 0.5)); ring.position.z = 0.0; g.add(ring);
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; const tk = at(rbox(0.03, 0.08, 0.02, mat(0x1d1a24, 0.5), 0.005), Math.sin(a) * 0.38, Math.cos(a) * 0.38, 0.05); tk.rotation.z = -a; g.add(tk); }
  g.hand = new THREE.Group(); g.hand.add(at(rbox(0.04, 0.34, 0.02, mat(0xe8553d, 0.5), 0.01), 0, 0.15, 0.06)); g.add(g.hand);
  g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), mat(0x1d1a24, 0.5)), 0, 0, 0.06));
  return g;
}
export function giftCard() { const g = new THREE.Group(); g.add(rbox(0.5, 0.32, 0.02, mat(0xff7aa8, 0.5), 0.03)); g.add(at(rbox(0.5, 0.05, 0.025, mat(0xfff0f5, 0.5), 0.01), 0, 0, 0.002)); g.add(at(rbox(0.05, 0.32, 0.026, mat(0xfff0f5, 0.5), 0.01), 0, 0, 0.002)); return g; }
export function creditCard() {
  const g = new THREE.Group(); g.add(rbox(0.86, 0.54, 0.03, mat(0x3d8bff, 0.35), 0.05));
  g.add(at(rbox(0.12, 0.09, 0.034, mat(0xf2c14e, 0.3, { metalness: 0.5 }), 0.015), -0.28, 0.08, 0.002));
  g.add(at(new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.07), new THREE.MeshBasicMaterial({ map: tex('1234 5678 9012', { bg: 'rgba(0,0,0,0)', fg: '#fff', w: 512, h: 70, fs: 46 }), transparent: true, toneMapped: false })), 0, -0.08, 0.018));
  return g;
}
export function wireCard() { const g = new THREE.Group(); g.add(rbox(0.6, 0.36, 0.02, mat(0x35c3a8, 0.5), 0.03)); g.add(at(new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.2), new THREE.MeshBasicMaterial({ map: tex('WIRE', { bg: '#35c3a8', fg: '#fff', w: 256, h: 100, fs: 70 }), toneMapped: false })), 0, 0, 0.012)); return g; }
export function appBadge() { const g = new THREE.Group(); g.add(rbox(0.4, 0.4, 0.03, mat(0x3dbb5e, 0.5), 0.09)); g.add(at(new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.3), new THREE.MeshBasicMaterial({ map: tex('$', { bg: '#3dbb5e', fg: '#fff', w: 128, h: 128, fs: 110 }), toneMapped: false })), 0, 0, 0.018)); return g; }
export function websiteLaptop(listed = true) {
  const g = new THREE.Group();
  g.add(at(rbox(0.9, 0.05, 0.6, mat(0xb9c0cf, 0.4, { metalness: 0.4 }), 0.02), 0, 0.03, 0));
  const lid = new THREE.Group(); lid.position.set(0, 0.06, -0.3); lid.rotation.x = -0.2; g.add(lid);
  lid.add(at(rbox(0.9, 0.6, 0.035, mat(0xb9c0cf, 0.4, { metalness: 0.4 }), 0.02), 0, 0.3, 0));
  const [c, x] = cv(512, 340); const tx = T(c);
  g.draw = (found) => {
    x.fillStyle = '#f4f7fb'; x.fillRect(0, 0, 512, 340); x.fillStyle = '#3d8bff'; x.fillRect(0, 0, 512, 46);
    x.fillStyle = '#fff'; x.font = 'bold 26px sans-serif'; x.textAlign = 'left'; x.fillText('Real Company Homes', 16, 33);
    x.fillStyle = '#e1e6ef'; for (let i = 0; i < 3; i++) x.fillRect(20 + i * 160, 70, 140, 100);
    x.fillStyle = '#1d1a24'; x.font = 'bold 28px sans-serif'; x.fillText('Available units', 20, 215);
    x.fillStyle = found ? '#2b9a4a' : '#e8553d'; x.font = 'bold 40px sans-serif'; x.fillText(found ? 'FOUND: your unit' : 'NOT LISTED', 20, 280);
    tx.needsUpdate = true;
  };
  g.draw(false);
  lid.add(at(new THREE.Mesh(new THREE.PlaneGeometry(0.82, 0.54), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false })), 0, 0.3, 0.02));
  return g;
}
export function hole() {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.CircleGeometry(0.55, 40), new THREE.MeshBasicMaterial({ color: 0x07060b, toneMapped: false })));
  const r = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.62, 40), new THREE.MeshBasicMaterial({ color: 0x6a5acd, toneMapped: false })); g.add(r);
  return g;
}
export function addressSign() { const g = sign('123 MAPLE ST', 1.0, 0.3, { bg: '#2a6f4a', fg: '#fff', fs: 44 }); return g; }
