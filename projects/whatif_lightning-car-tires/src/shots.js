import * as THREE from 'three';
import { mat, rbox, at, makePip } from './blocky.js';
import { glowSprite, sparks } from './props.js';
import { lerp, smooth, easeOut, easeIn, easeInOut, range, V, cam, place, shake } from './anim.js';
import { walkPose, noSign, sign } from './fire.js';
import { shield } from './water.js';
import { blink, idle, plight, studio, guard, dynSign } from './kit2.js';
import { car, bolt3, stormClouds, roadStrip } from './props_b3.js';

export const CAPTIONS = [
  [0.00, 'Is a car'],
  [0.72, 'safe in lightning'],
  [1.72, 'because of its'],
  [2.16, 'rubber tires?'],
  [3.44, 'Most people think'],
  [4.20, 'the rubber insulates'],
  [5.28, 'you'],
  [5.92, 'But the National'],
  [6.56, 'Weather Service says'],
  [7.60, 'the metal shell'],
  [8.48, 'of a hard'],
  [9.04, 'topped car protects'],
  [10.24, 'you'],
  [10.72, 'as long as the'],
  [11.48, 'windows are up'],
  [12.52, 'The strike passes'],
  [13.52, 'through the shell'],
  [14.52, 'then through the tires'],
  [15.52, 'to the ground'],
  [16.64, 'Convertibles offer'],
  [17.84, 'no protection'],
  [19.40, 'Inside'],
  [20.12, 'avoid touching the radio'],
  [21.36, 'or ignition'],
  [22.40, 'And stay sheltered'],
  [23.20, 'at least thirty'],
  [24.00, 'minutes after the last'],
  [25.12, 'thunder', 26.06],
];
export const DURATION = 26.26;
export const FADES = [[5.7, 5.85, 5.95, 6.2]];

const PIP = { shirt: 0x4f74d6, pants: 0x3a3f52 };
const st = (m, o = {}) => studio(m, { sky: 0x3a4152, floor: 0x4f6a48, wallOn: false, ...o });
const road = (sc) => { const r = roadStrip(24, 3.6); sc.add(r); };
const flashL = (sc) => plight(sc, 0xdfe8ff, 0, 14, [0, 5, 2]);
const strike = (t, p = 2.2) => (t % p) < 0.25;

