import * as THREE from 'three';
import { mat, rbox, at, makePip } from './blocky.js';
import { lerp, smooth, easeOut, easeIn, easeInOut, range, V, cam, place, shake } from './anim.js';
import { walkPose, noSign, sign } from './fire.js';
import { blink, idle, plight, studio, guard, dynSign } from './kit2.js';
import { sea, lane, tower, buoy, umbrella } from './props_rip.js';

export const CAPTIONS = [
  [0.00, 'You\'re caught'],
  [0.80, 'in a rip current'],
  [1.84, 'Do you swim'],
  [2.56, 'straight back'],
  [3.24, 'to shore?'],
  [4.24, 'Most people swim'],
  [5.20, 'hard against it'],
  [6.48, 'But a rip'],
  [6.96, 'current is a channel'],
  [8.00, 'of water flowing'],
  [9.04, 'away from the beach'],
  [10.52, 'and it can'],
  [10.88, 'move faster than'],
  [11.72, 'an Olympic swimmer'],
  [13.28, 'Fighting it just'],
  [14.16, 'tires you out'],
  [15.60, 'Stay calm and float'],
  [17.44, 'because rip currents'],
  [18.40, 'don\'t pull you'],
  [19.04, 'under'],
  [19.84, 'Then swim parallel'],
  [21.16, 'to the shore'],
  [21.92, 'until you escape'],
  [22.72, 'its pull'],
  [23.48, 'and angle back'],
  [24.32, 'toward the beach'],
  [25.52, 'If you can\'t'],
  [26.56, 'face the shore'],
  [27.80, 'call out'],
  [28.56, 'and wave for help', 30.06],
];
export const DURATION = 30.26;
export const FADES = [[6.2, 6.35, 6.45, 6.7]];

const PIP = { shirt: 0x4f74d6, pants: 0x3a3f52 };
function beach(makeStage, o = {}) {
  const sc = makeStage({ shadowSize: 8, sunDir: [-3, 9, 5], sun: 1.6 });
  sc.userData.ground.visible = false;
  const u = sc.userData.sky.material.uniforms; u.top.value.set(0x4aa4f0); u.mid.value.set(0x8cc8f8); u.horizon.value.set(0xd8eefc); u.floorC.value.set(0x3da8e8);
  const sea_ = sea({ wy: o.wy ?? 0.7 }); sc.add(sea_);
  plight(sc, 0xfff2d6, 5, 16, [0, 3, 3]);
  return { sc, sea: sea_ };
}
// a swimmer in the water: pip stands on the sea floor
const wade = (sc, x, z) => { const p = makePip(PIP); p.position.set(x, 0.0, z); sc.add(p); return p; };
const topdown = (c, x, z, h = 13) => place(c, [x, h, z + 2.2], [x, 0, z]);

