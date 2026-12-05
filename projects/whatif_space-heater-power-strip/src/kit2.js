import * as THREE from 'three';
import { mat, rbox, at } from './blocky.js';
import { room, tex } from './fire.js';
import { couch, lamp, plant, tv, fixture } from './water.js';

export const blink = (t, off = 0) => { const k = (t + off) % 2.7; return k < 0.12 ? Math.sin(k / 0.12 * Math.PI) : 0; };
export const idle = (t) => Math.sin(t * 2.1) * 0.015;
export function plight(scene, color, I, dist, pos) { const l = new THREE.PointLight(color, I, dist); l.position.set(...pos); scene.add(l); return l; }

// the renter's living room. back wall z=-3.5 with a window hole centred at x=-0.4,y=1.7 (1.3 x 1.2) when win=true
export function living(makeStage, { sky = 0x7f93b8, furniture = true, wallC = 0xe9e1f0, win = true, light = 8, fix = true, sun = 1.3 } = {}) {
  const scene = makeStage({ shadowSize: 5, sunDir: [-2, 8, 5], sun });
  scene.userData.ground.visible = false;
  const u = scene.userData.sky.material.uniforms; for (const k of ['top', 'mid', 'horizon', 'floorC']) u[k].value.set(sky);
  scene.traverse(o => { if (o.isHemisphereLight) o.intensity = 1.0; });
  const r = room({ x0: -2, x1: 2, z0: -3.5, z1: 3, floorC: 0xc7a47c, wallC, ceilC: 0xfff6e8, trim: 0x6f9bd6, L: true, R: true, B: !win, F: false });
  scene.add(r);
  if (win) {
    const wm = mat(wallC, 0.9); const wx = -0.4, wy = 1.7, ww = 1.3, wh = 1.2, zc = -3.5;
    r.add(at(rbox((wx - ww / 2) + 2.2, 2.7, 0.2, wm, 0.03), (-2.2 + wx - ww / 2) / 2, 1.35, zc));
    r.add(at(rbox(2.2 - (wx + ww / 2), 2.7, 0.2, wm, 0.03), (wx + ww / 2 + 2.2) / 2, 1.35, zc));
    r.add(at(rbox(ww, wy - wh / 2, 0.2, wm, 0.03), wx, (wy - wh / 2) / 2, zc));
    r.add(at(rbox(ww, 2.7 - (wy + wh / 2), 0.2, wm, 0.03), wx, (wy + wh / 2 + 2.7) / 2, zc));
  }
  const rug = rbox(2.2, 0.02, 1.6, mat(0xd9784a, 0.9), 0.01); rug.position.set(-0.4, 0.01, -1.0); rug.castShadow = false; scene.add(rug);
  const items = {};
  if (furniture) {
    items.couch = couch(); items.couch.position.set(-1.1, 0, -2.9); scene.add(items.couch);
    items.tv = tv(); items.tv.position.set(1.0, 0, -3.2); scene.add(items.tv);
    items.lamp = lamp(); items.lamp.position.set(-1.8, 0, -3.0); scene.add(items.lamp);
    items.plant = plant(); items.plant.position.set(1.8, 0, -2.7); scene.add(items.plant);
  }
  if (fix) { const fx = fixture(); fx.position.set(0, 2.7, -0.5); scene.add(fx); items.fx = fx; }
  const lt = plight(scene, 0xffe6c4, light, 12, [0, 2.3, 0.5]);
  return { scene, r, items, light: lt };
}