// 1. ECU: pip inside a car (cabin framing), storm flashes in the window behind
function shot1({ makeStage }) {
  const sc = st(makeStage); road(sc); const cl = stormClouds(8, 3, [-5, 5, 4, 6, -8, -4]); sc.add(cl); const fl = flashL(sc);
  const pip = makePip(PIP); pip.position.set(0, 0.05, 0.4); sc.add(pip);
  const c = cam(34);
  return { scene: sc, camera: c, update(t) {
    cl.update(t); fl.intensity = strike(t, 1.6) ? 14 : 1.5;
    pip.pose({ torso: [0.03, 0, 0], head: [-0.05, 0, 0.03], lSh: [-0.6, 0, 0.2], rSh: [-0.6, 0, -0.2] });
    pip.face({ eye: 1.3, mouth: 0.2, brow: 0.8, smile: -0.3, look: [0.6, 0.5], blink: blink(t, 0.4) });
    place(c, [0.0, 1.28, lerp(3.3, 2.7, easeOut(range(t, 0, 1.2)))], [0.0, 1.28, 0.4]);
    return { exposure: strike(t, 1.6) ? 1.5 : 1.0, bloom: 0.3 };
  } };
}
// 2. most people: the rubber tires insulate you
function shot2({ makeStage }) {
  const sc = st(makeStage); road(sc); const cr = car(); cr.position.set(0.1, 0, 0); sc.add(cr);
  const pip = makePip(PIP); pip.position.set(-1.5, 0, 1.6); pip.rotation.y = 0.4; sc.add(pip);
  const lab = sign('RUBBER = SAFE?', 1.7, 0.34, { bg: '#ffd028', fg: '#1d1a24', fs: 25 }); lab.position.set(0.1, 2.0, 0.6); lab.scale.setScalar(0.001); sc.add(lab);
  const ring = cr.wheels.map(w => { const r = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.03, 6, 20), new THREE.MeshBasicMaterial({ color: 0xffd028, toneMapped: false })); r.position.copy(w.position); r.position.z += w.position.z > 0 ? 0.1 : -0.1; cr.add(r); return r; });
  const c = cam(40);
  return { scene: sc, camera: c, update(t) {
    ring.forEach((r, i) => { r.visible = Math.sin(t * 6 + i) > -0.3; });
    pip.pose({ torso: [idle(t), 0, 0], head: [Math.sin(t * 5) * 0.1, 0, 0], rSh: [-0.5, 0, -0.5], rEl: [-1.3, 0, 0], lSh: [-0.3, 0, 0.3] }); pip.face({ eye: 1.0, mouth: 0, brow: -0.3, smile: 0.9, look: [0.9, 0], blink: blink(t) });
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.5, 0.9)));
    place(c, [0.0, 1.5, 7.0], [0.0, 0.9, 0.5]);
    return { exposure: 1.0, bloom: 0.3 };
  } };
}
// 3. but the metal shell protects you: a blue cage glows, bolt flows around
function shot3({ makeStage }) {
  const sc = st(makeStage); road(sc); const cr = car(); sc.add(cr); const fl = flashL(sc);
  const cage = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.2, 1.0), new THREE.MeshBasicMaterial({ color: 0x4aa8ff, transparent: true, opacity: 0.0, wireframe: true, toneMapped: false })); cage.position.set(0, 0.6, 0); sc.add(cage);
  const b = bolt3(4); b.position.set(0, 0.9, 0); sc.add(b);
  const pip = makePip(PIP); pip.scale.setScalar(0.5); pip.position.set(-0.1, 0.42, 0.0); sc.add(pip);
  const lab = sign('METAL SHELL', 1.5, 0.34, { bg: '#2b6fd0', fg: '#fff', fs: 30 }); lab.position.set(0.0, 3.0, 0.8); lab.scale.setScalar(0.001); sc.add(lab);
  const c = cam(40);
  return { scene: sc, camera: c, update(t) {
    const hit = (t % 2.4) > 1.0 && (t % 2.4) < 1.25; b.visible = hit; fl.intensity = hit ? 14 : 1.5;
    cage.material.opacity = 0.9 * smooth(range(t, 0.5, 1.2)); cage.rotation.y = 0;
    pip.pose({ torso: [0, 0, 0], lSh: [-0.3, 0, 0.3], rSh: [-0.3, 0, -0.3] }); pip.face({ eye: 1.1, mouth: 0, brow: -0.1, smile: 0.7, look: [0, 0], blink: blink(t) });
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.9, 1.3)));
    place(c, [0.0, 1.6, 6.6], [0.0, 1.3, 0.0]);
    return { exposure: hit ? 1.4 : 1.0, bloom: 0.4 };
  } };
}
// 4. as long as the windows are up
function shot4({ makeStage }) {
  const sc = st(makeStage); road(sc); const cr = car(); cr.scale.setScalar(1.1); sc.add(cr);
  const pip = makePip(PIP); pip.scale.setScalar(0.45); pip.position.set(-0.1, 0.45, 0); sc.add(pip);
  const lab = sign('WINDOWS UP', 1.5, 0.34, { bg: '#2b9a4a', fg: '#fff', fs: 34 }); lab.position.set(0.0, 2.4, 0.8); lab.scale.setScalar(0.001); sc.add(lab);
  const ck = shield(0x2b9a4a); ck.position.set(0.7, 1.9, 0.9); ck.scale.setScalar(0.001); sc.add(ck); guard(ck, 'check');
  const c = cam(40);
  return { scene: sc, camera: c, update(t) {
    pip.pose({ lSh: [-0.3, 0, 0.3], rSh: [-0.3, 0, -0.3] }); pip.face({ eye: 1.0, mouth: 0, smile: 0.8, look: [0, 0], blink: blink(t) });
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.2, 0.6))); ck.scale.setScalar(0.001 + easeOut(range(t, 0.9, 1.3)) * 0.3);
    place(c, [0.0, 1.5, 7.2], [0.0, 1.2, 0.0]);
    return { exposure: 1.0, bloom: 0.3 };
  } };
}
// 5. the strike passes through the shell, then through the tires to the ground
function shot5({ makeStage }) {
  const sc = st(makeStage); road(sc); const cr = car(); sc.add(cr); const fl = flashL(sc);
  const b = bolt3(4); b.position.set(0, 0.9, 0.0); sc.add(b);
  const trail = []; const tm = new THREE.MeshBasicMaterial({ color: 0xfff7a0, toneMapped: false });
  const pts = [[0, 1.0], [-0.6, 0.9], [-0.9, 0.5], [-0.6, 0.05]]; for (let i = 0; i < 24; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 5), tm); d.visible = false; sc.add(d); trail.push(d); }
  const lab = sign('TO THE GROUND', 1.7, 0.34, { bg: '#1c2230', fg: '#ffd028', fs: 26 }); lab.position.set(0.0, 2.6, 0.8); lab.scale.setScalar(0.001); sc.add(lab);
  const c = cam(40);
  return { scene: sc, camera: c, update(t) {
    const k = range(t, 0.3, 2.4); b.visible = (t % 2.0) < 0.3; fl.intensity = b.visible ? 14 : 1.5;
    trail.forEach((d, i) => { const u = k * i / 23; const seg = Math.min(2, Math.floor(u * 3)); const lu = u * 3 - seg; const a = pts[seg], bb = pts[seg + 1]; d.position.set(lerp(a[0], bb[0], lu), lerp(a[1], bb[1], lu), 0.5); d.visible = k > 0.02 && i / 23 <= 1; });
    lab.scale.setScalar(0.001 + easeOut(range(t, 1.8, 2.2)));
    place(c, [0.0, 1.5, 6.4], [0.0, 1.0, 0.0]);
    return { exposure: b.visible ? 1.4 : 1.0, bloom: 0.4 };
  } };
}
// 6. convertibles offer no protection
function shot6({ makeStage }) {
  const sc = st(makeStage); road(sc); const cr = car({ col: 0xffb02e, convertible: true }); sc.add(cr); const fl = flashL(sc);
  const b = bolt3(4); b.position.set(0.2, 0.95, 0.0); sc.add(b);
  const ns = noSign(); ns.position.set(0.0, 2.3, 0.8); ns.scale.setScalar(0.001); sc.add(ns); guard(ns, 'no');
  const pip = makePip(PIP); pip.scale.setScalar(0.5); pip.position.set(-0.4, 0.42, 0); sc.add(pip);
  const c = cam(40);
  return { scene: sc, camera: c, update(t) {
    const hit = (t % 1.6) > 0.8 && (t % 1.6) < 1.05; b.visible = hit; fl.intensity = hit ? 14 : 1.5;
    pip.pose({ lSh: [-0.8, 0, 0.7], rSh: [-0.8, 0, -0.7] }); pip.face({ eye: 1.4, mouth: 0.4, brow: 1, smile: -0.6, look: [0, 0.6] });
    ns.scale.setScalar(0.001 + easeOut(range(t, 0.4, 0.8)) * 0.8);
    place(c, [0.0, 1.5, 6.6], [0.0, 1.0, 0.0]);
    return { exposure: hit ? 1.4 : 1.0, bloom: 0.35 };
  } };
}
// 7. inside, avoid touching the radio or ignition
function shot7({ makeStage }) {
  const sc = st(makeStage, { sky: 0x28303f }); const dash = at(rbox(2.4, 0.5, 0.6, mat(0x39404f, 0.6), 0.06), 0, 0.9, -0.2); sc.add(dash);
  const radio = at(rbox(0.5, 0.16, 0.06, mat(0x1d1a24, 0.4), 0.02), 0.5, 0.95, 0.12); sc.add(radio); sc.add(at(rbox(0.3, 0.02, 0.01, new THREE.MeshBasicMaterial({ color: 0x8dffb0, toneMapped: false }), 0.005), 0.5, 0.97, 0.16));
  const ign = at(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 14), mat(0xc9ced8, 0.3, { metalness: 0.5 })), -0.4, 0.95, 0.12); ign.rotation.x = Math.PI / 2; sc.add(ign);
  const n1 = new THREE.Group(); const n2 = new THREE.Group(); [n1, n2].forEach(n => { const ns = noSign(); ns.scale.setScalar(0.3); n.add(ns); sc.add(n); n.visible = false; });
  n1.position.set(0.5, 1.4, 0.3); n2.position.set(-0.4, 1.4, 0.3);
  const pip = makePip(PIP); pip.scale.setScalar(0.7); pip.position.set(0.0, 0, 0.9); sc.add(pip);
  const c = cam(40);
  return { scene: sc, camera: c, update(t) {
    pip.pose({ torso: [idle(t), 0, 0], lSh: [-0.2, 0, 0.5], rSh: [-0.2, 0, -0.5] }); pip.face({ eye: 1.1, mouth: 0, brow: 0.3, smile: 0.1, look: [0, -0.3], blink: blink(t) });
    n1.visible = t > 0.6; n2.visible = t > 1.4; const sc1 = easeOut(range(t, 0.6, 0.9)), sc2 = easeOut(range(t, 1.4, 1.7)); n1.scale.setScalar(0.001 + sc1); n2.scale.setScalar(0.001 + sc2);
    place(c, [0.0, 1.5, 4.0], [0.0, 1.1, 0.0]);
    return { exposure: 1.0, bloom: 0.25 };
  } };
}
// 8. stay sheltered 30 minutes after the last thunder
function shot8({ makeStage }) {
  const sc = st(makeStage, { sky: 0x7f93b8 }); road(sc); const cr = car(); sc.add(cr); const cl = stormClouds(6, 3, [-6, -3, 4, 6, -8, -4]); sc.add(cl);
  const clock = dynSign(1.7, 0.9, 512, (x, w, h, m = 0) => { x.fillStyle = '#20232e'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = 'bold 36px sans-serif'; x.textAlign = 'center'; x.fillText('AFTER THE LAST THUNDER', w / 2, 52); x.fillStyle = '#ffd028'; x.font = 'bold 110px sans-serif'; x.fillText(String(m) + ' MIN', w / 2, 190); x.fillStyle = '#39404f'; x.fillRect(50, 230, w - 100, 28); x.fillStyle = '#3dbb5e'; x.fillRect(50, 230, (w - 100) * m / 30, 28); }, '#20232e');
  clock.position.set(0, 2.5, 0.3); sc.add(clock);
  const pip = makePip(PIP); pip.scale.setScalar(0.5); pip.position.set(-0.1, 0.42, 0); sc.add(pip);
  let last = -1; const c = cam(40);
  return { scene: sc, camera: c, update(t) {
    const m = Math.round(30 * smooth(range(t, 0.3, 3.0))); if (m !== last) { clock.redraw(m); last = m; }
    cl.update(t); cl.position.x = -t * 0.3;
    pip.pose({ lSh: [-0.3, 0, 0.3], rSh: [-0.3, 0, -0.3] }); pip.face({ eye: 1.0, mouth: 0, brow: -0.2, smile: lerp(0.1, 0.9, smooth(range(t, 2.5, 3.4))), look: [0, 0.2], blink: blink(t) });
    place(c, [0.0, 1.8, 7.0], [0.0, 1.6, 0.0]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}

export const SHOTS = [
  { start: 0.0, end: 3.44, build: shot1 },
  { start: 3.44, end: 5.92, build: shot2 },
  { start: 5.92, end: 10.72, build: shot3 },
  { start: 10.72, end: 12.52, build: shot4 },
  { start: 12.52, end: 16.64, build: shot5 },
  { start: 16.64, end: 19.4, build: shot6 },
  { start: 19.4, end: 22.4, build: shot7 },
  { start: 22.4, end: 26.26, build: shot8 },
];
