import * as THREE from 'three';
import { mat, rbox, at, makePip } from './blocky.js';
import { glowSprite } from './props.js';
import { lerp, smooth, easeOut, easeIn, easeInOut, range, V, cam, place, shake } from './anim.js';
import { walkPose, noSign, sign, smoke } from './fire.js';
import { shield } from './water.js';
import { blink, idle, plight, studio, guard, dynSign } from './kit2.js';
import { car, snowfall, snowTrees } from './props_b3.js';
import { gas } from './props_co.js';

export const CAPTIONS = [
  [0.00, 'You\'re stuck in a'],
  [0.72, 'snowstorm'],
  [1.84, 'Do you run'],
  [2.28, 'the engine all'],
  [3.12, 'night to stay'],
  [3.84, 'warm?'],
  [4.80, 'Most people think'],
  [5.68, 'running the engine'],
  [6.48, 'is the safest'],
  [7.20, 'way'],
  [8.00, 'Not quite'],
  [9.28, 'Carbon monoxide has'],
  [10.48, 'no color and no'],
  [11.68, 'smell'],
  [12.48, 'so keep the exhaust'],
  [13.36, 'pipe clear of snow'],
  [14.64, 'and crack a window'],
  [16.00, 'The National Weather'],
  [16.80, 'Service says stay'],
  [18.04, 'in the vehicle'],
  [18.92, 'and run the engine'],
  [19.76, 'in short bursts'],
  [21.20, 'about ten minutes'],
  [21.92, 'an hour'],
  [22.80, 'At night'],
  [23.68, 'turn on the dome'],
  [24.32, 'light'],
  [24.76, 'and tie a bright'],
  [25.60, 'cloth to the antenna'],
  [26.72, 'so rescuers can'],
  [27.72, 'find you', 28.62],
];
export const DURATION = 28.82;
export const FADES = [[7.8, 7.95, 8.05, 8.3]];

const PIP = { shirt: 0x4f74d6, pants: 0x3a3f52 };
const st = (m, o = {}) => studio(m, { sky: 0x8a96a8, floor: 0xf2f6fa, wallOn: false, ...o });
function drift(sc, x, w) { const d = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), mat(0xf8fbff, 0.9)); d.scale.set(w, 0.45, 0.9); d.position.set(x, 0.0, 0.2); sc.add(d); return d; }
const cabin = (sc, p) => { p.scale.setScalar(0.42); p.position.set(-0.12, 0.5, 0.0); sc.add(p); };

