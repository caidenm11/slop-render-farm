import * as THREE from 'three';
import { mat, rbox, at } from './blocky.js';
import { rng } from './fire.js';

const WATER = () => new THREE.MeshStandardMaterial({ color: 0x4aa8ff, roughness: 0.15, metalness: 0.0, transparent: true, opacity: 0.8, emissive: 0x2f7fe0, emissiveIntensity: 0.35, depthWrite: false });

// ceiling leak: stream + drops + puddle. origin at (x, 0, z); ceiling height H
export function leak({ H = 2.7, drops = 26, seed = 4 } = {}) {
  const g = new THREE.Group(); const R = rng(seed);
  const wm = WATER();
  const stream = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, H, 14), wm); stream.position.y = H / 2; g.add(stream);
  const stain = new THREE.Mesh(new THREE.CircleGeometry(0.5, 28), new THREE.MeshBasicMaterial({ color: 0xb89a6a, transparent: true, opacity: 0.85 }));
  stain.rotation.x = Math.PI / 2; stain.position.y = H - 0.005; g.add(stain);
  const bulge = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), wm); bulge.position.y = H - 0.05; bulge.scale.y = 0.6; g.add(bulge);
  const puddle = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.02, 40), new THREE.MeshStandardMaterial({ color: 0x4aa8ff, roughness: 0.1, transparent: true, opacity: 0.7, emissive: 0x2a78d8, emissiveIntensity: 0.3, depthWrite: false }));
  puddle.position.y = 0.012; g.add(puddle);
  const ripple = new THREE.Mesh(new THREE.RingGeometry(0.85, 1, 36), new THREE.MeshBasicMaterial({ color: 0xcfe9ff, transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false }));
  ripple.rotation.x = -Math.PI / 2; ripple.position.y = 0.03; g.add(ripple);
  const dm = new THREE.MeshBasicMaterial({ color: 0xbfe0ff, transparent: true, opacity: 0.9 });
  const ds = []; for (let i = 0; i < drops; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), dm); m.userData = { a: R() * 6.28, r: 0.1 + R() * 0.35, sp: 0.7 + R() * 0.8, ph: R() }; g.add(m); ds.push(m); }
  // strength 0..1 (stream thickness), pr = puddle radius
  g.update = (t, strength = 1, pr = 0.5) => {
    stream.visible = strength > 0.05; stream.scale.x = stream.scale.z = 0.4 + strength * 1.1 + Math.sin(t * 25) * 0.07;
    bulge.scale.setScalar(0.8 + strength * 0.5);
    puddle.scale.set(pr, 1, pr);
    const k = (t * 1.3) % 1; ripple.scale.set(0.2 + k * pr, 1, 0.2 + k * pr); ripple.material.opacity = (1 - k) * 0.6 * Math.min(1, strength * 3 + 0.2); ripple.visible = pr > 0.1;
    ds.forEach((m, i) => {
      const u = m.userData; const f = ((t * u.sp * 0.9 + u.ph) % 1);
      if (f < 0.6) { // falling beside the stream
        const y = H - f / 0.6 * H; m.position.set(Math.cos(u.a) * 0.1 * (0.5 + strength), y, Math.sin(u.a) * 0.1); m.scale.setScalar(1);
      } else { // splash
        const s = (f - 0.6) / 0.4; m.position.set(Math.cos(u.a) * (0.1 + s * u.r * 1.8) , 0.04 + Math.sin(s * Math.PI) * 0.35 * u.sp, Math.sin(u.a) * (0.1 + s * u.r * 1.8)); m.scale.setScalar(1 - s * 0.6);
      }
      m.visible = strength > 0.05 || f < 0.6;
    });
  };
  g.update(0); return g;
}

export function bucket(col = 0xe8553d) {
  const g = new THREE.Group();
  const m = new THREE.MeshStandardMaterial({ color: col, roughness: 0.6, side: THREE.DoubleSide });
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.2, 0.34, 24, 1, true), m); b.position.y = 0.17; b.castShadow = true; g.add(b);
  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.02, 24), m), 0, 0.01, 0));
  g.add(at(new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.018, 8, 24), mat(0xffffff, 0.5)), 0, 0.34, 0)); g.children[2].rotation.x = Math.PI / 2;
  const w = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.2, 0.02, 24), WATER()); w.position.y = 0.04; g.add(w); g.water = w;
  g.fill = (k) => { w.position.y = 0.04 + k * 0.26; const r = 0.2 + 0.03 * (w.position.y / 0.3); w.scale.set(r / 0.23 * 1.0, 1, r / 0.23 * 1.0); };
  return g;
}