// window frame + sliding lower sash in the wall hole. setClosed(k): 0 open (sash up), 1 closed
export function windowFrame({ x = -0.4, y = 1.7, z = -3.5, w = 1.3, h = 1.2 } = {}) {
  const g = new THREE.Group(); g.position.set(x, y, z);
  const fm = mat(0x6f9bd6, 0.6);
  g.add(at(rbox(w + 0.16, 0.08, 0.24, fm, 0.03), 0, h / 2 + 0.04, 0), at(rbox(w + 0.16, 0.08, 0.24, fm, 0.03), 0, -h / 2 - 0.04, 0.0), at(rbox(0.08, h + 0.16, 0.24, fm, 0.03), -w / 2 - 0.04, 0, 0), at(rbox(0.08, h + 0.16, 0.24, fm, 0.03), w / 2 + 0.04, 0, 0));
  g.add(at(rbox(w, 0.05, 0.05, fm, 0.02), 0, 0, -0.04));
  const sash = new THREE.Group(); g.add(sash); g.sash = sash;
  const gm = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.16, toneMapped: false, depthWrite: false });
  sash.add(at(new THREE.Mesh(new THREE.PlaneGeometry(w, h / 2), gm), 0, 0, 0.03));
  sash.add(at(rbox(w, 0.06, 0.06, fm, 0.02), 0, h / 4, 0.03), at(rbox(w, 0.06, 0.06, fm, 0.02), 0, -h / 4, 0.03));
  g.setClosed = (k) => { sash.position.y = -h / 4 + (1 - k) * h / 2; };
  g.setClosed(1);
  return g;
}

// small drifting particles. f(i, t, out:Vector3) places each one
export function motes(n, { color = 0xd9a06a, size = 0.025, op = 0.9 } = {}) {
  const g = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op, depthWrite: false, toneMapped: false });
  const geo = new THREE.SphereGeometry(1, 8, 6); const ms = [];
  for (let i = 0; i < n; i++) { const s = new THREE.Mesh(geo, m); s.scale.setScalar(size); g.add(s); ms.push(s); }
  const o = new THREE.Vector3();
  g.update = (t, f) => ms.forEach((s, i) => { s.visible = true; const r = f(i, t, o, s); if (r === false) s.visible = false; else s.position.copy(o); });
  g.mat = m; return g;
}

// box fan (faces +z) with an optional filter pad on the back
export function boxFan() {
  const g = new THREE.Group();
  g.add(at(rbox(0.56, 0.56, 0.16, mat(0xf2f2ee, 0.5), 0.05), 0, 0.28, 0));
  g.add(at(new THREE.Mesh(new THREE.CircleGeometry(0.235, 32), mat(0x2d3140, 0.6)), 0, 0.28, 0.082));
  g.blades = new THREE.Group(); g.blades.position.set(0, 0.28, 0.1); g.add(g.blades);
  for (let i = 0; i < 4; i++) { const b = rbox(0.2, 0.06, 0.012, mat(0x8fb8e8, 0.5), 0.01); b.position.set(0.11, 0, 0); const p = new THREE.Group(); p.rotation.z = i * Math.PI / 2; p.add(b); g.blades.add(p); }
  { const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.03, 12), mat(0xffffff, 0.4)); hub.rotation.x = Math.PI / 2; g.blades.add(hub); }
  g.add(at(rbox(0.5, 0.05, 0.3, mat(0xf2f2ee, 0.5), 0.02), 0, 0.025, 0));
  return g;
}
// pleated filter pad, origin at its centre; dirty 0..1 tints it brown/grey
export function filterPad(label = 'MERV 13') {
  const g = new THREE.Group(); const fm = mat(0xf6f6f2, 0.9);
  g.pad = at(rbox(0.6, 0.6, 0.07, fm, 0.01), 0, 0, 0); g.add(g.pad);
  g.add(at(rbox(0.62, 0.62, 0.03, mat(0x3d8bff, 0.6), 0.01), 0, 0, 0.0));
  g.pad.position.z = 0.03;
  g.dirtMat = new THREE.MeshBasicMaterial({ color: 0x3a3028, transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
  const d = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.58), g.dirtMat); d.position.z = 0.067; g.add(d);
  for (let i = -5; i <= 5; i++) g.add(at(rbox(0.012, 0.56, 0.01, mat(0xdcdcd4, 0.9), 0.004), i * 0.052, 0, 0.07));
  g.lab = at(new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.12), new THREE.MeshBasicMaterial({ map: tex(label, { bg: '#3d8bff', fg: '#fff', w: 256, h: 77, fs: 50 }), toneMapped: false })), 0, 0.2, 0.08);
  g.add(g.lab);
  g.setDirty = (k) => { g.dirtMat.opacity = k * 0.8; };
  return g;
}
export function tapeStrip(len = 0.3) { return rbox(len, 0.05, 0.012, mat(0xc9ccd2, 0.4), 0.004); }

