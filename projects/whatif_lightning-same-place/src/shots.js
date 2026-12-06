import * as THREE from 'three';
import { mat, rbox, at, makePip } from './blocky.js';
import { glowSprite, sparks } from './props.js';
import { lerp, smooth, easeOut, easeIn, easeInOut, range, V, cam, place, shake } from './anim.js';
import { walkPose, noSign, sign } from './fire.js';
import { shield } from './water.js';
import { blink, idle, plight, studio, guard, dynSign } from './kit2.js';
import { tower, bolt3, stormClouds, car } from './props_b3.js';

export const CAPTIONS = [
  [0.00, 'Lightning just hit'],
  [0.92, 'the tallest tower'],
  [1.96, 'in your city'],
  [3.12, 'Will it hit'],
  [3.52, 'the same spot'],
  [4.28, 'again?'],
  [5.20, 'Most people think'],
  [6.00, 'lightning never strikes'],
  [7.28, 'the same place'],
  [7.96, 'twice'],
  [8.92, 'They\'re wrong'],
  [10.16, 'The National Weather'],
  [10.96, 'Service says height'],
  [12.32, 'pointy shape and isolation'],
  [14.28, 'decide where it strikes'],
  [16.04, 'The Empire State'],
  [16.80, 'Building is hit'],
  [17.52, 'an average of twenty'],
  [18.56, 'three times a year'],
  [20.24, 'Trees and mountains'],
  [21.04, 'get struck many'],
  [21.84, 'times too'],
  [22.88, 'So stay away'],
  [23.88, 'from tall'],
  [24.56, 'isolated objects'],
  [25.84, 'and get inside'],
  [26.44, 'a building or a'],
  [27.44, 'hard topped car', 28.62],
];
export const DURATION = 28.82;
export const FADES = [[8.7, 8.85, 8.95, 9.2]];

const PIP = { shirt: 0x4f74d6, pants: 0x3a3f52 };
const st = (m, o = {}) => studio(m, { sky: 0x2e3445, floor: 0x3f5a3a, wallOn: false, ...o });
const skyline = (sc, x0 = -9) => { for (let i = 0; i < 7; i++) { const tw = tower(1.5, 4 + (i * 5) % 7); tw.position.set(x0 + i * 3, 0, -9); sc.add(tw); } };
const spire = (h = 14) => { const g = tower(2.0, h); g.add(at(new THREE.Mesh(new THREE.ConeGeometry(0.2, 1.6, 8), mat(0xc9ced8, 0.4, { metalness: 0.5 })), 0, h + 0.8, 0)); return g; };
const strikeAt = (t, times, w = 0.28) => times.some(s => t >= s && t < s + w);
const flashL = (sc) => plight(sc, 0xdfe8ff, 0, 30, [0, 14, 8]);

