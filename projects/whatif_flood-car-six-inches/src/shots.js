import * as THREE from 'three';
import { mat, rbox, at, makePip } from './blocky.js';
import { lerp, smooth, easeOut, easeIn, easeInOut, range, V, cam, place, shake } from './anim.js';
import { walkPose, noSign, sign } from './fire.js';
import { shield } from './water.js';
import { blink, idle, plight, studio, guard, dynSign } from './kit2.js';
import { car, waterPlane, roadStrip, rulerPole, stormClouds } from './props_b3.js';

export const CAPTIONS = [
  [0.00, 'The road ahead'],
  [0.88, 'is flooded'],
  [2.16, 'How deep before'],
  [3.12, 'your car floats'],
  [3.92, 'away?'],
  [4.88, 'Most people think'],
  [5.68, 'a heavy car'],
  [6.40, 'can drive through'],
  [7.04, 'a few inches'],
  [8.40, 'But the National'],
  [9.04, 'Weather Service says'],
  [10.08, 'six inches of fast'],
  [11.36, 'moving water can'],
  [12.28, 'knock over an adult'],
  [13.84, 'and twelve inches'],
  [14.72, 'can wash away'],
  [15.44, 'most cars'],
  [16.80, 'You also can\'t'],
  [17.60, 'see if the road'],
  [18.32, 'collapsed under the water'],
  [20.16, 'Over half of flood'],
  [21.28, 'drownings happen when'],
  [22.24, 'a vehicle is driven'],
  [23.36, 'into floodwater'],
  [24.84, 'So turn around'],
  [26.08, 'don\'t drown'],
  [27.20, 'Take another route', 28.46],
];
export const DURATION = 28.66;
export const FADES = [[8.15, 8.3, 8.4, 8.65]];

const PIP = { shirt: 0x4f74d6, pants: 0x3a3f52 };
const st = (m, o = {}) => { const sc = studio(m, { sky: 0x7f8fa8, floor: 0x6f8a60, wallOn: false, ...o }); return sc; };
const rain = (sc) => { const g = new THREE.Group(); const dm = new THREE.MeshBasicMaterial({ color: 0xcfe6ff, transparent: true, opacity: 0.7, toneMapped: false }); const ds = []; for (let i = 0; i < 70; i++) { const d = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.22, 0.012), dm); d.userData = { x: -5 + (i * 0.71) % 10, z: -3 + (i * 0.37) % 6, ph: (i * 0.173) % 1 }; g.add(d); ds.push(d); } sc.add(g); g.update = (t) => ds.forEach(d => { const f = (t * 1.8 + d.userData.ph) % 1; d.position.set(d.userData.x, 5 - f * 5, d.userData.z); }); return g; };
const flow = (sc, y, n = 16) => { const g = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ color: 0xe6f4ff, transparent: true, opacity: 0.8, toneMapped: false, depthWrite: false }); const ls = []; for (let i = 0; i < n; i++) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.01, 0.03), m); l.userData = { z: -1.8 + (i * 0.47) % 3.6, ph: (i * 0.137) % 1 }; g.add(l); ls.push(l); } sc.add(g); g.update = (t, sp = 1) => ls.forEach(l => { const f = (t * 0.5 * sp + l.userData.ph) % 1; l.position.set(-4 + 8 * f, y, l.userData.z); }); return g; };

