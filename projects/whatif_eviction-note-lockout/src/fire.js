import * as THREE from 'three';
import { mat, glow, rbox, at, makePip } from './blocky.js';

// deterministic rng
export const rng = (s) => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);

// ---------- canvas text textures / signs ----------
export function tex(text, { fg = '#fff', bg = '#1f9d55', w = 256, h = 128, fs = 84 } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.fillStyle = fg; g.font = `bold ${fs}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 4);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
// a sign facing +z. returns a group with .face (the lit plane)
export function sign(text, w = 0.6, h = 0.3, o = {}) {
  const g = new THREE.Group();
  g.add(rbox(w + 0.06, h + 0.06, 0.05, mat(0x2a2c36, 0.5), 0.02));
  const m = new THREE.MeshBasicMaterial({ map: tex(text, { w: 256, h: Math.round(256 * h / w), fs: o.fs || 84 * (h / 0.3) * 0.9, ...o }), toneMapped: false });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.z = 0.028; g.add(p); g.face = p; g.userData.guard = true;
  return g;
}

// ---------- rooms ----------
export function room({ x0 = -1.5, x1 = 1.5, z0 = -9, z1 = 3, h = 2.7, ceil = true, L = true, R = true, B = true, F = false, floorC = 0x7a86a6, wallC = 0xf3e6d0, ceilC = 0xfff3df, trim = 0xff7a59 } = {}) {
  const g = new THREE.Group(); const W = x1 - x0, D = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const add = (m, shadow = false) => { m.castShadow = shadow; m.receiveShadow = true; g.add(m); return m; };
  add(at(rbox(W + 0.4, 0.2, D + 0.4, mat(floorC, 0.9), 0.05), cx, -0.1, cz));
  if (ceil) add(at(rbox(W + 0.4, 0.2, D + 0.4, mat(ceilC, 0.9), 0.05), cx, h + 0.1, cz));
  const wm = mat(wallC, 0.9), tm = mat(trim, 0.7), bm = mat(0x5b4a40, 0.8);
  if (L) { add(at(rbox(0.2, h, D, wm, 0.03), x0 - 0.1, h / 2, cz)); add(at(rbox(0.05, 0.16, D, bm, 0.02), x0 + 0.02, 0.1, cz)); add(at(rbox(0.04, 0.08, D, tm, 0.015), x0 + 0.02, 1.0, cz)); }
  if (R) { add(at(rbox(0.2, h, D, wm, 0.03), x1 + 0.1, h / 2, cz)); add(at(rbox(0.05, 0.16, D, bm, 0.02), x1 - 0.02, 0.1, cz)); add(at(rbox(0.04, 0.08, D, tm, 0.015), x1 - 0.02, 1.0, cz)); }
  if (B) { add(at(rbox(W + 0.4, h, 0.2, wm, 0.03), cx, h / 2, z0 - 0.1)); add(at(rbox(W, 0.16, 0.05, bm, 0.02), cx, 0.1, z0 + 0.02)); }
  if (F) add(at(rbox(W + 0.4, h, 0.2, wm, 0.03), cx, h / 2, z1 + 0.1));
  return g;
}

// side-wall doors (decor) along a hall; side = -1 left wall, +1 right wall
export function sideDoors(g, side, zs, x = 1.5, cols = [0xc98f5a, 0x6f9bd6]) {
  zs.forEach((z, i) => {
    const d = at(rbox(0.06, 2.0, 0.9, mat(cols[i % cols.length], 0.7), 0.03), side * (x - 0.03), 1.0, z); g.add(d);
    g.add(at(rbox(0.04, 0.12, 0.12, mat(0xe9c46a, 0.4, { metalness: 0.5 }), 0.02), side * (x - 0.08), 1.0, z + 0.3));
  });
}

// ---------- elevator doors (facing +z), origin at floor centre ----------
export function elev({ label = '30' } = {}) {
  const g = new THREE.Group();
  const trimM = mat(0xff7a59, 0.7), metal = mat(0xc9d2dc, 0.35, { metalness: 0.5 });
  g.add(at(rbox(0.14, 2.35, 0.16, trimM, 0.04), -0.78, 1.17, 0.02), at(rbox(0.14, 2.35, 0.16, trimM, 0.04), 0.78, 1.17, 0.02), at(rbox(1.7, 0.16, 0.16, trimM, 0.04), 0, 2.33, 0.02));
  g.add(at(rbox(1.42, 2.2, 0.1, mat(0xfff0c7, 0.6, { emissive: 0xffe9a8, emissiveIntensity: 0.55 }), 0.02), 0, 1.1, -0.2)); // lit cab interior
  g.pl = at(rbox(0.7, 2.2, 0.08, metal, 0.03), -0.35, 1.1, -0.04); g.pr = at(rbox(0.7, 2.2, 0.08, metal, 0.03), 0.35, 1.1, -0.04);
  g.add(g.pl, g.pr);
  g.add(at(rbox(0.03, 2.1, 0.02, mat(0x8a95a6, 0.4), 0.01), 0, 1.1, 0.01));
  g.nums = {}; g.dispMat = new THREE.MeshBasicMaterial({ map: tex(label, { bg: '#1c2230', fg: '#8dffb0', w: 256, h: 128, fs: 90 }), toneMapped: false });
  g.dispBox = at(rbox(0.56, 0.28, 0.06, mat(0x22262f, 0.5), 0.02), 0, 2.62, 0.06); g.add(g.dispBox);
  g.disp = at(new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.22), g.dispMat), 0, 2.62, 0.095); g.add(g.disp);
  g.setLabel = (s, dead = false) => { g.dispMat.map = tex(s, { bg: dead ? '#0a0b0e' : '#1c2230', fg: dead ? '#222' : '#8dffb0', w: 256, h: 128, fs: 90 }); g.dispMat.needsUpdate = true; };
  g.setOpen = (k, jitter = 0) => { const o = 0.55 * k; g.pl.position.x = -0.35 - o + jitter; g.pr.position.x = 0.35 + o - jitter; };
  return g;
}
// call button plate on a wall facing +z (rotate for side walls)
export function callPlate() {
  const g = new THREE.Group();
  g.add(rbox(0.18, 0.32, 0.05, mat(0x4a4f63, 0.5), 0.02));
  g.btn = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 10), new THREE.MeshStandardMaterial({ color: 0xffb04a, emissive: 0xffa030, emissiveIntensity: 0.15, roughness: 0.4 }));
  g.btn.scale.z = 0.5; g.btn.position.set(0, 0.06, 0.035); g.add(g.btn);
  const b2 = g.btn.clone(); b2.material = g.btn.material; b2.position.set(0, -0.06, 0.035); g.add(b2);
  return g;
}

// ---------- fire & smoke ----------
export function flame(s = 1) {
  const g = new THREE.Group(); const cols = [0xff4a12, 0xff8f26, 0xffdd66]; const cones = [];
  [[0, 0, 0.3, 0.85], [-0.2, 0.0, 0.2, 0.55], [0.22, 0.02, 0.2, 0.6]].forEach(([x, z, r, hh], i) => {
    cols.forEach((c, k) => {
      const m = new THREE.Mesh(new THREE.ConeGeometry(r * (1 - k * 0.3), hh * (1 - k * 0.22), 9), new THREE.MeshBasicMaterial({ color: c, toneMapped: false }));
      m.position.set(x, hh * (1 - k * 0.22) / 2 + 0.02, z + k * 0.01); g.add(m); cones.push([m, i, k]);
    });
  });
  g.update = (t) => cones.forEach(([m, i, k]) => { const f = 1 + 0.18 * Math.sin(t * (11 + i * 3 + k * 2) + i) + 0.08 * Math.sin(t * 27 + k); m.scale.set(1 + 0.06 * Math.sin(t * 15 + i), f, 1 + 0.06 * Math.cos(t * 13 + i)); });
  g.scale.setScalar(s); g.update(0); return g;
}
export function smoke(n, [x0, x1, y0, y1, z0, z1], seed = 1, { op = 0.5, r = [0.25, 0.55], cols = [0x3a3742, 0x55515e] } = {}) {
  const g = new THREE.Group(); const R = rng(seed); const items = [];
  const ms = cols.map(c => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: op, depthWrite: false }));
  const geo = new THREE.SphereGeometry(1, 12, 9);
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(geo, ms[i % ms.length]);
    const it = { m, x: x0 + R() * (x1 - x0), y: y0 + R() * (y1 - y0), z: z0 + R() * (z1 - z0), r: r[0] + R() * (r[1] - r[0]), ph: R() * 6.28 };
    m.renderOrder = 5; g.add(m); items.push(it);
  }
  g.update = (t, drift = 1) => items.forEach(it => {
    it.m.position.set(it.x + Math.sin(t * 0.7 + it.ph) * 0.16 * drift, it.y + Math.sin(t * 0.5 + it.ph * 1.3) * 0.08 * drift, it.z + Math.cos(t * 0.6 + it.ph) * 0.14 * drift);
    it.m.scale.setScalar(it.r * (1 + 0.08 * Math.sin(t * 1.1 + it.ph)));
  });
  g.items = items; g.update(0); return g;
}

// ---------- people helpers ----------
export function walkPose(ph, a = 0.6, arms = 0.5) {
  const s = Math.sin(ph);
  return { drop: Math.abs(Math.cos(ph)) * 0.03 - 0.02, lHip: [-s * a, 0, 0.04], rHip: [s * a, 0, -0.04], lKn: [Math.max(0, s) * a * 1.3, 0, 0], rKn: [Math.max(0, -s) * a * 1.3, 0, 0], lSh: [s * arms, 0, 0.1], rSh: [-s * arms, 0, -0.1] };
}
export function firefighter() {
  const p = makePip({ coat: 0xe0b431, pants: 0x3a3f52, shoes: 0x2a2a2a, hair: 0x2a1a14 });
  const red = mat(0xd93a2b, 0.45), j = p.j;
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.31, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), red); dome.scale.set(1, 0.85, 1.05); dome.position.set(0, 0.45, 0); dome.castShadow = true;
  const brim = rbox(0.62, 0.05, 0.62, red, 0.02); brim.position.set(0, 0.46, -0.02); brim.scale.z = 0.8;
  const back = rbox(0.5, 0.05, 0.22, red, 0.02); back.position.set(0, 0.42, -0.3);
  const badge = rbox(0.14, 0.1, 0.03, mat(0xffd34d, 0.4), 0.01); badge.position.set(0, 0.56, 0.3);
  j.head.add(dome, brim, back, badge);
  j.torso.add(at(rbox(0.52, 0.06, 0.34, mat(0xdfe6ee, 0.5), 0.02), 0, 0.22, 0)); // reflective stripe
  return p;
}
// arm prop that pushes its palm onto a +z-facing surface at the origin; comes from +z
export function armProp(sleeve = 0x4f74d6, skin = 0xf4bd90) {
  const g = new THREE.Group(); const sk = mat(skin, 0.65);
  g.add(at(rbox(0.24, 0.27, 0.07, sk, 0.03), 0, 0, 0.04));
  for (let i = 0; i < 4; i++) g.add(at(rbox(0.045, 0.13, 0.06, sk, 0.02), -0.09 + i * 0.06, 0.18 - Math.abs(i - 1.5) * 0.015, 0.04));
  g.add(at(rbox(0.1, 0.1, 0.1, sk, 0.04), 0.14, -0.04, 0.05));
  g.add(at(rbox(0.13, 0.14, 0.3, sk, 0.04), 0, -0.1, 0.24));
  g.add(at(rbox(0.22, 0.22, 1.3, mat(sleeve, 0.8), 0.07), 0, -0.14, 0.95));
  return g;
}
export function noSign() {
  const g = new THREE.Group(); const red = new THREE.MeshBasicMaterial({ color: 0xff2d2d, toneMapped: false });
  g.add(new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.07, 10, 40), red));
  const bar = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.1, 0.05), red); bar.rotation.z = Math.PI / 4; g.add(bar);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(0.5, 32), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, toneMapped: false })); disc.position.z = -0.02; g.add(disc);
  return g;
}
