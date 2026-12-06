import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// ---------- soft, slightly blocky look: rounded boxes, matte colours ----------
const _m = {};
export const mat = (c, rough = 0.7, extra = {}) => {
  const k = c + '_' + rough + JSON.stringify(extra);
  return _m[k] || (_m[k] = new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: 0, ...extra }));
};
export const glow = (c, i = 1.5) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: i, roughness: 0.5 });

export function rbox(w, h, d, m, r = 0.04, seg = 3) {
  const rr = Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001);
  const mesh = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, seg, Math.max(rr, 0.002)), m);
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}
export function at(o, x = 0, y = 0, z = 0) { o.position.set(x, y, z); return o; }
function sph(r, m, sx = 1, sy = 1, sz = 1) {
  const s = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), m); s.scale.set(sx, sy, sz); return s;
}
// limb hanging from a pivot at the group origin
function limb(w, len, d, m, r = 0.05) { const g = new THREE.Group(); g.add(at(rbox(w, len, d, m, r), 0, -len / 2, 0)); return g; }

const ID_Q = new THREE.Quaternion();
const LIE_Q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2));
const EULER = (o, a) => { if (a) o.rotation.set(a[0] || 0, a[1] || 0, a[2] || 0); else o.rotation.set(0, 0, 0); };

// ---------- the character: a blocky rounded person (about 1.3 tall) ----------
export function makePip({ shirt = 0xffb02e, pants = 0x4f74d6, skin = 0xf4bd90, hair = 0x6b3f25, shoes = 0xfff6e6, hat = null, stache = false, coat = null } = {}) {
  const root = new THREE.Group();
  const body = new THREE.Group(); root.add(body);       // pelvis pivot, y = leg length
  const LEG = 0.46, TOR = 0.46;
  const j = { root, body };
  const torsoM = mat(coat || shirt, 0.8), skinM = mat(skin, 0.65), pantsM = mat(pants, 0.8);

  j.torso = new THREE.Group(); body.add(j.torso);
  j.torso.add(at(rbox(0.5, TOR, 0.32, torsoM, 0.1), 0, TOR / 2, 0));
  if (!coat) j.torso.add(at(rbox(0.3, 0.12, 0.05, mat(0xe69a1b, 0.8), 0.03), 0, 0.12, 0.17)); // hoodie pocket
  j.hips = at(rbox(0.46, 0.16, 0.3, pantsM, 0.07), 0, 0.04, 0); body.add(j.hips);

  j.head = new THREE.Group(); at(j.head, 0, TOR + 0.03, 0); j.torso.add(j.head);
  j.head.add(at(rbox(0.46, 0.44, 0.42, skinM, 0.15, 4), 0, 0.22, 0));
  j.head.add(at(rbox(0.5, 0.16, 0.46, mat(hair, 0.9), 0.07), 0, 0.42, -0.01));   // hair top
  j.head.add(at(rbox(0.5, 0.28, 0.12, mat(hair, 0.9), 0.05), 0, 0.3, -0.19));    // hair back
  j.head.add(at(rbox(0.1, 0.2, 0.3, mat(hair, 0.9), 0.04), 0.245, 0.34, -0.02), at(rbox(0.1, 0.2, 0.3, mat(hair, 0.9), 0.04), -0.245, 0.34, -0.02));
  j.head.add(at(rbox(0.07, 0.12, 0.1, skinM, 0.03), 0.245, 0.2, 0), at(rbox(0.07, 0.12, 0.1, skinM, 0.03), -0.245, 0.2, 0)); // ears
  // face
  const white = mat(0xffffff, 0.4), black = mat(0x1d1a24, 0.4);
  j.eyes = []; j.pupils = [];
  for (const s of [-1, 1]) {
    const eg = new THREE.Group(); at(eg, s * 0.1, 0.27, 0.205);
    const e = sph(0.062, white, 1, 1.15, 0.5); eg.add(e);
    const p = sph(0.033, black, 1, 1, 0.5); at(p, 0, 0, 0.024); eg.add(p);
    j.head.add(eg); j.eyes.push(eg); j.pupils.push(p);
  }
  j.brows = [];
  for (const s of [-1, 1]) {
    const b = rbox(0.1, 0.028, 0.03, mat(hair, 0.9), 0.012); at(b, s * 0.1, 0.36, 0.215); j.head.add(b); j.brows.push(b);
  }
  j.nose = at(sph(0.034, mat(0xe9a07a, 0.7), 1, 0.9, 0.9), 0, 0.2, 0.225); j.head.add(j.nose);
  j.cheeks = [-1, 1].map(s => { const c = sph(0.04, mat(0xf08a7e, 0.9), 1.2, 0.8, 0.3); at(c, s * 0.15, 0.17, 0.205); j.head.add(c); return c; });
  j.mouthO = at(sph(0.05, mat(0x5a1620, 0.5), 1, 1, 0.4), 0, 0.1, 0.212); j.head.add(j.mouthO);
  j.mouthArc = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.011, 8, 16, Math.PI), black);
  at(j.mouthArc, 0, 0.125, 0.212); j.head.add(j.mouthArc);
  if (stache) {
    const st = new THREE.Group(); at(st, 0, 0.145, 0.222);
    for (const s of [-1, 1]) { const w = rbox(0.12, 0.04, 0.04, mat(0x2a1a14, 0.9), 0.018); at(w, s * 0.06, 0, 0); w.rotation.z = -s * 0.25; st.add(w); }
    j.head.add(st);
  }
  if (hat === 'top') {
    const g = new THREE.Group(); at(g, 0, 0.5, -0.01);
    const m = mat(0x1d1b22, 0.6);
    g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.04, 28), m), 0, 0, 0));
    g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.25, 0.38, 24), m), 0, 0.2, 0));
    g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.255, 0.255, 0.07, 24), mat(0xc2352f, 0.6)), 0, 0.06, 0));
    g.children.forEach(c => { c.castShadow = true; });
    j.head.add(g); j.hat = g;
  }

  // arms
  for (const [k, s] of [['l', 1], ['r', -1]]) {
    const sh = new THREE.Group(); at(sh, s * 0.32, TOR - 0.06, 0); j.torso.add(sh);
    sh.add(at(limb(0.15, 0.24, 0.15, mat(coat || shirt, 0.8), 0.06), 0, 0, 0));
    const el = new THREE.Group(); at(el, 0, -0.24, 0); sh.add(el);
    el.add(limb(0.14, 0.2, 0.14, mat(coat || shirt, 0.8), 0.06));
    el.add(at(rbox(0.15, 0.15, 0.15, skinM, 0.06), 0, -0.26, 0));
    j[k + 'Sh'] = sh; j[k + 'El'] = el;
  }
  // legs
  for (const [k, s] of [['l', 1], ['r', -1]]) {
    const hp = new THREE.Group(); at(hp, s * 0.12, 0, 0); body.add(hp);
    hp.add(limb(0.19, 0.24, 0.2, pantsM, 0.07));
    const kn = new THREE.Group(); at(kn, 0, -0.23, 0); hp.add(kn);
    kn.add(limb(0.18, 0.2, 0.19, pantsM, 0.07));
    kn.add(at(rbox(0.21, 0.09, 0.3, mat(shoes, 0.6), 0.04), 0, -0.2, 0.05));
    j[k + 'Hip'] = hp; j[k + 'Kn'] = kn;
  }
  body.position.y = LEG + 0.03;
  root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });

  // pose: all rotations in radians. forward arm raise = negative x on shoulders.
  // face: eye (size), look [x,y], brow (-1 angry .. 1 worried), mouth (0..1 open), smile (-1..1), blink 0..1
  root.pose = (p = {}) => {
    body.position.y = LEG + 0.03 + (p.drop || 0);
    if (p.lie != null) { body.quaternion.copy(LIE_Q).premultiply(new THREE.Quaternion()); body.quaternion.slerpQuaternions(ID_Q, LIE_Q, p.lie); if (p.bodyY != null) body.position.y = p.bodyY; } else EULER(body, p.body); EULER(j.torso, p.torso); EULER(j.head, p.head);
    EULER(j.lSh, p.lSh); EULER(j.rSh, p.rSh); EULER(j.lEl, p.lEl); EULER(j.rEl, p.rEl);
    EULER(j.lHip, p.lHip); EULER(j.rHip, p.rHip); EULER(j.lKn, p.lKn); EULER(j.rKn, p.rKn);
  };
  root.face = (f = {}) => {
    const e = f.eye ?? 1, bl = f.blink ?? 0, look = f.look || [0, 0];
    for (let i = 0; i < 2; i++) {
      j.eyes[i].scale.set(e, e * (1 - bl * 0.92), e);
      j.pupils[i].position.set(look[0] * 0.025, look[1] * 0.03, 0.024);
      j.pupils[i].scale.setScalar(1 / Math.max(0.7, e) * (f.pupil ?? 1));
      const bz = (f.brow ?? 0) * 0.35;
      j.brows[i].rotation.z = (i === 0 ? 1 : -1) * bz;
      j.brows[i].position.y = 0.36 + 0.03 * Math.max(0, e - 1) * 2 + (f.browY || 0);
    }
    const mo = f.mouth ?? 0, sm = f.smile ?? 0.6;
    j.mouthO.visible = mo > 0.04; j.mouthO.scale.set(0.6 + mo * 0.5, 0.15 + mo * 1.3, 1);
    j.mouthArc.visible = !j.mouthO.visible;
    j.mouthArc.rotation.z = sm >= 0 ? Math.PI : 0; // PI arc drawn on the upper half by default; rotate PI for a smile
    j.mouthArc.scale.set(1, Math.max(0.15, Math.abs(sm)), 1);
    j.mouthArc.position.y = sm >= 0 ? 0.14 : 0.1;
  };
  root.j = j;
  root.pose(); root.face();
  return root;
}

