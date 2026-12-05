import * as THREE from 'three';
import { mat, rbox, at, makePip } from './blocky.js';
import { lerp, smooth, easeOut, easeIn, easeInOut, range, V, cam, place, shake } from './anim.js';
import { walkPose, noSign, sign } from './fire.js';
import { shield, phone, lamp } from './water.js';
import { blink, idle, plight, studio, guard, dynSign, living, windowFrame } from './kit2.js';
import { tower } from './props_b3.js';
import { damperRig, glassWater, hat, card } from './props_tw.js';

export const CAPTIONS = [
  [0.00, 'Your fortieth floor'],
  [0.96, 'apartment sways in the'],
  [2.32, 'wind'],
  [3.24, 'Should you worry?'],
  [4.60, 'Most people think'],
  [5.44, 'if a building'],
  [6.16, 'moves'],
  [6.88, 'it\'s about to fall'],
  [8.40, 'But tall buildings'],
  [9.36, 'are designed to flex'],
  [11.28, 'Newer'],
  [11.96, 'lighter towers can'],
  [12.96, 'sway enough to bother'],
  [14.04, 'the people inside'],
  [15.44, 'so engineers add'],
  [16.48, 'tuned mass dampers'],
  [18.36, 'Taipei 101 has'],
  [19.52, 'a six hundred'],
  [20.40, 'sixty tonne damper'],
  [21.64, 'that moves against'],
  [22.36, 'the sway'],
  [23.52, 'Gentle sway is normal'],
  [25.56, 'But if you'],
  [25.92, 'notice new cracks'],
  [27.28, 'sticking doors or odd'],
  [28.72, 'noises'],
  [29.68, 'tell your building'],
  [30.44, 'manager', 31.18],
];
export const DURATION = 31.38;
export const FADES = [[8.15, 8.3, 8.4, 8.65]];

const PIP = { shirt: 0x4f74d6, pants: 0x3a3f52 };
const SKY = 0xa9cdf1;
const swayA = (t, a = 0.03) => Math.sin(t * 1.4) * a;
function skyStage(makeStage, o = {}) { const sc = studio(makeStage, { sky: SKY, floor: 0x7aa86a, wallOn: false, ...o }); return sc; }
function room_(makeStage) { const A = living(makeStage, { sky: SKY, furniture: false }); const w = windowFrame(); A.scene.add(w); w.setClosed(1); return A; }
const skyline = (sc, x0 = -10) => { for (let i = 0; i < 6; i++) { const tw = tower(1.4, 5 + (i * 7) % 6); tw.position.set(x0 + i * 4, 0, -14); sc.add(tw); } };

