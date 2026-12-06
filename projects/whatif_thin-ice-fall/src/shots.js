import * as THREE from 'three';
import { mat, rbox, at, makePip } from './blocky.js';
import { glowSprite } from './props.js';
import { lerp, smooth, easeOut, easeIn, easeInOut, range, V, cam, place, shake } from './anim.js';
import { walkPose, noSign, sign } from './fire.js';
import { shield, phone } from './water.js';
import { blink, idle, plight, studio, guard, dynSign } from './kit2.js';
import { icePlate } from './props_b3.js';

export const CAPTIONS = [
  [0.00, 'You fall'],
  [0.48, 'through the ice'],
  [1.76, 'Do you try'],
  [2.16, 'to climb straight'],
  [2.96, 'out?'],
  [3.76, 'Most people think'],
  [4.52, 'you just haul'],
  [5.12, 'yourself up'],
  [6.40, 'Not quite'],
  [7.60, 'Minnesota\'s DNR says'],
  [9.44, 'try not to panic'],
  [10.68, 'and keep your'],
  [11.32, 'winter clothes on'],
  [12.64, 'Turn toward where'],
  [13.36, 'you came from'],
  [14.40, 'put your arms'],
  [15.08, 'on the unbroken'],
  [15.84, 'ice'],
  [16.44, 'and kick your'],
  [17.12, 'feet to work'],
  [17.76, 'your way out'],
  [18.80, 'Then lie flat'],
  [20.16, 'and roll away'],
  [20.88, 'from the hole'],
  [22.00, 'If someone else'],
  [22.64, 'falls in'],
  [23.56, 'call 911'],
  [24.68, 'and reach or throw'],
  [26.48, 'Don\'t go out'],
  [27.20, 'on the ice', 28.38],
];
export const DURATION = 28.58;
export const FADES = [[6.15, 6.3, 6.4, 6.65]];

const COAT = { shirt: 0xe8812a, pants: 0x3a3f52 };
const st = (m, o = {}) => { const sc = studio(m, { sky: 0xc9dcec, floor: 0xeef4fa, wallOn: false, ...o }); return sc; };
const splash = (n = 14) => { const g = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ color: 0xcfeaff, toneMapped: false }); g.items = []; for (let i = 0; i < n; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.05, 0.1), m); s.userData = { a: i / n * 6.28, v: 0.8 + (i % 4) * 0.35 }; s.visible = false; g.add(s); g.items.push(s); } g.fire = (k) => g.items.forEach(s => { const u = s.userData; s.visible = k > 0 && k < 1; s.position.set(Math.cos(u.a) * k * 1.4, Math.sin(k * Math.PI) * u.v, Math.sin(u.a) * k * 1.4); s.rotation.set(k * 8, k * 5, 0); }); return g; };
function inHole(p, y = -0.55) { p.position.y = y; }

