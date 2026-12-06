import * as THREE from 'three';
import { mat, glow, rbox, at, makePip } from './blocky.js';
import { glowSprite, sparks } from './props.js';
import { lerp, smooth, easeOut, easeIn, easeInOut, range, clamp, V, cam, place, shake } from './anim.js';
import { flame, smoke, walkPose } from './fire.js';
import { blink, idle, plight, label, tick, cross, pole, simpleCar, phoneCell, bolt } from './x.js';

const PIP = { shirt: 0x4f74d6, pants: 0x3a3f52 };
const LL = { shirt: 0x3a7d5c, pants: 0x5a4a3a, hair: 0x8a8a8a, stache: true };
function road(makeStage, { hot = true } = {}) {
  const scene = makeStage({ shadowSize: 7 }); scene.add(at(rbox(16, 0.4, 16, mat(0x8fd694, 0.9), 0.1), 0, -0.2, 0), at(rbox(16, 0.05, 3.6, mat(0x4a4f5a, 0.9), 0.02), 0, 0.01, 0.4));
  const car = simpleCar(0x4f74d6); car.position.set(0, 0.02, 0); scene.add(car);
  const pl = pole(4.2); pl.position.set(-3.6, 0, -1.6); scene.add(pl);
  const curve = new THREE.CatmullRomCurve3([V(-3.6, 3.95, -1.6), V(-2.2, 3.2, -0.8), V(-0.6, 2.2, 0.2), V(0.9, 1.88, 0.3)]);
  const wire = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.035, 6), new THREE.MeshBasicMaterial({ color: 0x15151a })); scene.add(wire);
  const end = glowSprite(0xffe06a, 1.0); end.position.set(0.9, 1.92, 0.3); scene.add(end);
  const sp = sparks(50, { speed: 1.6, spread: 1.2, gravity: -4, life: 0.5, size: 0.1, seed: 2, color: [1, 0.9, 0.4], dir: V(0, 1, 0) }); sp.position.set(0.9, 1.9, 0.3); scene.add(sp);
  const L = plight(scene, 0xffe090, 0, 8, [0.9, 2.4, 1.0]);
  const rings = [0, 1, 2].map(() => { const r = new THREE.Mesh(new THREE.RingGeometry(0.95, 1, 48), new THREE.MeshBasicMaterial({ color: 0xffe14d, transparent: true, side: THREE.DoubleSide, toneMapped: false, depthWrite: false })); r.rotation.x = -Math.PI / 2; r.position.set(0.6, 0.06, 0.2); scene.add(r); return r; });
  return { scene, car, wire, end, sp, L, rings, live(t, spark = 1, ringsOn = 1) { const f = Math.max(0, Math.sin(t * 40)) * spark; end.material.opacity = 0.3 + 0.7 * f; L.intensity = 12 * f; sp.visible = spark > 0; sp.update((t * 2.2) % 0.6); rings.forEach((r, i) => { const k = ((t * 0.8 + i / 3) % 1); r.visible = ringsOn > 0; r.scale.setScalar(0.4 + k * 3.2); r.material.opacity = (1 - k) * 0.8 * ringsOn; }); } };
}
const cs = (c, pos, look, t, amp = 0, seed = 1) => { const sh = shake(t, amp, seed); const k = 1.45; place(c, [look[0] + (pos[0] - look[0]) * k + sh[0] * 3, look[1] + (pos[1] - look[1]) * k + sh[1] * 3, look[2] + (pos[2] - look[2]) * k], look); };
const sitIn = (P, pip, ex = {}) => { P.car.add(pip); pip.rotation.y = Math.PI / 2; pip.position.set(0.1, 0.02, 0); pip.pose({ lHip: [-1.5, 0, 0.05], rHip: [-1.5, 0, -0.05], lKn: [1.5, 0, 0], rKn: [1.5, 0, 0], ...ex }); };
// 1. frame 1: a live wire across the car, sparking
function s1({ makeStage }) {
  const P = road(makeStage); const c = cam(54);
  return { scene: P.scene, camera: c, update(t) { P.live(t, 1, 0.5); cs(c, [lerp(1.8, 0.8, easeInOut(range(t, 0, 2.5))), 1.6, 4.4], [0.6, 1.3, 0.2], t, 3, 2); return { exposure: 1.1, bloom: 0.6 }; } };
}
// 2. Pip inside, scared
function s2({ makeStage }) {
  const P = road(makeStage); const pip = makePip(PIP); sitIn(P, pip, { head: [0, 0, 0] }); const c = cam(50);
  return { scene: P.scene, camera: c, update(t) { P.live(t, 1, 0.4); pip.face({ eye: 1.4, mouth: 0.5, brow: 1, smile: -0.6, blink: 0, look: [0.3, 0.8] }); pip.pose({ lHip: [-1.5, 0, 0.05], rHip: [-1.5, 0, -0.05], lKn: [1.5, 0, 0], rKn: [1.5, 0, 0], lSh: [-0.6, 0, 0.8], rSh: [-0.6, 0, -0.8], lEl: [-0.8, 0, 0], rEl: [-0.8, 0, 0] }); cs(c, [lerp(0.4, 0.2, easeInOut(range(t, 0, 1.6))), 1.4, 3.2], [0.1, 1.2, 0], t, 2, 5); return { exposure: 1.1, bloom: 0.5 }; } };
}
// 3. most people think: get out fast
function s3({ makeStage }) {
  const P = road(makeStage); const pip = makePip(PIP); sitIn(P, pip); const lab = label('GET OUT FAST!', 1.5, 0.4, { fs: 66, bg: '#fff0c8', fg: '#7a4a00' }); lab.position.set(0.2, 2.6, 1.0); P.scene.add(lab); const c = cam(54);
  return { scene: P.scene, camera: c, update(t) { P.live(t, 0.7, 0.3); const r = smooth(range(t, 0.5, 1.2)); pip.pose({ lHip: [-1.5, 0, 0.05], rHip: [-1.5, 0, -0.05], lKn: [1.5, 0, 0], rKn: [1.5, 0, 0], lSh: [-1.0 * r, 0, 0.4], lEl: [-0.5, 0, 0], torso: [0, 0.4 * r, 0] }); pip.face({ eye: 1.2, mouth: 0.3, brow: 0.7, smile: -0.3, blink: 0, look: [0, -0.3] }); lab.scale.setScalar(0.001 + easeOut(range(t, 0.3, 0.6))); cs(c, [0.2, 1.7, 5.4], [0.2, 1.4, 0.2], t, 1, 6); return { exposure: 1.1, bloom: 0.4 }; } };
}
// 4a. the ground rings: energized
function s4a({ makeStage }) {
  const P = road(makeStage); const lab = label('ENERGIZED', 1.4, 0.4, { fs: 66, bg: '#ffe14d', fg: '#7a4a00' }); lab.position.set(0.5, 2.5, 1.0); P.scene.add(lab); const c = cam(54);
  return { scene: P.scene, camera: c, update(t) { P.live(t, 1, 1); lab.scale.setScalar(0.001 + easeOut(range(t, 0.2, 0.5))); cs(c, [lerp(-0.6, 0.6, easeInOut(range(t, 0, 2.1))), 2.4, 5.4], [0.5, 0.6, 0.3], t, 1.5, 7); return { exposure: 1.1, bloom: 0.6 }; } };
}
// 4b. quiet wire, same rings
function s4b({ makeStage }) {
  const P = road(makeStage); const lab = label('NOT SPARKING', 1.6, 0.4, { fs: 60, bg: '#e8f0ff', fg: '#1d3d6b' }); lab.position.set(0.3, 2.5, 1.0); P.scene.add(lab); const c = cam(54);
  return { scene: P.scene, camera: c, update(t) { P.live(t, 0, 1); lab.scale.setScalar(0.001 + easeOut(range(t, 0.2, 0.5))); cs(c, [lerp(0.8, -0.2, easeInOut(range(t, 0, 2.1))), 2.2, 5.4], [0.5, 0.6, 0.3], t, 0); return { exposure: 1.1, bloom: 0.4 }; } };
}
// 5a. can't drive clear
function s5a({ makeStage }) {
  const P = road(makeStage); const x = cross(0xff3b3b, 1.4); x.position.set(-2.0, 1.0, 1.0); P.scene.add(x); const lab = label("CAN'T DRIVE CLEAR", 1.9, 0.38, { fs: 52, bg: '#ffe0d6', fg: '#b3261e' }); lab.position.set(0.2, 2.6, 1.0); P.scene.add(lab);
  const ar = new THREE.Group(); const am = new THREE.MeshBasicMaterial({ color: 0x2fcf6a, toneMapped: false }); ar.add(at(rbox(1.0, 0.18, 0.1, am, 0.06), 0, 0, 0), at(new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.4, 4), am), 0.6, 0, 0)); ar.children[1].rotation.z = -Math.PI / 2; ar.position.set(-2.4, 1.0, 1.0); P.scene.add(ar); const c = cam(54);
  return { scene: P.scene, camera: c, update(t) { P.live(t, 0.6, 0.5); lab.scale.setScalar(0.001 + easeOut(range(t, 0.1, 0.4))); x.scale.setScalar(0.001 + easeOut(range(t, 0.6, 0.9)) * 1.4); ar.scale.setScalar(t > 0.6 ? 0.9 : 1); cs(c, [0.2, 1.8, 6.0], [-0.3, 1.2, 0.3], t, 1, 8); return { exposure: 1.1, bloom: 0.4 }; } };
}
// 5b. stay inside and call 911
function s5b({ makeStage }) {
  const P = road(makeStage); const pip = makePip(PIP); sitIn(P, pip); const ph = phoneCell(); P.scene.add(ph); const lab = label('911', 0.9, 0.42, { fs: 90, bg: '#d93a2b', fg: '#fff' }); lab.position.set(0.2, 2.6, 1.0); P.scene.add(lab); const c = cam(54);
  return { scene: P.scene, camera: c, update(t) { P.live(t, 0.5, 0.4); pip.pose({ lHip: [-1.5, 0, 0.05], rHip: [-1.5, 0, -0.05], lKn: [1.5, 0, 0], rKn: [1.5, 0, 0], rSh: [-2.5, 0, -0.5], rEl: [-1.9, 0, 0], head: [0, 0.1, 0] }); pip.face({ eye: 1.05, mouth: 0.25 + Math.sin(t * 10) * 0.1, brow: 0.3, smile: 0, blink: blink(t, 0.3) }); lab.scale.setScalar(0.001 + easeOut(range(t, 0.3, 0.6))); cs(c, [lerp(0.8, 0.1, easeInOut(range(t, 0, 2.6))), 1.6, 4.4], [0.1, 1.3, 0.1], t, 1, 9); ph.visible = false; return { exposure: 1.1, bloom: 0.4 }; } };
}
// 6. warn others: stay 10 metres away
function s6({ makeStage }) {
  const P = road(makeStage); const bp = makePip(LL); bp.position.set(4.2, 0, 2.2); bp.rotation.y = -Math.PI / 2 - 0.2; P.scene.add(bp);
  const mk = (x, txt) => { const l = label(txt, 0.9, 0.34, { fs: 70, bg: '#ffd23f', fg: '#1d1a24' }); l.position.set(x, 0.6, 2.2); P.scene.add(l); return l; }; const m10 = mk(3.1, '10 m');
  const ln = at(rbox(6.0, 0.03, 0.12, new THREE.MeshBasicMaterial({ color: 0xffd23f, toneMapped: false }), 0.01), 3.0, 0.06, 2.2); P.scene.add(ln);
  const c = cam(54);
  return { scene: P.scene, camera: c, update(t) { P.live(t, 0.5, 0.5); const w = Math.sin(t * 8); bp.pose({ torso: [0.02 + idle(t), 0, 0], rSh: [-2.4 + w * 0.2, 0, -0.5], lSh: [0, 0, 0.12] }); bp.face({ eye: 1.1, mouth: 0.4, brow: 0.5, smile: -0.2 }); m10.scale.setScalar(0.001 + easeOut(range(t, 0.5, 0.8))); cs(c, [lerp(2.0, 3.2, easeInOut(range(t, 0, 3.1))), 1.8, 7.5], [2.6, 0.9, 1.0], t, 0); return { exposure: 1.1, bloom: 0.3 }; } };
}
// 7a. fire forces you out
function s7a({ makeStage }) {
  const P = road(makeStage); const pip = makePip(PIP); sitIn(P, pip); const fr = flame(1.3); fr.position.set(1.5, 0.6, 0.2); P.scene.add(fr); const gs = glowSprite(0xff7a30, 3.2); gs.position.set(1.5, 1.2, 0.8); P.scene.add(gs); const sm = smoke(10, [1.0, 2.2, 1.0, 2.5, -0.4, 0.6], 4, { op: 0.45, r: [0.2, 0.4] }); P.scene.add(sm);
  const lab = label('FIRE', 0.9, 0.42, { fs: 90, bg: '#d93a2b', fg: '#fff' }); lab.position.set(1.0, 2.7, 1.0); P.scene.add(lab); const c = cam(54);
  return { scene: P.scene, camera: c, update(t) { P.live(t, 0.3, 0.3); fr.update(t); sm.update(t, 1.2); gs.material.opacity = 0.7 + 0.2 * Math.sin(t * 9); pip.pose({ lHip: [-1.5, 0, 0.05], rHip: [-1.5, 0, -0.05], lKn: [1.5, 0, 0], rKn: [1.5, 0, 0], lSh: [-0.8, 0, 0.5], rSh: [-0.8, 0, -0.5] }); pip.face({ eye: 1.4, mouth: 0.5, brow: 1, smile: -0.6, blink: 0, look: [0.8, 0] }); lab.scale.setScalar(0.001 + easeOut(range(t, 0.3, 0.6))); cs(c, [0.6, 1.8, 5.4], [0.5, 1.2, 0.3], t, 2, 10); return { exposure: 1.1, bloom: 0.5 }; } };
}
// 7b. feet together, shuffle away
function s7b({ makeStage }) {
  const P = road(makeStage); const pip = makePip(PIP); pip.rotation.y = Math.PI / 2 + 0.2; P.scene.add(pip); const lab = label('FEET TOGETHER', 1.7, 0.38, { fs: 56, bg: '#d3f3e2', fg: '#146c43' }); lab.position.set(-2.4, 2.2, 1.0); P.scene.add(lab); const c = cam(54);
  return { scene: P.scene, camera: c, update(t) { P.live(t, 0.2, 0.7); const k = easeInOut(range(t, 0.2, 2.7)); pip.position.set(lerp(-1.8, -4.0, k), 0, 1.4); pip.rotation.y = -Math.PI / 2; lab.position.x = pip.position.x; const sh = Math.sin(t * 9) * 0.08; pip.pose({ lHip: [-0.05, 0, 0.0], rHip: [-0.05, 0, 0.0], lSh: [0, 0, 0.5], rSh: [0, 0, -0.5], lEl: [-0.4, 0, 0], rEl: [-0.4, 0, 0], drop: -Math.abs(sh) * 0.3, torso: [0.05, 0, 0] }); pip.face({ eye: 1.1, mouth: 0, brow: 0.5, smile: -0.1, look: [-0.5, 0] }); lab.scale.setScalar(0.001 + easeOut(range(t, 0.3, 0.6))); cs(c, [lerp(-1.0, -3.0, k), 1.5, 5.2], [lerp(-1.5, -3.5, k), 1.0, 1.2], t, 0); return { exposure: 1.1, bloom: 0.3 }; } };
}
// 7c. don't touch the car and the ground at once
function s7c({ makeStage }) {
  const P = road(makeStage); const pip = makePip(PIP); pip.position.set(-2.3, 0, 1.2); pip.rotation.y = -0.4; P.scene.add(pip);
  const arcs = [bolt(0.5, 3, 0.04), bolt(0.5, 5, 0.04)]; arcs.forEach((a, i) => { a.position.set(-1.9, 1.1 - i * 0.35, 0.9); a.rotation.z = -1.5; P.scene.add(a); });
  const x = cross(0xff3b3b, 1.2); x.position.set(-1.2, 2.2, 1.4); P.scene.add(x); const lab = label('CAR + GROUND', 1.7, 0.38, { fs: 56, bg: '#ffe0d6', fg: '#b3261e' }); lab.position.set(-1.2, 2.8, 1.4); P.scene.add(lab); const c = cam(54);
  return { scene: P.scene, camera: c, update(t) { P.live(t, 0.2, 0.7); pip.pose({ torso: [0.1, 0.4, 0], rSh: [-0.6, 0.3, -1.2], rEl: [-0.3, 0, 0], lSh: [0, 0, 0.2], lHip: [-0.3, 0, 0.1], rHip: [0.2, 0, -0.1] }); pip.face({ eye: 1.3, mouth: 0.4, brow: 1, smile: -0.6, look: [0.6, 0] }); arcs.forEach((a, i) => { a.visible = Math.sin(t * 30 + i * 2) > -0.1; }); x.scale.setScalar(0.001 + easeOut(range(t, 0.5, 0.85)) * 1.2); lab.scale.setScalar(0.001 + easeOut(range(t, 0.2, 0.5))); cs(c, [-0.8, 1.7, 5.2], [-1.5, 1.2, 1.0], t, 0.5, 11); return { exposure: 1.1, bloom: 0.5 }; } };
}
// 8. stay in, call, wait for help (loops back to the live wire)
function s8({ makeStage }) {
  const P = road(makeStage); const pip = makePip(PIP); sitIn(P, pip); const ck = tick(0x2fcf6a, 1.3); ck.position.set(0.3, 2.5, 1.0); P.scene.add(ck); const lab = label('STAY IN', 1.2, 0.4, { fs: 80, bg: '#d3f3e2', fg: '#146c43' }); lab.position.set(0.3, 3.1, 1.0); P.scene.add(lab);
  const c = cam(54);
  return { scene: P.scene, camera: c, update(t) { P.live(t, 0.3, 0.4); pip.pose({ lHip: [-1.5, 0, 0.05], rHip: [-1.5, 0, -0.05], lKn: [1.5, 0, 0], rKn: [1.5, 0, 0], lSh: [-0.5, 0, 0.3], rSh: [-0.5, 0, -0.3], lEl: [-1.0, 0, 0], rEl: [-1.0, 0, 0] }); pip.face({ eye: 1.05, mouth: 0, brow: 0, smile: 0.5, blink: blink(t, 0.3) }); ck.scale.setScalar(0.001 + easeOut(range(t, 0.5, 0.9)) * 1.3); lab.scale.setScalar(0.001 + easeOut(range(t, 0.2, 0.5))); cs(c, [lerp(0.8, 0.2, easeInOut(range(t, 0, 3.2))), 1.8, lerp(5.6, 4.6, easeInOut(range(t, 0, 3.2)))], [0.2, 1.5, 0.2], t, 0); return { exposure: 1.1, bloom: 0.3 }; } };
}

