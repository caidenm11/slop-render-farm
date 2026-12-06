// shared kit for explainer builder B (new props). Soft blocky cartoon, matte colours.
import * as THREE from 'three';
import { mat, rbox, at, makePip } from './blocky.js';
import { tex } from './fire.js';
import { clamp, lerp } from './anim.js';

export const blink = (t, off = 0) => { const k = (t + off) % 2.7; return k < 0.12 ? Math.sin(k / 0.12 * Math.PI) : 0; };
export const idle = (t) => Math.sin(t * 2.1) * 0.015;
export const mix3 = (a, b, k) => new THREE.Color(a).lerp(new THREE.Color(b), clamp(k));

// text sign whose label can change: .set('text')
export function liveSign(w = 0.5, h = 0.24, o = {}) {
  const g = new THREE.Group(); g.userData.isLabel = true; g.add(rbox(w + 0.05, h + 0.05, 0.05, mat(0x22262f, 0.5), 0.02));
  const m = new THREE.MeshBasicMaterial({ toneMapped: false }); let last = null;
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.z = 0.028; g.add(p);
  g.set = (s, over = {}) => { const key = s + JSON.stringify(over); if (key === last) return; last = key; const oo = { bg: '#14181f', fg: '#8dffb0', ...o, ...over };
    const W = 512, Hh = Math.round(512 * h / w); const c = document.createElement('canvas'); c.width = W; c.height = Hh; const cx = c.getContext('2d');
    cx.fillStyle = oo.bg; cx.fillRect(0, 0, W, Hh); let fs = Hh * 0.62; cx.font = `bold ${fs}px sans-serif`; const mw = cx.measureText(s).width; if (mw > W * 0.9) { fs *= W * 0.9 / mw; cx.font = `bold ${fs}px sans-serif`; }
    cx.fillStyle = oo.fg; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(s, W / 2, Hh / 2 + fs * 0.04);
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; m.map = tx; m.needsUpdate = true; };
  g.set(o.text || '');
  return g;
}
export function label(text, w = 0.8, h = 0.3, o = {}) { const s = liveSign(w, h, { bg: '#ffffff', fg: '#1d1a24', fs: 80, ...o }); s.set(text); return s; }

// door: origin at the hinge foot, panel swings about Y (open = radians). Faces +z.
export function door({ w = 0.9, h = 2.0, col = 0xc98f5a, frame = 0x5b4a40, dark = true } = {}) {
  const g = new THREE.Group();
  g.add(at(rbox(0.1, h + 0.1, 0.16, mat(frame, 0.8), 0.02), -0.05, h / 2, 0), at(rbox(0.1, h + 0.1, 0.16, mat(frame, 0.8), 0.02), w + 0.05, h / 2, 0), at(rbox(w + 0.2, 0.1, 0.16, mat(frame, 0.8), 0.02), w / 2, h + 0.05, 0));
  if (dark) g.add(at(rbox(w, h, 0.05, mat(0x20232b, 1), 0.01), w / 2, h / 2, -0.04));
  const pv = new THREE.Group(); g.add(pv);
  pv.add(at(rbox(w - 0.02, h - 0.02, 0.06, mat(col, 0.7), 0.025), w / 2, h / 2, 0));
  pv.add(at(rbox(w - 0.3, h - 0.5, 0.02, mat(col, 0.6, {}), 0.02), w / 2, h / 2 + 0.1, 0.04));
  pv.add(at(rbox(0.05, 0.05, 0.1, mat(0xe9c46a, 0.35, { metalness: 0.5 }), 0.02), w - 0.12, 1.0, 0.07));
  g.panel = pv; g.setOpen = (a) => { pv.rotation.y = -a; };
  return g;
}
export function bed({ blanket = 0x6f9bd6 } = {}) {
  const g = new THREE.Group();
  g.add(at(rbox(1.2, 0.3, 2.0, mat(0x8a6a4a, 0.8), 0.05), 0, 0.15, 0), at(rbox(1.12, 0.2, 1.92, mat(0xfff6e6, 0.9), 0.08), 0, 0.4, 0));
  g.add(at(rbox(0.8, 0.14, 0.4, mat(0xffffff, 0.9), 0.06), 0, 0.55, -0.7));
  g.blanket = at(rbox(1.14, 0.1, 1.2, mat(blanket, 0.9), 0.05), 0, 0.55, 0.4); g.add(g.blanket);
  g.add(at(rbox(1.2, 0.8, 0.1, mat(0x8a6a4a, 0.8), 0.04), 0, 0.6, -1.0));
  return g;
}
export function lamp(on = true) { const g = new THREE.Group(); g.add(at(rbox(0.3, 0.04, 0.3, mat(0x8a6a4a, 0.8), 0.02), 0, 0.02, 0), at(rbox(0.04, 0.4, 0.04, mat(0x444, 0.5), 0.01), 0, 0.22, 0)); g.shade = at(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.17, 0.2, 14), new THREE.MeshStandardMaterial({ color: 0xffe9a8, emissive: 0xffd36a, emissiveIntensity: on ? 1.2 : 0.05 })), 0, 0.5, 0); g.add(g.shade); return g; }
export function nightstand() { const g = new THREE.Group(); g.add(at(rbox(0.45, 0.5, 0.4, mat(0x8a6a4a, 0.8), 0.04), 0, 0.25, 0)); return g; }