// 1. ECU face in the water, panicked
function shot1({ makeStage }) {
  const B = beach(makeStage); const pip = wade(B.sc, 0, 0.2); pip.position.y = -0.1;
  const c = cam(34);
  return { scene: B.sc, camera: c, update(t) {
    B.sea.update(t);
    const bob = Math.sin(t * 3) * 0.04;
    pip.position.y = -0.2 + bob; pip.pose({ torso: [0.03, 0, 0], head: [-0.1, 0, Math.sin(t * 5) * 0.05], lSh: [-0.3, 0, 2.2], rSh: [-0.3, 0, -2.2], lEl: [-0.4, 0, 0], rEl: [-0.4, 0, 0] });
    pip.face({ eye: 1.5, mouth: 0.5, brow: 1, smile: -0.6, look: [0, 0.4], blink: 0 });
    place(c, [0, 1.15 + bob, lerp(3.1, 2.6, easeOut(range(t, 0, 1.0)))], [0, 1.15, 0.2]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 2. swim straight back to shore? (beach arrow vs the rip pulling out)
function shot2({ makeStage }) {
  const B = beach(makeStage); const pip = wade(B.sc, 0, -2.5); pip.position.y = -0.1;
  const ln = lane(); ln.position.set(0, 0, -1.0); B.sc.add(ln);
  const um = umbrella(); um.position.set(-3, 0, 3); B.sc.add(um);
  const q = sign('?', 0.5, 0.5, { bg: '#ffd028', fg: '#1d1a24', fs: 110 }); q.position.set(0.0, 2.2, 0.5); B.sc.add(q);
  const ar = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.9, 3), new THREE.MeshBasicMaterial({ color: 0x2b9a4a, toneMapped: false })); ar.rotation.x = Math.PI / 2; ar.position.set(0, 1.2, -1.2); B.sc.add(ar);
  const c = cam(44);
  return { scene: B.sc, camera: c, update(t) {
    B.sea.update(t); ln.update(t);
    pip.position.set(0, -0.2 + Math.sin(t * 3) * 0.04, lerp(-2.5, -3.2, easeInOut(range(t, 0, 2.4))));
    pip.rotation.y = 0; pip.pose({ torso: [idle(t), 0, 0], lSh: [-0.3, 0, 1.2], rSh: [-0.3, 0, -1.2] }); pip.face({ eye: 1.2, mouth: 0.1, brow: 0.8, smile: -0.3, look: [0, 0.2], blink: blink(t) });
    ar.position.z = -1.5 + Math.sin(t * 4) * 0.2;
    q.scale.setScalar(0.001 + easeOut(range(t, 0.5, 0.9))); q.position.y = 2.2 + Math.sin(t * 4) * 0.03;
    place(c, [1.4, 2.6, 6.2], [0.0, 0.8, -2.0]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 3. swimming hard against it, getting nowhere: streaks rush past out to sea
function shot3({ makeStage }) {
  const B = beach(makeStage); const pip = wade(B.sc, 0, -2.0);
  const ln = lane(); ln.position.set(0, 0, -0.5); B.sc.add(ln);
  const sp = sign('GOING NOWHERE', 1.7, 0.3, { bg: '#e8553d', fg: '#fff', fs: 25 }); sp.position.set(0, 2.0, -1.4); sp.scale.setScalar(0.001); B.sc.add(sp);
  const c = cam(42);
  return { scene: B.sc, camera: c, update(t) {
    B.sea.update(t * 2); ln.update(t, 2.2);
    pip.position.y = -0.2 + Math.sin(t * 6) * 0.03; pip.position.z = -2.0 - t * 0.12; pip.rotation.y = 0;
    const s = Math.sin(t * 10);
    pip.pose({ torso: [0.35, 0, 0], head: [-0.2, 0, 0], lSh: [-1.8 + s * 0.8, 0, 0.2], rSh: [-1.8 - s * 0.8, 0, -0.2] }); pip.face({ eye: 1.2, mouth: 0.4, brow: 0.8, smile: -0.5, look: [0, 0.2], blink: 0 });
    sp.scale.setScalar(0.001 + easeOut(range(t, 0.8, 1.2)));
    place(c, [0.0, 1.5, 4.6], [0.0, 0.9, -2.2]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 4. but a rip current is a channel flowing away from the beach (top-down map)
function shot4({ makeStage }) {
  const B = beach(makeStage); const ln = lane(1.8, 10); ln.position.set(0, 0, 0); B.sc.add(ln);
  const pip = wade(B.sc, 0, -4.0); pip.position.y = 0.5; pip.scale.setScalar(1.6);
  const lab = sign('RIP CURRENT', 1.6, 0.35, { bg: '#e8553d', fg: '#fff', fs: 34 }); lab.rotation.x = -1.2; lab.position.set(0, 1.0, -7.5); B.sc.add(lab);
  const um = [[-4, 3], [3.5, 4], [-2, 5]].map(([x, z], i) => { const u = umbrella(i ? 0x3d8bff : 0xffb02e); u.position.set(x, 0, z); B.sc.add(u); return u; });
  const c = cam(44);
  return { scene: B.sc, camera: c, update(t) {
    B.sea.update(t, 0.72, -9, -0.4); ln.update(t, 1.0);
    pip.position.set(0, 0.5, -3.4 - t * 0.5); pip.pose({ lSh: [-0.3, 0, 2.0], rSh: [-0.3, 0, -2.0] }); pip.face({ eye: 1.2, mouth: 0.2, brow: 0.8, smile: -0.4 });
    place(c, [0, 13.5 - range(t, 0, 4) * 1.0, 5.0], [0, 0, -3.0]);
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.8, 1.2)));
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 5. faster than an Olympic swimmer: the swimmer loses to the current
function shot5({ makeStage }) {
  const B = beach(makeStage); const ln = lane(2.2, 10); ln.position.set(0, 0, 0); B.sc.add(ln);
  const sw = makePip({ shirt: 0xffd028, pants: 0xffd028, hair: 0x14151c }); sw.position.set(0, 0.0, -3.0); B.sc.add(sw);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.27, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xe8553d, 0.5)); cap.position.set(0, 0.47, 0); sw.j.head.add(cap);
  const lab = dynSign(1.8, 0.62, 640, (x, w, h) => { x.fillStyle = '#1c2230'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffd028'; x.font = 'bold 66px sans-serif'; x.textAlign = 'center'; x.fillText('FASTER THAN AN', w / 2, 110); x.fillText('OLYMPIC SWIMMER', w / 2, 200); }, '#1c2230'); lab.position.set(0, 2.3, -2.0); lab.scale.setScalar(0.001); B.sc.add(lab);
  const c = cam(42);
  return { scene: B.sc, camera: c, update(t) {
    B.sea.update(t * 2); ln.update(t, 2.4);
    const s = Math.sin(t * 12); sw.position.set(0, -0.2, -3.0 - t * 0.55); sw.rotation.y = 0;
    sw.pose({ torso: [0.5, 0, 0], head: [-0.3, 0, 0], lSh: [-2.0 + s, 0, 0.2], rSh: [-2.0 - s, 0, -0.2] }); sw.face({ eye: 1.0, mouth: 0.3, brow: 0.5, smile: -0.2, look: [0, 0.3] });
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.5, 0.9)));
    place(c, [0.0, 1.8, 4.4], [0.0, 1.0, -3.4]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 6. fighting it just tires you out
function shot6({ makeStage }) {
  const B = beach(makeStage); const pip = wade(B.sc, 0, -1.0); pip.position.y = -0.2;
  const bar = dynSign(1.5, 0.5, 512, (x, w, h, k = 1) => { x.fillStyle = '#20232e'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = 'bold 34px sans-serif'; x.textAlign = 'center'; x.fillText('ENERGY', w / 2, 50); x.fillStyle = '#39404f'; x.fillRect(40, 80, w - 80, 70); x.fillStyle = k > 0.4 ? '#3dbb5e' : '#e8553d'; x.fillRect(40, 80, (w - 80) * k, 70); }, '#20232e');
  bar.position.set(0, 2.2, -0.4); bar.scale.setScalar(0.8); B.sc.add(bar);
  let last = -1; const c = cam(40);
  return { scene: B.sc, camera: c, update(t) {
    B.sea.update(t);
    const k = Math.round(100 * (1 - easeIn(range(t, 0, 2.2)) * 0.95)) / 100; if (k !== last) { bar.redraw(k); last = k; }
    const tired = smooth(range(t, 0.4, 1.8));
    pip.position.y = -0.2 - tired * 0.15 + Math.sin(t * 3) * 0.03;
    pip.pose({ torso: [0.1 + tired * 0.35, 0, 0], head: [0.1 + tired * 0.4, 0, 0], lSh: [-0.5 + tired * 0.5, 0, 0.8 - tired * 0.4], rSh: [-0.5 + tired * 0.5, 0, -0.8 + tired * 0.4] });
    pip.face({ eye: lerp(1.3, 0.8, tired), mouth: 0.4 - tired * 0.2, brow: lerp(0.9, 0.3, tired), smile: -0.5, look: [0, -0.3], blink: tired > 0.6 ? 0.5 : 0 });
    place(c, [0.0, 1.5, 5.8], [0.0, 1.2, -0.6]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 7. stay calm and float: the current carries you out, not under
function shot7({ makeStage }) {
  const B = beach(makeStage); const pip = makePip(PIP); B.sc.add(pip);
  const ln = lane(2.0, 10); ln.position.set(0, 0, -0.5); B.sc.add(ln);
  const lab = sign('OUT, NOT UNDER', 1.8, 0.35, { bg: '#2b9a4a', fg: '#fff', fs: 26 }); lab.position.set(0, 1.9, -2.0); lab.scale.setScalar(0.001); B.sc.add(lab);
  const c = cam(40);
  return { scene: B.sc, camera: c, update(t) {
    B.sea.update(t); ln.update(t, 0.8);
    pip.position.set(0, 0.55 + Math.sin(t * 1.4) * 0.04, -2.0 - t * 0.25); pip.rotation.set(0, 0, 0);
    pip.pose({ lie: 1, bodyY: 0.0, lSh: [0, 0, 0.6], rSh: [0, 0, -0.6] }); pip.face({ eye: 1.0, mouth: 0, brow: -0.3, smile: 0.7, look: [0, 0.3], blink: blink(t) });
    lab.scale.setScalar(0.001 + easeOut(range(t, 2.0, 2.4)) * 0.75);
    place(c, [1.8, 1.5, 3.4], [0.0, 0.7, -2.6]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 8. swim parallel to shore until free, then angle back (top-down path)
function shot8({ makeStage }) {
  const B = beach(makeStage); const ln = lane(1.8, 10); ln.position.set(0, 0, 0); B.sc.add(ln);
  const pip = wade(B.sc, 0, -4.0); pip.position.y = 0.5; pip.scale.setScalar(1.6); pip.pose({ lSh: [-0.5, 0, 0.7], rSh: [-0.5, 0, -0.7] }); pip.face({ eye: 1.0, smile: 0.6 });
  const trail = []; const tm = new THREE.MeshBasicMaterial({ color: 0xffd028, toneMapped: false });
  for (let i = 0; i < 30; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), tm); d.visible = false; B.sc.add(d); trail.push(d); }
  const l1 = sign('PARALLEL', 1.3, 0.32, { bg: '#2b6fd0', fg: '#fff', fs: 34 }); l1.rotation.x = -1.2; l1.position.set(2.5, 1.0, -5.4); l1.scale.setScalar(0.001); B.sc.add(l1);
  const l2 = sign('THEN ANGLE IN', 1.7, 0.32, { bg: '#2b9a4a', fg: '#fff', fs: 28 }); l2.rotation.x = -1.2; l2.position.set(-0.2, 1.0, -2.0); l2.scale.setScalar(0.001); B.sc.add(l2);
  const path = (u) => { if (u < 0.55) { const k = u / 0.55; return [lerp(0, 4.0, k), -4.0 - 0.0 * k]; } const k = (u - 0.55) / 0.45; return [lerp(4.0, 2.0, k), lerp(-4.0, -0.5, k)]; };
  const c = cam(44);
  return { scene: B.sc, camera: c, update(t) {
    B.sea.update(t, 0.72, -9, -0.4); ln.update(t, 1.0);
    const u = easeInOut(range(t, 0.4, 5.0)); const [x, z] = path(u); pip.position.set(x, 0.5, z);
    trail.forEach((d, i) => { const uu = u * i / 29; const [tx, tz] = path(uu); d.position.set(tx, 0.75, tz); d.visible = u > 0.02 && i / 29 <= 1; });
    l1.scale.setScalar(0.001 + easeOut(range(t, 1.2, 1.6))); l2.scale.setScalar(0.001 + easeOut(range(t, 3.2, 3.6)));
    place(c, [1.0, 14.5, 4.6], [1.0, 0, -3.0]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 9. face the shore, call out, wave for help: the lifeguard waves back
function shot9({ makeStage }) {
  const B = beach(makeStage); const pip = wade(B.sc, 0, -2.5); pip.position.y = -0.1; pip.rotation.y = Math.PI;
  const tw = tower(); tw.position.set(1.8, 0, 6.0); B.sc.add(tw);
  const lg = makePip({ shirt: 0xe8553d, pants: 0xe8553d, hair: 0x2a1a14 }); lg.position.set(1.8, 1.7, 6.0); lg.rotation.y = 0; B.sc.add(lg);
  const bu = buoy(); B.sc.add(bu);
  const hp = sign('HELP!', 1.0, 0.35, { bg: '#e8553d', fg: '#fff', fs: 60 }); hp.position.set(0.2, 2.2, -2.4); hp.scale.setScalar(0.001); B.sc.add(hp);
  const um = umbrella(); um.position.set(-3, 0, 4); B.sc.add(um);
  const c = cam(44);
  return { scene: B.sc, camera: c, update(t) {
    B.sea.update(t);
    const w = Math.sin(t * 8) * 0.35;
    pip.position.y = -0.2 + Math.sin(t * 3) * 0.04; pip.pose({ torso: [idle(t), 0, 0], lSh: [-0.2, 0, 2.6 + w], rSh: [-0.2, 0, -2.6 - w] });
    lg.pose({ torso: [idle(t), 0, 0], rSh: [-0.3, 0, -2.7 + Math.sin(t * 6) * 0.3], lSh: [-0.3, 0, 0.4] }); lg.face({ eye: 1.2, mouth: 0.4, brow: 0.3, smile: 0.2 });
    hp.scale.setScalar(0.001 + easeOut(range(t, 0.5, 0.9)));
    const f = easeOut(range(t, 2.0, 3.6)); bu.position.set(lerp(1.8, 0.2, f), lerp(2.0, 0.8, Math.sin(f * 1.5)), lerp(5.6, -2.0, f)); bu.rotation.set(t * 2, t, 0); bu.visible = t > 2.0; bu.scale.setScalar(0.5);
    place(c, [0.2, 1.7, 2.6], [0.2, 1.1, -3.0]);
    return { exposure: 1.15, bloom: 0.3 };
  } };
}

export const SHOTS = [
  { start: 0.0, end: 1.84, build: shot1 },
  { start: 1.84, end: 4.24, build: shot2 },
  { start: 4.24, end: 6.48, build: shot3 },
  { start: 6.48, end: 10.52, build: shot4 },
  { start: 10.52, end: 13.28, build: shot5 },
  { start: 13.28, end: 15.60, build: shot6 },
  { start: 15.60, end: 19.84, build: shot7 },
  { start: 19.84, end: 25.52, build: shot8 },
  { start: 25.52, end: 30.26, build: shot9 },
];