export function laptop(screen = 0x5aa8ff) {
  const g = new THREE.Group();
  g.add(at(rbox(0.5, 0.035, 0.34, mat(0xb9c0cf, 0.4, { metalness: 0.4 }), 0.015), 0, 0.02, 0));
  const lid = new THREE.Group(); lid.position.set(0, 0.04, -0.17); g.add(lid);
  lid.add(at(rbox(0.5, 0.34, 0.025, mat(0xb9c0cf, 0.4, { metalness: 0.4 }), 0.015), 0, 0.17, 0));
  g.screenMat = new THREE.MeshBasicMaterial({ color: screen, toneMapped: false });
  g.screen = at(new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.29), g.screenMat), 0, 0.17, 0.014); lid.add(g.screen);
  lid.rotation.x = -0.3; g.lid = lid;
  return g;
}

export function couch(col = 0x6f8fd6) {
  const g = new THREE.Group(); const m = mat(col, 0.85), d = mat(0x4f6fb8, 0.85);
  g.add(at(rbox(1.5, 0.3, 0.7, m, 0.08), 0, 0.2, 0), at(rbox(1.5, 0.5, 0.2, d, 0.08), 0, 0.5, -0.28), at(rbox(0.2, 0.42, 0.7, d, 0.07), -0.75, 0.32, 0), at(rbox(0.2, 0.42, 0.7, d, 0.07), 0.75, 0.32, 0));
  [-0.4, 0.4].forEach(x => g.add(at(rbox(0.6, 0.12, 0.5, mat(0x86a6ee, 0.85), 0.05), x, 0.42, 0.05)));
  return g;
}
export function lamp(on = true) {
  const g = new THREE.Group();
  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.04, 16), mat(0x59627a, 0.5)), 0, 0.02, 0));
  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.0, 8), mat(0x59627a, 0.5)), 0, 0.5, 0));
  g.shade = at(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 0.28, 18, 1, true), new THREE.MeshStandardMaterial({ color: 0xffe9a8, emissive: 0xffc860, emissiveIntensity: on ? 0.8 : 0, side: THREE.DoubleSide })), 0, 1.1, 0);
  g.add(g.shade); return g;
}
export function plant() {
  const g = new THREE.Group();
  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.1, 0.22, 14), mat(0xd9784a, 0.8)), 0, 0.11, 0));
  [[0, 0.42, 0, 0.17], [-0.1, 0.35, 0.05, 0.12], [0.1, 0.36, -0.04, 0.13]].forEach(([x, y, z, r]) => { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), mat(0x4fb25a, 0.8)); s.position.set(x, y, z); s.castShadow = true; g.add(s); });
  return g;
}
export function tv() {
  const g = new THREE.Group();
  g.add(at(rbox(0.9, 0.55, 0.06, mat(0x23262f, 0.5), 0.03), 0, 0.5, 0));
  g.add(at(new THREE.Mesh(new THREE.PlaneGeometry(0.82, 0.47), new THREE.MeshBasicMaterial({ color: 0x3a6fb5, toneMapped: false })), 0, 0.5, 0.034));
  g.add(at(rbox(0.9, 0.1, 0.4, mat(0x7a5a3a, 0.8), 0.03), 0, 0.05, 0), at(rbox(0.3, 0.1, 0.1, mat(0x23262f, 0.5), 0.02), 0, 0.15, 0));
  return g;
}

// breaker panel facing +z (rotate for side walls). returns g.lever, g.led
export function panel() {
  const g = new THREE.Group();
  g.add(rbox(0.52, 0.78, 0.08, mat(0x8d97a8, 0.5, { metalness: 0.3 }), 0.025));
  for (let i = 0; i < 4; i++) { g.add(at(rbox(0.12, 0.09, 0.04, mat(0x33384a, 0.5), 0.01), -0.1, 0.12 - i * 0.12, 0.05)); g.add(at(rbox(0.12, 0.09, 0.04, mat(0x33384a, 0.5), 0.01), 0.1, 0.12 - i * 0.12, 0.05)); }
  g.add(at(rbox(0.3, 0.12, 0.05, mat(0xd8dde6, 0.4), 0.02), 0, 0.3, 0.05));
  g.lever = at(rbox(0.1, 0.09, 0.07, mat(0xff4a4a, 0.4), 0.02), 0, 0.31, 0.09); g.add(g.lever);
  g.led = at(new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 8), new THREE.MeshBasicMaterial({ color: 0x41e07a, toneMapped: false })), 0.2, 0.34, 0.06); g.add(g.led);
  g.setOn = (on) => { g.lever.position.y = on ? 0.31 : 0.28; g.lever.position.x = on ? -0.08 : 0.08; g.led.material.color.setHex(on ? 0x41e07a : 0xff3b3b); };
  return g;
}