// thermometer standing on the floor (origin at foot), height 1.5. set(v) v in 0..1
export function thermo() {
  const g = new THREE.Group(); const H = 1.1;
  g.add(at(rbox(0.34, H + 0.5, 0.06, mat(0xfff6e6, 0.6), 0.05), 0, (H + 0.5) / 2, 0));
  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, H, 14), mat(0xffffff, 0.3)), 0, 0.4 + H / 2, 0.04));
  const fm = new THREE.MeshStandardMaterial({ color: 0xff4a3a, emissive: 0xff3a2a, emissiveIntensity: 0.5, roughness: 0.4 });
  const fgeo = new THREE.CylinderGeometry(0.04, 0.04, 1, 12); fgeo.translate(0, 0.5, 0);
  g.fill = new THREE.Mesh(fgeo, fm); g.fill.position.set(0, 0.4, 0.045); g.add(g.fill);
  g.bulb = at(new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), fm), 0, 0.32, 0.045); g.add(g.bulb);
  for (let i = 0; i < 6; i++) g.add(at(rbox(0.1, 0.012, 0.01, mat(0x444, 0.5), 0.004), 0.12, 0.45 + i * H / 5.4, 0.04));
  g.set = (v) => { g.fill.scale.y = 0.02 + clamp(v) * H; fm.color.copy(mix3(0x4aa8ff, 0xff3a2a, v * 1.4)); fm.emissive.copy(fm.color); };
  g.set(0.1); return g;
}
// big floating temperature readout card
export function tempCard(w = 0.9) { const s = liveSign(w, w * 0.45, { fs: 100 }); return s; }

export function sprinkHead() { // origin at the ceiling, hangs down
  const g = new THREE.Group(); const metal = mat(0xd8dde6, 0.3, { metalness: 0.6 });
  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.16, 12), metal), 0, -0.08, 0));
  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.04, 0.05, 12), metal), 0, -0.18, 0));
  for (const s of [-1, 1]) g.add(at(rbox(0.012, 0.12, 0.012, metal, 0.004), s * 0.045, -0.24, 0));
  g.bm = new THREE.MeshStandardMaterial({ color: 0xe03030, emissive: 0xe03030, emissiveIntensity: 0.25, roughness: 0.2 });
  g.bulb = at(new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.07, 4, 8), g.bm), 0, -0.25, 0); g.add(g.bulb);
  g.defl = at(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.012, 20), metal), 0, -0.33, 0); g.add(g.defl);
  g.heat = (k) => { g.bm.color.copy(mix3(0xe03030, 0xffb040, k)); g.bm.emissive.copy(g.bm.color); g.bm.emissiveIntensity = 0.25 + 1.8 * k; g.bulb.position.x = Math.sin(k * 90) * 0.003 * k; };
  g.pop = (on) => { g.bulb.visible = !on; g.defl.position.y = on ? -0.26 : -0.33; };
  return g;
}

export function spray() { // spray bottle (bleach), origin at the base, nozzle faces +x
  const g = new THREE.Group();
  g.add(at(rbox(0.22, 0.4, 0.14, mat(0xffffff, 0.35), 0.06), 0, 0.2, 0), at(rbox(0.2, 0.1, 0.13, mat(0x2a9d8f, 0.5), 0.04), 0, 0.28, 0));
  g.add(at(rbox(0.12, 0.1, 0.1, mat(0x2a9d8f, 0.5), 0.03), 0, 0.45, 0), at(rbox(0.18, 0.06, 0.06, mat(0x2a9d8f, 0.5), 0.02), 0.1, 0.5, 0));
  g.trig = at(rbox(0.04, 0.12, 0.04, mat(0x1d3d3a, 0.5), 0.015), 0.07, 0.4, 0); g.add(g.trig);
  const lab = at(new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.14), new THREE.MeshBasicMaterial({ map: tex('BLEACH', { bg: '#ffffff', fg: '#1b66c9', fs: 44, w: 256, h: 224 }), toneMapped: false })), 0, 0.2, 0.072); g.add(lab);
  return g;
}

