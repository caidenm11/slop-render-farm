import * as THREE from 'three';
import { mat, glow, rbox, at, makePip } from './blocky.js';
import { glowSprite, sparks } from './props.js';
import { lerp, smooth, easeOut, easeIn, easeInOut, range, clamp, V, cam, place, shake } from './anim.js';
import { walkPose, smoke } from './fire.js';
import { blink, idle, label, tick, cross, tree, pole, fence, tower, arrowDown } from './x.js';

const PIP = { shirt: 0x4f74d6, pants: 0x3a3f52 };
const A = 0.32; const sy = (x) => x * Math.tan(A) + 0.0;
const cs = (c, pos, look, t, amp = 0, seed = 1) => { const sh = shake(t, amp, seed); const k = 1.3; place(c, [look[0] + (pos[0] - look[0]) * k + sh[0] * 3, look[1] + (pos[1] - look[1]) * k + sh[1] * 3, look[2] + (pos[2] - look[2]) * k], look); };
// hillside: a ramp rising to the right, rain, optional house/trees
function hill(makeStage, { house = true, rain = true } = {}) {
  const scene = makeStage({ shadowSize: 9 }); const sk = scene.userData.sky.material.uniforms; for (const k of ['top', 'mid', 'horizon', 'floorC']) sk[k].value.set(0x7e8a9a);
  scene.traverse(o => { if (o.isHemisphereLight) o.intensity = 0.9; });
  const g = at(rbox(14, 0.6, 7, mat(0x6fa860, 0.95), 0.1), 0, -0.3 + 0.0, 0); g.rotation.z = A; scene.add(g);
  scene.add(at(rbox(10, 0.4, 7, mat(0x8a7a5a, 0.95), 0.1), -10.5, -0.5, 0));
  let hs = null; if (house) { hs = tower({ floors: 2, cols: 2, w: 1.5 }); hs.scale.setScalar(1.1); hs.position.set(-1.2, sy(-1.2) + 0.0, -0.6); hs.rotation.z = A * 0.0; scene.add(hs); }
  const drops = []; if (rain) for (let i = 0; i < 70; i++) { const d = rbox(0.015, 0.35, 0.015, new THREE.MeshBasicMaterial({ color: 0xcfe0f5, transparent: true, opacity: 0.7, toneMapped: false }), 0.005); d.castShadow = false; scene.add(d); drops.push([d, Math.random() * 12 - 6, Math.random() * 3, Math.random() * 6 - 1]); }
  return { scene, hs, rain(t) { drops.forEach(([d, x, ph, z], i) => { const k = ((t * 1.6 + ph) % 1.0); d.position.set(x + k * 0.4, 5 - k * 6, z); d.rotation.z = 0.15; }); }, ground: g };
}
const debris = (scene, n = 14) => { const g = new THREE.Group(); const cols = [0x7a5230, 0x8a6a42, 0x5a3a22]; const it = []; for (let i = 0; i < n; i++) { const b = rbox(0.3 + (i % 3) * 0.15, 0.25, 0.3, mat(cols[i % 3], 0.95), 0.08); g.add(b); it.push({ b, o: (i / n) * 2 - 1, z: (i % 4) * 0.4 - 0.6, s: 0.6 + (i % 5) * 0.12 }); } scene.add(g); g.update = (k, x0 = 2.5, x1 = -2.5) => it.forEach(({ b, o, z, s }, i) => { const x = lerp(x0, x1, clamp(k * s + o * 0.1)); b.position.set(x + o * 0.4, sy(x) + 0.2 + Math.abs(Math.sin(k * 12 + i)) * 0.15, z); b.rotation.set(k * 5 + i, k * 4, k * 3); b.visible = k > 0.01; }); return g; };
// 1. frame 1: the hillside slumps toward the house
function s1({ makeStage }) {
  const H = hill(makeStage); const db = debris(H.scene, 18); const dust = smoke(12, [-3, 1, 0.3, 1.4, -0.5, 0.8], 4, { op: 0.45, r: [0.3, 0.55], cols: [0xa89070, 0x8a7656] }); H.scene.add(dust); const t1 = tree(1.6); t1.position.set(1.8, sy(1.8), -0.6); H.scene.add(t1); const c = cam(54);
  return { scene: H.scene, camera: c, update(t) {
    H.rain(t); db.update(easeIn(range(t, 0.3, 2.0)), 3.0, -1.6); dust.visible = t > 0.4; dust.update(t, 1.3); t1.rotation.z = -0.1 - 0.25 * smooth(range(t, 0.2, 1.5)); H.hs.rotation.z = -0.04 * smooth(range(t, 0.6, 2.0));
    cs(c, [-1.0, 1.7, 6.2], [-0.3, 1.0, 0], t, 5, 2); return { exposure: 1.05, bloom: 0.15 };
  } };
}
// 2. a big warning? Pip looks at the quiet hill
function s2({ makeStage }) {
  const H = hill(makeStage); const pip = makePip(PIP); pip.position.set(-3.2, sy(-3.2), 1.4); pip.rotation.y = 0.5; H.scene.add(pip); const lab = label('BIG WARNING?', 1.5, 0.4, { fs: 62, bg: '#ffe0d6', fg: '#b3261e' }); lab.position.set(-0.8, 3.0, 1.0); H.scene.add(lab); const c = cam(54);
  return { scene: H.scene, camera: c, update(t) {
    H.rain(t); pip.pose({ torso: [0.02 + idle(t), 0, 0], head: [0, 0.4, 0], lSh: [-0.2, 0, 0.8], rSh: [-0.2, 0, -0.8], lEl: [-0.6, 0, 0], rEl: [-0.6, 0, 0] }); pip.face({ eye: 1.1, mouth: 0, brow: 0.5, smile: -0.1, blink: blink(t, 0.3), look: [0.9, 0.3] });
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.4, 0.7))); cs(c, [lerp(-1.6, -0.6, easeInOut(range(t, 0, 1.9))), 2.2, 6.2], [-0.8, 1.2, 0.5], t, 0); return { exposure: 1.05, bloom: 0.15 };
  } };
}
// 3. they're wrong
function s3({ makeStage }) {
  const H = hill(makeStage); const pip = makePip(PIP); pip.position.set(-2.0, sy(-2.0), 1.6); H.scene.add(pip); const lab = label('WRONG', 1.0, 0.42, { fs: 80, bg: '#d93a2b', fg: '#fff' }); lab.position.set(-1.0, 2.8, 1.2); H.scene.add(lab); const c = cam(54);
  return { scene: H.scene, camera: c, update(t) {
    H.rain(t); const st = smooth(range(t, 0.1, 0.4)); pip.pose({ torso: [0.02 + idle(t), 0, 0], rSh: [-1.5 * st, 0, -0.5], rEl: [-0.3, 0, 0], lSh: [0, 0, 0.12] }); pip.face({ eye: 1.1, mouth: 0.3, brow: -0.5, smile: -0.2, blink: blink(t, 0.4) });
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.1, 0.4))); cs(c, [-1.0, 2.0, 5.2], [-1.2, 1.2, 1.4], t, 0); return { exposure: 1.05, bloom: 0.15 };
  } };
}
// 4. days of rain
function s4({ makeStage }) {
  const H = hill(makeStage); const lab = label('DAY 1', 1.1, 0.42, { fs: 80, bg: '#1d3d6b', fg: '#fff' }); lab.position.set(-1.2, 3.1, 1.0); H.scene.add(lab); const c = cam(54);
  return { scene: H.scene, camera: c, update(t) {
    H.rain(t * 2.4); lab.set('DAY ' + (1 + Math.min(2, Math.floor(t / 0.6)))); if (!H._cl) { H.ground.material = H.ground.material.clone(); H._cl = 1; } H.ground.material.color.set(0x6fa860).multiplyScalar(1 - 0.4 * smooth(range(t, 0, 1.8))); cs(c, [-0.8, 2.0, 6.4], [-0.6, 1.0, 0], t, 0); return { exposure: 1.0, bloom: 0.1 };
  } };
}
// 5. tilting trees, fences, poles
function s5({ makeStage }) {
  const H = hill(makeStage, { house: false }); const items = [[tree(1.8), -1.5, 'TREES'], [fence(1.6), -0.1, 'FENCES'], [pole(2.4), 1.0, 'POLES']]; const labs = [];
  items.forEach(([o, x, txt], i) => { o.position.set(x, sy(x), 0); H.scene.add(o); const l = label(txt, 1.0, 0.34, { fs: 64, bg: '#fff0c8', fg: '#7a4a00' }); l.position.set(x, sy(x) + 3.0, 0.5); H.scene.add(l); labs.push(l); }); const c = cam(54);
  return { scene: H.scene, camera: c, update(t) {
    H.rain(t); items.forEach(([o], i) => { o.rotation.z = -0.35 * smooth(range(t, 0.2 + i * 1.0, 1.1 + i * 1.0)); labs[i].scale.setScalar(0.001 + easeOut(range(t, 0.1 + i * 1.0, 0.4 + i * 1.0))); });
    cs(c, [-0.2, 2.2, 7.0], [-0.2, 1.6, 0], t, 0); return { exposure: 1.05, bloom: 0.15 };
  } };
}
// 6. a faint rumble that grows louder
function s6({ makeStage }) {
  const H = hill(makeStage); const pip = makePip(PIP); pip.position.set(-3.0, sy(-3.0), 1.4); pip.rotation.y = 0.4; H.scene.add(pip);
  const rings = [0, 1, 2].map(() => { const r = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 40), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, side: THREE.DoubleSide, toneMapped: false })); r.position.set(0.5, sy(0.5) + 1.2, -0.2); H.scene.add(r); return r; });
  const lab = label('RUMBLE', 1.2, 0.42, { fs: 74, bg: '#1d1a24', fg: '#ffd23f' }); lab.position.set(-0.6, 3.2, 1.0); H.scene.add(lab); const c = cam(54);
  return { scene: H.scene, camera: c, update(t) {
    H.rain(t); const g = range(t, 0, 2.5); rings.forEach((r, i) => { const k = ((t * (0.6 + g) + i / 3) % 1); r.scale.setScalar((0.3 + k * 2.4) * (0.6 + g)); r.material.opacity = (1 - k) * (0.3 + 0.7 * g); });
    pip.pose({ torso: [0.02, 0, 0], head: [0, 0.4, 0.2], rSh: [-0.5, 0, -1.8], rEl: [-0.5, 0, 0], lSh: [0, 0, 0.12] }); pip.face({ eye: 1.15 + 0.2 * g, mouth: 0.1, brow: 0.7, smile: -0.3, blink: blink(t, 0.5), look: [0.9, 0.3] });
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.2, 0.5))); cs(c, [-1.0, 2.0, 6.0], [-0.6, 1.2, 0.3], t, 0.3 + 3 * g, 6); return { exposure: 1.0, bloom: 0.1 };
  } };
}
// 7. if it feels unsafe, leave
function s7({ makeStage }) {
  const H = hill(makeStage); const pip = makePip(PIP); H.scene.add(pip); const lab = label('LEAVE', 1.1, 0.42, { fs: 80, bg: '#d3f3e2', fg: '#146c43' }); H.scene.add(lab); const c = cam(54);
  return { scene: H.scene, camera: c, update(t) {
    H.rain(t); const x = lerp(-0.6, -3.8, easeInOut(range(t, 0.2, 2.5))); pip.position.set(x, sy(x), 0.4); pip.rotation.y = -Math.PI / 2; const ph = t * 12; pip.pose({ ...walkPose(ph, 0.9, 0.9), torso: [0.2, 0, 0] }); pip.face({ eye: 1.2, mouth: 0.3, brow: 0.7, smile: -0.2 });
    lab.position.set(x + 0.3, sy(x) + 2.4, 0.5); lab.scale.setScalar(0.001 + easeOut(range(t, 0.1, 0.4))); cs(c, [x + 0.6, 1.8, 6.0], [x - 0.2, sy(x) + 1.0, 0.4], t, 0); return { exposure: 1.0, bloom: 0.1 };
  } };
}
// 8a. in the path of the slide
function s8a({ makeStage }) {
  const H = hill(makeStage, { house: false }); const pip = makePip(PIP); pip.position.set(-1.6, sy(-1.6), 0.4); H.scene.add(pip); const path = at(rbox(1.6, 0.04, 6.0, new THREE.MeshBasicMaterial({ color: 0xff7a30, transparent: true, opacity: 0.5, toneMapped: false }), 0.01), -0.2, sy(-0.2) + 0.06, 0.0); path.rotation.z = A; path.scale.x = 4; H.scene.add(path); path.scale.set(5.5, 1, 0.5);
  const arrows = [0, 1, 2].map(() => { const a = arrowDown(0xff3b3b, 1.4); a.rotation.z = Math.PI / 2 - A; H.scene.add(a); return a; }); const c = cam(54);
  return { scene: H.scene, camera: c, update(t) {
    H.rain(t); arrows.forEach((a, i) => { const k = ((t * 0.8 + i / 3) % 1); const x = lerp(2.6, -3.2, k); a.position.set(x, sy(x) + 0.9, 0.9); });
    pip.pose({ torso: [0.02 + idle(t), 0, 0], lSh: [-0.2, 0, 0.8], rSh: [-0.2, 0, -0.8], lEl: [-0.5, 0, 0], rEl: [-0.5, 0, 0] }); pip.face({ eye: 1.3, mouth: 0.4, brow: 1, smile: -0.5, blink: 0, look: [0.9, 0.5] });
    cs(c, [-0.4, 2.0, 6.4], [-0.4, 1.2, 0.3], t, 1.5, 5); return { exposure: 1.0, bloom: 0.1 };
  } };
}
// 8b. move uphill, off the path
function s8b({ makeStage }) {
  const H = hill(makeStage, { house: false }); const pip = makePip(PIP); H.scene.add(pip); const lab = label('UPHILL', 1.2, 0.42, { fs: 80, bg: '#d3f3e2', fg: '#146c43' }); H.scene.add(lab); const db = debris(H.scene, 16); const c = cam(54);
  return { scene: H.scene, camera: c, update(t) {
    H.rain(t); const x = lerp(-0.6, 2.4, easeInOut(range(t, 0.1, 1.9))); pip.position.set(x, sy(x), 0.5); pip.rotation.y = Math.PI / 2; const ph = t * 12; pip.pose({ ...walkPose(ph, 0.9, 0.9), torso: [0.2, 0, 0] }); pip.face({ eye: 1.2, mouth: 0.3, brow: 0.7, smile: -0.2 });
    db.update(easeIn(range(t, 0.2, 2.0)), 3.6, -2.4); lab.position.set(x - 0.3, sy(x) + 2.4, 0.5); lab.scale.setScalar(0.001 + easeOut(range(t, 0.1, 0.4))); cs(c, [x - 0.4, 1.8, 6.0], [x + 0.2, sy(x) + 1.0, 0.5], t, 1.5, 7); return { exposure: 1.0, bloom: 0.1 };
  } };
}
// 9. never cross a road or bridge when debris is coming
function s9({ makeStage }) {
  const scene = makeStage({ shadowSize: 8 }); scene.add(at(rbox(7, 0.4, 6, mat(0x6fa860, 0.95), 0.1), -4.5, -0.2, 0), at(rbox(7, 0.4, 6, mat(0x6fa860, 0.95), 0.1), 4.5, -0.2, 0));
  scene.add(at(rbox(3, 0.2, 6, new THREE.MeshStandardMaterial({ color: 0x8a6a42, roughness: 0.9 }), 0.05), 0, -0.4, 0)); const br = at(rbox(3.4, 0.2, 1.2, mat(0x7a7f8a, 0.6), 0.05), 0, 0.1, 0.4); scene.add(br);
  const pip = makePip(PIP); pip.position.set(-1.0, 0.2, 0.4); pip.rotation.y = Math.PI / 2; scene.add(pip); const x = cross(0xff3b3b, 1.3); x.position.set(0.6, 1.9, 0.9); scene.add(x);
  const flow = []; for (let i = 0; i < 16; i++) { const b = rbox(0.3 + (i % 3) * 0.15, 0.25, 0.3, mat([0x7a5230, 0x8a6a42, 0x5a3a22][i % 3], 0.95), 0.08); scene.add(b); flow.push(b); }
  const lab = label('DEBRIS COMING', 1.9, 0.4, { fs: 56, bg: '#ffe0d6', fg: '#b3261e' }); lab.position.set(0, 2.9, 1.0); scene.add(lab); const c = cam(54);
  return { scene, camera: c, update(t) {
    flow.forEach((b, i) => { const k = ((t * 0.35 + i / 16) % 1); b.position.set(-3 + (i % 4) * 0.2 + Math.sin(i) * 0.3, 0.0 + Math.abs(Math.sin(k * 10 + i)) * 0.2, lerp(-3.0, 3.0, k)); b.rotation.set(k * 6, k * 4, 0); });
    pip.pose({ ...walkPose(t * 9, 0.5, 0.5), torso: [0.0, 0, 0], rSh: [-0.2, 0, -0.9], lSh: [0, 0, 0.12] }); pip.face({ eye: 1.2, mouth: 0.2, brow: 0.8, smile: -0.4 }); pip.position.x = -1.0 + Math.sin(Math.min(t, 0.8) * 2) * 0.05;
    x.scale.setScalar(0.001 + easeOut(range(t, 0.5, 0.85)) * 1.3); lab.scale.setScalar(0.001 + easeOut(range(t, 0.1, 0.4))); cs(c, [lerp(-1.0, 0.4, easeInOut(range(t, 0, 3.2))), 2.4, 6.2], [0, 0.5, 0.4], t, 0); return { exposure: 1.1, bloom: 0.15 };
  } };
}
// 10a. stay away from the slide area: tape and a scar
function s10a({ makeStage }) {
  const H = hill(makeStage, { house: false, rain: false }); const scar = at(rbox(2.0, 0.05, 3.0, mat(0x7a5230, 0.95), 0.02), 0.2, sy(0.2) + 0.06, 0); scar.rotation.z = A; H.scene.add(scar);
  const tm = new THREE.MeshBasicMaterial({ color: 0xffd23f, toneMapped: false }); [[-1.0, -1.6], [1.4, -1.6], [1.4, 1.6], [-1.0, 1.6]].forEach(([x, z], i, arr) => { const p = rbox(0.08, 0.7, 0.08, mat(0x333842, 0.6), 0.02); p.position.set(x, sy(x) + 0.35, z); H.scene.add(p); }); [[-1.0, 1.6, 1.4, 1.6]].forEach(([x0, z0, x1, z1]) => { const L = Math.hypot(x1 - x0, 0.7); const t = rbox(L, 0.08, 0.02, tm, 0.01); t.position.set((x0 + x1) / 2, sy((x0 + x1) / 2) + 0.6, 1.6); t.rotation.z = A; H.scene.add(t); });
  const lab = label('STAY AWAY', 1.4, 0.42, { fs: 68, bg: '#ffd23f', fg: '#1d1a24' }); lab.position.set(0.2, 3.0, 1.4); H.scene.add(lab); const c = cam(54);
  return { scene: H.scene, camera: c, update(t) { lab.scale.setScalar(0.001 + easeOut(range(t, 0.2, 0.5))); cs(c, [lerp(0.8, -0.2, easeInOut(range(t, 0, 2.2))), 2.2, 6.4], [0.2, 0.8, 0.5], t, 0); return { exposure: 1.1, bloom: 0.15 }; } };
}
// 10b. another slide follows (loops to the slump)
function s10b({ makeStage }) {
  const H = hill(makeStage, { house: false, rain: true }); const db = debris(H.scene, 14); const lab = label('MORE CAN FOLLOW', 1.9, 0.4, { fs: 52, bg: '#ffe0d6', fg: '#b3261e' }); lab.position.set(0.0, 3.2, 1.2); H.scene.add(lab); const dust = smoke(10, [-3, 1, 0.3, 1.2, -0.5, 0.8], 5, { op: 0.45, r: [0.3, 0.5], cols: [0xa89070, 0x8a7656] }); H.scene.add(dust); const c = cam(54);
  return { scene: H.scene, camera: c, update(t) {
    H.rain(t); const k = easeIn(range(t, 0.6, 2.6)); db.update(k, 3.0, -2.2); dust.visible = k > 0.1; dust.update(t, 1.3); lab.scale.setScalar(0.001 + easeOut(range(t, 0.2, 0.5))); cs(c, [-0.4, 2.0, 6.4], [-0.2, 1.0, 0.3], t, 3 * smooth(range(t, 0.6, 1.4)), 8); return { exposure: 1.0, bloom: 0.1 };
  } };
}

