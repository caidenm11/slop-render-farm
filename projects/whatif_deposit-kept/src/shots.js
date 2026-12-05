import * as THREE from 'three';
import { mat, rbox, at, makePip } from './blocky.js';
import { glowSprite } from './props.js';
import { lerp, smooth, easeOut, easeIn, easeInOut, range, V, cam, place, shake } from './anim.js';
import { walkPose, noSign, sign } from './fire.js';
import { shield, envelope } from './water.js';
import { blink, idle, plight, studio, guard, dynSign } from './kit2.js';
import { moneyBag, landlord, calendar, timeline, paper, desk, counter } from './props_dep.js';

export const CAPTIONS = [
  [0.00, 'Your landlord keeps'],
  [1.16, 'your whole deposit'],
  [2.64, 'Can they actually'],
  [3.44, 'do that?'],
  [4.32, 'Most people think'],
  [5.36, 'once it\'s gone'],
  [6.40, 'it\'s gone'],
  [7.52, 'But in British'],
  [8.04, 'Columbia'],
  [8.84, 'a landlord has'],
  [9.72, 'fifteen days to return'],
  [11.16, 'it or apply'],
  [11.92, 'to keep it'],
  [12.91, 'The clock starts'],
  [13.64, 'when your tenancy'],
  [14.40, 'ends or they'],
  [15.44, 'get your forwarding'],
  [16.16, 'address in writing'],
  [17.36, 'whichever is later'],
  [18.72, 'If they do'],
  [19.20, 'neither'],
  [19.92, 'they usually owe'],
  [20.72, 'you double'],
  [21.88, 'So give your'],
  [22.60, 'forwarding address'],
  [23.28, 'in writing'],
  [24.03, 'and keep a copy'],
  [25.24, 'If they miss'],
  [25.68, 'the deadline'],
  [26.68, 'apply to the Residential'],
  [27.84, 'Tenancy Branch', 29.18],
];
export const DURATION = 29.38;
export const FADES = [[7.25, 7.4, 7.5, 7.75]];

const PIP = { shirt: 0x4f74d6, pants: 0x3a3f52 };
const st = (m, o) => studio(m, { sky: 0xbfd6f2, ...o });