// mold patch (dark blobs) on a surface facing -y (ceiling) or +z; spread 0..1
export function moldPatch(seed = 3, n = 14, R = 0.35) {
  const g = new THREE.Group(); const items = []; let s = seed;
  const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const m = new THREE.MeshStandardMaterial({ color: 0x1d2a1f, roughness: 1 });
  for (let i = 0; i < n; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * R; const b = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), m); b.position.set(Math.cos(a) * d, Math.sin(a) * d, 0); g.add(b); items.push([b, d / R, 0.05 + r() * 0.07, 0.05 + r() * 0.07]); }
  g.set = (k) => items.forEach(([b, d, sx, sy]) => { const v = clamp((k - d * 0.7) / 0.3); b.scale.set(Math.max(0.0005, v * sx), Math.max(0.0005, v * sy), 0.012); });
  g.set(1); return g;
}
export function lightSwitch() {
  const g = new THREE.Group(); g.add(rbox(0.16, 0.26, 0.04, mat(0xf4f1ea, 0.5), 0.02));
  g.tog = at(rbox(0.05, 0.1, 0.04, mat(0xe6e0d2, 0.4), 0.015), 0, 0, 0.035); g.add(g.tog);
  g.set = (on) => { g.tog.position.y = on ? 0.05 : -0.05; g.tog.rotation.x = on ? -0.3 : 0.3; };
  g.set(false); return g;
}
export function stove() { // faces +z, origin on the floor
  const g = new THREE.Group(); const steel = mat(0xc9d2dc, 0.35, { metalness: 0.4 });
  g.add(at(rbox(0.9, 0.9, 0.7, steel, 0.05), 0, 0.45, 0), at(rbox(0.9, 0.05, 0.7, mat(0x2a2c34, 0.5), 0.02), 0, 0.92, 0));
  for (const [x, z] of [[-0.2, -0.12], [0.2, -0.12], [-0.2, 0.15], [0.2, 0.15]]) { const r = at(new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.02, 8, 18), mat(0x111114, 0.6)), x, 0.96, z); r.rotation.x = Math.PI / 2; g.add(r); }
  g.add(at(rbox(0.7, 0.4, 0.04, mat(0x1d1f26, 0.4), 0.02), 0, 0.4, 0.34));
  for (const x of [-0.3, -0.1, 0.1, 0.3]) { const k = at(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.04, 12), mat(0x333842, 0.5)), x, 0.78, 0.36); k.rotation.x = Math.PI / 2; g.add(k); }
  return g;
}
export function gasBlob(n = 18, seed = 5) { // faint green-yellow gas puffs
  const g = new THREE.Group(); const items = []; let s = seed; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const m = new THREE.MeshBasicMaterial({ color: 0xb8e65a, transparent: true, opacity: 0.18, depthWrite: false });
  for (let i = 0; i < n; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 9), m); b.renderOrder = 6; g.add(b); items.push({ b, a: r() * 6.28, d: r(), y: r(), s: 0.2 + r() * 0.3, ph: r() * 6 }); }
  g.update = (t, k = 1, R = [1.2, 1.2], H = [0, 2.3], c = [0, 0]) => items.forEach(it => { b2(it, t, k, R, H, c); });
  function b2(it, t, k, R, H, c) { it.b.position.set(c[0] + Math.cos(it.a + t * 0.2) * it.d * R[0] * k, H[0] + it.y * (H[1] - H[0]) * (0.3 + 0.7 * k) + Math.sin(t + it.ph) * 0.05, c[1] + Math.sin(it.a + t * 0.2) * it.d * R[1] * k); it.b.scale.setScalar(it.s * (0.4 + 0.6 * k) * (1 + 0.08 * Math.sin(t * 1.3 + it.ph))); it.b.visible = k > 0.02; }
  g.update(0, 0); g.mat = m; return g;
}
export function stinkLines(n = 4) { // green wavy lines rising (update(t))
  const g = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ color: 0x8fe05a, toneMapped: false, transparent: true });
  const items = [];
  for (let i = 0; i < n; i++) { const c = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 6, 14, Math.PI * 1.4), m); g.add(c); items.push(c); }
  g.update = (t, op = 1) => { m.opacity = op; items.forEach((c, i) => { const k = ((t * 0.6 + i / n) % 1); c.position.set((i - (n - 1) / 2) * 0.16 + Math.sin(k * 8 + i) * 0.03, k * 0.5, 0); c.rotation.z = k * 4 + i; c.scale.setScalar(0.6 + k * 0.6); }); };
  g.update(0); return g;
}
// cartoon sun with soft glow rays (faces +z)
export function sun(r = 0.5) {
  const g = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ color: 0xffd23f, toneMapped: false });
  g.add(new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), m));
  g.rays = []; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; const b = rbox(0.1 * r * 2, r * 0.5, 0.05, new THREE.MeshBasicMaterial({ color: 0xffb02e, toneMapped: false }), 0.02); b.position.set(Math.cos(a) * r * 1.5, Math.sin(a) * r * 1.5, 0); b.rotation.z = a - Math.PI / 2; g.add(b); g.rays.push(b); }
  g.update = (t) => g.rays.forEach((b, i) => { const k = 1 + 0.2 * Math.sin(t * 3 + i); b.scale.y = k; });
  return g;
}
export function tower({ floors = 8, cols = 3, w = 2.2, wallC = 0xe8d8c3, lit = [] } = {}) { // building front facing +z, origin ground centre
  const g = new THREE.Group(); const fh = 0.5; const H = floors * fh;
  g.add(at(rbox(w, H, 1.2, mat(wallC, 0.9), 0.05), 0, H / 2, 0));
  g.wins = [];
  for (let f = 0; f < floors; f++) for (let c = 0; c < cols; c++) {
    const m = new THREE.MeshStandardMaterial({ color: 0x9cc3e8, emissive: 0x000000, roughness: 0.3 });
    const wn = at(rbox(w / cols * 0.55, fh * 0.55, 0.06, m, 0.02), (c - (cols - 1) / 2) * (w / cols), f * fh + fh * 0.55, 0.62); g.add(wn); wn.userData = { f, c, m }; g.wins.push(wn);
  }
  g.fh = fh; g.H = H; return g;
}
export function fan() {
  const g = new THREE.Group(); g.add(at(rbox(0.12, 0.5, 0.12, mat(0x55606e, 0.6), 0.03), 0, 0.25, 0), at(rbox(0.34, 0.05, 0.3, mat(0x55606e, 0.6), 0.02), 0, 0.02, 0));
  g.blades = new THREE.Group(); g.blades.position.set(0, 0.62, 0.02);
  for (let i = 0; i < 3; i++) { const b = rbox(0.1, 0.26, 0.02, mat(0xaad4f0, 0.5), 0.02); b.position.y = 0.14; const p = new THREE.Group(); p.rotation.z = i * 2.094; p.add(b); g.blades.add(p); }
  g.add(g.blades); g.add(at(new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.015, 6, 28), mat(0x333842, 0.5)), 0, 0.62, 0.02));
  g.update = (t, sp = 18) => { g.blades.rotation.z = -t * sp; };
  return g;
}
export function curtain(w = 1.4, h = 1.6, col = 0xe86a5a) { // drape that closes: set(k) 0 open .. 1 closed
  const g = new THREE.Group(); const l = rbox(w / 2, h, 0.05, mat(col, 0.9), 0.02), r = rbox(w / 2, h, 0.05, mat(col, 0.9), 0.02); g.add(l, r);
  g.set = (k) => { const hw = (w / 2) * (0.22 + 0.78 * clamp(k)); l.scale.x = r.scale.x = hw / (w / 2); l.position.set(-w / 2 + hw / 2, 0, 0); r.position.set(w / 2 - hw / 2, 0, 0); };
  g.set(0); return g;
}
export function windowFrame(w = 1.4, h = 1.6, sky = 0x9fd2ff) { // window facing +z, glass emissive (sun glare when hot)
  const g = new THREE.Group(); const fm = mat(0xfff6e6, 0.6);
  g.glass = at(new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: sky, toneMapped: false })), 0, 0, 0.0); g.add(g.glass);
  g.add(at(rbox(w + 0.16, 0.08, 0.14, fm, 0.02), 0, h / 2 + 0.04, 0.03), at(rbox(w + 0.16, 0.08, 0.14, fm, 0.02), 0, -h / 2 - 0.04, 0.03), at(rbox(0.08, h, 0.14, fm, 0.02), -w / 2 - 0.04, 0, 0.03), at(rbox(0.08, h, 0.14, fm, 0.02), w / 2 + 0.04, 0, 0.03), at(rbox(0.05, h, 0.1, fm, 0.02), 0, 0, 0.02));
  return g;
}
export function tick(col = 0x2fcf6a, s = 1) { // green check mark
  const g = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ color: col, toneMapped: false });
  const a = rbox(0.1, 0.24, 0.05, m, 0.04); a.rotation.z = 0.78; a.position.set(-0.08, -0.06, 0); const b = rbox(0.1, 0.52, 0.05, m, 0.04); b.rotation.z = -0.78; b.position.set(0.177, 0.04, 0);
  a.castShadow = b.castShadow = false; g.add(a, b); g.scale.setScalar(s); return g;
}
export function cross(col = 0xff3b3b, s = 1) {
  const g = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ color: col, toneMapped: false });
  for (const r of [0.785, -0.785]) { const b = rbox(0.1, 0.6, 0.05, m, 0.03); b.rotation.z = r; g.add(b); b.castShadow = false; } g.scale.setScalar(s); return g;
}