// ---------- elevator cab: open front, back window, handrail, light ----------
export const CAB = { W: 1.8, H: 2.1, D: 1.5 };
export function makeCab({ wall = 0xfff0d6, floor = 0x3fb8a8, trim = 0xff7a59, lightOn = true } = {}) {
  const { W, H, D } = CAB;
  const g = new THREE.Group();
  const wallM = mat(wall, 0.85), trimM = mat(trim, 0.7), metal = mat(0xc9d2dc, 0.35, { metalness: 0.5 });
  g.add(at(rbox(W + 0.1, 0.1, D + 0.1, mat(floor, 0.8), 0.04), 0, -0.05, 0));       // floor slab
  g.add(at(rbox(W + 0.14, 0.12, D + 0.14, trimM, 0.05), 0, H + 0.06, 0));           // roof
  // back wall with a round-ish window: frame of 4 boxes
  const wy = 1.25, ww = 0.9, wh = 0.85, T = 0.08;
  g.add(at(rbox(W, wy - wh / 2, T, wallM, 0.03), 0, (wy - wh / 2) / 2, -D / 2));
  g.add(at(rbox(W, H - (wy + wh / 2), T, wallM, 0.03), 0, (H + wy + wh / 2) / 2, -D / 2));
  g.add(at(rbox((W - ww) / 2, wh, T, wallM, 0.03), -(ww + (W - ww) / 2) / 2, wy, -D / 2));
  g.add(at(rbox((W - ww) / 2, wh, T, wallM, 0.03), (ww + (W - ww) / 2) / 2, wy, -D / 2));
  g.add(at(rbox(ww + 0.1, 0.06, 0.12, trimM, 0.025), 0, wy + wh / 2 + 0.01, -D / 2 + 0.03));
  g.add(at(rbox(ww + 0.1, 0.06, 0.12, trimM, 0.025), 0, wy - wh / 2 - 0.01, -D / 2 + 0.03));
  // side walls
  g.add(at(rbox(T, H, D, wallM, 0.03), -W / 2, H / 2, 0), at(rbox(T, H, D, wallM, 0.03), W / 2, H / 2, 0));
  g.add(at(rbox(0.06, 0.07, D + 0.02, trimM, 0.025), -W / 2 + 0.05, 0.9, 0), at(rbox(0.06, 0.07, D + 0.02, trimM, 0.025), W / 2 - 0.05, 0.9, 0)); // side stripes
  // handrail on the right wall
  g.add(at(rbox(0.06, 0.06, 0.9, metal, 0.03), W / 2 - 0.12, 0.95, 0));
  for (const z of [-0.4, 0.4]) g.add(at(rbox(0.1, 0.05, 0.05, metal, 0.02), W / 2 - 0.07, 0.95, z));
  // button panel on the left wall
  const panel = at(rbox(0.05, 0.5, 0.2, mat(0x4a4f63, 0.5), 0.02), -W / 2 + 0.07, 1.15, 0.45); g.add(panel);
  g.buttons = [];
  for (let i = 0; i < 4; i++) { const b = sph(0.032, glow(0xffd166, 0.0)); at(b, -W / 2 + 0.11, 1.0 + i * 0.1, 0.45); g.add(b); g.buttons.push(b); }
  // ceiling light panel
  g.light = at(rbox(0.7, 0.04, 0.5, glow(0xfff4cf, lightOn ? 1.2 : 0.1), 0.015), 0, H - 0.03, 0.0); g.add(g.light);
  // front door frame and the open door panels
  const fz = D / 2;
  g.add(at(rbox(0.12, H, 0.12, trimM, 0.04), -W / 2 - 0.02, H / 2, fz), at(rbox(0.12, H, 0.12, trimM, 0.04), W / 2 + 0.02, H / 2, fz));
  g.add(at(rbox(W + 0.16, 0.14, 0.12, trimM, 0.04), 0, H - 0.04, fz));
  g.add(at(rbox(0.3, H - 0.1, 0.06, metal, 0.03), -W / 2 + 0.17, H / 2, fz - 0.03), at(rbox(0.3, H - 0.1, 0.06, metal, 0.03), W / 2 - 0.17, H / 2, fz - 0.03));
  // floor-number display above the door
  g.display = at(rbox(0.34, 0.14, 0.04, mat(0x22262f, 0.5), 0.02), 0, H + 0.2, fz + 0.01);
  g.add(g.display);
  g.dots = [];
  for (let i = 0; i < 5; i++) { const d = sph(0.02, glow(0x66ff99, 0.1)); at(d, -0.12 + i * 0.06, H + 0.2, fz + 0.04); g.add(d); g.dots.push(d); }
  // roof hook block (cables attach here)
  g.add(at(rbox(0.95, 0.14, 0.4, mat(0x6e7788, 0.4, { metalness: 0.5 }), 0.05), 0, H + 0.19, 0));
  
  return g;
}