// 1. ECU face in the rain, flood behind
function shot1({ makeStage }) {
  const sc = st(makeStage); const rd = roadStrip(20, 3.6); rd.position.set(0, 0, -1.2); sc.add(rd); const w = waterPlane(30, 0.75); w.position.set(0, 0.2, -4); sc.add(w);
  const R = rain(sc); plight(sc, 0xcfe0ff, 3, 8, [0, 2, 2]);
  const pip = makePip(PIP); pip.position.set(0, 0, 0.4); sc.add(pip);
  const c = cam(34);
  return { scene: sc, camera: c, update(t) {
    R.update(t); pip.pose({ torso: [0.03, 0, 0], head: [-0.05, 0, 0.03], lSh: [-0.3, 0, 0.5], rSh: [-0.3, 0, -0.5] });
    pip.face({ eye: 1.35, mouth: 0.2, brow: 0.9, smile: -0.4, look: [0, 0.2], blink: blink(t, 0.4) });
    place(c, [0.0 + shake(t, 1.5, 2)[0], 1.28, lerp(3.3, 2.7, easeOut(range(t, 0, 1.2)))], [0.0, 1.28, 0.4]);
    return { exposure: 1.0, bloom: 0.25 };
  } };
}
// 2. how deep before the car floats? depth pole + car in rising water
function shot2({ makeStage }) {
  const sc = st(makeStage); const rd = roadStrip(20, 3.6); sc.add(rd); const w = waterPlane(30, 0.5); sc.add(w); const cr = car(); cr.position.set(0.3, 0.0, 0); sc.add(cr);
  const pole = rulerPole(1.2); pole.position.set(-1.6, 0, 0.6); sc.add(pole); guard(pole, 'pole');
  const q = sign('?', 0.45, 0.45, { bg: '#ffd028', fg: '#1d1a24', fs: 100 }); q.position.set(0.3, 2.0, 0.2); sc.add(q);
  const R = rain(sc); const c = cam(40);
  return { scene: sc, camera: c, update(t) {
    R.update(t); w.position.y = 0.05 + smooth(range(t, 0.2, 2.4)) * 0.35 + Math.sin(t * 3) * 0.01;
    q.scale.setScalar(0.001 + easeOut(range(t, 0.6, 1.0))); q.position.y = 2.0 + Math.sin(t * 4) * 0.03;
    place(c, [0.2, 1.4, 6.4], [-0.2, 0.7, 0.0]);
    return { exposure: 1.0, bloom: 0.25 };
  } };
}
// 3. a heavy car can drive through a few inches: shallow splash, pip nods
function shot3({ makeStage }) {
  const sc = st(makeStage); const rd = roadStrip(20, 3.6); sc.add(rd); const w = waterPlane(30, 0.45); w.position.y = 0.09; sc.add(w); const cr = car(); sc.add(cr);
  const lab = sign('3 INCHES', 1.2, 0.3, { bg: '#2b9a4a', fg: '#fff', fs: 36 }); lab.position.set(0, 2.0, 0.6); sc.add(lab);
  const pip = makePip(PIP); pip.position.set(-0.7, 0, 2.2); pip.rotation.y = 0.4; sc.add(pip);
  const c = cam(40);
  return { scene: sc, camera: c, update(t) {
    cr.position.set(lerp(-2.0, 2.0, easeInOut(range(t, 0.2, 2.8))), Math.sin(t * 14) * 0.01, 0); cr.wheels.forEach(wh => { wh.rotation.z = -t * 8; });
    const nod = Math.sin(t * 5) * 0.1; pip.pose({ torso: [idle(t), 0, 0], head: [nod, 0, 0], rSh: [-0.5, 0, -0.6], rEl: [-1.2, 0, 0], lSh: [-0.3, 0, 0.3] }); pip.face({ eye: 1.0, mouth: 0, brow: -0.3, smile: 0.9, look: [0.9, 0.2], blink: blink(t) });
    place(c, [0.0, 1.5, 7.0], [0.0, 0.8, 0.5]);
    return { exposure: 1.05, bloom: 0.25 };
  } };
}
// 4. six inches of fast water knocks an adult off their feet
function shot4({ makeStage }) {
  const sc = st(makeStage); const rd = roadStrip(20, 4); sc.add(rd); const w = waterPlane(30, 0.5); w.position.y = 0.15; sc.add(w); const F = flow(sc, 0.17);
  const pip = makePip(PIP); sc.add(pip);
  const pole = rulerPole(0.5); pole.position.set(1.4, 0, 0.6); sc.add(pole);
  const lab = sign('6 INCHES', 1.2, 0.3, { bg: '#e8553d', fg: '#fff', fs: 36 }); lab.position.set(0, 2.2, 0.4); sc.add(lab);
  const c = cam(40);
  return { scene: sc, camera: c, update(t) {
    F.update(t, 2.2); const fall = easeIn(range(t, 1.4, 2.6));
    pip.position.set(Math.sin(t * 10) * 0.03 * (1 - fall) + fall * 1.0, 0.0 - fall * 0.35, 0); pip.rotation.z = -fall * 1.4; pip.rotation.y = 0;
    pip.pose({ torso: [0, 0, 0], lSh: [-0.2, 0, 0.8 + Math.sin(t * 9) * 0.3 * (1 - fall)], rSh: [-0.2, 0, -0.8 - Math.sin(t * 9) * 0.3 * (1 - fall)] }); pip.face({ eye: 1.3, mouth: 0.4, brow: 1, smile: -0.5, look: [0.9, 0.2], blink: 0 });
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.3, 0.7)));
    place(c, [0.0, 1.3, 6.2], [0.3, 0.8, 0.0]);
    return { exposure: 1.0, bloom: 0.25 };
  } };
}
// 5. twelve inches wash away most cars
function shot5({ makeStage }) {
  const sc = st(makeStage); const rd = roadStrip(20, 4); sc.add(rd); const w = waterPlane(30, 0.5); w.position.y = 0.3; sc.add(w); const F = flow(sc, 0.32); const cr = car(); sc.add(cr);
  const lab = sign('12 INCHES', 1.3, 0.3, { bg: '#e8553d', fg: '#fff', fs: 34 }); lab.position.set(0, 2.2, 0.6); sc.add(lab);
  const c = cam(40);
  return { scene: sc, camera: c, update(t) {
    F.update(t, 2.4); const d = easeIn(range(t, 0.4, 2.8));
    cr.position.set(lerp(-0.5, 2.0, d), 0.04 + Math.sin(t * 6) * 0.02 * d, lerp(0, 1.2, d)); cr.rotation.y = -d * 0.9; cr.rotation.z = Math.sin(t * 5) * 0.05 * d;
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.2, 0.6)));
    place(c, [0.0, 1.6, 7.0], [0.3, 0.7, 0.4]);
    return { exposure: 1.0, bloom: 0.25 };
  } };
}
// 6. you can't see if the road collapsed under the water
function shot6({ makeStage }) {
  const sc = st(makeStage); const g1 = at(rbox(6, 0.12, 3.2, mat(0x4a4f5a, 0.9), 0.02), -4.0, 0.0, 0); const g2 = at(rbox(6, 0.12, 3.2, mat(0x4a4f5a, 0.9), 0.02), 4.0, 0.0, 0); sc.add(g1, g2);
  const hole = at(rbox(2.0, 0.02, 3.2, mat(0x14151c, 0.9), 0.01), 0, -0.4, 0); sc.add(hole);
  const w = waterPlane(30, 0.85, 0x7a8f9f); w.position.y = 0.3; sc.add(w);
  const cr = car(); sc.add(cr);
  const lab = sign('HIDDEN HOLE', 1.5, 0.3, { bg: '#1c2230', fg: '#ffd028', fs: 30 }); lab.position.set(0, 2.2, 0.6); lab.scale.setScalar(0.001); sc.add(lab);
  const c = cam(40);
  return { scene: sc, camera: c, update(t) {
    const rev = smooth(range(t, 1.2, 2.2)); w.material.opacity = 0.85 - rev * 0.68;
    cr.position.set(lerp(-3.2, -0.6, easeIn(range(t, 0.2, 3.0))), 0.02, 0); cr.rotation.z = -easeIn(range(t, 2.4, 3.2)) * 0.15;
    lab.scale.setScalar(0.001 + easeOut(range(t, 1.5, 1.9)));
    place(c, [0.0, 2.2, 7.0], [0.0, 0.3, 0.0]);
    return { exposure: 1.0, bloom: 0.25 };
  } };
}
// 7. over half of flood drownings: a pie that fills past half
function shot7({ makeStage }) {
  const sc = st(makeStage, { sky: 0x3a4455 });
  const pie = dynSign(1.7, 1.7, 512, (x, w, h, k = 0) => {
    x.fillStyle = '#20232e'; x.fillRect(0, 0, w, h); x.fillStyle = '#39404f'; x.beginPath(); x.arc(w / 2, h * 0.5, 170, 0, 7); x.fill();
    x.fillStyle = '#e8553d'; x.beginPath(); x.moveTo(w / 2, h * 0.5); x.arc(w / 2, h * 0.5, 170, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2 * 0.53); x.closePath(); x.fill();
    x.fillStyle = '#fff'; x.font = 'bold 40px sans-serif'; x.textAlign = 'center'; x.fillText('FLOOD DROWNINGS', w / 2, 52); x.font = 'bold 36px sans-serif'; x.fillText('OVER HALF: A VEHICLE', w / 2, h - 28);
  }, '#20232e');
  pie.position.set(0, 1.9, 0); sc.add(pie);
  const cr = car(); cr.position.set(0.0, 0, 1.4); cr.scale.setScalar(0.8); cr.rotation.y = 0.3; sc.add(cr);
  let last = -1; const c = cam(40);
  return { scene: sc, camera: c, update(t) {
    const k = Math.round(100 * easeOut(range(t, 0.4, 2.2))) / 100; if (k !== last) { pie.redraw(k); last = k; }
    place(c, [0.0, 2.0, 7.8], [0.0, 1.5, 0.0]);
    return { exposure: 1.05, bloom: 0.3 };
  } };
}
// 8. turn around, don't drown
function shot8({ makeStage }) {
  const sc = st(makeStage, { sky: 0xb9c9d8 }); const rd = roadStrip(20, 4); sc.add(rd); const w = waterPlane(14, 0.7); w.position.set(5.5, 0.15, 0); sc.add(w);
  const cr = car(); sc.add(cr); const ps = sign('ROAD CLOSED', 1.5, 0.3, { bg: '#e8553d', fg: '#fff', fs: 30 }); ps.position.set(0.4, 1.3, 0.8); sc.add(ps);
  const pip = makePip(PIP); pip.position.set(-2.2, 0, 1.6); pip.rotation.y = 0.5; sc.add(pip);
  const ar = sign('TURN AROUND', 1.7, 0.32, { bg: '#2b9a4a', fg: '#fff', fs: 30 }); ar.position.set(-0.2, 2.3, 0.6); ar.scale.setScalar(0.001); sc.add(ar);
  const c = cam(46);
  return { scene: sc, camera: c, update(t) {
    const u = range(t, 0.2, 2.8); const p = easeInOut(u);
    cr.position.set(1.4 - Math.sin(p * Math.PI) * 0.5 - p * 3.4, 0, lerp(0.0, -0.8, Math.sin(p * Math.PI))); cr.rotation.y = lerp(0, Math.PI, smooth(range(u, 0.2, 0.7)));
    cr.wheels.forEach(wh => { wh.rotation.z = -t * 8; });
    pip.pose({ torso: [idle(t), 0, 0], rSh: [-0.5, 0, -0.3 - smooth(range(t, 2.2, 2.6)) * 0.4], rEl: [-1.3 * smooth(range(t, 2.2, 2.6)), 0, 0], lSh: [-0.3, 0, 0.3] }); pip.face({ eye: 1.0, mouth: 0, brow: -0.3, smile: 0.9, look: [0.9, 0], blink: blink(t) });
    ar.scale.setScalar(0.001 + easeOut(range(t, 0.6, 1.0)));
    place(c, [0.0, 1.7, 8.0], [0.2, 0.9, 0.3]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}

export const SHOTS = [
  { start: 0.0, end: 2.16, build: shot1 },
  { start: 2.16, end: 4.88, build: shot2 },
  { start: 4.88, end: 8.4, build: shot3 },
  { start: 8.4, end: 13.84, build: shot4 },
  { start: 13.84, end: 16.8, build: shot5 },
  { start: 16.8, end: 20.16, build: shot6 },
  { start: 20.16, end: 24.84, build: shot7 },
  { start: 24.84, end: 28.66, build: shot8 },
];
