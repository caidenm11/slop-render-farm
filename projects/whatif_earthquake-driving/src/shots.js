import * as THREE from 'three';
import { mat, rbox, at, makePip } from './blocky.js';
import { glowSprite, sparks } from './props.js';
import { lerp, smooth, easeOut, easeIn, easeInOut, range, V, cam, place, shake } from './anim.js';
import { walkPose, noSign, sign } from './fire.js';
import { shield } from './water.js';
import { blink, idle, plight, studio, guard, dynSign } from './kit2.js';
import { car, overpass, roadStrip, powerPole, wire, snowTrees } from './props_b3.js';

export const CAPTIONS = [
  [0.00, 'An earthquake hits'],
  [1.04, 'while you\'re driving'],
  [2.16, 'Do you duck'],
  [2.80, 'under the overpass?'],
  [4.32, 'Most people think'],
  [5.12, 'the nearest bridge'],
  [6.16, 'is the safest'],
  [6.88, 'place'],
  [7.80, 'They\'re wrong'],
  [9.08, 'Earthquake Country'],
  [9.84, 'Alliance says avoid'],
  [11.20, 'overpasses'],
  [12.36, 'bridges'],
  [13.16, 'power lines'],
  [14.20, 'signs and trees'],
  [15.92, 'Pull over'],
  [16.72, 'stop'],
  [17.36, 'and set the parking'],
  [18.24, 'brake'],
  [19.16, 'Stay inside the vehicle'],
  [20.56, 'until the shaking'],
  [21.28, 'stops'],
  [22.40, 'Then go slowly'],
  [23.72, 'and watch for fallen'],
  [24.72, 'debris and cracked'],
  [25.76, 'pavement'],
  [26.76, 'If a power'],
  [27.28, 'line falls on your'],
  [28.16, 'car'],
  [28.84, 'stay inside until'],
  [29.92, 'a trained person'],
  [30.80, 'removes it', 31.90],
];
export const DURATION = 32.10;
export const FADES = [[7.65, 7.8, 7.9, 8.15]];

const PIP = { shirt: 0x4f74d6, pants: 0x3a3f52 };
const st = (m, o = {}) => { const sc = studio(m, { sky: 0xbfd6f2, floor: 0x7a8f60, wallOn: false, ...o }); const W = new THREE.Group(); sc.add(W); sc.W = W; return sc; };
const rumble = (W, t, a) => { W.position.set(Math.sin(t * 43) * 0.04 * a, Math.sin(t * 37 + 1) * 0.03 * a, Math.sin(t * 31 + 2) * 0.03 * a); };
const road = (W, len = 24) => { const r = roadStrip(len, 3.4); W.add(r); return r; };
const roadZ = (W, len = 24) => { const r = roadStrip(len, 3.4); r.rotation.y = Math.PI / 2; W.add(r); return r; };
const inCar = (W, cr, p) => { p.scale.setScalar(0.45); p.position.set(-0.1, 0.45, 0.0); cr.add(p); };
const tree = () => { const t = new THREE.Group(); t.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.22, 2.2, 8), mat(0x6a4a2a, 0.9)), 0, 1.1, 0)); t.add(at(new THREE.Mesh(new THREE.SphereGeometry(1.1, 12, 9), mat(0x3f8a4a, 0.9)), 0, 2.8, 0)); return t; };
const spot = (txt, col = '#2b9a4a', w = 1.5, fs = 26) => sign(txt, w, 0.32, { bg: col, fg: '#fff', fs });

