import * as THREE from 'three';
import { mat, rbox, at, makePip } from './blocky.js';
import { glowSprite } from './props.js';
import { lerp, smooth, easeOut, easeIn, easeInOut, range, V, cam, place, shake } from './anim.js';
import { walkPose, noSign, sign, smoke } from './fire.js';
import { shield } from './water.js';
import { blink, idle, plight, studio, guard, dynSign } from './kit2.js';
import { car, flameWallRow, spark3 } from './props_b3.js';
import { houseFront } from './props_co.js';

export const CAPTIONS = [
  [0.00, 'A wildfire evacuation'],
  [1.52, 'level just changed'],
  [2.60, 'to GO'],
  [3.60, 'Do you have'],
  [4.00, 'time to pack?'],
  [5.20, 'Most people think'],
  [5.92, 'it goes Ready'],
  [7.12, 'then Set'],
  [8.00, 'then Go'],
  [9.04, 'They\'re wrong'],
  [10.08, 'Officials warn you'],
  [11.12, 'may not get'],
  [11.76, 'a Set warning'],
  [12.68, 'before Go'],
  [13.92, 'Ready means build'],
  [15.12, 'your go kit'],
  [15.76, 'now'],
  [16.64, 'Set means expect'],
  [17.84, 'to leave on short'],
  [18.64, 'notice'],
  [19.60, 'Go means leave'],
  [20.64, 'immediately and follow'],
  [22.00, 'officials\' directions'],
  [23.44, 'And if you'],
  [23.84, 'feel unsafe'],
  [24.96, 'don\'t wait for an'],
  [25.68, 'order', 26.54],
];
export const DURATION = 26.74;
export const FADES = [[8.85, 9.0, 9.1, 9.35]];

const PIP = { shirt: 0x4f74d6, pants: 0x3a3f52 };
const st = (m, o = {}) => studio(m, { sky: 0xc98a4a, floor: 0x7a6a4a, wallOn: false, ...o });
const levelSign = (txt, col) => dynSign(1.7, 0.7, 512, (x, w, h, on = 1) => { x.fillStyle = on ? col : '#5a1a14'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = 'bold ' + Math.min(100, Math.floor(450 / (txt.length * 0.6))) + 'px sans-serif'; x.textAlign = 'center'; x.fillText(txt, w / 2, h * 0.66); }, col);