// dark moody interior base
export function indoor(makeStage, { sun = 1.3, sky = 0x2a2630, hemi = 0.95 } = {}) {
  const scene = makeStage({ shadowSize: 4, sunDir: [-2, 8, 5], sun });
  scene.userData.ground.visible = false;
  const u = scene.userData.sky.material.uniforms; for (const k of ['top', 'mid', 'horizon', 'floorC']) u[k].value.set(sky);
  scene.traverse(o => { if (o.isHemisphereLight) o.intensity = hemi; });
  return scene;
}
export function plight(scene, color, I, dist, pos) { const l = new THREE.PointLight(color, I, dist); l.position.set(...pos); scene.add(l); return l; }
export const fl = (t, a = 1) => 1 + a * (Math.sin(t * 23) * 0.12 + Math.sin(t * 37 + 1) * 0.08);

// radial water spray from a sprinkler deflector (origin at the deflector). update(t, on 0..1, reach)
export function waterSpray(n = 48, reach = 1.0, size = 0.035) {
  const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: 0xbfe6ff, emissive: 0x5aa8e8, emissiveIntensity: 0.7, roughness: 0.2, transparent: true, opacity: 0.9 });
  const geo = new THREE.SphereGeometry(size, 8, 6); const it = [];
  for (let i = 0; i < n; i++) { const s = new THREE.Mesh(geo, m); g.add(s); it.push(s); }
  g.update = (t, on = 1) => it.forEach((s, i) => { const ph = (t * 1.7 + (i * 0.6180339) % 1) % 1; const a = i * 2.39996 + (i % 3) * 0.4; const rr = ph * reach * (0.55 + 0.45 * ((i * 7) % 5) / 4);
    s.position.set(Math.cos(a) * rr, -0.04 - 0.35 * ph - 1.5 * ph * ph * reach, Math.sin(a) * rr); s.visible = on > 0.02; s.scale.setScalar(on * (1 - ph * 0.3)); });
  g.update(0, 0); return g;
}
// ceiling with a grid of sprinkler heads + pipes. returns { heads:[{head,spray,pos}], group }
export function ceilGrid(scene, cols = 4, rows = 5, dx = 0.8, dz = 0.8, y = 2.6, cx = 0, cz = -0.8) {
  const heads = []; const pm = mat(0xb8bcc8, 0.4, { metalness: 0.5 });
  scene.add(at(new THREE.Mesh(new THREE.BoxGeometry(cols * dx + 0.3, 0.08, 0.08), pm), cx, y - 0.1, cz - 0.0 - 0.0));
  for (let r = 0; r < rows; r++) {
    scene.add(at(new THREE.Mesh(new THREE.BoxGeometry(cols * dx, 0.05, 0.05), pm), cx, y - 0.05, cz + (r - (rows - 1) / 2) * dz));
    for (let c = 0; c < cols; c++) {
      const h = sprinkHead(); const x = cx + (c - (cols - 1) / 2) * dx, z = cz + (r - (rows - 1) / 2) * dz; h.position.set(x, y - 0.05, z); scene.add(h);
      const sp = waterSpray(); sp.position.set(x, y - 0.38, z); scene.add(sp); heads.push({ head: h, spray: sp, x, z, c, r });
    }
  }
  return heads;
}
// firefighter helmet + eyes on a (scaled) sprinkler head, to make it a character
export function helmetHead() {
  const g = new THREE.Group(); const h = sprinkHead(); g.add(h);
  const red = mat(0xd93a2b, 0.45);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), red); dome.position.set(0, -0.14, 0); dome.scale.y = 0.9; g.add(dome);
  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.015, 20), red), 0, -0.145, 0));
  g.eyes = [-1, 1].map(s => { const e = at(new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 8), mat(0xffffff, 0.3)), s * 0.035, -0.205, 0.045); const p = at(new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), mat(0x1d1a24, 0.3)), 0, 0, 0.018); e.add(p); g.add(e); return e; });
  g.head = h; return g;
}