// 1. FRAME 1: cracks race outward, the ice gives way, shards fly, the hiker drops in (motion from 0.1 s)
function shot1({ makeStage }) {
  const sc = st(makeStage); const ice = icePlate(0.65); ice.position.y = 0.03; sc.add(ice); const cover = new THREE.Mesh(new THREE.CircleGeometry(0.7, 28), new THREE.MeshStandardMaterial({ color: 0xd9ecf8, roughness: 0.25 })); cover.rotation.x = -Math.PI / 2; cover.position.y = 0.002; sc.add(cover);
  const pip = makePip(COAT); sc.add(pip); const sp = splash(); sp.position.y = 0.1; sc.add(sp);
  const c = cam(40);
  return { scene: sc, camera: c, update(t) {
    ice.setCracks(easeOut(range(t, 0.05, 0.6))); const br = t > 0.65; cover.visible = !br;
    const d = easeIn(range(t, 0.62, 1.0)); pip.position.set(0, -0.65 * d, 0); pip.rotation.z = Math.sin(t * 40) * 0.03 * (1 - d);
    pip.pose({ torso: [0, 0, 0], lSh: [-0.2, 0, 0.6 + d * 1.6], rSh: [-0.2, 0, -0.6 - d * 1.6] }); pip.face({ eye: 1.5, mouth: 0.6, brow: 1, smile: -0.6, look: [0, 0.2], blink: 0 });
    sp.fire(range(t, 0.65, 1.5)); sc.userData.sky.visible = true;
    place(c, [0.0 + shake(t, 3, 2)[0], 1.5, lerp(5.2, 4.6, easeOut(range(t, 0, 1.2)))], [0.0, 0.7, 0.0]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 2. do you try to climb straight out?
function shot2({ makeStage }) {
  const sc = st(makeStage); const ice = icePlate(0.65); ice.position.y = 0.03; ice.setCracks(1); sc.add(ice); const pip = makePip(COAT); inHole(pip); sc.add(pip);
  const q = sign('?', 0.5, 0.5, { bg: '#ffd028', fg: '#1d1a24', fs: 110 }); q.position.set(0.0, 1.72, 0.0); q.scale.setScalar(0.001); sc.add(q);
  const c = cam(40);
  return { scene: sc, camera: c, update(t) {
    pip.pose({ torso: [0, 0, 0], lSh: [-0.4, 0, 1.9], rSh: [-0.4, 0, -1.9] }); pip.face({ eye: 1.3, mouth: 0.2, brow: 0.8, smile: -0.4, look: [0, 0.4], blink: blink(t) });
    q.scale.setScalar(0.001 + easeOut(range(t, 0.4, 0.8)) * 0.6); q.position.y = 2.2 + Math.sin(t * 4) * 0.03;
    place(c, [0.0, 1.6, 5.4], [0.0, 0.8, 0.0]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 3. most people think you just haul yourself up: pulling straight up, not quite
function shot3({ makeStage }) {
  const sc = st(makeStage); const ice = icePlate(0.65); ice.position.y = 0.03; ice.setCracks(1); sc.add(ice); const pip = makePip(COAT); sc.add(pip);
  const ar = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.6, 3), new THREE.MeshBasicMaterial({ color: 0xe8553d, toneMapped: false })); ar.position.set(0.9, 1.4, 0); sc.add(ar);
  const nq = sign('NOT QUITE', 1.4, 0.34, { bg: '#e8553d', fg: '#fff', fs: 30 }); nq.position.set(0.0, 2.03, 0.0); nq.scale.setScalar(0.001); sc.add(nq);
  const c = cam(40);
  return { scene: sc, camera: c, update(t) {
    const pull = Math.abs(Math.sin(t * 2.5)); pip.position.y = -0.55 + pull * 0.25; pip.pose({ torso: [0.05, 0, 0], lSh: [-1.2, 0, 1.5 - pull * 0.5], rSh: [-1.2, 0, -1.5 + pull * 0.5] }); pip.face({ eye: 1.2, mouth: 0.3, brow: 0.6, smile: -0.3, look: [0, 0.2], blink: 0 });
    ar.position.y = 1.3 + pull * 0.4; nq.scale.setScalar(0.001 + easeOut(range(t, 2.6, 3.0)) * 0.68);
    place(c, [0.0, 1.5, 5.6], [0.0, 0.8, 0.0]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 4. try not to panic
function shot4({ makeStage }) {
  const sc = st(makeStage); const ice = icePlate(0.65); ice.position.y = 0.03; ice.setCracks(1); sc.add(ice); const pip = makePip(COAT); inHole(pip); sc.add(pip);
  const lab = sign("DON'T PANIC", 1.6, 0.34, { bg: '#2b6fd0', fg: '#fff', fs: 30 }); lab.position.set(0.0, 1.79, 0.0); lab.scale.setScalar(0.001); sc.add(lab);
  const c = cam(40);
  return { scene: sc, camera: c, update(t) {
    const b = Math.sin(t * 2) * 0.03; pip.pose({ torso: [b, 0, 0], lSh: [-0.5, 0, 1.2], rSh: [-0.5, 0, -1.2] }); pip.face({ eye: 1.0, mouth: 0.05, brow: 0.0, smile: 0.1, look: [0, 0.1], blink: blink(t) });
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.4, 0.8)) * 0.68);
    place(c, [0.0, 1.5, 5.2], [0.0, 0.9, 0.0]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 5. keep your winter clothes on
function shot5({ makeStage }) {
  const sc = st(makeStage); const ice = icePlate(0.65); ice.position.y = 0.03; ice.setCracks(1); sc.add(ice); const pip = makePip({ ...COAT, coat: 0xe8812a }); inHole(pip, -0.5); sc.add(pip);
  const lab = sign('KEEP CLOTHES ON', 1.7, 0.34, { bg: '#e8812a', fg: '#fff', fs: 24 }); lab.position.set(0.0, 1.79, 0.0); lab.scale.setScalar(0.001); sc.add(lab);
  const c = cam(38);
  return { scene: sc, camera: c, update(t) {
    pip.pose({ torso: [0, 0, 0], lSh: [-0.5, 0, 1.2], rSh: [-0.5, 0, -1.2] }); pip.face({ eye: 1.0, mouth: 0, brow: 0, smile: 0.3, look: [0, 0.1], blink: blink(t) });
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.3, 0.7)) * 0.64);
    place(c, [0.0, 1.4, 4.4], [0.0, 0.9, 0.0]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 6. turn toward where you came from (footprints lead away)
function shot6({ makeStage }) {
  const sc = st(makeStage); const ice = icePlate(0.65); ice.position.y = 0.03; ice.setCracks(1); sc.add(ice); const pip = makePip(COAT); inHole(pip); sc.add(pip);
  const fp = Array.from({ length: 8 }, (_, i) => { const f = rbox(0.14, 0.01, 0.26, mat(0x9fb8cc, 0.9), 0.02); f.position.set(2.0 + i * 0.7, 0.006, 0.0 + (i % 2 ? 0.14 : -0.14)); sc.add(f); return f; });
  const lab = sign('FACE YOUR TRACKS', 1.9, 0.34, { bg: '#2b6fd0', fg: '#fff', fs: 22 }); lab.position.set(1.2, 1.79, 0.0); lab.scale.setScalar(0.001); sc.add(lab);
  const c = cam(44);
  return { scene: sc, camera: c, update(t) {
    const r = smooth(range(t, 0.2, 1.2)); pip.rotation.y = lerp(0.0, Math.PI / 2, r);
    pip.pose({ torso: [0, 0, 0], lSh: [-0.5, 0, 1.2], rSh: [-0.5, 0, -1.2] }); pip.face({ eye: 1.0, mouth: 0, brow: 0, smile: 0.2, look: [0.5, 0.1], blink: blink(t) });
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.9, 1.3)) * 0.6);
    place(c, [1.4, 1.6, 6.4], [1.4, 0.7, 0.0]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 7. put your arms on the unbroken ice
function shot7({ makeStage }) {
  const sc = st(makeStage); const ice = icePlate(0.65); ice.position.y = 0.03; ice.setCracks(1); sc.add(ice); const pip = makePip(COAT); pip.rotation.y = Math.PI / 2; inHole(pip, -0.62); sc.add(pip);
  const lab = sign('ARMS ON THE ICE', 1.7, 0.34, { bg: '#2b6fd0', fg: '#fff', fs: 22 }); lab.position.set(0.7, 1.56, 0.0); lab.scale.setScalar(0.001); sc.add(lab);
  const c = cam(40);
  return { scene: sc, camera: c, update(t) {
    const a = smooth(range(t, 0.2, 0.9)); pip.pose({ torso: [0.25 * a, 0, 0], lSh: [-1.5 * a, 0, 0.3], rSh: [-1.5 * a, 0, -0.3], lEl: [0.0, 0, 0], rEl: [0.0, 0, 0] }); pip.face({ eye: 1.0, mouth: 0, brow: -0.1, smile: 0.1, look: [0.8, -0.2], blink: blink(t) });
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.8, 1.2)) * 0.64);
    place(c, [0.5, 1.2, 5.6], [0.8, 0.5, 0.0]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 8. kick your feet to work your way out (pip lies out flat onto the ice)
function shot8({ makeStage }) {
  const sc = st(makeStage); const ice = icePlate(0.65); ice.position.y = 0.03; ice.setCracks(1); sc.add(ice); const pip = makePip(COAT); sc.add(pip); const sp = splash(10); sc.add(sp);
  const lab = sign('KICK AND SLIDE OUT', 1.9, 0.34, { bg: '#2b6fd0', fg: '#fff', fs: 20 }); lab.position.set(0.9, 1.56, 0.0); lab.scale.setScalar(0.001); sc.add(lab);
  const c = cam(40);
  return { scene: sc, camera: c, update(t) {
    const m = easeInOut(range(t, 0.2, 2.0)); pip.position.set(lerp(0.0, 1.5, m), lerp(-0.2, 0.18, m), 0); pip.rotation.y = 0;
    pip.pose({ lie: 1, bodyY: 0.06, lSh: [-2.0, 0, 0.2], rSh: [-2.0, 0, -0.2], lHip: [Math.sin(t * 14) * 0.5, 0, 0], rHip: [-Math.sin(t * 14) * 0.5, 0, 0] }); pip.face({ eye: 1.0, mouth: 0, brow: -0.1, smile: 0.1, look: [0.8, 0], blink: blink(t) });
    sp.position.set(-0.2, 0.05, 0); sp.fire(((t * 1.2) % 1));
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.5, 0.9)) * 0.64);
    place(c, [0.6, 1.4, 6.0], [0.8, 0.5, 0.0]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 9. lie flat and roll away from the hole
function shot9({ makeStage }) {
  const sc = st(makeStage); const ice = icePlate(0.65); ice.position.y = 0.03; ice.setCracks(1); sc.add(ice); const pip = makePip(COAT); sc.add(pip);
  const ar = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.6, 3), new THREE.MeshBasicMaterial({ color: 0x2b9a4a, toneMapped: false })); ar.rotation.z = -Math.PI / 2; sc.add(ar);
  const lab = sign('ROLL AWAY', 1.2, 0.34, { bg: '#2b9a4a', fg: '#fff', fs: 36 }); lab.position.set(0.0, 1.56, 0.0); lab.scale.setScalar(0.001); sc.add(lab);
  const c = cam(40);
  return { scene: sc, camera: c, update(t) {
    const m = easeInOut(range(t, 0.3, 2.8)); pip.position.set(lerp(1.4, 0.4, 0.0), 0.2, lerp(0.0, 2.2, m)); pip.position.x = 1.5; pip.rotation.x = m * Math.PI * 3.0; pip.rotation.y = Math.PI / 2;
    pip.pose({ lie: 1, bodyY: 0.06, lSh: [0, 0, 0.2], rSh: [0, 0, -0.2] }); pip.face({ eye: 1.0, mouth: 0, brow: 0, smile: 0.4, look: [0, 0], blink: blink(t) });
    ar.position.set(1.5, 0.7, lerp(0.5, 2.6, m));
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.5, 0.9)) * 0.64); lab.position.x = 0.8;
    place(c, [0.8, 2.2, 6.2], [1.0, 0.4, 1.0]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 10. if someone else falls in: call 911, reach or throw, don't go out on the ice
function shot10({ makeStage }) {
  const sc = st(makeStage); const ice = icePlate(0.65, 20); ice.position.set(0, 0.03, -4.0); ice.setCracks(1); sc.add(ice);
  const vic = makePip(COAT); vic.position.set(0, -0.55, -4.0); vic.scale.setScalar(1.0); sc.add(vic);
  const by = makePip({ shirt: 0x2b9a4a, pants: 0x3a3f52, hair: 0x2a1a14 }); by.position.set(0.0, 0, 3.4); by.rotation.y = Math.PI; sc.add(by);
  const ph = phone(); ph.position.set(0, -0.3, 0.06); ph.rotation.set(0, 0.2, 0.15); by.j.rEl.add(ph);
  const rope = Array.from({ length: 24 }, () => { const s = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 5), mat(0xd9a21a, 0.7)); s.visible = false; sc.add(s); return s; });
  const l1 = sign('CALL 911', 1.2, 0.34, { bg: '#d93a2b', fg: '#fff', fs: 36 }); l1.position.set(0.6, 2.11, 3.0); l1.scale.setScalar(0.001); sc.add(l1);
  const l2 = sign('REACH OR THROW', 1.6, 0.34, { bg: '#2b9a4a', fg: '#fff', fs: 24 }); l2.position.set(0.4, 2.11, 3.0); l2.scale.setScalar(0.001); sc.add(l2);
  const ns = noSign(); ns.position.set(0.6, 1.6, 0.2); ns.scale.setScalar(0.001); sc.add(ns); guard(ns, 'no');
  const l3 = sign('STAY OFF THE ICE', 1.9, 0.3, { bg: '#1c2230', fg: '#ffd028', fs: 22 }); l3.position.set(0.9, 2.2, -1.0); l3.scale.setScalar(0.001); sc.add(l3);
  const c = cam(44);
  return { scene: sc, camera: c, update(t) {
    const up = smooth(range(t, 0.0, 0.4)) * (t < 2.4 ? 1 : 1 - smooth(range(t, 2.4, 2.8)));
    by.pose({ torso: [idle(t), 0, 0], rSh: [-1.1 * up - 0.0, -0.2, -1.0 * up], rEl: [-2.1 * up, 0, 0], lSh: [-1.0 * smooth(range(t, 2.8, 3.3)), 0, 0.3], lEl: [-0.3, 0, 0] }); by.face({ eye: 1.1, mouth: t < 2.4 ? 0.1 + Math.max(0, Math.sin(t * 9)) * 0.2 : 0, brow: 0.4, smile: 0, look: [0, 0.2], blink: blink(t) });
    l1.scale.setScalar(t < 2.4 ? 0.001 + easeOut(range(t, 0.4, 0.8)) * 0.8 : 0.001); l2.scale.setScalar(t >= 2.6 ? 0.001 + easeOut(range(t, 2.6, 3.0)) * 0.8 : 0.001);
    const rg = easeOut(range(t, 3.2, 4.2)); rope.forEach((s, i) => { const u = i / 23; s.visible = rg > 0.01 && u <= rg; s.position.set(0.3, 1.0 - Math.sin(u * Math.PI) * -0.3 + 0.1 - u * 0.9, lerp(3.2, -3.7, u)); });
    ns.scale.setScalar(0.001 + easeOut(range(t, 4.3, 4.7)) * 0.5); l3.scale.setScalar(0.001 + easeOut(range(t, 4.3, 4.7)) * 0.6);
    vic.pose({ torso: [0, 0, 0], lSh: [-0.5, 0, 1.2], rSh: [-0.5, 0, -1.2] }); vic.face({ eye: 1.0, mouth: 0, brow: 0.3, smile: 0, look: [0, 0.3], blink: blink(t) });
    place(c, [1.2, 2.6, 9.0], [0.0, 1.0, -0.4]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}

export const SHOTS = [
  { start: 0.0, end: 1.76, build: shot1 },
  { start: 1.76, end: 3.76, build: shot2 },
  { start: 3.76, end: 7.6, build: shot3 },
  { start: 7.6, end: 10.68, build: shot4 },
  { start: 10.68, end: 12.64, build: shot5 },
  { start: 12.64, end: 14.4, build: shot6 },
  { start: 14.4, end: 16.44, build: shot7 },
  { start: 16.44, end: 18.8, build: shot8 },
  { start: 18.8, end: 22.0, build: shot9 },
  { start: 22.0, end: 28.58, build: shot10 },
];