// 1. ECU face; the landlord grins behind with the deposit bag
function shot1({ makeStage }) {
  const sc = st(makeStage);
  const pip = makePip(PIP); pip.position.set(0, 0, 0.4); sc.add(pip);
  const ll = landlord(); ll.position.set(0.5, 0, 0.0); ll.rotation.y = -0.5; sc.add(ll);
  const c = cam(34);
  return { scene: sc, camera: c, update(t) {
    pip.pose({ torso: [0.03, 0, 0], head: [-0.05, 0.25, 0.03], lSh: [-0.3, 0, 0.5], rSh: [-0.3, 0, -0.5] });
    pip.face({ eye: 1.4, mouth: 0.25, brow: 0.9, smile: -0.5, look: [0.9, 0.4], blink: 0 });
    ll.pose({ torso: [idle(t), 0, 0], rSh: [-0.2, 0, -0.3], lSh: [-0.2, 0, 0.3], head: [0, 0.5, 0] }); ll.face({ eye: 0.9, mouth: 0, brow: -0.7, smile: 0.9, look: [-0.6, 0], blink: blink(t) });
    const k = easeOut(range(t, 0, 1.2));
    place(c, [0.1 + shake(t, 1.5, 2)[0], 1.3, lerp(3.2, 2.7, k)], [0.1, 1.3, 0.4]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 2. can they actually do that? the landlord strolls off with the bag
function shot2({ makeStage }) {
  const sc = st(makeStage);
  const pip = makePip(PIP); pip.position.set(-0.7, 0, 0.5); pip.rotation.y = 0.4; sc.add(pip);
  const ll = landlord(); sc.add(ll); const bag = moneyBag(); sc.add(bag);
  const q = sign('?', 0.4, 0.4, { bg: '#ffd028', fg: '#1d1a24', fs: 90 }); q.position.set(-0.1, 2.1, 0.5); sc.add(q);
  const c = cam(40);
  return { scene: sc, camera: c, update(t) {
    const u = easeInOut(range(t, 0.2, 1.7)); ll.position.set(lerp(0.4, 1.8, u), 0, lerp(0.3, -0.8, u)); ll.rotation.y = 1.2;
    ll.pose({ ...walkPose(t * 7, 0.4 * (1 - range(t, 1.5, 1.7)), 0.2), rSh: [-0.6, 0, -0.3] }); ll.face({ eye: 0.9, mouth: 0, brow: -0.6, smile: 0.9, look: [0.6, 0], blink: blink(t) });
    bag.position.set(ll.position.x - 0.28, 0.5, ll.position.z + 0.1); bag.scale.setScalar(0.6);
    pip.pose({ torso: [idle(t), 0, 0], lSh: [-0.3, 0, 0.3], rSh: [-0.9, 0, -0.5], rEl: [-1.7, 0, 0], head: [0, 0.3, 0.15] }); pip.face({ eye: 1.2, mouth: 0.15, brow: 0.9, smile: -0.4, look: [0.9, 0.2], blink: blink(t) });
    q.scale.setScalar(0.001 + easeOut(range(t, 0.4, 0.8))); q.position.y = 2.1 + Math.sin(t * 4) * 0.03; q.position.x = -0.1;
    place(c, [0.5, 1.4, 6.2], [0.4, 1.0, 0.0]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 3. most people think once it's gone, it's gone: the bag floats away, pip waves
function shot3({ makeStage }) {
  const sc = st(makeStage, { sky: 0xf0c890 });
  const pip = makePip(PIP); pip.position.set(-0.3, 0, 0.6); pip.rotation.y = 0.5; sc.add(pip);
  const bag = moneyBag(); sc.add(bag); guard(bag, 'bag');
  const gone = sign('GONE', 0.9, 0.3, { bg: '#e8553d', fg: '#fff', fs: 70 }); gone.position.set(0.2, 2.2, 0.6); gone.scale.setScalar(0.001); sc.add(gone);
  const c = cam(40);
  return { scene: sc, camera: c, update(t) {
    const f = easeIn(range(t, 0.1, 2.6)); bag.position.set(lerp(0.3, 1.2, f), lerp(1.3, 2.0, f), lerp(0.0, -1.4, f)); bag.scale.setScalar(1.0 - f * 0.6); bag.rotation.z = Math.sin(t * 3) * 0.2;
    const w = Math.sin(t * 7) * 0.3;
    pip.pose({ torso: [idle(t), 0, 0], rSh: [-0.2, 0, -2.5 + w], rEl: [-0.3, 0, 0], lSh: [-0.3, 0, 0.3], head: [0, 0.3, 0.1] }); pip.face({ eye: 1.1, mouth: 0, brow: 0.5, smile: -0.2, look: [0.9, 0.5], blink: blink(t) });
    gone.scale.setScalar(0.001 + easeOut(range(t, 1.2, 1.6)));
    place(c, [0.3, 1.5, lerp(6.4, 5.8, easeInOut(range(t, 0, 3.2)))], [0.3, 1.2, 0.0]);
    return { exposure: 1.15, bloom: 0.3 };
  } };
}
// 4. but in BC the landlord has 15 days: a calendar races from day 1 to 15
function shot4({ makeStage }) {
  const sc = st(makeStage);
  const cal = calendar(); cal.position.set(0, 1.7, 0.2); cal.scale.setScalar(1.0); sc.add(cal);
  const tag = sign('BRITISH COLUMBIA', 1.5, 0.3, { bg: '#1c2230', fg: '#ffd028', fs: 24 }); tag.position.set(0, 2.75, 0.2); sc.add(tag);
  const pip = makePip(PIP); pip.position.set(-0.9, 0, 0.9); pip.rotation.y = 0.5; sc.add(pip);
  const ll = landlord(); ll.position.set(0.9, 0, 0.9); ll.rotation.y = -0.5; sc.add(ll);
  let last = 0; const c = cam(40);
  return { scene: sc, camera: c, update(t) {
    const d = 1 + Math.min(14, Math.floor(range(t, 0.9, 4.2) * 15)); if (d !== last) { cal.redraw(d); last = d; }
    cal.rotation.z = Math.sin(t * 2) * 0.02;
    pip.pose({ torso: [idle(t), 0, 0], lSh: [-0.3, 0, 0.3], rSh: [-0.3, 0, -0.3] }); pip.face({ eye: 1.1, mouth: 0, brow: 0.2, smile: 0.2, look: [0.5, 0.9], blink: blink(t) });
    ll.pose({ torso: [idle(t), 0, 0], lSh: [-0.3, 0, 0.3], rSh: [-0.3, 0, -0.3] }); ll.face({ eye: 1.0, mouth: 0, brow: 0.6, smile: -0.3, look: [-0.5, 0.9], blink: blink(t, 1) });
    place(c, [0, 1.8, lerp(7.6, 6.8, easeInOut(range(t, 0, 5.4)))], [0, 1.6, 0.2]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 5. the clock starts at the LATER of tenancy end / written forwarding address
function shot5({ makeStage }) {
  const sc = st(makeStage);
  const tl = timeline(); tl.position.set(0, 1.9, 0.2); tl.scale.setScalar(1.12); sc.add(tl);
  const pip = makePip(PIP); pip.position.set(0.1, 0, 1.0); sc.add(pip);
  let last = '';
  const c = cam(40);
  return { scene: sc, camera: c, update(t) {
    const a = t > 0.5 ? 1 : 0, b = t > 2.2 ? 1 : 0, f = t > 3.8 ? 1 : 0; const k = '' + a + b + f; if (k !== last) { tl.redraw(a, b, f); last = k; }
    pip.pose({ torso: [idle(t), 0, 0], lSh: [-0.3, 0, 0.3], rSh: [-1.6 * smooth(range(t, 3.8, 4.2)), 0, -0.3] }); pip.face({ eye: 1.1, mouth: 0, brow: 0.0, smile: 0.4, look: [0, 0.9], blink: blink(t) });
    place(c, [0, 1.8, lerp(7.2, 6.4, easeInOut(range(t, 0, 5.8)))], [0, 1.7, 0.2]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 6. if they do neither, they usually owe you double
function shot6({ makeStage }) {
  const sc = st(makeStage);
  const ll = landlord(); ll.position.set(0.9, 0, 0.2); ll.rotation.y = -0.6; sc.add(ll);
  const pip = makePip(PIP); pip.position.set(-0.5, 0, 0.5); pip.rotation.y = 0.5; sc.add(pip);
  const b1 = moneyBag(); sc.add(b1); const b2 = moneyBag(); sc.add(b2); guard(b1, 'bag1'); guard(b2, 'bag2');
  const x2 = sign('x2', 0.8, 0.5, { bg: '#2b9a4a', fg: '#fff', fs: 130 }); x2.position.set(-0.2, 2.3, 0.5); x2.scale.setScalar(0.001); sc.add(x2);
  const c = cam(40);
  return { scene: sc, camera: c, update(t) {
    const u = easeInOut(range(t, 0.2, 1.5)), d = easeOut(range(t, 0.9, 1.5));
    b1.position.set(lerp(0.4, -0.55, u), lerp(0.9, 0.95, u), 0.35); b1.scale.setScalar(0.8);
    b2.position.set(lerp(0.4, -0.2, u), lerp(0.9, 0.9, u), lerp(0.3, 0.55, d)); b2.visible = t > 0.9; b2.scale.setScalar(0.8 * d + 0.001);
    ll.pose({ torso: [idle(t), 0, 0], rSh: [-1.4, 0, -0.2], lSh: [-0.2, 0, 0.3] }); ll.face({ eye: 1.0, mouth: 0.2, brow: 0.5, smile: -0.5, look: [-0.5, 0], blink: blink(t) });
    pip.pose({ torso: [idle(t), 0, 0], lSh: [-1.0, 0, 0.3], rSh: [-1.0, 0, -0.3], lEl: [-0.4, 0, 0], rEl: [-0.4, 0, 0] }); pip.face({ eye: 1.2, mouth: 0.3, brow: -0.2, smile: 0.9, look: [0.8, 0.2], blink: 0 });
    x2.scale.setScalar(0.001 + easeOut(range(t, 1.3, 1.7)));
    place(c, [0, 1.5, 6.6], [0.0, 1.1, 0.2]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 7. give your forwarding address in writing, and keep a copy
function shot7({ makeStage }) {
  const sc = st(makeStage);
  const dk = desk(); dk.position.set(0, 0, 0); sc.add(dk);
  const pip = makePip(PIP); pip.position.set(0, 0, 0.8); pip.rotation.y = Math.PI; sc.add(pip);
  const p1 = paper(); p1.position.set(-0.3, 0.82, 0); p1.rotation.x = -Math.PI / 2; sc.add(p1);
  const p2 = paper(0xfff6c9); p2.position.set(0.5, 0.82, 0); p2.rotation.x = -Math.PI / 2; p2.visible = false; sc.add(p2);
  const beam = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.04), new THREE.MeshBasicMaterial({ color: 0x4aa8ff, transparent: true, opacity: 0.8, toneMapped: false })); beam.rotation.x = -Math.PI / 2; beam.position.set(0.1, 0.9, 0); sc.add(beam);
  const ck = shield(0x2b9a4a); ck.position.set(0.9, 1.6, 0.3); ck.scale.setScalar(0.001); sc.add(ck);
  const c = cam(40);
  return { scene: sc, camera: c, update(t) {
    const wr = Math.sin(t * 12) * 0.1;
    pip.pose({ torso: [0.2, 0, 0], head: [0.3, 0, 0], rSh: [-1.0, 0, -0.2 + wr], rEl: [-0.9, 0, 0], lSh: [-0.9, 0, 0.2], lEl: [-0.8, 0, 0] }); pip.face({ eye: 1.0, mouth: 0, brow: -0.2, smile: 0.4, look: [0, -0.8], blink: blink(t) });
    const cp = easeOut(range(t, 1.5, 2.3)); p2.visible = t > 1.5; p2.position.x = lerp(-0.3, 0.5, cp);
    beam.visible = t > 1.4 && t < 2.2; beam.position.x = lerp(-0.3, 0.5, range(t, 1.4, 2.2)); beam.position.z = 0;
    ck.scale.setScalar(0.001 + easeOut(range(t, 2.5, 2.9)) * 0.8);
    place(c, [0.0, 1.9, lerp(3.6, 3.0, easeInOut(range(t, 0, 3.2)))], [0.1, 0.8, 0.0]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 8. if they miss it, apply to the tenancy branch (generic counter, no logos)
function shot8({ makeStage }) {
  const sc = st(makeStage, { wall: 0xdfe6f2 });
  const ct = counter(); ct.position.set(0.5, 0, -0.5); sc.add(ct);
  const sg = sign('TENANCY BRANCH', 1.6, 0.3, { bg: '#1c2230', fg: '#fff', fs: 32 }); sg.position.set(0.5, 2.4, -1.0); sc.add(sg);
  const clerk = makePip({ shirt: 0x2b9a4a, pants: 0x3a3f52, hair: 0x2a1a14 }); clerk.position.set(0.5, 0, -1.2); sc.add(clerk);
  const pip = makePip(PIP); pip.position.set(-0.7, 0, 0.6); pip.rotation.y = Math.PI * 0.75 + 0.0; sc.add(pip);
  const form = paper(); form.scale.setScalar(0.8); sc.add(form);
  const ap = sign('APPLY', 0.8, 0.3, { bg: '#2b9a4a', fg: '#fff', fs: 70 }); ap.position.set(-0.05, 1.95, 0.2); ap.scale.setScalar(0.001); sc.add(ap);
  const c = cam(42);
  return { scene: sc, camera: c, update(t) {
    const h = smooth(range(t, 0.3, 1.3));
    pip.rotation.y = 0.9; pip.pose({ torso: [idle(t), 0, 0], rSh: [-1.4 * h, 0.2, -0.2], rEl: [-0.3, 0, 0], lSh: [-0.2, 0, 0.3] }); pip.face({ eye: 1.0, mouth: 0, brow: -0.2, smile: 0.5, look: [0.9, 0], blink: blink(t) });
    form.position.set(lerp(-0.6, 0.2, h), 1.0, lerp(0.5, -0.1, h)); form.rotation.x = -0.3; form.rotation.y = 0.4;
    clerk.pose({ torso: [idle(t), 0, 0], lSh: [-0.2, 0, 0.3], rSh: [-0.2 - 1.0 * h, 0, -0.3] }); clerk.face({ eye: 1.0, mouth: 0, brow: -0.1, smile: 0.7, look: [-0.5, -0.2], blink: blink(t, 1) });
    ap.scale.setScalar(0.001 + easeOut(range(t, 1.4, 1.8)) * 0.75);
    place(c, [0.2, 1.5, lerp(6.4, 5.4, easeInOut(range(t, 0, 3.6)))], [0.2, 1.2, -0.3]);
    return { exposure: 1.15, bloom: 0.3 };
  } };
}

export const SHOTS = [
  { start: 0.0, end: 2.64, build: shot1 },
  { start: 2.64, end: 4.32, build: shot2 },
  { start: 4.32, end: 7.52, build: shot3 },
  { start: 7.52, end: 12.91, build: shot4 },
  { start: 12.91, end: 18.72, build: shot5 },
  { start: 18.72, end: 21.88, build: shot6 },
  { start: 21.88, end: 25.24, build: shot7 },
  { start: 25.24, end: 29.38, build: shot8 },
];