// ---- batch 2 additions ----
export const kneel = (k = 1) => ({ drop: -0.36 * k, lHip: [-1.35 * k, 0, 0.05], rHip: [-1.35 * k, 0, -0.05], lKn: [2.0 * k, 0, 0], rKn: [2.0 * k, 0, 0] });
export function desk(h = 1.0, w = 1.6, d = 0.8, col = 0x8a6a4a) {
  const g = new THREE.Group(); g.add(at(rbox(w, 0.07, d, mat(col, 0.7), 0.03), 0, h, 0));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(at(rbox(0.07, h, 0.07, mat(col, 0.7), 0.02), sx * (w / 2 - 0.06), h / 2, sz * (d / 2 - 0.06)));
  return g;
}
export function chair(col = 0x4f74d6) {
  const g = new THREE.Group(); g.add(at(rbox(0.5, 0.08, 0.5, mat(col, 0.8), 0.04), 0, 0.5, 0), at(rbox(0.5, 0.55, 0.08, mat(col, 0.8), 0.04), 0, 0.82, -0.22), at(rbox(0.06, 0.4, 0.06, mat(0x333842, 0.5), 0.02), 0, 0.28, 0), at(rbox(0.5, 0.05, 0.5, mat(0x333842, 0.5), 0.02), 0, 0.06, 0));
  return g;
}
// office back wall with a big opening onto a skyline. returns group (wall pieces + skyline)
export function skylineWall(z = -3, hFloor = 2.6) {
  const g = new THREE.Group(); const wm = mat(0xf0ece4, 0.9);
  g.add(at(rbox(1.0, hFloor, 0.2, wm, 0.03), -1.7, hFloor / 2, z), at(rbox(1.0, hFloor, 0.2, wm, 0.03), 1.7, hFloor / 2, z), at(rbox(2.4, 0.9, 0.2, wm, 0.03), 0, 0.45, z), at(rbox(2.4, 0.4, 0.2, wm, 0.03), 0, hFloor - 0.2, z));
  const cols = [0x9fb4cc, 0xb6c4d6, 0x8da2bd, 0xc2cddb]; let s = 5; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < 9; i++) { const h = 3 + r() * 7; g.add(at(rbox(1.0 + r() * 0.8, h, 1.0, mat(cols[i % 4], 0.9), 0.05), -4.5 + i * 1.1 + r() * 0.3, h / 2 - 3, z - 5 - r() * 3)); }
  return g;
}
export function stairs(n = 7) { const g = new THREE.Group(); for (let i = 0; i < n; i++) g.add(at(rbox(1.3, 0.2 + i * 0.2, 0.42, mat(0x9aa6b8, 0.8), 0.03), 0, -0.1 - i * 0.1 - 0.0, 0.2 + i * 0.42)); return g; }
export function crackTex() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.strokeStyle = 'rgba(255,255,255,0.95)'; g.lineWidth = 3;
  const cx = 128, cy = 120; let s = 7; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < 9; i++) { let a = i / 9 * 6.28 + r() * 0.4, x = cx, y = cy; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { a += (r() - 0.5) * 0.7; x += Math.cos(a) * 28; y += Math.sin(a) * 28; g.lineTo(x, y); } g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function bolt(h = 3, seed = 3, w = 0.07) { // zigzag lightning bolt hanging from y=0 down to y=-h (group origin at the top)
  const g = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ color: 0xfff6a8, toneMapped: false }); let s = seed; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  let x = 0, y = 0; const n = 7;
  for (let i = 0; i < n; i++) { const nx = (r() - 0.5) * 0.7, ny = y - h / n; const dx = nx - x, dy = ny - y, L = Math.hypot(dx, dy); const b = rbox(w, L + 0.04, 0.05, m, 0.02); b.castShadow = false; b.position.set((x + nx) / 2, (y + ny) / 2, 0); b.rotation.z = Math.atan2(dx, -dy) * -1; g.add(b); x = nx; y = ny; }
  g.end = [x, y]; return g;
}
export function stormTex() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 512; const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#1b2236'); gr.addColorStop(1, '#3a4a68'); g.fillStyle = gr; g.fillRect(0, 0, 256, 512);
  g.strokeStyle = 'rgba(190,210,240,0.55)'; g.lineWidth = 3; let s = 3; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < 60; i++) { const x = r() * 256, y = r() * 512; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 8, y + 36); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