export const CAPTIONS = [
  [0.00, 'A power line'],
  [0.96, 'just fell across'],
  [1.76, 'your car right'],
  [2.52, 'now'],
  [3.12, 'Would getting out'],
  [3.76, 'save you?'],
  [4.80, 'Most people think'],
  [6.00, 'get out fast'],
  [7.44, 'But downed lines'],
  [8.40, 'may be energized'],
  [9.68, 'even if they\'re'],
  [10.28, 'not sparking'],
  [11.56, 'So if you'],
  [12.24, 'can\'t drive clear'],
  [13.52, 'stay inside and call'],
  [14.80, 'nine one one'],
  [16.00, 'Warn others to stay'],
  [16.96, 'at least ten'],
  [17.76, 'metres away'],
  [19.08, 'Only if fire'],
  [20.00, 'forces you out'],
  [21.28, 'keep your feet'],
  [21.84, 'together'],
  [22.72, 'avoid touching the car'],
  [23.84, 'and the ground'],
  [24.40, 'at once'],
  [25.32, 'and shuffle away'],
  [26.72, 'Stay in'],
  [27.88, 'call'],
  [28.56, 'wait for help', 29.74],
];
export const DURATION = 29.94;
export const FADES = [[7.1, 7.3, 7.36, 7.56]];
export const SHOTS = [
  { start: 0, end: 2.5, build: s1 },
  { start: 2.5, end: 4.1, build: s2 },
  { start: 4.1, end: 7.4, build: s3 },
  { start: 7.4, end: 9.5, build: s4a },
  { start: 9.5, end: 11.6, build: s4b },
  { start: 11.6, end: 13.4, build: s5a },
  { start: 13.4, end: 16.0, build: s5b },
  { start: 16.0, end: 19.1, build: s6 },
  { start: 19.1, end: 21.5, build: s7a },
  { start: 21.5, end: 24.3, build: s7b },
  { start: 24.3, end: 26.7, build: s7c },
  { start: 26.7, end: 29.94, build: s8 },
];