// 1. FRAME 1: whiteout blizzard hammering a car, headlights glowing, wipers going
function shot1({ makeStage }) {
  const sc = st(makeStage); plight(sc, 0xdfe8ff, 3, 10, [0, 3, 3]); const cr = car({ col: 0xe8553d }); cr.scale.setScalar(1.5); cr.rotation.y = 0.5; sc.add(cr); drift(sc, 0.0, 2.6); const sn = snowfall(150, 3, 14); sc.add(sn); const tr = snowTrees(8, 5); sc.add(tr);
  const hl = new THREE.PointLight(0xfff2b0, 8, 8); hl.position.set(1.6, 0.7, 1.1); sc.add(hl);
  const pip = makePip(PIP); cabin(sc, pip); pip.scale.setScalar(0.65); pip.position.set(-0.2, 0.7, 0.4); pip.rotation.y = 0.5;
  const c = cam(44);
  return { scene: sc, camera: c, update(t) {
    sn.update(t, 4.0); pip.pose({ torso: [0, 0, 0], lSh: [-0.5, 0, 0.3], rSh: [-0.5, 0, -0.3] }); pip.face({ eye: 1.2, mouth: 0, brow: 0.6, smile: -0.2, look: [0.7, 0.2], blink: blink(t) });
    place(c, [1.0 + shake(t, 2, 1)[0], 1.5, lerp(6.4, 5.4, easeOut(range(t, 0, 1.8)))], [0.0, 0.9, 0.2]);
    return { exposure: 1.0, bloom: 0.4 };
  } };
}
// 2. do you run the engine all night? exhaust puffing, moon and clock
function shot2({ makeStage }) {
  const sc = st(makeStage, { sky: 0x1e2538 }); plight(sc, 0xaac4ff, 3, 10, [0, 3, 3]); const cr = car(); cr.scale.setScalar(1.4); sc.add(cr); drift(sc, -0.8, 2.0); const sn = snowfall(80, 4, 12); sc.add(sn);
  const ex = smoke(5, [-1.5, -0.8, 0.2, 0.8, 0.3, 0.6], 4, { op: 0.4, cols: [0xdfe8f2, 0xc9d4e0], r: [0.2, 0.35] }); sc.add(ex);
  const moon = new THREE.Mesh(new THREE.CircleGeometry(0.7, 24), new THREE.MeshBasicMaterial({ color: 0xfff2c0, toneMapped: false })); moon.position.set(1.4, 3.6, -4); sc.add(moon);
  const lab = sign('ALL NIGHT?', 1.4, 0.34, { bg: '#ffd028', fg: '#1d1a24', fs: 34 }); lab.position.set(0.0, 3.0, 0.5); lab.scale.setScalar(0.001); sc.add(lab);
  const pip = makePip(PIP); cabin(sc, pip); pip.scale.setScalar(0.6); pip.position.set(-0.15, 0.62, 0.0);
  const c = cam(42);
  return { scene: sc, camera: c, update(t) {
    sn.update(t, 1.2); ex.update(t * 2, 1.0); ex.position.set(Math.sin(t) * 0.1, 0, 0); lab.scale.setScalar(0.001 + easeOut(range(t, 0.4, 0.8)) * 0.8);
    pip.pose({ torso: [0, 0, 0], lSh: [-0.3, 0, 0.3], rSh: [-0.3, 0, -0.3] }); pip.face({ eye: 1.0, mouth: 0, brow: 0, smile: 0.4, look: [0.5, 0], blink: blink(t) });
    place(c, [0.0, 1.6, 7.2], [0.0, 1.2, 0.0]);
    return { exposure: 1.0, bloom: 0.3 };
  } };
}
// 3. most people think running the engine is the safest way: warm and cosy (thumbs up)
function shot3({ makeStage }) {
  const sc = st(makeStage); const cr = car(); cr.scale.setScalar(1.4); sc.add(cr); drift(sc, -0.8, 2.0); const sn = snowfall(80, 5, 12); sc.add(sn);
  const heat = [-1, 0, 1].map(i => { const h = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.025, 6, 14, 4.5), new THREE.MeshBasicMaterial({ color: 0xff8a3a, transparent: true, opacity: 0.8, toneMapped: false })); sc.add(h); return h; });
  const pip = makePip(PIP); pip.scale.setScalar(0.62); pip.position.set(-0.15, 0.62, 0.0); sc.add(pip);
  const c = cam(42);
  return { scene: sc, camera: c, update(t) {
    sn.update(t, 1.2); heat.forEach((h, i) => { const f = (t * 0.7 + i / 3) % 1; h.position.set(-0.3 + i * 0.3, 1.5 + f * 0.8, 0.5); h.material.opacity = Math.sin(f * Math.PI) * 0.9; h.rotation.z = t * 2 + i; });
    const th = smooth(range(t, 0.8, 1.2)); pip.pose({ torso: [0, 0, 0], rSh: [-0.5 * th, 0, -0.2 - th * 0.2], rEl: [-1.3 * th, 0, 0], lSh: [-0.3, 0, 0.3] }); pip.face({ eye: 1.0, mouth: 0, brow: -0.3, smile: 0.9, look: [0.6, 0], blink: blink(t) });
    place(c, [0.0, 1.6, 7.2], [0.0, 1.2, 0.0]);
    return { exposure: 1.05, bloom: 0.3 };
  } };
}
// 4. but CO has no color or smell: blocked tailpipe, green gas seeps into the cabin
function shot4({ makeStage }) {
  const sc = st(makeStage, { sky: 0x28304a }); plight(sc, 0xaac4ff, 3, 10, [0, 3, 3]); const cr = car(); cr.scale.setScalar(1.5); cr.rotation.y = Math.PI * 0.5 * 0.0; sc.add(cr);
  const bl = drift(sc, -1.6, 1.0); bl.position.set(-1.45, 0.25, 0.0); bl.scale.set(0.6, 0.5, 0.6);
  const g = gas(26, [-2.0, -0.8, 0.3, 0.9, -0.5, 0.5], 4, 0.3); sc.add(g);
  const g2 = gas(16, [-0.6, 0.6, 0.7, 1.2, -0.3, 0.3], 8, 0.26); sc.add(g2);
  const pip = makePip(PIP); pip.scale.setScalar(0.62); pip.position.set(-0.15, 0.62, 0.0); sc.add(pip);
  const l1 = sign('NO COLOR', 1.2, 0.3, { bg: '#1c2230', fg: '#8dffb0', fs: 30 }); l1.position.set(-0.5, 2.8, 0.8); l1.scale.setScalar(0.001); sc.add(l1);
  const l2 = sign('NO SMELL', 1.2, 0.3, { bg: '#1c2230', fg: '#8dffb0', fs: 30 }); l2.position.set(0.5, 2.3, 0.8); l2.scale.setScalar(0.001); sc.add(l2);
  const c = cam(44);
  return { scene: sc, camera: c, update(t) {
    g.update(t, 1, easeInOut(range(t, 0, 3.0)) * 0.9); g2.update(t, 1, 0);
    pip.pose({ torso: [0, 0, 0], lSh: [-0.3, 0, 0.3], rSh: [-0.3, 0, -0.3] }); pip.face({ eye: 1.0, mouth: 0, brow: 0, smile: 0.2, look: [0.5, 0], blink: blink(t) });
    l1.scale.setScalar(0.001 + easeOut(range(t, 1.0, 1.4)) * 0.6); l2.scale.setScalar(0.001 + easeOut(range(t, 2.4, 2.8)) * 0.6);
    place(c, [0.0, 1.6, 8.0], [-0.2, 1.1, 0.0]);
    return { exposure: 1.0, bloom: 0.35 };
  } };
}
// 5. keep the exhaust pipe clear of snow and crack a window
function shot5({ makeStage }) {
  const sc = st(makeStage); const cr = car(); cr.scale.setScalar(1.4); cr.position.set(0.8, 0, 0); sc.add(cr); const mound = drift(sc, -1.0, 1.0); mound.position.set(-1.3, 0.1, 0.0);
  const pip = makePip(PIP); pip.position.set(-2.4, 0, 1.0); pip.rotation.y = 0.8; sc.add(pip); const sv = at(rbox(0.1, 0.5, 0.1, mat(0x8a6a44, 0.8), 0.02), 0, -0.3, 0.2); const blade = at(rbox(0.3, 0.05, 0.25, mat(0xc9ced8, 0.4, { metalness: 0.5 }), 0.02), 0, -0.6, 0.2); pip.j.rEl.add(sv, blade);
  const w1 = sign('CLEAR THE PIPE', 1.5, 0.3, { bg: '#2b9a4a', fg: '#fff', fs: 24 }); w1.position.set(-1.0, 2.2, 0.8); w1.scale.setScalar(0.001); sc.add(w1);
  const w2 = sign('CRACK A WINDOW', 1.6, 0.3, { bg: '#2b6fd0', fg: '#fff', fs: 24 }); w2.position.set(0.3, 2.8, 0.8); w2.scale.setScalar(0.001); sc.add(w2);
  const sn = snowfall(60, 6, 12); sc.add(sn); const c = cam(44);
  return { scene: sc, camera: c, update(t) {
    sn.update(t, 1.0); const d = Math.sin(t * 6) * 0.3; pip.pose({ torso: [0.25, 0, 0], rSh: [-1.2 + d, 0, -0.2], rEl: [-0.5, 0, 0], lSh: [-0.9, 0, 0.2] }); pip.face({ eye: 1.0, mouth: 0, brow: -0.1, smile: 0.4, look: [0.9, -0.5], blink: blink(t) });
    mound.scale.set(1.0 - range(t, 0.5, 2.4) * 0.7, 0.45 - range(t, 0.5, 2.4) * 0.3, 0.9); w1.scale.setScalar(0.001 + easeOut(range(t, 0.4, 0.8)) * 0.6); w2.scale.setScalar(0.001 + easeOut(range(t, 1.9, 2.3)) * 0.6);
    place(c, [-0.3, 1.8, 8.4], [-0.3, 1.3, 0.0]);
    return { exposure: 1.05, bloom: 0.3 };
  } };
}
// 6. the NWS says stay in the vehicle
function shot6({ makeStage }) {
  const sc = st(makeStage, { sky: 0xb0bccc }); const cr = car(); cr.scale.setScalar(1.4); sc.add(cr); const sn = snowfall(160, 7, 12); sc.add(sn);
  const pip = makePip(PIP); pip.scale.setScalar(0.62); pip.position.set(-0.15, 0.62, 0.0); sc.add(pip);
  const lab = sign('STAY IN THE VEHICLE', 2.0, 0.34, { bg: '#2b9a4a', fg: '#fff', fs: 19 }); lab.position.set(0.0, 3.2, 0.8); lab.scale.setScalar(0.001); sc.add(lab);
  const c = cam(42);
  return { scene: sc, camera: c, update(t) {
    sn.update(t, 4.0); pip.pose({ torso: [0, 0, 0], lSh: [-0.3, 0, 0.3], rSh: [-0.3, 0, -0.3] }); pip.face({ eye: 1.0, mouth: 0, brow: -0.2, smile: 0.6, look: [0.5, 0], blink: blink(t) });
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.4, 0.8)) * 0.65);
    place(c, [0.0, 1.6, 7.4], [0.0, 1.2, 0.0]);
    return { exposure: 1.05, bloom: 0.3 };
  } };
}
// 7. short bursts, about ten minutes an hour
function shot7({ makeStage }) {
  const sc = st(makeStage, { sky: 0x28304a });
  const hr = dynSign(2.2, 1.1, 640, (x, w, h, m = 0) => { x.fillStyle = '#20232e'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = 'bold 40px sans-serif'; x.textAlign = 'center'; x.fillText('ABOUT 10 MIN EVERY HOUR', w / 2, 56); x.fillStyle = '#39404f'; x.fillRect(40, 100, w - 80, 70); x.fillStyle = '#ff8a3a'; x.fillRect(40, 100, (w - 80) * 10 / 60, 70); x.fillStyle = '#ffd028'; x.fillRect(40 + (w - 80) * m / 60 - 4, 90, 8, 90); x.fillStyle = '#9fb0d0'; x.font = 'bold 28px sans-serif'; x.fillText('0', 40, 205); x.fillText('60 MIN', w - 70, 205); }, '#20232e');
  hr.position.set(0, 2.9, 0.2); hr.scale.setScalar(0.9); sc.add(hr); const cr = car(); cr.scale.setScalar(1.2); sc.add(cr);
  const ex = smoke(4, [-1.4, -0.9, 0.2, 0.7, 0.3, 0.6], 3, { op: 0.4, cols: [0xdfe8f2, 0xc9d4e0], r: [0.2, 0.32] }); sc.add(ex); let last = -1; const c = cam(42);
  return { scene: sc, camera: c, update(t) {
    const m = Math.round(60 * range(t, 0.2, 2.9)); if (m !== last) { hr.redraw(m); last = m; } ex.visible = m < 10 || (m > 30 && m < 40); ex.update(t * 2, 1);
    place(c, [0.0, 1.8, 7.6], [0.0, 1.8, 0.0]);
    return { exposure: 1.0, bloom: 0.3 };
  } };
}
// 8. dome light on at night, a bright cloth on the antenna
function shot8({ makeStage }) {
  const sc = st(makeStage, { sky: 0x1e2538 }); const cr = car(); cr.scale.setScalar(1.4); sc.add(cr); const sn = snowfall(80, 8, 12); sc.add(sn);
  const dl = new THREE.PointLight(0xffe9a8, 5, 6); dl.position.set(-0.15, 1.2, 0.1); sc.add(dl); const glow = glowSprite(0xffe9a8, 1.4); glow.position.set(-0.2, 1.1, 0.5); sc.add(glow);
  const ant = at(rbox(0.03, 0.8, 0.03, mat(0x23262f, 0.5), 0.01), 0.7, 1.6, 0.3); sc.add(ant); const cloth = at(rbox(0.5, 0.25, 0.02, mat(0xe8281e, 0.7), 0.01), 0.95, 1.9, 0.3); sc.add(cloth);
  const pip = makePip(PIP); pip.scale.setScalar(0.62); pip.position.set(-0.15, 0.62, 0.0); sc.add(pip);
  const lab = sign('DOME LIGHT + BRIGHT CLOTH', 3.0, 0.34, { bg: '#d93a2b', fg: '#fff', fs: 14 }); lab.position.set(0.0, 3.5, 0.6); lab.scale.setScalar(0.001); sc.add(lab);
  const c = cam(44);
  return { scene: sc, camera: c, update(t) {
    sn.update(t, 1.0); cloth.rotation.y = Math.sin(t * 6) * 0.4; cloth.rotation.z = Math.sin(t * 5) * 0.1; glow.material.opacity = 0.7 + 0.2 * Math.sin(t * 3);
    pip.pose({ torso: [0, 0, 0], lSh: [-0.3, 0, 0.3], rSh: [-0.3, 0, -0.3] }); pip.face({ eye: 1.0, mouth: 0, brow: -0.1, smile: 0.7, look: [0.6, 0.2], blink: blink(t) });
    lab.scale.setScalar(0.001 + easeOut(range(t, 1.0, 1.4)) * 0.75);
    place(c, [0.0, 1.9, 8.2], [0.0, 1.6, 0.0]);
    return { exposure: 1.1, bloom: 0.4 };
  } };
}

export const SHOTS = [
  { start: 0.0, end: 1.84, build: shot1 },
  { start: 1.84, end: 4.8, build: shot2 },
  { start: 4.8, end: 8.0, build: shot3 },
  { start: 8.0, end: 12.48, build: shot4 },
  { start: 12.48, end: 16.0, build: shot5 },
  { start: 16.0, end: 18.92, build: shot6 },
  { start: 18.92, end: 22.8, build: shot7 },
  { start: 22.8, end: 28.82, build: shot8 },
];