export function showerHead() { const g = new THREE.Group(); const m = mat(0xc9d2dc, 0.3, { metalness: 0.6 }); g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 10), m), 0, 0.25, 0), at(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.16, 0.1, 18), m), 0, -0.02, 0.02)); g.children[1].rotation.x = 0.5; return g; }
export function faucet() { const g = new THREE.Group(); const m = mat(0xc9d2dc, 0.3, { metalness: 0.6 }); g.add(at(rbox(0.1, 0.1, 0.4, m, 0.03), 0, 0, 0.0), at(rbox(0.08, 0.3, 0.08, m, 0.03), 0, 0.12, -0.15), at(rbox(0.25, 0.04, 0.05, mat(0x4aa8ff, 0.4), 0.015), 0, 0.3, -0.15)); return g; }
export function phoneCorded() { const g = new THREE.Group(); const m = mat(0x2a2c34, 0.5); g.add(at(rbox(0.5, 0.12, 0.3, m, 0.05), 0, 0, 0), at(rbox(0.6, 0.1, 0.1, mat(0x3a3f4a, 0.5), 0.04), 0, 0.12, 0)); for (let i = 0; i < 8; i++) { const c = at(new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.012, 6, 12), mat(0x2a2c34, 0.5)), -0.38 + i * 0.1, -0.04 - Math.sin(i) * 0.02, 0.15); g.add(c); } return g; }
export function phoneCell(col = 0x1d1a24) { const g = new THREE.Group(); g.add(rbox(0.22, 0.42, 0.04, mat(col, 0.4), 0.03), at(rbox(0.19, 0.36, 0.01, new THREE.MeshBasicMaterial({ color: 0x8dc8ff, toneMapped: false }), 0.01), 0, 0, 0.022)); return g; }
export function house() { const g = new THREE.Group(); g.add(at(rbox(1.4, 1.0, 1.0, mat(0xf3dfc0, 0.8), 0.05), 0, 0.5, 0)); const roof = new THREE.Mesh(new THREE.ConeGeometry(1.1, 0.7, 4), mat(0xd9604f, 0.7)); roof.rotation.y = Math.PI / 4; roof.position.y = 1.35; roof.scale.z = 0.8; roof.castShadow = true; g.add(roof); g.add(at(rbox(0.3, 0.55, 0.05, mat(0x6f9bd6, 0.6), 0.02), 0, 0.28, 0.51), at(rbox(0.3, 0.3, 0.05, new THREE.MeshBasicMaterial({ color: 0xffe9a0, toneMapped: false }), 0.02), -0.4, 0.62, 0.51)); return g; }

export function bill(col = 0x5fbf6a) { const g = new THREE.Group(); g.add(rbox(0.5, 0.24, 0.02, mat(col, 0.7), 0.01)); g.add(at(new THREE.Mesh(new THREE.CircleGeometry(0.07, 14), mat(0xe9f6e0, 0.6)), 0, 0, 0.012)); return g; }
export function envelope() { const g = new THREE.Group(); g.add(rbox(0.7, 0.45, 0.04, mat(0xfafafa, 0.7), 0.02)); const f = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.22, 3), mat(0xe9e9e9, 0.7)); f.rotation.z = Math.PI; f.rotation.x = Math.PI / 2; f.position.set(0, 0.08, 0.03); f.scale.set(1, 1, 0.1); g.add(f); return g; }
export function paper(w = 0.6, h = 0.8, lines = true) { const g = new THREE.Group(); g.add(rbox(w, h, 0.02, mat(0xfffdf5, 0.8), 0.01)); if (lines) for (let i = 0; i < 6; i++) g.add(at(rbox(w * 0.7, 0.025, 0.005, mat(0x9aa6b8, 0.8), 0.003), 0, h * 0.28 - i * h * 0.11, 0.012)); return g; }
export function siren() { const g = new THREE.Group(); g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.25, 0.1, 18), mat(0x333842, 0.5)), 0, 0, 0)); g.lamp = new THREE.Mesh(new THREE.SphereGeometry(0.2, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xff2a2a, emissive: 0xff2a2a, emissiveIntensity: 1.2 })); g.lamp.position.y = 0.05; g.add(g.lamp); return g; }
export function signpost(plates = [], col = 0x8a6a4a) { const g = new THREE.Group(); g.add(at(rbox(0.12, 3.0, 0.12, mat(col, 0.8), 0.03), 0, 1.5, 0)); plates.forEach((p, i) => { const l = label(p.text, p.w || 1.3, 0.38, { fs: 60, bg: p.bg || '#ffffff', fg: p.fg || '#1d1a24' }); l.position.set(p.x || 0, 2.6 - i * 0.6, 0.12); g.add(l); }); return g; }
export function laptop() { const g = new THREE.Group(); g.add(at(rbox(0.9, 0.05, 0.6, mat(0x9aa6b8, 0.5), 0.02), 0, 0, 0)); const s = at(rbox(0.9, 0.6, 0.04, mat(0x22262f, 0.5), 0.02), 0, 0.31, -0.3); s.rotation.x = -0.25; g.add(s); const sc = at(rbox(0.8, 0.5, 0.01, new THREE.MeshBasicMaterial({ color: 0xcfe6ff, toneMapped: false }), 0.01), 0, 0.31, -0.275); sc.rotation.x = -0.25; g.add(sc); return g; }