// cables from the roof up to a height. returns {group, cables[]} each cable a cylinder with scale.y = length
export function makeCables(n = 4, len = 14, r = 0.022, color = 0x56627a) {
  const group = new THREE.Group(); const cables = [];
  const all = [-0.35, -0.21, -0.07, 0.07, 0.21, 0.35];
  const used = n === 1 ? [0] : all.slice(0, n);
  for (const x of used) {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 10), mat(color, 0.4, { metalness: 0.4 }));
    c.scale.y = len; c.position.set(x, CAB.H + 0.26 + len / 2, 0); c.castShadow = true;
    group.add(c); cables.push(c);
  }
  return { group, cables };
}

// side rails of the shaft that scroll to show a fall. s = metres fallen
export function makeShaft() {
  const g = new THREE.Group();
  const N = 34, segs = [];
  const A = mat(0x7b86a0, 0.5, { metalness: 0.3 }), B = mat(0x4a5470, 0.5, { metalness: 0.3 });
  for (const x of [-(CAB.W / 2 + 0.28), CAB.W / 2 + 0.28]) {
    for (let i = 0; i < N; i++) {
      const m = rbox(0.14, 0.92, 0.2, i % 2 ? A : B, 0.03); m.userData = { i, x }; g.add(m); segs.push(m);
    }
  }
  // backdrop rungs behind the window
  const rungs = [];
  for (let i = 0; i < N; i++) {
    const m = rbox(CAB.W + 1.4, 0.07, 0.07, mat(0x8fa0bd, 0.6), 0.02); m.position.set(0, 0, -CAB.D / 2 - 0.9); m.userData = { i, rung: 1 }; g.add(m); rungs.push(m);
  }
  // sky streaks
  const streaks = [];
  for (let i = 0; i < 26; i++) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.025, 1 + (i % 4) * 0.5, 0.025), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7, toneMapped: false }));
    m.userData = { i, x: ((i * 0.6180339) % 1 - 0.5) * 3.6, z: -CAB.D / 2 - 0.4 - (i % 5) * 0.3, sp: 1.8 + (i % 3) * 0.7 };
    g.add(m); streaks.push(m);
  }
  g.scroll = (s, sky = true) => {
    for (const m of segs) m.position.set(m.userData.x, -N / 2 + ((m.userData.i + s) % N + N) % N, 0);
    for (const m of rungs) m.position.y = -N / 2 + (((m.userData.i * 1.0 + s * 1.0) % N + N) % N);
    for (const m of streaks) { m.visible = sky; m.position.set(m.userData.x, -N / 2 + ((((m.userData.i * 1.37) + s * m.userData.sp) % N) + N) % N, m.userData.z); }
  };
  g.scroll(0);
  return g;
}