// 1. FRAME 1: a wall of flames behind a house, GO sign flashing red, embers rising
function shot1({ makeStage }) {
  const sc = st(makeStage); const fw = flameWallRow(16, 13); fw.position.set(0, 0, -5); fw.scale.setScalar(1.6); sc.add(fw);
  const sm = smoke(10, [-5, 5, 3, 7, -8, -5], 3, { op: 0.55, cols: [0x3a3742, 0x55515e], r: [1.0, 1.8] }); sc.add(sm);
  const sp = spark3(50); sp.position.z = -3; sc.add(sp); plight(sc, 0xff6a2a, 8, 14, [0, 2, -2]);
  const hs = houseFront(); hs.scale.setScalar(0.7); hs.position.set(0, 0, -1.5); hs.setDoor(0); sc.add(hs);
  const go = levelSign('LEVEL 3: GO', '#e8553d'); go.position.set(0, 4.7, 0.5); go.scale.setScalar(1.3); sc.add(go);
  let on = -1; const c = cam(46);
  return { scene: sc, camera: c, update(t) {
    fw.update(t, 1); sm.update(t, 1.5); sp.update(t); const o = Math.sin(t * 12) > 0 ? 1 : 0; if (o !== on) { go.redraw(o); on = o; }
    place(c, [0.0 + shake(t, 2, 1)[0], 2.4, lerp(10.5, 8.5, easeOut(range(t, 0, 3.4)))], [0.0, 2.8, -2.0]);
    return { exposure: 1.0, bloom: 0.5 };
  } };
}
// 2. do you have time to pack? frantic with a suitcase
function shot2({ makeStage }) {
  const sc = st(makeStage); const sm = smoke(6, [-4, 4, 2, 5, -7, -5], 5, { op: 0.45, cols: [0x3a3742, 0x55515e], r: [1.0, 1.6] }); sc.add(sm); plight(sc, 0xff6a2a, 5, 10, [0, 2, 1]);
  const pip = makePip(PIP); pip.position.set(0, 0, 0.5); sc.add(pip);
  const bag = at(rbox(0.5, 0.36, 0.2, mat(0xe8553d, 0.6), 0.05), 0, 0, 0); pip.j.rEl.add(bag); bag.position.set(0, -0.35, 0.1);
  const c = cam(40);
  return { scene: sc, camera: c, update(t) {
    sm.update(t, 1.4); const pk = Math.sin(t * 8) * 0.15;
    pip.pose({ torso: [0.1, 0, pk * 0.3], head: [0, pk, 0], lSh: [-0.9 + pk, 0, 0.6], rSh: [-0.6, 0, -0.3], rEl: [-0.6, 0, 0] }); pip.face({ eye: 1.5, mouth: 0.5, brow: 1, smile: -0.6, look: [0.8, 0.3], blink: 0 });
    place(c, [0.0, 1.5, lerp(5.2, 4.4, easeInOut(range(t, 0, 1.6)))], [0.0, 1.1, 0.4]);
    return { exposure: 1.05, bloom: 0.4 };
  } };
}
// 3. most people think: Ready, then Set, then Go (three steps appear in order)
function shot3({ makeStage }) {
  const sc = st(makeStage, { sky: 0x8fa6c0, floor: 0x7a8f60 });
  const steps = [['READY', '#2b9a4a', -0.8, 0.0], ['SET', '#d9a21a', 0.0, 0.5], ['GO', '#e8553d', 0.8, 1.0]].map(([tx, col, x, y]) => { const b = at(rbox(1.3, 0.3 + y, 1.0, mat(0x39404f, 0.7), 0.04), x, (0.3 + y) / 2, 0); sc.add(b); const sg = sign(tx, 1.2, 0.34, { bg: col, fg: '#fff', fs: 44 }); sg.position.set(x, 1.7 + y, 0.2); sg.scale.setScalar(0.001); sc.add(sg); return sg; });
  const pip = makePip(PIP); sc.add(pip); const c = cam(44);
  return { scene: sc, camera: c, update(t) {
    const T = [0.7, 1.9, 2.8]; steps.forEach((s, i) => s.scale.setScalar(0.001 + easeOut(range(t, T[i], T[i] + 0.3)) * 0.65));
    const k = smooth(range(t, 0.6, 3.0)); pip.position.set(lerp(-0.8, 0.8, k), lerp(0.3, 1.0, k) + Math.abs(Math.sin(t * 6)) * 0.05, 0.5); pip.rotation.y = 0;
    pip.pose({ ...walkPose(t * 7, 0.4, 0.3) }); pip.face({ eye: 1.0, mouth: 0, brow: -0.2, smile: 0.7, look: [0.5, 0.2], blink: blink(t) });
    place(c, [0.0, 1.8, 7.4], [0.0, 1.2, 0.0]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 4. they're wrong: Ready jumps straight to GO, SET is skipped
function shot4({ makeStage }) {
  const sc = st(makeStage, { sky: 0x8a5a4a, floor: 0x6a5a40 }); plight(sc, 0xff6a2a, 4, 10, [0, 2, 1]);
  const mk = (tx, col, x) => { const sg = sign(tx, 1.2, 0.34, { bg: col, fg: '#fff', fs: 44 }); sg.position.set(x, 2.2, 0); sc.add(sg); return sg; };
  const r = mk('READY', '#2b9a4a', -0.8), s = mk('SET', '#5a6272', 0), g = mk('GO', '#e8553d', 0.8); [r, g, s].forEach(o => o.scale.setScalar(0.7));
  const ar = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.7, 3), new THREE.MeshBasicMaterial({ color: 0xffd028, toneMapped: false })); ar.rotation.z = -Math.PI / 2; sc.add(ar);
  const lab = sign('MAY SKIP SET', 1.9, 0.34, { bg: '#1c2230', fg: '#ffd028', fs: 22 }); lab.position.set(0, 3.3, 0); lab.scale.setScalar(0.001); sc.add(lab);
  const fw = flameWallRow(10, 9); fw.position.set(0, 0, -4); fw.scale.setScalar(1.0); sc.add(fw);
  const c = cam(40);
  return { scene: sc, camera: c, update(t) {
    const k = easeInOut(range(t, 0.4, 1.6)); ar.position.set(lerp(-0.8, 0.8, k), 2.2 + Math.sin(k * Math.PI) * 0.9, 0.3);
    s.scale.setScalar(0.7 - smooth(range(t, 1.2, 1.8)) * 0.3); lab.scale.setScalar(0.001 + easeOut(range(t, 1.7, 2.1)) * 0.85); fw.update(t, 1);
    place(c, [0.0, 2.3, 9.0], [0.0, 2.2, 0.0]);
    return { exposure: 1.0, bloom: 0.4 };
  } };
}
// 5. Ready: build your go kit now
function shot5({ makeStage }) {
  const sc = st(makeStage, { sky: 0x8fa6c0, floor: 0xc7a47c }); const pip = makePip(PIP); pip.position.set(-0.5, 0, 0.6); pip.rotation.y = 0.5; sc.add(pip);
  const kit = at(rbox(0.7, 0.5, 0.4, mat(0xe8553d, 0.6), 0.06), 0.7, 0.25, 0.4); sc.add(kit);
  const lab = levelSign('READY', '#2b9a4a'); lab.position.set(0, 2.5, 0.2); lab.scale.setScalar(0.9); sc.add(lab);
  const c = cam(40);
  return { scene: sc, camera: c, update(t) {
    const p = Math.sin(t * 3); pip.pose({ torso: [0.2, 0, 0], head: [0.1, 0.3, 0], rSh: [-1.2 + p * 0.1, 0, -0.1], lSh: [-1.0, 0, 0.2] }); pip.face({ eye: 1.0, mouth: 0, brow: -0.2, smile: 0.6, look: [0.9, -0.5], blink: blink(t) });
    kit.scale.setScalar(1 + Math.max(0, Math.sin(t * 4)) * 0.03);
    place(c, [0.0, 1.5, 6.2], [0.1, 1.2, 0.4]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 6. Set: expect to leave on short notice (keys and bag by the car)
function shot6({ makeStage }) {
  const sc = st(makeStage, { sky: 0xb08a6a, floor: 0x7a8f60 }); const cr = car(); cr.position.set(1.0, 0, 0); sc.add(cr);
  const pip = makePip(PIP); pip.position.set(-1.0, 0, 0.8); pip.rotation.y = 0.5; sc.add(pip);
  const lab = levelSign('SET', '#d9a21a'); lab.position.set(0, 2.5, 0.2); lab.scale.setScalar(0.9); sc.add(lab);
  const c = cam(42);
  return { scene: sc, camera: c, update(t) {
    pip.pose({ torso: [idle(t), 0, 0], rSh: [-1.3, 0, -0.2], rEl: [-0.4, 0, 0], lSh: [-0.3, 0, 0.3] }); pip.face({ eye: 1.2, mouth: 0, brow: 0.5, smile: 0, look: [0.9, 0.1], blink: blink(t) });
    place(c, [0.0, 1.6, 7.0], [0.0, 1.0, 0.4]);
    return { exposure: 1.05, bloom: 0.3 };
  } };
}
// 7. Go: leave immediately, smoke behind
function shot7({ makeStage }) {
  const sc = st(makeStage, { sky: 0xb0603a }); const cr = car({ col: 0x3d8bff }); sc.add(cr); const sm = smoke(8, [-6, 2, 1, 5, -6, -3], 7, { op: 0.5, cols: [0x3a3742, 0x55515e], r: [1.0, 1.6] }); sc.add(sm);
  const lab = levelSign('GO', '#e8553d'); lab.position.set(-0.2, 2.4, 0.2); lab.scale.setScalar(0.8); sc.add(lab);
  const c = cam(42);
  return { scene: sc, camera: c, update(t) {
    sm.update(t, 1.2); const d = easeIn(range(t, 0.6, 3.0)); cr.position.set(lerp(-0.6, 8.0, d), 0, 0.2); cr.wheels.forEach(w => { w.rotation.z = -t * 12; });
    place(c, [0.0, 1.6, 8.0], [0.0, 1.2, 0.0]);
    return { exposure: 1.0, bloom: 0.4 };
  } };
}
// 8. feel unsafe? don't wait for an order
function shot8({ makeStage }) {
  const sc = st(makeStage, { sky: 0xa8643c }); const sm = smoke(7, [-4, 4, 1, 4, -6, -3], 9, { op: 0.5, cols: [0x3a3742, 0x55515e], r: [1.0, 1.6] }); sc.add(sm);
  const pip = makePip(PIP); sc.add(pip); const ns = noSign(); ns.position.set(0.0, 2.2, 0.2); ns.scale.setScalar(0.001); sc.add(ns); guard(ns, 'no');
  const lab = sign('WAITING FOR ORDER', 2.0, 0.32, { bg: '#1c2230', fg: '#fff', fs: 19 }); lab.position.set(-0.4, 3.2, 0.2); lab.scale.setScalar(0.001); sc.add(lab);
  const c = cam(42);
  return { scene: sc, camera: c, update(t) {
    sm.update(t, 1.3); const go = smooth(range(t, 1.6, 2.2)); pip.position.set(lerp(-0.3, -3.0, go), 0, 0.6); pip.rotation.y = lerp(0, -1.2, go);
    pip.pose({ ...walkPose(t * 9, 0.45 * go, 0.4), head: [0, 0.3 * (1 - go), 0] }); pip.face({ eye: 1.3, mouth: 0.1, brow: 0.9, smile: -0.4, look: [0.6, 0.4], blink: 0 });
    ns.scale.setScalar(0.001 + easeOut(range(t, 0.6, 1.0)) * 0.6); lab.scale.setScalar(0.001 + easeOut(range(t, 0.4, 0.8)) * 0.75);
    place(c, [0.0, 1.6, 7.0], [-0.4, 1.4, 0.0]);
    return { exposure: 1.0, bloom: 0.4 };
  } };
}

export const SHOTS = [
  { start: 0.0, end: 3.6, build: shot1 },
  { start: 3.6, end: 5.2, build: shot2 },
  { start: 5.2, end: 9.04, build: shot3 },
  { start: 9.04, end: 13.92, build: shot4 },
  { start: 13.92, end: 16.64, build: shot5 },
  { start: 16.64, end: 19.6, build: shot6 },
  { start: 19.6, end: 23.44, build: shot7 },
  { start: 23.44, end: 26.74, build: shot8 },
];