export function tank(h = 1.8, r = 0.5) { const g = new THREE.Group(); const m = mat(0xdfe6ee, 0.35, { metalness: 0.3 });
  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 24), m), 0, h / 2 + 0.1, 0), at(new THREE.Mesh(new THREE.SphereGeometry(r, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), m), 0, h + 0.1, 0), at(new THREE.Mesh(new THREE.CylinderGeometry(r * 1.05, r * 1.05, 0.1, 24), mat(0x6a7585, 0.5)), 0, 0.05, 0));
  g.dial = new THREE.Group(); g.dial.position.set(0, h * 0.45, r + 0.02); g.add(g.dial); g.dial.add(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.06, 18), mat(0x2a2c34, 0.5))); g.dial.children[0].rotation.x = Math.PI / 2; g.dial.add(at(rbox(0.03, 0.12, 0.02, mat(0xff4a3a, 0.4), 0.008), 0, 0.07, 0.04));
  return g; }
// zig-zag pipe with balls of water. update(shift, hotMix): see body_hw
export function pipeRun(pts) {
  const g = new THREE.Group(); const pm = mat(0xb8bcc8, 0.3, { metalness: 0.5 }); const seg = []; let L = 0;
  for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1]; const d = Math.hypot(b[0] - a[0], b[1] - a[1]); const p = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(b[0] - a[0]) + 0.22, Math.abs(b[1] - a[1]) + 0.22, 0.22), new THREE.MeshStandardMaterial({ color: 0xcfd6e0, transparent: true, opacity: 0.35, roughness: 0.2 })); p.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0); g.add(p); seg.push({ a, b, d, s0: L }); L += d; }
  const pos = (s) => { for (const sg of seg) if (s <= sg.s0 + sg.d + 1e-6) { const k = (s - sg.s0) / sg.d; return [sg.a[0] + (sg.b[0] - sg.a[0]) * k, sg.a[1] + (sg.b[1] - sg.a[1]) * k]; } const l = seg[seg.length - 1]; return [l.b[0], l.b[1]]; };
  const N = 120, dd = 0.26; const balls = []; const cold = new THREE.MeshStandardMaterial({ color: 0x3aa0f0, emissive: 0x1a60b0, emissiveIntensity: 0.4, roughness: 0.2 }), hot = new THREE.MeshStandardMaterial({ color: 0xff7a30, emissive: 0xff5a10, emissiveIntensity: 0.7, roughness: 0.2 });
  const geo = new THREE.SphereGeometry(0.085, 10, 8);
  for (let k = 0; k < N; k++) { const b = new THREE.Mesh(geo, cold); b.castShadow = false; g.add(b); balls.push(b); }
  g.L = L; g.mats = { cold, hot };
  // shift: how far the water has moved (pipe units). allHot: 0..1 initial temperature mix (1 = hot, 0 = cold) for sitting water
  g.update = (shift, mix = 0, N0 = 60) => { const tmp = new THREE.Color(); balls.forEach((b, k) => { const m = (k - N0) * dd; const s = m + shift; b.visible = s >= 0 && s <= L; if (!b.visible) return; const p = pos(s); b.position.set(p[0], p[1], 0); const isHot = m < 0; b.material = isHot ? hot : cold; if (!isHot && mix > 0) { b.material = new THREE.MeshStandardMaterial({ color: tmp.set(0x3aa0f0).lerp(new THREE.Color(0xff7a30), mix).getHex(), emissive: tmp.getHex(), emissiveIntensity: 0.5, roughness: 0.2 }); } }); };
  g.update(0, 0); return g;
}
export function plant() { const g = new THREE.Group(); g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.2, 0.36, 16), mat(0xc2693e, 0.7)), 0, 0.18, 0)); g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.03, 16), mat(0x5a3a22, 0.9)), 0, 0.36, 0)); const lm = mat(0x35c46b, 0.6); for (let i = 0; i < 5; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), lm); l.scale.set(0.5, 1.3, 0.2); l.position.set(Math.sin(i * 1.26) * 0.18, 0.62, Math.cos(i * 1.26) * 0.05); l.rotation.z = -Math.sin(i * 1.26) * 0.7; g.add(l); } for (const s of [-1, 1]) g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), mat(0x1d1a24, 0.4)), s * 0.09, 0.22, 0.26)); return g; }