export const CAPTIONS = [
  [0.00, 'Most people think'],
  [0.84, 'a landslide always'],
  [2.24, 'comes with a big'],
  [3.12, 'warning'],
  [4.08, 'They\'re wrong'],
  [5.40, 'After days of rain'],
  [6.80, 'watch for tilting'],
  [7.92, 'trees'],
  [8.44, 'fences'],
  [9.12, 'or utility poles'],
  [10.52, 'and a faint'],
  [11.20, 'rumble that grows'],
  [12.16, 'louder'],
  [13.04, 'If it feels'],
  [14.00, 'unsafe'],
  [14.64, 'leave'],
  [15.60, 'If you\'re in its'],
  [16.28, 'path'],
  [16.88, 'move uphill as fast'],
  [18.32, 'as you can'],
  [19.44, 'Never cross a road'],
  [20.56, 'or bridge when'],
  [21.36, 'debris is coming'],
  [22.64, 'And stay away'],
  [23.28, 'from the slide'],
  [24.08, 'area afterward'],
  [25.12, 'because more slides'],
  [26.16, 'can follow', 27.26],
];
export const DURATION = 27.46;
export const FADES = [[3.9, 4.1, 4.16, 4.36]];
export const SHOTS = [
  { start: 0, end: 2.2, build: s1 },
  { start: 2.2, end: 4.1, build: s2 },
  { start: 4.1, end: 5.4, build: s3 },
  { start: 5.4, end: 7.3, build: s4 },
  { start: 7.3, end: 10.5, build: s5 },
  { start: 10.5, end: 13.0, build: s6 },
  { start: 13.0, end: 15.6, build: s7 },
  { start: 15.6, end: 17.4, build: s8a },
  { start: 17.4, end: 19.4, build: s8b },
  { start: 19.4, end: 22.6, build: s9 },
  { start: 22.6, end: 24.8, build: s10a },
  { start: 24.8, end: 27.46, build: s10b },
];