export function cloud(scale = 1) {
  const g = new THREE.Group(); const m = mat(0xffffff, 1, { emissive: 0xdfe9f5, emissiveIntensity: 0.55 });
  for (const [x, y, r] of [[0, 0, 0.5], [0.5, -0.05, 0.4], [-0.5, -0.08, 0.38], [0.15, 0.25, 0.38]]) { const s = sph(r, m); s.position.set(x, y, 0); g.add(s); }
  g.scale.setScalar(scale); return g;
}

// expanding flat rings (the red force ripple). update(dt) -> sets scale/opacity
export function ripple(color = 0xff3b3b, n = 3, baseR = 1) {
  const g = new THREE.Group(); const rings = [];
  for (let i = 0; i < n; i++) {
    const r = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 48), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }));
    r.rotation.x = -Math.PI / 2; g.add(r); rings.push(r);
  }
  g.update = (dt, maxR = baseR, life = 1.0, gap = 0.18) => {
    rings.forEach((r, i) => {
      const k = (dt - i * gap) / life;
      if (k <= 0 || k >= 1) { r.visible = false; return; }
      r.visible = true; const e = 1 - (1 - k) ** 2;
      r.scale.set(0.05 + e * maxR, 0.05 + e * maxR, 1); r.material.opacity = (1 - k) * 0.9;
    });
  };
  return g;
}

export function ground({ color = 0x8fd694, size = 14 } = {}) {
  const g = new THREE.Group();
  g.add(at(rbox(size, 0.6, size, mat(color, 0.9), 0.12), 0, -0.3 - 0.1, 0));
  return g;
}

// star burst for a bonk
export function stars(n = 4) {
  const g = new THREE.Group(); const items = [];
  for (let i = 0; i < n; i++) {
    const s = new THREE.Mesh(new THREE.OctahedronGeometry(0.06), new THREE.MeshBasicMaterial({ color: 0xffe14d, toneMapped: false }));
    g.add(s); items.push(s);
  }
  g.update = (t, r = 0.3) => items.forEach((s, i) => {
    const a = t * 6 + (i / n) * Math.PI * 2;
    s.position.set(Math.cos(a) * r, 0, Math.sin(a) * r * 0.5); s.rotation.set(t * 5, t * 4, 0);
  });
  return g;
}