// ---- batch 3 additions ----
// lawn with a dip/hole. set(depth, radius, hole): hole 0..1 is the dark pit in the middle
export function lawn(size = 12, seg = 56) {
  const geo = new THREE.PlaneGeometry(size, size, seg, seg); geo.rotateX(-Math.PI / 2);
  const n = geo.attributes.position.count; const col = new Float32Array(n * 3); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 })); m.receiveShadow = true;
  const base = geo.attributes.position.array.slice(); const g1 = new THREE.Color(0x7fc86a), g2 = new THREE.Color(0xa89060), g3 = new THREE.Color(0x2a1d12), tmp = new THREE.Color();
  m.set = (depth, radius, hole = 0, cx = 0, cz = 0) => {
    const p = geo.attributes.position.array;
    for (let i = 0; i < n; i++) { const x = base[i * 3] - cx, z = base[i * 3 + 2] - cz; const d = Math.hypot(x, z); let y = 0, c = 0;
      if (d < radius) { const f = 1 - (d / radius) ** 2; y = -depth * f; c = f; if (hole > 0 && d < radius * 0.55) { const h = 1 - d / (radius * 0.55); y -= depth * 1.4 * hole * h; c = Math.max(c, hole * (0.6 + 0.4 * h)); } }
      p[i * 3 + 1] = y; tmp.copy(g1).lerp(g2, Math.min(1, c * 1.5)); if (c > 0.6) tmp.lerp(g3, Math.min(1, (c - 0.6) * 2.5 * (hole > 0 ? 1 : 0.3))); col[i * 3] = tmp.r; col[i * 3 + 1] = tmp.g; col[i * 3 + 2] = tmp.b; }
    geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true; geo.computeVertexNormals();
  };
  m.set(0, 0.01); return m;
}
// jagged crack lines on the ground radiating from the origin; set(k 0..1) grows them
export function crackLines(n = 6, len = 1.6, seed = 4) {
  const g = new THREE.Group(); let s = seed; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); const m = new THREE.MeshBasicMaterial({ color: 0x1d130b }); const segs = [];
  for (let i = 0; i < n; i++) { let a = i / n * 6.283 + r() * 0.5, x = 0, z = 0; for (let k = 0; k < 5; k++) { a += (r() - 0.5) * 0.9; const L = len / 5; const b = new THREE.Mesh(new THREE.BoxGeometry(L * 1.05, 0.02, 0.05 * (1 - k * 0.12)), m); b.position.set(x + Math.cos(a) * L / 2, 0.02, z + Math.sin(a) * L / 2); b.rotation.y = -a; g.add(b); segs.push({ b, k, i }); x += Math.cos(a) * L; z += Math.sin(a) * L; } }
  g.set = (k) => segs.forEach(({ b, k: kk }) => { const v = clamp(k * 5 - kk); b.visible = v > 0; b.scale.x = Math.max(0.01, v); });
  g.set(1); return g;
}
export function tree(h = 1.6, col = 0x35a85a) { const g = new THREE.Group(); g.add(at(rbox(0.16, h * 0.5, 0.16, mat(0x7a5230, 0.9), 0.04), 0, h * 0.25, 0)); const t = new THREE.Mesh(new THREE.ConeGeometry(0.5 * h / 1.6, h * 0.9, 8), mat(col, 0.8)); t.position.y = h * 0.8; t.castShadow = true; g.add(t); return g; }
export function pole(h = 2.4) { const g = new THREE.Group(); g.add(at(rbox(0.1, h, 0.1, mat(0x7a5230, 0.9), 0.03), 0, h / 2, 0), at(rbox(0.8, 0.07, 0.07, mat(0x7a5230, 0.9), 0.02), 0, h - 0.2, 0)); return g; }
export function fence(w = 1.6) { const g = new THREE.Group(); for (let i = 0; i < 5; i++) g.add(at(rbox(0.1, 0.6, 0.05, mat(0xf3e6d0, 0.8), 0.02), -w / 2 + i * w / 4, 0.3, 0)); g.add(at(rbox(w, 0.07, 0.05, mat(0xf3e6d0, 0.8), 0.02), 0, 0.42, 0.04)); return g; }
export function simpleCar(col = 0x4f74d6) {
  const g = new THREE.Group(); const body = mat(col, 0.5), gl = new THREE.MeshStandardMaterial({ color: 0xcfe9ff, transparent: true, opacity: 0.3, roughness: 0.1, depthWrite: false });
  g.add(at(rbox(3.6, 0.4, 1.6, body, 0.1), 0, 0.35, 0), at(rbox(3.6, 0.5, 0.08, body, 0.04), 0, 0.7, 0.76), at(rbox(3.6, 0.5, 0.08, body, 0.04), 0, 0.7, -0.76), at(rbox(1.0, 0.5, 1.5, body, 0.08), 1.4, 0.8, 0), at(rbox(0.5, 0.5, 1.5, body, 0.08), -1.55, 0.8, 0), at(rbox(2.2, 0.08, 1.6, body, 0.04), -0.1, 1.8, 0));
  for (const [x, z] of [[-0.9, 0.72], [-0.9, -0.72], [0.9, 0.72], [0.9, -0.72]]) g.add(at(rbox(0.1, 0.45, 0.1, body, 0.02), x, 1.55, z));
  g.add(at(new THREE.Mesh(new THREE.PlaneGeometry(2.1, 0.8), gl), -0.1, 1.4, 0.8), at(new THREE.Mesh(new THREE.PlaneGeometry(2.1, 0.8), gl), -0.1, 1.4, -0.8));
  g.add(at(rbox(0.6, 0.18, 0.7, mat(0x3a3f52, 0.8), 0.06), 0.1, 0.55, 0), at(rbox(0.14, 0.7, 0.7, mat(0x3a3f52, 0.8), 0.06), -0.25, 0.95, 0), at(rbox(0.5, 0.4, 1.3, mat(0x2a2c34, 0.7), 0.08), 1.15, 0.7, 0));
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.03, 8, 20), mat(0x1d1a24, 0.6)); wheel.position.set(0.85, 1.05, 0); wheel.rotation.y = Math.PI / 2 - 0.5; g.add(wheel);
  for (const [x, z] of [[-1.0, 0.82], [1.0, 0.82], [-1.0, -0.82], [1.0, -0.82]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.2, 18), mat(0x24262e, 0.8)); w.rotation.x = Math.PI / 2; w.position.set(x, 0.34, z); w.castShadow = true; g.add(w); }
  return g;
}
export function arrowDown(col = 0x2fcf6a, s = 1) { const g = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ color: col, toneMapped: false }); g.add(at(rbox(0.16, 0.34, 0.1, m, 0.05), 0, 0.2, 0)); const c = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.26, 4), m); c.rotation.x = Math.PI; c.position.y = -0.05; g.add(c); g.scale.setScalar(s); return g; }