// 1. FRAME 1: a car drives under an overpass while the quake hits; a chunk of concrete drops
function shot1({ makeStage }) {
  const sc = st(makeStage); const W = sc.W; roadZ(W); const op = overpass(10); W.add(op);
  const cr = car(); cr.rotation.y = -Math.PI / 2; W.add(cr); const pip = makePip(PIP); inCar(W, cr, pip);
  const c = cam(58);
  return { scene: sc, camera: c, update(t) {
    rumble(W, t, 3.5); cr.position.set(0, 0, lerp(-9.0, 2.0, easeIn(range(t, 0.0, 2.2)))); cr.wheels.forEach(w => { w.rotation.z = -t * 14; });
    const f = easeIn(range(t, 0.5, 1.4)); op.chunk.position.set(lerp(-0.6, 0.0, f), lerp(2.8, 0.3, f), 0.0); op.chunk.rotation.set(f * 3, f * 2, 0); op.chunk.visible = f < 1.0 && t > 0.4;
    pip.pose({ lSh: [-0.5, 0, 0.3], rSh: [-0.5, 0, -0.3] }); pip.face({ eye: 1.4, mouth: 0.4, brow: 1, smile: -0.6, look: [0.8, 0.5], blink: 0 });
    place(c, [0.0, 2.4, lerp(12.5, 11.0, easeOut(range(t, 0, 2.1)))], [0.0, 1.9, 0.0]);
    return { exposure: 1.0, bloom: 0.3 };
  } };
}
// 2. do you duck under the overpass?
function shot2({ makeStage }) {
  const sc = st(makeStage); const W = sc.W; roadZ(W); const op = overpass(10); W.add(op); const cr = car(); cr.rotation.y = -Math.PI / 2; W.add(cr);
  const q = sign('?', 0.5, 0.5, { bg: '#ffd028', fg: '#1d1a24', fs: 110 }); q.position.set(-1.0, 4.4, 3.5); q.scale.setScalar(0.001); sc.add(q);
  const c = cam(58);
  return { scene: sc, camera: c, update(t) {
    rumble(W, t, 1.5); cr.position.set(0, 0, lerp(-9.0, -1.0, easeInOut(range(t, 0.0, 1.8)))); cr.wheels.forEach(w => { w.rotation.z = -t * 8; }); q.scale.setScalar(0.001 + easeOut(range(t, 0.5, 0.9)) * 0.7);
    place(c, [0.0, 2.4, 12.0], [0.0, 1.9, 0.0]);
    return { exposure: 1.0, bloom: 0.25 };
  } };
}
// 3. most people think the nearest bridge is the safest place: parked in its shade, smug
function shot3({ makeStage }) {
  const sc = st(makeStage); const W = sc.W; roadZ(W); const op = overpass(10); W.add(op); const cr = car(); cr.rotation.y = -Math.PI / 2; cr.position.set(0, 0, 0.4); W.add(cr); const pip = makePip(PIP); inCar(W, cr, pip);
  const lab = spot('SAFEST SPOT?', '#1c2230', 1.6, 24); lab.children.forEach(ch => ch.visible = ch.visible); lab.position.set(-0.8, 4.6, 3.5); lab.scale.setScalar(0.001); sc.add(lab);
  const c = cam(58);
  return { scene: sc, camera: c, update(t) {
    pip.pose({ lSh: [-0.3, 0, 0.3], rSh: [-0.5 * smooth(range(t, 1.2, 1.6)), 0, -0.2], rEl: [-1.3 * smooth(range(t, 1.2, 1.6)), 0, 0] }); pip.face({ eye: 1.0, mouth: 0, brow: -0.3, smile: 0.9, look: [0.8, 0.3], blink: blink(t) });
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.6, 1.0)) * 0.8);
    place(c, [0.0, 2.4, 12.0], [0.0, 1.9, 0.0]);
    return { exposure: 1.05, bloom: 0.25 };
  } };
}
// 4. they're wrong: avoid overpasses, bridges, power lines, signs and trees (each one fails in turn)
function shot4({ makeStage }) {
  const sc = st(makeStage, { sky: 0x9fb0c8 }); const W = sc.W; road(W, 30); const op = overpass(8); op.position.set(-5, 0, -2.5); W.add(op);
  const pl = powerPole(); pl.position.set(-1.0, 0, -2.2); W.add(pl); const pw = wire(V(-1.0, 3.9, -2.2), V(2.4, 3.9, -2.2), 0.35); W.add(pw);
  const sp = at(rbox(0.1, 2.6, 0.1, mat(0x8a95a6, 0.5), 0.02), 2.4, 1.3, -2.2); const sg = at(rbox(0.9, 0.7, 0.06, mat(0xe8553d, 0.6), 0.02), 2.4, 2.7, -2.1); W.add(sp, sg);
  const tr = tree(); tr.position.set(4.6, 0, -2.2); W.add(tr);
  const labs = [['OVERPASSES', -2.2, 0], ['BRIDGES', -1.1, 0], ['POWER LINES', 0.0, 0], ['SIGNS', 1.1, 0], ['TREES', 2.2, 0]].map(([tx, x], i) => { const l = spot(tx, '#e8553d', 1.1, 22); l.position.set(x, 5.6 - (i % 2) * 0.6, 1.0); l.scale.setScalar(0.001); sc.add(l); return l; });
  const c = cam(54);
  return { scene: sc, camera: c, update(t) {
    rumble(W, t, 2.2); const T = [1.3, 1.6, 2.8, 3.8, 4.6]; labs.forEach((l, i) => l.scale.setScalar(0.001 + easeOut(range(t, T[i], T[i] + 0.3)) * 0.7));
    op.deck.rotation.z = -easeIn(range(t, 1.3, 3.0)) * 0.25; op.deck.position.y = 3.0 - easeIn(range(t, 1.3, 3.0)) * 0.6;
    pl.rotation.z = easeIn(range(t, 2.8, 4.0)) * 0.5; pw.position.y = -easeIn(range(t, 2.8, 4.0)) * 1.2;
    sg.rotation.z = easeIn(range(t, 3.8, 4.8)) * 0.8; sg.position.y = 2.7 - easeIn(range(t, 3.8, 4.8)) * 1.2; tr.rotation.z = -easeIn(range(t, 4.6, 5.6)) * 0.9; tr.position.y = -easeIn(range(t, 4.6, 5.6)) * 0.6;
    place(c, [0.0, 2.6, 14.0], [0.0, 2.8, -1.0]);
    return { exposure: 1.0, bloom: 0.25 };
  } };
}
// 5. pull over, stop, set the parking brake (clear of hazards)
function shot5({ makeStage }) {
  const sc = st(makeStage); const W = sc.W; road(W); const cr = car(); W.add(cr); const lab = spot('PARKING BRAKE ON', '#2b6fd0', 1.9, 20); lab.position.set(0.0, 3.0, 0.6); lab.scale.setScalar(0.001); sc.add(lab);
  const br = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 0.02), new THREE.MeshBasicMaterial({ color: 0xff2a2a, transparent: true, opacity: 0, toneMapped: false })); br.position.set(-1.0, 0.5, 0.3); cr.add(br);
  const c = cam(44);
  return { scene: sc, camera: c, update(t) {
    rumble(W, t, 1.0); const u = easeOut(range(t, 0.0, 1.6)); cr.position.set(lerp(-5.0, -0.2, u), 0, lerp(0.0, 1.0, u)); cr.rotation.y = lerp(0, -0.25, Math.sin(u * Math.PI) * 0.6); cr.wheels.forEach(w => { w.rotation.z = -t * 8 * (1 - u); });
    br.material.opacity = u > 0.95 ? 1 : 0; lab.scale.setScalar(0.001 + easeOut(range(t, 1.8, 2.2)) * 0.85);
    place(c, [0.0, 2.0, 8.0], [0.0, 1.4, 0.4]);
    return { exposure: 1.05, bloom: 0.25 };
  } };
}
// 6. stay inside the vehicle until the shaking stops
function shot6({ makeStage }) {
  const sc = st(makeStage); const W = sc.W; road(W); const cr = car(); cr.position.set(0, 0, 0); cr.scale.setScalar(1.3); W.add(cr); const pip = makePip(PIP); inCar(W, cr, pip);
  const lab = spot('STAY INSIDE', '#2b9a4a', 1.5, 26); lab.position.set(0.0, 3.0, 0.6); lab.scale.setScalar(0.001); sc.add(lab);
  const c = cam(42);
  return { scene: sc, camera: c, update(t) {
    rumble(W, t, 2.5 * (1 - smooth(range(t, 1.8, 3.0))) + 0.05); pip.pose({ lSh: [-0.3, 0, 0.3], rSh: [-0.3, 0, -0.3] }); pip.face({ eye: 1.0, mouth: 0, brow: 0, smile: 0.3 + smooth(range(t, 2.0, 3.0)) * 0.5, look: [0.6, 0.2], blink: blink(t) });
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.4, 0.8)) * 0.8);
    place(c, [0.0, 1.8, 7.4], [0.0, 1.2, 0.0]);
    return { exposure: 1.05, bloom: 0.25 };
  } };
}
// 7. then go slowly and watch for debris and cracked pavement
function shot7({ makeStage }) {
  const sc = st(makeStage); const W = sc.W; road(W, 30); const cr = car(); W.add(cr);
  const crack = at(rbox(2.6, 0.02, 0.1, mat(0x14151c, 0.9), 0.01), 3.0, 0.07, 0.3); crack.rotation.y = 0.5; W.add(crack); const deb = [0, 1, 2].map(i => { const b = at(rbox(0.4, 0.3, 0.3, mat(0x9a9aa0, 0.9), 0.04), 2.2 + i * 0.7, 0.2, -0.5 + i * 0.4); b.rotation.set(i, i * 2, 0); W.add(b); return b; });
  const lab = spot('GO SLOWLY', '#d9a21a', 1.4, 26); lab.position.set(0.0, 3.0, 0.6); lab.scale.setScalar(0.001); sc.add(lab); const c = cam(44);
  return { scene: sc, camera: c, update(t) {
    cr.position.set(lerp(-5.0, -0.8, easeOut(range(t, 0.0, 3.2))), 0, 0); cr.wheels.forEach(w => { w.rotation.z = -t * 3; }); lab.scale.setScalar(0.001 + easeOut(range(t, 0.3, 0.7)) * 0.8);
    place(c, [0.0, 2.0, 8.4], [0.5, 1.2, 0.0]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 8. if a power line falls on the car, stay inside until a trained person removes it
function shot8({ makeStage }) {
  const sc = st(makeStage, { sky: 0xb0b8c8 }); const W = sc.W; road(W); const cr = car(); cr.scale.setScalar(1.2); cr.position.set(0, 0, 0); W.add(cr); const pip = makePip(PIP); inCar(W, cr, pip);
  const pl = powerPole(); pl.position.set(-2.8, 0, -1.4); pl.rotation.z = -0.2; W.add(pl); const dr = wire(V(-2.6, 3.6, -1.4), V(0.2, 1.2, 0.0), 0.3, 0x14151c); W.add(dr);
  const sp = sparks(30, { speed: 1.2, spread: 0.8, gravity: -3, life: 0.5, size: 0.05, seed: 5, color: [1, 0.85, 0.3], dir: V(0, 1, 0) }); sp.position.set(0.2, 1.2, 0.0); W.add(sp);
  const lab = spot('WAIT FOR A TRAINED PERSON', '#e8553d', 2.4, 14); lab.position.set(0.0, 3.8, 0.6); lab.scale.setScalar(0.001); sc.add(lab); const c = cam(46);
  return { scene: sc, camera: c, update(t) {
    sp.update((t * 1.0) % 0.8); pip.pose({ lSh: [-0.3, 0, 0.3], rSh: [-0.3, 0, -0.3] }); pip.face({ eye: 1.1, mouth: 0, brow: 0.3, smile: 0.2, look: [-0.6, 0.4], blink: blink(t) });
    lab.scale.setScalar(0.001 + easeOut(range(t, 1.2, 1.6)) * 0.7);
    place(c, [0.0, 2.2, 8.6], [-0.4, 1.8, 0.0]);
    return { exposure: 1.05, bloom: 0.35 };
  } };
}

export const SHOTS = [
  { start: 0.0, end: 2.16, build: shot1 },
  { start: 2.16, end: 4.32, build: shot2 },
  { start: 4.32, end: 7.8, build: shot3 },
  { start: 7.8, end: 15.92, build: shot4 },
  { start: 15.92, end: 19.16, build: shot5 },
  { start: 19.16, end: 22.4, build: shot6 },
  { start: 22.4, end: 26.76, build: shot7 },
  { start: 26.76, end: 32.1, build: shot8 },
];