// face mask worn by a pip. kind 'n95' | 'cloth'
export function wearMask(pip, kind = 'n95') {
  const g = new THREE.Group();
  if (kind === 'n95') {
    const m = mat(0xf4f4f0, 0.8);
    g.add(at(rbox(0.3, 0.21, 0.13, m, 0.07), 0, 0.12, 0.225));
    g.add(at(rbox(0.12, 0.02, 0.02, mat(0xb7bcc6, 0.4), 0.008), 0, 0.235, 0.29));
  } else {
    g.add(at(rbox(0.34, 0.2, 0.06, mat(0xc2587a, 0.9), 0.04), 0, 0.12, 0.225));
  }
  pip.j.head.add(g); g.userData.kind = kind; return g;
}

// gauge. set(k) 0 (green) .. 1 (maroon)
export function aqiDial() {
  const g = new THREE.Group();
  const c = document.createElement('canvas'); c.width = 512; c.height = 400; const x = c.getContext('2d');
  x.fillStyle = '#20232e'; x.fillRect(0, 0, 512, 400);
  const cols = ['#3ec46a', '#f4d03f', '#f39c32', '#e0453a', '#9b4fc7', '#7a1f3d'];
  cols.forEach((col, i) => { x.beginPath(); x.strokeStyle = col; x.lineWidth = 64; x.arc(256, 300, 160, Math.PI + i * Math.PI / 6 + 0.01, Math.PI + (i + 1) * Math.PI / 6 - 0.01); x.stroke(); });
  x.fillStyle = '#fff'; x.font = 'bold 56px sans-serif'; x.textAlign = 'center'; x.fillText('AIR QUALITY', 256, 75);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  g.add(rbox(1.0, 0.8, 0.06, mat(0x20232e, 0.5), 0.04));
  g.add(at(new THREE.Mesh(new THREE.PlaneGeometry(0.94, 0.74), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })), 0, 0, 0.035));
  g.needle = new THREE.Group(); g.needle.position.set(0, -0.12, 0.06); g.add(g.needle);
  g.needle.add(at(rbox(0.04, 0.3, 0.02, mat(0xffffff, 0.4), 0.01), 0, 0.15, 0));
  g.needle.add(new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 8), mat(0xffffff, 0.4)));
  g.set = (k) => { g.needle.rotation.z = (0.5 - k) * Math.PI * 0.92; };
  g.set(0.9); return g;
}

// ---- batch 2 helpers ----
// flag an object so edge.mjs checks it stays >= 60 px inside the frame
export function guard(o, name = '') { o.userData.guard = true; o.userData.name = name || o.userData.name || 'obj'; return o; }
// a plate whose canvas is redrawn by draw(ctx, w, h, ...args). returns group with .redraw(...args)
export function dynSign(w = 1.0, h = 0.5, px = 512, draw = () => {}, bg = '#1c2230') {
  const pw = px, ph = Math.round(px * h / w); const c = document.createElement('canvas'); c.width = pw; c.height = ph; const x = c.getContext('2d');
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const g = new THREE.Group(); g.add(rbox(w + 0.06, h + 0.06, 0.05, mat(0x2a2c36, 0.5), 0.02));
  g.add(at(new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })), 0, 0, 0.028));
  g.redraw = (...a) => { x.fillStyle = bg; x.fillRect(0, 0, pw, ph); draw(x, pw, ph, ...a); t.needsUpdate = true; };
  g.userData.guard = true; g.redraw();
  return g;
}

// plain studio: floor disc + optional back wall + light. returns scene
export function studio(makeStage, { sky = 0xbfd6f2, floor = 0xc7a47c, wall = 0xe9e1f0, wallOn = true, sun = 1.4 } = {}) {
  const sc = makeStage({ shadowSize: 5, sunDir: [-2, 8, 5], sun });
  sc.userData.ground.visible = false;
  const u = sc.userData.sky.material.uniforms; for (const k of ['top', 'mid', 'horizon', 'floorC']) u[k].value.set(sky);
  const f = new THREE.Mesh(new THREE.CircleGeometry(30, 40), mat(floor, 0.95)); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; sc.add(f);
  if (wallOn) sc.add(at(rbox(14, 6, 0.2, mat(wall, 0.9), 0.03), 0, 3, -3.6));
  plight(sc, 0xffe6c4, 7, 14, [0, 2.6, 1.5]);
  return sc;
}