// 1. ECU face by the window; the whole frame sways a little
function shot1({ makeStage }) {
  const A = room_(makeStage); const pip = makePip(PIP); pip.position.set(0, 0, 0.4); A.scene.add(pip);
  const c = cam(34);
  return { scene: A.scene, camera: c, update(t) {
    pip.pose({ torso: [0.03, 0, 0], head: [-0.05, 0.1, 0.03], lSh: [-0.3, 0, 0.5], rSh: [-0.3, 0, -0.5] });
    pip.face({ eye: 1.3, mouth: 0.15, brow: 0.7, smile: -0.2, look: [Math.sin(t * 1.4) * 0.8, 0.4], blink: blink(t, 0.4) });
    place(c, [0.0, 1.28, lerp(3.3, 2.8, easeOut(range(t, 0, 1.2)))], [0.0, 1.28, 0.4], Math.sin(t * 1.4) * 0.045);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 2. should you worry: the tower, floor 40 marked, swaying gently
function shot2({ makeStage }) {
  const sc = skyStage(makeStage); skyline(sc); const g = new THREE.Group(); sc.add(g); const tw = tower(2.2, 14); g.add(tw);
  const lab = sign('FLOOR 40', 1.3, 0.3, { bg: '#1c2230', fg: '#ffd028', fs: 36 }); lab.position.set(0, 10.4, 1.4); g.add(lab);
  const c = cam(44);
  return { scene: sc, camera: c, update(t) {
    g.rotation.z = swayA(t + 1, 0.03); lab.scale.setScalar(0.001 + easeOut(range(t, 0.3, 0.7)) * 1.8);
    place(c, [0.0, 7.0, 15.0], [0.0, 7.0, 0.0]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 3. most people: if a building moves it's about to fall
function shot3({ makeStage }) {
  const sc = skyStage(makeStage); skyline(sc); const g = new THREE.Group(); sc.add(g); const tw = tower(2.2, 14); g.add(tw);
  const q = sign('ABOUT TO FALL?', 2.0, 0.34, { bg: '#e8553d', fg: '#fff', fs: 24 }); q.position.set(0, 10.8, 1.4); g.add(q);
  const c = cam(44);
  return { scene: sc, camera: c, update(t) {
    g.rotation.z = Math.sin(t * 2.4) * 0.05 * smooth(range(t, 0.3, 1.5)); q.scale.setScalar(0.001 + easeOut(range(t, 0.5, 0.9)) * 1.6);
    place(c, [0.0, 7.0, 15.0], [0.0, 7.0, 0.0]);
    return { exposure: 1.05, bloom: 0.25 };
  } };
}
// 4. but tall buildings are designed to flex
function shot4({ makeStage }) {
  const sc = skyStage(makeStage); skyline(sc); const g = new THREE.Group(); sc.add(g); const tw = tower(2.2, 14); g.add(tw);
  const q = sign('DESIGNED TO FLEX', 2.3, 0.34, { bg: '#2b9a4a', fg: '#fff', fs: 24 }); q.position.set(0, 10.8, 1.4); g.add(q);
  const ck = shield(0x2b9a4a); ck.position.set(2.6, 7.0, 1.4); ck.scale.setScalar(0.001); sc.add(ck);
  const c = cam(44);
  return { scene: sc, camera: c, update(t) {
    g.rotation.z = Math.sin(t * 1.4) * 0.03; q.scale.setScalar(0.001 + easeOut(range(t, 0.5, 0.9)) * 1.4); ck.scale.setScalar(0.001 + easeOut(range(t, 1.2, 1.6)) * 1.0); ck.position.x = 3.0; ck.rotation.y = Math.sin(t * 2) * 0.2;
    place(c, [0.0, 7.0, 15.5], [0.0, 7.0, 0.0]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 5. newer, lighter towers sway enough to bother people: slosh, swinging lamp, queasy face
function shot5({ makeStage }) {
  const A = room_(makeStage); const gl = glassWater(); gl.position.set(0.6, 0.78, -0.2); A.scene.add(gl);
  const tb = at(rbox(1.0, 0.06, 0.7, mat(0x9a7a52, 0.8), 0.02), 0.2, 0.72, -0.1); A.scene.add(tb);
  const pip = makePip(PIP); pip.position.set(-0.6, 0, 0.6); pip.rotation.y = 0.35; A.scene.add(pip);
  const c = cam(40);
  return { scene: A.scene, camera: c, update(t) {
    gl.slosh(Math.sin(t * 5) * 0.4); const q = smooth(range(t, 0.5, 1.5));
    pip.pose({ torso: [idle(t) + q * 0.1, 0, Math.sin(t * 1.4) * 0.04], head: [0.1 * q, 0.3, Math.sin(t * 1.4) * 0.08], lSh: [-0.3, 0, 0.3], rSh: [-0.3, 0, -0.3] });
    pip.face({ eye: 1.0 + q * 0.2, mouth: q * 0.2, brow: q * 0.8, smile: -q * 0.7, look: [0.9, -0.3], blink: blink(t) });
    place(c, [0.1, 1.3, 4.8], [0.0, 1.0, 0.0], Math.sin(t * 1.4) * 0.05);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 6. engineers add tuned mass dampers
function shot6({ makeStage }) {
  const sc = skyStage(makeStage, { wallOn: true, wall: 0xd7e1f0 }); const rig = damperRig(); rig.position.set(0, 0.3, -0.6); rig.scale.setScalar(0.8); sc.add(rig);
  const ing = makePip({ shirt: 0x2b9a4a, pants: 0x3a3f52 }); hat(ing); ing.position.set(-2.4, 0, 1.0); ing.rotation.y = 0.5; sc.add(ing);
  const lab = sign('TUNED MASS DAMPER', 2.2, 0.32, { bg: '#1c2230', fg: '#ffd028', fs: 22 }); lab.position.set(0, 3.6, 0.4); lab.scale.setScalar(0.001); sc.add(lab);
  const c = cam(44);
  return { scene: sc, camera: c, update(t) {
    rig.sway(swayA(t, 0.02), -swayA(t, 0.05)); lab.scale.setScalar(0.001 + easeOut(range(t, 0.6, 1.0)) * 0.85);
    ing.pose({ torso: [idle(t), 0, 0], rSh: [-1.4, 0.3, -0.3], rEl: [-0.3, 0, 0], lSh: [-0.3, 0, 0.3] }); ing.face({ eye: 1.0, mouth: 0, brow: -0.2, smile: 0.6, look: [0.9, 0.3], blink: blink(t) });
    place(c, [0.0, 2.0, 9.0], [-0.3, 1.8, 0.0]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 7. Taipei 101: 660 tonne damper moves against the sway
function shot7({ makeStage }) {
  const sc = skyStage(makeStage, { wallOn: true, wall: 0xd7e1f0 }); const rig = damperRig(); rig.position.set(0, 0.2, -0.6); sc.add(rig);
  const lab = sign('660 TONNES', 1.6, 0.34, { bg: '#e9b83a', fg: '#1d1a24', fs: 36 }); lab.position.set(0, 4.3, 0.6); lab.scale.setScalar(0.001); sc.add(lab);
  const ar = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.6, 3), new THREE.MeshBasicMaterial({ color: 0xe8553d, toneMapped: false })); ar.position.set(0, 3.7, 0.8); sc.add(ar);
  const ar2 = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.6, 3), new THREE.MeshBasicMaterial({ color: 0x2b6fd0, toneMapped: false })); ar2.position.set(0, 0.2, 0.8); sc.add(ar2);
  const c = cam(46);
  return { scene: sc, camera: c, update(t) {
    const a = Math.sin(t * 1.6) * 0.04; rig.sway(a, -a * 2.4); lab.scale.setScalar(0.001 + easeOut(range(t, 0.5, 0.9)));
    ar.position.x = Math.sin(t * 1.6) * 1.6; ar.rotation.z = Math.cos(t * 1.6) > 0 ? -Math.PI / 2 : Math.PI / 2;
    ar2.position.x = -Math.sin(t * 1.6) * 1.2; ar2.rotation.z = Math.cos(t * 1.6) > 0 ? Math.PI / 2 : -Math.PI / 2;
    place(c, [0.0, 2.3, 11.0], [0.0, 2.2, 0.0]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 8. gentle sway is normal
function shot8({ makeStage }) {
  const A = room_(makeStage); const pip = makePip(PIP); pip.position.set(-0.3, 0, 0.5); A.scene.add(pip);
  const ck = shield(0x2b9a4a); ck.position.set(0.7, 2.0, 0.2); ck.scale.setScalar(0.001); A.scene.add(ck);
  const c = cam(40);
  return { scene: A.scene, camera: c, update(t) {
    pip.pose({ torso: [idle(t), 0, Math.sin(t * 1.4) * 0.02], lSh: [-0.3, 0, 0.3], rSh: [-0.3, 0, -0.3] }); pip.face({ eye: 1.0, mouth: 0, brow: -0.2, smile: 0.9, look: [0, 0], blink: blink(t) });
    ck.scale.setScalar(0.001 + easeOut(range(t, 0.5, 0.9)) * 0.45);
    place(c, [0.0, 1.5, 5.0], [0.0, 1.2, 0.0], Math.sin(t * 1.4) * 0.02);
    return { exposure: 1.15, bloom: 0.25 };
  } };
}
// 9a. new cracks, sticking doors, odd noises: three icon cards
function shot9a({ makeStage }) {
  const sc = skyStage(makeStage, { wallOn: true, wall: 0xe8d8f0 }); const kinds = ['crack', 'door', 'noise']; const labs = ['NEW CRACKS', 'STICKING DOOR', 'ODD NOISES'];
  const cs = kinds.map((k, i) => { const c = card(k); c.position.set(-0.8 + i * 0.8, 1.7, 0.2); c.scale.setScalar(0.001); sc.add(c); return c; });
  const ls = labs.map((tx, i) => { const s = sign(tx, 1.3, 0.28, { bg: '#e8553d', fg: '#fff', fs: 24 }); s.position.set(-0.8 + i * 0.8, 0.95, 0.3); s.scale.setScalar(0.001); sc.add(s); return s; });
  const c = cam(42);
  return { scene: sc, camera: c, update(t) {
    const T0 = [0.3, 1.8, 3.2];
    cs.forEach((k, i) => { k.scale.setScalar(0.001 + easeOut(range(t, T0[i], T0[i] + 0.35)) * 0.55); ls[i].scale.setScalar(0.001 + easeOut(range(t, T0[i] + 0.2, T0[i] + 0.5)) * 0.5); });
    place(c, [0.0, 1.5, 7.2], [0.0, 1.4, 0.0]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 9b. tell your building manager
function shot9b({ makeStage }) {
  const sc = skyStage(makeStage, { wallOn: true, wall: 0xe8d8f0 }); const pip = makePip(PIP); pip.position.set(0, 0, 0.5); sc.add(pip);
  const ph = phone(); ph.position.set(0.0, -0.3, 0.06); ph.rotation.set(0, 0.2, 0.15); pip.j.rEl.add(ph);
  const bub = sign('TELL THE MANAGER', 2.0, 0.34, { bg: '#2b6fd0', fg: '#fff', fs: 22 }); bub.position.set(0.0, 2.3, 0.5); bub.scale.setScalar(0.001); sc.add(bub);
  const c = cam(40);
  return { scene: sc, camera: c, update(t) {
    const up = smooth(range(t, 0.0, 0.4)); pip.pose({ torso: [idle(t), 0, 0], head: [0, 0.1, 0.1], rSh: [-1.1 * up, -0.2, -1.0 * up], rEl: [-2.1 * up, 0, 0], lSh: [-0.1, 0, 0.2] });
    pip.face({ eye: 1.1, mouth: 0.1 + Math.max(0, Math.sin(t * 9)) * 0.2, brow: 0.2, smile: 0.4, look: [0, 0.1], blink: blink(t, 0.2) });
    bub.scale.setScalar(0.001 + easeOut(range(t, 0.5, 0.9)) * 0.55);
    place(c, [0.0, 1.4, lerp(5.2, 4.4, easeInOut(range(t, 0, 1.7)))], [0.0, 1.2, 0.5]);
    return { exposure: 1.15, bloom: 0.25 };
  } };
}

export const SHOTS = [
  { start: 0.0, end: 3.24, build: shot1 },
  { start: 3.24, end: 4.6, build: shot2 },
  { start: 4.6, end: 8.4, build: shot3 },
  { start: 8.4, end: 11.28, build: shot4 },
  { start: 11.28, end: 15.44, build: shot5 },
  { start: 15.44, end: 18.36, build: shot6 },
  { start: 18.36, end: 23.52, build: shot7 },
  { start: 23.52, end: 25.56, build: shot8 },
  { start: 25.56, end: 29.68, build: shot9a },
  { start: 29.68, end: 31.38, build: shot9b },
];