// ceiling light fixture (flush dome). origin at ceiling.
export function fixture() {
  const g = new THREE.Group();
  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.05, 28), mat(0xf2f2ee, 0.5)), 0, -0.025, 0));
  g.bulb = at(new THREE.Mesh(new THREE.SphereGeometry(0.22, 22, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xfff6dc, emissive: 0xffe6a0, emissiveIntensity: 1.2, transparent: true, opacity: 0.95 })), 0, -0.05, 0);
  g.add(g.bulb); return g;
}
export function bolt(col = 0xffd028) {
  const s = new THREE.Shape(); [[0.1, 0.5], [-0.25, -0.05], [-0.02, -0.05], [-0.12, -0.5], [0.27, 0.1], [0.03, 0.1], [0.2, 0.5]].forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y));
  const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: false }), new THREE.MeshBasicMaterial({ color: col, toneMapped: false }));
  return m;
}
export function shield(col = 0x3d8bff) {
  const s = new THREE.Shape(); s.moveTo(-0.4, 0.45); s.lineTo(0.4, 0.45); s.lineTo(0.4, 0.05); s.quadraticCurveTo(0.38, -0.3, 0, -0.55); s.quadraticCurveTo(-0.38, -0.3, -0.4, 0.05); s.lineTo(-0.4, 0.45);
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }), new THREE.MeshBasicMaterial({ color: col, toneMapped: false })));
  const ck = new THREE.Shape(); [[-0.2, 0.0], [-0.1, -0.1], [0.0, 0.0], [0.22, 0.28], [0.32, 0.2], [0.0, -0.22], [-0.1, -0.22]].forEach(([x, y], i) => i ? ck.lineTo(x, y) : ck.moveTo(x, y));
  const c = new THREE.Mesh(new THREE.ExtrudeGeometry(ck, { depth: 0.02 }), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false })); c.position.z = 0.14; g.add(c);
  return g;
}
export function phone() {
  const g = new THREE.Group();
  g.add(rbox(0.14, 0.26, 0.025, mat(0x23262f, 0.4), 0.02));
  g.scr = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.23), new THREE.MeshBasicMaterial({ color: 0x9fd0ff, toneMapped: false })); g.scr.position.z = 0.014; g.add(g.scr);
  return g;
}
export function envelope() {
  const g = new THREE.Group();
  g.add(rbox(0.5, 0.34, 0.05, mat(0xfff8e6, 0.6), 0.02));
  const f = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.2, 3), mat(0xffd98a, 0.6)); f.rotation.z = Math.PI; f.rotation.y = 0; f.scale.set(1, 1, 0.3); f.position.set(0, 0.07, 0.03); g.add(f);
  return g;
}
// email screen canvas; p = typing progress 0..1, sent = 0..1
export function emailTex() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 330; const x = c.getContext('2d');
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  t.draw = (p, sent) => {
    x.fillStyle = '#f4f7fc'; x.fillRect(0, 0, 512, 330);
    x.fillStyle = '#2f5fd0'; x.fillRect(0, 0, 512, 44); x.fillStyle = '#fff'; x.font = 'bold 24px sans-serif'; x.textBaseline = 'middle'; x.fillText('New message', 16, 24);
    x.fillStyle = '#222'; x.font = '22px sans-serif'; x.fillText('To:  Landlord', 16, 74); x.fillStyle = '#ccd'; x.fillRect(12, 96, 488, 2);
    x.fillStyle = '#222'; x.font = 'bold 22px sans-serif'; x.fillText('Subject: Balcony rail is wobbly', 16, 122); x.fillStyle = '#ccd'; x.fillRect(12, 144, 488, 2);
    const lines = ['The balcony rail moves and the', 'wood feels soft near the door.', 'Photos attached. Please inspect.'];
    const total = lines.join('').length; let n = Math.floor(p * total);
    x.font = '22px sans-serif'; x.fillStyle = '#222';
    lines.forEach((l, i) => { const k = Math.max(0, Math.min(l.length, n)); n -= l.length; x.fillText(l.slice(0, k), 16, 178 + i * 32); });
    x.fillStyle = sent > 0 ? '#41b86a' : '#2f5fd0'; x.fillRect(16, 276, 110, 40); x.fillStyle = '#fff'; x.font = 'bold 22px sans-serif'; x.fillText(sent > 0 ? 'Sent ✓' : 'Send', 34, 297);
    t.needsUpdate = true;
  };
  t.draw(0, 0); return t;
}