// 1. FRAME 1: lightning slams the tower tip, white flash, sparks; clouds roll
function shot1({ makeStage }) {
  const sc = st(makeStage); skyline(sc); const tw = spire(14); sc.add(tw); const cl = stormClouds(10, 3, [-8, 8, 16, 19, -10, -4]); sc.add(cl); const fl = flashL(sc);
  const b = bolt3(7); b.position.set(0.1, 15.5, 0.4); sc.add(b); b.scale.setScalar(1.0);
  const c = cam(46);
  return { scene: sc, camera: c, update(t) {
    cl.update(t); const hit = strikeAt(t, [0.12, 1.5]); b.visible = hit; fl.intensity = hit ? 40 : 3;
    place(c, [0.0 + shake(t, hit ? 3 : 0.5, 1)[0], 11.0, lerp(21, 18, easeOut(range(t, 0, 3.1)))], [0.0, 11.5, 0.0]);
    return { exposure: hit ? 1.7 : 0.95, bloom: hit ? 0.9 : 0.35 };
  } };
}
// 2. will it hit the same spot again? crosshair on the tip
function shot2({ makeStage }) {
  const sc = st(makeStage); skyline(sc); const tw = spire(14); sc.add(tw); const fl = flashL(sc);
  const ch = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ color: 0xff3b3b, toneMapped: false }); ch.add(new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.07, 8, 28), m)); ch.add(at(new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.06, 0.06), m), 0, 0, 0), at(new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.6, 0.06), m), 0, 0, 0)); ch.position.set(0.1, 15.0, 1.5); sc.add(ch);
  const q = sign('AGAIN?', 1.2, 0.4, { bg: '#ffd028', fg: '#1d1a24', fs: 56 }); q.position.set(0.1, 18.4, 1.5); q.scale.setScalar(0.001); sc.add(q);
  const c = cam(46);
  return { scene: sc, camera: c, update(t) {
    ch.rotation.z = t * 1.5; ch.scale.setScalar(1.0 + Math.sin(t * 6) * 0.06); q.scale.setScalar(0.001 + easeOut(range(t, 0.4, 0.8)) * 1.6);
    place(c, [0.0, 13.0, 20.0], [0.0, 13.5, 0.0]);
    return { exposure: 1.0, bloom: 0.3 };
  } };
}
// 3. most people think lightning never strikes the same place twice
function shot3({ makeStage }) {
  const sc = st(makeStage); skyline(sc); const tw = spire(14); sc.add(tw); const fl = flashL(sc); const b = bolt3(7); b.position.set(0.1, 15.5, 0.4); sc.add(b);
  const pip = makePip(PIP); pip.position.set(-3.5, 0, 6.0); sc.add(pip);
  const lab = sign('NEVER TWICE?', 1.7, 0.34, { bg: '#1c2230', fg: '#ffd028', fs: 24 }); lab.position.set(1.9, 11.0, 3.0); lab.scale.setScalar(0.001); sc.add(lab);
  const c = cam(46);
  return { scene: sc, camera: c, update(t) {
    const hit = strikeAt(t, [0.2]); b.visible = hit; fl.intensity = hit ? 40 : 3;
    pip.pose({ torso: [idle(t), 0, 0], head: [-0.3, 0, 0], lSh: [-0.3, 0, 0.3], rSh: [-0.9, 0, -0.5], rEl: [-1.3, 0, 0] }); pip.face({ eye: 1.0, mouth: 0, brow: -0.3, smile: 0.7, look: [0.5, 0.8], blink: blink(t) });
    lab.scale.setScalar(0.001 + easeOut(range(t, 1.0, 1.4)) * 1.5);
    place(c, [0.0, 10.0, 22.0], [0.0, 10.0, 0.0]);
    return { exposure: hit ? 1.7 : 0.95, bloom: hit ? 0.9 : 0.3 };
  } };
}
// 4. they're wrong: height, pointy shape, isolation decide where it strikes
function shot4({ makeStage }) {
  const sc = st(makeStage, { sky: 0x39405a }); const tw = spire(14); sc.add(tw); const fl = flashL(sc); const b = bolt3(7); b.position.set(0.1, 15.5, 0.4); sc.add(b);
  const mk = (tx, y, x) => { const s = sign(tx, 1.7, 0.34, { bg: '#2b6fd0', fg: '#fff', fs: 28 }); s.position.set(x, y, 2.0); s.scale.setScalar(0.001); sc.add(s); return s; };
  const l1 = mk('HEIGHT', 15.5, 2.6), l2 = mk('POINTY SHAPE', 11.5, -2.6), l3 = mk('ISOLATION', 7.5, 2.6);
  const c = cam(46);
  return { scene: sc, camera: c, update(t) {
    const hit = strikeAt(t, [0.8, 2.6, 4.4]); b.visible = hit; fl.intensity = hit ? 40 : 3;
    [l1, l2, l3].forEach((s, i) => s.scale.setScalar(0.001 + easeOut(range(t, 2.2 + i * 1.2, 2.6 + i * 1.2)) * 1.3));
    place(c, [0.0, 10.0, 24.0], [0.0, 10.0, 0.0]);
    return { exposure: hit ? 1.7 : 0.95, bloom: hit ? 0.9 : 0.3 };
  } };
}
// 5. the Empire State Building is hit about 23 times a year (tallies up)
function shot5({ makeStage }) {
  const sc = st(makeStage); skyline(sc); const tw = spire(14); sc.add(tw); const fl = flashL(sc); const b = bolt3(7); b.position.set(0.1, 15.5, 0.4); sc.add(b);
  const cs = dynSign(2.6, 1.2, 640, (x, w, h, n = 0) => { x.fillStyle = '#20232e'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffd028'; x.font = 'bold 150px sans-serif'; x.textAlign = 'center'; x.fillText(String(n), w / 2, 160); x.fillStyle = '#fff'; x.font = 'bold 38px sans-serif'; x.fillText('STRIKES A YEAR (AVERAGE)', w / 2, 210); x.fillStyle = '#9fb0d0'; x.font = 'bold 30px sans-serif'; x.fillText('EMPIRE STATE BUILDING', w / 2, 256); }, '#20232e');
  cs.position.set(0, 20, 2); cs.scale.setScalar(1.5); sc.add(cs); let last = -1; const c = cam(50);
  return { scene: sc, camera: c, update(t) {
    const n = Math.round(23 * easeOut(range(t, 0.2, 3.6))); if (n !== last) { cs.redraw(n); last = n; }
    const hit = (t % 0.35) < 0.12 && t < 3.8; b.visible = hit; fl.intensity = hit ? 40 : 3;
    place(c, [0.0, 12.5, 24.0], [0.0, 12.5, 0.0]);
    return { exposure: hit ? 1.6 : 0.95, bloom: hit ? 0.8 : 0.3 };
  } };
}
// 6. trees and mountains get struck many times too
function shot6({ makeStage }) {
  const sc = st(makeStage); const fl = flashL(sc);
  const tr = new THREE.Group(); tr.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, 3.0, 8), mat(0x6a4a2a, 0.9)), 0, 1.5, 0)); tr.add(at(new THREE.Mesh(new THREE.SphereGeometry(1.4, 12, 9), mat(0x3f8a4a, 0.9)), 0, 3.6, 0)); tr.position.set(-2.4, 0, 0); sc.add(tr);
  const mt = new THREE.Mesh(new THREE.ConeGeometry(3.2, 6, 6), mat(0x8a95a6, 0.9)); mt.position.set(2.6, 3.0, -1.0); sc.add(mt);
  const b1 = bolt3(5); b1.position.set(-2.4, 5.0, 0.3); sc.add(b1); const b2 = bolt3(5); b2.position.set(2.6, 6.0, -0.5); sc.add(b2);
  const c = cam(46);
  return { scene: sc, camera: c, update(t) {
    const h1 = strikeAt(t, [0.4, 1.8]), h2 = strikeAt(t, [1.1, 2.4]); b1.visible = h1; b2.visible = h2; fl.intensity = (h1 || h2) ? 40 : 3;
    place(c, [0.0, 3.4, 13.0], [0.0, 3.4, 0.0]);
    return { exposure: (h1 || h2) ? 1.6 : 0.95, bloom: (h1 || h2) ? 0.8 : 0.3 };
  } };
}
// 7. stay away from tall isolated objects; get inside a building or a hard topped car
function shot7({ makeStage }) {
  const sc = st(makeStage, { sky: 0x4a5a72 }); const tr = new THREE.Group(); tr.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, 3.0, 8), mat(0x6a4a2a, 0.9)), 0, 1.5, 0)); tr.add(at(new THREE.Mesh(new THREE.SphereGeometry(1.4, 12, 9), mat(0x3f8a4a, 0.9)), 0, 3.6, 0)); tr.position.set(-2.6, 0, 0); sc.add(tr);
  const cr = car(); cr.position.set(2.4, 0, 0.6); cr.scale.setScalar(1.3); sc.add(cr);
  const ns = noSign(); ns.position.set(-1.6, 5.9, 1.4); ns.scale.setScalar(0.001); sc.add(ns); guard(ns, 'no');
  const pip = makePip(PIP); sc.add(pip); const lab = sign('INSIDE A BUILDING OR CAR', 3.0, 0.34, { bg: '#2b9a4a', fg: '#fff', fs: 15 }); lab.position.set(0.6, 6.6, 1.0); lab.scale.setScalar(0.001); sc.add(lab);
  const c = cam(46);
  return { scene: sc, camera: c, update(t) {
    const u = easeInOut(range(t, 0.6, 2.8)); pip.position.set(lerp(-1.8, 1.4, u), 0, lerp(1.4, 1.6, u)); pip.rotation.y = lerp(1.2, 1.2, u); pip.pose({ ...walkPose(t * 9, 0.5 * (1 - range(t, 2.6, 2.9)), 0.4) }); pip.face({ eye: 1.0, mouth: 0, brow: 0.2, smile: 0.5, look: [0.8, 0], blink: blink(t) });
    ns.scale.setScalar(0.001 + easeOut(range(t, 0.3, 0.7)) * 0.9); lab.scale.setScalar(0.001 + easeOut(range(t, 2.0, 2.5)) * 1.0);
    place(c, [0.0, 3.8, 13.0], [0.0, 3.4, 0.0]);
    return { exposure: 1.05, bloom: 0.3 };
  } };
}

export const SHOTS = [
  { start: 0.0, end: 3.12, build: shot1 },
  { start: 3.12, end: 5.2, build: shot2 },
  { start: 5.2, end: 8.92, build: shot3 },
  { start: 8.92, end: 16.04, build: shot4 },
  { start: 16.04, end: 20.24, build: shot5 },
  { start: 20.24, end: 22.88, build: shot6 },
  { start: 22.88, end: 28.82, build: shot7 },
];
